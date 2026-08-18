from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
from datetime import datetime, timedelta
import math
from app.database import get_db
from app.models.user import User
from app.models.travel import TravelPost, TravelMatch
from app.models.notification import Notification
from app.schemas.travel import (
    TravelPostCreate, TravelPostUpdate, TravelPostResponse,
    TravelMatchResponse, RouteInfo
)
from app.utils.auth import get_current_user

router = APIRouter()


def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)

    a = math.sin(delta_lat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))

    return R * c


def calculate_route_similarity(post1: TravelPost, post2: TravelPost) -> float:
    start_sim = 1.0 - min(calculate_distance(
        post1.start_latitude or 0, post1.start_longitude or 0,
        post2.start_latitude or 0, post2.start_longitude or 0
    ) / 10.0, 1.0)

    dest_sim = 1.0 - min(calculate_distance(
        post1.dest_latitude or 0, post1.dest_longitude or 0,
        post2.dest_latitude or 0, post2.dest_longitude or 0
    ) / 10.0, 1.0)

    time_diff = abs((post1.departure_time - post2.departure_time).total_seconds()) / 3600
    time_sim = max(0, 1.0 - time_diff / 24.0)

    return round((start_sim * 0.4 + dest_sim * 0.4 + time_sim * 0.2), 4)


