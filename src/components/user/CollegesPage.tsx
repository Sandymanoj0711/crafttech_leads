import React, { useMemo, useState } from 'react';
import {
  RefreshCw,
  Filter,
  LayoutGrid,
  Table as TableIcon,
  Bookmark,
  MessageCircle,
  Copy,
  Eye,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  Download,
  ChevronDown,
  X,
} from 'lucide-react';
import { College, CollegeType, CourseCategory, ShareableItem } from '../../types';
import { TN_DISTRICTS } from '../../data/mockData';

interface CollegesPageProps {
  colleges: College[];
  savedIds: Set<string>;
  onToggleSave: (college: College) => void;
  onShare: (items: ShareableItem[]) => void;
  onOpenExport: (format: 'Excel' | 'PDF', scope: 'Filtered' | 'Selected' | 'All', count: number, summary: string) => void;
  onRefreshDistrict: (district: string) => void;
  onCopy: (text: string) => void;
}

const COLLEGE_TYPES: CollegeType[] = [
  'Autonomous',
  'Private',
  'Government',
  'Aided',
  'University',
  'Deemed University',
];

const COURSE_CATEGORIES: CourseCategory[] = [
  'Engineering',
  'Arts & Science',
  'Medical',
  'Polytechnic',
  'Management',
];

