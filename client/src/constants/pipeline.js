export const STAGES = [
  { id: 'wishlist', label: 'Wishlist', color: '#57534e', bg: '#f1f0ec' },
  { id: 'applied', label: 'Applied', color: '#1d4e89', bg: '#ecf2f8' },
  { id: 'screening', label: 'Screening', color: '#0e6270', bg: '#eaf3f5' },
  { id: 'interview', label: 'Interview', color: '#9a5b13', bg: '#fbf3e7' },
  { id: 'offer', label: 'Offer', color: '#0f6b4e', bg: '#ebf5f1' },
  { id: 'rejected', label: 'Rejected', color: '#a62c2c', bg: '#fbecec' },
  { id: 'withdrawn', label: 'Withdrawn', color: '#615e57', bg: '#efeee9' },
];

export const BOARD_STAGES = ['wishlist', 'applied', 'screening', 'interview', 'offer'];

export const PRIORITIES = [
  { id: 'high', label: 'High', color: '#a62c2c', bg: '#fbecec' },
  { id: 'medium', label: 'Medium', color: '#9a5b13', bg: '#fbf3e7' },
  { id: 'low', label: 'Low', color: '#52524e', bg: '#f1f0ec' },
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
  { id: 'scheduled', label: 'Scheduled', color: '#1d4e89', bg: '#ecf2f8' },
  { id: 'passed', label: 'Passed', color: '#0f6b4e', bg: '#ebf5f1' },
  { id: 'pending', label: 'Pending', color: '#9a5b13', bg: '#fbf3e7' },
  { id: 'failed', label: 'Failed', color: '#a62c2c', bg: '#fbecec' },
  { id: 'cancelled', label: 'Cancelled', color: '#615e57', bg: '#efeee9' },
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
