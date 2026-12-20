import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ICON_MAP = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export default function Notification({ notifications, onDismiss }) {
  if (!notifications || notifications.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="false">
      {notifications.map((item) => {
        const type = item.type || 'info';
        const Icon = ICON_MAP[type] || Info;
        return (
          <div key={item.id} className={`toast ${type}`} role="status">
            <Icon size={19} className="toast-icon" aria-hidden="true" />
            <div className="toast-content">
              {item.title && <div className="toast-title">{item.title}</div>}
              <div className="toast-message">{item.message}</div>
            </div>
            <button
              type="button"
              className="toast-close"
              onClick={() => onDismiss(item.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
