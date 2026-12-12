# CraftLeads — End-to-End QA Test Plan

## 1. Application Under Test
- **Frontend (Live)**: `https://craftleads-frontend.onrender.com` (Next.js 14 App Router + Tailwind CSS)
- **Backend API (Live)**: `https://craftleads-api.onrender.com` (FastAPI + SQLAlchemy + Supabase PostgreSQL)
- **Roles**: Guest, User (`role=user`), Admin (`role=admin`)

## 2. Routes & Surfaces Covered
- `/` → redirects to `/login`
- `/login` → User & Admin login tabs, password visibility toggle, cold-start warm-up & retry
- `/admin/overview` → Overview KPIs & charts, Colleges, Businesses, Favorites (Admin team view), Scraping (manual + queue + cooldown + history), Users (create + Block/Unblock)
- `/dashboard` → User view (Colleges, Businesses, filters, WhatsApp/Call/Maps, auto-logout if blocked)
- API endpoints: `/health`, `/auth/login`, `/auth/me`, `/colleges`, `/businesses`, `/admin/scraping`, `/admin/scraping/progress`, `/admin/users`, `/saved/admin/all`

## 3. Test Categories
1. **Functional & Auth**: Login (valid/invalid), role-based routing, blocked-user auto-logout, 30-day session persistence.
2. **Data & Performance**: Fast initial load (`page_size=500`, 20s fetch timeout), GZip compression, offline `localStorage` fallback.
3. **Filters & Exports**: All 38 TN districts with live counts, Category/Website/Phone/New/Noted/Status filters, Excel/PDF/CSV exports.
4. **Responsive & Mobile**: 375px mobile bottom nav, 768px tablet, 1440px desktop sidebar.
5. **Security**: Admin-only routes protected by `require_admin`, CORS allowlist, no secrets committed to frontend.
