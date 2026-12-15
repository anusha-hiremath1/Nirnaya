import axios from 'axios';
import {
  DateRange,
  SalesChannel,
  ForecastHorizon,
  DashboardData,
  Product,
  OrderRecord,
  ActionItem,
  UserProfile,
  SalesForecastResponse,
  DemandPredictionResponse,
  ReturnPredictionResponse,
  RecommendationItem,
} from '../types';

export const resolveApiBaseUrl = (
  envBaseUrl: string | undefined = import.meta.env?.VITE_API_BASE_URL,
  loc: { protocol: string; hostname: string; port: string; origin: string } | undefined =
    typeof window !== 'undefined' ? window.location : undefined
): string => {
  const raw = (envBaseUrl || '').trim().replace(/\/+$/, '');
  if (!raw) return '';

  const isLocalHost = (host: string) =>
    host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1';

  let normalized = raw.replace(/\/api$/i, '');
  if (!normalized) return '';
  if (!/^https?:\/\//i.test(normalized) && !normalized.startsWith('/')) {
    const bareHost = normalized.split('/')[0].split(':')[0];
    const scheme = isLocalHost(bareHost) ? 'http://' : 'https://';
    normalized = `${scheme}${normalized}`;
  }
  if (!loc) return normalized;

  try {
    const parsed = new URL(normalized, loc.origin);
    const targetIsLocal = isLocalHost(parsed.hostname);
    const pageIsLocal = isLocalHost(loc.hostname);

    // When running in a hosted preview/production origin (e.g. *.run.app or *.onrender.com),
    // a localhost VITE_API_BASE_URL cannot reach the backend from the user's browser;
    // use same-origin relative /api requests instead.
    if (targetIsLocal && !pageIsLocal) {
      return '';
    }

    const targetPort = parsed.port || (parsed.protocol === 'https:' ? '443' : '80');
    const pagePort = loc.port || (loc.protocol === 'https:' ? '443' : '80');
    if (targetIsLocal && pageIsLocal && targetPort === pagePort) {
      return '';
    }

    if (parsed.origin === loc.origin) {
      return '';
    }

    return normalized;
  } catch {
    return normalized;
  }
};

const BASE_URL = resolveApiBaseUrl();

// In-memory Bearer token (never persisted to localStorage/sessionStorage)
let inMemoryToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  inMemoryToken = token;
};

export const getAuthToken = () => inMemoryToken;

const apiClient = axios.create({
  baseURL: `${BASE_URL}/api`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  if (inMemoryToken) {
    config.headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return config;
});

export const extractApiError = (error: unknown, fallback = 'Request failed. Please try again.'): string => {
  if (axios.isAxiosError(error)) {
    const serverMsg = error.response?.data?.message;
    if (typeof serverMsg === 'string' && serverMsg.trim()) {
      return serverMsg;
    }
    if (error.response?.status === 503) {
      return 'Database is not connected yet. Please configure MONGODB_URI.';
    }
    if (error.message) return error.message;
  }
  if (error instanceof Error) return error.message;
  return fallback;
};

export const healthApi = {
  check: async (
    retry = false
  ): Promise<{
    status: string;
    dbConnected: boolean;
    dbConfigured?: boolean;
    dbError?: string | null;
    geminiConfigured: boolean;
  }> => {
    const { data } = await apiClient.get(retry ? '/health?retry=1' : '/health');
    if (!data || typeof data.dbConnected !== 'boolean') {
      throw new Error('Invalid health check response from backend API.');
    }
    return data;
  },
};

export const authApi = {
  login: async (email: string, password: string): Promise<{ token: string; user: UserProfile }> => {
    const { data } = await apiClient.post('/auth/login', { email, password });
    setAuthToken(data.token);
    return data;
  },
  register: async (payload: {
    name: string;
    email: string;
    password: string;
    businessName: string;
  }): Promise<{ token: string; user: UserProfile }> => {
    const { data } = await apiClient.post('/auth/register', payload);
    setAuthToken(data.token);
    return data;
  },
  demoLogin: async (): Promise<{ token: string; user: UserProfile }> => {
    const { data } = await apiClient.post('/auth/demo-login');
    setAuthToken(data.token);
    return data;
  },
  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      setAuthToken(null);
    }
  },
  getMe: async (): Promise<{ user: UserProfile }> => {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },
  updateProfile: async (payload: Partial<UserProfile>): Promise<{ user: UserProfile }> => {
    const { data } = await apiClient.put('/auth/profile', payload);
    return data;
  },
};

