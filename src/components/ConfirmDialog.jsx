import React, { useEffect } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  title = 'Confirm Action',
  message,
  targetLabel,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <div
        className="modal-card confirm-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="confirm-body">
          <div
            className={`confirm-icon-wrap ${variant === 'warning' ? 'warning' : ''}`}
            aria-hidden="true"
          >
            {variant === 'warning' ? (
              <AlertTriangle size={26} />
            ) : (
              <Trash2 size={24} />
            )}
          </div>
          <h3 id="confirm-dialog-title" className="confirm-title">
            {title}
          </h3>
          <p className="confirm-message">{message}</p>
          {targetLabel && <div className="confirm-target">{targetLabel}</div>}
        </div>

        <div className="confirm-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {cancelText}
          </button>
          <button
            type="button"
            className={`btn ${variant === 'warning' ? 'btn-primary' : 'btn-danger'}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
