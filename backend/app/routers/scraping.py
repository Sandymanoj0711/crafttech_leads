from datetime import datetime, timedelta, timezone
import re
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, limiter, require_admin
from app.models.scrape_run import ScrapeRun, SystemSetting
from app.models.user import User
from app.services.activity_service import log_activity
from app.services.scrapers.places_scraper import (
    ANDAMAN_CITIES,
    KANYAKUMARI_TOWNS,
    KERALA_DISTRICTS,
    MALAYSIA_CITIES,
    METRO_HUBS,
    PONDICHERRY_CITIES,
    SINGAPORE_AREAS,
    SRILANKA_CITIES,
    UAE_CITIES,
    US_CITIES,
)


def get_districts_for_region(region: str) -> list[str]:
    region_map = {
        "tn": MAJOR_TN_DISTRICTS,
        "us": sorted(US_CITIES),
        "py": sorted(PONDICHERRY_CITIES),
        "kl": sorted(KERALA_DISTRICTS),
        "kk": sorted(KANYAKUMARI_TOWNS),
        "an": sorted(ANDAMAN_CITIES),
        "sg": sorted(SINGAPORE_AREAS),
        "my": sorted(MALAYSIA_CITIES),
        "lk": sorted(SRILANKA_CITIES),
        "ae": sorted(UAE_CITIES),
        "in_metro": sorted(METRO_HUBS),
    }
    return region_map.get(region.lower(), [])
from app.tasks.scrape_tasks import enrich_missing_emails, run_full_tn_scrape, run_full_us_scrape, scrape_district

router = APIRouter(tags=["scraping"])


