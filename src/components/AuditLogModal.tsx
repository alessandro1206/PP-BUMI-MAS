import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { FileText, Filter, X, Clock, Search } from 'lucide-react';

export const AuditLogModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { auditLogs } = useApp();
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filteredLogs = auditLogs.filter((log) => {
    const matchRole = filterRole === 'ALL' || log.role === filterRole;
    const matchSearch =
      searchTerm === '' ||
      log.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action_description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.details && log.details.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchRole && matchSearch;
  });

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Log Aktivitas Pengguna"
    >
      <div className="bg-[var(--bg-surface)] text-[var(--text-strong)] rounded-[12px] max-w-4xl w-full p-5 sm:p-6 space-y-5 shadow-2xl border border-[var(--border-strong)] relative max-h-[85vh] flex flex-col">
        <div className="flex justify-between items-center border-b border-[var(--border-line)] pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[8px] bg-[var(--brand-soft)] text-[var(--brand-text)] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--brand-text)] font-bold">
                SYSTEM AUDIT LOGS
              </span>
              <h3 className="text-lg font-bold text-[var(--text-strong)]">
                Buku Log Aktivitas Pengguna (Username &amp; Aksi)
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-[8px] border border-[var(--border-line)] text-[var(--text-muted)] hover:text-[var(--text-strong)] hover:bg-[var(--bg-subtle)] flex items-center justify-center"
            aria-label="Tutup log audit"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Cari username atau deskripsi aksi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full min-h-[40px] pl-9 pr-3 py-2 erp-input text-xs font-medium outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[var(--text-muted)]" />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="min-h-[40px] px-3 py-2 erp-input text-xs font-semibold outline-none"
            >
              <option value="ALL">Semua Peran / Role</option>
              <option value="SUPER_ADMIN">Role: SUPER ADMIN</option>
              <option value="OWNER">Role: OWNER</option>
              <option value="ADMIN1">Role: ADMIN 1</option>
              <option value="ADMIN2">Role: ADMIN 2</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-muted)] text-xs bg-[var(--bg-subtle)] rounded-[8px] border border-[var(--border-line)]">
              Tidak ada log aktivitas yang cocok dengan pencarian Anda.
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-line)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold bg-[var(--brand-soft)] text-[var(--brand-text)] px-2 py-0.5 rounded-[6px]">
                      User: {log.username}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-line)] text-[var(--text-body)]">
                      {log.role}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{log.timestamp}</span>
                    </span>
                  </div>
                  <div className="font-bold text-[var(--text-strong)] text-sm">{log.action_description}</div>
                  {log.details && <p className="text-[var(--text-muted)] text-xs font-mono">{log.details}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
