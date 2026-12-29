import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, UserPlus, X, AlertTriangle, RefreshCw } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import SearchBar from './components/SearchBar';
import StudentTable from './components/StudentTable';
import StudentForm from './components/StudentForm';
import StudentDetailsModal from './components/StudentDetailsModal';
import ConfirmDialog from './components/ConfirmDialog';
import Notification from './components/Notification';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import {
  checkHealth,
  createStudent,
  deleteStudent,
  getStudentById,
  getStudents,
  updateStudent,
} from './services/api';
import {
  exportStudentsToCSV,
  loadActivityLog,
  loadSettings,
  saveActivityLog,
  saveSettings,
} from './utils/storage';

export default function App() {
  // All student records come strictly from MySQL via the REST API
  const [allStudents, setAllStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [apiStatus, setApiStatus] = useState('checking'); // 'checking' | 'connected' | 'offline'

  // UI preferences (profile & recent activity popover)
  const [settings, setSettings] = useState(() => loadSettings());
  const [activityLog, setActivityLog] = useState(() => loadActivityLog());
  const [unreadCount, setUnreadCount] = useState(0);

  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Search & multi-filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Modals & mutation states
  const [viewingStudent, setViewingStudent] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const [editingStudent, setEditingStudent] = useState(null);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formServerError, setFormServerError] = useState('');
  const [formServerErrors, setFormServerErrors] = useState([]);

  const [notifications, setNotifications] = useState([]);
  const toastTimersRef = useRef({});
  const hasLoadedInitialRef = useRef(false);

  // Persist UI preferences only (NOT student records)
  useEffect(() => {
    saveActivityLog(activityLog);
  }, [activityLog]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Debounce search input before hitting GET /api/students?search=...
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Cleanup pending toast timers on unmount
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => clearTimeout(timerId));
    };
  }, []);

  // Close edit modal on Escape key
  useEffect(() => {
    if (!editingStudent) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        setEditingStudent(null);
        setFormServerError('');
        setFormServerErrors([]);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [editingStudent, isSubmitting]);

  const dismissNotification = useCallback((id) => {
    if (toastTimersRef.current[id]) {
      clearTimeout(toastTimersRef.current[id]);
      delete toastTimersRef.current[id];
    }
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showNotification = useCallback(
    (type, title, message) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setNotifications((prev) => [{ id, type, title, message }, ...prev].slice(0, 4));

      toastTimersRef.current[id] = setTimeout(() => {
        dismissNotification(id);
      }, 4500);
    },
    [dismissNotification]
  );

  const logActivity = useCallback((type, message) => {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      message,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setActivityLog((prev) => [entry, ...prev].slice(0, 12));
    setUnreadCount((prev) => prev + 1);
  }, []);

  const hasActiveFilters =
    debouncedSearch.trim().length > 0 ||
    selectedDepartment !== 'All' ||
    selectedYear !== 'All' ||
    selectedStatus !== 'All';

  const verifyApiHealth = useCallback(
    async (notify = false) => {
      try {
        const result = await checkHealth();
        setApiStatus('connected');
        if (notify) {
          showNotification(
            'success',
            'API Connected',
            result.message || 'StudentHub API is running.'
          );
        }
        return true;
      } catch (error) {
        setApiStatus('offline');
        if (notify) {
          showNotification('error', 'API Offline', error.message);
        }
        return false;
      }
    },
    [showNotification]
  );

  // Fetch unfiltered list for live KPI statistics
  const fetchAllStudents = useCallback(async () => {
    const rows = await getStudents();
    setAllStudents(rows);
    return rows;
  }, []);

  // Fetch filtered list directly from MySQL via query parameters
  const fetchFilteredStudents = useCallback(
    async (filters) => {
      return getStudents(filters);
    },
    []
  );

  // Full reload helper (dashboard stats + active filtered view)
  const refreshDatabaseData = useCallback(
    async (showSuccessToast = false) => {
      setIsLoading(true);
      setApiError(null);
      try {
        const filters = {
          search: debouncedSearch,
          department: selectedDepartment,
          year: selectedYear,
          status: selectedStatus,
        };
        const [allRows, filteredRows] = await Promise.all([
          fetchAllStudents(),
          hasActiveFilters ? fetchFilteredStudents(filters) : Promise.resolve(null),
        ]);
        setFilteredStudents(filteredRows ?? allRows);
        setApiStatus('connected');
        if (showSuccessToast) {
          showNotification(
            'success',
            'Records Synced',
            `Loaded ${allRows.length} student ${
              allRows.length === 1 ? 'record' : 'records'
            } from MySQL.`
          );
        }
      } catch (error) {
        setApiError(error.message);
        setApiStatus(error.isNetworkError ? 'offline' : 'connected');
        if (showSuccessToast) {
          showNotification('error', 'Sync Failed', error.message);
        }
      } finally {
        setIsLoading(false);
        hasLoadedInitialRef.current = true;
      }
    },
    [
      debouncedSearch,
      selectedDepartment,
      selectedYear,
      selectedStatus,
      hasActiveFilters,
      fetchAllStudents,
      fetchFilteredStudents,
      showNotification,
    ]
  );

  // Initial load: check API health + load database records
  useEffect(() => {
    verifyApiHealth(false);
    refreshDatabaseData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-query MySQL whenever search or filter controls change (after initial load)
  useEffect(() => {
    if (!hasLoadedInitialRef.current) return;

    let cancelled = false;
    const runFilterQuery = async () => {
      setIsFiltering(true);
      try {
        const rows = await fetchFilteredStudents({
          search: debouncedSearch,
          department: selectedDepartment,
          year: selectedYear,
          status: selectedStatus,
        });
        if (!cancelled) {
          setFilteredStudents(rows);
          setApiError(null);
          setApiStatus('connected');
        }
      } catch (error) {
        if (!cancelled) {
          setApiError(error.message);
          if (error.isNetworkError) setApiStatus('offline');
        }
      } finally {
        if (!cancelled) {
          setIsFiltering(false);
        }
      }
    };

    runFilterQuery();
    return () => {
      cancelled = true;
    };
  }, [
    debouncedSearch,
    selectedDepartment,
    selectedYear,
    selectedStatus,
    fetchFilteredStudents,
  ]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedDepartment('All');
    setSelectedYear('All');
    setSelectedStatus('All');
  };

  const handleNavigate = (view) => {
    setActiveView(view);
    setFormServerError('');
    setFormServerErrors([]);
  };

  // READ individual student details (GET /api/students/:id)
  const handleViewStudent = async (student) => {
    setIsDetailsOpen(true);
    setViewingStudent(student);
    setIsLoadingDetails(true);
    setDetailsError(null);
    try {
      const freshRecord = await getStudentById(student.id);
      setViewingStudent(freshRecord);
    } catch (error) {
      setDetailsError(error.message);
      showNotification('error', 'Load Failed', error.message);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const closeDetailsModal = () => {
    setIsDetailsOpen(false);
    setViewingStudent(null);
    setDetailsError(null);
  };

  const openEditModal = (student) => {
    closeDetailsModal();
    setFormServerError('');
    setFormServerErrors([]);
    setEditingStudent(student);
  };

  const requestDeleteStudent = (student) => {
    closeDetailsModal();
    setStudentToDelete(student);
  };

  // CREATE (POST /api/students)
  const handleAddStudentSubmit = async (formValues) => {
    setIsSubmitting(true);
    setFormServerError('');
    setFormServerErrors([]);
    try {
      const created = await createStudent(formValues);
      await refreshDatabaseData(false);
      showNotification(
        'success',
        'Student Registered',
        `${created.name} (${created.registerNumber}) was saved to MySQL.`
      );
      logActivity(
        'success',
        `Registered ${created.name} (${created.registerNumber}).`
      );
      setActiveView('students');
    } catch (error) {
      setFormServerError(error.message);
      setFormServerErrors(error.errors || []);
      showNotification('error', 'Registration Failed', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // UPDATE (PUT /api/students/:id)
  const handleUpdateStudentSubmit = async (formValues) => {
    if (!editingStudent) return;
    setIsSubmitting(true);
    setFormServerError('');
    setFormServerErrors([]);
    try {
      const updated = await updateStudent(editingStudent.id, formValues);
      await refreshDatabaseData(false);
      showNotification(
        'success',
        'Record Updated',
        `Changes for ${updated.name} have been saved to MySQL.`
      );
      logActivity(
        'info',
        `Updated record for ${updated.name} (${updated.registerNumber}).`
      );
      setEditingStudent(null);
    } catch (error) {
      setFormServerError(error.message);
      setFormServerErrors(error.errors || []);
      showNotification('error', 'Update Failed', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // DELETE (DELETE /api/students/:id)
  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    setIsDeleting(true);
    try {
      await deleteStudent(studentToDelete.id);
      const removedName = studentToDelete.name;
      const removedReg = studentToDelete.registerNumber;
      setStudentToDelete(null);
      await refreshDatabaseData(false);
      showNotification(
        'success',
        'Student Deleted',
        `${removedName} (${removedReg}) was deleted from MySQL.`
      );
      logActivity('error', `Deleted ${removedName} (${removedReg}).`);
    } catch (error) {
      showNotification('error', 'Delete Failed', error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // CSV Export (exports real loaded database records)
  const handleExportCSV = () => {
    if (allStudents.length === 0) {
      showNotification(
        'error',
        'Nothing to Export',
        'No student records are currently available in the database.'
      );
      return;
    }

    try {
      exportStudentsToCSV(allStudents);
      showNotification(
        'success',
        'CSV Exported',
        `Downloaded ${allStudents.length} student ${
          allStudents.length === 1 ? 'record' : 'records'
        } as CSV.`
      );
      logActivity('info', `Exported ${allStudents.length} student records to CSV.`);
    } catch (error) {
      console.error('CSV export error:', error);
      showNotification(
        'error',
        'Export Failed',
        'Unable to generate CSV file. Please try again.'
      );
    }
  };

  const handleSaveSettings = (nextSettings) => {
    setSettings(nextSettings);
    showNotification(
      'success',
      'Profile Updated',
      'Administrator profile settings have been saved.'
    );
    logActivity('info', 'Updated administrator profile settings.');
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        studentCount={allStudents.length}
        adminName={settings.adminName}
        institutionName={settings.institutionName}
        apiStatus={apiStatus}
      />

      <div className="app-main">
        <Navbar
          activeView={activeView}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onNavigate={handleNavigate}
          onExportCSV={handleExportCSV}
          activityLog={activityLog}
          unreadCount={unreadCount}
          onMarkNotificationsRead={() => setUnreadCount(0)}
          onClearActivityLog={() => {
            setActivityLog([]);
            setUnreadCount(0);
          }}
          adminName={settings.adminName}
          institutionName={settings.institutionName}
        />

        <main className="app-content">
          {/* Global API Error Banner */}
          {apiError && (
            <div className="api-error-banner" role="alert">
              <div className="api-error-banner-copy">
                <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                <span>{apiError}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => refreshDatabaseData(true)}
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {activeView === 'dashboard' && (
            <Dashboard
              students={allStudents}
              filteredStudents={filteredStudents}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedDepartment={selectedDepartment}
              onDepartmentChange={setSelectedDepartment}
              selectedYear={selectedYear}
              onYearChange={setSelectedYear}
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
              onClearFilters={handleClearFilters}
              onAddStudent={() => handleNavigate('add-student')}
              onViewStudent={handleViewStudent}
              onEditStudent={openEditModal}
              onDeleteStudent={requestDeleteStudent}
              onExportCSV={handleExportCSV}
              onViewAllStudents={() => handleNavigate('students')}
              onRefresh={() => refreshDatabaseData(true)}
              isLoading={isLoading || isFiltering}
              apiError={apiError}
              adminName={settings.adminName}
            />
          )}

          {activeView === 'students' && (
            <div>
              <div className="page-header">
                <div className="page-header-copy">
                  <h2>Student Directory</h2>
                  <p>
                    Search, filter, inspect, update, delete, or export live MySQL
                    student records ({allStudents.length} total,{' '}
                    {allStudents.filter((s) => s.status === 'Active').length}{' '}
                    active,{' '}
                    {allStudents.filter((s) => s.status === 'Inactive').length}{' '}
                    inactive).
                  </p>
                </div>

                <div className="page-header-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => refreshDatabaseData(true)}
                    disabled={isLoading}
                  >
                    <RefreshCw size={16} className={isLoading ? 'spin' : ''} />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleExportCSV}
                    disabled={allStudents.length === 0}
                  >
                    <Download size={16} />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleNavigate('add-student')}
                  >
                    <UserPlus size={16} />
                    <span>Add Student</span>
                  </button>
                </div>
              </div>

              <section className="card" aria-label="All Student Records">
                <div className="card-header">
                  <div className="card-title-group">
                    <h3>
                      Registered Students
                      <span className="count-pill">
                        {filteredStudents.length}
                      </span>
                    </h3>
                    <p>
                      Complete list of enrolled students loaded directly from
                      MySQL.
                    </p>
                  </div>
                </div>

                <SearchBar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedDepartment={selectedDepartment}
                  onDepartmentChange={setSelectedDepartment}
                  selectedYear={selectedYear}
                  onYearChange={setSelectedYear}
                  selectedStatus={selectedStatus}
                  onStatusChange={setSelectedStatus}
                  onClearFilters={handleClearFilters}
                  resultCount={filteredStudents.length}
                  totalCount={allStudents.length}
                />

                <StudentTable
                  students={filteredStudents}
                  totalCount={allStudents.length}
                  hasActiveFilters={hasActiveFilters}
                  isLoading={isLoading || isFiltering}
                  error={apiError}
                  onRetry={() => refreshDatabaseData(true)}
                  onView={handleViewStudent}
                  onEdit={openEditModal}
                  onDelete={requestDeleteStudent}
                  onClearFilters={handleClearFilters}
                  onAddStudent={() => handleNavigate('add-student')}
                />
              </section>
            </div>
          )}

          {activeView === 'add-student' && (
            <div className="form-page-wrap">
              <div className="page-header">
                <div className="page-header-copy">
                  <h2>Register New Student</h2>
                  <p>
                    Fill out the required academic and contact details below.
                    Validated records are saved directly to MySQL.
                  </p>
                </div>
              </div>

              <section className="card">
                <div className="card-header">
                  <div className="card-title-group">
                    <h3>Student Registration Form</h3>
                    <p>Fields marked with * are required.</p>
                  </div>
                </div>
                <div className="card-body">
                  <StudentForm
                    existingStudents={allStudents}
                    onSubmit={handleAddStudentSubmit}
                    onCancel={() => handleNavigate('dashboard')}
                    isSubmitting={isSubmitting}
                    serverError={formServerError}
                    serverErrors={formServerErrors}
                  />
                </div>
              </section>
            </div>
          )}

          {activeView === 'settings' && (
            <Settings
              students={allStudents}
              settings={settings}
              apiStatus={apiStatus}
              onSaveSettings={handleSaveSettings}
              onExportCSV={handleExportCSV}
              onCheckHealth={verifyApiHealth}
              onRefreshData={() => refreshDatabaseData(true)}
            />
          )}
        </main>
      </div>

      {/* Individual Student Details Modal (GET /api/students/:id) */}
      <StudentDetailsModal
        isOpen={isDetailsOpen}
        student={viewingStudent}
        isLoading={isLoadingDetails}
        error={detailsError}
        onClose={closeDetailsModal}
        onEdit={openEditModal}
        onDelete={requestDeleteStudent}
      />

      {/* Edit Student Modal (PUT /api/students/:id) */}
      {editingStudent && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-student-modal-title"
          onClick={() => {
            if (!isSubmitting) {
              setEditingStudent(null);
              setFormServerError('');
              setFormServerErrors([]);
            }
          }}
        >
          <div
            className="modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h3 id="edit-student-modal-title" className="modal-title">
                  Edit Student Record
                </h3>
                <p className="modal-subtitle">
                  Update details for {editingStudent.name} (
                  {editingStudent.registerNumber})
                </p>
              </div>
              <button
                type="button"
                className="modal-close"
                disabled={isSubmitting}
                onClick={() => {
                  setEditingStudent(null);
                  setFormServerError('');
                  setFormServerErrors([]);
                }}
                aria-label="Close edit modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <StudentForm
                initialStudent={editingStudent}
                existingStudents={allStudents}
                onSubmit={handleUpdateStudentSubmit}
                onCancel={() => {
                  setEditingStudent(null);
                  setFormServerError('');
                  setFormServerErrors([]);
                }}
                isSubmitting={isSubmitting}
                serverError={formServerError}
                serverErrors={formServerErrors}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Student Confirmation Dialog (DELETE /api/students/:id) */}
      <ConfirmDialog
        isOpen={Boolean(studentToDelete)}
        title="Delete Student Record?"
        message="This action will permanently delete the selected student record from the MySQL database."
        targetLabel={
          studentToDelete
            ? `${studentToDelete.name} • ${studentToDelete.registerNumber}`
            : ''
        }
        confirmText={isDeleting ? 'Deleting...' : 'Delete Student'}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setStudentToDelete(null);
        }}
      />

      {/* Toast Notifications */}
      <Notification
        notifications={notifications}
        onDismiss={dismissNotification}
      />
    </div>
  );
}
