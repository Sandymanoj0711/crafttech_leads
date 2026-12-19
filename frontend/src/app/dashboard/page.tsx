'use client';

import { useEffect, useMemo, useState } from 'react';
import { GraduationCap, Building2, LogOut, Search, Phone, Globe, MapPin, Star, MessageCircle, Sparkles } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export default function DashboardPage() {
  const [tab, setTab] = useState<'colleges' | 'businesses'>('businesses');
  const [colleges, setColleges] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [noWebsiteOnly, setNoWebsiteOnly] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('craftleads_access_token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    // Load cached data immediately so the app works offline
    try {
      const cachedC = localStorage.getItem('craftleads_cache_colleges');
      const cachedB = localStorage.getItem('craftleads_cache_businesses');
      if (cachedC) setColleges(JSON.parse(cachedC));
      if (cachedB) setBusinesses(JSON.parse(cachedB));
    } catch {}

    const fetchAllPages = async (basePath: string) => {
      const all: any[] = [];
      for (let page = 1; page <= 50; page++) {
        try {
          const res = await apiFetch<any>(`${basePath}?page=${page}&page_size=100`);
          const items = Array.isArray(res) ? res : Array.isArray(res?.items) ? res.items : [];
          all.push(...items);
          if (items.length < 100 || (typeof res?.total === 'number' && all.length >= res.total)) {
            break;
          }
        } catch {
          break;
        }
      }
      return all;
    };

    Promise.all([
      fetchAllPages('/colleges').catch(() => []),
      fetchAllPages('/businesses').catch(() => []),
    ]).then(([cList, bList]) => {
      if (cList.length > 0) {
        setColleges(cList);
        try { localStorage.setItem('craftleads_cache_colleges', JSON.stringify(cList)); } catch {}
      }
      if (bList.length > 0) {
        setBusinesses(bList);
        try { localStorage.setItem('craftleads_cache_businesses', JSON.stringify(bList)); } catch {}
      }
    });

    // Auto-logout immediately if admin blocks this user while logged in
    const checkSession = () => {
      apiFetch('/auth/me').catch(() => {});
    };
    const interval = setInterval(checkSession, 15000);
    window.addEventListener('focus', checkSession);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', checkSession);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    } finally {
      localStorage.removeItem('craftleads_access_token');
      sessionStorage.clear();
      document.cookie = 'craftleads_token=; path=/; max-age=0';
      document.cookie = 'craftleads_role=; path=/; max-age=0';
      window.location.href = '/login';
    }
  };

  const activeList = tab === 'colleges' ? colleges : businesses;

  const districtOptions = useMemo(() => {
    const set = new Set<string>();
    activeList.forEach((item) => {
      if (item.district) set.add(item.district);
    });
    return Array.from(set).sort();
  }, [activeList]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeList.filter((item) => {
      if (districtFilter !== 'all' && item.district !== districtFilter) return false;
      if (noWebsiteOnly && item.website) return false;
      if (q) {
        const hay = `${item.name || ''} ${item.category || ''} ${item.address || ''} ${item.district || ''} ${item.phone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeList, search, districtFilter, noWebsiteOnly]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] pb-8">
      <header className="sticky top-0 z-20 bg-[#064E3B] text-white px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.jpg"
            alt="CraftTech Logo"
            className="h-9 w-auto rounded-lg bg-white p-0.5 object-contain"
          />
          <div>
            <h1 className="text-base sm:text-xl font-bold leading-tight">CraftLeads</h1>
            <p className="text-[11px] text-emerald-200">Tamil Nadu Leads</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-xs sm:text-sm font-medium"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTab('colleges')}
            className={`p-4 rounded-2xl border text-left transition ${
              tab === 'colleges'
                ? 'bg-[#064E3B] text-white border-[#064E3B]'
                : 'bg-white text-slate-900 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs opacity-80">
              <span>Colleges</span>
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold mt-1">{colleges.length}</div>
          </button>

          <button
            type="button"
            onClick={() => setTab('businesses')}
            className={`p-4 rounded-2xl border text-left transition ${
              tab === 'businesses'
                ? 'bg-[#064E3B] text-white border-[#064E3B]'
                : 'bg-white text-slate-900 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs opacity-80">
              <span>Businesses</span>
              <Building2 className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold mt-1">{businesses.length}</div>
          </button>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${tab}...`}
                className="w-full pl-10 pr-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <select
              aria-label="Filter by district"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
            >
              <option value="all">All Districts</option>
              {districtOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={noWebsiteOnly}
                onChange={(e) => setNoWebsiteOnly(e.target.checked)}
              />
              No Website Only
            </label>
            <span className="text-slate-600">
              Showing <strong>{filteredList.length}</strong> of {activeList.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredList.slice(0, 60).map((item, idx) => (
            <div
              key={item.id || idx}
              className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-base text-slate-900">{item.name}</h3>
                  {item.rating && (
                    <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                      {item.rating}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(item.is_new || (item.first_seen_at && Date.now() - new Date(item.first_seen_at).getTime() <= 86400000)) && (
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-[#10B981] text-[#022C22] font-bold">
                      <Sparkles className="w-3 h-3" />
                      NEW
                    </span>
                  )}
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#064E3B] border border-emerald-200 font-medium">
                    {item.category || item.college_type || (tab === 'colleges' ? 'College' : 'Business')}
                  </span>
                  {item.district && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {item.district}
                    </span>
                  )}
                  {!item.website && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-red-200 font-semibold">
                      No Website
                    </span>
                  )}
                </div>
                {item.address && <p className="text-xs text-slate-500">{item.address}</p>}
                {item.email && (
                  <a
                    href={`mailto:${item.email}`}
                    className="inline-block text-xs font-medium text-[#064E3B] hover:underline break-all"
                  >
                    ✉️ {item.email}
                  </a>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                {item.phone ? (
                  <div className="flex items-center gap-2">
                    <a href={`tel:${item.phone}`} className="inline-flex items-center gap-1 font-mono text-[#064E3B] font-medium">
                      <Phone className="w-3.5 h-3.5" />
                      {item.phone}
                    </a>
                    <a
                      href={`https://wa.me/${String(item.phone).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                        item.website
                          ? `Hi ${item.name}, I'm reaching out from CraftTech. We build modern websites, mobile apps, and CRM solutions. Would you like to explore upgrading your digital presence?`
                          : `Hi ${item.name}, I'm reaching out from CraftTech. We noticed your business doesn't have a website yet — we'd love to build a fast, modern website to bring you more customers!`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#D1FAE5] text-[#065F46] font-semibold"
                    >
                      <MessageCircle className="w-3 h-3" />
                      WhatsApp
                    </a>
                  </div>
                ) : (
                  <span className="text-slate-400">No phone</span>
                )}
                <div className="flex items-center gap-2">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${item.name || ''} ${item.address || item.district || 'Tamil Nadu'}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#064E3B] font-medium"
                  >
                    <MapPin className="w-3 h-3" />
                    Maps
                  </a>
                  {item.website && (
                    <a
                      href={item.website.startsWith('http') ? item.website : `https://${item.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-800 font-medium"
                    >
                      <Globe className="w-3 h-3" />
                      Site
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
