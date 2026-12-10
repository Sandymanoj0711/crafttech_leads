from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.activity_log import ActivityLog
from app.models.download import Download
from app.models.scrape_run import Alert, SystemSetting
from app.models.share import Share


def get_thresholds(db: Session) -> dict[str, Any]:
    setting = db.query(SystemSetting).filter(SystemSetting.id == 1).first()
    if setting and setting.config:
        return setting.config
    return {
        "max_downloads_per_day": 10,
        "max_downloads_per_hour": 5,
        "max_all_data_downloads_per_day": 2,
        "duplicate_alert_threshold": 3,
    }


def create_alert(db: Session, alert_type: str, user_id: Optional[int], details: dict[str, Any]) -> Alert:
    alert = Alert(type=alert_type, user_id=user_id, details=details, is_reviewed=False)
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert


def record_duplicate_save_same_user(db: Session, user_id: int, lead_type: str, lead_id: int) -> Optional[Alert]:
    thresholds = get_thresholds(db)
    limit = thresholds.get("duplicate_alert_threshold", 3)
    recent_attempts = (
        db.query(func.count(ActivityLog.id))
        .filter(
            ActivityLog.user_id == user_id,
            ActivityLog.action == "duplicate_save_attempt",
            ActivityLog.entity_type == lead_type,
            ActivityLog.entity_id == str(lead_id),
        )
        .scalar()
        or 0
    )
    if recent_attempts >= limit:
        return create_alert(
            db,
            "duplicate_save_same_user",
            user_id,
            {"lead_type": lead_type, "lead_id": lead_id, "attempts": recent_attempts},
        )
    return None


def check_download_abuse(db: Session, user_id: int, scope: str) -> None:
    thresholds = get_thresholds(db)
    now = datetime.now(timezone.utc)
    one_hour_ago = now - timedelta(hours=1)
    one_day_ago = now - timedelta(days=1)

    hourly_count = (
        db.query(func.count(Download.id))
        .filter(Download.user_id == user_id, Download.created_at >= one_hour_ago)
        .scalar()
        or 0
    )
    if hourly_count > thresholds.get("max_downloads_per_hour", 5):
        create_alert(db, "excessive_downloads_hourly", user_id, {"count": hourly_count})

    if scope == "all":
        all_daily = (
            db.query(func.count(Download.id))
            .filter(
                Download.user_id == user_id,
                Download.scope == "all",
                Download.created_at >= one_day_ago,
            )
            .scalar()
            or 0
        )
        if all_daily >= thresholds.get("max_all_data_downloads_per_day", 2):
            create_alert(db, "all_data_downloads_spike", user_id, {"count": all_daily})


def check_share_abuse(db: Session, user_id: int) -> None:
    ten_min_ago = datetime.now(timezone.utc) - timedelta(minutes=10)
    recent_shares = (
        db.query(func.count(Share.id))
        .filter(Share.user_id == user_id, Share.created_at >= ten_min_ago)
        .scalar()
        or 0
    )
    if recent_shares >= 15:
        create_alert(db, "rapid_shares", user_id, {"count": recent_shares})
