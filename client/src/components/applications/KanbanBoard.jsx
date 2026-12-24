import { useState } from 'react';
import { ArrowRight, Inbox, Plus } from 'lucide-react';
import { BOARD_STAGES, getStageMeta } from '../../constants/pipeline';
import { PriorityBadge, StageBadge } from '../common/Badges';

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function KanbanBoard({
  applications,
  onSelect,
  onMoveStage,
  onQuickAdd,
}) {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  const handleDragStart = (e, appId) => {
    setDraggedId(appId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', appId);
  };

  const handleDragOver = (e, stageId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageId) setDragOverStage(stageId);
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
                  className="pipeline-dot"
                  style={{ backgroundColor: meta.color }}
                />
                <span>{meta.label}</span>
                <span className="kanban-count">({colApps.length})</span>
              </div>
              {onQuickAdd && (
                <ArrowRight size={13} className="kanban-col-arrow" />
              )}
            </div>

            {colApps.length === 0 ? (
              <div className="kanban-empty">
                <Inbox size={22} strokeWidth={1.6} />
                <span>{isDropTarget ? 'Drop here' : 'No applications yet'}</span>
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
                  <div className="kanban-company">{app.company}</div>
                  <div className="kanban-role">{app.role}</div>

                  <div className="kanban-card-footer">
                    {stageId === 'offer' || stageId === 'rejected' ? (
                      <StageBadge status={stageId} />
                    ) : (
                      <PriorityBadge priority={app.priority} />
                    )}
                    <span className="kanban-date">
                      {formatShortDate(app.followUpDate || app.appliedDate)}
                    </span>
                  </div>
                </div>
              ))
            )}

            {onQuickAdd && (
              <button
                type="button"
                className="kanban-col-add"
                onClick={() => onQuickAdd(stageId)}
              >
                <Plus size={13} />
                <span>Add Application</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
