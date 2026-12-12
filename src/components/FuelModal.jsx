import React, { useState } from 'react';
import { X, Fuel, Check } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function FuelModal({ isOpen, onClose, onSave, lorries, drivers }) {
  const [lorryId, setLorryId] = useState(lorries[0]?.id || '');
  const [driverId, setDriverId] = useState(drivers[0]?.id || '');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [liters, setLiters] = useState(80);
  const [ratePerLiter, setRatePerLiter] = useState(92.50);
  const [odometer, setOdometer] = useState(85000);
  const [fuelStation, setFuelStation] = useState('Indian Oil Swagat Bunk');
  const [receiptNo, setReceiptNo] = useState(`IOCL-${Math.floor(10000 + Math.random() * 90000)}`);
  const [notes, setNotes] = useState('Full tank refuel');

  if (!isOpen) return null;

  const totalCost = (Number(liters) || 0) * (Number(ratePerLiter) || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const newFuel = {
      id: `FUL-${Date.now()}`,
      date,
      lorryId,
      driverId,
      liters: Number(liters),
      ratePerLiter: Number(ratePerLiter),
      totalCost,
      odometer: Number(odometer),
      fuelStation,
      receiptNo,
      notes
    };
    onSave(newFuel);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ background: '#f59e0b', width: 28, height: 28 }}>
              <Fuel size={16} color="#fff" />
            </div>
            <div className="modal-title">Log Diesel Fuel Expense</div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Lorry / Tanker</label>
                <select
                  className="form-select"
                  value={lorryId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setLorryId(id);
                    const l = lorries.find((item) => item.id === id);
                    if (l && l.assignedDriverId) setDriverId(l.assignedDriverId);
                    if (l && l.currentOdometer) setOdometer(l.currentOdometer + 150);
                  }}
                  required
                >
                  {lorries.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.vehicleNumber} ({l.capacityLiters.toLocaleString()} L)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Driver In-charge</label>
                <select
                  className="form-select"
                  value={driverId}
                  onChange={(e) => setDriverId(e.target.value)}
                  required
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Date of Refuel</label>
                <input
                  type="date"
                  className="form-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Odometer Reading (km)</label>
                <input
                  type="number"
                  className="form-input"
                  value={odometer}
                  onChange={(e) => setOdometer(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Diesel Liters</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={liters}
                  onChange={(e) => setLiters(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Price / Liter (INR)</label>
                <input
                  type="number"
                  step="0.05"
                  className="form-input"
                  value={ratePerLiter}
                  onChange={(e) => setRatePerLiter(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Total Banner */}
            <div
              style={{
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 12px',
                marginBottom: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Total Fuel Outtake:</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 800, color: '#fbbf24' }}>
                {formatCurrency(totalCost)}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Fuel Station / Pump</label>
                <input
                  type="text"
                  className="form-input"
                  value={fuelStation}
                  onChange={(e) => setFuelStation(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Receipt / Bill #</label>
                <input
                  type="text"
                  className="form-input"
                  value={receiptNo}
                  onChange={(e) => setReceiptNo(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Notes</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Highway trip top-up"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)' }}>
              <Check size={16} />
              <span>Record Fuel Expense</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
