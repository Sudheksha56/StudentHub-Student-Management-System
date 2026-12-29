import React from 'react';
import {
  Eye,
  Pencil,
  Trash2,
  SearchX,
  UserPlus,
  RotateCcw,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  formatYearLabel,
  getAvatarGradient,
  getInitials,
} from '../utils/constants';

export default function StudentTable({
  students,
  totalCount,
  hasActiveFilters,
  isLoading = false,
  error = null,
  onRetry,
  onView,
  onEdit,
  onDelete,
  onClearFilters,
  onAddStudent,
}) {
  if (isLoading) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <Loader2 size={26} className="spin" />
        </div>
        <h4>Loading student records...</h4>
        <p>Fetching the latest records from the MySQL database.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <div className="empty-icon error" aria-hidden="true">
          <AlertCircle size={26} />
        </div>
        <h4>Unable to load student records</h4>
        <p>{error}</p>
        {onRetry && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onRetry}
          >
            <RefreshCw size={15} />
            <span>Retry Connection</span>
          </button>
        )}
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          {hasActiveFilters ? <SearchX size={26} /> : <UserPlus size={26} />}
        </div>
        <h4>
          {hasActiveFilters
            ? 'No matching students found'
            : 'No student records yet'}
        </h4>
        <p>
          {hasActiveFilters
            ? 'No student records match your current search or filter criteria. Try adjusting or clearing the filters.'
            : 'Get started by registering your first student in StudentHub. Records are saved directly to MySQL.'}
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClearFilters}
          >
            <RotateCcw size={15} />
            <span>Clear Search Filters</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onAddStudent}
          >
            <UserPlus size={15} />
            <span>Register First Student</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="table-scroll">
        <table className="student-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Register No.</th>
              <th>Email</th>
              <th>Department</th>
              <th>Academic Year</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const isActive = student.status === 'Active';
              return (
                <tr key={student.id}>
                  <td>
                    <div className="student-cell">
                      <div
                        className="student-avatar"
                        style={{ background: getAvatarGradient(student.id) }}
                        aria-hidden="true"
                      >
                        {getInitials(student.name)}
                      </div>
                      <div>
                        <div className="student-name">{student.name}</div>
                        <div className="student-phone-sub">{student.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="reg-badge">{student.registerNumber}</span>
                  </td>
                  <td>
                    <span className="email-text">{student.email}</span>
                  </td>
                  <td>
                    <div className="dept-text">{student.department}</div>
                  </td>
                  <td>
                    <span className="year-pill">
                      {formatYearLabel(student.year)}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${isActive ? 'active' : 'inactive'}`}
                    >
                      {student.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-group">
                      {onView && (
                        <button
                          type="button"
                          className="action-btn view"
                          onClick={() => onView(student)}
                          title={`View details for ${student.name}`}
                          aria-label={`View details for ${student.name}`}
                        >
                          <Eye size={15} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="action-btn edit"
                        onClick={() => onEdit(student)}
                        title={`Edit ${student.name}`}
                        aria-label={`Edit ${student.name}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="action-btn delete"
                        onClick={() => onDelete(student)}
                        title={`Delete ${student.name}`}
                        aria-label={`Delete ${student.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>
          Displaying <strong>{students.length}</strong> of{' '}
          <strong>{totalCount}</strong> total{' '}
          {totalCount === 1 ? 'student' : 'students'}
        </span>
        <span>
          Active:{' '}
          <strong>
            {students.filter((student) => student.status === 'Active').length}
          </strong>{' '}
          in current view
        </span>
      </div>
    </>
  );
}
