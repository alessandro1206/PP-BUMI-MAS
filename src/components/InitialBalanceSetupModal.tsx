import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { InitialPayableItem, InitialReceivableItem } from '../types';
import { Wallet, Building2, Plus, Trash2, CheckCircle2, X, Scale, DollarSign } from 'lucide-react';

interface InitialBalanceSetupModalProps {
  onClose: () => void;
}

export const InitialBalanceSetupModal: React.FC<InitialBalanceSetupModalProps> = ({ onClose }) => {
  const { saveAllInitialSetup, bankBalance, cashBalance } = useApp();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const [kasBalanceInput, setKasBalanceInput] = useState<number>(cashBalance || 20000000);
  const [bankBalanceInput, setBankBalanceInput] = useState<number>(bankBalance || 1450000000);
  const [stapelStockKg, setStapelStockKg] = useState<number>(30000);
  const [sakStockPcs, setSakStockPcs] = useState<number>(2500);

  const [payables, setPayables] = useState<InitialPayableItem[]>([
    {
      id: '1',
      supplier_name: 'Suplier H. Ahmad (Gabah Jombang)',
      bank_name: 'BCA',
      bank_account_number: '0129384751',
      invoice_no: 'NOTA-GABAH-08',
      amount: 45000000,
      notes: 'Utang transaksi gabah sebelum ERP',
    },
  ]);

  const [receivables, setReceivables] = useState<InitialReceivableItem[]>([
    {
      id: '1',
      customer_name: 'BUMI SUBUR SURABAYA',
      brand_aka: 'DM',
      invoice_no: 'SJ-DM-088',
      amount: 85000000,
      notes: 'Piutang penjualan nota DM sebelum ERP',
    },
    {
      id: '2',
      customer_name: 'BUMI SUBUR SURABAYA',
      brand_aka: 'BCAMP',
      invoice_no: 'SJ-BCAMP-04',
      amount: 62000000,
      notes: 'Piutang penjualan nota BCAMP sebelum ERP',
    },
  ]);

  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleAddPayableRow = () => {
    setPayables((prev) => [
      ...prev,
      { id: Date.now().toString(), supplier_name: '', bank_name: 'BCA', bank_account_number: '', invoice_no: '', amount: 0 },
    ]);
  };

  const handleRemovePayableRow = (id: string) => {
    setPayables((prev) => prev.filter((p) => p.id !== id));
  };

  const handlePayableChange = (id: string, field: keyof InitialPayableItem, val: string | number) => {
    setPayables((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: val } : p)));
  };

  const handleAddReceivableRow = () => {
    setReceivables((prev) => [
      ...prev,
      { id: Date.now().toString(), customer_name: 'BUMI SUBUR SURABAYA', brand_aka: 'DM', invoice_no: '', amount: 0 },
    ]);
  };

  const handleRemoveReceivableRow = (id: string) => {
    setReceivables((prev) => prev.filter((r) => r.id !== id));
  };

  const handleReceivableChange = (id: string, field: keyof InitialReceivableItem, val: string | number) => {
    setReceivables((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validPayables = payables.filter((p) => p.supplier_name.trim() !== '' && p.amount > 0);
    const validReceivables = receivables.filter((r) => r.customer_name.trim() !== '' && r.amount > 0);

    saveAllInitialSetup({
      kas_balance: kasBalanceInput,
      bank_balance: bankBalanceInput,
      payables: validPayables,
      receivables: validReceivables,
      stapel_stock_kg: stapelStockKg,
      sak_stock_pcs: sakStockPcs,
    });

    setSuccessMsg('Seluruh Saldo Awal Keuangan, Utang, Piutang & Stok Bawaan Berhasil Disimpan.');
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Setting Saldo Awal"
    >
      <div className="bg-[var(--bg-surface)] text-[var(--text-strong)] rounded-[12px] max-w-4xl w-full p-5 sm:p-7 space-y-6 shadow-2xl border border-[var(--border-strong)] max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start border-b border-[var(--border-line)] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[8px] bg-[var(--brand-soft)] text-[var(--brand-text)] flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-[var(--brand-text)] tracking-wider">
                INITIAL BALANCE SETUP
              </span>
              <h2 className="text-lg font-bold text-[var(--text-strong)]">
                Setting Saldo Awal Transaksi &amp; Pembukuan Bawaan
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Input Saldo Kas/Bank, Utang Suplier Lama, Piutang Pelanggan Lama, dan Stok Awal.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-[8px] border border-[var(--border-line)] text-[var(--text-muted)] hover:text-[var(--text-strong)] hover:bg-[var(--bg-subtle)] flex items-center justify-center"
            aria-label="Tutup modal saldo awal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMsg && (
          <div className="p-3.5 bg-[var(--status-ok-bg)] border border-[var(--status-ok)]/30 text-[var(--status-ok)] rounded-[8px] text-xs font-bold flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          {/* SECTION 1 */}
          <div className="bg-[var(--bg-subtle)] p-4 sm:p-5 rounded-[10px] border border-[var(--border-line)] space-y-3">
            <h3 className="font-bold text-sm text-[var(--text-strong)] flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[var(--brand-text)]" />
              <span>1. Saldo Awal Kas &amp; Bank BCA</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-body)] mb-1">
                  Saldo Awal Kas Brankas Kantor (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={kasBalanceInput}
                  onChange={(e) => setKasBalanceInput(parseFloat(e.target.value) || 0)}
                  className="w-full min-h-[40px] px-3 py-2 erp-input font-mono text-sm font-bold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-body)] mb-1">
                  Saldo Awal Bank BCA Utama (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={bankBalanceInput}
                  onChange={(e) => setBankBalanceInput(parseFloat(e.target.value) || 0)}
                  className="w-full min-h-[40px] px-3 py-2 erp-input font-mono text-sm font-bold outline-none"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2 */}
          <div className="bg-[var(--bg-subtle)] p-4 sm:p-5 rounded-[10px] border border-[var(--border-line)] space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-bold text-sm text-[var(--text-strong)] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[var(--status-warn)]" />
                <span>2. Saldo Awal Utang Suplier</span>
              </h3>
              <button
                type="button"
                onClick={handleAddPayableRow}
                className="min-h-[36px] px-3 py-1.5 erp-btn-secondary text-xs inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Baris</span>
              </button>
            </div>

            <div className="space-y-2">
              {payables.length === 0 ? (
                <div className="p-3 text-center text-[var(--text-muted)] text-xs">Tidak ada utang bawaan terdaftar.</div>
              ) : (
                payables.map((p) => (
                  <div
                    key={p.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-[var(--bg-surface)] p-3 rounded-[8px] border border-[var(--border-line)] items-center"
                  >
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        placeholder="Nama Suplier"
                        value={p.supplier_name}
                        onChange={(e) => handlePayableChange(p.id, 'supplier_name', e.target.value)}
                        className="w-full min-h-[36px] px-2.5 py-1.5 erp-input text-xs font-semibold outline-none"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        placeholder="No. Nota / Faktur"
                        value={p.invoice_no}
                        onChange={(e) => handlePayableChange(p.id, 'invoice_no', e.target.value)}
                        className="w-full min-h-[36px] px-2.5 py-1.5 erp-input text-xs font-mono outline-none"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="number"
                        placeholder="Nominal Utang (Rp)"
                        value={p.amount}
                        onChange={(e) => handlePayableChange(p.id, 'amount', parseFloat(e.target.value) || 0)}
                        className="w-full min-h-[36px] px-2.5 py-1.5 erp-input text-xs font-mono font-bold outline-none"
                      />
                    </div>
                    <div className="sm:col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemovePayableRow(p.id)}
                        className="p-2 text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)] rounded-[6px]"
                        aria-label="Hapus baris utang"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* SECTION 3 */}
          <div className="bg-[var(--bg-subtle)] p-4 sm:p-5 rounded-[10px] border border-[var(--border-line)] space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-bold text-sm text-[var(--text-strong)] flex items-center gap-2">
                <Scale className="w-4 h-4 text-[var(--brand-text)]" />
                <span>3. Saldo Awal Piutang Pelanggan</span>
              </h3>
              <button
                type="button"
                onClick={handleAddReceivableRow}
                className="min-h-[36px] px-3 py-1.5 erp-btn-secondary text-xs inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Baris</span>
              </button>
            </div>

            <div className="space-y-2">
              {receivables.length === 0 ? (
                <div className="p-3 text-center text-[var(--text-muted)] text-xs">Tidak ada piutang bawaan terdaftar.</div>
              ) : (
                receivables.map((r) => (
                  <div
                    key={r.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-[var(--bg-surface)] p-3 rounded-[8px] border border-[var(--border-line)] items-center"
                  >
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        placeholder="Nama Pelanggan"
                        value={r.customer_name}
                        onChange={(e) => handleReceivableChange(r.id, 'customer_name', e.target.value)}
                        className="w-full min-h-[36px] px-2.5 py-1.5 erp-input text-xs font-semibold outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        placeholder="Merek"
                        value={r.brand_aka}
                        onChange={(e) => handleReceivableChange(r.id, 'brand_aka', e.target.value)}
                        className="w-full min-h-[36px] px-2.5 py-1.5 erp-input text-xs font-bold outline-none"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        placeholder="No. Nota / SJ"
                        value={r.invoice_no}
                        onChange={(e) => handleReceivableChange(r.id, 'invoice_no', e.target.value)}
                        className="w-full min-h-[36px] px-2.5 py-1.5 erp-input text-xs font-mono outline-none"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="number"
                        placeholder="Nominal Piutang (Rp)"
                        value={r.amount}
                        onChange={(e) => handleReceivableChange(r.id, 'amount', parseFloat(e.target.value) || 0)}
                        className="w-full min-h-[36px] px-2.5 py-1.5 erp-input text-xs font-mono font-bold outline-none"
                      />
                    </div>
                    <div className="sm:col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveReceivableRow(r.id)}
                        className="p-2 text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)] rounded-[6px]"
                        aria-label="Hapus baris piutang"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* SECTION 4 */}
          <div className="bg-[var(--bg-subtle)] p-4 sm:p-5 rounded-[10px] border border-[var(--border-line)] space-y-3">
            <h3 className="font-bold text-sm text-[var(--text-strong)]">4. Stok Fisik Awal Beras &amp; Karung Sak</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-body)] mb-1">
                  Total Stok Beras Gudang Awal (KG)
                </label>
                <input
                  type="number"
                  required
                  value={stapelStockKg}
                  onChange={(e) => setStapelStockKg(parseFloat(e.target.value) || 0)}
                  className="w-full min-h-[40px] px-3 py-2 erp-input font-mono text-sm font-bold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-body)] mb-1">
                  Total Stok Karung Sak Kemasan Awal (PCS)
                </label>
                <input
                  type="number"
                  required
                  value={sakStockPcs}
                  onChange={(e) => setSakStockPcs(parseFloat(e.target.value) || 0)}
                  className="w-full min-h-[40px] px-3 py-2 erp-input font-mono text-sm font-bold outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[var(--border-line)]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 py-2.5 erp-btn-secondary text-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-6 py-2.5 erp-btn-primary text-xs inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Semua Saldo Awal</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
