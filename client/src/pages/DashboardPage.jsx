import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  FileText,
  TrendingUp,
} from 'lucide-react';
import { analyticsApi } from '../api/analytics.api';
import { applicationApi } from '../api/applications.api';
import { getStageMeta } from '../constants/pipeline';
import StatCard from '../components/common/StatCard';
import { DashboardSkeleton } from '../components/common/Skeleton';

const PIPELINE_LEGEND_STAGES = [
  'wishlist',
  'interview',
  'applied',
  'offer',
  'screening',
  'rejected',
];

function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.max(1, Math.round(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function describeActivity(entry, company) {
  switch (entry.toStatus) {
    case 'wishlist':
      return `Saved ${company} to wishlist`;
    case 'applied':
      return `Applied to ${company}`;
    case 'screening':
      return `Screening update from ${company}`;
    case 'interview':
      return `Interview scheduled with ${company}`;
    case 'offer':
      return `Offer received from ${company}`;
    case 'rejected':
      return `Application closed at ${company}`;
    case 'withdrawn':
      return `Withdrew application at ${company}`;
    default:
      return `Updated ${company}`;
  }
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [apps, setApps] = useState([]);
  const [range, setRange] = useState('30');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([
      analyticsApi.getOverview(),
      applicationApi.list({ limit: 50, sortBy: 'updatedAt', sortOrder: 'desc' }),
    ])
      .then(([overview, appRes]) => {
        setData(overview);
        setApps(appRes.items || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const stageCounts = useMemo(() => {
    const map = new Map();
    (data?.stageBreakdown || []).forEach((s) => map.set(s.stage, s.count));
    return map;
  }, [data]);

  const totalPipeline = useMemo(() => {
    const values = Array.from(stageCounts.values());
    return values.reduce((sum, n) => sum + n, 0);
  }, [stageCounts]);

  const recentActivity = useMemo(() => {
    const events = [];
    apps.forEach((app) => {
      const history = app.statusHistory || [];
      if (history.length > 0) {
        const latest = history[history.length - 1];
        events.push({
          id: `${app._id}-${latest._id || latest.changedAt}`,
          text: describeActivity(latest, app.company),
          color: getStageMeta(latest.toStatus).color,
          time: latest.changedAt || app.updatedAt,
        });
      } else {
        events.push({
          id: app._id,
          text: `Applied to ${app.company}`,
          color: getStageMeta(app.status).color,
          time: app.updatedAt || app.appliedDate,
        });
      }
    });
    return events
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 5);
  }, [apps]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return <div className="alert-error">{error}</div>;
  }

  const summary = data?.summary || {};
  const barStages = ['wishlist', 'applied', 'screening', 'interview', 'offer', 'rejected', 'withdrawn'];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">
            Here&apos;s a snapshot of your job search progress.
          </p>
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

      {/* 4 KPI Cards */}
      <div className="stats-grid">
        <StatCard
          label="Applications"
          value={summary.totalApplications || 0}
          trend={summary.appliedThisWeek > 0 ? `+${summary.appliedThisWeek}` : null}
          icon={FileText}
          iconBg="#eff6ff"
          iconColor="#2563eb"
        />
        <StatCard
          label="Interviews"
          value={data?.upcomingInterviews?.length || summary.interviewStageCount || 0}
          trend={summary.interviewStageCount > 0 ? `${summary.interviewStageCount} total` : null}
          icon={Briefcase}
          iconBg="#eef2ff"
          iconColor="#4f46e5"
        />
        <StatCard
          label="Offers"
          value={summary.offersCount || 0}
          trend={summary.offerRate > 0 ? `${summary.offerRate}%` : null}
          icon={Award}
          iconBg="#fff7ed"
          iconColor="#ea580c"
        />
        <StatCard
          label="Response Rate"
          value={`${summary.responseRate || 0}%`}
          trend={summary.responseRate > 0 ? `+${Math.min(100, summary.responseRate)}%` : null}
          icon={TrendingUp}
          iconBg="#f5f3ff"
          iconColor="#7c3aed"
        />
      </div>

      {/* Application Pipeline + Recent Activity */}
      <div className="overview-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Application Pipeline</h2>
            <Link to="/applications" className="arrow-link">
              Board <ArrowRight size={13} />
            </Link>
          </div>

          <div className="pipeline-bar" role="img" aria-label="Application pipeline breakdown">
            {totalPipeline > 0 ? (
              barStages.map((stageId) => {
                const count = stageCounts.get(stageId) || 0;
                if (!count) return null;
                const meta = getStageMeta(stageId);
                return (
                  <div
                    key={stageId}
                    className="pipeline-segment"
                    title={`${meta.label}: ${count}`}
                    style={{
                      width: `${(count / totalPipeline) * 100}%`,
                      backgroundColor: meta.color,
                    }}
                  />
                );
              })
            ) : (
              <div style={{ width: '100%', background: 'var(--surface-muted)' }} />
            )}
          </div>

          <div className="pipeline-legend">
            {PIPELINE_LEGEND_STAGES.map((stageId) => {
              const meta = getStageMeta(stageId);
              const count = stageCounts.get(stageId) || 0;
              return (
                <div key={stageId} className="pipeline-legend-row">
                  <span className="pipeline-legend-left">
                    <span
                      className="pipeline-dot"
                      style={{ backgroundColor: meta.color }}
                    />
                    {meta.label}
                  </span>
                  <span className="pipeline-legend-count">{count}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Activity</h2>
            <Link to="/applications" className="arrow-link">
              View all <ArrowRight size={13} />
            </Link>
          </div>

          {recentActivity.length > 0 ? (
            <div className="activity-list">
              {recentActivity.map((item) => (
                <div key={item.id} className="activity-row">
                  <div className="activity-left">
                    <span
                      className="pipeline-dot"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.text}</span>
                  </div>
                  <span className="activity-time">{formatRelativeTime(item.time)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '28px 16px' }}>
              <Calendar size={20} style={{ marginBottom: 8, opacity: 0.6 }} />
              <p style={{ fontSize: 13 }}>
                No activity yet. Add your first job application to get started.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
