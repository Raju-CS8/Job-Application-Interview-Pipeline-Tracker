import { useEffect, useState } from 'react';
import { Columns3, Plus, Search, Table2 } from 'lucide-react';
import { applicationApi } from '../api/applications.api';
import { PRIORITIES, SOURCES, STAGES } from '../constants/pipeline';
import { useToast } from '../hooks/useToast';
import KanbanBoard from '../components/applications/KanbanBoard';
import ApplicationTable from '../components/applications/ApplicationTable';
import ApplicationModal from '../components/applications/ApplicationModal';
import ApplicationDrawer from '../components/applications/ApplicationDrawer';
import Toast from '../components/common/Toast';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('board');
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    source: '',
    sortBy: 'updatedAt',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const { toast, showToast, clearToast } = useToast();

  const fetchApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        sortBy: filters.sortBy,
        sortOrder: 'desc',
        limit: 100,
      };
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.source) params.source = filters.source;

      const data = await applicationApi.list(params);
      setApplications(data.items || []);

      if (selectedApp) {
        const refreshed = (data.items || []).find((a) => a._id === selectedApp._id);
        if (refreshed) setSelectedApp(refreshed);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchApplications, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleSave = async (payload) => {
    if (editingApp) {
      const updated = await applicationApi.update(editingApp._id, payload);
      setApplications((prev) =>
        prev.map((a) => (a._id === updated._id ? updated : a))
      );
      if (selectedApp?._id === updated._id) setSelectedApp(updated);
      showToast('Application updated');
    } else {
      const created = await applicationApi.create(payload);
      setApplications((prev) => [created, ...prev]);
      showToast('Application added');
    }
  };

  const handleMoveStage = async (appId, nextStatus) => {
    try {
      const updated = await applicationApi.updateStatus(appId, { status: nextStatus });
      setApplications((prev) =>
        prev.map((a) => (a._id === updated._id ? updated : a))
      );
      if (selectedApp?._id === updated._id) setSelectedApp(updated);
      showToast(`Moved to ${nextStatus}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (app) => {
    const confirmed = window.confirm(
      `Delete your application to ${app.company} (${app.role})?`
    );
    if (!confirmed) return;
    try {
      await applicationApi.remove(app._id);
      setApplications((prev) => prev.filter((a) => a._id !== app._id));
      if (selectedApp?._id === app._id) setSelectedApp(null);
      showToast('Application deleted');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddInterview = async (appId, payload) => {
    const updated = await applicationApi.addInterview(appId, payload);
    setApplications((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
    setSelectedApp(updated);
    showToast('Interview round scheduled');
  };

  const handleUpdateInterview = async (appId, interviewId, payload) => {
    try {
      const updated = await applicationApi.updateInterview(appId, interviewId, payload);
      setApplications((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
      setSelectedApp(updated);
      showToast('Interview outcome updated');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteInterview = async (appId, interviewId) => {
    try {
      const updated = await applicationApi.deleteInterview(appId, interviewId);
      setApplications((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
      setSelectedApp(updated);
      showToast('Interview round removed');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Applications Pipeline</h1>
          <p className="page-subtitle">
            {applications.length} tracked role{applications.length === 1 ? '' : 's'} — click any card to view interview rounds & history
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="view-toggle">
            <button
              type="button"
              className={viewMode === 'board' ? 'active' : ''}
              onClick={() => setViewMode('board')}
            >
              <Columns3 size={15} />
              Board
            </button>
            <button
              type="button"
              className={viewMode === 'table' ? 'active' : ''}
              onClick={() => setViewMode('table')}
            >
              <Table2 size={15} />
              Table
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingApp(null);
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            Add Application
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search company, role, tags, resume..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
        </div>

        <select
          className="select select-inline"
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
        >
          <option value="">All Stages</option>
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          className="select select-inline"
          value={filters.priority}
          onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}
        >
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>

        <select
          className="select select-inline"
          value={filters.source}
          onChange={(e) => setFilters((f) => ({ ...f, source: e.target.value }))}
        >
          <option value="">All Sources</option>
          {SOURCES.map((src) => (
            <option key={src} value={src}>
              {src}
            </option>
          ))}
        </select>

        <select
          className="select select-inline"
          value={filters.sortBy}
          onChange={(e) => setFilters((f) => ({ ...f, sortBy: e.target.value }))}
        >
          <option value="updatedAt">Recently Updated</option>
          <option value="appliedDate">Applied Date</option>
          <option value="followUpDate">Follow-up Date</option>
          <option value="salaryMax">Highest Salary</option>
          <option value="company">Company Name</option>
        </select>

        {(filters.search || filters.status || filters.priority || filters.source) && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() =>
              setFilters({
                search: '',
                status: '',
                priority: '',
                source: '',
                sortBy: 'updatedAt',
              })
            }
          >
            Reset
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="card empty-state">Loading applications...</div>
      ) : viewMode === 'board' ? (
        <KanbanBoard
          applications={applications}
          onSelect={setSelectedApp}
          onMoveStage={handleMoveStage}
        />
      ) : (
        <ApplicationTable
          applications={applications}
          onSelect={setSelectedApp}
          onEdit={(app) => {
            setEditingApp(app);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
          onMoveStage={handleMoveStage}
        />
      )}

      <ApplicationModal
        open={modalOpen}
        initialData={editingApp}
        onClose={() => {
          setModalOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSave}
      />

      <ApplicationDrawer
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onEdit={(app) => {
          setEditingApp(app);
          setModalOpen(true);
        }}
        onDelete={handleDelete}
        onStatusChange={handleMoveStage}
        onAddInterview={handleAddInterview}
        onUpdateInterview={handleUpdateInterview}
        onDeleteInterview={handleDeleteInterview}
      />

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}
