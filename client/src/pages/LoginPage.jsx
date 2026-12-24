import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Target, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setForm({ email: 'demo@trackhire.dev', password: 'Password123' });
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
              Job Application & Interview Pipeline Tracker
            </div>
          </div>
        </div>

        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Welcome back</h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginBottom: 20 }}>
          Sign in to manage your active applications, interviews, and analytics.
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="list-stack" style={{ gap: 14 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              className="input"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="input"
              required
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '10px 16px', marginTop: 4 }}
            disabled={submitting}
          >
            <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="auth-demo-box">
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Demo workspace credentials</div>
          <div>Email: <code>demo@trackhire.dev</code> · Password: <code>Password123</code></div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 8 }}
            onClick={fillDemo}
          >
            Fill Demo Credentials
          </button>
        </div>

        <p
          style={{
            marginTop: 20,
            textAlign: 'center',
            fontSize: 13.5,
            color: 'var(--text-secondary)',
          }}
        >
          New to TrackHire?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
