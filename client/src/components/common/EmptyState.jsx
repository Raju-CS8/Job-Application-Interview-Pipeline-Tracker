import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  compact = false,
}) {
  return (
    <div className={`empty-panel ${compact ? 'is-compact' : ''}`}>
      {Icon && (
        <div className="empty-halo">
          <Icon size={compact ? 18 : 22} strokeWidth={1.85} />
        </div>
      )}
      <div className="empty-title">{title}</div>
      {description && <p className="empty-desc">{description}</p>}

      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary btn-sm">
          <span>{actionLabel}</span>
          <ArrowRight size={14} className="arrow-cue" />
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onAction}>
          <span>{actionLabel}</span>
          <ArrowRight size={14} className="arrow-cue" />
        </button>
      )}
    </div>
  );
}
