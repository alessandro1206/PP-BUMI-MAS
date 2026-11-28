import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import {
  Shield,
  Building2,
  LogOut,
  FileText,
  Wallet,
  Instagram,
  Menu,
  X,
  Sun,
  Moon,
  ChevronRight,
} from 'lucide-react';
import { LoginModal } from './LoginModal';
import { AuditLogModal } from './AuditLogModal';
import { InitialBalanceSetupModal } from './InitialBalanceSetupModal';
import { SCREEN_TITLES } from './AppShellSidebar';
import { GajahOlingSeal } from './banyuwangi/GajahOlingMotif';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface HeaderProps {
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    setRole,
    activeScreen,
    setActiveScreen,
    cashBalance,
    bankBalance,
    currentUser,
    logout,
    showLoginModal,
    setShowLoginModal,
    syncStatus,
    dbRevision,
  } = useApp();
  const { theme, toggleTheme } = useTheme();

  const [showAuditModal, setShowAuditModal] = useState<boolean>(false);
  const [showInitialSetupModal, setShowInitialSetupModal] = useState<boolean>(false);
  const [portalMenuOpen, setPortalMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!portalMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPortalMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [portalMenuOpen]);

  const formatRp = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

  // PUBLIC PORTAL HEADER (SCREEN_5)
  if (activeScreen === 'SCREEN_5') {
    return (
      <>
        <header className="sticky top-0 z-40 w-full bg-erp-chrome/95 backdrop-blur-md border-b border-erp-line">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            {/* Brand Wordmark */}
            <button
              type="button"
              onClick={() => {
                if (currentUser) {
                  setActiveScreen('SCREEN_WORKSTATIONS');
                } else {
                  setActiveScreen('SCREEN_5');
                }
              }}
              className="flex items-center gap-2 sm:gap-3 text-left shrink-0 min-w-0 rounded-control py-1 pr-1 sm:pr-2 hover:opacity-90 transition"
            >
              <GajahOlingSeal className="w-8 h-8 sm:w-9 sm:h-9" />
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="text-[13px] sm:text-base font-bold text-erp-strong whitespace-nowrap">
                    PP BUMI MAS
                  </span>
                  <Badge variant="brand" className="hidden sm:inline-flex font-mono text-[10px]">
                    BERAS BUSUR
                  </Badge>
                </span>
                <span className="hidden md:block text-[11px] text-erp-muted whitespace-nowrap">
                  Srono, Banyuwangi · Kilang Padi Terpadu
                </span>
              </span>
            </button>

            {/* Primary Anchor Links (Desktop XL) */}
            <nav
              className="hidden xl:flex items-center gap-6 text-[13px] font-semibold text-erp-body whitespace-nowrap"
              aria-label="Navigasi Beranda"
            >
              <a href="#terroir-banyuwangi" className="hover:text-erp-brand-text transition py-2">Tanah Blambangan</a>
              <a href="#koleksi-beras" className="hover:text-erp-brand-text transition py-2">Koleksi Beras</a>
              <a href="#kilang-proses" className="hover:text-erp-brand-text transition py-2">Kilang &amp; Sistem</a>
              <a href="#inspirasi-dapur" className="hover:text-erp-brand-text transition py-2">Dapur Osing</a>
              <a href="#pesan-grosir" className="hover:text-erp-brand-text transition py-2">Penawaran B2B</a>
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                aria-label={theme === 'light' ? 'Aktifkan Malam Kilang Ijen' : 'Aktifkan Pagi Sawah Srono'}
                title={theme === 'light' ? 'Mode Gelap (Malam Ijen)' : 'Mode Terang (Pagi Srono)'}
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-erp-gold" />}
              </Button>

              {currentUser ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActiveScreen('SCREEN_WORKSTATIONS')}
                    className="min-h-[44px] px-2.5 sm:px-3.5 text-xs"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Stasiun Kerja</span>
                    <span className="sm:hidden">ERP</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={logout}
                    title={`Keluar (${currentUser.name})`}
                    aria-label="Keluar"
                    className="text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowLoginModal(true)}
                    className="min-h-[44px] px-2.5 sm:px-3.5 text-xs"
                  >
                    <Shield className="w-3.5 h-3.5 text-erp-brand-text" />
                    <span className="hidden sm:inline">Login Staf</span>
                    <span className="sm:hidden">Staf</span>
                  </Button>
                  <a
                    href="#pesan-grosir"
                    className="hidden sm:inline-flex min-h-[44px] px-4 py-2 rounded-control bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover font-semibold text-xs items-center transition whitespace-nowrap"
                  >
                    Minta Penawaran
                  </a>
                </>
              )}

              {/* Discoverable Mobile Menu Button (labeled Menu per R-03, >=44px tap target) */}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPortalMenuOpen(!portalMenuOpen)}
                className="xl:hidden min-h-[44px] px-2.5 sm:px-3 text-xs border-erp-line-strong"
                aria-expanded={portalMenuOpen}
                aria-label="Menu Navigasi"
              >
                {portalMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                <span>Menu</span>
              </Button>
            </div>
          </div>

          {/* Mobile / Tablet Collapsible Menu Panel */}
          <AnimatePresence>
            {portalMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="xl:hidden overflow-hidden border-t border-erp-line bg-erp-surface"
              >
                <div className="px-4 py-4 space-y-3">
                  <nav className="flex flex-col gap-1 text-sm font-semibold text-erp-strong">
                    <a href="#terroir-banyuwangi" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3 flex items-center rounded-control hover:bg-erp-subtle">Tanah Blambangan &amp; Ijen</a>
                    <a href="#koleksi-beras" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3 flex items-center rounded-control hover:bg-erp-subtle">Koleksi Beras</a>
                    <a href="#kilang-proses" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3 flex items-center rounded-control hover:bg-erp-subtle">Kilang &amp; Sistem Digital</a>
                    <a href="#inspirasi-dapur" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3 flex items-center rounded-control hover:bg-erp-subtle">Dapur Osing Banyuwangi</a>
                    <a href="#pesan-grosir" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3 flex items-center rounded-control hover:bg-erp-subtle">Penawaran B2B Grosir</a>
                  </nav>

                  <div className="pt-3 border-t border-erp-line flex flex-col sm:flex-row gap-2">
                    {!currentUser ? (
                      <Button
                        type="button"
                        onClick={() => {
                          setPortalMenuOpen(false);
                          setShowLoginModal(true);
                        }}
                        className="w-full sm:w-auto text-xs"
                      >
                        <Shield className="w-4 h-4" />
                        <span>Masuk Konsol Staf Pabrik</span>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={() => {
                          setPortalMenuOpen(false);
                          setActiveScreen('SCREEN_WORKSTATIONS');
                        }}
                        className="w-full sm:w-auto text-xs"
                      >
                        <Building2 className="w-4 h-4" />
                        <span>Buka Stasiun Kerja ERP</span>
                      </Button>
                    )}

                    <a
                      href="https://www.instagram.com/berasbusur.id?rpxt=MW10dWI3aTFvMjZ2cA=="
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 rounded-control border border-erp-line bg-erp-surface hover:bg-erp-subtle text-erp-strong font-semibold text-xs flex items-center justify-center gap-2"
                    >
                      <Instagram className="w-4 h-4" />
                      <span>Instagram @berasbusur.id</span>
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {showLoginModal && (
          <LoginModal
            targetRole={null}
            onClose={() => setShowLoginModal(false)}
            onSuccess={(roleToSet) => {
              setShowLoginModal(false);
              setRole(roleToSet);
              setActiveScreen('SCREEN_WORKSTATIONS');
            }}
          />
        )}
      </>
    );
  }

  // INTERNAL ERP WORKSPACE TOP BAR
  const screenTitle = SCREEN_TITLES[activeScreen] || 'Konsol Operasional';
  const showFinancialBar = currentUser?.role === 'OWNER' || currentUser?.role === 'SUPER_ADMIN';

  return (
    <>
      <header className="sticky top-0 z-30 h-14 bg-erp-chrome border-b border-erp-line px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu Trigger + Breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
          {onOpenMobileMenu && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenMobileMenu}
              className="lg:hidden min-h-[44px] px-3 text-xs border-erp-line-strong shrink-0"
              aria-label="Buka Menu Modul ERP"
            >
              <Menu className="w-4 h-4" />
              <span>Menu</span>
            </Button>
          )}

          <div className="flex items-center gap-1.5 text-xs min-w-0">
            <button
              type="button"
              onClick={() => setActiveScreen('SCREEN_WORKSTATIONS')}
              className="hidden sm:inline font-medium text-erp-muted hover:text-erp-strong transition shrink-0"
            >
              Stasiun Kerja
            </button>
            <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-erp-muted shrink-0" />
            <span className="font-bold text-erp-strong truncate">{screenTitle}</span>
          </div>
        </div>

        {/* Center/Right Telemetry + Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {showFinancialBar && (
            <div className="hidden xl:flex items-center gap-3 px-3 py-1.5 rounded-control bg-erp-surface border border-erp-line text-xs">
              <div>
                <span className="text-[10px] font-mono uppercase text-erp-muted mr-1.5">Kas</span>
                <span className="font-mono font-bold text-erp-strong">{formatRp(cashBalance)}</span>
              </div>
              <span className="h-3.5 w-px bg-erp-line" />
              <div>
                <span className="text-[10px] font-mono uppercase text-erp-muted mr-1.5">BCA</span>
                <span className="font-mono font-bold text-erp-strong">{formatRp(bankBalance)}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowInitialSetupModal(true)}
                className="ml-1 px-2 py-1 rounded-[6px] bg-erp-brand-soft text-erp-brand-text font-semibold text-[11px] flex items-center gap-1 hover:opacity-90 transition"
                title="Atur Saldo Awal Keuangan & Stok"
              >
                <Wallet className="w-3 h-3" />
                <span>Saldo Awal</span>
              </button>
            </div>
          )}

          {/* Honest Cloudflare D1 Real-Time Status (Static indicator per R-19) */}
          <div
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-control border text-[11px] font-mono font-semibold ${
              syncStatus === 'ONLINE'
                ? 'bg-[var(--status-ok-bg)] text-[var(--status-ok)] border-[var(--status-ok)]/20'
                : syncStatus === 'SYNCING'
                ? 'bg-[var(--status-warn-bg)] text-[var(--status-warn)] border-[var(--status-warn)]/25'
                : 'bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[var(--status-danger)]/25'
            }`}
            title="Status koneksi Cloudflare D1 Primary Database"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                syncStatus === 'ONLINE'
                  ? 'bg-emerald-600 dark:bg-emerald-400'
                  : syncStatus === 'SYNCING'
                  ? 'bg-amber-600 dark:bg-amber-400'
                  : 'bg-rose-600 dark:bg-rose-400'
              }`}
            />
            <span>{syncStatus === 'ONLINE' ? `D1 Rev #${dbRevision}` : syncStatus === 'SYNCING' ? 'Syncing' : 'Offline Cache'}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAuditModal(true)}
            className="min-h-[40px] px-2.5 text-xs"
            title="Lihat Log Aktivitas Staf"
          >
            <FileText className="w-3.5 h-3.5 text-erp-muted" />
            <span className="hidden sm:inline">Audit</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            className="min-h-[40px] min-w-[40px]"
            aria-label={theme === 'light' ? 'Aktifkan Malam Kilang Ijen' : 'Aktifkan Pagi Sawah Srono'}
            title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-erp-gold" />}
          </Button>

          {currentUser && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={logout}
              className="min-h-[40px] px-2.5 text-xs hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger)]"
              title={`Keluar (${currentUser.name})`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{currentUser.name.split(' ')[0]}</span>
            </Button>
          )}
        </div>
      </header>

      {showLoginModal && (
        <LoginModal
          targetRole={null}
          onClose={() => setShowLoginModal(false)}
          onSuccess={(roleToSet) => {
            setShowLoginModal(false);
            setRole(roleToSet);
            setActiveScreen('SCREEN_WORKSTATIONS');
          }}
        />
      )}

      {showAuditModal && <AuditLogModal onClose={() => setShowAuditModal(false)} />}

      {showInitialSetupModal && <InitialBalanceSetupModal onClose={() => setShowInitialSetupModal(false)} />}
    </>
  );
};
