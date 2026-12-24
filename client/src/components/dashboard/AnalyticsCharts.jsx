import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getStageMeta } from '../../constants/pipeline';

export function PipelineStageChart({ stageBreakdown }) {
  const chartData = (stageBreakdown || []).map((item) => {
    const meta = getStageMeta(item.stage);
    return {
      name: meta.label,
      count: item.count,
      color: meta.color,
    };
  });

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Pipeline Stage Breakdown</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            Live count of applications across every hiring stage
          </p>
        </div>
      </div>

      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: '#64748b' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 12, fill: '#64748b' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                fontSize: 13,
              }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={44}>
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function SourceEffectivenessCard({ sourceEffectiveness }) {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Channel & Source Effectiveness</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            Which job channels yield the highest recruiter response rate
          </p>
        </div>
      </div>

      {!sourceEffectiveness?.length ? (
        <div className="empty-state" style={{ padding: 24 }}>
          Add applications to analyze source performance.
        </div>
      ) : (
        <div className="list-stack" style={{ gap: 14 }}>
          {sourceEffectiveness.map((item) => (
            <div key={item.source}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  marginBottom: 5,
                }}
              >
                <strong>{item.source}</strong>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {item.responseRate}% response · {item.total} app
                  {item.total > 1 ? 's' : ''}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(100, item.responseRate)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
