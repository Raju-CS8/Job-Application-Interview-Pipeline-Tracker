import { useEffect, useState } from 'react';
import { BarChart3, Briefcase, CalendarClock, Moon, Sun, Trophy } from 'lucide-react';
import BrandMark from '../common/BrandMark';

export default function AuthShell({ children }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('trackhire_theme') || 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('trackhire_theme', theme);
  }, [theme]);

  return (
    <div className="auth-split">
      <aside className="auth-hero-pane" aria-hidden="true">
        <img
          src="/auth-hero.jpg"
          alt=""
          className="auth-hero-img"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="auth-hero-scrim" />

        <div className="auth-hero-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BrandMark size={30} />
            <span style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.025em' }}>
              TrackHire
            </span>
          </div>

          <h2 className="auth-hero-title">
            Your Career.
            <br />
            <span className="auth-hero-accent">One Dashboard.</span>
          </h2>
          <p className="auth-hero-tagline">Track. Plan. Get Hired.</p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <Briefcase size={16} />
              </span>
              <span>Track all your applications in one pipeline</span>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <CalendarClock size={16} />
              </span>
              <span>Prepare for interviews with smart reminders</span>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <BarChart3 size={16} />
              </span>
              <span>Get insights &amp; stay motivated every stage</span>
            </div>
          </div>
        </div>

        <div className="auth-trust-pill">
          <Trophy size={20} style={{ color: '#fbbf24', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 600, color: '#ffffff' }}>
              Stay focused from apply to offer
            </div>
            <div style={{ fontSize: 12, color: '#a7f3d0' }}>
              Stage-aware encouragement built into your workflow
            </div>
          </div>
        </div>
      </aside>

      <section className="auth-form-pane">
        <button
          type="button"
          className="auth-theme-pill"
          onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        >
          {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
          <span>{theme === 'light' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <div className="auth-form-inner">
          <div className="auth-center-brand">
            <BrandMark size={38} />
            <span>TrackHire</span>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
