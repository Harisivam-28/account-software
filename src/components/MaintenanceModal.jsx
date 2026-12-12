import React, { useState } from 'react';
import { X, Wrench, Check } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

const SERVICE_TYPES = [
  'Engine Oil & Filter Service',
  'Water Pump & High Pressure Valve Overhaul',
  'Tire Replacement & Balancing',
  'Brake Lining & Hub Greasing',
  'Tanker Food-Grade Epoxy Coating Patch',
  'Clutch & Transmission Repair',
  'Battery & Electrical Wiring',
  'RTO Fitness & Pollution Check',
  'Suspension & Leaf Spring Retension',
  'General Periodic Overhaul'
];

export default function MaintenanceModal({ isOpen, onClose, onSave, lorries }) {
  const [lorryId, setLorryId] = useState(lorries[0]?.id || '');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0]);
  const [cost, setCost] = useState(6500);
  const [garageName, setGarageName] = useState('Sri Balaji Heavy Vehicle Works');
  const [invoiceNo, setInvoiceNo] = useState(`SRV-${Math.floor(1000 + Math.random() * 9000)}`);
  const [downtimeHours, setDowntimeHours] = useState(4);
  const [notes, setNotes] = useState('Preventive maintenance service completed');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const newMnt = {
      id: `MNT-${Date.now()}`,
      date,
      lorryId,
      serviceType,
      cost: Number(cost),
      garageName,
      invoiceNo,
      downtimeHours: Number(downtimeHours),
      notes
    };
    onSave(newMnt);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ background: '#ec4899', width: 28, height: 28 }}>
              <Wrench size={16} color="#fff" />
            </div>
            <div className="modal-title">Log Lorry Maintenance</div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Select Lorry</label>
                <select
                  className="form-select"
                  value={lorryId}
                  onChange={(e) => setLorryId(e.target.value)}
                  required
                >
                  {lorries.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.vehicleNumber} ({l.model})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Service Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Service / Repair Category</label>
              <select
                className="form-select"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                {SERVICE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Repair Cost (INR)</label>
                <input
                  type="number"
                  className="form-input"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Downtime (Hours)</label>
                <input
                  type="number"
                  className="form-input"
                  value={downtimeHours}
                  onChange={(e) => setDowntimeHours(e.target.value)}
                />
              </div>
            </div>

            {/* Cost Preview */}
            <div
              style={{
                background: 'rgba(236, 72, 153, 0.1)',
                border: '1px solid rgba(236, 72, 153, 0.3)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 12px',
                marginBottom: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Maintenance Outtake:</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 800, color: '#f472b6' }}>
                {formatCurrency(cost)}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Garage / Workshop Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={garageName}
                  onChange={(e) => setGarageName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Workshop Invoice #</label>
                <input
                  type="text"
                  className="form-input"
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Service Details & Parts Replaced</label>
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Details of repair, parts changed..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #db2777, #ec4899)' }}>
              <Check size={16} />
              <span>Record Maintenance</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
