import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  ActivityLog,
  AppUser,
  BusinessClient,
  College,
  DistrictScrapeStatus,
  DownloadRecord,
  DuplicateAlert,
  LeadStatus,
  Role,
  SavedLead,
  ShareRecord,
  ShareableItem,
  SystemSettings,
  WebAppRequest,
} from './types';
import {
  INITIAL_ACTIVITY,
  INITIAL_ALERTS,
  INITIAL_CLIENTS,
  INITIAL_COLLEGES,
  INITIAL_DOWNLOADS,
  INITIAL_REQUESTS,
  INITIAL_SAVED_LEADS,
  INITIAL_SCRAPE_STATUS,
  INITIAL_SETTINGS,
  INITIAL_SHARES,
  INITIAL_USERS,
} from './data/mockData';
import { LoginPage } from './components/LoginPage';
import { Layout, NavPage } from './components/Layout';
import { ConfirmDialog, ExportModal, WhatsAppShareModal } from './components/Modals';
import { UserDashboard } from './components/user/UserDashboard';
import { CollegesPage } from './components/user/CollegesPage';
import { ClientsPage } from './components/user/ClientsPage';
import { RequestsPage } from './components/user/RequestsPage';
import { SavedLeadsPage } from './components/user/SavedLeadsPage';
import { MyDownloadsPage } from './components/user/MyDownloadsPage';
import { AdminOverviewPage } from './components/admin/AdminOverviewPage';
import { AdminUsersPage } from './components/admin/AdminUsersPage';
import {
  AdminActivityPage,
  AdminDownloadsLogPage,
  AdminDuplicateAlertsPage,
  AdminSavedAllPage,
  AdminSharesLogPage,
} from './components/admin/AdminLogsPages';
import {
  AdminScrapingControlPage,
  AdminSettingsPage,
} from './components/admin/AdminControlPages';

