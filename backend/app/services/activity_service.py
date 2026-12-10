from typing import Any, Optional

from fastapi import Request
from sqlalchemy.orm import Session

from app.models.activity_log import ActivityLog
from app.models.user import User


def log_activity(
    db: Session,
    user: Optional[User],
    action: str,
    entity_type: Optional[str] = None,
    entity_id: Optional[str] = None,
    metadata: Optional[dict[str, Any]] = None,
    request: Optional[Request] = None,
) -> ActivityLog:
    ip = request.client.host if request and request.client else None
    ua = request.headers.get("user-agent") if request else None
    entry = ActivityLog(
        user_id=user.id if user else None,
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id) if entity_id is not None else None,
        metadata_=metadata or {},
        ip_address=ip,
        user_agent=ua,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
