import React, { useState, useEffect, useRef } from 'react';
import { X, Droplets, Truck, User, Calendar, FileText, Check, DollarSign } from 'lucide-react';
import { WATER_CATEGORIES, TANKER_PRESETS } from '../constants/initialData';
import { formatCurrency } from '../utils/formatters';

export default function DeliveryModal({ isOpen, onClose, onSave, clients, lorries, drivers }) {
  const [clientId, setClientId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('08:30');
  const [waterCategory, setWaterCategory] = useState(WATER_CATEGORIES[0].name);
  const [volumeLiters, setVolumeLiters] = useState(12000);
  const [ratePerLiter, setRatePerLiter] = useState(0.25);
  const [manualAmount, setManualAmount] = useState('');
  const [lorryId, setLorryId] = useState('');
  const [driverId, setDriverId] = useState('');
  const [challanNo, setChallanNo] = useState('');
  const [loads, setLoads] = useState(1);
  const [unit, setUnit] = useState('Unit 1');
  const [poNo, setPoNo] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [notes, setNotes] = useState('');
  const [clientSearch, setClientSearch] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  // Set initial default lorry and driver when opened
  useEffect(() => {
    if (isOpen) {
      submittingRef.current = false;
      setIsSubmitting(false);
      if (clients.length > 0 && !clientId) {
        const first = clients[0];
        setClientId(first.id);
        setRatePerLiter(first.defaultRate || 0.25);
        if (first.waterCategory) setWaterCategory(first.waterCategory);
        if (first.defaultTankerSize) setVolumeLiters(first.defaultTankerSize);
        if (first.unit) setUnit(first.unit);
        if (first.defaultPo) setPoNo(first.defaultPo);
      }
      if (lorries.length > 0 && !lorryId) {
        setLorryId(lorries[0].id);
        if (lorries[0].assignedDriverId) setDriverId(lorries[0].assignedDriverId);
      }
      if (drivers.length > 0 && !driverId) {
        setDriverId(drivers[0].id);
      }
      // Auto-generate next Challan No
      const randNum = Math.floor(1000 + Math.random() * 9000);
      setChallanNo(`CH-2610-${randNum}`);
    }
  }, [isOpen, clients, lorries, drivers]);

  // When client changes, update default rate & water category
  const handleClientChange = (newClientId) => {
    setClientId(newClientId);
    const client = clients.find((c) => c.id === newClientId);
    if (client) {
      if (client.defaultRate) setRatePerLiter(client.defaultRate);
      if (client.waterCategory) setWaterCategory(client.waterCategory);
      if (client.defaultTankerSize) setVolumeLiters(client.defaultTankerSize);
      if (client.unit) setUnit(client.unit);
      if (client.defaultPo) setPoNo(client.defaultPo);
    }
  };

  // When lorry changes, auto-select its driver
  const handleLorryChange = (newLorryId) => {
    setLorryId(newLorryId);
    const lorry = lorries.find((l) => l.id === newLorryId);
    if (lorry && lorry.assignedDriverId) {
      setDriverId(lorry.assignedDriverId);
    }
  };

  if (!isOpen) return null;

  // Calculate total amount
  const calculatedAmount = Math.round((Number(volumeLiters) || 0) * (Number(ratePerLiter) || 0) * (Number(loads) || 1));
  const finalAmount = manualAmount !== '' ? Number(manualAmount) : calculatedAmount;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    if (!clientId) {
      alert('Please select a client');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const newDelivery = {
        id: `DEL-${Date.now()}`,
        date,
        time,
        clientId,
        waterCategory,
        volumeLiters: Number(volumeLiters),
        loads: Number(loads) || 1,
        unit: unit || 'Unit 1',
        poNo: poNo || `PO-2026-${Math.floor(100 + Math.random() * 900)}`,
        ratePerLiter: Number(ratePerLiter),
        totalAmount: finalAmount,
        lorryId,
        driverId,
        challanNo: challanNo || `CH-${Math.floor(1000 + Math.random() * 9000)}`,
        paymentStatus,
        notes
      };

      onSave(newDelivery);
      onClose();
    } catch (err) {
      submittingRef.current = false;
      setIsSubmitting(false);
      throw err;
    }
  };

  // Filter clients for dropdown
  const filteredClients = clients.filter((c) =>
    c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
    c.category.toLowerCase().includes(clientSearch.toLowerCase())
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ width: 26, height: 26 }}>
              <Droplets size={15} color="#fff" />
            </div>
            <div className="modal-title">Record Water Delivery</div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body">
            {/* Client Selection (Searchable among 30+ Clients) */}
            <div className="form-group">
              <label className="form-label">
                Select Client Enterprise ({clients.length} Registered)
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Type to filter client list..."
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                style={{ marginBottom: 6, fontSize: '0.78rem' }}
              />
              <select
                className="form-select"
                value={clientId}
                onChange={(e) => handleClientChange(e.target.value)}
                required
              >
                {filteredClients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} — ({client.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Date & Time */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Delivery Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Challan / DC Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={challanNo}
                  onChange={(e) => setChallanNo(e.target.value)}
                  placeholder="CH-2610-001"
                  required
                />
              </div>
            </div>

            {/* Unit / Site & PO Number */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Delivery Unit / Plant</label>
                <input
                  type="text"
                  className="form-input"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="e.g. Unit 1 / Plant A"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Client PO Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={poNo}
                  onChange={(e) => setPoNo(e.target.value)}
                  placeholder="e.g. PO-2026-849"
                />
              </div>
            </div>

            {/* Water Category */}
            <div className="form-group">
              <label className="form-label">Water Category</label>
              <select
                className="form-select"
                value={waterCategory}
                onChange={(e) => {
                  const catName = e.target.value;
                  setWaterCategory(catName);
                  const found = WATER_CATEGORIES.find((w) => w.name === catName);
                  if (found) setRatePerLiter(found.defaultRate);
                }}
              >
                {WATER_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name} (Default: ₹{cat.defaultRate}/L)
                  </option>
                ))}
              </select>
            </div>

            {/* Volume in Liters & Loads Count */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Volume per Load (Liters)</label>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#38bdf8' }}>
                    {Number(volumeLiters).toLocaleString()} L
                  </span>
                </div>
                <input
                  type="number"
                  className="form-input"
                  value={volumeLiters}
                  onChange={(e) => setVolumeLiters(e.target.value)}
                  min="500"
                  step="500"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Loads (Trips)</label>
                <input
                  type="number"
                  className="form-input"
                  value={loads}
                  min="1"
                  max="20"
                  onChange={(e) => setLoads(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Tanker Presets */}
            <div className="preset-chips-row" style={{ marginTop: 0, marginBottom: 14 }}>
              {TANKER_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  className={`preset-chip ${Number(volumeLiters) === preset.value ? 'active' : ''}`}
                  onClick={() => setVolumeLiters(preset.value)}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Rate & Auto-Calculated Value */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Rate / Liter (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-input"
                  value={ratePerLiter}
                  onChange={(e) => {
                    setRatePerLiter(e.target.value);
                    setManualAmount('');
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Total Value (INR)</label>
                <input
                  type="number"
                  className="form-input"
                  value={manualAmount !== '' ? manualAmount : calculatedAmount}
                  onChange={(e) => setManualAmount(e.target.value)}
                  placeholder="Auto-calculated"
                  required
                />
              </div>
            </div>

            {/* Value Preview Banner */}
            <div
              style={{
                background: 'rgba(14, 165, 233, 0.1)',
                border: '1px solid rgba(14, 165, 233, 0.25)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 12px',
                marginBottom: 14,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Invoice Billed Amount:</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 800, color: '#38bdf8' }}>
                {formatCurrency(finalAmount)}
              </span>
            </div>

            {/* Lorry & Driver */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Lorry / Tanker</label>
                <select
                  className="form-select"
                  value={lorryId}
                  onChange={(e) => handleLorryChange(e.target.value)}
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
                  {drivers.map((drv) => (
                    <option key={drv.id} value={drv.id}>
                      {drv.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Payment Status */}
            <div className="form-group">
              <label className="form-label">Payment Status</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {['Paid', 'Pending', 'Credit'].map((status) => (
                  <label
                    key={status}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '8px',
                      background: paymentStatus === status ? 'rgba(14, 165, 233, 0.2)' : 'var(--bg-input)',
                      border: `1px solid ${paymentStatus === status ? 'var(--primary)' : 'var(--border-subtle)'}`,
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: paymentStatus === status ? '#38bdf8' : 'var(--text-secondary)'
                    }}
                  >
                    <input
                      type="radio"
                      name="paymentStatus"
                      value={status}
                      checked={paymentStatus === status}
                      onChange={(e) => setPaymentStatus(e.target.value)}
                      style={{ display: 'none' }}
                    />
                    {status}
                  </label>
                ))}
              </div>
            </div>

            {/* Delivery Notes */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Delivery Remarks / Location Notes</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Sump tank 2 filled, batch quality signed"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              <Check size={16} />
              <span>{isSubmitting ? 'Saving...' : 'Save Invoice'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
