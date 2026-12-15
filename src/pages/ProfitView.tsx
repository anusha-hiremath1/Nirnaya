import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Loader2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

export const ProfitView: React.FC = () => {
  const { products, dashboardData, isLoadingData, language, t } = useApp();
  const [filterType, setFilterType] = useState<'all' | 'profitable' | 'loss'>('all');
  const [search, setSearch] = useState('');

  const kpis = dashboardData?.kpis;
  const eb = dashboardData?.expenseBreakdown;

  const totalEarned = kpis?.totalSales || 0;
  const totalExpenses = kpis?.totalExpenses || 0;
  const actualProfit = kpis?.totalProfit || 0;
  const profitMargin = kpis?.profitMargin || 0;
  const totalOrders = kpis?.totalOrders || 0;

  const expenseBreakdown = [
    {
      name: t.profitView.productCost,
      amount: eb?.productCost || 0,
      percent: totalExpenses > 0 ? Number((((eb?.productCost || 0) / totalExpenses) * 100).toFixed(1)) : 0,
      color: '#073F35',
    },
    {
      name: t.profitView.shippingCost,
      amount: eb?.shippingCost || 0,
      percent: totalExpenses > 0 ? Number((((eb?.shippingCost || 0) / totalExpenses) * 100).toFixed(1)) : 0,
      color: '#0B5145',
    },
    {
      name: t.profitView.platformFee,
      amount: eb?.platformFee || 0,
      percent: totalExpenses > 0 ? Number((((eb?.platformFee || 0) / totalExpenses) * 100).toFixed(1)) : 0,
      color: '#28B99B',
    },
    {
      name: t.profitView.returnsLoss,
      amount: eb?.returnsLoss || 0,
      percent: totalExpenses > 0 ? Number((((eb?.returnsLoss || 0) / totalExpenses) * 100).toFixed(1)) : 0,
      color: '#F18D78',
    },
  ];

  const avgCostPerOrder = totalOrders > 0 ? Math.round(totalExpenses / totalOrders) : 0;

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filterType === 'profitable') return p.profit > 0;
    if (filterType === 'loss') return p.profit < 0;
    return true;
  });

  const chartData = products.map((p) => ({
    name: p.sku,
    profit: p.profit,
    isLoss: p.profit < 0,
  }));

  if (isLoadingData && !dashboardData) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-[#073F35]" />
        <span>{t.common.loading}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {t.profitView.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.profitView.subtitle}
          </p>
        </div>
      </div>

      {/* Hero Financial Summary: Actual Profit in Center Focus */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 flex flex-col justify-between">
          <span className="text-xs font-medium text-slate-500">
            {t.profitView.totalEarned}
          </span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            ₹{totalEarned.toLocaleString('en-IN')}
          </div>
          <span className="text-xs text-slate-400 mt-2">
            Gross sales across {totalOrders} orders
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90 flex flex-col justify-between">
          <span className="text-xs font-medium text-slate-500">
            {t.profitView.totalExpenses}
          </span>
          <div className="text-2xl font-bold text-[#F18D78] tabular-nums mt-1">
            ₹{totalExpenses.toLocaleString('en-IN')}
          </div>
          <span className="text-xs text-slate-400 mt-2">COGS, logistics, commissions & returns</span>
        </div>

        <div className="bg-[#073F35] text-white p-5 rounded-xl border border-[#0B5145] flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#BCEBDD]">
              {t.profitView.moneyKept}
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/10 text-white">
              {profitMargin}% Net Margin
            </span>
          </div>
          <div className="text-3xl font-extrabold tracking-tight tabular-nums mt-2">
            ₹{actualProfit.toLocaleString('en-IN')}
          </div>
          <span className="text-xs text-[#BCEBDD]/70 mt-2">
            Net cash retained after all marketplace deductions
          </span>
        </div>
      </div>

      {/* Expense Breakdown & SKU Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200/90 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.profitView.expenseBreakdown}
          </h3>

          <div className="space-y-3">
            {expenseBreakdown.map((item) => (
              <div key={item.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{item.name}</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    ₹{item.amount.toLocaleString('en-IN')} ({item.percent}%)
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
            Average cost per order: <strong className="text-slate-800">₹{avgCostPerOrder.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200/90 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Net Profit Generated by Product
              </h3>
              <p className="text-xs text-slate-500">Shows healthy margins vs loss-making items</p>
            </div>
          </div>

          <div className="h-56 w-full">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No product profit records available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                  <XAxis dataKey="name" angle={-25} textAnchor="end" tick={{ fontSize: 10, fill: '#64748B' }} stroke="#E2E8F0" />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} stroke="#E2E8F0" />
                  <Tooltip
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Net Profit']}
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      color: '#fff',
                      borderRadius: '8px',
                      fontSize: '12px',
                      border: 'none',
                    }}
                  />
                  <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`bar-${index}`}
                        fill={entry.isLoss ? '#F18D78' : '#073F35'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Product-Wise Profitability Data Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {t.profitView.tableTitle}
            </h3>
            <p className="text-xs text-slate-500">Item-by-item breakdown of margins and cash generation</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex bg-slate-100 p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setFilterType('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  filterType === 'all' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterType('profitable')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  filterType === 'profitable' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                }`}
              >
                Profitable
              </button>
              <button
                onClick={() => setFilterType('loss')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  filterType === 'loss' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                }`}
              >
                In Loss
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU..."
                className="pl-8 pr-3 py-1 text-xs rounded-md border border-slate-200 focus:outline-none focus:border-[#073F35] w-36"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-4">{t.profitView.colProduct}</th>
                <th className="py-2.5 px-3">Base Price</th>
                <th className="py-2.5 px-3">Selling Price</th>
                <th className="py-2.5 px-3">Cost Price</th>
                <th className="py-2.5 px-3">Net Margin</th>
                <th className="py-2.5 px-4 text-right">{t.profitView.colProfit}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLoss = p.profit < 0;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-slate-900">
                          {language === 'hi' ? p.nameHi : language === 'kn' ? p.nameKn : p.name}
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{p.sku}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">₹{p.basePrice}</td>
                      <td className="py-2.5 px-3 font-mono font-medium text-slate-900">
                        ₹{p.sellingPrice}
                        {p.discountPercent > 0 && (
                          <span className="text-[10px] text-slate-400 ml-1">(-{p.discountPercent}%)</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">₹{p.costPrice}</td>
                      <td className="py-2.5 px-3">
                        <span className={`font-semibold tabular-nums ${isLoss ? 'text-[#F18D78]' : 'text-[#073F35]'}`}>
                          {p.profitMargin > 0 ? `+${p.profitMargin}%` : `${p.profitMargin}%`}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold">
                        <span className={isLoss ? 'text-[#F18D78]' : 'text-slate-900'}>
                          {p.profit >= 0 ? `+₹${p.profit.toLocaleString('en-IN')}` : `-₹${Math.abs(p.profit).toLocaleString('en-IN')}`}
                        </span>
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
