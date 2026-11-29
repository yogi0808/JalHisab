export function formatPeriodLabel(
  period: string,
  granularity: 'daily' | 'monthly',
  locale: string
): string {
  if (granularity === 'monthly') {
    const [yearStr, monthStr] = period.split('-');
    const year = Number(yearStr);
    const month = Number(monthStr);
    if (!Number.isFinite(year) || !Number.isFinite(month)) return period;
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString(locale, {
      month: 'short',
      year: '2-digit',
    });
  }

  const [yearStr, monthStr, dayStr] = period.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return period;
  }
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
  });
}

export function formatCompactCurrency(amount: number): string {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `₹${Math.round(amount)}`;
}
