import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  Settings,
} from 'lucide-react';
import { applicationApi } from '../../api/applications.api';
import { useAuth } from '../../context/AuthContext';
import CompanyMonogram from '../common/CompanyMonogram';

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [apps, setApps] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    setTimeout(() => inputRef.current?.focus(), 20);

    applicationApi
      .list({ limit: 50, sortBy: 'updatedAt', sortOrder: 'desc' })
      .then((res) => setApps(res.items || []))
      .catch(() => setApps([]));
  }, [open]);

  const actions = useMemo(
    () => [
      {
        id: 'nav-overview',
        group: 'Navigation',
        label: 'Go to Overview',
        hint: 'Dashboard & analytics',
        icon: LayoutDashboard,
        run: () => navigate('/'),
      },
      {
        id: 'nav-applications',
        group: 'Navigation',
        label: 'Go to Applications',
        hint: 'Pipeline board & table',
        icon: Briefcase,
        run: () => navigate('/applications'),
      },
      {
        id: 'action-new-app',
        group: 'Actions',
        label: 'New application',
        hint: 'Add a role to your pipeline',
        icon: Plus,
        run: () => navigate('/applications?new=1'),
      },
      {
        id: 'nav-interviews',
        group: 'Navigation',
        label: 'Go to Interviews',
        hint: 'Upcoming & completed rounds',
        icon: CalendarClock,
        run: () => navigate('/interviews'),
      },
      {
        id: 'nav-settings',
        group: 'Navigation',
        label: 'Account settings',
        hint: 'Profile & weekly goal',
        icon: Settings,
        run: () => navigate('/settings'),
      },
      {
        id: 'action-logout',
        group: 'Account',
        label: 'Sign out',
        hint: 'End current session',
        icon: LogOut,
        run: () => logout(),
      },
    ],
    [navigate, logout]
  );

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedActions = actions.filter(
      (a) =>
        !q ||
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q)
    );

    const matchedApps = apps
      .filter(
        (app) =>
          !q ||
          app.company.toLowerCase().includes(q) ||
          app.role.toLowerCase().includes(q) ||
          app.status.toLowerCase().includes(q)
      )
      .slice(0, q ? 8 : 4)
      .map((app) => ({
        id: `app-${app._id}`,
        group: 'Applications',
        label: app.company,
        hint: `${app.role} · ${app.status}`,
        company: app.company,
        run: () => navigate(`/applications?open=${app._id}`),
      }));

    return [...matchedActions, ...matchedApps];
  }, [actions, apps, query, navigate]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(items.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, items, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div className="cmd-backdrop" onClick={onClose}>
      <div
        className="cmd-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmd-input-row">
          <Search size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            placeholder="Search applications or jump to a view..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd className="kbd">ESC</kbd>
        </div>

        <div className="cmd-list">
          {items.length === 0 ? (
            <div className="cmd-empty">No matching commands or applications.</div>
          ) : (
            items.map((item, idx) => {
              const prevGroup = idx > 0 ? items[idx - 1].group : null;
              const showGroup = item.group !== prevGroup;
              const Icon = item.icon;
              return (
                <div key={item.id}>
                  {showGroup && <div className="cmd-group-label">{item.group}</div>}
                  <button
                    type="button"
                    className={`cmd-item ${idx === activeIndex ? 'is-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                  >
                    <div className="cmd-item-left">
                      {item.company ? (
                        <CompanyMonogram name={item.company} size={22} />
                      ) : (
                        <Icon size={15} strokeWidth={1.85} />
                      )}
                      <span className="cmd-item-label">{item.label}</span>
                    </div>
                    <span className="cmd-item-hint">{item.hint}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="cmd-footer">
          <span>
            <kbd className="kbd">↑</kbd> <kbd className="kbd">↓</kbd> navigate
          </span>
          <span>
            <kbd className="kbd">↵</kbd> select
          </span>
        </div>
      </div>
    </div>
  );
}
