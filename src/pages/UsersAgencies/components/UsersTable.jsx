import StatusBadge from '../../../components/StatusBadge';
import { EditIcon, ShieldCheckIcon, TrashIcon } from '../../../components/Icons';
import { TableEmpty } from '../../../components/TableStatus';
import { resolveApiUrl } from '../../../services/apiClient';

function maskAadhaar(aadhaar) {
  if (!aadhaar || aadhaar.length < 4) return aadhaar;
  return `XXXX XXXX ${aadhaar.slice(-4)}`;
}

function UsersTable({ users, onEdit, onVerify, onToggleStatus, onDelete }) {
  if (users.length === 0) {
    return <TableEmpty message="No users match your search." />;
  }

  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">User</th>
            <th scope="col">Agency</th>
            <th scope="col">Mobile</th>
            <th scope="col">Aadhaar</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const isActive = user.status === 'ACTIVE';
            const fullyVerified = user.mobileVerified;
            const photoUrl = resolveApiUrl(user.photoPath);
            return (
              <tr key={user.id}>
                <td>
                  <div className="data-table__cell-with-icon">
                    <span className="data-table__avatar" aria-hidden="true">
                      {photoUrl ? <img src={photoUrl} alt="" /> : (user.fullName?.charAt(0) ?? '?')}
                    </span>
                    <div>
                      <p
                        className="data-table__primary data-table__truncate"
                        style={{ marginBottom: '0.1rem' }}
                        title={user.fullName}
                      >
                        {user.fullName}
                      </p>
                      <p
                        className="data-table__muted data-table__truncate"
                        style={{ margin: 0, fontSize: '0.78rem' }}
                        title={user.email}
                      >
                        {user.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="data-table__truncate" title={user.agencyName ?? ''}>
                    {user.agencyName ?? '—'}
                  </span>
                </td>
                <td>
                  <div className="data-table__cell-with-icon">
                    <span>{user.mobileNo}</span>
                    {user.mobileVerified && (
                      <ShieldCheckIcon
                        style={{ width: '1rem', height: '1rem', color: 'var(--color-success)' }}
                        aria-label="Mobile verified"
                      />
                    )}
                  </div>
                </td>
                <td>
                  <span>{maskAadhaar(user.aadhaarNo)}</span>
                </td>
                <td>
                  <StatusBadge status={isActive ? 'Active' : 'Inactive'} />
                </td>
                <td>
                  <div className="data-table__actions">
                    <button
                      type="button"
                      className="data-table__icon-btn"
                      onClick={() => onEdit(user)}
                      aria-label={`Edit ${user.fullName}`}
                    >
                      <EditIcon />
                    </button>
                    {!fullyVerified && (
                      <button type="button" className="data-table__text-btn" onClick={() => onVerify(user)}>
                        Verify
                      </button>
                    )}
                    <button
                      type="button"
                      className="data-table__text-btn"
                      onClick={() => onToggleStatus(user)}
                      disabled={!isActive && !fullyVerified}
                      title={!isActive && !fullyVerified ? 'Verify mobile before activating' : undefined}
                    >
                      {isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      className="data-table__icon-btn data-table__icon-btn--danger"
                      onClick={() => onDelete(user)}
                      aria-label={`Delete ${user.fullName}`}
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

export default UsersTable;
