'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [colleges, setColleges] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [noWebsiteOnly, setNoWebsiteOnly] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('craftleads_access_token');
    if (!token) {
      router.replace('/login');
      return;
    }
    Promise.all([
      apiFetch<any>('/colleges?page_size=500').catch(() => []),
      apiFetch<any>('/businesses?page_size=500').catch(() => []),
    ]).then(([c, b]) => {
      setColleges(Array.isArray(c) ? c : Array.isArray(c?.items) ? c.items : []);
      setBusinesses(Array.isArray(b) ? b : Array.isArray(b?.items) ? b.items : []);
    });
  }, [router]);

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

  const filteredBusinesses = noWebsiteOnly
    ? businesses.filter((b) => !b.website)
    : businesses;

  return (
    <div className="min-h-screen bg-[#F0FDF4] text-[#064E3B]">
      <header className="bg-[#064E3B] text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="CraftTech Logo"
            className="h-10 w-auto rounded-lg bg-white p-1 object-contain"
          />
          <h1 className="text-xl font-bold">CraftLeads Dashboard</h1>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-sm font-medium"
        >
          Logout
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
            <div className="text-sm text-emerald-700">Colleges</div>
            <div className="text-3xl font-bold mt-1">{colleges.length}</div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
            <div className="text-sm text-emerald-700">Businesses</div>
            <div className="text-3xl font-bold mt-1">{businesses.length}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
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
        </div>
      </main>
    </div>
  );
}
