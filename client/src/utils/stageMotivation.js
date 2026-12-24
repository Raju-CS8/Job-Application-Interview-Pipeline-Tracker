const STAGE_MESSAGES = {
  wishlist: {
    title: 'Saved to your radar',
    message: 'Tailor your resume to match key skills and apply with confidence.',
    accent: '#57534e',
    bg: 'rgba(120, 113, 108, 0.08)',
    border: 'rgba(120, 113, 108, 0.28)',
    glow: '0 8px 24px -10px rgba(87, 83, 78, 0.25)',
  },
  applied: {
    title: 'Application submitted!',
    message: 'Hope you get shortlisted — start preparing well so you are ready early.',
    accent: '#0f766e',
    bg: 'rgba(15, 118, 110, 0.08)',
    border: 'rgba(20, 184, 166, 0.32)',
    glow: '0 8px 24px -10px rgba(15, 118, 110, 0.35)',
  },
  screening: {
    title: 'You caught their attention!',
    message: 'Review the job description and practice your concise intro pitch.',
    accent: '#b45309',
    bg: 'rgba(217, 119, 6, 0.09)',
    border: 'rgba(245, 158, 11, 0.34)',
    glow: '0 8px 24px -10px rgba(217, 119, 6, 0.35)',
  },
  interview: {
    title: 'Go and rock it — you can do it!',
    message: 'Trust your preparation, think out loud, and show your best energy.',
    accent: '#c2410c',
    bg: 'rgba(234, 88, 12, 0.09)',
    border: 'rgba(249, 115, 22, 0.34)',
    glow: '0 10px 28px -10px rgba(234, 88, 12, 0.38)',
  },
  offer: {
    title: 'Huge congratulations on your offer!',
    message: 'Your hard work paid off — wishing you unstoppable growth and future success!',
    accent: '#059669',
    bg: 'rgba(16, 185, 129, 0.1)',
    border: 'rgba(16, 185, 129, 0.38)',
    glow: '0 10px 30px -10px rgba(16, 185, 129, 0.42)',
  },
  rejected: {
    title: 'Something better is on the way',
    message: 'Every rejection is redirection. Learn from it, stay strong, and keep going!',
    accent: '#dc2626',
    bg: 'rgba(239, 68, 68, 0.08)',
    border: 'rgba(239, 68, 68, 0.28)',
    glow: '0 8px 24px -10px rgba(220, 38, 38, 0.28)',
  },
  withdrawn: {
    title: 'Focused on the right fit',
    message: 'Knowing what you want saves energy for the role you truly deserve.',
    accent: '#78716c',
    bg: 'rgba(120, 113, 108, 0.09)',
    border: 'rgba(168, 162, 158, 0.32)',
    glow: '0 8px 20px -10px rgba(120, 113, 108, 0.25)',
  },
};

export function getStageMotivation(status) {
  return STAGE_MESSAGES[status] || STAGE_MESSAGES.applied;
}

export function getStageToastMessage(status, company) {
  const name = company ? ` (${company})` : '';
  switch (status) {
    case 'applied':
      return `Applied${name} — Hope you get it! Prepare well.`;
    case 'screening':
      return `Screening${name} — You are on their radar. Keep sharpening!`;
    case 'interview':
      return `Interview${name} — Go and rock it! You can do it.`;
    case 'offer':
      return `Offer${name} — Congrats! Wishing you massive future success!`;
    case 'rejected':
      return `Closed${name} — Keep going, a better one is on the way!`;
    case 'withdrawn':
      return `Withdrawn${name} — Onward to a better fit.`;
    default:
      return `Moved${name} to ${status}`;
  }
}
