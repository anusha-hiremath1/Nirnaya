import React from 'react';
import { useApp } from '../context/AppContext';
import { LogOut, X } from 'lucide-react';

export const LogoutModal: React.FC = () => {
  const { showLogoutConfirm, setShowLogoutConfirm, logout, t } = useApp();

  if (!showLogoutConfirm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl border border-slate-200/90 relative text-slate-900">
        <button
          onClick={() => setShowLogoutConfirm(false)}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 mb-3">
          <LogOut className="w-5 h-5" />
        </div>

        <h3 className="text-base font-bold text-slate-900 mb-1">
          {t.auth.logoutConfirmTitle}
        </h3>
        <p className="text-xs text-slate-500 mb-5 leading-relaxed">
          {t.auth.logoutConfirmDesc}
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => setShowLogoutConfirm(false)}
            type="button"
            className="flex-1 py-2 px-3 rounded-lg border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {t.auth.cancelBtn}
          </button>
          <button
            onClick={logout}
            type="button"
            className="flex-1 py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            {t.auth.logout}
          </button>
        </div>
      </div>
    </div>
  );
};
