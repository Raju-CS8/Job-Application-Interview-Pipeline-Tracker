export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <div className="page-header">
        <div>
          <div className="skeleton" style={{ width: 140, height: 24, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: 260, height: 14 }} />
        </div>
        <div className="skeleton" style={{ width: 132, height: 34, borderRadius: 6 }} />
      </div>

      <div className="stats-grid" style={{ padding: 0 }}>
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="stat-card">
            <div className="skeleton" style={{ width: 110, height: 12 }} />
            <div className="skeleton" style={{ width: 64, height: 28, margin: '4px 0' }} />
            <div className="skeleton" style={{ width: 140, height: 12 }} />
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="skeleton" style={{ width: 220, height: 14, marginBottom: 12 }} />
        <div className="skeleton" style={{ width: '100%', height: 6 }} />
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="skeleton" style={{ width: 160, height: 14, marginBottom: 16 }} />
          <div className="skeleton" style={{ width: '100%', height: 220 }} />
        </div>
        <div className="card">
          <div className="skeleton" style={{ width: 160, height: 14, marginBottom: 16 }} />
          <div className="skeleton" style={{ width: '100%', height: 220 }} />
        </div>
      </div>
    </div>
  );
}

export function BoardSkeleton() {
  return (
    <div className="kanban-board" aria-busy="true" aria-label="Loading applications">
      {[0, 1, 2, 3, 4].map((col) => (
        <div key={col} className="kanban-column">
          <div className="skeleton" style={{ width: 90, height: 14, margin: '4px 4px 10px' }} />
          {[0, 1].map((card) => (
            <div key={card} className="kanban-card" style={{ gap: 10 }}>
              <div className="skeleton" style={{ width: '70%', height: 14 }} />
              <div className="skeleton" style={{ width: '90%', height: 12 }} />
              <div className="skeleton" style={{ width: '50%', height: 11 }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
