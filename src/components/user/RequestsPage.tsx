import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, MessageCircle, Clock, MapPin } from 'lucide-react';
import { RequestSource, ShareableItem, WebAppRequest } from '../../types';
import { TN_DISTRICTS } from '../../data/mockData';

interface RequestsPageProps {
  requests: WebAppRequest[];
  savedIds: Set<string>;
  onToggleSave: (req: WebAppRequest) => void;
  onShare: (items: ShareableItem[]) => void;
}

const SOURCES: RequestSource[] = ['Reddit', 'X', 'Upwork', 'Freelancer', 'Facebook'];
const KEYWORDS = ['website', 'mobile app', 'e-commerce'];

export const RequestsPage: React.FC<RequestsPageProps> = ({
  requests,
  savedIds,
  onToggleSave,
  onShare,
}) => {
  const [district, setDistrict] = useState('All');
  const [source, setSource] = useState<RequestSource | 'All'>('All');
  const [keyword, setKeyword] = useState<string>('All');

  const filtered = useMemo(() => {
    return requests.filter((r) => {
      if (district !== 'All' && r.district !== district) return false;
      if (source !== 'All' && r.source !== source) return false;
      if (keyword !== 'All' && !r.keywords.includes(keyword)) return false;
      return true;
    });
  }, [requests, district, source, keyword]);

  const toShareable = (r: WebAppRequest): ShareableItem => ({
    id: r.id,
    title: r.title,
    badge: `${r.source} • ${r.budget}`,
    district: r.district,
    website: r.contactLink,
  });

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Website / App Requests</h1>
          <p className="text-xs text-[#475569]">
            Live project leads from Reddit, X, Upwork, Freelancer &amp; Facebook
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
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
          <select
            value={source}
            onChange={(e) => setSource(e.target.value as RequestSource | 'All')}
            className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white"
          >
            <option value="All">All Sources</option>
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Keyword Chips */}
      <div className="flex flex-wrap gap-2 text-xs">
        {['All', ...KEYWORDS].map((k) => (
          <button
            key={k}
            onClick={() => setKeyword(k)}
            className={`px-3.5 py-1.5 rounded-full font-semibold cursor-pointer ${
              keyword === k
                ? 'bg-[#064E3B] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#475569]'
            }`}
          >
            {k === 'All' ? 'All Keywords' : k}
          </button>
        ))}
      </div>

      {/* Card Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((r) => (
          <div
            key={r.id}
            className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#D1FAE5] text-[#064E3B]">
                  {r.source}
                </span>
                <div className="flex items-center gap-2">
                  {r.isNew && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981] text-white">
                      NEW
                    </span>
                  )}
                  <span className="text-xs text-[#475569] flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {r.postedTime}
                  </span>
                </div>
              </div>

              <h3 className="font-bold text-[#0F172A] text-base">{r.title}</h3>
              <p className="text-sm text-[#475569] leading-relaxed">{r.excerpt}</p>

              <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                <span className="flex items-center gap-1 text-[#475569]">
                  <MapPin className="w-3.5 h-3.5 text-[#047857]" /> {r.district}
                </span>
                <span className="font-semibold text-[#064E3B]">Budget: {r.budget}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#E2E8F0]">
              <button
                onClick={() => onToggleSave(r)}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                  savedIds.has(r.id)
                    ? 'bg-[#064E3B] text-white border-[#064E3B]'
                    : 'border-[#E2E8F0] text-[#0F172A]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {savedIds.has(r.id) ? 'Saved' : 'Save'}
              </button>
              <a
                href={r.contactLink}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                Reply <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={() => onShare([toShareable(r)])}
                className="ml-auto px-3 py-2 rounded-xl bg-[#25D366] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
