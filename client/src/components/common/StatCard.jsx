export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
  iconBg,
  iconColor,
}) {
  return (
    <div className="stat-card" style={{ '--stat-accent': accent }}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div
            className="stat-icon-box"
            style={{
              background: iconBg || '#eff6ff',
              color: iconColor || '#1d4ed8',
            }}
          >
            <Icon size={17} strokeWidth={2} />
          </div>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}
