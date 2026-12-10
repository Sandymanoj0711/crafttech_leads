import React from 'react';
import { X, Copy, MessageCircle, FileSpreadsheet, FileText, AlertTriangle } from 'lucide-react';
import { ShareableItem } from '../types';
import { Logo } from './Logo';

interface WhatsAppShareModalProps {
  items: ShareableItem[];
  onClose: () => void;
  onConfirmShare: (items: ShareableItem[]) => void;
}

export const WhatsAppShareModal: React.FC<WhatsAppShareModalProps> = ({
  items,
  onClose,
  onConfirmShare,
}) => {
  if (items.length === 0) return null;

  const buildMessage = () => {
    if (items.length === 1) {
      const it = items[0];
      return `*${it.title}*\nType: ${it.badge}\nDistrict: ${it.district}${
        it.phone ? `\nPhone: ${it.phone}` : ''
      }${it.address ? `\nAddress: ${it.address}` : ''}${
        it.website ? `\nWebsite: ${it.website}` : ''
      }\n\n_Found via CraftLeads by CraftTech_`;
    }
    const list = items
      .map(
        (it, idx) =>
          `${idx + 1}. *${it.title}* (${it.badge} • ${it.district})${
            it.phone ? ` — ${it.phone}` : ''
          }`
      )
      .join('\n');
    return `*CraftLeads Selected Leads (${items.length})*\n\n${list}\n\n_Found via CraftLeads by CraftTech_`;
  };

  const messageText = buildMessage();

  const handleOpenWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(messageText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onConfirmShare(items);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(messageText);
    onConfirmShare(items);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl border border-[#E2E8F0] w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#25D366]/15 text-[#25D366] flex items-center justify-center">
              <MessageCircle className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-[#0F172A]">Share on WhatsApp</h3>
          </div>
          <button onClick={onClose} className="text-[#475569] hover:text-[#0F172A] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Live Preview Card */}
          <div className="bg-[#F0FDF4] border border-emerald-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <Logo size="sm" />
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D1FAE5] text-[#064E3B]">
                {items.length > 1 ? `${items.length} Selected` : items[0].badge}
              </span>
            </div>
            {items.length === 1 ? (
              <div className="text-sm space-y-1 pt-1">
                <div className="font-bold text-[#0F172A]">{items[0].title}</div>
                <div className="text-xs text-[#475569]">District: {items[0].district}</div>
                {items[0].phone && (
                  <div className="text-xs text-[#475569]">Phone: {items[0].phone}</div>
                )}
                {items[0].address && (
                  <div className="text-xs text-[#475569]">Address: {items[0].address}</div>
                )}
                {items[0].website && (
                  <div className="text-xs text-[#047857] truncate">
                    Website: {items[0].website}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-xs text-[#0F172A] space-y-1 pt-1 max-h-36 overflow-y-auto">
                {items.map((it, i) => (
                  <div key={it.id} className="font-medium">
                    {i + 1}. {it.title} ({it.district})
                  </div>
                ))}
              </div>
            )}
            <div className="pt-2 border-t border-emerald-200/70 text-[11px] italic text-[#047857]">
              Found via CraftLeads by CraftTech
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={handleOpenWhatsApp}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              Open WhatsApp
            </button>
            <button
              onClick={handleCopy}
              className="py-2.5 px-4 rounded-xl border border-[#E2E8F0] hover:bg-slate-50 text-[#0F172A] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              Copy message
            </button>
          </div>

          <p className="text-[11px] text-center text-[#475569]">
            Share only public business details.
          </p>
        </div>
      </div>
    </div>
  );
};

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  rowCount: number;
  filtersSummary: string;
  format: 'Excel' | 'PDF';
  scope: 'Filtered' | 'Selected' | 'All';
  onConfirm: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  rowCount,
  filtersSummary,
  format,
  scope,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl border border-[#E2E8F0] w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D1FAE5] text-[#064E3B] flex items-center justify-center">
              {format === 'Excel' ? (
                <FileSpreadsheet className="w-5 h-5" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </div>
            <h3 className="font-bold text-[#0F172A]">Confirm Export</h3>
          </div>
          <button onClick={onClose} className="text-[#475569] hover:text-[#0F172A] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-[#F0FDF4] border border-emerald-200 rounded-xl p-4 text-sm text-[#0F172A]">
          Exporting <span className="font-bold">{rowCount} results</span> ({format} • {scope})
          <div className="text-xs text-[#475569] mt-1">Filters: {filtersSummary}</div>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white text-sm font-semibold cursor-pointer"
          >
            Download {format}
          </button>
        </div>

        <p className="text-[11px] text-center text-[#475569]">Downloads are logged</p>
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl border border-[#E2E8F0] w-full max-w-sm p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-[#EF4444]">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <h3 className="font-bold text-[#0F172A]">{title}</h3>
        </div>
        <p className="text-sm text-[#475569]">{message}</p>
        <div className="flex gap-2.5">
          <button
            onClick={onCancel}
            className="flex-1 py-2 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#475569] cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onCancel();
            }}
            className="flex-1 py-2 rounded-xl bg-[#EF4444] hover:bg-red-600 text-white text-sm font-semibold cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
