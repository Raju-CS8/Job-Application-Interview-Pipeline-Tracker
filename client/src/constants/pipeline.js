export const STAGES = [
  { id: 'wishlist', label: 'Wishlist', color: '#78716c', bg: '#f5f5f4' },
  { id: 'applied', label: 'Applied', color: '#0f766e', bg: '#f0fdfa' },
  { id: 'screening', label: 'Screening', color: '#d97706', bg: '#fffbeb' },
  { id: 'interview', label: 'Interview', color: '#c2410c', bg: '#fff7ed' },
  { id: 'offer', label: 'Offer', color: '#059669', bg: '#ecfdf5' },
  { id: 'rejected', label: 'Rejected', color: '#dc2626', bg: '#fef2f2' },
  { id: 'withdrawn', label: 'Withdrawn', color: '#a8a29e', bg: '#f5f5f4' },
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
  { id: 'medium', label: 'Medium', color: '#b45309', bg: '#fef3c7' },
  { id: 'low', label: 'Low', color: '#047857', bg: '#d1fae5' },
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
  { id: 'scheduled', label: 'Scheduled', color: '#0f766e', bg: '#f0fdfa' },
  { id: 'passed', label: 'Passed', color: '#059669', bg: '#ecfdf5' },
  { id: 'pending', label: 'Pending', color: '#d97706', bg: '#fffbeb' },
  { id: 'failed', label: 'Failed', color: '#dc2626', bg: '#fef2f2' },
  { id: 'cancelled', label: 'Cancelled', color: '#78716c', bg: '#f5f5f4' },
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
