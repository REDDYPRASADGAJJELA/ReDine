from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.schemas import DonationCreate, DonationResponse
from app.database import SessionLocal
from app.models import Donation, User, Request, Notification
from app.dependencies import get_current_user
from app.utils.email_service import send_email

import json
import threading
import time
import logging

from datetime import datetime
from zoneinfo import ZoneInfo
from urllib.parse import quote
from urllib.request import Request as URLRequest, urlopen
from urllib.error import URLError, HTTPError


router = APIRouter(
    prefix="/donations",
    tags=["Donations"]
)


# ==========================================================
# Database Dependency
# ==========================================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ==========================================================
# Time Configuration
# ==========================================================

INDIA_TIMEZONE = ZoneInfo("Asia/Kolkata")


def get_current_india_time():
    """
    Returns current Indian local time without timezone information.
    This matches the existing naive datetime database storage.
    """
    return datetime.now(INDIA_TIMEZONE).replace(tzinfo=None)


def parse_expiry_time(expiry_time):
    """
    Converts the existing datetime-local string into a datetime.
    Supports both naive and timezone-aware ISO date strings.
    """
    if not expiry_time:
        return None

    try:
        if isinstance(expiry_time, datetime):
            expiry_date = expiry_time
        else:
            expiry_date = datetime.fromisoformat(
                str(expiry_time).replace("Z", "+00:00")
            )

        if expiry_date.tzinfo is not None:
            expiry_date = expiry_date.astimezone(
                INDIA_TIMEZONE
            ).replace(tzinfo=None)

        return expiry_date

    except (ValueError, TypeError):
        return None


# ==========================================================
# Food Expiry and Risk Management
# ==========================================================

def calculate_risk_level(expiry_time):
    """
    Time-based expiry indicator.

    Safe: More than 4 hours remaining
    Warning: More than 2 and up to 4 hours
    Critical: More than 0 and up to 2 hours
    Expired: Expiry time has passed

    These indicators do not establish food safety.
    """

    expiry_date = parse_expiry_time(expiry_time)

    if not expiry_date:
        return "Safe"

    current_time = get_current_india_time()

    remaining_seconds = (
        expiry_date - current_time
    ).total_seconds()

    remaining_hours = remaining_seconds / 3600

    if remaining_hours <= 0:
        return "Expired"

    elif remaining_hours <= 2:
        return "Critical"

    elif remaining_hours <= 4:
        return "Warning"

    return "Safe"


# ==========================================================
# Expiry Notification Helper
# ==========================================================

def create_expiry_notifications(
    db: Session,
    donation: Donation,
    title: str,
    message: str,
    notification_type: str
):
    """
    Creates one dashboard notification per eligible recipient.

    Recipients:
    - Donation owner
    - Receivers with Pending requests
    - Receivers with Approved requests

    Rejected and Waiting requests are excluded.

    Email delivery is handled separately so existing
    notifications can still have their emails retried.
    """

    recipients = {}

    # Add donor
    donor = db.query(User).filter(
        User.id == donation.donor_id
    ).first()

    if donor:
        recipients[donor.id] = donor

    # Add receivers with Pending or Approved requests
    interested_requests = db.query(Request).filter(
        Request.donation_id == donation.id,
        Request.status.in_(["Pending", "Approved"])
    ).all()

    for food_request in interested_requests:
        receiver = db.query(User).filter(
            User.id == food_request.receiver_id
        ).first()

        if receiver:
            recipients[receiver.id] = receiver

    notifications_created = False

    for user in recipients.values():

        # Prevent duplicate dashboard notifications.
        existing_notification = db.query(Notification).filter(
            Notification.user_id == user.id,
            Notification.type == notification_type,
            Notification.message == message
        ).first()

        if existing_notification:
            continue

        notification = Notification(
            user_id=user.id,
            title=title,
            message=message,
            type=notification_type,
            is_read=False,
            email_sent=False
        )

        db.add(notification)
        notifications_created = True

    return notifications_created


# ==========================================================
# Send Pending Expiry Emails
# ==========================================================

