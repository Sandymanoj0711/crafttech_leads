from datetime import datetime, timedelta, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models.business import Business
from app.models.user import User
from app.services.activity_service import log_activity

router = APIRouter(prefix="/businesses", tags=["businesses"])


def apply_business_filters(
    query,
    district: Optional[str] = None,
    q: Optional[str] = None,
    has_phone: Optional[bool] = None,
    has_email: Optional[bool] = None,
    size: Optional[List[str]] = None,
    category: Optional[List[str]] = None,
    has_website: Optional[bool] = None,
    min_rating: Optional[float] = None,
    only_new: Optional[bool] = None,
):
    if district and district != "All":
        query = query.filter(Business.district == district)
    if q:
        like = f"%{q}%"
        query = query.filter(or_(Business.name.ilike(like), Business.address.ilike(like)))
    if has_phone:
        query = query.filter(Business.phone.isnot(None), Business.phone != "")
    if has_email:
        query = query.filter(Business.email.isnot(None), Business.email != "")
    if size:
        query = query.filter(Business.size.in_(size))
    if category:
        query = query.filter(Business.category.in_(category))
    if has_website is not None:
        query = query.filter(Business.has_website == has_website)
    if min_rating is not None:
        query = query.filter(Business.rating >= min_rating)
    if only_new:
        cutoff = datetime.now(timezone.utc) - timedelta(minutes=60)
        query = query.filter(Business.first_seen_at >= cutoff)
    return query


@router.get("")
def list_businesses(
    request: Request,
    district: Optional[str] = None,
    q: Optional[str] = None,
    has_phone: Optional[bool] = None,
    has_email: Optional[bool] = None,
    size: Optional[List[str]] = Query(default=None),
    category: Optional[List[str]] = Query(default=None),
    has_website: Optional[bool] = None,
    min_rating: Optional[float] = None,
    only_new: Optional[bool] = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=2000),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = apply_business_filters(
        db.query(Business),
        district=district,
        q=q,
        has_phone=has_phone,
        has_email=has_email,
        size=size,
        category=category,
        has_website=has_website,
        min_rating=min_rating,
        only_new=only_new,
    )
    total = query.count()
    items = (
        query.order_by(Business.first_seen_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    cutoff = datetime.now(timezone.utc) - timedelta(minutes=60)

    if any([district, q, size, category, only_new]):
        log_activity(
            db,
            current_user,
            "filter",
            "business",
            None,
            {"district": district, "has_website": has_website, "q": q},
            request,
        )

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [
            {
                "id": b.id,
                "name": b.name,
                "owner_name": b.owner_name,
                "category": b.category,
                "size": b.size,
                "district": b.district,
                "phone": b.phone,
                "email": b.email,
                "address": b.address,
                "website": b.website,
                "has_website": b.has_website,
                "rating": b.rating,
                "review_count": b.review_count,
                "first_seen_at": b.first_seen_at,
                "last_seen_at": b.last_seen_at,
                "is_new": (
                    (b.first_seen_at.replace(tzinfo=timezone.utc) >= cutoff)
                    if b.first_seen_at.tzinfo is None
                    else (b.first_seen_at >= cutoff)
                )
                if b.first_seen_at
                else False,
            }
            for b in items
        ],
    }
