import React, { useState, useEffect, useRef } from 'react';
import { X, Printer, Download, FileSpreadsheet, MessageCircle } from 'lucide-react';
import { COMPANY_PROFILE } from '../constants/companyProfile';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { openWhatsAppChat, formatWaterOrderWhatsAppMessage } from '../utils/whatsapp';

export default function OfficialInvoiceModal({
  isOpen,
  onClose,
  initialClientId,
  clients,
  deliveries,
  selectedMonth,
  onExportSingleClient,
  showToast
}) {
  const [activeClientId, setActiveClientId] = useState(initialClientId || clients[0]?.id || '');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toLocaleDateString('en-GB'));
  const [customPo, setCustomPo] = useState('');
  const lastWhatsAppAtRef = useRef(0);

  useEffect(() => {
    const handleAfterPrint = () => {
      document.body.classList.remove('printing-invoice');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    const handleSendWhatsApp = () => {
    const now = Date.now();
    if (now - lastWhatsAppAtRef.current < 1500) return;
    lastWhatsAppAtRef.current = now;

    const totalRequiredLiters = clientDeliveries.reduce(
      (sum, d) => sum + (Number(d.volumeLiters) || 0) * (Number(d.loads) || 1),
      0
    );

    const result = openWhatsAppChat(
      formatWaterOrderWhatsAppMessage({
        companyName: currentClient?.name || 'Customer',
        requiredWaterLiters: totalRequiredLiters
      })
    );

    if (showToast) {
      if (result.ok) {
        showToast('WhatsApp Message Sent Successfully', 'success');
      } else {
        showToast(`WhatsApp Sending Failed: ${result.reason}`, 'error');
      }
    }
  };

  return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
      document.body.classList.remove('printing-invoice');
    };
  }, []);

  if (!isOpen) return null;

  const currentClient = clients.find((c) => c.id === activeClientId) || clients[0];

  // Deliveries for this client in current month
  const clientDeliveries = deliveries.filter(
    (d) =>
      d.clientId === currentClient?.id &&
      (!selectedMonth || selectedMonth === 'all' || d.date.startsWith(selectedMonth))
  );

  const subtotal = clientDeliveries.reduce((sum, d) => sum + (Number(d.totalAmount) || 0), 0);
  const cgst = Math.round(subtotal * (COMPANY_PROFILE.taxRates.cgst / 100));
  const sgst = Math.round(subtotal * (COMPANY_PROFILE.taxRates.sgst / 100));
  const igst = 0;
  const grandTotal = subtotal + cgst + sgst + igst;

  const paidAmount = clientDeliveries
    .filter((d) => d.paymentStatus === 'Paid')
    .reduce((sum, d) => sum + (Number(d.totalAmount) || 0) * 1.05, 0);
  const balanceDue = Math.max(0, grandTotal - Math.round(paidAmount));

  const invoiceNo = `SGW-${currentClient?.id?.replace('CLI-', '') || '01'}-${(selectedMonth || '202610').replace('-', '')}`;
  const poNo = customPo || currentClient?.defaultPo || `PO-${(selectedMonth || '202610').replace('-', '')}-401`;

  const handlePrint = () => {
    const previousTitle = document.title;
    document.title = `Invoice-${invoiceNo}`;
    document.body.classList.add('printing-invoice');

    const restoreTitle = () => {
      document.title = previousTitle;
      document.body.classList.remove('printing-invoice');
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);

    window.print();
  };

  const handleSendWhatsApp = () => {
    const now = Date.now();
    if (now - lastWhatsAppAtRef.current < 1500) return;
    lastWhatsAppAtRef.current = now;

    const totalRequiredLiters = clientDeliveries.reduce(
      (sum, d) => sum + (Number(d.volumeLiters) || 0) * (Number(d.loads) || 1),
      0
    );

    const result = openWhatsAppChat(
      formatWaterOrderWhatsAppMessage({
        companyName: currentClient?.name || 'Customer',
        requiredWaterLiters: totalRequiredLiters
      })
    );

    if (showToast) {
      if (result.ok) {
        showToast('WhatsApp Message Sent Successfully', 'success');
      } else {
        showToast(`WhatsApp Sending Failed: ${result.reason}`, 'error');
      }
    }
  };

  return (
    <div className="modal-overlay invoice-print-overlay" onClick={onClose}>
      <div
        className="modal-sheet invoice-print-sheet"
        style={{ maxWidth: 840, background: 'var(--bg-card)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Dialog Bar */}
        <div className="modal-header no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ background: '#107c41', width: 28, height: 28 }}>
              <FileSpreadsheet size={16} color="#fff" />
            </div>
            <div>
              <div className="modal-title">Official Tax Invoice</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {COMPANY_PROFILE.name} — GSTIN: {COMPANY_PROFILE.gstin}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              className="btn-outline"
              style={{
                padding: '6px 12px',
                fontSize: '0.74rem',
                borderColor: '#16a34a',
                color: '#16a34a'
              }}
              onClick={handleSendWhatsApp}
              title={`Send invoice on WhatsApp (${COMPANY_PROFILE.whatsappNumber})`}
            >
              <MessageCircle size={13} />
              <span>WhatsApp</span>
            </button>

            <button
              className="btn-outline"
              style={{ padding: '6px 12px', fontSize: '0.74rem' }}
              onClick={handlePrint}
            >
              <Printer size={13} />
              <span>Print / PDF</span>
            </button>

            <button
              className="btn-excel"
              style={{ padding: '6px 12px', fontSize: '0.74rem' }}
              onClick={() => onExportSingleClient(currentClient)}
            >
              <Download size={13} />
              <span>Export Excel</span>
            </button>

            <button className="icon-btn-ghost" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body invoice-print-body" style={{ padding: '16px' }}>
          {/* Client & PO Selection Bar */}
          <div className="no-print" style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label className="form-label" style={{ fontSize: '0.7rem' }}>Select Client Company:</label>
              <select
                className="form-select"
                style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                value={currentClient?.id}
                onChange={(e) => setActiveClientId(e.target.value)}
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.category})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ width: 140 }}>
              <label className="form-label" style={{ fontSize: '0.7rem' }}>Invoice Date:</label>
              <input
                type="text"
                className="form-input"
                style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
              />
            </div>

            <div style={{ width: 140 }}>
              <label className="form-label" style={{ fontSize: '0.7rem' }}>PO Number:</label>
              <input
                type="text"
                className="form-input"
                style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                placeholder="PO-2026-..."
                value={customPo}
                onChange={(e) => setCustomPo(e.target.value)}
              />
            </div>
          </div>

          {/* EXACT OFFICIAL INVOICE TEMPLATE REPLICA */}
          <div
            id="printable-invoice"
            style={{
              background: '#ffffff',
              color: '#000000',
              border: '2px solid #000000',
              fontFamily: '"Times New Roman", Times, serif, system-ui',
              padding: '0',
              margin: '0 auto',
              width: '100%',
              maxWidth: 760,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)'
            }}
          >
            {/* Header: INVOICE */}
            <div
              style={{
                textAlign: 'center',
                borderBottom: '1px solid #000000',
                padding: '4px',
                fontWeight: 'bold',
                fontSize: '14px',
                letterSpacing: '1px'
              }}
            >
              INVOICE
            </div>

            {/* Company Name */}
            <div
              style={{
                textAlign: 'center',
                borderBottom: '1px solid #000000',
                padding: '6px 10px',
                fontSize: '20px',
                fontWeight: '900',
                letterSpacing: '0.5px'
              }}
            >
              {COMPANY_PROFILE.name}
            </div>

            {/* Address & Contact Details */}
            <div
              style={{
                borderBottom: '1px solid #000000',
                padding: '4px 10px',
                fontSize: '11px',
                lineHeight: 1.4,
                fontWeight: 600
              }}
            >
              <div>{COMPANY_PROFILE.addressLine1}</div>
              <div>{COMPANY_PROFILE.addressLine2}</div>
              <div style={{ fontWeight: 'bold' }}>
                MOB NO:{COMPANY_PROFILE.phoneDisplay},GST NO:{COMPANY_PROFILE.gstin}
              </div>
            </div>

            {/* Bill To & Invoice Info Grid */}
            <div
              className="invoice-avoid-break"
              style={{
                display: 'grid',
                gridTemplateColumns: '1.2fr 1fr',
                borderBottom: '1px solid #000000',
                fontSize: '11px'
              }}
            >
              <div style={{ borderRight: '1px solid #000000', padding: '6px 10px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
                  BILL TO: <span style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{currentClient?.name}</span>
                </div>
                <div>UNIT: <span style={{ fontWeight: 600 }}>{currentClient?.unit || currentClient?.address}</span></div>
                <div style={{ color: '#444', fontSize: '10px' }}>Phone: {currentClient?.phone} | Contact: {currentClient?.contactPerson}</div>
              </div>

              <div style={{ padding: '6px 10px' }}>
                <div style={{ marginBottom: 4 }}>
                  <strong>DATE:</strong> <span>{invoiceDate}</span>
                </div>
                <div style={{ marginBottom: 4 }}>
                  <strong>INVOICE NO:</strong> <span>{invoiceNo}</span>
                </div>
                <div>
                  <strong>PO NO:</strong> <span>{poNo}</span>
                </div>
              </div>
            </div>

            {/* Table Header & Rows */}
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '11px',
                textAlign: 'left'
              }}
            >
              <thead>
                <tr style={{ borderBottom: '1px solid #000000', fontWeight: 'bold', textAlign: 'center' }}>
                  <th style={{ borderRight: '1px solid #000000', padding: '5px 4px', width: '6%' }}>S NO</th>
                  <th style={{ borderRight: '1px solid #000000', padding: '5px 8px', width: '28%' }}>COMPANY</th>
                  <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', width: '13%' }}>DATE</th>
                  <th style={{ borderRight: '1px solid #000000', padding: '5px 8px', width: '22%' }}>PRODUCT</th>
                  <th style={{ borderRight: '1px solid #000000', padding: '5px 6px', width: '12%' }}>QUANTITY</th>
                  <th style={{ borderRight: '1px solid #000000', padding: '5px 4px', width: '7%' }}>LOADS</th>
                  <th style={{ padding: '5px 8px', width: '12%', textAlign: 'right' }}>PRICE</th>
                </tr>
              </thead>
              <tbody>
                {clientDeliveries.length === 0 ? (
                  <tr style={{ minHeight: 180 }}>
                    <td style={{ borderRight: '1px solid #000000', padding: '12px 6px', textAlign: 'center' }}>1</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '12px 8px' }}>{currentClient?.name}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '12px 6px', textAlign: 'center' }}>{invoiceDate}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '12px 8px' }}>{currentClient?.waterCategory || 'Bulk Water Supply'}</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '12px 6px', textAlign: 'center' }}>0 L</td>
                    <td style={{ borderRight: '1px solid #000000', padding: '12px 4px', textAlign: 'center' }}>0</td>
                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>0.00</td>
                  </tr>
                ) : (
                  clientDeliveries.map((del, idx) => {
                    const loads = del.loads || 1;
                    const handleSendWhatsApp = () => {
    const now = Date.now();
    if (now - lastWhatsAppAtRef.current < 1500) return;
    lastWhatsAppAtRef.current = now;

    const totalRequiredLiters = clientDeliveries.reduce(
      (sum, d) => sum + (Number(d.volumeLiters) || 0) * (Number(d.loads) || 1),
      0
    );

    const result = openWhatsAppChat(
      formatWaterOrderWhatsAppMessage({
        companyName: currentClient?.name || 'Customer',
        requiredWaterLiters: totalRequiredLiters
      })
    );

    if (showToast) {
      if (result.ok) {
        showToast('WhatsApp Message Sent Successfully', 'success');
      } else {
        showToast(`WhatsApp Sending Failed: ${result.reason}`, 'error');
      }
    }
  };

  return (
                      <tr key={del.id || idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ borderRight: '1px solid #000000', padding: '6px 4px', textAlign: 'center' }}>{idx + 1}</td>
                        <td style={{ borderRight: '1px solid #000000', padding: '6px 8px', fontWeight: 600 }}>{currentClient?.name}</td>
                        <td style={{ borderRight: '1px solid #000000', padding: '6px 6px', textAlign: 'center' }}>{del.date}</td>
                        <td style={{ borderRight: '1px solid #000000', padding: '6px 8px' }}>{del.waterCategory}</td>
                        <td style={{ borderRight: '1px solid #000000', padding: '6px 6px', textAlign: 'right' }}>{formatNumber(del.volumeLiters)} L</td>
                        <td style={{ borderRight: '1px solid #000000', padding: '6px 4px', textAlign: 'center', fontWeight: 'bold' }}>{loads}</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 'bold' }}>{del.totalAmount?.toFixed(2)}</td>
                      </tr>
                    );
                  })
                )}
                {/* Spacer row to match printed invoice height */}
                {clientDeliveries.length < 5 && (
                  <tr style={{ height: (5 - clientDeliveries.length) * 32 }}>
                    <td style={{ borderRight: '1px solid #000000' }}></td>
                    <td style={{ borderRight: '1px solid #000000' }}></td>
                    <td style={{ borderRight: '1px solid #000000' }}></td>
                    <td style={{ borderRight: '1px solid #000000' }}></td>
                    <td style={{ borderRight: '1px solid #000000' }}></td>
                    <td style={{ borderRight: '1px solid #000000' }}></td>
                    <td></td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Bottom Summary & Bank Details Section */}
            <div
              className="invoice-avoid-break"
              style={{
                display: 'grid',
                gridTemplateColumns: '1.4fr 1fr',
                borderTop: '1px solid #000000',
                fontSize: '11px'
              }}
            >
              {/* Left Column: Balance & Bank Info */}
              <div style={{ borderRight: '1px solid #000000' }}>
                <div style={{ padding: '5px 10px', borderBottom: '1px solid #000000', fontWeight: 'bold' }}>
                  BALANCE: INR {balanceDue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>

                <div style={{ padding: '6px 10px', fontSize: '10.5px', lineHeight: 1.5, fontWeight: 'bold' }}>
                  <div>BANK A/C NAME:{COMPANY_PROFILE.bank.accountName}</div>
                  <div>BANK NAME:{COMPANY_PROFILE.bank.bankName}</div>
                  <div>BANK A/C NO:{COMPANY_PROFILE.bank.accountNo}</div>
                  <div>IFSC CODE:{COMPANY_PROFILE.bank.ifsc}</div>
                </div>
              </div>

              {/* Right Column: Tax Breakdown & Grand Total */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 10px', borderBottom: '1px solid #000000', fontWeight: 'bold' }}>
                  <span>TOTAL</span>
                  <span>{subtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 10px', borderBottom: '1px solid #000000' }}>
                  <span>CGST(2.5%)</span>
                  <span>{cgst.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 10px', borderBottom: '1px solid #000000' }}>
                  <span>SGST(2.5%)</span>
                  <span>{sgst.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 10px', borderBottom: '1px solid #000000' }}>
                  <span>IGST(2.5%)</span>
                  <span>{igst.toFixed(2)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '5px 10px',
                    fontWeight: '900',
                    fontSize: '12px',
                    background: '#f3f4f6'
                  }}
                >
                  <span>GRAND TOTAL</span>
                  <span>INR {grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Official Sign-off Stamp */}
            <div
              className="invoice-avoid-break"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 14px 6px 14px',
                borderTop: '1px solid #000000',
                fontSize: '10px'
              }}
            >
              <div>Customer Signature &amp; Stamp</div>
              <div style={{ textAlign: 'right', fontWeight: 'bold' }}>
                For {COMPANY_PROFILE.name}
                <div style={{ height: 26 }} />
                <span>Authorized Signatory</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer no-print">
          <button className="btn-outline" onClick={onClose}>
            Close
          </button>
          <button className="btn-excel" onClick={() => onExportSingleClient(currentClient)}>
            <Download size={14} />
            <span>Download Excel Invoice</span>
          </button>
        </div>
      </div>
    </div>
  );
}
