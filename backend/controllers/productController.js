import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { getEnrichedProductsForUser } from '../utils/analyticsService.js';

export const getProducts = async (req, res, next) => {
  try {
    const {
      dateRange = '30d',
      channel = 'all',
      category,
      search,
      sortBy = 'revenue',
      sortOrder = 'desc',
    } = req.query;

    let products = await getEnrichedProductsForUser(req.user._id, { dateRange, channel });

    if (typeof category === 'string' && category.trim() && category !== 'all') {
      products = products.filter((p) => p.category.toLowerCase() === category.trim().toLowerCase());
    }

    if (typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    const dir = sortOrder === 'asc' ? 1 : -1;
    products.sort((a, b) => {
      const va = a[sortBy] ?? 0;
      const vb = b[sortBy] ?? 0;
      if (typeof va === 'string' && typeof vb === 'string') {
        return va.localeCompare(vb) * dir;
      }
      return (Number(va) - Number(vb)) * dir;
    });

    res.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const products = await getEnrichedProductsForUser(req.user._id, {
      dateRange: req.query.dateRange || '30d',
      channel: req.query.channel || 'all',
    });
    const product = products.find((p) => p.id === req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      sku,
      name,
      nameHi,
      nameKn,
      category,
      description,
      basePrice,
      price,
      sellingPrice,
      costPrice,
      discountPercent,
      stock,
      stockQuantity,
      reorderLevel,
      image,
    } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Product name is required.' });
    }
    if (typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({ success: false, message: 'Category is required.' });
    }

    const resolvedPrice = Number(price ?? sellingPrice);
    const resolvedCost = Number(costPrice);
    const resolvedBase = Number(basePrice ?? resolvedPrice);
    const resolvedStock = Number(stock ?? stockQuantity ?? 0);

    if (!Number.isFinite(resolvedPrice) || resolvedPrice < 0) {
      return res.status(400).json({ success: false, message: 'Valid selling price is required.' });
    }
    if (!Number.isFinite(resolvedCost) || resolvedCost < 0) {
      return res.status(400).json({ success: false, message: 'Valid cost price is required.' });
    }
    if (!Number.isFinite(resolvedStock) || resolvedStock < 0) {
      return res.status(400).json({ success: false, message: 'Valid stock quantity is required.' });
    }

    const computedDiscount =
      discountPercent !== undefined
        ? Math.min(100, Math.max(0, Number(discountPercent)))
        : resolvedBase > 0 && resolvedBase >= resolvedPrice
        ? Math.round(((resolvedBase - resolvedPrice) / resolvedBase) * 100)
        : 0;

    const generatedSku =
      typeof sku === 'string' && sku.trim()
        ? sku.trim().toUpperCase()
        : `SKU-${Date.now().toString().slice(-6)}`;

    const created = await Product.create({
      user: req.user._id,
      sku: generatedSku,
      name: name.trim(),
      nameHi: typeof nameHi === 'string' ? nameHi.trim() : name.trim(),
      nameKn: typeof nameKn === 'string' ? nameKn.trim() : name.trim(),
      category: category.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      basePrice: Math.max(resolvedBase, resolvedPrice),
      price: resolvedPrice,
      costPrice: resolvedCost,
      discountPercent: computedDiscount,
      stock: Math.round(resolvedStock),
      reorderLevel: Math.max(0, Number(reorderLevel ?? 20)),
      image: typeof image === 'string' ? image.trim() : '',
    });

    const enriched = await getEnrichedProductsForUser(req.user._id);
    const product = enriched.find((p) => p.id === String(created._id)) || created;

    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const productDoc = await Product.findOne({ _id: req.params.id, user: req.user._id });
    if (!productDoc) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const body = req.body;
    if (typeof body.name === 'string' && body.name.trim()) productDoc.name = body.name.trim();
    if (typeof body.nameHi === 'string') productDoc.nameHi = body.nameHi.trim();
    if (typeof body.nameKn === 'string') productDoc.nameKn = body.nameKn.trim();
    if (typeof body.category === 'string' && body.category.trim()) productDoc.category = body.category.trim();
    if (typeof body.description === 'string') productDoc.description = body.description.trim();
    if (typeof body.image === 'string') productDoc.image = body.image.trim();

    if (body.basePrice !== undefined && Number.isFinite(Number(body.basePrice))) {
      productDoc.basePrice = Math.max(0, Number(body.basePrice));
    }
    if (body.costPrice !== undefined && Number.isFinite(Number(body.costPrice))) {
      productDoc.costPrice = Math.max(0, Number(body.costPrice));
    }

    const incomingPrice = body.price ?? body.sellingPrice;
    if (incomingPrice !== undefined && Number.isFinite(Number(incomingPrice))) {
      productDoc.price = Math.max(0, Number(incomingPrice));
      if (productDoc.basePrice < productDoc.price) {
        productDoc.basePrice = productDoc.price;
      }
      if (body.discountPercent === undefined && productDoc.basePrice > 0) {
        productDoc.discountPercent = Math.max(
          0,
          Math.min(100, Math.round(((productDoc.basePrice - productDoc.price) / productDoc.basePrice) * 100))
        );
      }
    }

    if (body.discountPercent !== undefined && Number.isFinite(Number(body.discountPercent))) {
      const disc = Math.max(0, Math.min(100, Number(body.discountPercent)));
      productDoc.discountPercent = disc;
      if (incomingPrice === undefined && productDoc.basePrice > 0) {
        productDoc.price = Math.round(productDoc.basePrice * (1 - disc / 100));
      }
    }

    const incomingStock = body.stock ?? body.stockQuantity;
    if (incomingStock !== undefined && Number.isFinite(Number(incomingStock))) {
      productDoc.stock = Math.max(0, Math.round(Number(incomingStock)));
    }
    if (body.restockDelta !== undefined && Number.isFinite(Number(body.restockDelta))) {
      productDoc.stock = Math.max(0, productDoc.stock + Math.round(Number(body.restockDelta)));
    }
    if (body.reorderLevel !== undefined && Number.isFinite(Number(body.reorderLevel))) {
      productDoc.reorderLevel = Math.max(0, Math.round(Number(body.reorderLevel)));
    }

    await productDoc.save();

    const enriched = await getEnrichedProductsForUser(req.user._id);
    const product = enriched.find((p) => p.id === String(productDoc._id)) || productDoc;

    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    await Order.deleteMany({ user: req.user._id, product: product._id });

    res.json({ success: true, message: 'Product and associated orders deleted.' });
  } catch (error) {
    next(error);
  }
};
