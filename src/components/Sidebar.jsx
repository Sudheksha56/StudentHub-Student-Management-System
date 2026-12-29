import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Settings,
  GraduationCap,
  X,
  Database,
} from 'lucide-react';
import { getInitials } from '../utils/constants';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users, showCount: true },
  { id: 'add-student', label: 'Add Student', icon: UserPlus },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeView,
  onNavigate,
  isOpen,
  onClose,
  studentCount,
  adminName,
  institutionName,
  apiStatus = 'checking',
}) {
  const handleSelect = (viewId) => {
    onNavigate(viewId);
    onClose();
  };

  const statusMeta =
    apiStatus === 'connected'
      ? { label: 'MySQL API Online', sub: 'Module 04 · Live sync', cls: 'online' }
      : apiStatus === 'offline'
        ? { label: 'API Offline', sub: 'Check backend server', cls: 'offline' }
        : { label: 'Connecting...', sub: 'Checking API health', cls: 'checking' };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-header">
          <button
            type="button"
            className="brand"
            onClick={() => handleSelect('dashboard')}
            aria-label="Go to StudentHub Dashboard"
          >
            <div className="brand-mark">
              <GraduationCap size={22} strokeWidth={2.2} />
            </div>
            <div className="brand-text">
              <span className="brand-name">StudentHub</span>
              <span className="brand-tag">Admin Portal</span>
            </div>
          </button>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Menu</div>
          {NAV_ITEMS.map(({ id, label, icon: Icon, showCount }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleSelect(id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={19} className="nav-icon" />
                <span>{label}</span>
                {showCount && <span className="nav-badge">{studentCount}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-summary-card">
            <div className={`sidebar-summary-icon ${statusMeta.cls}`}>
              <Database size={16} />
            </div>
            <div>
              <div className="sidebar-summary-title">{statusMeta.label}</div>
              <div className="sidebar-summary-sub">{statusMeta.sub}</div>
            </div>
          </div>

          <div className="sidebar-admin">
            <div className="avatar avatar-admin">{getInitials(adminName)}</div>
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-admin-name" title={adminName}>
                {adminName}
              </div>
              <div className="sidebar-admin-role" title={institutionName}>
                {institutionName}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
