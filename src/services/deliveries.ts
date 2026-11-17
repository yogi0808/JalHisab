import {
  Customer,
  Delivery,
  DeliveryWithCustomer,
  CreateDeliveryInput,
  UpdateDeliveryInput,
} from '../db/schema';
import { getDatabase } from '../db';

/**
 * ==========================================
 * DELIVERIES & TRANSACTIONS (HISTORY) SERVICE
 * ==========================================
 */

export interface GetDeliveriesOptions {
  customerId?: number;
  limit?: number;
  offset?: number;
  isToday?: boolean;
}

export async function getDeliveries(
  options?: GetDeliveriesOptions
): Promise<DeliveryWithCustomer[]> {
  const db = await getDatabase();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options?.customerId) {
    conditions.push('d.customer_id = ?');
    params.push(options.customerId);
  }

  if (options?.isToday) {
    conditions.push(
      "(date(d.date) = date('now', 'localtime') OR date(d.date, 'localtime') = date('now', 'localtime'))"
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitClause = options?.limit !== undefined ? `LIMIT ${options.limit}` : '';
  const offsetClause =
    options?.offset !== undefined && options.offset > 0 ? `OFFSET ${options.offset}` : '';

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

export async function getDeliveryCount(options?: {
  customerId?: number;
  isToday?: boolean;
}): Promise<number> {
  const db = await getDatabase();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options?.customerId) {
    conditions.push('customer_id = ?');
    params.push(options.customerId);
  }

  if (options?.isToday) {
    conditions.push(
      "(date(date) = date('now', 'localtime') OR date(date, 'localtime') = date('now', 'localtime'))"
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `
    SELECT COUNT(*) AS total
    FROM deliveries
    ${whereClause};
  `;
  const result = await db.getFirstAsync<{ total: number }>(query, ...params);
  return result?.total ?? 0;
}

export async function getDeliveryMetrics(options?: {
  customerId?: number;
  isToday?: boolean;
}): Promise<{ delivered: number; returned: number; collected: number }> {
  const db = await getDatabase();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options?.customerId) {
    conditions.push('customer_id = ?');
    params.push(options.customerId);
  }

  if (options?.isToday) {
    conditions.push(
      "(date(date) = date('now', 'localtime') OR date(date, 'localtime') = date('now', 'localtime'))"
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `
    SELECT 
      COALESCE(SUM(delivered_jars), 0) AS delivered,
      COALESCE(SUM(returned_jars), 0) AS returned,
      COALESCE(SUM(payment_received), 0) AS collected
    FROM deliveries
    ${whereClause};
  `;
  const result = await db.getFirstAsync<{
    delivered: number;
    returned: number;
    collected: number;
  }>(query, ...params);
  return result ?? { delivered: 0, returned: 0, collected: 0 };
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
