import mongoose from 'mongoose';
import { Order } from '../models/Order.js';
import { generateSalesForecast } from '../utils/forecasting.js';
import {
  normalizeChannelFilter,
  computeProductDemandPredictions,
  getDashboardAnalytics,
  buildDatabaseRecommendations,
} from '../utils/analyticsService.js';

export const getSalesPredictions = async (req, res, next) => {
  try {
    const horizon = Number(req.query.horizon) || 30;
    const channelValue = normalizeChannelFilter(req.query.channel);

    const match = {
      user: req.user._id,
      status: { $ne: 'Cancelled' },
    };
    if (channelValue) match.channel = channelValue;

    const orders = await Order.find(match).sort({ orderDate: 1 }).lean();
    const result = generateSalesForecast(orders, horizon);

    res.json({
      success: true,
      channel: req.query.channel || 'all',
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getDemandPredictions = async (req, res, next) => {
  try {
    const horizon = [7, 15, 30].includes(Number(req.query.horizon)) ? Number(req.query.horizon) : 30;
    const channel = req.query.channel || 'all';

    const products = await computeProductDemandPredictions(req.user._id, {
      horizonDays: horizon,
      channel,
    });

    const rising = products
      .filter((p) => p.trend === 'increasing')
      .sort((a, b) => b.growthPercent - a.growthPercent);
    const declining = products
      .filter((p) => p.trend === 'declining')
      .sort((a, b) => a.growthPercent - b.growthPercent);
    const stockoutWarnings = products
      .filter((p) => p.stockoutRisk === 'high' || p.stockoutRisk === 'medium')
      .sort((a, b) => a.daysOfStockLeft - b.daysOfStockLeft);

    res.json({
      success: true,
      horizonDays: horizon,
      insufficientData: products.length === 0 || products.every((p) => !p.sufficientData),
      methodology:
        'Weighted Moving Velocity (55% recent 15d + 25% 60d mean + 20% OLS linear trend) with 15% safety stock buffer',
      summary: {
        totalProducts: products.length,
        risingCount: rising.length,
        decliningCount: declining.length,
        highStockoutRiskCount: products.filter((p) => p.stockoutRisk === 'high').length,
        totalPredictedUnits: products.reduce((s, p) => s + p.predictedUnits, 0),
        totalPredictedRevenue: products.reduce((s, p) => s + p.predictedRevenue, 0),
      },
      products,
      rising,
      declining,
      stockoutWarnings,
    });
  } catch (error) {
    next(error);
  }
};

export const getReturnPredictions = async (req, res, next) => {
  try {
    const channelValue = normalizeChannelFilter(req.query.channel);
    const userObjId = new mongoose.Types.ObjectId(req.user._id);

    const baseMatch = { user: userObjId, status: { $ne: 'Cancelled' } };
    if (channelValue) baseMatch.channel = channelValue;

    const [skuRates, channelRates, pincodeRates, paymentRates, totalHistorical] = await Promise.all([
      Order.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: '$product',
            total: { $sum: 1 },
            returns: { $sum: { $cond: [{ $eq: ['$status', 'Returned'] }, 1, 0] } },
            rtos: { $sum: { $cond: [{ $eq: ['$status', 'RTO'] }, 1, 0] } },
          },
        },
      ]),
      Order.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: '$channel',
            total: { $sum: 1 },
            returns: { $sum: { $cond: [{ $eq: ['$status', 'Returned'] }, 1, 0] } },
            rtos: { $sum: { $cond: [{ $eq: ['$status', 'RTO'] }, 1, 0] } },
          },
        },
      ]),
      Order.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: '$customerPincode',
            total: { $sum: 1 },
            rtos: { $sum: { $cond: [{ $eq: ['$status', 'RTO'] }, 1, 0] } },
          },
        },
      ]),
      Order.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: '$paymentMethod',
            total: { $sum: 1 },
            rtos: { $sum: { $cond: [{ $eq: ['$status', 'RTO'] }, 1, 0] } },
          },
        },
      ]),
      Order.countDocuments(baseMatch),
    ]);

    const sufficientData = totalHistorical >= 10;

    const skuRiskMap = new Map();
    for (const r of skuRates) {
      const rate = r.total > 0 ? ((r.returns + r.rtos) / r.total) * 100 : 0;
      skuRiskMap.set(String(r._id), { total: r.total, rate: Number(rate.toFixed(1)) });
    }

    const pinRiskMap = new Map();
    for (const p of pincodeRates) {
      const rtoRate = p.total > 0 ? (p.rtos / p.total) * 100 : 0;
      pinRiskMap.set(p._id, { total: p.total, rtoRate: Number(rtoRate.toFixed(1)) });
    }

    const codStats = paymentRates.find((p) => p._id === 'COD');
    const prepaidStats = paymentRates.find((p) => p._id === 'Prepaid');
    const codRtoRate = codStats && codStats.total > 0 ? (codStats.rtos / codStats.total) * 100 : 0;
    const prepaidRtoRate =
      prepaidStats && prepaidStats.total > 0 ? (prepaidStats.rtos / prepaidStats.total) * 100 : 0;

    // Evaluate active / recent orders for dispatch risk queue
    const queueOrders = await Order.find({
      ...baseMatch,
      status: { $in: ['Pending', 'Confirmed', 'Dispatched'] },
    })
      .populate('product', 'name sku primaryReturnReason')
      .sort({ orderDate: -1 })
      .limit(40)
      .lean();

    // If no active dispatch orders exist, evaluate most recent 15 orders
    const targetOrders =
      queueOrders.length > 0
        ? queueOrders
        : await Order.find(baseMatch)
            .populate('product', 'name sku primaryReturnReason')
            .sort({ orderDate: -1 })
            .limit(15)
            .lean();

    const scoredOrders = targetOrders.map((ord) => {
      const skuInfo = skuRiskMap.get(String(ord.product?._id)) || { total: 0, rate: 0 };
      const pinInfo = pinRiskMap.get(ord.customerPincode) || { total: 0, rtoRate: 0 };

      let score = 10;
      const factors = [];

      if (ord.paymentMethod === 'COD') {
        const codBoost = codRtoRate > 8 ? 32 : 24;
        score += codBoost;
        factors.push(`COD payment (${codRtoRate.toFixed(1)}% historical COD RTO rate)`);
      } else {
        factors.push(`Prepaid order (${prepaidRtoRate.toFixed(1)}% historical prepaid RTO rate)`);
      }

      if (skuInfo.total >= 3 && skuInfo.rate >= 10) {
        const skuBoost = Math.min(35, Math.round(skuInfo.rate * 1.4));
        score += skuBoost;
        factors.push(`SKU historical return/RTO rate is ${skuInfo.rate}% across ${skuInfo.total} orders`);
      }

      if (pinInfo.total >= 2 && pinInfo.rtoRate >= 8) {
        const pinBoost = Math.min(25, Math.round(pinInfo.rtoRate * 1.1));
        score += pinBoost;
        factors.push(`Pincode ${ord.customerPincode} has ${pinInfo.rtoRate}% RTO history`);
      }

      if (!ord.isRepeatCustomer && ord.paymentMethod === 'COD') {
        score += 10;
        factors.push('First-time COD buyer without prior verified delivery');
      } else if (ord.isRepeatCustomer) {
        score -= 8;
        factors.push('Verified repeat customer');
      }

      if (ord.whatsappVerified) {
        score -= 12;
      }

      score = Math.max(5, Math.min(98, Math.round(score)));
      const riskLevel = score >= 65 ? 'high' : score >= 35 ? 'medium' : 'low';

      return {
        id: String(ord._id),
        orderId: ord.orderNumber,
        customerName: ord.customerName,
        city: `${ord.customerCity} (Pincode: ${ord.customerPincode})`,
        sku: ord.product?.sku || '',
        productName: ord.product?.name || '',
        channel: ord.channel,
        amount: ord.totalAmount,
        paymentMethod: ord.paymentMethod,
        status: ord.whatsappVerified ? 'Verified via WhatsApp OTP' : ord.status,
        rawStatus: ord.status,
        whatsappVerified: ord.whatsappVerified,
        riskScore: score,
        riskLevel,
        reason: factors.join(' • '),
        contributingFactors: factors,
      };
    });

    const analytics = await getDashboardAnalytics(req.user._id, {
      dateRange: '30d',
      channel: req.query.channel || 'all',
    });

    res.json({
      success: true,
      sufficientData,
      totalHistoricalOrders: totalHistorical,
      note: sufficientData
        ? 'Risk scores calibrated from historical order outcomes by SKU, payment method, and pincode.'
        : 'Historical dataset has fewer than 10 orders; treat risk estimates as preliminary.',
      kpis: {
        returnRate: analytics.kpis.returnRate,
        returnedOrders: analytics.kpis.returnedOrders,
        rtoRate: analytics.kpis.rtoRate,
        rtoOrders: analytics.kpis.rtoOrders,
        totalOrders: analytics.kpis.totalOrders,
        reverseLogisticsLoss: analytics.kpis.reverseLogisticsLoss,
        codRtoRate: analytics.kpis.codRtoRate,
        prepaidRtoRate: analytics.kpis.prepaidRtoRate,
      },
      channelRiskBreakdown: channelRates.map((c) => ({
        channel: c._id,
        totalOrders: c.total,
        returnRate: c.total > 0 ? Number(((c.returns / c.total) * 100).toFixed(1)) : 0,
        rtoRate: c.total > 0 ? Number(((c.rtos / c.total) * 100).toFixed(1)) : 0,
      })),
      riskOrders: scoredOrders,
      returnReasons: analytics.returnReasons,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductPerformancePredictions = async (req, res, next) => {
  try {
    const channel = req.query.channel || 'all';
    const [analytics, demand] = await Promise.all([
      getDashboardAnalytics(req.user._id, { dateRange: '30d', channel }),
      computeProductDemandPredictions(req.user._id, { horizonDays: 30, channel }),
    ]);

    const demandMap = new Map(demand.map((d) => [d.productId, d]));

    const evaluated = analytics.products.map((p) => {
      const d = demandMap.get(p.id);
      const score = Math.round(
        Math.min(40, p.profitMargin * 0.6) +
          Math.min(35, (d?.dailyVelocity || 0) * 8) +
          (d?.growthPercent ? Math.max(-15, Math.min(25, d.growthPercent * 0.4)) : 0)
      );

      let classification = 'stable';
      let recommendation = 'Maintain current pricing and inventory cadence.';

      if (p.profit < 0 || (p.totalOrders > 0 && p.profitMargin < 10)) {
        classification = 'pricing_adjustment';
        recommendation = `Margin is ${p.profitMargin}%. Reduce discount from ${p.discountPercent}% to restore unit profitability.`;
      } else if (p.lifecycleStage === 'dead' || d?.trend === 'declining') {
        classification = 'underperforming';
        recommendation =
          p.monthlySales === 0
            ? 'Zero recent sales. Bundle with top sellers or run a clearance promotion.'
            : `Velocity dipped ${d?.growthPercent || 0}%. Refresh listing photos or run targeted promo.`;
      } else if (score >= 45 || d?.trend === 'increasing') {
        classification = 'best_seller_candidate';
        recommendation = `Strong growth (${d?.growthPercent || 0}%) and ${p.profitMargin}% net margin. Keep ${d?.recommendedStock || 30} units in stock.`;
      }

      return {
        ...p,
        performanceScore: Math.max(0, Math.min(100, score)),
        predictedNext30Units: d?.predictedUnits || 0,
        growthPercent: d?.growthPercent || 0,
        classification,
        recommendation,
      };
    });

    res.json({
      success: true,
      bestSellingCandidates: evaluated
        .filter((p) => p.classification === 'best_seller_candidate')
        .sort((a, b) => b.performanceScore - a.performanceScore),
      underperforming: evaluated
        .filter((p) => p.classification === 'underperforming' || p.classification === 'pricing_adjustment')
        .sort((a, b) => a.profit - b.profit),
      allProducts: evaluated.sort((a, b) => b.performanceScore - a.performanceScore),
    });
  } catch (error) {
    next(error);
  }
};

export const getRecommendations = async (req, res, next) => {
  try {
    const channel = req.query.channel || 'all';
    const recommendations = await buildDatabaseRecommendations(req.user._id, { channel });

    res.json({
      success: true,
      count: recommendations.length,
      recommendations,
    });
  } catch (error) {
    next(error);
  }
};
