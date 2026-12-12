import React from 'react';
import { X, Building2, MapPin, Phone, CreditCard, ShieldCheck, FileSpreadsheet } from 'lucide-react';
import { COMPANY_PROFILE } from '../constants/companyProfile';

export default function CompanyProfileModal({ isOpen, onClose, onOpenInvoiceModal }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ background: '#0284c7', width: 28, height: 28 }}>
              <Building2 size={16} color="#fff" />
            </div>
            <div>
              <div className="modal-title">Business Profile &amp; GSTIN</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Registered Company Details
              </div>
            </div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: '20px' }}>
          {/* Main Card */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.12), rgba(15, 23, 42, 0.6))',
              border: '1px solid rgba(14, 165, 233, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: 16
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#fff', letterSpacing: '0.02em' }}>
                  {COMPANY_PROFILE.name}
                </h3>
                <div style={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 600, marginTop: 2 }}>
                  {COMPANY_PROFILE.tagline}
                </div>
              </div>
              <span className="badge badge-success">Active Business</span>
            </div>

            <div style={{ height: 1, background: 'var(--border-subtle)', margin: '12px 0' }} />

            {/* Address */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.76rem', color: '#e2e8f0', marginBottom: 8 }}>
              <MapPin size={16} color="#38bdf8" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div>{COMPANY_PROFILE.addressLine1}</div>
                <div>{COMPANY_PROFILE.addressLine2}</div>
              </div>
            </div>

            {/* Phone */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.76rem', color: '#e2e8f0', marginBottom: 8 }}>
              <Phone size={16} color="#10b981" />
              <span>{COMPANY_PROFILE.phoneDisplay}</span>
            </div>

            {/* GSTIN */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.76rem', color: '#e2e8f0' }}>
              <ShieldCheck size={16} color="#fbbf24" />
              <span>GST NO: <strong style={{ color: '#fbbf24' }}>{COMPANY_PROFILE.gstin}</strong></span>
            </div>
          </div>

          {/* Bank Details Card */}
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: 16
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <CreditCard size={16} color="#a78bfa" />
              <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                Official Bank Settlement Account
              </h4>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.74rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Bank Name:</span>
                <div style={{ color: '#fff', fontWeight: 700 }}>{COMPANY_PROFILE.bank.bankName}</div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)' }}>Account Name:</span>
                <div style={{ color: '#fff', fontWeight: 700 }}>{COMPANY_PROFILE.bank.accountName}</div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)' }}>Account Number:</span>
                <div style={{ color: '#38bdf8', fontWeight: 800, fontSize: '0.82rem', fontFamily: 'monospace' }}>
                  {COMPANY_PROFILE.bank.accountNo}
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)' }}>IFSC Code:</span>
                <div style={{ color: '#38bdf8', fontWeight: 800, fontSize: '0.82rem', fontFamily: 'monospace' }}>
                  {COMPANY_PROFILE.bank.ifsc}
                </div>
              </div>
            </div>
          </div>

          {/* Tax Rates Structure */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: 'var(--radius-sm)',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.74rem'
            }}
          >
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Default Tax Slab:</span>
              <div style={{ color: '#fff', fontWeight: 600 }}>Commercial Water Logistics GST (5.0%)</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ color: '#34d399', fontWeight: 700 }}>CGST 2.5% + SGST 2.5%</span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-outline" onClick={onClose}>
            Close
          </button>
          <button
            className="btn-primary"
            onClick={() => {
              onClose();
              onOpenInvoiceModal();
            }}
          >
            <FileSpreadsheet size={14} />
            <span>View Official Invoice Template</span>
          </button>
        </div>
      </div>
    </div>
  );
}
