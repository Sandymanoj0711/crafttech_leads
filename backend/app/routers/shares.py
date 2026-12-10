from typing import List, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models.business import Business
from app.models.college import College
from app.models.request import WebRequest
from app.models.share import Share
from app.models.user import User
from app.services.activity_service import log_activity
from app.services.duplicate_service import check_share_abuse
from app.services.whatsapp_service import build_whatsapp_link, format_whatsapp_message

router = APIRouter(prefix="/shares", tags=["shares"])


class ShareCreateRequest(BaseModel):
    entity_type: Literal["college", "business", "request"]
    entity_id: int


@router.post("")
def log_share(
    payload: ShareCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not current_user.permissions.get("can_share", True):
        raise HTTPException(status_code=403, detail="Share permission disabled")

    share = Share(
        user_id=current_user.id,
        entity_type=payload.entity_type,
        entity_id=payload.entity_id,
        channel="whatsapp",
    )
    db.add(share)
    db.commit()
    log_activity(db, current_user, "share", payload.entity_type, payload.entity_id, {"channel": "whatsapp"}, request)
    check_share_abuse(db, current_user.id)
    return {"message": "Share logged"}


@router.get("/whatsapp-link")
def get_whatsapp_link(
    entity_type: Literal["college", "business", "request"],
    entity_id: List[int] = Query(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    messages: list[str] = []
    for eid in entity_id:
        if entity_type == "college":
            item = db.query(College).filter(College.id == eid).first()
            if item:
                messages.append(
                    format_whatsapp_message(
                        item.name, f"{item.college_type} College", item.district, item.address, item.phone, item.website
                    )
                )
        elif entity_type == "business":
            item = db.query(Business).filter(Business.id == eid).first()
            if item:
                messages.append(
                    format_whatsapp_message(
                        item.name, item.category, item.district, item.address, item.phone, item.website
                    )
                )
        else:
            item = db.query(WebRequest).filter(WebRequest.id == eid).first()
            if item:
                messages.append(
                    format_whatsapp_message(
                        item.text[:80], item.source, item.district or "Tamil Nadu", None, None, item.contact_link
                    )
                )

    if not messages:
        raise HTTPException(status_code=404, detail="Item not found")

    combined = "\n\n---\n\n".join(messages)
    return {"message": combined, "whatsapp_link": build_whatsapp_link(combined)}
