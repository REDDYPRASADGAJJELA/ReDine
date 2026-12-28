from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user
from app.models import Notification, User
from app.schemas import NotificationResponse, NotificationCount

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


# =====================================
# Get My Notifications
# =====================================

@router.get("/", response_model=list[NotificationResponse])
def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notifications = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .all()
    )

    return notifications


# =====================================
# Unread Count
# =====================================

@router.get("/unread-count", response_model=NotificationCount)
def unread_count(
    db: Session = Depends(get_db),
   current_user: User = Depends(get_current_user)
):
    count = (
        db.query(Notification)
        .filter(
            Notification.user_id == current_user.id,
            Notification.is_read == False
        )
        .count()
    )

    return {"unread_count": count}


# =====================================
# Mark One as Read
# =====================================

@router.put("/{notification_id}/read")
def mark_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.user_id == current_user.id
        )
        .first()
    )

    if notification:
        notification.is_read = True
        db.commit()

    return {"message": "Notification marked as read"}


# =====================================
# Mark All as Read
# =====================================

@router.put("/read-all")
def read_all(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notifications = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .all()
    )

    for notification in notifications:
        notification.is_read = True

    db.commit()

    return {"message": "All notifications marked as read"}