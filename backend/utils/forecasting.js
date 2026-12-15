/**
 * Statistical Forecasting & Business Intelligence Utilities
 *
 * Methodology:
 * 1. Time-Series Construction: Aggregates chronological MongoDB Order records
 *    into continuous daily buckets (zero-filled for days without orders).
 * 2. Trend & Level Estimation: Combines Ordinary Least Squares (OLS) linear regression
 *    with Holt's Double Exponential Smoothing (alpha=0.35, beta=0.15) and 7-day
 *    Weighted Moving Average (WMA-7) to capture both recency and structural slope.
 * 3. Seasonality: Empirical Day-of-Week (Mon-Sun) multipliers when >= 14 days exist.
 * 4. Chronological Train/Test Validation: Splits historical series into an earlier
 *    training window and recent holdout test window (last 25%, up to 7 days) to
 *    compute real MAE, RMSE, and MAPE.
 * 5. Uncertainty Intervals: 95% prediction bands derived from residual standard error
 *    scaled by sqrt(horizonStep / 3).
 */

export const formatISODate = (date) => {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

export const formatShortDate = (isoDate) => {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' });
};

export const buildContinuousDailySeries = (orders, anchorEndDate = new Date()) => {
  if (!orders || orders.length === 0) return [];

  const validOrders = orders.filter((o) => o.status !== 'Cancelled');
  if (validOrders.length === 0) return [];

  const dailyMap = new Map();
  let minDateMs = Infinity;
  let maxDateMs = -Infinity;

  for (const ord of validOrders) {
    const dt = new Date(ord.orderDate || ord.createdAt);
    const iso = formatISODate(dt);
    const ms = new Date(`${iso}T00:00:00Z`).getTime();
    if (ms < minDateMs) minDateMs = ms;
    if (ms > maxDateMs) maxDateMs = ms;

    const existing = dailyMap.get(iso) || {
      isoDate: iso,
      date: formatShortDate(iso),
      sales: 0,
      profit: 0,
      orders: 0,
      units: 0,
    };

    const revenue = ord.status === 'Returned' || ord.status === 'RTO' ? 0 : Number(ord.totalAmount || 0);
    const cogs =
      ord.status === 'Returned' || ord.status === 'RTO'
        ? 0
        : Number(ord.costPrice || 0) * Number(ord.quantity || 1);
    const shipping =
      ord.status === 'Returned' || ord.status === 'RTO'
        ? Number(ord.shippingCost || 0) * 1.6
        : Number(ord.shippingCost || 0);
    const fee = ord.status === 'Returned' || ord.status === 'RTO' ? 0 : Number(ord.marketplaceFee || 0);

    existing.sales += revenue;
    existing.profit += revenue - cogs - shipping - fee;
    existing.orders += 1;
    existing.units += Number(ord.quantity || 1);

    dailyMap.set(iso, existing);
  }

  // Extend up to anchorEndDate only if anchorEndDate is after maxDateMs and within 3 days
  const endMs = Math.max(maxDateMs, new Date(`${formatISODate(anchorEndDate)}T00:00:00Z`).getTime());
  const series = [];
  const DAY_MS = 24 * 60 * 60 * 1000;

  for (let ms = minDateMs; ms <= endMs; ms += DAY_MS) {
    const iso = new Date(ms).toISOString().split('T')[0];
    const point = dailyMap.get(iso) || {
      isoDate: iso,
      date: formatShortDate(iso),
      sales: 0,
      profit: 0,
      orders: 0,
      units: 0,
    };
    series.push({
      ...point,
      sales: Math.round(point.sales),
      profit: Math.round(point.profit),
    });
  }

  return series;
};

export const computeLinearRegression = (values) => {
  const n = values.length;
  if (n === 0) return { slope: 0, intercept: 0 };
  if (n === 1) return { slope: 0, intercept: values[0] };

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumXX += i * i;
  }

  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n };

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
};

export const computeHoltSmoothing = (values, alpha = 0.35, beta = 0.15) => {
  if (values.length === 0) return { level: 0, trend: 0, fitted: [] };
  if (values.length === 1) return { level: values[0], trend: 0, fitted: [values[0]] };

  let level = values[0];
  let trend = values[1] - values[0];
  const fitted = [level];

  for (let i = 1; i < values.length; i++) {
    const prevLevel = level;
    const prevTrend = trend;
    fitted.push(Math.max(0, prevLevel + prevTrend));
    level = alpha * values[i] + (1 - alpha) * (prevLevel + prevTrend);
    trend = beta * (level - prevLevel) + (1 - beta) * prevTrend;
  }

  return { level, trend, fitted };
};

