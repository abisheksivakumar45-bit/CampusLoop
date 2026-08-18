from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    type: str
    reference_id: Optional[int]
    reference_type: Optional[str]
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class RatingCreate(BaseModel):
    rated_id: int
    score: float
    comment: Optional[str] = None
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None


class RatingResponse(BaseModel):
    id: int
    rater_id: int
    rater_name: Optional[str] = None
    rated_id: int
    score: float
    comment: Optional[str]
    reference_type: Optional[str]
    reference_id: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    total_users: int
    total_resources: int
    active_resources: int
    total_food_posts: int
    food_rescued: int
    total_lost_found: int
    items_recovered: int
    total_travel_posts: int
    travel_matches: int
    my_resources: int
    my_food_posts: int
    my_lost_found: int
    my_travel_posts: int
    unread_notifications: int
