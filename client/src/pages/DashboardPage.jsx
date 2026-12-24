import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  FileText,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { analyticsApi } from '../api/analytics.api';
import { getStageMeta } from '../constants/pipeline';
import { formatDateTime } from '../utils/formatters';
import StatCard from '../components/common/StatCard';
import CompanyMonogram from '../components/common/CompanyMonogram';
import { DashboardSkeleton } from '../components/common/Skeleton';

const RADAR_STAGES = ['applied', 'interview', 'offer', 'rejected', 'withdrawn'];

function getCountdownLabel(dateStr) {
  const target = new Date(dateStr);
  const diffDays = Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'In 1 day';
  return `In ${diffDays} days`;
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState('30');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    analyticsApi
      .getOverview()
      .then((overview) => setData(overview))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const stageCounts = useMemo(() => {
    const map = new Map();
    (data?.stageBreakdown || []).forEach((s) => map.set(s.stage, s.count));
    return map;
  }, [data]);

  const radarData = useMemo(
    () =>
      RADAR_STAGES.map((stageId) => {
        const meta = getStageMeta(stageId);
        return {
          name: meta.label,
          value: stageCounts.get(stageId) || 0,
          color: meta.color,
        };
      }),
    [stageCounts]
  );

  const activeRadarData = radarData.filter((d) => d.value > 0);
  const summary = data?.summary || {};
  const upcoming = data?.upcomingInterviews || [];

  const nextStep = upcoming[0]
    ? {
        title: `Prepare for your ${upcoming[0].company} interview`,
        subtitle: `${upcoming[0].roundName} · ${formatDateTime(upcoming[0].scheduledAt)}`,
        cta: 'Start Prep',
        to: '/interviews',
      }
    : (summary.totalApplications || 0) === 0
      ? {
          title: 'Add your first application to start tracking',
          subtitle: 'Build momentum — every great offer starts with one application.',
          cta: 'Add Application',
          to: '/applications?new=1',
        }
      : {
          title: 'Review active applications & follow up',
          subtitle: 'A timely follow-up can double your response rate.',
          cta: 'Open Pipeline',
          to: '/applications',
        };

  const motivationCopy =
    summary.offersCount > 0
      ? {
          title: 'You landed an offer!',
          desc: 'Huge congratulations — wishing you unstoppable growth and future success.',
        }
      : upcoming.length > 0
        ? {
            title: 'Go rock your interviews!',
            desc: 'You earned these rounds — stay calm, trust your prep, and shine.',
          }
        : summary.totalApplications > 0
          ? {
              title: "You're doing great!",
              desc: 'Consistency wins. Every application moves you closer to the right role.',
            }
          : {
              title: 'Your journey starts now!',
              desc: 'Save target roles, apply steadily, and celebrate every milestone.',
            };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return <div className="alert-error">{error}</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">Your career journey at a glance</p>
        </div>

        <select
          aria-label="Date range"
          className="select select-inline"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="all">All time</option>
        </select>
      </div>

      {/* 4 Sparkline KPI Cards */}
      <div className="stats-grid">
        <StatCard
          label="Applications"
          value={summary.totalApplications || 0}
          trend={summary.appliedThisWeek > 0 ? `+${summary.appliedThisWeek}` : null}
          icon={FileText}
          iconBg="#eef2ff"
          iconColor="#4f46e5"
          sparkColor="#6366f1"
        />
        <StatCard
          label="Interviews"
          value={upcoming.length || summary.interviewStageCount || 0}
          trend={summary.interviewStageCount > 0 ? `${summary.interviewStageCount} total` : null}
          icon={Briefcase}
          iconBg="#f5f3ff"
          iconColor="#7c3aed"
          sparkColor="#8b5cf6"
        />
        <StatCard
          label="Offers"
          value={summary.offersCount || 0}
          trend={summary.offerRate > 0 ? `${summary.offerRate}%` : null}
          icon={Award}
          iconBg="#fff7ed"
          iconColor="#ea580c"
          sparkColor="#f59e0b"
        />
        <StatCard
          label="Response Rate"
          value={`${summary.responseRate || 0}%`}
          trend={summary.responseRate > 0 ? `${summary.responseRate}%` : null}
          icon={TrendingUp}
          iconBg="#ecfdf5"
          iconColor="#059669"
          sparkColor="#10b981"
        />
      </div>

      {/* Career Radar + Upcoming Interviews */}
      <div className="overview-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Career Radar</h2>
            <Link to="/applications" className="arrow-link">
              View details <ArrowRight size={13} />
            </Link>
          </div>

          <div className="radar-wrap">
            <div className="radar-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      activeRadarData.length > 0
                        ? activeRadarData
                        : [{ name: 'Empty', value: 1, color: '#e2e8f0' }]
                    }
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={78}
                    paddingAngle={activeRadarData.length > 1 ? 4 : 0}
                    cornerRadius={6}
                    stroke="none"
                  >
                    {(activeRadarData.length > 0
                      ? activeRadarData
                      : [{ name: 'Empty', color: '#e2e8f0' }]
                    ).map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 12.5,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="radar-center">
                <strong>{summary.totalApplications || 0}</strong>
                <span>Total</span>
              </div>
            </div>

            <div className="radar-legend">
              {radarData.map((row) => (
                <div key={row.name} className="radar-legend-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, color: 'var(--text-secondary)' }}>
                    <span
                      className="pipeline-dot"
                      style={{ backgroundColor: row.color }}
                    />
                    {row.name}
                  </span>
                  <strong className="mono">{row.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Upcoming Interviews</h2>
            <Link to="/interviews" className="arrow-link">
              View all <ArrowRight size={13} />
            </Link>
          </div>

          {upcoming.length > 0 ? (
            <div className="list-stack">
              {upcoming.slice(0, 3).map((iv) => (
                <div key={iv._id} className="list-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    <CompanyMonogram name={iv.company} size={34} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{iv.company}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {iv.role} · {formatDateTime(iv.scheduledAt)}
                      </div>
                    </div>
                  </div>
                  <span className="countdown-pill">
                    {getCountdownLabel(iv.scheduledAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-panel" style={{ padding: '28px 18px' }}>
              <div className="empty-halo">
                <CalendarClock size={18} />
              </div>
              <div className="empty-title">No interviews scheduled yet</div>
              <p className="empty-desc" style={{ marginBottom: 10 }}>
                Once a company schedules a round, it will appear right here with a countdown.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Next Steps + Dynamic Gradient Motivation Card */}
      <div className="coaching-grid">
        <div className="next-step-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="next-step-icon">
              <Zap size={19} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
                Next Steps
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
                {nextStep.title}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                {nextStep.subtitle}
              </div>
            </div>
          </div>

          <Link to={nextStep.to} className="btn btn-primary btn-sm">
            <span>{nextStep.cta}</span>
            <ArrowRight size={14} className="arrow-slide" />
          </Link>
        </div>

        <div className="motivation-card">
          <div className="motivation-badge">
            <Trophy size={18} />
          </div>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{motivationCopy.title}</div>
          <div style={{ fontSize: 12.5, opacity: 0.9, lineHeight: 1.45 }}>
            {motivationCopy.desc}
          </div>
        </div>
      </div>
    </div>
  );
}
