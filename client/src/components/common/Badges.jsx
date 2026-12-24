import { getOutcomeMeta, getPriorityMeta, getStageMeta } from '../../constants/pipeline';

export function StageBadge({ status }) {
  const meta = getStageMeta(status);
  return (
    <span className="badge" style={{ color: meta.color, backgroundColor: meta.bg }}>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: meta.color,
        }}
      />
      {meta.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const meta = getPriorityMeta(priority);
  return (
    <span className="badge" style={{ color: meta.color, backgroundColor: meta.bg }}>
      {meta.label}
    </span>
  );
}

export function OutcomeBadge({ outcome }) {
  const meta = getOutcomeMeta(outcome);
  return (
    <span className="badge" style={{ color: meta.color, backgroundColor: meta.bg }}>
      {meta.label}
    </span>
  );
}
