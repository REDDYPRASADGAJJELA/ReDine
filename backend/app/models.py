
from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    Boolean,
    Float,
    UniqueConstraint,
)

from sqlalchemy.orm import relationship

from app.database import Base


# =====================================
# User Model
# =====================================

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password = Column(String(255), nullable=True)
    phone = Column(String(20))
    role = Column(String(20), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    donations = relationship("Donation", back_populates="donor")
    requests = relationship("Request", back_populates="receiver")

    notifications = relationship(
        "Notification",
        back_populates="user",
        cascade="all, delete-orphan",
    )

    social_accounts = relationship(
        "SocialAccount",
        back_populates="user",
        cascade="all, delete-orphan",
    )


# =====================================
# Social Account Model
# =====================================

class SocialAccount(Base):
    __tablename__ = "social_accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    provider = Column(String(20), nullable=False)
    provider_user_id = Column(String(255), nullable=False)

    user = relationship("User", back_populates="social_accounts")


# =====================================
# Donation Model
# =====================================

class Donation(Base):
    __tablename__ = "donations"

    id = Column(Integer, primary_key=True, index=True)
    donor_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    food_name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False)
    quantity = Column(String(50), nullable=False)
    serves = Column(String(20), nullable=False)

    address = Column(String(255), nullable=False)

    pickup_latitude = Column(Float, nullable=True)
    pickup_longitude = Column(Float, nullable=True)

    image = Column(String(255), nullable=True)

    cooked_time = Column(String(100), nullable=True)
    expiry_time = Column(String(100), nullable=True)

    status = Column(String(20), default="Available")

    risk_level = Column(
        String(20),
        default="Safe",
        nullable=False,
    )

    storage_condition = Column(String(50), nullable=True)

    warning_4h_sent = Column(Boolean, default=False, nullable=False)
    warning_2h_sent = Column(Boolean, default=False, nullable=False)

    expired_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    donor = relationship("User", back_populates="donations")
    requests = relationship("Request", back_populates="donation")


# =====================================
# Request Model
# =====================================

class Request(Base):
    __tablename__ = "requests"

    id = Column(Integer, primary_key=True, index=True)

    donation_id = Column(
        Integer,
        ForeignKey("donations.id"),
        nullable=False,
    )

    receiver_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    status = Column(String(20), default="Pending")
    requested_at = Column(DateTime, default=datetime.utcnow)

    donation = relationship("Donation", back_populates="requests")
    receiver = relationship("User", back_populates="requests")


# =====================================
# Notification Model
# =====================================

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    title = Column(String(200), nullable=False)
    message = Column(String(500), nullable=False)
    type = Column(String(50), default="info")
    is_read = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.utcnow)

    email_sent = Column(Boolean, default=False, nullable=False)
    email_sent_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="notifications")


# =====================================
# Password Reset OTP Model
# =====================================

class PasswordResetOTP(Base):
    __tablename__ = "password_reset_otps"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )

    otp_hash = Column(String(64), nullable=False)
    expires_at = Column(DateTime, nullable=False)

    attempts = Column(Integer, default=0, nullable=False)
    last_sent_at = Column(DateTime, nullable=False)

    reset_token_hash = Column(String(64), nullable=True)
    reset_token_expires_at = Column(DateTime, nullable=True)

    verified_at = Column(DateTime, nullable=True)
    used_at = Column(DateTime, nullable=True)

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )


# =====================================
# Indian Location Model
# =====================================

class Location(Base):
    __tablename__ = "locations"

    id = Column(Integer, primary_key=True, index=True)

    office_name = Column(String(200), nullable=False)
    district = Column(String(150), nullable=True)
    state = Column(String(150), nullable=False)

    pincode = Column(String(6), nullable=True)

    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    office_type = Column(String(50), nullable=True)

    __table_args__ = (
        UniqueConstraint(
            "office_name",
            "pincode",
            "district",
            "state",
            name="uq_location_office_pincode_district",
        ),
    )
