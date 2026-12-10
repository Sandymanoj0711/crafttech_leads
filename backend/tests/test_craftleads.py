from fastapi.testclient import TestClient

from app.main import app
from app.security import hash_password, verify_password
from app.services.scrapers.tn_districts import classify_business_size
from app.services.whatsapp_service import build_whatsapp_link, format_whatsapp_message


def test_password_hashing():
    hashed = hash_password("Secret123!")
    assert verify_password("Secret123!", hashed) is True
    assert verify_password("WrongPass", hashed) is False


def test_business_size_classification():
    assert classify_business_size(12, "Tea Shop") == "small"
    assert classify_business_size(120, "Restaurant") == "medium"
    assert classify_business_size(450, "Showroom") == "big"


def test_whatsapp_message_format():
    msg = format_whatsapp_message(
        name="Thiagarajar College",
        lead_type="Autonomous College",
        district="Madurai",
        address="Thiruparankundram",
        phone="+91 452 248 2240",
        website="https://tce.edu",
    )
    assert "*Thiagarajar College* (Autonomous College)" in msg
    assert "_Shared via CraftLeads by CraftTech_" in msg
    link = build_whatsapp_link(msg)
    assert link.startswith("https://wa.me/?text=")


def test_health_endpoint():
    client = TestClient(app)
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_protected_routes_require_auth():
    client = TestClient(app)
    assert client.get("/colleges").status_code == 401
    assert client.get("/admin/overview").status_code == 401
