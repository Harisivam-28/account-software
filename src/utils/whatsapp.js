import { COMPANY_PROFILE } from '../constants/companyProfile.js';
import { formatNumber } from './formatters.js';

/**
 * Build the WhatsApp notification containing ONLY Company Name and Required Water (in Litres).
 */
export function formatWaterOrderWhatsAppMessage({ companyName, requiredWaterLiters }) {
  const safeCompany = String(companyName || 'Customer').trim();
  const safeLiters = formatNumber(Math.max(0, Number(requiredWaterLiters) || 0));

  return [
    'Water Order Notification',
    '',
    `Company Name: ${safeCompany}`,
    `Required Water: ${safeLiters} Litres`
  ].join('\n');
}

/**
 * Open WhatsApp chat directly to the configured individual WhatsApp number.
 */
export function openWhatsAppChat(message, phone = COMPANY_PROFILE.whatsappNumber) {
  try {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (!cleanPhone || !message) {
      return { ok: false, reason: 'Missing WhatsApp phone number or message' };
    }

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    if (!popup) {
      return { ok: false, reason: 'Popup blocked by browser' };
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err?.message || 'Unable to open WhatsApp' };
  }
}
