import React from 'react';
import { useApp } from '../context/AppContext';
import { Database, ArrowRight, Sparkles } from 'lucide-react';

export const ExplainView: React.FC = () => {
  const { dashboardData, language, t, setCurrentTab, isLoadingData } = useApp();

  const recommendations = dashboardData?.recommendations || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          {t.explainView.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">{t.explainView.subtitle}</p>
      </div>

      {isLoadingData && recommendations.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200/90 text-center text-xs text-slate-500">
          Generating database-backed decision explanations...
        </div>
      ) : recommendations.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200/90 text-center space-y-2">
          <Sparkles className="w-6 h-6 text-[#28B99B] mx-auto" />
          <p className="text-sm font-semibold text-slate-800">
            No active decision alerts for current store data
          </p>
          <p className="text-xs text-slate-500">
            Add products, record orders, or import a CSV dataset to see step-by-step reasoning and evidence.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations.map((item) => {
            const title =
              language === 'hi'
                ? item.titleHi || item.title
                : language === 'kn'
                ? item.titleKn || item.title
                : item.title;

            return (
              <div
                key={item.id}
                className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {item.category}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        SKU: {item.relatedSku}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{title}</h3>
                  </div>

                  <button
                    onClick={() => setCurrentTab('actions')}
                    type="button"
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#073F35] hover:bg-[#0B5145] text-white text-xs font-medium transition-colors cursor-pointer shadow-xs"
                  >
                    <span>Execute in Action Center</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#28B99B]" />
                  </button>
                </div>

                {/* The 3 Core Answers */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <span className="w-4 h-4 rounded-full bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold">
                        1
                      </span>
                      <span>{t.explainView.badgeWhy}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      {item.whyDidItHappen}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <span className="w-4 h-4 rounded-full bg-slate-700 text-white flex items-center justify-center text-[10px] font-bold">
                        2
                      </span>
                      <span>{t.explainView.badgeNext}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      {item.whatWillHappenNext}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-emerald-50/50 border border-emerald-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#073F35]">
                      <span className="w-4 h-4 rounded-full bg-[#073F35] text-white flex items-center justify-center text-[10px] font-bold">
                        3
                      </span>
                      <span>{t.explainView.badgeAction}</span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed pt-1">
                      {item.whatShouldIDo}
                    </p>
                  </div>
                </div>

                {/* Evidence Data Numbers */}
                {item.evidence && item.evidence.length > 0 && (
                  <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 mb-2">
                      <Database className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t.explainView.evidenceHeading}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      {item.evidence.map((ev) => (
                        <div key={ev.label} className="bg-white p-2 rounded-md border border-slate-200/80">
                          <span className="text-[10px] text-slate-400 block truncate">{ev.label}</span>
                          <strong className="text-xs font-bold text-slate-900 tabular-nums">
                            {ev.value}
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
