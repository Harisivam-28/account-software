import React, { useState } from 'react';
import { Smartphone, Monitor, Tablet, Droplets, Sun, Moon } from 'lucide-react';

export default function DeviceFrame({
  children,
  activeTab,
  currentMonth,
  onMonthChange,
  onExportAllExcel,
  theme = 'light',
  onToggleTheme
}) {
  const [deviceMode, setDeviceMode] = useState('iphone'); // 'iphone' | 'android' | 'fullscreen'
  const [currentTime] = useState(() => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  });

  return (
    <div className="app-viewport-container">
      {/* Top Viewport Control Bar */}
      <header className="view-mode-bar">
        <div className="brand-badge">
          <div className="brand-icon-box">
            <Droplets size={18} color="#fff" />
          </div>
          <div>
            <span style={{ fontWeight: 800, color: 'var(--primary)' }}>Sri Ganapathy</span>{' '}
            <span style={{ color: 'var(--text-main)' }}>Water</span>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block', fontWeight: 500 }}>
              Sulur, Coimbatore • GSTIN: 33BHYPB1144G1ZJ
            </span>
          </div>
        </div>

        {/* Right Controls: Theme Switcher & Device Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {onToggleTheme && (
            <button
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              {theme === 'light' ? (
                <>
                  <Moon size={14} color="#64748b" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun size={14} color="#f59e0b" />
                  <span>Light Mode</span>
                </>
              )}
            </button>
          )}

          {/* Device Switcher Toggle */}
          <div className="device-switcher-group">
            <button
              className={`device-btn ${deviceMode === 'iphone' ? 'active' : ''}`}
              onClick={() => setDeviceMode('iphone')}
              title="iOS iPhone 16 Pro View"
            >
              <Smartphone size={14} />
              <span>iPhone</span>
            </button>
            <button
              className={`device-btn ${deviceMode === 'android' ? 'active' : ''}`}
              onClick={() => setDeviceMode('android')}
              title="Google Pixel 8 Android View"
            >
              <Tablet size={14} />
              <span>Android</span>
            </button>
            <button
              className={`device-btn ${deviceMode === 'fullscreen' ? 'active' : ''}`}
              onClick={() => setDeviceMode('fullscreen')}
              title="Fullscreen Responsive View"
            >
              <Monitor size={14} />
              <span>Full View</span>
            </button>
          </div>
        </div>
      </header>

      {/* Device Shell Wrapper */}
      <main className={`device-wrapper ${deviceMode}`}>
        {/* iOS Dynamic Island & Status Bar */}
        {deviceMode === 'iphone' && (
          <div className="ios-status-bar">
            <span>{currentTime}</span>
            <div className="dynamic-island">
              <div className="island-sensor"></div>
              <Droplets size={12} color="#38bdf8" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>5G</span>
              <div style={{ width: 20, height: 10, border: '1px solid var(--text-muted)', borderRadius: 3, padding: 1 }}>
                <div style={{ width: '80%', height: '100%', background: '#10b981', borderRadius: 1 }}></div>
              </div>
            </div>
          </div>
        )}

        {/* Android Punch Hole & Status Bar */}
        {deviceMode === 'android' && (
          <div className="android-status-bar">
            <span>{currentTime}</span>
            <div className="android-camera-hole"></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>LTE</span>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-main)' }}>88%</span>
            </div>
          </div>
        )}

        {/* Application Core Content Container */}
        <div className="mobile-app-screen">
          {children}
        </div>

        {/* iOS Home Indicator */}
        {deviceMode === 'iphone' && <div className="ios-home-indicator"></div>}
      </main>
    </div>
  );
}
