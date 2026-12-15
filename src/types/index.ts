export type Language = 'en' | 'hi' | 'kn';

export type NavigationTab =
  | 'overview'
  | 'profit'
  | 'sales'
  | 'discounts'
  | 'demand'
  | 'stock'
  | 'returns'
  | 'reasons'
  | 'products'
  | 'whatif'
  | 'explain'
  | 'copilot'
  | 'actions'
  | 'orders'
  | 'upload'
  | 'settings';

export type DateRange = 'today' | '7d' | '30d' | '90d';
export type SalesChannel = 'all' | 'amazon' | 'flipkart' | 'meesho' | 'direct';
export type ForecastHorizon = 7 | 15 | 30;

export interface Product {
  id: string;
  sku: string;
  name: string;
  nameHi: string;
  nameKn: string;
  category: string;
  description?: string;
  basePrice: number;
  sellingPrice: number;
  price: number;
  costPrice: number;
  discountPercent: number;
  stockQuantity: number;
  stock: number;
  reorderLevel: number;
  leadTimeDays?: number;
  dailyVelocity: number;
  daysOfStockLeft: number;
  monthlySales: number;
  totalOrders: number;
  revenue: number;
  profit: number;
  profitMargin: number;
  returnRate: number;
  rtoRate: number;
  lifecycleStage: 'growing' | 'stable' | 'declining' | 'dead';
  primaryReturnReason: string;
  demandTrend: 'up' | 'down' | 'steady';
  image?: string;
  createdAt?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  product: {
    id: string;
    name: string;
    nameHi?: string;
    nameKn?: string;
    sku: string;
    category: string;
    price?: number;
    stock?: number;
  } | null;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  discount: number;
  discountPercent: number;
  shippingCost: number;
  marketplaceFee: number;
  totalAmount: number;
  channel: 'Amazon' | 'Flipkart' | 'Meesho' | 'Direct';
  status: 'Pending' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Returned' | 'RTO' | 'Cancelled';
  paymentMethod: 'Prepaid' | 'COD';
  customerName: string;
  customerCity: string;
  customerPincode: string;
  isRepeatCustomer: boolean;
  whatsappVerified: boolean;
  returnReason: string;
  orderDate: string;
  createdAt: string;
}

export interface ActionItem {
  id: string;
  actionKey?: string;
  title: string;
  titleHi: string;
  titleKn: string;
  description: string;
  descriptionHi: string;
  descriptionKn: string;
  reason: string;
  reasonHi: string;
  reasonKn: string;
  relatedSku: string;
  relatedProductName: string;
  priority: 'urgent' | 'important' | 'normal';
  expectedBenefit: string;
  expectedBenefitHi: string;
  expectedBenefitKn: string;
  category: 'stock' | 'discount' | 'return' | 'pricing' | 'marketing';
  completed: boolean;
  dateAdded: string;
}

export interface RecommendationItem extends ActionItem {
  evidence: { label: string; value: string }[];
  whyDidItHappen: string;
  whatWillHappenNext: string;
  whatShouldIDo: string;
}

export interface DashboardKPIs {
  totalSales: number;
  totalOrders: number;
  totalUnits: number;
  totalProducts: number;
  totalExpenses: number;
  totalProfit: number;
  profitMargin: number;
  avgOrderValue: number;
  salesGrowthPercent: number;
  lowStockCount: number;
  returnRate: number;
  returnedOrders: number;
  rtoRate: number;
  rtoOrders: number;
  reverseLogisticsLoss: number;
  codRtoRate: number;
  prepaidRtoRate: number;
}

export interface DashboardData {
  kpis: DashboardKPIs;
  expenseBreakdown: {
    productCost: number;
    shippingCost: number;
    platformFee: number;
    returnsLoss: number;
  };
  dailyTrend: {
    isoDate: string;
    date: string;
    sales: number;
    profit: number;
    orders: number;
  }[];
  categoryDistribution: {
    name: string;
    amount: number;
    orders: number;
    value: number;
    color: string;
  }[];
  channelDistribution: {
    channel: string;
    orders: number;
    revenue: number;
    sharePercent: number;
    rtoRate: number;
    returnRate: number;
  }[];
  returnReasons: {
    reason: string;
    reasonHi: string;
    reasonKn: string;
    count: number;
    percentage: number;
    impactRupees: number;
    action: string;
  }[];
  products: Product[];
  topSellingProducts: Product[];
  slowSellingProducts: Product[];
  recentOrders: {
    id: string;
    orderNumber: string;
    sku: string;
    productName: string;
    quantity: number;
    totalAmount: number;
    channel: string;
    status: string;
    paymentMethod: string;
    orderDate: string;
  }[];
  recommendations: RecommendationItem[];
}

