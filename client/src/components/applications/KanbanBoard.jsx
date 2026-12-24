import { useState } from 'react';
import { Calendar, MapPin, Plus } from 'lucide-react';
import { BOARD_STAGES, STAGES, getStageMeta } from '../../constants/pipeline';
import { formatDate, formatSalary } from '../../utils/formatters';
import { PriorityBadge } from '../common/Badges';
import CompanyMonogram from '../common/CompanyMonogram';

export default function KanbanBoard({
  applications,
  onSelect,
  onMoveStage,
  onQuickAdd,
}) {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  const closedApps = applications.filter((a) =>
    ['rejected', 'withdrawn'].includes(a.status)
  );

  const handleDragStart = (e, appId) => {
    setDraggedId(appId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', appId);
  };

  const handleDragOver = (e, stageId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageId) {
      setDragOverStage(stageId);
    }
  };

  const handleDragLeave = (e, stageId) => {
    if (!e.currentTarget.contains(e.relatedTarget) && dragOverStage === stageId) {
      setDragOverStage(null);
    }
  };

  const handleDrop = (e, targetStage) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData('text/plain') || draggedId;
    setDragOverStage(null);
    setDraggedId(null);
    if (!appId) return;
    const current = applications.find((a) => a._id === appId);
    if (current && current.status !== targetStage) {
      onMoveStage(appId, targetStage);
    }
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverStage(null);
  };

  return (
    <div>
      <div className="kanban-board">
        {BOARD_STAGES.map((stageId) => {
          const meta = getStageMeta(stageId);
          const colApps = applications.filter((app) => app.status === stageId);
          const isDropTarget = dragOverStage === stageId;

          return (
            <div
              key={stageId}
              className={`kanban-column ${isDropTarget ? 'is-drop-target' : ''}`}
              onDragOver={(e) => handleDragOver(e, stageId)}
              onDragLeave={(e) => handleDragLeave(e, stageId)}
              onDrop={(e) => handleDrop(e, stageId)}
            >
              <div className="kanban-col-header">
                <div className="kanban-col-title">
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: meta.color,
                    }}
                  />
                  {meta.label}
                  <span className="kanban-count">{colApps.length}</span>
                </div>
                {onQuickAdd && (
                  <button
                    type="button"
                    className="kanban-add-btn"
                    title={`Add application to ${meta.label}`}
                    aria-label={`Add application to ${meta.label}`}
                    onClick={() => onQuickAdd(stageId)}
                  >
                    <Plus size={14} />
                  </button>
                )}
              </div>

              {colApps.length === 0 ? (
                <div className="kanban-empty">
                  {isDropTarget ? 'Drop to move here' : 'Drag card here'}
                </div>
              ) : (
                colApps.map((app) => (
                  <div
                    key={app._id}
                    draggable
                    className={`kanban-card ${draggedId === app._id ? 'is-dragging' : ''}`}
                    onDragStart={(e) => handleDragStart(e, app._id)}
                    onDragEnd={handleDragEnd}
                    onClick={() => onSelect(app)}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <CompanyMonogram name={app.company} size={24} />
                        <div className="kanban-company" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {app.company}
                        </div>
                      </div>
                      <PriorityBadge priority={app.priority} />
                    </div>
                    <div className="kanban-role">{app.role}</div>

                    <div className="kanban-meta">
                      {app.location && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <MapPin size={11} /> {app.location.split(',')[0]}
                        </span>
                      )}
                      <span className="mono" style={{ fontSize: 11 }}>
                        {formatSalary(app.salaryMin, app.salaryMax, app.currency)}
                      </span>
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
                        {app.interviews.length} round
                        {app.interviews.length > 1 ? 's' : ''}
                      </div>
                    )}

                    <div
                      className="kanban-footer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                        {formatDate(app.appliedDate)}
                      </span>
                      <select
                        aria-label={`Change stage for ${app.company}`}
                        className="select"
                        style={{ width: 'auto', padding: '2.5px 6px', fontSize: 11.5 }}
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
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-header" style={{ marginBottom: 10 }}>
            <h3 className="card-title">
              Closed ({closedApps.length})
            </h3>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Rejected or withdrawn applications
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {closedApps.map((app) => (
              <button
                key={app._id}
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSelect(app)}
              >
                <CompanyMonogram name={app.company} size={18} />
                <strong>{app.company}</strong>
                <span style={{ color: 'var(--text-muted)' }}>{app.role}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
