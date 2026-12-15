import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { ForecastHorizon, SalesForecastResponse, DemandPredictionResponse } from '../types';
import { predictionsApi, extractApiError } from '../services/api';
import {
  TrendingUp,
  TrendingDown,
  Sparkles,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
} from 'lucide-react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const DemandView: React.FC = () => {
  const { channel, language, t, setCurrentTab, addToast, dataVersion } = useApp();
  const [horizon, setHorizon] = useState<ForecastHorizon>(30);
  const [salesForecast, setSalesForecast] = useState<SalesForecastResponse | null>(null);
  const [demandData, setDemandData] = useState<DemandPredictionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPredictions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [salesRes, demandRes] = await Promise.all([
        predictionsApi.sales({ horizon, channel }),
        predictionsApi.demand({ horizon, channel }),
      ]);
      setSalesForecast(salesRes);
      setDemandData(demandRes);
    } catch (err) {
      const msg = extractApiError(err);
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [horizon, channel, addToast, dataVersion]);

  useEffect(() => {
    loadPredictions();
  }, [loadPredictions]);

  // Combine historical + forecast series for unified interactive visualization
  const combinedChartData = React.useMemo(() => {
    if (!salesForecast || salesForecast.insufficientData) return [];

    const backtestMap = new Map(salesForecast.backtest.map((b) => [b.isoDate, b.predicted]));

    const histPoints = salesForecast.historical.map((h) => ({
      date: h.date,
      actualRevenue: h.sales,
      predictedRevenue: backtestMap.get(h.isoDate) ?? null,
      range: null as [number, number] | null,
    }));

    const futurePoints = salesForecast.forecast.map((f) => ({
      date: f.date,
      actualRevenue: null as number | null,
      predictedRevenue: f.predictedRevenue,
      range: [f.lowerBound, f.upperBound] as [number, number],
    }));

    return [...histPoints, ...futurePoints];
  }, [salesForecast]);

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Header + Horizon Selector (7 / 15 / 30 days) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {t.demandView.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.demandView.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex bg-white p-0.5 rounded-lg border border-slate-200 text-xs font-medium">
            {([7, 15, 30] as ForecastHorizon[]).map((h) => (
              <button
                key={h}
                onClick={() => setHorizon(h)}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                  horizon === h
                    ? 'bg-[#073F35] text-white font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Next {h} Days
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200/90 flex items-center justify-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-[#073F35]" />
          <span>Running time-series forecasting & train/test validation on MongoDB orders...</span>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </div>
      ) : (
        <>
          {/* Forecast KPI Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200/90">
              <span className="text-xs font-medium text-slate-500">
                Predicted Revenue ({horizon}D)
              </span>
              <div className="text-2xl font-bold text-[#073F35] tabular-nums mt-1">
                ₹{(salesForecast?.totalPredictedRevenue || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">
                ~{salesForecast?.totalPredictedOrders || 0} projected orders
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/90">
              <span className="text-xs font-medium text-slate-500">Sales Trend Pattern</span>
              <div className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-1.5 capitalize">
                {salesForecast?.trendDirection === 'increasing' ? (
                  <TrendingUp className="w-5 h-5 text-[#28B99B]" />
                ) : salesForecast?.trendDirection === 'decreasing' ? (
                  <TrendingDown className="w-5 h-5 text-[#F18D78]" />
                ) : null}
                <span>{salesForecast?.trendDirection?.replace('_', ' ') || 'Stable'}</span>
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">
                Recent 7d vs prior 7d: {(salesForecast?.growthRatePercent || 0) >= 0 ? '+' : ''}
                {salesForecast?.growthRatePercent || 0}%
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/90">
              <span className="text-xs font-medium text-slate-500">Model Confidence & Validation</span>
              <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                {salesForecast?.insufficientData ? 'Low' : `${salesForecast?.confidenceScore || 0}%`}
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">
                {salesForecast?.validation?.sufficientForBacktest
                  ? `MAE: ₹${salesForecast.validation.mae?.toLocaleString('en-IN')} • RMSE: ₹${salesForecast.validation.rmse?.toLocaleString('en-IN')}`
                  : 'Need 14+ days for holdout test'}
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/90">
              <span className="text-xs font-medium text-[#F18D78]">Stockout Warnings</span>
              <div className="text-2xl font-bold text-[#F18D78] tabular-nums mt-1">
                {demandData?.summary.highStockoutRiskCount || 0} SKUs
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">
                {demandData?.summary.risingCount || 0} surging • {demandData?.summary.decliningCount || 0} declining
              </span>
            </div>
          </div>

          {/* Interactive Historical vs Predicted Sales Chart */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/90">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Historical Actuals vs {horizon}-Day Sales Revenue Forecast
                </h3>
                <p className="text-xs text-slate-500">
                  {salesForecast?.methodology}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-slate-800">
                  <span className="w-3 h-0.5 bg-[#073F35]" />
                  Actual Revenue
                </span>
                <span className="flex items-center gap-1.5 font-medium text-[#28B99B]">
                  <span className="w-3 h-0.5 bg-[#28B99B]" />
                  Predicted & Backtest
                </span>
              </div>
            </div>

            {salesForecast?.insufficientData ? (
              <div className="py-12 text-center bg-slate-50 rounded-lg border border-slate-200/70 space-y-2">
                <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto" />
                <p className="text-xs font-semibold text-slate-800">Insufficient Historical Data for Forecasting</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {salesForecast.message}
                </p>
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={combinedChartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} stroke="#E2E8F0" />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} stroke="#E2E8F0" />
                    <Tooltip
                      formatter={(val: any, name: any) => {
                        if (Array.isArray(val)) {
                          return [`₹${Number(val[0]).toLocaleString('en-IN')} – ₹${Number(val[1]).toLocaleString('en-IN')}`, '95% Confidence Band'];
                        }
                        return [`₹${Number(val).toLocaleString('en-IN')}`, name === 'actualRevenue' ? 'Actual Revenue' : 'Predicted Revenue'];
                      }}
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        color: '#fff',
                        borderRadius: '8px',
                        fontSize: '12px',
                        border: 'none',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="range"
                      stroke="none"
                      fill="#BCEBDD"
                      fillOpacity={0.35}
                    />
                    <Line
                      type="monotone"
                      dataKey="actualRevenue"
                      stroke="#073F35"
                      strokeWidth={2}
                      dot={false}
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="predictedRevenue"
                      stroke="#28B99B"
                      strokeWidth={2}
                      strokeDasharray="5 3"
                      dot={false}
                      connectNulls
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Backtest Validation Performance Strip */}
            {salesForecast?.validation?.sufficientForBacktest && (
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 font-medium text-[#073F35]">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>
                    Chronological Validation ({salesForecast.validation.trainDays}d train / {salesForecast.validation.testDays}d test holdout)
                  </span>
                </div>
                <div className="flex items-center gap-4 font-mono text-[11px]">
                  <span>MAE: <strong>₹{salesForecast.validation.mae?.toLocaleString('en-IN')}</strong></span>
                  <span>RMSE: <strong>₹{salesForecast.validation.rmse?.toLocaleString('en-IN')}</strong></span>
                  {salesForecast.validation.mape !== null && (
                    <span>MAPE: <strong>{salesForecast.validation.mape}%</strong></span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Product-Wise Demand Projections Table */}
          <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Product-Wise {horizon}-Day Demand Forecast & Stockout Risk
                </h3>
                <p className="text-xs text-slate-500">
                  {demandData?.methodology}
                </p>
              </div>
              <button
                onClick={() => setCurrentTab('stock')}
                className="text-xs font-semibold text-[#073F35] hover:underline cursor-pointer"
              >
                Manage Warehouse Stock →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 px-4">Product Name</th>
                    <th className="py-2.5 px-3">Current Stock</th>
                    <th className="py-2.5 px-3">Daily Velocity</th>
                    <th className="py-2.5 px-3">{horizon}-Day Forecast</th>
                    <th className="py-2.5 px-3">Trend & Confidence</th>
                    <th className="py-2.5 px-4 text-right">Stock Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {!demandData || demandData.products.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No products available to forecast.
                      </td>
                    </tr>
                  ) : (
                    demandData.products.map((p) => (
                      <tr key={p.productId} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-slate-900">
                            {language === 'hi' ? p.nameHi : language === 'kn' ? p.nameKn : p.name}
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">{p.sku}</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-medium">
                          {p.currentStock} pcs ({p.daysOfStockLeft > 90 ? '90+d' : `${p.daysOfStockLeft}d`} left)
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">
                          {p.dailyVelocity} pcs / day
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                          {p.predictedUnits} pcs
                          <span className="block text-[10px] font-normal text-slate-400">
                            ~₹{p.predictedRevenue.toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          {p.trend === 'increasing' ? (
                            <span className="font-semibold text-[#073F35]">
                              +{p.growthPercent}% Rising
                            </span>
                          ) : p.trend === 'declining' ? (
                            <span className="font-semibold text-[#F18D78]">
                              {p.growthPercent}% Declining
                            </span>
                          ) : (
                            <span className="text-slate-600">Steady ({p.growthPercent}%)</span>
                          )}
                          <span className="block text-[10px] text-slate-400">{p.confidence}</span>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {p.recommendedReorderQty > 0 ? (
                            <button
                              onClick={() => setCurrentTab('stock')}
                              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                p.stockoutRisk === 'high'
                                  ? 'bg-[#073F35] hover:bg-[#0B5145] text-white'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                              }`}
                            >
                              Reorder {p.recommendedReorderQty} pcs
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Adequate
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
