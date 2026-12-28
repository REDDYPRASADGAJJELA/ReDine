
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# ==========================
# User Schemas
# ==========================

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: str
    role: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    name: str
    phone: str


# ==========================
# Donor Information
# ==========================

class DonorInfo(BaseModel):
    id: int
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

    class Config:
        from_attributes = True


# ==========================
# Donation Schemas
# ==========================

class DonationCreate(BaseModel):
    food_name: str
    category: str
    serves: str
    address: str

    pickup_latitude: Optional[float] = None
    pickup_longitude: Optional[float] = None

    image: Optional[str] = None
    cooked_time: Optional[str] = None
    expiry_time: Optional[str] = None


class DonationResponse(BaseModel):
    id: int
    donor_id: int
    food_name: str
    category: str
    serves: str
    address: str

    pickup_latitude: Optional[float] = None
    pickup_longitude: Optional[float] = None

    image: Optional[str] = None
    cooked_time: Optional[str] = None
    expiry_time: Optional[str] = None
    status: str

    donor: Optional[DonorInfo] = None

    class Config:
        from_attributes = True


class DonationInfo(BaseModel):
    id: int
    food_name: str
    category: str
    serves: str
    address: Optional[str] = None

    pickup_latitude: Optional[float] = None
    pickup_longitude: Optional[float] = None

    image: Optional[str] = None
    cooked_time: Optional[str] = None
    expiry_time: Optional[str] = None
    status: str

    class Config:
        from_attributes = True


# ==========================
# Receiver Information
# ==========================

class ReceiverInfo(BaseModel):
    id: int
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

    class Config:
        from_attributes = True


# ==========================
# Request Schemas
# ==========================

class RequestCreate(BaseModel):
    donation_id: int


class RequestResponse(BaseModel):
    id: int
    donation_id: int
    receiver_id: int
    status: str
    requested_at: datetime

    donation: Optional[DonationInfo] = None
    receiver: Optional[ReceiverInfo] = None
    donor: Optional[DonorInfo] = None

    class Config:
        from_attributes = True


# ==========================
# Notification Schemas
# ==========================

class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    type: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class NotificationCount(BaseModel):
    unread_count: int
