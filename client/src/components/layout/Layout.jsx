import { NavLink, Outlet } from 'react-router-dom';
import { Briefcase, CalendarClock, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandMark from '../common/BrandMark';

export default function Layout() {
  const { user, logout } = useAuth();
  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <BrandMark size={26} />
          <div>
            <div className="brand-title">TrackHire</div>
            <div className="brand-sub">Pipeline workspace</div>
          </div>
        </div>

        <nav className="nav-links" aria-label="Primary">
          <div className="nav-section-label">Workspace</div>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={16} strokeWidth={1.85} />
            <span>Overview</span>
          </NavLink>
          <NavLink
            to="/applications"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Briefcase size={16} strokeWidth={1.85} />
            <span>Applications</span>
          </NavLink>
          <NavLink
            to="/interviews"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <CalendarClock size={16} strokeWidth={1.85} />
            <span>Interviews</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar">{initials}</div>
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.targetRole || user?.email}</div>
            </div>
          </div>
          <button type="button" className="btn btn-sidebar-logout" onClick={logout}>
            <LogOut size={15} strokeWidth={1.85} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
