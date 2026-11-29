import { Linking, Alert, Platform } from 'react-native';
import { LanguageCode, en, hi, gu } from '@/i18n';
import { getDatabase } from '@/db';

export interface CommunicationOptions {
  language?: LanguageCode;
  t?: (key: string, params?: Record<string, string | number>) => string;
}

export type CommOptionOrLang = CommunicationOptions | LanguageCode;

const translationsMap: Record<LanguageCode, typeof en.communication> = {
  en: en.communication,
  hi: hi.communication,
  gu: gu.communication,
};

async function getStoredLanguage(): Promise<LanguageCode> {
  try {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_settings WHERE key = ?',
      ['language']
    );
    if (row?.value === 'en' || row?.value === 'hi' || row?.value === 'gu') {
      return row.value as LanguageCode;
    }
  } catch {
    // fallback to English
  }
  return 'en';
}

function getFormattedCurrentDate(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  return `${day} ${month} ${year}`;
}

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  let result = template;
  for (const [key, val] of Object.entries(params)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val));
    result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(val));
  }
  if (!('date' in params) && result.includes('{date}')) {
    result = result.replace(/\{date\}/g, getFormattedCurrentDate());
  }
  return result;
}

function resolveText(
  key: keyof typeof en.communication,
  params?: Record<string, string | number>,
  options?: CommOptionOrLang,
  fallbackLang: LanguageCode = 'en'
): string {
  if (options && typeof options === 'object' && typeof options.t === 'function') {
    return options.t(`communication.${key}`, params);
  }

  const lang: LanguageCode =
    typeof options === 'string'
      ? options
      : options?.language ?? fallbackLang;

  const dict = translationsMap[lang] || translationsMap.en;
  const raw = dict[key] || translationsMap.en[key] || '';
  return interpolate(raw, params);
}

function cleanPhoneNumber(phone: string): string {
  let cleaned = phone.replace(/[^\d]/g, '');
  if (cleaned.length === 10) {
    cleaned = `91${cleaned}`;
  }
  return cleaned;
}

/**
 * Initiates a phone call to the given phone number with localized alerts.
 */
export async function makePhoneCall(
  phone: string | undefined | null,
  options?: CommOptionOrLang
): Promise<void> {
  const fallbackLang =
    options && (typeof options === 'string' || options.language)
      ? typeof options === 'string'
        ? options
        : options.language!
      : await getStoredLanguage();

  if (!phone || phone.trim() === '') {
    const title = resolveText('noPhoneTitle', undefined, options, fallbackLang);
    const msg = resolveText('noPhoneMsg', undefined, options, fallbackLang);
    Alert.alert(title, msg);
    return;
  }

  const cleaned = phone.replace(/[^\d+]/g, '');
  const url = `tel:${cleaned}`;

  try {
    const supported = await Linking.canOpenURL(url);
    if (supported || Platform.OS === 'android') {
      await Linking.openURL(url);
    } else {
      const title = resolveText('unableToCallTitle', undefined, options, fallbackLang);
      const msg = resolveText('unableToCallMsg', undefined, options, fallbackLang);
      Alert.alert(title, msg);
    }
  } catch (err) {
    console.error('Error initiating call:', err);
    const title = resolveText('callErrorTitle', undefined, options, fallbackLang);
    const msg = resolveText('callErrorMsg', undefined, options, fallbackLang);
    Alert.alert(title, msg);
  }
}

/**
 * Opens WhatsApp chat with customer greeting in English, Hindi, or Gujarati.
 */
