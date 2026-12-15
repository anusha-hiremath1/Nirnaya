import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { OrderRecord } from '../types';
import { ordersApi, extractApiError } from '../services/api';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  X,
  Trash2,
  Loader2,
  Search,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const SalesView: React.FC = () => {
  const {
    products,
    dashboardData,
    dateRange,
    channel,
    createOrder,
    updateOrder,
    deleteOrder,
    language,
    t,
    addToast,
    triggerConfetti,
  } = useApp();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');

  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderForm, setOrderForm] = useState({
    productId: '',
    quantity: 1,
    channel: 'Amazon',
    paymentMethod: 'Prepaid',
    status: 'Confirmed',
    customerName: '',
    customerCity: 'Bengaluru, Karnataka',
    customerPincode: '560034',
  });
  const [savingOrder, setSavingOrder] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res = await ordersApi.list({
        dateRange,
        channel,
        status: statusFilter,
        search: orderSearch || undefined,
        limit: 50,
      });
      setOrders(res.orders || []);
    } catch (err) {
      addToast(extractApiError(err), 'error');
    } finally {
      setLoadingOrders(false);
    }
  }, [dateRange, channel, statusFilter, orderSearch, addToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const kpis = dashboardData?.kpis;
  const dailyTrend = dashboardData?.dailyTrend || [];
  const channelDist = dashboardData?.channelDistribution || [];
  const bestSellers = dashboardData?.topSellingProducts || [...products].sort((a, b) => b.monthlySales - a.monthlySales).slice(0, 4);
  const slowSellers = dashboardData?.slowSellingProducts || [...products].sort((a, b) => a.monthlySales - b.monthlySales).slice(0, 4);

  const avgOrdersPerDay =
    dailyTrend.length > 0 ? ((kpis?.totalOrders || 0) / dailyTrend.length).toFixed(1) : '0';

  const handleOpenNewOrder = () => {
    setOrderForm((prev) => ({
      ...prev,
      productId: products[0]?.id || '',
    }));
    setShowOrderModal(true);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderForm.productId || savingOrder) return;
    setSavingOrder(true);
    const ok = await createOrder(orderForm);
    setSavingOrder(false);
    if (ok) {
      triggerConfetti();
      addToast('New order recorded in MongoDB!', 'success');
      setShowOrderModal(false);
      loadOrders();
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    const ok = await updateOrder(orderId, { status: newStatus });
    if (ok) {
      addToast(`Order updated to ${newStatus}`, 'success');
      loadOrders();
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    const ok = await deleteOrder(orderId);
    if (ok) {
      addToast('Order deleted from database', 'info');
      loadOrders();
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {t.salesView.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.salesView.subtitle}
          </p>
        </div>

        <button
          onClick={handleOpenNewOrder}
          disabled={products.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5 text-[#28B99B]" />
          <span>Record New Order</span>
        </button>
      </div>

      {/* 3 Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">
            {t.kpi.totalSales}
          </span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            ₹{(kpis?.totalSales || 0).toLocaleString('en-IN')}
          </div>
          <span
            className={`text-xs font-semibold flex items-center gap-1 mt-1 ${
              (kpis?.salesGrowthPercent || 0) >= 0 ? 'text-[#28B99B]' : 'text-[#F18D78]'
            }`}
          >
            {(kpis?.salesGrowthPercent || 0) >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            <span>
              {(kpis?.salesGrowthPercent || 0) >= 0 ? '+' : ''}
              {kpis?.salesGrowthPercent || 0}% vs previous period
            </span>
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">
            {t.kpi.totalOrders}
          </span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {kpis?.totalOrders || 0}
          </div>
          <span className="text-xs text-slate-400 mt-1 block">
            {avgOrdersPerDay} orders / active day average
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">
            {t.kpi.avgOrderValue}
          </span>
          <div className="text-2xl font-bold text-[#073F35] tabular-nums mt-1">
            ₹{(kpis?.avgOrderValue || 0).toLocaleString('en-IN')}
          </div>
          <span className="text-xs text-slate-400 mt-1 block">
            {kpis?.totalUnits || 0} total units ordered
          </span>
        </div>
      </div>

      {/* Sales Trend Chart */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/90">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {t.salesView.salesTrends}
            </h3>
            <p className="text-xs text-slate-500">Daily revenue across selected channels</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {channelDist.map((c) => (
              <span
                key={c.channel}
                className="text-[11px] font-medium text-[#073F35] bg-[#BCEBDD]/40 px-2 py-0.5 rounded"
              >
                {c.channel}: {c.sharePercent}%
              </span>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          {dailyTrend.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              No sales records found for the selected filter.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#073F35" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#073F35" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <Tooltip
                  formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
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
                  dataKey="sales"
                  stroke="#073F35"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#salesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Best Sellers vs Slow Moving Products */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.salesView.bestSellers}
            </h3>
            <span className="text-xs text-slate-400">By unit volume</span>
          </div>

          <div className="divide-y divide-slate-100">
            {bestSellers.slice(0, 4).map((item, idx) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-mono text-slate-400 w-4">{idx + 1}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {language === 'hi' ? item.nameHi : language === 'kn' ? item.nameKn : item.name}
                    </p>
                    <span className="text-[10px] text-slate-400 font-mono">{item.sku}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-slate-900 tabular-nums">
                    {item.monthlySales} units
                  </span>
                  <span className="text-[10px] text-[#073F35] font-semibold block">
                    ₹{item.revenue.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.salesView.slowSellers}
            </h3>
            <span className="text-xs text-slate-400">Low velocity items</span>
          </div>

          <div className="divide-y divide-slate-100">
            {slowSellers.slice(0, 4).map((item) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {language === 'hi' ? item.nameHi : language === 'kn' ? item.nameKn : item.name}
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {item.stockQuantity} in stock • {item.daysOfStockLeft > 90 ? '90+d' : `${item.daysOfStockLeft}d`} left
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-medium text-[#F18D78] tabular-nums">
                    {item.monthlySales} sold
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Order History Table from MongoDB */}
      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Order History (MongoDB Live)</h3>
            <p className="text-xs text-slate-500">Manage order statuses, filter by channel or status, and delete test entries</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-md px-2.5 py-1.5 bg-slate-50 text-slate-700"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Delivered">Delivered</option>
              <option value="Returned">Returned</option>
              <option value="RTO">RTO</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order or SKU..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-200 focus:outline-none focus:border-[#073F35] w-44"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-4">Order ID</th>
                <th className="py-2.5 px-3">Product</th>
                <th className="py-2.5 px-3">Channel</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingOrders ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No orders match your selected filters.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-900">
                      {ord.orderNumber}
                      <span className="block text-[10px] font-sans font-normal text-slate-400">
                        {new Date(ord.orderDate).toLocaleDateString('en-IN')}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-medium text-slate-900">{ord.product?.name || 'Deleted Product'}</span>
                      <span className="block text-[10px] text-slate-400 font-mono">
                        {ord.product?.sku} × {ord.quantity} ({ord.paymentMethod})
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{ord.channel}</td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-900">
                      ₹{ord.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        value={ord.status}
                        onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        className="text-[11px] font-medium border border-slate-200 rounded px-2 py-1 bg-white"
                      >
                        {['Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Returned', 'RTO', 'Cancelled'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={() => handleDeleteOrder(ord.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                        title="Delete order"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Order Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-2xs">
          <form
            onSubmit={handleCreateOrder}
            className="bg-white rounded-xl p-5 max-w-md w-full shadow-xl border border-slate-200 text-slate-900 space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm">Record New Order</h3>
              <button type="button" onClick={() => setShowOrderModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Product</label>
              <select
                required
                value={orderForm.productId}
                onChange={(e) => setOrderForm({ ...orderForm, productId: e.target.value })}
                className="w-full px-3 py-1.5 rounded-md border border-slate-200 text-xs"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} — {p.name} (₹{p.sellingPrice}, Stock: {p.stockQuantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Qty</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={orderForm.quantity}
                  onChange={(e) => setOrderForm({ ...orderForm, quantity: parseInt(e.target.value, 10) || 1 })}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Channel</label>
                <select
                  value={orderForm.channel}
                  onChange={(e) => setOrderForm({ ...orderForm, channel: e.target.value })}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 text-xs"
                >
                  <option value="Amazon">Amazon</option>
                  <option value="Flipkart">Flipkart</option>
                  <option value="Meesho">Meesho</option>
                  <option value="Direct">Direct</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Payment</label>
                <select
                  value={orderForm.paymentMethod}
                  onChange={(e) => setOrderForm({ ...orderForm, paymentMethod: e.target.value })}
                  className="w-full px-2 py-1.5 rounded-md border border-slate-200 text-xs"
                >
                  <option value="Prepaid">Prepaid</option>
                  <option value="COD">COD</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={orderForm.customerName}
                  onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                  placeholder="Riya Sharma"
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  pattern="\d{6}"
                  value={orderForm.customerPincode}
                  onChange={(e) => setOrderForm({ ...orderForm, customerPincode: e.target.value.replace(/\D/g, '') })}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowOrderModal(false)}
                className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingOrder}
                className="px-4 py-1.5 bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white text-xs font-semibold rounded-md cursor-pointer"
              >
                {savingOrder ? 'Saving...' : 'Create Order'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
