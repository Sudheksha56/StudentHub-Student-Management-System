import React, { useEffect, useState } from 'react';
import {
  UserCog,
  Database,
  Download,
  RefreshCw,
  Save,
  Building2,
  User,
  Activity,
} from 'lucide-react';
import { API_BASE_URL } from '../services/api';

export default function Settings({
  students,
  settings,
  apiStatus,
  onSaveSettings,
  onExportCSV,
  onCheckHealth,
  onRefreshData,
}) {
  const [adminName, setAdminName] = useState(settings.adminName);
  const [institutionName, setInstitutionName] = useState(
    settings.institutionName
  );
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    setAdminName(settings.adminName);
    setInstitutionName(settings.institutionName);
  }, [settings]);

  const handleProfileSave = (event) => {
    event.preventDefault();
    const cleanedName = adminName.trim() || 'Administrator';
    const cleanedInstitution = institutionName.trim() || 'StudentHub College';
    onSaveSettings({
      adminName: cleanedName,
      institutionName: cleanedInstitution,
    });
  };

  const handleHealthClick = async () => {
    setChecking(true);
    try {
      await onCheckHealth(true);
    } finally {
      setChecking(false);
    }
  };

  const activeCount = students.filter((s) => s.status === 'Active').length;
  const inactiveCount = students.length - activeCount;

  const statusLabel =
    apiStatus === 'connected'
      ? 'Connected'
      : apiStatus === 'offline'
        ? 'Offline'
        : 'Checking...';

  return (
    <div>
      <div className="page-header">
        <div className="page-header-copy">
          <h2>Settings &amp; Backend Status</h2>
          <p>
            Customize your administrator profile, export database records, and
            monitor your Express + MySQL API connection.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Profile Card */}
        <section className="card">
          <div className="card-header">
            <div className="card-title-group">
              <h3>
                <UserCog size={18} style={{ color: '#8B7CFF' }} />
                Administrator Profile
              </h3>
              <p>Saved locally for display in the sidebar and navbar.</p>
            </div>
          </div>

          <div className="card-body">
            <form onSubmit={handleProfileSave}>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label htmlFor="admin-display-name" className="form-label">
                  Display Name
                </label>
                <div className="input-wrap">
                  <User size={16} className="input-icon" aria-hidden="true" />
                  <input
                    id="admin-display-name"
                    type="text"
                    className="form-control"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Administrator"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 20 }}>
                <label htmlFor="institution-name" className="form-label">
                  Institution Name
                </label>
                <div className="input-wrap">
                  <Building2
                    size={16}
                    className="input-icon"
                    aria-hidden="true"
                  />
                  <input
                    id="institution-name"
                    type="text"
                    className="form-control"
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    placeholder="StudentHub College"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary">
                <Save size={16} />
                <span>Save Profile</span>
              </button>
            </form>
          </div>
        </section>

        {/* Backend API & MySQL Card */}
        <section className="card">
          <div className="card-header">
            <div className="card-title-group">
              <h3>
                <Database size={18} style={{ color: '#8B7CFF' }} />
                Backend API &amp; MySQL Database
              </h3>
              <p>
                Student records are persisted in MySQL via the Express REST API
                (Module 04).
              </p>
            </div>
            <span
              className={`status-badge ${
                apiStatus === 'connected' ? 'active' : 'inactive'
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <div className="card-body">
            <div className="settings-row">
              <div style={{ minWidth: 0 }}>
                <div className="settings-row-title">API Base URL</div>
                <div
                  className="settings-row-desc"
                  style={{ wordBreak: 'break-all' }}
                >
                  <code>{API_BASE_URL}</code>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleHealthClick}
                disabled={checking}
              >
                <Activity size={15} />
                <span>{checking ? 'Checking...' : 'Test Connection'}</span>
              </button>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-row-title">Sync Database Records</div>
                <div className="settings-row-desc">
                  Reload all student records and dashboard statistics from MySQL.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onRefreshData}
              >
                <RefreshCw size={15} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-row-title">Export Student Records</div>
                <div className="settings-row-desc">
                  Download all {students.length} database records as a CSV file.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onExportCSV}
                disabled={students.length === 0}
              >
                <Download size={15} />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="storage-meter-grid">
              <div className="storage-stat">
                <div className="storage-stat-label">Total Students</div>
                <div className="storage-stat-value">{students.length}</div>
              </div>
              <div className="storage-stat">
                <div className="storage-stat-label">Active</div>
                <div className="storage-stat-value">{activeCount}</div>
              </div>
              <div className="storage-stat">
                <div className="storage-stat-label">Inactive</div>
                <div className="storage-stat-value">{inactiveCount}</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
