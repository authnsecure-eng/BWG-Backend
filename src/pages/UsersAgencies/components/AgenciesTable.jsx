import StatusBadge from '../../../components/StatusBadge';
import { EditIcon, TrashIcon } from '../../../components/Icons';
import { TableEmpty } from '../../../components/TableStatus';

function AgenciesTable({ agencies, userCounts, onEdit, onViewUsers, onToggleStatus, onDelete }) {
  if (agencies.length === 0) {
    return <TableEmpty message="No agencies match your search." />;
  }

  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Agency</th>
            <th scope="col">Code</th>
            <th scope="col">Contact Person</th>
            <th scope="col">Mobile</th>
            <th scope="col">Email</th>
            <th scope="col">Users</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {agencies.map((agency) => {
            const count = userCounts[agency.id] ?? 0;
            const isActive = agency.status === 'ACTIVE';
            return (
              <tr key={agency.id}>
                <td className="data-table__primary">
                  <span className="data-table__truncate" title={agency.agencyName}>
                    {agency.agencyName}
                  </span>
                </td>
                <td>{agency.agencyCode}</td>
                <td>
                  <span className="data-table__truncate" title={agency.contactPersonName}>
                    {agency.contactPersonName}
                  </span>
                </td>
                <td>{agency.mobileNo}</td>
                <td>
                  <span className="data-table__truncate" title={agency.email}>
                    {agency.email}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="data-table__link-btn"
                    onClick={() => onViewUsers(agency.id)}
                  >
                    {count} {count === 1 ? 'user' : 'users'}
                  </button>
                </td>
                <td>
                  <StatusBadge status={agency.status === 'ACTIVE' ? 'Active' : 'Inactive'} />
                </td>
                <td>
                  <div className="data-table__actions">
                    <button
                      type="button"
                      className="data-table__icon-btn"
                      onClick={() => onEdit(agency)}
                      aria-label={`Edit ${agency.agencyName}`}
                    >
                      <EditIcon />
                    </button>
                    <button
                      type="button"
                      className="data-table__text-btn"
                      onClick={() => onToggleStatus(agency)}
                    >
                      {isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      className="data-table__icon-btn data-table__icon-btn--danger"
                      onClick={() => onDelete(agency)}
                      aria-label={`Delete ${agency.agencyName}`}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AgenciesTable;
