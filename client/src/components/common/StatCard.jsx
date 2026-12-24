import { ArrowUpRight } from 'lucide-react';

export default function StatCard({
  label,
  value,
  trend,
  icon: Icon,
  iconBg = '#eef2ff',
  iconColor = '#4f46e5',
  sparkColor = '#6366f1',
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

      <div className="stat-bottom">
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

        <svg
          className="stat-sparkline"
          viewBox="0 0 68 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 22 C14 20, 20 14, 30 16 C40 18, 46 8, 66 5"
            stroke={sparkColor}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M2 22 C14 20, 20 14, 30 16 C40 18, 46 8, 66 5 L66 28 L2 28 Z"
            fill={sparkColor}
            fillOpacity="0.1"
          />
        </svg>
      </div>
    </div>
  );
}
