from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
import hashlib
import base64
from io import BytesIO
from PIL import Image
import numpy as np
from app.database import get_db
from app.models.user import User
from app.models.lost_found import LostFoundItem
from app.models.notification import Notification
from app.schemas.lost_found import (
    LostFoundItemCreate, LostFoundItemUpdate,
    LostFoundItemResponse, ImageMatch
)
from app.utils.auth import get_current_user

router = APIRouter()


def extract_image_features(image_data: bytes) -> Optional[list]:
    try:
        img = Image.open(BytesIO(image_data)).convert("L").resize((64, 64))
        pixels = list(img.getdata())
        total = len(pixels)
        hist = [0] * 256
        for p in pixels:
            hist[min(p, 255)] += 1
        hist = [h / total for h in hist]
        features = hist[:64]
        return features
    except Exception:
        return None


def calculate_similarity(features1: list, features2: list) -> float:
    if not features1 or not features2:
        return 0.0
    a = np.array(features1, dtype=np.float32)
    b = np.array(features2, dtype=np.float32)
    dot = np.dot(a, b)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    similarity = float(dot / (norm_a * norm_b))
    similarity = max(0.0, min(1.0, (similarity + 1) / 2))
    return round(similarity, 4)


@router.get("/", response_model=List[LostFoundItemResponse])
def get_lost_found_items(
    status_filter: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    query = db.query(LostFoundItem).options(joinedload(LostFoundItem.reporter))

    if status_filter:
        query = query.filter(LostFoundItem.status == status_filter)
    if category:
        query = query.filter(LostFoundItem.category == category)
    if search:
        query = query.filter(LostFoundItem.title.ilike(f"%{search}%"))

    items = query.order_by(LostFoundItem.created_at.desc()).offset(skip).limit(limit).all()

    return [
        LostFoundItemResponse(
            id=i.id,
            title=i.title,
            description=i.description,
            category=i.category,
            status=i.status,
            reporter_id=i.reporter_id,
            reporter_name=i.reporter.full_name if i.reporter else None,
            location=i.location,
            latitude=i.latitude,
            longitude=i.longitude,
            image_url=i.image_url,
            reward_amount=i.reward_amount,
            is_resolved=i.is_resolved,
            resolved_with_id=i.resolved_with_id,
            created_at=i.created_at
        )
        for i in items
    ]


@router.get("/{item_id}", response_model=LostFoundItemResponse)
def get_lost_found_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(LostFoundItem).options(
        joinedload(LostFoundItem.reporter)
    ).filter(LostFoundItem.id == item_id).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    return LostFoundItemResponse(
        id=item.id,
        title=item.title,
        description=item.description,
        category=item.category,
        status=item.status,
        reporter_id=item.reporter_id,
        reporter_name=item.reporter.full_name if item.reporter else None,
        location=item.location,
        latitude=item.latitude,
        longitude=item.longitude,
        image_url=item.image_url,
        reward_amount=item.reward_amount,
        is_resolved=item.is_resolved,
        resolved_with_id=item.resolved_with_id,
        created_at=item.created_at
    )


@router.post("/", response_model=LostFoundItemResponse)
def create_lost_found_item(
    item_data: LostFoundItemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_item = LostFoundItem(
        title=item_data.title,
        description=item_data.description,
        category=item_data.category,
        status=item_data.status,
        reporter_id=current_user.id,
        location=item_data.location,
        latitude=item_data.latitude,
        longitude=item_data.longitude,
        image_url=item_data.image_url,
        reward_amount=item_data.reward_amount
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return LostFoundItemResponse(
        id=new_item.id,
        title=new_item.title,
        description=new_item.description,
        category=new_item.category,
        status=new_item.status,
        reporter_id=new_item.reporter_id,
        reporter_name=current_user.full_name,
        location=new_item.location,
        latitude=new_item.latitude,
        longitude=new_item.longitude,
        image_url=new_item.image_url,
        reward_amount=new_item.reward_amount,
        is_resolved=new_item.is_resolved,
        resolved_with_id=new_item.resolved_with_id,
        created_at=new_item.created_at
    )


@router.put("/{item_id}", response_model=LostFoundItemResponse)
def update_lost_found_item(
    item_id: int,
    item_data: LostFoundItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(LostFoundItem).filter(LostFoundItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if item.reporter_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = item_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)

    db.commit()
    db.refresh(item)

    return LostFoundItemResponse(
        id=item.id,
        title=item.title,
        description=item.description,
        category=item.category,
        status=item.status,
        reporter_id=item.reporter_id,
        reporter_name=current_user.full_name,
        location=item.location,
        latitude=item.latitude,
        longitude=item.longitude,
        image_url=item.image_url,
        reward_amount=item.reward_amount,
        is_resolved=item.is_resolved,
        resolved_with_id=item.resolved_with_id,
        created_at=item.created_at
    )


@router.delete("/{item_id}")
def delete_lost_found_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(LostFoundItem).filter(LostFoundItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if item.reporter_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    db.delete(item)
    db.commit()
    return {"message": "Item deleted successfully"}


@router.post("/upload-image")
async def upload_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    contents = await file.read()

    features = extract_image_features(contents)
    if features is None:
        raise HTTPException(status_code=400, detail="Could not process image")

    features_json = str(features)
    image_base64 = base64.b64encode(contents).decode()

    return {
        "image_url": f"data:image/jpeg;base64,{image_base64}",
        "features": features
    }


@router.post("/find-matches/{item_id}", response_model=List[ImageMatch])
def find_image_matches(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(LostFoundItem).filter(LostFoundItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    target_status = "found" if item.status == "lost" else "lost"
    potential_matches = db.query(LostFoundItem).filter(
        LostFoundItem.status == target_status,
        LostFoundItem.is_resolved == False,
        LostFoundItem.id != item_id
    ).all()

    if item.image_features:
        import json
        try:
            item_features = json.loads(item.image_features)
        except (json.JSONDecodeError, TypeError):
            item_features = None

        if item_features:
            matches = []

            for match_item in potential_matches:
                if match_item.image_features:
                    try:
                        match_features = json.loads(match_item.image_features)
                    except (json.JSONDecodeError, TypeError):
                        continue
                    similarity = calculate_similarity(item_features, match_features)
                    if similarity > 0.3:
                        matches.append(ImageMatch(
                            item_id=match_item.id,
                            similarity_score=similarity,
                            item=LostFoundItemResponse(
                                id=match_item.id,
                                title=match_item.title,
                                description=match_item.description,
                                category=match_item.category,
                                status=match_item.status,
                                reporter_id=match_item.reporter_id,
                                reporter_name=match_item.reporter.full_name if match_item.reporter else None,
                                location=match_item.location,
                                latitude=match_item.latitude,
                                longitude=match_item.longitude,
                                image_url=match_item.image_url,
                                reward_amount=match_item.reward_amount,
                                is_resolved=match_item.is_resolved,
                                resolved_with_id=match_item.resolved_with_id,
                                created_at=match_item.created_at
                            )
                        ))

            matches.sort(key=lambda x: x.similarity_score, reverse=True)
            return matches[:5]

    return []


@router.post("/match/{item_id}/{match_id}")
def match_items(
    item_id: int,
    match_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(LostFoundItem).filter(LostFoundItem.id == item_id).first()
    match_item = db.query(LostFoundItem).filter(LostFoundItem.id == match_id).first()

    if not item or not match_item:
        raise HTTPException(status_code=404, detail="Item not found")

    item.is_resolved = True
    item.resolved_with_id = match_id
    match_item.is_resolved = True
    match_item.resolved_with_id = item_id

    notification1 = Notification(
        user_id=item.reporter_id,
        title="Item Matched!",
        message=f"Your {item.status} item '{item.title}' has been matched!",
        type="item_matched",
        reference_id=item_id,
        reference_type="lost_found"
    )
    notification2 = Notification(
        user_id=match_item.reporter_id,
        title="Item Matched!",
        message=f"Your {match_item.status} item '{match_item.title}' has been matched!",
        type="item_matched",
        reference_id=match_id,
        reference_type="lost_found"
    )

    db.add(notification1)
    db.add(notification2)
    db.commit()

    return {"message": "Items matched successfully"}


@router.get("/my/", response_model=List[LostFoundItemResponse])
def get_my_lost_found_items(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    items = db.query(LostFoundItem).options(
        joinedload(LostFoundItem.reporter)
    ).filter(LostFoundItem.reporter_id == current_user.id).order_by(LostFoundItem.created_at.desc()).all()

    return [
        LostFoundItemResponse(
            id=i.id,
            title=i.title,
            description=i.description,
            category=i.category,
            status=i.status,
            reporter_id=i.reporter_id,
            reporter_name=i.reporter.full_name if i.reporter else None,
            location=i.location,
            latitude=i.latitude,
            longitude=i.longitude,
            image_url=i.image_url,
            reward_amount=i.reward_amount,
            is_resolved=i.is_resolved,
            resolved_with_id=i.resolved_with_id,
            created_at=i.created_at
        )
        for i in items
    ]
