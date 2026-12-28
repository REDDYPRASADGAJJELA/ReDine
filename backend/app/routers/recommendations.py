from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Donation, User
from app.dependencies import get_current_user

import json
import math
import re
import threading
import time
from datetime import datetime
from zoneinfo import ZoneInfo

from urllib.parse import quote
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError


# ==========================================================
# Router
# ==========================================================

router = APIRouter(
    prefix="/recommendations",
    tags=["Smart Matching"]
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
# Request Schema
# ==========================================================

class RecommendationRequest(BaseModel):
    people_required: int = Field(
        ...,
        ge=1,
        le=1000,
        description="Approximate number of people requiring food"
    )

    latitude: float | None = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitude: float | None = Field(
        default=None,
        ge=-180,
        le=180
    )

    location: str | None = None


# ==========================================================
# Geocoding Cache
# ==========================================================

_geocode_cache = {}
_geocode_lock = threading.Lock()
_last_geocode_time = 0.0


# ==========================================================
# Location Aliases
# ==========================================================

LOCATION_ALIASES = {
    "tirupathi": "tirupati",
    "tirupathy": "tirupati",
    "tirupathi city": "tirupati",
    "thirupathi": "tirupati",
    "thirupathy": "tirupati",
}


# ==========================================================
# Normalize Location Text
# ==========================================================

def normalize_location_text(value: str) -> str:
    value = " ".join(value.strip().split())

    if not value:
        return ""

    parts = [
        part.strip()
        for part in value.split(",")
        if part.strip()
    ]

    normalized_parts = []

    for part in parts:
        normalized_parts.append(
            LOCATION_ALIASES.get(part.lower(), part)
        )

    return ", ".join(normalized_parts)


# ==========================================================
# Validate Coordinates
# ==========================================================

def is_valid_coordinates(latitude, longitude) -> bool:
    """
    Validate coordinate values before using them.

    Rejects:
    - Missing coordinates
    - Non-numeric values
    - NaN and infinity
    - Values outside valid geographic ranges
    - The known placeholder pair (-90, -180)
    """

    if latitude is None or longitude is None:
        return False

    try:
        latitude = float(latitude)
        longitude = float(longitude)
    except (TypeError, ValueError, OverflowError):
        return False

    if not math.isfinite(latitude) or not math.isfinite(longitude):
        return False

    if not (-90 <= latitude <= 90):
        return False

    if not (-180 <= longitude <= 180):
        return False

    if latitude == -90 and longitude == -180:
        return False

    return True


# ==========================================================
# Nominatim Geocoding
# ==========================================================

def search_nominatim(address: str):
    """
    Search OpenStreetMap Nominatim for an Indian location.

    Candidate results are scored using matching address tokens,
    country, state, locality and place type.
    """

    global _last_geocode_time

    if not address or not address.strip():
        return None

    clean_address = normalize_location_text(address)

    if not clean_address:
        return None

    cache_key = clean_address.lower()

    with _geocode_lock:

        if cache_key in _geocode_cache:
            return _geocode_cache[cache_key]

        elapsed = time.time() - _last_geocode_time

        if elapsed < 1.1:
            time.sleep(1.1 - elapsed)

        url = (
            "https://nominatim.openstreetmap.org/search"
            f"?q={quote(clean_address)}"
            "&format=json"
            "&addressdetails=1"
            "&limit=8"
            "&countrycodes=in"
        )

        request = Request(
            url,
            headers={
                "User-Agent": "ReDine-Food-Sharing-App/1.0"
            }
        )

        try:
            with urlopen(request, timeout=10) as response:
                data = json.loads(
                    response.read().decode("utf-8")
                )

            _last_geocode_time = time.time()

        except HTTPError as error:
            raise HTTPException(
                status_code=503,
                detail=f"Location service error: {error.code}"
            )

        except URLError:
            raise HTTPException(
                status_code=503,
                detail="Unable to connect to the location service."
            )

        except Exception:
            raise HTTPException(
                status_code=503,
                detail="Unable to process the receiver location."
            )

    if not data:
        return None

    query_text = clean_address.lower()

    query_tokens = {
        token
        for token in re.findall(r"[a-zA-Z0-9]+", query_text)
        if len(token) >= 3
    }

    parts = [
        part.strip().lower()
        for part in clean_address.split(",")
        if part.strip()
    ]

    best_candidate = None
    best_score = float("-inf")

    preferred_types = {
        "city",
        "town",
        "village",
        "suburb",
        "neighbourhood",
        "quarter",
        "residential"
    }

    road_types = {
        "road",
        "motorway",
        "track",
        "path"
    }

    for candidate in data:
        try:
            latitude = float(candidate["lat"])
            longitude = float(candidate["lon"])
        except (KeyError, TypeError, ValueError, OverflowError):
            continue

        if not is_valid_coordinates(latitude, longitude):
            continue

        address_details = candidate.get("address") or {}

        display_name = (
            candidate.get("display_name") or ""
        ).lower()

        candidate_text = (
            display_name
            + " "
            + " ".join(
                str(value)
                for value in address_details.values()
            )
        ).lower()

        candidate_tokens = set(
            re.findall(r"[a-zA-Z0-9]+", candidate_text)
        )

        score = len(query_tokens & candidate_tokens) * 5

        country = str(
            address_details.get("country", "")
        ).lower()

        country_code = str(
            address_details.get("country_code", "")
        ).lower()

        if country == "india" or country_code == "in":
            score += 30

        state = str(
            address_details.get("state", "")
        ).lower()

        expected_states = (
            "andhra pradesh",
            "tamil nadu",
            "telangana",
            "karnataka",
            "kerala",
            "maharashtra"
        )

        for expected_state in expected_states:
            if expected_state in query_text:
                if expected_state in state:
                    score += 25

        location_fields = (
            "city",
            "town",
            "municipality",
            "village",
            "county",
            "state_district",
            "district",
            "suburb",
            "neighbourhood"
        )

        location_values = [
            str(address_details[field]).lower()
            for field in location_fields
            if address_details.get(field)
        ]

        for part in parts:
            if part in {
                "india",
                "andhra pradesh",
                "tamil nadu",
                "telangana",
                "karnataka",
                "kerala",
                "maharashtra"
            }:
                continue

            if len(part) < 3:
                continue

            if any(
                part in location_value
                or location_value in part
                for location_value in location_values
            ):
                score += 20

            if len(part) >= 4 and part in candidate_text:
                score += 10

        place_type = str(
            candidate.get("type", "")
        ).lower()

        if place_type in preferred_types:
            score += 8

        if place_type in road_types:
            score -= 5

        if score > best_score:
            best_score = score
            best_candidate = {
                "latitude": latitude,
                "longitude": longitude
            }

    if best_candidate is not None:
        with _geocode_lock:
            _geocode_cache[cache_key] = best_candidate

    return best_candidate


# ==========================================================
# Build Location Search Candidates
# ==========================================================

def build_location_candidates(address: str):
    """
    Try the original address first, then progressively broader
    combinations of its components.
    """

    clean_address = normalize_location_text(address)

    if not clean_address:
        return []

    parts = [
        part.strip()
        for part in clean_address.split(",")
        if part.strip()
    ]

    candidates = []

    def add_candidate(value):
        value = normalize_location_text(value)

        if value and value.lower() not in {
            item.lower() for item in candidates
        }:
            candidates.append(value)

    # Always try the full address first.
    add_candidate(clean_address)

    # Try swapping the first two address components.
    if len(parts) >= 3:
        add_candidate(
            ", ".join([parts[1], parts[0]] + parts[2:])
        )

    # Try the first component with the broader location.
    if len(parts) >= 3:
        add_candidate(
            ", ".join([parts[0]] + parts[2:])
        )

    # Try the second component with the broader location.
    if len(parts) >= 3:
        add_candidate(
            ", ".join([parts[1]] + parts[2:])
        )

    # Try the first component with India.
    if parts and parts[0].lower() not in {
        "india",
        "tamil nadu",
        "andhra pradesh",
        "telangana",
        "kerala",
        "karnataka",
        "maharashtra"
    }:
        add_candidate(f"{parts[0]}, India")

    # Try meaningful individual address components.
    excluded_parts = {
        "india",
        "tamil nadu",
        "andhra pradesh",
        "telangana",
        "kerala",
        "karnataka",
        "maharashtra",
        "delhi",
        "pondicherry",
        "puducherry"
    }

    for part in parts:
        if part.lower() not in excluded_parts and len(part) >= 3:
            add_candidate(part)

    # Last-resort broader search.
    if len(parts) >= 2 and parts[-1].lower() != "india":
        add_candidate(f"{parts[-1]}, India")

    return candidates


# ==========================================================
# Geocode Receiver Address
# ==========================================================

def geocode_address(address: str):
    if not address or not address.strip():
        raise HTTPException(
            status_code=400,
            detail="Receiver location is required."
        )

    clean_address = normalize_location_text(address)

    invalid_placeholders = {
        "string",
        "test",
        "unknown",
        "none",
        "null",
        "n/a",
        "na",
        "your location",
        "enter location",
        "123 main street",
        "123 main street, city, country"
    }

    if clean_address.lower() in invalid_placeholders:
        raise HTTPException(
            status_code=400,
            detail=(
                "Please enter a real address, area, town, or city. "
                "Example: Krishnankoil, Tamil Nadu, India."
            )
        )

    candidates = build_location_candidates(clean_address)

    if not candidates:
        raise HTTPException(
            status_code=400,
            detail="Receiver location is required."
        )

    for candidate in candidates:
        coordinates = search_nominatim(candidate)

        if coordinates is not None:
            original_key = clean_address.lower()

            with _geocode_lock:
                _geocode_cache[original_key] = coordinates

            return coordinates

    raise HTTPException(
        status_code=400,
        detail=(
            "Receiver location could not be found. "
            "Please enter a nearby city, town, area, or locality."
        )
    )


# ==========================================================
# Haversine Distance
# ==========================================================

def calculate_distance(
    latitude1: float,
    longitude1: float,
    latitude2: float,
    longitude2: float
) -> float:
    """
    Calculate straight-line distance between two coordinates,
    in kilometres, using the Haversine formula.
    """

    if not is_valid_coordinates(latitude1, longitude1):
        raise ValueError("Invalid starting coordinates.")

    if not is_valid_coordinates(latitude2, longitude2):
        raise ValueError("Invalid destination coordinates.")

    latitude1 = float(latitude1)
    longitude1 = float(longitude1)
    latitude2 = float(latitude2)
    longitude2 = float(longitude2)

    earth_radius_km = 6371.0

    lat1 = math.radians(latitude1)
    lon1 = math.radians(longitude1)
    lat2 = math.radians(latitude2)
    lon2 = math.radians(longitude2)

    delta_lat = lat2 - lat1
    delta_lon = lon2 - lon1

    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(delta_lon / 2) ** 2
    )

    # Protect against floating-point rounding errors.
    a = max(0.0, min(1.0, a))

    c = 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1.0 - a)
    )

    return earth_radius_km * c


