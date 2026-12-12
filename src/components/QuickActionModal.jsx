import React, { useState } from 'react';
import { Plus, Droplets, Fuel, Wrench, Wallet } from 'lucide-react';

export default function QuickActionModal({
  onOpenDelivery,
  onOpenFuel,
  onOpenMaintenance,
  onOpenPayroll
}) {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(!isOpen);

  const handleAction = (callback) => {
    setIsOpen(false);
    callback();
  };

  return (
    <>
      {/* Speed Dial Menu items */}
      {isOpen && (
        <div className="speed-dial-menu">
          <div className="speed-dial-item">
            <span className="speed-dial-label">Water Supply Delivery</span>
            <button
              className="speed-dial-icon-btn"
              style={{ background: 'linear-gradient(135deg, #0284c7, #0ea5e9)' }}
              onClick={() => handleAction(onOpenDelivery)}
            >
              <Droplets size={20} />
            </button>
          </div>

          <div className="speed-dial-item">
            <span className="speed-dial-label">Diesel Fuel Entry</span>
            <button
              className="speed-dial-icon-btn"
              style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)' }}
              onClick={() => handleAction(onOpenFuel)}
            >
              <Fuel size={20} />
            </button>
          </div>

          <div className="speed-dial-item">
            <span className="speed-dial-label">Lorry Maintenance</span>
            <button
              className="speed-dial-icon-btn"
              style={{ background: 'linear-gradient(135deg, #db2777, #ec4899)' }}
              onClick={() => handleAction(onOpenMaintenance)}
            >
              <Wrench size={20} />
            </button>
          </div>

          <div className="speed-dial-item">
            <span className="speed-dial-label">Salary Payout</span>
            <button
              className="speed-dial-icon-btn"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)' }}
              onClick={() => handleAction(onOpenPayroll)}
            >
              <Wallet size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Floating Action Button (+) */}
      <button
        className={`fab-btn ${isOpen ? 'open' : ''}`}
        onClick={toggle}
        aria-label="Quick Action Menu"
      >
        <Plus size={24} />
      </button>
    </>
  );
}