export async function openWhatsAppChat(
  phone: string | undefined | null,
  customerName?: string,
  options?: CommOptionOrLang
): Promise<void> {
  const fallbackLang =
    options && (typeof options === 'string' || options.language)
      ? typeof options === 'string'
        ? options
        : options.language!
      : await getStoredLanguage();

  if (!phone || phone.trim() === '') {
    const title = resolveText('noPhoneTitle', undefined, options, fallbackLang);
    const msg = resolveText('noPhoneMsg', undefined, options, fallbackLang);
    Alert.alert(title, msg);
    return;
  }

  const cleaned = cleanPhoneNumber(phone);
  const greeting = customerName
    ? resolveText('greetingWithName', { customerName }, options, fallbackLang)
    : resolveText('greeting', undefined, options, fallbackLang);

  const url = `https://wa.me/${cleaned}?text=${encodeURIComponent(greeting)}`;

  try {
    await Linking.openURL(url);
  } catch (err) {
    console.error('Error opening WhatsApp:', err);
    const title = resolveText('whatsappErrorTitle', undefined, options, fallbackLang);
    const msg = resolveText('whatsappErrorMsg', undefined, options, fallbackLang);
    Alert.alert(title, msg);
  }
}

/**
 * Sends a localized bill summary to the customer via WhatsApp.
 */
export async function sendWhatsAppBill(
  phone: string | undefined | null,
  customerName: string,
  bottleBalance: number,
  outstandingDue: number,
  options?: CommOptionOrLang
): Promise<void> {
  const fallbackLang =
    options && (typeof options === 'string' || options.language)
      ? typeof options === 'string'
        ? options
        : options.language!
      : await getStoredLanguage();

  if (!phone || phone.trim() === '') {
    const title = resolveText('noPhoneTitle', undefined, options, fallbackLang);
    const msg = resolveText('noPhoneMsg', undefined, options, fallbackLang);
    Alert.alert(title, msg);
    return;
  }

  const cleaned = cleanPhoneNumber(phone);
  const defaultCustomer =
    fallbackLang === 'hi' ? 'ग्राहक' : fallbackLang === 'gu' ? 'ગ્રાહક' : 'Customer';
  const text = resolveText(
    'billSummary',
    {
      customerName: customerName || defaultCustomer,
      bottles: bottleBalance ?? 0,
      due: Number(outstandingDue || 0).toLocaleString('en-IN'),
      date: getFormattedCurrentDate(),
    },
    options,
    fallbackLang
  );

  const url = `https://wa.me/${cleaned}?text=${encodeURIComponent(text)}`;

  try {
    await Linking.openURL(url);
  } catch (err) {
    console.error('Error opening WhatsApp for bill:', err);
    const title = resolveText('whatsappErrorTitle', undefined, options, fallbackLang);
    const msg = resolveText('whatsappErrorMsg', undefined, options, fallbackLang);
    Alert.alert(title, msg);
  }
}

/**
 * Sends a localized payment reminder to the customer via WhatsApp.
 */
export async function sendWhatsAppReminder(
  phone: string | undefined | null,
  customerName: string,
  amount: number,
  options?: CommOptionOrLang
): Promise<void> {
  const fallbackLang =
    options && (typeof options === 'string' || options.language)
      ? typeof options === 'string'
        ? options
        : options.language!
      : await getStoredLanguage();

  if (!phone || phone.trim() === '') {
    const title = resolveText('noPhoneTitle', undefined, options, fallbackLang);
    const msg = resolveText('noPhoneMsg', undefined, options, fallbackLang);
    Alert.alert(title, msg);
    return;
  }

  const cleaned = cleanPhoneNumber(phone);
  const defaultCustomer =
    fallbackLang === 'hi' ? 'ग्राहक' : fallbackLang === 'gu' ? 'ગ્રાહક' : 'Customer';
  const text = resolveText(
    'reminder',
    {
      customerName: customerName || defaultCustomer,
      amount: Number(amount || 0).toLocaleString('en-IN'),
      date: getFormattedCurrentDate(),
    },
    options,
    fallbackLang
  );

  const url = `https://wa.me/${cleaned}?text=${encodeURIComponent(text)}`;

  try {
    await Linking.openURL(url);
  } catch (err) {
    console.error('Error opening WhatsApp for reminder:', err);
    const title = resolveText('whatsappErrorTitle', undefined, options, fallbackLang);
    const msg = resolveText('whatsappErrorMsg', undefined, options, fallbackLang);
    Alert.alert(title, msg);
  }
}
