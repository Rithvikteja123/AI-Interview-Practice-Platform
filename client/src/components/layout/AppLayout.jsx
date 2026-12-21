import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Plus, LogIn, Clock, User, Settings,
  LogOut, ChevronLeft, ChevronRight, Briefcase, GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../common/Logo';

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const isInterviewer = user?.role === 'interviewer';

  // Role-customized navigation items
  const NAV_ITEMS = isInterviewer
    ? [
        { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/create',     icon: Plus,            label: 'Create Interview' },
        { to: '/sessions',   icon: Clock,           label: 'Interview Reports' },
        { to: '/profile',    icon: User,            label: 'Profile' },
        { to: '/settings',   icon: Settings,        label: 'Settings' },
      ]
    : [
        { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/join',       icon: LogIn,           label: 'Join Room' },
        { to: '/sessions',   icon: Clock,           label: 'Session History' },
        { to: '/profile',    icon: User,            label: 'Profile' },
        { to: '/settings',   icon: Settings,        label: 'Settings' },
      ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div className={`app-layout ${collapsed ? 'app-layout--collapsed' : ''}`}>
      {/* ── Sidebar ─────────────────────────────── */}
      <aside className="app-sidebar">
        {/* Logo */}
        <div className="app-sidebar__logo">
          <Logo size="small" showWordmark={!collapsed} />
        </div>

        {/* Collapse toggle */}
        <button
          className="app-sidebar__collapse-btn"
          onClick={() => setCollapsed(c => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        {/* Nav links */}
        <nav className="app-sidebar__nav" aria-label="App navigation">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `app-sidebar__link ${isActive ? 'app-sidebar__link--active' : ''}`
              }
              title={collapsed ? label : undefined}
            >
              <Icon size={18} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="app-sidebar__footer">
          <div className="app-sidebar__user">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name}
                className="app-sidebar__avatar"
              />
            ) : (
              <div className="app-sidebar__avatar app-sidebar__avatar--initials">
                {initials}
              </div>
            )}
            {!collapsed && (
              <div className="app-sidebar__user-info">
                <span className="app-sidebar__user-name">{user?.name}</span>
                <span className="app-sidebar__user-role">
                  {isInterviewer ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', color: '#8b5cf6' }}>
                      <Briefcase size={11} /> Interviewer
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', color: '#0ea5e9' }}>
                      <GraduationCap size={11} /> Student
                    </span>
                  )}
                </span>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="app-sidebar__logout"
            title="Sign out"
          >
            <LogOut size={16} />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* ── Main content ────────────────────────── */}
      <main className="app-main">
        {children}
      </main>
    </div>
  );
};

export default AppLayout;
