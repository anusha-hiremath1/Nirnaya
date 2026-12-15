import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Rocket,
  ShieldCheck,
  TrendingDown,
  Archive,
  ArrowRight,
  Search,
} from 'lucide-react';

export const ProductLifecycleView: React.FC = () => {
  const { products, language, t, setCurrentTab } = useApp();
  const [selectedStage, setSelectedStage] = useState<'all' | 'growing' | 'stable' | 'declining' | 'dead'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const growing = products.filter((p) => p.lifecycleStage === 'growing');
  const stable = products.filter((p) => p.lifecycleStage === 'stable');
  const declining = products.filter((p) => p.lifecycleStage === 'declining');
  const dead = products.filter((p) => p.lifecycleStage === 'dead');

  const deadCapital = dead.reduce((sum, p) => sum + p.stockQuantity * p.costPrice, 0);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (selectedStage !== 'all' && p.lifecycleStage !== selectedStage) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(query) || (p.nameHi && p.nameHi.includes(query));
        const matchesSku = p.sku.toLowerCase().includes(query);
        const matchesCat = p.category.toLowerCase().includes(query);
        if (!matchesName && !matchesSku && !matchesCat) return false;
      }
      return true;
    });
  }, [products, selectedStage, searchQuery]);

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          {t.productsView.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">{t.productsView.subtitle}</p>
      </div>

      {/* 4 Lifecycle Stage Selector Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <button
          onClick={() => setSelectedStage(selectedStage === 'growing' ? 'all' : 'growing')}
          type="button"
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedStage === 'growing'
              ? 'bg-emerald-50/70 border-emerald-500 shadow-xs ring-1 ring-emerald-500'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wide">
              {t.productsView.stageGrowing}
            </span>
            <Rocket className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">{growing.length} SKUs</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Surging demand & sales</p>
        </button>

        <button
          onClick={() => setSelectedStage(selectedStage === 'stable' ? 'all' : 'stable')}
          type="button"
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedStage === 'stable'
              ? 'bg-teal-50/70 border-teal-500 shadow-xs ring-1 ring-teal-500'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-teal-800 uppercase tracking-wide">
              {t.productsView.stageStable}
            </span>
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">{stable.length} SKUs</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Consistent cashflow core</p>
        </button>

        <button
          onClick={() => setSelectedStage(selectedStage === 'declining' ? 'all' : 'declining')}
          type="button"
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedStage === 'declining'
              ? 'bg-amber-50/70 border-amber-500 shadow-xs ring-1 ring-amber-500'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-amber-800 uppercase tracking-wide">
              {t.productsView.stageDeclining}
            </span>
            <TrendingDown className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">{declining.length} SKUs</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Slowing sales or low margin</p>
        </button>

        <button
          onClick={() => setSelectedStage(selectedStage === 'dead' ? 'all' : 'dead')}
          type="button"
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedStage === 'dead'
              ? 'bg-rose-50/70 border-rose-500 shadow-xs ring-1 ring-rose-500'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-rose-800 uppercase tracking-wide">
              {t.productsView.stageDead}
            </span>
            <Archive className="w-3.5 h-3.5 text-rose-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">{dead.length} SKUs</div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Trapping ₹{deadCapital.toLocaleString('en-IN')} capital
          </p>
        </button>
      </div>

      {/* Product List / Table Container */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Product Portfolio Performance Matrix
            </h3>
            {selectedStage !== 'all' && (
              <span className="text-[11px] font-medium text-slate-500">
                Filtered by <strong className="capitalize text-slate-800">{selectedStage}</strong>
              </span>
            )}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search product or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:border-[#073F35] text-slate-800 w-56"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-4">Product & SKU</th>
                <th className="py-2.5 px-4">Stage</th>
                <th className="py-2.5 px-4 text-right">Units Sold</th>
                <th className="py-2.5 px-4 text-right">Stock</th>
                <th className="py-2.5 px-4 text-right">Net Margin</th>
                <th className="py-2.5 px-4">Recommended AI Strategy</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    {products.length === 0
                      ? 'No products in database yet. Add products in Stock Manager or upload a CSV.'
                      : 'No products match your search or lifecycle filter.'}
                  </td>
                </tr>
              ) : (
                filtered.map((prod) => {
                  const isGrowing = prod.lifecycleStage === 'growing';
                  const isStable = prod.lifecycleStage === 'stable';
                  const isDeclining = prod.lifecycleStage === 'declining';
                  const isDead = prod.lifecycleStage === 'dead';

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 align-top">
                        <div className="font-medium text-slate-900">
                          {language === 'hi' ? prod.nameHi : language === 'kn' ? prod.nameKn : prod.name}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span className="font-mono text-slate-400">{prod.sku}</span>
                          <span>•</span>
                          <span>{prod.category}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                            isGrowing
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : isStable
                              ? 'bg-teal-50 text-teal-800 border border-teal-200'
                              : isDeclining
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-rose-50 text-rose-800 border border-rose-200'
                          }`}
                        >
                          {isGrowing && 'Growing'}
                          {isStable && 'Stable'}
                          {isDeclining && 'Declining'}
                          {isDead && 'Dead Stock'}
                        </span>
                      </td>

                      <td className="py-3 px-4 align-top text-right font-mono tabular-nums text-slate-900 font-medium">
                        {prod.monthlySales} pcs
                      </td>

                      <td className="py-3 px-4 align-top text-right font-mono tabular-nums">
                        <span className={prod.stockQuantity <= prod.reorderLevel ? 'text-amber-700 font-bold' : 'text-slate-800'}>
                          {prod.stockQuantity} pcs
                        </span>
                      </td>

                      <td className="py-3 px-4 align-top text-right font-mono tabular-nums font-semibold">
                        <span className={prod.profitMargin > 0 ? 'text-emerald-700' : 'text-rose-700'}>
                          {prod.profitMargin}%
                        </span>
                      </td>

                      <td className="py-3 px-4 align-top text-xs text-slate-600 max-w-xs leading-relaxed">
                        {isGrowing && 'Maintain healthy stock and secure repeat vendor supply for peak demand.'}
                        {isStable && 'Keep current pricing steady and monitor customer fit reviews.'}
                        {isDeclining && 'Review discount depth and check return reasons before ordering more.'}
                        {isDead && 'Bundle with top sellers or create a clearance sale to liquidate locked capital.'}
                      </td>

                      <td className="py-3 px-4 align-top text-right">
                        {isDeclining || prod.profitMargin < 0 ? (
                          <button
                            onClick={() => setCurrentTab('whatif')}
                            type="button"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#073F35] hover:text-[#0B5145] cursor-pointer"
                          >
                            <span>Simulate</span>
                            <ArrowRight className="w-3 h-3 text-[#28B99B]" />
                          </button>
                        ) : prod.stockQuantity <= prod.reorderLevel ? (
                          <button
                            onClick={() => setCurrentTab('stock')}
                            type="button"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                          >
                            <span>Restock</span>
                            <ArrowRight className="w-3 h-3 text-emerald-600" />
                          </button>
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        )}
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
