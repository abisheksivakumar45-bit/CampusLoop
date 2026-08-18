from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
from datetime import datetime, timedelta
from app.database import get_db
from app.models.user import User
from app.models.food import FoodPost, FoodReservation
from app.models.notification import Notification
from app.schemas.food import (
    FoodPostCreate, FoodPostUpdate, FoodPostResponse,
    FoodReservationCreate, FoodReservationResponse, FoodPrediction
)
from app.utils.auth import get_current_user, require_role

router = APIRouter()


@router.get("/", response_model=List[FoodPostResponse])
def get_food_posts(
    food_type: Optional[str] = None,
    available_only: bool = False,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    from datetime import datetime, timezone
    now = datetime.now(timezone.utc)
    query = db.query(FoodPost).options(joinedload(FoodPost.organizer))

    if food_type:
        query = query.filter(FoodPost.food_type == food_type)
    if available_only:
        query = query.filter(FoodPost.is_available == True, FoodPost.quantity > 0, FoodPost.expires_at > now)

    posts = query.order_by(FoodPost.created_at.desc()).offset(skip).limit(limit).all()

    return [
        FoodPostResponse(
            id=p.id,
            title=p.title,
            description=p.description,
            organizer_id=p.organizer_id,
            organizer_name=p.organizer.full_name if p.organizer else None,
            food_type=p.food_type,
            quantity=p.quantity,
            max_quantity=p.max_quantity,
            location=p.location,
            latitude=p.latitude,
            longitude=p.longitude,
            available_from=p.available_from,
            expires_at=p.expires_at,
            is_available=p.is_available,
            image_url=p.image_url,
            created_at=p.created_at,
            reservation_count=len(p.reservations) if p.reservations else 0
        )
        for p in posts
    ]


@router.get("/{post_id}", response_model=FoodPostResponse)
def get_food_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(FoodPost).options(
        joinedload(FoodPost.organizer),
        joinedload(FoodPost.reservations)
    ).filter(FoodPost.id == post_id).first()

    if not post:
        raise HTTPException(status_code=404, detail="Food post not found")

    return FoodPostResponse(
        id=post.id,
        title=post.title,
        description=post.description,
        organizer_id=post.organizer_id,
        organizer_name=post.organizer.full_name if post.organizer else None,
        food_type=post.food_type,
        quantity=post.quantity,
        max_quantity=post.max_quantity,
        location=post.location,
        latitude=post.latitude,
        longitude=post.longitude,
        available_from=post.available_from,
        expires_at=post.expires_at,
        is_available=post.is_available,
        image_url=post.image_url,
        created_at=post.created_at,
        reservation_count=len(post.reservations) if post.reservations else 0
    )


@router.post("/", response_model=FoodPostResponse)
def create_food_post(
    post_data: FoodPostCreate,
    current_user: User = Depends(require_role(["organizer", "admin"])),
    db: Session = Depends(get_db)
):
    new_post = FoodPost(
        title=post_data.title,
        description=post_data.description,
        organizer_id=current_user.id,
        food_type=post_data.food_type,
        quantity=post_data.quantity,
        max_quantity=post_data.quantity,
        location=post_data.location,
        latitude=post_data.latitude,
        longitude=post_data.longitude,
        available_from=post_data.available_from,
        expires_at=post_data.expires_at,
        image_url=post_data.image_url
    )
    db.add(new_post)
    db.commit()
    db.refresh(new_post)

    return FoodPostResponse(
        id=new_post.id,
        title=new_post.title,
        description=new_post.description,
        organizer_id=new_post.organizer_id,
        organizer_name=current_user.full_name,
        food_type=new_post.food_type,
        quantity=new_post.quantity,
        max_quantity=new_post.max_quantity,
        location=new_post.location,
        latitude=new_post.latitude,
        longitude=new_post.longitude,
        available_from=new_post.available_from,
        expires_at=new_post.expires_at,
        is_available=new_post.is_available,
        image_url=new_post.image_url,
        created_at=new_post.created_at,
        reservation_count=0
    )


@router.put("/{post_id}", response_model=FoodPostResponse)
def update_food_post(
    post_id: int,
    post_data: FoodPostUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(FoodPost).filter(FoodPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Food post not found")
    if post.organizer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = post_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(post, key, value)

    db.commit()
    db.refresh(post)

    return FoodPostResponse(
        id=post.id,
        title=post.title,
        description=post.description,
        organizer_id=post.organizer_id,
        organizer_name=current_user.full_name,
        food_type=post.food_type,
        quantity=post.quantity,
        max_quantity=post.max_quantity,
        location=post.location,
        latitude=post.latitude,
        longitude=post.longitude,
        available_from=post.available_from,
        expires_at=post.expires_at,
        is_available=post.is_available,
        image_url=post.image_url,
        created_at=post.created_at,
        reservation_count=len(post.reservations) if post.reservations else 0
    )


@router.delete("/{post_id}")
def delete_food_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(FoodPost).filter(FoodPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Food post not found")
    if post.organizer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    db.delete(post)
    db.commit()
    return {"message": "Food post deleted successfully"}


@router.post("/{post_id}/reserve", response_model=FoodReservationResponse)
def reserve_food(
    post_id: int,
    reservation_data: FoodReservationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(FoodPost).filter(FoodPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Food post not found")
    if not post.is_available or post.quantity <= 0:
        raise HTTPException(status_code=400, detail="Food not available")
    if reservation_data.quantity > post.quantity:
        raise HTTPException(status_code=400, detail="Requested quantity not available")

    new_reservation = FoodReservation(
        food_post_id=post_id,
        user_id=current_user.id,
        quantity=reservation_data.quantity
    )
    db.add(new_reservation)

    post.quantity -= reservation_data.quantity
    if post.quantity <= 0:
        post.is_available = False

    notification = Notification(
        user_id=post.organizer_id,
        title="Food Reserved",
        message=f"{current_user.full_name} reserved {reservation_data.quantity} servings of {post.title}",
        type="food_reserved",
        reference_id=post_id,
        reference_type="food"
    )
    db.add(notification)

    db.commit()
    db.refresh(new_reservation)

    return FoodReservationResponse(
        id=new_reservation.id,
        food_post_id=new_reservation.food_post_id,
        user_id=new_reservation.user_id,
        user_name=current_user.full_name,
        quantity=new_reservation.quantity,
        status=new_reservation.status,
        created_at=new_reservation.created_at
    )


@router.get("/{post_id}/reservations", response_model=List[FoodReservationResponse])
def get_food_reservations(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(FoodPost).filter(FoodPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Food post not found")
    if post.organizer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    reservations = db.query(FoodReservation).options(
        joinedload(FoodReservation.user)
    ).filter(FoodReservation.food_post_id == post_id).all()

    return [
        FoodReservationResponse(
            id=r.id,
            food_post_id=r.food_post_id,
            user_id=r.user_id,
            user_name=r.user.full_name if r.user else None,
            quantity=r.quantity,
            status=r.status,
            created_at=r.created_at
        )
        for r in reservations
    ]


@router.get("/my/", response_model=List[FoodPostResponse])
def get_my_food_posts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    posts = db.query(FoodPost).options(
        joinedload(FoodPost.organizer)
    ).filter(FoodPost.organizer_id == current_user.id).order_by(FoodPost.created_at.desc()).all()

    return [
        FoodPostResponse(
            id=p.id,
            title=p.title,
            description=p.description,
            organizer_id=p.organizer_id,
            organizer_name=p.organizer.full_name if p.organizer else None,
            food_type=p.food_type,
            quantity=p.quantity,
            max_quantity=p.max_quantity,
            location=p.location,
            latitude=p.latitude,
            longitude=p.longitude,
            available_from=p.available_from,
            expires_at=p.expires_at,
            is_available=p.is_available,
            image_url=p.image_url,
            created_at=p.created_at,
            reservation_count=len(p.reservations) if p.reservations else 0
        )
        for p in posts
    ]


@router.get("/predictions/", response_model=List[FoodPrediction])
def get_food_predictions(db: Session = Depends(get_db)):
    food_types = ["vegetarian", "non-vegetarian", "vegan", "bakery", "beverages"]
    predictions = []

    for food_type in food_types:
        historical = db.query(FoodPost).filter(FoodPost.food_type == food_type).count()
        base_demand = max(historical * 2, 5)
        import random
        confidence = random.uniform(0.6, 0.95)

        predictions.append(FoodPrediction(
            food_type=food_type,
            predicted_demand=base_demand,
            recommended_quantity=int(base_demand * 1.2),
            confidence=round(confidence, 2)
        ))

    return predictions
