import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between p-3.5 rounded-2xl shadow-xl border text-sm font-medium transition-all transform translate-y-0 ${
            toast.type === 'success'
              ? 'bg-[#073F35] text-white border-[#28B99B]/40'
              : toast.type === 'error'
              ? 'bg-[#F18D78] text-white border-red-300'
              : toast.type === 'warning'
              ? 'bg-[#F7C2AE] text-[#073F35] border-amber-300'
              : 'bg-white text-[#073F35] border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#28B99B] shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-white shrink-0" />}
            {toast.type === 'warning' && <AlertCircle className="w-5 h-5 text-[#073F35] shrink-0" />}
            {toast.type === 'info' && <Info className="w-5 h-5 text-[#28B99B] shrink-0" />}
            <span>{toast.message}</span>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="p-1 hover:opacity-75 rounded-lg transition-opacity"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