def send_pending_expiry_emails(db: Session):
    """
    Sends expiry emails for notifications that have not
    been successfully sent.

    Successful emails:
    - email_sent = True
    - email_sent_at = current Indian time

    Failed emails:
    - email_sent remains False
    - Retried during the next scheduler run

    Email failures do not interrupt donation processing.
    """

    logger = logging.getLogger("redine.expiry")

    expiry_types = [
        "expiry_warning",
        "expiry_critical",
        "expired"
    ]

    pending_notifications = db.query(
        Notification,
        User
    ).join(
        User,
        Notification.user_id == User.id
    ).filter(
        Notification.type.in_(expiry_types),
        Notification.email_sent.is_(False)
    ).order_by(
        Notification.created_at.asc(),
        Notification.id.asc()
    ).all()

    for notification, user in pending_notifications:

        if not user.email:
            logger.warning(
                "Expiry email skipped because user %s has no email. "
                "Notification ID: %s",
                user.id,
                notification.id
            )
            continue

        email_body = (
            f"Hello {user.name or 'ReDine User'},\n\n"
            f"{notification.message}\n\n"
            "Please sign in to ReDine to view your donation details "
            "and take any necessary action.\n\n"
            "Thank you,\n"
            "ReDine Team"
        )

        try:
            email_success = send_email(
                recipient_email=user.email,
                subject=notification.title,
                body=email_body
            )

            if email_success:

                notification.email_sent = True

                notification.email_sent_at = (
                    get_current_india_time()
                )

                # Save each successful email immediately.
                db.commit()

                logger.info(
                    "Expiry email sent successfully. "
                    "Notification ID: %s, User ID: %s",
                    notification.id,
                    user.id
                )

            else:

                # Keep email_sent=False.
                # The next scheduler run will retry it.
                logger.warning(
                    "Expiry email failed and will be retried. "
                    "Notification ID: %s, User ID: %s",
                    notification.id,
                    user.id
                )

        except Exception:

            db.rollback()

            logger.exception(
                "Unexpected expiry email error. "
                "Notification ID: %s, User ID: %s",
                notification.id,
                user.id
            )


# ==========================================================
# Refresh Donation Expiry States
# ==========================================================

def refresh_expiry_states(db: Session):
    """
    Updates expiry and risk information for all donations.

    Generates:
    - 4-hour warning notifications
    - 2-hour critical notifications
    - Expired notifications

    The function is called by donation endpoints and the
    background scheduler in main.py.

    Dashboard notifications are created once.

    Unsent expiry emails are retried on every execution.
    """

    donations = db.query(Donation).all()

    current_time = get_current_india_time()

    changes_made = False
    notifications_created = False

    for donation in donations:

        expiry_date = parse_expiry_time(
            donation.expiry_time
        )

        if not expiry_date:
            continue

        remaining_seconds = (
            expiry_date - current_time
        ).total_seconds()

        remaining_hours = remaining_seconds / 3600

        # --------------------------------------------------
        # EXPIRED DONATION
        # --------------------------------------------------

        if remaining_seconds <= 0:

            if donation.status != "Expired":
                donation.status = "Expired"
                changes_made = True

            if not donation.expired_at:
                donation.expired_at = current_time
                changes_made = True

            if donation.risk_level != "Expired":
                donation.risk_level = "Expired"
                changes_made = True

            title = "Food Donation Expired"

            message = (
                f"The food '{donation.food_name}' "
                "has expired and is no longer available."
            )

            created = create_expiry_notifications(
                db=db,
                donation=donation,
                title=title,
                message=message,
                notification_type="expired"
            )

            if created:
                notifications_created = True

            # Expired food should not receive active warnings.
            continue

        # --------------------------------------------------
        # CRITICAL RISK: 0 TO 2 HOURS
        # --------------------------------------------------

        elif remaining_hours <= 2:

            if donation.risk_level != "Critical":
                donation.risk_level = "Critical"
                changes_made = True

            if not donation.warning_2h_sent:

                title = "Critical Food Expiry Warning"

                message = (
                    f"The food '{donation.food_name}' "
                    "is approaching its expiry time. "
                    "Less than 2 hours remain."
                )

                created = create_expiry_notifications(
                    db=db,
                    donation=donation,
                    title=title,
                    message=message,
                    notification_type="expiry_critical"
                )

                if created:
                    notifications_created = True

                donation.warning_2h_sent = True
                changes_made = True

        # --------------------------------------------------
        # WARNING RISK: 2 TO 4 HOURS
        # --------------------------------------------------

        elif remaining_hours <= 4:

            if donation.risk_level != "Warning":
                donation.risk_level = "Warning"
                changes_made = True

        # --------------------------------------------------
        # SAFE RISK: MORE THAN 4 HOURS
        # --------------------------------------------------

        else:

            if donation.risk_level != "Safe":
                donation.risk_level = "Safe"
                changes_made = True

        # --------------------------------------------------
        # 4-HOUR WARNING
        # --------------------------------------------------

        if remaining_hours <= 4 and not donation.warning_4h_sent:

            title = "Food Expiry Warning"

            message = (
                f"The food '{donation.food_name}' "
                "will expire within 4 hours. "
                "Please arrange pickup as soon as possible."
            )

            created = create_expiry_notifications(
                db=db,
                donation=donation,
                title=title,
                message=message,
                notification_type="expiry_warning"
            )

            if created:
                notifications_created = True

            donation.warning_4h_sent = True
            changes_made = True

    # ------------------------------------------------------
    # COMMIT DATABASE CHANGES
    # ------------------------------------------------------

    # Commit dashboard notifications and warning flags
    # before attempting email delivery.
    if changes_made or notifications_created:
        db.commit()

    # ------------------------------------------------------
    # RETRY UNSENT EXPIRY EMAILS
    # ------------------------------------------------------

    # This must run on every refresh, even if no new
    # dashboard notifications were created.
    send_pending_expiry_emails(db)


