import {
  DashboardStats,
  DailyStock,
  Delivery,
} from '../db/schema';
import { getDatabase } from '../db';
import { getCustomerById } from './customers';
import {
  createDelivery,
  updateDelivery,
  deleteDelivery,
} from './deliveries';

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
      COUNT(*) AS totalCustomers,
      COALESCE(SUM(bottle_balance), 0) AS totalBottleBalance
    FROM customers
    WHERE status = 'active';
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
    WHERE date(date) = date('now', 'localtime')
       OR date(date, 'localtime') = date('now', 'localtime');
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
    WHERE date(date) = date('now', 'localtime')
       OR date(date, 'localtime') = date('now', 'localtime')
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
  const db = await getDatabase();
  const customer = await getCustomerById(customerId);
  if (!customer) {
    throw new Error(`Customer with id ${customerId} not found`);
  }

  if (delta === 1) {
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
  } else if (delta === -1) {
    // Reverse the latest delivery of this type today
    const query =
      type === 'full'
        ? `SELECT * FROM deliveries 
           WHERE customer_id = ? 
             AND delivered_jars > 0 
             AND (date(date) = date('now', 'localtime') OR date(date, 'localtime') = date('now', 'localtime')) 
           ORDER BY date DESC, id DESC LIMIT 1;`
        : `SELECT * FROM deliveries 
           WHERE customer_id = ? 
             AND returned_jars > 0 
             AND (date(date) = date('now', 'localtime') OR date(date, 'localtime') = date('now', 'localtime')) 
           ORDER BY date DESC, id DESC LIMIT 1;`;

    const latest = await db.getFirstAsync<Delivery>(query, customerId);
    if (!latest) {
      return { success: false };
    }

    if (type === 'full') {
      if (latest.delivered_jars === 1 && latest.returned_jars === 0) {
        await deleteDelivery(latest.id);
      } else if (latest.delivered_jars > 1) {
        await updateDelivery(latest.id, {
          delivered_jars: latest.delivered_jars - 1,
          amount: Math.max(0, latest.amount - customer.jar_price),
        });
      } else if (latest.delivered_jars === 1 && latest.returned_jars > 0) {
        await updateDelivery(latest.id, {
          delivered_jars: 0,
          amount: Math.max(0, latest.amount - customer.jar_price),
        });
      }
    } else {
      if (latest.returned_jars === 1 && latest.delivered_jars === 0) {
        await deleteDelivery(latest.id);
      } else if (latest.returned_jars > 1) {
        await updateDelivery(latest.id, {
          returned_jars: latest.returned_jars - 1,
        });
      } else if (latest.returned_jars === 1 && latest.delivered_jars > 0) {
        await updateDelivery(latest.id, {
          returned_jars: 0,
        });
      }
    }
  }

  const updatedCustomer = await getCustomerById(customerId);
  return {
    success: true,
    newBottleBalance: updatedCustomer?.bottle_balance,
  };
}
