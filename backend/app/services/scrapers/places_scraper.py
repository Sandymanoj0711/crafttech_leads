import json
import logging
import time
import httpx
import redis

from app.config import settings

logger = logging.getLogger(__name__)

PLACES_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText"
SERPER_PLACES_URL = "https://google.serper.dev/places"
OVERPASS_URL = "https://overpass-api.de/api/interpreter"
FIELD_MASK = (
    "places.id,places.displayName,places.formattedAddress,"
    "places.nationalPhoneNumber,places.websiteUri,places.rating,"
    "places.userRatingCount,places.location,places.types"
)


US_CITIES = {
    "New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX",
    "Austin, TX", "San Francisco, CA", "Seattle, WA", "Miami, FL",
    "Boston, MA", "Dallas, TX", "Atlanta, GA", "Denver, CO",
}


PONDICHERRY_CITIES = {"Puducherry", "Karaikal", "Mahe", "Yanam"}
KERALA_DISTRICTS = {
    "Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam",
    "Kannur", "Alappuzha", "Palakkad", "Malappuram", "Kottayam",
    "Kasaragod", "Pathanamthitta", "Idukki", "Wayanad",
}
ANDAMAN_CITIES = {"Port Blair", "Havelock Island", "Neil Island", "Diglipur", "Car Nicobar"}
KANYAKUMARI_TOWNS = {"Kanyakumari", "Nagercoil", "Marthandam", "Colachel", "Kuzhithurai"}
SINGAPORE_AREAS = {"Singapore", "Little India, Singapore", "Jurong East, Singapore"}
MALAYSIA_CITIES = {"Kuala Lumpur", "Penang", "Johor Bahru", "Ipoh", "Klang", "Seremban"}
SRILANKA_CITIES = {"Jaffna", "Trincomalee", "Batticaloa", "Vavuniya", "Mannar", "Kilinochchi"}
UAE_CITIES = {"Dubai", "Abu Dhabi", "Sharjah"}
METRO_HUBS = {"Bengaluru", "Mumbai"}


def _region_suffix(district: str) -> tuple[str, str]:
    if district in US_CITIES or district.endswith((", USA", ", US")):
        return "USA", "us"
    if district in SINGAPORE_AREAS:
        return "Singapore", "sg"
    if district in MALAYSIA_CITIES:
        return "Malaysia", "my"
    if district in SRILANKA_CITIES:
        return "Sri Lanka", "lk"
    if district in UAE_CITIES:
        return "United Arab Emirates", "ae"
    if district in METRO_HUBS:
        return "India", "in"
    if district in PONDICHERRY_CITIES:
        return "Puducherry, India", "in"
    if district in KERALA_DISTRICTS:
        return "Kerala, India", "in"
    if district in ANDAMAN_CITIES:
        return "Andaman and Nicobar Islands, India", "in"
    if district in KANYAKUMARI_TOWNS:
        return "Kanyakumari, Tamil Nadu", "in"
    return "Tamil Nadu", "in"


def _fetch_from_google_places(district: str, query_type: str) -> list[dict]:
    """Fetch colleges or local businesses from official Google Places API (New)."""
    region_name, _ = _region_suffix(district)
    queries = (
        [
            f"arts and science colleges in {district}, {region_name}",
            f"government arts and science colleges in {district}, {region_name}",
            f"women colleges in {district}, {region_name}",
            f"engineering colleges in {district}, {region_name}",
            f"medical dental nursing pharmacy colleges in {district}, {region_name}",
            f"polytechnic law education agriculture colleges in {district}, {region_name}",
            f"management business school research institutes in {district}, {region_name}",
        ]
        if query_type == "college"
        else [
            f"IT software digital marketing companies in {district}, {region_name}",
            f"manufacturing automobile textile companies in {district}, {region_name}",
            f"hospitals clinics pharmacies in {district}, {region_name}",
            f"hotels restaurants real estate construction in {district}, {region_name}",
            f"retail shops training centres financial services in {district}, {region_name}",
        ]
    )
    headers = {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": settings.GOOGLE_PLACES_API_KEY,
        "X-Goog-FieldMask": FIELD_MASK,
    }
    seen_ids: set[str] = set()
    places: list[dict] = []
    with httpx.Client(timeout=15.0) as client:
        for text_query in queries:
            resp = client.post(PLACES_SEARCH_URL, headers=headers, json={"textQuery": text_query})
            resp.raise_for_status()
            for p in resp.json().get("places", []):
                pid = p.get("id")
                if pid and pid not in seen_ids:
                    seen_ids.add(pid)
                    places.append(p)
    return places