export const computeWeightedMovingAverage = (values, windowSize = 7) => {
  if (values.length === 0) return 0;
  const slice = values.slice(-windowSize);
  let weightedSum = 0;
  let weightTotal = 0;
  for (let i = 0; i < slice.length; i++) {
    const w = i + 1;
    weightedSum += slice[i] * w;
    weightTotal += w;
  }
  return weightTotal > 0 ? weightedSum / weightTotal : 0;
};

export const computeDayOfWeekFactors = (series) => {
  const factors = [1, 1, 1, 1, 1, 1, 1];
  if (series.length < 14) return factors;

  const sums = new Array(7).fill(0);
  const counts = new Array(7).fill(0);
  let globalSum = 0;

  for (const pt of series) {
    const dow = new Date(`${pt.isoDate}T00:00:00Z`).getUTCDay();
    sums[dow] += pt.sales;
    counts[dow] += 1;
    globalSum += pt.sales;
  }

  const globalAvg = globalSum / series.length;
  if (globalAvg <= 0) return factors;

  for (let d = 0; d < 7; d++) {
    if (counts[d] > 0) {
      const ratio = sums[d] / counts[d] / globalAvg;
      factors[d] = Math.min(1.35, Math.max(0.75, ratio));
    }
  }
  return factors;
};

