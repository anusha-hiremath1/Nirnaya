import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Language,
  NavigationTab,
  DateRange,
  SalesChannel,
  Product,
  ActionItem,
  UserProfile,
  ToastNotification,
  DashboardData,
} from '../types';
import { translations, Translations } from '../translations';
import {
  authApi,
  dashboardApi,
  actionsApi,
  productsApi,
  ordersApi,
  healthApi,
  extractApiError,
} from '../services/api';
import confetti from 'canvas-confetti';

const defaultUser: UserProfile = {
  name: 'Seller',
  email: '',
  businessName: 'My E-Commerce Store',
  gstin: '',
  phone: '',
  preferredLanguage: 'en',
  primaryChannel: 'Amazon, Flipkart & Meesho',
  hubLocation: 'Bhiwandi Super-Hub MH-1',
  guardrails: {
    maxDiscount: 25,
    minMarginFloor: 18.5,
    maxAutoPOSpend: 50000,
    whatsappAlerts: true,
    dailyEmailDigest: true,
    lowStockGuardrail: true,
  },
};

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  channel: SalesChannel;
  setChannel: (channel: SalesChannel) => void;
  products: Product[];
  dashboardData: DashboardData | null;
  isLoadingData: boolean;
  dataError: string | null;
  dbConnected: boolean | null;
  dbConfigured: boolean | null;
  dbError: string | null;
  apiReachable: boolean | null;
  retryDbConnection: () => Promise<boolean>;
  dataVersion: number;
  refreshData: () => Promise<void>;
  createProduct: (payload: {
    sku?: string;
    name: string;
    category: string;
    description?: string;
    basePrice: number;
    price: number;
    costPrice: number;
    stock: number;
    reorderLevel?: number;
  }) => Promise<boolean>;
  updateProduct: (id: string, payload: Record<string, unknown>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  createOrder: (payload: {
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
  }) => Promise<boolean>;
  updateOrder: (id: string, payload: Record<string, unknown>) => Promise<boolean>;
  deleteOrder: (id: string) => Promise<boolean>;
  actionItems: ActionItem[];
  toggleActionCompleted: (id: string) => Promise<void>;
  user: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => Promise<boolean>;
  isAuthenticated: boolean;
  isAuthChecking: boolean;
  loginWithCredentials: (email: string, password: string) => Promise<boolean>;
  registerAccount: (payload: {
    name: string;
    email: string;
    password: string;
    businessName: string;
  }) => Promise<boolean>;
  demoLogin: () => Promise<boolean>;
  logout: () => Promise<void>;
  showWelcomeModal: boolean;
  setShowWelcomeModal: (show: boolean) => void;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  authModalMode: 'signin' | 'signup' | 'forgot';
  setAuthModalMode: (mode: 'signin' | 'signup' | 'forgot') => void;
  showLogoutConfirm: boolean;
  setShowLogoutConfirm: (show: boolean) => void;
  toasts: ToastNotification[];
  addToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  triggerConfetti: () => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(() => {
    return localStorage.getItem('nirnaya_sidebar_collapsed') === 'true';
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('nirnaya_language');
    if (saved === 'hi' || saved === 'kn' || saved === 'en') {
      return saved;
    }
    return 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('nirnaya_language', lang);
  };

  const t = translations[language] || translations.en;

  const [currentTab, setCurrentTab] = useState<NavigationTab>('overview');
  const [dateRange, setDateRange] = useState<DateRange>('30d');
  const [channel, setChannel] = useState<SalesChannel>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [user, setUser] = useState<UserProfile>(defaultUser);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [dbConfigured, setDbConfigured] = useState<boolean | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);

  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [dataVersion, setDataVersion] = useState<number>(0);

  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(() => {
    return localStorage.getItem('nirnaya_seen_welcome') !== 'true';
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
      const id = Date.now().toString() + Math.random().toString();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        removeToast(id);
      }, 4000);
    },
    [removeToast]
  );

  const triggerConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#073F35', '#28B99B', '#BCEBDD', '#F18D78'],
      });
    } catch {
      // safe fallback
    }
  }, []);

  const refreshData = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingData(true);
    setDataError(null);
    try {
      const [dash, actRes] = await Promise.all([
        dashboardApi.getDashboard({ dateRange, channel }),
        actionsApi.list({ channel }),
      ]);
      setDashboardData(dash);
      setActionItems(actRes.actions || []);
      setDataVersion((v) => v + 1);
    } catch (err) {
      const msg = extractApiError(err, 'Unable to load store analytics from server.');
      setDataError(msg);
    } finally {
      setIsLoadingData(false);
    }
  }, [isAuthenticated, dateRange, channel]);

  const retryDbConnection = useCallback(async (): Promise<boolean> => {
    try {
      const health = await healthApi.check(true);
      setApiReachable(true);
      setDbConnected(health.dbConnected);
      setDbConfigured(typeof health.dbConfigured === 'boolean' ? health.dbConfigured : null);
      setDbError(health.dbError || null);
      if (health.dbConnected) {
        addToast('Connected to MongoDB.', 'success');
      } else {
        addToast(
          health.dbError || 'MongoDB is not connected yet. Check MONGODB_URI and Atlas network access.',
          'warning'
        );
      }
      return health.dbConnected;
    } catch (err) {
      setApiReachable(false);
      setDbConnected(null);
      addToast(extractApiError(err, 'Unable to reach backend /api/health endpoint.'), 'error');
      return false;
    }
  }, [addToast]);

  // Initial health & session bootstrap
  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      try {
        const health = await healthApi.check();
        if (mounted) {
          setApiReachable(true);
          setDbConnected(health.dbConnected);
          setDbConfigured(typeof health.dbConfigured === 'boolean' ? health.dbConfigured : null);
          setDbError(health.dbError || null);
        }
        if (health.dbConnected) {
          try {
            const me = await authApi.getMe();
            if (mounted && me.user) {
              setUser(me.user);
              setIsAuthenticated(true);
            }
          } catch {
            // No active session cookie; user starts on LandingView
          }
        }
      } catch (err) {
        if (mounted) {
          setApiReachable(false);
          setDbConnected(null);
          setDbError(extractApiError(err, 'Unable to reach backend API server.'));
        }
      } finally {
        if (mounted) setIsAuthChecking(false);
      }
    };
    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  // Re-fetch dashboard & actions whenever authenticated or filters change
  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated, refreshData]);

  const loginWithCredentials = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await authApi.login(email, password);
      setUser(res.user);
      setIsAuthenticated(true);
      setDbConnected(true);
      addToast(
        language === 'hi'
          ? 'सफलतापूर्वक साइन इन किया!'
          : language === 'kn'
          ? 'ಯಶಸ್ವಿಯಾಗಿ ಸೈನ್ ಇನ್ ಆಗಿದೆ!'
          : 'Signed in successfully!',
        'success'
      );
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const registerAccount = async (payload: {
    name: string;
    email: string;
    password: string;
    businessName: string;
  }): Promise<boolean> => {
    try {
      const res = await authApi.register(payload);
      setUser(res.user);
      setIsAuthenticated(true);
      setDbConnected(true);
      addToast(
        language === 'hi'
          ? 'नया खाता बनाया गया!'
          : language === 'kn'
          ? 'ಹೊಸ ಖಾತೆಯನ್ನು ರಚಿಸಲಾಗಿದೆ!'
          : 'Account created successfully!',
        'success'
      );
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const demoLogin = async (): Promise<boolean> => {
    try {
      const res = await authApi.demoLogin();
      setUser(res.user);
      setIsAuthenticated(true);
      setDbConnected(true);
      addToast(
        language === 'hi'
          ? 'डेमो स्टोर में साइन इन किया गया!'
          : language === 'kn'
          ? 'ಡೆಮೊ ಸ್ಟೋರ್‌ಗೆ ಸೈನ್ ಇನ್ ಆಗಿದೆ!'
          : 'Signed into Demo Store successfully!',
        'success'
      );
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const logout = async () => {
    await authApi.logout();
    setIsAuthenticated(false);
    setUser(defaultUser);
    setDashboardData(null);
    setActionItems([]);
    setShowLogoutConfirm(false);
    addToast(
      language === 'hi'
        ? 'आप लॉगआउट हो गए हैं'
        : language === 'kn'
        ? 'ನೀವು ಲಾಗ್‌ಔಟ್ ಆಗಿದ್ದೀರಿ'
        : 'You have been logged out',
      'info'
    );
  };

  const updateUserProfile = async (updated: Partial<UserProfile>): Promise<boolean> => {
    try {
      const res = await authApi.updateProfile(updated);
      setUser(res.user);
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const createProduct = async (payload: {
    sku?: string;
    name: string;
    category: string;
    description?: string;
    basePrice: number;
    price: number;
    costPrice: number;
    stock: number;
    reorderLevel?: number;
  }): Promise<boolean> => {
    try {
      await productsApi.create(payload);
      await refreshData();
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const updateProduct = async (id: string, payload: Record<string, unknown>): Promise<boolean> => {
    try {
      await productsApi.update(id, payload);
      await refreshData();
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const deleteProduct = async (id: string): Promise<boolean> => {
    try {
      await productsApi.remove(id);
      await refreshData();
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const createOrder = async (payload: {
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
  }): Promise<boolean> => {
    try {
      await ordersApi.create(payload);
      await refreshData();
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const updateOrder = async (id: string, payload: Record<string, unknown>): Promise<boolean> => {
    try {
      await ordersApi.update(id, payload);
      await refreshData();
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const deleteOrder = async (id: string): Promise<boolean> => {
    try {
      await ordersApi.remove(id);
      await refreshData();
      return true;
    } catch (err) {
      addToast(extractApiError(err), 'error');
      return false;
    }
  };

  const toggleActionCompleted = async (id: string) => {
    try {
      const res = await actionsApi.toggle(id);
      setActionItems((prev) =>
        prev.map((item) => {
          if (item.id === id) {
            if (res.action.completed) triggerConfetti();
            return { ...item, completed: res.action.completed };
          }
          return item;
        })
      );
    } catch (err) {
      addToast(extractApiError(err), 'error');
    }
  };

  const setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>> = (val) => {
    setSidebarCollapsedState((prev) => {
      const next = typeof val === 'function' ? val(prev) : val;
      localStorage.setItem('nirnaya_sidebar_collapsed', String(next));
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        currentTab,
        setCurrentTab,
        dateRange,
        setDateRange,
        channel,
        setChannel,
        products: dashboardData?.products || [],
        dashboardData,
        isLoadingData,
        dataError,
        dbConnected,
        dbConfigured,
        dbError,
        apiReachable,
        retryDbConnection,
        dataVersion,
        refreshData,
        createProduct,
        updateProduct,
        deleteProduct,
        createOrder,
        updateOrder,
        deleteOrder,
        actionItems,
        toggleActionCompleted,
        user,
        updateUserProfile,
        isAuthenticated,
        isAuthChecking,
        loginWithCredentials,
        registerAccount,
        demoLogin,
        logout,
        showWelcomeModal,
        setShowWelcomeModal,
        showAuthModal,
        setShowAuthModal,
        authModalMode,
        setAuthModalMode,
        showLogoutConfirm,
        setShowLogoutConfirm,
        toasts,
        addToast,
        removeToast,
        searchQuery,
        setSearchQuery,
        triggerConfetti,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileSidebarOpen,
        setMobileSidebarOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
