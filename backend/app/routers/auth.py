import os
import hmac
import secrets
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from app.database import SessionLocal
from app.models import User, SocialAccount, PasswordResetOTP
from app.schemas import UserCreate, UserLogin
from app.security import hash_password, verify_password
from app.jwt_handler import create_access_token
from app.firebase_admin import verify_firebase_token
from app.dependencies import get_current_user
from app.utils.email_service import send_email


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


class FirebaseLoginRequest(BaseModel):
    id_token: str


class FirebaseRegisterRequest(BaseModel):
    id_token: str
    phone: str
    role: str



def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()



def create_redine_token(user: User):
    return create_access_token(
        data={
            "sub": user.email,
            "user_id": user.id,
            "role": user.role
        }
    )

def user_response(user: User):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role
    }


class SetPasswordRequest(BaseModel):
    password: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class VerifyResetOTPRequest(BaseModel):
    email: EmailStr
    otp: str


class ResetPasswordRequest(BaseModel):
    reset_token: str
    password: str


OTP_EXPIRY_MINUTES = 3
OTP_MAX_ATTEMPTS = 4
OTP_RESEND_SECONDS = 60
RESET_TOKEN_EXPIRY_MINUTES = 10


def get_password_reset_secret():
    secret = os.getenv("PASSWORD_RESET_SECRET")
    if not secret:
        raise HTTPException(
            status_code=500,
            detail="Password reset service is not configured."
        )
    return secret.encode("utf-8")


def hash_reset_value(value: str) -> str:
    return hmac.new(
        get_password_reset_secret(),
        value.encode("utf-8"),
        digestmod="sha256"
    ).hexdigest()


def hash_otp(user_id: int, otp: str) -> str:
    return hash_reset_value(f"{user_id}:{otp}")


def validate_password_strength(password: str):
    if len(password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters."
        )

    if not any(char.isupper() for char in password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one uppercase letter."
        )

    if not any(char.islower() for char in password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one lowercase letter."
        )

    if not any(char.isdigit() for char in password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one number."
        )


# =====================================
# Normal User Registration
# =====================================

@router.post("/register")
def register(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    try:

        # ---------------------------------
        # 1. Validate role
        # ---------------------------------

        role = user.role.lower()

        if role not in ["donor", "receiver"]:
            raise HTTPException(
                status_code=400,
                detail="Role must be donor or receiver."
            )


        # ---------------------------------
        # 2. Check existing email
        # ---------------------------------

        existing_user = db.query(User).filter(
            User.email == user.email
        ).first()

        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="Email already exists."
            )


        # ---------------------------------
        # 3. Hash password
        # ---------------------------------

        hashed_password = hash_password(
            user.password
        )


        # ---------------------------------
        # 4. Create user
        # ---------------------------------

        new_user = User(
            name=user.name,
            email=user.email,
            password=hashed_password,
            phone=user.phone,
            role=role
        )

        db.add(new_user)

        db.commit()

        db.refresh(new_user)


        return {
            "message": "User Registered Successfully",
            "user_id": new_user.id
        }


    except HTTPException:
        raise


    except Exception as e:

        db.rollback()

        print(
            "Normal registration error:",
            e
        )

        raise HTTPException(
            status_code=500,
            detail="Registration failed."
        )


# =====================================
# Normal User Login
# =====================================

@router.post("/login")
def login(
    user: UserLogin,
    db: Session = Depends(get_db)
):
    try:

        # ---------------------------------
        # 1. Find user
        # ---------------------------------

        db_user = db.query(User).filter(
            User.email == user.email
        ).first()


        if not db_user:

            raise HTTPException(
                status_code=404,
                detail="User not found."
            )


        # ---------------------------------
        # 2. Check password availability
        # ---------------------------------

        if not db_user.password:

            raise HTTPException(
                status_code=400,
                detail=(
                    "This account does not have "
                    "an email password yet. "
                    "Please continue with Google "
                    "or set a password from your "
                    "authenticated account."
                )
            )


        # ---------------------------------
        # 3. Verify password
        # ---------------------------------

        if not verify_password(
            user.password,
            db_user.password
        ):

            raise HTTPException(
                status_code=401,
                detail="Invalid password."
            )


        # ---------------------------------
        # 4. Create ReDine JWT
        # ---------------------------------

        access_token = create_redine_token(
            db_user
        )


        return {
            "message": "Login Successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user": user_response(db_user)
        }


    except HTTPException:
        raise


    except Exception as e:

        print(
            "Normal login error:",
            e
        )

        raise HTTPException(
            status_code=500,
            detail="Login failed."
        )


# =====================================
# Firebase / Google Login
# =====================================

