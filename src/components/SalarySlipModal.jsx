import React from 'react';
import { X, Printer, CheckCircle, Droplets } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function SalarySlipModal({ isOpen, onClose, payrollRecord, driver }) {
  if (!isOpen || !payrollRecord) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ background: '#7c3aed', width: 28, height: 28 }}>
              <Droplets size={16} color="#fff" />
            </div>
            <div>
              <div className="modal-title">Official Driver Pay Slip</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Voucher ID: {payrollRecord.id}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn-outline" style={{ padding: '5px 10px', fontSize: '0.74rem' }} onClick={handlePrint}>
              <Printer size={13} />
              <span>Print</span>
            </button>
            <button className="icon-btn-ghost" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body" style={{ padding: '20px' }}>
          {/* Slip Container */}
          <div
            style={{
              background: '#09101f',
              border: '1px solid #1e293b',
              borderRadius: 'var(--radius-md)',
              padding: '18px',
              fontFamily: 'system-ui, -apple-system, sans-serif'
            }}
          >
            {/* Promotex Header */}
            <div style={{ borderBottom: '2px solid #8b5cf6', paddingBottom: 10, marginBottom: 12, textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#c084fc', letterSpacing: '0.04em' }}>
                PROMOTEX WATER SUPPLY &amp; LOGISTICS
              </h3>
              <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                Driver Salary &amp; Trip Allowance Settlement Voucher
              </div>
              <div style={{ fontSize: '0.7rem', color: '#cbd5e1', marginTop: 4 }}>
                Pay Period: <strong style={{ color: '#fff' }}>{payrollRecord.month}</strong> • Disbursed: {formatDate(payrollRecord.disbursementDate)}
              </div>
            </div>

            {/* Driver Details */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
                background: 'rgba(255, 255, 255, 0.03)',
                padding: '10px 12px',
                borderRadius: 6,
                fontSize: '0.74rem',
                marginBottom: 12
              }}
            >
              <div>
                <span style={{ color: '#94a3b8' }}>Driver Name: </span>
                <strong style={{ color: '#fff' }}>{driver?.name || payrollRecord.driverId}</strong>
                <div style={{ color: '#94a3b8' }}>📞 {driver?.phone}</div>
              </div>
              <div>
                <span style={{ color: '#94a3b8' }}>License No: </span>
                <strong style={{ color: '#cbd5e1' }}>{driver?.licenseNumber}</strong>
                <div style={{ color: '#94a3b8' }}>🚛 Lorry: {driver?.assignedLorryId}</div>
              </div>
            </div>

            {/* Earnings & Deductions Table */}
            <table style={{ width: '100%', fontSize: '0.74rem', borderCollapse: 'collapse', marginBottom: 12 }}>
              <thead>
                <tr style={{ background: '#131e38', borderBottom: '1px solid #334155' }}>
                  <th style={{ padding: '6px 8px', textAlign: 'left', color: '#38bdf8' }}>Earnings Head</th>
                  <th style={{ padding: '6px 8px', textAlign: 'right', color: '#38bdf8' }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td style={{ padding: '6px 8px' }}>Base Monthly Salary</td>
                  <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600 }}>{formatCurrency(payrollRecord.baseSalary)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td style={{ padding: '6px 8px' }}>Trip Bata Allowance ({payrollRecord.tripsCompleted} trips @ ₹{payrollRecord.dailyTripBata})</td>
                  <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600, color: '#34d399' }}>+{formatCurrency(payrollRecord.tripBataEarned)}</td>
                </tr>
                {payrollRecord.bonus > 0 && (
                  <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '6px 8px' }}>Performance Incentive / Overtime</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600, color: '#34d399' }}>+{formatCurrency(payrollRecord.bonus)}</td>
                  </tr>
                )}
                {payrollRecord.advanceDeduction > 0 && (
                  <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '6px 8px', color: '#fb7185' }}>Mid-Month Salary Advance Deductions</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600, color: '#fb7185' }}>-{formatCurrency(payrollRecord.advanceDeduction)}</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Net Total Disbursed */}
            <div
              style={{
                background: '#181230',
                border: '1px solid #8b5cf6',
                borderRadius: 6,
                padding: '10px 14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14
              }}
            >
              <div>
                <span style={{ fontSize: '0.72rem', color: '#cbd5e1' }}>Net Salary Disbursed</span>
                <div style={{ fontSize: '0.66rem', color: '#94a3b8' }}>
                  Via {payrollRecord.paymentMode} (Ref: {payrollRecord.referenceId})
                </div>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: '#c084fc' }}>
                {formatCurrency(payrollRecord.amountPaid || payrollRecord.netPayable)}
              </span>
            </div>

            {/* Signature Area */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 20,
                fontSize: '0.68rem',
                color: '#64748b'
              }}
            >
              <div>
                <div style={{ height: 25 }} />
                <span>Driver Signature: ________________</span>
              </div>
              <div>
                <div style={{ height: 25 }} />
                <span>Authorized Signatory: ________________</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
