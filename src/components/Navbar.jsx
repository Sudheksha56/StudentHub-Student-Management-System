import React, { useEffect, useRef, useState } from 'react';
import {
  Menu,
  Bell,
  Calendar,
  ChevronRight,
  Download,
  Settings,
  UserPlus,
  Trash2,
} from 'lucide-react';
import { formatCurrentDate, getInitials } from '../utils/constants';

const VIEW_META = {
  dashboard: { title: 'Dashboard', breadcrumb: 'Overview' },
  students: { title: 'Students', breadcrumb: 'Student Directory' },
  'add-student': { title: 'Add Student', breadcrumb: 'New Registration' },
  settings: { title: 'Settings', breadcrumb: 'System Preferences' },
};

export default function Navbar({
  activeView,
  onToggleSidebar,
  onNavigate,
  onExportCSV,
  activityLog,
  unreadCount,
  onMarkNotificationsRead,
  onClearActivityLog,
  adminName,
  institutionName,
}) {
  const [openMenu, setOpenMenu] = useState(null); // 'notifications' | 'profile' | null
  const navRightRef = useRef(null);

  const meta = VIEW_META[activeView] || VIEW_META.dashboard;
  const currentDate = formatCurrentDate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRightRef.current && !navRightRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const toggleNotifications = () => {
    const next = openMenu === 'notifications' ? null : 'notifications';
    setOpenMenu(next);
    if (next === 'notifications' && unreadCount > 0) {
      onMarkNotificationsRead();
    }
  };

  const toggleProfile = () => {
    setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'));
  };

  const handleProfileAction = (action) => {
    setOpenMenu(null);
    action();
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="navbar-heading">
          <h1 className="page-title">{meta.title}</h1>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <button
              type="button"
              className="breadcrumb-link"
              onClick={() => onNavigate('dashboard')}
            >
              StudentHub
            </button>
            <ChevronRight size={13} className="breadcrumb-sep" />
            <span className="breadcrumb-current">{meta.breadcrumb}</span>
          </nav>
        </div>
      </div>

      <div className="navbar-right" ref={navRightRef}>
        <div className="date-pill" title="Current date">
          <Calendar size={15} />
          <span>{currentDate}</span>
        </div>

        {/* Notifications Popover */}
        <div className="navbar-popover-wrap">
          <button
            type="button"
            className={`icon-btn ${openMenu === 'notifications' ? 'active' : ''}`}
            onClick={toggleNotifications}
            aria-label="View recent activity notifications"
            aria-expanded={openMenu === 'notifications'}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="notification-dot" aria-label={`${unreadCount} unread`}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {openMenu === 'notifications' && (
            <div className="popover-panel" role="dialog" aria-label="Activity Notifications">
              <div className="popover-header">
                <span className="popover-title">Recent Activity</span>
                {activityLog.length > 0 && (
                  <button
                    type="button"
                    className="popover-action"
                    onClick={onClearActivityLog}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Trash2 size={12} /> Clear
                    </span>
                  </button>
                )}
              </div>

              <div className="popover-body">
                {activityLog.length === 0 ? (
                  <div className="popover-empty">
                    No recent activity yet. Changes to student records will appear here.
                  </div>
                ) : (
                  activityLog.map((item) => (
                    <div key={item.id} className="activity-item">
                      <span className={`activity-dot ${item.type || 'info'}`} />
                      <div>
                        <div className="activity-message">{item.message}</div>
                        <div className="activity-time">{item.timestamp}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Administrator Profile Menu */}
        <div className="navbar-popover-wrap">
          <button
            type="button"
            className={`profile-btn ${openMenu === 'profile' ? 'active' : ''}`}
            onClick={toggleProfile}
            aria-label="Open administrator menu"
            aria-expanded={openMenu === 'profile'}
          >
            <div className="avatar avatar-admin">{getInitials(adminName)}</div>
            <div className="profile-meta">
              <span className="profile-name">{adminName}</span>
              <span className="profile-role">Admin</span>
            </div>
          </button>

          {openMenu === 'profile' && (
            <div
              className="popover-panel profile-popover"
              role="menu"
              aria-label="Administrator Menu"
            >
              <div className="menu-profile-info">
                <div className="profile-name">{adminName}</div>
                <div className="profile-role">{institutionName}</div>
              </div>
              <div className="menu-list">
                <button
                  type="button"
                  className="menu-item"
                  role="menuitem"
                  onClick={() => handleProfileAction(() => onNavigate('add-student'))}
                >
                  <UserPlus size={16} />
                  <span>Register New Student</span>
                </button>
                <button
                  type="button"
                  className="menu-item"
                  role="menuitem"
                  onClick={() => handleProfileAction(onExportCSV)}
                >
                  <Download size={16} />
                  <span>Export Records (CSV)</span>
                </button>
                <button
                  type="button"
                  className="menu-item"
                  role="menuitem"
                  onClick={() => handleProfileAction(() => onNavigate('settings'))}
                >
                  <Settings size={16} />
                  <span>Account &amp; Data Settings</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
