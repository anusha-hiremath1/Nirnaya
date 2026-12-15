import React from 'react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';
import { Sparkles, Globe, Check, ArrowRight } from 'lucide-react';

export const WelcomeModal: React.FC = () => {
  const { showWelcomeModal, setShowWelcomeModal, language, setLanguage, t } = useApp();

  if (!showWelcomeModal) return null;

  const handleSelectLanguage = (lang: Language) => {
    setLanguage(lang);
  };

  const handleGetStarted = () => {
    localStorage.setItem('nirnaya_seen_welcome', 'true');
    setShowWelcomeModal(false);
  };

  const languages: { code: Language; name: string; nativeName: string; greeting: string; badge: string }[] = [
    {
      code: 'en',
      name: 'English',
      nativeName: 'English',
      greeting: 'Hello',
      badge: 'Default',
    },
    {
      code: 'hi',
      name: 'Hindi',
      nativeName: 'हिंदी',
      greeting: 'नमस्ते',
      badge: 'लोकप्रिय',
    },
    {
      code: 'kn',
      name: 'Kannada',
      nativeName: 'ಕನ್ನಡ',
      greeting: 'ನಮಸ್ಕಾರ',
      badge: 'ಲಭ್ಯವಿದೆ',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xl max-w-lg w-full p-6 relative overflow-hidden text-slate-900">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#073F35] text-[#28B99B] mb-3 shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Welcome to NirnayaAI
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {t.welcome.chooseLang}
          </p>
        </div>

        {/* Language Options */}
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          {languages.map((item) => {
            const isSelected = language === item.code;
            return (
              <button
                key={item.code}
                onClick={() => handleSelectLanguage(item.code)}
                type="button"
                className={`relative flex flex-col items-center justify-between p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#073F35] bg-[#073F35]/5 shadow-xs ring-1 ring-[#073F35]'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#073F35] text-white flex items-center justify-center text-[10px]">
                    <Check className="w-3 h-3" />
                  </span>
                )}
                <span className="text-base font-bold text-slate-900 mb-0.5">
                  {item.greeting}
                </span>
                <span className="text-xs font-semibold text-[#0B5145]">
                  {item.nativeName}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 mb-5 text-xs text-slate-600 leading-relaxed flex items-start gap-2">
          <Globe className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <p>
            {t.welcome.demoNote}
          </p>
        </div>

        {/* CTA Button */}
        <button
          onClick={handleGetStarted}
          type="button"
          className="w-full py-2.5 px-4 rounded-xl bg-[#073F35] hover:bg-[#0B5145] text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>{t.welcome.startBtn}</span>
          <ArrowRight className="w-4 h-4 text-[#28B99B]" />
        </button>
      </div>
    </div>
  );
};
