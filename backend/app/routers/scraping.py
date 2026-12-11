from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, limiter, require_admin
from app.models.scrape_run import ScrapeRun, SystemSetting
from app.models.user import User
from app.services.activity_service import log_activity
from app.tasks.scrape_tasks import scrape_district

router = APIRouter(tags=["scraping"])


@router.get("/admin/scraping")
def list_scrape_runs(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(ScrapeRun).order_by(ScrapeRun.started_at.desc()).limit(100).all()


MAJOR_TN_DISTRICTS = [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Tirunelveli",
    "Erode",
    "Vellore",
    "Thanjavur",
    "Tiruppur",
]


@router.post("/admin/scraping/all/run")
def admin_run_all_major_districts(
    background_tasks: BackgroundTasks,
    request: Request,
    target: str = "all",
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    for d in MAJOR_TN_DISTRICTS:
        background_tasks.add_task(scrape_district, d, target)
    log_activity(db, admin, "refresh", "all_districts", f"major_tn:{target}", {"by": "admin"}, request)
    return {"message": f"Started live {target} scrape for {len(MAJOR_TN_DISTRICTS)} major Tamil Nadu districts."}


@router.post("/admin/scraping/{district}/run")
def admin_run_district(
    district: str,
    background_tasks: BackgroundTasks,
    request: Request,
    target: str = "all",
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    cutoff = datetime.now(timezone.utc) - timedelta(minutes=5)
    already_running = (
        db.query(ScrapeRun)
        .filter(
            ScrapeRun.district == district,
            ScrapeRun.status == "running",
            ScrapeRun.started_at >= cutoff,
        )
        .first()
    )
    if already_running:
        return {"message": f"Scrape for {district} is already running. Original data is preserved."}

    background_tasks.add_task(scrape_district, district, target)
    log_activity(db, admin, "refresh", "district", f"{district}:{target}", {"by": "admin"}, request)
    return {"message": f"Started live {target} scrape for {district}. Refresh in a few seconds."}


@router.post("/admin/scraping/pause")
def toggle_pause_scraping(
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    s = db.query(SystemSetting).filter(SystemSetting.id == 1).first()
    if not s:
        s = SystemSetting(id=1)
        db.add(s)
    paused = not s.config.get("pause_all_scraping", False)
    s.config = {**s.config, "pause_all_scraping": paused}
    db.commit()
    log_activity(db, admin, "toggle_pause_scraping", "scraping", None, {"paused": paused}, request)
    return {"pause_all_scraping": paused}


@router.post("/scrape/{district}/refresh")
@limiter.limit("5/minute")
def user_refresh_district(
    district: str,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    raise HTTPException(
        status_code=403,
        detail="Manual refresh is disabled. Automatic scraping runs at 6 AM and 6 PM.",
    )
