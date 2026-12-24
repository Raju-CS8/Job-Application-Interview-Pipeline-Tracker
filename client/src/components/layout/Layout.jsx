import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CalendarClock,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandMark from '../common/BrandMark';
import CommandPalette from './CommandPalette';

const MAIN_NAV = [
  { to: '/', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/interviews', label: 'Interviews', icon: CalendarClock },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem('trackhire_theme') || 'light'
  );

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('trackhire_theme', theme);
  }, [theme]);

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

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <BrandMark size={28} theme="dark" />
          <span className="brand-title">TrackHire</span>
        </div>

        <nav className="nav-links" aria-label="Primary">
          {MAIN_NAV.map(({ to, end, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} strokeWidth={1.85} />
              <span>{label}</span>
            </NavLink>
          ))}

          <div className="nav-divider" />

          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Settings size={17} strokeWidth={1.85} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div
            className="user-pill"
            role="button"
            tabIndex={0}
            onClick={() => navigate('/settings')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') navigate('/settings');
            }}
          >
            <div className="avatar">{initials}</div>
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
            </div>
            <ChevronDown size={14} style={{ color: '#94a3b8' }} />
          </div>
          <button type="button" className="btn btn-sidebar-logout" onClick={logout}>
            <LogOut size={15} strokeWidth={1.85} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button
            type="button"
            className="topbar-search"
            onClick={() => setPaletteOpen(true)}
          >
            <Search size={15} />
            <span>Search companies, roles...</span>
            <kbd className="kbd">Ctrl K</kbd>
          </button>

          <div className="topbar-actions">
            <button
              type="button"
              className="topbar-icon-btn"
              title="Notifications"
              aria-label="View interviews and reminders"
              onClick={() => navigate('/interviews')}
            >
              <Bell size={17} strokeWidth={1.85} />
            </button>
            <button
              type="button"
              className="topbar-icon-btn"
              title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              aria-label="Toggle theme"
              onClick={toggleTheme}
            >
              {theme === 'light' ? (
                <Sun size={17} strokeWidth={1.85} />
              ) : (
                <Moon size={17} strokeWidth={1.85} />
              )}
            </button>
          </div>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
