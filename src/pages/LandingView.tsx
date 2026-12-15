import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  ArrowRight,
  RotateCcw,
  DollarSign,
  Package,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

export const LandingView: React.FC = () => {
  const {
    demoLogin,
    setShowAuthModal,
    setAuthModalMode,
    language,
    setLanguage,
    dbConnected,
    dbConfigured,
    dbError,
    apiReachable,
    retryDbConnection,
    t,
  } = useApp();
  const [launchingDemo, setLaunchingDemo] = useState(false);
  const [retryingDb, setRetryingDb] = useState(false);

  const handleRetryDb = async () => {
    if (retryingDb) return;
    setRetryingDb(true);
    try {
      await retryDbConnection();
    } finally {
      setRetryingDb(false);
    }
  };

  const handleLaunchDemo = async () => {
    if (launchingDemo) return;
    setLaunchingDemo(true);
    try {
      await demoLogin();
    } finally {
      setLaunchingDemo(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-slate-900 selection:bg-[#BCEBDD] selection:text-[#073F35]">
      {/* Top minimal header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#073F35] flex items-center justify-center text-[#28B99B] shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-slate-900">
                {t.appName}
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded">
                SaaS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600">
              {(['en', 'hi', 'kn'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l)}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                    language === l
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'hover:text-slate-900'
                  }`}
                >
                  {l === 'en' ? 'English' : l === 'hi' ? 'हिंदी' : 'ಕನ್ನಡ'}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                setAuthModalMode('signin');
                setShowAuthModal(true);
              }}
              type="button"
              className="px-3 py-1.5 rounded-lg bg-[#073F35] hover:bg-[#0B5145] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            >
              {t.auth.signIn}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-4 pt-16 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
          <span>Decision-Support System for Small E-Commerce Sellers</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.1]">
          Turn Data Into Decisions.
        </h1>

        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 mt-5 leading-relaxed">
          Stop guessing. NirnayaAI continuously analyzes your sales, inventory, returns, courier fees, and discounts from Amazon, Meesho & Flipkart to answer three essential questions:
        </p>

        {/* 3 Pillars Badge Row */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 my-7">
          <div className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            {t.threeQuestions.q1}
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            {t.threeQuestions.q2}
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold shadow-xs">
            {t.threeQuestions.q3}
          </div>
        </div>

        {(apiReachable === false || dbConnected === false) && (
          <div className="max-w-xl mx-auto mb-6 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-left">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                {apiReachable === false ? (
                  <>
                    Backend health endpoint unreachable{dbError ? ` (${dbError})` : '.'} Click Retry to reconnect to <code className="font-mono font-semibold">/api/health</code>.
                  </>
                ) : dbConfigured ? (
                  <>
                    MongoDB connection failed{dbError ? `: ${dbError}` : '.'} Verify your Atlas credentials and Network Access (<code className="font-mono font-semibold">0.0.0.0/0</code>).
                  </>
                ) : (
                  <>
                    MongoDB is not connected yet. Add <code className="font-mono font-semibold">MONGODB_URI</code> in AI Studio <strong>Secrets</strong> (or <code className="font-mono font-semibold">.env</code> locally), then retry.
                  </>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={handleRetryDb}
              disabled={retryingDb}
              className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200/80 text-amber-950 font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${retryingDb ? 'animate-spin' : ''}`} />
              <span>{retryingDb ? 'Checking...' : 'Retry'}</span>
            </button>
          </div>
        )}

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
          <button
            onClick={handleLaunchDemo}
            disabled={launchingDemo}
            type="button"
            className="w-full sm:w-auto py-2.5 px-6 rounded-lg bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-60 text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {launchingDemo ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#28B99B]" />
            ) : null}
            <span>Launch Live Demo Store (Angel's Wardrobe)</span>
            {!launchingDemo && <ArrowRight className="w-4 h-4 text-[#28B99B]" />}
          </button>

          <button
            onClick={() => {
              setAuthModalMode('signup');
              setShowAuthModal(true);
            }}
            type="button"
            className="w-full sm:w-auto py-2.5 px-5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold text-xs sm:text-sm shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors cursor-pointer"
          >
            {t.auth.signUp}
          </button>
        </div>
      </section>

      {/* Feature Pillars Grid */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              1. Know Your True Profit
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Factor in hidden courier charges, marketplace commissions, packaging, and returns. Pinpoint products where discounts turn sales into net losses.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              2. Predict Stock & Surge
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Never stock out of your hero kurtas during festive spikes. Get accurate 30-day demand forecasts, days-to-zero alerts, and 1-click vendor POs.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              3. Cut Wasteful Returns & RTO
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Flag suspicious COD orders before dispatching. Pinpoint exact size discrepancies causing returns and resolve listings with explainable AI.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900">NirnayaAI</span>
            <span>—</span>
            <span>Turn Data Into Decisions.</span>
          </div>
          <p>© 2026 NirnayaAI Technologies. Built for small e-commerce retailers & sellers.</p>
        </div>
      </footer>
    </div>
  );
};
