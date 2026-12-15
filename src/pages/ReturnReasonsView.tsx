import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, ArrowRight } from 'lucide-react';

export const ReturnReasonsView: React.FC = () => {
  const { dashboardData, products, language, t, setCurrentTab, isLoadingData } = useApp();

  const returnReasons = dashboardData?.returnReasons || [];

  const getReasonTitle = (item: typeof returnReasons[number]) => {
    if (language === 'hi') return item.reasonHi || item.reason;
    if (language === 'kn') return item.reasonKn || item.reason;
    return item.reason;
  };

  const totalReturnsCount = returnReasons.reduce((acc, curr) => acc + curr.count, 0);
  const totalFinancialLoss = returnReasons.reduce((acc, curr) => acc + curr.impactRupees, 0);
  const topReason = returnReasons[0];

  // Dynamically identify top 2 problematic SKUs by returnRate / negative profit
  const diagnosticProducts = [...products]
    .filter((p) => p.returnRate > 0 || p.profit < 0)
    .sort((a, b) => b.returnRate - a.returnRate || a.profit - b.profit)
    .slice(0, 2);

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          {t.reasonsView.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">{t.reasonsView.subtitle}</p>
      </div>

      {/* Summary Stat Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-xs text-slate-500 font-medium mb-1">Total Analyzed Returns</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {isLoadingData ? '...' : `${totalReturnsCount} orders`}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Across filtered listings and date window</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-xs text-slate-500 font-medium mb-1">Reverse Transit Financial Loss</div>
          <div className="text-2xl font-bold text-rose-700 tabular-nums">
            ₹{totalFinancialLoss.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Courier fees & restock processing loss</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-xs text-slate-500 font-medium mb-1">Primary Root Cause</div>
          <div className="text-xl font-bold text-[#073F35] truncate">
            {topReason ? `${getReasonTitle(topReason)} (${topReason.percentage}%)` : 'None Recorded'}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {topReason ? 'Highest-impact return category from database' : 'No returned orders in selected window'}
          </p>
        </div>
      </div>

      {/* Top Root Cause Distribution Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{t.reasonsView.topReasonsTitle}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Customer-reported return reasons aggregated from MongoDB orders
            </p>
          </div>
        </div>

        {returnReasons.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No returned or RTO orders found for the current date range and channel filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {returnReasons.map((item) => {
              const isTop = item.percentage >= 30;

              return (
                <div key={item.reason} className="p-4 hover:bg-slate-50/50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-slate-900">
                        {getReasonTitle(item)}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          isTop ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.percentage}% of all returns
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>
                        <strong className="text-slate-800 font-semibold">{item.count}</strong> returns
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="font-mono font-medium text-rose-700 tabular-nums">
                        -₹{item.impactRupees.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden mb-2.5">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: isTop ? '#F18D78' : item.percentage > 15 ? '#0B5145' : '#28B99B',
                      }}
                    />
                  </div>

                  <div className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <Sparkles className="w-3.5 h-3.5 text-[#28B99B] shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong className="text-slate-800">{t.reasonsView.howToFix}:</strong> {item.action}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Product-Specific Root Cause Diagnostic Panels */}
      {diagnosticProducts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {diagnosticProducts.map((prod, idx) => (
            <div
              key={prod.id}
              className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                    idx === 0
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {prod.profit < 0 ? 'Negative Margin & Returns' : 'Highest Return Rate SKU'}
                </span>
                <span className="font-mono text-[11px] text-slate-400">{prod.sku}</span>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  {language === 'hi' ? prod.nameHi : language === 'kn' ? prod.nameKn : prod.name}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {prod.returnRate}% return rate • {prod.rtoRate}% RTO rate • Net Profit:{' '}
                  {prod.profit >= 0
                    ? `₹${prod.profit.toLocaleString('en-IN')}`
                    : `-₹${Math.abs(prod.profit).toLocaleString('en-IN')}`}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs space-y-2 text-slate-700">
                <div>
                  <span className="font-semibold text-slate-900 block mb-0.5">Primary Trigger:</span>
                  <p className="text-slate-600 leading-relaxed">
                    Dominant return reason logged in orders: <strong>{prod.primaryReturnReason}</strong>.
                    Current discount is {prod.discountPercent}% (Selling at ₹{prod.sellingPrice}).
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200">
                  <span className="font-semibold text-[#073F35] block mb-0.5">Recommended Resolution:</span>
                  <p className="text-slate-700 leading-relaxed">
                    {prod.profit < 0
                      ? 'Run pricing simulation to trim excess discount and enforce WhatsApp COD verification.'
                      : 'Update listing specifications and sizing/quality notes to curb preventable customer returns.'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setCurrentTab(prod.profit < 0 ? 'whatif' : 'actions')}
                type="button"
                className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{prod.profit < 0 ? 'Simulate Price Correction' : 'View in Action Center'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
