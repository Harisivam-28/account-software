import React from 'react';
import { LayoutDashboard, Droplets, Truck, Wallet, FileSpreadsheet } from 'lucide-react';

export default function BottomNav({ activeTab, onTabChange, counts }) {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'water',
      label: 'Water Supply',
      icon: Droplets,
      badge: counts.deliveries > 0 ? counts.deliveries : null
    },
    {
      id: 'transport',
      label: 'Transport',
      icon: Truck,
      badge: counts.lorries || null
    },
    {
      id: 'payroll',
      label: 'Payroll',
      icon: Wallet,
      badge: counts.drivers || null
    },
    {
      id: 'excel',
      label: 'Excel Center',
      icon: FileSpreadsheet,
      badge: '32+'
    }
  ];

  return (
    <nav className="app-bottom-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            className={`nav-tab-btn ${isActive ? 'active' : ''}`}
            onClick={() => onTabChange(item.id)}
            aria-label={item.label}
          >
            <div className="nav-icon-wrapper" style={{ position: 'relative' }}>
              <Icon size={20} />
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </div>
            <span className="nav-tab-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