@router.post("/firebase")
def firebase_login(
    request: FirebaseLoginRequest,
    db: Session = Depends(get_db)
):
    try:

        # ---------------------------------
        # 1. Verify Firebase ID token
        # ---------------------------------

        decoded_token = verify_firebase_token(
            request.id_token
        )


        # ---------------------------------
        # 2. Extract verified information
        # ---------------------------------

        firebase_uid = decoded_token.get(
            "uid"
        )

        email = decoded_token.get(
            "email"
        )

        name = decoded_token.get(
            "name"
        )

        email_verified = decoded_token.get(
            "email_verified",
            False
        )


        firebase_info = decoded_token.get(
            "firebase",
            {}
        )

        sign_in_provider = firebase_info.get(
            "sign_in_provider"
        )


        # ---------------------------------
        # 3. Validate Firebase identity
        # ---------------------------------

        if not firebase_uid:

            raise HTTPException(
                status_code=400,
                detail="Firebase UID not found."
            )


        if not email:

            raise HTTPException(
                status_code=400,
                detail="Email not found in Firebase token."
            )


        # ---------------------------------
        # 4. Only Google is supported
        # ---------------------------------

        if sign_in_provider != "google.com":

            raise HTTPException(
                status_code=400,
                detail="Only Google authentication is supported."
            )


        # ---------------------------------
        # 5. Require verified Google email
        # ---------------------------------

        if not email_verified:

            raise HTTPException(
                status_code=403,
                detail=(
                    "Your Google email must be verified "
                    "before it can be used with ReDine."
                )
            )


        # ---------------------------------
        # 6. Check existing Google connection
        # ---------------------------------

        social_account = db.query(
            SocialAccount
        ).filter(
            SocialAccount.provider == "google",
            SocialAccount.provider_user_id == firebase_uid
        ).first()


        # =================================
        # EXISTING GOOGLE CONNECTION
        # =================================

        if social_account:

            db_user = db.query(User).filter(
                User.id == social_account.user_id
            ).first()


            if not db_user:

                raise HTTPException(
                    status_code=404,
                    detail="ReDine user not found."
                )


            # ---------------------------------
            # Security check:
            # Firebase email must match ReDine
            # account email.
            # ---------------------------------

            if db_user.email.lower() != email.lower():

                raise HTTPException(
                    status_code=403,
                    detail=(
                        "Google account information "
                        "does not match the ReDine account."
                    )
                )


            # ---------------------------------
            # Create ReDine JWT
            # ---------------------------------

            access_token = create_redine_token(
                db_user
            )


            return {
                "message": "Google Login Successful",
                "access_token": access_token,
                "token_type": "bearer",
                "is_new_user": False,
                "is_linked": True,
                "user": user_response(db_user)
            }


        # =================================
        # CHECK EXISTING REDINE USER
        # =================================

        existing_user = db.query(User).filter(
            User.email == email
        ).first()


        # =================================
        # EXISTING EMAIL/PASSWORD ACCOUNT
        # =================================

        if existing_user:

            # ---------------------------------
            # Check whether Google is already
            # linked to this ReDine user.
            # ---------------------------------

            existing_google = db.query(
                SocialAccount
            ).filter(
                SocialAccount.user_id == existing_user.id,
                SocialAccount.provider == "google"
            ).first()


            if existing_google:

                # A different Google UID is already
                # connected to this account.

                raise HTTPException(
                    status_code=409,
                    detail=(
                        "A different Google account is "
                        "already linked to this ReDine account."
                    )
                )


            # ---------------------------------
            # Firebase has verified:
            # - Google identity
            # - Google email
            # - Google provider
            #
            # Therefore link this Google identity
            # to the existing ReDine account.
            # ---------------------------------

            new_social_account = SocialAccount(
                user_id=existing_user.id,
                provider="google",
                provider_user_id=firebase_uid
            )


            db.add(new_social_account)

            db.commit()

            db.refresh(existing_user)


            # ---------------------------------
            # Create ReDine JWT
            # ---------------------------------

            access_token = create_redine_token(
                existing_user
            )


            return {
                "message": (
                    "Google account linked successfully."
                ),
                "access_token": access_token,
                "token_type": "bearer",
                "is_new_user": False,
                "is_linked": True,
                "user": user_response(existing_user)
            }


        # =================================
        # NEW GOOGLE USER
        # =================================

        return {
            "message": "New Google user.",
            "is_new_user": True,
            "needs_role": True,
            "firebase_uid": firebase_uid,
            "name": name,
            "email": email
        }


    except HTTPException:
        raise


    except Exception as e:

        print(
            "Firebase login error:",
            e
        )

        raise HTTPException(
            status_code=401,
            detail="Firebase authentication failed."
        )


