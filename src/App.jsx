import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, UserPlus, X } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import SearchBar from './components/SearchBar';
import StudentTable from './components/StudentTable';
import StudentForm from './components/StudentForm';
import ConfirmDialog from './components/ConfirmDialog';
import Notification from './components/Notification';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import {
  exportStudentsToCSV,
  generateNextStudentId,
  getSampleStudentsCopy,
  loadActivityLog,
  loadSettings,
  loadStudents,
  saveActivityLog,
  saveSettings,
  saveStudents,
} from './utils/storage';

export default function App() {
  const [students, setStudents] = useState(() => loadStudents());
  const [settings, setSettings] = useState(() => loadSettings());
  const [activityLog, setActivityLog] = useState(() => loadActivityLog());
  const [unreadCount, setUnreadCount] = useState(0);

  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');

  const [editingStudent, setEditingStudent] = useState(null);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [confirmMode, setConfirmMode] = useState(null); // 'restore' | 'clear-all' | null

  const [notifications, setNotifications] = useState([]);
  const toastTimersRef = useRef({});

  // Sync students to LocalStorage whenever records change
  useEffect(() => {
    saveStudents(students);
  }, [students]);

  // Sync activity log to LocalStorage
  useEffect(() => {
    saveActivityLog(activityLog);
  }, [activityLog]);

  // Sync settings to LocalStorage
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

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
      if (event.key === 'Escape') {
        setEditingStudent(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [editingStudent]);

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
      }, 4000);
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

  // Filtered list (most recent IDs first for better UX)
  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...students]
      .sort((a, b) => Number(b.id) - Number(a.id))
      .filter((student) => {
        const matchesDepartment =
          selectedDepartment === 'All' ||
          student.department === selectedDepartment;

        if (!matchesDepartment) return false;
        if (!query) return true;

        return (
          student.name.toLowerCase().includes(query) ||
          student.registerNumber.toLowerCase().includes(query) ||
          student.email.toLowerCase().includes(query)
        );
      });
  }, [students, searchQuery, selectedDepartment]);

  const nextStudentId = useMemo(
    () => generateNextStudentId(students),
    [students]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedDepartment !== 'All';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedDepartment('All');
  };

  // CREATE
  const handleAddStudentSubmit = (formValues) => {
    const newStudent = {
      id: generateNextStudentId(students),
      ...formValues,
    };
    setStudents((prev) => [...prev, newStudent]);
    showNotification(
      'success',
      'Student Registered',
      `${newStudent.name} (${newStudent.registerNumber}) was added successfully.`
    );
    logActivity(
      'success',
      `Registered ${newStudent.name} (${newStudent.registerNumber}).`
    );
    setActiveView('students');
  };

  // UPDATE
  const handleUpdateStudentSubmit = (formValues) => {
    if (!editingStudent) return;
    const updatedStudent = {
      id: editingStudent.id,
      ...formValues,
    };
    setStudents((prev) =>
      prev.map((student) =>
        student.id === editingStudent.id ? updatedStudent : student
      )
    );
    showNotification(
      'success',
      'Record Updated',
      `Changes for ${updatedStudent.name} have been saved.`
    );
    logActivity(
      'info',
      `Updated record for ${updatedStudent.name} (${updatedStudent.registerNumber}).`
    );
    setEditingStudent(null);
  };

  // DELETE
  const handleConfirmDelete = () => {
    if (!studentToDelete) return;
    setStudents((prev) =>
      prev.filter((student) => student.id !== studentToDelete.id)
    );
    showNotification(
      'success',
      'Student Deleted',
      `${studentToDelete.name} (${studentToDelete.registerNumber}) has been removed.`
    );
    logActivity(
      'error',
      `Deleted ${studentToDelete.name} (${studentToDelete.registerNumber}).`
    );
    setStudentToDelete(null);
  };

  // CSV Export
  const handleExportCSV = () => {
    if (students.length === 0) {
      showNotification(
        'error',
        'Nothing to Export',
        'Add at least one student record before exporting to CSV.'
      );
      return;
    }

    try {
      exportStudentsToCSV(students);
      showNotification(
        'success',
        'CSV Exported',
        `Downloaded ${students.length} student ${
          students.length === 1 ? 'record' : 'records'
        } as CSV.`
      );
      logActivity('info', `Exported ${students.length} student records to CSV.`);
    } catch (error) {
      console.error('CSV export error:', error);
      showNotification(
        'error',
        'Export Failed',
        'Unable to generate CSV file. Please try again.'
      );
    }
  };

  // Settings actions
  const handleSaveSettings = (nextSettings) => {
    setSettings(nextSettings);
    showNotification(
      'success',
      'Profile Updated',
      'Administrator profile settings have been saved.'
    );
    logActivity('info', 'Updated administrator profile settings.');
  };

  const handleConfirmSettingsAction = () => {
    if (confirmMode === 'restore') {
      const sampleData = getSampleStudentsCopy();
      setStudents(sampleData);
      handleClearFilters();
      showNotification(
        'success',
        'Sample Data Restored',
        `Loaded ${sampleData.length} default student records.`
      );
      logActivity('info', 'Restored default sample student dataset.');
    } else if (confirmMode === 'clear-all') {
      setStudents([]);
      handleClearFilters();
      showNotification(
        'success',
        'All Records Cleared',
        'Student directory has been emptied.'
      );
      logActivity('error', 'Cleared all student records from LocalStorage.');
    }
    setConfirmMode(null);
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        studentCount={students.length}
        adminName={settings.adminName}
        institutionName={settings.institutionName}
      />

      <div className="app-main">
        <Navbar
          activeView={activeView}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onNavigate={setActiveView}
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
          {activeView === 'dashboard' && (
            <Dashboard
              students={students}
              filteredStudents={filteredStudents}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedDepartment={selectedDepartment}
              onDepartmentChange={setSelectedDepartment}
              onClearFilters={handleClearFilters}
              onAddStudent={() => setActiveView('add-student')}
              onEditStudent={(student) => setEditingStudent(student)}
              onDeleteStudent={(student) => setStudentToDelete(student)}
              onExportCSV={handleExportCSV}
              onViewAllStudents={() => setActiveView('students')}
              adminName={settings.adminName}
            />
          )}

          {activeView === 'students' && (
            <div>
              <div className="page-header">
                <div className="page-header-copy">
                  <h2>Student Directory</h2>
                  <p>
                    Search, filter, update, delete, or export all registered
                    student records ({students.length} total,{' '}
                    {students.filter((s) => s.status === 'Active').length}{' '}
                    active).
                  </p>
                </div>

                <div className="page-header-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleExportCSV}
                    disabled={students.length === 0}
                  >
                    <Download size={16} />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setActiveView('add-student')}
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
                      Complete list of enrolled students sorted by most recent
                      registration.
                    </p>
                  </div>
                </div>

                <SearchBar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedDepartment={selectedDepartment}
                  onDepartmentChange={setSelectedDepartment}
                  onClearFilters={handleClearFilters}
                  resultCount={filteredStudents.length}
                  totalCount={students.length}
                />

                <StudentTable
                  students={filteredStudents}
                  totalCount={students.length}
                  hasActiveFilters={hasActiveFilters}
                  onEdit={(student) => setEditingStudent(student)}
                  onDelete={(student) => setStudentToDelete(student)}
                  onClearFilters={handleClearFilters}
                  onAddStudent={() => setActiveView('add-student')}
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
                    All fields are validated before saving.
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
                    existingStudents={students}
                    nextId={nextStudentId}
                    onSubmit={handleAddStudentSubmit}
                    onCancel={() => setActiveView('dashboard')}
                  />
                </div>
              </section>
            </div>
          )}

          {activeView === 'settings' && (
            <Settings
              students={students}
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onExportCSV={handleExportCSV}
              onRequestRestoreSample={() => setConfirmMode('restore')}
              onRequestClearAll={() => setConfirmMode('clear-all')}
            />
          )}
        </main>
      </div>

      {/* Edit Student Modal */}
      {editingStudent && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-student-modal-title"
          onClick={() => setEditingStudent(null)}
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
                onClick={() => setEditingStudent(null)}
                aria-label="Close edit modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <StudentForm
                initialStudent={editingStudent}
                existingStudents={students}
                nextId={nextStudentId}
                onSubmit={handleUpdateStudentSubmit}
                onCancel={() => setEditingStudent(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Student Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(studentToDelete)}
        title="Delete Student Record?"
        message="This action will permanently remove the selected student record from your browser LocalStorage."
        targetLabel={
          studentToDelete
            ? `${studentToDelete.name} • ${studentToDelete.registerNumber}`
            : ''
        }
        confirmText="Delete Student"
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentToDelete(null)}
      />

      {/* Settings Confirmation Dialog (Restore / Clear All) */}
      <ConfirmDialog
        isOpen={Boolean(confirmMode)}
        title={
          confirmMode === 'restore'
            ? 'Restore Sample Student Data?'
            : 'Clear All Student Records?'
        }
        message={
          confirmMode === 'restore'
            ? 'Your current student records will be replaced with the 8 default sample records.'
            : `All ${students.length} student records will be permanently removed from LocalStorage.`
        }
        confirmText={
          confirmMode === 'restore' ? 'Restore Samples' : 'Clear All Records'
        }
        variant={confirmMode === 'restore' ? 'warning' : 'danger'}
        onConfirm={handleConfirmSettingsAction}
        onCancel={() => setConfirmMode(null)}
      />

      {/* Toast Notifications */}
      <Notification
        notifications={notifications}
        onDismiss={dismissNotification}
      />
    </div>
  );
}
