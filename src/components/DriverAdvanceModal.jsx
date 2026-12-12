import React, { useState } from 'react';
import { X, ArrowUpRight, Check } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function DriverAdvanceModal({ isOpen, onClose, onSave, drivers }) {
  const [driverId, setDriverId] = useState(drivers[0]?.id || '');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState(2000);
  const [reason, setReason] = useState('Personal emergency cash advance');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const newAdvance = {
      id: `ADV-${Date.now()}`,
      driverId,
      date,
      amount: Number(amount),
      reason,
      status: 'Active (Deductible at Month-End)'
    };
    onSave(newAdvance);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ background: '#f43f5e', width: 28, height: 28 }}>
              <ArrowUpRight size={16} color="#fff" />
            </div>
            <div className="modal-title">Record Driver Salary Advance</div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Select Driver</label>
              <select
                className="form-select"
                value={driverId}
                onChange={(e) => setDriverId(e.target.value)}
                required
              >
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.assignedLorryId || 'No Lorry'})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Advance Amount (INR)</label>
                <input
                  type="number"
                  className="form-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Reason for Mid-Month Advance</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Festival advance, Medical expense"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #e11d48, #f43f5e)' }}>
              <Check size={16} />
              <span>Record Advance</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
