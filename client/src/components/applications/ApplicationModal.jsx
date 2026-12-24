import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PRIORITIES, SOURCES, STAGES, WORK_MODES } from '../../constants/pipeline';

function toInputDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

const DEFAULT_FORM = {
  company: '',
  role: '',
  location: '',
  workMode: 'hybrid',
  status: 'applied',
  priority: 'medium',
  source: 'LinkedIn',
  resumeVersion: 'v1.0',
  jobUrl: '',
  salaryMin: '',
  salaryMax: '',
  currency: 'INR',
  appliedDate: new Date().toISOString().slice(0, 10),
  followUpDate: '',
  contactName: '',
  contactEmail: '',
  tags: '',
  notes: '',
};

export default function ApplicationModal({
  open,
  initialData,
  defaultStatus = 'applied',
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialData) {
      setForm({
        company: initialData.company || '',
        role: initialData.role || '',
        location: initialData.location || '',
        workMode: initialData.workMode || 'hybrid',
        status: initialData.status || 'applied',
        priority: initialData.priority || 'medium',
        source: initialData.source || 'LinkedIn',
        resumeVersion: initialData.resumeVersion || 'v1.0',
        jobUrl: initialData.jobUrl || '',
        salaryMin: initialData.salaryMin ?? '',
        salaryMax: initialData.salaryMax ?? '',
        currency: initialData.currency || 'INR',
        appliedDate: toInputDate(initialData.appliedDate) || new Date().toISOString().slice(0, 10),
        followUpDate: toInputDate(initialData.followUpDate),
        contactName: initialData.contactName || '',
        contactEmail: initialData.contactEmail || '',
        tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : '',
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        ...DEFAULT_FORM,
        status: defaultStatus || 'applied',
        appliedDate: new Date().toISOString().slice(0, 10),
      });
    }
  }, [open, initialData, defaultStatus]);

  if (!open) return null;

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const minSal = form.salaryMin !== '' ? Number(form.salaryMin) : null;
    const maxSal = form.salaryMax !== '' ? Number(form.salaryMax) : null;

    if (minSal !== null && maxSal !== null && maxSal < minSal) {
      setError('Maximum salary must be greater than or equal to minimum salary.');
      return;
    }

    const payload = {
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      workMode: form.workMode,
      status: form.status,
      priority: form.priority,
      source: form.source,
      resumeVersion: form.resumeVersion.trim() || 'v1.0',
      jobUrl: form.jobUrl.trim(),
      salaryMin: minSal,
      salaryMax: maxSal,
      currency: form.currency.trim() || 'INR',
      appliedDate: form.appliedDate || null,
      followUpDate: form.followUpDate || null,
      contactName: form.contactName.trim(),
      contactEmail: form.contactEmail.trim(),
      notes: form.notes.trim(),
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    setSaving(true);
    try {
      await onSave(payload);
      onClose();
    } catch (err) {
      const detailMsg = err.details?.map((d) => `${d.field}: ${d.message}`).join(' • ');
      setError(detailMsg || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>
              {initialData ? 'Edit Application' : 'Add Job Application'}
            </h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Track role details, compensation band, source, and follow-up date.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert-error">{error}</div>}

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Company *</label>
                <input
                  className="input"
                  required
                  placeholder="e.g., Atlassian"
                  value={form.company}
                  onChange={(e) => setField('company', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Job Role *</label>
                <input
                  className="input"
                  required
                  placeholder="e.g., Full-Stack Engineer"
                  value={form.role}
                  onChange={(e) => setField('role', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Pipeline Stage</label>
                <select
                  className="select"
                  value={form.status}
                  onChange={(e) => setField('status', e.target.value)}
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="select"
                  value={form.priority}
                  onChange={(e) => setField('priority', e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  className="input"
                  placeholder="e.g., Bengaluru, India"
                  value={form.location}
                  onChange={(e) => setField('location', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Work Mode</label>
                <select
                  className="select"
                  value={form.workMode}
                  onChange={(e) => setField('workMode', e.target.value)}
                >
                  {WORK_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m.charAt(0).toUpperCase() + m.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Source</label>
                <select
                  className="select"
                  value={form.source}
                  onChange={(e) => setField('source', e.target.value)}
                >
                  {SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Resume Version</label>
                <input
                  className="input"
                  placeholder="e.g., v2.4-fullstack"
                  value={form.resumeVersion}
                  onChange={(e) => setField('resumeVersion', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Min Salary ({form.currency})</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  placeholder="1800000"
                  value={form.salaryMin}
                  onChange={(e) => setField('salaryMin', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Max Salary ({form.currency})</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  placeholder="2500000"
                  value={form.salaryMax}
                  onChange={(e) => setField('salaryMax', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Applied Date</label>
                <input
                  type="date"
                  className="input"
                  value={form.appliedDate}
                  onChange={(e) => setField('appliedDate', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Follow-up Reminder Date</label>
                <input
                  type="date"
                  className="input"
                  value={form.followUpDate}
                  onChange={(e) => setField('followUpDate', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Recruiter / Contact Name</label>
                <input
                  className="input"
                  placeholder="e.g., Ananya Sharma"
                  value={form.contactName}
                  onChange={(e) => setField('contactName', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Recruiter Email</label>
                <input
                  type="email"
                  className="input"
                  placeholder="recruiter@company.com"
                  value={form.contactEmail}
                  onChange={(e) => setField('contactEmail', e.target.value)}
                />
              </div>

              <div className="form-group full">
                <label className="form-label">Job Posting URL</label>
                <input
                  type="url"
                  className="input"
                  placeholder="https://company.com/careers/role"
                  value={form.jobUrl}
                  onChange={(e) => setField('jobUrl', e.target.value)}
                />
              </div>

              <div className="form-group full">
                <label className="form-label">Tags (comma separated)</label>
                <input
                  className="input"
                  placeholder="MERN, Remote, Referral"
                  value={form.tags}
                  onChange={(e) => setField('tags', e.target.value)}
                />
              </div>

              <div className="form-group full">
                <label className="form-label">Notes & Prep Checklist</label>
                <textarea
                  rows={3}
                  className="textarea"
                  placeholder="Key role requirements, interview tips, referral context..."
                  value={form.notes}
                  onChange={(e) => setField('notes', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : initialData ? 'Save Changes' : 'Create Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
