import { Link } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import { TableLoading, TableEmpty } from '../../../components/TableStatus';

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', { dateStyle: 'medium' });
}

/** Prototype's "Recent BWG Registrations" table, backed by the real survey
 * list (latest 5 from /api/admin/reports/surveys) instead of hardcoded rows. */
function RecentRegistrations({ rows, isLoading }) {
  return (
    <section className="panel dashboard__recent" aria-label="Recent BWG registrations">
      <div className="dashboard__panel-header">
        <h2 className="dashboard-section-title">Recent BWG Registrations</h2>
        <Link to="/reports" className="dashboard__view-all">
          View all
        </Link>
      </div>

      {isLoading ? (
        <TableLoading />
      ) : rows.length === 0 ? (
        <TableEmpty message="No registrations yet." />
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">BWG ID</th>
                <th scope="col">Establishment</th>
                <th scope="col">Zone</th>
                <th scope="col">Status</th>
                <th scope="col">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="data-table__primary">{row.applicationNo}</td>
                  <td>{row.bwgName}</td>
                  <td className="data-table__muted">{row.zone}</td>
                  <td>
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="data-table__muted">{formatDate(row.submittedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default RecentRegistrations;
