const DEFAULT_COUNTRY_CODE = '91';

function extractDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

/**
 * Normalizes a phone number for WhatsApp click-to-chat URLs.
 * Prepends India country code (91) for 10-digit numbers or 11-digit numbers with a leading 0.
 */
function normalizeWhatsAppDigits(phone) {
  const digits = extractDigits(phone);
  if (!digits) return '';

  if (digits.length === 10) {
    return `${DEFAULT_COUNTRY_CODE}${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `${DEFAULT_COUNTRY_CODE}${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Builds a safe `https://wa.me/...` URL with URL-encoded prefilled message text.
 *
 * @param {string} [phone]
 * @param {string} [message]
 * @returns {string}
 */
export function buildWhatsAppLink(phone, message = '') {
  const normalizedPhone = normalizeWhatsAppDigits(phone);
  const baseUrl = normalizedPhone ? `https://wa.me/${normalizedPhone}` : 'https://wa.me/';
  const text = message === null || message === undefined ? '' : String(message);

  if (text.trim().length === 0) {
    return baseUrl;
  }

  return `${baseUrl}?text=${encodeURIComponent(text)}`;
}

/**
 * Masks an Indian phone number for privacy in list views (e.g., "+91 98XXX XX210").
 *
 * @param {string|number} phone
 * @returns {string}
 */
export function maskPhoneNumber(phone) {
  const digits = extractDigits(phone);
  if (!digits) return '';

  if (
    digits.length === 10 ||
    (digits.length === 11 && digits.startsWith('0')) ||
    (digits.length === 12 && digits.startsWith(DEFAULT_COUNTRY_CODE))
  ) {
    const tenDigits = digits.slice(-10);
    return `+${DEFAULT_COUNTRY_CODE} ${tenDigits.slice(0, 2)}XXX XX${tenDigits.slice(-3)}`;
  }

  if (digits.length > 10) {
    const countryCode = digits.slice(0, digits.length - 10);
    const tenDigits = digits.slice(-10);
    return `+${countryCode} ${tenDigits.slice(0, 2)}XXX XX${tenDigits.slice(-3)}`;
  }

  if (digits.length >= 5) {
    const maskedMiddle = 'X'.repeat(digits.length - 5);
    return `${digits.slice(0, 2)}${maskedMiddle}${digits.slice(-3)}`;
  }

  return 'X'.repeat(digits.length);
}