def _fetch_from_serper(district: str, query_type: str) -> list[dict]:
    """Fetch colleges or local businesses from Serper.dev Places API across all streams/categories."""
    region_name, gl_code = _region_suffix(district)
    queries = (
        [
            f"arts and science colleges in {district}, {region_name}",
            f"government arts and science colleges in {district}, {region_name}",
            f"women colleges in {district}, {region_name}",
            f"engineering colleges in {district}, {region_name}",
            f"medical dental nursing pharmacy colleges in {district}, {region_name}",
            f"polytechnic law education agriculture colleges in {district}, {region_name}",
            f"management business school research institutes in {district}, {region_name}",
        ]
        if query_type == "college"
        else [
            f"IT software digital marketing companies in {district}, {region_name}",
            f"manufacturing automobile textile companies in {district}, {region_name}",
            f"hospitals clinics pharmacies in {district}, {region_name}",
            f"hotels restaurants real estate construction in {district}, {region_name}",
            f"retail shops training centres financial services in {district}, {region_name}",
        ]
    )
    headers = {
        "X-API-KEY": settings.SERPER_API_KEY,
        "Content-Type": "application/json",
    }

    seen_ids: set[str] = set()
    places: list[dict] = []
    with httpx.Client(timeout=15.0) as client:
        for text_query in queries:
            for page in (1, 2):
                resp = client.post(
                    SERPER_PLACES_URL,
                    headers=headers,
                    json={"q": text_query, "gl": gl_code, "page": page},
                )
                resp.raise_for_status()
                raw_places = resp.json().get("places", [])
                if not raw_places:
                    break
                for p in raw_places:
                    cid = p.get("cid") or f"{p.get('title')}:{p.get('address')}"
                    name = p.get("title")
                    if not cid or not name:
                        continue
                    place_id = f"serper:{cid}"
                    if place_id in seen_ids:
                        continue
                    seen_ids.add(place_id)
                    lat, lon = p.get("latitude"), p.get("longitude")
                    category = p.get("category")
                    places.append(
                        {
                            "id": place_id,
                            "displayName": {"text": name},
                            "formattedAddress": p.get("address"),
                            "nationalPhoneNumber": p.get("phoneNumber"),
                            "websiteUri": p.get("website"),
                            "rating": p.get("rating"),
                            "userRatingCount": p.get("ratingCount"),
                            "location": {"latitude": lat, "longitude": lon} if lat and lon else {},
                            "types": [category] if category else [],
                        }
                    )
    return places


def _fetch_from_overpass(district: str, query_type: str) -> list[dict]:
    """Fetch colleges or local businesses from OpenStreetMap Overpass API (no API key required)."""
    if query_type == "college":
        tag_filters = (
            'nwr["amenity"~"^(college|university)$"](area.searchArea);'
        )
    else:
        tag_filters = (
            'nwr["shop"](area.searchArea);'
            'nwr["office"](area.searchArea);'
            'nwr["amenity"~"^(restaurant|cafe|clinic|pharmacy|bank|fuel|hotel)$"](area.searchArea);'
        )

    overpass_query = f"""
    [out:json][timeout:25];
    area["name"~"^{district}$",i]["admin_level"~"^(5|6)$"]->.searchArea;
    (
      {tag_filters}
    );
    out center 100;
    """
    with httpx.Client(timeout=30.0) as client:
        resp = client.post(OVERPASS_URL, data={"data": overpass_query})
        resp.raise_for_status()
        elements = resp.json().get("elements", [])

    places: list[dict] = []
    for el in elements:
        tags = el.get("tags") or {}
        name = tags.get("name")
        if not name:
            continue

        lat = el.get("lat") or (el.get("center") or {}).get("lat")
        lon = el.get("lon") or (el.get("center") or {}).get("lon")
        addr_parts = [
            tags.get("addr:housenumber"),
            tags.get("addr:street"),
            tags.get("addr:suburb") or tags.get("addr:city") or district,
            tags.get("addr:state") or "Tamil Nadu",
            tags.get("addr:postcode"),
        ]
        address = ", ".join(p for p in addr_parts if p)
        phone = tags.get("phone") or tags.get("contact:phone")
        website = tags.get("website") or tags.get("contact:website")
        place_type = tags.get("amenity") or tags.get("shop") or tags.get("office")

        places.append(
            {
                "id": f"osm:{el.get('type', 'node')}:{el.get('id')}",
                "displayName": {"text": name},
                "formattedAddress": address,
                "nationalPhoneNumber": phone,
                "websiteUri": website,
                "location": {"latitude": lat, "longitude": lon} if lat and lon else {},
                "types": [place_type] if place_type else [],
            }
        )
    return places


def fetch_places_for_district(district: str, query_type: str = "business") -> list[dict]:
    cache_key = f"places:{district}:{query_type}"
    try:
        r = redis.from_url(settings.REDIS_URL, decode_responses=True)
        cached = r.get(cache_key)
        if cached:
            return json.loads(cached)
    except Exception:
        r = None

    places: list[dict] = []
    if settings.GOOGLE_PLACES_API_KEY:
        try:
            logger.info("Google Places primary scrape for %s (%s)", district, query_type)
            places = _fetch_from_google_places(district, query_type)
            logger.info("Google Places returned %d results for %s (%s)", len(places), district, query_type)
        except Exception as exc:
            logger.warning("Google Places failed for %s (%s): %s", district, query_type, exc)
            places = []

    if not places and settings.SERPER_API_KEY:
        for attempt in range(1, 3):
            try:
                logger.info("Serper fallback attempt %d for %s (%s)", attempt, district, query_type)
                places = _fetch_from_serper(district, query_type)
                logger.info("Serper returned %d results for %s (%s)", len(places), district, query_type)
                if places:
                    break
            except httpx.HTTPStatusError as exc:
                logger.error("Serper HTTP %s for %s (%s): %s", exc.response.status_code, district, query_type, exc)
                if exc.response.status_code in (401, 403):
                    break
            except Exception as exc:
                logger.warning("Serper attempt %d failed for %s (%s): %s", attempt, district, query_type, exc)
            time.sleep(1)

    if not places:
        for attempt in range(1, 3):
            try:
                logger.info("Overpass fallback attempt %d for %s (%s)", attempt, district, query_type)
                places = _fetch_from_overpass(district, query_type)
                logger.info("Overpass returned %d results for %s (%s)", len(places), district, query_type)
                if places:
                    break
            except Exception as exc:
                logger.warning("Overpass attempt %d failed for %s (%s): %s", attempt, district, query_type, exc)
            time.sleep(2)

    if r and places:
        try:
            r.setex(cache_key, 1800, json.dumps(places))
        except Exception:
            pass
    return places
