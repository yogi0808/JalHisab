import {
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
  Delivery,
  DeliveryWithCustomer,
  CreateDeliveryInput,
  UpdateDeliveryInput,
  DashboardStats,
} from '../db/schema';
import { getDatabase } from '../db';

/**
 * ==========================================
 * CUSTOMERS SERVICE
 * ==========================================
 */

export async function getCustomers(options?: {
  search?: string;
  status?: 'active' | 'inactive';
}): Promise<Customer[]> {
  const db = await getDatabase();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options?.status) {
    conditions.push('status = ?');
    params.push(options.status);
  }

  if (options?.search && options.search.trim() !== '') {
    conditions.push('(name LIKE ? OR phone LIKE ? OR address LIKE ?)');
    const searchTerm = `%${options.search.trim()}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `
    SELECT * FROM customers
    ${whereClause}
    ORDER BY name COLLATE NOCASE ASC;
  `;

  return await db.getAllAsync<Customer>(query, ...params);
}

export async function getCustomerById(id: number | string): Promise<Customer | null> {
  const db = await getDatabase();
  const numericId = typeof id === 'string' ? parseInt(id, 10) : Number(id);
  if (isNaN(numericId) || numericId <= 0) return null;
  const query = 'SELECT * FROM customers WHERE id = ? LIMIT 1;';
  return await db.getFirstAsync<Customer>(query, numericId);
}

export async function createCustomer(input: CreateCustomerInput): Promise<Customer> {
  const db = await getDatabase();
  const name = input.name.trim();
  const phone = input.phone?.trim() ?? '';
  const address = input.address?.trim() ?? '';
  const jarPrice = input.jar_price ?? 30.0;
  const jarPrice2 = input.jar_price_2 ?? 0.0;
  const bottleBalance = input.bottle_balance ?? 0;
  const depositAmount = input.deposit_amount ?? 0.0;
  const outstandingBalance = input.outstanding_balance ?? 0.0;
  const status = input.status ?? 'active';

  const result = await db.runAsync(
    `INSERT INTO customers (
      name, phone, address, jar_price, jar_price_2, bottle_balance, deposit_amount, outstanding_balance, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    name,
    phone,
    address,
    jarPrice,
    jarPrice2,
    bottleBalance,
    depositAmount,
    outstandingBalance,
    status
  );

  const created = await getCustomerById(result.lastInsertRowId);
  if (!created) {
    throw new Error(`Failed to create customer with id ${result.lastInsertRowId}`);
  }
  return created;
}

export async function updateCustomer(
  id: number,
  input: UpdateCustomerInput
): Promise<Customer> {
  const db = await getDatabase();
  const existing = await getCustomerById(id);
  if (!existing) {
    throw new Error(`Customer with id ${id} not found`);
  }

  const updates: string[] = [];
  const params: (string | number)[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    params.push(input.name.trim());
  }
  if (input.phone !== undefined) {
    updates.push('phone = ?');
    params.push(input.phone.trim());
  }
  if (input.address !== undefined) {
    updates.push('address = ?');
    params.push(input.address.trim());
  }
  if (input.jar_price !== undefined) {
    updates.push('jar_price = ?');
    params.push(input.jar_price);
  }
  if (input.jar_price_2 !== undefined) {
    updates.push('jar_price_2 = ?');
    params.push(input.jar_price_2);
  }
  if (input.bottle_balance !== undefined) {
    updates.push('bottle_balance = ?');
    params.push(input.bottle_balance);
  }
  if (input.deposit_amount !== undefined) {
    updates.push('deposit_amount = ?');
    params.push(input.deposit_amount);
  }
  if (input.outstanding_balance !== undefined) {
    updates.push('outstanding_balance = ?');
    params.push(input.outstanding_balance);
  }
  if (input.status !== undefined) {
    updates.push('status = ?');
    params.push(input.status);
  }

  if (updates.length > 0) {
    updates.push("updated_at = datetime('now', 'localtime')");
    params.push(id);
    await db.runAsync(
      `UPDATE customers SET ${updates.join(', ')} WHERE id = ?;`,
      ...params
    );
  }

  const updated = await getCustomerById(id);
  if (!updated) {
    throw new Error(`Failed to retrieve updated customer with id ${id}`);
  }
  return updated;
}

