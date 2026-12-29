import React, { useEffect } from 'react';
import {
  X,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Building2,
  CalendarDays,
  Hash,
  Clock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  formatYearLabel,
  getAvatarGradient,
  getInitials,
} from '../utils/constants';

function formatTimestamp(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function StudentDetailsModal({
  isOpen,
  student,
  isLoading,
  error,
  onClose,
  onEdit,
  onDelete,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isActive = student && student.status === 'Active';

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-details-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card details-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3 id="student-details-modal-title" className="modal-title">
              Student Details
            </h3>
            <p className="modal-subtitle">
              Live record loaded from MySQL via GET /api/students/:id
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close student details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {isLoading ? (
            <div className="state-box">
              <Loader2 size={28} className="spin" />
              <p>Loading student record from database...</p>
            </div>
          ) : error ? (
            <div className="state-box error">
              <AlertCircle size={28} />
              <p>{error}</p>
            </div>
          ) : student ? (
            <>
              <div className="details-hero">
                <div
                  className="details-avatar"
                  style={{ background: getAvatarGradient(student.id) }}
                  aria-hidden="true"
                >
                  {getInitials(student.name)}
                </div>
                <div className="details-hero-copy">
                  <h4>{student.name}</h4>
                  <div className="details-badges">
                    <span className="reg-badge">{student.registerNumber}</span>
                    <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
                      {student.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="details-grid">
                <div className="details-item">
                  <span className="details-label">
                    <Hash size={14} /> Student ID
                  </span>
                  <span className="details-value">#{student.id}</span>
                </div>

                <div className="details-item">
                  <span className="details-label">
                    <CalendarDays size={14} /> Academic Year
                  </span>
                  <span className="details-value">
                    {formatYearLabel(student.year)}
                  </span>
                </div>

                <div className="details-item full-width">
                  <span className="details-label">
                    <Building2 size={14} /> Department
                  </span>
                  <span className="details-value">{student.department}</span>
                </div>

                <div className="details-item">
                  <span className="details-label">
                    <Mail size={14} /> Email Address
                  </span>
                  <span className="details-value">{student.email}</span>
                </div>

                <div className="details-item">
                  <span className="details-label">
                    <Phone size={14} /> Phone Number
                  </span>
                  <span className="details-value">{student.phone}</span>
                </div>

                <div className="details-item">
                  <span className="details-label">
                    <Clock size={14} /> Created At
                  </span>
                  <span className="details-value muted">
                    {formatTimestamp(student.createdAt)}
                  </span>
                </div>

                <div className="details-item">
                  <span className="details-label">
                    <Clock size={14} /> Last Updated
                  </span>
                  <span className="details-value muted">
                    {formatTimestamp(student.updatedAt)}
                  </span>
                </div>
              </div>
            </>
          ) : null}
        </div>

        <div className="confirm-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {student && !isLoading && !error && (
            <>
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => onDelete(student)}
              >
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onEdit(student)}
              >
                <Pencil size={15} />
                <span>Edit Student</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
