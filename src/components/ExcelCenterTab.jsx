import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Eye,
  Search,
  CheckCircle2,
  Building2,
  Truck,
  Users,
  TrendingUp,
  SlidersHorizontal,
  Layers
} from 'lucide-react';
import { formatCurrency, formatVolume } from '../utils/formatters';

export default function ExcelCenterTab({
  clients,
  deliveries,
  lorries,
  drivers,
  fuelExpenses,
  maintenanceExpenses,
  payrollRecords,
  selectedMonth,
  onExportMasterExcel,
  onExportSingleClient,
  onExportTransportExcel,
  onExportPayrollExcel,
  onExportPnLExcel,
  onOpenSheetPreview
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Filter deliveries for selectedMonth
  const monthDeliveries = deliveries.filter(
    (d) => !selectedMonth || selectedMonth === 'all' || d.date.startsWith(selectedMonth)
  );

  // Month label
  const monthLabel =
    selectedMonth === '2026-10'
      ? 'October 2026'
      : selectedMonth === '2026-09'
      ? 'September 2026'
      : 'All Time Deliveries';

  // Total summary
  const totalBilled = monthDeliveries.reduce((s, d) => s + (Number(d.totalAmount) || 0), 0);
  const totalLiters = monthDeliveries.reduce((s, d) => s + (Number(d.volumeLiters) || 0), 0);

  const filteredClients = clients.filter((client) => {
    if (categoryFilter !== 'all' && client.category !== categoryFilter) return false;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      return (
        client.name.toLowerCase().includes(term) ||
        client.id.toLowerCase().includes(term) ||
        client.category.toLowerCase().includes(term)
      );
    }
    return true;
  });

  return (
    <div className="app-content-scroll">
      {/* Master Routing Banner */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, #0d3822, #072415)',
          border: '1px solid rgba(16, 124, 65, 0.4)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="badge" style={{ background: 'rgba(21, 155, 82, 0.2)', color: '#34d399' }}>
                <Layers size={12} />
                Automated Multi-Sheet Engine
              </span>
              <span style={{ fontSize: '0.72rem', color: '#a7f3d0' }}>
                {monthLabel}
              </span>
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', marginTop: 4 }}>
              Month-End Client Excel Sheets
            </h3>
            <p style={{ fontSize: '0.74rem', color: '#cbd5e1', maxWidth: 420, marginTop: 2 }}>
              Daily delivery entries are automatically routed into <strong>individual dedicated Excel worksheets</strong> for each specific client with totals and sign-off blocks.
            </p>
          </div>

          <div className="brand-icon-box" style={{ background: '#107c41', width: 36, height: 36 }}>
            <FileSpreadsheet size={22} color="#fff" />
          </div>
        </div>

        {/* Master Workbook Download Button */}
        <button
          className="btn-excel"
          style={{ width: '100%', padding: '10px 16px', fontSize: '0.86rem', justifyContent: 'center' }}
          onClick={onExportMasterExcel}
        >
          <Download size={16} />
          <span>Download Master Excel (All 30+ Client Sheets in 1 File)</span>
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#a7f3d0', marginTop: 8 }}>
          <span>Total Volume: {formatVolume(totalLiters)}</span>
          <span>Gross Billed: {formatCurrency(totalBilled)}</span>
        </div>
      </div>

      {/* Additional ERP Workbooks Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
        <button
          className="btn-outline"
          style={{ padding: '8px 6px', flexDirection: 'column', gap: 4, textAlign: 'center', fontSize: '0.7rem' }}
          onClick={onExportTransportExcel}
        >
          <Truck size={16} color="#f59e0b" />
          <span>Fleet Transport (.xlsx)</span>
        </button>

        <button
          className="btn-outline"
          style={{ padding: '8px 6px', flexDirection: 'column', gap: 4, textAlign: 'center', fontSize: '0.7rem' }}
          onClick={onExportPayrollExcel}
        >
          <Users size={16} color="#8b5cf6" />
          <span>Driver Payroll (.xlsx)</span>
        </button>

        <button
          className="btn-outline"
          style={{ padding: '8px 6px', flexDirection: 'column', gap: 4, textAlign: 'center', fontSize: '0.7rem' }}
          onClick={onExportPnLExcel}
        >
          <TrendingUp size={16} color="#10b981" />
          <span>P&amp;L Statement (.xlsx)</span>
        </button>
      </div>

      {/* Client List Header & Search */}
      <div className="card-header-row" style={{ marginBottom: 8 }}>
        <div className="card-title">
          <Building2 size={16} color="#38bdf8" />
          <span>Individual Client Worksheets ({filteredClients.length})</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8, marginBottom: 10 }}>
        <div className="filter-search-box" style={{ margin: 0 }}>
          <Search size={14} color="var(--text-muted)" />
          <input
            type="text"
            className="search-input"
            placeholder="Search client accounts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="form-select"
          style={{ padding: '6px 8px', fontSize: '0.72rem' }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All Sectors</option>
          <option value="Industrial">Industrial</option>
          <option value="IT / Corporate">IT / Tech</option>
          <option value="Hospitality">Hospitality</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Residential">Residential</option>
          <option value="Food & Beverage">Food & Bev</option>
          <option value="Construction">Construction</option>
        </select>
      </div>

      {/* Client List with direct Sheet Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filteredClients.map((client, idx) => {
          const clientDeliveries = monthDeliveries.filter((d) => d.clientId === client.id);
          const clientLiters = clientDeliveries.reduce((s, d) => s + (Number(d.volumeLiters) || 0), 0);
          const clientAmount = clientDeliveries.reduce((s, d) => s + (Number(d.totalAmount) || 0), 0);
          const hasTrips = clientDeliveries.length > 0;

          return (
            <div
              key={client.id}
              className="transaction-item"
              style={{
                alignItems: 'center',
                background: hasTrips ? 'var(--bg-card)' : 'rgba(255, 255, 255, 0.02)',
                borderColor: hasTrips ? 'var(--border-subtle)' : 'transparent'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    color: 'var(--text-dim)',
                    width: 20
                  }}
                >
                  {idx + 1}
                </span>

                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <h4
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: '#fff',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {client.name}
                    </h4>
                    <span className="badge badge-primary" style={{ fontSize: '0.6rem', padding: '1px 5px' }}>
                      {client.category}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    Sheet: <code style={{ color: '#38bdf8' }}>[{client.name.substring(0, 20)}]</code> • {clientDeliveries.length} trips ({formatVolume(clientLiters)})
                  </div>
                </div>
              </div>

              {/* Right Side: Total & Actions */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 800, color: hasTrips ? '#fff' : 'var(--text-dim)' }}>
                    {formatCurrency(clientAmount)}
                  </div>
                  <span
                    className={`badge ${hasTrips ? 'badge-success' : ''}`}
                    style={{
                      fontSize: '0.58rem',
                      padding: '1px 4px',
                      background: hasTrips ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                      color: hasTrips ? '#34d399' : 'var(--text-dim)'
                    }}
                  >
                    {hasTrips ? 'Routed' : 'Empty'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    className="icon-btn-ghost"
                    style={{ width: 28, height: 28 }}
                    onClick={() => onOpenSheetPreview(client.id)}
                    title="Live Preview Sheet"
                  >
                    <Eye size={13} />
                  </button>

                  <button
                    className="btn-excel"
                    style={{ padding: '5px 8px', fontSize: '0.68rem' }}
                    onClick={() => onExportSingleClient(client)}
                    title={`Export ${client.name} Excel Sheet`}
                  >
                    <Download size={12} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
