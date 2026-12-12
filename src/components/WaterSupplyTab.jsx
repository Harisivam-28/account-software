import React, { useState, useMemo } from 'react';
import {
  Droplets,
  Plus,
  FileSpreadsheet,
  Search,
  Filter,
  Building2,
  Calendar,
  Truck,
  User,
  ArrowDownToLine,
  CheckCircle,
  Clock,
  Eye,
  SlidersHorizontal,
  Receipt
} from 'lucide-react';
import { formatCurrency, formatVolume, formatDate } from '../utils/formatters';

export default function WaterSupplyTab({
  deliveries,
  clients,
  lorries,
  drivers,
  selectedMonth,
  onOpenDeliveryModal,
  onOpenClientDirectory,
  onOpenSheetPreview,
  onOpenInvoiceModal,
  onExportMasterExcel,
  onExportSingleClient
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClientFilter, setSelectedClientFilter] = useState('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');

  // Month-filtered deliveries
  const monthFiltered = useMemo(() => {
    if (!selectedMonth || selectedMonth === 'all') return deliveries;
    return deliveries.filter((d) => d.date && d.date.startsWith(selectedMonth));
  }, [deliveries, selectedMonth]);

  // Combined filtered deliveries
  const filteredDeliveries = useMemo(() => {
    return monthFiltered.filter((del) => {
      // Client filter
      if (selectedClientFilter !== 'all' && del.clientId !== selectedClientFilter) {
        return false;
      }
      // Water Category filter
      if (selectedCategoryFilter !== 'all' && del.waterCategory !== selectedCategoryFilter) {
        return false;
      }
      // Status filter
      if (selectedStatusFilter !== 'all' && del.paymentStatus !== selectedStatusFilter) {
        return false;
      }
      // Search term
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const client = clients.find((c) => c.id === del.clientId);
        const lorry = lorries.find((l) => l.id === del.lorryId);
        const driver = drivers.find((drv) => drv.id === del.driverId);

        const matchClient = client?.name?.toLowerCase().includes(term);
        const matchChallan = del.challanNo?.toLowerCase().includes(term);
        const matchLorry = lorry?.vehicleNumber?.toLowerCase().includes(term);
        const matchDriver = driver?.name?.toLowerCase().includes(term);
        const matchCat = del.waterCategory?.toLowerCase().includes(term);

        if (!matchClient && !matchChallan && !matchLorry && !matchDriver && !matchCat) {
          return false;
        }
      }
      return true;
    });
  }, [monthFiltered, selectedClientFilter, selectedCategoryFilter, selectedStatusFilter, searchTerm, clients, lorries, drivers]);

  // Totals for current view
  const currentTotalLiters = filteredDeliveries.reduce((sum, d) => sum + (Number(d.volumeLiters) || 0), 0);
  const currentTotalValue = filteredDeliveries.reduce((sum, d) => sum + (Number(d.totalAmount) || 0), 0);

  return (
    <div className="app-content-scroll">
      {/* Overview & Quick Actions Banner */}
      <div className="glass-card" style={{ background: 'linear-gradient(135deg, #102142, #0d1830)' }}>
        <div className="card-header-row" style={{ marginBottom: 8 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="badge badge-primary">Client Water Intake</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {selectedMonth === 'all' ? 'All Months' : selectedMonth}
              </span>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 800, color: '#fff', marginTop: 4 }}>
              {formatCurrency(currentTotalValue)}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {filteredDeliveries.length} entries • {formatVolume(currentTotalLiters)} delivered
            </div>
          </div>

          <button className="btn-primary" onClick={onOpenDeliveryModal}>
            <Plus size={16} />
            <span>New Delivery</span>
          </button>
        </div>

        {/* Action Row */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
          <button
            className="btn-excel"
            style={{ fontSize: '0.74rem', padding: '6px 12px' }}
            onClick={onExportMasterExcel}
            title="Export master multi-sheet Excel workbook with a dedicated sheet for each client"
          >
            <FileSpreadsheet size={14} />
            <span>Export 30+ Clients Excel</span>
          </button>

          <button
            className="btn-outline"
            style={{
              fontSize: '0.74rem',
              padding: '6px 12px',
              borderColor: 'rgba(56, 189, 248, 0.4)',
              color: '#38bdf8',
              background: 'rgba(56, 189, 248, 0.08)'
            }}
            onClick={onOpenClientDirectory}
            title="Open Dynamic Client Details Management System"
          >
            <Building2 size={14} />
            <span>Manage Clients &amp; Custom Fields ({clients.length})</span>
          </button>

          <button
            className="btn-outline"
            style={{ fontSize: '0.74rem', padding: '6px 10px', background: 'rgba(2, 132, 199, 0.15)', color: '#38bdf8', borderColor: 'rgba(2, 132, 199, 0.3)' }}
            onClick={() => onOpenInvoiceModal()}
          >
            <Receipt size={14} />
            <span>Tax Invoice</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="filter-search-box">
        <Search size={16} color="var(--text-muted)" />
        <input
          type="text"
          className="search-input"
          placeholder="Search client, challan #, lorry reg, or driver..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem' }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Filter Dropdowns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
        <select
          className="form-select"
          style={{ padding: '6px 8px', fontSize: '0.74rem' }}
          value={selectedClientFilter}
          onChange={(e) => setSelectedClientFilter(e.target.value)}
        >
          <option value="all">All 32+ Clients ({clients.length})</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ padding: '6px 8px', fontSize: '0.74rem' }}
          value={selectedStatusFilter}
          onChange={(e) => setSelectedStatusFilter(e.target.value)}
        >
          <option value="all">All Payment Status</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Credit">Credit</option>
        </select>
      </div>

      {/* Daily Entries List */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            Showing {filteredDeliveries.length} daily deliveries
          </span>
          {selectedClientFilter !== 'all' && (
            <button
              className="btn-outline"
              style={{ padding: '3px 8px', fontSize: '0.68rem' }}
              onClick={() => {
                const client = clients.find((c) => c.id === selectedClientFilter);
                if (client) onExportSingleClient(client);
              }}
            >
              <ArrowDownToLine size={12} />
              <span>Export Client Sheet</span>
            </button>
          )}
        </div>

        {filteredDeliveries.length === 0 ? (
          <div
            className="glass-card"
            style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)' }}
          >
            <Droplets size={36} color="var(--primary-light)" style={{ opacity: 0.5, margin: '0 auto 8px' }} />
            <p style={{ fontWeight: 600, fontSize: '0.88rem', color: '#fff' }}>No deliveries match your filters</p>
            <p style={{ fontSize: '0.74rem', marginTop: 4 }}>Try clearing search or record a new delivery</p>
            <button className="btn-primary" style={{ marginTop: 12 }} onClick={onOpenDeliveryModal}>
              <Plus size={14} />
              <span>Record Daily Entry</span>
            </button>
          </div>
        ) : (
          filteredDeliveries.map((del) => {
            const client = clients.find((c) => c.id === del.clientId) || { name: 'Unknown Client', category: 'General' };
            const lorry = lorries.find((l) => l.id === del.lorryId) || { vehicleNumber: 'TN-38' };
            const driver = drivers.find((drv) => drv.id === del.driverId) || { name: 'Driver' };

            const isPaid = del.paymentStatus === 'Paid';

            return (
              <div key={del.id} className="transaction-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                {/* Top Row: Client Name, Challan, Amount */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div
                      className="tx-icon-box"
                      style={{
                        background: 'rgba(14, 165, 233, 0.12)',
                        color: '#38bdf8',
                        marginTop: 2
                      }}
                    >
                      <Droplets size={18} />
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>{client.name}</h4>
                        <span className="badge" style={{ background: 'rgba(255, 255, 255, 0.06)', color: 'var(--text-muted)', fontSize: '0.62rem' }}>
                          {client.category}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', gap: 8, marginTop: 2 }}>
                        <span>Challan: <strong style={{ color: '#cbd5e1' }}>{del.challanNo}</strong></span>
                        <span>•</span>
                        <span>{formatDate(del.date)} at {del.time || '08:00'}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 800, color: '#fff' }}>
                      {formatCurrency(del.totalAmount)}
                    </div>
                    <span className={`badge ${isPaid ? 'badge-success' : 'badge-warning'}`} style={{ marginTop: 2 }}>
                      {isPaid ? <CheckCircle size={10} /> : <Clock size={10} />}
                      {del.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Middle Row: Water Type and Volume Badge */}
                <div
                  style={{
                    background: 'rgba(0, 0, 0, 0.2)',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.74rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: '#38bdf8', fontWeight: 600 }}>{del.waterCategory}</span>
                  </div>
                  <div>
                    <span style={{ fontWeight: 700, color: '#fff', fontSize: '0.8rem' }}>
                      {formatVolume(del.volumeLiters)}
                    </span>
                    <span style={{ color: 'var(--text-muted)', marginLeft: 4 }}>
                      (@ ₹{del.ratePerLiter}/L)
                    </span>
                  </div>
                </div>

                {/* Bottom Row: Lorry, Driver, and Quick Excel action */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Truck size={12} color="#94a3b8" />
                      {lorry.vehicleNumber}
                    </span>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <User size={12} color="#94a3b8" />
                      {driver.name}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className="btn-outline"
                      style={{ padding: '3px 8px', fontSize: '0.66rem', border: 'none', background: 'rgba(2, 132, 199, 0.15)', color: '#38bdf8' }}
                      onClick={() => onOpenInvoiceModal(client.id)}
                      title={`View ${client.name}'s official Tax Invoice`}
                    >
                      <Receipt size={11} color="#38bdf8" />
                      <span>Invoice</span>
                    </button>

                    <button
                      className="btn-outline"
                      style={{ padding: '3px 8px', fontSize: '0.66rem', border: 'none', background: 'rgba(255, 255, 255, 0.05)' }}
                      onClick={() => onExportSingleClient(client)}
                      title={`Export ${client.name}'s dedicated Excel sheet`}
                    >
                      <FileSpreadsheet size={11} color="#10b981" />
                      <span>Excel</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