export function App() {
  const [auth, setAuth] = useState<{ role: Role; name: string; email: string } | null>(null);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const [colleges] = useState<College[]>(INITIAL_COLLEGES);
  const [clients] = useState<BusinessClient[]>(INITIAL_CLIENTS);
  const [requests] = useState<WebAppRequest[]>(INITIAL_REQUESTS);
  const [savedLeads, setSavedLeads] = useState<SavedLead[]>(INITIAL_SAVED_LEADS);
  const [downloads, setDownloads] = useState<DownloadRecord[]>(INITIAL_DOWNLOADS);
  const [shares, setShares] = useState<ShareRecord[]>(INITIAL_SHARES);
  const [users, setUsers] = useState<AppUser[]>(INITIAL_USERS);
  const [activity, setActivity] = useState<ActivityLog[]>(INITIAL_ACTIVITY);
  const [alerts, setAlerts] = useState<DuplicateAlert[]>(INITIAL_ALERTS);
  const [scrapeStatus, setScrapeStatus] = useState<DistrictScrapeStatus[]>(INITIAL_SCRAPE_STATUS);
  const [settings, setSettings] = useState<SystemSettings>(INITIAL_SETTINGS);

  const [shareItems, setShareItems] = useState<ShareableItem[]>([]);
  const [exportConfig, setExportConfig] = useState<{
    format: 'Excel' | 'PDF';
    scope: 'Filtered' | 'Selected' | 'All';
    count: number;
    summary: string;
  } | null>(null);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const logActivity = (
    action: ActivityLog['action'],
    item: string,
    filtersUsed = '-'
  ) => {
    if (!auth) return;
    setActivity((prev) => [
      {
        id: `act-${Date.now()}`,
        time: 'Just now',
        user: auth.name,
        action,
        item,
        filtersUsed,
        ip: '103.48.198.12',
        device: 'Chrome / Windows 11',
      },
      ...prev,
    ]);
  };

  const handleLogin = (role: Role, email: string) => {
    const name = role === 'ADMIN' ? 'Manoj (Admin)' : 'Ravi Kumar';
    setAuth({ role, name, email });
    setActivePage(role === 'ADMIN' ? 'admin-overview' : 'dashboard');
    showToast(`Signed in as ${name}`);
  };

  const handleLogout = () => {
    logActivity('Logout', 'Session ended');
    setAuth(null);
  };

  const savedIds = useMemo(() => new Set(savedLeads.map((l) => l.itemId)), [savedLeads]);

  const toggleSaveItem = (
    itemId: string,
    name: string,
    phone: string,
    district: string,
    type: 'College' | 'Client' | 'Request'
  ) => {
    if (!auth) return;
    if (savedIds.has(itemId)) {
      setSavedLeads((prev) => prev.filter((l) => l.itemId !== itemId));
      logActivity('Unsave', name);
      showToast('Removed from Saved Leads');
    } else {
      setSavedLeads((prev) => [
        {
          id: `sav-${Date.now()}`,
          itemId,
          name,
          phone,
          district,
          type,
          status: 'New',
          notes: '',
          savedBy: auth.name,
          savedAt: 'Just now',
        },
        ...prev,
      ]);
      logActivity('Save', name);
      showToast('Saved to My Leads');
    }
  };

  const handleConfirmShare = (items: ShareableItem[]) => {
    if (!auth) return;
    const label = items.length === 1 ? items[0].title : `${items.length} selected leads`;
    setShares((prev) => [
      {
        id: `sh-${Date.now()}`,
        user: auth.name,
        itemShared: label,
        itemType: 'College',
        channel: 'WhatsApp',
        time: 'Just now',
      },
      ...prev,
    ]);
    logActivity('Share', label);
    setShareItems([]);
    showToast('Shared – this action is logged.');
  };

  const handleConfirmExport = () => {
    if (!auth || !exportConfig) return;
    const ext = exportConfig.format === 'Excel' ? 'xlsx' : 'pdf';
    const fileName = `CraftLeads_${exportConfig.scope}_${Date.now()}.${ext}`;
    setDownloads((prev) => [
      {
        id: `dl-${Date.now()}`,
        user: auth.name,
        fileName,
        date: 'Just now',
        format: exportConfig.format,
        scope: exportConfig.scope,
        rowCount: exportConfig.count,
        filtersUsed: exportConfig.summary,
        ip: '103.48.198.12',
        flagged: exportConfig.scope === 'All',
      },
      ...prev,
    ]);
    logActivity('Download', fileName, exportConfig.summary);
    showToast(`Exported ${exportConfig.count} rows (${exportConfig.format}) – logged`);
  };

  const handleRefreshDistrict = (district: string) => {
    setIsUpdating(true);
    logActivity('Refresh', `${district} District`);
    setTimeout(() => {
      setIsUpdating(false);
      showToast(`Refreshed ${district} leads`);
    }, 1500);
  };

  const filteredColleges = useMemo(() => {
    if (!globalSearch.trim()) return colleges;
    const q = globalSearch.toLowerCase();
    return colleges.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q)
    );
  }, [colleges, globalSearch]);

  const filteredClients = useMemo(() => {
    if (!globalSearch.trim()) return clients;
    const q = globalSearch.toLowerCase();
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [clients, globalSearch]);

  const filteredRequests = useMemo(() => {
    if (!globalSearch.trim()) return requests;
    const q = globalSearch.toLowerCase();
    return requests.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q)
    );
  }, [requests, globalSearch]);

  if (!auth) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <>
      <Layout
        role={auth.role}
        userName={auth.name}
        userEmail={auth.email}
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={handleLogout}
        globalSearch={globalSearch}
        onGlobalSearch={setGlobalSearch}
        isUpdating={isUpdating}
      >
        {activePage === 'dashboard' && (
          <UserDashboard
            colleges={filteredColleges}
            clients={filteredClients}
            requests={filteredRequests}
            scrapeStatus={scrapeStatus}
            onNavigateColleges={() => setActivePage('colleges')}
          />
        )}

        {activePage === 'colleges' && (
          <CollegesPage
            colleges={filteredColleges}
            savedIds={savedIds}
            onToggleSave={(c) => toggleSaveItem(c.id, c.name, c.phone, c.district, 'College')}
            onShare={setShareItems}
            onOpenExport={(format, scope, count, summary) =>
              setExportConfig({ format, scope, count, summary })
            }
            onRefreshDistrict={handleRefreshDistrict}
            onCopy={(txt) => {
              navigator.clipboard?.writeText(txt);
              showToast('Copied to clipboard');
            }}
          />
        )}

        {activePage === 'clients' && (
          <ClientsPage
            clients={filteredClients}
            savedIds={savedIds}
            onToggleSave={(c) => toggleSaveItem(c.id, c.name, c.phone, c.district, 'Client')}
            onShare={setShareItems}
            onOpenExport={(format, scope, count, summary) =>
              setExportConfig({ format, scope, count, summary })
            }
            onCopy={(txt) => {
              navigator.clipboard?.writeText(txt);
              showToast('Copied to clipboard');
            }}
          />
        )}

        {activePage === 'requests' && (
          <RequestsPage
            requests={filteredRequests}
            savedIds={savedIds}
            onToggleSave={(r) => toggleSaveItem(r.id, r.title, 'N/A', r.district, 'Request')}
            onShare={setShareItems}
          />
        )}

        {activePage === 'saved' && (
          <SavedLeadsPage
            leads={savedLeads}
            onUpdateStatus={(id: string, status: LeadStatus) => {
              setSavedLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
              showToast(`Moved lead to ${status}`);
            }}
            onUpdateNotes={(id: string, notes: string) =>
              setSavedLeads((prev) => prev.map((l) => (l.id === id ? { ...l, notes } : l)))
            }
          />
        )}

        {activePage === 'downloads' && (
          <MyDownloadsPage
            downloads={downloads}
            onRedownload={(d) => showToast(`Re-downloading ${d.fileName}`)}
          />
        )}

        {auth.role === 'ADMIN' && activePage === 'admin-overview' && (
          <AdminOverviewPage
            users={users}
            activity={activity}
            alerts={alerts}
            downloadsCount={downloads.length}
            sharesCount={shares.length}
            savesCount={savedLeads.length}
          />
        )}

        {auth.role === 'ADMIN' && activePage === 'admin-users' && (
          <AdminUsersPage
            users={users}
            activity={activity}
            onCreateUser={(u) => {
              setUsers((prev) => [u, ...prev]);
              showToast(`Created user ${u.name}`);
            }}
            onToggleStatus={(id) => {
              setUsers((prev) =>
                prev.map((u) =>
                  u.id === id
                    ? { ...u, status: u.status === 'Active' ? 'Disabled' : 'Active' }
                    : u
                )
              );
              showToast('Updated user status');
            }}
            onDeleteUser={(id) => setDeleteUserId(id)}
            onCopy={(txt) => {
              navigator.clipboard?.writeText(txt);
              showToast('Credentials copied');
            }}
          />
        )}

        {auth.role === 'ADMIN' && activePage === 'admin-activity' && (
          <AdminActivityPage activity={activity} />
        )}

        {auth.role === 'ADMIN' && activePage === 'admin-saved' && (
          <AdminSavedAllPage leads={savedLeads} />
        )}

        {auth.role === 'ADMIN' && activePage === 'admin-alerts' && (
          <AdminDuplicateAlertsPage
            alerts={alerts}
            onMarkReviewed={(id) => {
              setAlerts((prev) =>
                prev.map((a) => (a.id === id ? { ...a, reviewed: true } : a))
              );
              showToast('Alert marked as reviewed');
            }}
          />
        )}

        {auth.role === 'ADMIN' && activePage === 'admin-downloads' && (
          <AdminDownloadsLogPage downloads={downloads} />
        )}

        {auth.role === 'ADMIN' && activePage === 'admin-shares' && (
          <AdminSharesLogPage shares={shares} />
        )}

        {auth.role === 'ADMIN' && activePage === 'admin-scraping' && (
          <AdminScrapingControlPage
            scrapeStatus={scrapeStatus}
            paused={settings.pauseAllScraping}
            onTogglePauseAll={() => {
              setSettings((s) => ({ ...s, pauseAllScraping: !s.pauseAllScraping }));
              showToast(
                settings.pauseAllScraping ? 'Resumed all scraping' : 'Paused all scraping'
              );
            }}
            onRunNow={(district) => {
              setScrapeStatus((prev) =>
                prev.map((s) =>
                  s.district === district ? { ...s, status: 'Running', lastRun: 'Just now' } : s
                )
              );
              handleRefreshDistrict(district);
            }}
          />
        )}

        {auth.role === 'ADMIN' && activePage === 'admin-settings' && (
          <AdminSettingsPage
            settings={settings}
            onSave={(next) => {
              setSettings(next);
              showToast('System settings saved');
            }}
          />
        )}
      </Layout>

      {/* Modals */}
      <WhatsAppShareModal
        items={shareItems}
        onClose={() => setShareItems([])}
        onConfirmShare={handleConfirmShare}
      />

      {exportConfig && (
        <ExportModal
          isOpen={true}
          onClose={() => setExportConfig(null)}
          rowCount={exportConfig.count}
          filtersSummary={exportConfig.summary}
          format={exportConfig.format}
          scope={exportConfig.scope}
          onConfirm={handleConfirmExport}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteUserId)}
        title="Delete User?"
        message="This action cannot be undone. The user will immediately lose access to CraftLeads."
        confirmLabel="Delete"
        onCancel={() => setDeleteUserId(null)}
        onConfirm={() => {
          if (deleteUserId) {
            setUsers((prev) => prev.filter((u) => u.id !== deleteUserId));
            showToast('User deleted');
          }
        }}
      />

      {/* Emerald Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-[#064E3B] text-white text-xs font-semibold shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}

export default App;
