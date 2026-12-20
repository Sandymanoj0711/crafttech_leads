from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_admin
from app.models.business import Business
from app.models.college import College
from app.models.saved_lead import SavedLead
from app.models.user import User
from app.services.activity_service import log_activity
from app.services.duplicate_service import create_alert, record_duplicate_save_same_user

router = APIRouter(prefix="/saved", tags=["saved"])


class SaveLeadRequest(BaseModel):
    lead_type: Literal["college", "business", "request"]
    lead_id: int
    status: str = "New"
    notes: Optional[str] = None


class UpdateSavedLeadRequest(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None


@router.get("/admin/all")
def get_all_saved_leads_for_admin(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(SavedLead, User)
        .join(User, SavedLead.user_id == User.id)
        .order_by(SavedLead.created_at.desc())
        .all()
    )
    college_map = {c.id: c for c in db.query(College).all()}
    business_map = {b.id: b for b in db.query(Business).all()}

    out = []
    for sl, u in rows:
        item = college_map.get(sl.lead_id) if sl.lead_type == "college" else business_map.get(sl.lead_id)
        out.append(
            {
                "id": sl.id,
                "user_id": u.id,
                "user_name": u.name,
                "user_email": u.email,
                "lead_type": sl.lead_type,
                "lead_id": sl.lead_id,
                "item_name": item.name if item else f"{sl.lead_type} #{sl.lead_id}",
                "district": item.district if item else "—",
                "phone": item.phone if item else None,
                "created_at": sl.created_at,
            }
        )
    return out


@router.get("/mine")
def get_my_saved_leads(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    leads = (
        db.query(SavedLead)
        .filter(SavedLead.user_id == current_user.id)
        .order_by(SavedLead.created_at.desc())
        .all()
    )
    result = []
    for l in leads:
        teammate_count = (
            db.query(SavedLead)
            .filter(
                SavedLead.lead_type == l.lead_type,
                SavedLead.lead_id == l.lead_id,
                SavedLead.user_id != current_user.id,
            )
            .count()
        )
        result.append(
            {
                "id": l.id,
                "lead_type": l.lead_type,
                "lead_id": l.lead_id,
                "status": l.status,
                "notes": l.notes,
                "created_at": l.created_at,
                "already_saved_by_another_user": teammate_count > 0,
            }
        )
    return result


@router.post("", status_code=status.HTTP_201_CREATED)
def save_lead(
    payload: SaveLeadRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(SavedLead)
        .filter(
            SavedLead.user_id == current_user.id,
            SavedLead.lead_type == payload.lead_type,
            SavedLead.lead_id == payload.lead_id,
        )
        .first()
    )
    if existing:
        if payload.status is not None:
            existing.status = payload.status
        if payload.notes is not None:
            existing.notes = payload.notes
        db.commit()
        db.refresh(existing)
        other_saved = (
            db.query(SavedLead)
            .filter(
                SavedLead.lead_type == payload.lead_type,
                SavedLead.lead_id == payload.lead_id,
                SavedLead.user_id != current_user.id,
            )
            .count()
        )
        return {"id": existing.id, "already_saved_by_another_user": other_saved > 0}

    lead = SavedLead(
        user_id=current_user.id,
        lead_type=payload.lead_type,
        lead_id=payload.lead_id,
        status=payload.status,
        notes=payload.notes,
    )
    db.add(lead)
    try:
        db.commit()
        db.refresh(lead)
    except IntegrityError:
        db.rollback()
        log_activity(
            db,
            current_user,
            "duplicate_save_attempt",
            payload.lead_type,
            payload.lead_id,
            {},
            request,
        )
        record_duplicate_save_same_user(db, current_user.id, payload.lead_type, payload.lead_id)
        raise HTTPException(status_code=409, detail="Lead already saved")

    other_saved = (
        db.query(SavedLead)
        .filter(
            SavedLead.lead_type == payload.lead_type,
            SavedLead.lead_id == payload.lead_id,
            SavedLead.user_id != current_user.id,
        )
        .count()
    )
    if other_saved > 0:
        create_alert(
            db,
            "duplicate_save_multi_user",
            current_user.id,
            {"lead_type": payload.lead_type, "lead_id": payload.lead_id},
        )

    log_activity(db, current_user, "save", payload.lead_type, payload.lead_id, {}, request)
    return {"id": lead.id, "already_saved_by_another_user": other_saved > 0}


@router.patch("/{saved_id}")
def update_saved_lead(
    saved_id: int,
    payload: UpdateSavedLeadRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lead = (
        db.query(SavedLead)
        .filter(SavedLead.id == saved_id, SavedLead.user_id == current_user.id)
        .first()
    )
    if not lead:
        raise HTTPException(status_code=404, detail="Saved lead not found")
    if payload.status is not None:
        lead.status = payload.status
    if payload.notes is not None:
        lead.notes = payload.notes
    db.commit()
    return {"message": "Updated"}


@router.delete("/{saved_id}")
def delete_saved_lead(
    saved_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lead = (
        db.query(SavedLead)
        .filter(SavedLead.id == saved_id, SavedLead.user_id == current_user.id)
        .first()
    )
    if not lead:
        raise HTTPException(status_code=404, detail="Saved lead not found")
    db.delete(lead)
    db.commit()
    log_activity(db, current_user, "unsave", lead.lead_type, lead.lead_id, {}, request)
    return {"message": "Deleted"}
