import { getDatabase } from '../db';

export interface AnalyticsFilterOptions {
  startDate?: string;
  endDate?: string;
  isToday?: boolean;
}

export interface SalesRevenueStats {
  totalBilled: number;
  totalCollected: number;
  totalDue: number;
  collectionRate: number;
  averageOrderValue: number;
  deliveryCount: number;
}

export interface JarsStockStats {
  totalDelivered: number;
  totalReturned: number;
  netJarChange: number;
  totalJarsHeldByCustomers: number;
  totalDepositsHeld: number;
  totalCustomerOutstanding: number;
  activeCustomers: number;
  inactiveCustomers: number;
  todayOpeningStock: number | null;
  periodTotalOpeningStock: number;
  periodAvgOpeningStock: number;
  stockDaysRecorded: number;
}

export interface PaymentMethodBreakdownItem {
  method: 'cash' | 'online' | 'credit';
  count: number;
  billedAmount: number;
  collectedAmount: number;
  dueAmount: number;
  percentage: number;
}

export interface TimeSeriesPoint {
  period: string;
  billed: number;
  collected: number;
  deliveredJars: number;
  returnedJars: number;
  deliveryCount: number;
}

export interface TopCustomerItem {
  id: number;
  name: string;
  phone: string;
  deliveredJars: number;
  returnedJars: number;
  totalBilled: number;
  totalCollected: number;
  periodDue: number;
  currentOutstanding: number;
  currentBottleBalance: number;
}

export interface AnalyticsData {
  sales: SalesRevenueStats;
  jarsAndStock: JarsStockStats;
  paymentBreakdown: PaymentMethodBreakdownItem[];
  timeSeries: TimeSeriesPoint[];
  timeSeriesGranularity: 'daily' | 'monthly';
  topCustomersByRevenue: TopCustomerItem[];
  topCustomersByJars: TopCustomerItem[];
  topCustomersByDue: TopCustomerItem[];
}

const LOCAL_DATE_EXPR =
  "(CASE WHEN date LIKE '%Z' THEN date(date, 'localtime') ELSE date(date) END)";
const DELIVERY_LOCAL_DATE_EXPR =
  "(CASE WHEN d.date LIKE '%Z' THEN date(d.date, 'localtime') ELSE date(d.date) END)";

