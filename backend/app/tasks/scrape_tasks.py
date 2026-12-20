from datetime import datetime, timezone
import re
import httpx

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


MAILTO_RE = re.compile(r"mailto:([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})", re.I)
EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}")
IGNORE_EMAIL_DOMAINS = (
    "example.com", "sentry.io", "wixpress.com", "domain.com", "email.com",
    "yoursite.com", "yourdomain.com", "w3.org", "schema.org", "googleapis.com",
)
BROWSER_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    )
}


PREFERRED_EMAIL_PREFIXES = (
    "contact@", "info@", "support@", "hello@", "sales@",
    "admissions@", "enquiry@", "office@", "admin@", "help@",
)


def _pick_valid_email(html: str) -> str | None:
    snippet = html[:150000]
    found: list[str] = []
    seen: set[str] = set()
    for pattern in (MAILTO_RE, EMAIL_RE):
        for match in pattern.findall(snippet):
            low = match.lower()
            if low in seen:
                continue
            if any(low.endswith(ext) for ext in (".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".css", ".js")):
                continue
            if any(dom in low for dom in IGNORE_EMAIL_DOMAINS):
                continue
            seen.add(low)
            found.append(match[:250])
    if not found:
        return None
    for prefix in PREFERRED_EMAIL_PREFIXES:
        for email in found:
            if email.lower().startswith(prefix):
                return email
    return found[0]


def _extract_email_from_website(url: str | None) -> str | None:
    """Extract a public contact email from homepage or /contact pages."""
    if not url:
        return None
    target_url = url.strip()
    if not target_url.startswith(("http://", "https://")):
        target_url = f"https://{target_url}"
    base = target_url.rstrip("/")
    candidates = [target_url, f"{base}/contact", f"{base}/contact-us"]
    try:
        with httpx.Client(timeout=3.0, follow_redirects=True, headers=BROWSER_HEADERS) as client:
            for page_url in candidates:
                try:
                    resp = client.get(page_url)
                    if resp.status_code >= 400:
                        continue
                    found = _pick_valid_email(resp.text)
                    if found:
                        return found
                except Exception:
                    continue
    except Exception:
        return None
    return None


def enrich_missing_emails(districts: list[str] | None = None, limit: int = 300):
    """Background task to extract emails from existing leads that have a website but no email."""
    from concurrent.futures import ThreadPoolExecutor

    db = SessionLocal()
    try:
        c_q = db.query(College).filter(College.website.isnot(None), College.website != "", (College.email.is_(None)) | (College.email == ""))
        b_q = db.query(Business).filter(Business.website.isnot(None), Business.website != "", (Business.email.is_(None)) | (Business.email == ""))
        if districts:
            c_q = c_q.filter(College.district.in_(districts))
            b_q = b_q.filter(Business.district.in_(districts))
        c_rows = c_q.limit(limit).all()
        b_rows = b_q.limit(limit).all()
        rows = [(r, r.website) for r in c_rows] + [(r, r.website) for r in b_rows]
        if not rows:
            return {"updated": 0}

        with ThreadPoolExecutor(max_workers=10) as pool:
            emails = list(pool.map(_extract_email_from_website, [w for _, w in rows]))

        updated = 0
        for (row, _), found_email in zip(rows, emails):
            if found_email:
                row.email = found_email
                updated += 1
        db.commit()
        return {"scanned": len(rows), "updated": updated}
    finally:
        db.close()


def _classify_college(name: str, types: list[str] | None = None) -> tuple[str, str]:
    """Classify college stream/gender and management type from its name and place types."""
    text = f"{name} {' '.join(types or [])}".lower()

    # Management type
    if any(k in text for k in ("government", "govt", "anna university", "bharathiar", "madras university", "periyar university", "alagappa")):
        mgmt = "government"
    elif "aided" in text:
        mgmt = "aided"
    else:
        mgmt = "private"

    # Stream
    if any(k in text for k in ("arts", "science", "commerce", "humanities")):
        stream = "Arts & Science"
    elif any(k in text for k in ("medical", "mbbs", "dental", "bds", "ayush", "siddha")):
        stream = "Medical & Dental"
    elif any(k in text for k in ("nursing", "pharmacy", "pharma", "paramedical", "physiotherapy")):
        stream = "Nursing & Pharmacy"
    elif "law" in text:
        stream = "Law"
    elif any(k in text for k in ("education", "b.ed", "teacher")):
        stream = "Education"
    elif "polytechnic" in text or "diploma" in text:
        stream = "Polytechnic"
    elif any(k in text for k in ("agriculture", "agri", "veterinary", "horticulture")):
        stream = "Agriculture & Veterinary"
    elif any(k in text for k in ("management", "mba", "business school", "pgdm")):
        stream = "Management"
    elif any(k in text for k in ("engineering", "technology", "institute of tech")):
        stream = "Engineering"
    else:
        stream = "Other Higher Ed"

    # Gender
    if any(k in text for k in ("women", "womens", "women's", "girls", "mahila")):
        gender = "Girls"
    elif any(k in text for k in ("boys", "men's")):
        gender = "Boys"
    else:
        gender = "Co-ed"

    return f"{stream} ({gender})", mgmt


def _update_progress(db, payload: dict):
    s = db.query(SystemSetting).filter(SystemSetting.id == 2).first()
    if not s:
        s = SystemSetting(id=2, config=payload)
        db.add(s)
    else:
        s.config = {**(s.config or {}), **payload}
    db.commit()


US_CITIES_LIST = [
    "New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX",
    "Austin, TX", "San Francisco, CA", "Seattle, WA", "Miami, FL",
    "Boston, MA", "Dallas, TX", "Atlanta, GA", "Denver, CO",
]


def run_full_us_scrape(target: str = "all"):
    """Background job to scrape all 12 major US cities daily."""
    for city in US_CITIES_LIST:
        scrape_district(city, target)


def run_full_tn_scrape(target: str = "all"):
    """Background job to scrape all 38 Tamil Nadu districts with real-time progress tracking."""
    db = SessionLocal()
    started = datetime.now(timezone.utc)
    total_districts = len(TN_DISTRICTS)
    total_collected = 0
    total_saved = 0
    try:
        _update_progress(
            db,
            {
                "status": "running",
                "phase": "Initializing scraping",
                "current_district": TN_DISTRICTS[0],
                "current_category": "Colleges & Businesses" if target == "all" else target,
                "districts_done": 0,
                "districts_total": total_districts,
                "records_collected": 0,
                "records_saved": 0,
                "started_at": started.isoformat(),
                "last_updated_at": started.isoformat(),
                "speed_rpm": 0.0,
                "eta_seconds": None,
            },
        )
        for idx, d in enumerate(TN_DISTRICTS):
            _update_progress(
                db,
                {
                    "phase": f"Fetching & processing {d}",
                    "current_district": d,
                    "current_category": "All college streams & business sectors" if target == "all" else target,
                    "districts_done": idx,
                    "last_updated_at": datetime.now(timezone.utc).isoformat(),
                },
            )
            res = scrape_district(d, target)
            if isinstance(res, dict):
                total_collected += res.get("new", 0) + res.get("updated", 0)
                total_saved += res.get("new", 0)
            elapsed_sec = max((datetime.now(timezone.utc) - started).total_seconds(), 1.0)
            speed_rpm = round((total_collected / elapsed_sec) * 60.0, 1)
            done = idx + 1
            remaining = total_districts - done
            eta_sec = int((elapsed_sec / done) * remaining) if done > 0 else None
            _update_progress(
                db,
                {
                    "phase": "Saving data to database",
                    "districts_done": done,
                    "records_collected": total_collected,
                    "records_saved": total_saved,
                    "speed_rpm": speed_rpm,
                    "eta_seconds": eta_sec,
                    "last_updated_at": datetime.now(timezone.utc).isoformat(),
                },
            )
        _update_progress(
            db,
            {
                "status": "completed",
                "phase": "Scraping completed",
                "districts_done": total_districts,
                "eta_seconds": 0,
                "last_updated_at": datetime.now(timezone.utc).isoformat(),
            },
        )
    except Exception as exc:
        _update_progress(
            db,
            {
                "status": "failed",
                "phase": f"Failed: {str(exc)[:120]}",
                "last_updated_at": datetime.now(timezone.utc).isoformat(),
            },
        )
    finally:
        db.close()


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


MAILTO_RE = re.compile(r"mailto:([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})", re.I)
EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}")
IGNORE_EMAIL_DOMAINS = (
    "example.com", "sentry.io", "wixpress.com", "domain.com", "email.com",
    "yoursite.com", "yourdomain.com", "w3.org", "schema.org", "googleapis.com",
)
BROWSER_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    )
}


