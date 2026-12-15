import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Loader2 } from 'lucide-react';

export const DiscountView: React.FC = () => {
  const { products, updateProduct, language, t, addToast, triggerConfetti } = useApp();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const discountedProducts = products.filter((p) => p.discountPercent > 0);
  const lossMakers = discountedProducts.filter((p) => p.profit < 0);
  const healthyDiscounts = discountedProducts.filter((p) => p.profit >= 0);

  const avgDiscount =
    discountedProducts.length > 0
      ? (discountedProducts.reduce((s, p) => s + p.discountPercent, 0) / discountedProducts.length).toFixed(1)
      : '0';

  const handleApplyDiscountChange = async (productId: string, newDiscount: number) => {
    setUpdatingId(productId);
    const ok = await updateProduct(productId, { discountPercent: Math.min(90, Math.max(0, newDiscount)) });
    setUpdatingId(null);

    if (ok) {
      triggerConfetti();
      addToast(
        language === 'hi'
          ? `छूट बदलकर ${newDiscount}% कर दी गई!`
          : language === 'kn'
          ? `ರಿಯಾಯಿತಿಯನ್ನು ${newDiscount}% ಗೆ ಬದಲಾಯಿಸಲಾಗಿದೆ!`
          : `Discount adjusted to ${newDiscount}% and saved to database.`,
        'success'
      );
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {t.discountView.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.discountView.subtitle}
          </p>
        </div>
      </div>

      {/* 3 Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">
            {t.discountView.activeDiscounts}
          </span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {discountedProducts.length} Products
          </div>
          <span className="text-xs text-slate-400 mt-1 block">Catalog discount average: {avgDiscount}%</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">
            {t.discountView.profitableDiscounts}
          </span>
          <div className="text-2xl font-bold text-[#073F35] tabular-nums mt-1">
            {healthyDiscounts.length} Healthy
          </div>
          <span className="text-xs text-[#28B99B] font-semibold mt-1 block">Positive margins preserved</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-[#F18D78]">
            {t.discountView.lossWarning}
          </span>
          <div className="text-2xl font-bold text-[#F18D78] tabular-nums mt-1">
            {lossMakers.length} Loss-Maker{lossMakers.length === 1 ? '' : 's'}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            {lossMakers[0] ? `${lossMakers[0].name} (₹${lossMakers[0].profit.toLocaleString('en-IN')})` : 'No negative-profit discounts'}
          </span>
        </div>
      </div>

      {/* Structured Discount Table & Action Recommendations */}
      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">
            Active Discount Performance & Recommendations
          </h3>
          <p className="text-xs text-slate-500">Evaluating volume elasticity versus gross margin compression from live database orders</p>
        </div>

        <div className="divide-y divide-slate-100">
          {discountedProducts.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No discounted products in catalog.
            </div>
          ) : (
            discountedProducts.map((prod) => {
              const isLoss = prod.profit < 0;
              const isHighMargin = prod.profitMargin > 50;
              const isBusy = updatingId === prod.id;

              return (
                <div key={prod.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                  <div className="space-y-1 min-w-0 md:w-1/3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-slate-900 truncate">
                        {language === 'hi' ? prod.nameHi : language === 'kn' ? prod.nameKn : prod.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">{prod.sku}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>MRP: <del className="text-slate-400">₹{prod.basePrice}</del></span>
                      <span>Selling: <strong className="text-slate-900">₹{prod.sellingPrice}</strong></span>
                      <span>Cost: ₹{prod.costPrice}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-xs shrink-0">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Discount</span>
                      <span className="font-bold text-slate-900">{prod.discountPercent}% OFF</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Net Margin</span>
                      <span className={`font-bold tabular-nums ${isLoss ? 'text-[#F18D78]' : 'text-[#073F35]'}`}>
                        {prod.profitMargin > 0 ? `+${prod.profitMargin}%` : `${prod.profitMargin}%`}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Net Profit</span>
                      <span className={`font-bold tabular-nums ${isLoss ? 'text-[#F18D78]' : 'text-slate-900'}`}>
                        {prod.profit >= 0 ? `+₹${prod.profit.toLocaleString('en-IN')}` : `-₹${Math.abs(prod.profit).toLocaleString('en-IN')}`}
                      </span>
                    </div>
                  </div>

                  <div className="md:w-1/3 flex items-center justify-between md:justify-end gap-3 text-xs">
                    {isLoss ? (
                      <div className="flex items-center gap-2 w-full md:w-auto">
                        <span className="text-[11px] text-[#F18D78] font-medium hidden sm:inline">
                          Losing money per sale
                        </span>
                        <button
                          disabled={isBusy}
                          onClick={() => handleApplyDiscountChange(prod.id, Math.max(0, prod.discountPercent - 12))}
                          className="px-3 py-1.5 bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white text-xs font-semibold rounded-md shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          {isBusy && <Loader2 className="w-3 h-3 animate-spin" />}
                          <span>Reduce to {Math.max(0, prod.discountPercent - 12)}%</span>
                        </button>
                      </div>
                    ) : isHighMargin ? (
                      <div className="flex items-center gap-2 w-full md:w-auto">
                        <span className="text-[11px] text-slate-500 hidden sm:inline">
                          Margin supports promo
                        </span>
                        <button
                          disabled={isBusy}
                          onClick={() => handleApplyDiscountChange(prod.id, prod.discountPercent + 3)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 text-xs font-semibold rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          {isBusy && <Loader2 className="w-3 h-3 animate-spin" />}
                          <span>+3% Volume Promo</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 font-medium">
                        Healthy & stable balance
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
