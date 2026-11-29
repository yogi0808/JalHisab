export const DEFAULT_MAX_INT_LENGTH = 6;
export const DEFAULT_MAX_INT_VALUE = 999999;

/**
 * Sanitizes a text input string to contain only digits (0-9),
 * rejecting decimals, negative signs, and other non-numeric characters,
 * and truncating to `maxLength` digits (default 6).
 */
export function sanitizeIntegerInput(
  text: string,
  maxLength: number = DEFAULT_MAX_INT_LENGTH,
): string {
  const digitsOnly = text.replace(/[^0-9]/g, '');
  if (maxLength > 0) {
    return digitsOnly.slice(0, maxLength);
  }
  return digitsOnly;
}

/**
 * Parses a numeric input string into a safe non-negative integer.
 * Returns `fallback` (default 0) when empty or invalid.
 */
export function parseIntegerInput(
  text: string,
  fallback: number = 0,
  maxLength: number = DEFAULT_MAX_INT_LENGTH,
): number {
  const sanitized = sanitizeIntegerInput(text, maxLength);
  if (!sanitized) return fallback;
  const parsed = Number.parseInt(sanitized, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}
