import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';
import { Eye, EyeOff, Lock, Mail, User, X, ArrowRight, ShieldCheck, Sparkles, Loader2, RefreshCw } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    showAuthModal,
    setShowAuthModal,
    authModalMode,
    setAuthModalMode,
    language,
    setLanguage,
    loginWithCredentials,
    registerAccount,
    demoLogin,
    dbConnected,
    dbConfigured,
    dbError,
    apiReachable,
    retryDbConnection,
    t,
    addToast,
  } = useApp();

  const [email, setEmail] = useState('angelkumawat2810@gmail.com');
  const [password, setPassword] = useState('Nirnaya2026!');
  const [fullName, setFullName] = useState('Angel Kumawat');
  const [businessName, setBusinessName] = useState("Angel's Ethnic Wardrobe");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [retryingDb, setRetryingDb] = useState(false);

  if (!showAuthModal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (authModalMode === 'forgot') {
      addToast(
        language === 'hi'
          ? 'पासवर्ड रीसेट के लिए अपने व्यवस्थापक से संपर्क करें या नया खाता बनाएं।'
          : language === 'kn'
          ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಲು ದಯವಿಟ್ಟು ಹೊಸ ಖಾತೆ ರಚಿಸಿ ಅಥವಾ ಡೆಮೊ ಬಳಸಿ.'
          : 'Password recovery instructions sent if an account exists.',
        'info'
      );
      setAuthModalMode('signin');
      return;
    }

    setSubmitting(true);
    try {
      if (authModalMode === 'signin') {
        const ok = await loginWithCredentials(email, password);
        if (ok) setShowAuthModal(false);
      } else if (authModalMode === 'signup') {
        const ok = await registerAccount({
          name: fullName,
          email,
          password,
          businessName,
        });
        if (ok) setShowAuthModal(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const ok = await demoLogin();
      if (ok) setShowAuthModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200/90 relative text-slate-900">
        {/* Close Button */}
        <button
          onClick={() => setShowAuthModal(false)}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top header & Language Switcher */}
        <div className="flex items-center justify-between mb-4 pr-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#073F35] text-[#28B99B] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-base tracking-tight text-slate-900">
              NirnayaAI
            </span>
          </div>

          {/* Mini language switcher inside Auth */}
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-md text-[11px]">
            {(['en', 'hi', 'kn'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`px-1.5 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                  language === lang
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिं' : 'ಕನ್ನ'}
              </button>
            ))}
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          {authModalMode === 'signin' && t.auth.signIn}
          {authModalMode === 'signup' && t.auth.signUp}
          {authModalMode === 'forgot' && t.auth.forgotPassword}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          {authModalMode === 'signin'
            ? 'Sign in to access your MongoDB-backed business analytics.'
            : authModalMode === 'signup'
            ? 'Create a seller account backed by real database persistence.'
            : 'Enter your email to receive recovery instructions.'}
        </p>

        {(apiReachable === false || dbConnected === false) && (
          <div className="mb-3.5 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-center justify-between gap-2">
            <span>
              {apiReachable === false ? (
                <>
                  Backend <code className="font-mono font-semibold">/api/health</code> unreachable{dbError ? ` (${dbError})` : '.'}
                </>
              ) : dbConfigured ? (
                <>
                  MongoDB unreachable{dbError ? `: ${dbError}` : '.'} Check Atlas Network Access (<code className="font-mono font-semibold">0.0.0.0/0</code>).
                </>
              ) : (
                <>
                  Database unavailable. Add <code className="font-mono font-semibold">MONGODB_URI</code> in AI Studio <strong>Secrets</strong> or <code className="font-mono font-semibold">.env</code>.
                </>
              )}
            </span>
            <button
              type="button"
              disabled={retryingDb}
              onClick={async () => {
                setRetryingDb(true);
                try {
                  await retryDbConnection();
                } finally {
                  setRetryingDb(false);
                }
              }}
              className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-100 hover:bg-amber-200/80 text-amber-950 font-semibold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3 h-3 ${retryingDb ? 'animate-spin' : ''}`} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Fast 1-Click Demo Login Button */}
        {authModalMode === 'signin' && (
          <button
            type="button"
            disabled={submitting}
            onClick={handleQuickDemo}
            className="w-full mb-3.5 py-2 px-3 bg-emerald-50 hover:bg-emerald-100/70 disabled:opacity-50 text-[#073F35] border border-emerald-200/80 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            )}
            <span>{t.auth.quickDemoLogin}</span>
          </button>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {authModalMode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.auth.fullName}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Angel Kumawat"
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.reportsSettings.storeName}
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Angel's Ethnic Wardrobe"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] text-xs text-slate-900"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t.reportsSettings.email}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] text-xs text-slate-900"
              />
            </div>
          </div>

          {authModalMode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Password
                </label>
                {authModalMode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => setAuthModalMode('forgot')}
                    className="text-[11px] text-slate-500 hover:text-slate-900"
                  >
                    {t.auth.forgotPassword}
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full pl-9 pr-9 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] text-xs text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          {authModalMode === 'signin' && (
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-600 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded text-[#073F35] focus:ring-[#073F35]"
                />
                <span>{t.auth.rememberMe}</span>
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer mt-1"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#28B99B]" />}
            <span>
              {authModalMode === 'signin' && t.auth.signIn}
              {authModalMode === 'signup' && t.auth.signUp}
              {authModalMode === 'forgot' && 'Send Recovery Email'}
            </span>
            {!submitting && <ArrowRight className="w-3.5 h-3.5 text-[#28B99B]" />}
          </button>
        </form>

        <div className="mt-4 pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
          {authModalMode === 'signin' ? (
            <p>
              {t.auth.noAccount}{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('signup')}
                className="font-semibold text-slate-900 hover:underline"
              >
                Sign Up
              </button>
            </p>
          ) : (
            <p>
              {t.auth.hasAccount}{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('signin')}
                className="font-semibold text-slate-900 hover:underline"
              >
                Sign In
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
