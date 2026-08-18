from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.notification import Notification, Rating
from app.schemas.notification import NotificationResponse, RatingCreate, RatingResponse
from app.utils.auth import get_current_user

router = APIRouter()


@router.get("/", response_model=List[NotificationResponse])
def get_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    notifications = db.query(Notification).filter(
        Notification.user_id == current_user.id
    ).order_by(Notification.created_at.desc()).limit(50).all()

    return [
        NotificationResponse(
            id=n.id,
            title=n.title,
            message=n.message,
            type=n.type,
            reference_id=n.reference_id,
            reference_type=n.reference_type,
            is_read=n.is_read,
            created_at=n.created_at
        )
        for n in notifications
    ]


@router.put("/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()

    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")

    notification.is_read = True
    db.commit()

    return {"message": "Notification marked as read"}


@router.put("/read-all")
def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).update({"is_read": True})

    db.commit()

    return {"message": "All notifications marked as read"}


@router.post("/rate", response_model=RatingResponse)
def create_rating(
    rating_data: RatingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    rated_user = db.query(User).filter(User.id == rating_data.rated_id).first()
    if not rated_user:
        raise HTTPException(status_code=404, detail="User not found")

    new_rating = Rating(
        rater_id=current_user.id,
        rated_id=rating_data.rated_id,
        score=rating_data.score,
        comment=rating_data.comment,
        reference_type=rating_data.reference_type,
        reference_id=rating_data.reference_id
    )
    db.add(new_rating)

    rated_user.total_ratings += 1
    rated_user.rating_sum += rating_data.score
    rated_user.trust_score = min(100.0, rated_user.rating_sum / rated_user.total_ratings * 20)

    db.commit()
    db.refresh(new_rating)

    return RatingResponse(
        id=new_rating.id,
        rater_id=new_rating.rater_id,
        rater_name=current_user.full_name,
        rated_id=new_rating.rated_id,
        score=new_rating.score,
        comment=new_rating.comment,
        reference_type=new_rating.reference_type,
        reference_id=new_rating.reference_id,
        created_at=new_rating.created_at
    )


@router.get("/user/{user_id}/ratings", response_model=List[RatingResponse])
def get_user_ratings(
    user_id: int,
    db: Session = Depends(get_db)
):
    ratings = db.query(Rating).filter(Rating.rated_id == user_id).order_by(Rating.created_at.desc()).all()

    return [
        RatingResponse(
            id=r.id,
            rater_id=r.rater_id,
            rater_name=r.rater.full_name if r.rater else None,
            rated_id=r.rated_id,
            score=r.score,
            comment=r.comment,
            reference_type=r.reference_type,
            reference_id=r.reference_id,
            created_at=r.created_at
        )
        for r in ratings
    ]
