import React, { useState } from 'react';
import { RefreshCw, PauseCircle, PlayCircle, AlertCircle, Save } from 'lucide-react';
import { DistrictScrapeStatus, SystemSettings } from '../../types';

export const AdminScrapingControlPage: React.FC<{
  scrapeStatus: DistrictScrapeStatus[];
  paused: boolean;
  onTogglePauseAll: () => void;
  onRunNow: (district: string) => void;
}> = ({ scrapeStatus, paused, onTogglePauseAll, onRunNow }) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Scraping Control (38 Districts)</h1>
          <p className="text-xs text-[#475569]">
            Monitor hourly district scrapers, trigger manual runs, or pause all scraping.
          </p>
        </div>
        <button
          onClick={onTogglePauseAll}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto ${
            paused
              ? 'bg-[#10B981] text-white'
              : 'bg-[#EF4444] text-white'
          }`}
        >
          {paused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
          {paused ? 'Resume All Scraping' : 'Pause All Scraping'}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F0FDF4] border-b border-[#E2E8F0] text-[#475569] uppercase">
              <th className="p-3">District</th>
              <th className="p-3">Last Run</th>
              <th className="p-3">Next Run</th>
              <th className="p-3">New Items</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {scrapeStatus.map((s) => (
              <tr key={s.district} className="hover:bg-[#F0FDF4]/40">
                <td className="p-3 font-semibold text-[#0F172A]">{s.district}</td>
                <td className="p-3 text-[#475569]">{s.lastRun}</td>
                <td className="p-3 text-[#475569]">{s.nextRun}</td>
                <td className="p-3 font-semibold text-[#047857]">+{s.newItemsFound}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      s.status === 'Success'
                        ? 'bg-emerald-100 text-emerald-800'
                        : s.status === 'Running'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-red-100 text-[#EF4444]'
                    }`}
                  >
                    {s.status}
                  </span>
                  {s.errorMessage && (
                    <div className="text-[11px] text-[#EF4444] mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {s.errorMessage}
                    </div>
                  )}
                </td>
                <td className="p-3">
                  <button
                    onClick={() => onRunNow(s.district)}
                    className="px-3 py-1.5 rounded-lg bg-[#064E3B] hover:bg-[#022C22] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Run now
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminSettingsPage: React.FC<{
  settings: SystemSettings;
  onSave: (s: SystemSettings) => void;
}> = ({ settings, onSave }) => {
  const [form, setForm] = useState<SystemSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">System Settings</h1>
        <p className="text-xs text-[#475569]">Configure scraping intervals, security, and alert thresholds.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4 text-xs"
      >
        <div>
          <label className="block font-bold text-[#0F172A] mb-1">
            Update Interval (minutes)
          </label>
          <input
            type="number"
            value={form.updateIntervalMinutes}
            onChange={(e) =>
              setForm({ ...form, updateIntervalMinutes: Number(e.target.value) })
            }
            className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="block font-bold text-[#0F172A] mb-1">
            Session Timeout (minutes)
          </label>
          <input
            type="number"
            value={form.sessionTimeoutMinutes}
            onChange={(e) =>
              setForm({ ...form, sessionTimeoutMinutes: Number(e.target.value) })
            }
            className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="block font-bold text-[#0F172A] mb-1">
            Max Downloads per User per Day
          </label>
          <input
            type="number"
            value={form.maxDownloadsPerDay}
            onChange={(e) =>
              setForm({ ...form, maxDownloadsPerDay: Number(e.target.value) })
            }
            className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="block font-bold text-[#0F172A] mb-1">
            Allowed Login Attempts
          </label>
          <input
            type="number"
            value={form.allowedLoginAttempts}
            onChange={(e) =>
              setForm({ ...form, allowedLoginAttempts: Number(e.target.value) })
            }
            className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="block font-bold text-[#0F172A] mb-1">
            Duplicate Alert Threshold
          </label>
          <input
            type="number"
            value={form.duplicateAlertThreshold}
            onChange={(e) =>
              setForm({ ...form, duplicateAlertThreshold: Number(e.target.value) })
            }
            className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0]"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white font-semibold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </form>
    </div>
  );
};
