import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { ActionItem } from '../models/ActionItem.js';

export const DEMO_EMAIL = 'angelkumawat2810@gmail.com';
export const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'Nirnaya2026!';

const DEMO_PRODUCTS = [
  {
    sku: 'KUR-BLU-01',
    name: 'Blue Jaipur Handblock Cotton Kurta',
    nameHi: 'नीली जयपुरी हैंडब्लॉक कॉटन कुर्ती',
    nameKn: 'ನೀಲಿ ಜೈಪುರಿ ಹ್ಯಾಂಡ್‌ಬ್ಲಾಕ್ ಕಾಟನ್ ಕುರ್ತಾ',
    category: 'Ethnic Wear',
    description: 'Pure 60s cotton handblock printed straight kurta from Jaipur.',
    basePrice: 999,
    price: 849,
    costPrice: 420,
    discountPercent: 15,
    stock: 8,
    reorderLevel: 25,
    leadTimeDays: 3,
    primaryReturnReason: 'Slight sleeve length difference',
  },
  {
    sku: 'ANK-MRN-04',
    name: 'Maroon Rayon Anarkali Festive Suit',
    nameHi: 'मैरून रेयॉन अनारकली फेस्टिव सूट',
    nameKn: 'ಮೆರೂನ್ ರೇಯಾನ್ ಅನಾರ್ಕಲಿ ಹಬ್ಬದ ಸೂಟ್',
    category: 'Ethnic Wear',
    description: 'Festive flared maroon rayon Anarkali set with gota work.',
    basePrice: 1499,
    price: 1199,
    costPrice: 650,
    discountPercent: 20,
    stock: 42,
    reorderLevel: 20,
    leadTimeDays: 5,
    primaryReturnReason: 'Size / Fit Mismatch',
  },
  {
    sku: 'SAR-GLD-02',
    name: 'Gold Zari Banarasi Art Silk Saree',
    nameHi: 'गोल्ड जरी बनारसी आर्ट सिल्क साड़ी',
    nameKn: 'ಗೋಲ್ಡ್ ಜರಿ ಬನಾರಸಿ ಆರ್ಟ್ ಸಿಲ್ಕ್ ಸೀರೆ',
    category: 'Sarees',
    description: 'Traditional woven zari pallu Banarasi art silk saree with blouse.',
    basePrice: 2299,
    price: 1899,
    costPrice: 920,
    discountPercent: 17,
    stock: 34,
    reorderLevel: 15,
    leadTimeDays: 4,
    primaryReturnReason: 'Color Shade Looks Different',
  },
  {
    sku: 'SHO-CNV-09',
    name: 'Casual Canvas Breathable Slip-on Shoes',
    nameHi: 'कैज़ुअल कैनवास स्लिप-ऑन जूते',
    nameKn: 'ಕ್ಯಾಶುಯಲ್ ಕ್ಯಾನ್ವಾಸ್ ಸ್ಲಿಪ್-ಆನ್ ಶೂಗಳು',
    category: 'Footwear',
    description: 'Lightweight everyday canvas slip-on sneakers.',
    basePrice: 799,
    price: 499,
    costPrice: 380,
    discountPercent: 37,
    stock: 65,
    reorderLevel: 20,
    leadTimeDays: 6,
    primaryReturnReason: 'Size / Fit Mismatch',
  },
  {
    sku: 'BAG-VGN-12',
    name: 'Vegan Leather Office Laptop Tote Bag',
    nameHi: 'वीगन लेदर ऑफिस लैपटॉप टोट बैग',
    nameKn: 'ವೀಗನ್ ಲೆದರ್ ಆಫೀಸ್ ಲ್ಯಾಪ್‌ಟಾಪ್ ಟೋಟ್ ಬ್ಯಾಗ್',
    category: 'Bags & Luggage',
    description: 'Structured 15.6-inch laptop tote in pebbled vegan leather.',
    basePrice: 1699,
    price: 1249,
    costPrice: 620,
    discountPercent: 26,
    stock: 19,
    reorderLevel: 15,
    leadTimeDays: 5,
    primaryReturnReason: 'Courier Delivery Delay',
  },
  {
    sku: 'TSH-BLK-03',
    name: 'Pure Combed Cotton Daily T-Shirt (Pack of 3)',
    nameHi: 'प्योर कॉटन डेली टी-शर्ट (३ का पैक)',
    nameKn: 'ಪ್ಯೂರ್ ಕಾಟನ್ ಡೈಲಿ ಟೀ-ಶರ್ಟ್ (೩ ರ ಪ್ಯಾಕ್)',
    category: 'Western Wear',
    description: '180 GSM bio-washed combed cotton crew neck pack.',
    basePrice: 899,
    price: 699,
    costPrice: 380,
    discountPercent: 22,
    stock: 110,
    reorderLevel: 30,
    leadTimeDays: 4,
    primaryReturnReason: 'Quality or Fabric Expectation',
  },
  {
    sku: 'ACC-JHM-07',
    name: 'Jaipur Handcrafted Brass Jhumka Earrings',
    nameHi: 'जयपुर हस्तनिर्मित पीतल झुमका बालियां',
    nameKn: 'ಜೈಪುರ ಕೈಯಿಂದ ಮಾಡಿದ ಹಿತ್ತಾಳೆಯ ಜುಮ್ಕಾ ಓಲೆಗಳು',
    category: 'Accessories',
    description: 'Oxidized antique brass jhumka earrings with pearl drops.',
    basePrice: 599,
    price: 399,
    costPrice: 110,
    discountPercent: 33,
    stock: 140,
    reorderLevel: 40,
    leadTimeDays: 3,
    primaryReturnReason: 'Incomplete Listing Details',
  },
  {
    sku: 'BED-FLR-05',
    name: 'Jaipur Traditional Floral King Bedsheet',
    nameHi: 'जयपुर पारंपरिक फ्लोरल किंग बेडशीट',
    nameKn: 'ಜೈಪುರ ಸಾಂಪ್ರದಾಯಿಕ ಫ್ಲೋರಲ್ ಕಿಂಗ್ ಬೆಡ್‌ಶೀಟ್',
    category: 'Home & Living',
    description: '100% cotton 210 TC floral king bedsheet with 2 pillow covers.',
    basePrice: 1599,
    price: 1299,
    costPrice: 800,
    discountPercent: 18,
    stock: 30,
    reorderLevel: 10,
    leadTimeDays: 5,
    primaryReturnReason: '',
  },
  {
    sku: 'DUP-ZAR-15',
    name: 'Banarasi Chiffon Zari Border Dupatta',
    nameHi: 'बनारसी शिफॉन जरी बॉर्डर दुपट्टा',
    nameKn: 'ಬನಾರಸಿ ಶಿಫಾನ್ ಜರಿ ಬಾರ್ಡರ್ ದುಪಟ್ಟಾ',
    category: 'Ethnic Wear',
    description: 'Lightweight chiffon festive dupatta with zari woven borders.',
    basePrice: 699,
    price: 549,
    costPrice: 240,
    discountPercent: 21,
    stock: 12,
    reorderLevel: 20,
    leadTimeDays: 3,
    primaryReturnReason: 'Incomplete Listing Details',
  },
  {
    sku: 'WLT-SLM-18',
    name: 'RFID Protected Slim Bi-fold Leather Wallet',
    nameHi: 'RFID सुरक्षित स्लिम लेदर वॉलेट',
    nameKn: 'RFID ಸುರಕ್ಷಿತ ಸ್ಲಿಮ್ ಲೆದರ್ ವ್ಯಾಲೆಟ್',
    category: 'Accessories',
    description: 'Top-grain leather slim wallet with 6 card slots and RFID lining.',
    basePrice: 799,
    price: 599,
    costPrice: 260,
    discountPercent: 25,
    stock: 45,
    reorderLevel: 15,
    leadTimeDays: 4,
    primaryReturnReason: 'Incomplete Listing Details',
  },
];

