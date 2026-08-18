from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ResourceCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: str
    image_url: Optional[str] = None
    location: Optional[str] = None
    hourly_rate: float = 0.0
    deposit_amount: float = 0.0
    condition: str = "good"


class ResourceUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    location: Optional[str] = None
    hourly_rate: Optional[float] = None
    deposit_amount: Optional[float] = None
    condition: Optional[str] = None
    is_available: Optional[bool] = None


class ResourceRequestCreate(BaseModel):
    message: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class ResourceResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    category: str
    image_url: Optional[str]
    owner_id: int
    owner_name: Optional[str] = None
    owner_trust_score: Optional[float] = None
    is_available: bool
    is_borrowed: bool
    borrowed_by_id: Optional[int]
    location: Optional[str]
    hourly_rate: float
    deposit_amount: float
    condition: str
    created_at: datetime
    request_count: Optional[int] = 0

    class Config:
        from_attributes = True


class ResourceRequestResponse(BaseModel):
    id: int
    resource_id: int
    requester_id: int
    requester_name: Optional[str] = None
    status: str
    message: Optional[str]
    start_date: Optional[datetime]
    end_date: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True
