function StatusBar({ label, value, total, color }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="dashboard__status-bar">
      <div className="dashboard__status-bar-row">
        <span>{label}</span>
        <span className="dashboard__status-bar-value">{value.toLocaleString('en-IN')}</span>
      </div>
      <div className="dashboard__status-bar-track">
        <div
          className={`dashboard__status-bar-fill dashboard__status-bar-fill--${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Takes the same visual slot as the prototype's "Waste Collected Today (MT)"
 * panel. The backend has no waste-tonnage metric yet (nothing in
 * dashboardService/reportService tracks collected weight), so rather than
 * fabricate numbers this shows a real, live breakdown of the application
 * summary instead (Approved / Pending / Rejected). Swap this component's
 * body for real waste data once the backend exposes that endpoint.
 */
function StatusBreakdown({ summary, isLoading }) {
  const pending = Math.max(summary.totalApplications - summary.approved - summary.rejected, 0);

  return (
    <section className="panel dashboard__status" aria-label="Application status breakdown">
      <h2 className="dashboard-section-title">Application Status Breakdown</h2>
      {isLoading ? (
        <p className="data-table__empty">Loading…</p>
      ) : (
        <div className="dashboard__status-bars">
          <StatusBar label="Approved" value={summary.approved} total={summary.totalApplications} color="green" />
          <StatusBar label="Pending" value={pending} total={summary.totalApplications} color="saffron" />
          <StatusBar label="Rejected" value={summary.rejected} total={summary.totalApplications} color="red" />
        </div>
      )}
    </section>
  );
}

export default StatusBreakdown;
