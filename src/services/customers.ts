import {
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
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
