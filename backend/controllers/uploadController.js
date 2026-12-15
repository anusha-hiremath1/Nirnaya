import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { seedDemoStoreForUser } from '../utils/seedData.js';

function splitCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvLines(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return { headers: [], rows: [] };

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? '';
    });
    rows.push(obj);
  }
  return { headers, rows };
}

export const uploadCsvData = async (req, res, next) => {
  try {
    const { category = 'orders', csvText, fileName = 'uploaded.csv' } = req.body;

    if (typeof csvText !== 'string' || !csvText.trim()) {
      return res.status(400).json({ success: false, message: 'CSV content is empty.' });
    }

    const { rows } = parseCsvLines(csvText);
    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'No data rows found in CSV file.' });
    }

    let missingFields = 0;
    let duplicates = 0;
    let insertedCount = 0;

    if (category === 'products' || category === 'inventory') {
      for (const row of rows) {
        const sku = (row.sku || '').toUpperCase();
        const name = row.name || row.product_name || '';
        const price = Number(row.selling_price ?? row.price ?? 0);
        const rawCost = Number(row.cost_price ?? row.cost ?? Math.round(price * 0.55));
        const costPrice = Number.isFinite(rawCost) ? rawCost : Math.round(price * 0.55);
        const rawStock = Number(row.stock ?? row.stock_quantity ?? 25);
        const stock = Number.isFinite(rawStock) ? rawStock : 25;

        if (!sku || !name || !Number.isFinite(price) || price <= 0) {
          missingFields++;
          continue;
        }

        const existing = await Product.findOne({ user: req.user._id, sku });
        if (existing) {
          if (category === 'inventory') {
            existing.stock = Math.max(0, Math.round(stock));
            await existing.save();
            insertedCount++;
          } else {
            duplicates++;
          }
          continue;
        }

        const rawBase = Number(row.base_price ?? row.mrp ?? price);
        const basePrice = Number.isFinite(rawBase) && rawBase > 0 ? rawBase : price;
        const rawReorder = Number(row.reorder_level ?? 20);
        await Product.create({
          user: req.user._id,
          sku,
          name,
          category: row.category || 'General',
          basePrice: Math.max(basePrice, price),
          price,
          costPrice: Math.max(0, costPrice),
          discountPercent:
            basePrice > price ? Math.round(((basePrice - price) / basePrice) * 100) : 0,
          stock: Math.max(0, Math.round(stock)),
          reorderLevel: Number.isFinite(rawReorder) ? Math.max(0, Math.round(rawReorder)) : 20,
        });
        insertedCount++;
      }
    } else {
      // Orders / Returns CSV import
      const userProducts = await Product.find({ user: req.user._id });
      const prodBySku = new Map(userProducts.map((p) => [p.sku.toUpperCase(), p]));

      for (const row of rows) {
        const orderNumber = row.order_id || row.ordernumber || `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const sku = (row.sku || '').toUpperCase();
        const prod = prodBySku.get(sku);

        if (!sku || !prod) {
          missingFields++;
          continue;
        }

        const existingOrder = await Order.findOne({ user: req.user._id, orderNumber });
        if (existingOrder) {
          duplicates++;
          continue;
        }

        const rawQty = Number(row.quantity || row.qty || 1);
        const qty = Number.isFinite(rawQty) && rawQty >= 1 ? Math.round(rawQty) : 1;
        const rawUnitPrice = Number(row.selling_price || row.unit_price || prod.price);
        const unitPrice = Number.isFinite(rawUnitPrice) && rawUnitPrice >= 0 ? rawUnitPrice : prod.price;
        const rawShipping = Number(row.courier_cost || row.shipping_cost || 75);
        const shippingCost = Number.isFinite(rawShipping) && rawShipping >= 0 ? rawShipping : 75;
        const channelRaw = (row.channel || 'Amazon').trim();
        const channel = ['Amazon', 'Flipkart', 'Meesho', 'Direct'].includes(channelRaw)
          ? channelRaw
          : 'Amazon';
        const paymentRaw = (row.payment_method || 'Prepaid').toUpperCase();
        const paymentMethod = paymentRaw === 'COD' ? 'COD' : 'Prepaid';
        const status =
          category === 'returns'
            ? 'Returned'
            : ['Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Returned', 'RTO', 'Cancelled'].includes(row.status)
            ? row.status
            : 'Delivered';

        const parsedDate = row.order_date ? new Date(row.order_date) : new Date();
        const orderDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

        const totalAmount = Math.max(0, unitPrice * qty);
        await Order.create({
          user: req.user._id,
          orderNumber,
          product: prod._id,
          quantity: qty,
          unitPrice,
          costPrice: prod.costPrice,
          discount: Math.max(0, (prod.basePrice - unitPrice) * qty),
          discountPercent: prod.discountPercent,
          shippingCost,
          marketplaceFee: Math.round(totalAmount * 0.1),
          totalAmount,
          channel,
          status,
          paymentMethod,
          customerPincode: /^\d{6}$/.test(String(row.customer_pincode || '').trim())
            ? String(row.customer_pincode).trim()
            : '560001',
          returnReason: row.return_reason || '',
          orderDate,
        });
        insertedCount++;
      }
    }

    const totalRows = rows.length;
    const validRows = totalRows - missingFields;
    const healthScore = totalRows > 0 ? Math.max(50, Math.round((validRows / totalRows) * 100)) : 100;

    res.json({
      success: true,
      fileName,
      category,
      totalRows,
      insertedCount,
      missingFields,
      duplicates,
      healthScore,
    });
  } catch (error) {
    next(error);
  }
};

export const reloadDemoData = async (req, res, next) => {
  try {
    const summary = await seedDemoStoreForUser(req.user._id, { resetExisting: true });
    res.json({
      success: true,
      message: 'Demo store dataset loaded into MongoDB.',
      ...summary,
    });
  } catch (error) {
    next(error);
  }
};
