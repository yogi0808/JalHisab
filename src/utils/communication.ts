import { Linking, Alert, Platform } from 'react-native';

/**
 * Initiates a phone call to the given phone number.
 */
export async function makePhoneCall(phone: string | undefined | null): Promise<void> {
  if (!phone || phone.trim() === '') {
    Alert.alert('No Phone Number', 'This customer does not have a phone number saved.');
    return;
  }

  const cleaned = phone.replace(/[^\d+]/g, '');
  const url = `tel:${cleaned}`;

  try {
    const supported = await Linking.canOpenURL(url);
    if (supported || Platform.OS === 'android') {
      await Linking.openURL(url);
    } else {
      Alert.alert('Unable to Call', 'Your device does not support initiating calls from this link.');
    }
  } catch (err) {
    console.error('Error initiating call:', err);
    Alert.alert('Call Error', 'Could not open phone dialer.');
  }
}

/**
 * Opens WhatsApp chat with the customer.
 */
export async function openWhatsAppChat(
  phone: string | undefined | null,
  customerName?: string
): Promise<void> {
  if (!phone || phone.trim() === '') {
    Alert.alert('No Phone Number', 'This customer does not have a phone number saved.');
    return;
  }

  let cleaned = phone.replace(/[^\d]/g, '');
  // If standard Indian 10-digit number without country code, prepend 91
  if (cleaned.length === 10) {
    cleaned = `91${cleaned}`;
  }

  const greeting = customerName
    ? `Hello ${customerName}, regards from JalHisab water supply.`
    : 'Hello, regards from JalHisab water supply.';

  const url = `https://wa.me/${cleaned}?text=${encodeURIComponent(greeting)}`;

  try {
    await Linking.openURL(url);
  } catch (err) {
    console.error('Error opening WhatsApp:', err);
    Alert.alert('WhatsApp Error', 'Could not launch WhatsApp.');
  }
}
