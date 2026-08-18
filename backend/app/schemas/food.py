from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class FoodPostCreate(BaseModel):
    title: str
    description: Optional[str] = None
    food_type: str
    quantity: int
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    available_from: datetime
    expires_at: datetime
    image_url: Optional[str] = None


class FoodPostUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    food_type: Optional[str] = None
    quantity: Optional[int] = None
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    available_from: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    image_url: Optional[str] = None
    is_available: Optional[bool] = None


class FoodReservationCreate(BaseModel):
    quantity: int = 1


class FoodPostResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    organizer_id: int
    organizer_name: Optional[str] = None
    food_type: str
    quantity: int
    max_quantity: int
    location: str
    latitude: Optional[float]
    longitude: Optional[float]
    available_from: datetime
    expires_at: datetime
    is_available: bool
    image_url: Optional[str]
    created_at: datetime
    reservation_count: Optional[int] = 0

    class Config:
        from_attributes = True


class FoodReservationResponse(BaseModel):
    id: int
    food_post_id: int
    user_id: int
    user_name: Optional[str] = None
    quantity: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class FoodPrediction(BaseModel):
    food_type: str
    predicted_demand: int
    recommended_quantity: int
    confidence: float
