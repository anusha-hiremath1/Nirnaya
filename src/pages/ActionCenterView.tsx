import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CheckSquare,
  Square,
  AlertCircle,
  Clock,
  Sparkles,
  CheckCircle2,
  Filter,
  DollarSign,
  ArrowRight,
  TrendingUp,
  RotateCcw,
  Package,
} from 'lucide-react';

export const ActionCenterView: React.FC = () => {
  const { actionItems, toggleActionCompleted, language, t, setCurrentTab } = useApp();
  const [filter, setFilter] = useState<'all' | 'urgent' | 'important' | 'normal' | 'done'>('all');

  const urgentCount = actionItems.filter((i) => !i.completed && i.priority === 'urgent').length;
  const importantCount = actionItems.filter((i) => !i.completed && i.priority === 'important').length;
  const completedCount = actionItems.filter((i) => i.completed).length;

  const filteredItems = actionItems.filter((item) => {
    if (filter === 'all') return !item.completed;
    if (filter === 'urgent') return !item.completed && item.priority === 'urgent';
    if (filter === 'important') return !item.completed && item.priority === 'important';
    if (filter === 'normal') return !item.completed && item.priority === 'normal';
    if (filter === 'done') return item.completed;
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          {t.actionCenter.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {t.actionCenter.subtitle}
        </p>
      </div>

      {/* 3 Summary Metric Strips */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wide">
              {t.actionCenter.urgentBadge}
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">
              {urgentCount} actions
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Direct cash loss or stockout risk</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center font-bold text-xs">
            !
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-[#0B5145] uppercase tracking-wide">
              {t.actionCenter.importantBadge}
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">
              {importantCount} actions
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Revenue enhancement opportunities</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 text-[#073F35] flex items-center justify-center font-bold text-xs">
            ★
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
              {t.actionCenter.completedBadge}
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">
              {completedCount} done
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Decisions executed this cycle</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
            ✓
          </span>
        </div>
      </div>

      {/* Filter Tabs Bar (Linear-style) */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
              filter === 'all' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Pending ({actionItems.filter((i) => !i.completed).length})
          </button>
          <button
            onClick={() => setFilter('urgent')}
            className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
              filter === 'urgent' ? 'bg-white text-rose-700 shadow-xs font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Urgent ({urgentCount})
          </button>
          <button
            onClick={() => setFilter('important')}
            className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
              filter === 'important' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Important ({importantCount})
          </button>
          <button
            onClick={() => setFilter('done')}
            className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
              filter === 'done' ? 'bg-white text-emerald-800 shadow-xs font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Completed ({completedCount})
          </button>
        </div>
      </div>

      {/* Actions List (Linear-style issue cards) */}
      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-slate-900">
              {t.actionCenter.allCaughtUp}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              No pending tasks in this category. Your store operations are protected.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isUrgent = item.priority === 'urgent';
            const isImportant = item.priority === 'important';

            return (
              <div
                key={item.id}
                className={`bg-white rounded-xl p-4 sm:p-5 border transition-all ${
                  item.completed
                    ? 'border-slate-200 bg-slate-50/50 opacity-60'
                    : isUrgent
                    ? 'border-rose-200 shadow-xs'
                    : isImportant
                    ? 'border-slate-200 shadow-xs'
                    : 'border-slate-200/90'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  {/* Left: Checkbox + Content */}
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleActionCompleted(item.id)}
                      type="button"
                      className={`w-5 h-5 rounded mt-0.5 flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                        item.completed
                          ? 'bg-[#073F35] text-white'
                          : isUrgent
                          ? 'border border-rose-300 hover:bg-rose-50 text-transparent'
                          : 'border border-slate-300 hover:bg-slate-100 text-transparent'
                      }`}
                      aria-label="Toggle action completion"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            isUrgent
                              ? 'bg-rose-100 text-rose-800'
                              : isImportant
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.priority === 'urgent' && t.actionCenter.urgentBadge}
                          {item.priority === 'important' && t.actionCenter.importantBadge}
                          {item.priority === 'normal' && t.actionCenter.normalBadge}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {item.relatedSku}
                        </span>
                        <span className="text-[11px] text-slate-400">• Added {item.dateAdded}</span>
                      </div>

                      <h3
                        className={`text-sm font-semibold text-slate-900 ${
                          item.completed ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {language === 'hi'
                          ? item.titleHi
                          : language === 'kn'
                          ? item.titleKn
                          : item.title}
                      </h3>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {language === 'hi'
                          ? item.descriptionHi
                          : language === 'kn'
                          ? item.descriptionKn
                          : item.description}
                      </p>

                      <div className="pt-1.5">
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-700">
                          <p className="leading-relaxed">
                            <strong className="text-slate-900 font-semibold">{t.actionCenter.whyThisMatters}:</strong>{' '}
                            {language === 'hi'
                              ? item.reasonHi
                              : language === 'kn'
                              ? item.reasonKn
                              : item.reason}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Benefit Pill + Action button */}
                  <div className="flex flex-col sm:items-end gap-2 shrink-0 sm:pl-4">
                    <div className="bg-emerald-50/70 border border-emerald-200/60 px-3 py-1.5 rounded-lg text-left sm:text-right">
                      <span className="text-[10px] text-emerald-800 font-semibold block uppercase">
                        {t.actionCenter.expectedGain}
                      </span>
                      <strong className="text-xs text-[#073F35] font-bold tabular-nums">
                        {language === 'hi'
                          ? item.expectedBenefitHi
                          : language === 'kn'
                          ? item.expectedBenefitKn
                          : item.expectedBenefit}
                      </strong>
                    </div>

                    <button
                      onClick={() => toggleActionCompleted(item.id)}
                      type="button"
                      className={`w-full py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs ${
                        item.completed
                          ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          : 'bg-[#073F35] hover:bg-[#0B5145] text-white'
                      }`}
                    >
                      {item.completed ? 'Undo Completion' : t.actionCenter.markDone}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
