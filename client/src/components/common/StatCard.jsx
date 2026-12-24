import { ArrowUpRight } from 'lucide-react';

export default function StatCard({
  label,
  value,
  trend,
  icon: Icon,
  iconBg = '#eff6ff',
  iconColor = '#2563eb',
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <div
          className="stat-icon-box"
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          {Icon && <Icon size={16} strokeWidth={2} />}
        </div>
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value-row">
        <span className="stat-value">{value}</span>
        {trend ? (
          <span className="stat-trend">
            <ArrowUpRight size={13} />
            {trend}
          </span>
        ) : (
          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>–</span>
        )}
      </div>
    </div>
  );
}
