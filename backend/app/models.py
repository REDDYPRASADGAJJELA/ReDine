
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    Boolean,
    Float
)

from sqlalchemy.orm import relationship
from datetime import datetime

from app.database import Base


# =====================================
# User Model
# =====================================

class User(Base):
    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String(100),
        nullable=False
    )

    email = Column(
        String(100),
        unique=True,
        nullable=False
    )

    password = Column(
        String(255),
        nullable=True
    )

    phone = Column(
        String(20)
    )

    role = Column(
        String(20),
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    donations = relationship(
        "Donation",
        back_populates="donor"
    )

    requests = relationship(
        "Request",
        back_populates="receiver"
    )

    notifications = relationship(
        "Notification",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    social_accounts = relationship(
        "SocialAccount",
        back_populates="user",
        cascade="all, delete-orphan"
    )


# =====================================
# Social Account Model
# =====================================

class SocialAccount(Base):
    __tablename__ = "social_accounts"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    provider = Column(
        String(20),
        nullable=False
    )

    provider_user_id = Column(
        String(255),
        nullable=False
    )

    user = relationship(
        "User",
        back_populates="social_accounts"
    )


# =====================================
# Donation Model
# =====================================

class Donation(Base):
    __tablename__ = "donations"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    donor_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    food_name = Column(
        String(100),
        nullable=False
    )

    category = Column(
        String(50),
        nullable=False
    )

    quantity = Column(
        String(50),
        nullable=False
    )

    serves = Column(
        String(20),
        nullable=False
    )

    # =====================================
    # Pickup Address
    # =====================================

    address = Column(
        String(255),
        nullable=False
    )

    # =====================================
    # Pickup Coordinates
    # =====================================

    pickup_latitude = Column(
        Float,
        nullable=True
    )

    pickup_longitude = Column(
        Float,
        nullable=True
    )

    image = Column(
        String(255),
        nullable=True
    )

    # =====================================
    # Food Preparation and Expiry
    # =====================================

    cooked_time = Column(
        String(100),
        nullable=True
    )

    expiry_time = Column(
        String(100),
        nullable=True
    )

    # =====================================
    # Food Availability Status
    # =====================================

    status = Column(
        String(20),
        default="Available"
    )

    # =====================================
    # FOOD EXPIRY RISK ANALYSIS
    # =====================================

    risk_level = Column(
        String(20),
        default="Safe",
        nullable=False
    )

    storage_condition = Column(
        String(50),
        nullable=True
    )

    # =====================================
    # EXPIRY WARNING TRACKING
    # =====================================

    warning_4h_sent = Column(
        Boolean,
        default=False,
        nullable=False
    )

    warning_2h_sent = Column(
        Boolean,
        default=False,
        nullable=False
    )

    # =====================================
    # AUTOMATIC EXPIRY RECORD
    # =====================================

    expired_at = Column(
        DateTime,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    # =====================================
    # Relationships
    # =====================================

    donor = relationship(
        "User",
        back_populates="donations"
    )

    requests = relationship(
        "Request",
        back_populates="donation"
    )


# =====================================
# Request Model
# =====================================

class Request(Base):
    __tablename__ = "requests"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    donation_id = Column(
        Integer,
        ForeignKey("donations.id"),
        nullable=False
    )

    receiver_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    status = Column(
        String(20),
        default="Pending"
    )

    requested_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    donation = relationship(
        "Donation",
        back_populates="requests"
    )

    receiver = relationship(
        "User",
        back_populates="requests"
    )


# =====================================
# Notification Model
# =====================================

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    title = Column(
        String(200),
        nullable=False
    )

    message = Column(
        String(500),
        nullable=False
    )

    type = Column(
        String(50),
        default="info"
    )

    is_read = Column(
        Boolean,
        default=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    # =====================================
    # EMAIL DELIVERY TRACKING
    # =====================================

    email_sent = Column(
        Boolean,
        default=False,
        nullable=False
    )

    email_sent_at = Column(
        DateTime,
        nullable=True
    )

    user = relationship(
        "User",
        back_populates="notifications"
    )

class PasswordResetOTP(Base):
    __tablename__ = "password_reset_otps"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True
    )

    otp_hash = Column(
        String(64),
        nullable=False
    )

    expires_at = Column(
        DateTime,
        nullable=False
    )

    attempts = Column(
        Integer,
        default=0,
        nullable=False
    )

    last_sent_at = Column(
        DateTime,
        nullable=False
    )

    reset_token_hash = Column(
        String(64),
        nullable=True
    )

    reset_token_expires_at = Column(
        DateTime,
        nullable=True
    )

    verified_at = Column(
        DateTime,
        nullable=True
    )

    used_at = Column(
        DateTime,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )