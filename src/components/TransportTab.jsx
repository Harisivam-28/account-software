import React, { useState } from 'react';
import {
  Truck,
  Fuel,
  Wrench,
  Plus,
  FileSpreadsheet,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Gauge,
  MapPin,
  FileText
} from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function TransportTab({
  lorries,
  drivers,
  fuelExpenses,
  maintenanceExpenses,
  selectedMonth,
  onOpenFuelModal,
  onOpenMaintenanceModal,
  onExportTransportExcel
}) {
  const [subTab, setSubTab] = useState('fleet'); // 'fleet' | 'fuel' | 'maintenance'
  const [selectedLorryFilter, setSelectedLorryFilter] = useState('all');

  // Filter expenses by selectedMonth
  const filterByMonth = (list) => {
    if (!selectedMonth || selectedMonth === 'all') return list;
    return list.filter((item) => item.date && item.date.startsWith(selectedMonth));
  };

  const filteredFuel = filterByMonth(fuelExpenses).filter(
    (f) => selectedLorryFilter === 'all' || f.lorryId === selectedLorryFilter
  );

  const filteredMnt = filterByMonth(maintenanceExpenses).filter(
    (m) => selectedLorryFilter === 'all' || m.lorryId === selectedLorryFilter
  );

  const totalFuelCost = filteredFuel.reduce((sum, f) => sum + (Number(f.totalCost) || 0), 0);
  const totalFuelLiters = filteredFuel.reduce((sum, f) => sum + (Number(f.liters) || 0), 0);
  const totalMntCost = filteredMnt.reduce((sum, m) => sum + (Number(m.cost) || 0), 0);
  const totalTransportCost = totalFuelCost + totalMntCost;

  return (
    <div className="app-content-scroll">
      {/* Transport Header Card */}
      <div className="glass-card" style={{ background: 'linear-gradient(135deg, #1b2838, #111e2f)' }}>
        <div className="card-header-row" style={{ marginBottom: 8 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="badge badge-warning">
                <Truck size={12} />
                Fleet Operational Costs
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {selectedMonth === 'all' ? 'All Months' : selectedMonth}
              </span>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 800, color: '#fff', marginTop: 4 }}>
              {formatCurrency(totalTransportCost)}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Fuel: {formatCurrency(totalFuelCost)} • Maintenance: {formatCurrency(totalMntCost)}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn-excel" style={{ padding: '6px 10px', fontSize: '0.72rem' }} onClick={onExportTransportExcel}>
              <FileSpreadsheet size={13} />
              <span>Excel</span>
            </button>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
          <button className="btn-primary" style={{ fontSize: '0.76rem', padding: '7px 10px' }} onClick={onOpenFuelModal}>
            <Fuel size={14} />
            <span>+ Log Diesel Fill</span>
          </button>
          <button className="btn-outline" style={{ fontSize: '0.76rem', padding: '7px 10px' }} onClick={onOpenMaintenanceModal}>
            <Wrench size={14} />
            <span>+ Log Maintenance</span>
          </button>
        </div>
      </div>

      {/* Sub-tab Navigation */}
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
          className={`device-btn ${subTab === 'fleet' ? 'active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setSubTab('fleet')}
        >
          <Truck size={14} />
          <span>Fleet Overview</span>
        </button>

        <button
          className={`device-btn ${subTab === 'fuel' ? 'active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setSubTab('fuel')}
        >
          <Fuel size={14} />
          <span>Fuel ({filteredFuel.length})</span>
        </button>

        <button
          className={`device-btn ${subTab === 'maintenance' ? 'active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setSubTab('maintenance')}
        >
          <Wrench size={14} />
          <span>Repairs ({filteredMnt.length})</span>
        </button>
      </div>

      {/* Lorry Filter Selector */}
      <div style={{ marginBottom: 12 }}>
        <select
          className="form-select"
          style={{ padding: '6px 10px', fontSize: '0.76rem' }}
          value={selectedLorryFilter}
          onChange={(e) => setSelectedLorryFilter(e.target.value)}
        >
          <option value="all">All 6 Lorries in Fleet</option>
          {lorries.map((l) => (
            <option key={l.id} value={l.id}>
              {l.vehicleNumber} — {l.model} ({l.capacityLiters.toLocaleString()} L)
            </option>
          ))}
        </select>
      </div>

      {/* -------------------------------------------------------------
          SUB-TAB 1: LORRY FLEET OVERVIEW
      -------------------------------------------------------------- */}
      {subTab === 'fleet' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {lorries
            .filter((l) => selectedLorryFilter === 'all' || l.id === selectedLorryFilter)
            .map((lorry) => {
              // Calculate specific lorry costs
              const lFuel = filterByMonth(fuelExpenses)
                .filter((f) => f.lorryId === lorry.id)
                .reduce((s, f) => s + (Number(f.totalCost) || 0), 0);
              const lFuelLiters = filterByMonth(fuelExpenses)
                .filter((f) => f.lorryId === lorry.id)
                .reduce((s, f) => s + (Number(f.liters) || 0), 0);

              const lMnt = filterByMonth(maintenanceExpenses)
                .filter((m) => m.lorryId === lorry.id)
                .reduce((s, m) => s + (Number(m.cost) || 0), 0);

              const lTotal = lFuel + lMnt;
              const driver = drivers.find((d) => d.id === lorry.assignedDriverId) || { name: 'Unassigned' };

              return (
                <div key={lorry.id} className="glass-card" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: '0.96rem', fontWeight: 800, color: '#fff' }}>
                          {lorry.vehicleNumber}
                        </span>
                        <span className="badge badge-success" style={{ fontSize: '0.62rem' }}>
                          {lorry.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {lorry.model} • Capacity: <strong style={{ color: '#38bdf8' }}>{lorry.capacityLiters.toLocaleString()} L</strong>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total Cost</div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 800, color: '#fb7185' }}>
                        {formatCurrency(lTotal)}
                      </div>
                    </div>
                  </div>

                  {/* Lorry Driver & Odometer */}
                  <div
                    style={{
                      background: 'rgba(0, 0, 0, 0.2)',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.72rem',
                      marginBottom: 8
                    }}
                  >
                    <span>👤 Driver: <strong style={{ color: '#cbd5e1' }}>{driver.name}</strong></span>
                    <span><Gauge size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />{lorry.currentOdometer.toLocaleString()} km</span>
                  </div>

                  {/* Fuel vs Maintenance split */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div
                      style={{
                        background: 'rgba(245, 158, 11, 0.08)',
                        padding: '6px 8px',
                        borderRadius: 6,
                        border: '1px solid rgba(245, 158, 11, 0.2)'
                      }}
                    >
                      <div style={{ fontSize: '0.66rem', color: '#fbbf24' }}>⛽ Fuel ({lFuelLiters.toFixed(0)} L)</div>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#fff', marginTop: 2 }}>
                        {formatCurrency(lFuel)}
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'rgba(236, 72, 153, 0.08)',
                        padding: '6px 8px',
                        borderRadius: 6,
                        border: '1px solid rgba(236, 72, 153, 0.2)'
                      }}
                    >
                      <div style={{ fontSize: '0.66rem', color: '#f472b6' }}>🔧 Maintenance</div>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#fff', marginTop: 2 }}>
                        {formatCurrency(lMnt)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* -------------------------------------------------------------
          SUB-TAB 2: FUEL EXPENSES LOG
      -------------------------------------------------------------- */}
      {subTab === 'fuel' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filteredFuel.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '24px' }}>
              <Fuel size={32} color="#f59e0b" style={{ opacity: 0.6, margin: '0 auto 8px' }} />
              <p style={{ color: '#fff', fontWeight: 600 }}>No fuel entries found</p>
              <button className="btn-primary" style={{ marginTop: 10 }} onClick={onOpenFuelModal}>
                <Plus size={14} />
                <span>Log Diesel Fill</span>
              </button>
            </div>
          ) : (
            filteredFuel.map((fuel) => {
              const lorry = lorries.find((l) => l.id === fuel.lorryId) || { vehicleNumber: fuel.lorryId };
              const driver = drivers.find((d) => d.id === fuel.driverId) || { name: fuel.driverId || '-' };

              return (
                <div key={fuel.id} className="transaction-item" style={{ alignItems: 'flex-start' }}>
                  <div className="tx-left">
                    <div className="tx-icon-box" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
                      <Fuel size={18} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fff' }}>
                          {lorry.vehicleNumber}
                        </h4>
                        <span className="badge badge-warning" style={{ fontSize: '0.62rem' }}>
                          {fuel.liters} L
                        </span>
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        <span>{formatDate(fuel.date)}</span>
                        <span> • Driver: {driver.name}</span>
                      </div>
                      <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginTop: 2 }}>
                        📍 {fuel.fuelStation} (Receipt: {fuel.receiptNo})
                      </div>
                    </div>
                  </div>

                  <div className="tx-right">
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', fontWeight: 800, color: '#fbbf24' }}>
                      {formatCurrency(fuel.totalCost)}
                    </div>
                    <div style={{ fontSize: '0.66rem', color: 'var(--text-dim)', marginTop: 2 }}>
                      ₹{fuel.ratePerLiter}/L • {fuel.odometer} km
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* -------------------------------------------------------------
          SUB-TAB 3: MAINTENANCE EXPENSES LOG
      -------------------------------------------------------------- */}
      {subTab === 'maintenance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filteredMnt.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '24px' }}>
              <Wrench size={32} color="#ec4899" style={{ opacity: 0.6, margin: '0 auto 8px' }} />
              <p style={{ color: '#fff', fontWeight: 600 }}>No maintenance logs found</p>
              <button className="btn-primary" style={{ marginTop: 10 }} onClick={onOpenMaintenanceModal}>
                <Plus size={14} />
                <span>Log Lorry Maintenance</span>
              </button>
            </div>
          ) : (
            filteredMnt.map((mnt) => {
              const lorry = lorries.find((l) => l.id === mnt.lorryId) || { vehicleNumber: mnt.lorryId };

              return (
                <div key={mnt.id} className="transaction-item" style={{ alignItems: 'flex-start' }}>
                  <div className="tx-left">
                    <div className="tx-icon-box" style={{ background: 'rgba(236, 72, 153, 0.15)', color: '#f472b6' }}>
                      <Wrench size={18} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fff' }}>
                          {lorry.vehicleNumber}
                        </h4>
                        <span className="badge badge-danger" style={{ fontSize: '0.62rem' }}>
                          {mnt.serviceType}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        <span>{formatDate(mnt.date)}</span>
                        <span> • Garage: {mnt.garageName}</span>
                      </div>
                      <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginTop: 2 }}>
                        {mnt.notes} (Inv: {mnt.invoiceNo})
                      </div>
                    </div>
                  </div>

                  <div className="tx-right">
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', fontWeight: 800, color: '#f472b6' }}>
                      {formatCurrency(mnt.cost)}
                    </div>
                    <div style={{ fontSize: '0.66rem', color: 'var(--text-dim)', marginTop: 2 }}>
                      Downtime: {mnt.downtimeHours || 0} hrs
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
