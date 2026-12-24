import BrandMark from '../common/BrandMark';

export default function AuthShell({ children }) {
  return (
    <div className="auth-split">
      <section className="auth-form-pane">
        <div className="auth-brand-row">
          <BrandMark size={28} theme="light" />
          <span className="auth-brand-name">TrackHire</span>
        </div>

        <div className="auth-form-inner">{children}</div>
      </section>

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
        <div className="auth-hero-copy">
          <h2 className="auth-hero-title">
            Build your
            <br />
            career with
            <br />
            TrackHire
          </h2>
        </div>
      </aside>
    </div>
  );
}
