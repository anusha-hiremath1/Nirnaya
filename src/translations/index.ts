import { Language } from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  threeQuestions: {
    q1: string;
    q2: string;
    q3: string;
  };
  welcome: {
    greeting: string;
    chooseLang: string;
    startBtn: string;
    description: string;
    demoNote: string;
  };
  greeting: {
    hello: string;
    todaySummary: string;
  };
  nav: {
    overview: string;
    profit: string;
    sales: string;
    discounts: string;
    demand: string;
    stock: string;
    returns: string;
    reasons: string;
    products: string;
    whatif: string;
    explain: string;
    copilot: string;
    actions: string;
    orders: string;
    upload: string;
    reports: string;
    settings: string;
    logout: string;
    channelAll: string;
    liveSync: string;
    exportReport: string;
  };
  navSections: {
    overview: string;
    businessIntelligence: string;
    predictiveAnalytics: string;
    aiDecisionSupport: string;
    management: string;
  };
  filters: {
    dateRange: string;
    today: string;
    last7Days: string;
    last30Days: string;
    last3Months: string;
    allChannels: string;
    searchPlaceholder: string;
  };
  kpi: {
    totalSales: string;
    totalOrders: string;
    actualProfit: string;
    profitMargin: string;
    lowStockItems: string;
    returnRate: string;
    rtoRate: string;
    avgOrderValue: string;
    comparedToPrev: string;
    urgentAttention: string;
  };
  profitView: {
    title: string;
    subtitle: string;
    totalEarned: string;
    totalExpenses: string;
    moneyKept: string;
    expenseBreakdown: string;
    productCost: string;
    shippingCost: string;
    platformFee: string;
    returnsLoss: string;
    packagingCost: string;
    mostProfitable: string;
    lossMaking: string;
    tableTitle: string;
    colProduct: string;
    colSellingPrice: string;
    colCostPrice: string;
    colMargin: string;
    colProfit: string;
    colStatus: string;
  };
  salesView: {
    title: string;
    subtitle: string;
    salesTrends: string;
    categorySales: string;
    bestSellers: string;
    slowSellers: string;
    unitsSold: string;
  };
  discountView: {
    title: string;
    subtitle: string;
    activeDiscounts: string;
    profitableDiscounts: string;
    lossWarning: string;
    suggestionIncrease: string;
    suggestionReduce: string;
    suggestionStop: string;
    impactSummary: string;
  };
  demandView: {
    title: string;
    subtitle: string;
    likelyToSellMore: string;
    likelyToSellLess: string;
    forecastNext30: string;
    predictedDemand: string;
    confidence: string;
    peakSeasonNotice: string;
  };
  stockView: {
    title: string;
    subtitle: string;
    availableStock: string;
    outOfStockSoon: string;
    overstocked: string;
    deadStock: string;
    suggestedReorder: string;
    reorderInDays: string;
    createPOBtn: string;
    poSuccessMsg: string;
  };
  returnsView: {
    title: string;
    subtitle: string;
    ordersAtRisk: string;
    riskLow: string;
    riskMedium: string;
    riskHigh: string;
    rtoCostWarning: string;
    codVsPrepaid: string;
    verifyOrderBtn: string;
  };
  reasonsView: {
    title: string;
    subtitle: string;
    topReasonsTitle: string;
    sizeIssue: string;
    qualityIssue: string;
    colorIssue: string;
    descriptionIssue: string;
    delayIssue: string;
    howToFix: string;
  };
  productsView: {
    title: string;
    subtitle: string;
    stageGrowing: string;
    stageStable: string;
    stageDeclining: string;
    stageDead: string;
    adviceGrowing: string;
    adviceDeclining: string;
  };
  whatifView: {
    title: string;
    subtitle: string;
    sliderPrice: string;
    sliderDiscount: string;
    sliderStock: string;
    sliderShipping: string;
    currentResult: string;
    expectedResult: string;
    profitDifference: string;
    resetBtn: string;
    applyAdvice: string;
  };
  explainView: {
    title: string;
    subtitle: string;
    badgeWhy: string;
    badgeNext: string;
    badgeAction: string;
    evidenceHeading: string;
  };
  copilotView: {
    title: string;
    subtitle: string;
    placeholder: string;
    sendBtn: string;
    suggestedPromptsTitle: string;
    sampleQ1: string;
    sampleQ2: string;
    sampleQ3: string;
    sampleQ4: string;
    clearChat: string;
    typing: string;
  };
  actionCenter: {
    title: string;
    subtitle: string;
    urgentBadge: string;
    importantBadge: string;
    normalBadge: string;
    markDone: string;
    completedBadge: string;
    whyThisMatters: string;
    expectedGain: string;
    allCaughtUp: string;
  };
  dataUpload: {
    title: string;
    subtitle: string;
    dragDropText: string;
    browseFiles: string;
    sampleDataNotice: string;
    loadDemoBtn: string;
    checkMissing: string;
    checkDuplicates: string;
    recordsPreview: string;
    uploadCategory: string;
    categoryOrders: string;
    categoryProducts: string;
    categoryInventory: string;
    categoryReturns: string;
    categoryExpenses: string;
    healthScore: string;
    downloadSampleCsv: string;
  };
  reportsSettings: {
    title: string;
    subtitle: string;
    profileTitle: string;
    storeName: string;
    ownerName: string;
    email: string;
    phone: string;
    gstin: string;
    hubLocation: string;
    guardrailsTitle: string;
    guardrailDesc: string;
    maxDiscountLimit: string;
    minMarginFloor: string;
    maxAutoPO: string;
    whatsappAlerts: string;
    dailyDigest: string;
    downloadReportBtn: string;
    saveChangesBtn: string;
    saveSuccess: string;
  };
  auth: {
    signIn: string;
    signUp: string;
    logout: string;
    logoutConfirmTitle: string;
    logoutConfirmDesc: string;
    cancelBtn: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    fullName: string;
    rememberMe: string;
    forgotPassword: string;
    noAccount: string;
    hasAccount: string;
    quickDemoLogin: string;
  };
  common: {
    demoDataBadge: string;
    currency: string;
    pieces: string;
    days: string;
    loading: string;
    save: string;
    close: string;
    viewDetails: string;
    takeAction: string;
    status: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: 'NirnayaAI',
    tagline: 'Turn Data Into Decisions',
    threeQuestions: {
      q1: '1. WHY DID IT HAPPEN?',
      q2: '2. WHAT WILL HAPPEN NEXT?',
      q3: '3. WHAT SHOULD I DO?',
    },
    welcome: {
      greeting: 'NAMASTE! WELCOME TO NIRNAYAAI',
      chooseLang: 'Choose your preferred language to continue.',
      startBtn: 'Get Started',
      description: 'Your intelligent assistant to make every e-commerce sale more profitable and stress-free.',
      demoNote: 'English, Hindi, and Kannada are fully supported. You can change your language anytime from the top bar.',
    },
    greeting: {
      hello: 'Hello',
      todaySummary: "Here's how your business is doing today.",
    },
    nav: {
      overview: 'Overview',
      profit: 'Know Your Profit',
      sales: 'Understand Your Sales',
      discounts: 'Are Discounts Helping?',
      demand: 'What Will Sell Next?',
      stock: 'Manage Your Stock',
      returns: 'Orders That May Come Back',
      reasons: 'Why Returns Happen?',
      products: 'How Products Are Doing',
      whatif: 'Try a Business Change',
      explain: 'Why We Suggest This?',
      copilot: 'Ask NirnayaAI',
      actions: 'What Should You Do Today?',
      orders: 'Orders Management',
      upload: 'Upload Your Business Data',
      reports: 'Reports & Settings',
      settings: 'Settings',
      logout: 'Logout',
      channelAll: 'All Channels',
      liveSync: 'Live Store Sync',
      exportReport: 'Export PDF / CSV',
    },
    navSections: {
      overview: 'OVERVIEW',
      businessIntelligence: 'BUSINESS INTELLIGENCE',
      predictiveAnalytics: 'PREDICTIVE ANALYTICS',
      aiDecisionSupport: 'AI DECISION SUPPORT',
      management: 'MANAGEMENT',
    },
    filters: {
      dateRange: 'Time Period',
      today: 'Today',
      last7Days: 'Last 7 Days',
      last30Days: 'Last 30 Days',
      last3Months: 'Last 3 Months',
      allChannels: 'All Marketplaces',
      searchPlaceholder: 'Search product by name or SKU...',
    },
    kpi: {
      totalSales: 'Total Sales Earned',
      totalOrders: 'Total Orders Received',
      actualProfit: 'Actual Money Kept (Profit)',
      profitMargin: 'Profit Margin',
      lowStockItems: 'Products Low on Stock',
      returnRate: 'Customer Return Rate',
      rtoRate: 'Orders Coming Back (RTO)',
      avgOrderValue: 'Average Order Value',
      comparedToPrev: 'vs previous period',
      urgentAttention: 'Needs attention',
    },
    profitView: {
      title: 'Know Your Profit',
      subtitle: 'See exactly where your money came from and where it was spent.',
      totalEarned: 'Total Money From Sales',
      totalExpenses: 'Total Expenses Incurred',
      moneyKept: 'Real Profit in Your Pocket',
      expenseBreakdown: 'Where Did Your Money Go?',
      productCost: 'Product Buying Cost',
      shippingCost: 'Courier & Shipping',
      platformFee: 'Marketplace Fees & Ads',
      returnsLoss: 'Lost on Returns & RTO',
      packagingCost: 'Boxes & Packaging',
      mostProfitable: 'Top Money-Makers',
      lossMaking: 'Products Causing Losses',
      tableTitle: 'Item-by-Item Profit Breakdown',
      colProduct: 'Product Name',
      colSellingPrice: 'Selling Price',
      colCostPrice: 'Cost Price',
      colMargin: 'Net Margin',
      colProfit: 'Total Net Profit',
      colStatus: 'Health',
    },
    salesView: {
      title: 'Understand Your Sales',
      subtitle: 'Track your top items, sales speed, and which categories are growing.',
      salesTrends: 'Daily Sales Growth',
      categorySales: 'Sales by Product Category',
      bestSellers: 'Top 5 Fast Sellers',
      slowSellers: 'Slow Moving Products',
      unitsSold: 'units sold',
    },
    discountView: {
      title: 'Are Your Discounts Helping?',
      subtitle: 'Make sure your sale price attracts customers without eating up your earnings.',
      activeDiscounts: 'Products Currently on Discount',
      profitableDiscounts: 'Healthy Discounts (Profitable)',
      lossWarning: 'High Risk: Discount Eating All Margin',
      suggestionIncrease: 'Can increase discount slightly to boost volume',
      suggestionReduce: 'Reduce discount by 5-10% to protect profit',
      suggestionStop: 'Stop discount immediately – currently losing money per piece',
      impactSummary: 'Estimated profit impact if suggestions are applied',
    },
    demandView: {
      title: 'What Will Sell Next?',
      subtitle: 'Plan ahead based on customer shopping trends for the next 30 days.',
      likelyToSellMore: 'Products Likely to Sell More (Surge Ahead)',
      likelyToSellLess: 'Products Likely to Slow Down',
      forecastNext30: 'Expected Next 30-Day Sales Demand',
      predictedDemand: 'Estimated Demand',
      confidence: 'Forecast Confidence',
      peakSeasonNotice: 'Festive season & weekend spikes detected in customer searches.',
    },
    stockView: {
      title: 'Manage Your Stock',
      subtitle: 'Avoid running out of popular items and keep money from getting trapped in dead stock.',
      availableStock: 'Total Items in Warehouse',
      outOfStockSoon: 'At Risk of Stockout Soon',
      overstocked: 'Overstocked Items',
      deadStock: 'Dead Stock (No sales in 45 days)',
      suggestedReorder: 'Suggested Reorder Quantity',
      reorderInDays: 'Days of Stock Remaining',
      createPOBtn: 'Create Reorder PO',
      poSuccessMsg: 'Purchase order simulated and added to draft!',
    },
    returnsView: {
      title: 'Orders That May Come Back',
      subtitle: 'Identify high-risk orders before dispatching to save courier charges.',
      ordersAtRisk: 'Orders at High Risk of RTO / Return',
      riskLow: 'Low Risk',
      riskMedium: 'Medium Risk',
      riskHigh: 'High Risk (Verify before shipping)',
      rtoCostWarning: 'You spent ₹21,600 on reverse shipping this month.',
      codVsPrepaid: 'Cash on Delivery (COD) has 3.8x higher RTO risk than Prepaid orders.',
      verifyOrderBtn: 'Send WhatsApp Confirmation',
    },
    reasonsView: {
      title: 'Why Are Returns Happening?',
      subtitle: 'Find out the exact complaints customers have and how to fix them easily.',
      topReasonsTitle: 'Main Reasons Customers Send Items Back',
      sizeIssue: 'Size / Fit Mismatch',
      qualityIssue: 'Fabric / Quality Not as Expected',
      colorIssue: 'Color Looks Different in Real Life',
      descriptionIssue: 'Inaccurate Listing Details',
      delayIssue: 'Delivery Took Too Long',
      howToFix: 'Simple Fix Recommendation',
    },
    productsView: {
      title: 'How Are Your Products Doing?',
      subtitle: 'See which products are growing heroes and which need a clearance sale.',
      stageGrowing: 'Growing (High Demand)',
      stageStable: 'Stable (Consistent Sales)',
      stageDeclining: 'Declining (Losing Interest)',
      stageDead: 'Dead Stock (Needs Clearance)',
      adviceGrowing: 'Maintain healthy stock and run targeted ads.',
      adviceDeclining: 'Bundle with popular items or run a flash sale to free up cash.',
    },
    whatifView: {
      title: 'Try a Business Change (What-If)',
      subtitle: 'Enter target prices, discounts, or order volume to preview profit impact before making a move.',
      sliderPrice: 'Selling Price (₹)',
      sliderDiscount: 'Discount Percentage (%)',
      sliderStock: 'Reorder Stock Pieces',
      sliderShipping: 'Shipping Cost per Order (₹)',
      currentResult: 'Current Business Outcome',
      expectedResult: 'Predicted Result After Change',
      profitDifference: 'Estimated Change in Monthly Profit',
      resetBtn: 'Reset to Original',
      applyAdvice: 'This change is projected to safely boost your net earnings.',
    },
    explainView: {
      title: 'Why Are We Suggesting This?',
      subtitle: 'Every recommendation is backed by clear numbers so you can trust the decision.',
      badgeWhy: '1. WHY DID IT HAPPEN?',
      badgeNext: '2. WHAT WILL HAPPEN NEXT?',
      badgeAction: '3. WHAT SHOULD I DO?',
      evidenceHeading: 'Data Evidence from Your Store',
    },
    copilotView: {
      title: 'Ask NirnayaAI',
      subtitle: 'Your friendly 24/7 business advisor. Ask anything about your store in simple words.',
      placeholder: 'Ask a question (e.g. Which product is causing my biggest loss?)...',
      sendBtn: 'Ask Now',
      suggestedPromptsTitle: 'Frequently Asked Questions',
      sampleQ1: 'Which product is causing my biggest loss?',
      sampleQ2: 'Which product should I reorder immediately?',
      sampleQ3: 'Why are my customer returns increasing?',
      sampleQ4: 'What happens if I reduce my discount on kurtas?',
      clearChat: 'Clear Conversation',
      typing: 'NirnayaAI is analyzing your store data...',
    },
    actionCenter: {
      title: 'What Should You Do Today?',
      subtitle: 'Prioritized daily action items so you spend 10 minutes and save thousands of rupees.',
      urgentBadge: 'Urgent Action Needed',
      importantBadge: 'Important Improvement',
      normalBadge: 'Recommended Next Step',
      markDone: 'Mark as Done',
      completedBadge: 'Completed',
      whyThisMatters: 'Why this matters',
      expectedGain: 'Expected Gain',
      allCaughtUp: 'Great job! All high-priority actions for today are completed.',
    },
    dataUpload: {
      title: 'Upload Your Business Data',
      subtitle: 'Upload CSV or Excel files from Amazon, Flipkart, Meesho, or your billing software.',
      dragDropText: 'Drag & drop your CSV or Excel file here, or click to browse',
      browseFiles: 'Browse Files',
      sampleDataNotice: 'Already loaded with realistic demo store data. You can upload custom files anytime.',
      loadDemoBtn: 'Reload Sample E-Commerce Data',
      checkMissing: 'Missing Fields Check',
      checkDuplicates: 'Duplicate Records Check',
      recordsPreview: 'Recent Data Preview',
      uploadCategory: 'Select Data Category',
      categoryOrders: 'Orders Data',
      categoryProducts: 'Products & Price Catalog',
      categoryInventory: 'Warehouse Inventory',
      categoryReturns: 'Returns & RTO Log',
      categoryExpenses: 'Courier & Ad Expenses',
      healthScore: 'Data Quality Health',
      downloadSampleCsv: 'Download Sample Template',
    },
    reportsSettings: {
      title: 'Reports & Settings',
      subtitle: 'Manage your business profile and export store performance reports.',
      profileTitle: 'Business Profile',
      storeName: 'Store Name',
      ownerName: 'Owner / Operator Name',
      email: 'Email Address',
      phone: 'WhatsApp / Phone Number',
      gstin: 'GSTIN Number',
      hubLocation: 'Primary Fulfillment Hub',
      guardrailsTitle: 'Operational Safety Guardrails',
      guardrailDesc: 'Protect your store from accidental heavy discounts and sudden inventory dry-outs.',
      maxDiscountLimit: 'Max Allowable Discount Limit (%)',
      minMarginFloor: 'Minimum Net Profit Margin Floor (%)',
      maxAutoPO: 'Maximum Single PO Spend Cap (₹)',
      whatsappAlerts: 'WhatsApp Anomaly Alerts',
      dailyDigest: 'Daily Morning Business Digest',
      downloadReportBtn: 'Download Summary Report',
      saveChangesBtn: 'Save Settings',
      saveSuccess: 'Settings saved successfully!',
    },
    auth: {
      signIn: 'Sign In to NirnayaAI',
      signUp: 'Create Your Free Account',
      logout: 'Logout',
      logoutConfirmTitle: 'Are you sure you want to log out?',
      logoutConfirmDesc: 'You will need to sign in again to view your store insights.',
      cancelBtn: 'Cancel',
      emailPlaceholder: 'Enter your email address',
      passwordPlaceholder: 'Enter your password',
      fullName: 'Full Name',
      rememberMe: 'Remember my login',
      forgotPassword: 'Forgot password?',
      noAccount: "Don't have an account? Sign up",
      hasAccount: 'Already have an account? Sign in',
      quickDemoLogin: 'One-Click Demo Store Sign In',
    },
    common: {
      demoDataBadge: 'Demo Store Active',
      currency: '₹',
      pieces: 'pcs',
      days: 'days',
      loading: 'Loading data...',
      save: 'Save',
      close: 'Close',
      viewDetails: 'View Details',
      takeAction: 'Take Action',
      status: 'Status',
    },
  },
  hi: {
    appName: 'निर्णयAI',
    tagline: 'डेटा से सही निर्णय लें',
    threeQuestions: {
      q1: '१. ऐसा क्यों हुआ? (WHY DID IT HAPPEN?)',
      q2: '२. आगे क्या होगा? (WHAT WILL HAPPEN NEXT?)',
      q3: '३. अब मुझे क्या करना चाहिए? (WHAT SHOULD I DO?)',
    },
    welcome: {
      greeting: 'नमस्ते! निर्णयAI में आपका स्वागत है',
      chooseLang: 'आगे बढ़ने के लिए अपनी पसंदीदा भाषा चुनें।',
      startBtn: 'शुरू करें',
      description: 'छोटे ई-कॉमर्स और रिटेल दुकानदारों के लिए आसान और फायदेमंद व्यावसायिक निर्णय साथी।',
      demoNote: 'अंग्रेजी, हिंदी और कन्नड़ पूरी तरह उपलब्ध हैं। आप कभी भी ऊपर से भाषा बदल सकते हैं।',
    },
    greeting: {
      hello: 'नमस्ते',
      todaySummary: 'आज आपके व्यापार की स्थिति यहाँ देखें।',
    },
    nav: {
      overview: 'व्यापार सारांश',
      profit: 'अपना मुनाफा जानें',
      sales: 'बिक्री को समझें',
      discounts: 'क्या छूट से फायदा हो रहा है?',
      demand: 'आगे क्या बिकेगा?',
      stock: 'स्टॉक संभालें',
      returns: 'जो आर्डर वापस आ सकते हैं',
      reasons: 'सामान वापस क्यों आ रहा है?',
      products: 'कौन सा सामान कैसा चल रहा है?',
      whatif: 'बदलाव करके देखें',
      explain: 'हम यह सुझाव क्यों दे रहे हैं?',
      copilot: 'निर्णयAI से पूछें',
      actions: 'आज आपको क्या करना चाहिए?',
      orders: 'आर्डर प्रबंधन (Orders)',
      upload: 'व्यापार डेटा अपलोड करें',
      reports: 'रिपोर्ट्स और सेटिंग्स',
      settings: 'सेटिंग्स',
      logout: 'लॉगआउट',
      channelAll: 'सभी मार्केटप्लेस',
      liveSync: 'दुकान सिंक चालू है',
      exportReport: 'रिपोर्ट डाउनलोड करें',
    },
    navSections: {
      overview: 'व्यापार सारांश (OVERVIEW)',
      businessIntelligence: 'व्यापार विश्लेषण (BI)',
      predictiveAnalytics: 'भविष्य का अनुमान (PREDICTIVE)',
      aiDecisionSupport: 'AI निर्णय सहायता (DECISION SUPPORT)',
      management: 'प्रबंधन (MANAGEMENT)',
    },
    filters: {
      dateRange: 'समय अवधि',
      today: 'आज',
      last7Days: 'पिछले ७ दिन',
      last30Days: 'पिछले ३० दिन',
      last3Months: 'पिछले ३ महीने',
      allChannels: 'सभी प्लेटफॉर्म्स',
      searchPlaceholder: 'उत्पाद या SKU खोजें...',
    },
    kpi: {
      totalSales: 'कुल बिक्री (रुपये)',
      totalOrders: 'कुल मिले आर्डर',
      actualProfit: 'जेब में आया असली मुनाफा',
      profitMargin: 'मुनाफा प्रतिशत (मार्जिन)',
      lowStockItems: 'खत्म होने वाले सामान',
      returnRate: 'ग्राहक वापसी दर (Return %)',
      rtoRate: 'रास्ते से वापसी (RTO %)',
      avgOrderValue: 'औसत आर्डर मूल्य',
      comparedToPrev: 'पिछले समय की तुलना में',
      urgentAttention: 'तुरंत ध्यान दें',
    },
    profitView: {
      title: 'अपना मुनाफा जानें',
      subtitle: 'देखें पैसा कहाँ से आया और कहाँ-कहाँ खर्च हुआ।',
      totalEarned: 'बिक्री से कुल कमाई',
      totalExpenses: 'कुल किया गया खर्च',
      moneyKept: 'शुद्ध मुनाफा (आपके पास बचा पैसा)',
      expenseBreakdown: 'पैसा कहाँ खर्च हुआ?',
      productCost: 'सामान खरीदने की लागत',
      shippingCost: 'कूरियर और डिलीवरी खर्च',
      platformFee: 'कमीशन और विज्ञापन',
      returnsLoss: 'वापसी और RTO का नुकसान',
      packagingCost: 'पैकिंग और बॉक्स खर्च',
      mostProfitable: 'सबसे ज्यादा मुनाफा देने वाला सामान',
      lossMaking: 'नुकसान कराने वाला सामान',
      tableTitle: 'हर सामान का मुनाफा विवरण',
      colProduct: 'सामान का नाम',
      colSellingPrice: 'बेचने का भाव',
      colCostPrice: 'खरीद भाव',
      colMargin: 'शुद्ध मार्जिन',
      colProfit: 'कुल शुद्ध मुनाफा',
      colStatus: 'स्थिति',
    },
    salesView: {
      title: 'बिक्री को समझें',
      subtitle: 'जानें कौन सा सामान तेजी से बिक रहा है और किसकी बिक्री धीमी है।',
      salesTrends: 'दैनिक बिक्री वृद्धि',
      categorySales: 'श्रेणी के अनुसार बिक्री',
      bestSellers: 'सबसे तेज बिकने वाले ५ सामान',
      slowSellers: 'धीमे बिकने वाले सामान',
      unitsSold: 'पीस बिके',
    },
    discountView: {
      title: 'क्या छूट (Discount) से फायदा हो रहा है?',
      subtitle: 'जांचें कि डिस्काउंट देने से मुनाफा बढ़ रहा है या जेब से घाटा हो रहा है।',
      activeDiscounts: 'जिन सामानों पर अभी छूट चल रही है',
      profitableDiscounts: 'फायदेमंद छूट',
      lossWarning: 'खतरा: छूट के कारण मुनाफा खत्म हो रहा है',
      suggestionIncrease: 'बिक्री बढ़ाने के लिए छूट थोड़ी बढ़ा सकते हैं',
      suggestionReduce: 'मुनाफा बचाने के लिए छूट ५-१०% कम करें',
      suggestionStop: 'छूट तुरंत बंद करें – प्रति पीस घाटा हो रहा है',
      impactSummary: 'सुझाव मानने पर अनुमानित मासिक मुनाफा लाभ',
    },
    demandView: {
      title: 'आगे क्या बिकेगा?',
      subtitle: 'अगले ३० दिनों के ग्राहकों के रुझान को पहले से जानकर तैयारी करें।',
      likelyToSellMore: 'जो सामान ज्यादा बिकेगा (मांग में उछाल)',
      likelyToSellLess: 'जिसकी मांग कम होने वाली है',
      forecastNext30: 'अगले ३० दिनों की अनुमानित मांग',
      predictedDemand: 'अनुमानित मांग',
      confidence: 'पूर्वानुमान का भरोसा',
      peakSeasonNotice: 'त्योहार और सप्ताहांत के कारण ग्राहक मांग में उछाल का संकेत मिला है।',
    },
    stockView: {
      title: 'स्टॉक संभालें',
      subtitle: 'लोकप्रिय सामान खत्म होने से बचाएं और बेकार सामान में पूंजी न फंसने दें।',
      availableStock: 'गोदाम में उपलब्ध कुल सामान',
      outOfStockSoon: 'जल्द खत्म होने का खतरा',
      overstocked: 'जरूरत से ज्यादा रखा सामान',
      deadStock: 'अटका हुआ सामान (४५ दिनों से कोई बिक्री नहीं)',
      suggestedReorder: 'दोबारा आर्डर करने की सही मात्रा',
      reorderInDays: 'कितने दिन का स्टॉक बाकी है',
      createPOBtn: 'नया खरीद आर्डर (PO) बनाएं',
      poSuccessMsg: 'खरीद आर्डर सफलतापूर्वक ड्राफ्ट में जोड़ा गया!',
    },
    returnsView: {
      title: 'जो आर्डर वापस आ सकते हैं',
      subtitle: 'पार्सल भेजने से पहले ही जोखिम पहचानें ताकि कूरियर का नुकसान बचे।',
      ordersAtRisk: 'उच्च जोखिम वाले आर्डर (वापस आने की संभावना)',
      riskLow: 'कम जोखिम',
      riskMedium: 'मध्यम जोखिम',
      riskHigh: 'अधिक जोखिम (भेजने से पहले पुष्टि करें)',
      rtoCostWarning: 'इस महीने आपने रिवर्स शिपिंग में ₹२१,६०० गंवाए हैं।',
      codVsPrepaid: 'कैश ऑन डिलीवरी (COD) में ऑनलाइन पेमेंट से ३.८ गुना ज्यादा RTO होता है।',
      verifyOrderBtn: 'WhatsApp पर आर्डर पुष्टि मांगें',
    },
    reasonsView: {
      title: 'सामान वापस क्यों आ रहा है?',
      subtitle: 'ग्राहकों की असली शिकायतें समझें और उन्हें तुरंत ठीक करें।',
      topReasonsTitle: 'वापसी के मुख्य कारण',
      sizeIssue: 'साइज / नाप सही न बैठना',
      qualityIssue: 'कपड़े या सामान की गुणवत्ता उम्मीद के मुताबिक नहीं',
      colorIssue: 'असली रंग फोटो से अलग दिखना',
      descriptionIssue: 'उत्पाद विवरण में अधूरी या गलत जानकारी',
      delayIssue: 'डिलीवरी में जरूरत से ज्यादा देरी',
      howToFix: 'इसे ठीक करने का आसान तरीका',
    },
    productsView: {
      title: 'कौन सा सामान कैसा चल रहा है?',
      subtitle: 'जानें कौन सा सामान आगे बढ़ रहा है और किसे सेल लगाकर निकालना है।',
      stageGrowing: 'आगे बढ़ता हुआ (ज्यादा मांग)',
      stageStable: 'स्थिर (लगातार बिक्री)',
      stageDeclining: 'घटती बिक्री (कम पसंद किया जा रहा)',
      stageDead: 'अटका सामान (जल्द निकालें)',
      adviceGrowing: 'स्टॉक हमेशा बनाए रखें और विज्ञापन चलाएं।',
      adviceDeclining: 'अन्य लोकप्रिय सामान के साथ बंडल बनाकर बेचें।',
    },
    whatifView: {
      title: 'बदलाव करके देखें (What-If)',
      subtitle: 'कदम उठाने से पहले सीधे नई कीमत, छूट या आर्डर संख्या डालकर मुनाफे का असर जांचें।',
      sliderPrice: 'बेचने का भाव (₹)',
      sliderDiscount: 'छूट प्रतिशत (%)',
      sliderStock: 'खरीदने की मात्रा',
      sliderShipping: 'प्रति आर्डर कूरियर खर्च (₹)',
      currentResult: 'वर्तमान नतीजा',
      expectedResult: 'बदलाव के बाद संभावित नतीजा',
      profitDifference: 'मुनाफे में अनुमानित बदलाव',
      resetBtn: 'पहले जैसा करें',
      applyAdvice: 'यह बदलाव आपके शुद्ध मुनाफे को सुरक्षित रूप से बढ़ाने का संकेत देता है।',
    },
    explainView: {
      title: 'हम यह सुझाव क्यों दे रहे हैं?',
      subtitle: 'हर सुझाव के पीछे ठोस आंकड़े हैं ताकि आप बेझिझक सही फैसला ले सकें।',
      badgeWhy: '१. ऐसा क्यों हुआ? (WHY DID IT HAPPEN?)',
      badgeNext: '२. आगे क्या होगा? (WHAT WILL HAPPEN NEXT?)',
      badgeAction: '३. अब मुझे क्या करना चाहिए? (WHAT SHOULD I DO?)',
      evidenceHeading: 'आपकी दुकान के डेटा से सबूत',
    },
    copilotView: {
      title: 'निर्णयAI से पूछें',
      subtitle: 'आपका २४ घंटे उपलब्ध व्यापार सलाहकार। अपनी दुकान के बारे में आसान हिंदी में पूछें।',
      placeholder: 'सवाल पूछें (उदा. कौन सा सामान मुझे सबसे बड़ा नुकसान दे रहा है?)...',
      sendBtn: 'पूछें',
      suggestedPromptsTitle: 'अक्सर पूछे जाने वाले सवाल',
      sampleQ1: 'कौन सा सामान मुझे सबसे बड़ा नुकसान दे रहा है?',
      sampleQ2: 'मुझे तुरंत कौन सा सामान दोबारा मंगवाना चाहिए?',
      sampleQ3: 'मेरी वापसी (Returns) क्यों बढ़ रही है?',
      sampleQ4: 'अगर मैं कुर्तियों पर छूट कम कर दूँ तो क्या होगा?',
      clearChat: 'बातचीत साफ करें',
      typing: 'निर्णयAI आपकी दुकान का डेटा जांच रहा है...',
    },
    actionCenter: {
      title: 'आज आपको क्या करना चाहिए?',
      subtitle: 'प्राथमिकता के आधार पर आज के जरूरी काम, जिससे आपकी हजारों रुपये की बचत हो।',
      urgentBadge: 'तुरंत करने योग्य काम',
      importantBadge: 'महत्वपूर्ण सुधार',
      normalBadge: 'सलाह योग्य अगला कदम',
      markDone: 'पूरा हो गया',
      completedBadge: 'सफलतापूर्वक पूरा हुआ',
      whyThisMatters: 'यह क्यों जरूरी है',
      expectedGain: 'अनुमानित बचत या फायदा',
      allCaughtUp: 'बहुत बढ़िया! आज के सभी जरूरी काम पूरे हो चुके हैं।',
    },
    dataUpload: {
      title: 'व्यापार डेटा अपलोड करें',
      subtitle: 'Amazon, Flipkart, Meesho या अपने बिलिंग सॉफ्टवेयर से CSV या Excel फाइल जोड़ें।',
      dragDropText: 'यहाँ अपनी CSV या Excel फाइल खींचकर लाएं या चुनें',
      browseFiles: 'फाइल चुनें',
      sampleDataNotice: 'डेमो दुकान का डेटा पहले से सक्रिय है। आप कभी भी अपनी फाइल लगा सकते हैं।',
      loadDemoBtn: 'डेमो डेटा दोबारा लोड करें',
      checkMissing: 'अधूरी जानकारी की जांच',
      checkDuplicates: 'दोहरे आर्डर की जांच',
      recordsPreview: 'हाल के रिकॉर्ड्स देखें',
      uploadCategory: 'डेटा की श्रेणी चुनें',
      categoryOrders: 'आर्डर डेटा',
      categoryProducts: 'उत्पाद और मूल्य सूची',
      categoryInventory: 'गोदाम स्टॉक',
      categoryReturns: 'वापसी और RTO डेटा',
      categoryExpenses: 'कूरियर और विज्ञापन खर्च',
      healthScore: 'डेटा शुद्धता स्कोर',
      downloadSampleCsv: 'सैंपल टेम्पलेट डाउनलोड करें',
    },
    reportsSettings: {
      title: 'रिपोर्ट्स और सेटिंग्स',
      subtitle: 'व्यापार विवरण प्रबंधित करें और सारांश रिपोर्ट डाउनलोड करें।',
      profileTitle: 'व्यापार का विवरण',
      storeName: 'दुकान / ब्रांड का नाम',
      ownerName: 'दुकानदार का नाम',
      email: 'ईमेल पता',
      phone: 'WhatsApp / मोबाइल नंबर',
      gstin: 'GSTIN नंबर',
      hubLocation: 'मुख्य गोदाम / हब स्थान',
      guardrailsTitle: 'व्यापार सुरक्षा सीमाएं (Guardrails)',
      guardrailDesc: 'गलती से भारी डिस्काउंट जाने और स्टॉक अचानक खत्म होने से दुकान को बचाएं।',
      maxDiscountLimit: 'अधिकतम छूट सीमा (%)',
      minMarginFloor: 'न्यूनतम शुद्ध मुनाफा सीमा (%)',
      maxAutoPO: 'एक बार में अधिकतम खरीद सीमा (₹)',
      whatsappAlerts: 'WhatsApp पर खतरे की सूचना',
      dailyDigest: 'रोज सुबह व्यापार का सारांश',
      downloadReportBtn: 'सारांश रिपोर्ट डाउनलोड करें',
      saveChangesBtn: 'सेटिंग्स सुरक्षित करें',
      saveSuccess: 'सेटिंग्स सफलतापूर्वक सुरक्षित की गईं!',
    },
    auth: {
      signIn: 'निर्णयAI में साइन इन करें',
      signUp: 'नया खाता बनाएं',
      logout: 'लॉगआउट',
      logoutConfirmTitle: 'क्या आप सचमुच लॉगआउट करना चाहते हैं?',
      logoutConfirmDesc: 'दुकान के आंकड़े देखने के लिए आपको दोबारा साइन इन करना होगा।',
      cancelBtn: 'रद्द करें',
      emailPlaceholder: 'अपना ईमेल पता डालें',
      passwordPlaceholder: 'अपना पासवर्ड डालें',
      fullName: 'पूरा नाम',
      rememberMe: 'मुझे याद रखें',
      forgotPassword: 'पासवर्ड भूल गए?',
      noAccount: 'खाता नहीं है? नया बनाएं',
      hasAccount: 'पहले से खाता है? साइन इन करें',
      quickDemoLogin: 'डेमो स्टोर से एक क्लिक में लॉगिन करें',
    },
    common: {
      demoDataBadge: 'डेमो दुकान चालू है',
      currency: '₹',
      pieces: 'पीस',
      days: 'दिन',
      loading: 'डेटा लोड हो रहा है...',
      save: 'सुरक्षित करें',
      close: 'बंद करें',
      viewDetails: 'विवरण देखें',
      takeAction: 'कदम उठाएं',
      status: 'स्थिति',
    },
  },
  kn: {
    appName: 'ನಿರ್ಣಯAI',
    tagline: 'ಡೇಟಾವನ್ನು ನಿರ್ಧಾರಗಳಾಗಿ ಪರಿವರ್ತಿಸಿ',
    threeQuestions: {
      q1: '೧. ಇದು ಏಕೆ ಸಂಭವಿಸಿತು? (WHY DID IT HAPPEN?)',
      q2: '೨. ಮುಂದೆ ಏನಾಗಬಹುದು? (WHAT WILL HAPPEN NEXT?)',
      q3: '೩. ನಾನು ಈಗ ಏನು ಮಾಡಬೇಕು? (WHAT SHOULD I DO?)',
    },
    welcome: {
      greeting: 'ನಮಸ್ಕಾರ! ನಿರ್ಣಯAI ಗೆ ಸುಸ್ವಾಗತ',
      chooseLang: 'ಮುಂದುವರಿಯಲು ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      startBtn: 'ಪ್ರಾರಂಭಿಸಿ',
      description: 'ಸಣ್ಣ ವ್ಯಾಪಾರಿಗಳು ಮತ್ತು ಇ-ಕಾಮರ್ಸ್ ಮಾರಾಟಗಾರರಿಗಾಗಿ ರೂಪಿಸಲಾದ ಸರಳ ನಿರ್ಧಾರ ಸಹಾಯಕ.',
      demoNote: 'ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡ ಸಂಪೂರ್ಣ ಬೆಂಬಲಿತವಾಗಿದೆ. ಮೇಲಿನ ಪಟ್ಟಿಯಿಂದ ಯಾವಾಗ ಬೇಕಾದರೂ ಭಾಷೆ ಬದಲಾಯಿಸಬಹುದು.',
    },
    greeting: {
      hello: 'ನಮಸ್ಕಾರ',
      todaySummary: 'ಇಂದು ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಸ್ಥಿತಿ ಇಲ್ಲಿದೆ.',
    },
    nav: {
      overview: 'ವ್ಯಾಪಾರ ಸಾರಾಂಶ',
      profit: 'ನಿಮ್ಮ ಲಾಭ ತಿಳಿಯಿರಿ',
      sales: 'ಮಾರಾಟವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ',
      discounts: 'ರಿಯಾಯಿತಿಯಿಂದ ಲಾಭವಾಗುತ್ತಿದೆಯೇ?',
      demand: 'ಮುಂದೆ ಯಾವುದು ಮಾರಾಟವಾಗುತ್ತದೆ?',
      stock: 'ದಾಸ್ತಾನು (ಸ್ಟಾಕ್) ನಿರ್ವಹಿಸಿ',
      returns: 'ವಾಪಸ್ ಬರಬಹುದಾದ ಆರ್ಡರ್‌ಗಳು',
      reasons: 'ಸಾಮಾನು ವಾಪಸ್ ಏಕೆ ಬರುತ್ತಿದೆ?',
      products: 'ಉತ್ಪನ್ನಗಳ ಸಾಧನೆ ಹೇಗಿದೆ?',
      whatif: 'ಬದಲಾವಣೆ ಮಾಡಿ ನೋಡಿ',
      explain: 'ನಾವು ಇದನ್ನು ಏಕೆ ಸೂಚಿಸುತ್ತಿದ್ದೇವೆ?',
      copilot: 'ನಿರ್ಣಯAI ಯನ್ನು ಕೇಳಿ',
      actions: 'ಇಂದು ನೀವು ಏನು ಮಾಡಬೇಕು?',
      orders: 'ಆರ್ಡರ್ ನಿರ್ವಹಣೆ (Orders)',
      upload: 'ವ್ಯಾಪಾರ ಡೇಟಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
      reports: 'ವರದಿಗಳು ಮತ್ತು ಸೆಟ್ಟಿಂಗ್ಸ್',
      settings: 'ಸೆಟ್ಟಿಂಗ್ಸ್',
      logout: 'ಲಾಗ್‌ಔಟ್',
      channelAll: 'ಎಲ್ಲಾ ಚಾನೆಲ್‌ಗಳು',
      liveSync: 'ಅಂಗಡಿ ಸಿಂಕ್ ಸಕ್ರಿಯವಾಗಿದೆ',
      exportReport: 'ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    },
    navSections: {
      overview: 'ಅವಲೋಕನ (OVERVIEW)',
      businessIntelligence: 'ವ್ಯಾಪಾರ ವಿಶ್ಲೇಷಣೆ (BI)',
      predictiveAnalytics: 'ಮುನ್ಸೂಚನಾ ವಿಶ್ಲೇಷಣೆ',
      aiDecisionSupport: 'AI ನಿರ್ಧಾರ ಬೆಂಬಲ',
      management: 'ನಿರ್ವಹಣೆ (MANAGEMENT)',
    },
    filters: {
      dateRange: 'ಸಮಯಾವಧಿ',
      today: 'ಇಂದು',
      last7Days: 'ಕಳೆದ ೭ ದಿನಗಳು',
      last30Days: 'ಕಳೆದ ೩೦ ದಿನಗಳು',
      last3Months: 'ಕಳೆದ ೩ ತಿಂಗಳುಗಳು',
      allChannels: 'ಎಲ್ಲಾ ಮಾರುಕಟ್ಟೆಗಳು',
      searchPlaceholder: 'ಉತ್ಪನ್ನ ಅಥವಾ SKU ಹುಡುಕಿ...',
    },
    kpi: {
      totalSales: 'ಒಟ್ಟು ಮಾರಾಟ ಗಳಿಕೆ',
      totalOrders: 'ಒಟ್ಟು ಬಂದ ಆರ್ಡರ್‌ಗಳು',
      actualProfit: 'ಕೈಗೆ ಬಂದ ಅಸಲಿ ಲಾಭ',
      profitMargin: 'ಲಾಭದ ಶೇಕಡಾವಾರು (ಮಾರ್ಜಿನ್)',
      lowStockItems: 'ಖಾಲಿಯಾಗುತ್ತಿರುವ ಸಾಮಾನುಗಳು',
      returnRate: 'ಗ್ರಾಹಕರ ರಿಟರ್ನ್ ದರ (Return %)',
      rtoRate: 'ದಾರಿಯಲ್ಲೇ ವಾಪಸ್ (RTO %)',
      avgOrderValue: 'ಸರಾಸರಿ ಆರ್ಡರ್ ಮೌಲ್ಯ',
      comparedToPrev: 'ಹಿಂದಿನ ಅವಧಿಗೆ ಹೋಲಿಸಿದರೆ',
      urgentAttention: 'ತುರ್ತು ಗಮನ ಅಗತ್ಯವಿದೆ',
    },
    profitView: {
      title: 'ನಿಮ್ಮ ಲಾಭ ತಿಳಿಯಿರಿ',
      subtitle: 'ಹಣ ಎಲ್ಲಿಂದ ಬಂತು ಮತ್ತು ಎಲ್ಲಿ ಖರ್ಚಾಯಿತು ಎಂಬುದನ್ನು ನಿಖರವಾಗಿ ನೋಡಿ.',
      totalEarned: 'ಮಾರಾಟದಿಂದ ಬಂದ ಒಟ್ಟು ಹಣ',
      totalExpenses: 'ಆದ ಒಟ್ಟು ಖರ್ಚು',
      moneyKept: 'ನಿವ್ವಳ ಲಾಭ (ನಿಮ್ಮ ಕೈಯಲ್ಲಿ ಉಳಿದ ಹಣ)',
      expenseBreakdown: 'ಹಣ ಎಲ್ಲಿ ಖರ್ಚಾಯಿತು?',
      productCost: 'ಉತ್ಪನ್ನ ಖರೀದಿ ವೆಚ್ಚ',
      shippingCost: 'ಕೊರಿಯರ್ ಮತ್ತು ಸಾಗಣೆ ವೆಚ್ಚ',
      platformFee: 'ಕಮಿಷನ್ ಮತ್ತು ಜಾಹೀರಾತು ವೆಚ್ಚ',
      returnsLoss: 'ರಿಟರ್ನ್ಸ್ ಮತ್ತು RTO ನಷ್ಟ',
      packagingCost: 'ಪ್ಯಾಕಿಂಗ್ ಮತ್ತು ಬಾಕ್ಸ್ ವೆಚ್ಚ',
      mostProfitable: 'ಹೆಚ್ಚು ಲಾಭ ನೀಡುವ ಉತ್ಪನ್ನಗಳು',
      lossMaking: 'ನಷ್ಟ ಉಂಟುಮಾಡುವ ಉತ್ಪನ್ನಗಳು',
      tableTitle: 'ಪ್ರತಿ ಉತ್ಪನ್ನದ ಲಾಭದ ವಿವರಣೆ',
      colProduct: 'ಉತ್ಪನ್ನದ ಹೆಸರು',
      colSellingPrice: 'ಮಾರಾಟ ಬೆಲೆ',
      colCostPrice: 'ಖರೀದಿ ಬೆಲೆ',
      colMargin: 'ನಿವ್ವಳ ಮಾರ್ಜಿನ್',
      colProfit: 'ಒಟ್ಟು ನಿವ್ವಳ ಲಾಭ',
      colStatus: 'ಸ್ಥಿತಿ',
    },
    salesView: {
      title: 'ಮಾರಾಟವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ',
      subtitle: 'ಯಾವ ವಸ್ತು ವೇಗವಾಗಿ ಮಾರಾಟವಾಗುತ್ತಿದೆ ಮತ್ತು ಯಾವ ವರ್ಗ ಬೆಳೆಯುತ್ತಿದೆ ಎಂದು ತಿಳಿಯಿರಿ.',
      salesTrends: 'ದೈನಂದಿನ ಮಾರಾಟ ಬೆಳವಣಿಗೆ',
      categorySales: 'ವರ್ಗವಾರು ಮಾರಾಟ',
      bestSellers: 'ಅತಿ ವೇಗವಾಗಿ ಮಾರಾಟವಾಗುವ ೫ ವಸ್ತುಗಳು',
      slowSellers: 'ನಿಧಾನವಾಗಿ ಮಾರಾಟವಾಗುವ ವಸ್ತುಗಳು',
      unitsSold: 'ಮಾರಾಟವಾದ ಸಂಖ್ಯೆ',
    },
    discountView: {
      title: 'ರಿಯಾಯಿತಿಯಿಂದ ಲಾಭವಾಗುತ್ತಿದೆಯೇ?',
      subtitle: 'ಡಿಸ್ಕೌಂಟ್ ನೀಡುವುದರಿಂದ ಲಾಭ ಹೆಚ್ಚುತ್ತಿದೆಯೇ ಅಥವಾ ನಷ್ಟವಾಗುತ್ತಿದೆಯೇ ಎಂದು ಪರೀಕ್ಷಿಸಿ.',
      activeDiscounts: 'ಪ್ರಸ್ತುತ ರಿಯಾಯಿತಿಯಲ್ಲಿರುವ ಉತ್ಪನ್ನಗಳು',
      profitableDiscounts: 'ಲಾಭದಾಯಕ ರಿಯಾಯಿತಿಗಳು',
      lossWarning: 'ಎಚ್ಚರಿಕೆ: ಡಿಸ್ಕೌಂಟ್‌ನಿಂದ ಮಾರ್ಜಿನ್ ಖಾಲಿಯಾಗುತ್ತಿದೆ',
      suggestionIncrease: 'ಮಾರಾಟ ಹೆಚ್ಚಿಸಲು ರಿಯಾಯಿತಿಯನ್ನು ಸ್ವಲ್ಪ ಹೆಚ್ಚಿಸಬಹುದು',
      suggestionReduce: 'ಲಾಭ ರಕ್ಷಿಸಲು ರಿಯಾಯಿತಿಯನ್ನು ೫-೧೦% ಕಡಿಮೆ ಮಾಡಿ',
      suggestionStop: 'ರಿಯಾಯಿತಿಯನ್ನು ತಕ್ಷಣ ನಿಲ್ಲಿಸಿ – ಪ್ರತಿ ವಸ್ತುವಿನಲ್ಲೂ ನಷ್ಟವಾಗುತ್ತಿದೆ',
      impactSummary: 'ಸಲಹೆ ಪಾಲಿಸಿದರೆ ಅಂದಾಜು ಹೆಚ್ಚುವರಿ ಲಾಭ',
    },
    demandView: {
      title: 'ಮುಂದೆ ಯಾವುದು ಮಾರಾಟವಾಗುತ್ತದೆ?',
      subtitle: 'ಮುಂದಿನ ೩೦ ದಿನಗಳ ಗ್ರಾಹಕರ ಆಸಕ್ತಿಯನ್ನು ಮೊದಲೇ ಅರಿತು ಸಿದ್ಧರಾಗಿರಿ.',
      likelyToSellMore: 'ಹೆಚ್ಚು ಮಾರಾಟವಾಗಬಹುದಾದ ವಸ್ತುಗಳು (ಬೇಡಿಕೆ ಏರಿಕೆ)',
      likelyToSellLess: 'ಬೇಡಿಕೆ ಕಡಿಮೆಯಾಗಬಹುದಾದ ವಸ್ತುಗಳು',
      forecastNext30: 'ಮುಂದಿನ ೩೦ ದಿನಗಳ ನಿರೀಕ್ಷಿತ ಬೇಡಿಕೆ',
      predictedDemand: 'ಅಂದಾಜು ಬೇಡಿಕೆ',
      confidence: 'ಮುನ್ಸೂಚನೆಯ ನಿಖರತೆ',
      peakSeasonNotice: 'ಹಬ್ಬದ ಸಮಯ ಮತ್ತು ವಾರಾಂತ್ಯದ ಕಾರಣ ಗ್ರಾಹಕರ ಹುಡುಕಾಟದಲ್ಲಿ ಹೆಚ್ಚಳ ಕಂಡುಬಂದಿದೆ.',
    },
    stockView: {
      title: 'ದಾಸ್ತಾನು (ಸ್ಟಾಕ್) ನಿರ್ವಹಿಸಿ',
      subtitle: 'ಜನಪ್ರಿಯ ವಸ್ತು ಖಾಲಿಯಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ ಮತ್ತು ಬಿಕರಿಯಾಗದ ವಸ್ತುವಿನಲ್ಲಿ ಹಣ ಸಿಲುಕದಂತೆ ತಡೆಯಿರಿ.',
      availableStock: 'ಗೋದಾಮಿನಲ್ಲಿರುವ ಒಟ್ಟು ವಸ್ತುಗಳು',
      outOfStockSoon: 'ಶೀಘ್ರದಲ್ಲೇ ಖಾಲಿಯಾಗುವ ಸಾಧ್ಯತೆ',
      overstocked: 'ಅಗತ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚು ಸಂಗ್ರಹವಾಗಿರುವ ವಸ್ತುಗಳು',
      deadStock: 'ಸ್ಥಗಿತಗೊಂಡ ವಸ್ತು (೪೫ ದಿನಗಳಿಂದ ಯಾವುದೇ ಮಾರಾಟವಿಲ್ಲ)',
      suggestedReorder: 'ಮತ್ತೆ ಆರ್ಡರ್ ಮಾಡಲು ಸೂಕ್ತ ಪ್ರಮಾಣ',
      reorderInDays: 'ಉಳಿದಿರುವ ದಿನಗಳ ದಾಸ್ತಾನು',
      createPOBtn: 'ಖರೀದಿ ಆರ್ಡರ್ (PO) ರಚಿಸಿ',
      poSuccessMsg: 'ಖರೀದಿ ಆರ್ಡರ್ ಅನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಡ್ರಾಫ್ಟ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ!',
    },
    returnsView: {
      title: 'ವಾಪಸ್ ಬರಬಹುದಾದ ಆರ್ಡರ್‌ಗಳು',
      subtitle: 'ಕೊರಿಯರ್ ವೆಚ್ಚವನ್ನು ಉಳಿಸಲು ಕಳುಹಿಸುವ ಮೊದಲೇ ಅಪಾಯಕಾರಿ ಆರ್ಡರ್‌ಗಳನ್ನು ಗುರುತಿಸಿ.',
      ordersAtRisk: 'ಹೆಚ್ಚು ಅಪಾಯವಿರುವ ಆರ್ಡರ್‌ಗಳು (RTO ಅಪಾಯ)',
      riskLow: 'ಕಡಿಮೆ ಅಪಾಯ',
      riskMedium: 'ಮಧ್ಯಮ ಅಪಾಯ',
      riskHigh: 'ಹೆಚ್ಚಿನ ಅಪಾಯ (ಕಳುಹಿಸುವ ಮೊದಲು ಖಚಿತಪಡಿಸಿ)',
      rtoCostWarning: 'ಈ ತಿಂಗಳು ನೀವು ರಿವರ್ಸ್ ಕೊರಿಯರ್‌ನಲ್ಲಿ ₹೨೧,೬೦೦ ಕಳೆದುಕೊಂಡಿದ್ದೀರಿ.',
      codVsPrepaid: 'ಕ್ಯಾಶ್ ಆನ್ ಡೆಲಿವರಿಯಲ್ಲಿ (COD) ಆನ್‌ಲೈನ್ ಪಾವತಿಗಿಂತ ೩.೮ ಪಟ್ಟು ಹೆಚ್ಚು RTO ಅಪಾಯವಿದೆ.',
      verifyOrderBtn: 'WhatsApp ಮೂಲಕ ಆರ್ಡರ್ ದೃಢೀಕರಣ ಕೇಳಿ',
    },
    reasonsView: {
      title: 'ಸಾಮಾನು ವಾಪಸ್ ಏಕೆ ಬರುತ್ತಿದೆ?',
      subtitle: 'ಗ್ರಾಹಕರ ನೈಜ ದೂರುಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು ಸುಲಭವಾಗಿ ಬಗೆಹರಿಸಿ.',
      topReasonsTitle: 'ವಾಪಸಾತಿಯ ಪ್ರಮುಖ ಕಾರಣಗಳು',
      sizeIssue: 'ಅಳತೆ / ಸೈಜ್ ಸರಿಹೊಂದದಿರುವುದು',
      qualityIssue: 'ಗುಣಮಟ್ಟ ನಿರೀಕ್ಷಿತ ಮಟ್ಟದಲ್ಲಿಲ್ಲ',
      colorIssue: 'ನೈಜ ಬಣ್ಣ ಫೋಟೋಕ್ಕಿಂತ ಭಿನ್ನವಾಗಿದೆ',
      descriptionIssue: 'ಉತ್ಪನ್ನ ವಿವರಣೆಯಲ್ಲಿ ಅಪೂರ್ಣ ಮಾಹಿತಿ',
      delayIssue: 'ಡೆಲಿವರಿ ವಿಪರೀತ ತಡವಾಗಿದೆ',
      howToFix: 'ಸರಿಪಡಿಸಲು ಸುಲಭ ಪರಿಹಾರ',
    },
    productsView: {
      title: 'ಉತ್ಪನ್ನಗಳ ಸಾಧನೆ ಹೇಗಿದೆ?',
      subtitle: 'ಯಾವ ವಸ್ತು ಯಶಸ್ವಿಯಾಗಿ ಮುನ್ನಡೆಯುತ್ತಿದೆ ಮತ್ತು ಯಾವುದನ್ನು ಕ್ಲಿಯರೆನ್ಸ್ ಮಾಡಬೇಕೆಂದು ತಿಳಿಯಿರಿ.',
      stageGrowing: 'ಬೆಳೆಯುತ್ತಿರುವ ವಸ್ತು (ಹೆಚ್ಚು ಬೇಡಿಕೆ)',
      stageStable: 'ಸ್ಥಿರ (ನಿರಂತರ ಮಾರಾಟ)',
      stageDeclining: 'ಕುಸಿಯುತ್ತಿರುವ ಮಾರಾಟ',
      stageDead: 'ಸ್ಥಗಿತಗೊಂಡ ದಾಸ್ತಾನು (ಬೇಗ ಕ್ಲಿಯರ್ ಮಾಡಿ)',
      adviceGrowing: 'ದಾಸ್ತಾನು ಸದಾ ಇಟ್ಟುಕೊಳ್ಳಿ ಮತ್ತು ಜಾಹೀರಾತು ನೀಡಿ.',
      adviceDeclining: 'ಇತರ ಜನಪ್ರಿಯ ವಸ್ತುಗಳೊಂದಿಗೆ ಕಾಂಬೋ ಮಾಡಿ ಮಾರಾಟ ಮಾಡಿ.',
    },
    whatifView: {
      title: 'ಬದಲಾವಣೆ ಮಾಡಿ ನೋಡಿ (What-If)',
      subtitle: 'ನಿಜವಾದ ಬದಲಾವಣೆ ಮಾಡುವ ಮೊದಲು ಬೆಲೆ, ರಿಯಾಯಿತಿ ಅಥವಾ ಆರ್ಡರ್ ಪ್ರಮಾಣವನ್ನು ನಮೂದಿಸಿ ಪರಿಣಾಮ ಪರಿಶೀಲಿಸಿ.',
      sliderPrice: 'ಮಾರಾಟ ಬೆಲೆ (₹)',
      sliderDiscount: 'ರಿಯಾಯಿತಿ ಶೇಕಡಾ (%)',
      sliderStock: 'ಖರೀದಿ ಪ್ರಮಾಣ',
      sliderShipping: 'ಪ್ರತಿ ಆರ್ಡರ್ ಕೊರಿಯರ್ ವೆಚ್ಚ (₹)',
      currentResult: 'ಪ್ರಸ್ತುತ ಫಲಿತಾಂಶ',
      expectedResult: 'ಬದಲಾವಣೆಯ ನಂತರದ ನಿರೀಕ್ಷಿತ ಫಲಿತಾಂಶ',
      profitDifference: 'ಲಾಭದಲ್ಲಿ ಅಂದಾಜು ಬದಲಾವಣೆ',
      resetBtn: 'ಮೊದಲಿನ ಸ್ಥಿತಿಗೆ ಮರುಹೊಂದಿಸಿ',
      applyAdvice: 'ಈ ಬದಲಾವಣೆಯು ನಿಮ್ಮ ನಿವ್ವಳ ಲಾಭವನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಹೆಚ್ಚಿಸುತ್ತದೆ.',
    },
    explainView: {
      title: 'ನಾವು ಇದನ್ನು ಏಕೆ ಸೂಚಿಸುತ್ತಿದ್ದೇವೆ?',
      subtitle: 'ಪ್ರತಿಯೊಂದು ಸಲಹೆಯ ಹಿಂದೆಯೂ ನಿಖರ ಅಂಕಿಅಂಶಗಳ ಆಧಾರವಿದೆ.',
      badgeWhy: '೧. ಇದು ಏಕೆ ಸಂಭವಿಸಿತು? (WHY DID IT HAPPEN?)',
      badgeNext: '೨. ಮುಂದೆ ಏನಾಗಬಹುದು? (WHAT WILL HAPPEN NEXT?)',
      badgeAction: '೩. ನಾನು ಈಗ ಏನು ಮಾಡಬೇಕು? (WHAT SHOULD I DO?)',
      evidenceHeading: 'ನಿಮ್ಮ ಅಂಗಡಿಯ ಡೇಟಾದ ಪುರಾವೆಗಳು',
    },
    copilotView: {
      title: 'ನಿರ್ಣಯAI ಯನ್ನು ಕೇಳಿ',
      subtitle: 'ನಿಮ್ಮ ೨೪/೭ ವ್ಯಾಪಾರ ಸಲಹೆಗಾರ. ನಿಮ್ಮ ಅಂಗಡಿಯ ಬಗ್ಗೆ ಸರಳ ಕನ್ನಡದಲ್ಲಿ ಪ್ರಶ್ನೆ ಕೇಳಿ.',
      placeholder: 'ಪ್ರಶ್ನೆ ಕೇಳಿ (ಉದಾ. ನನಗೆ ಅತಿ ಹೆಚ್ಚು ನಷ್ಟ ತರುತ್ತಿರುವ ವಸ್ತು ಯಾವುದು?)...',
      sendBtn: 'ಕೇಳಿ',
      suggestedPromptsTitle: 'ಸಾಮಾನ್ಯವಾಗಿ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು',
      sampleQ1: 'ನನಗೆ ಅತಿ ಹೆಚ್ಚು ನಷ್ಟ ತರುತ್ತಿರುವ ವಸ್ತು ಯಾವುದು?',
      sampleQ2: 'ನಾನು ತಕ್ಷಣ ಯಾವ ವಸ್ತುವನ್ನು ಮತ್ತೆ ಆರ್ಡರ್ ಮಾಡಬೇಕು?',
      sampleQ3: 'ನನ್ನ ರಿಟರ್ನ್ಸ್ (ವಾಪಸಾತಿ) ಏಕೆ ಹೆಚ್ಚುತ್ತಿದೆ?',
      sampleQ4: 'ಕುರ್ತಾಗಳ ಮೇಲಿನ ರಿಯಾಯಿತಿ ಕಡಿಮೆ ಮಾಡಿದರೆ ಏನಾಗುತ್ತದೆ?',
      clearChat: 'ಸಂಭಾಷಣೆ ಅಳಿಸಿ',
      typing: 'ನಿರ್ಣಯAI ನಿಮ್ಮ ಅಂಗಡಿಯ ಡೇಟಾವನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ...',
    },
    actionCenter: {
      title: 'ಇಂದು ನೀವು ಏನು ಮಾಡಬೇಕು?',
      subtitle: 'ನಿಮ್ಮ ಅಮೂಲ್ಯ ಸಮಯ ಮತ್ತು ಹಣ ಉಳಿಸಲು ಇಂದಿನ ಪ್ರಮುಖ ಆದ್ಯತೆಯ ಕಾರ್ಯಗಳು.',
      urgentBadge: 'ತಕ್ಷಣ ಮಾಡಬೇಕಾದ ಕೆಲಸ',
      importantBadge: 'ಮುಖ್ಯವಾದ ಸುಧಾರಣೆ',
      normalBadge: 'ಶಿಫಾರಸು ಮಾಡಿದ ಮುಂದಿನ ಹೆಜ್ಜೆ',
      markDone: 'ಮುಗಿದಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      completedBadge: 'ಯಶಸ್ವಿಯಾಗಿ ಮುಗಿದಿದೆ',
      whyThisMatters: 'ಇದು ಏಕೆ ಮುಖ್ಯ',
      expectedGain: 'ನಿರೀಕ್ಷಿತ ಉಳಿತಾಯ / ಲಾಭ',
      allCaughtUp: 'ಅದ್ಭುತ! ಇಂದಿನ ಎಲ್ಲಾ ಪ್ರಮುಖ ಕೆಲಸಗಳು ಮುಗಿದಿವೆ.',
    },
    dataUpload: {
      title: 'ವ್ಯಾಪಾರ ಡೇಟಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
      subtitle: 'Amazon, Flipkart, Meesho ಅಥವಾ ಬಿಲ್ಲಿಂಗ್ ಸಾಫ್ಟ್‌ವೇರ್‌ನಿಂದ CSV / Excel ಫೈಲ್ ಸೇರಿಸಿ.',
      dragDropText: 'ನಿಮ್ಮ CSV ಅಥವಾ Excel ಫೈಲ್ ಅನ್ನು ಇಲ್ಲಿ ಎಳೆಯಿರಿ ಅಥವಾ ಆಯ್ಕೆಮಾಡಿ',
      browseFiles: 'ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ',
      sampleDataNotice: 'ಡೆಮೊ ಅಂಗಡಿಯ ಡೇಟಾ ಈಗಾಗಲೇ ಸಕ್ರಿಯವಾಗಿದೆ. ನೀವು ಯಾವಾಗ ಬೇಕಾದರೂ ನಿಮ್ಮ ಫೈಲ್ ಬಳಸಬಹುದು.',
      loadDemoBtn: 'ಡೆಮೊ ಡೇಟಾ ಮರುಲೋಡ್ ಮಾಡಿ',
      checkMissing: 'ಅಪೂರ್ಣ ಮಾಹಿತಿಯ ಪರಿಶೀಲನೆ',
      checkDuplicates: 'ನಕಲಿ ಆರ್ಡರ್‌ಗಳ ಪರಿಶೀಲನೆ',
      recordsPreview: 'ಇತ್ತೀಚಿನ ದಾಖಲೆಗಳ ಪೂರ್ವವೀಕ್ಷಣೆ',
      uploadCategory: 'ಡೇಟಾ ವರ್ಗ ಆಯ್ಕೆಮಾಡಿ',
      categoryOrders: 'ಆರ್ಡರ್ ಡೇಟಾ',
      categoryProducts: 'ಉತ್ಪನ್ನಗಳು ಮತ್ತು ಬೆಲೆ ಪಟ್ಟಿ',
      categoryInventory: 'ಗೋದಾಮು ದಾಸ್ತಾನು',
      categoryReturns: 'ರಿಟರ್ನ್ಸ್ ಮತ್ತು RTO ವಿವರ',
      categoryExpenses: 'ಕೊರಿಯರ್ ಮತ್ತು ಜಾಹೀರಾತು ವೆಚ್ಚ',
      healthScore: 'ಡೇಟಾ ಗುಣಮಟ್ಟ ಸ್ಕೋರ್',
      downloadSampleCsv: 'ಮಾದರಿ ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    },
    reportsSettings: {
      title: 'ವರದಿಗಳು ಮತ್ತು ಸೆಟ್ಟಿಂಗ್ಸ್',
      subtitle: 'ವ್ಯಾಪಾರ ವಿವರಗಳನ್ನು ನಿರ್ವಹಿಸಿ ಮತ್ತು ಸಾರಾಂಶ ವರದಿಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.',
      profileTitle: 'ವ್ಯಾಪಾರದ ವಿವರ',
      storeName: 'ಅಂಗಡಿ / ಬ್ರ್ಯಾಂಡ್ ಹೆಸರು',
      ownerName: 'ಮಾಲೀಕರ ಹೆಸರು',
      email: 'ಇಮೇಲ್ ವಿಳಾಸ',
      phone: 'WhatsApp / ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      gstin: 'GSTIN ಸಂಖ್ಯೆ',
      hubLocation: 'ಮುಖ್ಯ ಗೋದಾಮು / ಹಬ್ ಸ್ಥಳ',
      guardrailsTitle: 'ವ್ಯಾಪಾರ ಸುರಕ್ಷತಾ ಮಿತಿಗಳು (Guardrails)',
      guardrailDesc: 'ಅತಿಯಾದ ರಿಯಾಯಿತಿ ಮತ್ತು ಅನಿರೀಕ್ಷಿತ ಸ್ಟಾಕ್ ಖಾಲಿಯಾಗುವುದರಿಂದ ವ್ಯಾಪಾರವನ್ನು ರಕ್ಷಿಸಿ.',
      maxDiscountLimit: 'ಗರಿಷ್ಠ ರಿಯಾಯಿತಿ ಮಿತಿ (%)',
      minMarginFloor: 'ಕನಿಷ್ಠ ನಿವ್ವಳ ಲಾಭ ಮಿತಿ (%)',
      maxAutoPO: 'ಏಕಕಾಲೀನ ಖರೀದಿ ಮಿತಿ (₹)',
      whatsappAlerts: 'WhatsApp ನಲ್ಲಿ ಅಪಾಯದ ಎಚ್ಚರಿಕೆ',
      dailyDigest: 'ಪ್ರತಿದಿನ ಬೆಳಗ್ಗೆ ವ್ಯಾಪಾರದ ಸಾರಾಂಶ',
      downloadReportBtn: 'ಸಾರಾಂಶ ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
      saveChangesBtn: 'ಸೆಟ್ಟಿಂಗ್ಸ್ ಉಳಿಸಿ',
      saveSuccess: 'ಸೆಟ್ಟಿಂಗ್ಸ್ ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ!',
    },
    auth: {
      signIn: 'ನಿರ್ಣಯAI ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
      signUp: 'ಹೊಸ ಖಾತೆ ತೆರೆಯಿರಿ',
      logout: 'ಲಾಗ್‌ಔಟ್',
      logoutConfirmTitle: 'ನೀವು ನಿಜವಾಗಿಯೂ ಲಾಗ್‌ಔಟ್ ಆಗಲು ಬಯಸುವಿರಾ?',
      logoutConfirmDesc: 'ಅಂಗಡಿಯ ಅಂಕಿಅಂಶಗಳನ್ನು ನೋಡಲು ನೀವು ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಬೇಕಾಗುತ್ತದೆ.',
      cancelBtn: 'ರದ್ದುಮಾಡಿ',
      emailPlaceholder: 'ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ',
      passwordPlaceholder: 'ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ',
      fullName: 'ಪೂರ್ಣ ಹೆಸರು',
      rememberMe: 'ನನ್ನನ್ನು ನೆನಪಿಡಿ',
      forgotPassword: 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?',
      noAccount: 'ಖಾತೆ ಇಲ್ಲವೇ? ಹೊಸದಾಗಿ ಸೈನ್ ಅಪ್ ಮಾಡಿ',
      hasAccount: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ? ಸೈನ್ ಇನ್ ಮಾಡಿ',
      quickDemoLogin: 'ಡೆಮೊ ಸ್ಟೋರ್ ಮೂಲಕ ನೇರ ಲಾಗಿನ್',
    },
    common: {
      demoDataBadge: 'ಡೆಮೊ ಅಂಗಡಿ ಸಕ್ರಿಯವಾಗಿದೆ',
      currency: '₹',
      pieces: 'ಪ್ರತಿಗಳು',
      days: 'ದಿನಗಳು',
      loading: 'ಡೇಟಾ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
      save: 'ಉಳಿಸಿ',
      close: 'ಮುಚ್ಚಿ',
      viewDetails: 'ವಿವರಗಳನ್ನು ವೀಕ್ಷಿಸಿ',
      takeAction: 'ಕ್ರಮ ತೆಗೆದುಕೊಳ್ಳಿ',
      status: 'ಸ್ಥಿತಿ',
    },
  },
};
