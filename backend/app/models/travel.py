from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class TravelPost(Base):
    __tablename__ = "travel_posts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    starting_point = Column(String(255), nullable=False)
    destination = Column(String(255), nullable=False)
    start_latitude = Column(Float, nullable=True)
    start_longitude = Column(Float, nullable=True)
    dest_latitude = Column(Float, nullable=True)
    dest_longitude = Column(Float, nullable=True)
    departure_time = Column(DateTime, nullable=False)
    available_seats = Column(Integer, default=1)
    vehicle_type = Column(String(50), nullable=True)
    is_available = Column(Boolean, default=True)
    route_distance = Column(Float, nullable=True)
    route_duration = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="travel_posts")
    matches = relationship("TravelMatch", back_populates="travel_post", foreign_keys="TravelMatch.travel_post_id")


class TravelMatch(Base):
    __tablename__ = "travel_matches"

    id = Column(Integer, primary_key=True, index=True)
    travel_post_id = Column(Integer, ForeignKey("travel_posts.id"), nullable=False)
    matched_post_id = Column(Integer, ForeignKey("travel_posts.id"), nullable=False)
    similarity_score = Column(Float, nullable=False)
    status = Column(String(20), default="suggested")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    travel_post = relationship("TravelPost", back_populates="matches", foreign_keys=[travel_post_id])
    matched_post = relationship("TravelPost", foreign_keys=[matched_post_id])
