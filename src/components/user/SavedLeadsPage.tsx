import React, { useState } from 'react';
import { AlertTriangle, Phone, MapPin } from 'lucide-react';
import { LeadStatus, SavedLead } from '../../types';

interface SavedLeadsPageProps {
  leads: SavedLead[];
  onUpdateStatus: (id: string, status: LeadStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
}

const COLUMNS: LeadStatus[] = ['New', 'Contacted', 'Replied', 'Won', 'Lost'];

const COL_HEADER_COLOR: Record<LeadStatus, string> = {
  New: 'border-t-emerald-500',
  Contacted: 'border-t-[#F59E0B]',
  Replied: 'border-t-[#3B82F6]',
  Won: 'border-t-[#10B981]',
  Lost: 'border-t-[#EF4444]',
};

export const SavedLeadsPage: React.FC<SavedLeadsPageProps> = ({
  leads,
  onUpdateStatus,
  onUpdateNotes,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">My Saved Leads</h1>
        <p className="text-xs text-[#475569]">
          Drag and drop cards between stages to track your outreach pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
        {COLUMNS.map((col) => {
          const colLeads = leads.filter((l) => l.status === col);
          return (
            <div
              key={col}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedId) {
                  onUpdateStatus(draggedId, col);
                  setDraggedId(null);
                }
              }}
              className={`bg-white rounded-xl border border-[#E2E8F0] border-t-4 ${COL_HEADER_COLOR[col]} p-3 min-h-[320px] space-y-3`}
            >
              <div className="flex items-center justify-between px-1">
                <h2 className="font-bold text-sm text-[#0F172A]">{col}</h2>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#F0FDF4] text-[#064E3B]">
                  {colLeads.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {colLeads.map((lead) => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={() => setDraggedId(lead.id)}
                    className="p-3 rounded-xl border border-[#E2E8F0] bg-[#F0FDF4]/40 hover:shadow-sm cursor-grab active:cursor-grabbing space-y-2"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D1FAE5] text-[#064E3B]">
                        {lead.type}
                      </span>
                      <span className="text-[10px] text-[#475569] flex items-center gap-0.5">
                        <MapPin className="w-3 h-3" /> {lead.district}
                      </span>
                    </div>

                    <div className="font-bold text-xs text-[#0F172A]">{lead.name}</div>

                    <div className="text-[11px] text-[#475569] flex items-center gap-1">
                      <Phone className="w-3 h-3 text-[#047857]" /> {lead.phone}
                    </div>

                    {lead.savedByTeammate && (
                      <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-semibold">
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        Already saved by another user
                      </div>
                    )}

                    <textarea
                      rows={2}
                      value={lead.notes}
                      onChange={(e) => onUpdateNotes(lead.id, e.target.value)}
                      placeholder="Add notes..."
                      className="w-full p-2 rounded-lg border border-[#E2E8F0] bg-white text-[11px] focus:outline-none focus:ring-1 focus:ring-[#047857]"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
