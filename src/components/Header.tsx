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
import { DESIGN_CHOICES } from './redesign/designChoices';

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
  const { theme, toggleTheme, designChoice } = useTheme();
  const activeDesign = DESIGN_CHOICES.find((c) => c.id === designChoice) || DESIGN_CHOICES[0];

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
    const navBg = designChoice === 'batik-pesisir' ? '#132338' : activeDesign.surface;
    const navInk = designChoice === 'batik-pesisir' ? '#F8F8F4' : activeDesign.ink;
    const navMuted = designChoice === 'batik-pesisir' ? '#C8D3E0' : activeDesign.muted;
    const navBorder = designChoice === 'batik-pesisir' ? 'rgba(255,255,255,0.14)' : activeDesign.border;
    const navAccent = designChoice === 'batik-pesisir' ? '#E8A238' : activeDesign.accent;
    const navOnAccent = designChoice === 'batik-pesisir' ? '#111827' : activeDesign.onAccent;

    return (
      <>
        <header
          className="sticky top-0 z-40 w-full backdrop-blur-md border-b"
          style={{ backgroundColor: navBg, color: navInk, borderColor: navBorder }}
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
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
              className="flex items-center gap-2.5 text-left shrink-0 min-w-0 rounded-control py-1 pr-1 sm:pr-2 hover:opacity-90 transition"
            >
              <GajahOlingSeal className="w-8 h-8 sm:w-9 sm:h-9" />
              <span className="min-w-0">
                <span className="block text-[13px] sm:text-base font-bold tracking-tight whitespace-nowrap" style={{ color: navInk }}>
                  PP BUMI MAS
                </span>
                <span className="hidden md:block text-[11px] whitespace-nowrap" style={{ color: navMuted }}>
                  Beras Busur · Srono
                </span>
              </span>
            </button>

            {/* Primary Anchor Links (Desktop XL) */}
            <nav
              className="hidden xl:flex items-center gap-7 text-[13px] font-semibold whitespace-nowrap"
              style={{ color: navMuted }}
              aria-label="Navigasi Beranda"
            >
              <a href="#koleksi-beras" className="hover:opacity-80 transition py-2" style={{ color: navInk }}>Koleksi Beras</a>
              <a href="#kilang-proses" className="hover:opacity-80 transition py-2">Alur Kilang</a>
              <a href="#inspirasi-dapur" className="hover:opacity-80 transition py-2">Dapur Harian</a>
              <a href="#pesan-grosir" className="hover:opacity-80 transition py-2">Penawaran B2B</a>
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                className="min-w-[42px] min-h-[42px] rounded-control border flex items-center justify-center transition"
                style={{ borderColor: navBorder, color: navInk, backgroundColor: 'transparent' }}
                aria-label={theme === 'light' ? 'Aktifkan Malam Kilang Ijen' : 'Aktifkan Pagi Sawah Srono'}
                title={theme === 'light' ? 'Mode Gelap ERP' : 'Mode Terang ERP'}
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>

              {currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveScreen('SCREEN_WORKSTATIONS')}
                    className="min-h-[42px] px-3 sm:px-4 rounded-control font-semibold text-xs inline-flex items-center gap-1.5"
                    style={{ backgroundColor: navAccent, color: navOnAccent }}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Stasiun Kerja</span>
                    <span className="sm:hidden">ERP</span>
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    title={`Keluar (${currentUser.name})`}
                    aria-label="Keluar"
                    className="min-w-[42px] min-h-[42px] rounded-control border flex items-center justify-center"
                    style={{ borderColor: navBorder, color: navInk }}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(true)}
                    className="min-h-[42px] px-2.5 sm:px-3.5 rounded-control border font-semibold text-xs inline-flex items-center gap-1.5"
                    style={{ borderColor: navBorder, color: navInk }}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Login Staf</span>
                    <span className="sm:hidden">Staf</span>
                  </button>
                  <a
                    href="#pesan-grosir"
                    className="cta-press hidden sm:inline-flex min-h-[42px] px-4 py-2 rounded-control font-semibold text-xs items-center transition whitespace-nowrap"
                    style={{ backgroundColor: navAccent, color: navOnAccent }}
                  >
                    Minta Penawaran
                  </a>
                </>
              )}

              {/* Discoverable Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setPortalMenuOpen(!portalMenuOpen)}
                className="xl:hidden min-h-[44px] px-2.5 sm:px-3 rounded-control border font-semibold text-xs inline-flex items-center gap-1.5"
                style={{ borderColor: navBorder, color: navInk }}
                aria-expanded={portalMenuOpen}
                aria-label="Menu Navigasi"
              >
                {portalMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                <span>Menu</span>
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Collapsible Menu Panel */}
          <AnimatePresence>
            {portalMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="xl:hidden overflow-hidden border-t"
                style={{ backgroundColor: navBg, borderColor: navBorder, color: navInk }}
              >
                <div className="px-4 py-4 space-y-3">
                  <nav className="flex flex-col gap-1 text-sm font-semibold">
                    <a href="#koleksi-beras" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3 flex items-center rounded-control">Koleksi Beras</a>
                    <a href="#kilang-proses" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3 flex items-center rounded-control">Alur Kilang</a>
                    <a href="#inspirasi-dapur" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3 flex items-center rounded-control">Dapur Harian</a>
                    <a href="#pesan-grosir" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3 flex items-center rounded-control">Penawaran B2B Grosir</a>
                  </nav>

                  <div className="pt-3 border-t flex flex-col sm:flex-row gap-2" style={{ borderColor: navBorder }}>
                    {!currentUser ? (
                      <button
                        type="button"
                        onClick={() => {
                          setPortalMenuOpen(false);
                          setShowLoginModal(true);
                        }}
                        className="min-h-[44px] px-4 rounded-control font-semibold text-xs inline-flex items-center justify-center gap-2"
                        style={{ backgroundColor: navAccent, color: navOnAccent }}
                      >
                        <Shield className="w-4 h-4" />
                        <span>Masuk Konsol Staf Pabrik</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setPortalMenuOpen(false);
                          setActiveScreen('SCREEN_WORKSTATIONS');
                        }}
                        className="min-h-[44px] px-4 rounded-control font-semibold text-xs inline-flex items-center justify-center gap-2"
                        style={{ backgroundColor: navAccent, color: navOnAccent }}
                      >
                        <Building2 className="w-4 h-4" />
                        <span>Buka Stasiun Kerja ERP</span>
                      </button>
                    )}

                    <a
                      href="https://www.instagram.com/berasbusur.id?rpxt=MW10dWI3aTFvMjZ2cA=="
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 rounded-control border font-semibold text-xs flex items-center justify-center gap-2"
                      style={{ borderColor: navBorder, color: navInk }}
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
