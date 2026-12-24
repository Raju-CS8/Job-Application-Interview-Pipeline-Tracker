import BrandMark from '../common/BrandMark';

export default function AuthShell({ children }) {
  return (
    <div className="auth-split">
      <section className="auth-form-pane">
        <div className="auth-brand-row">
          <BrandMark size={28} />
          <span className="auth-brand-name">TrackHire</span>
        </div>

        <div className="auth-form-inner">{children}</div>

        <div className="auth-footnote">
          <span>TrackHire · Career pipeline workspace</span>
          <span className="mono">v1.0</span>
        </div>
      </section>

      <aside className="auth-visual-pane" aria-hidden="true">
        <div>
          <div className="auth-visual-kicker">Structured job search</div>
          <h2 className="auth-visual-title">
            Every application, interview round, and follow-up in one place.
          </h2>
          <p className="auth-visual-desc">
            Replace scattered spreadsheets with a clear stage-by-stage pipeline,
            response-rate analytics, and timestamped interview history.
          </p>

          <div className="auth-preview-frame">
            <div className="auth-preview-bar">
              <span>PIPELINE / Q4</span>
              <span>ACTIVE WORKSPACE</span>
            </div>
            <div className="auth-preview-metrics">
              <div className="auth-preview-metric">
                <span>Applications</span>
                <strong>24</strong>
              </div>
              <div className="auth-preview-metric">
                <span>Response rate</span>
                <strong>42%</strong>
              </div>
              <div className="auth-preview-metric">
                <span>Upcoming rounds</span>
                <strong>3</strong>
              </div>
            </div>
            <div className="auth-preview-rows">
              <div className="auth-preview-row">
                <span className="auth-preview-co">Stripe</span>
                <span className="auth-preview-role">Frontend Engineer</span>
                <span className="auth-preview-stage is-interview">interview</span>
              </div>
              <div className="auth-preview-row">
                <span className="auth-preview-co">Atlassian</span>
                <span className="auth-preview-role">Full-Stack Engineer</span>
                <span className="auth-preview-stage is-offer">offer</span>
              </div>
              <div className="auth-preview-row">
                <span className="auth-preview-co">Linear</span>
                <span className="auth-preview-role">Product Engineer</span>
                <span className="auth-preview-stage">screening</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-visual-specs">
          <div>
            <strong>Isolated workspaces</strong>
            JWT-authenticated per-user data
          </div>
          <div>
            <strong>Audit history</strong>
            Automatic stage transition logs
          </div>
          <div>
            <strong>Funnel metrics</strong>
            Live source &amp; stage analytics
          </div>
        </div>
      </aside>
    </div>
  );
}
