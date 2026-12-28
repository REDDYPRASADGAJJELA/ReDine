from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import SessionLocal
from app.models import Request, Donation, User, Notification
from app.dependencies import get_current_user
from app.utils.email_service import send_email
import app.schemas as schemas

from datetime import datetime
from zoneinfo import ZoneInfo
import logging


logger = logging.getLogger("redine.request_notifications")

RequestCreate = schemas.RequestCreate
RequestResponse = schemas.RequestResponse

router = APIRouter(
    prefix="/requests",
    tags=["Requests"]
)

INDIA_TIMEZONE = ZoneInfo("Asia/Kolkata")


# ==========================================
# Time and Expiry Helpers
# ==========================================

def get_current_india_time():
    return datetime.now(INDIA_TIMEZONE).replace(tzinfo=None)


def parse_expiry_time(expiry_time):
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


def check_and_update_expiry(donation, db):
    """
    Update donation expiry status.
    The caller controls when the transaction is committed.
    """

    if donation.status == "Expired":
        return True

    expiry_date = parse_expiry_time(donation.expiry_time)

    if not expiry_date:
        return False

    current_time = get_current_india_time()

    if expiry_date <= current_time:
        donation.status = "Expired"
        donation.risk_level = "Expired"

        if not donation.expired_at:
            donation.expired_at = current_time

        return True

    remaining_hours = (
        expiry_date - current_time
    ).total_seconds() / 3600

    if remaining_hours <= 2:
        donation.risk_level = "Critical"
    elif remaining_hours <= 4:
        donation.risk_level = "Warning"
    else:
        donation.risk_level = "Safe"

    return False


def reject_if_expired(donation, db):
    if check_and_update_expiry(donation, db):
        db.commit()

        raise HTTPException(
            status_code=400,
            detail=(
                "This food donation has expired and cannot "
                "be requested or approved."
            )
        )


# ==========================================
# Database Dependency
# ==========================================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# ==========================================
# Notification Helpers
# ==========================================

def create_notification(
    db,
    user_id,
    title,
    message,
    notification_type
):
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notification_type
    )

    db.add(notification)


def send_notification_email(
    recipient_email,
    subject,
    body
):
    """
    Send an email without breaking the API workflow
    if SMTP is temporarily unavailable.
    """

    if not recipient_email:
        logger.warning(
            "Cannot send notification email: recipient email is missing."
        )
        return False

    try:
        sent = send_email(
            recipient_email,
            subject,
            body
        )

        if not sent:
            logger.error(
                "Email service did not send message to %s",
                recipient_email
            )

        return sent

    except Exception:
        logger.exception(
            "Unexpected error while sending email to %s",
            recipient_email
        )
        return False


# ==========================================
# Receiver Requests Food
# ==========================================