export const dashboardApi = {
  getDashboard: async (params: { dateRange?: DateRange; channel?: SalesChannel } = {}): Promise<DashboardData> => {
    const { data } = await apiClient.get('/dashboard', { params });
    return data;
  },
};

export const productsApi = {
  list: async (params: {
    dateRange?: DateRange;
    channel?: SalesChannel;
    category?: string;
    search?: string;
  } = {}): Promise<{ products: Product[] }> => {
    const { data } = await apiClient.get('/products', { params });
    return data;
  },
  create: async (payload: {
    sku?: string;
    name: string;
    category: string;
    description?: string;
    basePrice: number;
    price: number;
    costPrice: number;
    stock: number;
    reorderLevel?: number;
  }): Promise<{ product: Product }> => {
    const { data } = await apiClient.post('/products', payload);
    return data;
  },
  update: async (id: string, payload: Record<string, unknown>): Promise<{ product: Product }> => {
    const { data } = await apiClient.put(`/products/${id}`, payload);
    return data;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/products/${id}`);
  },
};

export const ordersApi = {
  list: async (params: {
    dateRange?: DateRange;
    channel?: SalesChannel;
    status?: string;
    paymentMethod?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    limit?: number;
  } = {}): Promise<{ orders: OrderRecord[]; totalCount: number }> => {
    const { data } = await apiClient.get('/orders', { params });
    return data;
  },
  create: async (payload: {
    productId: string;
    quantity: number;
    unitPrice?: number;
    discount?: number;
    discountPercent?: number;
    channel: string;
    status?: string;
    paymentMethod: string;
    customerName?: string;
    customerCity?: string;
    customerPincode?: string;
    orderDate?: string;
  }): Promise<{ order: OrderRecord }> => {
    const { data } = await apiClient.post('/orders', payload);
    return data;
  },
  update: async (id: string, payload: Record<string, unknown>): Promise<{ order: OrderRecord }> => {
    const { data } = await apiClient.put(`/orders/${id}`, payload);
    return data;
  },
  remove: async (id: string): Promise<{ message?: string; stockRestored?: number }> => {
    const { data } = await apiClient.delete(`/orders/${id}`);
    return data;
  },
};

export const predictionsApi = {
  sales: async (params: { horizon?: ForecastHorizon; channel?: SalesChannel } = {}): Promise<SalesForecastResponse> => {
    const { data } = await apiClient.get('/predictions/sales', { params });
    return data;
  },
  demand: async (params: { horizon?: ForecastHorizon; channel?: SalesChannel } = {}): Promise<DemandPredictionResponse> => {
    const { data } = await apiClient.get('/predictions/demand', { params });
    return data;
  },
  returns: async (params: { channel?: SalesChannel } = {}): Promise<ReturnPredictionResponse> => {
    const { data } = await apiClient.get('/predictions/returns', { params });
    return data;
  },
  products: async (params: { channel?: SalesChannel } = {}) => {
    const { data } = await apiClient.get('/predictions/products', { params });
    return data;
  },
  recommendations: async (params: { channel?: SalesChannel } = {}): Promise<{ recommendations: RecommendationItem[] }> => {
    const { data } = await apiClient.get('/predictions/recommendations', { params });
    return data;
  },
};

export const copilotApi = {
  ask: async (payload: {
    question: string;
    language: string;
  }): Promise<{
    answer: string;
    fallbackUsed?: boolean;
    fallbackReason?: string | null;
    contextUsed?: { ordersAnalyzed: number; productsAnalyzed: number; forecastHorizon: string };
  }> => {
    const { data } = await apiClient.post('/copilot/ask', payload);
    return data;
  },
};

export const actionsApi = {
  list: async (params: { channel?: SalesChannel } = {}): Promise<{ actions: ActionItem[] }> => {
    const { data } = await apiClient.get('/actions', { params });
    return data;
  },
  toggle: async (id: string): Promise<{ action: { id: string; completed: boolean } }> => {
    const { data } = await apiClient.patch(`/actions/${id}`);
    return data;
  },
};

export const uploadApi = {
  uploadCsv: async (payload: { category: string; csvText: string; fileName: string }) => {
    const { data } = await apiClient.post('/upload/csv', payload);
    return data;
  },
  reloadDemo: async () => {
    const { data } = await apiClient.post('/upload/seed-demo');
    return data;
  },
};
