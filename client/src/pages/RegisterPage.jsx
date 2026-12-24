import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/layout/AuthShell';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    targetRole: '',
    weeklyGoal: 10,
  });
  const [showPassword, setShowPassword] = useState(false);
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
        targetRole: form.targetRole.trim() || 'Full-Stack Developer',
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
    <AuthShell>
      <h1 className="auth-heading">Create your account</h1>
      <p className="auth-subcopy">
        Set up a personal workspace to track roles, interviews, and progress.
      </p>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="list-stack" style={{ gap: 14 }}>
        <div className="form-group">
          <label className="form-label" htmlFor="reg-name">
            Full name
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            className="input"
            required
            minLength={2}
            placeholder="Alex Rivera"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-email">
            Email
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            className="input"
            required
            placeholder="name@domain.com"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-password">
            Password
          </label>
          <div className="password-field">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className="input"
              required
              minLength={6}
              placeholder="At least 6 characters"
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
        </div>

        <div className="form-grid" style={{ gap: 12 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-role">
              Target role
            </label>
            <input
              id="reg-role"
              type="text"
              className="input"
              placeholder="Software Engineer"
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
              className="input tabular"
              value={form.weeklyGoal}
              onChange={(e) => setForm((f) => ({ ...f, weeklyGoal: e.target.value }))}
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary auth-submit"
          disabled={submitting}
        >
          {submitting ? 'Creating account...' : 'Create workspace'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}
