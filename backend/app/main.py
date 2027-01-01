
import asyncio
import logging
import os
from contextlib import asynccontextmanager, suppress

print("===== ReDine Backend Started =====")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from app.database import engine, Base, SessionLocal
from app.models import Location

from app.routers import (
    notifications,
    auth,
    donations,
    requests,
    upload,
    users,
    recommendations,
    locations,
)


# =====================================
# Logging Configuration
# =====================================
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("redine.expiry")


# =====================================
# Upload Configuration
# =====================================
UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "/app/uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# =====================================
# Create Database Tables
# =====================================
Base.metadata.create_all(bind=engine)


# =====================================
# Background Expiry Check
# =====================================
EXPIRY_CHECK_INTERVAL = 45


def run_expiry_check():
    """Create a database session and update expired donations."""
    db = SessionLocal()

    try:
        donations.refresh_expiry_states(db)
        logger.info("Donation expiry check completed successfully.")

    except Exception:
        db.rollback()
        logger.exception("Background donation expiry check failed.")

    finally:
        db.close()


async def expiry_scheduler():
    """Periodically check donation expiry in the background."""
    logger.info("ReDine expiry scheduler started.")

    while True:
        await asyncio.to_thread(run_expiry_check)
        await asyncio.sleep(EXPIRY_CHECK_INTERVAL)


@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler_task = asyncio.create_task(expiry_scheduler())

    logger.info("ReDine background services initialized.")

    try:
        yield

    finally:
        scheduler_task.cancel()

        with suppress(asyncio.CancelledError):
            await scheduler_task

        logger.info("ReDine expiry scheduler stopped.")


# =====================================
# FastAPI App
# =====================================
fastapi_app = FastAPI(
    title="ReDine API",
    version="1.0.0",
    description="Backend API for ReDine Food Donation Platform",
    lifespan=lifespan,
)


# =====================================
# Serve Uploaded Images
# =====================================
fastapi_app.mount(
    "/uploads",
    StaticFiles(directory=UPLOAD_FOLDER),
    name="uploads",
)


# =====================================
# Routers
# =====================================
fastapi_app.include_router(auth.router)
fastapi_app.include_router(donations.router)
fastapi_app.include_router(requests.router)
fastapi_app.include_router(upload.router)
fastapi_app.include_router(users.router)
fastapi_app.include_router(notifications.router)
fastapi_app.include_router(recommendations.router)
fastapi_app.include_router(locations.router)


# =====================================
# Home Route
# =====================================
@fastapi_app.get("/")
def home():
    return {
        "status": "success",
        "message": "Welcome to ReDine API",
    }


# =====================================
# Database Test Route
# =====================================
@fastapi_app.get("/test-db")
def test_database():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))

        total_locations = conn.execute(
            text("SELECT COUNT(*) FROM locations")
        ).scalar()

    return {
        "status": "success",
        "message": "Database Connected Successfully",
        "total_locations": total_locations
    }


# =====================================
# CORS Configuration
# =====================================
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5175",

    # Mobile testing through laptop Wi-Fi IP
    "http://YOUR-LAPTOP-IP:5173",

    # Production Frontend
    "https://redine-food-donation.netlify.app",
    "https://re-dine.vercel.app",
]


# =====================================
# Wrap Application With CORS
# =====================================
app = CORSMiddleware(
    app=fastapi_app,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
