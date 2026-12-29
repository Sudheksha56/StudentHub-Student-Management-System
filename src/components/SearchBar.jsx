import React from 'react';
import {
  Search,
  Filter,
  CalendarDays,
  Activity,
  X,
  RotateCcw,
} from 'lucide-react';
import { ACADEMIC_YEARS, DEPARTMENTS, STATUS_OPTIONS } from '../utils/constants';

export default function SearchBar({
  searchQuery,
  onSearchChange,
  selectedDepartment,
  onDepartmentChange,
  selectedYear,
  onYearChange,
  selectedStatus,
  onStatusChange,
  onClearFilters,
  resultCount,
  totalCount,
}) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedDepartment !== 'All' ||
    selectedYear !== 'All' ||
    selectedStatus !== 'All';

  const activeFilterSummary = [];
  if (selectedDepartment !== 'All') {
    activeFilterSummary.push(`Department: ${selectedDepartment}`);
  }
  if (selectedYear !== 'All') {
    activeFilterSummary.push(`Year ${selectedYear}`);
  }
  if (selectedStatus !== 'All') {
    activeFilterSummary.push(`Status: ${selectedStatus}`);
  }
  if (searchQuery.trim()) {
    activeFilterSummary.push(`Query: "${searchQuery.trim()}"`);
  }

  return (
    <>
      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={17} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, register no., email, or department..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search students by name, register number, email, or department"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="filter-select-wrap">
          <Filter size={16} className="filter-icon" aria-hidden="true" />
          <select
            className="filter-select"
            value={selectedDepartment}
            onChange={(event) => onDepartmentChange(event.target.value)}
            aria-label="Filter students by department"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-select-wrap filter-select-sm">
          <CalendarDays size={16} className="filter-icon" aria-hidden="true" />
          <select
            className="filter-select"
            value={selectedYear}
            onChange={(event) => onYearChange(event.target.value)}
            aria-label="Filter students by academic year"
          >
            <option value="All">All Years</option>
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr.value} value={yr.value}>
                {yr.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-select-wrap filter-select-sm">
          <Activity size={16} className="filter-icon" aria-hidden="true" />
          <select
            className="filter-select"
            value={selectedStatus}
            onChange={(event) => onStatusChange(event.target.value)}
            aria-label="Filter students by status"
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClearFilters}
          >
            <RotateCcw size={14} />
            <span>Clear Filters</span>
          </button>
        )}
      </div>

      {hasActiveFilters && (
        <div className="filter-meta">
          <span>
            Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong>{' '}
            student {totalCount === 1 ? 'record' : 'records'}
          </span>
          <span>{activeFilterSummary.join(' · ')}</span>
        </div>
      )}
    </>
  );
}
