import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DateRange, SalesChannel } from '../types';
import {
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Check,
  CheckSquare,
  Sparkles,
  Zap,
  Calendar,
  Filter,
  Loader2,
  AlertCircle,
  PackagePlus,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const DashboardView: React.FC = () => {
  const {
    products,
    dashboardData,
    isLoadingData,
    dataError,
    refreshData,
    updateProduct,
    actionItems,
    toggleActionCompleted,
    setCurrentTab,
    dateRange,
    setDateRange,
    channel,
    setChannel,
    language,
    user,
    t,
    addToast,
    triggerConfetti,
  } = useApp();

  const [chartMetric, setChartMetric] = useState<'both' | 'sales' | 'profit'>('both');
  const [activeVector, setActiveVector] = useState<'stock' | 'discount' | 'rto'>('stock');
  const [isApprovingPO, setIsApprovingPO] = useState(false);

  const kpis = dashboardData?.kpis;
  const dailyTrend = dashboardData?.dailyTrend || [];
  const recommendations = dashboardData?.recommendations || [];
  const urgentActions = actionItems.filter((i) => !i.completed && i.priority === 'urgent');

  const lowStockProducts = [...products]
    .filter((p) => p.stockQuantity <= p.reorderLevel)
    .sort((a, b) => a.daysOfStockLeft - b.daysOfStockLeft);
  const topLowStock = lowStockProducts[0];

  const lossProduct = [...products]
    .filter((p) => p.profit < 0 || p.profitMargin < 15)
    .sort((a, b) => a.profit - b.profit)[0];

  const peakDay =
    dailyTrend.length > 0
      ? dailyTrend.reduce((best, curr) => (curr.sales > best.sales ? curr : best), dailyTrend[0])
      : null;

  const dailyAvg =
    dailyTrend.length > 0
      ? Math.round(dailyTrend.reduce((s, d) => s + d.sales, 0) / dailyTrend.length)
      : 0;

  const getGreeting = () => {
    if (language === 'hi') return `नमस्ते, ${user.name}`;
    if (language === 'kn') return `ನಮಸ್ಕಾರ, ${user.name}`;
    return `Hello, ${user.name}`;
  };

  const handleApproveQuickPO = async () => {
    if (!topLowStock || isApprovingPO) return;
    setIsApprovingPO(true);
    const reorderQty = Math.max(topLowStock.reorderLevel * 2, 50);
    const ok = await updateProduct(topLowStock.id, { restockDelta: reorderQty });
    setIsApprovingPO(false);
    if (ok) {
      triggerConfetti();
      addToast(
        language === 'hi'
          ? `${topLowStock.nameHi} के लिए ${reorderQty} पीस का खरीद आर्डर पूरा हुआ!`
          : language === 'kn'
          ? `${topLowStock.nameKn} ಗೆ ${reorderQty} ಪೀಸ್ ಖರೀದಿ ಆರ್ಡರ್ ಅನುಮೋದಿಸಲಾಗಿದೆ!`
          : `Approved ${reorderQty} pcs Restock PO for ${topLowStock.name} (₹${(reorderQty * topLowStock.costPrice).toLocaleString('en-IN')})`,
        'success'
      );
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* 1. Page Header & Single Compact Filter Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {getGreeting()}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.greeting.todaySummary}
          </p>
        </div>

        {/* Compact Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Date range filter */}
          <div className="inline-flex bg-white rounded-lg p-0.5 border border-slate-200 text-xs">
            <span className="flex items-center px-2 text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
            </span>
            {(
              [
                { id: 'today', label: 'Today' },
                { id: '7d', label: '7D' },
                { id: '30d', label: '30D' },
                { id: '90d', label: '3M' },
              ] as { id: DateRange; label: string }[]
            ).map((r) => (
              <button
                key={r.id}
                onClick={() => setDateRange(r.id)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  dateRange === r.id
                    ? 'bg-[#073F35] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Marketplace channel filter */}
          <div className="inline-flex bg-white rounded-lg p-0.5 border border-slate-200 text-xs">
            <span className="flex items-center px-2 text-slate-400">
              <Filter className="w-3.5 h-3.5" />
            </span>
            {(
              [
                { id: 'all', label: 'All Channels' },
                { id: 'amazon', label: 'Amazon' },
                { id: 'flipkart', label: 'Flipkart' },
                { id: 'meesho', label: 'Meesho' },
              ] as { id: SalesChannel; label: string }[]
            ).map((c) => (
              <button
                key={c.id}
                onClick={() => setChannel(c.id)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  channel === c.id
                    ? 'bg-[#073F35] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading / Error / Empty banners */}
      {dataError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{dataError}</span>
          </div>
          <button
            onClick={refreshData}
            className="px-3 py-1 rounded-md bg-white border border-rose-200 text-rose-700 font-semibold hover:bg-rose-100 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {isLoadingData && !dashboardData ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200/90 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-[#073F35]" />
          <span>{t.common.loading}</span>
        </div>
      ) : dashboardData && products.length === 0 ? (
        <div className="bg-white p-10 rounded-xl border border-slate-200/90 text-center space-y-3">
          <PackagePlus className="w-8 h-8 text-[#073F35] mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">Your Store Database is Empty</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Add your first products and orders or load the sample e-commerce dataset from the Upload Data page to start tracking profits and AI forecasts.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              onClick={() => setCurrentTab('stock')}
              className="px-4 py-2 rounded-lg bg-[#073F35] text-white text-xs font-semibold cursor-pointer"
            >
              Add Products
            </button>
            <button
              onClick={() => setCurrentTab('upload')}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer"
            >
              Upload CSV / Load Demo
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* 2. Structured KPI Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* Metric 1: Total Sales */}
            <div
              onClick={() => setCurrentTab('sales')}
              className="bg-white p-3.5 rounded-xl border border-slate-200/90 hover:border-slate-300 transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-medium text-slate-500 block truncate">
                {t.kpi.totalSales}
              </span>
              <div className="text-xl font-bold text-slate-900 tracking-tight tabular-nums mt-1">
                ₹{(kpis?.totalSales || 0).toLocaleString('en-IN')}
              </div>
              <div
                className={`text-[11px] font-semibold mt-1 flex items-center gap-0.5 ${
                  (kpis?.salesGrowthPercent || 0) >= 0 ? 'text-[#28B99B]' : 'text-[#F18D78]'
                }`}
              >
                {(kpis?.salesGrowthPercent || 0) >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                <span>
                  {(kpis?.salesGrowthPercent || 0) >= 0 ? '+' : ''}
                  {kpis?.salesGrowthPercent || 0}%
                </span>
              </div>
            </div>

            {/* Metric 2: Orders */}
            <div
              onClick={() => setCurrentTab('sales')}
              className="bg-white p-3.5 rounded-xl border border-slate-200/90 hover:border-slate-300 transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-medium text-slate-500 block truncate">
                {t.kpi.totalOrders}
              </span>
              <div className="text-xl font-bold text-slate-900 tracking-tight tabular-nums mt-1">
                {kpis?.totalOrders || 0}
              </div>
              <span className="text-[11px] text-slate-400 font-medium block mt-1">
                AOV: ₹{(kpis?.avgOrderValue || 0).toLocaleString('en-IN')}
              </span>
            </div>

            {/* Metric 3: Actual Profit */}
            <div
              onClick={() => setCurrentTab('profit')}
              className="bg-white p-3.5 rounded-xl border border-slate-200/90 hover:border-[#28B99B]/50 transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-medium text-slate-500 block truncate">
                {t.kpi.actualProfit}
              </span>
              <div className="text-xl font-bold text-[#073F35] tracking-tight tabular-nums mt-1">
                ₹{(kpis?.totalProfit || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-[#073F35] font-semibold block mt-1">
                {kpis?.profitMargin || 0}% margin
              </span>
            </div>

            {/* Metric 4: Low Stock */}
            <div
              onClick={() => setCurrentTab('stock')}
              className="bg-white p-3.5 rounded-xl border border-slate-200/90 hover:border-[#F18D78]/50 transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-medium text-slate-500 block truncate">
                {t.kpi.lowStockItems}
              </span>
              <div className="text-xl font-bold text-[#F18D78] tracking-tight tabular-nums mt-1">
                {kpis?.lowStockCount || 0} SKUs
              </div>
              <span className="text-[11px] text-[#F18D78] font-medium block mt-1">
                {topLowStock ? `${topLowStock.daysOfStockLeft} days to stockout` : 'Stock healthy'}
              </span>
            </div>

            {/* Metric 5: Customer Returns */}
            <div
              onClick={() => setCurrentTab('returns')}
              className="bg-white p-3.5 rounded-xl border border-slate-200/90 hover:border-slate-300 transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-medium text-slate-500 block truncate">
                {t.kpi.returnRate}
              </span>
              <div className="text-xl font-bold text-slate-900 tracking-tight tabular-nums mt-1">
                {kpis?.returnRate || 0}%
              </div>
              <span className="text-[11px] text-slate-400 font-medium block mt-1">
                {kpis?.returnedOrders || 0} items returned
              </span>
            </div>

            {/* Metric 6: RTO Rate */}
            <div
              onClick={() => setCurrentTab('returns')}
              className="bg-white p-3.5 rounded-xl border border-slate-200/90 hover:border-slate-300 transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-medium text-slate-500 block truncate">
                {t.kpi.rtoRate}
              </span>
              <div className="text-xl font-bold text-slate-900 tracking-tight tabular-nums mt-1">
                {kpis?.rtoRate || 0}%
              </div>
              <span className="text-[11px] text-[#F18D78] font-medium block mt-1">
                {kpis?.rtoOrders || 0} RTO parcels
              </span>
            </div>
          </div>

          {/* 3. Main Split: Trend Chart (Left 8 cols) & AI Business Insights (Right 4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Trend Chart */}
            <div className="lg:col-span-8 bg-white p-5 rounded-xl border border-slate-200/90 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Revenue & Profit Trend
                  </h3>
                  <p className="text-xs text-slate-500">Daily performance over the selected period</p>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
                  <button
                    onClick={() => setChartMetric('both')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      chartMetric === 'both' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                    }`}
                  >
                    Both
                  </button>
                  <button
                    onClick={() => setChartMetric('sales')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      chartMetric === 'sales' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                    }`}
                  >
                    Revenue
                  </button>
                  <button
                    onClick={() => setChartMetric('profit')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      chartMetric === 'profit' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                    }`}
                  >
                    Profit
                  </button>
                </div>
              </div>

              <div className="h-64 w-full">
                {dailyTrend.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No order transactions recorded in this date range / channel.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyTrend} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="chartRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#28B99B" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#28B99B" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="chartProf" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#073F35" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#073F35" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                      <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                      <Tooltip
                        formatter={(val: any, name: any) => [
                          `₹${Number(val).toLocaleString('en-IN')}`,
                          name === 'sales' ? 'Revenue' : 'Net Profit',
                        ]}
                        contentStyle={{
                          backgroundColor: '#0F172A',
                          color: '#fff',
                          borderRadius: '8px',
                          fontSize: '12px',
                          border: 'none',
                        }}
                      />
                      {(chartMetric === 'both' || chartMetric === 'sales') && (
                        <Area
                          type="monotone"
                          dataKey="sales"
                          stroke="#28B99B"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#chartRev)"
                        />
                      )}
                      {(chartMetric === 'both' || chartMetric === 'profit') && (
                        <Area
                          type="monotone"
                          dataKey="profit"
                          stroke="#073F35"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#chartProf)"
                        />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-500">
                <span>
                  Daily Average: <strong className="text-slate-800">₹{dailyAvg.toLocaleString('en-IN')}</strong>
                </span>
                <span>
                  Peak Day:{' '}
                  <strong className="text-slate-800">
                    {peakDay ? `₹${peakDay.sales.toLocaleString('en-IN')} (${peakDay.date})` : '—'}
                  </strong>
                </span>
                <span>
                  Net Profit Margin: <strong className="text-[#073F35]">{kpis?.profitMargin || 0}%</strong>
                </span>
              </div>
            </div>

            {/* Right: AI Business Insights & Critical Alerts */}
            <div className="lg:col-span-4 bg-white p-5 rounded-xl border border-slate-200/90 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <Sparkles className="w-4 h-4 text-[#28B99B]" />
                    <span>AI Insights & Alerts</span>
                  </div>
                  <span className="text-[11px] font-medium text-[#F18D78]">
                    {urgentActions.length} need action
                  </span>
                </div>

                <div className="space-y-3 pt-3">
                  {recommendations.length === 0 ? (
                    <div className="p-3 rounded-lg bg-slate-50 text-xs text-slate-500">
                      All monitored store metrics look healthy for the selected period.
                    </div>
                  ) : (
                    recommendations.slice(0, 2).map((rec) => (
                      <div key={rec.actionKey || rec.relatedSku} className="p-3 rounded-lg bg-slate-50/80 border border-slate-100 space-y-1">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-semibold text-slate-900 truncate">{rec.relatedProductName}</span>
                          <span className="font-semibold text-[#073F35] shrink-0">
                            {language === 'hi' ? rec.expectedBenefitHi : language === 'kn' ? rec.expectedBenefitKn : rec.expectedBenefit}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {language === 'hi' ? rec.descriptionHi : language === 'kn' ? rec.descriptionKn : rec.description}
                        </p>
                        <button
                          onClick={() =>
                            setCurrentTab(
                              rec.category === 'stock'
                                ? 'stock'
                                : rec.category === 'discount'
                                ? 'discounts'
                                : 'returns'
                            )
                          }
                          className="text-xs font-semibold text-[#073F35] hover:underline pt-1 inline-flex items-center gap-1 cursor-pointer"
                        >
                          {language === 'hi' ? rec.titleHi : language === 'kn' ? rec.titleKn : rec.title} →
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                onClick={() => setCurrentTab('explain')}
                className="w-full py-2 px-3 text-xs font-semibold text-[#073F35] bg-[#F8F7F2] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{t.explainView.title}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4. Active Threat Monitor & Prioritized Action Center */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Active Monitor (7 cols) */}
            <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200/90 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Active Store Threat Monitor
                  </h3>
                  <p className="text-xs text-slate-500">Live operational vectors monitored from MongoDB</p>
                </div>
                <button
                  onClick={() => setCurrentTab('whatif')}
                  className="text-xs font-semibold text-[#073F35] hover:text-[#0B5145] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Zap className="w-3 h-3 text-[#28B99B]" />
                  <span>Simulate Mitigation</span>
                </button>
              </div>

              {/* Clean Segmented Control */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'stock',
                    title: 'Stock Depletion',
                    sub: topLowStock ? `${topLowStock.daysOfStockLeft} Days to Zero` : 'Healthy Buffer',
                    alert: Boolean(topLowStock),
                  },
                  {
                    id: 'discount',
                    title: 'Margin Pressure',
                    sub: lossProduct ? `${lossProduct.profitMargin}% Net Margin` : 'Margins Healthy',
                    alert: Boolean(lossProduct && lossProduct.profit < 0),
                  },
                  {
                    id: 'rto',
                    title: 'COD RTO Risk',
                    sub: `${kpis?.codRtoRate || 0}% COD RTO`,
                    alert: (kpis?.codRtoRate || 0) >= 8,
                  },
                ].map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setActiveVector(v.id as 'stock' | 'discount' | 'rto')}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      activeVector === v.id
                        ? 'border-[#073F35] bg-[#073F35]/5'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>{v.title}</span>
                      {v.alert && <span className="w-1.5 h-1.5 rounded-full bg-[#F18D78]" />}
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-0.5">{v.sub}</div>
                  </button>
                ))}
              </div>

              {/* Details & One-Click Execution */}
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {activeVector === 'stock' && (
                  topLowStock ? (
                    <>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900">
                          Stock Depletion: {topLowStock.name}
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {topLowStock.stockQuantity} pieces remaining in {user.hubLocation}. Velocity {topLowStock.dailyVelocity} pcs/day.
                        </p>
                      </div>
                      <button
                        onClick={handleApproveQuickPO}
                        disabled={isApprovingPO}
                        className="px-3 py-1.5 bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white text-xs font-semibold rounded-md shadow-2xs transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {isApprovingPO ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        <span>Approve {Math.max(topLowStock.reorderLevel * 2, 50)} pcs PO</span>
                      </button>
                    </>
                  ) : (
                    <div className="text-xs text-slate-600">No low-stock SKUs detected right now.</div>
                  )
                )}

                {activeVector === 'discount' && (
                  lossProduct ? (
                    <>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900">
                          Margin Alert: {lossProduct.name}
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Selling at ₹{lossProduct.sellingPrice} ({lossProduct.discountPercent}% off) generated ₹{lossProduct.profit.toLocaleString('en-IN')} net profit.
                        </p>
                      </div>
                      <button
                        onClick={() => setCurrentTab('discounts')}
                        className="px-3 py-1.5 bg-[#073F35] hover:bg-[#0B5145] text-white text-xs font-semibold rounded-md shadow-2xs transition-colors shrink-0 cursor-pointer"
                      >
                        Review Discounts
                      </button>
                    </>
                  ) : (
                    <div className="text-xs text-slate-600">All active discounted SKUs are generating positive margins.</div>
                  )
                )}

                {activeVector === 'rto' && (
                  <>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900">
                        Logistics Risk: COD vs Prepaid RTO Comparison
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        COD RTO rate is {kpis?.codRtoRate || 0}% vs {kpis?.prepaidRtoRate || 0}% on Prepaid. Reverse logistics cost: ₹{(kpis?.reverseLogisticsLoss || 0).toLocaleString('en-IN')}.
                      </p>
                    </div>
                    <button
                      onClick={() => setCurrentTab('returns')}
                      className="px-3 py-1.5 bg-[#073F35] hover:bg-[#0B5145] text-white text-xs font-semibold rounded-md shadow-2xs transition-colors shrink-0 cursor-pointer"
                    >
                      Verify Risky Orders
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Prioritized Action Center (5 cols) */}
            <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200/90 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {t.actionCenter.title}
                  </h3>
                  <button
                    onClick={() => setCurrentTab('actions')}
                    className="text-xs font-semibold text-[#073F35] hover:underline cursor-pointer"
                  >
                    View all ({actionItems.length}) →
                  </button>
                </div>

                <div className="space-y-2 pt-2">
                  {actionItems.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No pending action items right now.
                    </div>
                  ) : (
                    actionItems.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-lg border transition-colors flex items-start gap-2.5 ${
                          item.completed
                            ? 'bg-slate-50 border-slate-200 opacity-60'
                            : item.priority === 'urgent'
                            ? 'bg-white border-[#F18D78]/40'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <button
                          onClick={() => toggleActionCompleted(item.id)}
                          className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                            item.completed
                              ? 'bg-[#073F35] border-[#073F35] text-white'
                              : 'border-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {item.completed && <CheckSquare className="w-3.5 h-3.5" />}
                        </button>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-medium text-slate-900 line-clamp-1 ${
                              item.completed ? 'line-through text-slate-400' : ''
                            }`}
                          >
                            {language === 'hi' ? item.titleHi : language === 'kn' ? item.titleKn : item.title}
                          </p>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-0.5">
                            <span className="font-mono text-[10px]">{item.relatedSku}</span>
                            <span className="font-semibold text-[#073F35]">
                              {language === 'hi' ? item.expectedBenefitHi : language === 'kn' ? item.expectedBenefitKn : item.expectedBenefit}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                onClick={() => setCurrentTab('actions')}
                className="w-full py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Open Full Action Center
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
