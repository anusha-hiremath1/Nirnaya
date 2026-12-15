import { Order } from '../models/Order.js';
import {
  getDashboardAnalytics,
  computeProductDemandPredictions,
  buildDatabaseRecommendations,
} from '../utils/analyticsService.js';
import { generateSalesForecast } from '../utils/forecasting.js';
import { askGeminiInteraction } from '../utils/geminiClient.js';

const formatInr = (val) => `₹${Math.round(Number(val) || 0).toLocaleString('en-IN')}`;

export const buildDataGroundedFallbackAnswer = ({ question = '', language = 'en', storeSnapshot, reason = 'unavailable' }) => {
  const q = String(question).toLowerCase();
  const kpis = storeSnapshot.kpis || {};
  const hasData = (kpis.totalOrders || 0) > 0 || (kpis.totalProducts || 0) > 0;

  if (!hasData) {
    if (language === 'hi') {
      return `नोट: लाइव Gemini AI सेवा अभी उपलब्ध नहीं है (${reason}), इसलिए यह उत्तर सीधे आपके MongoDB स्टोर डेटा से तैयार किया गया है।\n\nआपके स्टोर में अभी 0 उत्पाद और 0 ऑर्डर हैं। कृपया पहले स्टॉक पेज से उत्पाद जोड़ें या डेटा अपलोड पेज से डेमो डेटा लोड करें।`;
    }
    if (language === 'kn') {
      return `ಸೂಚನೆ: ಲೈವ್ Gemini AI ಸೇವೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ (${reason}), ಆದ್ದರಿಂದ ಈ ಉತ್ತರವನ್ನು ನಿಮ್ಮ MongoDB ಡೇಟಾದಿಂದ ನೇರವಾಗಿ ನೀಡಲಾಗಿದೆ.\n\nನಿಮ್ಮ ಅಂಗಡಿಯಲ್ಲಿ ಪ್ರಸ್ತುತ 0 ಉತ್ಪನ್ನಗಳು ಮತ್ತು 0 ಆರ್ಡರ್‌ಗಳಿವೆ. ದಯವಿಟ್ಟು ಮೊದಲು ಉತ್ಪನ್ನಗಳನ್ನು ಸೇರಿಸಿ ಅಥವಾ ಡೆಮೊ ಡೇಟಾವನ್ನು ಲೋಡ್ ಮಾಡಿ.`;
    }
    return `Note: Live Gemini AI generation is temporarily ${reason}, so this answer is generated directly from your MongoDB store database.\n\nYour store currently has 0 products and 0 orders. Add your first products and orders (or load demo data from Upload Data) to unlock live profit, stockout, and forecast insights.`;
  }

  const lines = [];
  if (language === 'hi') {
    lines.push(`नोट: लाइव Gemini AI सेवा अभी ${reason} है, इसलिए यह विश्लेषण सीधे आपके MongoDB डेटाबेस से दिया जा रहा है:`);
  } else if (language === 'kn') {
    lines.push(`ಸೂಚನೆ: ಲೈವ್ Gemini AI ಸೇವೆ ಪ್ರಸ್ತುತ ${reason} ಆಗಿರುವುದರಿಂದ, ಈ ವಿಶ್ಲೇಷಣೆಯನ್ನು ನಿಮ್ಮ MongoDB ಡೇಟಾದಿಂದ ನೇರವಾಗಿ ನೀಡಲಾಗಿದೆ:`);
  } else {
    lines.push(`Note: Live Gemini AI generation is temporarily ${reason}, so here is a verified summary directly from your MongoDB database:`);
  }

  lines.push(
    `\n• Store Snapshot (${storeSnapshot.period}): ${kpis.totalOrders} orders | Revenue ${formatInr(kpis.totalSales)} | Net Profit ${formatInr(kpis.totalProfit)} (${kpis.profitMargin}% margin) | Return Rate ${kpis.returnRate}% | RTO ${kpis.rtoRate}%.`
  );

  if (q.includes('loss') || q.includes('profit') || q.includes('margin') || q.includes('discount') || q.includes('नुकसान') || q.includes('लाभ') || q.includes('ಲಾಭ')) {
    if (storeSnapshot.lossOrLowMarginProducts.length > 0) {
      lines.push('\n• Low-Margin / Loss SKUs:');
      for (const p of storeSnapshot.lossOrLowMarginProducts.slice(0, 4)) {
        lines.push(`  - ${p.name} (${p.sku}): Selling ${formatInr(p.sellingPrice)}, Cost ${formatInr(p.costPrice)}, Discount ${p.discountPercent}%, Net Profit ${formatInr(p.profit)} (${p.profitMargin}% margin).`);
      }
    }
    if (storeSnapshot.topProductsByProfit.length > 0) {
      const best = storeSnapshot.topProductsByProfit[0];
      lines.push(`• Top Profit SKU: ${best.name} (${best.sku}) with ${formatInr(best.profit)} net profit (${best.profitMargin}% margin).`);
    }
  }

  if (q.includes('stock') || q.includes('reorder') || q.includes('inventory') || q.includes('demand') || q.includes('स्टॉक') || q.includes('ಸ್ಟಾಕ್')) {
    if (storeSnapshot.stockoutRisks.length > 0) {
      lines.push('\n• Immediate Stockout Risks:');
      for (const s of storeSnapshot.stockoutRisks.slice(0, 4)) {
        lines.push(`  - ${s.name} (${s.sku}): ${s.currentStock} left (~${s.daysOfStockLeft} days), reorder ${s.recommendedReorderQty} units.`);
      }
    } else {
      lines.push('\n• Stock Health: No immediate high/medium stockout risks detected.');
    }
  }

  if (q.includes('return') || q.includes('rto') || q.includes('cod') || q.includes('रिटर्न') || q.includes('ರಿಟರ್ನ್')) {
    lines.push(`\n• Return & RTO Breakdown: COD RTO ${kpis.codRtoRate}% vs Prepaid RTO ${kpis.prepaidRtoRate}% | Reverse Logistics Loss ${formatInr(kpis.reverseLogisticsLoss)}.`);
    if (storeSnapshot.returnReasons.length > 0) {
      const topR = storeSnapshot.returnReasons[0];
      lines.push(`  - Primary Reason: ${topR.reason} (${topR.count} cases, ${formatInr(topR.impactRupees)} loss).`);
    }
  }

  if (q.includes('forecast') || q.includes('predict') || q.includes('sales') || q.includes('next') || q.includes('अनुमान') || q.includes('ಮುನ್ಸೂಚನೆ')) {
    const f = storeSnapshot.forecastNext30Days;
    if (f?.insufficientData) {
      lines.push(`\n• 30-Day Forecast: ${f.message}`);
    } else if (f) {
      lines.push(`\n• 30-Day Forecast: ${formatInr(f.predictedRevenue)} projected revenue across ~${f.predictedOrders} orders (Trend: ${f.trendDirection}, Confidence: ${f.confidenceScore}/100).`);
    }
  }

  if (storeSnapshot.topRecommendations.length > 0) {
    lines.push('\n• Top Recommended Actions:');
    for (const r of storeSnapshot.topRecommendations.slice(0, 3)) {
      lines.push(`  - ${r.title}: ${r.reason} (${r.expectedBenefit})`);
    }
  }

  return lines.join('\n');
};

