import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Download, Globe, Lock, LogOut, ShieldCheck, Sun } from 'lucide-react';
import BrandMark from '../components/common/BrandMark';
import { useAuth } from '../context/AuthContext';
import { applicationApi } from '../api/applications.api';
import { useToast } from '../hooks/useToast';
import { exportApplicationsToCsv } from '../utils/exportCsv';
import Toast from '../components/common/Toast';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const { toast, showToast, clearToast } = useToast();
  const [editingProfile, setEditingProfile] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    targetRole: user?.targetRole || '',
    weeklyGoal: user?.weeklyGoal || 10,
  });
  const [timezone, setTimezone] = useState(
    () => localStorage.getItem('trackhire_tz') || 'Asia/Kolkata'
  );
  const [theme, setTheme] = useState(
    () => localStorage.getItem('trackhire_theme') || 'light'
  );
  const [notifications, setNotifications] = useState(
    () => localStorage.getItem('trackhire_notify') !== 'false'
  );
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  const initial = (user?.name || 'U').charAt(0).toUpperCase();

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim() || user?.name,
        targetRole: form.targetRole.trim(),
        weeklyGoal: Number(form.weeklyGoal) || 10,
      });
      localStorage.setItem('trackhire_tz', timezone);
      localStorage.setItem('trackhire_theme', theme);
      localStorage.setItem('trackhire_notify', String(notifications));
      document.documentElement.setAttribute('data-theme', theme);
      setEditingProfile(false);
      showToast('Settings saved');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await applicationApi.list({ limit: 100 });
      exportApplicationsToCsv(data.items || []);
      showToast(`Exported ${(data.items || []).length} applications to CSV`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('trackhire_theme', nextTheme);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your account and preferences</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={saving}
          onClick={handleSaveAll}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="settings-layout">
        {/* Col 1: Profile + Notifications */}
        <div className="list-stack" style={{ gap: 16 }}>
          <section className="card">
            <h2 className="card-title" style={{ marginBottom: 18 }}>
              Profile
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <div className="avatar-lg">{initial}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.name}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.email}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setEditingProfile((v) => !v)}
              >
                {editingProfile ? 'Done' : 'Edit Profile'}
              </button>
            </div>

            {editingProfile && (
              <div className="form-grid" style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <div className="form-group full">
                  <label className="form-label">Full name</label>
                  <input
                    className="input"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Target role</label>
                  <input
                    className="input"
                    value={form.targetRole}
                    onChange={(e) => setForm((f) => ({ ...f, targetRole: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Weekly goal</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    className="input tabular"
                    value={form.weeklyGoal}
                    onChange={(e) => setForm((f) => ({ ...f, weeklyGoal: e.target.value }))}
                  />
                </div>
              </div>
            )}
          </section>

          <section className="card">
            <h2 className="card-title" style={{ marginBottom: 10 }}>
              Notifications
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Get notified about important updates
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={notifications}
                className={`toggle-switch ${notifications ? 'is-on' : ''}`}
                onClick={() => setNotifications((v) => !v)}
              >
                <span className="toggle-knob" />
              </button>
            </div>
          </section>
        </div>

        {/* Col 2: Preferences */}
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 18 }}>
            Preferences
          </h2>

          <div className="list-stack" style={{ gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, color: 'var(--text-secondary)' }}>
                <Globe size={15} /> Time Zone
              </span>
              <select
                className="select select-inline"
                style={{ minWidth: 150 }}
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
              >
                <option value="Asia/Kolkata">(GMT+05:30) India</option>
                <option value="UTC">(GMT+00:00) UTC</option>
                <option value="America/New_York">(GMT-05:00) New York</option>
                <option value="America/Los_Angeles">(GMT-08:00) SF</option>
                <option value="Europe/London">(GMT+00:00) London</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, color: 'var(--text-secondary)' }}>
                <Sun size={15} /> Theme
              </span>
              <select
                className="select select-inline"
                style={{ minWidth: 150 }}
                value={theme}
                onChange={(e) => handleThemeChange(e.target.value)}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
          </div>
        </section>

        {/* Col 3: Security & Data */}
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 16 }}>
            Account Security
          </h2>
          <div className="list-stack" style={{ gap: 10 }}>
            <button
              type="button"
              className="list-row"
              style={{ width: '100%', cursor: 'pointer', padding: '10px 12px' }}
              onClick={() => showToast('Password reset requires email/SMTP setup.')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 500 }}>
                <Lock size={14} /> Change Password
              </span>
            </button>

            <div className="list-row" style={{ padding: '10px 12px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 500 }}>
                <ShieldCheck size={14} style={{ color: '#059669' }} /> JWT Session
              </span>
              <span className="badge" style={{ background: '#ecfdf5', color: '#059669' }}>
                Active
              </span>
            </div>

            <h3 className="card-title" style={{ marginTop: 10, fontSize: 13.5 }}>
              Data Management
            </h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%' }}
              disabled={exporting}
              onClick={handleExport}
            >
              <Download size={14} />
              {exporting ? 'Exporting...' : 'Export My Data'}
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              style={{ width: '100%' }}
              onClick={logout}
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </section>

        {/* Col 4: Brand Promo Card */}
        <div
          className="promo-card"
          role="button"
          tabIndex={0}
          onClick={() => navigate('/applications')}
          onKeyDown={(e) => {
            if (e.key === 'Enter') navigate('/applications');
          }}
        >
          <BrandMark size={42} />
          <div>
            <div style={{ fontSize: 19, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em' }}>
              TrackHire
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              Build. Apply. Grow.
            </div>
            <div className="promo-arrow-circle" style={{ marginTop: 16 }}>
              <ArrowRight size={17} className="arrow-slide" />
            </div>
          </div>
        </div>
      </div>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
