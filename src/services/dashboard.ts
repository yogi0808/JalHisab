import {
  DashboardStats,
  DailyStock,
} from '../db/schema';
import { getDatabase } from '../db';
import { getCustomerById } from './customers';
import { createDelivery } from './deliveries';

const TODAY_DELIVERY_WHERE =
  "(CASE WHEN date LIKE '%Z' THEN date(date, 'localtime') ELSE date(date) END) = date('now', 'localtime')";

/**
 * ==========================================
 * DASHBOARD / HOME SUMMARY SERVICE
 * ==========================================
 */

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = await getDatabase();

  const customerStats = await db.getFirstAsync<{
    totalCustomers: number;
    totalBottleBalance: number;
  }>(`
    SELECT 
      COUNT(CASE WHEN status = 'active' THEN 1 END) AS totalCustomers,
      COALESCE(SUM(bottle_balance), 0) AS totalBottleBalance
    FROM customers;
  `);

  // Query deliveries completed today (local date)
  const todayStats = await db.getFirstAsync<{
    deliveredJarsToday: number;
    returnedJarsToday: number;
    collectedRevenueToday: number;
  }>(`
    SELECT 
      COALESCE(SUM(delivered_jars), 0) AS deliveredJarsToday,
      COALESCE(SUM(returned_jars), 0) AS returnedJarsToday,
      COALESCE(SUM(payment_received), 0) AS collectedRevenueToday
    FROM deliveries
    WHERE ${TODAY_DELIVERY_WHERE};
  `);

  const todayStock = await db.getFirstAsync<DailyStock>(
    `SELECT * FROM daily_stocks WHERE date = date('now', 'localtime') LIMIT 1;`
  );

  const openingStockToday = todayStock?.opening_stock ?? null;
  const deliveredToday = todayStats?.deliveredJarsToday ?? 0;
  const remainingStockToday =
    openingStockToday !== null ? Math.max(0, openingStockToday - deliveredToday) : null;

  return {
    totalCustomers: customerStats?.totalCustomers ?? 0,
    totalBottleBalance: customerStats?.totalBottleBalance ?? 0,
    deliveredJarsToday: deliveredToday,
    returnedJarsToday: todayStats?.returnedJarsToday ?? 0,
    collectedRevenueToday: todayStats?.collectedRevenueToday ?? 0,
    openingStockToday,
    remainingStockToday,
  };
}

export async function getTodayStock(): Promise<DailyStock | null> {
  const db = await getDatabase();
  return await db.getFirstAsync<DailyStock>(
    `SELECT * FROM daily_stocks WHERE date = date('now', 'localtime') LIMIT 1;`
  );
}

export async function setTodayStock(openingStock: number): Promise<DailyStock> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO daily_stocks (date, opening_stock, updated_at)
     VALUES (date('now', 'localtime'), ?, datetime('now', 'localtime'))
     ON CONFLICT(date) DO UPDATE SET 
       opening_stock = excluded.opening_stock,
       updated_at = datetime('now', 'localtime');`,
    openingStock
  );
  const updated = await getTodayStock();
  if (!updated) {
    throw new Error('Failed to save daily stock');
  }
  return updated;
}

export async function getTodayCustomerDeliveries(): Promise<
  Record<number, { deliveredToday: number; returnedToday: number }>
> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    customer_id: number;
    deliveredToday: number;
    returnedToday: number;
  }>(`
    SELECT 
      customer_id,
      COALESCE(SUM(delivered_jars), 0) AS deliveredToday,
      COALESCE(SUM(returned_jars), 0) AS returnedToday
    FROM deliveries
    WHERE ${TODAY_DELIVERY_WHERE}
    GROUP BY customer_id;
  `);

  const map: Record<number, { deliveredToday: number; returnedToday: number }> = {};
  for (const row of rows) {
    map[row.customer_id] = {
      deliveredToday: row.deliveredToday,
      returnedToday: row.returnedToday,
    };
  }
  return map;
}

export async function quickLogJarChange(
  customerId: number,
  type: 'full' | 'empty',
  delta: 1 | -1
): Promise<{ success: boolean; newBottleBalance?: number }> {
  const customer = await getCustomerById(customerId);
  if (!customer) {
    throw new Error(`Customer with id ${customerId} not found`);
  }

  // History is append-only / immutable once logged; never mutate or delete past records.
  if (delta !== 1) {
    return {
      success: false,
      newBottleBalance: customer.bottle_balance,
    };
  }

  if (type === 'full') {
    await createDelivery({
      customer_id: customerId,
      delivered_jars: 1,
      returned_jars: 0,
      amount: customer.jar_price,
      payment_received: 0,
      payment_method: 'cash',
      notes: 'Quick add full jar',
    });
  } else {
    await createDelivery({
      customer_id: customerId,
      delivered_jars: 0,
      returned_jars: 1,
      amount: 0,
      payment_received: 0,
      payment_method: 'cash',
      notes: 'Quick collect empty jar',
    });
  }

  const updatedCustomer = await getCustomerById(customerId);
  return {
    success: true,
    newBottleBalance: updatedCustomer?.bottle_balance,
  };
}
