import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { RefreshCw, CheckCircle2, Package } from 'lucide-react';

export const WhatIfView: React.FC = () => {
  const { products, language, t, addToast, triggerConfetti, updateProduct, setCurrentTab } = useApp();

  const [selectedSku, setSelectedSku] = useState('');
  const [sellingPriceInput, setSellingPriceInput] = useState('0');
  const [discountPercentInput, setDiscountPercentInput] = useState('0');
  const [expectedOrdersInput, setExpectedOrdersInput] = useState('0');
  const [shippingCostInput, setShippingCostInput] = useState('100');
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    if (products.length === 0) return;
    const existing = products.find((p) => p.sku === selectedSku);
    const target = existing || products.find((p) => p.profit < 0) || products[0];
    if (!existing && target) {
      setSelectedSku(target.sku);
      setSellingPriceInput(String(target.sellingPrice));
      setDiscountPercentInput(String(target.discountPercent));
      setExpectedOrdersInput(String(target.monthlySales || 10));
      setShippingCostInput('100');
    }
  }, [products, selectedSku]);

  if (products.length === 0) {
    return (
      <div className="space-y-6 pb-12">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t.whatifView.title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.whatifView.subtitle}</p>
        </div>
        <div className="bg-white p-10 rounded-xl border border-slate-200/90 text-center space-y-3">
          <Package className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-800">No products in database to simulate</p>
          <p className="text-xs text-slate-500">
            Add products in Stock Manager or upload store data to simulate pricing and margin scenarios.
          </p>
          <button
            onClick={() => setCurrentTab('stock')}
            type="button"
            className="px-4 py-2 rounded-lg bg-[#073F35] text-white text-xs font-semibold cursor-pointer"
          >
            Go to Stock & Catalog
          </button>
        </div>
      </div>
    );
  }

  const selectedProduct = products.find((p) => p.sku === selectedSku) || products[0];

  const simPrice = Math.max(0, Number(sellingPriceInput) || 0);
  const simDiscount = Math.min(100, Math.max(0, Number(discountPercentInput) || 0));
  const simOrders = Math.max(0, Math.round(Number(expectedOrdersInput) || 0));
  const simShipping = Math.max(0, Number(shippingCostInput) || 0);

  const currentOrders = selectedProduct.monthlySales;
  const currentProfit = selectedProduct.profit;

  const estimatedMarketplaceFee = Math.round(simPrice * 0.12);
  const netPerPiece = simPrice - selectedProduct.costPrice - simShipping - estimatedMarketplaceFee;
  const simProfit = netPerPiece * simOrders;
  const profitDifference = simProfit - currentProfit;
  const breakEvenPrice = Math.ceil((selectedProduct.costPrice + simShipping) / 0.88);
  const ordersDeltaPct =
    currentOrders > 0 ? Math.round(((simOrders - currentOrders) / currentOrders) * 100) : 0;

  const handleSelectProduct = (sku: string) => {
    setSelectedSku(sku);
    const prod = products.find((p) => p.sku === sku);
    if (prod) {
      setSellingPriceInput(String(prod.sellingPrice));
      setDiscountPercentInput(String(prod.discountPercent));
      setExpectedOrdersInput(String(prod.monthlySales || 10));
      setShippingCostInput('100');
    }
  };

  const handleSellingPriceChange = (raw: string) => {
    if (raw === '') {
      setSellingPriceInput('');
      setDiscountPercentInput('100');
      return;
    }
    const sanitized = Math.max(0, parseInt(raw, 10) || 0);
    setSellingPriceInput(String(sanitized));
    if (selectedProduct.basePrice > 0) {
      const impliedDiscount = Math.max(
        0,
        Math.min(100, Math.round(((selectedProduct.basePrice - sanitized) / selectedProduct.basePrice) * 100))
      );
      setDiscountPercentInput(String(impliedDiscount));
    }
  };

  const handleDiscountChange = (raw: string) => {
    if (raw === '') {
      setDiscountPercentInput('');
      return;
    }
    const clamped = Math.max(0, Math.min(100, parseInt(raw, 10) || 0));
    setDiscountPercentInput(String(clamped));
    const computedPrice = Math.round(selectedProduct.basePrice * (1 - clamped / 100));
    setSellingPriceInput(String(computedPrice));
  };

  const handleOrdersChange = (raw: string) => {
    if (raw === '') {
      setExpectedOrdersInput('');
      return;
    }
    setExpectedOrdersInput(String(Math.max(0, parseInt(raw, 10) || 0)));
  };

  const handleShippingChange = (raw: string) => {
    if (raw === '') {
      setShippingCostInput('');
      return;
    }
    setShippingCostInput(String(Math.max(0, parseInt(raw, 10) || 0)));
  };

  const handleApplyToStore = async () => {
    setIsApplying(true);
    const ok = await updateProduct(selectedProduct.id, {
      price: simPrice,
      discountPercent: simDiscount,
    });
    setIsApplying(false);
    if (!ok) return;

    triggerConfetti();
    addToast(
      language === 'hi'
        ? `${selectedProduct.sku} की नई कीमत ₹${simPrice} डेटाबेस में सेव हो गई!`
        : language === 'kn'
        ? `${selectedProduct.sku} ನ ಹೊಸ ಬೆಲೆ ₹${simPrice} ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ!`
        : `Updated ${selectedProduct.sku} price to ₹${simPrice} (${simDiscount}% OFF) in MongoDB!`,
      'success'
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t.whatifView.title}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{t.whatifView.subtitle}</p>
      </div>

      {/* Product Selector Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-700">Select Product:</span>
          <select
            value={selectedProduct.sku}
            onChange={(e) => handleSelectProduct(e.target.value)}
            className="text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:bg-white focus:outline-none focus:border-[#073F35]"
          >
            {products.map((p) => (
              <option key={p.sku} value={p.sku}>
                {p.sku} — {p.name} (MRP: ₹{p.basePrice})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => handleSelectProduct(selectedProduct.sku)}
          type="button"
          className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t.whatifView.resetBtn}</span>
        </button>
      </div>

      {/* Main Simulation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">Scenario Levers & Price Inputs</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter custom prices and quantities for{' '}
              <strong className="text-slate-800">
                {language === 'hi'
                  ? selectedProduct.nameHi
                  : language === 'kn'
                  ? selectedProduct.nameKn
                  : selectedProduct.name}
              </strong>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="whatif-selling-price"
                className="flex items-center justify-between text-xs font-medium text-slate-700"
              >
                <span>{t.whatifView.sliderPrice}</span>
                <span className="text-[11px] font-mono text-slate-400">
                  Current: ₹{selectedProduct.sellingPrice}
                </span>
              </label>
              <div className="flex items-center rounded-lg border border-slate-200 bg-white focus-within:border-[#073F35] focus-within:ring-1 focus-within:ring-[#073F35]/20 transition-all overflow-hidden">
                <span className="px-3 py-2 bg-slate-50 border-r border-slate-200 text-xs font-mono font-semibold text-slate-500 select-none">
                  ₹
                </span>
                <input
                  id="whatif-selling-price"
                  type="number"
                  min={0}
                  step={1}
                  value={sellingPriceInput}
                  onChange={(e) => handleSellingPriceChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none bg-transparent"
                />
                <span className="pr-3 text-[11px] font-mono text-slate-400 whitespace-nowrap select-none">
                  / unit
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                Cost: ₹{selectedProduct.costPrice} • MRP: ₹{selectedProduct.basePrice} • Break-even: ₹{breakEvenPrice}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="whatif-discount"
                className="flex items-center justify-between text-xs font-medium text-slate-700"
              >
                <span>{t.whatifView.sliderDiscount}</span>
                <span className="text-[11px] font-mono text-slate-400">
                  Current: {selectedProduct.discountPercent}%
                </span>
              </label>
              <div className="flex items-center rounded-lg border border-slate-200 bg-white focus-within:border-[#073F35] focus-within:ring-1 focus-within:ring-[#073F35]/20 transition-all overflow-hidden">
                <input
                  id="whatif-discount"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={discountPercentInput}
                  onChange={(e) => handleDiscountChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none bg-transparent"
                />
                <span className="px-3 py-2 bg-slate-50 border-l border-slate-200 text-xs font-mono font-semibold text-slate-500 select-none">
                  % OFF
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                {simDiscount === 0
                  ? 'Full MRP pricing (no discount)'
                  : `Auto-synced with ₹${simPrice} selling price`}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="whatif-orders"
                className="flex items-center justify-between text-xs font-medium text-slate-700"
              >
                <span>Expected Monthly Orders</span>
                <span className="text-[11px] font-mono text-slate-400">
                  Baseline: {currentOrders}
                </span>
              </label>
              <div className="flex items-center rounded-lg border border-slate-200 bg-white focus-within:border-[#073F35] focus-within:ring-1 focus-within:ring-[#073F35]/20 transition-all overflow-hidden">
                <input
                  id="whatif-orders"
                  type="number"
                  min={0}
                  step={1}
                  value={expectedOrdersInput}
                  onChange={(e) => handleOrdersChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none bg-transparent"
                />
                <span className="px-3 py-2 bg-slate-50 border-l border-slate-200 text-xs font-mono font-medium text-slate-500 select-none">
                  orders
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                {ordersDeltaPct === 0
                  ? 'Matches current order volume'
                  : `${ordersDeltaPct > 0 ? '+' : ''}${ordersDeltaPct}% vs baseline (${currentOrders} orders)`}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="whatif-shipping"
                className="flex items-center justify-between text-xs font-medium text-slate-700"
              >
                <span>{t.whatifView.sliderShipping}</span>
                <span className="text-[11px] font-mono text-slate-400">Avg: ₹100</span>
              </label>
              <div className="flex items-center rounded-lg border border-slate-200 bg-white focus-within:border-[#073F35] focus-within:ring-1 focus-within:ring-[#073F35]/20 transition-all overflow-hidden">
                <span className="px-3 py-2 bg-slate-50 border-r border-slate-200 text-xs font-mono font-semibold text-slate-500 select-none">
                  ₹
                </span>
                <input
                  id="whatif-shipping"
                  type="number"
                  min={0}
                  step={1}
                  value={shippingCostInput}
                  onChange={(e) => handleShippingChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none bg-transparent"
                />
                <span className="pr-3 text-[11px] font-mono text-slate-400 whitespace-nowrap select-none">
                  / parcel
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                Standard range: ₹60 (Local) – ₹180 (Air / Remote)
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Vendor Cost</span>
                <span className="font-mono font-semibold text-slate-800">₹{selectedProduct.costPrice}</span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Projected Revenue</span>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  ₹{(simOrders * simPrice).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Net Margin %</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    simPrice > 0 && netPerPiece >= 0 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {simPrice > 0 ? `${Math.round((netPerPiece / simPrice) * 100)}%` : '0%'}
                </span>
              </div>
            </div>
            <span className="text-[11px] text-slate-500">Updates live as you type</span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Simulation Outcome
              </span>
              <h4 className="text-sm font-semibold text-slate-900 mt-0.5">
                Financial Impact Comparison
              </h4>
            </div>
            <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              Live Projection
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                {t.whatifView.currentResult}
              </span>
              <p
                className={`text-lg font-bold mt-1 tabular-nums ${
                  currentProfit >= 0 ? 'text-slate-900' : 'text-rose-700'
                }`}
              >
                {currentProfit >= 0
                  ? `₹${currentProfit.toLocaleString('en-IN')}`
                  : `-₹${Math.abs(currentProfit).toLocaleString('en-IN')}`}
              </p>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                {currentOrders} orders @ ₹{selectedProduct.sellingPrice}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-[#073F35]/5 border border-[#073F35]/20">
              <span className="text-[10px] text-[#073F35] uppercase font-bold block">
                {t.whatifView.expectedResult}
              </span>
              <p
                className={`text-lg font-bold mt-1 tabular-nums ${
                  simProfit >= 0 ? 'text-[#073F35]' : 'text-rose-700'
                }`}
              >
                {simProfit >= 0
                  ? `₹${simProfit.toLocaleString('en-IN')}`
                  : `-₹${Math.abs(simProfit).toLocaleString('en-IN')}`}
              </p>
              <span className="text-[11px] text-slate-600 block mt-0.5">
                {simOrders} orders @ ₹{simPrice}
              </span>
            </div>
          </div>

          <div
            className={`p-4 rounded-lg border ${
              profitDifference >= 0
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                : 'bg-rose-50/60 border-rose-200 text-rose-950'
            }`}
          >
            <div className="text-xs font-medium text-slate-600">{t.whatifView.profitDifference}</div>
            <div
              className={`text-2xl font-bold mt-1 tabular-nums ${
                profitDifference >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {profitDifference >= 0
                ? `+₹${profitDifference.toLocaleString('en-IN')}`
                : `-₹${Math.abs(profitDifference).toLocaleString('en-IN')}`}
            </div>
            <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
              {profitDifference >= 0
                ? 'Projected to turn this SKU into a healthy profit-contributing product.'
                : 'This pricing configuration will reduce your net monthly earnings.'}
            </p>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
            <div className="flex justify-between">
              <span>Unit Selling Price:</span>
              <span className="font-mono font-medium text-slate-900">₹{simPrice}</span>
            </div>
            <div className="flex justify-between">
              <span>Vendor Cost:</span>
              <span className="font-mono text-slate-500">-₹{selectedProduct.costPrice}</span>
            </div>
            <div className="flex justify-between">
              <span>Est. Courier Freight:</span>
              <span className="font-mono text-slate-500">-₹{simShipping}</span>
            </div>
            <div className="flex justify-between">
              <span>Marketplace Commission (~12%):</span>
              <span className="font-mono text-slate-500">-₹{estimatedMarketplaceFee}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1 font-semibold text-slate-900">
              <span>Net Margin Per Piece:</span>
              <span
                className={`font-mono tabular-nums ${
                  netPerPiece >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {netPerPiece >= 0 ? `₹${netPerPiece}` : `-₹${Math.abs(netPerPiece)}`}
              </span>
            </div>
          </div>

          <button
            onClick={handleApplyToStore}
            disabled={isApplying}
            type="button"
            className="w-full py-2.5 px-4 rounded-lg bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <CheckCircle2 className="w-4 h-4 text-[#28B99B]" />
            <span>{isApplying ? 'Saving to MongoDB...' : 'Apply Scenario to Store Plan'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