PREFERRED_EMAIL_PREFIXES = (
    "contact@", "info@", "support@", "hello@", "sales@",
    "admissions@", "enquiry@", "office@", "admin@", "help@",
)


def _pick_valid_email(html: str) -> str | None:
    snippet = html[:150000]
    found: list[str] = []
    seen: set[str] = set()
    for pattern in (MAILTO_RE, EMAIL_RE):
        for match in pattern.findall(snippet):
            low = match.lower()
            if low in seen:
                continue
            if any(low.endswith(ext) for ext in (".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".css", ".js")):
                continue
            if any(dom in low for dom in IGNORE_EMAIL_DOMAINS):
                continue
            seen.add(low)
            found.append(match[:250])
    if not found:
        return None
    for prefix in PREFERRED_EMAIL_PREFIXES:
        for email in found:
            if email.lower().startswith(prefix):
                return email
    return found[0]


def _extract_email_from_website(url: str | None) -> str | None:
    """Extract a public contact email from homepage or /contact pages."""
    if not url:
        return None
    target_url = url.strip()
    if not target_url.startswith(("http://", "https://")):
        target_url = f"https://{target_url}"
    base = target_url.rstrip("/")
    candidates = [target_url, f"{base}/contact", f"{base}/contact-us"]
    try:
        with httpx.Client(timeout=3.0, follow_redirects=True, headers=BROWSER_HEADERS) as client:
            for page_url in candidates:
                try:
                    resp = client.get(page_url)
                    if resp.status_code >= 400:
                        continue
                    found = _pick_valid_email(resp.text)
                    if found:
                        return found
                except Exception:
                    continue
    except Exception:
        return None
    return None


def enrich_missing_emails(districts: list[str] | None = None, limit: int = 300):
    """Background task to extract emails from existing leads that have a website but no email."""
    from concurrent.futures import ThreadPoolExecutor

    db = SessionLocal()
    try:
        c_q = db.query(College).filter(College.website.isnot(None), College.website != "", (College.email.is_(None)) | (College.email == ""))
        b_q = db.query(Business).filter(Business.website.isnot(None), Business.website != "", (Business.email.is_(None)) | (Business.email == ""))
        if districts:
            c_q = c_q.filter(College.district.in_(districts))
            b_q = b_q.filter(Business.district.in_(districts))
        c_rows = c_q.limit(limit).all()
        b_rows = b_q.limit(limit).all()
        rows = [(r, r.website) for r in c_rows] + [(r, r.website) for r in b_rows]
        if not rows:
            return {"updated": 0}

        with ThreadPoolExecutor(max_workers=10) as pool:
            emails = list(pool.map(_extract_email_from_website, [w for _, w in rows]))

        updated = 0
        for (row, _), found_email in zip(rows, emails):
            if found_email:
                row.email = found_email
                updated += 1
        db.commit()
        return {"scanned": len(rows), "updated": updated}
    finally:
        db.close()


def _classify_college(name: str, types: list[str] | None = None) -> tuple[str, str]:
    """Classify college stream/gender and management type from its name and place types."""
    text = f"{name} {' '.join(types or [])}".lower()

    # Management type
    if any(k in text for k in ("government", "govt", "anna university", "bharathiar", "madras university", "periyar university", "alagappa")):
        mgmt = "government"
    elif "aided" in text:
        mgmt = "aided"
    else:
        mgmt = "private"

    # Stream
    if any(k in text for k in ("arts", "science", "commerce", "humanities")):
        stream = "Arts & Science"
    elif any(k in text for k in ("medical", "mbbs", "dental", "bds", "ayush", "siddha")):
        stream = "Medical & Dental"
    elif any(k in text for k in ("nursing", "pharmacy", "pharma", "paramedical", "physiotherapy")):
        stream = "Nursing & Pharmacy"
    elif "law" in text:
        stream = "Law"
    elif any(k in text for k in ("education", "b.ed", "teacher")):
        stream = "Education"
    elif "polytechnic" in text or "diploma" in text:
        stream = "Polytechnic"
    elif any(k in text for k in ("agriculture", "agri", "veterinary", "horticulture")):
        stream = "Agriculture & Veterinary"
    elif any(k in text for k in ("management", "mba", "business school", "pgdm")):
        stream = "Management"
    elif any(k in text for k in ("engineering", "technology", "institute of tech")):
        stream = "Engineering"
    else:
        stream = "Other Higher Ed"

    # Gender
    if any(k in text for k in ("women", "womens", "women's", "girls", "mahila")):
        gender = "Girls"
    elif any(k in text for k in ("boys", "men's")):
        gender = "Boys"
    else:
        gender = "Co-ed"

    return f"{stream} ({gender})", mgmt


def _update_progress(db, payload: dict):
    s = db.query(SystemSetting).filter(SystemSetting.id == 2).first()
    if not s:
        s = SystemSetting(id=2, config=payload)
        db.add(s)
    else:
        s.config = {**(s.config or {}), **payload}
    db.commit()


US_CITIES_LIST = [
    "New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX",
    "Austin, TX", "San Francisco, CA", "Seattle, WA", "Miami, FL",
    "Boston, MA", "Dallas, TX", "Atlanta, GA", "Denver, CO",
]


def run_full_us_scrape(target: str = "all"):
    """Background job to scrape all 12 major US cities daily."""
    for city in US_CITIES_LIST:
        scrape_district(city, target)


def run_full_tn_scrape(target: str = "all"):
    """Background job to scrape all 38 Tamil Nadu districts with real-time progress tracking."""
    db = SessionLocal()
    started = datetime.now(timezone.utc)
    total_districts = len(TN_DISTRICTS)
    total_collected = 0
    total_saved = 0
    try:
        _update_progress(
            db,
            {
                "status": "running",
                "phase": "Initializing scraping",
                "current_district": TN_DISTRICTS[0],
                "current_category": "Colleges & Businesses" if target == "all" else target,
                "districts_done": 0,
                "districts_total": total_districts,
                "records_collected": 0,
                "records_saved": 0,
                "started_at": started.isoformat(),
                "last_updated_at": started.isoformat(),
                "speed_rpm": 0.0,
                "eta_seconds": None,
            },
        )
        for idx, d in enumerate(TN_DISTRICTS):
            _update_progress(
                db,
                {
                    "phase": f"Fetching & processing {d}",
                    "current_district": d,
                    "current_category": "All college streams & business sectors" if target == "all" else target,
                    "districts_done": idx,
                    "last_updated_at": datetime.now(timezone.utc).isoformat(),
                },
            )
            res = scrape_district(d, target)
            if isinstance(res, dict):
                total_collected += res.get("new", 0) + res.get("updated", 0)
                total_saved += res.get("new", 0)
            elapsed_sec = max((datetime.now(timezone.utc) - started).total_seconds(), 1.0)
            speed_rpm = round((total_collected / elapsed_sec) * 60.0, 1)
            done = idx + 1
            remaining = total_districts - done
            eta_sec = int((elapsed_sec / done) * remaining) if done > 0 else None
            _update_progress(
                db,
                {
                    "phase": "Saving data to database",
                    "districts_done": done,
                    "records_collected": total_collected,
                    "records_saved": total_saved,
                    "speed_rpm": speed_rpm,
                    "eta_seconds": eta_sec,
                    "last_updated_at": datetime.now(timezone.utc).isoformat(),
                },
            )
        _update_progress(
            db,
            {
                "status": "completed",
                "phase": "Scraping completed",
                "districts_done": total_districts,
                "eta_seconds": 0,
                "last_updated_at": datetime.now(timezone.utc).isoformat(),
            },
        )
    except Exception as exc:
        _update_progress(
            db,
            {
                "status": "failed",
                "phase": f"Failed: {str(exc)[:120]}",
                "last_updated_at": datetime.now(timezone.utc).isoformat(),
            },
        )
    finally:
        db.close()


DISTRICT_ALIASES = {
    "kanchipuram": "Kancheepuram",
    "kancheepuram": "Kancheepuram",
    "thirupattur": "Tirupattur",
    "tirupathur": "Tirupattur",
    "tirupattur": "Tirupattur",
    "trichy": "Tiruchirappalli",
    "ooty": "Nilgiris",
}


@celery_app.task(
    name="app.tasks.scrape_tasks.scrape_district",
    bind=True,
    max_retries=3,
    default_retry_delay=60,
)
def scrape_district(self, district: str, target: str = "all"):
    raw_d = district.strip()
    district = DISTRICT_ALIASES.get(raw_d.lower(), raw_d.title())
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
            seen_in_batch: set[str] = set()
            for p in places:
                source_id = p.get("id")
                if not source_id:
                    continue
                source_id = str(source_id)[:250]
                if source_id in seen_in_batch:
                    continue
                seen_in_batch.add(source_id)
                name = str((p.get("displayName") or {}).get("text", "Unknown"))[:5000]
                phone = normalize_phone(p.get("nationalPhoneNumber"))
                if phone:
                    phone = phone[:50]
                address = normalize_address(p.get("formattedAddress"))
                if address:
                    address = address[:5000]
                website = p.get("websiteUri")
                if website:
                    website = str(website)[:5000]
                email = _extract_email_from_website(website)
                loc = p.get("location") or {}
                lat, lng = loc.get("latitude"), loc.get("longitude")

                try:
                    with db.begin_nested():
                        if kind == "college":
                            cat_label, mgmt_type = _classify_college(name, p.get("types"))
                            existing = db.query(College).filter(College.source_id == source_id).first()
                            if existing:
                                existing.last_seen_at = now
                                existing.category = cat_label
                                existing.college_type = mgmt_type
                                if email and not existing.email:
                                    existing.email = email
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
                                        college_type=mgmt_type,
                                        category=cat_label,
                                        district=district,
                                        phone=phone,
                                        email=email,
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
                            category = str(types[0]).replace("_", " ").title()[:120]
                            size = classify_business_size(reviews, category)
                            existing = db.query(Business).filter(Business.source_id == source_id).first()
                            if existing:
                                existing.last_seen_at = now
                                existing.review_count = reviews
                                existing.size = size
                                if email and not existing.email:
                                    existing.email = email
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
                                        email=email,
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
                except Exception:
                    continue

        run.status = "success"
        run.new_count = new_count
        run.updated_count = updated_count
        run.finished_at = datetime.now(timezone.utc)
        db.commit()
        return {"district": district, "new": new_count, "updated": updated_count}
    except Exception as exc:
        db.rollback()
        run.status = "failed"
        run.error = str(exc)[:500]
        run.finished_at = datetime.now(timezone.utc)
        db.commit()
        return {"district": district, "status": "failed", "error": str(exc)}
    finally:
        db.close()
