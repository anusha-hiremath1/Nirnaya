import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldAlert,
  CheckCircle2,
  MessageSquare,
  Search,
  MapPin,
} from 'lucide-react';
import { predictionsApi, extractApiError } from '../services/api';
import { ReturnPredictionResponse } from '../types';

export const ReturnsView: React.FC = () => {
  const { channel, language, t, addToast, triggerConfetti, updateOrder, dataVersion } = useApp();

  const [returnData, setReturnData] = useState<ReturnPredictionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filterRisk, setFilterRisk] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [filterPayment, setFilterPayment] = useState<'all' | 'COD' | 'Prepaid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const fetchReturnPredictions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await predictionsApi.returns({ channel });
      setReturnData(res);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load return & RTO predictions.'));
    } finally {
      setIsLoading(false);
    }
  }, [channel, dataVersion]);

  useEffect(() => {
    fetchReturnPredictions();
  }, [fetchReturnPredictions]);

  const handleVerifyOrder = async (id: string, orderNumber: string) => {
    setVerifyingId(id);
    const ok = await updateOrder(id, { whatsappVerified: true, status: 'Confirmed' });
    setVerifyingId(null);
    if (!ok) return;

    await fetchReturnPredictions();
    triggerConfetti();
    addToast(
      language === 'hi'
        ? `आर्डर ${orderNumber} के लिए WhatsApp पर पुष्टि भेजी गई और सुरक्षित किया गया!`
        : language === 'kn'
        ? `ಆರ್ಡರ್ ${orderNumber} ಅನ್ನು WhatsApp OTP ಮೂಲಕ ದೃಢೀಕರಿಸಲಾಗಿದೆ!`
        : `Sent WhatsApp verification for ${orderNumber}. Order confirmed in database!`,
      'success'
    );
  };

  const ordersList = returnData?.riskOrders || [];

  const filteredOrders = useMemo(() => {
    return ordersList.filter((o) => {
      if (filterRisk !== 'all' && o.riskLevel !== filterRisk) return false;
      if (filterPayment !== 'all' && o.paymentMethod.toUpperCase() !== filterPayment.toUpperCase())
        return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesId = o.orderId.toLowerCase().includes(query);
        const matchesCustomer = o.customerName.toLowerCase().includes(query);
        const matchesProduct = o.productName.toLowerCase().includes(query);
        const matchesCity = o.city.toLowerCase().includes(query);
        if (!matchesId && !matchesCustomer && !matchesProduct && !matchesCity) return false;
      }
      return true;
    });
  }, [ordersList, filterRisk, filterPayment, searchQuery]);

  const highRiskCount = ordersList.filter(
    (o) => o.riskLevel === 'high' && !o.whatsappVerified && !o.status.includes('Verified')
  ).length;

  const kpis = returnData?.kpis;

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {t.returnsView.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.returnsView.subtitle}</p>
        </div>
        {highRiskCount > 0 && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 self-start sm:self-auto">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>{highRiskCount} high-risk dispatch orders require verification</span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </div>
      )}

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-1">
            <span>{t.kpi.returnRate}</span>
            <span className="text-[10px] font-mono font-medium text-slate-400">Past 30 Days</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {kpis ? `${kpis.returnRate}%` : isLoading ? '...' : '0%'}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {kpis
              ? `${kpis.returnedOrders} customer returns out of ${kpis.totalOrders} orders`
              : 'Waiting for order data'}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-1">
            <span>{t.kpi.rtoRate}</span>
            <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
              COD RTO: {kpis ? `${kpis.codRtoRate}%` : '—'}
            </span>
          </div>
          <div className="text-2xl font-bold text-rose-700 tabular-nums">
            {kpis ? `${kpis.rtoRate}%` : isLoading ? '...' : '0%'}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {kpis
              ? `${kpis.rtoOrders} parcels undelivered & returned by courier`
              : 'Waiting for order data'}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-1">
            <span>Courier Reverse Cost Impact</span>
            <span className="text-[10px] font-mono text-slate-400">Total Waste</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            ₹{kpis ? kpis.reverseLogisticsLoss.toLocaleString('en-IN') : isLoading ? '...' : '0'}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Two-way freight charges for returned & RTO parcels
          </p>
        </div>
      </div>

      {/* High-Risk Orders Dispatch Queue */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{t.returnsView.ordersAtRisk}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {returnData?.note || 'Scored dynamically from historical SKU, pincode, and payment outcomes'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search order, customer, city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:border-[#073F35] text-slate-800 w-48 sm:w-56"
              />
            </div>

            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600">
              {(['all', 'high', 'medium', 'low'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setFilterRisk(r)}
                  className={`px-2.5 py-1 rounded capitalize transition-colors cursor-pointer ${
                    filterRisk === r ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  {r === 'all' ? 'All' : r}
                </button>
              ))}
            </div>

            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600">
              {(['all', 'COD', 'Prepaid'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setFilterPayment(p)}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    filterPayment === p ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-4">Order ID & Channel</th>
                <th className="py-2.5 px-4">Customer & City</th>
                <th className="py-2.5 px-4">Product & Value</th>
                <th className="py-2.5 px-4">Payment</th>
                <th className="py-2.5 px-4">AI Risk Assessment</th>
                <th className="py-2.5 px-4 text-right">Dispatch Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Evaluating return & RTO risk scores from MongoDB orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    {ordersList.length === 0
                      ? 'No active or historical orders found to score yet.'
                      : 'No orders matching the selected filters.'}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const isHigh = ord.riskLevel === 'high';
                  const isMedium = ord.riskLevel === 'medium';
                  const isVerified = ord.whatsappVerified || ord.status.includes('Verified');

                  return (
                    <tr
                      key={ord.id}
                      className={`hover:bg-slate-50/60 transition-colors ${
                        isHigh && !isVerified ? 'bg-rose-50/20' : ''
                      }`}
                    >
                      <td className="py-3 px-4 align-top">
                        <span className="font-mono font-bold text-slate-900 block">
                          {ord.orderId}
                        </span>
                        <span className="text-[11px] text-slate-400">{ord.channel}</span>
                      </td>

                      <td className="py-3 px-4 align-top">
                        <div className="font-medium text-slate-900">{ord.customerName}</div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{ord.city}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top">
                        <div className="font-medium text-slate-900 line-clamp-1">{ord.productName}</div>
                        <div className="text-[11px] font-mono text-slate-600 mt-0.5 tabular-nums">
                          ₹{ord.amount.toLocaleString('en-IN')}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                            ord.paymentMethod === 'COD'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {ord.paymentMethod}
                        </span>
                      </td>

                      <td className="py-3 px-4 align-top">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              isHigh
                                ? 'bg-rose-100 text-rose-800'
                                : isMedium
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {ord.riskLevel} ({ord.riskScore}/100)
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 max-w-xs leading-relaxed">
                          {ord.reason}
                        </p>
                      </td>

                      <td className="py-3 px-4 align-top text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          {isVerified ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Verified via WhatsApp OTP</span>
                            </span>
                          ) : (
                            <>
                              <span className="text-[11px] text-slate-500 font-medium">{ord.status}</span>
                              {ord.paymentMethod === 'COD' && (
                                <button
                                  onClick={() => handleVerifyOrder(ord.id, ord.orderId)}
                                  disabled={verifyingId === ord.id}
                                  type="button"
                                  className="inline-flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white text-[11px] font-semibold transition-colors cursor-pointer shadow-xs"
                                >
                                  <MessageSquare className="w-3 h-3 text-[#28B99B]" />
                                  <span>
                                    {verifyingId === ord.id
                                      ? 'Confirming...'
                                      : t.returnsView.verifyOrderBtn}
                                  </span>
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
