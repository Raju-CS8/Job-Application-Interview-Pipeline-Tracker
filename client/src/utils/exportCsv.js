export function exportApplicationsToCsv(applications = []) {
  const headers = [
    'Company',
    'Role',
    'Stage',
    'Priority',
    'Location',
    'Work Mode',
    'Source',
    'Resume Version',
    'Salary Min',
    'Salary Max',
    'Currency',
    'Applied Date',
    'Follow-up Date',
    'Contact Name',
    'Contact Email',
    'Interview Rounds',
    'Job URL',
    'Tags',
  ];

  const escapeCsv = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = applications.map((app) => [
    app.company,
    app.role,
    app.status,
    app.priority,
    app.location,
    app.workMode,
    app.source,
    app.resumeVersion,
    app.salaryMin ?? '',
    app.salaryMax ?? '',
    app.currency || 'INR',
    app.appliedDate ? new Date(app.appliedDate).toISOString().slice(0, 10) : '',
    app.followUpDate ? new Date(app.followUpDate).toISOString().slice(0, 10) : '',
    app.contactName,
    app.contactEmail,
    app.interviews?.length || 0,
    app.jobUrl,
    Array.isArray(app.tags) ? app.tags.join('; ') : '',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `trackhire-applications-${stamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
