from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require_admin
from app.models.activity_log import ActivityLog
from app.models.download import Download
from app.models.saved_lead import SavedLead
from app.models.scrape_run import Alert, SystemSetting
from app.models.share import Share
from app.models.user import User
from app.services.activity_service import log_activity

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/overview")
def admin_overview(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    today = now - timedelta(days=1)
    return {
        "total_users": db.query(User).count(),
        "active_users": db.query(User).filter(User.is_active.is_(True)).count(),
        "saves_today": db.query(SavedLead).filter(SavedLead.created_at >= today).count(),
        "downloads_today": db.query(Download).filter(Download.created_at >= today).count(),
        "shares_today": db.query(Share).filter(Share.created_at >= today).count(),
        "unreviewed_alerts": db.query(Alert).filter(Alert.is_reviewed.is_(False)).count(),
    }


@router.get("/activity")
def admin_activity(
    user_id: Optional[int] = None,
    action: Optional[str] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(ActivityLog)
    if user_id:
        q = q.filter(ActivityLog.user_id == user_id)
    if action:
        q = q.filter(ActivityLog.action == action)
    if date_from:
        q = q.filter(ActivityLog.created_at >= date_from)
    if date_to:
        q = q.filter(ActivityLog.created_at <= date_to)
    return q.order_by(ActivityLog.created_at.desc()).limit(200).all()


@router.get("/saved")
def admin_saved_all(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    leads = db.query(SavedLead).order_by(SavedLead.created_at.desc()).limit(200).all()
    counts: dict[tuple[str, int], int] = {}
    for l in leads:
        key = (l.lead_type, l.lead_id)
        counts[key] = counts.get(key, 0) + 1
    return [
        {
            "id": l.id,
            "user_id": l.user_id,
            "lead_type": l.lead_type,
            "lead_id": l.lead_id,
            "status": l.status,
            "notes": l.notes,
            "created_at": l.created_at,
            "is_duplicate": counts[(l.lead_type, l.lead_id)] > 1,
        }
        for l in leads
    ]


@router.get("/downloads")
def admin_downloads_log(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(Download).order_by(Download.created_at.desc()).limit(200).all()


@router.get("/shares")
def admin_shares_log(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(Share).order_by(Share.created_at.desc()).limit(200).all()


@router.get("/alerts")
def admin_alerts(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(Alert).order_by(Alert.created_at.desc()).limit(200).all()


@router.patch("/alerts/{alert_id}/review")
def review_alert(
    alert_id: int,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_reviewed = True
    db.commit()
    log_activity(db, admin, "review_alert", "alert", alert_id, {}, request)
    return {"message": "Reviewed"}


@router.get("/settings")
def get_settings(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    s = db.query(SystemSetting).filter(SystemSetting.id == 1).first()
    return s.config if s else {}


@router.patch("/settings")
def update_settings(
    payload: dict,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    s = db.query(SystemSetting).filter(SystemSetting.id == 1).first()
    if not s:
        s = SystemSetting(id=1, config=payload)
        db.add(s)
    else:
        s.config = {**s.config, **payload}
    db.commit()
    log_activity(db, admin, "update_settings", "settings", 1, payload, request)
    return s.config