function buildDeliveryDateWhere(
  options?: AnalyticsFilterOptions,
  tableAlias?: string
): { whereClause: string; params: (string | number)[] } {
  const expr = tableAlias ? DELIVERY_LOCAL_DATE_EXPR : LOCAL_DATE_EXPR;
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options?.isToday) {
    conditions.push(`${expr} = date('now', 'localtime')`);
  }
  if (options?.startDate) {
    conditions.push(`${expr} >= ?`);
    params.push(options.startDate);
  }
  if (options?.endDate) {
    conditions.push(`${expr} <= ?`);
    params.push(options.endDate);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

function buildStockDateWhere(options?: AnalyticsFilterOptions): {
  whereClause: string;
  params: (string | number)[];
} {
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options?.isToday) {
    conditions.push("date = date('now', 'localtime')");
  }
  if (options?.startDate) {
    conditions.push('date >= ?');
    params.push(options.startDate);
  }
  if (options?.endDate) {
    conditions.push('date <= ?');
    params.push(options.endDate);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

function shouldUseMonthlyGranularity(
  options?: AnalyticsFilterOptions,
  distinctDays?: number
): boolean {
  if (options?.isToday) return false;
  if (options?.startDate && options?.endDate) {
    const start = new Date(`${options.startDate}T00:00:00`);
    const end = new Date(`${options.endDate}T00:00:00`);
    const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays > 45;
  }
  return (distinctDays ?? 0) > 31;
}

export async function getAnalyticsData(
  options?: AnalyticsFilterOptions
): Promise<AnalyticsData> {
  const db = await getDatabase();
  const { whereClause: deliveryWhere, params: deliveryParams } =
    buildDeliveryDateWhere(options);
  const { whereClause: joinedDeliveryWhere, params: joinedDeliveryParams } =
    buildDeliveryDateWhere(options, 'd');
  const { whereClause: stockWhere, params: stockParams } =
    buildStockDateWhere(options);

  // 1. Sales & Delivery Totals
  const salesRow = await db.getFirstAsync<{
    totalBilled: number;
    totalCollected: number;
    totalDue: number;
    deliveryCount: number;
    totalDelivered: number;
    totalReturned: number;
    distinctDays: number;
  }>(
    `SELECT
      COALESCE(SUM(amount), 0) AS totalBilled,
      COALESCE(SUM(payment_received), 0) AS totalCollected,
      COALESCE(SUM(CASE WHEN amount > payment_received THEN amount - payment_received ELSE 0 END), 0) AS totalDue,
      COUNT(*) AS deliveryCount,
      COALESCE(SUM(delivered_jars), 0) AS totalDelivered,
      COALESCE(SUM(returned_jars), 0) AS totalReturned,
      COUNT(DISTINCT ${LOCAL_DATE_EXPR}) AS distinctDays
    FROM deliveries
    ${deliveryWhere};`,
    ...deliveryParams
  );

  const totalBilled = salesRow?.totalBilled ?? 0;
  const totalCollected = salesRow?.totalCollected ?? 0;
  const totalDue = salesRow?.totalDue ?? 0;
  const deliveryCount = salesRow?.deliveryCount ?? 0;
  const totalDelivered = salesRow?.totalDelivered ?? 0;
  const totalReturned = salesRow?.totalReturned ?? 0;

  const sales: SalesRevenueStats = {
    totalBilled,
    totalCollected,
    totalDue,
    collectionRate:
      totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 1000) / 10 : 0,
    averageOrderValue:
      deliveryCount > 0 ? Math.round((totalBilled / deliveryCount) * 10) / 10 : 0,
    deliveryCount,
  };

  // 2. Customers & Jars Held + Deposits + Active/Inactive
  const customerRow = await db.getFirstAsync<{
    totalJarsHeldByCustomers: number;
    totalDepositsHeld: number;
    totalCustomerOutstanding: number;
    activeCustomers: number;
    inactiveCustomers: number;
  }>(`
    SELECT
      COALESCE(SUM(bottle_balance), 0) AS totalJarsHeldByCustomers,
      COALESCE(SUM(deposit_amount), 0) AS totalDepositsHeld,
      COALESCE(SUM(outstanding_balance), 0) AS totalCustomerOutstanding,
      COALESCE(SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END), 0) AS activeCustomers,
      COALESCE(SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END), 0) AS inactiveCustomers
    FROM customers;
  `);

  // 3. Daily Stocks (today + period stats)
  const todayStockRow = await db.getFirstAsync<{ opening_stock: number }>(
    `SELECT opening_stock FROM daily_stocks WHERE date = date('now', 'localtime') LIMIT 1;`
  );

  const periodStockRow = await db.getFirstAsync<{
    periodTotalOpeningStock: number;
    periodAvgOpeningStock: number;
    stockDaysRecorded: number;
  }>(
    `SELECT
      COALESCE(SUM(opening_stock), 0) AS periodTotalOpeningStock,
      COALESCE(AVG(opening_stock), 0) AS periodAvgOpeningStock,
      COUNT(*) AS stockDaysRecorded
    FROM daily_stocks
    ${stockWhere};`,
    ...stockParams
  );

  const jarsAndStock: JarsStockStats = {
    totalDelivered,
    totalReturned,
    netJarChange: totalDelivered - totalReturned,
    totalJarsHeldByCustomers: customerRow?.totalJarsHeldByCustomers ?? 0,
    totalDepositsHeld: customerRow?.totalDepositsHeld ?? 0,
    totalCustomerOutstanding: customerRow?.totalCustomerOutstanding ?? 0,
    activeCustomers: customerRow?.activeCustomers ?? 0,
    inactiveCustomers: customerRow?.inactiveCustomers ?? 0,
    todayOpeningStock: todayStockRow?.opening_stock ?? null,
    periodTotalOpeningStock: periodStockRow?.periodTotalOpeningStock ?? 0,
    periodAvgOpeningStock: Math.round((periodStockRow?.periodAvgOpeningStock ?? 0) * 10) / 10,
    stockDaysRecorded: periodStockRow?.stockDaysRecorded ?? 0,
  };

  // 4. Payment Method Breakdown
  const methodRows = await db.getAllAsync<{
    method: 'cash' | 'online' | 'credit';
    count: number;
    billedAmount: number;
    collectedAmount: number;
    dueAmount: number;
  }>(
    `SELECT
      payment_method AS method,
      COUNT(*) AS count,
      COALESCE(SUM(amount), 0) AS billedAmount,
      COALESCE(SUM(payment_received), 0) AS collectedAmount,
      COALESCE(SUM(CASE WHEN amount > payment_received THEN amount - payment_received ELSE 0 END), 0) AS dueAmount
    FROM deliveries
    ${deliveryWhere}
    GROUP BY payment_method;`,
    ...deliveryParams
  );

  const methodsOrder: ('cash' | 'online' | 'credit')[] = ['cash', 'online', 'credit'];
  const totalMethodBase =
    totalBilled > 0
      ? totalBilled
      : methodRows.reduce((sum, item) => sum + item.count, 0);

  const paymentBreakdown: PaymentMethodBreakdownItem[] = methodsOrder.map((method) => {
    const found = methodRows.find((r) => r.method === method);
    const count = found?.count ?? 0;
    const billedAmount = found?.billedAmount ?? 0;
    const collectedAmount = found?.collectedAmount ?? 0;
    const dueAmount = found?.dueAmount ?? 0;
    const numerator = totalBilled > 0 ? billedAmount : count;
    const percentage =
      totalMethodBase > 0 ? Math.round((numerator / totalMethodBase) * 1000) / 10 : 0;

    return {
      method,
      count,
      billedAmount,
      collectedAmount,
      dueAmount,
      percentage,
    };
  });

  // 5. Time Series (daily or monthly)
  const useMonthly = shouldUseMonthlyGranularity(options, salesRow?.distinctDays);
  const timeSeriesGranularity: 'daily' | 'monthly' = useMonthly ? 'monthly' : 'daily';
  const periodExpr = useMonthly
    ? `strftime('%Y-%m', ${LOCAL_DATE_EXPR})`
    : LOCAL_DATE_EXPR;

  const rawTimeSeries = await db.getAllAsync<TimeSeriesPoint>(
    `SELECT
      ${periodExpr} AS period,
      COALESCE(SUM(amount), 0) AS billed,
      COALESCE(SUM(payment_received), 0) AS collected,
      COALESCE(SUM(delivered_jars), 0) AS deliveredJars,
      COALESCE(SUM(returned_jars), 0) AS returnedJars,
      COUNT(*) AS deliveryCount
    FROM deliveries
    ${deliveryWhere}
    GROUP BY ${periodExpr}
    ORDER BY period ASC;`,
    ...deliveryParams
  );

  // Keep most recent 14 points for readability on mobile charts
  const timeSeries = rawTimeSeries.slice(-14);

  // 6. Top Customers (by Revenue, by Jars, by Due)
  const topCustomersBaseQuery = (orderByClause: string) => `
    SELECT
      c.id,
      c.name,
      c.phone,
      COALESCE(SUM(d.delivered_jars), 0) AS deliveredJars,
      COALESCE(SUM(d.returned_jars), 0) AS returnedJars,
      COALESCE(SUM(d.amount), 0) AS totalBilled,
      COALESCE(SUM(d.payment_received), 0) AS totalCollected,
      COALESCE(SUM(CASE WHEN d.amount > d.payment_received THEN d.amount - d.payment_received ELSE 0 END), 0) AS periodDue,
      c.outstanding_balance AS currentOutstanding,
      c.bottle_balance AS currentBottleBalance
    FROM deliveries d
    JOIN customers c ON d.customer_id = c.id
    ${joinedDeliveryWhere}
    GROUP BY c.id
    ORDER BY ${orderByClause}
    LIMIT 5;
  `;

  const [topCustomersByRevenue, topCustomersByJars, topCustomersByDue] =
    await Promise.all([
      db.getAllAsync<TopCustomerItem>(
        topCustomersBaseQuery('totalBilled DESC, deliveredJars DESC'),
        ...joinedDeliveryParams
      ),
      db.getAllAsync<TopCustomerItem>(
        topCustomersBaseQuery('deliveredJars DESC, totalBilled DESC'),
        ...joinedDeliveryParams
      ),
      db.getAllAsync<TopCustomerItem>(
        `SELECT
          c.id,
          c.name,
          c.phone,
          COALESCE(SUM(d.delivered_jars), 0) AS deliveredJars,
          COALESCE(SUM(d.returned_jars), 0) AS returnedJars,
          COALESCE(SUM(d.amount), 0) AS totalBilled,
          COALESCE(SUM(d.payment_received), 0) AS totalCollected,
          COALESCE(SUM(CASE WHEN d.amount > d.payment_received THEN d.amount - d.payment_received ELSE 0 END), 0) AS periodDue,
          c.outstanding_balance AS currentOutstanding,
          c.bottle_balance AS currentBottleBalance
        FROM customers c
        LEFT JOIN deliveries d ON d.customer_id = c.id ${
          joinedDeliveryWhere
            ? `AND ${joinedDeliveryWhere.replace(/^WHERE\s+/i, '')}`
            : ''
        }
        WHERE c.outstanding_balance > 0
        GROUP BY c.id
        ORDER BY c.outstanding_balance DESC, periodDue DESC
        LIMIT 5;`,
        ...joinedDeliveryParams
      ),
    ]);

  return {
    sales,
    jarsAndStock,
    paymentBreakdown,
    timeSeries,
    timeSeriesGranularity,
    topCustomersByRevenue,
    topCustomersByJars,
    topCustomersByDue,
  };
}
