from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from sqlalchemy import text
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.config import settings
from app.database import engine
from app.deps import limiter
from app.routers import (
    admin,
    auth,
    businesses,
    colleges,
    exports,
    requests,
    saved,
    scraping,
    shares,
    users,
)

app = FastAPI(title="CraftLeads API", version="1.0.0")

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

allowed_origins = list(
    dict.fromkeys(
        [
            settings.FRONTEND_URL.rstrip("/"),
            "https://craftleads-frontend.onrender.com",
            "http://localhost:3000",
        ]
    )
)

app.add_middleware(GZipMiddleware, minimum_size=1000)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(colleges.router)
app.include_router(businesses.router)
app.include_router(requests.router)
app.include_router(saved.router)
app.include_router(exports.router)
app.include_router(shares.router)
app.include_router(admin.router)
app.include_router(scraping.router)


@app.on_event("startup")
def widen_text_columns():
    """Ensure address, website, name, and category columns accept long text."""
    stmts = [
        "ALTER TABLE businesses ALTER COLUMN address TYPE TEXT",
        "ALTER TABLE businesses ALTER COLUMN website TYPE TEXT",
        "ALTER TABLE businesses ALTER COLUMN name TYPE TEXT",
        "ALTER TABLE businesses ALTER COLUMN category TYPE TEXT",
        "ALTER TABLE colleges ALTER COLUMN address TYPE TEXT",
        "ALTER TABLE colleges ALTER COLUMN website TYPE TEXT",
        "ALTER TABLE colleges ALTER COLUMN name TYPE TEXT",
        "ALTER TABLE colleges ALTER COLUMN category TYPE TEXT",
    ]
    for stmt in stmts:
        try:
            with engine.begin() as conn:
                conn.execute(text(stmt))
        except Exception:
            pass


@app.api_route("/", methods=["GET", "HEAD"])
def root():
    return {"status": "ok", "service": "CraftLeads API"}


@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    return {"status": "ok", "service": "CraftLeads API"}
