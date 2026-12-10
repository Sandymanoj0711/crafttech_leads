import React, { useState } from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  Building2,
  Globe,
  Bookmark,
  Download,
  ShieldCheck,
  Users,
  Activity,
  FolderKanban,
  FileDown,
  Share2,
  AlertTriangle,
  RefreshCw,
  Settings,
  Search,
  Bell,
  LogOut,
  Menu,
  X,
  Clock,
} from 'lucide-react';
import { Role } from '../types';
import { Logo } from './Logo';

export type NavPage =
  | 'dashboard'
  | 'colleges'
  | 'clients'
  | 'requests'
  | 'saved'
  | 'downloads'
  | 'admin-overview'
  | 'admin-users'
  | 'admin-activity'
  | 'admin-saved'
  | 'admin-downloads'
  | 'admin-shares'
  | 'admin-alerts'
  | 'admin-scraping'
  | 'admin-settings';

interface LayoutProps {
  role: Role;
  userName: string;
  userEmail: string;
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  onLogout: () => void;
  globalSearch: string;
  onGlobalSearch: (q: string) => void;
  isUpdating?: boolean;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  role,
  userName,
  userEmail,
  activePage,
  onNavigate,
  onLogout,
  globalSearch,
  onGlobalSearch,
  isUpdating,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const userNav: { id: NavPage; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'colleges', label: 'Colleges', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'clients', label: 'Clients', icon: <Building2 className="w-4 h-4" /> },
    { id: 'requests', label: 'Website/App Requests', icon: <Globe className="w-4 h-4" /> },
    { id: 'saved', label: 'My Saved Leads', icon: <Bookmark className="w-4 h-4" /> },
    { id: 'downloads', label: 'My Downloads', icon: <Download className="w-4 h-4" /> },
  ];

  const adminNav: { id: NavPage; label: string; icon: React.ReactNode }[] = [
    { id: 'admin-overview', label: 'Admin Overview', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'admin-users', label: 'Users', icon: <Users className="w-4 h-4" /> },
    { id: 'admin-activity', label: 'Activity Monitor', icon: <Activity className="w-4 h-4" /> },
    { id: 'admin-saved', label: 'Saved Leads (All)', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'admin-downloads', label: 'Downloads Log', icon: <FileDown className="w-4 h-4" /> },
    { id: 'admin-shares', label: 'Shares Log', icon: <Share2 className="w-4 h-4" /> },
    { id: 'admin-alerts', label: 'Duplicate Alerts', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'admin-scraping', label: 'Scraping Control', icon: <RefreshCw className="w-4 h-4" /> },
    { id: 'admin-settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleNav = (id: NavPage) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#064E3B] text-white w-64 select-none">
      <div className="p-5 border-b border-emerald-800/70 flex items-center justify-between">
        <Logo light size="md" />
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-emerald-200 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {userNav.map((item) => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#047857] text-white shadow-sm'
                  : 'text-emerald-100/85 hover:bg-[#022C22] hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}

        {role === 'ADMIN' && (
          <>
            <div className="pt-4 pb-2 px-3">
              <div className="border-t border-emerald-800/80 pt-3 text-[11px] font-bold tracking-wider uppercase text-emerald-300/80">
                ADMIN
              </div>
            </div>
            {adminNav.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#047857] text-white shadow-sm'
                      : 'text-emerald-100/85 hover:bg-[#022C22] hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </>
        )}
      </nav>

      <div className="p-4 border-t border-emerald-800/70 text-xs text-emerald-200/80">
        <div className="font-semibold text-white">CraftTech</div>
        <div>Craft • Build • Innovate</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F0FDF4]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Admin Mode Ribbon */}
        {role === 'ADMIN' && activePage.startsWith('admin-') && (
          <div className="bg-[#064E3B] text-emerald-100 text-xs font-medium px-4 py-1.5 flex items-center justify-center gap-2 border-b border-emerald-800">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Admin Mode — Full system monitoring &amp; controls active</span>
          </div>
        )}

        {/* Update in progress banner */}
        {isUpdating && (
          <div className="bg-[#D1FAE5] text-[#064E3B] text-xs font-semibold px-4 py-2 flex items-center justify-center gap-2 border-b border-emerald-200">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Update in progress — Fetching latest Tamil Nadu leads...</span>
          </div>
        )}

        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#475569] hover:bg-[#F0FDF4] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => onGlobalSearch(e.target.value)}
                placeholder="Search colleges, businesses, districts, requests..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E2E8F0] bg-[#F0FDF4]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D1FAE5] text-[#064E3B] text-xs font-semibold">
              <Clock className="w-3.5 h-3.5" />
              Last scraped: 12 min ago
            </div>
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-[#475569] text-xs font-medium">
              Next update in 48 min
            </div>

            <button
              onClick={() => onNavigate(role === 'ADMIN' ? 'admin-alerts' : 'dashboard')}
              className="relative p-2 rounded-xl border border-[#E2E8F0] text-[#475569] hover:bg-[#F0FDF4] cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EF4444]" />
            </button>

            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-[#E2E8F0] hover:bg-[#F0FDF4] cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[#064E3B] text-white flex items-center justify-center text-xs font-bold">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold text-[#0F172A] leading-none">
                    {userName}
                  </div>
                  <div className="text-[10px] font-bold text-[#047857] mt-0.5">
                    {role}
                  </div>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-[#E2E8F0] py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#E2E8F0]">
                    <div className="text-sm font-semibold text-[#0F172A]">{userName}</div>
                    <div className="text-xs text-[#475569]">{userEmail}</div>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D1FAE5] text-[#064E3B]">
                      {role}
                    </span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#EF4444] hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6">{children}</main>

        {/* Footer */}
        <footer className="bg-white border-t border-[#E2E8F0] px-6 py-4 mt-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#475569]">
            <div className="flex items-center gap-3">
              <Logo size="sm" />
              <span className="hidden sm:inline text-[#E2E8F0]">|</span>
              <span className="font-medium text-[#064E3B]">Craft • Build • Innovate</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a href="#website" onClick={(e) => e.preventDefault()} className="hover:text-[#064E3B]">
                Website
              </a>
              <a href="#internships" onClick={(e) => e.preventDefault()} className="hover:text-[#064E3B]">
                Internships
              </a>
              <a href="#workshops" onClick={(e) => e.preventDefault()} className="hover:text-[#064E3B]">
                Workshops
              </a>
              <a href="#hackathons" onClick={(e) => e.preventDefault()} className="hover:text-[#064E3B]">
                Hackathons
              </a>
              <a href="mailto:support@crafttech.in" className="hover:text-[#064E3B]">
                Contact
              </a>
            </div>
            <div>
              support@crafttech.in • © {new Date().getFullYear()} CraftTech
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
