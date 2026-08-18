from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class FoodPost(Base):
    __tablename__ = "food_posts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    organizer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    food_type = Column(String(50), nullable=False)
    quantity = Column(Integer, nullable=False)
    max_quantity = Column(Integer, nullable=False)
    location = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    available_from = Column(DateTime, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    is_available = Column(Boolean, default=True)
    image_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    organizer = relationship("User", back_populates="food_posts")
    reservations = relationship("FoodReservation", back_populates="food_post")


class FoodReservation(Base):
    __tablename__ = "food_reservations"

    id = Column(Integer, primary_key=True, index=True)
    food_post_id = Column(Integer, ForeignKey("food_posts.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    status = Column(String(20), default="reserved")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    food_post = relationship("FoodPost", back_populates="reservations")
    user = relationship("User", foreign_keys=[user_id])
