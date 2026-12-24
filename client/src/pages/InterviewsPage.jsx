import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { applicationApi } from '../api/applications.api';
import { INTERVIEW_OUTCOMES } from '../constants/pipeline';
import { formatDateTime } from '../utils/formatters';
import { useToast } from '../hooks/useToast';
import { OutcomeBadge } from '../components/common/Badges';
import CompanyMonogram from '../components/common/CompanyMonogram';
import Toast from '../components/common/Toast';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getCountdownLabel(dateStr) {
  const target = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'In 1 day';
  return `In ${diffDays} days`;
}

function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = startOffset - 1; i >= 0; i -= 1) {
    cells.push({
      date: new Date(year, month - 1, prevMonthDays - i),
      outside: true,
    });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({
      date: new Date(year, month, d),
      outside: false,
    });
  }
  const trailing = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
  for (let d = 1; d <= trailing; d += 1) {
    cells.push({
      date: new Date(year, month + 1, d),
      outside: true,
    });
  }
  return cells;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [outcomeFilter, setOutcomeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMonth, setViewMonth] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => new Date());
  const [viewMode, setViewMode] = useState('calendar');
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
      showToast('Interview outcome updated');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const cells = useMemo(
    () => buildMonthGrid(viewMonth.getFullYear(), viewMonth.getMonth()),
    [viewMonth]
  );

  const eventDates = useMemo(
    () => interviews.map((iv) => new Date(iv.scheduledAt)),
    [interviews]
  );

  const now = new Date();
  const upcoming = interviews.filter(
    (iv) => iv.outcome === 'scheduled' && new Date(iv.scheduledAt) >= now
  );
  const pastOrCompleted = interviews.filter(
    (iv) => !(iv.outcome === 'scheduled' && new Date(iv.scheduledAt) >= now)
  );

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Interviews</h1>
          <p className="page-subtitle">
            Your scheduled interviews and past rounds
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="pill-toggle">
            <button
              type="button"
              className={viewMode === 'calendar' ? 'active' : ''}
              onClick={() => setViewMode('calendar')}
            >
              Calendar
            </button>
            <button
              type="button"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
            >
              List
            </button>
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
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className={viewMode === 'calendar' ? 'interviews-grid' : 'list-stack'}>
        {/* Interactive Mini Calendar */}
        {viewMode === 'calendar' && (
        <section className="card">
          <div className="calendar-header">
            <button
              type="button"
              className="calendar-nav-btn"
              aria-label="Previous month"
              onClick={() =>
                setViewMonth(
                  (d) => new Date(d.getFullYear(), d.getMonth() - 1, 1)
                )
              }
            >
              <ChevronLeft size={15} />
            </button>
            <span className="calendar-title">{monthLabel}</span>
            <button
              type="button"
              className="calendar-nav-btn"
              aria-label="Next month"
              onClick={() =>
                setViewMonth(
                  (d) => new Date(d.getFullYear(), d.getMonth() + 1, 1)
                )
              }
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <div className="calendar-weekdays">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="calendar-days">
            {cells.map((cell) => {
              const hasEvent = eventDates.some((ed) => isSameDay(ed, cell.date));
              const isSelected = !cell.outside && isSameDay(cell.date, selectedDay);
              return (
                <button
                  key={cell.date.toISOString()}
                  type="button"
                  disabled={cell.outside}
                  className={`calendar-day ${cell.outside ? 'is-outside' : ''} ${
                    isSelected ? 'is-selected' : ''
                  } ${hasEvent ? 'has-event' : ''}`}
                  onClick={() => setSelectedDay(cell.date)}
                >
                  {cell.date.getDate()}
                </button>
              );
            })}
          </div>
        </section>
        )}

        {/* Upcoming Interviews */}
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Upcoming Interviews</h2>
            <Link to="/applications" className="arrow-link">
              View all <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="skeleton" style={{ height: 120 }} />
          ) : upcoming.length === 0 ? (
            <div className="empty-panel">
              <div className="empty-halo">
                <CalendarIcon size={20} />
              </div>
              <div className="empty-title">No upcoming interviews</div>
              <p className="empty-desc">
                Open any application card to schedule your next interview round.
              </p>
              <Link to="/applications" className="btn btn-primary btn-sm">
                Open Applications
              </Link>
            </div>
          ) : (
            <div className="list-stack">
              {upcoming.map((item) => (
                <div key={item._id} className="list-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <CompanyMonogram name={item.company} size={36} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{item.company}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {item.role} · {item.roundName}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {formatDateTime(item.scheduledAt)} ({item.durationMinutes} min)
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="countdown-pill">
                      {getCountdownLabel(item.scheduledAt)}
                    </span>
                    {item.meetingLink && (
                      <a
                        href={item.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary btn-sm"
                        aria-label="Join call"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {pastOrCompleted.length > 0 && (
        <section className="card" style={{ marginTop: 18 }}>
          <div className="card-header">
            <h2 className="card-title">Past &amp; Completed Rounds ({pastOrCompleted.length})</h2>
          </div>
          <div className="list-stack">
            {pastOrCompleted.map((item) => (
              <div key={item._id} className="list-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CompanyMonogram name={item.company} size={34} />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 14 }}>{item.company}</strong>
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {item.roundName}
                      </span>
                      <OutcomeBadge outcome={item.outcome} />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {item.role} · {formatDateTime(item.scheduledAt)}
                    </div>
                  </div>
                </div>
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 8px', fontSize: 12.5 }}
                  value={item.outcome}
                  onChange={(e) => handleOutcomeChange(item, e.target.value)}
                >
                  {INTERVIEW_OUTCOMES.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </section>
      )}

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