# =====================================
# Firebase / Google Registration
# =====================================

@router.post("/firebase/register")
def firebase_register(
    request: FirebaseRegisterRequest,
    db: Session = Depends(get_db)
):
    try:

        # ---------------------------------
        # 1. Validate role
        # ---------------------------------

        role = request.role.lower()

        if role not in ["donor", "receiver"]:

            raise HTTPException(
                status_code=400,
                detail="Role must be donor or receiver."
            )


        # ---------------------------------
        # 2. Verify Firebase ID token
        # ---------------------------------

        decoded_token = verify_firebase_token(
            request.id_token
        )


        firebase_uid = decoded_token.get(
            "uid"
        )

        email = decoded_token.get(
            "email"
        )

        name = decoded_token.get(
            "name"
        )

        email_verified = decoded_token.get(
            "email_verified",
            False
        )


        firebase_info = decoded_token.get(
            "firebase",
            {}
        )

        sign_in_provider = firebase_info.get(
            "sign_in_provider"
        )


        if not firebase_uid:

            raise HTTPException(
                status_code=400,
                detail="Firebase UID not found."
            )


        if not email:

            raise HTTPException(
                status_code=400,
                detail="Email not found in Firebase token."
            )


        if not email_verified:

            raise HTTPException(
                status_code=403,
                detail=(
                    "Your Google email must be verified "
                    "before registering with ReDine."
                )
            )


        if sign_in_provider != "google.com":

            raise HTTPException(
                status_code=400,
                detail="Only Google registration is supported."
            )



        existing_social_account = db.query(
            SocialAccount
        ).filter(
            SocialAccount.provider == "google",
            SocialAccount.provider_user_id == firebase_uid
        ).first()


        if existing_social_account:

            raise HTTPException(
                status_code=409,
                detail=(
                    "This Google account is already "
                    "registered with ReDine."
                )
            )


        existing_user = db.query(User).filter(
            User.email == email
        ).first()


        if existing_user:

            raise HTTPException(
                status_code=409,
                detail=(
                    "An account with this email "
                    "already exists. Please use "
                    "Google Login to connect your "
                    "Google account to the existing "
                    "ReDine account."
                )
            )

        if not name:

            name = email.split("@")[0]


        new_user = User(
            name=name,
            email=email,
            password=None,
            phone=request.phone,
            role=role
        )


        db.add(new_user)

        # Generate user ID
        db.flush()

        social_account = SocialAccount(
            user_id=new_user.id,
            provider="google",
            provider_user_id=firebase_uid
        )


        db.add(social_account)


        db.commit()

        db.refresh(new_user)

        access_token = create_redine_token(
            new_user
        )


        return {
            "message": "Google Registration Successful",
            "access_token": access_token,
            "token_type": "bearer",
            "is_new_user": True,
            "user": user_response(new_user)
        }


    except HTTPException:
        raise


    except Exception as e:

        db.rollback()

        print(
            "Firebase registration error:",
            e
        )

        raise HTTPException(
            status_code=500,
            detail="Failed to create ReDine account."
        )

@router.post("/set-password")
def set_password(
    request: SetPasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    validate_password_strength(request.password)
    if current_user.password:
        raise HTTPException(
            status_code=409,
            detail=(
                "A password is already set for this account. "
                "Use the password change flow instead."
            )
        )

    current_user.password = hash_password(
        request.password
    )

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Password set successfully.",
        "user": user_response(current_user)
    }



# =====================================
# Forgot Password - Request OTP
# =====================================

