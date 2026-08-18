from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, or_
from typing import Optional, List
from app.database import get_db
from app.models.user import User
from app.models.resource import Resource, ResourceRequest
from app.models.notification import Notification
from app.schemas.resource import (
    ResourceCreate, ResourceUpdate, ResourceResponse,
    ResourceRequestCreate, ResourceRequestResponse
)
from app.utils.auth import get_current_user

router = APIRouter()


@router.get("/", response_model=List[ResourceResponse])
def get_resources(
    category: Optional[str] = None,
    search: Optional[str] = None,
    available_only: bool = False,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    query = db.query(Resource).options(joinedload(Resource.owner))

    if category:
        query = query.filter(Resource.category == category)
    if search:
        query = query.filter(
            or_(
                Resource.title.ilike(f"%{search}%"),
                Resource.description.ilike(f"%{search}%")
            )
        )
    if available_only:
        query = query.filter(Resource.is_available == True)

    resources = query.order_by(Resource.created_at.desc()).offset(skip).limit(limit).all()

    result = []
    for r in resources:
        resource_data = ResourceResponse(
            id=r.id,
            title=r.title,
            description=r.description,
            category=r.category,
            image_url=r.image_url,
            owner_id=r.owner_id,
            owner_name=r.owner.full_name if r.owner else None,
            owner_trust_score=r.owner.trust_score if r.owner else None,
            is_available=r.is_available,
            is_borrowed=r.is_borrowed,
            borrowed_by_id=r.borrowed_by_id,
            location=r.location,
            hourly_rate=r.hourly_rate,
            deposit_amount=r.deposit_amount,
            condition=r.condition,
            created_at=r.created_at,
            request_count=len(r.requests) if r.requests else 0
        )
        result.append(resource_data)

    return result


@router.get("/{resource_id}", response_model=ResourceResponse)
def get_resource(resource_id: int, db: Session = Depends(get_db)):
    resource = db.query(Resource).options(
        joinedload(Resource.owner),
        joinedload(Resource.requests)
    ).filter(Resource.id == resource_id).first()

    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    return ResourceResponse(
        id=resource.id,
        title=resource.title,
        description=resource.description,
        category=resource.category,
        image_url=resource.image_url,
        owner_id=resource.owner_id,
        owner_name=resource.owner.full_name if resource.owner else None,
        owner_trust_score=resource.owner.trust_score if resource.owner else None,
        is_available=resource.is_available,
        is_borrowed=resource.is_borrowed,
        borrowed_by_id=resource.borrowed_by_id,
        location=resource.location,
        hourly_rate=resource.hourly_rate,
        deposit_amount=resource.deposit_amount,
        condition=resource.condition,
        created_at=resource.created_at,
        request_count=len(resource.requests) if resource.requests else 0
    )


@router.post("/", response_model=ResourceResponse)
def create_resource(
    resource_data: ResourceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_resource = Resource(
        title=resource_data.title,
        description=resource_data.description,
        category=resource_data.category,
        image_url=resource_data.image_url,
        owner_id=current_user.id,
        location=resource_data.location,
        hourly_rate=resource_data.hourly_rate,
        deposit_amount=resource_data.deposit_amount,
        condition=resource_data.condition
    )
    db.add(new_resource)
    db.commit()
    db.refresh(new_resource)

    return ResourceResponse(
        id=new_resource.id,
        title=new_resource.title,
        description=new_resource.description,
        category=new_resource.category,
        image_url=new_resource.image_url,
        owner_id=new_resource.owner_id,
        owner_name=current_user.full_name,
        owner_trust_score=current_user.trust_score,
        is_available=new_resource.is_available,
        is_borrowed=new_resource.is_borrowed,
        borrowed_by_id=new_resource.borrowed_by_id,
        location=new_resource.location,
        hourly_rate=new_resource.hourly_rate,
        deposit_amount=new_resource.deposit_amount,
        condition=new_resource.condition,
        created_at=new_resource.created_at,
        request_count=0
    )


@router.put("/{resource_id}", response_model=ResourceResponse)
def update_resource(
    resource_id: int,
    resource_data: ResourceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resource = db.query(Resource).filter(Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    if resource.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = resource_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(resource, key, value)

    db.commit()
    db.refresh(resource)

    return ResourceResponse(
        id=resource.id,
        title=resource.title,
        description=resource.description,
        category=resource.category,
        image_url=resource.image_url,
        owner_id=resource.owner_id,
        owner_name=current_user.full_name,
        owner_trust_score=current_user.trust_score,
        is_available=resource.is_available,
        is_borrowed=resource.is_borrowed,
        borrowed_by_id=resource.borrowed_by_id,
        location=resource.location,
        hourly_rate=resource.hourly_rate,
        deposit_amount=resource.deposit_amount,
        condition=resource.condition,
        created_at=resource.created_at,
        request_count=len(resource.requests) if resource.requests else 0
    )


@router.delete("/{resource_id}")
def delete_resource(
    resource_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resource = db.query(Resource).filter(Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    if resource.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    db.delete(resource)
    db.commit()
    return {"message": "Resource deleted successfully"}


@router.post("/{resource_id}/request", response_model=ResourceRequestResponse)
def request_resource(
    resource_id: int,
    request_data: ResourceRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resource = db.query(Resource).filter(Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    if resource.owner_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot request your own resource")
    if not resource.is_available:
        raise HTTPException(status_code=400, detail="Resource not available")

    new_request = ResourceRequest(
        resource_id=resource_id,
        requester_id=current_user.id,
        message=request_data.message,
        start_date=request_data.start_date,
        end_date=request_data.end_date
    )
    db.add(new_request)

    notification = Notification(
        user_id=resource.owner_id,
        title="New Resource Request",
        message=f"{current_user.full_name} requested to borrow {resource.title}",
        type="resource_request",
        reference_id=resource_id,
        reference_type="resource"
    )
    db.add(notification)

    db.commit()
    db.refresh(new_request)

    return ResourceRequestResponse(
        id=new_request.id,
        resource_id=new_request.resource_id,
        requester_id=new_request.requester_id,
        requester_name=current_user.full_name,
        status=new_request.status,
        message=new_request.message,
        start_date=new_request.start_date,
        end_date=new_request.end_date,
        created_at=new_request.created_at
    )


@router.get("/{resource_id}/requests", response_model=List[ResourceRequestResponse])
def get_resource_requests(
    resource_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resource = db.query(Resource).filter(Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    if resource.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    requests = db.query(ResourceRequest).options(
        joinedload(ResourceRequest.requester)
    ).filter(ResourceRequest.resource_id == resource_id).all()

    return [
        ResourceRequestResponse(
            id=r.id,
            resource_id=r.resource_id,
            requester_id=r.requester_id,
            requester_name=r.requester.full_name if r.requester else None,
            status=r.status,
            message=r.message,
            start_date=r.start_date,
            end_date=r.end_date,
            created_at=r.created_at
        )
        for r in requests
    ]


@router.put("/{resource_id}/requests/{request_id}/approve")
def approve_request(
    resource_id: int,
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resource = db.query(Resource).filter(Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    if resource.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    request = db.query(ResourceRequest).filter(
        ResourceRequest.id == request_id,
        ResourceRequest.resource_id == resource_id
    ).first()
    if not request:
        raise HTTPException(status_code=404, detail="Request not found")

    request.status = "approved"
    resource.is_available = False
    resource.is_borrowed = True
    resource.borrowed_by_id = request.requester_id

    notification = Notification(
        user_id=request.requester_id,
        title="Request Approved",
        message=f"Your request for {resource.title} has been approved",
        type="resource_approved",
        reference_id=resource_id,
        reference_type="resource"
    )
    db.add(notification)

    db.commit()
    return {"message": "Request approved successfully"}


@router.put("/{resource_id}/requests/{request_id}/reject")
def reject_request(
    resource_id: int,
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resource = db.query(Resource).filter(Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    if resource.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    request = db.query(ResourceRequest).filter(
        ResourceRequest.id == request_id,
        ResourceRequest.resource_id == resource_id
    ).first()
    if not request:
        raise HTTPException(status_code=404, detail="Request not found")

    request.status = "rejected"

    notification = Notification(
        user_id=request.requester_id,
        title="Request Rejected",
        message=f"Your request for {resource.title} has been rejected",
        type="resource_rejected",
        reference_id=resource_id,
        reference_type="resource"
    )
    db.add(notification)

    db.commit()
    return {"message": "Request rejected successfully"}


@router.get("/my/", response_model=List[ResourceResponse])
def get_my_resources(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resources = db.query(Resource).options(
        joinedload(Resource.owner)
    ).filter(Resource.owner_id == current_user.id).order_by(Resource.created_at.desc()).all()

    return [
        ResourceResponse(
            id=r.id,
            title=r.title,
            description=r.description,
            category=r.category,
            image_url=r.image_url,
            owner_id=r.owner_id,
            owner_name=r.owner.full_name if r.owner else None,
            owner_trust_score=r.owner.trust_score if r.owner else None,
            is_available=r.is_available,
            is_borrowed=r.is_borrowed,
            borrowed_by_id=r.borrowed_by_id,
            location=r.location,
            hourly_rate=r.hourly_rate,
            deposit_amount=r.deposit_amount,
            condition=r.condition,
            created_at=r.created_at,
            request_count=len(r.requests) if r.requests else 0
        )
        for r in resources
    ]
