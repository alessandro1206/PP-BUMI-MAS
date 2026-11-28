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
  ArrowRight,
} from 'lucide-react';
import { LoginModal } from './LoginModal';
import { AuditLogModal } from './AuditLogModal';
import { InitialBalanceSetupModal } from './InitialBalanceSetupModal';
import { SCREEN_TITLES } from './AppShellSidebar';
import { GajahOlingSeal } from './banyuwangi/GajahOlingMotif';
import { Button } from './ui/button';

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

  // PUBLIC PORTAL NAVIGATION BAR (Passionfroot Parchment Cream floating bar)
  if (activeScreen === 'SCREEN_5') {
    return (
      <>
        <header className="sticky top-0 z-40 w-full bg-erp-chrome/95 backdrop-blur-md border-b border-erp-line text-erp-strong">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
            {/* Lowercase bold wordmark + compact emblem */}
            <button
              type="button"
              onClick={() => {
                if (currentUser) {
                  setActiveScreen('SCREEN_WORKSTATIONS');
                } else {
                  setActiveScreen('SCREEN_5');
                }
              }}
              className="flex items-center gap-2.5 text-left shrink-0 py-1 hover:opacity-85 transition"
            >
              <GajahOlingSeal className="w-8 h-8" />
              <span className="text-[15px] font-bold tracking-[-0.02em] lowercase whitespace-nowrap text-erp-strong">
                pp bumi mas
              </span>
            </button>

            {/* Center Navigation Links (Nunito Sans 14px weight 400) */}
            <nav
              className="hidden lg:flex items-center gap-7 text-[14px] font-normal text-erp-body whitespace-nowrap"
              aria-label="Navigasi Beranda"
            >
              <a href="#koleksi-beras" className="hover:text-erp-strong transition py-2">Koleksi Beras</a>
              <a href="#kilang-proses" className="hover:text-erp-strong transition py-2">Alur Kilang</a>
              <a href="#inspirasi-dapur" className="hover:text-erp-strong transition py-2">Dapur Harian</a>
              <a href="#pesan-grosir" className="hover:text-erp-strong transition py-2">Penawaran B2B</a>
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                aria-label={theme === 'light' ? 'Aktifkan Mode Gelap' : 'Aktifkan Mode Terang'}
                title={theme === 'light' ? 'Aktifkan Mode Gelap' : 'Aktifkan Mode Terang'}
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#ffe747]" />}
              </Button>

              {currentUser ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActiveScreen('SCREEN_WORKSTATIONS')}
                    className="min-h-[44px] px-4 text-xs"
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
                    className="min-h-[44px] px-3.5 text-xs"
                  >
                    <span className="hidden sm:inline">Login Staf</span>
                    <span className="sm:hidden">Staf</span>
                  </Button>
                  <a
                    href="#pesan-grosir"
                    className="cta-press hidden sm:inline-flex min-h-[44px] px-4 py-2 rounded-[12px] bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover font-medium text-xs items-center gap-1.5 shadow-pf-btn transition whitespace-nowrap"
                  >
                    <span>Minta Penawaran</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPortalMenuOpen(!portalMenuOpen)}
                className="lg:hidden min-h-[44px] px-3 text-xs"
                aria-expanded={portalMenuOpen}
                aria-label="Menu Navigasi"
              >
                {portalMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                <span>Menu</span>
              </Button>
            </div>
          </div>

          {/* Mobile / Tablet Drawer */}
          <AnimatePresence>
            {portalMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="lg:hidden overflow-hidden border-t border-erp-line bg-erp-surface text-erp-strong"
              >
                <div className="px-5 py-4 space-y-3">
                  <nav className="flex flex-col gap-1 text-sm font-medium">
                    <a href="#koleksi-beras" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3.5 flex items-center rounded-[12px] hover:bg-erp-subtle">Koleksi Beras</a>
                    <a href="#kilang-proses" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3.5 flex items-center rounded-[12px] hover:bg-erp-subtle">Alur Kilang</a>
                    <a href="#inspirasi-dapur" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3.5 flex items-center rounded-[12px] hover:bg-erp-subtle">Dapur Harian</a>
                    <a href="#pesan-grosir" onClick={() => setPortalMenuOpen(false)} className="min-h-[44px] px-3.5 flex items-center rounded-[12px] hover:bg-erp-subtle">Penawaran B2B Grosir</a>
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
                      className="min-h-[44px] px-4 rounded-[12px] border border-erp-line-strong bg-erp-surface hover:bg-erp-subtle text-erp-strong font-medium text-xs flex items-center justify-center gap-2"
                    >
                      <Instagram className="w-4 h-4" />
                      <span>@berasbusur.id</span>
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
      <header className="sticky top-0 z-30 h-16 bg-erp-chrome border-b border-erp-line px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {onOpenMobileMenu && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenMobileMenu}
              className="lg:hidden min-h-[44px] px-3.5 text-xs shrink-0"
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
            <span className="font-semibold text-erp-strong truncate">{screenTitle}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showFinancialBar && (
            <div className="hidden xl:flex items-center gap-3 px-3.5 py-1.5 rounded-[12px] bg-erp-surface border border-erp-line shadow-pf-content text-xs">
              <div>
                <span className="text-[11px] font-mono uppercase text-erp-muted mr-1.5">Kas</span>
                <span className="font-mono font-semibold text-erp-strong">{formatRp(cashBalance)}</span>
              </div>
              <span className="h-3.5 w-px bg-erp-line" />
              <div>
                <span className="text-[11px] font-mono uppercase text-erp-muted mr-1.5">BCA</span>
                <span className="font-mono font-semibold text-erp-strong">{formatRp(bankBalance)}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowInitialSetupModal(true)}
                className="ml-1 px-2.5 py-1 rounded-full bg-[#f3e8ff] border border-[#dab2ff] text-[#8200db] font-medium text-[11px] flex items-center gap-1 hover:bg-[#ead6ff] transition"
                title="Atur Saldo Awal Keuangan & Stok"
              >
                <Wallet className="w-3 h-3" />
                <span>Saldo Awal</span>
              </button>
            </div>
          )}

          <div
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-medium border ${
              syncStatus === 'ONLINE'
                ? 'bg-[#dcfce7] text-[#007a2e] border-[#58df8c]/50'
                : syncStatus === 'SYNCING'
                ? 'bg-[#fef3c7] text-[#8a4b00] border-[#ffe747]'
                : 'bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[#ee5968]/40'
            }`}
            title="Status koneksi Cloudflare D1 Primary Database"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                syncStatus === 'ONLINE'
                  ? 'bg-[#00a63e]'
                  : syncStatus === 'SYNCING'
                  ? 'bg-[#eb6928]'
                  : 'bg-[#ee5968]'
              }`}
            />
            <span>{syncStatus === 'ONLINE' ? `D1 REV #${dbRevision}` : syncStatus === 'SYNCING' ? 'SYNCING' : 'LOCAL'}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAuditModal(true)}
            className="min-h-[40px] px-3 text-xs"
            title="Lihat Log Aktivitas Staf"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Audit</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            className="min-h-[40px] min-w-[40px]"
            aria-label={theme === 'light' ? 'Aktifkan Mode Gelap' : 'Aktifkan Mode Terang'}
            title={theme === 'light' ? 'Aktifkan Mode Gelap' : 'Aktifkan Mode Terang'}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#ffe747]" />}
          </Button>

          {currentUser && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={logout}
              className="min-h-[40px] px-3 text-xs"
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
