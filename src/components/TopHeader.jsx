import React, { useState } from 'react';
import {
  Calendar,
  Download,
  RefreshCw,
  FileSpreadsheet,
  MoreVertical,
  Upload,
  FileText,
  Building2,
  Receipt,
  Sun,
  Moon
} from 'lucide-react';
import { COMPANY_PROFILE } from '../constants/companyProfile';

export default function TopHeader({
  activeTab,
  currentMonth,
  onMonthChange,
  onExportMasterExcel,
  onResetData,
  onBackupData,
  onImportData,
  onOpenCompanyProfile,
  onOpenInvoiceModal,
  onOpenClientDirectory,
  theme = 'light',
  onToggleTheme
}) {
  const [showMenu, setShowMenu] = useState(false);

  const tabTitles = {
    dashboard: { title: 'Executive Overview', subtitle: `${COMPANY_PROFILE.shortName} • P&L & Cash Flow` },
    water: { title: 'Client Water Supply', subtitle: '32+ Accounts • Daily Loads & Routing' },
    transport: { title: 'Transport Expenses', subtitle: 'Lorry Diesel & Maintenance Overhauls' },
    payroll: { title: 'Driver Payroll', subtitle: 'Salaries, Trip Bata & Vouchers' },
    excel: { title: 'Month-End Excel Center', subtitle: 'Individual Client Worksheets' }
  };

  const currentInfo = tabTitles[activeTab] || tabTitles.dashboard;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportData(file);
      setShowMenu(false);
    }
  };

  return (
    <header className="app-top-header">
      <div className="header-left">
        <div className="header-title-box">
          <h1>{currentInfo.title}</h1>
          <p>{currentInfo.subtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        {/* Month Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Calendar size={13} color="#94a3b8" />
          <select
            className="month-picker-select"
            value={currentMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            aria-label="Select accounting month"
          >
            <option value="2026-10">Oct 2026</option>
            <option value="2026-09">Sep 2026</option>
            <option value="all">All Months</option>
          </select>
        </div>

        {/* View Official Invoice button */}
        <button
          className="btn-primary"
          style={{
            padding: '6px 10px',
            fontSize: '0.72rem',
            background: 'linear-gradient(135deg, #0284c7, #02507d)'
          }}
          onClick={onOpenInvoiceModal}
          title="Open Official Sri Ganapathy Water Suppliers Tax Invoice"
        >
          <Receipt size={13} />
          <span>Invoice</span>
        </button>

        {/* Master Excel Quick Export */}
        <button
          className="btn-excel"
          style={{ padding: '6px 10px', fontSize: '0.72rem' }}
          onClick={onExportMasterExcel}
          title="Export 32+ Clients Excel Workbook"
        >
          <FileSpreadsheet size={13} />
          <span className="hide-on-tiny">Excel</span>
        </button>

        {/* Quick Theme Toggle */}
        {onToggleTheme && (
          <button
            className="icon-btn-ghost"
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-label="Toggle light or dark theme"
          >
            {theme === 'light' ? <Moon size={15} color="#64748b" /> : <Sun size={15} color="#f59e0b" />}
          </button>
        )}

        {/* Overflow Menu */}
        <div style={{ position: 'relative' }}>
          <button
            className="icon-btn-ghost"
            onClick={() => setShowMenu(!showMenu)}
            aria-label="More settings"
          >
            <MoreVertical size={16} />
          </button>

          {showMenu && (
            <div
              style={{
                position: 'absolute',
                top: '110%',
                right: 0,
                width: 230,
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                padding: '6px',
                zIndex: 60
              }}
            >
              {onToggleTheme && (
                <button
                  className="btn-outline"
                  style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '8px 10px' }}
                  onClick={() => {
                    onToggleTheme();
                    setShowMenu(false);
                  }}
                >
                  {theme === 'light' ? <Moon size={14} color="#64748b" /> : <Sun size={14} color="#f59e0b" />}
                  <span>{theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}</span>
                </button>
              )}

              <button
                className="btn-outline"
                style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '8px 10px' }}
                onClick={() => {
                  if (onOpenClientDirectory) onOpenClientDirectory();
                  setShowMenu(false);
                }}
              >
                <Building2 size={14} color="var(--primary)" />
                <span>Client Directory &amp; Custom Details</span>
              </button>

              <button
                className="btn-outline"
                style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '8px 10px' }}
                onClick={() => {
                  onOpenCompanyProfile();
                  setShowMenu(false);
                }}
              >
                <Building2 size={14} color="#a78bfa" />
                <span>Company Profile &amp; Bank</span>
              </button>

              <button
                className="btn-outline"
                style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '8px 10px' }}
                onClick={() => {
                  onOpenInvoiceModal();
                  setShowMenu(false);
                }}
              >
                <Receipt size={14} color="#34d399" />
                <span>Official Tax Invoice Slip</span>
              </button>

              <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />

              <button
                className="btn-outline"
                style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '8px 10px' }}
                onClick={() => {
                  onBackupData();
                  setShowMenu(false);
                }}
              >
                <Download size={14} />
                <span>Backup Data (JSON)</span>
              </button>

              <label
                className="btn-outline"
                style={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  border: 'none',
                  padding: '8px 10px',
                  cursor: 'pointer'
                }}
              >
                <Upload size={14} />
                <span>Restore Backup</span>
                <input
                  type="file"
                  accept=".json"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </label>

              <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />

              <button
                className="btn-outline"
                style={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  border: 'none',
                  padding: '8px 10px',
                  color: '#fb7185'
                }}
                onClick={() => {
                  if (window.confirm('Reset all accounting data back to initial sample dataset?')) {
                    onResetData();
                  }
                  setShowMenu(false);
                }}
              >
                <RefreshCw size={14} />
                <span>Reset Demo Data</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
