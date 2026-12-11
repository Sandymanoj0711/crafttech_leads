'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

type Tab = 'overview' | 'colleges' | 'businesses' | 'scraping';

export default function AdminOverviewPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [colleges, setColleges] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [scrapeRuns, setScrapeRuns] = useState<any[]>([]);
  const [district, setDistrict] = useState('Chennai');
  const [noWebsiteOnly, setNoWebsiteOnly] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [c, b, s] = await Promise.all([
        apiFetch<any>('/colleges').catch(() => []),
        apiFetch<any>('/businesses').catch(() => []),
        apiFetch<any>('/admin/scraping').catch(() => []),
      ]);
      setColleges(Array.isArray(c) ? c : Array.isArray(c?.items) ? c.items : []);
      setBusinesses(Array.isArray(b) ? b : Array.isArray(b?.items) ? b.items : []);
      setScrapeRuns(Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : []);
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
    loadData();
  }, [router]);

  const handleRunScrape = async () => {
    setStatusMsg('');
    try {
      const res = await apiFetch<{ message: string }>(`/admin/scraping/${encodeURIComponent(district)}/run`, {
        method: 'POST',
      });
      setStatusMsg(res.message || `Queued scrape for ${district}`);
      loadData();
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to queue scrape');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('craftleads_access_token');
    document.cookie = 'craftleads_token=; path=/; max-age=0';
    document.cookie = 'craftleads_role=; path=/; max-age=0';
    router.push('/login');
  };

  const filteredBusinesses = noWebsiteOnly
    ? businesses.filter((b) => !b.website)
    : businesses;

  return (
    <div className="min-h-screen bg-[#F0FDF4] text-[#064E3B]">
      <header className="bg-[#064E3B] text-white px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">CraftLeads Admin</h1>
          <p className="text-xs text-emerald-200">Tamil Nadu Colleges &amp; Business Leads</p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-sm font-medium"
        >
          Logout
        </button>
      </header>

      <nav className="bg-white border-b border-emerald-100 px-6 py-2 flex gap-2 overflow-x-auto">
        {(['overview', 'colleges', 'businesses', 'scraping'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
              tab === t ? 'bg-[#064E3B] text-white' : 'text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {statusMsg && (
          <div className="p-3 rounded-lg bg-emerald-100 border border-emerald-300 text-sm">
            {statusMsg}
          </div>
        )}

        {tab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
              <div className="text-sm text-emerald-700">Total Colleges</div>
              <div className="text-3xl font-bold mt-1">{loading ? '...' : colleges.length}</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
              <div className="text-sm text-emerald-700">Total Businesses</div>
              <div className="text-3xl font-bold mt-1">{loading ? '...' : businesses.length}</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
              <div className="text-sm text-emerald-700">Non-Website Businesses</div>
              <div className="text-3xl font-bold mt-1">
                {loading ? '...' : businesses.filter((b) => !b.website).length}
              </div>
            </div>
          </div>
        )}

        {tab === 'scraping' && (
          <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold">Run District Scrape</h2>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District (e.g. Chennai, Coimbatore)"
                className="px-3 py-2 border border-emerald-200 rounded-lg text-sm"
              />
              <button
                onClick={handleRunScrape}
                className="px-4 py-2 bg-[#064E3B] text-white rounded-lg text-sm font-medium hover:bg-emerald-800"
              >
                Run Scrape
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
                      <span>{run.district}</span>
                      <span className="font-medium">
                        {run.status}
                        {typeof run.new_count === 'number' && ` (+${run.new_count} new, ${run.updated_count || 0} updated)`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === 'colleges' && (
          <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Colleges ({colleges.length})</h2>
            {colleges.length === 0 ? (
              <p className="text-sm text-emerald-700">No colleges found. Run a scrape from the Scraping tab.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-emerald-100 text-emerald-700">
                    <tr>
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">District</th>
                      <th className="py-2 pr-4">Phone</th>
                      <th className="py-2">Website</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50">
                    {colleges.map((c, idx) => (
                      <tr key={c.id || idx}>
                        <td className="py-2 pr-4 font-medium">{c.name}</td>
                        <td className="py-2 pr-4">{c.district}</td>
                        <td className="py-2 pr-4">{c.phone || '—'}</td>
                        <td className="py-2">{c.website || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'businesses' && (
          <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-lg font-semibold">Businesses ({filteredBusinesses.length})</h2>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={noWebsiteOnly}
                  onChange={(e) => setNoWebsiteOnly(e.target.checked)}
                />
                Non-website only
              </label>
            </div>
            {filteredBusinesses.length === 0 ? (
              <p className="text-sm text-emerald-700">No businesses found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-emerald-100 text-emerald-700">
                    <tr>
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">District</th>
                      <th className="py-2 pr-4">Phone</th>
                      <th className="py-2">Website</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50">
                    {filteredBusinesses.map((b, idx) => (
                      <tr key={b.id || idx}>
                        <td className="py-2 pr-4 font-medium">{b.name}</td>
                        <td className="py-2 pr-4">{b.district}</td>
                        <td className="py-2 pr-4">{b.phone || '—'}</td>
                        <td className="py-2">{b.website || 'No Website'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