export const CollegesPage: React.FC<CollegesPageProps> = ({
  colleges,
  savedIds,
  onToggleSave,
  onShare,
  onOpenExport,
  onRefreshDistrict,
  onCopy,
}) => {
  const [district, setDistrict] = useState<string>('Madurai');
  const [selectedTypes, setSelectedTypes] = useState<CollegeType[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<CourseCategory[]>([]);
  const [hasEmail, setHasEmail] = useState(false);
  const [hasPhone, setHasPhone] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [detailCollege, setDetailCollege] = useState<College | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filtered = useMemo(() => {
    return colleges.filter((c) => {
      if (district && district !== 'All' && c.district !== district) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(c.type)) return false;
      if (selectedCourses.length > 0 && !selectedCourses.includes(c.category)) return false;
      if (hasEmail && !c.email) return false;
      if (hasPhone && !c.phone) return false;
      if (onlyNew && !c.isNew) return false;
      return true;
    });
  }, [colleges, district, selectedTypes, selectedCourses, hasEmail, hasPhone, onlyNew]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  const toggleType = (t: CollegeType) => {
    setSelectedTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
    setPage(1);
  };

  const toggleCourse = (c: CourseCategory) => {
    setSelectedCourses((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
    setPage(1);
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resetFilters = () => {
    setDistrict('Madurai');
    setSelectedTypes([]);
    setSelectedCourses([]);
    setHasEmail(false);
    setHasPhone(false);
    setOnlyNew(false);
    setPage(1);
  };

  const toShareable = (c: College): ShareableItem => ({
    id: c.id,
    title: c.name,
    badge: `${c.type} College`,
    district: c.district,
    phone: c.phone,
    address: c.address,
    website: c.website,
  });

  const filtersSummary = `${district || 'All'}${
    selectedTypes.length ? `, ${selectedTypes.join(', ')}` : ''
  }${onlyNew ? ', Only NEW' : ''}`;

  const FilterPanel = () => (
    <div className="space-y-5 text-sm">
      <div>
        <label className="block text-xs font-bold text-[#0F172A] uppercase mb-1.5">
          District (38 TN)
        </label>
        <select
          value={district}
          onChange={(e) => {
            setDistrict(e.target.value);
            setPage(1);
          }}
          className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]"
        >
          <option value="All">All Districts</option>
          {TN_DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="text-xs font-bold text-[#0F172A] uppercase mb-2">College Type</div>
        <div className="space-y-1.5">
          {COLLEGE_TYPES.map((t) => (
            <label key={t} className="flex items-center gap-2 text-xs text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={selectedTypes.includes(t)}
                onChange={() => toggleType(t)}
                className="rounded border-[#E2E8F0] text-[#064E3B]"
              />
              {t}
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs font-bold text-[#0F172A] uppercase mb-2">Course Category</div>
        <div className="space-y-1.5">
          {COURSE_CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-2 text-xs text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={selectedCourses.includes(c)}
                onChange={() => toggleCourse(c)}
                className="rounded border-[#E2E8F0] text-[#064E3B]"
              />
              {c}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
        <label className="flex items-center gap-2 text-xs text-[#0F172A] font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={hasEmail}
            onChange={(e) => setHasEmail(e.target.checked)}
            className="rounded border-[#E2E8F0] text-[#064E3B]"
          />
          Has Email
        </label>
        <label className="flex items-center gap-2 text-xs text-[#0F172A] font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={hasPhone}
            onChange={(e) => setHasPhone(e.target.checked)}
            className="rounded border-[#E2E8F0] text-[#064E3B]"
          />
          Has Phone
        </label>
        <label className="flex items-center gap-2 text-xs text-[#047857] font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => setOnlyNew(e.target.checked)}
            className="rounded border-[#E2E8F0] text-[#064E3B]"
          />
          Only NEW (last hour)
        </label>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={() => setMobileFilterOpen(false)}
          className="flex-1 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold cursor-pointer"
        >
          Apply
        </button>
        <button
          onClick={resetFilters}
          className="py-2 px-3 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Colleges Directory</h1>
          <p className="text-xs text-[#475569]">
            Last updated 12 min ago • Showing {filtered.length} colleges
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] cursor-pointer"
          >
            <Filter className="w-4 h-4" /> Filters
          </button>

          <button
            onClick={() => onRefreshDistrict(district)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D1FAE5] hover:bg-emerald-200 text-[#064E3B] text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh now
          </button>

          {checkedIds.size > 0 && (
            <button
              onClick={() =>
                onShare(colleges.filter((c) => checkedIds.has(c.id)).map(toShareable))
              }
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] text-white text-xs font-semibold cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Share Selected ({checkedIds.size})
            </button>
          )}

          {/* Sticky Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setExportMenuOpen(!exportMenuOpen)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {exportMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-lg border border-[#E2E8F0] py-1.5 z-40 text-xs">
                <button
                  onClick={() => {
                    setExportMenuOpen(false);
                    onOpenExport('Excel', 'Filtered', filtered.length, filtersSummary);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#F0FDF4] text-[#0F172A] cursor-pointer"
                >
                  Download filtered results (Excel)
                </button>
                <button
                  onClick={() => {
                    setExportMenuOpen(false);
                    onOpenExport('PDF', 'Filtered', filtered.length, filtersSummary);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#F0FDF4] text-[#0F172A] cursor-pointer"
                >
                  Download filtered results (PDF)
                </button>
                <button
                  onClick={() => {
                    setExportMenuOpen(false);
                    onOpenExport('Excel', 'Selected', checkedIds.size || filtered.length, 'Selected rows');
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#F0FDF4] text-[#0F172A] cursor-pointer"
                >
                  Download selected rows only
                </button>
                <button
                  onClick={() => {
                    setExportMenuOpen(false);
                    onOpenExport('Excel', 'All', colleges.length * 124, 'All Data');
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#F0FDF4] text-[#EF4444] font-semibold cursor-pointer"
                >
                  Download all data
                </button>
              </div>
            )}
          </div>

          <div className="flex rounded-xl border border-[#E2E8F0] overflow-hidden">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 cursor-pointer ${
                viewMode === 'table' ? 'bg-[#064E3B] text-white' : 'bg-white text-[#475569]'
              }`}
              aria-label="Table view"
            >
              <TableIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('card')}
              className={`p-2 cursor-pointer ${
                viewMode === 'card' ? 'bg-[#064E3B] text-white' : 'bg-white text-[#475569]'
              }`}
              aria-label="Card view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout: Left Filters + Results */}
      <div className="flex gap-6 items-start">
        <aside className="hidden lg:block w-64 shrink-0 bg-white rounded-xl border border-[#E2E8F0] p-4">
          <FilterPanel />
        </aside>

        <div className="flex-1 min-w-0 space-y-4">
          {paginated.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-12 text-center">
              <p className="text-sm font-semibold text-[#0F172A]">No colleges match your filters</p>
              <p className="text-xs text-[#475569] mt-1">Try resetting filters or selecting All Districts.</p>
              <button
                onClick={resetFilters}
                className="mt-4 px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'table' ? (
            <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F0FDF4] border-b border-[#E2E8F0] text-[#475569] uppercase">
                    <th className="p-3 w-8"></th>
                    <th className="p-3">College Name</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">District</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {paginated.map((c) => {
                    const saved = savedIds.has(c.id);
                    return (
                      <tr key={c.id} className="hover:bg-[#F0FDF4]/40">
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={checkedIds.has(c.id)}
                            onChange={() => toggleCheck(c.id)}
                            className="rounded border-[#E2E8F0]"
                          />
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#0F172A]">{c.name}</span>
                            {c.isNew && (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981] text-white">
                                NEW
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#475569] truncate max-w-xs">
                            {c.address}
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#064E3B] font-semibold">
                            {c.type}
                          </span>
                        </td>
                        <td className="p-3 text-[#475569]">{c.district}</td>
                        <td className="p-3 text-[#0F172A] whitespace-nowrap">{c.phone}</td>
                        <td className="p-3 text-[#475569]">{c.email}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onToggleSave(c)}
                              title="Save lead"
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                saved
                                  ? 'bg-[#064E3B] text-white border-[#064E3B]'
                                  : 'border-[#E2E8F0] text-[#475569] hover:text-[#064E3B]'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onShare([toShareable(c)])}
                              title="Share on WhatsApp"
                              className="p-1.5 rounded-lg bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366] hover:text-white cursor-pointer"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onCopy(`${c.name} - ${c.phone} (${c.email})`)}
                              title="Copy details"
                              className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDetailCollege(c)}
                              title="View details"
                              className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#064E3B] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paginated.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-[#0F172A] text-sm">{c.name}</h3>
                        {c.isNew && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981] text-white">
                            NEW
                          </span>
                        )}
                      </div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#D1FAE5] text-[#064E3B]">
                        {c.type} • {c.category}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-[#475569] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#047857]" /> {c.district} — {c.address}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#047857]" /> {c.phone}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#047857]" /> {c.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                    <button
                      onClick={() => onToggleSave(c)}
                      className="flex-1 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-[#F0FDF4] cursor-pointer"
                    >
                      {savedIds.has(c.id) ? 'Saved' : 'Save'}
                    </button>
                    <button
                      onClick={() => onShare([toShareable(c)])}
                      className="flex-1 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-semibold cursor-pointer"
                    >
                      WhatsApp
                    </button>
                    <button
                      onClick={() => setDetailCollege(c)}
                      className="py-1.5 px-3 rounded-lg bg-[#064E3B] text-white text-xs font-semibold cursor-pointer"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between text-xs text-[#475569] bg-white rounded-xl border border-[#E2E8F0] px-4 py-3">
            <span>
              Page {page} of {totalPages} ({filtered.length} results)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end bg-black/50">
          <div className="bg-white w-full rounded-t-2xl p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#0F172A]">Filter Colleges</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel />
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      {detailCollege && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#D1FAE5] text-[#064E3B]">
                  {detailCollege.type} • {detailCollege.category}
                </span>
                <h2 className="text-xl font-bold text-[#0F172A] mt-2">{detailCollege.name}</h2>
              </div>
              <button
                onClick={() => setDetailCollege(null)}
                className="p-1 text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-[#475569]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#047857]" /> {detailCollege.address}
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#047857]" /> {detailCollege.phone}
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#047857]" /> {detailCollege.email}
              </div>
              <div className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-[#047857]" />
                <a
                  href={detailCollege.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#047857] hover:underline"
                >
                  {detailCollege.website}
                </a>
              </div>
            </div>

            {/* Embedded Map Preview */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F0FDF4] p-4 text-center">
              <MapPin className="w-6 h-6 text-[#064E3B] mx-auto mb-1" />
              <div className="text-xs font-semibold text-[#0F172A]">
                {detailCollege.district} District Map Pin
              </div>
              <div className="text-[11px] text-[#475569]">
                Lat {detailCollege.lat}, Lng {detailCollege.lng}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${detailCollege.phone}`}
                className="py-2.5 rounded-xl border border-[#E2E8F0] text-center text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
              >
                Call
              </a>
              <a
                href={`mailto:${detailCollege.email}`}
                className="py-2.5 rounded-xl border border-[#E2E8F0] text-center text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
              >
                Email
              </a>
              <button
                onClick={() => onToggleSave(detailCollege)}
                className="py-2.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold cursor-pointer"
              >
                {savedIds.has(detailCollege.id) ? 'Saved' : 'Save Lead'}
              </button>
              <button
                onClick={() => onShare([toShareable(detailCollege)])}
                className="py-2.5 rounded-xl bg-[#25D366] text-white text-sm font-semibold cursor-pointer"
              >
                Share on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
