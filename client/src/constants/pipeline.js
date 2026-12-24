export const STAGES = [
  { id: 'wishlist', label: 'Wishlist', color: '#64748b', bg: '#f1f5f9' },
  { id: 'applied', label: 'Applied', color: '#2563eb', bg: '#eff6ff' },
  { id: 'screening', label: 'Screening', color: '#7c3aed', bg: '#f5f3ff' },
  { id: 'interview', label: 'Interview', color: '#d97706', bg: '#fffbeb' },
  { id: 'offer', label: 'Offer', color: '#059669', bg: '#ecfdf5' },
  { id: 'rejected', label: 'Rejected', color: '#dc2626', bg: '#fef2f2' },
  { id: 'withdrawn', label: 'Withdrawn', color: '#475569', bg: '#e2e8f0' },
];

export const BOARD_STAGES = ['wishlist', 'applied', 'screening', 'interview', 'offer'];

export const PRIORITIES = [
  { id: 'high', label: 'High', color: '#dc2626', bg: '#fef2f2' },
  { id: 'medium', label: 'Medium', color: '#d97706', bg: '#fffbeb' },
  { id: 'low', label: 'Low', color: '#0284c7', bg: '#f0f9ff' },
];

export const WORK_MODES = ['remote', 'hybrid', 'onsite'];

export const SOURCES = [
  'LinkedIn',
  'Company Site',
  'Referral',
  'Indeed',
  'Wellfound',
  'Naukri',
  'Other',
];

export const INTERVIEW_OUTCOMES = [
  { id: 'scheduled', label: 'Scheduled', color: '#2563eb', bg: '#eff6ff' },
  { id: 'passed', label: 'Passed', color: '#059669', bg: '#ecfdf5' },
  { id: 'pending', label: 'Pending', color: '#d97706', bg: '#fffbeb' },
  { id: 'failed', label: 'Failed', color: '#dc2626', bg: '#fef2f2' },
  { id: 'cancelled', label: 'Cancelled', color: '#64748b', bg: '#f1f5f9' },
];

export function getStageMeta(stageId) {
  return STAGES.find((s) => s.id === stageId) || STAGES[1];
}

export function getPriorityMeta(priorityId) {
  return PRIORITIES.find((p) => p.id === priorityId) || PRIORITIES[1];
}

export function getOutcomeMeta(outcomeId) {
  return INTERVIEW_OUTCOMES.find((o) => o.id === outcomeId) || INTERVIEW_OUTCOMES[0];
}

export function formatSalary(min, max, currency = 'INR') {
  if (min == null && max == null) return '—';
  const fmt = (val) => {
    if (currency === 'INR' && val >= 100000) {
      return `₹${(val / 100000).toFixed(1).replace(/\.0$/, '')}L`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };
  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
  return min != null ? `From ${fmt(min)}` : `Up to ${fmt(max)}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