@router.post("/")
def request_food(
    request: RequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role.lower() != "receiver":
        raise HTTPException(
            status_code=403,
            detail="Only receivers can request food."
        )

    try:
        # Lock donation to prevent simultaneous Pending requests.
        donation = (
            db.query(Donation)
            .filter(Donation.id == request.donation_id)
            .with_for_update()
            .first()
        )

        if donation is None:
            raise HTTPException(
                status_code=404,
                detail="Donation not found."
            )

        reject_if_expired(donation, db)

        if donation.status != "Available":
            raise HTTPException(
                status_code=400,
                detail="Food is no longer available."
            )

        if donation.donor_id == current_user.id:
            raise HTTPException(
                status_code=400,
                detail="You cannot request your own donation."
            )

        # Prevent duplicate active requests.
        existing = (
            db.query(Request)
            .filter(
                Request.donation_id == donation.id,
                Request.receiver_id == current_user.id,
                Request.status.in_(["Pending", "Waiting"])
            )
            .first()
        )

        if existing:
            raise HTTPException(
                status_code=400,
                detail=(
                    "You already have an active request "
                    "or waiting-list entry for this donation."
                )
            )

        # Check whether another receiver has a Pending request.
        pending_request = (
            db.query(Request)
            .filter(
                Request.donation_id == donation.id,
                Request.status == "Pending"
            )
            .first()
        )

        # ------------------------------------------
        # Waiting List
        # ------------------------------------------

        if pending_request:

            new_request = Request(
                donation_id=donation.id,
                receiver_id=current_user.id,
                status="Waiting"
            )

            db.add(new_request)

            create_notification(
                db,
                current_user.id,
                "⏳ Added to Waiting List",
                (
                    f"Your interest in '{donation.food_name}' "
                    "has been recorded. We will notify you "
                    "if the food becomes available."
                ),
                "waiting"
            )

            db.commit()
            db.refresh(new_request)

            send_notification_email(
                current_user.email,
                f"⏳ You're on the waiting list for {donation.food_name} | ReDine",
                (
                    f"Hello {current_user.name},\n\n"
                    f"Your interest in '{donation.food_name}' "
                    "has been added to the ReDine waiting list.\n"
                    "We will notify you if the donation becomes available again.\n\n"
                    "Thank you for using ReDine!"
                )
            )

            return {
                "message": "You have been added to the waiting list.",
                "request": new_request
            }

        # ------------------------------------------
        # New Pending Request or Waiting Promotion
        # ------------------------------------------

        waiting_request = (
            db.query(Request)
            .filter(
                Request.donation_id == donation.id,
                Request.receiver_id == current_user.id,
                Request.status == "Waiting"
            )
            .first()
        )

        if waiting_request:
            new_request = waiting_request
            new_request.status = "Pending"
            new_request.requested_at = datetime.utcnow()

        else:
            new_request = Request(
                donation_id=donation.id,
                receiver_id=current_user.id,
                status="Pending"
            )

            db.add(new_request)

        # Notify donor.
        create_notification(
            db,
            donation.donor_id,
            "🔔 New Food Request",
            (
                f"{current_user.name} requested your donation "
                f"'{donation.food_name}'."
            ),
            "request"
        )

        # Save database changes first.
        db.commit()
        db.refresh(new_request)

        donor = (
            db.query(User)
            .filter(User.id == donation.donor_id)
            .first()
        )

        if donor:
            send_notification_email(
                donor.email,
                f"🔔 New food request for {donation.food_name} | ReDine",
                (
                    f"Hello {donor.name},\n\n"
                    f"{current_user.name} has requested "
                    f"your food donation '{donation.food_name}'.\n"
                    "Please sign in to your ReDine donor dashboard "
                    "to review the request.\n\n"
                    "Thank you for sharing food and reducing waste!"
                )
            )

        return {
            "message": "Food Requested Successfully",
            "request": new_request
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        logger.exception("Failed to create food request.")
        raise


# ==========================================
# Receiver - My Requests
# ==========================================

@router.get(
    "/my",
    response_model=list[schemas.RequestResponse]
)
def get_my_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Return receiver requests, hiding donor contact until approval."""

    if current_user.role.lower() != "receiver":
        raise HTTPException(
            status_code=403,
            detail="Only receivers can view their requests."
        )

    requests = (
        db.query(Request)
        .options(
            joinedload(Request.receiver),
            joinedload(Request.donation).joinedload(Donation.donor)
        )
        .filter(Request.receiver_id == current_user.id)
        .order_by(Request.requested_at.desc())
        .all()
    )

    response = []

    for req in requests:

        if req.receiver is None or req.donation is None:
            continue

        donor = req.donation.donor

        if donor is None:
            continue

        approved = req.status == "Approved"

        item = RequestResponse.model_validate(req)

        # Receiver can see their own details.
        item.receiver = schemas.ReceiverInfo(
            id=req.receiver.id,
            name=req.receiver.name,
            email=req.receiver.email,
            phone=req.receiver.phone
        )

        # Donor contact details are visible only after approval.
        item.donor = schemas.DonorInfo(
            id=donor.id,
            name=donor.name,
            email=donor.email if approved else None,
            phone=donor.phone if approved else None
        )

        # Hide pickup address and coordinates before approval.
        item.donation = schemas.DonationInfo(
            id=req.donation.id,
            food_name=req.donation.food_name,
            category=req.donation.category,
            serves=req.donation.serves,
            address=req.donation.address if approved else None,
            pickup_latitude=(
                req.donation.pickup_latitude if approved else None
            ),
            pickup_longitude=(
                req.donation.pickup_longitude if approved else None
            ),
            image=req.donation.image,
            cooked_time=req.donation.cooked_time,
            expiry_time=req.donation.expiry_time,
            status=req.donation.status
        )

        response.append(item)

    return response


# ==========================================
# Donor - View Requests For My Donations
# ==========================================

@router.get(
    "/donor",
    response_model=list[schemas.RequestResponse]
)
def get_donor_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role.lower() != "donor":
        raise HTTPException(
            status_code=403,
            detail="Only donors can view requests for their donations."
        )

    requests = (
        db.query(Request)
        .options(
            joinedload(Request.receiver),
            joinedload(Request.donation)
        )
        .join(Donation)
        .filter(Donation.donor_id == current_user.id)
        .order_by(Request.requested_at.desc())
        .all()
    )

    response = []

    for req in requests:

        if req.receiver is None or req.donation is None:
            continue

        approved = req.status == "Approved"

        item = RequestResponse.model_validate(req)

        # Receiver contact information is hidden until approval.
        item.receiver = schemas.ReceiverInfo(
            id=req.receiver.id,
            name=req.receiver.name,
            email=req.receiver.email if approved else None,
            phone=req.receiver.phone if approved else None
        )

        # Donor owns this donation and can see its pickup address.
        item.donation = schemas.DonationInfo(
            id=req.donation.id,
            food_name=req.donation.food_name,
            category=req.donation.category,
            serves=req.donation.serves,
            address=req.donation.address,
            pickup_latitude=req.donation.pickup_latitude,
            pickup_longitude=req.donation.pickup_longitude,
            image=req.donation.image,
            cooked_time=req.donation.cooked_time,
            expiry_time=req.donation.expiry_time,
            status=req.donation.status
        )

        response.append(item)

    return response


# ==========================================
# Admin - Get All Requests
# ==========================================

@router.get(
    "/",
    response_model=list[schemas.RequestResponse]
)
def get_all_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role.lower() != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only administrators can view all requests."
        )

    requests = (
        db.query(Request)
        .options(
            joinedload(Request.receiver),
            joinedload(Request.donation).joinedload(Donation.donor)
        )
        .order_by(Request.requested_at.desc())
        .all()
    )

    response = []

    for req in requests:

        if (
            req.receiver is None
            or req.donation is None
            or req.donation.donor is None
        ):
            continue

        approved = req.status == "Approved"

        item = RequestResponse.model_validate(req)

        item.receiver = schemas.ReceiverInfo(
            id=req.receiver.id,
            name=req.receiver.name,
            email=req.receiver.email if approved else None,
            phone=req.receiver.phone if approved else None
        )

        item.donor = schemas.DonorInfo(
            id=req.donation.donor.id,
            name=req.donation.donor.name,
            email=req.donation.donor.email if approved else None,
            phone=req.donation.donor.phone if approved else None
        )

        item.donation = schemas.DonationInfo(
            id=req.donation.id,
            food_name=req.donation.food_name,
            category=req.donation.category,
            serves=req.donation.serves,
            address=req.donation.address if approved else None,
            pickup_latitude=(
                req.donation.pickup_latitude if approved else None
            ),
            pickup_longitude=(
                req.donation.pickup_longitude if approved else None
            ),
            image=req.donation.image,
            cooked_time=req.donation.cooked_time,
            expiry_time=req.donation.expiry_time,
            status=req.donation.status
        )

        response.append(item)

    return response


# ==========================================
# Approve Request
# ==========================================

@router.put("/{request_id}/approve")
def approve_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    try:
        request = (
            db.query(Request)
            .filter(Request.id == request_id)
            .first()
        )

        if request is None:
            raise HTTPException(
                status_code=404,
                detail="Request not found."
            )

        # Lock donation before approval.
        donation = (
            db.query(Donation)
            .filter(Donation.id == request.donation_id)
            .with_for_update()
            .first()
        )

        if donation is None:
            raise HTTPException(
                status_code=404,
                detail="Donation not found."
            )

        if current_user.role.lower() != "donor":
            raise HTTPException(
                status_code=403,
                detail="Only donors can approve requests."
            )

        if donation.donor_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="You cannot approve another donor's request."
            )

        reject_if_expired(donation, db)

        if donation.status != "Available":
            raise HTTPException(
                status_code=400,
                detail="Donation already processed."
            )

        # Re-read request after locking donation.
        request = (
            db.query(Request)
            .filter(Request.id == request_id)
            .with_for_update()
            .first()
        )

        if request is None or request.status != "Pending":
            raise HTTPException(
                status_code=400,
                detail="Only a Pending request can be approved."
            )

        receiver = (
            db.query(User)
            .filter(User.id == request.receiver_id)
            .first()
        )

        donor = (
            db.query(User)
            .filter(User.id == donation.donor_id)
            .first()
        )

        if receiver is None or donor is None:
            raise HTTPException(
                status_code=404,
                detail="Donor or receiver account could not be found."
            )

        # Approve the selected request.
        request.status = "Approved"

        # Reserve donation.
        donation.status = "Unavailable"

        # Close other Pending and Waiting requests.
        db.query(Request).filter(
            Request.donation_id == donation.id,
            Request.id != request.id,
            Request.status.in_(["Waiting", "Pending"])
        ).update(
            {"status": "Closed"},
            synchronize_session=False
        )

        food_name = donation.food_name
        pickup_address = (
            donation.address
            or "Please coordinate the pickup location with the donor."
        )

        donor_name = donor.name or "Donor"
        donor_email = donor.email or "Not provided"
        donor_phone = donor.phone or "Not provided"

        receiver_name = receiver.name or "Receiver"
        receiver_email = receiver.email or "Not provided"
        receiver_phone = receiver.phone or "Not provided"

        # ======================================
        # Receiver Dashboard Notification
        # ======================================

        create_notification(
            db,
            receiver.id,
            "🎉 Request Approved - Pickup Details",
            (
                f"Your request for '{food_name}' has been approved.\n"
                f"Donor: {donor_name}\n"
                f"Phone: {donor_phone}\n"
                f"Email: {donor_email}\n"
                f"Pickup address: {pickup_address}"
            ),
            "approved"
        )

        # ======================================
        # Donor Dashboard Notification
        # ======================================

        create_notification(
            db,
            donor.id,
            "✅ Donation Request Approved",
            (
                f"You approved {receiver_name}'s request "
                f"for '{food_name}'.\n"
                f"Receiver phone: {receiver_phone}\n"
                f"Email: {receiver_email}"
            ),
            "approved"
        )

        # Commit all database changes before sending emails.
        db.commit()

        # ======================================
        # Receiver Approval Email
        # ======================================

        send_notification_email(
            receiver.email,
            f"🎉 Your {food_name} request is approved | ReDine",
            (
                f"Hello {receiver_name},\n\n"
                f"Your request for '{food_name}' has been approved.\n\n"
                f"Donor details:\n"
                f"Name: {donor_name}\n"
                f"Phone: {donor_phone}\n"
                f"Email: {donor_email}\n\n"
                f"Pickup address:\n{pickup_address}\n\n"
                "Please coordinate the pickup directly with the donor.\n\n"
                "Thank you for using ReDine!"
            )
        )

        # ======================================
        # Donor Approval Confirmation Email
        # ======================================

        send_notification_email(
            donor.email,
            f"✅ You approved a request for {food_name} | ReDine",
            (
                f"Hello {donor_name},\n\n"
                f"You approved {receiver_name}'s request "
                f"for '{food_name}'.\n\n"
                f"Receiver details:\n"
                f"Name: {receiver_name}\n"
                f"Phone: {receiver_phone}\n"
                f"Email: {receiver_email}\n\n"
                "Please coordinate the food handover with the receiver.\n\n"
                "Thank you for using ReDine!"
            )
        )

        return {
            "message": "Request Approved Successfully",
            "request_id": request.id,
            "donation_id": donation.id,
            "status": "Approved"
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        logger.exception("Failed to approve food request.")
        raise


# ==========================================
# Reject Request - FIFO Waiting List
# ==========================================

@router.put("/{request_id}/reject")
def reject_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    try:
        request = (
            db.query(Request)
            .filter(Request.id == request_id)
            .first()
        )

        if request is None:
            raise HTTPException(
                status_code=404,
                detail="Request not found."
            )

        # Lock donation before changing request statuses.
        donation = (
            db.query(Donation)
            .filter(Donation.id == request.donation_id)
            .with_for_update()
            .first()
        )

        if donation is None:
            raise HTTPException(
                status_code=404,
                detail="Donation not found."
            )

        if current_user.role.lower() != "donor":
            raise HTTPException(
                status_code=403,
                detail="Only donors can reject requests."
            )

        if donation.donor_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="You cannot reject another donor's request."
            )

        # Re-read request after acquiring donation lock.
        request = (
            db.query(Request)
            .filter(Request.id == request_id)
            .first()
        )

        if request is None or request.status != "Pending":
            raise HTTPException(
                status_code=400,
                detail="Only a Pending request can be rejected."
            )

        request.status = "Rejected"

        # Check expiry before deciding whether to promote.
        expired = check_and_update_expiry(donation, db)

        food_name = donation.food_name

        rejected_receiver = (
            db.query(User)
            .filter(User.id == request.receiver_id)
            .first()
        )

        rejected_email = (
            rejected_receiver.email if rejected_receiver else None
        )

        rejected_name = (
            rejected_receiver.name if rejected_receiver else "there"
        )

        # Notify rejected receiver.
        create_notification(
            db,
            request.receiver_id,
            "😔 Request Rejected",
            (
                f"Your request for '{food_name}' "
                "has been rejected by the donor."
            ),
            "rejected"
        )

        promoted_receiver = None
        promoted_request = None

        # ======================================
        # Promote Only the Earliest Waiting Request
        # ======================================

        if not expired and donation.status == "Available":

            promoted_request = (
                db.query(Request)
                .filter(
                    Request.donation_id == donation.id,
                    Request.status == "Waiting"
                )
                .order_by(
                    Request.requested_at.asc(),
                    Request.id.asc()
                )
                .with_for_update()
                .first()
            )

            if promoted_request:

                promoted_request.status = "Pending"

                promoted_receiver = (
                    db.query(User)
                    .filter(
                        User.id == promoted_request.receiver_id
                    )
                    .first()
                )

                # Notify only the promoted receiver.
                create_notification(
                    db,
                    promoted_request.receiver_id,
                    "🔔 Your Request Is Now Under Review",
                    (
                        f"Your turn has arrived for '{food_name}'. "
                        "Your request has been moved from the waiting "
                        "list to Pending. The donor can now review it."
                    ),
                    "request"
                )

        # All other Waiting requests remain unchanged.

        promoted_email = (
            promoted_receiver.email
            if promoted_receiver else None
        )

        promoted_name = (
            promoted_receiver.name
            if promoted_receiver else "there"
        )

        # Commit database changes before attempting email delivery.
        db.commit()

        # ======================================
        # Email: Rejected Receiver
        # ======================================

        send_notification_email(
            rejected_email,
            f"😔 Update about your {food_name} request | ReDine",
            (
                f"Hello {rejected_name},\n\n"
                f"Your request for '{food_name}' "
                "has been rejected by the donor.\n"
                "You can continue exploring other available "
                "food donations on ReDine.\n\n"
                "Thank you for being part of ReDine!"
            )
        )

        # ======================================
        # Email: Only the Promoted Receiver
        # ======================================

        if promoted_request and promoted_receiver:

            send_notification_email(
                promoted_email,
                f"🔔 Your turn for {food_name} | ReDine",
                (
                    f"Hello {promoted_name},\n\n"
                    f"Your turn has arrived for '{food_name}'.\n"
                    "Your request has been moved from the waiting "
                    "list to Pending.\n"
                    "The donor can now review it.\n"
                    "Please sign in to your ReDine account "
                    "to check its status.\n\n"
                    "Thank you for using ReDine!"
                )
            )

        return {
            "message": "Request Rejected Successfully",
            "promoted_request_id": (
                promoted_request.id if promoted_request else None
            ),
            "promoted_receiver_id": (
                promoted_request.receiver_id
                if promoted_request else None
            ),
            "waiting_list_promoted": (
                promoted_request is not None
            ),
            "donation_expired": expired
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        logger.exception("Failed to reject food request.")
        raise