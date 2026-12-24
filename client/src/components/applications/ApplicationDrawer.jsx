import { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { INTERVIEW_OUTCOMES, STAGES } from '../../constants/pipeline';
import { formatDate, formatDateTime, formatSalary } from '../../utils/formatters';
import { getStageMotivation } from '../../utils/stageMotivation';
import { OutcomeBadge, PriorityBadge, StageBadge } from '../common/Badges';
import CompanyMonogram from '../common/CompanyMonogram';

const EMPTY_ROUND = {
  roundName: '',
  scheduledAt: '',
  durationMinutes: 45,
  interviewer: '',
  meetingLink: '',
  notes: '',
};

export default function ApplicationDrawer({
  application,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  onAddInterview,
  onUpdateInterview,
  onDeleteInterview,
}) {
  const [showRoundForm, setShowRoundForm] = useState(false);
  const [roundForm, setRoundForm] = useState(EMPTY_ROUND);
  const [roundError, setRoundError] = useState('');
  const [submittingRound, setSubmittingRound] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (!application) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  const copyText = (text, key) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleAddRound = async (e) => {
    e.preventDefault();
    setRoundError('');
    setSubmittingRound(true);
    try {
      await onAddInterview(application._id, {
        ...roundForm,
        durationMinutes: Number(roundForm.durationMinutes) || 45,
      });
      setRoundForm(EMPTY_ROUND);
      setShowRoundForm(false);
    } catch (err) {
      setRoundError(err.message);
    } finally {
      setSubmittingRound(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <CompanyMonogram name={application.company} size={36} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.02em' }}>
                  {application.company}
                </h2>
                <PriorityBadge priority={application.priority} />
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{application.role}</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(application)}
            >
              <Pencil size={14} />
              Edit
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(application)}
            >
              <Trash2 size={14} />
            </button>
            <button type="button" className="btn btn-ghost btn-icon" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Stage & Summary */}
        <div className="drawer-section">
          {(() => {
            const mood = getStageMotivation(application.status);
            return (
              <div
                className="stage-coaching-banner"
                style={{
                  background: mood.bg,
                  border: `1px solid ${mood.border}`,
                  boxShadow: mood.glow,
                }}
              >
                <div className="stage-coaching-icon" style={{ color: mood.accent }}>
                  <Sparkles size={15} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: mood.accent }}>
                    {mood.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    {mood.message}
                  </div>
                </div>
              </div>
            );
          })()}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              marginBottom: 14,
            }}
          >
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 4 }}>
                Current Pipeline Stage
              </div>
              <StageBadge status={application.status} />
            </div>
            <select
              className="select select-inline"
              value={application.status}
              onChange={(e) => onStatusChange(application._id, e.target.value)}
            >
              {STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  Move to: {s.label}
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 10,
              fontSize: 13,
              background: '#f8fafc',
              padding: 12,
              borderRadius: 10,
              border: '1px solid var(--border)',
            }}
          >
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Compensation: </span>
              <strong>
                {formatSalary(application.salaryMin, application.salaryMax, application.currency)}
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Location: </span>
              <strong>
                {application.location || '—'} ({application.workMode})
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Source: </span>
              <strong>{application.source}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Resume: </span>
              <strong>{application.resumeVersion || '—'}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Applied: </span>
              <strong>{formatDate(application.appliedDate)}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Follow-up: </span>
              <strong>{formatDate(application.followUpDate)}</strong>
            </div>
          </div>

          {(application.contactName || application.jobUrl) && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                marginTop: 12,
                fontSize: 12.5,
                color: 'var(--text-secondary)',
              }}
            >
              {application.contactName && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <UserCheck size={14} />
                  {application.contactName}
                  {application.contactEmail ? ` (${application.contactEmail})` : ''}
                  {application.contactEmail && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ padding: 3 }}
                      title="Copy email"
                      onClick={() => copyText(application.contactEmail, 'contact')}
                    >
                      {copiedKey === 'contact' ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                  )}
                </span>
              )}
              {application.jobUrl && (
                <a
                  href={application.jobUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    color: 'var(--primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontWeight: 500,
                  }}
                >
                  Job Posting <ExternalLink size={13} />
                </a>
              )}
            </div>
          )}

          {application.tags?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {application.tags.map((tag) => (
                <span key={tag} className="tag-chip">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {application.notes && (
            <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-secondary)' }}>
              <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Notes</div>
              <p style={{ whiteSpace: 'pre-wrap' }}>{application.notes}</p>
            </div>
          )}
        </div>

        {/* Interview Rounds */}
        <div className="drawer-section">
          <div className="card-header" style={{ marginBottom: 12 }}>
            <h3 className="card-title">
              Interview Rounds ({application.interviews?.length || 0})
            </h3>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowRoundForm((v) => !v)}
            >
              <Plus size={14} />
              Schedule Round
            </button>
          </div>

          {showRoundForm && (
            <form
              onSubmit={handleAddRound}
              style={{
                background: '#f8fafc',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: 14,
                marginBottom: 14,
              }}
            >
              {roundError && <div className="alert-error">{roundError}</div>}
              <div className="form-grid">
                <div className="form-group full">
                  <label className="form-label">Round Name *</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g., Technical Round 1 / System Design"
                    value={roundForm.roundName}
                    onChange={(e) =>
                      setRoundForm((r) => ({ ...r, roundName: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date & Time *</label>
                  <input
                    type="datetime-local"
                    className="input"
                    required
                    value={roundForm.scheduledAt}
                    onChange={(e) =>
                      setRoundForm((r) => ({ ...r, scheduledAt: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (mins)</label>
                  <input
                    type="number"
                    min={10}
                    max={480}
                    className="input"
                    value={roundForm.durationMinutes}
                    onChange={(e) =>
                      setRoundForm((r) => ({ ...r, durationMinutes: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Interviewer</label>
                  <input
                    className="input"
                    placeholder="Name / Title"
                    value={roundForm.interviewer}
                    onChange={(e) =>
                      setRoundForm((r) => ({ ...r, interviewer: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Meeting Link</label>
                  <input
                    type="url"
                    className="input"
                    placeholder="https://meet.google.com/..."
                    value={roundForm.meetingLink}
                    onChange={(e) =>
                      setRoundForm((r) => ({ ...r, meetingLink: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Prep Notes</label>
                  <input
                    className="input"
                    placeholder="Topics to cover..."
                    value={roundForm.notes}
                    onChange={(e) => setRoundForm((r) => ({ ...r, notes: e.target.value }))}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowRoundForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submittingRound}
                >
                  {submittingRound ? 'Adding...' : 'Add Round'}
                </button>
              </div>
            </form>
          )}

          {application.interviews?.length > 0 ? (
            <div className="list-stack">
              {application.interviews.map((round) => (
                <div key={round._id} className="list-row">
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <strong style={{ fontSize: 13.5 }}>{round.roundName}</strong>
                      <OutcomeBadge outcome={round.outcome} />
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--text-muted)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 10,
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={12} /> {formatDateTime(round.scheduledAt)} ({round.durationMinutes}m)
                      </span>
                      {round.interviewer && <span>Interviewer: {round.interviewer}</span>}
                    </div>
                    {round.notes && (
                      <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 5 }}>
                        {round.notes}
                      </p>
                    )}
                    {round.meetingLink && (
                      <a
                        href={round.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 12,
                          color: 'var(--primary)',
                          marginTop: 5,
                          fontWeight: 500,
                        }}
                      >
                        Join meeting <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                    <select
                      className="select"
                      style={{ padding: '4px 8px', fontSize: 12, width: 'auto' }}
                      value={round.outcome}
                      onChange={(e) =>
                        onUpdateInterview(application._id, round._id, {
                          outcome: e.target.value,
                        })
                      }
                    >
                      {INTERVIEW_OUTCOMES.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ color: 'var(--danger)', padding: '3px 6px' }}
                      onClick={() => onDeleteInterview(application._id, round._id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              No interview rounds scheduled yet. Scheduling a round automatically moves early-stage applications to Interview.
            </p>
          )}
        </div>

        {/* Status Audit Timeline */}
        <div className="drawer-section" style={{ borderBottom: 'none' }}>
          <h3 className="card-title" style={{ marginBottom: 14 }}>
            Pipeline History
          </h3>
          <div className="timeline">
            {[...(application.statusHistory || [])].reverse().map((item, idx) => (
              <div key={item._id || idx} className="timeline-item">
                <span className="timeline-dot" />
                <div style={{ fontSize: 13, fontWeight: 600 }}>
                  {item.fromStatus ? `${item.fromStatus} → ${item.toStatus}` : `Created as ${item.toStatus}`}
                </div>
                {item.note && (
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{item.note}</div>
                )}
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  {formatDateTime(item.changedAt)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
