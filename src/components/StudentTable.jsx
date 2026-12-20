import React from 'react';
import { Pencil, Trash2, SearchX, UserPlus, RotateCcw } from 'lucide-react';
import {
  formatYearLabel,
  getAvatarGradient,
  getInitials,
} from '../utils/constants';

export default function StudentTable({
  students,
  totalCount,
  hasActiveFilters,
  onEdit,
  onDelete,
  onClearFilters,
  onAddStudent,
}) {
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
            ? 'No student records match your current search term or department filter. Try adjusting or clearing the filters.'
            : 'Get started by registering your first student in StudentHub. All records are automatically saved in LocalStorage.'}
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
