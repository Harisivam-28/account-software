import React, { useState } from 'react';
import {
  X,
  Edit3,
  Copy,
  Receipt,
  FileSpreadsheet,
  Trash2,
  Building2,
  MapPin,
  Briefcase,
  CreditCard,
  CheckCircle2,
  FileText,
  Phone,
  Mail,
  ExternalLink,
  Calendar,
  Clock,
  Download,
  AlertTriangle,
  Tag,
  Check,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { formatCurrency, formatVolume } from '../utils/formatters';

const SECTION_ICON_MAP = {
  Building2: Building2,
  MapPin: MapPin,
  Briefcase: Briefcase,
  CreditCard: CreditCard,
  CheckCircle2: CheckCircle2,
  FileText: FileText
};

export default function ClientDetailsModal({
  isOpen,
  onClose,
  client,
  schema,
  deliveries = [],
  onEditClient,
  onDuplicateClient,
  onDeleteClient,
  onOpenInvoiceModal,
  onExportSingleClient
}) {
  const [collapsedSections, setCollapsedSections] = useState({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  if (!isOpen || !client) return null;

  const toggleSection = (secId) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [secId]: !prev[secId]
    }));
  };

  // Filter deliveries for this client
  const clientDeliveries = deliveries.filter(
    (d) => d.clientId === client.id || d.clientName?.toLowerCase() === client.name?.toLowerCase()
  );
  const totalLitersDelivered = clientDeliveries.reduce((sum, d) => sum + (Number(d.liters) || 0), 0);
  const totalBilled = clientDeliveries.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);

  // Group fields by section
  const sortedSections = [...schema.sections].sort((a, b) => (a.order || 0) - (b.order || 0));

  const renderFieldValue = (field) => {
    const val = client[field.id];

    if (val === undefined || val === null || val === '') {
      return <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Not provided</span>;
    }

    switch (field.type) {
      case 'currency':
        return (
          <span style={{ fontWeight: 700, color: '#38bdf8' }}>
            {formatCurrency(Number(val) || 0)}
          </span>
        );

      case 'number':
        return <span style={{ fontWeight: 600, color: '#fff' }}>{val}</span>;

      case 'tel':
        return (
          <a
            href={`tel:${val}`}
            style={{
              color: '#38bdf8',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              textDecoration: 'none'
            }}
          >
            <Phone size={13} />
            <span>{val}</span>
          </a>
        );

      case 'email':
        return (
          <a
            href={`mailto:${val}`}
            style={{
              color: '#38bdf8',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              textDecoration: 'none'
            }}
          >
            <Mail size={13} />
            <span>{val}</span>
          </a>
        );

      case 'url':
        return (
          <a
            href={val.startsWith('http') ? val : `https://${val}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: '#38bdf8',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              textDecoration: 'none'
            }}
          >
            <ExternalLink size={13} />
            <span>{val}</span>
          </a>
        );

      case 'date':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#e2e8f0' }}>
            <Calendar size={13} color="var(--text-muted)" />
            <span>{val}</span>
          </span>
        );

      case 'time':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#e2e8f0' }}>
            <Clock size={13} color="var(--text-muted)" />
            <span>{val}</span>
          </span>
        );

      case 'checkbox':
      case 'toggle':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 8px',
              borderRadius: 4,
              fontSize: '0.72rem',
              fontWeight: 600,
              background: val ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              color: val ? '#10b981' : '#f87171'
            }}
          >
            {val ? <Check size={12} /> : <X size={12} />}
            <span>{val ? 'Yes / Active' : 'No / Inactive'}</span>
          </span>
        );

      case 'multiselect':
        if (!Array.isArray(val) || val.length === 0) {
          return <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>None selected</span>;
        }
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {val.map((item, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '0.7rem',
                  padding: '2px 8px',
                  borderRadius: 12,
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)'
                }}
              >
                {item}
              </span>
            ))}
          </div>
        );

      case 'image':
        return (
          <div style={{ marginTop: 4 }}>
            <img
              src={val}
              alt={field.label}
              style={{
                maxWidth: 160,
                maxHeight: 120,
                borderRadius: 8,
                border: '1px solid var(--border-subtle)',
                objectFit: 'cover',
                cursor: 'pointer'
              }}
              onClick={() => setPreviewImage(val)}
            />
          </div>
        );

      case 'file':
        if (typeof val === 'object' && val.data) {
          return (
            <a
              href={val.data}
              download={val.name || 'document'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 10px',
                borderRadius: 6,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-subtle)',
                color: '#38bdf8',
                fontSize: '0.74rem',
                textDecoration: 'none'
              }}
            >
              <Download size={14} />
              <span>{val.name} ({Math.round(val.size / 1024)} KB)</span>
            </a>
          );
        }
        return <span>{String(val)}</span>;

      case 'select':
        return (
          <span
            style={{
              padding: '2px 8px',
              borderRadius: 6,
              background: 'rgba(255, 255, 255, 0.06)',
              fontSize: '0.76rem',
              fontWeight: 600,
              color: '#e2e8f0'
            }}
          >
            {val}
          </span>
        );

      case 'textarea':
      case 'address':
        return (
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.4, color: '#cbd5e1' }}>
            {val}
          </div>
        );

      default:
        return <span>{String(val)}</span>;
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div
        className="modal-sheet"
        style={{ maxWidth: 680, maxHeight: '92vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header" style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="brand-icon-box"
              style={{
                width: 36,
                height: 36,
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)'
              }}
            >
              <Building2 size={20} color="#fff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>
                  {client.id}
                </span>
                <span className="modal-title" style={{ fontSize: '1rem' }}>
                  {client.name}
                </span>
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', gap: 8, marginTop: 2 }}>
                <span>{client.businessType || client.category || 'Commercial'}</span>
                <span>•</span>
                <span style={{ color: client.clientStatus === 'Active' ? '#10b981' : '#f59e0b', fontWeight: 600 }}>
                  ● {client.clientStatus || 'Active'}
                </span>
                {client.priority && (
                  <>
                    <span>•</span>
                    <span style={{ color: client.priority === 'VIP' ? '#eab308' : '#38bdf8' }}>
                      ★ {client.priority}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Action Toolbar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 6,
            padding: '10px 18px',
            background: 'rgba(0, 0, 0, 0.2)',
            borderBottom: '1px solid var(--border-subtle)'
          }}
        >
          <button
            className="btn-outline"
            style={{ padding: '6px 12px', fontSize: '0.74rem' }}
            onClick={() => {
              onEditClient(client);
            }}
          >
            <Edit3 size={13} />
            <span>Edit Details</span>
          </button>

          <button
            className="btn-outline"
            style={{ padding: '6px 12px', fontSize: '0.74rem' }}
            onClick={() => {
              onDuplicateClient(client);
            }}
          >
            <Copy size={13} />
            <span>Duplicate Client</span>
          </button>

          {onOpenInvoiceModal && (
            <button
              className="btn-outline"
              style={{
                padding: '6px 12px',
                fontSize: '0.74rem',
                color: '#38bdf8',
                borderColor: 'rgba(14, 165, 233, 0.4)',
                background: 'rgba(14, 165, 233, 0.1)'
              }}
              onClick={() => {
                onOpenInvoiceModal(client.id);
                onClose();
              }}
            >
              <Receipt size={13} />
              <span>Tax Invoice</span>
            </button>
          )}

          {onExportSingleClient && (
            <button
              className="btn-excel"
              style={{ padding: '6px 12px', fontSize: '0.74rem' }}
              onClick={() => onExportSingleClient(client)}
            >
              <FileSpreadsheet size={13} />
              <span>Export Sheet</span>
            </button>
          )}

          <div style={{ flex: 1 }} />

          <button
            className="btn-outline"
            style={{
              padding: '6px 10px',
              fontSize: '0.74rem',
              color: '#f87171',
              borderColor: 'rgba(239, 68, 68, 0.3)'
            }}
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
        </div>

        {/* Delete Confirmation Banner */}
        {showDeleteConfirm && (
          <div
            style={{
              padding: '12px 18px',
              background: 'rgba(239, 68, 68, 0.15)',
              borderBottom: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} color="#ef4444" />
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f87171' }}>
                  Move {client.name} to Trash Bin?
                </div>
                <div style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>
                  This client will be soft-deleted. You can restore them anytime from the Recycle Bin.
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="btn-outline"
                style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>
              <button
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 12px',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
                onClick={() => {
                  onDeleteClient(client.id);
                  setShowDeleteConfirm(false);
                  onClose();
                }}
              >
                Yes, Move to Trash
              </button>
            </div>
          </div>
        )}

        {/* Delivery / Billing Summary Strip */}
        <div
          style={{
            padding: '10px 18px',
            background: 'rgba(255, 255, 255, 0.02)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            textAlign: 'center'
          }}
        >
          <div style={{ padding: '6px 8px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: 6 }}>
            <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>Water Delivered</div>
            <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#38bdf8' }}>
              {formatVolume(totalLitersDelivered)}
            </div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{clientDeliveries.length} Trips logged</div>
          </div>

          <div style={{ padding: '6px 8px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: 6 }}>
            <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>Contract / Rate</div>
            <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#10b981' }}>
              {client.defaultRate ? `₹${client.defaultRate}/L` : client.contractAmount ? formatCurrency(client.contractAmount) : 'N/A'}
            </div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
              {client.paymentStatus || 'Pending'}
            </div>
          </div>

          <div style={{ padding: '6px 8px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: 6 }}>
            <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>Total Billed Value</div>
            <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#eab308' }}>
              {formatCurrency(totalBilled || Number(client.totalAmount) || 0)}
            </div>
            <div style={{ fontSize: '0.62rem', color: client.balanceDue > 0 ? '#f87171' : '#10b981' }}>
              Bal: {formatCurrency(Number(client.balanceDue) || 0)}
            </div>
          </div>
        </div>

        {/* Scrollable Dynamic Sections View */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {sortedSections.map((sec) => {
              const secFields = schema.fields
                .filter((f) => f.sectionId === sec.id)
                .sort((a, b) => (a.order || 0) - (b.order || 0));

              if (secFields.length === 0) return null;

              const IconComponent = SECTION_ICON_MAP[sec.icon] || FileText;
              const isCollapsed = collapsedSections[sec.id];

              return (
                <div
                  key={sec.id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden'
                  }}
                >
                  <div
                    onClick={() => toggleSection(sec.id)}
                    style={{
                      padding: '10px 14px',
                      background: 'rgba(255, 255, 255, 0.02)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      borderBottom: isCollapsed ? 'none' : '1px solid var(--border-subtle)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 6,
                          background: 'rgba(56, 189, 248, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#38bdf8'
                        }}
                      >
                        <IconComponent size={14} />
                      </div>
                      <div>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
                          {sec.title}
                        </span>
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginLeft: 8 }}>
                          ({secFields.length} fields)
                        </span>
                      </div>
                    </div>
                    {isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                  </div>

                  {!isCollapsed && (
                    <div
                      style={{
                        padding: '14px',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '12px 18px'
                      }}
                    >
                      {secFields.map((field) => (
                        <div key={field.id} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              color: 'var(--text-muted)',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                              fontWeight: 600
                            }}
                          >
                            {field.label}
                          </span>
                          <div style={{ fontSize: '0.8rem', color: '#fff', wordBreak: 'break-word' }}>
                            {renderFieldValue(field)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ padding: '12px 18px' }}>
          <button className="btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      {/* Image Zoom Modal */}
      {previewImage && (
        <div
          className="modal-overlay"
          style={{ zIndex: 1200, background: 'rgba(0,0,0,0.85)' }}
          onClick={() => setPreviewImage(null)}
        >
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}>
            <img
              src={previewImage}
              alt="Preview"
              style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: 8, objectFit: 'contain' }}
            />
            <button
              className="icon-btn-ghost"
              style={{ position: 'absolute', top: -30, right: 0, color: '#fff' }}
              onClick={() => setPreviewImage(null)}
            >
              <X size={24} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