# ==========================================================
# Geocoding Cache
# ==========================================================

_geocode_cache = {}
_geocode_lock = threading.Lock()
_last_geocode_time = 0.0


# ==========================================================
# Convert Address to Coordinates
# ==========================================================

def geocode_address(address: str):
    global _last_geocode_time

    if not address or not address.strip():
        raise HTTPException(
            status_code=400,
            detail="Pickup address is required."
        )

    clean_address = " ".join(
        address.strip().split()
    )

    cache_key = clean_address.lower()

    # Return cached coordinates
    if cache_key in _geocode_cache:
        return _geocode_cache[cache_key]

    queries = [
        clean_address,
        f"{clean_address}, Tamil Nadu",
        f"{clean_address}, India",
    ]

    data = []

    for query_text in queries:

        # Respect delay between location-service requests
        with _geocode_lock:

            current_time = time.time()

            elapsed = (
                current_time - _last_geocode_time
            )

            if elapsed < 1.1:
                time.sleep(1.1 - elapsed)

            query = quote(query_text)

            url = (
                "https://nominatim.openstreetmap.org/search"
                f"?q={query}"
                "&format=json"
                "&limit=1"
                "&addressdetails=1"
            )

            request = URLRequest(
                url,
                headers={
                    "User-Agent":
                        "ReDine-Food-Sharing-App/1.0"
                }
            )

            try:
                with urlopen(
                    request,
                    timeout=10
                ) as response:

                    data = json.loads(
                        response.read().decode("utf-8")
                    )

                _last_geocode_time = time.time()

            except HTTPError:
                data = []

            except URLError:
                data = []

            except Exception:
                data = []

        if data:
            break

    # Geocoding failure should NOT block donation
    if not data:
        return None

    try:
        latitude = float(data[0]["lat"])
        longitude = float(data[0]["lon"])

    except (
        KeyError,
        TypeError,
        ValueError
    ):
        return None

    coordinates = {
        "latitude": latitude,
        "longitude": longitude
    }

    _geocode_cache[cache_key] = coordinates

    return coordinates


# ==========================================================
# Add Donation
# ==========================================================

