import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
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
        Set up your workspace to track applications and interviews.
      </p>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="list-stack" style={{ gap: 13 }}>
        <div className="input-icon-wrap">
          <User size={16} className="input-icon-left" />
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            className="input input-with-icon"
            required
            minLength={2}
            aria-label="Full name"
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </div>

        <div className="input-icon-wrap">
          <Mail size={16} className="input-icon-left" />
          <input
            id="reg-email"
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
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            className="input input-with-icon"
            required
            minLength={6}
            aria-label="Password"
            placeholder="Password (min. 6 characters)"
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

        <div className="form-grid" style={{ gap: 10 }}>
          <div className="input-icon-wrap">
            <Briefcase size={15} className="input-icon-left" />
            <input
              id="reg-role"
              type="text"
              className="input input-with-icon"
              aria-label="Target role"
              placeholder="Target role"
              value={form.targetRole}
              onChange={(e) => setForm((f) => ({ ...f, targetRole: e.target.value }))}
            />
          </div>

          <input
            id="reg-goal"
            type="number"
            min={1}
            max={100}
            className="input tabular"
            aria-label="Weekly application goal"
            placeholder="Weekly goal"
            value={form.weeklyGoal}
            onChange={(e) => setForm((f) => ({ ...f, weeklyGoal: e.target.value }))}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary auth-submit"
          style={{ marginTop: 4 }}
          disabled={submitting}
        >
          <span>{submitting ? 'Creating account...' : 'Create account'}</span>
          {!submitting && <ArrowRight size={16} />}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}
