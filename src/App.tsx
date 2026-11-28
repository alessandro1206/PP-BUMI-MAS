import React, { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { AppShellSidebar, MobileSidebarDrawer, MobileBottomNav } from './components/AppShellSidebar';
import { PortalScreen } from './components/PortalScreen';
import { WorkstationHubScreen } from './components/WorkstationHubScreen';
import { OwnerPriceScheduleScreen } from './components/OwnerPriceScheduleScreen';
import { OwnerH1HutangScreen } from './components/OwnerH1HutangScreen';
import { OwnerHDayTransferScreen } from './components/OwnerHDayTransferScreen';
import { OwnerFakturJualScreen } from './components/OwnerFakturJualScreen';
import { Admin1WeighbridgeScreen } from './components/Admin1WeighbridgeScreen';
import { Admin1PettyCashScreen } from './components/Admin1PettyCashScreen';
import { Admin1DeliveryOrderScreen } from './components/Admin1DeliveryOrderScreen';
import { Admin1ReceivablesScreen } from './components/Admin1ReceivablesScreen';
import { Admin2CorPlanScreen } from './components/Admin2CorPlanScreen';
import { Admin2SakRequestScreen } from './components/Admin2SakRequestScreen';
import { Admin2SakStockScreen } from './components/Admin2SakStockScreen';
import { Admin2BerasStockScreen } from './components/Admin2BerasStockScreen';
import { Admin2ByproductOpnameScreen } from './components/Admin2ByproductOpnameScreen';
import { Admin2TruckTierScreen } from './components/Admin2TruckTierScreen';
import { Admin2PaperCorPlanScreen } from './components/Admin2PaperCorPlanScreen';
import { FinishedGoodsBufferScreen } from './components/FinishedGoodsBufferScreen';

// Core Master Data & Laporan
import { MasterSupplierScreen } from './components/MasterSupplierScreen';
import { MasterCustomerScreen } from './components/MasterCustomerScreen';
import { MasterItemStapelScreen } from './components/MasterItemStapelScreen';
import { ExpenseBookScreen } from './components/ExpenseBookScreen';
import { ReportsScreen } from './components/ReportsScreen';
import { UserManagementScreen } from './components/UserManagementScreen';
import { SuperAdminAccountingScreen } from './components/SuperAdminAccountingScreen';
import { CalendarScreen } from './components/CalendarScreen';

import { ShieldCheck } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';

const MainContent: React.FC = () => {
  const { activeScreen, setActiveScreen, currentUser, syncStatus, dbRevision } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const renderScreen = () => {
    switch (activeScreen) {
      case 'SCREEN_5':
        return <PortalScreen />;
      case 'SCREEN_WORKSTATIONS':
        return <WorkstationHubScreen />;

      // Owner Screens
      case 'SCREEN_13':
        return <OwnerPriceScheduleScreen />;
      case 'SCREEN_38':
        return <OwnerH1HutangScreen />;
      case 'SCREEN_4':
        return <OwnerHDayTransferScreen />;
      case 'SCREEN_FAKTUR_JUAL':
        return <OwnerFakturJualScreen />;

      // Admin 1 Screens (Weighbridge, Kasir & Delivery Order)
      case 'SCREEN_16':
        return <Admin1WeighbridgeScreen />;
      case 'SCREEN_31':
        return <Admin1PettyCashScreen />;
      case 'SCREEN_15':
        return <Admin1DeliveryOrderScreen />;
      case 'SCREEN_RECEIVABLES':
        return <Admin1ReceivablesScreen />;
      case 'SCREEN_BERAS_STOCK':
        return <Admin2BerasStockScreen />;
      case 'SCREEN_FINISHED_GOODS_BUFFER':
        return <FinishedGoodsBufferScreen />;

      // Admin 2 Screens (Produksi Pabrik & Logistik)
      case 'SCREEN_42':
        return <Admin2CorPlanScreen />;
      case 'SCREEN_8':
        return <Admin2SakRequestScreen />;
      case 'SCREEN_SAK_STOCK':
        return <Admin2SakStockScreen />;
      case 'SCREEN_36':
        return <Admin2ByproductOpnameScreen />;
      case 'SCREEN_24':
        return <Admin2TruckTierScreen />;
      case 'SCREEN_39':
        return <Admin2PaperCorPlanScreen />;

      // Master Data & Laporan
      case 'SCREEN_MASTER_SUPPLIER':
        return <MasterSupplierScreen />;
      case 'SCREEN_MASTER_CUSTOMER':
        return <MasterCustomerScreen />;
      case 'SCREEN_MASTER_ITEM':
        return <MasterItemStapelScreen />;
      case 'SCREEN_EXPENSE_BOOK':
        return <ExpenseBookScreen />;
      case 'SCREEN_REPORTS':
        return <ReportsScreen />;
      case 'SCREEN_USER_MGMT':
        return <UserManagementScreen />;
      case 'SCREEN_SUPER_ADMIN_ACCOUNTING':
        return <SuperAdminAccountingScreen />;
      case 'SCREEN_CALENDAR':
        return <CalendarScreen />;

      default:
        return <PortalScreen />;
    }
  };

  if (activeScreen === 'SCREEN_5') {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-strong)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[8px] focus:bg-[var(--brand-primary)] focus:text-[var(--on-brand)] focus:font-semibold"
        >
          Loncat ke Konten Utama
        </a>
        <Header />
        <main id="main-content" className="flex-1 w-full">
          <ErrorBoundary key={activeScreen} onReset={() => setActiveScreen('SCREEN_5')}>
            {renderScreen()}
          </ErrorBoundary>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-strong)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[8px] focus:bg-[var(--brand-primary)] focus:text-[var(--on-brand)] focus:font-semibold"
      >
        Loncat ke Konten Utama
      </a>
      <AppShellSidebar />
      <MobileSidebarDrawer open={mobileSidebarOpen} onClose={() => setMobileSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <Header onOpenMobileMenu={() => setMobileSidebarOpen(true)} />

        <main id="main-content" className="erp-workspace flex-1 w-full max-w-[1480px] mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-8">
          <ErrorBoundary key={activeScreen} onReset={() => setActiveScreen('SCREEN_WORKSTATIONS')}>
            {renderScreen()}
          </ErrorBoundary>
        </main>

        <footer className="border-t border-[var(--border-line)] bg-[var(--bg-chrome)] text-[var(--text-muted)] text-xs py-3 px-4 sm:px-6 pb-20 lg:pb-3 mt-auto">
          <div className="max-w-[1480px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <span className="font-bold text-[var(--text-strong)]">PP BUMI MAS</span>
              <span>Wonosobo, Srono, Banyuwangi (8&deg;23&apos;S 114&deg;16&apos;E)</span>
              <span className="hidden md:inline font-mono text-[11px]">
                D1: {syncStatus === 'ONLINE' ? `ONLINE (Rev #${dbRevision})` : syncStatus === 'SYNCING' ? 'SYNCING' : 'LOCAL CACHE'}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-line)] text-[var(--text-body)]">
                {activeScreen}
              </span>
              <span className="px-2 py-0.5 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--border-line)] text-[var(--text-strong)] inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[var(--brand-text)]" />
                <span>{currentUser ? `${currentUser.name} (${currentUser.role})` : 'Tamu'}</span>
              </span>
            </div>
          </div>
        </footer>

        <MobileBottomNav />
      </div>
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <MotionConfig reducedMotion="user">
          <MainContent />
        </MotionConfig>
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