# ==========================================================
# Convert "serves" Field to Integer
# ==========================================================

def parse_serves(value) -> int:
    if value is None:
        return 0

    numbers = re.findall(r"\d+", str(value))

    if not numbers:
        return 0

    try:
        return int(numbers[0])
    except (ValueError, OverflowError):
        return 0


# ==========================================================
# Smart Food Expiry Validation
# ==========================================================

INDIA_TIMEZONE = ZoneInfo("Asia/Kolkata")
EXPIRING_SOON_HOURS = 2


def parse_expiry_datetime(value):
    """
    Parse HTML datetime-local values such as:
    2026-10-06T11:28

    Also supports ISO datetime strings with seconds or timezone.

    Datetimes without timezone information are interpreted as IST.
    Returns None when the value is missing or invalid.
    """

    if value is None:
        return None

    text_value = str(value).strip()

    if not text_value:
        return None

    # Support ISO UTC suffix.
    if text_value.endswith("Z"):
        text_value = text_value[:-1] + "+00:00"

    try:
        expiry_datetime = datetime.fromisoformat(text_value)
    except (TypeError, ValueError, OverflowError):
        return None

    if expiry_datetime.tzinfo is None:
        expiry_datetime = expiry_datetime.replace(
            tzinfo=INDIA_TIMEZONE
        )
    else:
        expiry_datetime = expiry_datetime.astimezone(
            INDIA_TIMEZONE
        )

    return expiry_datetime


