import React from 'react';
import { Search, Filter, X, RotateCcw } from 'lucide-react';
import { DEPARTMENTS } from '../utils/constants';

export default function SearchBar({
  searchQuery,
  onSearchChange,
  selectedDepartment,
  onDepartmentChange,
  onClearFilters,
  resultCount,
  totalCount,
}) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedDepartment !== 'All';

  return (
    <>
      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={17} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by student name, register number, or email..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search students by name, register number, or email"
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
          <span>
            {selectedDepartment !== 'All' && `Department: ${selectedDepartment}`}
            {selectedDepartment !== 'All' && searchQuery.trim() && ' · '}
            {searchQuery.trim() && `Query: "${searchQuery.trim()}"`}
          </span>
        </div>
      )}
    </>
  );
}
