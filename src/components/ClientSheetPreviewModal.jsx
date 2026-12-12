import React, { useState } from 'react';
import { X, FileSpreadsheet, Download, Building2, Calendar, Droplets } from 'lucide-react';
import { COMPANY_PROFILE } from '../constants/companyProfile';
import { formatCurrency, formatVolume, formatNumber, formatDate } from '../utils/formatters';

export default function ClientSheetPreviewModal({
  isOpen,
  onClose,
  initialClientId,
  clients,
  deliveries,
  lorries,
  drivers,
  selectedMonth,
  onExportSingleClient
}) {
  const [activeClientId, setActiveClientId] = useState(initialClientId || (clients[0]?.id || ''));

  if (!isOpen) return null;

  const currentClient = clients.find((c) => c.id === activeClientId) || clients[0];

  // Filter deliveries for this client and month
  const clientDeliveries = deliveries.filter(
    (d) =>
      d.clientId === currentClient?.id &&
      (!selectedMonth || selectedMonth === 'all' || d.date.startsWith(selectedMonth))
  );

  const subtotal = clientDeliveries.reduce((sum, d) => sum + (Number(d.totalAmount) || 0), 0);
  const totalLiters = clientDeliveries.reduce((sum, d) => sum + (Number(d.volumeLiters) || 0), 0);
  const totalLoads = clientDeliveries.reduce((sum, d) => sum + (Number(d.loads) || 1), 0);

  const cgst = Math.round(subtotal * (COMPANY_PROFILE.taxRates.cgst / 100));
  const sgst = Math.round(subtotal * (COMPANY_PROFILE.taxRates.sgst / 100));
  const grandTotal = subtotal + cgst + sgst;

  const totalPaid = clientDeliveries
    .filter((d) => d.paymentStatus === 'Paid')
    .reduce((sum, d) => sum + (Number(d.totalAmount) || 0) * 1.05, 0);
  const balanceDue = Math.max(0, grandTotal - Math.round(totalPaid));

  const monthLabel =
    selectedMonth === '2026-10'
      ? 'October 2026'
      : selectedMonth === '2026-09'
      ? 'September 2026'
      : 'All Time Deliveries';

  const invoiceNo = `SGW-${currentClient?.id?.replace('CLI-', '') || '01'}-${(selectedMonth || '202610').replace('-', '')}`;
  const poNumber = currentClient?.defaultPo || `PO-${(selectedMonth || '202610').replace('-', '')}-401`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
        {/* Modal Top Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ background: '#107c41', width: 28, height: 28 }}>
              <FileSpreadsheet size={16} color="#fff" />
            </div>
            <div>
              <div className="modal-title">Client Month-End Sheet Preview</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {COMPANY_PROFILE.name} • Excel Sheet: <strong style={{ color: '#38bdf8' }}>[{currentClient?.name?.substring(0, 24)}]</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              className="btn-excel"
              style={{ padding: '6px 12px', fontSize: '0.74rem' }}
              onClick={() => onExportSingleClient(currentClient)}
            >
              <Download size={13} />
              <span>Download .xlsx</span>
            </button>
            <button className="icon-btn-ghost" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body" style={{ padding: '16px' }}>
          {/* Switch Client Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Select Client Sheet:
            </span>
            <select
              className="form-select"
              style={{ flex: 1, padding: '6px 10px', fontSize: '0.78rem' }}
              value={currentClient?.id}
              onChange={(e) => setActiveClientId(e.target.value)}
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({deliveries.filter((d) => d.clientId === c.id && (!selectedMonth || selectedMonth === 'all' || d.date.startsWith(selectedMonth))).length} trips)
                </option>
              ))}
            </select>
          </div>

          {/* Excel Mock Preview Layout - Official Sri Ganapathy Layout */}
          <div
            style={{
              background: '#09101f',
              border: '1px solid #1e293b',
              borderRadius: 'var(--radius-md)',
              padding: 16,
              fontFamily: 'system-ui, -apple-system, sans-serif'
            }}
          >
            {/* Sheet Header Information */}
            <div
              style={{
                borderBottom: '2px solid #0284c7',
                paddingBottom: 10,
                marginBottom: 12
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 900, color: '#38bdf8', letterSpacing: '0.02em' }}>
                    {COMPANY_PROFILE.name}
                  </h3>
                  <div style={{ fontSize: '0.72rem', color: '#cbd5e1', fontWeight: 600, marginTop: 2 }}>
                    {COMPANY_PROFILE.addressLine1} {COMPANY_PROFILE.addressLine2}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: 2 }}>
                    MOB NO: <strong style={{ color: '#fff' }}>{COMPANY_PROFILE.phoneDisplay}</strong> | GST NO: <strong style={{ color: '#fbbf24' }}>{COMPANY_PROFILE.gstin}</strong>
                  </div>
                </div>

                <div style={{ textAlign: 'right', fontSize: '0.7rem', color: '#94a3b8' }}>
                  <div>Period: <strong style={{ color: '#fff' }}>{monthLabel}</strong></div>
                  <div>Invoice: <strong style={{ color: '#38bdf8' }}>{invoiceNo}</strong></div>
                  <div>PO: <strong style={{ color: '#fff' }}>{poNumber}</strong></div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                  marginTop: 10,
                  fontSize: '0.72rem',
                  background: 'rgba(255, 255, 255, 0.03)',
                  padding: '8px 10px',
                  borderRadius: 6
                }}
              >
                <div>
                  <span style={{ color: '#94a3b8' }}>BILL TO: </span>
                  <strong style={{ color: '#fff' }}>{currentClient?.name}</strong>
                  <div style={{ color: '#94a3b8' }}>UNIT: {currentClient?.unit || currentClient?.address}</div>
                </div>
                <div>
                  <span style={{ color: '#94a3b8' }}>Contact: </span>
                  <strong style={{ color: '#fff' }}>{currentClient?.contactPerson}</strong>
                  <div style={{ color: '#94a3b8' }}>📞 {currentClient?.phone}</div>
                </div>
              </div>
            </div>

            {/* Delivery Table matching Invoice columns */}
            <div style={{ overflowX: 'auto', marginBottom: 14 }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.72rem',
                  color: '#e2e8f0'
                }}
              >
                <thead>
                  <tr style={{ background: '#131e38', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: '6px 8px', textAlign: 'center', width: '6%' }}>S NO</th>
                    <th style={{ padding: '6px 8px', textAlign: 'left', width: '28%' }}>COMPANY</th>
                    <th style={{ padding: '6px 8px', textAlign: 'center', width: '13%' }}>DATE</th>
                    <th style={{ padding: '6px 8px', textAlign: 'left', width: '22%' }}>PRODUCT</th>
                    <th style={{ padding: '6px 8px', textAlign: 'right', width: '12%' }}>QUANTITY</th>
                    <th style={{ padding: '6px 8px', textAlign: 'center', width: '7%' }}>LOADS</th>
                    <th style={{ padding: '6px 8px', textAlign: 'right', width: '12%' }}>PRICE (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {clientDeliveries.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '24px 8px', color: '#94a3b8' }}>
                        No deliveries recorded for this client in the selected period.
                      </td>
                    </tr>
                  ) : (
                    clientDeliveries.map((del, idx) => {
                      const loads = del.loads || 1;
                      return (
                        <tr
                          key={del.id || idx}
                          style={{
                            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                            background: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.015)'
                          }}
                        >
                          <td style={{ padding: '6px 8px', textAlign: 'center' }}>{idx + 1}</td>
                          <td style={{ padding: '6px 8px', fontWeight: 600, color: '#fff' }}>{currentClient?.name}</td>
                          <td style={{ padding: '6px 8px', textAlign: 'center', whiteSpace: 'nowrap' }}>{del.date}</td>
                          <td style={{ padding: '6px 8px', color: '#38bdf8' }}>{del.waterCategory}</td>
                          <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 700 }}>
                            {formatNumber(del.volumeLiters)} L
                          </td>
                          <td style={{ padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>{loads}</td>
                          <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 700, color: '#fff' }}>
                            {formatCurrency(del.totalAmount)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Subtotals & Bank Details matching template */}
            <div
              style={{
                background: '#131e38',
                borderRadius: 6,
                padding: '12px 14px',
                display: 'grid',
                gridTemplateColumns: '1.3fr 1fr',
                gap: 12,
                fontSize: '0.74rem'
              }}
            >
              {/* Left Column: Bank Info & Balance */}
              <div>
                <div style={{ color: balanceDue > 0 ? '#fbbf24' : '#34d399', fontWeight: 800, fontSize: '0.84rem', marginBottom: 6 }}>
                  BALANCE DUE: {formatCurrency(balanceDue)}
                </div>

                <div style={{ fontSize: '0.68rem', color: '#cbd5e1', lineHeight: 1.5, background: 'rgba(0,0,0,0.2)', padding: '6px 8px', borderRadius: 4 }}>
                  <div>BANK A/C NAME: <strong style={{ color: '#fff' }}>{COMPANY_PROFILE.bank.accountName}</strong></div>
                  <div>BANK NAME: <strong style={{ color: '#fff' }}>{COMPANY_PROFILE.bank.bankName}</strong></div>
                  <div>BANK A/C NO: <strong style={{ color: '#38bdf8', fontFamily: 'monospace' }}>{COMPANY_PROFILE.bank.accountNo}</strong></div>
                  <div>IFSC CODE: <strong style={{ color: '#38bdf8', fontFamily: 'monospace' }}>{COMPANY_PROFILE.bank.ifsc}</strong></div>
                </div>
              </div>

              {/* Right Column: Tax Breakdown */}
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#94a3b8', marginBottom: 2 }}>SUBTOTAL: <strong style={{ color: '#fff' }}>{formatCurrency(subtotal)}</strong></div>
                <div style={{ color: '#94a3b8', marginBottom: 2 }}>CGST (2.5%): <strong style={{ color: '#cbd5e1' }}>{formatCurrency(cgst)}</strong></div>
                <div style={{ color: '#94a3b8', marginBottom: 2 }}>SGST (2.5%): <strong style={{ color: '#cbd5e1' }}>{formatCurrency(sgst)}</strong></div>
                <div style={{ color: '#38bdf8', fontWeight: 900, fontSize: '1rem', marginTop: 4 }}>
                  GRAND TOTAL: {formatCurrency(grandTotal)}
                </div>
              </div>
            </div>

            {/* Sign-off footer representation */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 14,
                paddingTop: 10,
                borderTop: '1px dashed #334155',
                fontSize: '0.66rem',
                color: '#64748b'
              }}
            >
              <div>Customer Signature: __________________</div>
              <div>For {COMPANY_PROFILE.name}: Authorized Signatory</div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-outline" onClick={onClose}>
            Close Preview
          </button>
          <button className="btn-excel" onClick={() => onExportSingleClient(currentClient)}>
            <Download size={14} />
            <span>Download {currentClient?.name?.substring(0, 16)} Sheet (.xlsx)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