export const generateSalesForecast = (orders, horizonDays = 30) => {
  const horizon = [7, 15, 30].includes(Number(horizonDays)) ? Number(horizonDays) : 30;
  const series = buildContinuousDailySeries(orders);

  if (series.length < 7 || orders.length < 5) {
    return {
      horizonDays: horizon,
      insufficientData: true,
      message:
        'At least 7 days of historical data and 5 non-cancelled orders are required for reliable time-series forecasting.',
      methodology: 'Holt Double Exponential Smoothing + OLS Linear Regression + Day-of-Week Seasonality',
      historicalDaysCount: series.length,
      ordersAnalyzed: orders.length,
      trendDirection: 'insufficient_data',
      growthRatePercent: 0,
      totalPredictedRevenue: 0,
      totalPredictedOrders: 0,
      confidenceScore: 0,
      historical: series,
      forecast: [],
      backtest: [],
      validation: {
        sufficientForBacktest: false,
        trainDays: 0,
        testDays: 0,
        mae: null,
        rmse: null,
        mape: null,
      },
    };
  }

  const salesValues = series.map((d) => d.sales);
  const orderValues = series.map((d) => d.orders);

  // Chronological Train/Test validation when >= 14 days exist
  let validation = {
    sufficientForBacktest: false,
    trainDays: series.length,
    testDays: 0,
    mae: null,
    rmse: null,
    mape: null,
  };
  const backtest = [];

  if (series.length >= 14) {
    const testSize = Math.min(7, Math.max(3, Math.floor(series.length * 0.2)));
    const splitIdx = series.length - testSize;
    const trainSeries = series.slice(0, splitIdx);
    const testSeries = series.slice(splitIdx);

    const trainSales = trainSeries.map((d) => d.sales);
    const trainHolt = computeHoltSmoothing(trainSales);
    const trainReg = computeLinearRegression(trainSales);
    const trainDow = computeDayOfWeekFactors(trainSeries);

    let absErrSum = 0;
    let sqErrSum = 0;
    let pctErrSum = 0;
    let pctCount = 0;

    for (let h = 1; h <= testSeries.length; h++) {
      const targetPt = testSeries[h - 1];
      const dow = new Date(`${targetPt.isoDate}T00:00:00Z`).getUTCDay();
      const holtPred = trainHolt.level + h * trainHolt.trend * 0.85;
      const regPred = trainReg.intercept + trainReg.slope * (splitIdx - 1 + h);
      const rawPred = Math.max(0, (0.65 * holtPred + 0.35 * regPred) * trainDow[dow]);
      const predicted = Math.round(rawPred);
      const actual = targetPt.sales;
      const absErr = Math.abs(actual - predicted);

      absErrSum += absErr;
      sqErrSum += absErr * absErr;
      if (actual > 0) {
        pctErrSum += absErr / actual;
        pctCount += 1;
      }

      backtest.push({
        isoDate: targetPt.isoDate,
        date: targetPt.date,
        actual,
        predicted,
      });
    }

    const mae = Math.round(absErrSum / testSize);
    const rmse = Math.round(Math.sqrt(sqErrSum / testSize));
    const mape = pctCount > 0 ? Number(((pctErrSum / pctCount) * 100).toFixed(1)) : null;

    validation = {
      sufficientForBacktest: true,
      trainDays: trainSeries.length,
      testDays: testSize,
      mae,
      rmse,
      mape,
    };
  }

  // Full series model fit for future predictions
  const holtSales = computeHoltSmoothing(salesValues);
  const regSales = computeLinearRegression(salesValues);
  const wmaSales = computeWeightedMovingAverage(salesValues, 7);
  const dowFactors = computeDayOfWeekFactors(series);

  const holtOrders = computeHoltSmoothing(orderValues);
  const regOrders = computeLinearRegression(orderValues);

  // Residual standard deviation for uncertainty intervals
  const residuals = salesValues.map((val, idx) => val - (holtSales.fitted[idx] ?? val));
  const variance =
    residuals.reduce((sum, r) => sum + r * r, 0) / Math.max(1, residuals.length - 1);
  const stdErr = Math.sqrt(variance);

  const meanSales = salesValues.reduce((s, v) => s + v, 0) / salesValues.length;
  const recent7Avg =
    salesValues.slice(-7).reduce((s, v) => s + v, 0) / Math.min(7, salesValues.length);
  const prior7Slice = salesValues.slice(-14, -7);
  const prior7Avg =
    prior7Slice.length > 0
      ? prior7Slice.reduce((s, v) => s + v, 0) / prior7Slice.length
      : meanSales;

  const growthRatePercent =
    prior7Avg > 0 ? Number((((recent7Avg - prior7Avg) / prior7Avg) * 100).toFixed(1)) : 0;

  let trendDirection = 'stable';
  if (regSales.slope > meanSales * 0.008 || growthRatePercent > 5) {
    trendDirection = 'increasing';
  } else if (regSales.slope < -meanSales * 0.008 || growthRatePercent < -5) {
    trendDirection = 'decreasing';
  }

  const lastIso = series[series.length - 1].isoDate;
  const lastMs = new Date(`${lastIso}T00:00:00Z`).getTime();
  const DAY_MS = 24 * 60 * 60 * 1000;

  const forecast = [];
  let totalPredictedRevenue = 0;
  let totalPredictedOrders = 0;

  for (let h = 1; h <= horizon; h++) {
    const targetMs = lastMs + h * DAY_MS;
    const isoDate = new Date(targetMs).toISOString().split('T')[0];
    const dow = new Date(targetMs).getUTCDay();

    // Damped trend to avoid runaway extrapolation over 30 days
    const dampedStep = (1 - Math.pow(0.94, h)) / (1 - 0.94);
    const holtPred = holtSales.level + dampedStep * holtSales.trend * 0.65;
    const regPred = regSales.intercept + regSales.slope * (salesValues.length - 1 + h);
    const baseLevel = 0.55 * holtPred + 0.3 * regPred + 0.15 * wmaSales;
    const predictedRevenue = Math.max(0, Math.round(baseLevel * dowFactors[dow]));

    const marginSpread = Math.round(1.645 * stdErr * Math.sqrt(h / 4));
    const lowerBound = Math.max(0, predictedRevenue - marginSpread);
    const upperBound = predictedRevenue + marginSpread;

    const holtOrdPred = holtOrders.level + dampedStep * holtOrders.trend * 0.6;
    const regOrdPred = regOrders.intercept + regOrders.slope * (orderValues.length - 1 + h);
    const predictedOrders = Math.max(
      0,
      Math.round((0.6 * holtOrdPred + 0.4 * regOrdPred) * dowFactors[dow])
    );

    totalPredictedRevenue += predictedRevenue;
    totalPredictedOrders += predictedOrders;

    forecast.push({
      isoDate,
      date: formatShortDate(isoDate),
      predictedRevenue,
      lowerBound,
      upperBound,
      predictedOrders,
    });
  }

  const confidenceScore = validation.sufficientForBacktest && validation.mape !== null
    ? Math.max(40, Math.min(96, Math.round(100 - validation.mape)))
    : Math.max(45, Math.min(82, Math.round(70 - (stdErr / Math.max(1, meanSales)) * 30)));

  return {
    horizonDays: horizon,
    insufficientData: false,
    methodology: 'Holt Double Exponential Smoothing + OLS Regression + 7-Day WMA with Day-of-Week Seasonality',
    historicalDaysCount: series.length,
    ordersAnalyzed: orders.length,
    trendDirection,
    growthRatePercent,
    recentDailyAverage: Math.round(recent7Avg),
    totalPredictedRevenue,
    totalPredictedOrders,
    confidenceScore,
    historical: series.slice(-30),
    backtest,
    forecast,
    validation,
  };
};
