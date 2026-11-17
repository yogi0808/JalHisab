export interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string;
  jar_price: number;
  jar_price_2: number;
  bottle_balance: number;
  deposit_amount: number;
  outstanding_balance: number;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export type CreateCustomerInput = {
  name: string;
  phone?: string;
  address?: string;
  jar_price?: number;
  jar_price_2?: number;
  bottle_balance?: number;
  deposit_amount?: number;
  outstanding_balance?: number;
  status?: 'active' | 'inactive';
};

export type UpdateCustomerInput = Partial<CreateCustomerInput>;

export interface Delivery {
  id: number;
  customer_id: number;
  delivered_jars: number;
  returned_jars: number;
  amount: number;
  payment_received: number;
  payment_method: 'cash' | 'online' | 'credit';
  notes?: string | null;
  date: string;
  created_at: string;
}

export interface DeliveryWithCustomer extends Delivery {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
}

export type CreateDeliveryInput = {
  customer_id: number;
  delivered_jars: number;
  returned_jars: number;
  amount?: number;
  payment_received?: number;
  payment_method?: 'cash' | 'online' | 'credit';
  notes?: string;
  date?: string;
};

export type UpdateDeliveryInput = Partial<CreateDeliveryInput>;

export interface DailyStock {
  date: string;
  opening_stock: number;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalCustomers: number;
  deliveredJarsToday: number;
  returnedJarsToday: number;
  totalBottleBalance: number;
  collectedRevenueToday: number;
  openingStockToday: number | null;
  remainingStockToday: number | null;
}

export const CREATE_CUSTOMERS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT DEFAULT '',
  address TEXT DEFAULT '',
  jar_price REAL NOT NULL DEFAULT 30.0,
  jar_price_2 REAL NOT NULL DEFAULT 0.0,
  bottle_balance INTEGER NOT NULL DEFAULT 0,
  deposit_amount REAL NOT NULL DEFAULT 0.0,
  outstanding_balance REAL NOT NULL DEFAULT 0.0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
`;

export const CREATE_DAILY_STOCKS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS daily_stocks (
  date TEXT PRIMARY KEY,
  opening_stock INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
`;

export const CREATE_DELIVERIES_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  delivered_jars INTEGER NOT NULL DEFAULT 0,
  returned_jars INTEGER NOT NULL DEFAULT 0,
  amount REAL NOT NULL DEFAULT 0.0,
  payment_received REAL NOT NULL DEFAULT 0.0,
  payment_method TEXT NOT NULL DEFAULT 'cash',
  notes TEXT,
  date TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);
`;

export const CREATE_INDEXES_SQL = `
CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_customer_id ON deliveries(customer_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_date ON deliveries(date);
`;
