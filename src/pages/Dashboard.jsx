import React, { useMemo } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Building2,
  Download,
  UserPlus,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import SearchBar from '../components/SearchBar';
import StudentTable from '../components/StudentTable';
import { DEPARTMENTS } from '../utils/constants';

export default function Dashboard({
  students,
  filteredStudents,
  searchQuery,
  onSearchChange,
  selectedDepartment,
  onDepartmentChange,
  selectedYear,
  onYearChange,
  selectedStatus,
  onStatusChange,
  onClearFilters,
  onAddStudent,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
  onExportCSV,
  onViewAllStudents,
  onRefresh,
  isLoading = false,
  apiError = null,
  adminName = 'Administrator',
}) {
  const stats = useMemo(() => {
    const totalStudents = students.length;
    const activeStudents = students.filter((s) => s.status === 'Active').length;
    const inactiveStudents = totalStudents - activeStudents;
    const activeRate =
      totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0;
    const inactiveRate =
      totalStudents > 0 ? Math.round((inactiveStudents / totalStudents) * 100) : 0;

    const departmentSet = new Set(students.map((s) => s.department));

    const departmentCounts = DEPARTMENTS.map((dept) => ({
      name: dept,
      count: students.filter((s) => s.department === dept).length,
    })).sort((a, b) => b.count - a.count);

    return {
      totalStudents,
      activeStudents,
      inactiveStudents,
      activeRate,
      inactiveRate,
      departmentCount: departmentSet.size,
      departmentCounts,
    };
  }, [students]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedDepartment !== 'All' ||
    selectedYear !== 'All' ||
    selectedStatus !== 'All';

  // Keep dashboard focused on most recent records unless filtering/searching
  const visibleStudents = hasActiveFilters
    ? filteredStudents
    : filteredStudents.slice(0, 6);

  return (
    <div>
      {/* Header Banner */}
      <div className="page-header">
        <div className="page-header-copy">
          <h2>Welcome back, {adminName}</h2>
          <p>
            Manage student registrations, track department enrollment, and sync
            live academic records with MySQL.
          </p>
        </div>

        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRefresh}
            disabled={isLoading}
            title="Refresh records from MySQL"
          >
            <RefreshCw size={16} className={isLoading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onExportCSV}
            disabled={students.length === 0}
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={onAddStudent}>
            <UserPlus size={16} />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Live Statistics Cards (from real MySQL data) */}
      <section className="stats-grid" aria-label="Dashboard Statistics">
        <StatCard
          label="Total Students"
          value={isLoading ? '—' : stats.totalStudents}
          icon={Users}
          variant="violet"
          accent="accent-violet"
          footerHighlight={isLoading ? '...' : `${stats.totalStudents}`}
          footerText={
            stats.totalStudents === 1
              ? 'database student record'
              : 'database student records'
          }
        />
        <StatCard
          label="Active Students"
          value={isLoading ? '—' : stats.activeStudents}
          icon={UserCheck}
          variant="success"
          accent="accent-success"
          footerHighlight={isLoading ? '...' : `${stats.activeRate}%`}
          footerText="currently active enrollment"
        />
        <StatCard
          label="Inactive Students"
          value={isLoading ? '—' : stats.inactiveStudents}
          icon={UserX}
          variant="danger"
          accent="accent-danger"
          footerHighlight={isLoading ? '...' : `${stats.inactiveRate}%`}
          footerText="inactive student records"
        />
        <StatCard
          label="Total Departments"
          value={isLoading ? '—' : stats.departmentCount}
          icon={Building2}
          variant="indigo"
          accent="accent-indigo"
          footerHighlight={`of ${DEPARTMENTS.length}`}
          footerText="departments represented"
        />
      </section>

      {/* Main Records Table */}
      <section className="card" aria-label="Recent Student Records">
        <div className="card-header">
          <div className="card-title-group">
            <h3>
              Recent Student Records
              <span className="count-pill">{filteredStudents.length}</span>
            </h3>
            <p>
              {hasActiveFilters
                ? 'Filtered student results loaded directly from MySQL.'
                : 'Latest registered students loaded from the MySQL database.'}
            </p>
          </div>

          {!hasActiveFilters && students.length > 6 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onViewAllStudents}
            >
              <span>View All ({students.length})</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>

        <SearchBar
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          selectedDepartment={selectedDepartment}
          onDepartmentChange={onDepartmentChange}
          selectedYear={selectedYear}
          onYearChange={onYearChange}
          selectedStatus={selectedStatus}
          onStatusChange={onStatusChange}
          onClearFilters={onClearFilters}
          resultCount={filteredStudents.length}
          totalCount={students.length}
        />

        <StudentTable
          students={visibleStudents}
          totalCount={students.length}
          hasActiveFilters={hasActiveFilters}
          isLoading={isLoading}
          error={apiError}
          onRetry={onRefresh}
          onView={onViewStudent}
          onEdit={onEditStudent}
          onDelete={onDeleteStudent}
          onClearFilters={onClearFilters}
          onAddStudent={onAddStudent}
        />
      </section>

      {/* Secondary Insights Row */}
      <section className="dashboard-split" aria-label="Enrollment Breakdown">
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <h3>Department Enrollment</h3>
              <p>Click any department bar below to filter the student table.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="dept-list">
              {stats.departmentCounts.map((dept) => {
                const percent =
                  stats.totalStudents > 0
                    ? Math.round((dept.count / stats.totalStudents) * 100)
                    : 0;
                const isSelected = selectedDepartment === dept.name;

                return (
                  <button
                    key={dept.name}
                    type="button"
                    onClick={() =>
                      onDepartmentChange(isSelected ? 'All' : dept.name)
                    }
                    className={`dept-filter-row ${isSelected ? 'selected' : ''}`}
                    title={`Filter by ${dept.name}`}
                  >
                    <div className="dept-row-top">
                      <span className="dept-row-name">{dept.name}</span>
                      <span className="dept-row-count">
                        {dept.count} ({percent}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <h3>Quick Summary</h3>
              <p>Live year-wise snapshot.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="dept-list">
              {['1', '2', '3', '4'].map((yr) => {
                const count = students.filter(
                  (student) => String(student.year) === yr
                ).length;
                const pct =
                  stats.totalStudents > 0
                    ? Math.round((count / stats.totalStudents) * 100)
                    : 0;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() =>
                      onYearChange(selectedYear === yr ? 'All' : yr)
                    }
                    className={`dept-filter-row ${
                      selectedYear === yr ? 'selected' : ''
                    }`}
                    title={`Filter by Year ${yr}`}
                  >
                    <div className="dept-row-top">
                      <span className="dept-row-name">Year {yr}</span>
                      <span className="dept-row-count">
                        {count} {count === 1 ? 'student' : 'students'}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${pct}%`,
                          background:
                            'linear-gradient(90deg, #22C55E 0%, #6366F1 100%)',
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="quick-summary-actions">
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={onAddStudent}
              >
                <UserPlus size={16} />
                <span>Register New Student</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={onViewAllStudents}
              >
                <span>Open Full Directory</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
