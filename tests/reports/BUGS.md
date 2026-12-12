# CraftLeads — QA Bug Tracker

| ID | Severity | Title | Status | Fix Summary |
|---|---|---|---|---|
| BUG-001 | Critical | `/colleges?page_size=10000` & `/businesses?page_size=10000` hang indefinitely on Render Free tier, leaving `Refreshing...` stuck forever | **FIXED** | Switched initial load to fast `page_size=500` in `admin/overview/page.tsx` & `dashboard/page.tsx` and added a 20s `AbortController` timeout in `frontend/src/lib/api.ts`. |
| BUG-002 | Critical | `500 Internal Server Error` when 6 API requests fire simultaneously against Supabase Free Session Pooler | **FIXED** | Switched SQLAlchemy to `NullPool` (`backend/app/database.py`) and batched frontend loads to 2 requests at a time (`admin/overview/page.tsx`). |
| BUG-003 | High | `StringDataRightTruncation` (`VARCHAR(255)`) rolling back entire district scrapes | **FIXED** | Upgraded `address`, `website`, `name`, `category` to PostgreSQL `TEXT` independently on startup (`backend/app/main.py`, `backend/app/models/business.py`). |
| BUG-004 | High | `/logo.jpg` and `/manifest.json` redirected to `/login` by middleware | **FIXED** | Allowed public static images and `/manifest.json` in `frontend/src/middleware.ts`. |
| BUG-005 | Medium | `New Colleges Added Today` showed `+0` because `/colleges` omitted `first_seen_at` | **FIXED** | Added `first_seen_at` and `last_seen_at` to `/colleges` and `/businesses` responses. |
