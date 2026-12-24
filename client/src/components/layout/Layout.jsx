import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandMark from '../common/BrandMark';
import CommandPalette from './CommandPalette';

export default function Layout() {
  const { user, logout } = useAuth();
  const [paletteOpen, setPaletteOpen] = useState(false);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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

        <button
          type="button"
          className="sidebar-search-btn"
          onClick={() => setPaletteOpen(true)}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Search size={14} strokeWidth={1.85} />
            Quick jump...
          </span>
          <kbd className="kbd">Ctrl K</kbd>
        </button>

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

          <div className="nav-section-label" style={{ marginTop: 14 }}>
            Account
          </div>
          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Settings size={16} strokeWidth={1.85} />
            <span>Settings</span>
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

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
