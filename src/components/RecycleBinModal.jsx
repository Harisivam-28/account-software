import React, { useState } from 'react';
import { X, Trash2, RotateCcw, AlertTriangle, Building2, Search, Calendar, ShieldCheck } from 'lucide-react';

export default function RecycleBinModal({
  isOpen,
  onClose,
  deletedClients = [],
  onRestoreClient,
  onPermanentlyDeleteClient,
  onEmptyTrash
}) {
  const [search, setSearch] = useState('');
  const [confirmPermanentId, setConfirmPermanentId] = useState(null);
  const [confirmEmptyTrash, setConfirmEmptyTrash] = useState(false);

  if (!isOpen) return null;

  const filteredDeleted = deletedClients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone && c.phone.includes(search)) ||
      (c.category && c.category.toLowerCase().includes(search.toLowerCase()))
  );

  const formatDate = (isoString) => {
    if (!isoString) return 'Unknown date';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div
        className="modal-sheet"
        style={{ maxWidth: 640, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header" style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="brand-icon-box"
              style={{
                width: 32,
                height: 32,
                background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)'
              }}
            >
              <Trash2 size={18} color="#fff" />
            </div>
            <div>
              <div className="modal-title" style={{ fontSize: '0.98rem' }}>
                Client Recycle Bin & Data Recovery
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {deletedClients.length} soft-deleted client records available for recovery
              </div>
            </div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Safety Info Strip */}
        <div
          style={{
            padding: '8px 18px',
            background: 'rgba(56, 189, 248, 0.08)',
            borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.72rem',
            color: '#93c5fd'
          }}
        >
          <ShieldCheck size={14} color="#38bdf8" />
          <span>
            Soft-deletion protects against accidental data loss. Restoring a client brings back all their custom field data and links.
          </span>
        </div>

        {/* Search & Actions Bar */}
        <div
          style={{
            padding: '12px 18px',
            background: 'rgba(0, 0, 0, 0.2)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            gap: 8,
            alignItems: 'center'
          }}
        >
          <div className="filter-search-box" style={{ flex: 1, margin: 0 }}>
            <Search size={14} color="var(--text-muted)" />
            <input
              type="text"
              className="search-input"
              placeholder="Search deleted records..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {deletedClients.length > 0 && (
            <button
              className="btn-outline"
              style={{
                padding: '6px 12px',
                fontSize: '0.72rem',
                color: '#f87171',
                borderColor: 'rgba(239, 68, 68, 0.3)'
              }}
              onClick={() => setConfirmEmptyTrash(true)}
            >
              <Trash2 size={13} />
              <span>Empty Bin</span>
            </button>
          )}
        </div>

        {/* Empty Trash Confirmation */}
        {confirmEmptyTrash && (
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
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f87171' }}>
                  Permanently delete all {deletedClients.length} records?
                </div>
                <div style={{ fontSize: '0.68rem', color: '#cbd5e1' }}>
                  This action is irreversible and cannot be recovered.
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="btn-outline"
                style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                onClick={() => setConfirmEmptyTrash(false)}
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
                  onEmptyTrash();
                  setConfirmEmptyTrash(false);
                }}
              >
                Delete Permanently
              </button>
            </div>
          </div>
        )}

        {/* Single Item Permanent Delete Confirmation */}
        {confirmPermanentId && (
          <div
            style={{
              padding: '10px 18px',
              background: 'rgba(239, 68, 68, 0.15)',
              borderBottom: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12
            }}
          >
            <span style={{ fontSize: '0.74rem', color: '#f87171', fontWeight: 600 }}>
              Permanently delete this client and all their saved custom fields?
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="btn-outline"
                style={{ padding: '3px 8px', fontSize: '0.7rem' }}
                onClick={() => setConfirmPermanentId(null)}
              >
                Cancel
              </button>
              <button
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  padding: '3px 10px',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
                onClick={() => {
                  onPermanentlyDeleteClient(confirmPermanentId);
                  setConfirmPermanentId(null);
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}

        {/* Deleted List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>
          {filteredDeleted.length === 0 ? (
            <div
              style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: 'var(--text-muted)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Trash2 size={24} color="var(--text-muted)" />
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#e2e8f0' }}>
                Recycle Bin is empty
              </div>
              <div style={{ fontSize: '0.72rem', maxWidth: 300, lineHeight: 1.4 }}>
                When you delete a client from the directory, their record will safely appear here for recovery.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filteredDeleted.map((client) => (
                <div
                  key={client.id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700 }}>
                        {client.id}
                      </span>
                      <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fff' }}>
                        {client.name}
                      </span>
                      <span className="badge badge-primary" style={{ fontSize: '0.62rem' }}>
                        {client.category || client.businessType || 'Client'}
                      </span>
                    </div>

                    <div
                      style={{
                        fontSize: '0.68rem',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginTop: 4
                      }}
                    >
                      {client.phone && <span>📞 {client.phone}</span>}
                      {client.contactPerson && <span>👤 {client.contactPerson}</span>}
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#f87171' }}>
                        <Calendar size={11} /> Deleted {formatDate(client.deletedAt)}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      className="btn-primary"
                      style={{
                        padding: '5px 12px',
                        fontSize: '0.72rem',
                        background: '#10b981',
                        borderColor: '#10b981'
                      }}
                      onClick={() => onRestoreClient(client.id)}
                      title="Restore client back to active roster"
                    >
                      <RotateCcw size={13} />
                      <span>Restore</span>
                    </button>

                    <button
                      className="btn-outline"
                      style={{
                        padding: '5px 8px',
                        fontSize: '0.72rem',
                        color: '#f87171',
                        borderColor: 'rgba(239, 68, 68, 0.3)'
                      }}
                      onClick={() => setConfirmPermanentId(client.id)}
                      title="Permanently remove from database"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ padding: '12px 18px' }}>
          <button className="btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
