import React, { useState } from 'react';
import {
  Users,
  Wallet,
  Plus,
  FileSpreadsheet,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Printer,
  Truck,
  Phone,
  FileText
} from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function DriverPayrollTab({
  drivers,
  lorries,
  deliveries,
  payrollRecords,
  driverAdvances,
  selectedMonth,
  onOpenPayrollModal,
  onOpenAdvanceModal,
  onOpenSalarySlip,
  onExportPayrollExcel
}) {
  const [activeSubTab, setActiveSubTab] = useState('register'); // 'register' | 'drivers' | 'advances'

  // Filter payroll records for selectedMonth
  const filterByMonth = (list) => {
    if (!selectedMonth || selectedMonth === 'all') return list;
    return list.filter((p) => p.month === selectedMonth);
  };

  const filteredPayroll = filterByMonth(payrollRecords);

  const totalPayrollDisbursed = filteredPayroll.reduce(
    (sum, p) => sum + (Number(p.amountPaid || p.netPayable) || 0),
    0
  );
  const totalBataPaid = filteredPayroll.reduce((sum, p) => sum + (Number(p.tripBataEarned) || 0), 0);
  const totalAdvancesDeducted = filteredPayroll.reduce((sum, p) => sum + (Number(p.advanceDeduction) || 0), 0);

  return (
    <div className="app-content-scroll">
      {/* Payroll Header Card */}
      <div className="glass-card" style={{ background: 'linear-gradient(135deg, #1f1a3a, #151326)' }}>
        <div className="card-header-row" style={{ marginBottom: 8 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="badge badge-purple">
                <Wallet size={12} />
                Driver Payroll &amp; Compensation
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {selectedMonth === 'all' ? 'All Months' : selectedMonth}
              </span>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 800, color: '#fff', marginTop: 4 }}>
              {formatCurrency(totalPayrollDisbursed)}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {filteredPayroll.length} driver disbursements • Bata: {formatCurrency(totalBataPaid)}
            </div>
          </div>

          <button className="btn-excel" style={{ padding: '6px 10px', fontSize: '0.72rem' }} onClick={onExportPayrollExcel}>
            <FileSpreadsheet size={13} />
            <span>Excel</span>
          </button>
        </div>

        {/* Action Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
          <button className="btn-primary" style={{ fontSize: '0.76rem', padding: '7px 10px', background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)' }} onClick={onOpenPayrollModal}>
            <Wallet size={14} />
            <span>+ Disburse Salary</span>
          </button>
          <button className="btn-outline" style={{ fontSize: '0.76rem', padding: '7px 10px' }} onClick={onOpenAdvanceModal}>
            <ArrowUpRight size={14} />
            <span>+ Log Advance</span>
          </button>
        </div>
      </div>

      {/* Sub-tab Switcher */}
      <div
        style={{
          display: 'flex',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-md)',
          padding: 3,
          marginBottom: 12,
          border: '1px solid var(--border-subtle)'
        }}
      >
        <button
          className={`device-btn ${activeSubTab === 'register' ? 'active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setActiveSubTab('register')}
        >
          <FileText size={14} />
          <span>Disbursements ({filteredPayroll.length})</span>
        </button>

        <button
          className={`device-btn ${activeSubTab === 'drivers' ? 'active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setActiveSubTab('drivers')}
        >
          <Users size={14} />
          <span>Driver Roster ({drivers.length})</span>
        </button>

        <button
          className={`device-btn ${activeSubTab === 'advances' ? 'active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setActiveSubTab('advances')}
        >
          <Clock size={14} />
          <span>Advances ({driverAdvances.length})</span>
        </button>
      </div>

      {/* -------------------------------------------------------------
          SUB-TAB 1: DISBURSEMENT REGISTER
      -------------------------------------------------------------- */}
      {activeSubTab === 'register' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filteredPayroll.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '24px' }}>
              <Users size={32} color="#8b5cf6" style={{ opacity: 0.6, margin: '0 auto 8px' }} />
              <p style={{ color: '#fff', fontWeight: 600 }}>No payroll records for this period</p>
              <button className="btn-primary" style={{ marginTop: 10 }} onClick={onOpenPayrollModal}>
                <Plus size={14} />
                <span>Disburse Driver Salary</span>
              </button>
            </div>
          ) : (
            filteredPayroll.map((pay) => {
              const driver = drivers.find((d) => d.id === pay.driverId) || { name: pay.driverId };
              const lorry = lorries.find((l) => l.id === driver.assignedLorryId) || { vehicleNumber: 'N/A' };

              return (
                <div key={pay.id} className="transaction-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div className="tx-left">
                      <div className="tx-icon-box" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#c084fc' }}>
                        <Users size={18} />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                            {driver.name}
                          </h4>
                          <span className="badge badge-success" style={{ fontSize: '0.62rem' }}>
                            {pay.status}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          <span>🚛 {lorry.vehicleNumber}</span>
                          <span> • Paid on {formatDate(pay.disbursementDate)} via {pay.paymentMode}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 800, color: '#c084fc' }}>
                        {formatCurrency(pay.amountPaid || pay.netPayable)}
                      </div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>
                        Ref: {pay.referenceId}
                      </div>
                    </div>
                  </div>

                  {/* Salary Breakdown Row */}
                  <div
                    style={{
                      background: 'rgba(0, 0, 0, 0.2)',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.72rem'
                    }}
                  >
                    <div>Base: <strong style={{ color: '#fff' }}>{formatCurrency(pay.baseSalary)}</strong></div>
                    <div>Trips ({pay.tripsCompleted}): <strong style={{ color: '#38bdf8' }}>+{formatCurrency(pay.tripBataEarned)}</strong></div>
                    {pay.bonus > 0 && <div>Bonus: <strong style={{ color: '#34d399' }}>+{formatCurrency(pay.bonus)}</strong></div>}
                    {pay.advanceDeduction > 0 && <div>Adv Deduct: <strong style={{ color: '#fb7185' }}>-{formatCurrency(pay.advanceDeduction)}</strong></div>}
                  </div>

                  {/* Pay Slip Voucher Trigger */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                    <button
                      className="btn-outline"
                      style={{ padding: '3px 8px', fontSize: '0.68rem' }}
                      onClick={() => onOpenSalarySlip(pay, driver)}
                    >
                      <Printer size={12} />
                      <span>View Pay Voucher</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* -------------------------------------------------------------
          SUB-TAB 2: DRIVER ROSTER & SALARY PROFILES
      -------------------------------------------------------------- */}
      {activeSubTab === 'drivers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {drivers.map((driver) => {
            const lorry = lorries.find((l) => l.id === driver.assignedLorryId) || { vehicleNumber: 'Unassigned' };
            // Count trips in month
            const driverTrips = deliveries.filter(
              (d) =>
                d.driverId === driver.id &&
                (!selectedMonth || selectedMonth === 'all' || d.date.startsWith(selectedMonth))
            ).length;

            return (
              <div key={driver.id} className="glass-card" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff' }}>
                        {driver.name}
                      </h4>
                      <span className="badge badge-primary" style={{ fontSize: '0.62rem' }}>
                        {driver.id}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      <span>📞 {driver.phone}</span> • <span>License: {driver.licenseNumber}</span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Base Salary</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', fontWeight: 700, color: '#fff' }}>
                      {formatCurrency(driver.baseSalary)} / mo
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)'
                  }}
                >
                  <span>🚛 Assigned: <strong style={{ color: '#38bdf8' }}>{lorry.vehicleNumber}</strong></span>
                  <span>Bata: <strong style={{ color: '#fbbf24' }}>₹{driver.dailyTripBata} / trip</strong></span>
                  <span>Completed: <strong style={{ color: '#34d399' }}>{driverTrips} trips</strong></span>
                </div>

                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: 6 }}>
                  Bank: {driver.bankAccount} • UPI: {driver.upiId}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* -------------------------------------------------------------
          SUB-TAB 3: DRIVER ADVANCES TRACKER
      -------------------------------------------------------------- */}
      {activeSubTab === 'advances' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {driverAdvances.map((adv) => {
            const driver = drivers.find((d) => d.id === adv.driverId) || { name: adv.driverId };
            return (
              <div key={adv.id} className="transaction-item">
                <div className="tx-left">
                  <div className="tx-icon-box" style={{ background: 'rgba(244, 63, 94, 0.15)', color: '#fb7185' }}>
                    <ArrowUpRight size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fff' }}>
                      {driver.name}
                    </h4>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      <span>{formatDate(adv.date)}</span> • <span>{adv.reason}</span>
                    </div>
                  </div>
                </div>

                <div className="tx-right">
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', fontWeight: 800, color: '#fb7185' }}>
                    {formatCurrency(adv.amount)}
                  </div>
                  <span className="badge badge-success" style={{ fontSize: '0.62rem', marginTop: 2 }}>
                    {adv.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
