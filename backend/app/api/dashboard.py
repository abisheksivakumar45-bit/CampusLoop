from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.user import User
from app.models.resource import Resource, ResourceRequest
from app.models.food import FoodPost, FoodReservation
from app.models.lost_found import LostFoundItem
from app.models.travel import TravelPost
from app.models.notification import Notification
from app.utils.auth import get_current_user
from app.schemas.notification import DashboardStats

router = APIRouter()


@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    total_users = db.query(func.count(User.id)).scalar()
    total_resources = db.query(func.count(Resource.id)).scalar()
    active_resources = db.query(func.count(Resource.id)).filter(Resource.is_available == True).scalar()
    total_food_posts = db.query(func.count(FoodPost.id)).scalar()
    food_rescued = db.query(func.sum(FoodPost.max_quantity - FoodPost.quantity)).scalar() or 0
    total_lost_found = db.query(func.count(LostFoundItem.id)).scalar()
    items_recovered = db.query(func.count(LostFoundItem.id)).filter(LostFoundItem.is_resolved == True).scalar()
    total_travel_posts = db.query(func.count(TravelPost.id)).scalar()
    travel_matches = db.query(func.count(TravelPost.id)).filter(TravelPost.is_available == True).scalar()

    my_resources = db.query(func.count(Resource.id)).filter(Resource.owner_id == current_user.id).scalar()
    my_food_posts = db.query(func.count(FoodPost.id)).filter(FoodPost.organizer_id == current_user.id).scalar()
    my_lost_found = db.query(func.count(LostFoundItem.id)).filter(LostFoundItem.reporter_id == current_user.id).scalar()
    my_travel_posts = db.query(func.count(TravelPost.id)).filter(TravelPost.user_id == current_user.id).scalar()

    unread_notifications = db.query(func.count(Notification.id)).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).scalar()

    return DashboardStats(
        total_users=total_users,
        total_resources=total_resources,
        active_resources=active_resources,
        total_food_posts=total_food_posts,
        food_rescued=food_rescued,
        total_lost_found=total_lost_found,
        items_recovered=items_recovered,
        total_travel_posts=total_travel_posts,
        travel_matches=travel_matches,
        my_resources=my_resources,
        my_food_posts=my_food_posts,
        my_lost_found=my_lost_found,
        my_travel_posts=my_travel_posts,
        unread_notifications=unread_notifications
    )


@router.get("/recent-activity")
def get_recent_activity(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    recent_resources = db.query(Resource).order_by(Resource.created_at.desc()).limit(5).all()
    recent_food = db.query(FoodPost).order_by(FoodPost.created_at.desc()).limit(5).all()
    recent_lost_found = db.query(LostFoundItem).order_by(LostFoundItem.created_at.desc()).limit(5).all()
    recent_travel = db.query(TravelPost).order_by(TravelPost.created_at.desc()).limit(5).all()

    activities = []

    for r in recent_resources:
        activities.append({
            "type": "resource",
            "title": r.title,
            "description": f"New resource shared: {r.title}",
            "created_at": r.created_at.isoformat() if r.created_at else None
        })

    for f in recent_food:
        activities.append({
            "type": "food",
            "title": f.title,
            "description": f"Food available: {f.title}",
            "created_at": f.created_at.isoformat() if f.created_at else None
        })

    for lf in recent_lost_found:
        activities.append({
            "type": "lost_found",
            "title": lf.title,
            "description": f"{'Lost' if lf.status == 'lost' else 'Found'} item: {lf.title}",
            "created_at": lf.created_at.isoformat() if lf.created_at else None
        })

    for t in recent_travel:
        activities.append({
            "type": "travel",
            "title": f"{t.starting_point} → {t.destination}",
            "description": f"New travel route: {t.starting_point} to {t.destination}",
            "created_at": t.created_at.isoformat() if t.created_at else None
        })

    activities.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return activities[:10]


@router.get("/recommendations")
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    recommendations = []

    available_resources = db.query(Resource).filter(
        Resource.is_available == True,
        Resource.owner_id != current_user.id
    ).limit(3).all()

    for r in available_resources:
        recommendations.append({
            "type": "resource",
            "title": r.title,
            "description": r.description,
            "reason": "Based on your campus activity"
        })

    available_food = db.query(FoodPost).filter(
        FoodPost.is_available == True,
        FoodPost.quantity > 0
    ).limit(2).all()

    for f in available_food:
        recommendations.append({
            "type": "food",
            "title": f.title,
            "description": f"{f.food_type} - {f.quantity} servings available",
            "reason": "Food available near you"
        })

    return recommendations[:5]
