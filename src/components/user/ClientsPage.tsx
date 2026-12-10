import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  MessageCircle,
  Phone,
  Mail,
  Copy,
  Star,
  Download,
  Filter,
  X,
  MapPin,
} from 'lucide-react';
import { BusinessCategory, BusinessClient, BusinessSize, ShareableItem } from '../../types';
import { TN_DISTRICTS } from '../../data/mockData';

interface ClientsPageProps {
  clients: BusinessClient[];
  savedIds: Set<string>;
  onToggleSave: (client: BusinessClient) => void;
  onShare: (items: ShareableItem[]) => void;
  onOpenExport: (format: 'Excel' | 'PDF', scope: 'Filtered' | 'Selected' | 'All', count: number, summary: string) => void;
  onCopy: (text: string) => void;
}

const CATEGORIES: BusinessCategory[] = [
  'Tea Shop',
  'Salon',
  'Restaurant',
  'Bakery',
  'Clinic',
  'Gym',
  'Showroom',
  'Retail Shop',
  'Other',
];

const SIZES: BusinessSize[] = ['Small', 'Medium', 'Big'];

export const ClientsPage: React.FC<ClientsPageProps> = ({
  clients,
  savedIds,
  onToggleSave,
  onShare,
  onOpenExport,
  onCopy,
}) => {
  const [district, setDistrict] = useState('All');
  const [searchName, setSearchName] = useState('');
  const [hasPhone, setHasPhone] = useState(false);
  const [hasEmail, setHasEmail] = useState(false);
  const [size, setSize] = useState<BusinessSize | 'All'>('All');
  const [category, setCategory] = useState<BusinessCategory | 'All'>('All');
  const [hasWebsite, setHasWebsite] = useState<'No' | 'Yes' | 'All'>('No');
  const [minRating, setMinRating] = useState(4.0);
  const [onlyNew, setOnlyNew] = useState(false);
  const [detailClient, setDetailClient] = useState<BusinessClient | null>(null);
  const [pitchText, setPitchText] = useState(
    "Hi, we noticed your business doesn't have a website. CraftTech can build one for you."
  );
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      if (district !== 'All' && c.district !== district) return false;
      if (searchName && !c.name.toLowerCase().includes(searchName.toLowerCase())) return false;
      if (hasPhone && !c.phone) return false;
      if (hasEmail && !c.email) return false;
      if (size !== 'All' && c.size !== size) return false;
      if (category !== 'All' && c.category !== category) return false;
      if (hasWebsite === 'No' && c.hasWebsite) return false;
      if (hasWebsite === 'Yes' && !c.hasWebsite) return false;
      if (c.rating < minRating) return false;
      if (onlyNew && !c.isNew) return false;
      return true;
    });
  }, [clients, district, searchName, hasPhone, hasEmail, size, category, hasWebsite, minRating, onlyNew]);

  const toShareable = (c: BusinessClient): ShareableItem => ({
    id: c.id,
    title: c.name,
    badge: `${c.category} (${c.size})`,
    district: c.district,
    phone: c.phone,
    address: c.address,
  });

  const statusColor = (s: string) => {
    if (s === 'Contacted') return 'bg-amber-100 text-amber-800';
    if (s === 'Replied') return 'bg-blue-100 text-blue-800';
    if (s === 'Won') return 'bg-emerald-100 text-emerald-800';
    if (s === 'Lost') return 'bg-red-100 text-red-800';
    return 'bg-slate-100 text-slate-700';
  };

  const FilterControls = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
      <select
        value={district}
        onChange={(e) => setDistrict(e.target.value)}
        className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white"
      >
        <option value="All">All Districts</option>
        {TN_DISTRICTS.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>

      <input
        type="text"
        value={searchName}
        onChange={(e) => setSearchName(e.target.value)}
        placeholder="Business name..."
        className="px-3 py-2 rounded-xl border border-[#E2E8F0]"
      />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value as BusinessCategory | 'All')}
        className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white"
      >
        <option value="All">All Categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        value={hasWebsite}
        onChange={(e) => setHasWebsite(e.target.value as 'No' | 'Yes' | 'All')}
        className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white"
      >
        <option value="No">Has Website: No (Default)</option>
        <option value="Yes">Has Website: Yes</option>
        <option value="All">Has Website: All</option>
      </select>

      <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E2E8F0]">
        <span className="text-[#475569] whitespace-nowrap">Rating ≥ {minRating}</span>
        <input
          type="range"
          min="3.0"
          max="5.0"
          step="0.1"
          value={minRating}
          onChange={(e) => setMinRating(parseFloat(e.target.value))}
          className="w-full accent-[#064E3B]"
        />
      </div>

      <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center gap-3 pt-1">
        <div className="flex items-center gap-1.5">
          {(['All', ...SIZES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                size === s
                  ? 'bg-[#064E3B] text-white'
                  : 'bg-[#F0FDF4] text-[#475569] border border-[#E2E8F0]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={hasPhone} onChange={(e) => setHasPhone(e.target.checked)} />
          Has Phone
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={hasEmail} onChange={(e) => setHasEmail(e.target.checked)} />
          Has Email
        </label>
        <label className="flex items-center gap-1.5 text-[#047857] font-semibold cursor-pointer">
          <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} />
          Only NEW
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Business Clients</h1>
          <p className="text-xs text-[#475569]">
            Showing {filtered.length} local businesses • Default filter: No Website
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
          >
            <Filter className="w-4 h-4" /> Filters
          </button>
          <button
            onClick={() =>
              onOpenExport('Excel', 'Filtered', filtered.length, `${district}, Has Website: ${hasWebsite}`)
            }
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export ({filtered.length})
          </button>
        </div>
      </div>

      <div className="hidden lg:block bg-white rounded-xl border border-[#E2E8F0] p-4">
        <FilterControls />
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F0FDF4] border-b border-[#E2E8F0] text-[#475569] uppercase">
              <th className="p-3">Business Name</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Phone / Email</th>
              <th className="p-3">Category &amp; Size</th>
              <th className="p-3">Rating</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#F0FDF4]/40">
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setDetailClient(c)}
                      className="font-semibold text-[#0F172A] hover:text-[#047857] text-left cursor-pointer"
                    >
                      {c.name}
                    </button>
                    {c.isNew && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981] text-white">
                        NEW
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#475569]">{c.district}</div>
                </td>
                <td className="p-3 text-[#0F172A]">{c.ownerName}</td>
                <td className="p-3">
                  <div className="text-[#0F172A]">{c.phone}</div>
                  <div className="text-[11px] text-[#475569]">{c.email || '—'}</div>
                </td>
                <td className="p-3">
                  <span className="font-medium text-[#0F172A]">{c.category}</span>
                  <span className="ml-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-[#475569]">
                    {c.size}
                  </span>
                </td>
                <td className="p-3">
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {c.rating}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full font-semibold ${statusColor(c.status)}`}>
                    {c.status}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onToggleSave(c)}
                      title="Save"
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        savedIds.has(c.id)
                          ? 'bg-[#064E3B] text-white border-[#064E3B]'
                          : 'border-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onShare([toShareable(c)])}
                      title="WhatsApp Share"
                      className="p-1.5 rounded-lg bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366] hover:text-white cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={`tel:${c.phone}`}
                      title="Call"
                      className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#064E3B]"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    {c.email && (
                      <a
                        href={`mailto:${c.email}`}
                        title="Email"
                        className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#064E3B]"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => onCopy(pitchText)}
                      title="Copy Pitch"
                      className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end bg-black/50">
          <div className="bg-white w-full rounded-t-2xl p-5 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#0F172A]">Filter Clients</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterControls />
            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold cursor-pointer"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* Client Detail Drawer with Editable Pitch Template */}
      {detailClient && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#D1FAE5] text-[#064E3B]">
                  {detailClient.category} • {detailClient.size}
                </span>
                <h2 className="text-xl font-bold text-[#0F172A] mt-2">{detailClient.name}</h2>
                <p className="text-xs text-[#475569]">Owner: {detailClient.ownerName}</p>
              </div>
              <button onClick={() => setDetailClient(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F0FDF4] p-4 text-xs text-[#475569] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <MapPin className="w-4 h-4 text-[#064E3B]" /> {detailClient.district}
              </div>
              <div>{detailClient.address}</div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#0F172A] uppercase">
                Editable Pitch Template
              </label>
              <textarea
                rows={4}
                value={pitchText}
                onChange={(e) => setPitchText(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]"
              />
              <button
                onClick={() => onCopy(pitchText)}
                className="w-full py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold cursor-pointer"
              >
                Copy Pitch Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