@router.get("/admin/scraping")
def list_scrape_runs(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    stale_cutoff = datetime.now(timezone.utc) - timedelta(minutes=15)
    stale_runs = (
        db.query(ScrapeRun)
        .filter(ScrapeRun.status == "running", ScrapeRun.started_at < stale_cutoff)
        .all()
    )
    if stale_runs:
        now = datetime.now(timezone.utc)
        for r in stale_runs:
            r.status = "failed"
            r.error = "Timed out or interrupted by server restart"
            r.finished_at = now
        db.commit()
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


@router.get("/admin/scraping/progress")
def get_scrape_progress(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    s = db.query(SystemSetting).filter(SystemSetting.id == 2).first()
    if not s or not s.config:
        return {
            "status": "idle",
            "phase": "Ready to scrape",
            "districts_done": 0,
            "districts_total": 38,
            "records_collected": 0,
            "records_saved": 0,
            "speed_rpm": 0.0,
            "eta_seconds": None,
        }
    cfg = dict(s.config)
    if cfg.get("status") == "running" and cfg.get("last_updated_at"):
        try:
            last_dt = datetime.fromisoformat(cfg["last_updated_at"])
            if datetime.now(timezone.utc) - last_dt > timedelta(minutes=10):
                cfg["status"] = "failed"
                cfg["phase"] = "Interrupted by server restart — click Scrape All 38 TN Districts to resume"
                s.config = cfg
                db.commit()
        except Exception:
            pass
    return cfg


@router.post("/admin/scraping/cancel")
def cancel_active_scrapes(
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    running_runs = db.query(ScrapeRun).filter(ScrapeRun.status == "running").all()
    for r in running_runs:
        r.status = "cancelled"
        r.error = "Cancelled by admin"
        r.finished_at = now
    s = db.query(SystemSetting).filter(SystemSetting.id == 2).first()
    if s and (s.config or {}).get("status") == "running":
        s.config = {**(s.config or {}), "status": "cancelled", "phase": "Cancelled by admin", "last_updated_at": now.isoformat()}
    db.commit()
    log_activity(db, admin, "cancel_scrape", "scraping", None, {"cancelled": len(running_runs)}, request)
    return {"message": f"Cancelled {len(running_runs)} active scrape(s)."}


@router.post("/admin/scraping/all-us/run")
def admin_run_all_us_cities(
    background_tasks: BackgroundTasks,
    request: Request,
    target: str = "all",
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    background_tasks.add_task(run_full_us_scrape, target)
    log_activity(db, admin, "refresh", "all_us", target, {"by": "admin"}, request)
    return {"message": f"Started full 12-city USA {target} scrape in background."}


@router.post("/admin/scraping/all-tn/run")
def admin_run_all_38_districts(
    background_tasks: BackgroundTasks,
    request: Request,
    target: str = "all",
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    s = db.query(SystemSetting).filter(SystemSetting.id == 2).first()
    if s and (s.config or {}).get("status") == "running":
        last_str = (s.config or {}).get("last_updated_at")
        still_fresh = False
        if last_str:
            try:
                still_fresh = datetime.now(timezone.utc) - datetime.fromisoformat(last_str) <= timedelta(minutes=10)
            except Exception:
                still_fresh = False
        if still_fresh:
            return {"message": "Full 38-district Tamil Nadu scrape is already running."}
    background_tasks.add_task(run_full_tn_scrape, target)
    log_activity(db, admin, "refresh", "all_tn", target, {"by": "admin"}, request)
    return {"message": f"Started full 38-district Tamil Nadu {target} scrape in background."}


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


@router.post("/admin/scraping/all-regions/enrich-emails")
def admin_enrich_all_regions_emails(
    background_tasks: BackgroundTasks,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    background_tasks.add_task(enrich_missing_emails, None, 500)
    log_activity(db, admin, "enrich_emails", "all_regions", None, {"by": "admin"}, request)
    return {
        "message": "Started background email extraction for up to 1,000 websites across all 11 regions. Click Refresh Data in ~45 seconds."
    }


@router.post("/admin/scraping/region/{region}/enrich-emails")
def admin_enrich_region_emails(
    region: str,
    background_tasks: BackgroundTasks,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    districts = get_districts_for_region(region)
    if not districts:
        raise HTTPException(status_code=404, detail=f"Unknown region: {region}")
    background_tasks.add_task(enrich_missing_emails, districts, 300)
    log_activity(db, admin, "enrich_emails", f"region_{region}", None, {"by": "admin"}, request)
    return {
        "message": f"Started background email extraction for up to 600 websites in {region.upper()}. Click Refresh Data in ~30 seconds."
    }


@router.post("/admin/scraping/all-regions/run")
def admin_run_all_regions(
    background_tasks: BackgroundTasks,
    request: Request,
    target: str = "all",
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    all_regions = ["tn", "us", "py", "kl", "kk", "an", "sg", "my", "lk", "ae", "in_metro"]
    total_locations = 0
    for reg in all_regions:
        for d in get_districts_for_region(reg):
            background_tasks.add_task(scrape_district, d, target)
            total_locations += 1
    log_activity(
        db,
        admin,
        "refresh",
        "all_regions",
        target,
        {"by": "admin", "regions": len(all_regions), "count": total_locations},
        request,
    )
    return {
        "message": f"Started live {target} scrape for all {len(all_regions)} regions ({total_locations} locations) in background."
    }


@router.post("/admin/scraping/region/{region}/run")
def admin_run_region(
    region: str,
    background_tasks: BackgroundTasks,
    request: Request,
    target: str = "all",
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    districts = get_districts_for_region(region)
    if not districts:
        raise HTTPException(status_code=404, detail=f"Unknown region: {region}")
    for d in districts:
        background_tasks.add_task(scrape_district, d, target)
    log_activity(db, admin, "refresh", f"region_{region}", target, {"by": "admin", "count": len(districts)}, request)
    return {"message": f"Started live {target} scrape for all {len(districts)} locations in {region.upper()}."}


@router.post("/admin/scraping/{district}/run")
def admin_run_district(
    district: str,
    background_tasks: BackgroundTasks,
    request: Request,
    target: str = "all",
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    district = re.sub(r",\s*([a-zA-Z]{2})$", lambda m: f", {m.group(1).upper()}", district.strip().title())
    cutoff = datetime.now(timezone.utc) - timedelta(minutes=3)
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
