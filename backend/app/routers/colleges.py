from datetime import datetime, timedelta, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models.college import College
from app.models.user import User
from app.services.activity_service import log_activity

router = APIRouter(prefix="/colleges", tags=["colleges"])


def apply_college_filters(
    query,
    district: Optional[str] = None,
    college_type: Optional[List[str]] = None,
    category: Optional[str] = None,
    has_email: Optional[bool] = None,
    has_phone: Optional[bool] = None,
    only_new: Optional[bool] = None,
    q: Optional[str] = None,
):
    if district and district != "All":
        query = query.filter(College.district == district)
    if college_type:
        query = query.filter(College.college_type.in_(college_type))
    if category:
        query = query.filter(College.category == category)
    if has_email:
        query = query.filter(College.email.isnot(None), College.email != "")
    if has_phone:
        query = query.filter(College.phone.isnot(None), College.phone != "")
    if only_new:
        cutoff = datetime.now(timezone.utc) - timedelta(minutes=60)
        query = query.filter(College.first_seen_at >= cutoff)
    if q:
        like = f"%{q}%"
        query = query.filter(or_(College.name.ilike(like), College.address.ilike(like)))
    return query


@router.get("")
def list_colleges(
    request: Request,
    district: Optional[str] = None,
    college_type: Optional[List[str]] = Query(default=None),
    category: Optional[str] = None,
    has_email: Optional[bool] = None,
    has_phone: Optional[bool] = None,
    only_new: Optional[bool] = None,
    q: Optional[str] = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=2000),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = apply_college_filters(
        db.query(College),
        district=district,
        college_type=college_type,
        category=category,
        has_email=has_email,
        has_phone=has_phone,
        only_new=only_new,
        q=q,
    )
    total = query.count()
    items = (
        query.order_by(College.first_seen_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    cutoff = datetime.now(timezone.utc) - timedelta(minutes=60)

    if any([district, college_type, category, only_new, q]):
        log_activity(
            db,
            current_user,
            "filter",
            "college",
            None,
            {"district": district, "college_type": college_type, "q": q},
            request,
        )

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [
            {
                "id": c.id,
                "name": c.name,
                "college_type": c.college_type,
                "category": c.category,
                "district": c.district,
                "phone": c.phone,
                "email": c.email,
                "address": c.address,
                "website": c.website,
                "lat": c.lat,
                "lng": c.lng,
                "first_seen_at": c.first_seen_at,
                "last_seen_at": c.last_seen_at,
                "is_new": (
                    (c.first_seen_at.replace(tzinfo=timezone.utc) >= cutoff)
                    if c.first_seen_at.tzinfo is None
                    else (c.first_seen_at >= cutoff)
                )
                if c.first_seen_at
                else False,
            }
            for c in items
        ],
    }
