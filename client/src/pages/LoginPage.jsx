import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/layout/AuthShell';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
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

  return (
    <AuthShell>
      <h1 className="auth-heading">Welcome back</h1>
      <p className="auth-subcopy">Sign in to continue your journey</p>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div
          style={{
            background: 'var(--brand-soft)',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            padding: '9px 12px',
            borderRadius: 9,
            fontSize: 12.5,
            marginBottom: 14,
          }}
        >
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="list-stack" style={{ gap: 14 }}>
        <div className="input-icon-wrap">
          <Mail size={16} className="input-icon-left" />
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            className="input input-with-icon"
            required
            aria-label="Email address"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
        </div>

        <div className="input-icon-wrap password-field">
          <Lock size={16} className="input-icon-left" />
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            className="input input-with-icon"
            required
            aria-label="Password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          />
          <button
            type="button"
            className="password-toggle"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="auth-meta-row">
          <label className="auth-remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Remember me</span>
          </label>
          <button
            type="button"
            className="auth-link"
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13 }}
            onClick={() =>
              setNotice('Password reset via email requires SMTP configuration.')
            }
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          className="btn btn-primary auth-submit"
          disabled={submitting}
        >
          <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
          {!submitting && <ArrowRight size={16} className="arrow-slide" />}
        </button>
      </form>

      <p className="auth-switch">
        Don&apos;t have an account? <Link to="/register">Create one</Link>
      </p>
    </AuthShell>
  );
}
