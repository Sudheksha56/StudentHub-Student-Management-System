import React, { useEffect, useState } from 'react';
import {
  UserCog,
  Database,
  Download,
  RotateCcw,
  Trash2,
  Save,
  Building2,
  User,
} from 'lucide-react';
import { getStorageByteSize } from '../utils/storage';

export default function Settings({
  students,
  settings,
  onSaveSettings,
  onExportCSV,
  onRequestRestoreSample,
  onRequestClearAll,
}) {
  const [adminName, setAdminName] = useState(settings.adminName);
  const [institutionName, setInstitutionName] = useState(
    settings.institutionName
  );
  const [storageBytes, setStorageBytes] = useState(0);

  useEffect(() => {
    setAdminName(settings.adminName);
    setInstitutionName(settings.institutionName);
  }, [settings]);

  useEffect(() => {
    setStorageBytes(getStorageByteSize());
  }, [students, settings]);

  const handleProfileSave = (event) => {
    event.preventDefault();
    const cleanedName = adminName.trim() || 'Administrator';
    const cleanedInstitution = institutionName.trim() || 'StudentHub College';
    onSaveSettings({
      adminName: cleanedName,
      institutionName: cleanedInstitution,
    });
  };

  const activeCount = students.filter((s) => s.status === 'Active').length;
  const formattedSize =
    storageBytes >= 1024
      ? `${(storageBytes / 1024).toFixed(2)} KB`
      : `${storageBytes} B`;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-copy">
          <h2>Settings &amp; Data Management</h2>
          <p>
            Customize your administrator profile, export records, or manage
            LocalStorage data for Module 02.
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
              <p>Displayed in the sidebar and top navigation bar.</p>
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

        {/* Data Management Card */}
        <section className="card">
          <div className="card-header">
            <div className="card-title-group">
              <h3>
                <Database size={18} style={{ color: '#8B7CFF' }} />
                LocalStorage Data
              </h3>
              <p>
                All student records persist locally inside your browser without
                any backend server.
              </p>
            </div>
          </div>

          <div className="card-body">
            <div className="settings-row">
              <div>
                <div className="settings-row-title">Export Student Records</div>
                <div className="settings-row-desc">
                  Download all {students.length} records as a spreadsheet-ready
                  CSV file.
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

            <div className="settings-row">
              <div>
                <div className="settings-row-title">Restore Sample Data</div>
                <div className="settings-row-desc">
                  Reset the directory back to the default 8 sample student
                  records.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onRequestRestoreSample}
              >
                <RotateCcw size={15} />
                <span>Restore</span>
              </button>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-row-title">Clear All Records</div>
                <div className="settings-row-desc">
                  Permanently remove all student records from LocalStorage.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={onRequestClearAll}
                disabled={students.length === 0}
              >
                <Trash2 size={15} />
                <span>Clear All</span>
              </button>
            </div>

            <div className="storage-meter-grid">
              <div className="storage-stat">
                <div className="storage-stat-label">Total Records</div>
                <div className="storage-stat-value">{students.length}</div>
              </div>
              <div className="storage-stat">
                <div className="storage-stat-label">Active Records</div>
                <div className="storage-stat-value">{activeCount}</div>
              </div>
              <div className="storage-stat">
                <div className="storage-stat-label">Storage Used</div>
                <div className="storage-stat-value">{formattedSize}</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
