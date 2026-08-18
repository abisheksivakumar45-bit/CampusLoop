from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
from app.database import get_db
from app.models.user import User
from app.models.resource import Resource
from app.models.food import FoodPost
from app.models.lost_found import LostFoundItem
from app.models.travel import TravelPost
from app.models.notification import Notification, Rating
from app.utils.auth import get_current_user, require_role

router = APIRouter()


@router.get("/users")
def get_all_users(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    users = db.query(User).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role,
            "student_id": u.student_id,
            "department": u.department,
            "is_verified": u.is_verified,
            "trust_score": u.trust_score,
            "created_at": u.created_at.isoformat() if u.created_at else None
        }
        for u in users
    ]


@router.put("/users/{user_id}/verify")
def verify_user(
    user_id: int,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_verified = True
    db.commit()

    notification = Notification(
        user_id=user_id,
        title="Account Verified",
        message="Your account has been verified by an administrator",
        type="account_verified"
    )
    db.add(notification)
    db.commit()

    return {"message": "User verified successfully"}


@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    role: str,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.role = role
    db.commit()

    return {"message": "User role updated successfully"}


@router.get("/stats")
def get_admin_stats(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func

    total_users = db.query(func.count(User.id)).scalar()
    verified_users = db.query(func.count(User.id)).filter(User.is_verified == True).scalar()
    total_resources = db.query(func.count(Resource.id)).scalar()
    active_resources = db.query(func.count(Resource.id)).filter(Resource.is_available == True).scalar()
    total_food_posts = db.query(func.count(FoodPost.id)).scalar()
    food_rescued = db.query(func.sum(FoodPost.max_quantity - FoodPost.quantity)).scalar() or 0
    total_lost_found = db.query(func.count(LostFoundItem.id)).scalar()
    items_recovered = db.query(func.count(LostFoundItem.id)).filter(LostFoundItem.is_resolved == True).scalar()
    total_travel_posts = db.query(func.count(TravelPost.id)).scalar()
    active_travel = db.query(func.count(TravelPost.id)).filter(TravelPost.is_available == True).scalar()

    users_by_role = db.query(User.role, func.count(User.id)).group_by(User.role).all()
    resources_by_category = db.query(Resource.category, func.count(Resource.id)).group_by(Resource.category).all()
    food_by_type = db.query(FoodPost.food_type, func.count(FoodPost.id)).group_by(FoodPost.food_type).all()

    return {
        "total_users": total_users,
        "verified_users": verified_users,
        "total_resources": total_resources,
        "active_resources": active_resources,
        "total_food_posts": total_food_posts,
        "food_rescued": food_rescued,
        "total_lost_found": total_lost_found,
        "items_recovered": items_recovered,
        "total_travel_posts": total_travel_posts,
        "active_travel": active_travel,
        "users_by_role": {role: count for role, count in users_by_role},
        "resources_by_category": {cat: count for cat, count in resources_by_category},
        "food_by_type": {ft: count for ft, count in food_by_type}
    }


@router.get("/analytics")
def get_analytics(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func
    from datetime import datetime, timedelta

    thirty_days_ago = datetime.utcnow() - timedelta(days=30)

    daily_users = db.query(
        func.date(User.created_at),
        func.count(User.id)
    ).filter(User.created_at >= thirty_days_ago).group_by(func.date(User.created_at)).all()

    daily_resources = db.query(
        func.date(Resource.created_at),
        func.count(Resource.id)
    ).filter(Resource.created_at >= thirty_days_ago).group_by(func.date(Resource.created_at)).all()

    daily_food = db.query(
        func.date(FoodPost.created_at),
        func.count(FoodPost.id)
    ).filter(FoodPost.created_at >= thirty_days_ago).group_by(func.date(FoodPost.created_at)).all()

    return {
        "daily_users": {str(date): count for date, count in daily_users},
        "daily_resources": {str(date): count for date, count in daily_resources},
        "daily_food": {str(date): count for date, count in daily_food}
    }
