import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Scale,
  Wallet,
  FileText,
  Warehouse,
  Receipt,
  Package,
  Layers,
  Flame,
  TrendingDown,
  Truck,
  Shield,
  BookOpen,
  BarChart3,
  Key,
  Users,
  UserCheck,
  Calendar,
  Building2,
  ExternalLink,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { RoleType } from '../types';
import { GajahOlingSeal } from './banyuwangi/GajahOlingMotif';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export interface NavEntry {
  screen: string;
  label: string;
  shortLabel?: string;
  role: RoleType;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

export interface NavGroup {
  title: string;
  items: NavEntry[];
}

export const SCREEN_TITLES: Record<string, string> = {
  SCREEN_WORKSTATIONS: 'Pusat Stasiun Kerja',
  SCREEN_CALENDAR: 'Kalender Jadwal Kirim & DO',
  SCREEN_16: 'Pos Timbangan & Cetak STT',
  SCREEN_31: 'Kas Kecil Operasional',
  SCREEN_15: 'Delivery Order & Surat Jalan',
  SCREEN_FINISHED_GOODS_BUFFER: 'Gudang Barang Jadi & Buffer Cor',
  SCREEN_RECEIVABLES: 'Buku Piutang Customer',
  SCREEN_SAK_STOCK: 'Kartu Stok Karung Sak',
  SCREEN_BERAS_STOCK: 'Buku Stok Beras & Limbah',
  SCREEN_42: 'Rencana Cor Produksi',
  SCREEN_8: 'Permintaan Karung Sak',
  SCREEN_36: 'Opname Limbah (Menir & Katul)',
  SCREEN_24: 'Tally Pemuatan Truk',
  SCREEN_39: 'Lembar Rencana Cor Harian',
  SCREEN_13: 'Penetapan Harga & Jadwal H-1',
  SCREEN_38: 'Rekap Hutang Suplier H-1',
  SCREEN_4: 'Eksekusi Transfer H-Day BCA',
  SCREEN_FAKTUR_JUAL: 'Faktur Penjualan & Penagihan',
  SCREEN_EXPENSE_BOOK: 'Buku Biaya Operasional',
  SCREEN_REPORTS: 'Laporan Keuangan Pabrik',
  SCREEN_USER_MGMT: 'Manajemen Akses Pengguna',
  SCREEN_SUPER_ADMIN_ACCOUNTING: 'Akuntansi & Neraca SAK EMKM',
  SCREEN_MASTER_SUPPLIER: 'Master Data Suplier Gabah',
  SCREEN_MASTER_CUSTOMER: 'Master Data Customer',
  SCREEN_MASTER_ITEM: 'Master Produk & Stapel',
};

export function useRoleNavGroups(): NavGroup[] {
  const { currentUser, weighbridgeInList } = useApp();
  const userRole = currentUser?.role;
  const isSuper = userRole === 'SUPER_ADMIN';

  const pendingPriceCount = weighbridgeInList.filter(
    (w) => w.status !== 'MASUK' && w.ticket_type !== 'OUTBOUND_DO' && w.transfer_status === 'PENDING_PRICE'
  ).length;

  const groups: NavGroup[] = [
    {
      title: 'Utama',
      items: [
        { screen: 'SCREEN_WORKSTATIONS', label: 'Pusat Stasiun Kerja', shortLabel: 'Hub', role: userRole || 'ADMIN1', icon: Building2 },
        { screen: 'SCREEN_CALENDAR', label: 'Kalender Jadwal', shortLabel: 'Kalender', role: userRole || 'ADMIN1', icon: Calendar },
      ],
    },
  ];

  if (isSuper || userRole === 'ADMIN1') {
    groups.push({
      title: 'Pos Timbangan & Kasir',
      items: [
        { screen: 'SCREEN_16', label: 'Timbangan STT', shortLabel: 'Timbang', role: 'ADMIN1', icon: Scale },
        { screen: 'SCREEN_15', label: 'DO & Surat Jalan', shortLabel: 'DO Kirim', role: 'ADMIN1', icon: FileText },
        { screen: 'SCREEN_31', label: 'Kas Kecil', shortLabel: 'Kas Kecil', role: 'ADMIN1', icon: Wallet },
        { screen: 'SCREEN_FINISHED_GOODS_BUFFER', label: 'Gudang Buffer Cor', shortLabel: 'Buffer', role: 'ADMIN1', icon: Warehouse },
        { screen: 'SCREEN_RECEIVABLES', label: 'Piutang Customer', shortLabel: 'Piutang', role: 'ADMIN1', icon: Receipt },
        { screen: 'SCREEN_SAK_STOCK', label: 'Stok Karung Sak', shortLabel: 'Stok Sak', role: 'ADMIN1', icon: Package },
        { screen: 'SCREEN_BERAS_STOCK', label: 'Buku Stok Beras', shortLabel: 'Stok Beras', role: 'ADMIN1', icon: Layers },
      ],
    });
  }

  if (isSuper || userRole === 'ADMIN2') {
    groups.push({
      title: 'Produksi & Gudang',
      items: [
        { screen: 'SCREEN_42', label: 'Rencana Cor Harian', shortLabel: 'Cor', role: 'ADMIN2', icon: Flame },
        { screen: 'SCREEN_8', label: 'Permintaan Sak', shortLabel: 'Minta Sak', role: 'ADMIN2', icon: Package },
        { screen: 'SCREEN_36', label: 'Opname Limbah', shortLabel: 'Limbah', role: 'ADMIN2', icon: TrendingDown },
        { screen: 'SCREEN_24', label: 'Tally Muat Truk', shortLabel: 'Tally', role: 'ADMIN2', icon: Truck },
        { screen: 'SCREEN_39', label: 'Kertas Kerja Cor', shortLabel: 'Kertas Cor', role: 'ADMIN2', icon: FileText },
      ],
    });
  }

  if (isSuper || userRole === 'OWNER') {
    groups.push({
      title: 'Keuangan & Owner',
      items: [
        { screen: 'SCREEN_13', label: 'Harga & Jadwal H-1', shortLabel: 'Harga', role: 'OWNER', icon: Shield, badge: pendingPriceCount || undefined },
        { screen: 'SCREEN_38', label: 'Rekap Hutang H-1', shortLabel: 'Hutang', role: 'OWNER', icon: FileText },
        { screen: 'SCREEN_4', label: 'Transfer H-Day BCA', shortLabel: 'Transfer', role: 'OWNER', icon: Wallet },
        { screen: 'SCREEN_FAKTUR_JUAL', label: 'Faktur Jual', shortLabel: 'Faktur', role: 'OWNER', icon: Receipt },
        { screen: 'SCREEN_EXPENSE_BOOK', label: 'Buku Biaya', shortLabel: 'Biaya', role: 'OWNER', icon: Receipt },
        { screen: 'SCREEN_REPORTS', label: 'Laporan Keuangan', shortLabel: 'Laporan', role: 'OWNER', icon: BarChart3 },
        { screen: 'SCREEN_USER_MGMT', label: 'Akses Pengguna', shortLabel: 'User', role: 'OWNER', icon: Key },
      ],
    });
  }

  if (isSuper) {
    groups.push({
      title: 'Akuntansi SAK EMKM',
      items: [
        { screen: 'SCREEN_SUPER_ADMIN_ACCOUNTING', label: 'Neraca & Jurnal Umum', shortLabel: 'Neraca', role: 'SUPER_ADMIN', icon: BookOpen },
      ],
    });
  }

  if (isSuper || userRole === 'ADMIN1' || userRole === 'OWNER') {
    groups.push({
      title: 'Master Data',
      items: [
        { screen: 'SCREEN_MASTER_SUPPLIER', label: 'Master Suplier', shortLabel: 'Suplier', role: userRole || 'ADMIN1', icon: Users },
        { screen: 'SCREEN_MASTER_CUSTOMER', label: 'Master Customer', shortLabel: 'Customer', role: userRole || 'ADMIN1', icon: UserCheck },
        { screen: 'SCREEN_MASTER_ITEM', label: 'Item & Stapel', shortLabel: 'Item', role: userRole || 'ADMIN1', icon: Layers },
      ],
    });
  }

  return groups;
}

const SidebarInner: React.FC<{ onNavigate?: () => void; layoutGroup: string }> = ({
  onNavigate,
  layoutGroup,
}) => {
  const { activeScreen, setActiveScreen, setRole } = useApp();
  const { theme, toggleTheme } = useTheme();
  const groups = useRoleNavGroups();

  const handleSelect = (item: NavEntry) => {
    setRole(item.role);
    setActiveScreen(item.screen);
    onNavigate?.();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Brand Bar */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-erp-line shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveScreen('SCREEN_WORKSTATIONS');
            onNavigate?.();
          }}
          className="flex items-center gap-2.5 text-left min-w-0 rounded-control py-1 pr-2 hover:opacity-90 transition"
        >
          <GajahOlingSeal className="w-8 h-8" />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-erp-strong leading-tight truncate">
              PP BUMI MAS
            </span>
            <span className="block text-[11px] font-mono text-erp-muted leading-tight truncate">
              Srono, Banyuwangi
            </span>
          </span>
        </button>

        {onNavigate && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onNavigate}
            className="lg:hidden text-erp-muted"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </Button>
        )}
      </div>

      {/* Scrollable Role Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Navigasi Stasiun ERP">
        {groups.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-erp-muted">
              {group.title}
            </div>
            {group.items.map((item) => {
              const IconComp = item.icon;
              const isActive = activeScreen === item.screen;
              return (
                <button
                  key={item.screen}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`relative w-full min-h-[40px] px-2.5 py-1.5 rounded-control text-left text-[13px] flex items-center justify-between gap-2 transition-colors ${
                    isActive
                      ? 'text-erp-brand-text font-bold'
                      : 'text-erp-body hover:bg-erp-subtle hover:text-erp-strong font-medium'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`sidebar-active-pill-${layoutGroup}`}
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-control bg-erp-brand-soft border border-erp-brand/30"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                    <IconComp className={`w-4 h-4 shrink-0 ${isActive ? 'text-erp-brand-text' : 'text-erp-muted'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <Badge variant="gold" className="relative z-10 px-1.5 py-0 text-[10px] font-mono shrink-0">
                      {item.badge}
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Utility Actions */}
      <div className="p-3 border-t border-erp-line space-y-1.5 shrink-0">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={toggleTheme}
          className="w-full min-h-[42px] justify-start text-xs"
        >
          {theme === 'light' ? <Moon className="w-4 h-4 text-erp-muted" /> : <Sun className="w-4 h-4 text-erp-gold" />}
          <span className="truncate">{theme === 'light' ? 'Malam Kilang Ijen' : 'Pagi Sawah Srono'}</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setRole('PORTAL');
            setActiveScreen('SCREEN_5');
            onNavigate?.();
          }}
          className="w-full min-h-[42px] justify-start text-xs"
        >
          <ExternalLink className="w-4 h-4 text-erp-muted" />
          <span>Buka Portal Publik</span>
        </Button>
      </div>
    </div>
  );
};

