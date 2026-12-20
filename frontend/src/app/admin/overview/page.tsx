'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  GraduationCap,
  Building2,
  Radar,
  Users,
  RefreshCw,
  LogOut,
  Search,
  Phone,
  Globe,
  MapPin,
  Star,
  MessageCircle,
  AlertCircle,
  UserPlus,
  Bookmark,
  Sparkles,
  Moon,
  Sun,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

type Tab = 'overview' | 'colleges' | 'businesses' | 'favorites' | 'scraping' | 'users';
type WebsiteFilter = 'all' | 'no_website' | 'has_website';

const ALL_38_TN_DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri',
  'Dindigul', 'Erode', 'Kallakurichi', 'Kancheepuram', 'Kanyakumari', 'Karur',
  'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris',
  'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga',
  'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
  'Tirupattur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore',
  'Viluppuram', 'Virudhunagar',
];

const US_CITIES = [
  'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX',
  'Austin, TX', 'San Francisco, CA', 'Seattle, WA', 'Miami, FL',
  'Boston, MA', 'Dallas, TX', 'Atlanta, GA', 'Denver, CO',
];
type RegionKey = 'tn' | 'us' | 'py' | 'kl' | 'kk' | 'an' | 'sg' | 'my' | 'lk' | 'ae' | 'in_metro';

const PONDICHERRY_CITIES = ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'];
const KERALA_DISTRICTS = [
  'Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam',
  'Kannur', 'Alappuzha', 'Palakkad', 'Malappuram', 'Kottayam',
  'Kasaragod', 'Pathanamthitta', 'Idukki', 'Wayanad',
];
const KANYAKUMARI_TOWNS = ['Kanyakumari', 'Nagercoil', 'Marthandam', 'Colachel', 'Kuzhithurai'];
const ANDAMAN_CITIES = ['Port Blair', 'Havelock Island', 'Neil Island', 'Diglipur', 'Car Nicobar'];
const SINGAPORE_AREAS = ['Singapore', 'Little India, Singapore', 'Jurong East, Singapore'];
const MALAYSIA_CITIES = ['Kuala Lumpur', 'Penang', 'Johor Bahru', 'Ipoh', 'Klang', 'Seremban'];
const SRILANKA_CITIES = ['Jaffna', 'Trincomalee', 'Batticaloa', 'Vavuniya', 'Mannar', 'Kilinochchi'];
const UAE_CITIES = ['Dubai', 'Abu Dhabi', 'Sharjah'];
const METRO_HUBS = ['Bengaluru', 'Mumbai'];

const US_CITY_SET = new Set(US_CITIES.map((c) => c.toLowerCase()));
const PY_SET = new Set(PONDICHERRY_CITIES.map((c) => c.toLowerCase()));
const KL_SET = new Set(KERALA_DISTRICTS.map((c) => c.toLowerCase()));
const KK_SET = new Set(KANYAKUMARI_TOWNS.map((c) => c.toLowerCase()));
const AN_SET = new Set(ANDAMAN_CITIES.map((c) => c.toLowerCase()));
const SG_SET = new Set(SINGAPORE_AREAS.map((c) => c.toLowerCase()));
const MY_SET = new Set(MALAYSIA_CITIES.map((c) => c.toLowerCase()));
const LK_SET = new Set(SRILANKA_CITIES.map((c) => c.toLowerCase()));
const AE_SET = new Set(UAE_CITIES.map((c) => c.toLowerCase()));
const METRO_SET = new Set(METRO_HUBS.map((c) => c.toLowerCase()));

const getLeadRegion = (item: any): RegionKey => {
  const d = (item?.district || '').trim().toLowerCase();
  const addr = (item?.address || '').trim().toLowerCase();

  // Prefer actual physical address country/state so mismatched API results never leak across regions
  if (addr) {
    if (addr.includes('singapore')) return 'sg';
    if (addr.includes('malaysia')) return 'my';
    if (addr.includes('sri lanka')) return 'lk';
    if (addr.includes('united arab emirates') || addr.includes('dubai') || addr.includes('abu dhabi') || addr.includes('sharjah')) return 'ae';
    if (addr.includes('united states') || addr.endsWith(', usa') || addr.includes(', usa ')) return 'us';
    if (addr.includes('puducherry') || addr.includes('pondicherry') || addr.includes('karaikal') || addr.includes('yanam')) return 'py';
    if (addr.includes('kerala')) return 'kl';
    if (addr.includes('andaman') || addr.includes('nicobar')) return 'an';
    if (addr.includes('kanyakumari') || addr.includes('kanniyakumari') || addr.includes('nagercoil')) return 'kk';
    if (addr.includes('bengaluru') || addr.includes('bangalore') || addr.includes('mumbai')) return 'in_metro';
    if (addr.includes('tamil nadu') || addr.endsWith(', india') || addr.includes(', india ')) return 'tn';
  }

  if (US_CITY_SET.has(d)) return 'us';
  if (SG_SET.has(d)) return 'sg';
  if (MY_SET.has(d)) return 'my';
  if (LK_SET.has(d)) return 'lk';
  if (AE_SET.has(d)) return 'ae';
  if (METRO_SET.has(d)) return 'in_metro';
  if (PY_SET.has(d)) return 'py';
  if (KL_SET.has(d)) return 'kl';
  if (KK_SET.has(d)) return 'kk';
  if (AN_SET.has(d)) return 'an';
  return 'tn';
};

const REGION_META: Record<RegionKey, { label: string; crm: string; defaultDistrict: string; list: string[] }> = {
  tn: { label: '🇮🇳 Tamil Nadu', crm: 'Tamil Nadu CRM', defaultDistrict: 'Chennai', list: ALL_38_TN_DISTRICTS },
  us: { label: '🇺🇸 USA', crm: 'USA CRM', defaultDistrict: 'New York, NY', list: US_CITIES },
  py: { label: '🏖️ Pondicherry', crm: 'Pondicherry CRM', defaultDistrict: 'Puducherry', list: PONDICHERRY_CITIES },
  kl: { label: '🌴 Kerala', crm: 'Kerala CRM', defaultDistrict: 'Kochi', list: KERALA_DISTRICTS },
  kk: { label: '🌊 Kanyakumari', crm: 'Kanyakumari CRM', defaultDistrict: 'Kanyakumari', list: KANYAKUMARI_TOWNS },
  an: { label: '🏝️ Andaman', crm: 'Andaman & Nicobar CRM', defaultDistrict: 'Port Blair', list: ANDAMAN_CITIES },
  sg: { label: '🇸🇬 Singapore', crm: 'Singapore CRM', defaultDistrict: 'Singapore', list: SINGAPORE_AREAS },
  my: { label: '🇲🇾 Malaysia', crm: 'Malaysia CRM', defaultDistrict: 'Kuala Lumpur', list: MALAYSIA_CITIES },
  lk: { label: '🇱🇰 Sri Lanka', crm: 'Sri Lanka CRM', defaultDistrict: 'Jaffna', list: SRILANKA_CITIES },
  ae: { label: '🇦🇪 UAE', crm: 'UAE CRM', defaultDistrict: 'Dubai', list: UAE_CITIES },
  in_metro: { label: '🏙️ BLR/MUM', crm: 'Bengaluru & Mumbai CRM', defaultDistrict: 'Bengaluru', list: METRO_HUBS },
};

const normalizeDistrictName = (d?: string) => {
  const s = (d || '').trim().replace(/,\s*([a-zA-Z]{2})$/, (_, st) => `, ${st.toUpperCase()}`);
  const low = s.toLowerCase();
  if (!s || low === 'all-regions') return '';
  if (low === 'kanchipuram' || low === 'kancheepuram') return 'Kancheepuram';
  if (low === 'thirupattur' || low === 'tirupathur' || low === 'tirupattur') return 'Tirupattur';
  if (low === 'trichy') return 'Tiruchirappalli';
  if (low === 'ooty') return 'Nilgiris';
  return s;
};