// Deterministic pseudo-random generator for repeatable seed history
function createSeededRng(seed = 202611) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const CITIES = [
  { city: 'Bengaluru, Karnataka', pincode: '560034', remote: false },
  { city: 'Mumbai, Maharashtra', pincode: '400053', remote: false },
  { city: 'Pune, Maharashtra', pincode: '411001', remote: false },
  { city: 'New Delhi, Delhi', pincode: '110024', remote: false },
  { city: 'Jaipur, Rajasthan', pincode: '302001', remote: false },
  { city: 'Patna, Bihar', pincode: '800001', remote: true },
  { city: 'Rohtak, Haryana', pincode: '124001', remote: true },
  { city: 'Ranchi, Jharkhand', pincode: '834001', remote: true },
];

const CUSTOMERS = [
  'Ananya N.',
  'Kavita R.',
  'Priyanka D.',
  'Mohit S.',
  'Sneha K.',
  'Rahul V.',
  'Meera P.',
  'Rohan G.',
  'Divya M.',
  'Amit T.',
];

export const seedDemoStoreForUser = async (userId, { resetExisting = false } = {}) => {
  if (resetExisting) {
    await Order.deleteMany({ user: userId });
    await Product.deleteMany({ user: userId });
    await ActionItem.deleteMany({ user: userId });
  }

  const existingProducts = await Product.countDocuments({ user: userId });
  const existingOrders = await Order.countDocuments({ user: userId });

  if (!resetExisting && existingProducts > 0 && existingOrders > 0) {
    return {
      alreadySeeded: true,
      productsCount: existingProducts,
      ordersCount: existingOrders,
    };
  }

  // Upsert products safely without duplicating
  const productDocs = {};
  for (const p of DEMO_PRODUCTS) {
    const doc = await Product.findOneAndUpdate(
      { user: userId, sku: p.sku },
      { $setOnInsert: { ...p, user: userId } },
      { upsert: true, new: true }
    );
    productDocs[p.sku] = doc;
  }

  if (existingOrders > 0 && !resetExisting) {
    return {
      alreadySeeded: true,
      productsCount: Object.keys(productDocs).length,
      ordersCount: existingOrders,
    };
  }

  const rng = createSeededRng(42026);
  const now = new Date();
  const ordersToInsert = [];
  let seq = 98001;

  //SKU weights & trends over 60 days
  const skuConfigs = [
    { sku: 'KUR-BLU-01', baseRate: 1.5, growth: 1.8, returnProb: 0.04, rtoProb: 0.02, reason: 'Size / Fit Mismatch' },
    { sku: 'ANK-MRN-04', baseRate: 1.3, growth: 1.35, returnProb: 0.21, rtoProb: 0.06, reason: 'Size / Fit Mismatch' },
    { sku: 'SAR-GLD-02', baseRate: 0.9, growth: 1.5, returnProb: 0.05, rtoProb: 0.02, reason: 'Color Shade Looks Different' },
    { sku: 'SHO-CNV-09', baseRate: 2.3, growth: 0.85, returnProb: 0.15, rtoProb: 0.08, reason: 'Size / Fit Mismatch' },
    { sku: 'BAG-VGN-12', baseRate: 0.9, growth: 1.0, returnProb: 0.07, rtoProb: 0.11, reason: 'Courier Delivery Delay' },
    { sku: 'TSH-BLK-03', baseRate: 2.8, growth: 1.15, returnProb: 0.04, rtoProb: 0.03, reason: 'Quality or Fabric Expectation' },
    { sku: 'ACC-JHM-07', baseRate: 3.4, growth: 1.6, returnProb: 0.02, rtoProb: 0.01, reason: 'Incomplete Listing Details' },
    { sku: 'DUP-ZAR-15', baseRate: 1.2, growth: 1.45, returnProb: 0.03, rtoProb: 0.02, reason: 'Incomplete Listing Details' },
    { sku: 'WLT-SLM-18', baseRate: 1.0, growth: 1.05, returnProb: 0.03, rtoProb: 0.02, reason: 'Incomplete Listing Details' },
  ];

  // Dead stock SKU: only 2 orders 50-55 days ago
  const deadBed = productDocs['BED-FLR-05'];
  for (const daysAgo of [54, 50]) {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - daysAgo);
    dt.setHours(11, 20, 0, 0);
    ordersToInsert.push({
      user: userId,
      orderNumber: `ORD-${seq++}`,
      product: deadBed._id,
      quantity: 1,
      unitPrice: deadBed.price,
      costPrice: deadBed.costPrice,
      discount: deadBed.basePrice - deadBed.price,
      discountPercent: deadBed.discountPercent,
      shippingCost: 110,
      marketplaceFee: Math.round(deadBed.price * 0.12),
      totalAmount: deadBed.price,
      channel: 'Amazon',
      status: 'Delivered',
      paymentMethod: 'Prepaid',
      customerName: 'Sneha K.',
      customerCity: 'Pune, Maharashtra',
      customerPincode: '411001',
      isRepeatCustomer: true,
      whatsappVerified: true,
      returnReason: '',
      orderDate: dt,
    });
  }

  // Generate 60 days of realistic multi-channel orders
  for (let daysAgo = 59; daysAgo >= 0; daysAgo--) {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - daysAgo);
    const dow = dt.getUTCDay();
    const weekendBoost = dow === 0 || dow === 5 || dow === 6 ? 1.22 : 1.0;
    const progress = (59 - daysAgo) / 59; // 0 -> 1 chronological growth

    for (const cfg of skuConfigs) {
      const prod = productDocs[cfg.sku];
      const expectedPerDay = cfg.baseRate * (1 + (cfg.growth - 1) * progress) * weekendBoost * 0.52;
      const numOrders = Math.floor(expectedPerDay) + (rng() < (expectedPerDay % 1) ? 1 : 0);

      for (let k = 0; k < numOrders; k++) {
        const ordDate = new Date(dt);
        ordDate.setHours(Math.floor(9 + rng() * 12), Math.floor(rng() * 59), 0, 0);

        const chRoll = rng();
        const channel = chRoll < 0.44 ? 'Amazon' : chRoll < 0.72 ? 'Meesho' : chRoll < 0.92 ? 'Flipkart' : 'Direct';
        const isCOD = channel === 'Meesho' ? rng() < 0.62 : rng() < 0.35;
        const paymentMethod = isCOD ? 'COD' : 'Prepaid';
        const cityInfo = CITIES[Math.floor(rng() * CITIES.length)];
        const customerName = CUSTOMERS[Math.floor(rng() * CUSTOMERS.length)];
        const qty = rng() < 0.14 ? 2 : 1;

        const rtoMultiplier = (isCOD ? 2.2 : 0.45) * (cityInfo.remote ? 1.7 : 0.7);
        const effRtoProb = Math.min(0.45, cfg.rtoProb * rtoMultiplier);
        const roll = rng();

        let status = 'Delivered';
        let returnReason = '';

        if (daysAgo <= 1) {
          status = isCOD && cityInfo.remote ? 'Pending' : 'Dispatched';
        } else if (roll < effRtoProb) {
          status = 'RTO';
          returnReason = 'Courier Delivery Delay';
        } else if (roll < effRtoProb + cfg.returnProb) {
          status = 'Returned';
          returnReason = cfg.reason;
        }

        const feeRate = channel === 'Meesho' ? 0.06 : channel === 'Direct' ? 0.02 : 0.12;
        const shippingCost = cfg.sku === 'SHO-CNV-09' ? 95 : cityInfo.remote ? 95 : 70;
        const totalAmount = prod.price * qty;
        const marketplaceFee = Math.round(totalAmount * feeRate);

        ordersToInsert.push({
          user: userId,
          orderNumber: `ORD-${seq++}`,
          product: prod._id,
          quantity: qty,
          unitPrice: prod.price,
          costPrice: prod.costPrice,
          discount: (prod.basePrice - prod.price) * qty,
          discountPercent: prod.discountPercent,
          shippingCost,
          marketplaceFee,
          totalAmount,
          channel,
          status,
          paymentMethod,
          customerName,
          customerCity: cityInfo.city,
          customerPincode: cityInfo.pincode,
          isRepeatCustomer: !isCOD && rng() < 0.45,
          whatsappVerified: !isCOD || !cityInfo.remote,
          returnReason,
          orderDate: ordDate,
        });
      }
    }
  }

  // Ensure at least 4 clear pending/dispatched orders for the live RTO Risk Queue
  const highRiskSeeds = [
    {
      sku: 'BAG-VGN-12',
      customerName: 'Kavita R.',
      customerCity: 'Patna, Bihar',
      customerPincode: '800001',
      channel: 'Meesho',
      paymentMethod: 'COD',
      status: 'Pending',
      isRepeatCustomer: false,
      whatsappVerified: false,
    },
    {
      sku: 'SHO-CNV-09',
      customerName: 'Mohit S.',
      customerCity: 'Rohtak, Haryana',
      customerPincode: '124001',
      channel: 'Amazon',
      paymentMethod: 'COD',
      status: 'Pending',
      isRepeatCustomer: false,
      whatsappVerified: false,
    },
    {
      sku: 'ANK-MRN-04',
      customerName: 'Priyanka D.',
      customerCity: 'Ranchi, Jharkhand',
      customerPincode: '834001',
      channel: 'Flipkart',
      paymentMethod: 'Prepaid',
      status: 'Confirmed',
      isRepeatCustomer: false,
      whatsappVerified: true,
    },
    {
      sku: 'KUR-BLU-01',
      customerName: 'Ananya N.',
      customerCity: 'Bengaluru, Karnataka',
      customerPincode: '560034',
      channel: 'Amazon',
      paymentMethod: 'Prepaid',
      status: 'Dispatched',
      isRepeatCustomer: true,
      whatsappVerified: true,
    },
  ];

  for (const s of highRiskSeeds) {
    const prod = productDocs[s.sku];
    ordersToInsert.push({
      user: userId,
      orderNumber: `ORD-${seq++}`,
      product: prod._id,
      quantity: 1,
      unitPrice: prod.price,
      costPrice: prod.costPrice,
      discount: prod.basePrice - prod.price,
      discountPercent: prod.discountPercent,
      shippingCost: 85,
      marketplaceFee: Math.round(prod.price * 0.1),
      totalAmount: prod.price,
      channel: s.channel,
      status: s.status,
      paymentMethod: s.paymentMethod,
      customerName: s.customerName,
      customerCity: s.customerCity,
      customerPincode: s.customerPincode,
      isRepeatCustomer: s.isRepeatCustomer,
      whatsappVerified: s.whatsappVerified,
      returnReason: '',
      orderDate: new Date(),
    });
  }

  await Order.insertMany(ordersToInsert, { ordered: false });

  return {
    alreadySeeded: false,
    productsCount: Object.keys(productDocs).length,
    ordersCount: ordersToInsert.length,
  };
};

export const ensureDemoUserAndSeed = async () => {
  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = await User.create({
      name: 'Angel',
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      role: 'seller',
      businessName: "Angel's Ethnic Wardrobe & Essentials",
      gstin: '29ABCDE1234F1Z5',
      phone: '+91 98220 44900',
      preferredLanguage: 'en',
      primaryChannel: 'Amazon IN & Meesho',
      hubLocation: 'Bhiwandi Super-Hub MH-1',
    });
  }

  const seedSummary = await seedDemoStoreForUser(user._id, { resetExisting: false });
  return { user, seedSummary };
};