def get_expiry_status(value, now=None):
    """
    Return (status, minutes_until_expiry).

    Status:
      fresh         - More than 2 hours remain.
      expiring_soon - 0 to 2 hours remain.
      expired       - The expiry time has passed.
      invalid       - The expiry value is missing or invalid.
    """

    expiry_datetime = parse_expiry_datetime(value)

    if expiry_datetime is None:
        return "invalid", None

    current_time = now or datetime.now(INDIA_TIMEZONE)

    if current_time.tzinfo is None:
        current_time = current_time.replace(
            tzinfo=INDIA_TIMEZONE
        )
    else:
        current_time = current_time.astimezone(
            INDIA_TIMEZONE
        )

    seconds_remaining = (
        expiry_datetime - current_time
    ).total_seconds()

    if seconds_remaining <= 0:
        return "expired", 0

    minutes_remaining = int(seconds_remaining // 60)

    if seconds_remaining <= EXPIRING_SOON_HOURS * 3600:
        return "expiring_soon", minutes_remaining

    return "fresh", minutes_remaining


# ==========================================================
# Calculate Smart Match Score
# ==========================================================

def calculate_match_score(
    serves: int,
    people_required: int,
    distance_km: float
) -> float:

    # Serving suitability score: maximum 60.
    if serves <= 0:
        serving_score = 0

    elif serves >= people_required:
        excess = serves - people_required

        serving_score = max(
            0,
            60 - min(excess * 5, 30)
        )

    else:
        shortage = people_required - serves

        serving_score = max(
            0,
            60 - min(shortage * 15, 60)
        )

    # Distance score: maximum 40.
    distance_score = max(
        0,
        40 - min(distance_km * 4, 40)
    )

    return round(
        serving_score + distance_score,
        2
    )


# ==========================================================
# Smart Food Recommendation Endpoint
# ==========================================================

@router.post("/")
def get_recommendations(
    recommendation: RecommendationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # ------------------------------------------------------
    # Receiver Only
    # ------------------------------------------------------

    if current_user.role.lower() != "receiver":
        raise HTTPException(
            status_code=403,
            detail="Smart matching is available only for receivers."
        )

    # ------------------------------------------------------
    # Validate People Requirement
    # ------------------------------------------------------

    if recommendation.people_required < 1:
        raise HTTPException(
            status_code=400,
            detail="People required must be at least 1."
        )

    # ------------------------------------------------------
    # Determine Receiver Location
    # ------------------------------------------------------
    # Priority:
    # 1. Manually entered address, if provided.
    # 2. Valid GPS coordinates, as a fallback.
    #
    # This avoids using stale GPS coordinates when the receiver
    # intentionally enters a different receiving location.
    # ------------------------------------------------------

    receiver_location_text = (
        recommendation.location or ""
    ).strip()

    if receiver_location_text:
        coordinates = geocode_address(receiver_location_text)

        receiver_latitude = coordinates["latitude"]
        receiver_longitude = coordinates["longitude"]

    elif is_valid_coordinates(
        recommendation.latitude,
        recommendation.longitude
    ):
        receiver_latitude = float(recommendation.latitude)
        receiver_longitude = float(recommendation.longitude)

    else:
        raise HTTPException(
            status_code=400,
            detail=(
                "Provide a valid receiver address or valid "
                "latitude and longitude coordinates."
            )
        )

    # ------------------------------------------------------
    # Get Available Donations
    # ------------------------------------------------------

    donations = db.query(Donation).filter(
        Donation.status == "Available"
    ).all()

    matched_food = []
    expiry_filtered_count = 0

    # ------------------------------------------------------
    # Process Donations
    # ------------------------------------------------------

    for donation in donations:

        # --------------------------------------------------
        # Smart Food Expiry Protection
        # --------------------------------------------------

        expiry_status, minutes_until_expiry = get_expiry_status(
            donation.expiry_time
        )

        # Do not recommend expired food or food whose expiry
        # cannot be verified because its value is missing/invalid.
        if expiry_status in {"expired", "invalid"}:
            expiry_filtered_count += 1
            continue

        # Skip donations without valid pickup coordinates.
        if not is_valid_coordinates(
            donation.pickup_latitude,
            donation.pickup_longitude
        ):
            continue

        serves = parse_serves(donation.serves)

        if serves <= 0:
            continue

        # Calculate distance using stored donor coordinates.
        try:
            distance_km = calculate_distance(
                receiver_latitude,
                receiver_longitude,
                float(donation.pickup_latitude),
                float(donation.pickup_longitude)
            )
        except (TypeError, ValueError, OverflowError):
            # Never invent a distance when coordinates are invalid.
            continue

        score = calculate_match_score(
            serves,
            recommendation.people_required,
            distance_km
        )

        # --------------------------------------------------
        # Donor Details
        # --------------------------------------------------

        donor_details = None

        if donation.donor:
            donor_details = {
                "name": donation.donor.name,
                "email": donation.donor.email,
                "phone": donation.donor.phone
            }

        # --------------------------------------------------
        # Recommendation Result
        # --------------------------------------------------

        matched_food.append({
            "donation_id": donation.id,
            "food_name": donation.food_name,
            "category": donation.category,
            "quantity": donation.quantity,
            "serves": serves,
            "address": donation.address,
            "image": donation.image,
            "cooked_time": donation.cooked_time,
            "expiry_time": donation.expiry_time,
            "expiry_status": expiry_status,
            "minutes_until_expiry": minutes_until_expiry,
            "status": donation.status,
            "donor": donor_details,
            "distance_km": round(distance_km, 2),
            "match_score": score
        })

    # ------------------------------------------------------
    # Sort Best Matches First
    # ------------------------------------------------------

    matched_food.sort(
        key=lambda item: (
            -item["match_score"],
            item["distance_km"]
        )
    )

    # ------------------------------------------------------
    # Return Top 10 Recommendations
    # ------------------------------------------------------

    top_recommendations = matched_food[:10]

    return {
        "message": "Smart recommendations generated successfully.",
        "receiver_location": {
            "latitude": receiver_latitude,
            "longitude": receiver_longitude
        },
        "people_required": recommendation.people_required,
        "total_available_donations": len(donations),
        "expiry_filtered_donations": expiry_filtered_count,
        "recommendations": top_recommendations
    }