export default function AdminOverviewPage() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [region, setRegion] = useState<RegionKey>('tn');
  const [tab, setTab] = useState<Tab>('overview');
  const [colleges, setColleges] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [scrapeRuns, setScrapeRuns] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [district, setDistrict] = useState('Chennai');
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalExpected, setTotalExpected] = useState<number | null>(null);
  const [scrapingBusy, setScrapingBusy] = useState(false);
  const [scrapeElapsed, setScrapeElapsed] = useState(0);
  const [safeCooldown, setSafeCooldown] = useState(0);
  const [tnProgress, setTnProgress] = useState<any>(null);
  const [scrapeQueue, setScrapeQueue] = useState<{ id: string; district: string; target: 'all' | 'college' | 'business' }[]>([]);
  const [savedColleges, setSavedColleges] = useState<any[]>([]);
  const [savedBusinesses, setSavedBusinesses] = useState<any[]>([]);
  const [teamFavourites, setTeamFavourites] = useState<any[]>([]);
  const [favUserFilter, setFavUserFilter] = useState('all');

  // Create user state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'user' | 'admin'>('user');
  const [creatingUser, setCreatingUser] = useState(false);

  // Shared filter state
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [websiteFilter, setWebsiteFilter] = useState<WebsiteFilter>('all');
  const [hasPhoneOnly, setHasPhoneOnly] = useState(false);
  const [hasEmailOnly, setHasEmailOnly] = useState(false);
  const [selectedLead, setSelectedLead] = useState<{ item: any; kind: 'college' | 'business' } | null>(null);
  const [onlyNew, setOnlyNew] = useState(false);
  const [onlyNoted, setOnlyNoted] = useState(false);
  const [crmStatusFilter, setCrmStatusFilter] = useState('all');
  const [leadMeta, setLeadMeta] = useState<Record<string, { status?: string; note?: string }>>({});
  const [visibleCount, setVisibleCount] = useState(24);

  const getLeadKey = (item: any, kind: 'college' | 'business') =>
    `${kind}:${item.id || item.source_id || item.name}`;

  const updateLeadMeta = (
    key: string,
    patch: { status?: string; note?: string },
    item?: any,
    kind?: 'college' | 'business'
  ) => {
    setLeadMeta((prev) => {
      const merged = { ...(prev[key] || {}), ...patch };
      const next = { ...prev, [key]: merged };
      try { localStorage.setItem('craftleads_lead_meta', JSON.stringify(next)); } catch { }
      if (item?.id && kind) {
        apiFetch('/saved', {
          method: 'POST',
          body: JSON.stringify({
            lead_type: kind,
            lead_id: item.id,
            status: merged.status || 'Not Contacted',
            notes: merged.note || null,
          }),
        }).catch(() => {});
      }
      return next;
    });
  };

  const isRecentLead = (item: any) => {
    if (item.is_new) return true;
    if (!item.first_seen_at) return false;
    return Date.now() - new Date(item.first_seen_at).getTime() <= 24 * 60 * 60 * 1000;
  };

  const resetFilters = () => {
    setSearch('');
    setDistrictFilter('all');
    setCategoryFilter([]);
    setWebsiteFilter('all');
    setHasPhoneOnly(false);
    setHasEmailOnly(false);
    setOnlyNew(false);
    setOnlyNoted(false);
    setCrmStatusFilter('all');
    setVisibleCount(24);
  };

  const fetchAllPages = async (basePath: string, onProgress?: (items: any[]) => void) => {
    const all: any[] = [];
    for (let page = 1; page <= 20; page++) {
      let res: any = null;
      let succeeded = false;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          res = await apiFetch<any>(`${basePath}?page=${page}&page_size=2000`);
          succeeded = true;
          break;
        } catch {
          if (attempt < 2) {
            await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
          }
        }
      }
      if (!succeeded || !res) {
        break;
      }
      const items = Array.isArray(res) ? res : Array.isArray(res?.items) ? res.items : [];
      if (typeof res?.total === 'number' && res.total > 0) {
        setTotalExpected((prev) => (prev === null ? res.total : Math.max(prev, res.total)));
      }
      all.push(...items);
      if (onProgress && all.length > 0) {
        onProgress([...all]);
      }
      if (items.length < 200 || (typeof res?.total === 'number' && all.length >= res.total)) {
        break;
      }
    }
    return all;
  };

  useEffect(() => {
    if (!loading) {
      setElapsedSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const loadData = async (showFeedback = false) => {
    if (!showFeedback) {
      try {
        const cachedC = localStorage.getItem('craftleads_cache_colleges');
        const cachedB = localStorage.getItem('craftleads_cache_businesses');
        if (cachedC && cachedB) {
          const parsedC = JSON.parse(cachedC);
          const parsedB = JSON.parse(cachedB);
          if (Array.isArray(parsedC) && parsedC.length > 0 && Array.isArray(parsedB) && parsedB.length > 0) {
            setColleges(parsedC);
            setBusinesses(parsedB);
            setLoading(false);
            // Silent background refresh without resetting visible 3000+ leads
            Promise.all([
              fetchAllPages('/colleges').catch(() => []),
              fetchAllPages('/businesses').catch(() => []),
            ]).then(([cList, bList]) => {
              if (cList.length > 0) {
                setColleges(cList);
                try { localStorage.setItem('craftleads_cache_colleges', JSON.stringify(cList)); } catch { }
              }
              if (bList.length > 0) {
                setBusinesses(bList);
                try { localStorage.setItem('craftleads_cache_businesses', JSON.stringify(bList)); } catch { }
              }
            });
            return;
          }
        }
      } catch {
        // Ignore invalid cache and proceed to fetch
      }
    }
    setLoading(true);
    try {
      // Progressive page loading: UI updates immediately after page 1 (~1s)
      const [cList, bList] = await Promise.all([
        fetchAllPages('/colleges', colleges.length === 0 ? (items) => setColleges(items) : undefined).catch(() => colleges),
        fetchAllPages('/businesses', businesses.length === 0 ? (items) => setBusinesses(items) : undefined).catch(() => businesses),
      ]);
      if (cList.length > 0) {
        setColleges(cList);
        try { localStorage.setItem('craftleads_cache_colleges', JSON.stringify(cList)); } catch { }
      }
      if (bList.length > 0) {
        setBusinesses(bList);
        try { localStorage.setItem('craftleads_cache_businesses', JSON.stringify(bList)); } catch { }
      }
      setLoading(false);

      const [s, p] = await Promise.all([
        apiFetch<any>('/admin/scraping').catch(() => null),
        apiFetch<any>('/admin/scraping/progress').catch(() => null),
      ]);
      if (s) setScrapeRuns(Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : []);
      if (p) setTnProgress(p);

      const [u, f] = await Promise.all([
        apiFetch<any>('/admin/users').catch(() => null),
        apiFetch<any>('/saved/admin/all').catch(() => null),
      ]);
      if (u) setUsers(Array.isArray(u) ? u : Array.isArray(u?.items) ? u.items : []);
      if (f) setTeamFavourites(Array.isArray(f) ? f : []);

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
    try {
      const cachedC = localStorage.getItem('craftleads_cache_colleges');
      const cachedB = localStorage.getItem('craftleads_cache_businesses');
      if (cachedC) setColleges(JSON.parse(cachedC));
      if (cachedB) setBusinesses(JSON.parse(cachedB));
      if (cachedC || cachedB) setLoading(false);
      const sc = localStorage.getItem('craftleads_saved_colleges');
      const sb = localStorage.getItem('craftleads_saved_businesses');
      const lm = localStorage.getItem('craftleads_lead_meta');
      if (sc) setSavedColleges(JSON.parse(sc));
      if (sb) setSavedBusinesses(JSON.parse(sb));
      if (lm) setLeadMeta(JSON.parse(lm));
    } catch { }
    loadData();
  }, [router]);

  // Auto-refresh scrape status every 4s while any district or full-TN job is running + live 1s timer
  useEffect(() => {
    const hasRunning =
      scrapeRuns.some((r) => r.status === 'running') || tnProgress?.status === 'running';
    if (!hasRunning) {
      setScrapeElapsed(0);
      return;
    }
    const tick = setInterval(() => {
      if (tnProgress?.started_at) {
        const diff = Math.max(
          0,
          Math.floor((Date.now() - new Date(tnProgress.started_at).getTime()) / 1000)
        );
        setScrapeElapsed(diff);
      } else {
        setScrapeElapsed((s) => s + 1);
      }
    }, 1000);
    const timer = setInterval(async () => {
      const [s, p] = await Promise.all([
        apiFetch<any>('/admin/scraping').catch(() => []),
        apiFetch<any>('/admin/scraping/progress').catch(() => null),
      ]);
      const sList = Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : [];
      setScrapeRuns(sList);
      if (p) setTnProgress(p);
      if (!sList.some((r: any) => r.status === 'running') && p?.status !== 'running') {
        loadData(true);
      }
    }, 10000);
    return () => {
      clearInterval(tick);
      clearInterval(timer);
    };
  }, [scrapeRuns, tnProgress?.status, tnProgress?.started_at]);

  // Safe scrape cooldown countdown (1s tick)
  useEffect(() => {
    if (safeCooldown <= 0) return;
    const t = setInterval(() => setSafeCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [safeCooldown]);

  const startDistrictScrapeNow = async (dist: string, target: 'all' | 'college' | 'business') => {
    setStatusMsg(`Starting ${target} scrape for ${dist}...`);
    setScrapingBusy(true);
    setSafeCooldown(60);
    try {
      const res = await apiFetch<{ message: string }>(
        `/admin/scraping/${encodeURIComponent(dist)}/run?target=${target}`,
        { method: 'POST' }
      );
      setStatusMsg(res.message || `Started live ${target} scrape for ${dist}`);
      const s = await apiFetch<any>('/admin/scraping').catch(() => []);
      setScrapeRuns(Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : []);
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to start scrape');
    } finally {
      setScrapingBusy(false);
    }
  };

  const handleRunScrape = async (target: 'all' | 'college' | 'business' = 'all') => {
    const anyRunning =
      scrapeRuns.some((r) => r.status === 'running') || tnProgress?.status === 'running';
    if (anyRunning) {
      const item = { id: `${Date.now()}-${Math.random()}`, district: district.trim() || 'Chennai', target };
      setScrapeQueue((prev) => [...prev, item]);
      setStatusMsg(`Added ${item.district} (${target}) to scrape queue.`);
      return;
    }
    await startDistrictScrapeNow(district.trim() || 'Chennai', target);
  };

  const handleCancelActiveScrape = async () => {
    try {
      const res = await apiFetch<{ message: string }>('/admin/scraping/cancel', { method: 'POST' });
      setStatusMsg(res.message || 'Cancelled active scrape.');
      const [s, p] = await Promise.all([
        apiFetch<any>('/admin/scraping').catch(() => []),
        apiFetch<any>('/admin/scraping/progress').catch(() => null),
      ]);
      setScrapeRuns(Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : []);
      if (p) setTnProgress(p);
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to cancel scrape');
    }
  };

  // Automatically start next queued scrape when nothing is running
  useEffect(() => {
    const anyRunning =
      scrapeRuns.some((r) => r.status === 'running') || tnProgress?.status === 'running';
    if (!anyRunning && scrapeQueue.length > 0 && !scrapingBusy) {
      const [next, ...rest] = scrapeQueue;
      setScrapeQueue(rest);
      startDistrictScrapeNow(next.district, next.target);
    }
  }, [scrapeRuns, tnProgress?.status, scrapeQueue, scrapingBusy]);

  const handleRunAll38TN = async (target: 'all' | 'college' | 'business' = 'all') => {
    setStatusMsg('Starting full 38-district Tamil Nadu scrape in background...');
    setScrapingBusy(true);
    try {
      const res = await apiFetch<{ message: string }>(`/admin/scraping/all-tn/run?target=${target}`, {
        method: 'POST',
      });
      setStatusMsg(res.message || 'Started full 38-district Tamil Nadu scrape.');
      const p = await apiFetch<any>('/admin/scraping/progress').catch(() => null);
      if (p) setTnProgress(p);
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to start full TN scrape');
    } finally {
      setScrapingBusy(false);
    }
  };

  const formatHMS = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  };

  const exportFilteredExcel = () => {
    const headers = ['Name', 'Category', 'District', 'Phone', 'Website', 'Address'];
    const rowsHtml = filteredList
      .map(
        (item) =>
          `<tr><td>${item.name || ''}</td><td>${item.category || item.college_type || ''}</td><td>${item.district || ''}</td><td>${item.phone || ''}</td><td>${item.website || ''}</td><td>${item.address || ''}</td></tr>`
      )
      .join('');
    const html = `<table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
    const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `craftleads_${tab}_${new Date().toISOString().slice(0, 10)}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportFilteredPDF = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    const rowsHtml = filteredList
      .map(
        (item) =>
          `<tr><td>${item.name || ''}</td><td>${item.category || item.college_type || ''}</td><td>${item.district || ''}</td><td>${item.phone || ''}</td><td>${item.website || 'No Website'}</td></tr>`
      )
      .join('');
    win.document.write(`
      <html><head><title>CraftLeads ${tab} Report</title>
      <style>body{font-family:Arial,sans-serif;padding:20px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left}th{background:#064E3B;color:#fff}</style>
      </head><body>
      <h2>CraftLeads — ${tab.toUpperCase()} (${filteredList.length} records)</h2>
      <p>District: ${districtFilter} | Date: ${new Date().toLocaleString()}</p>
      <table><thead><tr><th>Name</th><th>Category</th><th>District</th><th>Phone</th><th>Website</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      <script>window.onload=function(){window.print()}</script></body></html>
    `);
    win.document.close();
  };

  const exportFilteredCSV = () => {
    const headers = ['Name', 'Category', 'District', 'Phone', 'Website', 'Address'];
    const rows = filteredList.map((item) => [
      `"${String(item.name || '').replace(/"/g, '""')}"`,
      `"${String(item.category || item.college_type || '').replace(/"/g, '""')}"`,
      `"${String(item.district || '').replace(/"/g, '""')}"`,
      `"${String(item.phone || '').replace(/"/g, '""')}"`,
      `"${String(item.website || '').replace(/"/g, '""')}"`,
      `"${String(item.address || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `craftleads_${tab}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRunAllDistricts = async (target: 'all' | 'college' | 'business' = 'all') => {
    setStatusMsg('Starting live scrape for 10 major Tamil Nadu districts...');
    setScrapingBusy(true);
    try {
      const res = await apiFetch<{ message: string }>(`/admin/scraping/all/run?target=${target}`, {
        method: 'POST',
      });
      setStatusMsg(res.message || 'Started live scrape for major Tamil Nadu districts.');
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

  const handleToggleBlockUser = async (user: any) => {
    const nextActive = !user.is_active;
    try {
      await apiFetch(`/admin/users/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_active: nextActive }),
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_active: nextActive } : u))
      );
      setStatusMsg(
        nextActive
          ? `Unblocked "${user.name}" (${user.email}).`
          : `Blocked "${user.name}" (${user.email}). They can no longer log in and will be logged out automatically.`
      );
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to update user status');
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' }).catch(() => { });
    } finally {
      localStorage.removeItem('craftleads_access_token');
      sessionStorage.clear();
      document.cookie = 'craftleads_token=; path=/; max-age=0';
      document.cookie = 'craftleads_role=; path=/; max-age=0';
      window.location.href = '/login';
    }
  };

  const regionColleges = useMemo(
    () => colleges.filter((c) => getLeadRegion(c) === region),
    [colleges, region]
  );
  const regionBusinesses = useMemo(
    () => businesses.filter((b) => getLeadRegion(b) === region),
    [businesses, region]
  );

  const activeList = tab === 'colleges' ? regionColleges : regionBusinesses;

  const districtCounts = useMemo(() => {
    const map = new Map<string, number>();
    activeList.forEach((item) => {
      const d = normalizeDistrictName(item.district);
      if (d) map.set(d, (map.get(d) || 0) + 1);
    });
    return map;
  }, [activeList]);

  const districtOptions = useMemo(() => {
    const base = REGION_META[region].list;
    const set = new Set<string>(base);
    activeList.forEach((item) => {
      const d = normalizeDistrictName(item.district);
      if (d) set.add(d);
    });
    return Array.from(set).sort();
  }, [activeList, region]);

  const districtScopedList = useMemo(
    () =>
      districtFilter === 'all'
        ? activeList
        : activeList.filter((item) => normalizeDistrictName(item.district) === districtFilter),
    [activeList, districtFilter]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    districtScopedList.forEach((item) => {
      const cat = item.category || item.college_type || item.business_size;
      if (cat) map.set(cat, (map.get(cat) || 0) + 1);
    });
    return map;
  }, [districtScopedList]);

  const categoryOptions = useMemo(() => {
    return Array.from(categoryCounts.keys()).sort();
  }, [categoryCounts]);

  const websiteCounts = useMemo(() => {
    const base =
      categoryFilter.length === 0
        ? districtScopedList
        : districtScopedList.filter((item) =>
          categoryFilter.includes(item.category || item.college_type || item.business_size || '')
        );
    const noWeb = base.filter((i) => !i.website).length;
    const hasWeb = base.length - noWeb;
    const hasPhone = base.filter((i) => !!i.phone).length;
    const hasEmail = base.filter((i) => !!i.email).length;
    const newCount = base.filter((i) => isRecentLead(i)).length;
    const kind = tab === 'colleges' ? 'college' : 'business';
    const notedCount = base.filter((i) => !!(leadMeta[getLeadKey(i, kind)]?.note || '').trim()).length;
    return { all: base.length, noWeb, hasWeb, hasPhone, hasEmail, newCount, notedCount };
  }, [districtScopedList, categoryFilter, tab, leadMeta]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    const kind = tab === 'colleges' ? 'college' : 'business';
    return activeList.filter((item) => {
      const cat = item.category || item.college_type || item.business_size || '';
      const meta = leadMeta[getLeadKey(item, kind)] || {};
      const statusVal = meta.status || 'Not Contacted';
      if (districtFilter !== 'all' && normalizeDistrictName(item.district) !== districtFilter) return false;
      if (categoryFilter.length > 0 && !categoryFilter.includes(cat)) return false;
      if (websiteFilter === 'no_website' && item.website) return false;
      if (websiteFilter === 'has_website' && !item.website) return false;
      if (hasPhoneOnly && !item.phone) return false;
      if (hasEmailOnly && !item.email) return false;
      if (onlyNew && !isRecentLead(item)) return false;
      if (onlyNoted && !(meta.note || '').trim()) return false;
      if (crmStatusFilter !== 'all' && statusVal !== crmStatusFilter) return false;
      if (q) {
        const hay = `${item.name || ''} ${cat} ${item.address || ''} ${item.district || ''} ${item.phone || ''} ${meta.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeList, search, districtFilter, categoryFilter, websiteFilter, hasPhoneOnly, hasEmailOnly, onlyNew, onlyNoted, crmStatusFilter, leadMeta, tab]);

  const latestScrapeRuns = useMemo(
    () => Array.from(new Map(scrapeRuns.map((run) => [run.district, run])).values()).slice(0, 15),
    [scrapeRuns]
  );

  const nonWebsiteBusinesses = regionBusinesses.filter((b) => !b.website).length;
  const nonWebsiteColleges = regionColleges.filter((c) => !c.website).length;

  const toggleSaveLead = (item: any, kind: 'college' | 'business') => {
    const key = item.id || item.source_id || item.name;
    if (kind === 'college') {
      setSavedColleges((prev) => {
        const exists = prev.some((x) => (x.id || x.source_id || x.name) === key);
        const next = exists
          ? prev.filter((x) => (x.id || x.source_id || x.name) !== key)
          : [item, ...prev];
        try { localStorage.setItem('craftleads_saved_colleges', JSON.stringify(next)); } catch { }
        return next;
      });
    } else {
      setSavedBusinesses((prev) => {
        const exists = prev.some((x) => (x.id || x.source_id || x.name) === key);
        const next = exists
          ? prev.filter((x) => (x.id || x.source_id || x.name) !== key)
          : [item, ...prev];
        try { localStorage.setItem('craftleads_saved_businesses', JSON.stringify(next)); } catch { }
        return next;
      });
    }
  };

  const isLeadSaved = (item: any, kind: 'college' | 'business') => {
    const key = item.id || item.source_id || item.name;
    const list = kind === 'college' ? savedColleges : savedBusinesses;
    return list.some((x) => (x.id || x.source_id || x.name) === key);
  };

  const regionSavedColleges = useMemo(
    () => savedColleges.filter((c) => getLeadRegion(c) === region),
    [savedColleges, region]
  );
  const regionSavedBusinesses = useMemo(
    () => savedBusinesses.filter((b) => getLeadRegion(b) === region),
    [savedBusinesses, region]
  );
  const regionScrapeRuns = useMemo(
    () => scrapeRuns.filter((r) => getLeadRegion(r) === region),
    [scrapeRuns, region]
  );

  const navItems: { id: Tab; label: string; icon: any; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'colleges', label: 'Colleges', icon: GraduationCap, count: regionColleges.length },
    { id: 'businesses', label: 'Businesses', icon: Building2, count: regionBusinesses.length },
    {
      id: 'favorites',
      label: 'Favorites',
      icon: Bookmark,
      count: regionSavedColleges.length + regionSavedBusinesses.length,
    },
    { id: 'scraping', label: 'Scraping', icon: Radar },
    { id: 'users', label: 'Users', icon: Users, count: users.length },
  ];

  return (
    <div className={`min-h-screen flex ${darkMode ? 'dark-theme bg-[#0B1120] text-slate-100' : 'bg-[#F8FAFC] text-[#0F172A]'}`}>
      {/* Desktop Sidebar (Stitch CraftLeads Design System) */}
      <aside className="hidden lg:flex lg:flex-col w-72 bg-white border-r border-slate-200 fixed inset-y-0 left-0 z-20">
        <div className="p-5 border-b border-slate-200 flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="CraftTech Logo"
            className="h-10 w-auto rounded-lg border border-slate-200 p-0.5 object-contain bg-white"
          />
          <div>
            <div className="font-bold text-base text-[#064E3B] leading-tight">CraftLeads</div>
            <div className="text-[11px] text-slate-500">{REGION_META[region].crm}</div>
          </div>
        </div>

        {/* Region Switcher: TN, USA, Pondicherry, Kerala, Kanyakumari, Andaman */}
        <div className="px-3 pt-3">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 text-[11px] font-semibold">
            {(Object.keys(REGION_META) as RegionKey[]).map((rk) => {
              const totalInRegion =
                colleges.filter((c) => getLeadRegion(c) === rk).length +
                businesses.filter((b) => getLeadRegion(b) === rk).length;
              return (
                <button
                  key={rk}
                  type="button"
                  onClick={() => {
                    setRegion(rk);
                    setDistrict(REGION_META[rk].defaultDistrict);
                    resetFilters();
                  }}
                  className={`py-1.5 px-1.5 rounded-lg transition flex items-center justify-between gap-1 ${
                    region === rk ? 'bg-[#064E3B] text-white shadow-sm' : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  <span className="truncate">{REGION_META[rk].label}</span>
                  <span
                    className={`text-[10px] px-1 py-0.2 rounded font-mono ${
                      region === rk ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {totalInRegion}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  resetFilters();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${active
                  ? 'bg-[#064E3B] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${active ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-100 text-slate-600'
                      }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-2">
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => loadData(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen pb-20 lg:pb-6 min-w-0 overflow-x-hidden">
        {/* Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-20 bg-[#064E3B] text-white px-3 py-2.5 flex items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/logo.jpg"
              alt="CraftTech Logo"
              className="h-7 w-auto rounded bg-white p-0.5 object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="font-bold text-xs leading-tight truncate">CraftLeads</div>
              <div className="text-[10px] text-emerald-200 capitalize truncate">{tab}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <select
              aria-label="Switch region"
              value={region}
              onChange={(e) => {
                const rk = e.target.value as RegionKey;
                setRegion(rk);
                setDistrict(REGION_META[rk].defaultDistrict);
                resetFilters();
              }}
              className="max-w-[115px] px-1.5 py-1 rounded-lg bg-emerald-800 text-white text-[11px] font-medium border border-emerald-700"
            >
              {(Object.keys(REGION_META) as RegionKey[]).map((rk) => (
                <option key={rk} value={rk} className="text-slate-900 bg-white">
                  {REGION_META[rk].label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              aria-label="Toggle Dark Mode"
              className="p-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => loadData(true)}
              aria-label="Refresh"
              className="p-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="p-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 capitalize">
                {tab === 'overview' ? 'Dashboard Overview' : tab}
              </h1>
              <p className="text-sm text-slate-500">
                {region === 'us'
                  ? 'Live USA leads powered by Google Places, Serper.dev & OpenStreetMap'
                  : 'Live Tamil Nadu leads powered by Google Places, Serper.dev & OpenStreetMap'}
              </p>
            </div>
          </div>

          {loading && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
              <RefreshCw className="w-5 h-5 animate-spin text-amber-700 shrink-0" />
              <div>
                <p className="font-semibold">
                  {(() => {
                    const fmt = (s: number) => {
                      const mins = Math.floor(s / 60);
                      const secs = s % 60;
                      return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
                    };
                    const loaded = colleges.length + businesses.length;
                    const eta =
                      totalExpected && loaded > 0 && elapsedSeconds > 2
                        ? Math.max(5, Math.round((elapsedSeconds / loaded) * Math.max(0, totalExpected * 2 - loaded)))
                        : null;
                    return `Fetching all live data from Supabase... Elapsed: ${fmt(elapsedSeconds)}${
                      eta !== null ? ` (Est. ~${fmt(eta)} remaining)` : ' (Calculating exact time...)'
                    }`;
                  })()}
                </p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Loaded so far: {colleges.length} colleges &amp; {businesses.length} businesses. You can start your work as soon as this finishes.
                </p>
              </div>
            </div>
          )}

          {statusMsg && (
            <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-sm text-[#064E3B] font-medium">
              {statusMsg}
            </div>
          )}

          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                <div className="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-200 shadow-sm">
                  <div className="flex items-center justify-between text-emerald-900 text-sm font-medium">
                    <span>Total Leads</span>
                    <Sparkles className="w-5 h-5 text-[#064E3B]" />
                  </div>
                  <div className="text-3xl font-bold mt-2 text-[#064E3B]">
                    {(colleges.length + businesses.length).toLocaleString()}
                  </div>
                  <div className="text-xs text-emerald-700 mt-1">
                    {colleges.length.toLocaleString()} colleges + {businesses.length.toLocaleString()} businesses
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-sm">
                    <span>Total Colleges</span>
                    <GraduationCap className="w-5 h-5 text-[#064E3B]" />
                  </div>
                  <div className="text-3xl font-bold mt-2 text-slate-900">
                    {loading && regionColleges.length === 0 ? '...' : regionColleges.length}
                  </div>
                  <div className="text-xs text-[#10B981] font-medium mt-1">
                    {nonWebsiteColleges} without website
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-sm">
                    <span>Total Businesses</span>
                    <Building2 className="w-5 h-5 text-[#064E3B]" />
                  </div>
                  <div className="text-3xl font-bold mt-2 text-slate-900">
                    {loading && regionBusinesses.length === 0 ? '...' : regionBusinesses.length}
                  </div>
                  <div className="text-xs text-[#10B981] font-medium mt-1">
                    {nonWebsiteBusinesses} without website
                  </div>
                </div>

                <div className="bg-[#FFFBEB] p-5 rounded-2xl border border-amber-200 shadow-sm">
                  <div className="flex items-center justify-between text-amber-900 text-sm font-medium">
                    <span>Leads Without Website</span>
                    <AlertCircle className="w-5 h-5 text-[#F59E0B]" />
                  </div>
                  <div className="text-3xl font-bold mt-2 text-amber-950">
                    {loading && businesses.length === 0 ? '...' : nonWebsiteBusinesses + nonWebsiteColleges}
                  </div>
                  <div className="text-xs text-amber-800 font-medium mt-1">
                    High-value CraftTech prospects
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-sm">
                    <span>Team Users</span>
                    <Users className="w-5 h-5 text-[#064E3B]" />
                  </div>
                  <div className="text-3xl font-bold mt-2 text-slate-900">{users.length}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    {latestScrapeRuns.length} districts scraped
                  </div>
                </div>
              </div>

              {/* Analytics Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900">College Streams &amp; Management</h3>
                  {[
                    { label: 'Arts & Science', count: regionColleges.filter((c) => String(c.category || '').includes('Arts')).length, color: 'bg-emerald-600' },
                    { label: 'Engineering', count: regionColleges.filter((c) => String(c.category || '').includes('Engineering')).length, color: 'bg-teal-600' },
                    { label: 'Medical / Nursing / Pharma', count: regionColleges.filter((c) => /Medical|Nursing|Dental|Pharmacy/i.test(c.category || '')).length, color: 'bg-sky-600' },
                    { label: 'Government / Aided', count: regionColleges.filter((c) => c.college_type === 'government' || c.college_type === 'aided').length, color: 'bg-amber-500' },
                    { label: 'Girls / Women Colleges', count: regionColleges.filter((c) => String(c.category || '').includes('Girls')).length, color: 'bg-rose-500' },
                  ].map((row) => {
                    const pct = regionColleges.length ? Math.round((row.count / regionColleges.length) * 100) : 0;
                    return (
                      <div key={row.label} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="font-medium text-slate-700">{row.label}</span>
                          <span className="font-mono text-slate-600">{row.count} ({pct}%)</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${row.color}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900">Top Districts (Colleges + Businesses)</h3>
                  {Array.from(
                    [...regionColleges, ...regionBusinesses].reduce<Map<string, number>>((acc, item) => {
                      const d = item.district || 'Unknown';
                      acc.set(d, (acc.get(d) || 0) + 1);
                      return acc;
                    }, new Map<string, number>())
                  )
                    .sort((a, b) => Number(b[1]) - Number(a[1]))
                    .slice(0, 6)
                    .map(([dist, cnt]) => {
                      const total = regionColleges.length + regionBusinesses.length || 1;
                      const pct = Math.round((cnt / total) * 100);
                      return (
                        <div key={dist} className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="font-medium text-slate-700">{dist}</span>
                            <span className="font-mono text-slate-600">{cnt} leads</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#064E3B]" style={{ width: `${Math.max(pct, 4)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Latest District Scrapes</h2>
                  <button
                    type="button"
                    onClick={() => setTab('scraping')}
                    className="text-xs font-semibold text-[#064E3B] hover:underline"
                  >
                    Open Scraper →
                  </button>
                </div>
                {latestScrapeRuns.length === 0 ? (
                  <p className="text-sm text-slate-500">No scrape runs recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-sm">
                    {latestScrapeRuns.slice(0, 8).map((run, idx) => (
                      <div key={run.id || idx} className="py-2.5 flex flex-wrap justify-between gap-2">
                        <span className="font-medium text-slate-900">{run.district}</span>
                        <span className="text-xs font-mono text-slate-600">
                          <span
                            className={`px-2 py-0.5 rounded-full font-sans font-semibold mr-2 ${run.status === 'success'
                              ? 'bg-emerald-50 text-emerald-700'
                              : run.status === 'failed'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-700'
                              }`}
                          >
                            {run.status}
                          </span>
                          {typeof run.new_count === 'number' &&
                            `+${run.new_count} new · ${run.updated_count || 0} updated`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCRAPING TAB */}
          {tab === 'scraping' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {region === 'us' ? 'Manual USA City Scrape' : 'Manual District Scrape'}
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  {region === 'us'
                    ? 'Scrape any single US city manually. Full 12-city USA scraping runs automatically once every day at 5:17 AM IST.'
                    : 'Scrape any single district manually. Full 38-district Tamil Nadu scraping runs automatically once every day at 3:17 AM IST.'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-[#064E3B] flex flex-wrap items-center justify-between gap-2">
                <span>
                  {region === 'us' ? (
                    <>
                      <strong>Auto USA Scrape:</strong> Daily at 5:17 AM IST (all 12 US cities)
                    </>
                  ) : (
                    <>
                      <strong>Auto All-District Scrape:</strong> Daily at 3:17 AM IST (all 38 Tamil Nadu districts)
                    </>
                  )}
                </span>
                {region === 'tn' && tnProgress?.last_updated_at && (
                  <span className="font-mono text-xs text-emerald-800">
                    {tnProgress?.started_at && `Started: ${new Date(tnProgress.started_at).toLocaleString()} · `}
                    Completed: {new Date(tnProgress.last_updated_at).toLocaleString()} ({tnProgress.status || 'done'})
                  </span>
                )}
                {region === 'us' && regionScrapeRuns.length > 0 && (
                  <span className="font-mono text-xs text-emerald-800">
                    Started: {new Date(regionScrapeRuns[regionScrapeRuns.length - 1]?.started_at || regionScrapeRuns[0].started_at).toLocaleString()} ·{' '}
                    Completed: {new Date(regionScrapeRuns[0]?.finished_at || regionScrapeRuns[0].started_at).toLocaleString()} ({regionScrapeRuns[0].status})
                  </span>
                )}
              </div>

              {/* Safe Usage Guide (Do's & Don'ts) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-[#ECFDF5] border border-emerald-200 space-y-1.5">
                  <div className="font-semibold text-[#064E3B] text-sm">✓ What to Do (Safe Usage)</div>
                  <ul className="list-disc pl-4 space-y-1 text-emerald-900">
                    <li>Let the <strong>3:17 AM IST Auto Scrape</strong> update all regions daily.</li>
                    <li>Wait for the <strong>60-second Safe Cooldown</strong> (green <em>✓ Safe to Scrape</em> badge) between manual scrapes.</li>
                    <li>Use <strong>Manual District Scrape</strong> only for one specific district at a time (wait 3–5 min before repeating the same district).</li>
                    <li>Click <strong>Refresh Data</strong> once after a scrape completes to view new leads.</li>
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-red-200 space-y-1.5">
                  <div className="font-semibold text-[#B91C1C] text-sm">✕ What Not to Do (Avoid Errors)</div>
                  <ul className="list-disc pl-4 space-y-1 text-red-900">
                    <li>Do not spam the <strong>Scrape</strong> or <strong>Refresh Data</strong> buttons repeatedly.</li>
                    <li>Do not open multiple admin tabs at once (protects Supabase connection limits).</li>
                    <li>Do not cancel a scrape mid-way unless necessary — let it finish saving.</li>
                    <li>Your existing data is always safe: scraping never deletes saved records.</li>
                  </ul>
                </div>
              </div>

              {/* Today's New Leads Summary Cards (Region-separated) */}
              {(() => {
                const todayStr = new Date().toDateString();
                const isToday = (item: any) =>
                  item.first_seen_at && new Date(item.first_seen_at).toDateString() === todayStr;
                const newCollegesToday = regionColleges.filter(isToday).length;
                const newBusinessesToday = regionBusinesses.filter(isToday).length;
                const totalNewToday = newCollegesToday + newBusinessesToday;

                // Group colleges & businesses by date (YYYY-MM-DD) for daily history
                const dailyMap = new Map<string, { colleges: number; businesses: number }>();
                regionColleges.forEach((c) => {
                  if (!c.first_seen_at) return;
                  const k = new Date(c.first_seen_at).toISOString().slice(0, 10);
                  const cur = dailyMap.get(k) || { colleges: 0, businesses: 0 };
                  cur.colleges += 1;
                  dailyMap.set(k, cur);
                });
                regionBusinesses.forEach((b) => {
                  if (!b.first_seen_at) return;
                  const k = new Date(b.first_seen_at).toISOString().slice(0, 10);
                  const cur = dailyMap.get(k) || { colleges: 0, businesses: 0 };
                  cur.businesses += 1;
                  dailyMap.set(k, cur);
                });
                const dailyRows = Array.from(dailyMap.entries())
                  .sort((a, b) => b[0].localeCompare(a[0]))
                  .slice(0, 14);

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                        <div className="text-xs text-slate-500">New Colleges Added Today</div>
                        <div className="text-2xl font-bold text-[#064E3B] mt-1">+{newCollegesToday}</div>
                      </div>
                      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                        <div className="text-xs text-slate-500">New Businesses Added Today</div>
                        <div className="text-2xl font-bold text-teal-700 mt-1">+{newBusinessesToday}</div>
                      </div>
                      <div className="p-4 rounded-xl bg-[#ECFDF5] border border-emerald-200">
                        <div className="text-xs text-emerald-800 font-medium">Total New Leads Added Today</div>
                        <div className="text-2xl font-bold text-[#064E3B] mt-1">+{totalNewToday}</div>
                      </div>
                    </div>

                    {dailyRows.length > 0 && (
                      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Daily New Leads History (Date-by-Date)
                        </h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left">
                            <thead className="border-b border-slate-200 text-slate-500">
                              <tr>
                                <th className="py-1.5 pr-4">Date</th>
                                <th className="py-1.5 pr-4">New Colleges</th>
                                <th className="py-1.5 pr-4">New Businesses</th>
                                <th className="py-1.5 pr-4">Total Added</th>
                                <th className="py-1.5">Trend</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-mono">
                              {dailyRows.map(([dateKey, counts], i) => {
                                const total = counts.colleges + counts.businesses;
                                const prev = dailyRows[i + 1];
                                const prevTotal = prev ? prev[1].colleges + prev[1].businesses : null;
                                const diff = prevTotal !== null ? total - prevTotal : null;
                                return (
                                  <tr key={dateKey}>
                                    <td className="py-2 pr-4 font-sans font-medium text-slate-800">{dateKey}</td>
                                    <td className="py-2 pr-4 text-[#064E3B]">+{counts.colleges}</td>
                                    <td className="py-2 pr-4 text-teal-700">+{counts.businesses}</td>
                                    <td className="py-2 pr-4 font-bold text-slate-900">+{total}</td>
                                    <td className="py-2">
                                      {diff === null ? (
                                        <span className="text-slate-400">—</span>
                                      ) : diff >= 0 ? (
                                        <span className="text-emerald-700 font-semibold">↑ +{diff}</span>
                                      ) : (
                                        <span className="text-red-600 font-semibold">↓ {diff}</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
              {/* Circular Progress & Live Timer (for both single-district and 38-district scrapes) */}
              {(tnProgress?.status === 'running' ||
                tnProgress?.status === 'completed' ||
                scrapeRuns.some((r) => r.status === 'running') ||
                scrapingBusy) && (
                  <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex flex-col sm:flex-row items-center gap-6">
                    {(() => {
                      const activeSingleRun = scrapeRuns.find((r) => r.status === 'running');
                      const isFullTN = tnProgress?.status === 'running';
                      const isSingleRunning = !isFullTN && (!!activeSingleRun || scrapingBusy);
                      const done = tnProgress?.districts_done || 0;
                      const total = tnProgress?.districts_total || 38;
                      const pct = isSingleRunning
                        ? Math.min(95, Math.max(10, scrapeElapsed * 3))
                        : tnProgress?.status === 'completed'
                          ? 100
                          : Math.min(99, Math.round((done / total) * 100));
                      const radius = 52;
                      const circ = 2 * Math.PI * radius;
                      const offset = circ - (pct / 100) * circ;
                      return (
                        <>
                          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                              <circle cx="60" cy="60" r={radius} stroke="#E2E8F0" strokeWidth="10" fill="none" />
                              <circle
                                cx="60"
                                cy="60"
                                r={radius}
                                stroke="#064E3B"
                                strokeWidth="10"
                                fill="none"
                                strokeDasharray={circ}
                                strokeDashoffset={offset}
                                strokeLinecap="round"
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                              <span className="text-xl font-bold text-[#064E3B]">
                                {isSingleRunning ? 'LIVE' : `${pct}%`}
                              </span>
                              <span className="text-[10px] font-mono text-slate-600">{formatHMS(scrapeElapsed)}</span>
                            </div>
                          </div>
                          <div className="space-y-1.5 text-sm flex-1">
                            <div className="font-semibold text-slate-900">
                              {isSingleRunning
                                ? `Scraping ${activeSingleRun?.district || district} in progress...`
                                : tnProgress?.phase || 'Scraping in progress'}
                            </div>
                            <div className="text-xs text-slate-600">
                              {isSingleRunning ? (
                                <>
                                  District: <strong>{activeSingleRun?.district || district}</strong> · Saving live leads to Supabase
                                </>
                              ) : (
                                <>
                                  District: <strong>{tnProgress?.current_district || '—'}</strong> ({done}/{total}) ·{' '}
                                  Collected: <strong>{tnProgress?.records_collected || 0}</strong> ·{' '}
                                  Speed: <strong>{tnProgress?.speed_rpm || 0} rec/min</strong>
                                </>
                              )}
                            </div>
                            <div className="text-xs font-mono text-slate-500">
                              {isSingleRunning
                                ? `Elapsed: ${formatHMS(scrapeElapsed)} · Auto-refreshing every 10s`
                                : tnProgress?.status === 'completed'
                                  ? 'Completed!'
                                  : tnProgress?.eta_seconds
                                    ? `Estimated remaining: ${formatHMS(tnProgress.eta_seconds)}`
                                    : 'Estimating workload...'}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

              <div className="flex items-center justify-between flex-wrap gap-2">
                {safeCooldown > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    ⏳ Safe Cooldown: wait {safeCooldown}s before next scrape (protects server &amp; database)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    ✓ Safe to Scrape
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5">
                <select
                  aria-label="Select district to scrape"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#064E3B]"
                >
                  {REGION_META[region].list.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={scrapingBusy || safeCooldown > 0}
                  onClick={() => handleRunScrape('college')}
                  className="w-full sm:w-auto px-4 py-2.5 bg-[#064E3B] text-white rounded-xl text-sm font-medium hover:bg-emerald-800 disabled:opacity-50"
                >
                  {scrapingBusy ? 'Working...' : safeCooldown > 0 ? `Wait ${safeCooldown}s` : 'Scrape Colleges Only'}
                </button>
                <button
                  type="button"
                  disabled={scrapingBusy || safeCooldown > 0}
                  onClick={() => handleRunScrape('business')}
                  className="w-full sm:w-auto px-4 py-2.5 bg-teal-700 text-white rounded-xl text-sm font-medium hover:bg-teal-600 disabled:opacity-50"
                >
                  {scrapingBusy ? 'Working...' : safeCooldown > 0 ? `Wait ${safeCooldown}s` : 'Scrape Businesses Only'}
                </button>
                <button
                  type="button"
                  disabled={scrapingBusy || safeCooldown > 0}
                  onClick={() => handleRunScrape('all')}
                  className="w-full sm:w-auto px-4 py-2.5 bg-[#10B981] text-[#022C22] rounded-xl text-sm font-semibold hover:bg-emerald-400 disabled:opacity-50"
                >
                  {scrapingBusy ? 'Working...' : safeCooldown > 0 ? `Wait ${safeCooldown}s` : 'Scrape Both'}
                </button>
                <button
                  type="button"
                  disabled={scrapingBusy || safeCooldown > 0}
                  onClick={async () => {
                    if (scrapingBusy || safeCooldown > 0) return;
                    setScrapingBusy(true);
                    setStatusMsg('');
                    try {
                      const data = await apiFetch<{ message?: string }>(`/admin/scraping/region/${region}/run?target=all`, {
                        method: 'POST',
                      });
                      setSafeCooldown(60);
                      setStatusMsg(data.message || `Started whole-region scrape for ${REGION_META[region].label}.`);
                      setTimeout(() => loadData(true), 2000);
                    } catch (err: any) {
                      setStatusMsg(err?.message || 'Failed to start whole-region scrape');
                    } finally {
                      setScrapingBusy(false);
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 bg-[#064E3B] text-white rounded-xl text-sm font-semibold hover:bg-emerald-900 disabled:opacity-50 border border-emerald-500/40"
                >
                  {scrapingBusy ? 'Working...' : safeCooldown > 0 ? `Wait ${safeCooldown}s` : `Scrape Whole ${REGION_META[region].label}`}
                </button>
                <button
                  type="button"
                  disabled={scrapingBusy || safeCooldown > 0}
                  onClick={async () => {
                    if (scrapingBusy || safeCooldown > 0) return;
                    setScrapingBusy(true);
                    setStatusMsg('');
                    try {
                      const data = await apiFetch<{ message?: string }>('/admin/scraping/all-regions/run?target=all', {
                        method: 'POST',
                      });
                      setSafeCooldown(60);
                      setStatusMsg(data.message || 'Started live scrape for all 11 regions in background.');
                      setTimeout(() => loadData(true), 2000);
                    } catch (err: any) {
                      setStatusMsg(err?.message || 'Failed to start all-regions scrape');
                    } finally {
                      setScrapingBusy(false);
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 bg-amber-500 text-slate-950 rounded-xl text-sm font-semibold hover:bg-amber-400 disabled:opacity-50"
                >
                  {scrapingBusy ? 'Working...' : safeCooldown > 0 ? `Wait ${safeCooldown}s` : 'Scrape All 11 Regions'}
                </button>
                <button
                  type="button"
                  disabled={scrapingBusy}
                  onClick={async () => {
                    if (scrapingBusy) return;
                    setScrapingBusy(true);
                    setStatusMsg('');
                    try {
                      const data = await apiFetch<{ message?: string }>(`/admin/scraping/region/${region}/enrich-emails`, {
                        method: 'POST',
                      });
                      setStatusMsg(data.message || `Extracting website emails for ${REGION_META[region].label}...`);
                      setTimeout(() => loadData(true), 30000);
                    } catch (err: any) {
                      setStatusMsg(err?.message || 'Failed to start email extraction');
                    } finally {
                      setScrapingBusy(false);
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 bg-sky-700 text-white rounded-xl text-sm font-semibold hover:bg-sky-600 disabled:opacity-50"
                >
                  {scrapingBusy ? 'Working...' : `Extract Emails (${REGION_META[region].label})`}
                </button>
                <button
                  type="button"
                  disabled={scrapingBusy}
                  onClick={async () => {
                    if (scrapingBusy) return;
                    setScrapingBusy(true);
                    setStatusMsg('');
                    try {
                      const data = await apiFetch<{ message?: string }>('/admin/scraping/all-regions/enrich-emails', {
                        method: 'POST',
                      });
                      setStatusMsg(data.message || 'Extracting website emails across all 11 regions...');
                      setTimeout(() => loadData(true), 45000);
                    } catch (err: any) {
                      setStatusMsg(err?.message || 'Failed to start all-regions email extraction');
                    } finally {
                      setScrapingBusy(false);
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 bg-indigo-700 text-white rounded-xl text-sm font-semibold hover:bg-indigo-600 disabled:opacity-50"
                >
                  {scrapingBusy ? 'Working...' : 'Extract Emails (All 11 Regions)'}
                </button>
                {(scrapeRuns.some((r) => r.status === 'running') || tnProgress?.status === 'running') && (
                  <button
                    type="button"
                    onClick={handleCancelActiveScrape}
                    className="w-full sm:w-auto px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700"
                  >
                    Cancel Active Scrape
                  </button>
                )}
              </div>

              {scrapeQueue.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
                    <span>Queued Scrapes ({scrapeQueue.length})</span>
                    <button
                      type="button"
                      onClick={() => setScrapeQueue([])}
                      className="text-red-700 hover:underline"
                    >
                      Clear Queue
                    </button>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {scrapeQueue.map((q) => (
                      <li key={q.id} className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-amber-100">
                        <span className="font-medium text-slate-800">
                          {q.district} <span className="text-slate-400">({q.target})</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setScrapeQueue((prev) => prev.filter((x) => x.id !== q.id))}
                          className="text-red-600 hover:underline font-medium"
                        >
                          Cancel
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Full Scrape History ({regionScrapeRuns.length} {region === 'us' ? 'USA' : 'TN'} runs preserved)
                  </h3>
                  {regionScrapeRuns.some((r) => r.status === 'running') && (
                    <span className="inline-flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Scraping in progress... {scrapeElapsed}s
                    </span>
                  )}
                </div>
                {regionScrapeRuns.length === 0 ? (
                  <p className="text-sm text-slate-500">No scrape runs recorded yet for {region === 'us' ? 'USA' : 'Tamil Nadu'}.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-sm max-h-[420px] overflow-y-auto pr-1">
                    {regionScrapeRuns.map((run, idx) => (
                      <li key={run.id || idx} className="py-2.5 space-y-1">
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <div>
                            <span className="font-medium text-slate-900">{run.district}</span>
                            {run.started_at && (
                              <span className="ml-2 text-[11px] font-mono text-slate-400">
                                {new Date(run.started_at).toLocaleString()}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs font-mono">
                            <span
                              className={`px-2 py-0.5 rounded-full font-sans font-semibold border ${run.status === 'success'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : run.status === 'failed'
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                            >
                              {run.status}
                            </span>
                            <span className="text-slate-600">
                              {typeof run.new_count === 'number' &&
                                `Before: ${run.updated_count || 0} · +${run.new_count} new · After: ${(run.updated_count || 0) + run.new_count}`}
                            </span>
                          </div>
                        </div>
                        {run.status === 'failed' && run.error && (
                          <div className="text-xs text-red-600 bg-red-50 px-2.5 py-1 rounded-lg border border-red-100">
                            Reason: {run.error}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {tab === 'users' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateUser}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
              >
                <div className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-[#064E3B]" />
                  <h2 className="text-lg font-semibold text-slate-900">Create User Login Credentials</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="Full Name"
                    className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="Email or Username"
                    className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    placeholder="Phone (optional)"
                    className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                  <input
                    type="password"
                    required
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Temporary Password"
                    className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                  <select
                    aria-label="User role"
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as 'user' | 'admin')}
                    className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button
                    type="submit"
                    disabled={creatingUser}
                    className="px-4 py-2.5 bg-[#064E3B] text-white rounded-xl text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60"
                  >
                    {creatingUser ? 'Creating...' : 'Create User'}
                  </button>
                </div>
              </form>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h2 className="text-base font-semibold text-slate-900 mb-4">
                  All Users ({users.length})
                </h2>
                {users.length === 0 ? (
                  <p className="text-sm text-slate-500">No users found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                        <tr>
                          <th className="py-2.5 pr-4">Name</th>
                          <th className="py-2.5 pr-4">Email / Username</th>
                          <th className="py-2.5 pr-4">Phone</th>
                          <th className="py-2.5 pr-4">Role</th>
                          <th className="py-2.5 pr-4">Saved Leads</th>
                          <th className="py-2.5 pr-4">Status</th>
                          <th className="py-2.5">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {users.map((u, idx) => {
                          const userSavedCount = teamFavourites.filter((f) => f.user_id === u.id).length;
                          return (
                          <tr key={u.id || idx}>
                            <td className="py-3 pr-4 font-medium text-slate-900">{u.name}</td>
                            <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                            <td className="py-3 pr-4 text-slate-600">{u.phone || '—'}</td>
                            <td className="py-3 pr-4 capitalize">{u.role}</td>
                            <td className="py-3 pr-4 font-mono text-xs text-[#064E3B] font-semibold">
                              {userSavedCount}
                            </td>
                            <td className="py-3 pr-4">
                              <span
                                className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${u.is_active
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-red-50 text-red-700'
                                  }`}
                              >
                                {u.is_active ? 'Active' : 'Blocked'}
                              </span>
                            </td>
                            <td className="py-3">
                              {u.role !== 'admin' ? (
                                <button
                                  type="button"
                                  onClick={() => handleToggleBlockUser(u)}
                                  className={`text-xs px-3 py-1 rounded-lg font-semibold ${u.is_active
                                    ? 'bg-red-50 text-red-700 hover:bg-red-100'
                                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    }`}
                                >
                                  {u.is_active ? 'Block' : 'Unblock'}
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">Admin</span>
                              )}
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FAVORITES TAB */}
          {tab === 'favorites' && (
            <div className="space-y-8">
              {/* Admin-only Team Favourites with User Name Filter */}
              <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Team Saved Favourites (Admin View)
                    </h2>
                    <p className="text-xs text-slate-500">
                      See which user saved which college or business and filter by user name.
                    </p>
                  </div>
                  <select
                    aria-label="Filter favourites by user name"
                    value={favUserFilter}
                    onChange={(e) => setFavUserFilter(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="all">All Users ({teamFavourites.length})</option>
                    {Array.from(new Set(teamFavourites.map((f) => f.user_name))).map((uname) => (
                      <option key={uname} value={uname}>
                        {uname}
                      </option>
                    ))}
                  </select>
                </div>
                {teamFavourites.length === 0 ? (
                  <p className="text-sm text-slate-500">No team favourites saved in database yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                        <tr>
                          <th className="py-2 pr-4">Saved By</th>
                          <th className="py-2 pr-4">Item Name</th>
                          <th className="py-2 pr-4">Type</th>
                          <th className="py-2 pr-4">District</th>
                          <th className="py-2">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {teamFavourites
                          .filter((f) => favUserFilter === 'all' || f.user_name === favUserFilter)
                          .map((f, idx) => (
                            <tr key={f.id || idx}>
                              <td className="py-2.5 pr-4 font-medium text-slate-900">
                                {f.user_name} <span className="text-xs text-slate-400">({f.user_email})</span>
                              </td>
                              <td className="py-2.5 pr-4">{f.item_name}</td>
                              <td className="py-2.5 pr-4 capitalize">{f.lead_type}</td>
                              <td className="py-2.5 pr-4">{f.district}</td>
                              <td className="py-2.5 text-xs font-mono text-slate-500">
                                {f.created_at ? new Date(f.created_at).toLocaleDateString() : '—'}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#064E3B]" />
                  Saved Colleges ({regionSavedColleges.length})
                </h2>
                {regionSavedColleges.length === 0 ? (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
                    No saved colleges in {region === 'us' ? 'USA' : 'Tamil Nadu'} yet. Click <strong>Save</strong> on any college card.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {regionSavedColleges.map((item, idx) => {
                      const leadKey = getLeadKey(item, 'college');
                      const meta = leadMeta[leadKey] || {};
                      return (
                        <div
                          key={item.id || idx}
                          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-semibold text-base text-slate-900">{item.name}</h3>
                              <span className="shrink-0 text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-[#064E3B] border border-emerald-200 font-semibold">
                                {meta.status || 'Not Contacted'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">{item.district}</p>
                            {item.address && (
                              <p className="text-xs text-slate-500">{item.address}</p>
                            )}
                            {meta.note && (
                              <p className="text-xs bg-amber-50 text-amber-900 px-2.5 py-1.5 rounded-lg border border-amber-200">
                                📝 {meta.note}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            {item.phone ? (
                              <a href={`tel:${item.phone}`} className="font-mono text-[#064E3B] font-medium">
                                {item.phone}
                              </a>
                            ) : (
                              <span className="text-slate-400">No phone</span>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleSaveLead(item, 'college')}
                              className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-medium"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#064E3B]" />
                  Saved Businesses ({regionSavedBusinesses.length})
                </h2>
                {regionSavedBusinesses.length === 0 ? (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
                    No saved businesses in {region === 'us' ? 'USA' : 'Tamil Nadu'} yet. Click <strong>Save</strong> on any business card.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {regionSavedBusinesses.map((item, idx) => {
                      const leadKey = getLeadKey(item, 'business');
                      const meta = leadMeta[leadKey] || {};
                      return (
                        <div
                          key={item.id || idx}
                          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-semibold text-base text-slate-900">{item.name}</h3>
                              <span className="shrink-0 text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-[#064E3B] border border-emerald-200 font-semibold">
                                {meta.status || 'Not Contacted'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              {item.category || 'Business'} · {item.district}
                            </p>
                            {item.address && (
                              <p className="text-xs text-slate-500">{item.address}</p>
                            )}
                            {meta.note && (
                              <p className="text-xs bg-amber-50 text-amber-900 px-2.5 py-1.5 rounded-lg border border-amber-200">
                                📝 {meta.note}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            {item.phone ? (
                              <a href={`tel:${item.phone}`} className="font-mono text-[#064E3B] font-medium">
                                {item.phone}
                              </a>
                            ) : (
                              <span className="text-slate-400">No phone</span>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleSaveLead(item, 'business')}
                              className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-medium"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* COLLEGES & BUSINESSES TABS */}
          {(tab === 'colleges' || tab === 'businesses') && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="relative lg:col-span-2">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setVisibleCount(24);
                      }}
                      placeholder={`Search ${tab} by name, work, address, phone...`}
                      className="w-full pl-10 pr-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B]"
                    />
                  </div>
                  <select
                    aria-label="Filter by district"
                    value={districtFilter}
                    onChange={(e) => {
                      setDistrictFilter(e.target.value);
                      setCategoryFilter([]);
                      setVisibleCount(24);
                    }}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="all">All Districts ({activeList.length})</option>
                    {districtOptions.map((d) => (
                      <option key={d} value={d}>
                        {d} ({districtCounts.get(d) || 0})
                      </option>
                    ))}
                  </select>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setCatDropdownOpen((v) => !v)}
                      className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white flex items-center gap-2 whitespace-nowrap"
                    >
                      <span>
                        {categoryFilter.length === 0
                          ? `All Categories (${districtScopedList.length})`
                          : `${categoryFilter.length} Categor${categoryFilter.length === 1 ? 'y' : 'ies'} Selected`}
                      </span>
                      <span className="text-xs text-slate-400">▾</span>
                    </button>
                    {catDropdownOpen && (
                      <div className="absolute left-0 mt-1 w-64 max-h-72 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg z-30 p-2 space-y-1">
                        <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100 mb-1">
                          <span className="text-xs font-semibold text-slate-500">Select 1 or more</span>
                          {categoryFilter.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setCategoryFilter([]);
                                setVisibleCount(24);
                              }}
                              className="text-xs text-emerald-700 font-semibold hover:underline"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        {categoryOptions.map((c) => {
                          const checked = categoryFilter.includes(c);
                          return (
                            <label
                              key={c}
                              className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-xs"
                            >
                              <span className="flex items-center gap-2 truncate">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    setCategoryFilter((prev) =>
                                      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
                                    );
                                    setVisibleCount(24);
                                  }}
                                  className="rounded border-slate-300 text-emerald-700"
                                />
                                <span className="truncate">{c}</span>
                              </span>
                              <span className="text-[11px] font-mono text-slate-400">{categoryCounts.get(c) || 0}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <select
                    aria-label="Filter by website"
                    value={websiteFilter}
                    onChange={(e) => {
                      setWebsiteFilter(e.target.value as WebsiteFilter);
                      setVisibleCount(24);
                    }}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="all">All Websites ({websiteCounts.all})</option>
                    <option value="no_website">No Website Only ({websiteCounts.noWeb})</option>
                    <option value="has_website">Has Website ({websiteCounts.hasWeb})</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={hasPhoneOnly}
                        onChange={(e) => setHasPhoneOnly(e.target.checked)}
                        className="rounded border-slate-300"
                      />
                      Has Phone Number Only ({websiteCounts.hasPhone})
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={hasEmailOnly}
                        onChange={(e) => setHasEmailOnly(e.target.checked)}
                        className="rounded border-slate-300"
                      />
                      Has Email Only ({websiteCounts.hasEmail})
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-emerald-800 font-medium">
                      <input
                        type="checkbox"
                        checked={onlyNew}
                        onChange={(e) => {
                          setOnlyNew(e.target.checked);
                          setVisibleCount(24);
                        }}
                        className="rounded border-emerald-400"
                      />
                      New Only (24h) ({websiteCounts.newCount})
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-amber-800 font-medium">
                      <input
                        type="checkbox"
                        checked={onlyNoted}
                        onChange={(e) => {
                          setOnlyNoted(e.target.checked);
                          setVisibleCount(24);
                        }}
                        className="rounded border-amber-400"
                      />
                      Noted Only ({websiteCounts.notedCount})
                    </label>
                    <select
                      aria-label="Filter by contact status"
                      value={crmStatusFilter}
                      onChange={(e) => {
                        setCrmStatusFilter(e.target.value);
                        setVisibleCount(24);
                      }}
                      className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs bg-white"
                    >
                      <option value="all">All Contact Status</option>
                      <option value="Not Contacted">Not Contacted</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Follow-up Tomorrow">Follow-up Tomorrow</option>
                      <option value="Interested">Interested</option>
                      <option value="Not Interested">Not Interested</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-600">
                      Showing <strong className="text-slate-900">{filteredList.length}</strong> of{' '}
                      {activeList.length}
                    </span>
                    <button
                      type="button"
                      onClick={exportFilteredExcel}
                      className="text-xs px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium"
                    >
                      Excel
                    </button>
                    <button
                      type="button"
                      onClick={exportFilteredPDF}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-medium"
                    >
                      PDF
                    </button>
                    <button
                      type="button"
                      onClick={exportFilteredCSV}
                      className="text-xs px-2.5 py-1 rounded-lg bg-[#064E3B] hover:bg-emerald-800 text-white font-medium"
                    >
                      CSV
                    </button>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>

              {/* Lead Cards Grid */}
              {filteredList.length === 0 ? (
                <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                  No {tab} match your filters. Try resetting filters or running a scrape.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredList.slice(0, visibleCount).map((item, idx) => {
                      const whatTheyDo =
                        item.category ||
                        item.college_type ||
                        item.business_size ||
                        (tab === 'colleges' ? 'College / Institution' : 'Local Business');
                      return (
                        <div
                          key={item.id || idx}
                          className="bg-white text-slate-900 p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-500 hover:bg-emerald-50/40 transition flex flex-col justify-between gap-4 overflow-hidden"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-semibold text-base leading-snug text-slate-900 break-words min-w-0">
                                {item.name}
                              </h3>
                              {item.rating && (
                                <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                                  {item.rating}
                                  {item.review_count ? ` (${item.review_count})` : ''}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {isRecentLead(item) && (
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-[#10B981] text-[#022C22] font-bold">
                                  <Sparkles className="w-3 h-3" />
                                  NEW
                                </span>
                              )}
                              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#064E3B] border border-emerald-200 font-medium">
                                {whatTheyDo}
                              </span>
                              {item.district && (
                                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                                  {item.district}
                                </span>
                              )}
                              {!item.website && (
                                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-red-200 font-semibold">
                                  No Website – Opportunity
                                </span>
                              )}
                            </div>

                            {item.address && (
                              <p className="text-xs text-slate-500 leading-relaxed">{item.address}</p>
                            )}
                            {item.email && (
                              <a
                                href={`mailto:${item.email}`}
                                className="inline-block text-xs font-medium text-[#064E3B] hover:underline break-all"
                              >
                                ✉️ {item.email}
                              </a>
                            )}
                          </div>

                          <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              {item.phone ? (
                                <div className="flex items-center gap-2">
                                  <a
                                    href={`tel:${item.phone}`}
                                    className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[#064E3B] hover:underline"
                                  >
                                    <Phone className="w-4 h-4 text-[#064E3B]" />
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
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#D1FAE5] hover:bg-emerald-200 text-[#065F46] font-semibold"
                                  >
                                    <MessageCircle className="w-3 h-3" />
                                    WhatsApp
                                  </a>
                                </div>
                              ) : (
                                <span className="text-slate-400">No phone</span>
                              )}

                              {item.website && (
                                <a
                                  href={
                                    item.website.startsWith('http')
                                      ? item.website
                                      : `https://${item.website}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium"
                                >
                                  <Globe className="w-3 h-3" />
                                  Website
                                </a>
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
                                  className="inline-flex items-center gap-1 text-[#064E3B] hover:underline font-medium"
                                >
                                  <MapPin className="w-3 h-3" />
                                  Maps
                                </a>
                                <a
                                  href={`https://www.google.com/search?q=${encodeURIComponent(
                                    `${item.name || ''} ${item.district || 'Tamil Nadu'} reviews`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-amber-700 hover:underline font-medium"
                                >
                                  <Star className="w-3 h-3" />
                                  Reviews{item.review_count ? ` (${item.review_count})` : ''}
                                </a>
                              </div>
                              {item.last_seen_at && (
                                <span className="font-mono">
                                  {new Date(item.last_seen_at).toLocaleDateString()}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  toggleSaveLead(item, tab === 'colleges' ? 'college' : 'business')
                                }
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-semibold border transition ${isLeadSaved(item, tab === 'colleges' ? 'college' : 'business')
                                  ? 'bg-[#064E3B] text-white border-[#064E3B]'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                  }`}
                              >
                                <Bookmark className="w-3 h-3" />
                                {isLeadSaved(item, tab === 'colleges' ? 'college' : 'business')
                                  ? 'Saved'
                                  : 'Save'}
                              </button>
                            </div>

                            {/* Contact Status & Custom Notes */}
                            {(() => {
                              const leadKey = getLeadKey(item, tab === 'colleges' ? 'college' : 'business');
                              const meta = leadMeta[leadKey] || {};
                              return (
                                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                                  <select
                                    aria-label="Contact status"
                                    value={meta.status || 'Not Contacted'}
                                    onChange={(e) => updateLeadMeta(leadKey, { status: e.target.value }, item, tab === 'colleges' ? 'college' : 'business')}
                                    className="w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700"
                                  >
                                    <option value="Not Contacted">Not Contacted</option>
                                    <option value="Contacted">Contacted</option>
                                    <option value="Follow-up Tomorrow">Follow-up Tomorrow</option>
                                    <option value="Interested">Interested</option>
                                    <option value="Not Interested">Not Interested</option>
                                    <option value="Closed">Closed</option>
                                  </select>
                                  <textarea
                                    rows={2}
                                    value={meta.note || ''}
                                    onChange={(e) => updateLeadMeta(leadKey, { note: e.target.value }, item, tab === 'colleges' ? 'college' : 'business')}
                                    placeholder="Add custom note (e.g. call principal tomorrow)..."
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-[#064E3B] resize-y"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setSelectedLead({ item, kind: tab === 'colleges' ? 'college' : 'business' })}
                                    className="text-[11px] font-semibold text-[#064E3B] hover:underline self-start"
                                  >
                                    Expand Lead &amp; Full Notes
                                  </button>
                                </div>
                              );
                            })()}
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
                        className="px-5 py-2.5 bg-[#064E3B] text-white rounded-xl text-sm font-semibold hover:bg-emerald-800"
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

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-6 px-1 py-1.5 shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                resetFilters();
              }}
              className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium ${active ? 'text-[#064E3B] bg-[#ECFDF5]' : 'text-slate-500'
                }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {selectedLead && (() => {
        const { item, kind } = selectedLead;
        const leadKey = getLeadKey(item, kind);
        const meta = leadMeta[leadKey] || { status: 'Not Contacted', note: '' };
        return (
          <div
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
            onClick={() => setSelectedLead(null)}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">{item.name}</h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {item.category || item.college_type || item.business_size || kind} · {item.district || 'N/A'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedLead(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div><span className="font-semibold">Phone:</span> {item.phone || 'N/A'}</div>
                <div><span className="font-semibold">Email:</span> {item.email || 'N/A'}</div>
                <div className="sm:col-span-2"><span className="font-semibold">Address:</span> {item.address || 'N/A'}</div>
                <div className="sm:col-span-2">
                  <span className="font-semibold">Website:</span>{' '}
                  {item.website ? (
                    <a href={item.website} target="_blank" rel="noreferrer" className="text-[#064E3B] underline break-all">
                      {item.website}
                    </a>
                  ) : (
                    <span className="text-red-600 font-medium">No Website (Opportunity)</span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600">Contact Status</label>
                <select
                  value={meta.status || 'Not Contacted'}
                  onChange={(e) => updateLeadMeta(leadKey, { status: e.target.value }, item, kind)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Not Contacted">Not Contacted</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Follow-up Tomorrow">Follow-up Tomorrow</option>
                  <option value="Interested">Interested</option>
                  <option value="Not Interested">Not Interested</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600">Full Custom Notes</label>
                <textarea
                  rows={5}
                  value={meta.note || ''}
                  onChange={(e) => updateLeadMeta(leadKey, { note: e.target.value }, item, kind)}
                  placeholder="Write detailed notes, follow-up dates, decision maker name..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#064E3B]"
                />
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