export const askCopilot = async (req, res, next) => {
  try {
    const { question, language = 'en' } = req.body;

    if (typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter a question.' });
    }

    const [analytics, demand, orders, recommendations] = await Promise.all([
      getDashboardAnalytics(req.user._id, { dateRange: '30d', channel: 'all' }),
      computeProductDemandPredictions(req.user._id, { horizonDays: 30, channel: 'all' }),
      Order.find({ user: req.user._id, status: { $ne: 'Cancelled' } }).sort({ orderDate: 1 }).lean(),
      buildDatabaseRecommendations(req.user._id, { channel: 'all' }),
    ]);

    const salesForecast30 = generateSalesForecast(orders, 30);

    const storeSnapshot = {
      businessName: req.user.businessName,
      period: 'Last 30 Days',
      kpis: analytics.kpis,
      channelPerformance: analytics.channelDistribution,
      topProductsByProfit: [...analytics.products]
        .sort((a, b) => b.profit - a.profit)
        .slice(0, 5)
        .map((p) => ({
          sku: p.sku,
          name: p.name,
          sellingPrice: p.sellingPrice,
          costPrice: p.costPrice,
          discountPercent: p.discountPercent,
          stock: p.stockQuantity,
          monthlySales: p.monthlySales,
          revenue: p.revenue,
          profit: p.profit,
          profitMargin: p.profitMargin,
          returnRate: p.returnRate,
        })),
      lossOrLowMarginProducts: analytics.products
        .filter((p) => p.profit < 0 || p.profitMargin < 15)
        .map((p) => ({
          sku: p.sku,
          name: p.name,
          sellingPrice: p.sellingPrice,
          costPrice: p.costPrice,
          discountPercent: p.discountPercent,
          profit: p.profit,
          profitMargin: p.profitMargin,
          returnRate: p.returnRate,
        })),
      stockoutRisks: demand
        .filter((d) => d.stockoutRisk === 'high' || d.stockoutRisk === 'medium')
        .map((d) => ({
          sku: d.sku,
          name: d.name,
          currentStock: d.currentStock,
          dailyVelocity: d.dailyVelocity,
          daysOfStockLeft: d.daysOfStockLeft,
          predicted30DayUnits: d.predictedUnits,
          recommendedReorderQty: d.recommendedReorderQty,
        })),
      risingDemandProducts: demand
        .filter((d) => d.trend === 'increasing')
        .slice(0, 5)
        .map((d) => ({
          sku: d.sku,
          name: d.name,
          growthPercent: d.growthPercent,
          predicted30DayUnits: d.predictedUnits,
          predicted30DayRevenue: d.predictedRevenue,
        })),
      decliningProducts: demand
        .filter((d) => d.trend === 'declining')
        .map((d) => ({
          sku: d.sku,
          name: d.name,
          currentStock: d.currentStock,
          growthPercent: d.growthPercent,
        })),
      forecastNext30Days: salesForecast30.insufficientData
        ? { insufficientData: true, message: salesForecast30.message }
        : {
            predictedRevenue: salesForecast30.totalPredictedRevenue,
            predictedOrders: salesForecast30.totalPredictedOrders,
            trendDirection: salesForecast30.trendDirection,
            confidenceScore: salesForecast30.confidenceScore,
            backtestMAE: salesForecast30.validation.mae,
          },
      returnReasons: analytics.returnReasons,
      topRecommendations: recommendations.slice(0, 4).map((r) => ({
        title: r.title,
        reason: r.reason,
        expectedBenefit: r.expectedBenefit,
      })),
    };

    const langLabel = language === 'hi' ? 'Hindi' : language === 'kn' ? 'Kannada' : 'English';

    const systemInstruction = `You are NirnayaAI, a sharp, practical e-commerce business decision copilot for Indian online sellers.
Answer strictly in ${langLabel}.
Use ONLY the verified store database snapshot provided below. Never invent numbers, SKUs, or orders.
If the store has 0 products or 0 orders, clearly inform the user that their store database currently has no records and suggest adding products/orders or loading demo data.
Be concise, concrete, and action-oriented using ₹ (INR) currency formatting.`;

    const prompt = `Live Store Database Snapshot:\n${JSON.stringify(storeSnapshot, null, 2)}\n\nSeller Question: ${question.trim()}`;

    let answer = '';
    let fallbackUsed = false;
    let fallbackReason = null;

    try {
      answer = await askGeminiInteraction({
        prompt,
        systemInstruction,
        thinkingLevel: 'low',
      });
      if (!answer || !answer.trim()) {
        throw new Error('Empty Gemini response.');
      }
    } catch (geminiErr) {
      const msg = String(geminiErr?.message || '');
      const status = geminiErr?.status || geminiErr?.statusCode;
      if (status === 429 || msg.includes('429') || msg.toLowerCase().includes('quota') || msg.includes('RESOURCE_EXHAUSTED')) {
        fallbackReason = 'rate-limited (quota exceeded)';
      } else if (status === 503 || msg.includes('GEMINI_API_KEY')) {
        fallbackReason = 'not configured';
      } else {
        fallbackReason = 'unavailable';
      }
      console.warn(`[Copilot] Using data-grounded fallback (${fallbackReason}): ${msg}`);
      fallbackUsed = true;
      answer = buildDataGroundedFallbackAnswer({
        question,
        language,
        storeSnapshot,
        reason: fallbackReason,
      });
    }

    res.json({
      success: true,
      answer,
      fallbackUsed,
      fallbackReason,
      contextUsed: {
        ordersAnalyzed: analytics.kpis.totalOrders,
        productsAnalyzed: analytics.kpis.totalProducts,
        forecastHorizon: '30d',
      },
    });
  } catch (error) {
    next(error);
  }
};