@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    email = str(request.email).strip().lower()
    generic_response = {
        "message": (
            "If an eligible account exists, "
            "a password reset OTP has been sent."
        )
    }

    try:
        user = db.query(User).filter(
            User.email.ilike(email)
        ).first()

        # Do not reveal whether an account exists or uses Google-only login.
        if not user or not user.password:
            return generic_response

        now = datetime.utcnow()
        reset_record = db.query(PasswordResetOTP).filter(
            PasswordResetOTP.user_id == user.id
        ).with_for_update().first()

        if reset_record:
            elapsed = (now - reset_record.last_sent_at).total_seconds()
            if elapsed < OTP_RESEND_SECONDS:
                remaining = max(1, int(OTP_RESEND_SECONDS - elapsed))
                raise HTTPException(
                    status_code=429,
                    detail=f"Please wait {remaining} seconds before requesting another OTP."
                )

        otp = f"{secrets.randbelow(1_000_000):06d}"
        otp_digest = hash_otp(user.id, otp)

        if reset_record:
            reset_record.otp_hash = otp_digest
            reset_record.expires_at = now + timedelta(minutes=OTP_EXPIRY_MINUTES)
            reset_record.attempts = 0
            reset_record.last_sent_at = now
            reset_record.reset_token_hash = None
            reset_record.reset_token_expires_at = None
            reset_record.verified_at = None
            reset_record.used_at = None
        else:
            reset_record = PasswordResetOTP(
                user_id=user.id,
                otp_hash=otp_digest,
                expires_at=now + timedelta(minutes=OTP_EXPIRY_MINUTES),
                attempts=0,
                last_sent_at=now
            )
            db.add(reset_record)

        # Persist the cooldown before attempting delivery so repeated requests
        # cannot trigger repeated email sends if SMTP is unavailable.
        db.commit()

        email_body = (
            f"Hello {user.name},\n\n"
            f"Your ReDine password reset OTP is: {otp}\n\n"
            f"This OTP expires in {OTP_EXPIRY_MINUTES} minutes.\n"
            f"You have a maximum of {OTP_MAX_ATTEMPTS} verification attempts.\n\n"
            "If you did not request this, please ignore this email.\n\n"
            "Regards,\nReDine Team"
        )

        email_sent = send_email(
            recipient_email=user.email,
            subject="ReDine Password Reset OTP",
            body=email_body
        )

        if not email_sent:
            reset_record.otp_hash = "0" * 64
            reset_record.expires_at = datetime.utcnow()
            reset_record.reset_token_hash = None
            reset_record.reset_token_expires_at = None
            reset_record.verified_at = None
            db.commit()
            raise HTTPException(
                status_code=503,
                detail="Unable to send the reset email. Please try again later."
            )

        return generic_response

    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to process the password reset request."
        )


# =====================================
# Forgot Password - Verify OTP
# =====================================

@router.post("/verify-reset-otp")
def verify_reset_otp(
    request: VerifyResetOTPRequest,
    db: Session = Depends(get_db)
):
    email = str(request.email).strip().lower()

    if len(request.otp) != 6 or not request.otp.isdigit():
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP."
        )

    try:
        user = db.query(User).filter(
            User.email.ilike(email)
        ).first()

        if not user or not user.password:
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired OTP."
            )

        reset_record = db.query(PasswordResetOTP).filter(
            PasswordResetOTP.user_id == user.id
        ).with_for_update().first()

        now = datetime.utcnow()
        if (
            not reset_record
            or reset_record.used_at is not None
            or reset_record.verified_at is not None
            or reset_record.expires_at <= now
            or reset_record.attempts >= OTP_MAX_ATTEMPTS
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired OTP."
            )

        supplied_hash = hash_otp(user.id, request.otp)
        if not hmac.compare_digest(supplied_hash, reset_record.otp_hash):
            reset_record.attempts += 1
            if reset_record.attempts >= OTP_MAX_ATTEMPTS:
                reset_record.expires_at = now
                reset_record.reset_token_hash = None
                reset_record.reset_token_expires_at = None
                reset_record.verified_at = None
            db.commit()
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired OTP."
            )

        reset_token = secrets.token_urlsafe(32)
        reset_record.reset_token_hash = hash_reset_value(reset_token)
        reset_record.reset_token_expires_at = (
            now + timedelta(minutes=RESET_TOKEN_EXPIRY_MINUTES)
        )
        reset_record.verified_at = now
        db.commit()

        return {
            "message": "OTP verified successfully.",
            "reset_token": reset_token
        }

    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to verify the OTP."
        )


# =====================================
# Forgot Password - Reset Password
# =====================================

@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    validate_password_strength(request.password)

    try:
        supplied_token_hash = hash_reset_value(request.reset_token)
        reset_record = db.query(PasswordResetOTP).filter(
            PasswordResetOTP.reset_token_hash == supplied_token_hash
        ).with_for_update().first()

        now = datetime.utcnow()
        if (
            not reset_record
            or not reset_record.verified_at
            or not reset_record.reset_token_expires_at
            or reset_record.reset_token_expires_at <= now
            or reset_record.used_at is not None
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired password reset session."
            )

        if not hmac.compare_digest(
            reset_record.reset_token_hash,
            supplied_token_hash
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired password reset session."
            )

        user = db.query(User).filter(
            User.id == reset_record.user_id
        ).with_for_update().first()

        if not user or not user.password:
            raise HTTPException(
                status_code=400,
                detail="Unable to reset this account's password."
            )

        user.password = hash_password(request.password)
        reset_record.used_at = now
        reset_record.otp_hash = "0" * 64
        reset_record.expires_at = now
        reset_record.reset_token_hash = None
        reset_record.reset_token_expires_at = None
        reset_record.verified_at = None

        db.commit()

        return {
            "message": "Password reset successfully. Please log in."
        }

    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to reset the password."
        )
