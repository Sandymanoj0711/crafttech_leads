import json
import httpx
import redis

from app.config import settings

PLACES_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText"
SERPER_PLACES_URL = "https://google.serper.dev/places"
OVERPASS_URL = "https://overpass-api.de/api/interpreter"
FIELD_MASK = (
    "places.id,places.displayName,places.formattedAddress,"
    "places.nationalPhoneNumber,places.websiteUri,places.rating,"
    "places.userRatingCount,places.location,places.types"
)


def _fetch_from_serper(district: str, query_type: str) -> list[dict]:
    """Fetch colleges or local businesses from Serper.dev Places API."""
    text_query = (
        f"colleges in {district}, Tamil Nadu"
        if query_type == "college"
        else f"local businesses in {district}, Tamil Nadu"
    )
    headers = {
        "X-API-KEY": settings.SERPER_API_KEY,
        "Content-Type": "application/json",
    }
    with httpx.Client(timeout=15.0) as client:
        resp = client.post(SERPER_PLACES_URL, headers=headers, json={"q": text_query, "gl": "in"})
        resp.raise_for_status()
        raw_places = resp.json().get("places", [])

    places: list[dict] = []
    for p in raw_places:
        cid = p.get("cid") or p.get("position")
        name = p.get("title")
        if not cid or not name:
            continue
        lat, lon = p.get("latitude"), p.get("longitude")
        category = p.get("category")
        places.append(
            {
                "id": f"serper:{cid}",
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
    if settings.SERPER_API_KEY:
        try:
            places = _fetch_from_serper(district, query_type)
        except Exception:
            places = []

    if not places and settings.GOOGLE_PLACES_API_KEY:
        text_query = (
            f"colleges in {district}, Tamil Nadu"
            if query_type == "college"
            else f"local businesses in {district}, Tamil Nadu"
        )
        headers = {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": settings.GOOGLE_PLACES_API_KEY,
            "X-Goog-FieldMask": FIELD_MASK,
        }
        try:
            with httpx.Client(timeout=15.0) as client:
                resp = client.post(PLACES_SEARCH_URL, headers=headers, json={"textQuery": text_query})
                resp.raise_for_status()
                places = resp.json().get("places", [])
        except Exception:
            places = []

    if not places:
        try:
            places = _fetch_from_overpass(district, query_type)
        except Exception:
            places = []

    if r and places:
        try:
            r.setex(cache_key, 1800, json.dumps(places))
        except Exception:
            pass
    return places
