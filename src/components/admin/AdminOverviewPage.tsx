import React from 'react';
import {
  Users,
  UserCheck,
  Bookmark,
  Download,
  Share2,
  AlertTriangle,
} from 'lucide-react';
import { ActivityLog, AppUser, DuplicateAlert } from '../../types';

interface AdminOverviewPageProps {
  users: AppUser[];
  activity: ActivityLog[];
  alerts: DuplicateAlert[];
  downloadsCount: number;
  sharesCount: number;
  savesCount: number;
}

export const AdminOverviewPage: React.FC<AdminOverviewPageProps> = ({
  users,
  activity,
  alerts,
  downloadsCount,
  sharesCount,
  savesCount,
}) => {
  const activeAlerts = alerts.filter((a) => !a.reviewed);
  const hourlyBars = [18, 32, 45, 29, 64, 52, 78, 41];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Admin Overview</h1>
        <p className="text-sm text-[#475569]">
          Real-time team activity, downloads, shares, and duplicate alerts.
        </p>
      </div>

      {/* 6 Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4">
          <div className="flex items-center justify-between text-xs text-[#475569] font-semibold">
            Total Users <Users className="w-4 h-4 text-[#064E3B]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F172A]">{users.length}</div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4">
          <div className="flex items-center justify-between text-xs text-[#475569] font-semibold">
            Active Today <UserCheck className="w-4 h-4 text-[#10B981]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F172A]">
            {users.filter((u) => u.status === 'Active').length}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4">
          <div className="flex items-center justify-between text-xs text-[#475569] font-semibold">
            Saves Today <Bookmark className="w-4 h-4 text-[#047857]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F172A]">{savesCount}</div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4">
          <div className="flex items-center justify-between text-xs text-[#475569] font-semibold">
            Downloads Today <Download className="w-4 h-4 text-[#3B82F6]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F172A]">{downloadsCount}</div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4">
          <div className="flex items-center justify-between text-xs text-[#475569] font-semibold">
            Shares Today <Share2 className="w-4 h-4 text-[#25D366]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F172A]">{sharesCount}</div>
        </div>

        <div className="bg-red-50 rounded-xl border border-red-200 p-4">
          <div className="flex items-center justify-between text-xs text-[#EF4444] font-bold">
            Alerts <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#EF4444]">{activeAlerts.length}</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h2 className="font-bold text-sm text-[#0F172A] mb-4">Activity by Hour</h2>
          <div className="flex items-end gap-2 h-36 pt-4">
            {hourlyBars.map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md bg-[#047857]"
                  style={{ height: `${val}%` }}
                />
                <span className="text-[10px] text-[#475569]">{9 + i}h</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h2 className="font-bold text-sm text-[#0F172A] mb-4">Top Active Users</h2>
          <div className="space-y-3">
            {[
              { name: 'Ravi Kumar', actions: 42, pct: 85 },
              { name: 'Priya S', actions: 31, pct: 62 },
              { name: 'Manoj (Admin)', actions: 19, pct: 38 },
            ].map((u) => (
              <div key={u.name} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#0F172A]">{u.name}</span>
                  <span className="text-[#475569]">{u.actions} actions</span>
                </div>
                <div className="h-2.5 bg-[#F0FDF4] rounded-full overflow-hidden">
                  <div className="h-full bg-[#064E3B] rounded-full" style={{ width: `${u.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h2 className="font-bold text-sm text-[#0F172A] mb-4">Saves vs Downloads (7 Days)</h2>
          <div className="space-y-2.5 text-xs">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, idx) => (
              <div key={day} className="flex items-center gap-2">
                <span className="w-8 text-[#475569]">{day}</span>
                <div className="flex-1 flex gap-1 h-3">
                  <div
                    className="bg-[#10B981] rounded-full"
                    style={{ width: `${55 + idx * 7}%` }}
                    title="Saves"
                  />
                  <div
                    className="bg-[#3B82F6] rounded-full"
                    style={{ width: `${20 + idx * 3}%` }}
                    title="Downloads"
                  />
                </div>
              </div>
            ))}
            <div className="flex gap-4 pt-2 text-[11px] text-[#475569]">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" /> Saves
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" /> Downloads
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <h2 className="font-bold text-sm text-[#0F172A] mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {activity.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-center justify-between text-xs border-b border-[#E2E8F0] pb-2.5 last:border-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#D1FAE5] text-[#064E3B] font-bold flex items-center justify-center">
                    {a.user.charAt(0)}
                  </div>
                  <div>
                    <span className="font-semibold text-[#0F172A]">{a.user}</span>{' '}
                    <span className="text-[#475569]">{a.action.toLowerCase()}</span>{' '}
                    <span className="font-medium text-[#064E3B]">{a.item}</span>
                  </div>
                </div>
                <span className="text-[#475569]">{a.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-red-200 p-5">
          <h2 className="font-bold text-sm text-[#EF4444] mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Active Alerts
          </h2>
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[#0F172A]">
              <span className="font-bold">Ravi Kumar</span> saved the same college 3 times (Thiagarajar College of Engineering)
            </div>
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[#0F172A]">
              <span className="font-bold">Priya S</span> downloaded all data 5 times today
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
