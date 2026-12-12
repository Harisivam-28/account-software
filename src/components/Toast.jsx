import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast">
          {toast.type === 'success' && <CheckCircle2 size={16} color="#34d399" />}
          {toast.type === 'error' && <AlertCircle size={16} color="#fb7185" />}
          {toast.type === 'info' && <Info size={16} color="#38bdf8" />}
          <div style={{ flex: 1, fontSize: '0.78rem' }}>{toast.message}</div>
          <button
            onClick={() => onDismiss(toast.id)}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 2 }}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
