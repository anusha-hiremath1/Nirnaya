import mongoose from 'mongoose';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { getDateRangeWindow, normalizeChannelFilter } from '../utils/analyticsService.js';

const ALLOWED_CHANNELS = ['Amazon', 'Flipkart', 'Meesho', 'Direct'];
const ALLOWED_STATUSES = [
  'Pending',
  'Confirmed',
  'Dispatched',
  'Delivered',
  'Returned',
  'RTO',
  'Cancelled',
];
const ALLOWED_PAYMENTS = ['Prepaid', 'COD'];
const NON_CONSUMING_STATUSES = new Set(['Cancelled', 'Returned', 'RTO']);

export const isStockConsumingStatus = (status) => !NON_CONSUMING_STATUSES.has(status);

const computeMarketplaceFee = (channel, totalAmount) => {
  const feeRate = channel === 'Meesho' ? 0.06 : channel === 'Direct' ? 0.02 : 0.12;
  return Math.round(totalAmount * feeRate);
};

const formatOrderResponse = (o) => ({
  id: String(o._id),
  orderNumber: o.orderNumber,
  product: o.product
    ? {
        id: String(o.product._id),
        name: o.product.name,
        nameHi: o.product.nameHi || o.product.name,
        nameKn: o.product.nameKn || o.product.name,
        sku: o.product.sku,
        category: o.product.category,
        price: o.product.price,
        stock: o.product.stock,
      }
    : null,
  quantity: o.quantity,
  unitPrice: o.unitPrice,
  costPrice: o.costPrice,
  discount: o.discount,
  discountPercent: o.discountPercent,
  shippingCost: o.shippingCost,
  marketplaceFee: o.marketplaceFee,
  totalAmount: o.totalAmount,
  channel: o.channel,
  status: o.status,
  paymentMethod: o.paymentMethod,
  customerName: o.customerName,
  customerCity: o.customerCity,
  customerPincode: o.customerPincode,
  isRepeatCustomer: o.isRepeatCustomer,
  whatsappVerified: o.whatsappVerified,
  returnReason: o.returnReason,
  orderDate: o.orderDate,
  createdAt: o.createdAt,
});

