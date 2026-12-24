export default function StatCard({ label, value, hint, icon: Icon, tint, iconColor }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div
            className="stat-icon"
            style={{ backgroundColor: tint || 'var(--primary-soft)', color: iconColor || 'var(--primary)' }}
          >
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}
