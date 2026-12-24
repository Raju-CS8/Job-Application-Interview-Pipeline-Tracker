import { Calendar, MapPin } from 'lucide-react';
import { BOARD_STAGES, STAGES, getStageMeta } from '../../constants/pipeline';
import { formatDate, formatSalary } from '../../utils/formatters';
import { PriorityBadge } from '../common/Badges';

export default function KanbanBoard({ applications, onSelect, onMoveStage }) {
  const closedApps = applications.filter((a) =>
    ['rejected', 'withdrawn'].includes(a.status)
  );

  return (
    <div>
      <div className="kanban-board">
        {BOARD_STAGES.map((stageId) => {
          const meta = getStageMeta(stageId);
          const colApps = applications.filter((app) => app.status === stageId);

          return (
            <div key={stageId} className="kanban-column">
              <div className="kanban-col-header">
                <div className="kanban-col-title">
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: meta.color,
                    }}
                  />
                  {meta.label}
                </div>
                <span className="kanban-count">{colApps.length}</span>
              </div>

              {colApps.length === 0 ? (
                <div
                  style={{
                    fontSize: 12.5,
                    color: 'var(--text-muted)',
                    textAlign: 'center',
                    padding: '28px 10px',
                    border: '1px dashed var(--border-strong)',
                    borderRadius: 10,
                  }}
                >
                  No applications
                </div>
              ) : (
                colApps.map((app) => (
                  <div
                    key={app._id}
                    className="kanban-card"
                    onClick={() => onSelect(app)}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 8,
                      }}
                    >
                      <div className="kanban-company">{app.company}</div>
                      <PriorityBadge priority={app.priority} />
                    </div>
                    <div className="kanban-role">{app.role}</div>

                    <div className="kanban-meta">
                      {app.location && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <MapPin size={11} /> {app.location.split(',')[0]}
                        </span>
                      )}
                      <span>{formatSalary(app.salaryMin, app.salaryMax, app.currency)}</span>
                    </div>

                    {app.interviews?.length > 0 && (
                      <div
                        style={{
                          fontSize: 11.5,
                          color: '#9a5b13',
                          background: '#fbf3e7',
                          padding: '2.5px 7px',
                          borderRadius: 4,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          width: 'fit-content',
                          fontWeight: 500,
                        }}
                      >
                        <Calendar size={11} />
                        {app.interviews.length} interview round
                        {app.interviews.length > 1 ? 's' : ''}
                      </div>
                    )}

                    <div
                      className="kanban-footer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {formatDate(app.appliedDate)}
                      </span>
                      <select
                        aria-label={`Change stage for ${app.company}`}
                        className="select"
                        style={{ width: 'auto', padding: '3px 6px', fontSize: 11.5 }}
                        value={app.status}
                        onChange={(e) => onMoveStage(app._id, e.target.value)}
                      >
                        {STAGES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>

      {closedApps.length > 0 && (
        <div className="card" style={{ marginTop: 18 }}>
          <div className="card-header" style={{ marginBottom: 12 }}>
            <h3 className="card-title">
              Closed Applications ({closedApps.length})
            </h3>
            <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Rejected or withdrawn roles
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {closedApps.map((app) => (
              <button
                key={app._id}
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSelect(app)}
              >
                <strong>{app.company}</strong> · {app.role} ({app.status})
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
