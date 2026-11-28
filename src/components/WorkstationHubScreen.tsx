import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Scale,
  Package,
  Shield,
  FileSpreadsheet,
  ChevronRight,
  UserCheck,
  LogOut,
  ExternalLink,
  BookOpen,
  Clock,
  Database,
  Calendar,
  Download,
  Upload,
} from 'lucide-react';
import { RoleType } from '../types';
import { AuditLogModal } from './AuditLogModal';
import { MillingFlowStage } from './stages/MillingFlowStage';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { NumberTicker } from './magicui/number-ticker';
import { GajahOlingDivider, GajahOlingSeal, GajahOlingCornerFiligree } from './banyuwangi/GajahOlingMotif';

export const WorkstationHubScreen: React.FC = () => {
  const {
    setRole,
    setActiveScreen,
    currentUser,
    logout,
    weighbridgeInList,
    stapelPiles,
    products,
    deliveryOrders,
    syncServerUrl,
    setSyncServerUrl,
    syncStatus,
    dbRevision,
    lastSyncedAt,
    pushSyncNow,
    pullSyncNow,
    exportFullBackupJSON,
    importFullBackupJSON,
  } = useApp();

  const [showAuditModal, setShowAuditModal] = useState<boolean>(false);
  const [syncUrlDraft, setSyncUrlDraft] = useState<string>(syncServerUrl || '');
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const pendingTransferCount = weighbridgeInList.filter(
    (w) => w.status !== 'MASUK' && w.ticket_type !== 'OUTBOUND_DO' && w.transfer_status === 'PENDING_PRICE'
  ).length;
  const scheduledH1Count = weighbridgeInList.filter((w) => w.transfer_status === 'SCHEDULED_H1').length;
  const totalStapelTon = stapelPiles.reduce((acc, p) => acc + (p.stock_kg || 0), 0) / 1000;
  const totalFinishedTon = products.reduce((acc, p) => acc + (p.finished_goods_stock_kg || 0), 0) / 1000;
  const activeDOCount = deliveryOrders.filter((d) => d.status !== 'SHIPPED' && d.status !== 'TERKIRIM').length;

  const handleEnterWorkstation = (targetRole: RoleType, targetScreen: string) => {
    setRole(targetRole);
    setActiveScreen(targetScreen);
  };

  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';
  const showAdmin1 = isSuperAdmin || currentUser?.role === 'ADMIN1';
  const showAdmin2 = isSuperAdmin || currentUser?.role === 'ADMIN2';
  const showOwner = isSuperAdmin || currentUser?.role === 'OWNER';
  const showSuperAdmin = isSuperAdmin;

  const getRoleLabel = (r?: RoleType) => {
    if (r === 'ADMIN1') return 'Pos Timbangan & Kasir Kecil';
    if (r === 'ADMIN2') return 'Gudang & Produksi Milling';
    if (r === 'OWNER') return 'Kas Utama & Keuangan';
    if (r === 'SUPER_ADMIN') return 'Super Admin & Akuntansi';
    return 'Staf Operasional Pabrik';
  };

  const currentDateFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-6">
      {/* =========================================================================
          1. PASSIONFROOT PAPER WHITE SESSION HEADER
          ========================================================================= */}
      <Card className="relative overflow-hidden p-5 sm:p-6">
        <GajahOlingCornerFiligree className="w-28 h-28 absolute top-0 right-0" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <GajahOlingSeal className="hidden sm:block w-11 h-11 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h1 className="font-serif text-[28px] sm:text-[36px] font-normal text-erp-strong tracking-[-0.013em] leading-[1.2]">
                Pusat Stasiun Kerja PP Bumi Mas
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-erp-muted">
                <span>Konsol operasional kilang Srono, Banyuwangi</span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Clock className="w-3.5 h-3.5 text-[#8200db] dark:text-[#dab2ff]" />
                  <span>{currentDateFormatted}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 bg-erp-canvas p-3 rounded-[12px] border border-erp-line shrink-0">
            <div className="flex items-center gap-2.5 px-1">
              <div className="w-9 h-9 rounded-full bg-[#f3e8ff] border border-[#dab2ff] text-[#8200db] flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-erp-strong">
                  {currentUser ? currentUser.name : 'Staf Internal'}
                </div>
                <div className="text-[11px] text-erp-muted">
                  {getRoleLabel(currentUser?.role)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setRole('PORTAL');
                  setActiveScreen('SCREEN_5');
                }}
                className="min-h-[40px] text-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Web Publik</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={logout}
                className="min-h-[40px] text-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* =========================================================================
          2. 4-COLUMN PASSIONFROOT METRIC CARDS (Paper White + Warm oklch Shadow)
          ========================================================================= */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 sm:p-5 space-y-1.5 shadow-pf-card">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#99978f]">Truk Antre Harga</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#b26bf5]" />
          </div>
          <div className="text-2xl font-semibold tracking-[-0.012em] text-erp-strong">
            <NumberTicker value={pendingTransferCount} />
          </div>
          <div className="text-xs font-medium text-[#00a63e]">
            {scheduledH1Count} dijadwalkan H-1
          </div>
        </Card>

        <Card className="p-4 sm:p-5 space-y-1.5 shadow-pf-card">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#99978f]">Stok Bahan Stapel</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff9147]" />
          </div>
          <div className="text-2xl font-semibold tracking-[-0.012em] text-erp-strong">
            <NumberTicker value={totalStapelTon} decimalPlaces={1} suffix=" Ton" />
          </div>
          <div className="text-xs text-erp-muted">{stapelPiles.length} tumpukan aktif</div>
        </Card>

        <Card className="p-4 sm:p-5 space-y-1.5 shadow-pf-card">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#99978f]">Stok Beras Jadi</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#58df8c]" />
          </div>
          <div className="text-2xl font-semibold tracking-[-0.012em] text-erp-strong">
            <NumberTicker value={totalFinishedTon} decimalPlaces={1} suffix=" Ton" />
          </div>
          <div className="text-xs text-erp-muted">{products.length} SKU kemasan</div>
        </Card>

        <Card className="p-4 sm:p-5 space-y-1.5 shadow-pf-card">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#99978f]">Surat Jalan / DO</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#4ad5e8]" />
          </div>
          <div className="text-2xl font-semibold tracking-[-0.012em] text-erp-strong">
            <NumberTicker value={activeDOCount} />
          </div>
          <div className="text-xs text-erp-muted">Total {deliveryOrders.length} dokumen</div>
        </Card>
      </section>

      <GajahOlingDivider label="Unit Operasional Pabrik" />

      {/* =========================================================================
          3. WORKSTATION MODULES GRID (12px Paper White + Chromatic Punctuation)
          ========================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {showAdmin1 && (
          <Card className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[12px] bg-[#f3e8ff] border border-[#dab2ff] text-[#8200db] flex items-center justify-center shrink-0">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-erp-strong">Pos Timbangan &amp; Kasir Kecil</h2>
                    <p className="text-xs text-erp-muted">Admin 1 · Jembatan Timbang &amp; DO</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-erp-body leading-relaxed">
                Penimbangan truk RS-232 dan kamera plat nomor, validasi rafaksi QC, pembuatan surat jalan DO, kas kecil harian, serta piutang customer.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-erp-line text-xs">
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_16')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Timbangan &amp; STT
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_15')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  DO &amp; Surat Jalan
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_31')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Kas Kecil Harian
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_RECEIVABLES')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Piutang Customer
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_FINISHED_GOODS_BUFFER')} className="col-span-2 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-[#f3e8ff] border border-[#dab2ff] text-[#1d1d1c] text-left font-semibold truncate hover:bg-[#ead6ff] transition">
                  Gudang Barang Jadi &amp; Rencana Cor Minimal
                </button>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_16')}
              className="w-full justify-between text-xs"
            >
              <span>Masuk Konsol Admin 1 (Timbangan)</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Card>
        )}

        {showAdmin2 && (
          <Card className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[12px] bg-[#ffedd5] border border-[#ff9147]/50 text-[#eb6928] flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-erp-strong">Gudang &amp; Produksi Milling</h2>
                    <p className="text-xs text-erp-muted">Admin 2 · Cor Harian &amp; Logistik Sak</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-erp-body leading-relaxed">
                Eksekusi rencana cor stapel, stok sak harian, opname hasil samping (menir, katul, broken), serta tally muat karung ke bak truk.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-erp-line text-xs">
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_42')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Rencana Cor
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_8')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Permintaan Sak
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_36')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Opname Limbah
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_24')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Tally Muat Truk
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_BERAS_STOCK')} className="col-span-2 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-[#dcfce7] border border-[#58df8c]/60 text-[#1d1d1c] text-left font-semibold truncate hover:opacity-90 transition">
                  Buku Stok Beras, Kartu Stok &amp; Penjualan Limbah
                </button>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_42')}
              className="w-full justify-between text-xs"
            >
              <span>Masuk Konsol Admin 2 (Produksi)</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Card>
        )}

        {showOwner && (
          <Card className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[12px] bg-[#ffe747] text-[#1d1d1c] flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-erp-strong">Kas Utama &amp; Keuangan Owner</h2>
                    <p className="text-xs text-erp-muted">Penetapan Harga H-1 &amp; Transfer H-Day</p>
                  </div>
                </div>
                {pendingTransferCount > 0 && (
                  <Badge variant="gold" className="font-mono shrink-0">
                    {pendingTransferCount} Antre
                  </Badge>
                )}
              </div>

              <p className="text-xs text-erp-body leading-relaxed">
                Menetapkan harga beli suplier gabah/beras, mengeksekusi jadwal transfer BCA H-Day, dan memantau arus kas serta faktur penjualan.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-erp-line text-xs">
                <button type="button" onClick={() => handleEnterWorkstation('OWNER', 'SCREEN_13')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Harga &amp; Jadwal H-1
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('OWNER', 'SCREEN_38')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Rekap Hutang H-1
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('OWNER', 'SCREEN_4')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Transfer H-Day BCA
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('OWNER', 'SCREEN_FAKTUR_JUAL')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Faktur Penjualan
                </button>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => handleEnterWorkstation('OWNER', 'SCREEN_13')}
              className="w-full justify-between text-xs"
            >
              <span>Buka Kas Utama &amp; Harga Beli</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Card>
        )}

        {showSuperAdmin && (
          <Card className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[12px] bg-[#e0f2fe] border border-[#4ad5e8]/60 text-[#2c91af] flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-erp-strong">Akuntansi &amp; Pajak SAK EMKM</h2>
                    <p className="text-xs text-erp-muted">Jurnal Umum, Neraca &amp; Audit Sistem</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-erp-body leading-relaxed">
                Jurnal transaksi otomatis, neraca saldo dan posisi keuangan Aktiva vs Pasiva, buku biaya operasional, serta manajemen hak akses user.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-erp-line text-xs">
                <button type="button" onClick={() => handleEnterWorkstation('SUPER_ADMIN', 'SCREEN_SUPER_ADMIN_ACCOUNTING')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Jurnal &amp; Neraca SAK
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('SUPER_ADMIN', 'SCREEN_EXPENSE_BOOK')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Buku Kas &amp; Biaya
                </button>
                <button type="button" onClick={() => setShowAuditModal(true)} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Log Audit Aktivitas
                </button>
                <button type="button" onClick={() => handleEnterWorkstation('SUPER_ADMIN', 'SCREEN_USER_MGMT')} className="min-h-[40px] px-3 py-1.5 rounded-[12px] bg-erp-canvas hover:bg-erp-subtle border border-erp-line text-left font-medium text-erp-strong truncate transition">
                  Hak Akses User
                </button>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => handleEnterWorkstation('SUPER_ADMIN', 'SCREEN_SUPER_ADMIN_ACCOUNTING')}
              className="w-full justify-between text-xs"
            >
              <span>Buka Konsol Akuntansi</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Card>
        )}
      </section>

      {/* =========================================================================
          4. STAGESHOW MILL OVERVIEW + MASTER DATA & CLOUDFLARE D1 CONSOLE
          ========================================================================= */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <Card className="xl:col-span-7 p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-erp-strong">
              Alur Sinkronisasi Produksi ke Cloudflare D1
            </h3>
            <p className="text-xs text-erp-muted">Gambaran hubungan rencana cor gudang dan sinkronisasi database cloud.</p>
          </div>
          <MillingFlowStage />
        </Card>

        <div className="xl:col-span-5 space-y-4">
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[12px] bg-[#f3e8ff] border border-[#dab2ff] text-[#8200db] flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-erp-strong">Data Master &amp; Kalender Kirim</h3>
                <p className="text-xs text-erp-muted">Suplier gabah, customer toko, stapel, laporan, dan jadwal armada.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveScreen('SCREEN_MASTER_SUPPLIER')} className="justify-start text-xs">
                Master Suplier
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveScreen('SCREEN_MASTER_CUSTOMER')} className="justify-start text-xs">
                Master Customer
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveScreen('SCREEN_MASTER_ITEM')} className="justify-start text-xs">
                Master Item &amp; Stapel
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveScreen('SCREEN_REPORTS')} className="justify-start text-xs">
                Laporan Keuangan
              </Button>
              <Button type="button" onClick={() => setActiveScreen('SCREEN_CALENDAR')} className="col-span-2 justify-between text-xs">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Kalender Jadwal Kirim &amp; DO Juwita</span>
                </span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-[#8200db] dark:text-[#dab2ff] shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-erp-strong">Cloudflare D1 Database &amp; Backup</h3>
                  <p className="text-[11px] font-mono text-erp-muted mt-0.5">
                    STATUS:{' '}
                    <span className="font-semibold text-[#00a63e]">
                      {syncStatus === 'ONLINE' ? `ONLINE (REV #${dbRevision})` : syncStatus === 'SYNCING' ? 'SYNCING...' : 'LOCAL CACHE'}
                    </span>
                    {lastSyncedAt ? ` · ${lastSyncedAt}` : ''}
                  </p>
                </div>
              </div>
            </div>

            {syncFeedback && (
              <div className="p-2.5 rounded-[12px] bg-[#f3e8ff] border border-[#dab2ff] text-[#8200db] text-xs font-medium">
                {syncFeedback}
              </div>
            )}

            <div className="space-y-2.5">
              <Input
                type="text"
                value={syncUrlDraft}
                onChange={(e) => setSyncUrlDraft(e.target.value)}
                placeholder="Default: https://pp-bumi-mas-erp.pp-bumi-mas.workers.dev"
                className="font-mono text-xs"
                aria-label="URL Endpoint Cloudflare Worker"
              />
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={async () => {
                    setSyncServerUrl(syncUrlDraft.trim());
                    const ok = await pushSyncNow(syncUrlDraft.trim());
                    setSyncFeedback(ok ? 'Data berhasil didorong ke Cloudflare D1.' : 'Gagal menghubungi D1 API, data tetap aman di cache lokal.');
                  }}
                  className="text-xs"
                >
                  Push ke D1
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    setSyncServerUrl(syncUrlDraft.trim());
                    const ok = await pullSyncNow(syncUrlDraft.trim());
                    setSyncFeedback(ok ? 'Data terbaru berhasil ditarik dari Cloudflare D1.' : 'Gagal menarik data dari Cloudflare D1.');
                  }}
                  className="text-xs"
                >
                  Pull dari D1
                </Button>
              </div>
            </div>

            <div className="pt-3 border-t border-erp-line flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={exportFullBackupJSON}
                className="flex-1 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh .JSON</span>
              </Button>

              <label className="min-h-[38px] flex-1 px-3.5 py-1.5 rounded-[12px] border border-erp-line-strong bg-erp-surface hover:bg-erp-subtle text-erp-strong text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition shadow-pf-content">
                <Upload className="w-3.5 h-3.5" />
                <span>Pulihkan .JSON</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const ok = importFullBackupJSON(String(reader.result || ''));
                      setSyncFeedback(ok ? 'Database berhasil dipulihkan dari file backup.' : 'Format file backup JSON tidak valid.');
                    };
                    reader.readAsText(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </Card>
        </div>
      </section>

      {showAuditModal && <AuditLogModal onClose={() => setShowAuditModal(false)} />}
    </div>
  );
};
