from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class TravelPostCreate(BaseModel):
    starting_point: str
    destination: str
    start_latitude: Optional[float] = None
    start_longitude: Optional[float] = None
    dest_latitude: Optional[float] = None
    dest_longitude: Optional[float] = None
    departure_time: datetime
    available_seats: int = 1
    vehicle_type: Optional[str] = None


class TravelPostUpdate(BaseModel):
    starting_point: Optional[str] = None
    destination: Optional[str] = None
    start_latitude: Optional[float] = None
    start_longitude: Optional[float] = None
    dest_latitude: Optional[float] = None
    dest_longitude: Optional[float] = None
    departure_time: Optional[datetime] = None
    available_seats: Optional[int] = None
    vehicle_type: Optional[str] = None
    is_available: Optional[bool] = None


class TravelMatchResponse(BaseModel):
    id: int
    travel_post_id: int
    matched_post_id: int
    matched_user_name: Optional[str] = None
    matched_starting_point: Optional[str] = None
    matched_destination: Optional[str] = None
    matched_departure_time: Optional[datetime] = None
    similarity_score: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class TravelPostResponse(BaseModel):
    id: int
    user_id: int
    user_name: Optional[str] = None
    starting_point: str
    destination: str
    start_latitude: Optional[float]
    start_longitude: Optional[float]
    dest_latitude: Optional[float]
    dest_longitude: Optional[float]
    departure_time: datetime
    available_seats: int
    vehicle_type: Optional[str]
    is_available: bool
    route_distance: Optional[float]
    route_duration: Optional[float]
    created_at: datetime
    match_count: Optional[int] = 0

    class Config:
        from_attributes = True


class RouteInfo(BaseModel):
    distance: float
    duration: float
    polyline: Optional[str] = None
