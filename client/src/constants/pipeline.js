export const STAGES = [
  { id: 'wishlist', label: 'Wishlist', color: '#4f46e5', bg: '#eef2ff' },
  { id: 'applied', label: 'Applied', color: '#2563eb', bg: '#eff6ff' },
  { id: 'screening', label: 'Screening', color: '#f59e0b', bg: '#fffbeb' },
  { id: 'interview', label: 'Interview', color: '#7c3aed', bg: '#f5f3ff' },
  { id: 'offer', label: 'Offer', color: '#10b981', bg: '#ecfdf5' },
  { id: 'rejected', label: 'Rejected', color: '#ef4444', bg: '#fef2f2' },
  { id: 'withdrawn', label: 'Withdrawn', color: '#94a3b8', bg: '#f1f5f9' },
];

export const BOARD_STAGES = [
  'wishlist',
  'applied',
  'screening',
  'interview',
  'offer',
  'rejected',
  'withdrawn',
];

export const PRIORITIES = [
  { id: 'high', label: 'High', color: '#dc2626', bg: '#fee2e2' },
  { id: 'medium', label: 'Medium', color: '#2563eb', bg: '#dbeafe' },
  { id: 'low', label: 'Low', color: '#16a34a', bg: '#dcfce7' },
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
