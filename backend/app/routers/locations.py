
import logging
import re

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Location

router = APIRouter(prefix="/locations", tags=["Locations"])

logger = logging.getLogger("redine.locations")


def clean_locality_name(name):
    if not name:
        return ""

    name = re.sub(
        r"\s+(COURT COMPLEX|NORTH|SOUTH|EAST|WEST)?\s*(SO|BO|HO)$",
        "",
        name.strip(),
        flags=re.IGNORECASE,
    )

    return name.strip()


def format_location(location):
    locality = clean_locality_name(location.office_name)

    return {
        "name": locality,
        "label": ", ".join(
            str(value)
            for value in [
                locality,
                location.district,
                location.state,
                location.pincode,
            ]
            if value
        ),
        "latitude": location.latitude,
        "longitude": location.longitude,
        "city": locality,
        "district": location.district,
        "state": location.state,
        "country": "India",
        "postcode": location.pincode,
        "type": location.office_type,
    }


@router.get("/search")
def search_locations(
    q: str = Query(..., min_length=2, max_length=150),
    limit: int = Query(8, ge=1, le=20),
    db: Session = Depends(get_db),
):
    search_text = q.strip()

    if not search_text:
        return {
            "status": "success",
            "query": q,
            "count": 0,
            "results": [],
        }

    pattern = f"%{search_text}%"

    records = (
        db.query(Location)
        .filter(
            or_(
                Location.office_name.ilike(pattern),
                Location.district.ilike(pattern),
                Location.state.ilike(pattern),
                Location.pincode.ilike(pattern),
            )
        )
        .limit(limit * 10)
        .all()
    )

    # Group records by cleaned locality, district and state.
    grouped = {}

    for location in records:
        locality = clean_locality_name(location.office_name)

        if not locality:
            continue

        key = (
            locality.casefold(),
            (location.district or "").casefold(),
            (location.state or "").casefold(),
        )

        existing = grouped.get(key)

        # Prefer the main SO record over North/South/Court Complex.
        priority = (
            0 if location.office_name.strip().casefold()
            == f"{locality} so".casefold()
            else 1
        )

        if existing is None:
            grouped[key] = (priority, location)

        elif priority < existing[0]:
            grouped[key] = (priority, location)

    results = [
        format_location(item[1])
        for item in grouped.values()
    ]

    # Exact locality-name matches first.
    results.sort(
        key=lambda item: (
            0 if item["name"].casefold() == search_text.casefold()
            else 1,
            item["name"].casefold(),
        )
    )

    results = results[:limit]

    return {
        "status": "success",
        "query": search_text,
        "count": len(results),
        "results": results,
    }


@router.get("/places")
def search_places(
    q: str = Query(..., min_length=2, max_length=150),
    category: str = Query("all"),
):
    return {
        "status": "success",
        "query": q,
        "category": category,
        "count": 0,
        "results": [],
        "message": "POI search provider is not configured yet.",
    }
