import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  buildContinuousDailySeries,
  computeLinearRegression,
  computeHoltSmoothing,
  generateSalesForecast,
} from '../utils/forecasting.js';
import { normalizeChannelFilter, getDateRangeWindow } from '../utils/analyticsService.js';
import { signAuthToken, getJwtSecret, parseCookies } from '../middleware/authMiddleware.js';
import { isStockConsumingStatus } from '../controllers/orderController.js';
import { isUriConfigured, sanitizeDbError } from '../config/db.js';

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}\n   -> ${err.message}`);
    failed++;
  }
}

function generateSyntheticOrders(days = 45) {
  const orders = [];
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));

  for (let d = 0; d < days; d++) {
    const dt = new Date(start);
    dt.setDate(start.getDate() + d);
    const numOrders = 4 + Math.floor(d / 12); // gentle upward trend
    for (let i = 0; i < numOrders; i++) {
      orders.push({
        orderNumber: `TEST-${d}-${i}`,
        quantity: 1,
        unitPrice: 1000,
        costPrice: 500,
        shippingCost: 75,
        marketplaceFee: 100,
        totalAmount: 1000,
        channel: i % 2 === 0 ? 'Amazon' : 'Meesho',
        status: i === 0 && d % 10 === 0 ? 'Returned' : 'Delivered',
        paymentMethod: i % 3 === 0 ? 'COD' : 'Prepaid',
        orderDate: dt.toISOString(),
      });
    }
  }
  return orders;
}

async function runSuite() {
  console.log('--- NirnayaAI Backend & Forecasting Verification Suite ---\n');

  await test('Forecasting handles insufficient historical data safely', () => {
    const fewOrders = generateSyntheticOrders(3);
    const result = generateSalesForecast(fewOrders, 30);
    assert.equal(result.insufficientData, true);
    assert.equal(result.trendDirection, 'insufficient_data');
    assert.equal(result.forecast.length, 0);
  });

  await test('Continuous daily series zero-fills gaps and aggregates sales cleanly', () => {
    const now = new Date();
    const tenDaysAgo = new Date(now);
    tenDaysAgo.setDate(now.getDate() - 9);
    const orders = [
      {
        orderNumber: 'O-1',
        quantity: 2,
        totalAmount: 1500,
        costPrice: 400,
        shippingCost: 80,
        marketplaceFee: 150,
        status: 'Delivered',
        orderDate: tenDaysAgo.toISOString(),
      },
      {
        orderNumber: 'O-2',
        quantity: 1,
        totalAmount: 900,
        costPrice: 300,
        shippingCost: 80,
        marketplaceFee: 90,
        status: 'Delivered',
        orderDate: now.toISOString(),
      },
    ];
    const series = buildContinuousDailySeries(orders, now);
    assert.ok(series.length >= 10, `Expected >= 10 days, got ${series.length}`);
    assert.equal(series[0].sales, 1500);
    assert.equal(series[series.length - 1].sales, 900);
  });

  await test('OLS linear regression and Holt smoothing detect positive growth trend', () => {
    const vals = [100, 120, 140, 160, 180, 200, 220];
    const reg = computeLinearRegression(vals);
    assert.ok(Math.abs(reg.slope - 20) < 0.01, `Expected slope ~20, got ${reg.slope}`);
    const holt = computeHoltSmoothing(vals);
    assert.ok(holt.trend > 0, 'Expected positive Holt trend');
    assert.ok(holt.level > 200, 'Expected Holt level near 220');
  });

  await test('Forecasting engine validates horizons (7d, 15d, 30d), intervals & chronological backtest', () => {
    const orders = generateSyntheticOrders(45);
    for (const horizon of [7, 15, 30]) {
      const res = generateSalesForecast(orders, horizon);
      assert.equal(res.insufficientData, false);
      assert.equal(res.forecast.length, horizon);
      assert.equal(res.trendDirection, 'increasing');
      assert.equal(res.validation.sufficientForBacktest, true);
      assert.ok(res.validation.mae >= 0);
      assert.ok(res.validation.rmse >= res.validation.mae);
      assert.ok(res.validation.mape >= 0 && res.validation.mape < 100);
      assert.ok(res.confidenceScore >= 40 && res.confidenceScore <= 96);

      for (const pt of res.forecast) {
        assert.ok(pt.lowerBound <= pt.predictedRevenue, 'Lower bound exceeded prediction');
        assert.ok(pt.predictedRevenue <= pt.upperBound, 'Prediction exceeded upper bound');
        assert.ok(pt.predictedOrders >= 0);
      }
    }
  });

  await test('Analytics filter sanitization rejects unknown channels and handles date windows', () => {
    assert.equal(normalizeChannelFilter('amazon'), 'Amazon');
    assert.equal(normalizeChannelFilter('FLIPKART'), 'Flipkart');
    assert.equal(normalizeChannelFilter('all'), null);
    assert.equal(normalizeChannelFilter({ $ne: '' }), null);

    const w7 = getDateRangeWindow('7d');
    const w30 = getDateRangeWindow('30d');
    const w7Days = Math.round((w7.end.getTime() - w7.start.getTime()) / (24 * 60 * 60 * 1000));
    const w30Days = Math.round((w30.end.getTime() - w30.start.getTime()) / (24 * 60 * 60 * 1000));
    assert.equal(w7Days, 7);
    assert.equal(w30Days, 30);
    assert.ok(w7.start > w30.start);
    assert.ok(w7.prevEnd < w7.start);
  });

  await test('Password hashing and JWT signing/verification cycle works securely', async () => {
    const hash = await bcrypt.hash('Nirnaya2026!', 10);
    assert.notEqual(hash, 'Nirnaya2026!');
    assert.equal(await bcrypt.compare('Nirnaya2026!', hash), true);
    assert.equal(await bcrypt.compare('WrongPass!', hash), false);

    const token = signAuthToken('65f000000000000000000001');
    const decoded = jwt.verify(token, getJwtSecret());
    assert.equal(decoded.id, '65f000000000000000000001');
  });

  await test('Cookie parser extracts HttpOnly auth cookie accurately', () => {
    const parsed = parseCookies('foo=bar; nirnaya_token=abc.def.ghi; theme=light');
    assert.equal(parsed.nirnaya_token, 'abc.def.ghi');
    assert.equal(parsed.foo, 'bar');
  });

  await test('Order inventory consumption rules protect stock on Returned, RTO, and Cancelled', () => {
    for (const active of ['Pending', 'Confirmed', 'Dispatched', 'Delivered']) {
      assert.equal(isStockConsumingStatus(active), true, `${active} should consume stock`);
    }
    for (const inactive of ['Returned', 'RTO', 'Cancelled']) {
      assert.equal(isStockConsumingStatus(inactive), false, `${inactive} should not hold stock`);
    }
  });

  await test('MongoDB URI validator and error sanitizer protect credentials', () => {
    assert.equal(isUriConfigured(''), false);
    assert.equal(isUriConfigured('mongodb+srv://<username>:<password>@<cluster>.mongodb.net/db'), false);
    assert.equal(isUriConfigured('http://localhost:27017'), false);
    assert.equal(isUriConfigured('mongodb+srv://seller:pass@cluster0.abcde.mongodb.net/nirnaya_ai'), true);
    assert.equal(isUriConfigured('mongodb://127.0.0.1:27017/nirnaya_ai'), true);

    const sanitized = sanitizeDbError('Failed connecting to mongodb+srv://user:supersecret@cluster0.mongodb.net/db');
    assert.equal(sanitized.includes('supersecret'), false);
    assert.equal(sanitized.includes('[REDACTED_MONGODB_URI]'), true);
  });

  // Optional live API + MongoDB round-trip check if server URL is explicitly supplied
  const liveBaseUrl = process.env.TEST_API_BASE_URL;
  if (liveBaseUrl) {
    await test(`Live HTTP health & order CRUD stock check at ${liveBaseUrl}`, async () => {
      const resp = await fetch(`${liveBaseUrl}/api/health`);
      assert.equal(resp.status, 200);
      const body = await resp.json();
      assert.equal(body.status, 'ok');

      if (body.dbConnected) {
        const loginResp = await fetch(`${liveBaseUrl}/api/auth/demo-login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        assert.equal(loginResp.status, 200);
        const { token } = await loginResp.json();
        const authHeaders = {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        };

        const prodRes = await fetch(`${liveBaseUrl}/api/products`, { headers: authHeaders });
        const prodJson = await prodRes.json();
        const prod = prodJson.products.find((p) => p.stockQuantity >= 5);
        assert.ok(prod, 'Expected a seeded product with >= 5 stock');
        const initialStock = prod.stockQuantity;

        // 1. Create active order (qty 2) -> stock decreases by 2
        const createRes = await fetch(`${liveBaseUrl}/api/orders`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            productId: prod.id,
            quantity: 2,
            unitPrice: prod.sellingPrice,
            discount: 50,
            channel: 'Amazon',
            paymentMethod: 'Prepaid',
            status: 'Confirmed',
            customerName: 'Verify Bot',
            customerCity: 'Bengaluru',
            customerPincode: '560001',
          }),
        });
        assert.equal(createRes.status, 201);
        const { order } = await createRes.json();

        const afterCreateProd = await (
          await fetch(`${liveBaseUrl}/api/products/${prod.id}`, { headers: authHeaders })
        ).json();
        assert.equal(afterCreateProd.product.stockQuantity, initialStock - 2);

        // 2. Edit order quantity from 2 to 3 -> stock decreases by 1 more
        const updateRes = await fetch(`${liveBaseUrl}/api/orders/${order.id}`, {
          method: 'PUT',
          headers: authHeaders,
          body: JSON.stringify({ quantity: 3 }),
        });
        assert.equal(updateRes.status, 200);

        const afterUpdateProd = await (
          await fetch(`${liveBaseUrl}/api/products/${prod.id}`, { headers: authHeaders })
        ).json();
        assert.equal(afterUpdateProd.product.stockQuantity, initialStock - 3);

        // 3. Delete active order -> restores 3 back to initialStock
        const delRes = await fetch(`${liveBaseUrl}/api/orders/${order.id}`, {
          method: 'DELETE',
          headers: authHeaders,
        });
        assert.equal(delRes.status, 200);

        const afterDelProd = await (
          await fetch(`${liveBaseUrl}/api/products/${prod.id}`, { headers: authHeaders })
        ).json();
        assert.equal(afterDelProd.product.stockQuantity, initialStock);
      }
    });
  } else {
    console.log('\nINFO: Skipping live HTTP/MongoDB integration test (set TEST_API_BASE_URL to enable).');
  }

  console.log(`\nVerification Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

runSuite();
