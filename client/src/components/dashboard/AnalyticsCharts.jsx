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
          <h3 className="card-title">Pipeline distribution</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
            Active applications across every hiring stage
          </p>
        </div>
      </div>

      <div style={{ width: '100%', height: 256 }}>
        <ResponsiveContainer>
          <BarChart data={chartData} margin={{ top: 6, right: 8, left: -20, bottom: 2 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="#e4e4de" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11.5, fill: '#71716a' }}
              axisLine={{ stroke: '#e4e4de' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11.5, fill: '#71716a' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: '#f6f6f4' }}
              contentStyle={{
                borderRadius: 6,
                border: '1px solid #cfcfc7',
                backgroundColor: '#ffffff',
                fontSize: 12.5,
                boxShadow: '0 4px 12px rgba(20,20,19,0.08)',
              }}
            />
            <Bar dataKey="count" radius={[3, 3, 0, 0]} maxBarSize={38}>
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
          <h3 className="card-title">Source response rate</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
            Channels generating replies and interview invites
          </p>
        </div>
      </div>

      {!sourceEffectiveness?.length ? (
        <div className="empty-state" style={{ padding: 28 }}>
          Add applications to track channel effectiveness.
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
                <span style={{ fontWeight: 500, color: 'var(--text)' }}>{item.source}</span>
                <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {item.responseRate}% · {item.total} role{item.total > 1 ? 's' : ''}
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
