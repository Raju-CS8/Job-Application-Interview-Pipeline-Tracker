import { Eye, Pencil, Trash2 } from 'lucide-react';
import { STAGES } from '../../constants/pipeline';
import { formatDate, formatSalary } from '../../utils/formatters';
import { PriorityBadge } from '../common/Badges';
import CompanyMonogram from '../common/CompanyMonogram';

export default function ApplicationTable({
  applications,
  onSelect,
  onEdit,
  onDelete,
  onMoveStage,
}) {
  if (!applications.length) {
    return (
      <div className="card empty-state">
        <p style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
          No matching applications found
        </p>
        <p style={{ fontSize: 13 }}>
          Try adjusting your search query or filters, or add a new job application.
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Company &amp; Role</th>
            <th>Stage</th>
            <th>Priority</th>
            <th>Compensation</th>
            <th>Source &amp; Resume</th>
            <th>Applied</th>
            <th>Follow-up</th>
            <th>Rounds</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app._id}>
              <td style={{ cursor: 'pointer' }} onClick={() => onSelect(app)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <CompanyMonogram name={app.company} size={30} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{app.company}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      {app.role}
                    </div>
                    {app.location && (
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {app.location} · {app.workMode}
                      </div>
                    )}
                  </div>
                </div>
              </td>
              <td>
                <select
                  className="select"
                  style={{ width: 'auto', padding: '5px 8px', fontSize: 12.5 }}
                  value={app.status}
                  onChange={(e) => onMoveStage(app._id, e.target.value)}
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <PriorityBadge priority={app.priority} />
              </td>
              <td className="mono" style={{ whiteSpace: 'nowrap', fontSize: 12.5 }}>
                {formatSalary(app.salaryMin, app.salaryMax, app.currency)}
              </td>
              <td>
                <div style={{ fontSize: 13 }}>{app.source}</div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {app.resumeVersion || '—'}
                </div>
              </td>
              <td className="mono" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>
                {formatDate(app.appliedDate)}
              </td>
              <td className="mono" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>
                {formatDate(app.followUpDate)}
              </td>
              <td className="mono">{app.interviews?.length || 0}</td>
              <td>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    title="View details"
                    onClick={() => onSelect(app)}
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    title="Edit application"
                    onClick={() => onEdit(app)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    title="Delete application"
                    style={{ color: 'var(--danger)' }}
                    onClick={() => onDelete(app)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
