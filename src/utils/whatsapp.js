import { COMPANY_PROFILE } from '../constants/companyProfile';
import { formatNumber } from './formatters';

function formatInr(amount) {
  const num = Number(amount) || 0;
  return `INR ${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function appendBankFooter(lines) {
  lines.push(
    '',
    '*Bank Details:*',
    `A/C Name: ${COMPANY_PROFILE.bank.accountName}`,
    `Bank: ${COMPANY_PROFILE.bank.bankName}`,
    `A/C No: ${COMPANY_PROFILE.bank.accountNo}`,
    `IFSC: ${COMPANY_PROFILE.bank.ifsc}`
  );
  return lines.join('\n');
}

/**
 * Open WhatsApp chat with pre-filled invoice/delivery message.
 */
export function openWhatsAppChat(message, phone = COMPANY_PROFILE.whatsappNumber) {
  const cleanPhone = String(phone || '').replace(/\D/g, '');
  if (!cleanPhone) return;

  const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  const popup = window.open(url, '_blank', 'noopener,noreferrer');
  if (!popup) {
    window.location.href = url;
  }
}

/**
 * Build WhatsApp invoice summary message from a newly saved water delivery record.
 */
export function formatDeliveryInvoiceWhatsAppMessage({ delivery, client, lorry, driver }) {
  const subtotal = Number(delivery.totalAmount) || 0;
  const cgst = Math.round(subtotal * (COMPANY_PROFILE.taxRates.cgst / 100));
  const sgst = Math.round(subtotal * (COMPANY_PROFILE.taxRates.sgst / 100));
  const grandTotal = subtotal + cgst + sgst;

  const lines = [
    `*${COMPANY_PROFILE.name}*`,
    `GSTIN: ${COMPANY_PROFILE.gstin}`,
    `Mob: ${COMPANY_PROFILE.phoneDisplay}`,
    '',
    '*WATER DELIVERY INVOICE DETAILS*',
    `Client: ${client?.name || delivery.clientId}`,
    `Unit/Plant: ${delivery.unit || client?.unit || client?.address || '-'}`,
    `Date: ${delivery.date}`,
    `Challan No: ${delivery.challanNo}`,
    `PO No: ${delivery.poNo}`,
    `Product: ${delivery.waterCategory}`,
    `Quantity: ${formatNumber(delivery.volumeLiters)} L (${delivery.loads || 1} load${(delivery.loads || 1) > 1 ? 's' : ''})`,
    `Rate: INR ${Number(delivery.ratePerLiter || 0).toFixed(2)}/L`,
    `Lorry: ${lorry?.vehicleNumber || delivery.lorryId || '-'}`,
    `Driver: ${driver?.name || delivery.driverId || '-'}`,
    `Payment Status: ${delivery.paymentStatus}`,
    '',
    `Subtotal: ${formatInr(subtotal)}`,
    `CGST (${COMPANY_PROFILE.taxRates.cgst}%): ${formatInr(cgst)}`,
    `SGST (${COMPANY_PROFILE.taxRates.sgst}%): ${formatInr(sgst)}`,
    `*Grand Total: ${formatInr(grandTotal)}*`
  ];

  if (delivery.notes) {
    lines.push(`Remarks: ${delivery.notes}`);
  }

  return appendBankFooter(lines);
}

/**
 * Build WhatsApp message for the full Official Tax Invoice modal.
 */
export function formatOfficialInvoiceWhatsAppMessage({
  invoiceNo,
  invoiceDate,
  poNo,
  client,
  deliveries,
  subtotal,
  cgst,
  sgst,
  igst,
  grandTotal,
  balanceDue
}) {
  const lines = [
    `*${COMPANY_PROFILE.name}*`,
    `GSTIN: ${COMPANY_PROFILE.gstin}`,
    `Mob: ${COMPANY_PROFILE.phoneDisplay}`,
    '',
    '*OFFICIAL TAX INVOICE*',
    `Invoice No: ${invoiceNo}`,
    `Date: ${invoiceDate}`,
    `PO No: ${poNo}`,
    `Bill To: ${client?.name || '-'}`,
    `Unit: ${client?.unit || client?.address || '-'}`,
    ''
  ];

  if (deliveries.length === 0) {
    lines.push('Items: No deliveries recorded for selected period');
  } else {
    lines.push('*Items:*');
    deliveries.forEach((del, idx) => {
      lines.push(
        `${idx + 1}. ${del.date} | ${del.waterCategory} | ${formatNumber(del.volumeLiters)} L (${del.loads || 1} load) | ${formatInr(del.totalAmount)}`
      );
    });
  }

  lines.push(
    '',
    `Subtotal: ${formatInr(subtotal)}`,
    `CGST (${COMPANY_PROFILE.taxRates.cgst}%): ${formatInr(cgst)}`,
    `SGST (${COMPANY_PROFILE.taxRates.sgst}%): ${formatInr(sgst)}`,
    `IGST (${COMPANY_PROFILE.taxRates.igst}%): ${formatInr(igst)}`,
    `*Grand Total: ${formatInr(grandTotal)}*`,
    `Balance Due: ${formatInr(balanceDue)}`
  );

  return appendBankFooter(lines);
}
