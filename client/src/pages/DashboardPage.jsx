import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Briefcase,
  CalendarClock,
  ExternalLink,
  Pencil,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { analyticsApi } from '../api/analytics.api';
import { applicationApi } from '../api/applications.api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import StatCard from '../components/common/StatCard';
import { StageBadge } from '../components/common/Badges';
import {
  PipelineStageChart,
  SourceEffectivenessCard,
} from '../components/dashboard/AnalyticsCharts';
import ApplicationModal from '../components/applications/ApplicationModal';
import Toast from '../components/common/Toast';
import { formatDate, formatDateTime } from '../utils/formatters';

export default function DashboardPage() {
  const { user, updateProfile } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalForm, setGoalForm] = useState({
    weeklyGoal: user?.weeklyGoal || 10,
    targetRole: user?.targetRole || '',
  });
  const [savingGoal, setSavingGoal] = useState(false);
  const { toast, showToast, clearToast } = useToast();

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const overview = await analyticsApi.getOverview();
      setData(overview);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const handleQuickCreate = async (payload) => {
    await applicationApi.create(payload);
    showToast('Application added to pipeline');
    loadAnalytics();
  };

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    setSavingGoal(true);
    try {
      await updateProfile({
        weeklyGoal: Number(goalForm.weeklyGoal) || 10,
        targetRole: goalForm.targetRole.trim(),
      });
      setEditingGoal(false);
      showToast('Goal & target role updated');
      loadAnalytics();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingGoal(false);
    }
  };

  if (loading) {
    return (
      <div className="card empty-state">Loading pipeline analytics...</div>
    );
  }

  if (error) {
    return <div className="alert-error">{error}</div>;
  }

  const summary = data?.summary || {};
  const goalPct = Math.min(
    100,
    Math.round(((summary.appliedThisWeek || 0) / (summary.weeklyGoal || 10)) * 100)
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="page-subtitle">
            Tracking your pipeline toward <strong>{user?.targetRole || 'your next role'}</strong>
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setModalOpen(true)}
        >
          <Plus size={16} />
          New Application
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Applications"
          value={summary.totalApplications || 0}
          hint={`${summary.activeApplications || 0} currently active`}
          icon={Briefcase}
          tint="#eef2ff"
          iconColor="#4f46e5"
        />
        <StatCard
          label="Response Rate"
          value={`${summary.responseRate || 0}%`}
          hint={`${summary.interviewStageCount || 0} reached interview/offer`}
          icon={TrendingUp}
          tint="#f0f9ff"
          iconColor="#0284c7"
        />
        <StatCard
          label="Upcoming Interviews"
          value={data?.upcomingInterviews?.length || 0}
          hint="Scheduled interview rounds"
          icon={CalendarClock}
          tint="#fffbeb"
          iconColor="#d97706"
        />
        <StatCard
          label="Offers Received"
          value={summary.offersCount || 0}
          hint={`${summary.offerRate || 0}% conversion rate`}
          icon={Award}
          tint="#ecfdf5"
          iconColor="#059669"
        />
      </div>

      {/* Weekly Goal Progress */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span className="card-title">Weekly Application Goal</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 10 }}>
              {summary.appliedThisWeek || 0} of {summary.weeklyGoal || 10} applications submitted this week
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <strong style={{ color: 'var(--primary)', fontSize: 14 }}>{goalPct}%</strong>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setGoalForm({
                  weeklyGoal: user?.weeklyGoal || summary.weeklyGoal || 10,
                  targetRole: user?.targetRole || '',
                });
                setEditingGoal((v) => !v);
              }}
            >
              <Pencil size={13} />
              Edit Goal
            </button>
          </div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${goalPct}%` }} />
        </div>

        {editingGoal && (
          <form
            onSubmit={handleSaveGoal}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              alignItems: 'flex-end',
              marginTop: 14,
              paddingTop: 14,
              borderTop: '1px solid var(--border)',
            }}
          >
            <div className="form-group" style={{ flex: 1, minWidth: 180 }}>
              <label className="form-label">Target Role</label>
              <input
                className="input"
                value={goalForm.targetRole}
                onChange={(e) =>
                  setGoalForm((g) => ({ ...g, targetRole: e.target.value }))
                }
                placeholder="e.g., Full-Stack MERN Engineer"
              />
            </div>
            <div className="form-group" style={{ width: 140 }}>
              <label className="form-label">Weekly Goal</label>
              <input
                type="number"
                min={1}
                max={100}
                className="input"
                value={goalForm.weeklyGoal}
                onChange={(e) =>
                  setGoalForm((g) => ({ ...g, weeklyGoal: e.target.value }))
                }
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={savingGoal}>
              {savingGoal ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setEditingGoal(false)}
            >
              Cancel
            </button>
          </form>
        )}
      </div>

      <div className="two-col-grid">
        <PipelineStageChart stageBreakdown={data?.stageBreakdown} />
        <SourceEffectivenessCard sourceEffectiveness={data?.sourceEffectiveness} />
      </div>

      <div className="equal-grid">
        {/* Upcoming Interviews */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Upcoming Interviews</h3>
            <Link
              to="/interviews"
              style={{ fontSize: 12.5, color: 'var(--primary)', fontWeight: 600 }}
            >
              View all →
            </Link>
          </div>
          {data?.upcomingInterviews?.length ? (
            <div className="list-stack">
              {data.upcomingInterviews.map((iv) => (
                <div key={iv._id} className="list-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                      {iv.company} — {iv.roundName}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      {iv.role}
                      {iv.interviewer ? ` · ${iv.interviewer}` : ''}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                      {formatDateTime(iv.scheduledAt)} ({iv.durationMinutes} min)
                    </div>
                  </div>
                  {iv.meetingLink && (
                    <a
                      href={iv.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      Join <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              No upcoming interviews scheduled. Open any application to schedule a round.
            </p>
          )}
        </div>

        {/* Follow-up Reminders */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Follow-up Reminders (Next 7 Days)</h3>
            <Link
              to="/applications"
              style={{ fontSize: 12.5, color: 'var(--primary)', fontWeight: 600 }}
            >
              Open pipeline →
            </Link>
          </div>
          {data?.followUps?.length ? (
            <div className="list-stack">
              {data.followUps.map((item) => (
                <div key={item._id} className="list-row">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 13.5 }}>{item.company}</strong>
                      <StageBadge status={item.status} />
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      {item.role}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: item.isOverdue ? 'var(--danger)' : 'var(--warning)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      {item.isOverdue && <AlertTriangle size={12} />}
                      {item.isOverdue ? 'Overdue' : 'Due'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {formatDate(item.followUpDate)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              You&apos;re all caught up! No overdue or upcoming follow-ups this week.
            </p>
          )}
        </div>
      </div>

      <ApplicationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleQuickCreate}
      />

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
