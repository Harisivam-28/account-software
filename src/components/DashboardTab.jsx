import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Droplets,
  Truck,
  Users,
  Fuel,
  Wrench,
  DollarSign,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Building2
} from 'lucide-react';
import { formatCurrency, formatVolume, formatDate } from '../utils/formatters';

export default function DashboardTab({
  deliveries,
  fuelExpenses,
  maintenanceExpenses,
  payrollRecords,
  clients,
  lorries,
  drivers,
  selectedMonth,
  onOpenDeliveryModal,
  onOpenFuelModal,
  onOpenPayrollModal,
  onExportPnLExcel,
  onNavigateTab
}) {
  // Filter records by selectedMonth
  const filterByMonth = (items, dateKey = 'date') => {
    if (!selectedMonth || selectedMonth === 'all') return items;
    return items.filter((item) => {
      const val = item[dateKey] || item.month;
      return val && val.startsWith(selectedMonth);
    });
  };

  const filteredDeliveries = filterByMonth(deliveries, 'date');
  const filteredFuel = filterByMonth(fuelExpenses, 'date');
  const filteredMnt = filterByMonth(maintenanceExpenses, 'date');
  const filteredPayroll = filterByMonth(payrollRecords, 'month');

  // ---------------------------------------------------------
  // 1. INTAKE (Revenue from Water Supply)
  // ---------------------------------------------------------
  const totalRevenue = filteredDeliveries.reduce((sum, d) => sum + (Number(d.totalAmount) || 0), 0);
  const collectedRevenue = filteredDeliveries
    .filter((d) => d.paymentStatus === 'Paid')
    .reduce((sum, d) => sum + (Number(d.totalAmount) || 0), 0);
  const pendingReceivables = totalRevenue - collectedRevenue;
  const totalVolumeLiters = filteredDeliveries.reduce((sum, d) => sum + (Number(d.volumeLiters) || 0), 0);
  const deliveriesCount = filteredDeliveries.length;

  // ---------------------------------------------------------
  // 2. OUTTAKE (Operational Expenses)
  // ---------------------------------------------------------
  const totalFuelCost = filteredFuel.reduce((sum, f) => sum + (Number(f.totalCost) || 0), 0);
  const totalFuelLiters = filteredFuel.reduce((sum, f) => sum + (Number(f.liters) || 0), 0);

  const totalMntCost = filteredMnt.reduce((sum, m) => sum + (Number(m.cost) || 0), 0);

  const totalPayrollCost = filteredPayroll.reduce(
    (sum, p) => sum + (Number(p.amountPaid || p.netPayable) || 0),
    0
  );

  const totalExpenses = totalFuelCost + totalMntCost + totalPayrollCost;

  // ---------------------------------------------------------
  // 3. NET PROFIT / LOSS
  // ---------------------------------------------------------
  const netProfit = totalRevenue - totalExpenses;
  const isProfitable = netProfit >= 0;
  const profitMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : 0;

  // Percentages of outtake
  const fuelPct = totalExpenses > 0 ? Math.round((totalFuelCost / totalExpenses) * 100) : 0;
  const mntPct = totalExpenses > 0 ? Math.round((totalMntCost / totalExpenses) * 100) : 0;
  const payrollPct = totalExpenses > 0 ? Math.round((totalPayrollCost / totalExpenses) * 100) : 0;

  // Top Clients by Revenue
  const clientRevenueMap = {};
  filteredDeliveries.forEach((d) => {
    if (!clientRevenueMap[d.clientId]) {
      clientRevenueMap[d.clientId] = { liters: 0, amount: 0 };
    }
    clientRevenueMap[d.clientId].liters += Number(d.volumeLiters) || 0;
    clientRevenueMap[d.clientId].amount += Number(d.totalAmount) || 0;
  });

  const topClients = Object.entries(clientRevenueMap)
    .map(([clientId, data]) => {
      const client = clients.find((c) => c.id === clientId) || { name: clientId };
      return { client, ...data };
    })
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // Month label
  const monthName =
    selectedMonth === '2026-10'
      ? 'October 2026'
      : selectedMonth === '2026-09'
      ? 'September 2026'
      : 'All Time Combined';

  return (
    <div className="app-content-scroll">
      {/* P&L Executive Banner */}
      <div className={`pnl-banner-card ${isProfitable ? 'profit' : 'loss'}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span className={`badge ${isProfitable ? 'badge-success' : 'badge-danger'}`}>
                {isProfitable ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {isProfitable ? `Net Profit +${profitMargin}%` : `Net Deficit ${profitMargin}%`}
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {monthName}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Monthly Net Financial Position
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.9rem',
                fontWeight: 800,
                color: isProfitable ? '#34d399' : '#fb7185',
                lineHeight: 1.1,
                marginTop: 2
              }}
            >
              {isProfitable ? '+' : ''}
              {formatCurrency(netProfit)}
            </div>
          </div>

          <button
            className="btn-excel"
            style={{ padding: '6px 12px', fontSize: '0.74rem' }}
            onClick={() =>
              onExportPnLExcel({
                revenue: totalRevenue,
                collectedRevenue,
                pendingReceivables,
                totalLiters: totalVolumeLiters,
                deliveriesCount,
                fuelExpense: totalFuelCost,
                totalFuelLiters,
                maintenanceExpense: totalMntCost,
                payrollExpense: totalPayrollCost,
                totalExpenses,
                netProfit,
                profitMargin
              })
            }
            title="Download Monthly P&L Statement Excel"
          >
            <FileSpreadsheet size={14} />
            <span>P&L Excel</span>
          </button>
        </div>

        {/* Intake vs Outtake Split */}
        <div className="pnl-banner-grid">
          <div style={{ borderRight: '1px solid var(--border-subtle)', paddingRight: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#38bdf8', marginBottom: 2 }}>
              <ArrowUpRight size={14} />
              <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Intake (Revenue)
              </span>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>
              {formatCurrency(totalRevenue)}
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              {deliveriesCount} trips • {formatVolume(totalVolumeLiters)}
            </div>
          </div>

          <div style={{ paddingLeft: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#fb7185', marginBottom: 2 }}>
              <ArrowDownRight size={14} />
              <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Outtake (Expenses)
              </span>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>
              {formatCurrency(totalExpenses)}
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              Fuel + Maintenance + Payroll
            </div>
          </div>
        </div>
      </div>

      {/* Operational KPI Grid */}
      <div className="kpi-grid">
        <div className="kpi-card" style={{ '--kpi-color': '#0ea5e9' }}>
          <div className="kpi-icon-box">
            <Droplets size={18} />
          </div>
          <div className="kpi-label">Water Supplied</div>
          <div className="kpi-value">{formatVolume(totalVolumeLiters)}</div>
          <div className="kpi-subtext">
            <span>{deliveriesCount} total deliveries</span>
          </div>
        </div>

        <div className="kpi-card" style={{ '--kpi-color': '#f59e0b' }}>
          <div className="kpi-icon-box">
            <Fuel size={18} />
          </div>
          <div className="kpi-label">Fleet Fuel Burn</div>
          <div className="kpi-value">{formatCurrency(totalFuelCost)}</div>
          <div className="kpi-subtext">
            <span>{totalFuelLiters.toFixed(1)} L Diesel</span>
          </div>
        </div>

        <div className="kpi-card" style={{ '--kpi-color': '#ec4899' }}>
          <div className="kpi-icon-box">
            <Wrench size={18} />
          </div>
          <div className="kpi-label">Lorry Repairs</div>
          <div className="kpi-value">{formatCurrency(totalMntCost)}</div>
          <div className="kpi-subtext">
            <span>{filteredMnt.length} service logs</span>
          </div>
        </div>

        <div className="kpi-card" style={{ '--kpi-color': '#8b5cf6' }}>
          <div className="kpi-icon-box">
            <Users size={18} />
          </div>
          <div className="kpi-label">Driver Payroll</div>
          <div className="kpi-value">{formatCurrency(totalPayrollCost)}</div>
          <div className="kpi-subtext">
            <span>{filteredPayroll.length} drivers disbursed</span>
          </div>
        </div>
      </div>

      {/* Outtake Category Distribution Breakdown */}
      <div className="glass-card">
        <div className="card-header-row">
          <div className="card-title">
            <DollarSign size={16} color="#38bdf8" />
            <span>Outtake Distribution (Operational Costs)</span>
          </div>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            Total: {formatCurrency(totalExpenses)}
          </span>
        </div>

        {/* Visual Multi-Segment Bar */}
        <div
          style={{
            height: 12,
            borderRadius: 'var(--radius-full)',
            background: 'rgba(255, 255, 255, 0.05)',
            overflow: 'hidden',
            display: 'flex',
            marginBottom: 14
          }}
        >
          <div
            style={{
              width: `${fuelPct}%`,
              background: '#f59e0b',
              transition: 'width 0.3s ease'
            }}
            title={`Fuel: ${fuelPct}%`}
          />
          <div
            style={{
              width: `${mntPct}%`,
              background: '#ec4899',
              transition: 'width 0.3s ease'
            }}
            title={`Maintenance: ${mntPct}%`}
          />
          <div
            style={{
              width: `${payrollPct}%`,
              background: '#8b5cf6',
              transition: 'width 0.3s ease'
            }}
            title={`Payroll: ${payrollPct}%`}
          />
        </div>

        {/* Breakdown Legend items */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          <div
            style={{
              background: 'rgba(245, 158, 11, 0.08)',
              padding: '10px 8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(245, 158, 11, 0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#fbbf24', fontSize: '0.7rem' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b' }} />
              <span>Fuel ({fuelPct}%)</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#fff', marginTop: 4 }}>
              {formatCurrency(totalFuelCost)}
            </div>
          </div>

          <div
            style={{
              background: 'rgba(236, 72, 153, 0.08)',
              padding: '10px 8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(236, 72, 153, 0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#f472b6', fontSize: '0.7rem' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ec4899' }} />
              <span>Repairs ({mntPct}%)</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#fff', marginTop: 4 }}>
              {formatCurrency(totalMntCost)}
            </div>
          </div>

          <div
            style={{
              background: 'rgba(139, 92, 246, 0.08)',
              padding: '10px 8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(139, 92, 246, 0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#c084fc', fontSize: '0.7rem' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#8b5cf6' }} />
              <span>Payroll ({payrollPct}%)</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#fff', marginTop: 4 }}>
              {formatCurrency(totalPayrollCost)}
            </div>
          </div>
        </div>
      </div>

      {/* Receivables & Cash Flow Health */}
      <div className="glass-card">
        <div className="card-header-row">
          <div className="card-title">
            <CheckCircle2 size={16} color="#10b981" />
            <span>Cash Collection & Pending Receivables</span>
          </div>
          <span className="badge badge-primary">
            {totalRevenue > 0 ? ((collectedRevenue / totalRevenue) * 100).toFixed(0) : 0}% Realized
          </span>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-muted)' }}>Collected from Clients</span>
              <span style={{ color: '#34d399', fontWeight: 600 }}>{formatCurrency(collectedRevenue)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Pending Month-End Collection</span>
              <span style={{ color: '#fbbf24', fontWeight: 600 }}>{formatCurrency(pendingReceivables)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top 5 Client Intake Contributors */}
      <div className="glass-card">
        <div className="card-header-row">
          <div className="card-title">
            <Building2 size={16} color="#38bdf8" />
            <span>Top Client Accounts (Intake Volume)</span>
          </div>
          <button
            className="btn-outline"
            style={{ padding: '4px 8px', fontSize: '0.72rem' }}
            onClick={() => onNavigateTab('water')}
          >
            View All 32+ Clients
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {topClients.map((item, idx) => {
            const pctOfMax = totalRevenue > 0 ? (item.amount / totalRevenue) * 100 : 0;
            return (
              <div
                key={item.client.id || idx}
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        color: 'var(--text-dim)',
                        width: 16
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fff' }}>
                      {item.client.name}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#38bdf8' }}>
                    {formatCurrency(item.amount)}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  <span>{formatVolume(item.liters)} supplied</span>
                  <span>{pctOfMax.toFixed(1)}% of total revenue</span>
                </div>

                <div
                  style={{
                    height: 4,
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: 2,
                    marginTop: 4,
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${pctOfMax * 3}%`,
                      maxWidth: '100%',
                      background: 'linear-gradient(90deg, #0284c7, #38bdf8)'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Action Buttons Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 4 }}>
        <button
          className="btn-primary"
          style={{ padding: '10px 8px', fontSize: '0.74rem', flexDirection: 'column', gap: 4 }}
          onClick={onOpenDeliveryModal}
        >
          <Droplets size={16} />
          <span>+ Add Supply</span>
        </button>

        <button
          className="btn-outline"
          style={{ padding: '10px 8px', fontSize: '0.74rem', flexDirection: 'column', gap: 4 }}
          onClick={onOpenFuelModal}
        >
          <Fuel size={16} />
          <span>+ Fuel Log</span>
        </button>

        <button
          className="btn-outline"
          style={{ padding: '10px 8px', fontSize: '0.74rem', flexDirection: 'column', gap: 4 }}
          onClick={onOpenPayrollModal}
        >
          <Users size={16} />
          <span>+ Salary Payout</span>
        </button>
      </div>
    </div>
  );
}