export const getOrders = async (req, res, next) => {
  try {
    const {
      dateRange,
      channel = 'all',
      status = 'all',
      paymentMethod = 'all',
      productId,
      search,
      sortBy = 'orderDate',
      sortOrder = 'desc',
      limit = '100',
      page = '1',
    } = req.query;

    const filter = { user: req.user._id };

    if (dateRange && ['today', '7d', '30d', '90d'].includes(String(dateRange))) {
      const { start, end } = getDateRangeWindow(String(dateRange));
      filter.orderDate = { $gte: start, $lte: end };
    }

    const ch = normalizeChannelFilter(channel);
    if (ch) filter.channel = ch;

    if (typeof status === 'string' && status !== 'all' && ALLOWED_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (typeof paymentMethod === 'string' && ALLOWED_PAYMENTS.includes(paymentMethod)) {
      filter.paymentMethod = paymentMethod;
    }

    if (typeof productId === 'string' && mongoose.Types.ObjectId.isValid(productId.trim())) {
      filter.product = productId.trim();
    }

    const sortDir = sortOrder === 'asc' ? 1 : -1;
    const sortFieldMap = {
      orderDate: { orderDate: sortDir, createdAt: sortDir },
      totalAmount: { totalAmount: sortDir, orderDate: -1 },
      quantity: { quantity: sortDir, orderDate: -1 },
      status: { status: sortDir, orderDate: -1 },
    };
    const sortSpec = sortFieldMap[String(sortBy)] || sortFieldMap.orderDate;

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.min(250, Math.max(1, parseInt(String(limit), 10) || 100));

    let orders = await Order.find(filter)
      .populate('product', 'name nameHi nameKn sku category price costPrice stock')
      .sort(sortSpec)
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum)
      .lean();

    if (typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      orders = orders.filter((o) => {
        const prodName = o.product?.name?.toLowerCase() || '';
        const prodSku = o.product?.sku?.toLowerCase() || '';
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.customerCity || '').toLowerCase().includes(q) ||
          (o.customerPincode || '').toLowerCase().includes(q) ||
          prodName.includes(q) ||
          prodSku.includes(q)
        );
      });
    }

    const totalCount = await Order.countDocuments(filter);

    res.json({
      success: true,
      count: orders.length,
      totalCount,
      orders: orders.map(formatOrderResponse),
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID.' });
    }

    const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
      .populate('product', 'name nameHi nameKn sku category price costPrice stock')
      .lean();

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    res.json({ success: true, order: formatOrderResponse(order) });
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req, res, next) => {
  let decrementedProductId = null;
  let decrementedQty = 0;

  try {
    const {
      productId,
      product,
      quantity,
      unitPrice,
      discount = 0,
      discountPercent,
      channel = 'Amazon',
      status = 'Confirmed',
      paymentMethod = 'Prepaid',
      customerName,
      customerCity,
      customerPincode,
      shippingCost = 75,
      returnReason = '',
      orderDate,
    } = req.body;

    const targetProductId = typeof (productId ?? product) === 'string' ? (productId ?? product).trim() : '';
    if (!targetProductId || !mongoose.Types.ObjectId.isValid(targetProductId)) {
      return res.status(400).json({ success: false, message: 'Please select a valid product.' });
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be a whole number of at least 1.' });
    }

    if (typeof channel !== 'string' || !ALLOWED_CHANNELS.includes(channel)) {
      return res.status(400).json({ success: false, message: 'Invalid sales channel selected.' });
    }
    if (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status selected.' });
    }
    if (typeof paymentMethod !== 'string' || !ALLOWED_PAYMENTS.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Payment method must be COD or Prepaid.' });
    }

    const cleanName = typeof customerName === 'string' ? customerName.trim() : '';
    const cleanCity = typeof customerCity === 'string' ? customerCity.trim() : '';
    const cleanPincode = typeof customerPincode === 'string' ? customerPincode.trim() : '';

    if (!cleanName) {
      return res.status(400).json({ success: false, message: 'Customer name is required.' });
    }
    if (!cleanCity) {
      return res.status(400).json({ success: false, message: 'Customer city is required.' });
    }
    if (!/^\d{6}$/.test(cleanPincode)) {
      return res.status(400).json({
        success: false,
        message: 'Customer pincode must be a valid 6-digit postal code.',
      });
    }

    const prodDoc = await Product.findOne({ _id: targetProductId, user: req.user._id });
    if (!prodDoc) {
      return res.status(404).json({ success: false, message: 'Referenced product not found.' });
    }

    const resolvedUnitPrice =
      unitPrice !== undefined && unitPrice !== '' ? Number(unitPrice) : prodDoc.price;
    if (!Number.isFinite(resolvedUnitPrice) || resolvedUnitPrice < 0) {
      return res.status(400).json({ success: false, message: 'Unit selling price must be 0 or greater.' });
    }

    const subtotal = resolvedUnitPrice * qty;
    let resolvedDiscount = Number(discount ?? 0);
    if (!Number.isFinite(resolvedDiscount) || resolvedDiscount < 0) {
      return res.status(400).json({ success: false, message: 'Discount cannot be negative.' });
    }
    if (resolvedDiscount > subtotal) {
      return res.status(400).json({
        success: false,
        message: `Discount (₹${resolvedDiscount}) cannot exceed order subtotal (₹${subtotal}).`,
      });
    }

    const resolvedDiscountPercent =
      discountPercent !== undefined && Number.isFinite(Number(discountPercent))
        ? Math.min(100, Math.max(0, Number(discountPercent)))
        : subtotal > 0
        ? Math.round((resolvedDiscount / subtotal) * 100)
        : 0;

    const totalAmount = Math.max(0, Math.round(subtotal - resolvedDiscount));
    const marketplaceFee = computeMarketplaceFee(channel, totalAmount);

    // Atomic stock check & decrement when order consumes outbound inventory
    if (isStockConsumingStatus(status)) {
      const updatedProd = await Product.findOneAndUpdate(
        { _id: prodDoc._id, user: req.user._id, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!updatedProd) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${prodDoc.name} (available: ${prodDoc.stock} pcs, requested: ${qty} pcs).`,
        });
      }
      decrementedProductId = prodDoc._id;
      decrementedQty = qty;
    }

    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    const created = await Order.create({
      user: req.user._id,
      orderNumber,
      product: prodDoc._id,
      quantity: qty,
      unitPrice: resolvedUnitPrice,
      costPrice: prodDoc.costPrice,
      discount: Math.round(resolvedDiscount),
      discountPercent: resolvedDiscountPercent,
      shippingCost: Math.max(0, Number(shippingCost) || 75),
      marketplaceFee,
      totalAmount,
      channel,
      status,
      paymentMethod,
      customerName: cleanName,
      customerCity: cleanCity,
      customerPincode: cleanPincode,
      returnReason: typeof returnReason === 'string' ? returnReason.trim() : '',
      orderDate: orderDate ? new Date(orderDate) : new Date(),
    });

    const populated = await Order.findById(created._id)
      .populate('product', 'name nameHi nameKn sku category price costPrice stock')
      .lean();

    res.status(201).json({
      success: true,
      order: formatOrderResponse(populated),
    });
  } catch (error) {
    // Compensate stock if Order.create failed after atomic decrement
    if (decrementedProductId && decrementedQty > 0) {
      await Product.findOneAndUpdate(
        { _id: decrementedProductId, user: req.user._id },
        { $inc: { stock: decrementedQty } }
      ).catch(() => {});
    }
    next(error);
  }
};

export const updateOrder = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID.' });
    }

    const orderDoc = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!orderDoc) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const body = req.body || {};

    const nextProductId =
      body.productId !== undefined || body.product !== undefined
        ? String(body.productId ?? body.product).trim()
        : String(orderDoc.product);

    if (!mongoose.Types.ObjectId.isValid(nextProductId)) {
      return res.status(400).json({ success: false, message: 'Please select a valid product.' });
    }

    const targetProd = await Product.findOne({ _id: nextProductId, user: req.user._id });
    if (!targetProd) {
      return res.status(404).json({ success: false, message: 'Selected product not found.' });
    }

    const nextQty = body.quantity !== undefined ? Number(body.quantity) : orderDoc.quantity;
    if (!Number.isInteger(nextQty) || nextQty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be a whole number of at least 1.' });
    }

    const nextUnitPrice =
      body.unitPrice !== undefined ? Number(body.unitPrice) : orderDoc.unitPrice;
    if (!Number.isFinite(nextUnitPrice) || nextUnitPrice < 0) {
      return res.status(400).json({ success: false, message: 'Unit selling price must be 0 or greater.' });
    }

    const nextChannel = body.channel !== undefined ? body.channel : orderDoc.channel;
    if (typeof nextChannel !== 'string' || !ALLOWED_CHANNELS.includes(nextChannel)) {
      return res.status(400).json({ success: false, message: 'Invalid sales channel.' });
    }

    const nextStatus = body.status !== undefined ? body.status : orderDoc.status;
    if (typeof nextStatus !== 'string' || !ALLOWED_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid order status.' });
    }

    const nextPayment =
      body.paymentMethod !== undefined ? body.paymentMethod : orderDoc.paymentMethod;
    if (typeof nextPayment !== 'string' || !ALLOWED_PAYMENTS.includes(nextPayment)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method.' });
    }

    const nextName =
      body.customerName !== undefined ? String(body.customerName).trim() : orderDoc.customerName;
    const nextCity =
      body.customerCity !== undefined ? String(body.customerCity).trim() : orderDoc.customerCity;
    const nextPincode =
      body.customerPincode !== undefined
        ? String(body.customerPincode).trim()
        : orderDoc.customerPincode;

    if (!nextName) {
      return res.status(400).json({ success: false, message: 'Customer name is required.' });
    }
    if (!nextCity) {
      return res.status(400).json({ success: false, message: 'Customer city is required.' });
    }
    if (body.customerPincode !== undefined && !/^\d{6}$/.test(nextPincode)) {
      return res.status(400).json({
        success: false,
        message: 'Customer pincode must be a valid 6-digit postal code.',
      });
    }

    const subtotal = nextUnitPrice * nextQty;
    const nextDiscount =
      body.discount !== undefined ? Number(body.discount) : orderDoc.discount;
    if (!Number.isFinite(nextDiscount) || nextDiscount < 0) {
      return res.status(400).json({ success: false, message: 'Discount cannot be negative.' });
    }
    if (nextDiscount > subtotal) {
      return res.status(400).json({
        success: false,
        message: `Discount (₹${nextDiscount}) cannot exceed order subtotal (₹${subtotal}).`,
      });
    }

    const nextDiscountPercent =
      body.discountPercent !== undefined && Number.isFinite(Number(body.discountPercent))
        ? Math.min(100, Math.max(0, Number(body.discountPercent)))
        : subtotal > 0
        ? Math.round((nextDiscount / subtotal) * 100)
        : 0;

    // Differential stock calculation
    const oldProdId = String(orderDoc.product);
    const oldConsumed = isStockConsumingStatus(orderDoc.status) ? orderDoc.quantity : 0;
    const newConsumed = isStockConsumingStatus(nextStatus) ? nextQty : 0;

    if (oldProdId === nextProductId) {
      const delta = newConsumed - oldConsumed;
      if (delta > 0) {
        const updatedProd = await Product.findOneAndUpdate(
          { _id: targetProd._id, user: req.user._id, stock: { $gte: delta } },
          { $inc: { stock: -delta } },
          { new: true }
        );
        if (!updatedProd) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${targetProd.name} (available: ${targetProd.stock} pcs, additional needed: ${delta} pcs).`,
          });
        }
      } else if (delta < 0) {
        await Product.findOneAndUpdate(
          { _id: targetProd._id, user: req.user._id },
          { $inc: { stock: Math.abs(delta) } }
        );
      }
    } else {
      // Product changed: reserve new product stock first before releasing old product stock
      if (newConsumed > 0) {
        const reservedNew = await Product.findOneAndUpdate(
          { _id: targetProd._id, user: req.user._id, stock: { $gte: newConsumed } },
          { $inc: { stock: -newConsumed } },
          { new: true }
        );
        if (!reservedNew) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${targetProd.name} (available: ${targetProd.stock} pcs, requested: ${newConsumed} pcs).`,
          });
        }
      }
      if (oldConsumed > 0) {
        await Product.findOneAndUpdate(
          { _id: oldProdId, user: req.user._id },
          { $inc: { stock: oldConsumed } }
        );
      }
    }

    const totalAmount = Math.max(0, Math.round(subtotal - nextDiscount));
    const marketplaceFee = computeMarketplaceFee(nextChannel, totalAmount);

    orderDoc.product = targetProd._id;
    orderDoc.quantity = nextQty;
    orderDoc.unitPrice = nextUnitPrice;
    if (oldProdId !== nextProductId) {
      orderDoc.costPrice = targetProd.costPrice;
    }
    orderDoc.discount = Math.round(nextDiscount);
    orderDoc.discountPercent = nextDiscountPercent;
    orderDoc.totalAmount = totalAmount;
    orderDoc.marketplaceFee = marketplaceFee;
    orderDoc.channel = nextChannel;
    orderDoc.status = nextStatus;
    orderDoc.paymentMethod = nextPayment;
    orderDoc.customerName = nextName;
    orderDoc.customerCity = nextCity;
    orderDoc.customerPincode = nextPincode;

    if (typeof body.whatsappVerified === 'boolean') {
      orderDoc.whatsappVerified = body.whatsappVerified;
    }
    if (typeof body.returnReason === 'string') {
      orderDoc.returnReason = body.returnReason.trim();
    }
    if (body.orderDate) {
      const parsedDate = new Date(body.orderDate);
      if (!Number.isNaN(parsedDate.getTime())) {
        orderDoc.orderDate = parsedDate;
      }
    }

    await orderDoc.save();

    const populated = await Order.findById(orderDoc._id)
      .populate('product', 'name nameHi nameKn sku category price costPrice stock')
      .lean();

    res.json({
      success: true,
      order: formatOrderResponse(populated),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID.' });
    }

    const order = await Order.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Restore stock only if the deleted order was actively holding stock (not Returned, RTO, or Cancelled)
    const stockRestored = isStockConsumingStatus(order.status) ? order.quantity : 0;
    if (stockRestored > 0) {
      await Product.findOneAndUpdate(
        { _id: order.product, user: req.user._id },
        { $inc: { stock: stockRestored } }
      );
    }

    res.json({
      success: true,
      message:
        stockRestored > 0
          ? `Order ${order.orderNumber} deleted and ${stockRestored} pcs restored to inventory.`
          : `Order ${order.orderNumber} deleted from database.`,
      stockRestored,
    });
  } catch (error) {
    next(error);
  }
};
