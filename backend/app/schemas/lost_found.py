from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class LostFoundItemCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: str
    status: str
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None
    reward_amount: float = 0.0


class LostFoundItemUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None
    reward_amount: Optional[float] = None
    is_resolved: Optional[bool] = None
    resolved_with_id: Optional[int] = None


class LostFoundItemResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    category: str
    status: str
    reporter_id: int
    reporter_name: Optional[str] = None
    location: str
    latitude: Optional[float]
    longitude: Optional[float]
    image_url: Optional[str]
    reward_amount: float
    is_resolved: bool
    resolved_with_id: Optional[int]
    similarity_score: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ImageMatch(BaseModel):
    item_id: int
    similarity_score: float
    item: LostFoundItemResponse