@router.get("/", response_model=List[TravelPostResponse])
def get_travel_posts(
    starting_point: Optional[str] = None,
    destination: Optional[str] = None,
    available_only: bool = False,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    query = db.query(TravelPost).options(joinedload(TravelPost.user))

    if starting_point:
        query = query.filter(TravelPost.starting_point.ilike(f"%{starting_point}%"))
    if destination:
        query = query.filter(TravelPost.destination.ilike(f"%{destination}%"))
    if available_only:
        query = query.filter(TravelPost.is_available == True, TravelPost.available_seats > 0)

    posts = query.order_by(TravelPost.departure_time.asc()).offset(skip).limit(limit).all()

    return [
        TravelPostResponse(
            id=p.id,
            user_id=p.user_id,
            user_name=p.user.full_name if p.user else None,
            starting_point=p.starting_point,
            destination=p.destination,
            start_latitude=p.start_latitude,
            start_longitude=p.start_longitude,
            dest_latitude=p.dest_latitude,
            dest_longitude=p.dest_longitude,
            departure_time=p.departure_time,
            available_seats=p.available_seats,
            vehicle_type=p.vehicle_type,
            is_available=p.is_available,
            route_distance=p.route_distance,
            route_duration=p.route_duration,
            created_at=p.created_at,
            match_count=len(p.matches) if p.matches else 0
        )
        for p in posts
    ]


@router.get("/{post_id}", response_model=TravelPostResponse)
def get_travel_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(TravelPost).options(
        joinedload(TravelPost.user),
        joinedload(TravelPost.matches)
    ).filter(TravelPost.id == post_id).first()

    if not post:
        raise HTTPException(status_code=404, detail="Travel post not found")

    return TravelPostResponse(
        id=post.id,
        user_id=post.user_id,
        user_name=post.user.full_name if post.user else None,
        starting_point=post.starting_point,
        destination=post.destination,
        start_latitude=post.start_latitude,
        start_longitude=post.start_longitude,
        dest_latitude=post.dest_latitude,
        dest_longitude=post.dest_longitude,
        departure_time=post.departure_time,
        available_seats=post.available_seats,
        vehicle_type=post.vehicle_type,
        is_available=post.is_available,
        route_distance=post.route_distance,
        route_duration=post.route_duration,
        created_at=post.created_at,
        match_count=len(post.matches) if post.matches else 0
    )


@router.post("/", response_model=TravelPostResponse)
def create_travel_post(
    post_data: TravelPostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_post = TravelPost(
        user_id=current_user.id,
        starting_point=post_data.starting_point,
        destination=post_data.destination,
        start_latitude=post_data.start_latitude,
        start_longitude=post_data.start_longitude,
        dest_latitude=post_data.dest_latitude,
        dest_longitude=post_data.dest_longitude,
        departure_time=post_data.departure_time,
        available_seats=post_data.available_seats,
        vehicle_type=post_data.vehicle_type
    )

    if new_post.start_latitude and new_post.start_longitude and new_post.dest_latitude and new_post.dest_longitude:
        new_post.route_distance = calculate_distance(
            new_post.start_latitude, new_post.start_longitude,
            new_post.dest_latitude, new_post.dest_longitude
        )
        new_post.route_duration = new_post.route_distance * 2

    db.add(new_post)
    db.commit()
    db.refresh(new_post)

    existing_posts = db.query(TravelPost).filter(
        TravelPost.id != new_post.id,
        TravelPost.is_available == True
    ).all()

    for existing_post in existing_posts:
        similarity = calculate_route_similarity(new_post, existing_post)
        if similarity > 0.5:
            match1 = TravelMatch(
                travel_post_id=new_post.id,
                matched_post_id=existing_post.id,
                similarity_score=similarity
            )
            match2 = TravelMatch(
                travel_post_id=existing_post.id,
                matched_post_id=new_post.id,
                similarity_score=similarity
            )
            db.add(match1)
            db.add(match2)

            notification = Notification(
                user_id=existing_post.user_id,
                title="Travel Match Found!",
                message=f"Someone is traveling from {new_post.starting_point} to {new_post.destination} at a similar time!",
                type="travel_match",
                reference_id=new_post.id,
                reference_type="travel"
            )
            db.add(notification)

    db.commit()

    return TravelPostResponse(
        id=new_post.id,
        user_id=new_post.user_id,
        user_name=current_user.full_name,
        starting_point=new_post.starting_point,
        destination=new_post.destination,
        start_latitude=new_post.start_latitude,
        start_longitude=new_post.start_longitude,
        dest_latitude=new_post.dest_latitude,
        dest_longitude=new_post.dest_longitude,
        departure_time=new_post.departure_time,
        available_seats=new_post.available_seats,
        vehicle_type=new_post.vehicle_type,
        is_available=new_post.is_available,
        route_distance=new_post.route_distance,
        route_duration=new_post.route_duration,
        created_at=new_post.created_at,
        match_count=0
    )


@router.put("/{post_id}", response_model=TravelPostResponse)
def update_travel_post(
    post_id: int,
    post_data: TravelPostUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(TravelPost).filter(TravelPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Travel post not found")
    if post.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = post_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(post, key, value)

    db.commit()
    db.refresh(post)

    return TravelPostResponse(
        id=post.id,
        user_id=post.user_id,
        user_name=current_user.full_name,
        starting_point=post.starting_point,
        destination=post.destination,
        start_latitude=post.start_latitude,
        start_longitude=post.start_longitude,
        dest_latitude=post.dest_latitude,
        dest_longitude=post.dest_longitude,
        departure_time=post.departure_time,
        available_seats=post.available_seats,
        vehicle_type=post.vehicle_type,
        is_available=post.is_available,
        route_distance=post.route_distance,
        route_duration=post.route_duration,
        created_at=post.created_at,
        match_count=len(post.matches) if post.matches else 0
    )


@router.delete("/{post_id}")
def delete_travel_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(TravelPost).filter(TravelPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Travel post not found")
    if post.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    db.delete(post)
    db.commit()
    return {"message": "Travel post deleted successfully"}


@router.get("/{post_id}/matches", response_model=List[TravelMatchResponse])
def get_travel_matches(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post = db.query(TravelPost).filter(TravelPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Travel post not found")
    if post.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    matches = db.query(TravelMatch).options(
        joinedload(TravelMatch.matched_post)
    ).filter(TravelMatch.travel_post_id == post_id).all()

    result = []
    for m in matches:
        matched_post = m.matched_post
        result.append(TravelMatchResponse(
            id=m.id,
            travel_post_id=m.travel_post_id,
            matched_post_id=m.matched_post_id,
            matched_user_name=matched_post.user.full_name if matched_post and matched_post.user else None,
            matched_starting_point=matched_post.starting_point if matched_post else None,
            matched_destination=matched_post.destination if matched_post else None,
            matched_departure_time=matched_post.departure_time if matched_post else None,
            similarity_score=m.similarity_score,
            status=m.status,
            created_at=m.created_at
        ))

    return result


@router.post("/matches/{match_id}/accept")
def accept_match(
    match_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    match = db.query(TravelMatch).filter(TravelMatch.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    post = db.query(TravelPost).filter(TravelPost.id == match.travel_post_id).first()
    if not post or post.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    match.status = "accepted"

    matched_post = db.query(TravelPost).filter(TravelPost.id == match.matched_post_id).first()
    if matched_post:
        matched_post.available_seats -= 1
        if matched_post.available_seats <= 0:
            matched_post.is_available = False

        notification = Notification(
            user_id=matched_post.user_id,
            title="Travel Match Accepted!",
            message=f"Your travel match for {matched_post.destination} has been accepted!",
            type="match_accepted",
            reference_id=match_id,
            reference_type="travel"
        )
        db.add(notification)

    db.commit()
    return {"message": "Match accepted successfully"}


@router.get("/my/", response_model=List[TravelPostResponse])
def get_my_travel_posts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    posts = db.query(TravelPost).options(
        joinedload(TravelPost.user)
    ).filter(TravelPost.user_id == current_user.id).order_by(TravelPost.departure_time.asc()).all()

    return [
        TravelPostResponse(
            id=p.id,
            user_id=p.user_id,
            user_name=p.user.full_name if p.user else None,
            starting_point=p.starting_point,
            destination=p.destination,
            start_latitude=p.start_latitude,
            start_longitude=p.start_longitude,
            dest_latitude=p.dest_latitude,
            dest_longitude=p.dest_longitude,
            departure_time=p.departure_time,
            available_seats=p.available_seats,
            vehicle_type=p.vehicle_type,
            is_available=p.is_available,
            route_distance=p.route_distance,
            route_duration=p.route_duration,
            created_at=p.created_at,
            match_count=len(p.matches) if p.matches else 0
        )
        for p in posts
    ]
