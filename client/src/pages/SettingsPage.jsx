import { useState } from 'react';
import { Download, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { applicationApi } from '../api/applications.api';
import { useToast } from '../hooks/useToast';
import { exportApplicationsToCsv } from '../utils/exportCsv';
import { formatDate } from '../utils/formatters';
import Toast from '../components/common/Toast';

export default function SettingsPage() {
  const { user, updateProfile, logout } = useAuth();
  const { toast, showToast, clearToast } = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    targetRole: user?.targetRole || '',
    weeklyGoal: user?.weeklyGoal || 10,
  });
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        targetRole: form.targetRole.trim(),
        weeklyGoal: Number(form.weeklyGoal) || 10,
      });
      showToast('Profile settings saved');
    } catch (err) {
      setError(err.message);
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

  return (
    <div style={{ maxWidth: 760 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your profile, weekly application target, and exported workspace data.
          </p>
        </div>
      </div>

      <div className="list-stack" style={{ gap: 18 }}>
        <section className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="card-title">Profile &amp; career target</h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                Displayed in your sidebar and used to calculate weekly goal progress.
              </p>
            </div>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSave} className="list-stack" style={{ gap: 14 }}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="set-name">
                  Full name
                </label>
                <input
                  id="set-name"
                  type="text"
                  className="input"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="set-email">
                  Email address
                </label>
                <input
                  id="set-email"
                  type="email"
                  className="input"
                  disabled
                  value={user?.email || ''}
                  style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="set-role">
                  Target role
                </label>
                <input
                  id="set-role"
                  type="text"
                  className="input"
                  placeholder="Full-Stack Engineer"
                  value={form.targetRole}
                  onChange={(e) => setForm((f) => ({ ...f, targetRole: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="set-goal">
                  Weekly application goal
                </label>
                <input
                  id="set-goal"
                  type="number"
                  min={1}
                  max={100}
                  className="input tabular"
                  value={form.weeklyGoal}
                  onChange={(e) => setForm((f) => ({ ...f, weeklyGoal: e.target.value }))}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-header" style={{ marginBottom: 8 }}>
            <div>
              <h2 className="card-title">Data export</h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                Download your tracked applications, stages, salaries, and contact info as CSV.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={exporting}
              onClick={handleExport}
            >
              <Download size={14} />
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>
        </section>

        <section className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={18} style={{ color: 'var(--accent)' }} />
              <div>
                <div className="card-title">Active session</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Signed in with JWT authentication · Account created{' '}
                  <span className="mono">{formatDate(user?.createdAt)}</span>
                </div>
              </div>
            </div>

            <button type="button" className="btn btn-danger btn-sm" onClick={logout}>
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </section>
      </div>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
