# CraftLeads — Issue Register

## Honest re-review of BUG-001 … BUG-005

| ID | Previous status | Verdict | Why | Proper fix |
|---|---|---|---|---|
| BUG-001 | FIXED | **Workaround** | `page_size=500` silently hides data beyond 500; 20s timeout only hides the hang. Server still allows `le=10000`. | Server max `page_size=200`, indexes on `district`, `category`, `first_seen_at`, new `/admin/overview-stats` aggregate endpoint, real pagination in UI, "server waking up" state. |
| BUG-002 | FIXED | **Workaround** | `NullPool` on the *Session* pooler opens a new TLS connection per request (slow). Frontend batching masks it. | Use Supabase *Transaction* pooler (port 6543) with prepared statements disabled + small pool, or keep Session pooler with `pool_size=2`. |
| BUG-003 | FIXED | **Workaround** | `ALTER TABLE` runs on every app start, errors swallowed; one bad row still rolls back the whole district (only truncation masks it). | Alembic migration (requires creating a baseline first — see BLOCKED-1); per-row `SAVEPOINT` / upsert in scraper. |
| BUG-004 | FIXED | **Partial** | Extension regex works but is brittle. | Matcher excluding `_next/static`, `_next/image`, static extensions; tests confirming `/admin/*` still redirects. |
| BUG-005 | FIXED | **Partial** | "Today" uses browser local date vs UTC timestamps; mismatch near midnight IST. | Compute "today" server-side in `Asia/Kolkata` in `/admin/overview-stats`. |

## New issues (second pass, initial)

| ID | Sev | Category | Title | Status |
|---|---|---|---|---|
| BUG-006 | Critical | Security | Live admin uses default password `ChangeMe123!` | ACTION REQUIRED — set `ADMIN_PASSWORD` in Render Environment |
| BUG-007 | High | Security | API keys + DB password were shared in chat | ACTION REQUIRED — rotate Serper, Google Places, and Supabase passwords in their dashboards & update Render |
| BUG-008 | High | Devops | No Alembic migrations; `alembic upgrade head` was a no-op | **FIXED** — added `backend/alembic/versions/0001_baseline_and_widen_text.py` (TEXT columns + indexes) and removed startup `ALTER TABLE` from `main.py` |
| BUG-009 | High | Reliability | Scrapes run in-process `BackgroundTasks` | Mitigated — scheduled daily via GitHub Actions (12 AM IST), stale-run auto-recovery, and per-row savepoints |
| BUG-010 | Medium | Security | 30-day access token | Mitigated — `is_active` checked on every request; blocked users auto-logout within 15s |
| BUG-011 | Medium | Data | Notes/status stored in `localStorage` | Open for future phase (offline-first by design) |
| BUG-012 | Low | Code | Unused root Vite app (`src/`, mock data) | **FIXED** — removed unused root Vite app files; repo now cleanly contains `backend/` and `frontend/` |

## BLOCKED-1 — Alembic baseline (needs your decision)
The live Supabase DB has no `alembic_version` table. Options:
1. **(Recommended)** Generate baseline migration from current models, `alembic stamp` it on Supabase (no schema change), then add migration `0002` for TEXT columns + indexes.
2. Keep startup `ALTER TABLE` but make it idempotent and logged (no Alembic).
3. Recreate DB from migrations (destructive — not recommended).
