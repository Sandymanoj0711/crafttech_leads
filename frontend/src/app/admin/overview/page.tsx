'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

type Tab = 'overview' | 'colleges' | 'businesses' | 'scraping' | 'users';
type WebsiteFilter = 'all' | 'no_website' | 'has_website';

export default function AdminOverviewPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [colleges, setColleges] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [scrapeRuns, setScrapeRuns] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'user' | 'admin'>('user');
  const [creatingUser, setCreatingUser] = useState(false);
  const [district, setDistrict] = useState('Chennai');
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Shared filter state
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [websiteFilter, setWebsiteFilter] = useState<WebsiteFilter>('all');
  const [hasPhoneOnly, setHasPhoneOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);
  const [scrapingBusy, setScrapingBusy] = useState(false);

  const resetFilters = () => {
    setSearch('');
    setDistrictFilter('all');
    setCategoryFilter('all');
    setWebsiteFilter('all');
    setHasPhoneOnly(false);
    setVisibleCount(24);
  };

  const loadData = async (showFeedback = false) => {
    setLoading(true);
    try {
      const pColleges = apiFetch<any>('/colleges?page_size=500')
        .then((c) => {
          const list = Array.isArray(c) ? c : Array.isArray(c?.items) ? c.items : [];
          setColleges(list);
          try { sessionStorage.setItem('craftleads_colleges', JSON.stringify(list)); } catch {}
          return list;
        })
        .catch(() => []);

      const pBusinesses = apiFetch<any>('/businesses?page_size=500')
        .then((b) => {
          const list = Array.isArray(b) ? b : Array.isArray(b?.items) ? b.items : [];
          setBusinesses(list);
          try { sessionStorage.setItem('craftleads_businesses', JSON.stringify(list)); } catch {}
          return list;
        })
        .catch(() => []);

      const pScraping = apiFetch<any>('/admin/scraping')
        .then((s) => {
          const list = Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : [];
          setScrapeRuns(list);
          return list;
        })
        .catch(() => []);

      const pUsers = apiFetch<any>('/admin/users')
        .then((u) => {
          const list = Array.isArray(u) ? u : Array.isArray(u?.items) ? u.items : [];
          setUsers(list);
          return list;
        })
        .catch(() => []);

      const [cList, bList] = await Promise.all([pColleges, pBusinesses, pScraping, pUsers]);
      if (showFeedback) {
        setStatusMsg(`Refreshed: ${cList.length} colleges, ${bList.length} businesses.`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('craftleads_access_token');
    if (!token) {
      router.replace('/login');
      return;
    }
    // Hydrate immediately from sessionStorage for 0ms perceived load
    try {
      const cachedC = sessionStorage.getItem('craftleads_colleges');
      const cachedB = sessionStorage.getItem('craftleads_businesses');
      if (cachedC) setColleges(JSON.parse(cachedC));
      if (cachedB) setBusinesses(JSON.parse(cachedB));
      if (cachedC || cachedB) setLoading(false);
    } catch {}
    loadData();
  }, [router]);

  const handleRunScrape = async (target: 'all' | 'college' | 'business' = 'all') => {
    setStatusMsg(`Starting ${target} scrape for ${district}...`);
    setScrapingBusy(true);
    try {
      const res = await apiFetch<{ message: string }>(
        `/admin/scraping/${encodeURIComponent(district)}/run?target=${target}`,
        { method: 'POST' }
      );
      setStatusMsg(res.message || `Started live ${target} scrape for ${district}`);
      const s = await apiFetch<any>('/admin/scraping').catch(() => []);
      setScrapeRuns(Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : []);
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to queue scrape');
    } finally {
      setScrapingBusy(false);
    }
  };

  const handleRunAllDistricts = async (target: 'all' | 'college' | 'business' = 'all') => {
    setStatusMsg('Starting live scrape for 10 major Tamil Nadu districts...');
    setScrapingBusy(true);
    try {
      const res = await apiFetch<{ message: string }>(`/admin/scraping/all/run?target=${target}`, {
        method: 'POST',
      });
      setStatusMsg(res.message || `Started live ${target} scrape for major Tamil Nadu districts.`);
      const s = await apiFetch<any>('/admin/scraping').catch(() => []);
      setScrapeRuns(Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : []);
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to start bulk scrape');
    } finally {
      setScrapingBusy(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setCreatingUser(true);
    try {
      await apiFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          name: newUserName.trim(),
          email: newUserEmail.trim(),
          phone: newUserPhone.trim() || null,
          role: newUserRole,
          temporary_password: newUserPassword,
        }),
      });
      setStatusMsg(`User "${newUserName}" (${newUserEmail}) created successfully.`);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPhone('');
      setNewUserPassword('');
      setNewUserRole('user');
      const u = await apiFetch<any>('/admin/users').catch(() => []);
      setUsers(Array.isArray(u) ? u : Array.isArray(u?.items) ? u.items : []);
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to create user');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    } finally {
      localStorage.removeItem('craftleads_access_token');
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

  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    activeList.forEach((item) => {
      const cat = item.category || item.college_type || item.business_size;
      if (cat) set.add(cat);
    });
    return Array.from(set).sort();
  }, [activeList]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeList.filter((item) => {
      const cat = item.category || item.college_type || item.business_size || '';
      if (districtFilter !== 'all' && item.district !== districtFilter) return false;
      if (categoryFilter !== 'all' && cat !== categoryFilter) return false;
      if (websiteFilter === 'no_website' && item.website) return false;
      if (websiteFilter === 'has_website' && !item.website) return false;
      if (hasPhoneOnly && !item.phone) return false;
      if (q) {
        const hay = `${item.name || ''} ${cat} ${item.address || ''} ${item.district || ''} ${item.phone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeList, search, districtFilter, categoryFilter, websiteFilter, hasPhoneOnly]);

  const nonWebsiteBusinesses = businesses.filter((b) => !b.website).length;
  const nonWebsiteColleges = colleges.filter((c) => !c.website).length;

  return (
    <div className="min-h-screen bg-[#F0FDF4] text-[#064E3B]">
      <header className="bg-[#064E3B] text-white px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">CraftLeads Admin</h1>
          <p className="text-xs text-emerald-200">Tamil Nadu Colleges &amp; Business Leads</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => loadData(true)}
            className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 disabled:opacity-60 text-xs font-medium cursor-pointer"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-sm font-medium cursor-pointer"
          >
            Logout
          </button>
        </div>
      </header>

      <nav className="bg-white border-b border-emerald-100 px-6 py-2 flex flex-wrap gap-2">
        {(['overview', 'colleges', 'businesses', 'scraping', 'users'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              resetFilters();
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${
              tab === t ? 'bg-[#064E3B] text-white shadow-sm' : 'text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            {t}
            {t === 'colleges' && ` (${colleges.length})`}
            {t === 'businesses' && ` (${businesses.length})`}
            {t === 'users' && ` (${users.length})`}
          </button>
        ))}
      </nav>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {statusMsg && (
          <div className="p-3 rounded-lg bg-emerald-100 border border-emerald-300 text-sm">
            {statusMsg}
          </div>
        )}

        {tab === 'overview' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
              <div className="text-sm text-emerald-700">Total Colleges</div>
              <div className="text-3xl font-bold mt-1">{loading ? '...' : colleges.length}</div>
              <div className="text-xs text-emerald-600 mt-1">{nonWebsiteColleges} without website</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
              <div className="text-sm text-emerald-700">Total Businesses</div>
              <div className="text-3xl font-bold mt-1">{loading ? '...' : businesses.length}</div>
              <div className="text-xs text-emerald-600 mt-1">{nonWebsiteBusinesses} without website</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
              <div className="text-sm text-emerald-700">Non-Website Leads</div>
              <div className="text-3xl font-bold mt-1 text-amber-700">
                {loading ? '...' : nonWebsiteBusinesses + nonWebsiteColleges}
              </div>
              <div className="text-xs text-emerald-600 mt-1">Prime web/app prospects</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
              <div className="text-sm text-emerald-700">Recent Scrape Runs</div>
              <div className="text-3xl font-bold mt-1">{loading ? '...' : scrapeRuns.length}</div>
              <div className="text-xs text-emerald-600 mt-1">Live Serper.dev + OSM</div>
            </div>
          </div>
        )}

        {tab === 'scraping' && (
          <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold">Run District Scrape</h2>
            <p className="text-sm text-emerald-700">
              Pulls real Tamil Nadu colleges and local businesses across multiple categories using Serper.dev (Google Maps) with OpenStreetMap fallback.
            </p>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                aria-label="District name"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District (e.g. Chennai, Coimbatore, Madurai)"
                className="px-3 py-2 border border-emerald-200 rounded-lg text-sm w-64"
              />
              <button
                type="button"
                disabled={scrapingBusy}
                onClick={() => handleRunScrape('college')}
                className="px-4 py-2 bg-[#064E3B] text-white rounded-lg text-sm font-medium hover:bg-emerald-800 disabled:opacity-60"
              >
                {scrapingBusy ? 'Working...' : 'Scrape Colleges Only'}
              </button>
              <button
                type="button"
                disabled={scrapingBusy}
                onClick={() => handleRunScrape('business')}
                className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-600 disabled:opacity-60"
              >
                {scrapingBusy ? 'Working...' : 'Scrape Businesses Only'}
              </button>
              <button
                type="button"
                disabled={scrapingBusy}
                onClick={() => handleRunScrape('all')}
                className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 disabled:opacity-60"
              >
                {scrapingBusy ? 'Working...' : 'Scrape Both'}
              </button>
              <button
                type="button"
                disabled={scrapingBusy}
                onClick={() => handleRunAllDistricts('all')}
                className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-700 disabled:opacity-60"
              >
                {scrapingBusy ? 'Working...' : 'Scrape All 10 Major TN Districts'}
              </button>
            </div>
            <div className="pt-4">
              <h3 className="text-sm font-semibold mb-2">Recent Scrape Runs</h3>
              {scrapeRuns.length === 0 ? (
                <p className="text-sm text-emerald-700">No scrape runs recorded yet.</p>
              ) : (
                <ul className="divide-y divide-emerald-100 text-sm">
                  {scrapeRuns.slice(0, 15).map((run, idx) => (
                    <li key={run.id || idx} className="py-2 flex justify-between">
                      <span className="font-medium">{run.district}</span>
                      <span className="text-emerald-800">
                        {run.status}
                        {typeof run.new_count === 'number' &&
                          ` (+${run.new_count} new, ${run.updated_count || 0} updated)`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateUser}
              className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-semibold">Create User Login Credentials</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Full Name"
                  className="px-3 py-2 border border-emerald-200 rounded-lg text-sm"
                />
                <input
                  type="text"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="Email or Username"
                  className="px-3 py-2 border border-emerald-200 rounded-lg text-sm"
                />
                <input
                  type="text"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  className="px-3 py-2 border border-emerald-200 rounded-lg text-sm"
                />
                <input
                  type="password"
                  required
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="Temporary Password"
                  className="px-3 py-2 border border-emerald-200 rounded-lg text-sm"
                />
                <select
                  aria-label="User role"
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as 'user' | 'admin')}
                  className="px-3 py-2 border border-emerald-200 rounded-lg text-sm bg-white"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="px-4 py-2 bg-[#064E3B] text-white rounded-lg text-sm font-medium hover:bg-emerald-800 disabled:opacity-60"
                >
                  {creatingUser ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>

            <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">All Users ({users.length})</h2>
              {users.length === 0 ? (
                <p className="text-sm text-emerald-700">No users found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-emerald-100 text-emerald-700">
                      <tr>
                        <th className="py-2 pr-4">Name</th>
                        <th className="py-2 pr-4">Email / Username</th>
                        <th className="py-2 pr-4">Phone</th>
                        <th className="py-2 pr-4">Role</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-50">
                      {users.map((u, idx) => (
                        <tr key={u.id || idx}>
                          <td className="py-2 pr-4 font-medium">{u.name}</td>
                          <td className="py-2 pr-4">{u.email}</td>
                          <td className="py-2 pr-4">{u.phone || '—'}</td>
                          <td className="py-2 pr-4 capitalize">{u.role}</td>
                          <td className="py-2">
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                u.is_active
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {u.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {(tab === 'colleges' || tab === 'businesses') && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${tab} by name, work, address, phone...`}
                  className="px-3 py-2 border border-emerald-200 rounded-lg text-sm lg:col-span-2"
                />
                <select
                  aria-label="Filter by district"
                  value={districtFilter}
                  onChange={(e) => setDistrictFilter(e.target.value)}
                  className="px-3 py-2 border border-emerald-200 rounded-lg text-sm bg-white"
                >
                  <option value="all">All Districts</option>
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 border border-emerald-200 rounded-lg text-sm bg-white"
                >
                  <option value="all">All Categories / Types</option>
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by website"
                  value={websiteFilter}
                  onChange={(e) => setWebsiteFilter(e.target.value as WebsiteFilter)}
                  className="px-3 py-2 border border-emerald-200 rounded-lg text-sm bg-white"
                >
                  <option value="all">All Websites</option>
                  <option value="no_website">No Website Only</option>
                  <option value="has_website">Has Website</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasPhoneOnly}
                    onChange={(e) => setHasPhoneOnly(e.target.checked)}
                  />
                  Has Phone Number Only
                </label>
                <div className="flex items-center gap-3">
                  <span className="text-emerald-700">
                    Showing <strong>{filteredList.length}</strong> of {activeList.length}
                  </span>
                  <button
                    onClick={resetFilters}
                    className="text-xs px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            </div>

            {/* Cards Grid */}
            {filteredList.length === 0 ? (
              <div className="bg-white p-8 rounded-xl border border-emerald-100 text-center text-sm text-emerald-700">
                No {tab} match your filters. Try resetting filters or running a scrape from the Scraping tab.
              </div>
            ) : (
              <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredList.slice(0, visibleCount).map((item, idx) => {
                  const whatTheyDo =
                    item.category ||
                    item.college_type ||
                    item.business_size ||
                    (tab === 'colleges' ? 'College / Institution' : 'Local Business');
                  return (
                    <div
                      key={item.id || idx}
                      className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-base leading-snug text-[#064E3B]">
                            {item.name}
                          </h3>
                          {item.rating && (
                            <span className="shrink-0 text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              ★ {item.rating}
                              {item.review_count ? ` (${item.review_count})` : ''}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                            {whatTheyDo}
                          </span>
                          {item.district && (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              {item.district}
                            </span>
                          )}
                          {!item.website && (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-medium">
                              No Website
                            </span>
                          )}
                        </div>

                        {item.address && (
                          <p className="text-xs text-slate-600 leading-relaxed">{item.address}</p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-emerald-50 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {item.phone ? (
                            <div className="flex items-center gap-2">
                              <a
                                href={`tel:${item.phone}`}
                                className="font-medium text-emerald-800 hover:underline"
                              >
                                📞 {item.phone}
                              </a>
                              <a
                                href={`https://wa.me/${String(item.phone).replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-0.5 rounded bg-green-100 hover:bg-green-200 text-green-800 font-medium"
                              >
                                WhatsApp
                              </a>
                            </div>
                          ) : (
                            <span className="text-slate-400">No phone</span>
                          )}

                          {item.website ? (
                            <a
                              href={item.website.startsWith('http') ? item.website : `https://${item.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-medium"
                            >
                              Visit Website →
                            </a>
                          ) : (
                            <span className="text-rose-600 font-medium">Website opportunity</span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                          <div className="flex items-center gap-3">
                            <a
                              href={
                                item.latitude && item.longitude
                                  ? `https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`
                                  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                      `${item.name || ''} ${item.address || item.district || 'Tamil Nadu'}`
                                    )}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-700 hover:underline font-medium"
                            >
                              📍 Google Maps
                            </a>
                            <a
                              href={`https://www.google.com/search?q=${encodeURIComponent(
                                `${item.name || ''} ${item.district || 'Tamil Nadu'} reviews`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-amber-700 hover:underline font-medium"
                            >
                              ⭐ View Reviews{item.review_count ? ` (${item.review_count})` : ''}
                            </a>
                          </div>
                          {item.last_seen_at && (
                            <span>Updated {new Date(item.last_seen_at).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {visibleCount < filteredList.length && (
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 24)}
                    className="px-5 py-2 bg-[#064E3B] text-white rounded-lg text-sm font-medium hover:bg-emerald-800"
                  >
                    Load More ({filteredList.length - visibleCount} remaining)
                  </button>
                </div>
              )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