@router.post("/")
def add_donation(
    donation: DonationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Donor-only access
    if current_user.role.lower() != "donor":
        raise HTTPException(
            status_code=403,
            detail="Only donors can add donations."
        )

    # Pickup address is required
    if not donation.address or not donation.address.strip():
        raise HTTPException(
            status_code=400,
            detail="Pickup address is required."
        )

    # Determine coordinates
    # Priority:
    # 1. Exact GPS/map coordinates
    # 2. Geocode manually entered address

    if (
        donation.pickup_latitude is not None
        and donation.pickup_longitude is not None
    ):

        pickup_latitude = donation.pickup_latitude
        pickup_longitude = donation.pickup_longitude

        location_method = "GPS/Map"

    else:

        coordinates = geocode_address(
            donation.address
        )

        if coordinates:

            pickup_latitude = coordinates["latitude"]
            pickup_longitude = coordinates["longitude"]

            location_method = "Address"

        else:

            pickup_latitude = None
            pickup_longitude = None

            location_method = "Address Only"

    # Determine initial expiry state
    expiry_date = parse_expiry_time(
        donation.expiry_time
    )

    if expiry_date and expiry_date <= get_current_india_time():

        initial_status = "Expired"
        initial_risk = "Expired"
        initial_expired_at = get_current_india_time()

    else:

        initial_status = "Available"
        initial_risk = calculate_risk_level(
            donation.expiry_time
        )
        initial_expired_at = None

    # Create donation
    new_donation = Donation(
        donor_id=current_user.id,

        food_name=donation.food_name,
        category=donation.category,
        serves=donation.serves,
        address=donation.address,
        image=donation.image,

        cooked_time=donation.cooked_time,
        expiry_time=donation.expiry_time,

        status=initial_status,
        risk_level=initial_risk,
        expired_at=initial_expired_at,

        pickup_latitude=pickup_latitude,
        pickup_longitude=pickup_longitude,

        # Existing quantity compatibility
        quantity=donation.serves
    )

    emails_to_send = []

    try:
        # Flush first so the new donation receives its database ID.
        # The donation and its dashboard notifications are then
        # committed together.
        db.add(new_donation)
        db.flush()

        # --------------------------------------------------
        # DONOR DASHBOARD NOTIFICATION
        # --------------------------------------------------

        donor_title = "Food Donation Published Successfully"

        donor_message = (
            f"Your food '{new_donation.food_name}' "
            "has been successfully donated and published on ReDine."
        )

        db.add(Notification(
            user_id=current_user.id,
            title=donor_title,
            message=donor_message,
            type="donation_published",
            is_read=False
        ))

        if current_user.email:
            emails_to_send.append({
                "email": current_user.email,
                "subject": donor_title,
                "body": (
                    f"Hello {current_user.name or 'Donor'},\n\n"
                    f"{donor_message}\n\n"
                    "Thank you for using ReDine."
                )
            })

        # --------------------------------------------------
        # RECEIVER DASHBOARD NOTIFICATIONS
        # Only broadcast food that is currently available.
        # --------------------------------------------------

        if new_donation.status == "Available":

            receivers = db.query(User).filter(
                User.role.ilike("receiver")
            ).all()

            receiver_title = "New Food Donation Available"

            receiver_message = (
                f"New food is available: {new_donation.food_name}. "
                f"Category: {new_donation.category}. "
                f"It can serve {new_donation.serves} people. "
                "Sign in to ReDine to view the food and submit a request."
            )

            for receiver in receivers:

                db.add(Notification(
                    user_id=receiver.id,
                    title=receiver_title,
                    message=receiver_message,
                    type="new_donation",
                    is_read=False
                ))

                if receiver.email:
                    emails_to_send.append({
                        "email": receiver.email,
                        "subject": receiver_title,
                        "body": (
                            f"Hello {receiver.name or 'Receiver'},\n\n"
                            f"{receiver_message}\n\n"
                            "Please sign in to ReDine to view the food "
                            "donation and submit a request.\n\n"
                            "ReDine Team"
                        )
                    })

        # Save donation and all dashboard notifications.
        db.commit()
        db.refresh(new_donation)

    except Exception:
        db.rollback()
        raise

    # --------------------------------------------------
    # SEND EMAILS AFTER DATABASE COMMIT
    # Email failures must not undo the donation.
    # --------------------------------------------------

    for email_data in emails_to_send:
        try:
            send_email(
                recipient_email=email_data["email"],
                subject=email_data["subject"],
                body=email_data["body"]
            )
        except Exception:
            logging.getLogger("redine.email").exception(
                "Donation notification email delivery failed."
            )

    # Location message
    if (
        pickup_latitude is not None
        and pickup_longitude is not None
    ):

        location_message = (
            "Pickup location saved successfully."
        )

    else:

        location_message = (
            "Donation saved successfully. "
            "The pickup address was saved, but "
            "coordinates could not be detected."
        )

    return {
        "message": "Donation Added Successfully",

        "donation_id": new_donation.id,

        "status": new_donation.status,

        "risk_level": new_donation.risk_level,

        "pickup_latitude": new_donation.pickup_latitude,

        "pickup_longitude": new_donation.pickup_longitude,

        "location_method": location_method,

        "location_status": location_message
    }


# ==========================================================
# Get My Donations
# ==========================================================

@router.get(
    "/my/donations",
    response_model=list[DonationResponse]
)
def my_donations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Update expiry states before retrieving records
    refresh_expiry_states(db)

    # Keep expired donations in donor records for history
    donations = db.query(
        Donation
    ).filter(
        Donation.donor_id == current_user.id
    ).all()

    return donations


# ==========================================================
# Get All Available Donations
# ==========================================================

@router.get(
    "/",
    response_model=list[DonationResponse]
)
def get_all_donations(
    db: Session = Depends(get_db)
):

    # Update expired records first
    refresh_expiry_states(db)

    # Only return active, available donations
    donations = db.query(
        Donation
    ).filter(
        Donation.status == "Available"
    ).all()

    return donations


# ==========================================================
# Get Donation By ID
# ==========================================================

@router.get(
    "/{donation_id}",
    response_model=DonationResponse
)
def get_donation_by_id(
    donation_id: int,
    db: Session = Depends(get_db)
):

    # Refresh expiry status first
    refresh_expiry_states(db)

    donation = db.query(
        Donation
    ).filter(
        Donation.id == donation_id
    ).first()

    if not donation:
        raise HTTPException(
            status_code=404,
            detail="Donation not found."
        )

    # Prevent access to expired donation details
    if donation.status == "Expired":
        raise HTTPException(
            status_code=404,
            detail="This donation has expired and is no longer available."
        )

    return donation


# ==========================================================
# Update Donation
# ==========================================================

@router.put("/{donation_id}")
def update_donation(
    donation_id: int,
    donation: DonationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Update expiry states first
    refresh_expiry_states(db)

    existing = db.query(
        Donation
    ).filter(
        Donation.id == donation_id
    ).first()

    if not existing:
        raise HTTPException(
            status_code=404,
            detail="Donation not found."
        )

    if existing.donor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only update your own donation."
        )

    # Do not allow expired donations to become active again
    if existing.status == "Expired":
        raise HTTPException(
            status_code=400,
            detail="Expired donations cannot be reactivated."
        )

    if not donation.address or not donation.address.strip():
        raise HTTPException(
            status_code=400,
            detail="Pickup address is required."
        )

    # Determine updated coordinates
    if (
        donation.pickup_latitude is not None
        and donation.pickup_longitude is not None
    ):

        pickup_latitude = donation.pickup_latitude
        pickup_longitude = donation.pickup_longitude

        location_method = "GPS/Map"

    else:

        coordinates = geocode_address(
            donation.address
        )

        if coordinates:

            pickup_latitude = coordinates["latitude"]
            pickup_longitude = coordinates["longitude"]

            location_method = "Address"

        else:

            pickup_latitude = None
            pickup_longitude = None

            location_method = "Address Only"

    # Update donation fields
    existing.food_name = donation.food_name
    existing.category = donation.category
    existing.serves = donation.serves
    existing.address = donation.address
    existing.image = donation.image

    existing.cooked_time = donation.cooked_time
    existing.expiry_time = donation.expiry_time

    existing.pickup_latitude = pickup_latitude
    existing.pickup_longitude = pickup_longitude

    # Existing quantity compatibility
    existing.quantity = donation.serves

    # Recalculate risk and expiry
    expiry_date = parse_expiry_time(
        existing.expiry_time
    )

    if expiry_date and expiry_date <= get_current_india_time():

        existing.status = "Expired"
        existing.risk_level = "Expired"

        if not existing.expired_at:
            existing.expired_at = get_current_india_time()

    else:

        existing.risk_level = calculate_risk_level(
            existing.expiry_time
        )

    db.commit()
    db.refresh(existing)

    if (
        pickup_latitude is not None
        and pickup_longitude is not None
    ):

        location_message = (
            "Pickup location updated successfully."
        )

    else:

        location_message = (
            "Donation updated successfully. "
            "The pickup address was saved, but "
            "coordinates could not be detected."
        )

    return {
        "message": "Donation Updated Successfully",

        "donation": existing,

        "pickup_latitude": existing.pickup_latitude,

        "pickup_longitude": existing.pickup_longitude,

        "location_method": location_method,

        "location_status": location_message
    }


# ==========================================================
# Delete Donation
# ==========================================================

@router.delete("/{donation_id}")
def delete_donation(
    donation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    donation = db.query(
        Donation
    ).filter(
        Donation.id == donation_id
    ).first()

    if not donation:
        raise HTTPException(
            status_code=404,
            detail="Donation not found."
        )

    if donation.donor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only delete your own donation."
        )

    db.delete(donation)
    db.commit()

    return {
        "message": "Donation Deleted Successfully"
    }