import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { WelcomeModal } from './components/WelcomeModal';
import { AuthModal } from './components/AuthModal';
import { LogoutModal } from './components/LogoutModal';
import { ToastContainer } from './components/ToastContainer';

// Feature Views
import { DashboardView } from './pages/DashboardView';
import { ProfitView } from './pages/ProfitView';
import { SalesView } from './pages/SalesView';
import { DiscountView } from './pages/DiscountView';
import { DemandView } from './pages/DemandView';
import { StockView } from './pages/StockView';
import { ReturnsView } from './pages/ReturnsView';
import { ReturnReasonsView } from './pages/ReturnReasonsView';
import { ProductLifecycleView } from './pages/ProductLifecycleView';
import { WhatIfView } from './pages/WhatIfView';
import { ExplainView } from './pages/ExplainView';
import { CopilotView } from './pages/CopilotView';
import { ActionCenterView } from './pages/ActionCenterView';
import { OrdersView } from './pages/OrdersView';
import { DataUploadView } from './pages/DataUploadView';
import { ReportsSettingsView } from './pages/ReportsSettingsView';
import { LandingView } from './pages/LandingView';

const MainAppContent: React.FC = () => {
  const { isAuthenticated, isAuthChecking, currentTab, language, setLanguage, sidebarCollapsed } = useApp();

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-[#F8F7F2] flex items-center justify-center text-[#073F35] text-sm font-semibold">
        Loading NirnayaAI...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LandingView />
        <WelcomeModal />
        <AuthModal />
        <ToastContainer />
      </>
    );
  }

  const renderActiveTab = () => {
    switch (currentTab) {
      case 'overview':
        return <DashboardView />;
      case 'profit':
        return <ProfitView />;
      case 'sales':
        return <SalesView />;
      case 'discounts':
        return <DiscountView />;
      case 'demand':
        return <DemandView />;
      case 'stock':
        return <StockView />;
      case 'returns':
        return <ReturnsView />;
      case 'reasons':
        return <ReturnReasonsView />;
      case 'products':
        return <ProductLifecycleView />;
      case 'whatif':
        return <WhatIfView />;
      case 'explain':
        return <ExplainView />;
      case 'copilot':
        return <CopilotView />;
      case 'actions':
        return <ActionCenterView />;
      case 'orders':
        return <OrdersView />;
      case 'upload':
        return <DataUploadView />;
      case 'settings':
        return <ReportsSettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#073F35] flex font-sans antialiased">
      {/* Fixed Collapsible Sidebar */}
      <Sidebar />

      {/* Main Work Area with Responsive Sidebar Margin */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'md:ml-20' : 'md:ml-64'
        }`}
      >
        {/* Top Header */}
        <TopHeader />

        {/* Main Content View */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          {renderActiveTab()}
        </main>

        {/* Sleek Footer */}
        <footer className="bg-[#FFFFFF] border-t border-[#073F35]/10 py-5 text-center text-xs text-[#073F35]/70">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-[#073F35]">NirnayaAI</span>
              <span>•</span>
              <span>Turn Data Into Decisions.</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-slate-400">Language:</span>
              <button
                onClick={() => setLanguage('en')}
                className={`hover:underline font-bold cursor-pointer ${
                  language === 'en' ? 'text-[#073F35]' : 'text-slate-400'
                }`}
              >
                English
              </button>
              <span>•</span>
              <button
                onClick={() => setLanguage('hi')}
                className={`hover:underline font-bold cursor-pointer ${
                  language === 'hi' ? 'text-[#073F35]' : 'text-slate-400'
                }`}
              >
                हिंदी
              </button>
              <span>•</span>
              <button
                onClick={() => setLanguage('kn')}
                className={`hover:underline font-bold cursor-pointer ${
                  language === 'kn' ? 'text-[#073F35]' : 'text-slate-400'
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>

            <div className="text-[11px] text-slate-400 font-mono">
              Protected Decision Architecture • Bhiwandi Hub Live
            </div>
          </div>
        </footer>
      </div>

      {/* Modals & Overlays */}
      <WelcomeModal />
      <AuthModal />
      <LogoutModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
