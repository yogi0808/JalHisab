export type LanguageCode = 'en' | 'hi' | 'gu';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeName: 'English' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'gu', label: 'Gujarati', nativeName: 'ગુજરાતી' },
];

export interface TranslationSchema {
  common: {
    appName: string;
    save: string;
    cancel: string;
    confirm: string;
    delete: string;
    edit: string;
    done: string;
    close: string;
    back: string;
    search: string;
    filter: string;
    loading: string;
    retry: string;
    view: string;
    add: string;
    clear: string;
    select: string;
    undo: string;
    today: string;
    yesterday: string;
    all: string;
    week: string;
    month: string;
    date: string;
    time: string;
    status: string;
    active: string;
    inactive: string;
    phone: string;
    address: string;
    name: string;
    yes: string;
    no: string;
    ok: string;
    rupeeSymbol: string;
    total: string;
    actions: string;
    noData: string;
    error: string;
    success: string;
  };
  tabs: {
    home: string;
    customers: string;
    history: string;
  };
  home: {
    title: string;
    todayShift: string;
    shiftNotStarted: string;
    editStock: string;
    setStock: string;
    stockCount: string;
    enterTruckStock: string;
    truckStockSubtitle: string;
    startDay: string;
    truckInventory: string;
    loadedStock: string;
    startingJars: string;
    delivered: string;
    givenToCustomers: string;
    inTruckLeft: string;
    fullJarsLeft: string;
    deliveryProgress: string;
    jarsAvailable: string;
    collectionsRevenue: string;
    emptyJars: string;
    collectedOnTruck: string;
    payment: string;
    receivedToday: string;
    activeCustomers: string;
    searchCustomerPlaceholder: string;
    noCustomersFound: string;
    noActiveCustomers: string;
    historyShortcut: string;
  };
  stockModal: {
    title: string;
    subtitle: string;
    numberLabel: string;
    inputPlaceholder: string;
    cancel: string;
    updateStock: string;
    setTodayStock: string;
  };
  customer: {
    title: string;
    customersCount: string;
    customerCountSingle: string;
    addCustomer: string;
    editCustomer: string;
    customerDetails: string;
    searchPlaceholder: string;
    filterAll: string;
    filterActive: string;
    filterInactive: string;
    filterHasBottles: string;
    filterHasDue: string;
    noCustomers: string;
    noCustomersDesc: string;
    noSearchResults: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    refillPrice: string;
    refillPriceDesc: string;
    depositPrice: string;
    depositPriceDesc: string;
    initialBottles: string;
    initialBottlesDesc: string;
    initialDue: string;
    initialDueDesc: string;
    statusLabel: string;
    bottleBalance: string;
    outstandingDue: string;
    depositAmount: string;
    quickActions: string;
    logDelivery: string;
    call: string;
    whatsapp: string;
    sendBill: string;
    recentDeliveries: string;
    noDeliveriesYet: string;
    deleteCustomerTitle: string;
    deleteCustomerMsg: string;
    customerDeleted: string;
    customerDeletedMsg: string;
    validationNameRequired: string;
    validationPhoneInvalid: string;
  };
  delivery: {
    logDelivery: string;
    todaySummaryBadge: string;
    todayServedBadge: string;
    deliveredJars: string;
    emptyReturned: string;
    fullJars: string;
    emptyJars: string;
    amountToPay: string;
    paymentReceived: string;
    paymentMethod: string;
    cash: string;
    online: string;
    credit: string;
    refill: string;
    deposit: string;
    emptyPending: string;
    hold: string;
    takeEmptyBottles: string;
    collectPayment: string;
    saveDelivery: string;
    discardDelivery: string;
    deliverySaved: string;
    undoDeliveryTitle: string;
    undoDeliveryMsg: string;
  };
  history: {
    title: string;
    allDeliveries: string;
    filterAll: string;
    filterToday: string;
    filterWeek: string;
    filterMonth: string;
    totalDelivered: string;
    emptyReturned: string;
    cashCollected: string;
    noRecords: string;
    noRecordsDesc: string;
    deliveredCount: string;
    returnedCount: string;
    paidAmount: string;
    methodBadge: string;
    deleteDeliveryTitle: string;
    deleteDeliveryMsg: string;
    deliveryDeleted: string;
  };
  communication: {
    greeting: string;
    greetingWithName: string;
    billSummary: string;
    reminder: string;
    noPhoneTitle: string;
    noPhoneMsg: string;
    unableToCallTitle: string;
    unableToCallMsg: string;
    callErrorTitle: string;
    callErrorMsg: string;
    whatsappErrorTitle: string;
    whatsappErrorMsg: string;
  };
  alerts: {
    success: string;
    error: string;
    warning: string;
    confirm: string;
    invalidNumber: string;
    negativeStock: string;
    stockUpdated: string;
    customerAdded: string;
    customerUpdated: string;
  };
  language: {
    selectLanguage: string;
    changeLanguage: string;
    chooseLanguage: string;
    currentLanguage: string;
    english: string;
    hindi: string;
    gujarati: string;
  };
}

export type Translations = TranslationSchema;

export interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  t: (key: string, params?: Record<string, string | number>) => string;
  languages: LanguageOption[];
  isLoading: boolean;
}
