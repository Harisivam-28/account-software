import React, { useState, useEffect } from 'react';
import { X, Wallet, Check } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function PayrollModal({ isOpen, onClose, onSave, drivers, deliveries, selectedMonth }) {
  const [driverId, setDriverId] = useState(drivers[0]?.id || '');
  const [month, setMonth] = useState(selectedMonth && selectedMonth !== 'all' ? selectedMonth : '2026-10');
  const [baseSalary, setBaseSalary] = useState(24000);
  const [dailyTripBata, setDailyTripBata] = useState(250);
  const [tripsCompleted, setTripsCompleted] = useState(35);
  const [bonus, setBonus] = useState(1500);
  const [advanceDeduction, setAdvanceDeduction] = useState(2000);
  const [paymentMode, setPaymentMode] = useState('Bank Transfer (NEFT)');
  const [referenceId, setReferenceId] = useState(`UTR-${Math.floor(10000000 + Math.random() * 90000000)}`);
  const [disbursementDate, setDisbursementDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('Monthly salary settlement');

  useEffect(() => {
    if (isOpen && drivers.length > 0) {
      const activeDrv = drivers.find((d) => d.id === driverId) || drivers[0];
      setBaseSalary(activeDrv.baseSalary || 24000);
      setDailyTripBata(activeDrv.dailyTripBata || 250);

      // Auto-count trips for this driver in this month
      const count = deliveries.filter(
        (d) => d.driverId === activeDrv.id && d.date.startsWith(month)
      ).length;
      setTripsCompleted(count > 0 ? count : 30);
    }
  }, [isOpen, driverId, month, drivers, deliveries]);

  if (!isOpen) return null;

  const tripBataEarned = Number(tripsCompleted) * Number(dailyTripBata);
  const netPayable =
    Number(baseSalary) + tripBataEarned + (Number(bonus) || 0) - (Number(advanceDeduction) || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const newRecord = {
      id: `PAY-${Date.now()}`,
      driverId,
      month,
      baseSalary: Number(baseSalary),
      tripsCompleted: Number(tripsCompleted),
      dailyTripBata: Number(dailyTripBata),
      tripBataEarned,
      bonus: Number(bonus),
      advanceDeduction: Number(advanceDeduction),
      netPayable,
      amountPaid: netPayable,
      disbursementDate,
      paymentMode,
      referenceId,
      status: 'Paid',
      notes
    };
    onSave(newRecord);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ background: '#7c3aed', width: 28, height: 28 }}>
              <Wallet size={16} color="#fff" />
            </div>
            <div className="modal-title">Record Salary Disbursement</div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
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

              <div className="form-group">
                <label className="form-label">Salary Month</label>
                <select
                  className="form-select"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                >
                  <option value="2026-10">October 2026</option>
                  <option value="2026-09">September 2026</option>
                  <option value="2026-11">November 2026</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Base Monthly Salary (INR)</label>
                <input
                  type="number"
                  className="form-input"
                  value={baseSalary}
                  onChange={(e) => setBaseSalary(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Trips Completed</label>
                <input
                  type="number"
                  className="form-input"
                  value={tripsCompleted}
                  onChange={(e) => setTripsCompleted(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Trip Bata Rate (₹/trip)</label>
                <input
                  type="number"
                  className="form-input"
                  value={dailyTripBata}
                  onChange={(e) => setDailyTripBata(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Total Bata Earned</label>
                <input
                  type="text"
                  className="form-input"
                  value={`₹${tripBataEarned.toLocaleString()}`}
                  disabled
                  style={{ background: 'rgba(255, 255, 255, 0.04)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Bonus / Overtime (INR)</label>
                <input
                  type="number"
                  className="form-input"
                  value={bonus}
                  onChange={(e) => setBonus(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Advance Deductions (INR)</label>
                <input
                  type="number"
                  className="form-input"
                  value={advanceDeduction}
                  onChange={(e) => setAdvanceDeduction(e.target.value)}
                />
              </div>
            </div>

            {/* Net Payout Banner */}
            <div
              style={{
                background: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px 14px',
                marginBottom: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Net Salary Disbursed:</span>
                <div style={{ fontSize: '0.68rem', color: '#cbd5e1' }}>
                  (Base + Bata + Bonus - Advances)
                </div>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: '#c084fc' }}>
                {formatCurrency(netPayable)}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Payment Mode</label>
                <select
                  className="form-select"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                >
                  <option value="Bank Transfer (NEFT)">Bank Transfer (NEFT)</option>
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Transaction Ref ID</label>
                <input
                  type="text"
                  className="form-input"
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)' }}>
              <Check size={16} />
              <span>Confirm Disbursement</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