export interface SalesForecastResponse {
  horizonDays: number;
  insufficientData: boolean;
  message?: string;
  methodology: string;
  historicalDaysCount: number;
  ordersAnalyzed: number;
  trendDirection: 'increasing' | 'decreasing' | 'stable' | 'insufficient_data';
  growthRatePercent: number;
  recentDailyAverage?: number;
  totalPredictedRevenue: number;
  totalPredictedOrders: number;
  confidenceScore: number;
  historical: { isoDate: string; date: string; sales: number; profit: number; orders: number }[];
  backtest: { isoDate: string; date: string; actual: number; predicted: number }[];
  forecast: {
    isoDate: string;
    date: string;
    predictedRevenue: number;
    lowerBound: number;
    upperBound: number;
    predictedOrders: number;
  }[];
  validation: {
    sufficientForBacktest: boolean;
    trainDays: number;
    testDays: number;
    mae: number | null;
    rmse: number | null;
    mape: number | null;
  };
}

export interface DemandPredictionItem {
  productId: string;
  sku: string;
  name: string;
  nameHi: string;
  nameKn: string;
  category: string;
  currentStock: number;
  reorderLevel: number;
  dailyVelocity: number;
  daysOfStockLeft: number;
  recent15Units: number;
  prior15Units: number;
  growthPercent: number;
  trend: 'increasing' | 'declining' | 'steady';
  predictedUnits: number;
  predictedRevenue: number;
  recommendedStock: number;
  recommendedReorderQty: number;
  stockoutRisk: 'high' | 'medium' | 'low';
  confidence: string;
  sufficientData: boolean;
}

export interface DemandPredictionResponse {
  horizonDays: number;
  insufficientData: boolean;
  methodology: string;
  summary: {
    totalProducts: number;
    risingCount: number;
    decliningCount: number;
    highStockoutRiskCount: number;
    totalPredictedUnits: number;
    totalPredictedRevenue: number;
  };
  products: DemandPredictionItem[];
  rising: DemandPredictionItem[];
  declining: DemandPredictionItem[];
  stockoutWarnings: DemandPredictionItem[];
}

export interface ReturnRiskOrder {
  id: string;
  orderId: string;
  customerName: string;
  city: string;
  sku: string;
  productName: string;
  channel: string;
  amount: number;
  paymentMethod: 'COD' | 'Prepaid';
  status: string;
  rawStatus: string;
  whatsappVerified: boolean;
  riskScore: number;
  riskLevel: 'high' | 'medium' | 'low';
  reason: string;
  contributingFactors: string[];
}

export interface ReturnPredictionResponse {
  sufficientData: boolean;
  totalHistoricalOrders: number;
  note: string;
  kpis: {
    returnRate: number;
    returnedOrders: number;
    rtoRate: number;
    rtoOrders: number;
    totalOrders: number;
    reverseLogisticsLoss: number;
    codRtoRate: number;
    prepaidRtoRate: number;
  };
  channelRiskBreakdown: {
    channel: string;
    totalOrders: number;
    returnRate: number;
    rtoRate: number;
  }[];
  riskOrders: ReturnRiskOrder[];
  returnReasons: DashboardData['returnReasons'];
}

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  role?: string;
  businessName: string;
  gstin: string;
  phone: string;
  preferredLanguage: Language;
  primaryChannel: string;
  hubLocation: string;
  guardrails: {
    maxDiscount: number;
    minMarginFloor: number;
    maxAutoPOSpend: number;
    whatsappAlerts: boolean;
    dailyEmailDigest: boolean;
    lowStockGuardrail: boolean;
  };
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}
