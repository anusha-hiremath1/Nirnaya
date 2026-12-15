import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Plus,
  X,
  Search,
  Edit3,
  Trash2,
  Package,
} from 'lucide-react';
import { Product } from '../types';

export const StockView: React.FC = () => {
  const {
    products,
    user,
    language,
    t,
    addToast,
    triggerConfetti,
    createProduct,
    updateProduct,
    deleteProduct,
    setCurrentTab,
  } = useApp();

  const [poModalProduct, setPoModalProduct] = useState<Product | null>(null);
  const [poQuantity, setPoQuantity] = useState(50);
  const [isSubmittingPo, setIsSubmittingPo] = useState(false);

  // Add / Edit Product Modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [skuInput, setSkuInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Ethnic Wear');
  const [basePriceInput, setBasePriceInput] = useState('999');
  const [priceInput, setPriceInput] = useState('799');
  const [costPriceInput, setCostPriceInput] = useState('420');
  const [stockInput, setStockInput] = useState('30');
  const [reorderInput, setReorderInput] = useState('20');
  const [descInput, setDescInput] = useState('');
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'dead'>('all');
  const [search, setSearch] = useState('');

  const totalStock = products.reduce((acc, p) => acc + p.stockQuantity, 0);
  const lowStockItems = products.filter((p) => p.stockQuantity <= p.reorderLevel);
  const overstockedItems = products.filter(
    (p) => p.lifecycleStage !== 'dead' && p.daysOfStockLeft > 60 && p.daysOfStockLeft < 999
  );
  const deadStockItems = products.filter((p) => p.lifecycleStage === 'dead');
  const deadStockValue = deadStockItems.reduce(
    (acc, p) => acc + p.stockQuantity * p.costPrice,
    0
  );

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (stockFilter === 'low') return p.stockQuantity <= p.reorderLevel;
    if (stockFilter === 'dead') return p.lifecycleStage === 'dead';
    return true;
  });

  const handleOpenPO = (prod: Product) => {
    setPoModalProduct(prod);
    setPoQuantity(Math.max(10, (prod.reorderLevel || 20) * 2));
  };

  const handleConfirmPO = async () => {
    if (!poModalProduct) return;
    setIsSubmittingPo(true);
    const ok = await updateProduct(poModalProduct.id, { restockDelta: poQuantity });
    setIsSubmittingPo(false);
    if (!ok) return;

    triggerConfetti();
    addToast(
      language === 'hi'
        ? `${poModalProduct.nameHi} के लिए ${poQuantity} पीस स्टॉक जोड़ा गया!`
        : language === 'kn'
        ? `${poModalProduct.nameKn} ಗೆ ${poQuantity} ಯೂನಿಟ್‌ಗಳನ್ನು ಸೇರಿಸಲಾಗಿದೆ!`
        : `Added ${poQuantity} pcs restock for ${poModalProduct.name} in database`,
      'success'
    );
    setPoModalProduct(null);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setSkuInput('');
    setNameInput('');
    setCategoryInput('Ethnic Wear');
    setBasePriceInput('999');
    setPriceInput('799');
    setCostPriceInput('420');
    setStockInput('40');
    setReorderInput('20');
    setDescInput('');
    setShowProductModal(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setSkuInput(prod.sku);
    setNameInput(prod.name);
    setCategoryInput(prod.category);
    setBasePriceInput(String(prod.basePrice));
    setPriceInput(String(prod.sellingPrice));
    setCostPriceInput(String(prod.costPrice));
    setStockInput(String(prod.stockQuantity));
    setReorderInput(String(prod.reorderLevel));
    setDescInput(prod.description || '');
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      addToast('Product name is required', 'error');
      return;
    }
    setIsSavingProduct(true);
    const payload = {
      sku: skuInput.trim() || undefined,
      name: nameInput.trim(),
      category: categoryInput.trim() || 'General',
      description: descInput.trim(),
      basePrice: Number(basePriceInput) || Number(priceInput) || 0,
      price: Number(priceInput) || 0,
      costPrice: Number(costPriceInput) || 0,
      stock: Number(stockInput) || 0,
      reorderLevel: Number(reorderInput) || 20,
    };

    const ok = editingProduct
      ? await updateProduct(editingProduct.id, payload)
      : await createProduct(payload);

    setIsSavingProduct(false);
    if (ok) {
      addToast(
        editingProduct
          ? `Updated ${nameInput} in catalog`
          : `Added ${nameInput} to MongoDB catalog`,
        'success'
      );
      setShowProductModal(false);
    }
  };

  const handleDeleteProduct = async (prod: Product) => {
    const ok = await deleteProduct(prod.id);
    if (ok) {
      addToast(`Deleted ${prod.sku} from catalog`, 'info');
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {t.stockView.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.stockView.subtitle}</p>
        </div>

        <button
          onClick={openCreateModal}
          type="button"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#073F35] hover:bg-[#0B5145] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5 text-[#28B99B]" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* 4 Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">{t.stockView.availableStock}</span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {totalStock} pcs
          </div>
          <span className="text-xs text-slate-400 mt-1 block">
            In {user.hubLocation || 'warehouse'}
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-[#F18D78]">{t.stockView.outOfStockSoon}</span>
          <div className="text-2xl font-bold text-[#F18D78] tabular-nums mt-1">
            {lowStockItems.length} SKUs
          </div>
          <span className="text-xs text-[#F18D78] mt-1 block font-medium">
            At or below reorder level
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">{t.stockView.overstocked}</span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {overstockedItems.length} SKUs
          </div>
          <span className="text-xs text-slate-400 mt-1 block">&gt; 60 days of stock on hand</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">{t.stockView.deadStock}</span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {deadStockItems.length} SKU (₹{Math.round(deadStockValue / 1000)}k)
          </div>
          <span className="text-xs text-slate-400 mt-1 block">Zero sales in selected window</span>
        </div>
      </div>

      {/* Warehouse Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Warehouse Stock Status & Product Catalog
            </h3>
            <p className="text-xs text-slate-500">
              Monitor live MongoDB inventory, create/edit SKUs, and restock low-buffer items
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-slate-100 p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setStockFilter('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  stockFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                }`}
              >
                All ({products.length})
              </button>
              <button
                onClick={() => setStockFilter('low')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  stockFilter === 'low' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                }`}
              >
                Low Stock ({lowStockItems.length})
              </button>
              <button
                onClick={() => setStockFilter('dead')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  stockFilter === 'dead' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600'
                }`}
              >
                Dead Stock ({deadStockItems.length})
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter SKU..."
                className="pl-8 pr-3 py-1 text-xs rounded-md border border-slate-200 focus:outline-none focus:border-[#073F35] w-36"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-4">Product Name</th>
                <th className="py-2.5 px-3">Price / Cost</th>
                <th className="py-2.5 px-3">Available Stock</th>
                <th className="py-2.5 px-3">Sales Speed</th>
                <th className="py-2.5 px-3">Days Remaining</th>
                <th className="py-2.5 px-3">Reorder Point</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    <Package className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    <p className="text-xs font-medium text-slate-600">
                      {products.length === 0
                        ? 'No products in your store database yet.'
                        : 'No products match the active filter.'}
                    </p>
                    {products.length === 0 && (
                      <div className="mt-3 flex items-center justify-center gap-2">
                        <button
                          onClick={openCreateModal}
                          type="button"
                          className="px-3 py-1.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold cursor-pointer"
                        >
                          Add First Product
                        </button>
                        <button
                          onClick={() => setCurrentTab('upload')}
                          type="button"
                          className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Import CSV / Demo Data
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = p.stockQuantity <= p.reorderLevel;
                  const isDead = p.lifecycleStage === 'dead';

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-slate-900">
                          {language === 'hi' ? p.nameHi : language === 'kn' ? p.nameKn : p.name}
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {p.sku} • {p.category}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-700">
                        <div>₹{p.sellingPrice}</div>
                        <div className="text-[10px] text-slate-400">Cost: ₹{p.costPrice}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-medium text-slate-900">
                        {p.stockQuantity} pcs
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{p.dailyVelocity} pcs / day</td>
                      <td className="py-2.5 px-3 font-mono font-bold">
                        <span className={isLow ? 'text-[#F18D78]' : isDead ? 'text-slate-400' : 'text-[#073F35]'}>
                          {p.daysOfStockLeft >= 900 ? 'No sales' : p.daysOfStockLeft > 90 ? '90+ days' : `${p.daysOfStockLeft} days`}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">
                        Trigger at {p.reorderLevel} pcs
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleOpenPO(p)}
                            type="button"
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                              isLow
                                ? 'bg-[#073F35] hover:bg-[#0B5145] text-white shadow-2xs'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            Restock
                          </button>
                          <button
                            onClick={() => openEditModal(p)}
                            type="button"
                            title="Edit product"
                            className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p)}
                            type="button"
                            title="Delete product"
                            className="p-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* PO Creation Modal */}
      {poModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-2xs">
          <div className="bg-white rounded-xl p-5 max-w-sm w-full shadow-xl border border-slate-200 text-slate-900 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm">Create Restock Purchase Order</h3>
              <button
                onClick={() => setPoModalProduct(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs space-y-1">
              <p className="font-semibold text-slate-900">
                {language === 'hi' ? poModalProduct.nameHi : language === 'kn' ? poModalProduct.nameKn : poModalProduct.name}
              </p>
              <p className="text-slate-500 font-mono text-[11px]">
                {poModalProduct.sku} • Current Stock: {poModalProduct.stockQuantity} pcs
              </p>
              <p className="text-slate-500 text-[11px]">
                Vendor unit cost: ₹{poModalProduct.costPrice}
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Order Quantity (pieces)
              </label>
              <input
                type="number"
                min={1}
                max={5000}
                value={poQuantity}
                onChange={(e) => setPoQuantity(Math.max(1, parseInt(e.target.value, 10) || 10))}
                className="w-full px-3 py-1.5 rounded-md border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#073F35]"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Total PO cost: ₹{(poQuantity * poModalProduct.costPrice).toLocaleString('en-IN')}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setPoModalProduct(null)}
                className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmPO}
                disabled={isSubmittingPo}
                className="px-3 py-1.5 bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white text-xs font-semibold rounded-md shadow-2xs transition-colors cursor-pointer"
              >
                {isSubmittingPo ? 'Updating DB...' : 'Confirm Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-2xs">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-xl p-5 max-w-md w-full shadow-xl border border-slate-200 text-slate-900 space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm">
                {editingProduct ? `Edit Product (${editingProduct.sku})` : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">SKU</label>
                <input
                  type="text"
                  value={skuInput}
                  disabled={Boolean(editingProduct)}
                  onChange={(e) => setSkuInput(e.target.value)}
                  placeholder="Auto-generated if empty"
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 bg-white disabled:bg-slate-100 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Category *</label>
                <input
                  type="text"
                  required
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-medium text-slate-700 mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Jaipur Handblock Cotton Kurta"
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-200"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">MRP (₹)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={basePriceInput}
                  onChange={(e) => setBasePriceInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Selling Price (₹) *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Cost Price (₹) *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={costPriceInput}
                  onChange={(e) => setCostPriceInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Stock Quantity</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={stockInput}
                  onChange={(e) => setStockInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Reorder Level</label>
                <input
                  type="number"
                  min={0}
                  value={reorderInput}
                  onChange={(e) => setReorderInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 font-mono"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-medium text-slate-700 mb-1">Description</label>
              <input
                type="text"
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                placeholder="Optional product note..."
                className="w-full px-2.5 py-1.5 rounded-md border border-slate-200"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingProduct}
                className="px-3.5 py-1.5 bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white text-xs font-semibold rounded-md cursor-pointer"
              >
                {isSavingProduct ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
