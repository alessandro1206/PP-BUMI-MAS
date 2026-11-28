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
import { BlurFade } from './magicui/blur-fade';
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
          1. SESSION COMMAND HEADER
          ========================================================================= */}
      <Card className="relative overflow-hidden p-5 sm:p-6">
        <GajahOlingCornerFiligree className="w-28 h-28 absolute top-0 right-0" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="brand" className="font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-erp-brand" />
                <span>Kilang Srono · Aktif</span>
              </Badge>
              <Badge className="font-mono">
                <Clock className="w-3.5 h-3.5 text-erp-muted" />
                <span>{currentDateFormatted}</span>
              </Badge>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <GajahOlingSeal className="hidden sm:block w-10 h-10" />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-erp-strong tracking-tight">
                  Pusat Stasiun Kerja PP Bumi Mas
                </h1>
                <p className="text-xs sm:text-sm text-erp-body max-w-2xl">
                  Konsol operasional terpadu kilang Banyuwangi. Pilih unit kerja di bawah sesuai tanggung jawab shift Anda.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 bg-erp-subtle p-3 rounded-[10px] border border-erp-line shrink-0">
            <div className="flex items-center gap-2.5 px-1">
              <div className="w-8 h-8 rounded-control bg-erp-brand-soft text-erp-brand-text flex items-center justify-center">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-erp-strong">
                  {currentUser ? currentUser.name : 'Staf Internal'}
                </div>
                <div className="text-[11px] font-mono text-erp-muted">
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
                <ExternalLink className="w-3.5 h-3.5 text-erp-muted" />
                <span>Web Publik</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={logout}
                className="min-h-[40px] text-xs text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* =========================================================================
          2. REAL LIVE MILL TELEMETRY (NumberTicker + Strict AppContext Values)
          ========================================================================= */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-erp-muted">Truk Antre Harga</div>
          <div className="text-2xl font-bold text-erp-strong">
            <NumberTicker value={pendingTransferCount} />
          </div>
          <div className="text-xs text-erp-body">
            {scheduledH1Count} dijadwalkan transfer H-1
          </div>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-erp-muted">Stok Bahan Stapel</div>
          <div className="text-2xl font-bold text-erp-strong">
            <NumberTicker value={totalStapelTon} decimalPlaces={1} suffix=" Ton" />
          </div>
          <div className="text-xs text-erp-body">{stapelPiles.length} tumpukan aktif</div>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-erp-muted">Stok Beras Jadi</div>
          <div className="text-2xl font-bold text-erp-strong">
            <NumberTicker value={totalFinishedTon} decimalPlaces={1} suffix=" Ton" />
          </div>
          <div className="text-xs text-erp-body">{products.length} SKU kemasan</div>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-erp-muted">Surat Jalan / DO Aktif</div>
          <div className="text-2xl font-bold text-erp-strong">
            <NumberTicker value={activeDOCount} />
          </div>
          <div className="text-xs text-erp-body">Total {deliveryOrders.length} dokumen DO</div>
        </Card>
      </section>

      <GajahOlingDivider label="Unit Operasional Pabrik" />

      {/* =========================================================================
          3. WORKSTATION MODULES GRID
          ========================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {showAdmin1 && (
          <BlurFade delay={0.02}>
            <Card className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-control bg-erp-brand-soft text-erp-brand-text flex items-center justify-center shrink-0">
                      <Scale className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-erp-strong">Pos Timbangan &amp; Kasir Kecil</h2>
                      <p className="text-xs font-mono text-erp-brand-text">Admin 1 · Jembatan Timbang &amp; DO</p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-erp-body leading-relaxed">
                  Penimbangan truk RS-232 dan kamera plat nomor, validasi rafaksi QC, pembuatan surat jalan DO, kas kecil harian, serta piutang customer.
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-erp-line text-xs">
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_16')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Timbangan &amp; STT
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_15')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    DO &amp; Surat Jalan
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_31')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Kas Kecil Harian
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_RECEIVABLES')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Piutang Customer
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN1', 'SCREEN_FINISHED_GOODS_BUFFER')} className="col-span-2 min-h-[40px] px-3 py-1.5 rounded-control bg-erp-brand-soft text-erp-brand-text border border-erp-brand/25 text-left font-bold truncate">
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
          </BlurFade>
        )}

        {showAdmin2 && (
          <BlurFade delay={0.06}>
            <Card className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-control bg-erp-brand-soft text-erp-brand-text flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-erp-strong">Gudang &amp; Produksi Milling</h2>
                      <p className="text-xs font-mono text-erp-brand-text">Admin 2 · Cor Harian &amp; Logistik Sak</p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-erp-body leading-relaxed">
                  Eksekusi rencana cor stapel, stok sak harian, opname hasil samping (menir, katul, broken), serta tally muat karung ke bak truk.
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-erp-line text-xs">
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_42')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Rencana Cor
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_8')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Permintaan Sak
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_36')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Opname Limbah
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_24')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Tally Muat Truk
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('ADMIN2', 'SCREEN_BERAS_STOCK')} className="col-span-2 min-h-[40px] px-3 py-1.5 rounded-control bg-erp-brand-soft text-erp-brand-text border border-erp-brand/25 text-left font-bold truncate">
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
          </BlurFade>
        )}

        {showOwner && (
          <BlurFade delay={0.1}>
            <Card className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-control bg-erp-brand-soft text-erp-brand-text flex items-center justify-center shrink-0">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-erp-strong">Kas Utama &amp; Keuangan Owner</h2>
                      <p className="text-xs font-mono text-erp-brand-text">Penetapan Harga H-1 &amp; Transfer H-Day</p>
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

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-erp-line text-xs">
                  <button type="button" onClick={() => handleEnterWorkstation('OWNER', 'SCREEN_13')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Harga &amp; Jadwal H-1
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('OWNER', 'SCREEN_38')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Rekap Hutang H-1
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('OWNER', 'SCREEN_4')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Transfer H-Day BCA
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('OWNER', 'SCREEN_FAKTUR_JUAL')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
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
          </BlurFade>
        )}

        {showSuperAdmin && (
          <BlurFade delay={0.14}>
            <Card className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-control bg-erp-brand-soft text-erp-brand-text flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-erp-strong">Akuntansi &amp; Pajak SAK EMKM</h2>
                      <p className="text-xs font-mono text-erp-brand-text">Jurnal Umum, Neraca &amp; Audit Sistem</p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-erp-body leading-relaxed">
                  Jurnal transaksi otomatis, neraca saldo dan posisi keuangan Aktiva vs Pasiva, buku biaya operasional, serta manajemen hak akses user.
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-erp-line text-xs">
                  <button type="button" onClick={() => handleEnterWorkstation('SUPER_ADMIN', 'SCREEN_SUPER_ADMIN_ACCOUNTING')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Jurnal &amp; Neraca SAK
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('SUPER_ADMIN', 'SCREEN_EXPENSE_BOOK')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Buku Kas &amp; Biaya
                  </button>
                  <button type="button" onClick={() => setShowAuditModal(true)} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
                    Log Audit Aktivitas
                  </button>
                  <button type="button" onClick={() => handleEnterWorkstation('SUPER_ADMIN', 'SCREEN_USER_MGMT')} className="min-h-[40px] px-3 py-1.5 rounded-control bg-erp-subtle hover:border-erp-brand border border-erp-line text-left font-semibold text-erp-strong truncate transition-colors">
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
          </BlurFade>
        )}
      </section>

      {/* =========================================================================
          4. STAGESHOW MILL OVERVIEW + MASTER DATA & CLOUDFLARE D1 CONSOLE
          ========================================================================= */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <Card className="xl:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-erp-strong">Alur Sinkronisasi Produksi ke Cloudflare D1</h3>
              <p className="text-xs text-erp-muted">Gambaran hubungan rencana cor gudang dan sinkronisasi database cloud.</p>
            </div>
          </div>
          <MillingFlowStage />
        </Card>

        <div className="xl:col-span-5 space-y-5">
          {/* Quick Master Data Tray */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-control bg-erp-brand-soft text-erp-brand-text flex items-center justify-center shrink-0">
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

          {/* Cloudflare D1 Primary Database & Backup Console */}
          <Card className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-erp-brand-text shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-erp-strong">Cloudflare D1 Database &amp; Backup</h3>
                  <p className="text-[11px] font-mono text-erp-muted mt-0.5">
                    Status:{' '}
                    <span className={syncStatus === 'ONLINE' ? 'text-[var(--status-ok)] font-bold' : 'text-[var(--status-warn)] font-bold'}>
                      {syncStatus === 'ONLINE' ? `ONLINE (Revisi #${dbRevision})` : syncStatus === 'SYNCING' ? 'MENYINKRONKAN...' : 'CACHE LOKAL'}
                    </span>
                    {lastSyncedAt ? ` · ${lastSyncedAt}` : ''}
                  </p>
                </div>
              </div>
            </div>

            {syncFeedback && (
              <div className="p-2.5 rounded-control bg-erp-brand-soft text-erp-brand-text text-xs font-medium">
                {syncFeedback}
              </div>
            )}

            <div className="space-y-2">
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

              <label className="min-h-[38px] flex-1 px-3 py-1.5 rounded-control border border-erp-line bg-erp-surface hover:bg-erp-subtle text-erp-strong text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition">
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
