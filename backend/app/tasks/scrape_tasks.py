from datetime import datetime, timezone

from app.database import SessionLocal
from app.models.business import Business
from app.models.college import College
from app.models.scrape_run import ScrapeRun, SystemSetting
from app.services.scrapers.places_scraper import fetch_places_for_district
from app.services.scrapers.tn_districts import (
    TN_DISTRICTS,
    classify_business_size,
    normalize_address,
    normalize_phone,
)
from app.tasks.celery_app import celery_app


@celery_app.task(name="app.tasks.scrape_tasks.scrape_all_districts")
def scrape_all_districts():
    db = SessionLocal()
    try:
        setting = db.query(SystemSetting).filter(SystemSetting.id == 1).first()
        if setting and setting.config.get("pause_all_scraping"):
            return {"status": "paused"}
    finally:
        db.close()

    for district in TN_DISTRICTS:
        scrape_district.delay(district)
    return {"queued": len(TN_DISTRICTS)}


@celery_app.task(
    name="app.tasks.scrape_tasks.scrape_district",
    bind=True,
    max_retries=3,
    default_retry_delay=60,
)
def scrape_district(self, district: str, target: str = "all"):
    db = SessionLocal()
    run = ScrapeRun(district=district, source=f"serper:{target}", status="running")
    db.add(run)
    db.commit()
    db.refresh(run)

    new_count = 0
    updated_count = 0
    now = datetime.now(timezone.utc)
    kinds = ("college",) if target == "college" else ("business",) if target == "business" else ("business", "college")

    try:
        for kind in kinds:
            places = fetch_places_for_district(district, kind)
            for p in places:
                source_id = p.get("id")
                if not source_id:
                    continue
                name = (p.get("displayName") or {}).get("text", "Unknown")
                phone = normalize_phone(p.get("nationalPhoneNumber"))
                address = normalize_address(p.get("formattedAddress"))
                website = p.get("websiteUri")
                loc = p.get("location") or {}
                lat, lng = loc.get("latitude"), loc.get("longitude")

                if kind == "college":
                    existing = db.query(College).filter(College.source_id == source_id).first()
                    if existing:
                        existing.last_seen_at = now
                        if existing.phone != phone or existing.website != website:
                            existing.phone = phone
                            existing.website = website
                            existing.last_changed_at = now
                        updated_count += 1
                    else:
                        db.add(
                            College(
                                source_id=source_id,
                                name=name,
                                college_type="private",
                                category="Engineering",
                                district=district,
                                phone=phone,
                                address=address,
                                website=website,
                                lat=lat,
                                lng=lng,
                                first_seen_at=now,
                                last_seen_at=now,
                                last_changed_at=now,
                            )
                        )
                        new_count += 1
                else:
                    reviews = p.get("userRatingCount") or 0
                    types = p.get("types") or ["Other"]
                    category = types[0].replace("_", " ").title()
                    size = classify_business_size(reviews, category)
                    existing = db.query(Business).filter(Business.source_id == source_id).first()
                    if existing:
                        existing.last_seen_at = now
                        existing.review_count = reviews
                        existing.size = size
                        updated_count += 1
                    else:
                        db.add(
                            Business(
                                source_id=source_id,
                                name=name,
                                category=category,
                                size=size,
                                district=district,
                                phone=phone,
                                address=address,
                                website=website,
                                has_website=bool(website),
                                rating=p.get("rating"),
                                review_count=reviews,
                                lat=lat,
                                lng=lng,
                                first_seen_at=now,
                                last_seen_at=now,
                                last_changed_at=now,
                            )
                        )
                        new_count += 1

        run.status = "success"
        run.new_count = new_count
        run.updated_count = updated_count
        run.finished_at = datetime.now(timezone.utc)
        db.commit()
        return {"district": district, "new": new_count, "updated": updated_count}
    except Exception as exc:
        run.status = "failed"
        run.error = str(exc)
        run.finished_at = datetime.now(timezone.utc)
        db.commit()
        raise self.retry(exc=exc, countdown=2 ** self.request.retries * 30)
    finally:
        db.close()
