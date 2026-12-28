
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import User
from app.jwt_handler import SECRET_KEY, ALGORITHM


security = HTTPBearer(auto_error=False)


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
# Authentication Error
# ==========================================

def authentication_error(detail="Invalid or expired authentication token."):
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


# ==========================================
# Current Logged-in User
# ==========================================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    # ------------------------------------------
    # Check Authorization Header
    # ------------------------------------------

    if credentials is None:
        raise authentication_error("Authentication token is missing.")

    if credentials.scheme.lower() != "bearer":
        raise authentication_error("Invalid authentication scheme.")

    token = credentials.credentials

    if not token:
        raise authentication_error("Authentication token is empty.")

    # ------------------------------------------
    # Decode JWT
    # ------------------------------------------

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )

    except JWTError:
        raise authentication_error()

    # ------------------------------------------
    # Extract User Identity
    # ------------------------------------------

    user_id = payload.get("user_id")

    if user_id is not None:
        try:
            user_id = int(user_id)
        except (TypeError, ValueError):
            raise authentication_error(
                "Invalid user identity in authentication token."
            )

        user = (
            db.query(User)
            .filter(User.id == user_id)
            .first()
        )

    else:
        # Backward compatibility for older JWT tokens
        email = payload.get("sub")

        if not email:
            raise authentication_error(
                "User identity is missing from authentication token."
            )

        user = (
            db.query(User)
            .filter(User.email == email)
            .first()
        )

    # ------------------------------------------
    # Verify User Exists
    # ------------------------------------------

    if user is None:
        raise authentication_error(
            "Authenticated user not found."
        )

    return user
