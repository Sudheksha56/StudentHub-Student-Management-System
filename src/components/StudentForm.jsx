import React, { useEffect, useState } from 'react';
import {
  User,
  Hash,
  Mail,
  Phone,
  Building2,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Save,
  UserPlus,
  Info,
  Loader2,
} from 'lucide-react';
import { ACADEMIC_YEARS, DEPARTMENTS } from '../utils/constants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\d{10}$/;

const EMPTY_FORM = {
  name: '',
  registerNumber: '',
  email: '',
  phone: '',
  department: '',
  year: '',
  status: 'Active',
};

export default function StudentForm({
  initialStudent = null,
  existingStudents = [],
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = '',
  serverErrors = [],
}) {
  const isEditing = Boolean(initialStudent);

  const [formData, setFormData] = useState(() =>
    initialStudent
      ? {
          name: initialStudent.name || '',
          registerNumber: initialStudent.registerNumber || '',
          email: initialStudent.email || '',
          phone: initialStudent.phone || '',
          department: initialStudent.department || '',
          year: String(initialStudent.year || ''),
          status: initialStudent.status || 'Active',
        }
      : { ...EMPTY_FORM }
  );

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (initialStudent) {
      setFormData({
        name: initialStudent.name || '',
        registerNumber: initialStudent.registerNumber || '',
        email: initialStudent.email || '',
        phone: initialStudent.phone || '',
        department: initialStudent.department || '',
        year: String(initialStudent.year || ''),
        status: initialStudent.status || 'Active',
      });
    } else {
      setFormData({ ...EMPTY_FORM });
    }
    setErrors({});
    setTouched({});
  }, [initialStudent]);

  const validateField = (field, values) => {
    const rawValue = String(values[field] ?? '');
    const value = rawValue.trim();

    switch (field) {
      case 'name':
        if (!value) return 'Student name is required.';
        if (value.length < 2) return 'Name must be at least 2 characters long.';
        return '';

      case 'registerNumber': {
        if (!value) return 'Register number is required.';
        if (value.length < 3)
          return 'Register number must be at least 3 characters.';
        const normalized = value.toLowerCase();
        const duplicate = existingStudents.some(
          (student) =>
            student.registerNumber.trim().toLowerCase() === normalized &&
            (!isEditing || student.id !== initialStudent.id)
        );
        if (duplicate) {
          return 'This register number is already registered.';
        }
        return '';
      }

      case 'email': {
        if (!value) return 'Email address is required.';
        if (!EMAIL_REGEX.test(value))
          return 'Please enter a valid email address (e.g., arun@example.com).';
        const normalizedEmail = value.toLowerCase();
        const duplicateEmail = existingStudents.some(
          (student) =>
            student.email.trim().toLowerCase() === normalizedEmail &&
            (!isEditing || student.id !== initialStudent.id)
        );
        if (duplicateEmail) {
          return 'This email address is already registered.';
        }
        return '';
      }

      case 'phone':
        if (!value) return 'Phone number is required.';
        if (!PHONE_REGEX.test(value))
          return 'Phone number must be exactly 10 digits.';
        return '';

      case 'department':
        if (!value) return 'Please select a department.';
        return '';

      case 'year':
        if (!value) return 'Please select an academic year.';
        return '';

      default:
        return '';
    }
  };

  const validateAll = (values) => {
    const fields = [
      'name',
      'registerNumber',
      'email',
      'phone',
      'department',
      'year',
    ];
    const nextErrors = {};
    fields.forEach((field) => {
      const message = validateField(field, values);
      if (message) nextErrors[field] = message;
    });
    return nextErrors;
  };

  const handleChange = (field, value) => {
    // Only allow numeric digits (up to 10) for phone for cleaner UX, still validated strictly
    const processedValue =
      field === 'phone' ? value.replace(/[^\d]/g, '').slice(0, 10) : value;

    const updated = { ...formData, [field]: processedValue };
    setFormData(updated);

    if (touched[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateField(field, updated),
      }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, formData),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateAll(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setTouched({
        name: true,
        registerNumber: true,
        email: true,
        phone: true,
        department: true,
        year: true,
      });
      return;
    }

    const cleanedStudent = {
      name: formData.name.trim(),
      registerNumber: formData.registerNumber.trim().toUpperCase(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      department: formData.department,
      year: String(formData.year),
      status: formData.status,
    };

    onSubmit(cleanedStudent);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-id-banner">
        <Info size={16} style={{ flexShrink: 0 }} />
        <span>
          {isEditing
            ? `Editing Student ID #${initialStudent.id} — changes are saved directly to MySQL.`
            : 'A unique Student ID will be assigned automatically by MySQL upon registration.'}
        </span>
      </div>

      {serverError && (
        <div className="form-server-error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>{serverError}</strong>
            {serverErrors.length > 1 && (
              <ul className="form-server-error-list">
                {serverErrors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="form-grid">
        {/* Student Name */}
        <div className="form-group">
          <label htmlFor="student-name" className="form-label">
            Student Name <span className="required-star">*</span>
          </label>
          <div className="input-wrap">
            <User size={16} className="input-icon" aria-hidden="true" />
            <input
              id="student-name"
              type="text"
              className={`form-control ${errors.name ? 'has-error' : ''}`}
              placeholder="e.g., Arun Kumar"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              onBlur={() => handleBlur('name')}
              aria-invalid={Boolean(errors.name)}
              autoComplete="name"
            />
          </div>
          {errors.name && (
            <span className="field-error" role="alert">
              <AlertCircle size={13} /> {errors.name}
            </span>
          )}
        </div>

        {/* Register Number */}
        <div className="form-group">
          <label htmlFor="student-reg" className="form-label">
            Register Number <span className="required-star">*</span>
          </label>
          <div className="input-wrap">
            <Hash size={16} className="input-icon" aria-hidden="true" />
            <input
              id="student-reg"
              type="text"
              className={`form-control ${errors.registerNumber ? 'has-error' : ''}`}
              placeholder="e.g., 26CC001"
              value={formData.registerNumber}
              onChange={(e) => handleChange('registerNumber', e.target.value)}
              onBlur={() => handleBlur('registerNumber')}
              aria-invalid={Boolean(errors.registerNumber)}
            />
          </div>
          {errors.registerNumber ? (
            <span className="field-error" role="alert">
              <AlertCircle size={13} /> {errors.registerNumber}
            </span>
          ) : (
            <span className="field-hint">Must be unique across all records.</span>
          )}
        </div>

        {/* Email Address */}
        <div className="form-group">
          <label htmlFor="student-email" className="form-label">
            Email Address <span className="required-star">*</span>
          </label>
          <div className="input-wrap">
            <Mail size={16} className="input-icon" aria-hidden="true" />
            <input
              id="student-email"
              type="email"
              className={`form-control ${errors.email ? 'has-error' : ''}`}
              placeholder="e.g., arun@gmail.com"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
            />
          </div>
          {errors.email && (
            <span className="field-error" role="alert">
              <AlertCircle size={13} /> {errors.email}
            </span>
          )}
        </div>

        {/* Phone Number */}
        <div className="form-group">
          <label htmlFor="student-phone" className="form-label">
            Phone Number <span className="required-star">*</span>
          </label>
          <div className="input-wrap">
            <Phone size={16} className="input-icon" aria-hidden="true" />
            <input
              id="student-phone"
              type="tel"
              inputMode="numeric"
              className={`form-control ${errors.phone ? 'has-error' : ''}`}
              placeholder="10-digit mobile number"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              onBlur={() => handleBlur('phone')}
              aria-invalid={Boolean(errors.phone)}
              autoComplete="tel"
            />
          </div>
          {errors.phone ? (
            <span className="field-error" role="alert">
              <AlertCircle size={13} /> {errors.phone}
            </span>
          ) : (
            <span className="field-hint">
              {formData.phone.length}/10 digits entered
            </span>
          )}
        </div>

        {/* Department */}
        <div className="form-group">
          <label htmlFor="student-dept" className="form-label">
            Department <span className="required-star">*</span>
          </label>
          <div className="input-wrap">
            <Building2 size={16} className="input-icon" aria-hidden="true" />
            <select
              id="student-dept"
              className={`form-control ${errors.department ? 'has-error' : ''}`}
              value={formData.department}
              onChange={(e) => handleChange('department', e.target.value)}
              onBlur={() => handleBlur('department')}
              aria-invalid={Boolean(errors.department)}
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
          {errors.department && (
            <span className="field-error" role="alert">
              <AlertCircle size={13} /> {errors.department}
            </span>
          )}
        </div>

        {/* Academic Year */}
        <div className="form-group">
          <label htmlFor="student-year" className="form-label">
            Academic Year <span className="required-star">*</span>
          </label>
          <div className="input-wrap">
            <CalendarDays size={16} className="input-icon" aria-hidden="true" />
            <select
              id="student-year"
              className={`form-control ${errors.year ? 'has-error' : ''}`}
              value={formData.year}
              onChange={(e) => handleChange('year', e.target.value)}
              onBlur={() => handleBlur('year')}
              aria-invalid={Boolean(errors.year)}
            >
              <option value="">Select academic year</option>
              {ACADEMIC_YEARS.map((yr) => (
                <option key={yr.value} value={yr.value}>
                  {yr.label}
                </option>
              ))}
            </select>
          </div>
          {errors.year && (
            <span className="field-error" role="alert">
              <AlertCircle size={13} /> {errors.year}
            </span>
          )}
        </div>

        {/* Enrollment Status */}
        <div className="form-group full-width">
          <span className="form-label">Enrollment Status</span>
          <div className="status-toggle-group" role="radiogroup" aria-label="Enrollment status">
            <button
              type="button"
              role="radio"
              aria-checked={formData.status === 'Active'}
              className={`status-option ${
                formData.status === 'Active' ? 'selected-active' : ''
              }`}
              onClick={() => handleChange('status', 'Active')}
            >
              <CheckCircle2 size={16} />
              <span>Active</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={formData.status === 'Inactive'}
              className={`status-option ${
                formData.status === 'Inactive' ? 'selected-inactive' : ''
              }`}
              onClick={() => handleChange('status', 'Inactive')}
            >
              <XCircle size={16} />
              <span>Inactive</span>
            </button>
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 size={16} className="spin" />
          ) : isEditing ? (
            <Save size={16} />
          ) : (
            <UserPlus size={16} />
          )}
          <span>
            {isSubmitting
              ? isEditing
                ? 'Saving...'
                : 'Registering...'
              : isEditing
                ? 'Save Changes'
                : 'Register Student'}
          </span>
        </button>
      </div>
    </form>
  );
}
