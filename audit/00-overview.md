# CraftLeads — Audit Overview (Phase 1)

Branch: `audit-fixes`

## Architecture
- **Frontend**: Next.js 14 (App Router), `frontend/` → Render `craftleads-frontend`. Pages: `/`, `/login`, `/dashboard`, `/admin/overview` (single ~1,700-line client component).
- **Backend**: FastAPI, `backend/` → Render `craftleads-api` (Free tier, cold starts).
- **DB**: Supabase Postgres via Session Pooler (port 5432), SQLAlchemy 2.0.
- **Scraper**: Google Places (New) → Serper.dev → OSM Overpass, run in FastAPI `BackgroundTasks` (in-process; dies on restart).
- **Scheduler**: GitHub Actions cron, daily 12:00 AM IST.
- **Unused**: root-level Vite app in `src/` (mock data), Celery/Redis code paths.

## API routers
`auth`, `users`, `colleges`, `businesses`, `requests`, `saved`, `exports`, `shares`, `admin`, `scraping`, plus `/` and `/health`.

## Key discovery findings
1. **No Alembic migrations exist** — `backend/alembic/` has only `env.py`, no `versions/`. `alembic upgrade head` in the Render start command is a no-op; schema is created elsewhere (seed/`create_all`) and patched by `ALTER TABLE` at app startup.
2. Secrets: **not found in git history** (`AIzaSy…`, DB password searched). But Serper key, Google key, and DB password were shared in chat → should be rotated.
3. Default admin password `ChangeMe123!` is hardcoded in `config.py` and is the live password.
4. Login is rate-limited (`20/minute`), refresh cookie is `HttpOnly`.
