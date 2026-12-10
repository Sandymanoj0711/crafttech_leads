from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models.request import WebRequest
from app.models.user import User
from app.services.activity_service import log_activity

router = APIRouter(prefix="/requests", tags=["requests"])


@router.get("")
def list_requests(
    request: Request,
    district: Optional[str] = None,
    source: Optional[str] = None,
    keyword: Optional[str] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    only_new: Optional[bool] = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(WebRequest)
    if district and district != "All":
        query = query.filter(WebRequest.district == district)
    if source and source != "All":
        query = query.filter(WebRequest.source == source)
    if keyword:
        query = query.filter(WebRequest.text.ilike(f"%{keyword}%"))
    if date_from:
        query = query.filter(WebRequest.posted_at >= date_from)
    if date_to:
        query = query.filter(WebRequest.posted_at <= date_to)
    if only_new:
        cutoff = datetime.now(timezone.utc) - timedelta(minutes=60)
        query = query.filter(WebRequest.first_seen_at >= cutoff)

    total = query.count()
    items = (
        query.order_by(WebRequest.first_seen_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    cutoff = datetime.now(timezone.utc) - timedelta(minutes=60)
    log_activity(db, current_user, "view", "request", None, {"district": district, "source": source}, request)

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [
            {
                "id": r.id,
                "source": r.source,
                "source_url": r.source_url,
                "text": r.text,
                "district": r.district,
                "budget": r.budget,
                "contact_link": r.contact_link,
                "posted_at": r.posted_at,
                "is_new": r.first_seen_at.replace(tzinfo=timezone.utc) >= cutoff
                if r.first_seen_at.tzinfo is None
                else r.first_seen_at >= cutoff,
            }
            for r in items
        ],
    }
