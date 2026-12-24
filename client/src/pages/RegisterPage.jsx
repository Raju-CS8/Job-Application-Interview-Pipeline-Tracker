import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Target, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    targetRole: 'Full-Stack Developer',
    weeklyGoal: 10,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        ...form,
        weeklyGoal: Number(form.weeklyGoal) || 10,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
          <div className="brand-icon">
            <Target size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 19 }}>TrackHire</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Organize your job search end to end
            </div>
          </div>
        </div>

        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Create account</h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginBottom: 20 }}>
          Set your target role and weekly application goal to get started.
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="list-stack" style={{ gap: 13 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              className="input"
              required
              minLength={2}
              placeholder="Raju Kumar"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              className="input"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Password (min. 6 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              className="input"
              required
              minLength={6}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-role">
                Target role
              </label>
              <input
                id="reg-role"
                type="text"
                className="input"
                placeholder="MERN Engineer"
                value={form.targetRole}
                onChange={(e) => setForm((f) => ({ ...f, targetRole: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-goal">
                Weekly goal
              </label>
              <input
                id="reg-goal"
                type="number"
                min={1}
                max={100}
                className="input"
                value={form.weeklyGoal}
                onChange={(e) => setForm((f) => ({ ...f, weeklyGoal: e.target.value }))}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '10px 16px', marginTop: 4 }}
            disabled={submitting}
          >
            <span>{submitting ? 'Creating account...' : 'Create workspace'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <p
          style={{
            marginTop: 20,
            textAlign: 'center',
            fontSize: 13.5,
            color: 'var(--text-secondary)',
          }}
        >
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
