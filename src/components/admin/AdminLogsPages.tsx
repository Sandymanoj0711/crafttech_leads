import React, { useState } from 'react';
import { X, AlertTriangle, CheckCircle } from 'lucide-react';
import {
  ActivityLog,
  DownloadRecord,
  DuplicateAlert,
  SavedLead,
  ShareRecord,
} from '../../types';

export const AdminActivityPage: React.FC<{ activity: ActivityLog[] }> = ({ activity }) => {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [selected, setSelected] = useState<ActivityLog | null>(null);

  const filtered = activity.filter((a) => {
    if (actionFilter !== 'All' && a.action !== actionFilter) return false;
    if (
      search &&
      !a.user.toLowerCase().includes(search.toLowerCase()) &&
      !a.item.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Activity Monitor</h1>
          <p className="text-xs text-[#475569]">Full audit trail of every user action.</p>
        </div>
        <div className="flex gap-2 text-xs">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search user or item..."
            className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white"
          />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white"
          >
            <option value="All">All Actions</option>
            {['Login', 'Logout', 'Search', 'Filter', 'View', 'Save', 'Download', 'Share', 'Refresh'].map(
              (act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F0FDF4] border-b border-[#E2E8F0] text-[#475569] uppercase">
              <th className="p-3">Time</th>
              <th className="p-3">User</th>
              <th className="p-3">Action</th>
              <th className="p-3">Item</th>
              <th className="p-3">IP Address</th>
              <th className="p-3">Device</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filtered.map((a) => (
              <tr
                key={a.id}
                onClick={() => setSelected(a)}
                className="hover:bg-[#F0FDF4]/50 cursor-pointer"
              >
                <td className="p-3 text-[#475569]">{a.time}</td>
                <td className="p-3 font-semibold text-[#0F172A]">{a.user}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#064E3B] font-semibold">
                    {a.action}
                  </span>
                </td>
                <td className="p-3 text-[#0F172A]">{a.item}</td>
                <td className="p-3 text-[#475569]">{a.ip}</td>
                <td className="p-3 text-[#475569]">{a.device}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="bg-white w-full max-w-sm h-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#0F172A]">Activity Details</h3>
              <button onClick={() => setSelected(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div><span className="font-bold">User:</span> {selected.user}</div>
              <div><span className="font-bold">Action:</span> {selected.action}</div>
              <div><span className="font-bold">Item:</span> {selected.item}</div>
              <div><span className="font-bold">Filters:</span> {selected.filtersUsed}</div>
              <div><span className="font-bold">IP:</span> {selected.ip}</div>
              <div><span className="font-bold">Device:</span> {selected.device}</div>
              <div><span className="font-bold">Time:</span> {selected.time}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminSavedAllPage: React.FC<{ leads: SavedLead[] }> = ({ leads }) => (
  <div className="space-y-5">
    <div>
      <h1 className="text-xl font-bold text-[#0F172A]">Saved Leads (All Users)</h1>
      <p className="text-xs text-[#475569]">Monitor all saved leads and spot team duplicates.</p>
    </div>
    <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto shadow-sm">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-[#F0FDF4] border-b border-[#E2E8F0] text-[#475569] uppercase">
            <th className="p-3">Lead Name</th>
            <th className="p-3">Type</th>
            <th className="p-3">District</th>
            <th className="p-3">Saved By</th>
            <th className="p-3">Status</th>
            <th className="p-3">Notes</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {leads.map((l) => (
            <tr key={l.id} className="hover:bg-[#F0FDF4]/40">
              <td className="p-3 font-semibold text-[#0F172A]">{l.name}</td>
              <td className="p-3">{l.type}</td>
              <td className="p-3">{l.district}</td>
              <td className="p-3">
                <div className="flex items-center gap-2">
                  <span>{l.savedBy}</span>
                  {l.savedByTeammate && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-[#EF4444]">
                      Duplicate
                    </span>
                  )}
                </div>
              </td>
              <td className="p-3 font-semibold text-[#064E3B]">{l.status}</td>
              <td className="p-3 text-[#475569] max-w-xs truncate">{l.notes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const AdminDuplicateAlertsPage: React.FC<{
  alerts: DuplicateAlert[];
  onMarkReviewed: (id: string) => void;
}> = ({ alerts, onMarkReviewed }) => {
  const [tab, setTab] = useState<'same_user' | 'multi_user'>('same_user');
  const filtered = alerts.filter((a) => a.tab === tab);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">Duplicate Alerts</h1>
        <p className="text-xs text-[#475569]">Review repeated saves by the same or multiple users.</p>
      </div>

      <div className="flex gap-2 text-xs">
        <button
          onClick={() => setTab('same_user')}
          className={`px-4 py-2 rounded-xl font-semibold cursor-pointer ${
            tab === 'same_user' ? 'bg-[#064E3B] text-white' : 'bg-white border border-[#E2E8F0]'
          }`}
        >
          Same user saved multiple times
        </button>
        <button
          onClick={() => setTab('multi_user')}
          className={`px-4 py-2 rounded-xl font-semibold cursor-pointer ${
            tab === 'multi_user' ? 'bg-[#064E3B] text-white' : 'bg-white border border-[#E2E8F0]'
          }`}
        >
          Multiple users saved the same lead
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map((a) => (
          <div
            key={a.id}
            className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
                <span className="font-bold text-sm text-[#0F172A]">{a.leadName}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D1FAE5] text-[#064E3B]">
                  {a.leadType} • {a.district}
                </span>
              </div>
              <div className="text-xs text-[#475569]">
                Users: <span className="font-semibold text-[#0F172A]">{a.usersInvolved.join(', ')}</span> • Count: {a.count} • {a.lastTime}
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              {a.reviewed ? (
                <span className="flex items-center gap-1 text-[#10B981] font-semibold">
                  <CheckCircle className="w-4 h-4" /> Reviewed
                </span>
              ) : (
                <button
                  onClick={() => onMarkReviewed(a.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-semibold cursor-pointer"
                >
                  Mark reviewed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminDownloadsLogPage: React.FC<{ downloads: DownloadRecord[] }> = ({
  downloads,
}) => (
  <div className="space-y-5">
    <div>
      <h1 className="text-xl font-bold text-[#0F172A]">Downloads Log</h1>
      <p className="text-xs text-[#475569]">
        All data exports are logged. Red rows indicate &quot;All data&quot; or unusually large downloads.
      </p>
    </div>
    <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto shadow-sm">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-[#F0FDF4] border-b border-[#E2E8F0] text-[#475569] uppercase">
            <th className="p-3">User</th>
            <th className="p-3">File Name</th>
            <th className="p-3">Format</th>
            <th className="p-3">Scope</th>
            <th className="p-3">Rows</th>
            <th className="p-3">Time</th>
            <th className="p-3">IP</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {downloads.map((d) => (
            <tr
              key={d.id}
              className={d.scope === 'All' || d.flagged ? 'bg-red-50/80' : 'hover:bg-[#F0FDF4]/40'}
            >
              <td className="p-3 font-semibold text-[#0F172A]">{d.user}</td>
              <td className="p-3">{d.fileName}</td>
              <td className="p-3">{d.format}</td>
              <td className="p-3">
                <span
                  className={`px-2 py-0.5 rounded-full font-bold ${
                    d.scope === 'All'
                      ? 'bg-red-100 text-[#EF4444]'
                      : 'bg-[#D1FAE5] text-[#064E3B]'
                  }`}
                >
                  {d.scope}
                </span>
              </td>
              <td className="p-3 font-semibold">{d.rowCount}</td>
              <td className="p-3 text-[#475569]">{d.date}</td>
              <td className="p-3 text-[#475569]">{d.ip}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const AdminSharesLogPage: React.FC<{ shares: ShareRecord[] }> = ({ shares }) => (
  <div className="space-y-5">
    <div>
      <h1 className="text-xl font-bold text-[#0F172A]">Shares Log</h1>
      <p className="text-xs text-[#475569]">Track WhatsApp shares across the team.</p>
    </div>
    <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto shadow-sm">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-[#F0FDF4] border-b border-[#E2E8F0] text-[#475569] uppercase">
            <th className="p-3">User</th>
            <th className="p-3">Item Shared</th>
            <th className="p-3">Type</th>
            <th className="p-3">Channel</th>
            <th className="p-3">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {shares.map((s) => (
            <tr key={s.id} className="hover:bg-[#F0FDF4]/40">
              <td className="p-3 font-semibold text-[#0F172A]">{s.user}</td>
              <td className="p-3">{s.itemShared}</td>
              <td className="p-3">{s.itemType}</td>
              <td className="p-3">
                <span className="px-2 py-0.5 rounded-full bg-[#25D366]/15 text-[#064E3B] font-semibold">
                  {s.channel}
                </span>
              </td>
              <td className="p-3 text-[#475569]">{s.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