export const AppShellSidebar: React.FC = () => {
  return (
    <aside className="hidden lg:flex flex-col w-[248px] shrink-0 bg-erp-chrome border-r border-erp-line sticky top-0 h-screen">
      <SidebarInner layoutGroup="desktop" />
    </aside>
  );
};

export const MobileSidebarDrawer: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu Navigasi ERP">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-[280px] max-w-[85vw] h-full bg-erp-chrome border-r border-erp-line-strong shadow-2xl"
          >
            <SidebarInner onNavigate={onClose} layoutGroup="mobile" />
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export const MobileBottomNav: React.FC = () => {
  const { activeScreen, setActiveScreen, setRole, currentUser } = useApp();
  const role = currentUser?.role;

  const quickTabs: Array<{ screen: string; label: string; role: RoleType; icon: React.FC<{ className?: string }> }> =
    role === 'OWNER'
      ? [
          { screen: 'SCREEN_WORKSTATIONS', label: 'Hub', role: 'OWNER', icon: Building2 },
          { screen: 'SCREEN_13', label: 'Harga', role: 'OWNER', icon: Shield },
          { screen: 'SCREEN_4', label: 'Transfer', role: 'OWNER', icon: Wallet },
          { screen: 'SCREEN_REPORTS', label: 'Laporan', role: 'OWNER', icon: BarChart3 },
        ]
      : role === 'ADMIN2'
      ? [
          { screen: 'SCREEN_WORKSTATIONS', label: 'Hub', role: 'ADMIN2', icon: Building2 },
          { screen: 'SCREEN_42', label: 'Cor', role: 'ADMIN2', icon: Flame },
          { screen: 'SCREEN_24', label: 'Tally', role: 'ADMIN2', icon: Truck },
          { screen: 'SCREEN_36', label: 'Limbah', role: 'ADMIN2', icon: TrendingDown },
        ]
      : [
          { screen: 'SCREEN_WORKSTATIONS', label: 'Hub', role: role || 'ADMIN1', icon: Building2 },
          { screen: 'SCREEN_16', label: 'Timbang', role: 'ADMIN1', icon: Scale },
          { screen: 'SCREEN_15', label: 'DO Kirim', role: 'ADMIN1', icon: FileText },
          { screen: 'SCREEN_31', label: 'Kas Kecil', role: 'ADMIN1', icon: Wallet },
        ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-erp-chrome/95 backdrop-blur-md border-t border-erp-line px-2 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))]"
      aria-label="Navigasi Cepat Mobile"
    >
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        {quickTabs.map((tab) => {
          const IconComp = tab.icon;
          const active = activeScreen === tab.screen;
          return (
            <button
              key={tab.screen}
              type="button"
              onClick={() => {
                setRole(tab.role);
                setActiveScreen(tab.screen);
              }}
              className={`min-h-[44px] rounded-control flex flex-col items-center justify-center gap-0.5 text-[11px] transition ${
                active
                  ? 'bg-erp-brand-soft text-erp-brand-text font-bold'
                  : 'text-erp-muted hover:text-erp-strong font-medium'
              }`}
            >
              <IconComp className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
