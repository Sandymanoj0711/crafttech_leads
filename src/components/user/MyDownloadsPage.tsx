import React from 'react';
import { FileSpreadsheet, FileText, Download } from 'lucide-react';
import { DownloadRecord } from '../../types';

interface MyDownloadsPageProps {
  downloads: DownloadRecord[];
  onRedownload: (record: DownloadRecord) => void;
}

export const MyDownloadsPage: React.FC<MyDownloadsPageProps> = ({
  downloads,
  onRedownload,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">My Downloads</h1>
        <p className="text-xs text-[#475569]">History of your exported Excel and PDF lead reports.</p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F0FDF4] border-b border-[#E2E8F0] text-[#475569] uppercase">
              <th className="p-3">File Name</th>
              <th className="p-3">Date</th>
              <th className="p-3">Format</th>
              <th className="p-3">Rows</th>
              <th className="p-3">Filters Used</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {downloads.map((d) => (
              <tr key={d.id} className="hover:bg-[#F0FDF4]/40">
                <td className="p-3 font-semibold text-[#0F172A]">{d.fileName}</td>
                <td className="p-3 text-[#475569]">{d.date}</td>
                <td className="p-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#064E3B] font-semibold">
                    {d.format === 'Excel' ? (
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                    ) : (
                      <FileText className="w-3.5 h-3.5" />
                    )}
                    {d.format}
                  </span>
                </td>
                <td className="p-3 font-semibold text-[#0F172A]">{d.rowCount}</td>
                <td className="p-3 text-[#475569]">{d.filtersUsed}</td>
                <td className="p-3">
                  <button
                    onClick={() => onRedownload(d)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-semibold hover:bg-[#022C22] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Re-download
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
