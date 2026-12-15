import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { OrderRecord, SalesChannel } from '../types';
import { ordersApi, extractApiError } from '../services/api';
import {
  ShoppingBag,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Package,
  MapPin,
  ArrowUpDown,
} from 'lucide-react';

const CHANNELS = ['Amazon', 'Flipkart', 'Meesho', 'Direct'] as const;
const PAYMENT_METHODS = ['Prepaid', 'COD'] as const;
const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Dispatched',
  'Delivered',
  'Returned',
  'RTO',
  'Cancelled',
] as const;

const NON_CONSUMING_STATUSES = new Set(['Cancelled', 'Returned', 'RTO']);

const STATUS_BADGE_STYLES: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  Dispatched: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Returned: 'bg-orange-50 text-orange-800 border-orange-200',
  RTO: 'bg-rose-50 text-rose-800 border-rose-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const OrdersView: React.FC = () => {
  const {
    products,
    channel: globalChannel,
    language,
    t,
    createOrder,
    updateOrder,
    deleteOrder,
    addToast,
    triggerConfetti,
    setCurrentTab,
  } = useApp();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters & sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState<SalesChannel>(globalChannel);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [dateWindow, setDateWindow] = useState<'all' | 'today' | '7d' | '30d' | '90d'>('all');
  const [sortOption, setSortOption] = useState<'orderDate:desc' | 'orderDate:asc' | 'totalAmount:desc' | 'totalAmount:asc'>('orderDate:desc');

  // Create / Edit Order Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [productId, setProductId] = useState('');
  const [quantityInput, setQuantityInput] = useState('1');
  const [unitPriceInput, setUnitPriceInput] = useState('0');
  const [discountMode, setDiscountMode] = useState<'rupee' | 'percent'>('rupee');
  const [discountInput, setDiscountInput] = useState('0');
  const [orderChannel, setOrderChannel] = useState<string>('Amazon');
  const [paymentMethod, setPaymentMethod] = useState<string>('Prepaid');
  const [orderStatus, setOrderStatus] = useState<string>('Confirmed');
  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [customerPincode, setCustomerPincode] = useState('');

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<OrderRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setChannelFilter(globalChannel);
  }, [globalChannel]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [sortBy, sortOrder] = sortOption.split(':') as [string, 'asc' | 'desc'];
      const res = await ordersApi.list({
        dateRange: dateWindow === 'all' ? undefined : dateWindow,
        channel: channelFilter,
        status: statusFilter,
        paymentMethod: paymentFilter,
        search: searchQuery.trim() || undefined,
        sortBy,
        sortOrder,
        limit: 150,
      });
      setOrders(res.orders || []);
      setTotalCount(res.totalCount ?? res.orders?.length ?? 0);
    } catch (err) {
      setLoadError(extractApiError(err, 'Unable to load orders from MongoDB.'));
    } finally {
      setLoading(false);
    }
  }, [dateWindow, channelFilter, statusFilter, paymentFilter, searchQuery, sortOption]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Derived KPI strip for currently displayed orders
  const orderSummary = useMemo(() => {
    const activeCount = orders.filter((o) =>
      ['Pending', 'Confirmed', 'Dispatched'].includes(o.status)
    ).length;
    const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
    const totalValue = orders
      .filter((o) => !NON_CONSUMING_STATUSES.has(o.status))
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    return { activeCount, deliveredCount, totalValue };
  }, [orders]);

  // Selected product details & effective stock allowance during editing
  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) || null,
    [products, productId]
  );

  const effectiveAvailableStock = useMemo(() => {
    if (!selectedProduct) return 0;
    const baseStock = selectedProduct.stockQuantity;
    if (
      editingOrder &&
      editingOrder.product?.id === selectedProduct.id &&
      !NON_CONSUMING_STATUSES.has(editingOrder.status)
    ) {
      return baseStock + editingOrder.quantity;
    }
    return baseStock;
  }, [selectedProduct, editingOrder]);

  // Live pricing & discount calculations
  const parsedQty = Math.max(0, Math.floor(Number(quantityInput) || 0));
  const parsedUnitPrice = Math.max(0, Number(unitPriceInput) || 0);
  const subtotal = parsedQty * parsedUnitPrice;
  const rawDiscountVal = Math.max(0, Number(discountInput) || 0);

  const computedDiscountRupees = useMemo(() => {
    if (discountMode === 'percent') {
      const clampedPct = Math.min(100, rawDiscountVal);
      return Math.round((subtotal * clampedPct) / 100);
    }
    return Math.round(rawDiscountVal);
  }, [discountMode, rawDiscountVal, subtotal]);

  const computedDiscountPercent = useMemo(() => {
    if (discountMode === 'percent') {
      return Math.min(100, Math.round(rawDiscountVal));
    }
    return subtotal > 0 ? Math.min(100, Math.round((computedDiscountRupees / subtotal) * 100)) : 0;
  }, [discountMode, rawDiscountVal, subtotal, computedDiscountRupees]);

  const finalOrderTotal = Math.max(0, subtotal - computedDiscountRupees);

  const openCreateModal = () => {
    if (products.length === 0) {
      addToast('Please add at least one product in Stock Manager before creating an order.', 'warning');
      return;
    }
    const defaultProd = products.find((p) => p.stockQuantity > 0) || products[0];
    setEditingOrder(null);
    setProductId(defaultProd.id);
    setQuantityInput('1');
    setUnitPriceInput(String(defaultProd.sellingPrice));
    setDiscountMode('rupee');
    setDiscountInput('0');
    setOrderChannel('Amazon');
    setPaymentMethod('Prepaid');
    setOrderStatus('Confirmed');
    setCustomerName('');
    setCustomerCity('');
    setCustomerPincode('');
    setFormError(null);
    setShowModal(true);
  };

  const openEditModal = (ord: OrderRecord) => {
    setEditingOrder(ord);
    const fallbackProdId = ord.product?.id || products[0]?.id || '';
    setProductId(fallbackProdId);
    setQuantityInput(String(ord.quantity));
    setUnitPriceInput(String(ord.unitPrice));
    setDiscountMode('rupee');
    setDiscountInput(String(ord.discount || 0));
    setOrderChannel(ord.channel);
    setPaymentMethod(ord.paymentMethod);
    setOrderStatus(ord.status);
    setCustomerName(ord.customerName || '');
    setCustomerCity(ord.customerCity || '');
    setCustomerPincode(ord.customerPincode || '');
    setFormError(null);
    setShowModal(true);
  };

  const handleProductSelect = (newProdId: string) => {
    setProductId(newProdId);
    const prod = products.find((p) => p.id === newProdId);
    if (prod) {
      setUnitPriceInput(String(prod.sellingPrice));
    }
    setFormError(null);
  };

  const handleDiscountModeToggle = (nextMode: 'rupee' | 'percent') => {
    if (nextMode === discountMode) return;
    if (nextMode === 'percent') {
      const pct = subtotal > 0 ? Math.min(100, Math.round((rawDiscountVal / subtotal) * 100)) : 0;
      setDiscountInput(String(pct));
    } else {
      const rupees = Math.round((subtotal * Math.min(100, rawDiscountVal)) / 100);
      setDiscountInput(String(rupees));
    }
    setDiscountMode(nextMode);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!productId || !selectedProduct) {
      setFormError('Please select a valid product from your catalog.');
      return;
    }

    const qtyNum = Number(quantityInput);
    if (!Number.isInteger(qtyNum) || qtyNum < 1) {
      setFormError('Quantity must be a whole number of at least 1.');
      return;
    }

    const priceNum = Number(unitPriceInput);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setFormError('Unit selling price must be 0 or greater.');
      return;
    }

    if (discountMode === 'percent' && rawDiscountVal > 100) {
      setFormError('Discount percentage cannot exceed 100%.');
      return;
    }
    if (computedDiscountRupees > subtotal) {
      setFormError(
        `Discount (₹${computedDiscountRupees.toLocaleString('en-IN')}) cannot exceed subtotal (₹${subtotal.toLocaleString('en-IN')}).`
      );
      return;
    }

    if (!NON_CONSUMING_STATUSES.has(orderStatus) && qtyNum > effectiveAvailableStock) {
      setFormError(
        `Insufficient stock for ${selectedProduct.name}. Available: ${effectiveAvailableStock} pcs.`
      );
      return;
    }

    if (!customerName.trim()) {
      setFormError('Customer name is required.');
      return;
    }
    if (!customerCity.trim()) {
      setFormError('Customer city is required.');
      return;
    }
    if (!/^\d{6}$/.test(customerPincode.trim())) {
      setFormError('Please enter a valid 6-digit Indian pincode.');
      return;
    }

    setIsSubmitting(true);
    const payload = {
      productId,
      quantity: qtyNum,
      unitPrice: priceNum,
      discount: computedDiscountRupees,
      discountPercent: computedDiscountPercent,
      channel: orderChannel,
      paymentMethod,
      status: orderStatus,
      customerName: customerName.trim(),
      customerCity: customerCity.trim(),
      customerPincode: customerPincode.trim(),
    };

    const ok = editingOrder
      ? await updateOrder(editingOrder.id, payload)
      : await createOrder(payload);

    setIsSubmitting(false);
    if (!ok) return;

    await fetchOrders();
    setShowModal(false);
    if (!editingOrder) {
      triggerConfetti();
      addToast(
        `Order created (${qtyNum} × ${selectedProduct.sku}) and inventory updated in MongoDB!`,
        'success'
      );
    } else {
      addToast(
        `Order ${editingOrder.orderNumber} updated and synced across dashboard & forecasts!`,
        'success'
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    const restoredCount = !NON_CONSUMING_STATUSES.has(deleteTarget.status)
      ? deleteTarget.quantity
      : 0;
    const orderNum = deleteTarget.orderNumber;
    const ok = await deleteOrder(deleteTarget.id);
    setIsDeleting(false);
    if (!ok) return;

    setDeleteTarget(null);
    await fetchOrders();
    addToast(
      restoredCount > 0
        ? `Deleted ${orderNum} and restored ${restoredCount} pcs to stock.`
        : `Deleted ${orderNum} from MongoDB.`,
      'info'
    );
  };

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {t.nav.orders}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create, edit, filter, and manage marketplace orders with live MongoDB inventory sync
          </p>
        </div>

        <button
          onClick={openCreateModal}
          type="button"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#073F35] hover:bg-[#0B5145] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-[#28B99B]" />
          <span>Add New Order</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">Matching Orders</span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {orders.length}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {totalCount} total in selected filters
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">In-Progress Dispatch</span>
          <div className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {orderSummary.activeCount}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Pending, Confirmed, or Dispatched
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">Delivered Orders</span>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {orderSummary.deliveredCount}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Fulfilled successfully
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90">
          <span className="text-xs font-medium text-slate-500">Active Order Value</span>
          <div className="text-2xl font-bold text-[#073F35] tabular-nums mt-1">
            ₹{orderSummary.totalValue.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Excludes Cancelled / Returned / RTO
          </span>
        </div>
      </div>

      {loadError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            onClick={fetchOrders}
            type="button"
            className="px-3 py-1 rounded-md bg-white border border-rose-200 font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Orders Table & Filter Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order #, customer, city, pincode, SKU..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:border-[#073F35] text-slate-800"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={dateWindow}
              onChange={(e) => setDateWindow(e.target.value as any)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 focus:outline-none focus:border-[#073F35]"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>

            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as SalesChannel)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 focus:outline-none focus:border-[#073F35]"
            >
              <option value="all">All Channels</option>
              <option value="amazon">Amazon</option>
              <option value="flipkart">Flipkart</option>
              <option value="meesho">Meesho</option>
              <option value="direct">Direct</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 focus:outline-none focus:border-[#073F35]"
            >
              <option value="all">All Statuses</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 focus:outline-none focus:border-[#073F35]"
            >
              <option value="all">All Payments</option>
              <option value="Prepaid">Prepaid</option>
              <option value="COD">COD</option>
            </select>

            <div className="inline-flex items-center gap-1 border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 text-xs text-slate-700">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as any)}
                className="bg-transparent focus:outline-none text-xs"
              >
                <option value="orderDate:desc">Newest First</option>
                <option value="orderDate:asc">Oldest First</option>
                <option value="totalAmount:desc">Highest Amount</option>
                <option value="totalAmount:asc">Lowest Amount</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-4">Order & Date</th>
                <th className="py-2.5 px-3">Product & SKU</th>
                <th className="py-2.5 px-3">Customer & Location</th>
                <th className="py-2.5 px-3">Channel & Payment</th>
                <th className="py-2.5 px-3 text-right">Qty & Pricing</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-[#073F35]" />
                    <span>Loading orders from MongoDB...</span>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <ShoppingBag className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                    <p className="text-xs font-semibold text-slate-700">
                      No orders found for the current filters
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {products.length === 0
                        ? 'Add products in Stock Manager first, then record your first order.'
                        : 'Click "Add New Order" to create an order or adjust your filter criteria.'}
                    </p>
                    <div className="mt-3 flex items-center justify-center gap-2">
                      {products.length === 0 ? (
                        <button
                          onClick={() => setCurrentTab('stock')}
                          type="button"
                          className="px-3.5 py-1.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold cursor-pointer"
                        >
                          Go to Stock Manager
                        </button>
                      ) : (
                        <button
                          onClick={openCreateModal}
                          type="button"
                          className="px-3.5 py-1.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold cursor-pointer"
                        >
                          Add New Order
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((ord) => {
                  const prodLabel = ord.product
                    ? language === 'hi'
                      ? ord.product.nameHi || ord.product.name
                      : language === 'kn'
                      ? ord.product.nameKn || ord.product.name
                      : ord.product.name
                    : 'Deleted Product';

                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 align-top">
                        <span className="font-mono font-bold text-slate-900 block">
                          {ord.orderNumber}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(ord.orderDate).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </td>

                      <td className="py-3 px-3 align-top">
                        <div className="font-medium text-slate-900 line-clamp-1">
                          {prodLabel}
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {ord.product?.sku || '—'} {ord.product?.category ? `• ${ord.product.category}` : ''}
                        </span>
                      </td>

                      <td className="py-3 px-3 align-top">
                        <div className="font-medium text-slate-900">{ord.customerName}</div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[180px]">
                            {ord.customerCity} ({ord.customerPincode})
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3 align-top">
                        <span className="font-semibold text-slate-800 block">{ord.channel}</span>
                        <span
                          className={`inline-flex mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                            ord.paymentMethod === 'COD'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {ord.paymentMethod}
                        </span>
                      </td>

                      <td className="py-3 px-3 align-top text-right font-mono tabular-nums">
                        <div className="font-bold text-slate-900">
                          ₹{ord.totalAmount.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {ord.quantity} × ₹{ord.unitPrice.toLocaleString('en-IN')}
                          {ord.discount > 0 ? ` (−₹${ord.discount})` : ''}
                        </div>
                      </td>

                      <td className="py-3 px-3 align-top">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                            STATUS_BADGE_STYLES[ord.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 align-top text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditModal(ord)}
                            type="button"
                            title="Edit order"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => setDeleteTarget(ord)}
                            type="button"
                            title="Delete order"
                            className="p-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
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

      {/* Add / Edit Order Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-2xs overflow-y-auto">
          <form
            onSubmit={handleSubmitOrder}
            className="bg-white rounded-xl p-5 sm:p-6 max-w-xl w-full shadow-xl border border-slate-200 text-slate-900 space-y-4 my-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  {editingOrder ? `Edit Order ${editingOrder.orderNumber}` : 'Add New Order'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {editingOrder
                    ? 'Modify order details. Product inventory adjusts automatically by stock delta.'
                    : 'Record a manual order in MongoDB and update product inventory automatically.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Product Selection */}
            <div className="text-xs">
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-700">Product *</label>
                {selectedProduct && (
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      effectiveAvailableStock <= 5 ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    Available: {effectiveAvailableStock} pcs
                  </span>
                )}
              </div>
              <select
                required
                value={productId}
                onChange={(e) => handleProductSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#073F35] text-xs font-medium"
              >
                <option value="" disabled>
                  Select a product...
                </option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} — {p.name} (₹{p.sellingPrice} • Stock: {p.stockQuantity} pcs)
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity, Unit Selling Price, Discount with Rupee/% Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quantity *</label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={quantityInput}
                  onChange={(e) => setQuantityInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Unit Selling Price (₹) *
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={unitPriceInput}
                  onChange={(e) => setUnitPriceInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] font-mono font-semibold"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Discount</label>
                  <div className="inline-flex rounded-md bg-slate-100 p-0.5 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => handleDiscountModeToggle('rupee')}
                      className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                        discountMode === 'rupee'
                          ? 'bg-[#073F35] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      ₹
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDiscountModeToggle('percent')}
                      className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                        discountMode === 'percent'
                          ? 'bg-[#073F35] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      %
                    </button>
                  </div>
                </div>
                <div className="flex items-center rounded-lg border border-slate-200 focus-within:border-[#073F35] overflow-hidden">
                  <input
                    type="number"
                    min={0}
                    max={discountMode === 'percent' ? 100 : undefined}
                    step="any"
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value)}
                    className="w-full px-3 py-2 font-mono font-semibold focus:outline-none"
                  />
                  <span className="px-2.5 py-2 bg-slate-50 border-l border-slate-200 font-mono text-slate-500 text-[11px]">
                    {discountMode === 'rupee' ? '₹' : '%'}
                  </span>
                </div>
              </div>
            </div>

            {/* Channel, Payment Method, Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sales Channel *</label>
                <select
                  value={orderChannel}
                  onChange={(e) => setOrderChannel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#073F35]"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Method *</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#073F35]"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Order Status *</label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#073F35]"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ananya Sharma"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer City *</label>
                <input
                  type="text"
                  required
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  placeholder="e.g. Bengaluru, KA"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={customerPincode}
                  onChange={(e) => setCustomerPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 560034"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] font-mono"
                />
              </div>
            </div>

            {/* Live Total & Inventory Impact Preview */}
            <div className="p-3.5 rounded-lg bg-[#F8F7F2] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5">
                <div className="text-slate-600">
                  Subtotal: <span className="font-mono font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
                  {computedDiscountRupees > 0 && (
                    <span className="text-emerald-700 ml-2 font-mono">
                      − ₹{computedDiscountRupees.toLocaleString('en-IN')} ({computedDiscountPercent}% OFF)
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Package className="w-3 h-3 text-[#073F35]" />
                  <span>
                    {NON_CONSUMING_STATUSES.has(orderStatus)
                      ? `Status "${orderStatus}" does not hold outbound stock.`
                      : `Deducts ${parsedQty} pcs from ${selectedProduct?.sku || 'SKU'} inventory.`}
                  </span>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Final Order Total
                </span>
                <span className="text-lg font-extrabold text-[#073F35] font-mono tabular-nums">
                  ₹{finalOrderTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#28B99B]" />
                    <span>{editingOrder ? 'Save Order Changes' : 'Create Order'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-2xs">
          <div className="bg-white rounded-xl p-5 max-w-sm w-full shadow-xl border border-slate-200 text-slate-900 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">
                Delete Order {deleteTarget.orderNumber}?
              </h3>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-600 space-y-2">
              <p>
                This will permanently remove{' '}
                <strong className="text-slate-900">
                  {deleteTarget.quantity} × {deleteTarget.product?.name || 'Product'}
                </strong>{' '}
                (₹{deleteTarget.totalAmount.toLocaleString('en-IN')}) from MongoDB.
              </p>
              <p className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px]">
                {!NON_CONSUMING_STATUSES.has(deleteTarget.status)
                  ? `Stock Policy: ${deleteTarget.quantity} pcs will be restored to product inventory.`
                  : `Stock Policy: Order status is "${deleteTarget.status}", so inventory remains unchanged.`}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-3.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                {isDeleting ? 'Deleting...' : 'Delete Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
