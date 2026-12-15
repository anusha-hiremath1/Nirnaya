import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { computeLinearRegression } from './forecasting.js';

export const normalizeChannelFilter = (channel) => {
  if (!channel || channel === 'all') return null;
  const map = {
    amazon: 'Amazon',
    flipkart: 'Flipkart',
    meesho: 'Meesho',
    direct: 'Direct',
  };
  return map[String(channel).toLowerCase()] || null;
};

export const getDateRangeWindow = (dateRange = '30d', anchorDate = new Date()) => {
  const end = new Date(anchorDate);
  end.setHours(23, 59, 59, 999);
  const start = new Date(end);

  switch (dateRange) {
    case 'today':
      start.setHours(0, 0, 0, 0);
      break;
    case '7d':
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      break;
    case '90d':
      start.setDate(start.getDate() - 89);
      start.setHours(0, 0, 0, 0);
      break;
    case '30d':
    default:
      start.setDate(start.getDate() - 29);
      start.setHours(0, 0, 0, 0);
      break;
  }

  const durationMs = end.getTime() - start.getTime();
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - durationMs);

  return { start, end, prevStart, prevEnd };
};

/**
 * Compute dynamic product performance metrics from actual MongoDB Order records.
 */
export const getEnrichedProductsForUser = async (userId, { dateRange = '30d', channel = 'all' } = {}) => {
  const products = await Product.find({ user: userId }).sort({ createdAt: 1 }).lean();
  if (products.length === 0) return [];

  const { start, end } = getDateRangeWindow(dateRange);
  const channelValue = normalizeChannelFilter(channel);

  const matchStage = {
    user: new mongoose.Types.ObjectId(userId),
    status: { $ne: 'Cancelled' },
    orderDate: { $gte: start, $lte: end },
  };
  if (channelValue) {
    matchStage.channel = channelValue;
  }

  const daysInWindow = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  const midPoint = new Date(start.getTime() + (end.getTime() - start.getTime()) / 2);

  const orderAgg = await Order.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$product',
        totalOrders: { $sum: 1 },
        unitsSold: {
          $sum: {
            $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$quantity'],
          },
        },
        allUnits: { $sum: '$quantity' },
        revenue: {
          $sum: {
            $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$totalAmount'],
          },
        },
        cogs: {
          $sum: {
            $cond: [
              { $in: ['$status', ['Returned', 'RTO']] },
              0,
              { $multiply: ['$costPrice', '$quantity'] },
            ],
          },
        },
        shipping: {
          $sum: {
            $cond: [
              { $in: ['$status', ['Returned', 'RTO']] },
              { $multiply: ['$shippingCost', 1.6] },
              '$shippingCost',
            ],
          },
        },
        fees: {
          $sum: {
            $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$marketplaceFee'],
          },
        },
        returnedCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Returned'] }, 1, 0] },
        },
        rtoCount: {
          $sum: { $cond: [{ $eq: ['$status', 'RTO'] }, 1, 0] },
        },
        recentUnits: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $gte: ['$orderDate', midPoint] },
                  { $not: [{ $in: ['$status', ['Returned', 'RTO']] }] },
                ],
              },
              '$quantity',
              0,
            ],
          },
        },
        priorUnits: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $lt: ['$orderDate', midPoint] },
                  { $not: [{ $in: ['$status', ['Returned', 'RTO']] }] },
                ],
              },
              '$quantity',
              0,
            ],
          },
        },
      },
    },
  ]);

  const reasonAgg = await Order.aggregate([
    {
      $match: {
        ...matchStage,
        status: { $in: ['Returned', 'RTO'] },
        returnReason: { $ne: '' },
      },
    },
    {
      $group: {
        _id: { product: '$product', reason: '$returnReason' },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  const statsMap = new Map();
  for (const row of orderAgg) {
    statsMap.set(String(row._id), row);
  }

  const topReasonMap = new Map();
  for (const row of reasonAgg) {
    const pid = String(row._id.product);
    if (!topReasonMap.has(pid)) {
      topReasonMap.set(pid, row._id.reason);
    }
  }

  return products.map((p) => {
    const stat = statsMap.get(String(p._id));
    const totalOrders = stat ? stat.totalOrders : 0;
    const unitsSold = stat ? stat.unitsSold : 0;
    const revenue = stat ? Math.round(stat.revenue) : 0;
    const cogs = stat ? stat.cogs : 0;
    const shipping = stat ? stat.shipping : 0;
    const fees = stat ? stat.fees : 0;
    const profit = Math.round(revenue - cogs - shipping - fees);
    const profitMargin = revenue > 0 ? Number(((profit / revenue) * 100).toFixed(1)) : 0;
    const dailyVelocity = Number((unitsSold / daysInWindow).toFixed(2));
    const daysOfStockLeft = dailyVelocity > 0 ? Math.round(p.stock / dailyVelocity) : p.stock > 0 ? 999 : 0;
    const returnRate = totalOrders > 0 ? Number(((stat.returnedCount / totalOrders) * 100).toFixed(1)) : 0;
    const rtoRate = totalOrders > 0 ? Number(((stat.rtoCount / totalOrders) * 100).toFixed(1)) : 0;

    let demandTrend = 'steady';
    if (stat && stat.priorUnits > 0) {
      const growth = (stat.recentUnits - stat.priorUnits) / stat.priorUnits;
      if (growth > 0.12) demandTrend = 'up';
      else if (growth < -0.12) demandTrend = 'down';
    } else if (stat && stat.recentUnits >= 5 && stat.priorUnits === 0) {
      demandTrend = 'up';
    } else if (unitsSold === 0) {
      demandTrend = 'down';
    }

    let lifecycleStage = 'stable';
    if (unitsSold === 0) {
      lifecycleStage = 'dead';
    } else if (profit < 0 || demandTrend === 'down') {
      lifecycleStage = 'declining';
    } else if (demandTrend === 'up' && profitMargin >= 20) {
      lifecycleStage = 'growing';
    }

    return {
      id: String(p._id),
      sku: p.sku,
      name: p.name,
      nameHi: p.nameHi || p.name,
      nameKn: p.nameKn || p.name,
      category: p.category,
      description: p.description || '',
      basePrice: p.basePrice,
      sellingPrice: p.price,
      price: p.price,
      costPrice: p.costPrice,
      discountPercent: p.discountPercent,
      stockQuantity: p.stock,
      stock: p.stock,
      reorderLevel: p.reorderLevel,
      leadTimeDays: p.leadTimeDays || 4,
      dailyVelocity,
      daysOfStockLeft,
      monthlySales: unitsSold,
      totalOrders,
      revenue,
      profit,
      profitMargin,
      returnRate,
      rtoRate,
      lifecycleStage,
      primaryReturnReason: topReasonMap.get(String(p._id)) || p.primaryReturnReason || 'None',
      demandTrend,
      image: p.image || '',
      createdAt: p.createdAt,
    };
  });
};

/**
 * Compute full dashboard KPIs, expense breakdown, daily trend, and channel distribution
 * using MongoDB Aggregation Pipelines.
 */
export const getDashboardAnalytics = async (userId, { dateRange = '30d', channel = 'all' } = {}) => {
  const { start, end, prevStart, prevEnd } = getDateRangeWindow(dateRange);
  const channelValue = normalizeChannelFilter(channel);
  const userObjId = new mongoose.Types.ObjectId(userId);

  const baseMatch = {
    user: userObjId,
    status: { $ne: 'Cancelled' },
    orderDate: { $gte: start, $lte: end },
  };
  if (channelValue) baseMatch.channel = channelValue;

  const prevMatch = {
    user: userObjId,
    status: { $ne: 'Cancelled' },
    orderDate: { $gte: prevStart, $lte: prevEnd },
  };
  if (channelValue) prevMatch.channel = channelValue;

  const [currSummaryAgg, prevSummaryAgg, dailyTrendAgg, channelDistAgg, categoryDistAgg, returnReasonsAgg] =
    await Promise.all([
      Order.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalUnits: { $sum: '$quantity' },
            grossRevenue: {
              $sum: { $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$totalAmount'] },
            },
            productCost: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['Returned', 'RTO']] },
                  0,
                  { $multiply: ['$costPrice', '$quantity'] },
                ],
              },
            },
            forwardShipping: {
              $sum: {
                $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$shippingCost'],
              },
            },
            platformFee: {
              $sum: {
                $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$marketplaceFee'],
              },
            },
            returnsLoss: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['Returned', 'RTO']] },
                  { $multiply: ['$shippingCost', 1.6] },
                  0,
                ],
              },
            },
            returnedOrders: {
              $sum: { $cond: [{ $eq: ['$status', 'Returned'] }, 1, 0] },
            },
            rtoOrders: {
              $sum: { $cond: [{ $eq: ['$status', 'RTO'] }, 1, 0] },
            },
            codOrders: {
              $sum: { $cond: [{ $eq: ['$paymentMethod', 'COD'] }, 1, 0] },
            },
            codRtoOrders: {
              $sum: {
                $cond: [
                  { $and: [{ $eq: ['$paymentMethod', 'COD'] }, { $eq: ['$status', 'RTO'] }] },
                  1,
                  0,
                ],
              },
            },
            prepaidOrders: {
              $sum: { $cond: [{ $eq: ['$paymentMethod', 'Prepaid'] }, 1, 0] },
            },
            prepaidRtoOrders: {
              $sum: {
                $cond: [
                  { $and: [{ $eq: ['$paymentMethod', 'Prepaid'] }, { $eq: ['$status', 'RTO'] }] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
      Order.aggregate([
        { $match: prevMatch },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            grossRevenue: {
              $sum: { $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$totalAmount'] },
            },
          },
        },
      ]),
      Order.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$orderDate' } },
            sales: {
              $sum: { $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$totalAmount'] },
            },
            cogs: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['Returned', 'RTO']] },
                  0,
                  { $multiply: ['$costPrice', '$quantity'] },
                ],
              },
            },
            shipping: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['Returned', 'RTO']] },
                  { $multiply: ['$shippingCost', 1.6] },
                  '$shippingCost',
                ],
              },
            },
            fees: {
              $sum: {
                $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$marketplaceFee'],
              },
            },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: '$channel',
            orders: { $sum: 1 },
            revenue: {
              $sum: { $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$totalAmount'] },
            },
            rtoCount: { $sum: { $cond: [{ $eq: ['$status', 'RTO'] }, 1, 0] } },
            returnCount: { $sum: { $cond: [{ $eq: ['$status', 'Returned'] }, 1, 0] } },
          },
        },
        { $sort: { revenue: -1 } },
      ]),
      Order.aggregate([
        { $match: baseMatch },
        {
          $lookup: {
            from: 'products',
            localField: 'product',
            foreignField: '_id',
            as: 'prod',
          },
        },
        { $unwind: '$prod' },
        {
          $group: {
            _id: '$prod.category',
            amount: {
              $sum: { $cond: [{ $in: ['$status', ['Returned', 'RTO']] }, 0, '$totalAmount'] },
            },
            orders: { $sum: 1 },
          },
        },
        { $sort: { amount: -1 } },
      ]),
      Order.aggregate([
        {
          $match: {
            ...baseMatch,
            status: { $in: ['Returned', 'RTO'] },
            returnReason: { $ne: '' },
          },
        },
        {
          $group: {
            _id: '$returnReason',
            count: { $sum: 1 },
            impactRupees: { $sum: { $multiply: ['$shippingCost', 1.6] } },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

  const curr = currSummaryAgg[0] || {
    totalOrders: 0,
    totalUnits: 0,
    grossRevenue: 0,
    productCost: 0,
    forwardShipping: 0,
    platformFee: 0,
    returnsLoss: 0,
    returnedOrders: 0,
    rtoOrders: 0,
    codOrders: 0,
    codRtoOrders: 0,
    prepaidOrders: 0,
    prepaidRtoOrders: 0,
  };

  const prev = prevSummaryAgg[0] || { totalOrders: 0, grossRevenue: 0 };

  const totalSales = Math.round(curr.grossRevenue);
  const totalExpenses = Math.round(
    curr.productCost + curr.forwardShipping + curr.platformFee + curr.returnsLoss
  );
  const totalProfit = Math.round(totalSales - totalExpenses);
  const profitMargin = totalSales > 0 ? Number(((totalProfit / totalSales) * 100).toFixed(1)) : 0;
  const avgOrderValue = curr.totalOrders > 0 ? Math.round(totalSales / curr.totalOrders) : 0;
  const returnRate =
    curr.totalOrders > 0 ? Number(((curr.returnedOrders / curr.totalOrders) * 100).toFixed(1)) : 0;
  const rtoRate =
    curr.totalOrders > 0 ? Number(((curr.rtoOrders / curr.totalOrders) * 100).toFixed(1)) : 0;

  const salesGrowthPercent =
    prev.grossRevenue > 0
      ? Number((((totalSales - prev.grossRevenue) / prev.grossRevenue) * 100).toFixed(1))
      : 0;

  const enrichedProducts = await getEnrichedProductsForUser(userId, { dateRange, channel });
  const lowStockProducts = enrichedProducts.filter((p) => p.stockQuantity <= p.reorderLevel);

  const dailyTrend = dailyTrendAgg.map((d) => {
    const dt = new Date(`${d._id}T00:00:00Z`);
    const label = dt.toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' });
    const profit = Math.round(d.sales - d.cogs - d.shipping - d.fees);
    return {
      isoDate: d._id,
      date: label,
      sales: Math.round(d.sales),
      profit,
      orders: d.orders,
    };
  });

  const palette = ['#073F35', '#28B99B', '#0B5145', '#F18D78', '#F7C2AE', '#64748B'];
  const totalCatSales = categoryDistAgg.reduce((s, c) => s + c.amount, 0);
  const categoryDistribution = categoryDistAgg.map((c, idx) => ({
    name: c._id,
    amount: Math.round(c.amount),
    orders: c.orders,
    value: totalCatSales > 0 ? Math.round((c.amount / totalCatSales) * 100) : 0,
    color: palette[idx % palette.length],
  }));

  const channelDistribution = channelDistAgg.map((c) => ({
    channel: c._id,
    orders: c.orders,
    revenue: Math.round(c.revenue),
    sharePercent: totalSales > 0 ? Number(((c.revenue / totalSales) * 100).toFixed(1)) : 0,
    rtoRate: c.orders > 0 ? Number(((c.rtoCount / c.orders) * 100).toFixed(1)) : 0,
    returnRate: c.orders > 0 ? Number(((c.returnCount / c.orders) * 100).toFixed(1)) : 0,
  }));

  const reasonTranslations = {
    'Size / Fit Mismatch': {
      hi: 'साइज / नाप सही न बैठना',
      kn: 'ಅಳತೆ / ಸೈಜ್ ಸರಿಹೊಂದದಿರುವುದು',
      action: 'Add exact chest, shoulder and length measurements in cm on product listing',
    },
    'Quality or Fabric Expectation': {
      hi: 'कपड़े या सामान की गुणवत्ता',
      kn: 'ಬಟ್ಟೆಯ ಗುಣಮಟ್ಟ ನಿರೀಕ್ಷಿತ ಮಟ್ಟದಲ್ಲಿಲ್ಲ',
      action: 'Add close-up fabric texture video and GSM details in listing images',
    },
    'Color Shade Looks Different': {
      hi: 'असली रंग फोटो से अलग दिखना',
      kn: 'ನೈಜ ಬಣ್ಣ ಫೋಟೋಕ್ಕಿಂತ ಭಿನ್ನವಾಗಿದೆ',
      action: 'Shoot photographs under natural daylight without heavy studio filters',
    },
    'Incomplete Listing Details': {
      hi: 'अधूरी या गलत जानकारी',
      kn: 'ಉತ್ಪನ್ನ ವಿವರಣೆಯಲ್ಲಿ ಅಪೂರ್ಣ ಮಾಹಿತಿ',
      action: 'Clarify lining material, fit type, and wash care instructions',
    },
    'Courier Delivery Delay': {
      hi: 'डिलीवरी में जरूरत से ज्यादा देरी',
      kn: 'ಡೆಲಿವರಿ ವಿಪರೀತ ತಡವಾಗಿದೆ',
      action: 'Shift primary courier on remote lanes to express surface partners',
    },
  };

  const totalReasonCount = returnReasonsAgg.reduce((s, r) => s + r.count, 0);
  const returnReasons = returnReasonsAgg.map((r) => {
    const meta = reasonTranslations[r._id] || {
      hi: r._id,
      kn: r._id,
      action: 'Audit SKU feedback and update product listing guidelines',
    };
    return {
      reason: r._id,
      reasonHi: meta.hi,
      reasonKn: meta.kn,
      count: r.count,
      percentage: totalReasonCount > 0 ? Math.round((r.count / totalReasonCount) * 100) : 0,
      impactRupees: Math.round(r.impactRupees),
      action: meta.action,
    };
  });

  const codRtoRate = curr.codOrders > 0 ? Number(((curr.codRtoOrders / curr.codOrders) * 100).toFixed(1)) : 0;
  const prepaidRtoRate =
    curr.prepaidOrders > 0 ? Number(((curr.prepaidRtoOrders / curr.prepaidOrders) * 100).toFixed(1)) : 0;

  return {
    kpis: {
      totalSales,
      totalOrders: curr.totalOrders,
      totalUnits: curr.totalUnits,
      totalProducts: enrichedProducts.length,
      totalExpenses,
      totalProfit,
      profitMargin,
      avgOrderValue,
      salesGrowthPercent,
      lowStockCount: lowStockProducts.length,
      returnRate,
      returnedOrders: curr.returnedOrders,
      rtoRate,
      rtoOrders: curr.rtoOrders,
      reverseLogisticsLoss: Math.round(curr.returnsLoss),
      codRtoRate,
      prepaidRtoRate,
    },
    expenseBreakdown: {
      productCost: Math.round(curr.productCost),
      shippingCost: Math.round(curr.forwardShipping),
      platformFee: Math.round(curr.platformFee),
      returnsLoss: Math.round(curr.returnsLoss),
    },
    dailyTrend,
    categoryDistribution,
    channelDistribution,
    returnReasons,
    products: enrichedProducts,
  };
};

/**
 * Generate real data-driven recommendations directly from database aggregations.
 */
export const buildDatabaseRecommendations = async (userId, { channel = 'all' } = {}) => {
  const analytics = await getDashboardAnalytics(userId, { dateRange: '30d', channel });
  const { products, channelDistribution, kpis } = analytics;
  const recommendations = [];

  // 1. Urgent Stockout Warnings
  const lowStock = products
    .filter((p) => p.dailyVelocity > 0 && (p.daysOfStockLeft <= 10 || p.stockQuantity <= p.reorderLevel))
    .sort((a, b) => a.daysOfStockLeft - b.daysOfStockLeft);

  for (const p of lowStock.slice(0, 2)) {
    const reorderQty = Math.max(p.reorderLevel * 2, Math.ceil(p.dailyVelocity * 21) - p.stockQuantity);
    const protectedRevenue = Math.round(reorderQty * p.sellingPrice * 0.7);
    recommendations.push({
      actionKey: `stock-${p.sku}`,
      category: 'stock',
      priority: p.daysOfStockLeft <= 5 ? 'urgent' : 'important',
      relatedSku: p.sku,
      relatedProductName: p.name,
      title: `Order ${reorderQty} pieces of ${p.name}`,
      titleHi: `${p.nameHi} के ${reorderQty} पीस तुरंत आर्डर करें`,
      titleKn: `${p.nameKn} ನ ${reorderQty} ಪೀಸ್‌ಗಳನ್ನು ಆರ್ಡರ್ ಮಾಡಿ`,
      description: `Only ${p.stockQuantity} pieces remain in stock. At ${p.dailyVelocity} pcs/day sales speed, inventory hits zero in ${p.daysOfStockLeft} days.`,
      descriptionHi: `गोदाम में सिर्फ ${p.stockQuantity} पीस बचे हैं। ${p.dailyVelocity} पीस/दिन गति से स्टॉक ${p.daysOfStockLeft} दिनों में खत्म हो जाएगा।`,
      descriptionKn: `ಗೋದಾಮಿನಲ್ಲಿ ಕೇವಲ ${p.stockQuantity} ಪೀಸ್ ಉಳಿದಿವೆ. ದಿನಕ್ಕೆ ${p.dailyVelocity} ವೇಗದಲ್ಲಿ ${p.daysOfStockLeft} ದಿನಗಳಲ್ಲಿ ಖಾಲಿಯಾಗುತ್ತದೆ.`,
      reason: `Projected 30-day demand exceeds current stock. Avoid losing ~₹${protectedRevenue.toLocaleString('en-IN')} in sales.`,
      reasonHi: `मांग के अनुसार लगभग ₹${protectedRevenue.toLocaleString('en-IN')} की बिक्री के नुकसान से बचें।`,
      reasonKn: `ಸುಮಾರು ₹${protectedRevenue.toLocaleString('en-IN')} ಮಾರಾಟ ನಷ್ಟವನ್ನು ತಪ್ಪಿಸಿ.`,
      expectedBenefit: `+₹${protectedRevenue.toLocaleString('en-IN')} protected sales`,
      expectedBenefitHi: `+₹${protectedRevenue.toLocaleString('en-IN')} की सुरक्षित बिक्री`,
      expectedBenefitKn: `+₹${protectedRevenue.toLocaleString('en-IN')} ಮಾರಾಟ ರಕ್ಷಣೆ`,
      evidence: [
        { label: 'Current Stock', value: `${p.stockQuantity} pcs` },
        { label: 'Daily Velocity', value: `${p.dailyVelocity} pcs/day` },
        { label: 'Days to Zero', value: `${p.daysOfStockLeft} days` },
        { label: 'Protected Revenue', value: `₹${protectedRevenue.toLocaleString('en-IN')}` },
      ],
      whyDidItHappen: `${p.name} sold ${p.monthlySales} units in the last 30 days (${p.dailyVelocity} pcs/day), depleting stock down to ${p.stockQuantity} pieces.`,
      whatWillHappenNext: `Without replenishment, stock hits 0 in ${p.daysOfStockLeft} days, putting ~₹${protectedRevenue.toLocaleString('en-IN')} in sales at risk.`,
      whatShouldIDo: `Create a purchase order for ${reorderQty} units immediately to maintain a 21-day buffer.`,
    });
  }

  // 2. Loss-making / Low-margin Discounts
  const lossProducts = products.filter((p) => p.profit < 0 || (p.totalOrders > 0 && p.profitMargin < 12));
  for (const p of lossProducts.slice(0, 2)) {
    const breakEven = Math.ceil((p.costPrice + 90) / 0.88);
    const recommendedPrice = Math.max(breakEven + 50, Math.round(p.basePrice * 0.75));
    const recommendedDiscount =
      p.basePrice > 0 ? Math.max(0, Math.round(((p.basePrice - recommendedPrice) / p.basePrice) * 100)) : 0;
    const perUnitDiff = p.totalOrders > 0 ? Math.round(p.profit / p.totalOrders) : 0;
    const estMonthlyRecovery = Math.abs(p.profit) + Math.round(p.monthlySales * 55);

    recommendations.push({
      actionKey: `discount-${p.sku}`,
      category: 'discount',
      priority: p.profit < 0 ? 'urgent' : 'important',
      relatedSku: p.sku,
      relatedProductName: p.name,
      title: `Reduce ${p.discountPercent}% discount on ${p.name}`,
      titleHi: `${p.nameHi} पर ${p.discountPercent}% की छूट घटाएं`,
      titleKn: `${p.nameKn} ಮೇಲಿನ ${p.discountPercent}% ರಿಯಾಯಿತಿ ಕಡಿಮೆ ಮಾಡಿ`,
      description: `Selling at ₹${p.sellingPrice} vs cost ₹${p.costPrice} yields ${p.profitMargin}% margin (${p.profit < 0 ? `net loss ₹${Math.abs(p.profit).toLocaleString('en-IN')}` : `low profit ₹${p.profit.toLocaleString('en-IN')}`}).`,
      descriptionHi: `₹${p.costPrice} लागत पर ₹${p.sellingPrice} में बेचने से ${p.profitMargin}% मार्जिन मिल रहा है।`,
      descriptionKn: `₹${p.costPrice} ವೆಚ್ಚಕ್ಕೆ ₹${p.sellingPrice} ರಲ್ಲಿ ಮಾರಾಟ ಮಾಡುವುದರಿಂದ ${p.profitMargin}% ಮಾರ್ಜಿನ್ ಬರುತ್ತಿದೆ.`,
      reason: `Shipping + marketplace commissions leave break-even at ₹${breakEven}. Moving discount to ${recommendedDiscount}% (₹${recommendedPrice}) restores healthy unit profit.`,
      reasonHi: `कूरियर और कमीशन के बाद ब्रेक-ईवन ₹${breakEven} है। छूट ${recommendedDiscount}% (₹${recommendedPrice}) करने से मुनाफा बचेगा।`,
      reasonKn: `ಕೊರಿಯರ್ ಮತ್ತು ಕಮಿಷನ್ ನಂತರ ಬ್ರೇಕ್-ಈವನ್ ₹${breakEven} ಆಗಿದೆ. ರಿಯಾಯಿತಿಯನ್ನು ${recommendedDiscount}% ಕ್ಕೆ ಇಳಿಸಿ.`,
      expectedBenefit: `+₹${estMonthlyRecovery.toLocaleString('en-IN')} monthly profit`,
      expectedBenefitHi: `+₹${estMonthlyRecovery.toLocaleString('en-IN')} मासिक मुनाफा`,
      expectedBenefitKn: `+₹${estMonthlyRecovery.toLocaleString('en-IN')} ಮಾಸಿಕ ಲಾಭ`,
      evidence: [
        { label: 'Selling Price', value: `₹${p.sellingPrice}` },
        { label: 'Break-Even Price', value: `₹${breakEven}` },
        { label: 'Profit / Order', value: `${perUnitDiff >= 0 ? '₹' : '-₹'}${Math.abs(perUnitDiff)}` },
        { label: 'Return Rate', value: `${p.returnRate}%` },
      ],
      whyDidItHappen: `A ${p.discountPercent}% discount lowered the selling price to ₹${p.sellingPrice}, while courier fees, marketplace commissions, and ${p.returnRate}% returns compressed net margin to ${p.profitMargin}%.`,
      whatWillHappenNext: `Continuing at ₹${p.sellingPrice} will erode ₹${Math.abs(p.profit).toLocaleString('en-IN')} per cycle.`,
      whatShouldIDo: `Adjust discount from ${p.discountPercent}% to ${recommendedDiscount}% (₹${recommendedPrice}) to turn every unit profitable.`,
    });
  }

  // 3. High Return Rate Products
  const highReturnProducts = products
    .filter((p) => p.totalOrders >= 5 && p.returnRate >= 14)
    .sort((a, b) => b.returnRate - a.returnRate);

  for (const p of highReturnProducts.slice(0, 1)) {
    const estSavings = Math.round(p.totalOrders * (p.returnRate / 100) * 140 * 0.45);
    recommendations.push({
      actionKey: `return-${p.sku}`,
      category: 'return',
      priority: 'important',
      relatedSku: p.sku,
      relatedProductName: p.name,
      title: `Fix return driver (${p.primaryReturnReason}) for ${p.name}`,
      titleHi: `${p.nameHi} की वापसी (${p.returnRate}%) कम करने के लिए लिस्टिंग सुधारें`,
      titleKn: `${p.nameKn} ರಿಟರ್ನ್ (${p.returnRate}%) ತಗ್ಗಿಸಲು ವಿವರಣೆ ಸರಿಪಡಿಸಿ`,
      description: `This SKU has a ${p.returnRate}% customer return rate, driven primarily by "${p.primaryReturnReason}".`,
      descriptionHi: `इस सामान की वापसी दर ${p.returnRate}% है, मुख्य कारण: ${p.primaryReturnReason}।`,
      descriptionKn: `ಈ ಉತ್ಪನ್ನದ ರಿಟರ್ನ್ ದರ ${p.returnRate}% ಆಗಿದ್ದು, ಮುಖ್ಯ ಕಾರಣ: ${p.primaryReturnReason}.`,
      reason: `Updating size & fabric guidance on the marketplace listing can cut avoidable returns by ~45%.`,
      reasonHi: `सही माप और जानकारी जोड़ने से वापसी में लगभग ४५% कमी आ सकती है।`,
      reasonKn: `ನಿಖರ ಅಳತೆ ಮತ್ತು ಮಾಹಿತಿ ಸೇರಿಸುವುದರಿಂದ ರಿಟರ್ನ್ಸ್ ೪೫% ಕಡಿಮೆಯಾಗುತ್ತದೆ.`,
      expectedBenefit: `Save ₹${estSavings.toLocaleString('en-IN')} logistics cost`,
      expectedBenefitHi: `₹${estSavings.toLocaleString('en-IN')} कूरियर बचत`,
      expectedBenefitKn: `₹${estSavings.toLocaleString('en-IN')} ಕೊರಿಯರ್ ಉಳಿತಾಯ`,
      evidence: [
        { label: 'Return Rate', value: `${p.returnRate}%` },
        { label: 'Total Orders', value: `${p.totalOrders}` },
        { label: 'Primary Cause', value: p.primaryReturnReason },
        { label: 'Est. Savings', value: `₹${estSavings.toLocaleString('en-IN')}` },
      ],
      whyDidItHappen: `Customers returned ${p.returnRate}% of orders on ${p.sku}, mostly citing "${p.primaryReturnReason}".`,
      whatWillHappenNext: `Unresolved listing mismatches keep reverse shipping waste elevated across future orders.`,
      whatShouldIDo: `Add clear sizing/material notes in bullet points and product images for ${p.sku}.`,
    });
  }

  // 4. Dead Stock Clearance
  const deadProducts = products.filter((p) => p.lifecycleStage === 'dead' && p.stockQuantity > 0);
  for (const p of deadProducts.slice(0, 1)) {
    const lockedCapital = Math.round(p.stockQuantity * p.costPrice);
    recommendations.push({
      actionKey: `dead-${p.sku}`,
      category: 'marketing',
      priority: 'normal',
      relatedSku: p.sku,
      relatedProductName: p.name,
      title: `Liquidate dead stock for ${p.name}`,
      titleHi: `${p.nameHi} के रुके स्टॉक को क्लीयरेंस ऑफर से निकालें`,
      titleKn: `${p.nameKn} ನಿಂತಿರುವ ಸ್ಟಾಕ್ ಅನ್ನು ಕ್ಲಿಯರೆನ್ಸ್ ಆಫರ್ ಮೂಲಕ ಬಿಡುಗಡೆ ಮಾಡಿ`,
      description: `${p.stockQuantity} units recorded 0 sales in this window, locking ₹${lockedCapital.toLocaleString('en-IN')} in capital.`,
      descriptionHi: `${p.stockQuantity} पीस बिना बिके रखे हैं, जिससे ₹${lockedCapital.toLocaleString('en-IN')} की पूंजी फंसी है।`,
      descriptionKn: `${p.stockQuantity} ಪೀಸ್ ಮಾರಾಟವಾಗದೆ ₹${lockedCapital.toLocaleString('en-IN')} ಬಂಡವಾಳ ಸಿಲುಕಿದೆ.`,
      reason: `Bundle with top-selling items or run a 20% clearance combo to unlock working capital.`,
      reasonHi: `तेज बिकने वाले सामान के साथ बंडल ऑफर देकर फंसी पूंजी वापस पाएं।`,
      reasonKn: `ಹೆಚ್ಚು ಮಾರಾಟವಾಗುವ ವಸ್ತುಗಳೊಂದಿಗೆ ಕಾಂಬೊ ಆಫರ್ ನೀಡಿ ಬಂಡವಾಳ ಬಿಡುಗಡೆ ಮಾಡಿ.`,
      expectedBenefit: `Unlock ₹${lockedCapital.toLocaleString('en-IN')} capital`,
      expectedBenefitHi: `₹${lockedCapital.toLocaleString('en-IN')} पूंजी मुक्त होगी`,
      expectedBenefitKn: `₹${lockedCapital.toLocaleString('en-IN')} ಬಂಡವಾಳ ಬಿಡುಗಡೆ`,
      evidence: [
        { label: 'Unsold Stock', value: `${p.stockQuantity} pcs` },
        { label: 'Recent Sales', value: '0 pcs' },
        { label: 'Locked Capital', value: `₹${lockedCapital.toLocaleString('en-IN')}` },
        { label: 'Margin', value: `${p.profitMargin}%` },
      ],
      whyDidItHappen: `${p.name} recorded zero units sold over the selected period while holding ${p.stockQuantity} pieces in inventory.`,
      whatWillHappenNext: `₹${lockedCapital.toLocaleString('en-IN')} remains tied up in slow inventory instead of funding high-velocity SKUs.`,
      whatShouldIDo: `Run a 20% clearance bundle with fast-moving products to recover working capital.`,
    });
  }

  // 5. Channel Performance Insight
  if (channelDistribution.length >= 2) {
    const topChannel = channelDistribution[0];
    const highestRtoChannel = [...channelDistribution].sort((a, b) => b.rtoRate - a.rtoRate)[0];
    if (highestRtoChannel && highestRtoChannel.rtoRate >= 5) {
      recommendations.push({
        actionKey: `channel-rto-${highestRtoChannel.channel}`,
        category: 'return',
        priority: 'important',
        relatedSku: highestRtoChannel.channel.toUpperCase(),
        relatedProductName: `${highestRtoChannel.channel} COD Verification`,
        title: `Enable COD WhatsApp verification on ${highestRtoChannel.channel}`,
        titleHi: `${highestRtoChannel.channel} के COD आर्डर पर WhatsApp पुष्टि चालू करें`,
        titleKn: `${highestRtoChannel.channel} COD ಆರ್ಡರ್‌ಗಳಿಗೆ WhatsApp ಪರಿಶೀಲನೆ ಸಕ್ರಿಯಗೊಳಿಸಿ`,
        description: `${topChannel.channel} drives ${topChannel.sharePercent}% of revenue, while ${highestRtoChannel.channel} shows a ${highestRtoChannel.rtoRate}% RTO rate (overall COD RTO: ${kpis.codRtoRate}% vs Prepaid: ${kpis.prepaidRtoRate}%).`,
        descriptionHi: `${highestRtoChannel.channel} पर ${highestRtoChannel.rtoRate}% RTO दर देखी गई है।`,
        descriptionKn: `${highestRtoChannel.channel} ಚಾನೆಲ್‌ನಲ್ಲಿ ${highestRtoChannel.rtoRate}% RTO ದರ ಕಂಡುಬಂದಿದೆ.`,
        reason: `Pre-dispatch confirmation on high-risk COD orders reduces wasted forward + reverse freight.`,
        reasonHi: `भेजने से पहले ग्राहक पुष्टि लेने से दोहरे कूरियर खर्च से बचाव होता है।`,
        reasonKn: `ರವಾನೆಗೂ ಮುನ್ನ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳುವುದರಿಂದ ಅನಗತ್ಯ ಕೊರಿಯರ್ ವೆಚ್ಚ ಉಳಿಯುತ್ತದೆ.`,
        expectedBenefit: `Cut RTO loss by ~35%`,
        expectedBenefitHi: `RTO नुकसान में ~३५% कमी`,
        expectedBenefitKn: `RTO ನಷ್ಟದಲ್ಲಿ ~೩೫% ಕಡಿತ`,
        evidence: [
          { label: 'Top Channel', value: `${topChannel.channel} (${topChannel.sharePercent}%)` },
          { label: `${highestRtoChannel.channel} RTO`, value: `${highestRtoChannel.rtoRate}%` },
          { label: 'COD RTO Rate', value: `${kpis.codRtoRate}%` },
          { label: 'Prepaid RTO', value: `${kpis.prepaidRtoRate}%` },
        ],
        whyDidItHappen: `Cash-on-Delivery orders on ${highestRtoChannel.channel} experienced ${highestRtoChannel.rtoRate}% non-delivery returns.`,
        whatWillHappenNext: `Unverified COD dispatches will continue incurring two-way courier penalties.`,
        whatShouldIDo: `Send automated WhatsApp OTP confirmation before dispatching high-risk COD orders.`,
      });
    }
  }

  return recommendations;
};

/**
 * Predict per-product demand for 7, 15, or 30 days using OLS slope + weighted velocity.
 */
export const computeProductDemandPredictions = async (userId, { horizonDays = 30, channel = 'all' } = {}) => {
  const horizon = [7, 15, 30].includes(Number(horizonDays)) ? Number(horizonDays) : 30;
  const products = await Product.find({ user: userId }).lean();
  if (products.length === 0) return [];

  const now = new Date();
  const lookbackStart = new Date(now);
  lookbackStart.setDate(lookbackStart.getDate() - 59);
  lookbackStart.setHours(0, 0, 0, 0);

  const channelValue = normalizeChannelFilter(channel);
  const match = {
    user: new mongoose.Types.ObjectId(userId),
    status: { $nin: ['Cancelled', 'Returned', 'RTO'] },
    orderDate: { $gte: lookbackStart, $lte: now },
  };
  if (channelValue) match.channel = channelValue;

  const dailyByProd = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          product: '$product',
          day: { $dateToString: { format: '%Y-%m-%d', date: '$orderDate' } },
        },
        units: { $sum: '$quantity' },
      },
    },
  ]);

  const prodDayMap = new Map();
  for (const row of dailyByProd) {
    const pid = String(row._id.product);
    if (!prodDayMap.has(pid)) prodDayMap.set(pid, new Map());
    prodDayMap.get(pid).set(row._id.day, row.units);
  }

  const DAY_MS = 24 * 60 * 60 * 1000;
  const dayKeys = [];
  for (let i = 59; i >= 0; i--) {
    const dt = new Date(now.getTime() - i * DAY_MS);
    dayKeys.push(dt.toISOString().split('T')[0]);
  }

  return products.map((p) => {
    const dayMap = prodDayMap.get(String(p._id)) || new Map();
    const series = dayKeys.map((k) => dayMap.get(k) || 0);
    const total60 = series.reduce((s, v) => s + v, 0);
    const recent15 = series.slice(-15).reduce((s, v) => s + v, 0);
    const prior15 = series.slice(-30, -15).reduce((s, v) => s + v, 0);

    const recentDaily = recent15 / 15;
    const priorDaily = prior15 / 15;
    const avg60Daily = total60 / 60;
    const reg = computeLinearRegression(series.slice(-30));

    // Weighted daily velocity: 55% recent 15d, 25% 60d mean, 20% regression end-point
    const regEnd = Math.max(0, reg.intercept + reg.slope * 29);
    const dailyVelocity = Math.max(0, 0.55 * recentDaily + 0.25 * avg60Daily + 0.2 * regEnd);
    const growthPercent =
      priorDaily > 0
        ? Number((((recentDaily - priorDaily) / priorDaily) * 100).toFixed(1))
        : recentDaily > 0
        ? 25
        : 0;

    // Project future horizon using damped slope
    let predictedUnits = 0;
    for (let h = 1; h <= horizon; h++) {
      const dampedSlope = reg.slope * Math.pow(0.95, h);
      predictedUnits += Math.max(0, dailyVelocity + dampedSlope * h * 0.4);
    }
    predictedUnits = Math.round(predictedUnits);

    const trend =
      total60 === 0
        ? 'declining'
        : growthPercent > 10 || reg.slope > 0.02
        ? 'increasing'
        : growthPercent < -10 || reg.slope < -0.02
        ? 'declining'
        : 'steady';

    const daysOfStockLeft =
      dailyVelocity > 0.01 ? Math.round(p.stock / dailyVelocity) : p.stock > 0 ? 999 : 0;

    let stockoutRisk = 'low';
    if (dailyVelocity > 0.05 && (daysOfStockLeft <= 7 || p.stock <= p.reorderLevel)) {
      stockoutRisk = 'high';
    } else if (dailyVelocity > 0.05 && (daysOfStockLeft <= 15 || p.stock < predictedUnits)) {
      stockoutRisk = 'medium';
    }

    const recommendedStock = Math.ceil(predictedUnits * 1.15);
    const recommendedReorderQty = Math.max(0, recommendedStock - p.stock);

    // Confidence based on active sales days in last 30 days
    const activeDays = series.slice(-30).filter((v) => v > 0).length;
    const confidence =
      activeDays >= 18 ? 'High' : activeDays >= 8 ? 'Medium' : 'Low (sparse history)';

    return {
      productId: String(p._id),
      sku: p.sku,
      name: p.name,
      nameHi: p.nameHi || p.name,
      nameKn: p.nameKn || p.name,
      category: p.category,
      currentStock: p.stock,
      reorderLevel: p.reorderLevel,
      dailyVelocity: Number(dailyVelocity.toFixed(2)),
      daysOfStockLeft,
      recent15Units: recent15,
      prior15Units: prior15,
      growthPercent,
      trend,
      predictedUnits,
      predictedRevenue: Math.round(predictedUnits * p.price),
      recommendedStock,
      recommendedReorderQty,
      stockoutRisk,
      confidence,
      sufficientData: total60 >= 5,
    };
  });
};
