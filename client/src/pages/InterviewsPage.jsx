import { useEffect, useState } from 'react';
import { Calendar, Clock, ExternalLink, User } from 'lucide-react';
import { applicationApi } from '../api/applications.api';
import { INTERVIEW_OUTCOMES } from '../constants/pipeline';
import { formatDateTime } from '../utils/formatters';
import { useToast } from '../hooks/useToast';
import { OutcomeBadge, StageBadge } from '../components/common/Badges';
import CompanyMonogram from '../components/common/CompanyMonogram';
import Toast from '../components/common/Toast';

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [outcomeFilter, setOutcomeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { toast, showToast, clearToast } = useToast();

  const loadInterviews = async () => {
    setLoading(true);
    setError('');
    try {
      const params = outcomeFilter ? { outcome: outcomeFilter } : {};
      const list = await applicationApi.listInterviews(params);
      setInterviews(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInterviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcomeFilter]);

  const handleOutcomeChange = async (item, nextOutcome) => {
    try {
      await applicationApi.updateInterview(item.applicationId, item._id, {
        outcome: nextOutcome,
      });
      setInterviews((prev) =>
        prev.map((iv) => (iv._id === item._id ? { ...iv, outcome: nextOutcome } : iv))
      );
      showToast('Interview status updated');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const now = new Date();
  const upcoming = interviews.filter(
    (iv) => iv.outcome === 'scheduled' && new Date(iv.scheduledAt) >= now
  );
  const pastOrCompleted = interviews.filter(
    (iv) => !(iv.outcome === 'scheduled' && new Date(iv.scheduledAt) >= now)
  );

  const renderInterviewCard = (item) => (
    <div key={item._id} className="list-row" style={{ background: '#fff' }}>
      <div style={{ display: 'flex', gap: 12, flex: 1 }}>
        <CompanyMonogram name={item.company} size={32} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <strong style={{ fontSize: 14.5 }}>{item.company}</strong>
            <span style={{ color: 'var(--text-muted)' }}>·</span>
            <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{item.roundName}</span>
            <OutcomeBadge outcome={item.outcome} />
            <StageBadge status={item.applicationStatus} />
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>
            {item.role}
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 14,
              fontSize: 12,
              color: 'var(--text-muted)',
            }}
          >
            <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Calendar size={13} /> {formatDateTime(item.scheduledAt)}
            </span>
            <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Clock size={13} /> {item.durationMinutes} min
            </span>
            {item.interviewer && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <User size={13} /> {item.interviewer}
              </span>
            )}
          </div>
          {item.notes && (
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 8 }}>
              {item.notes}
            </p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
        <select
          className="select"
          style={{ width: 'auto', padding: '5px 9px', fontSize: 12.5 }}
          value={item.outcome}
          onChange={(e) => handleOutcomeChange(item, e.target.value)}
        >
          {INTERVIEW_OUTCOMES.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>

        {item.meetingLink && (
          <a
            href={item.meetingLink}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary btn-sm"
          >
            Join Call <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Interview Schedule</h1>
          <p className="page-subtitle">
            All scheduled and completed interview rounds across your active applications
          </p>
        </div>

        <select
          className="select select-inline"
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value)}
        >
          <option value="">All Outcomes</option>
          {INTERVIEW_OUTCOMES.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="card empty-state">Loading interview schedule...</div>
      ) : interviews.length === 0 ? (
        <div className="card empty-state">
          <p style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
            No interview rounds found
          </p>
          <p style={{ fontSize: 13 }}>
            Open any job application in the Applications tab to schedule an interview round.
          </p>
        </div>
      ) : (
        <div className="list-stack" style={{ gap: 22 }}>
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Upcoming Rounds ({upcoming.length})</h2>
            </div>
            {upcoming.length ? (
              <div className="list-stack">{upcoming.map(renderInterviewCard)}</div>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                No upcoming scheduled rounds.
              </p>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Past & Completed Rounds ({pastOrCompleted.length})</h2>
            </div>
            {pastOrCompleted.length ? (
              <div className="list-stack">{pastOrCompleted.map(renderInterviewCard)}</div>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                No completed interview rounds yet.
              </p>
            )}
          </section>
        </div>
      )}

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
