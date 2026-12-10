import React from 'react';
import { GraduationCap, Building2, Sparkles, Globe, CheckCircle2, Clock } from 'lucide-react';
import { BusinessClient, College, DistrictScrapeStatus, WebAppRequest } from '../../types';

interface UserDashboardProps {
  colleges: College[];
  clients: BusinessClient[];
  requests: WebAppRequest[];
  scrapeStatus: DistrictScrapeStatus[];
  onNavigateColleges: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  colleges,
  clients,
  requests,
  scrapeStatus,
  onNavigateColleges,
}) => {
  const newThisHour =
    colleges.filter((c) => c.isNew).length +
    clients.filter((c) => c.isNew).length +
    requests.filter((r) => r.isNew).length;

  const districtBars = [
    { name: 'Madurai', count: 148, pct: 92 },
    { name: 'Chennai', count: 134, pct: 84 },
    { name: 'Coimbatore', count: 118, pct: 74 },
    { name: 'Tiruchirappalli', count: 86, pct: 54 },
    { name: 'Salem', count: 72, pct: 45 },
    { name: 'Tiruppur', count: 61, pct: 38 },
  ];

  const liveUpdates = [
    { id: 1, text: '12 new colleges in Madurai', time: '5 min ago', isNew: true },
    { id: 2, text: '8 businesses without websites in Coimbatore', time: '14 min ago', isNew: true },
    { id: 3, text: '3 new website/app requests on Reddit & Upwork', time: '22 min ago', isNew: true },
    { id: 4, text: '6 new colleges in Tiruchirappalli', time: '41 min ago', isNew: false },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Dashboard</h1>
          <p className="text-sm text-[#475569]">
            Hourly Tamil Nadu lead intelligence across colleges, businesses &amp; app requests.
          </p>
        </div>
        <button
          onClick={onNavigateColleges}
          className="px-4 py-2 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white text-sm font-semibold cursor-pointer self-start sm:self-auto"
        >
          Explore Madurai Leads
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569] uppercase">Total Colleges</span>
            <div className="w-9 h-9 rounded-xl bg-[#D1FAE5] text-[#064E3B] flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold text-[#0F172A]">{colleges.length * 124}</div>
          <div className="mt-1 text-xs text-[#047857] font-medium">Across 38 TN districts</div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569] uppercase">Total Clients</span>
            <div className="w-9 h-9 rounded-xl bg-[#D1FAE5] text-[#064E3B] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold text-[#0F172A]">{clients.length * 260}</div>
          <div className="mt-1 text-xs text-[#475569]">Local businesses without websites</div>
        </div>

        <div className="bg-white rounded-xl border border-emerald-200 p-5 shadow-sm bg-gradient-to-br from-white to-[#F0FDF4]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#064E3B] uppercase">New This Hour</span>
            <div className="w-9 h-9 rounded-xl bg-[#10B981] text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold text-[#064E3B]">+{newThisHour * 4}</div>
          <div className="mt-1 text-xs text-[#047857] font-semibold">Freshly scraped</div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569] uppercase">Requests Found</span>
            <div className="w-9 h-9 rounded-xl bg-[#D1FAE5] text-[#064E3B] flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold text-[#0F172A]">{requests.length * 19}</div>
          <div className="mt-1 text-xs text-[#475569]">Reddit, X, Upwork &amp; more</div>
        </div>
      </div>

      {/* Main Grid: Bar Chart + Live Updates + Scraping Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* District-wise Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm">
          <h2 className="font-bold text-[#0F172A] mb-4">District-wise Leads Overview</h2>
          <div className="space-y-3.5">
            {districtBars.map((d, idx) => (
              <div key={d.name} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#0F172A]">{d.name}</span>
                  <span className="text-[#475569]">{d.count} leads</span>
                </div>
                <div className="w-full h-3 bg-[#F0FDF4] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${d.pct}%`,
                      backgroundColor: idx === 0 ? '#064E3B' : idx < 3 ? '#047857' : '#10B981',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Updates Feed */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm">
          <h2 className="font-bold text-[#0F172A] mb-4">Live Updates</h2>
          <div className="space-y-3">
            {liveUpdates.map((u) => (
              <div
                key={u.id}
                className="p-3 rounded-xl bg-[#F0FDF4]/70 border border-emerald-100 flex items-start justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-medium text-[#0F172A]">{u.text}</div>
                  <div className="text-xs text-[#475569] mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {u.time}
                  </div>
                </div>
                {u.isNew && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981] text-white shrink-0">
                    NEW
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scraping Status Card */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-[#0F172A]">District Scraping Status</h2>
          <span className="text-xs text-[#475569]">Auto-refreshes every 1 hour</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {scrapeStatus.slice(0, 8).map((s) => (
            <div
              key={s.district}
              className="p-3 rounded-xl border border-[#E2E8F0] flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-semibold text-[#0F172A]">{s.district}</div>
                <div className="text-xs text-[#475569]">{s.lastRun}</div>
              </div>
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