export async function deleteCustomer(id: number): Promise<boolean> {
  const db = await getDatabase();
  const result = await db.runAsync('DELETE FROM customers WHERE id = ?;', id);
  return result.changes > 0;
}

/**
 * ==========================================
 * DELIVERIES & TRANSACTIONS (HISTORY) SERVICE
 * ==========================================
 */

export async function getDeliveries(options?: {
  customerId?: number;
  limit?: number;
  offset?: number;
}): Promise<DeliveryWithCustomer[]> {
  const db = await getDatabase();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options?.customerId) {
    conditions.push('d.customer_id = ?');
    params.push(options.customerId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitClause = options?.limit ? `LIMIT ${options.limit}` : '';
  const offsetClause = options?.offset ? `OFFSET ${options.offset}` : '';

  const query = `
    SELECT 
      d.id,
      d.customer_id,
      d.delivered_jars,
      d.returned_jars,
      d.amount,
      d.payment_received,
      d.payment_method,
      d.notes,
      d.date,
      d.created_at,
      c.name AS customer_name,
      c.phone AS customer_phone,
      c.address AS customer_address
    FROM deliveries d
    JOIN customers c ON d.customer_id = c.id
    ${whereClause}
    ORDER BY d.date DESC, d.id DESC
    ${limitClause} ${offsetClause};
  `;

  return await db.getAllAsync<DeliveryWithCustomer>(query, ...params);
}

export async function getDeliveryById(id: number): Promise<DeliveryWithCustomer | null> {
  const db = await getDatabase();
  const query = `
    SELECT 
      d.id,
      d.customer_id,
      d.delivered_jars,
      d.returned_jars,
      d.amount,
      d.payment_received,
      d.payment_method,
      d.notes,
      d.date,
      d.created_at,
      c.name AS customer_name,
      c.phone AS customer_phone,
      c.address AS customer_address
    FROM deliveries d
    JOIN customers c ON d.customer_id = c.id
    WHERE d.id = ?
    LIMIT 1;
  `;
  return await db.getFirstAsync<DeliveryWithCustomer>(query, id);
}

export async function createDelivery(
  input: CreateDeliveryInput
): Promise<DeliveryWithCustomer> {
  const db = await getDatabase();

  let createdDeliveryId = 0;

  await db.withExclusiveTransactionAsync(async (txn) => {
    // 1. Verify customer exists
    const customer = await txn.getFirstAsync<Customer>(
      'SELECT * FROM customers WHERE id = ? LIMIT 1;',
      input.customer_id
    );

    if (!customer) {
      throw new Error(`Customer with id ${input.customer_id} does not exist`);
    }

    const deliveredJars = input.delivered_jars ?? 0;
    const returnedJars = input.returned_jars ?? 0;
    const amount = input.amount ?? deliveredJars * customer.jar_price;
    const paymentReceived = input.payment_received ?? 0.0;
    const paymentMethod = input.payment_method ?? 'cash';
    const notes = input.notes ?? null;
    const date = input.date ?? new Date().toISOString();

    // 2. Insert delivery record
    const result = await txn.runAsync(
      `INSERT INTO deliveries (
        customer_id, delivered_jars, returned_jars, amount, payment_received, payment_method, notes, date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      input.customer_id,
      deliveredJars,
      returnedJars,
      amount,
      paymentReceived,
      paymentMethod,
      notes,
      date
    );

    createdDeliveryId = result.lastInsertRowId;

    // 3. Update customer bottle and ledger balance
    const netBottleDelta = deliveredJars - returnedJars;
    const netOutstandingDelta = amount - paymentReceived;

    await txn.runAsync(
      `UPDATE customers
       SET bottle_balance = bottle_balance + ?,
           outstanding_balance = outstanding_balance + ?,
           updated_at = datetime('now', 'localtime')
       WHERE id = ?;`,
      netBottleDelta,
      netOutstandingDelta,
      input.customer_id
    );
  });

  const created = await getDeliveryById(createdDeliveryId);
  if (!created) {
    throw new Error(`Failed to retrieve created delivery with id ${createdDeliveryId}`);
  }
  return created;
}

export async function updateDelivery(
  id: number,
  input: UpdateDeliveryInput
): Promise<DeliveryWithCustomer> {
  const db = await getDatabase();

  await db.withExclusiveTransactionAsync(async (txn) => {
    // 1. Get existing delivery
    const existing = await txn.getFirstAsync<Delivery>(
      'SELECT * FROM deliveries WHERE id = ? LIMIT 1;',
      id
    );
    if (!existing) {
      throw new Error(`Delivery with id ${id} not found`);
    }

    const newDelivered = input.delivered_jars ?? existing.delivered_jars;
    const newReturned = input.returned_jars ?? existing.returned_jars;
    const newAmount = input.amount ?? existing.amount;
    const newPayment = input.payment_received ?? existing.payment_received;
    const newMethod = input.payment_method ?? existing.payment_method;
    const newNotes = (input.notes !== undefined ? input.notes : existing.notes) ?? null;
    const newDate = input.date ?? existing.date;

    // 2. Revert previous impact and apply new impact
    const bottleDelta =
      (newDelivered - newReturned) - (existing.delivered_jars - existing.returned_jars);
    const balanceDelta =
      (newAmount - newPayment) - (existing.amount - existing.payment_received);

    await txn.runAsync(
      `UPDATE deliveries
       SET delivered_jars = ?,
           returned_jars = ?,
           amount = ?,
           payment_received = ?,
           payment_method = ?,
           notes = ?,
           date = ?
       WHERE id = ?;`,
      newDelivered,
      newReturned,
      newAmount,
      newPayment,
      newMethod,
      newNotes,
      newDate,
      id
    );

    await txn.runAsync(
      `UPDATE customers
       SET bottle_balance = bottle_balance + ?,
           outstanding_balance = outstanding_balance + ?,
           updated_at = datetime('now', 'localtime')
       WHERE id = ?;`,
      bottleDelta,
      balanceDelta,
      existing.customer_id
    );
  });

  const updated = await getDeliveryById(id);
  if (!updated) {
    throw new Error(`Failed to retrieve updated delivery with id ${id}`);
  }
  return updated;
}

export async function deleteDelivery(id: number): Promise<boolean> {
  const db = await getDatabase();
  let changed = false;

  await db.withExclusiveTransactionAsync(async (txn) => {
    const existing = await txn.getFirstAsync<Delivery>(
      'SELECT * FROM deliveries WHERE id = ? LIMIT 1;',
      id
    );
    if (!existing) {
      return;
    }

    // Revert the customer's bottle and balance deltas
    const netBottleDelta = existing.delivered_jars - existing.returned_jars;
    const netOutstandingDelta = existing.amount - existing.payment_received;

    await txn.runAsync(
      `UPDATE customers
       SET bottle_balance = bottle_balance - ?,
           outstanding_balance = outstanding_balance - ?,
           updated_at = datetime('now', 'localtime')
       WHERE id = ?;`,
      netBottleDelta,
      netOutstandingDelta,
      existing.customer_id
    );

    const result = await txn.runAsync('DELETE FROM deliveries WHERE id = ?;', id);
    changed = result.changes > 0;
  });

  return changed;
}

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
    WHERE date(date) = date('now', 'localtime');
  `);

  return {
    totalCustomers: customerStats?.totalCustomers ?? 0,
    totalBottleBalance: customerStats?.totalBottleBalance ?? 0,
    deliveredJarsToday: todayStats?.deliveredJarsToday ?? 0,
    returnedJarsToday: todayStats?.returnedJarsToday ?? 0,
    collectedRevenueToday: todayStats?.collectedRevenueToday ?? 0,
  };
}

/**
 * ==========================================
 * UNIFIED BACKEND SERVICE OBJECT
 * ==========================================
 */

export const service = {
  // Customers
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,

  // Deliveries / History
  getDeliveries,
  getDeliveryById,
  createDelivery,
  updateDelivery,
  deleteDelivery,

  // Dashboard
  getDashboardStats,
};

export default service;
