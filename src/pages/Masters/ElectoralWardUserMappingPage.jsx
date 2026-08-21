import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import ConfirmDialog from '../../components/ConfirmDialog';
import Pagination from '../../components/Pagination';
import { TableLoading, TableEmpty } from '../../components/TableStatus';
import { PlusIcon, TrashIcon } from '../../components/Icons';
import { ApiError } from '../../services/apiClient';
import { electoralWardService } from '../../services/masterService';
import electoralWardUserMappingService from '../../services/electoralWardUserMappingService';
import userService from '../../services/userService';

const DEFAULT_PAGE_SIZE = 10;

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function ElectoralWardUserMappingPage() {
  const [mappings, setMappings] = useState([]);
  const [electoralWards, setElectoralWards] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [filterEwId, setFilterEwId] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [addEwId, setAddEwId] = useState('');
  const [addUserId, setAddUserId] = useState('');
  const [addError, setAddError] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [confirmItem, setConfirmItem] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [mappingsData, ewData, usersData] = await Promise.all([
        electoralWardUserMappingService.list(),
        electoralWardService.list(),
        userService.list(),
      ]);
      setMappings(mappingsData ?? []);
      setElectoralWards(ewData ?? []);
      setUsers(usersData ?? []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Failed to load mappings.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const ewNameById = useMemo(() => new Map(electoralWards.map((e) => [e.id, e.name])), [electoralWards]);
  const userById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);

  const filtered = useMemo(() => {
    if (!filterEwId) return mappings;
    return mappings.filter((m) => String(m.electoralWardId) === String(filterEwId));
  }, [mappings, filterEwId]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    setPage(0);
  }, [filterEwId, pageSize]);

  async function handleAdd(event) {
    event.preventDefault();
    setAddError('');
    if (!addEwId || !addUserId) {
      setAddError('Select both an electoral ward and a user.');
      return;
    }
    setIsAdding(true);
    try {
      await electoralWardUserMappingService.create(Number(addEwId), Number(addUserId));
      setAddUserId('');
      load();
    } catch (err) {
      setAddError(errorMessage(err, 'Failed to create mapping.'));
    } finally {
      setIsAdding(false);
    }
  }

  async function handleDelete(mapping) {
    setIsDeleting(true);
    setActionError('');
    try {
      await electoralWardUserMappingService.remove(mapping.id);
      setConfirmItem(null);
      load();
    } catch (err) {
      setActionError(errorMessage(err, 'Failed to remove mapping.'));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AdminLayout title="Electoral Ward wise User Mapping">
      <div className="panel" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleAdd} className="toolbar" style={{ marginBottom: 0 }}>
          <div className="toolbar__field">
            <label htmlFor="mapping-add-ew">
              Electoral Ward
              <span className="form-field__required" aria-hidden="true">*</span>
            </label>
            <select
              id="mapping-add-ew"
              value={addEwId}
              onChange={(event) => {
                setAddEwId(event.target.value);
                setAddError('');
              }}
            >
              <option value="">-- Select Electoral Ward --</option>
              {electoralWards.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>
          <div className="toolbar__field">
            <label htmlFor="mapping-add-user">
              User
              <span className="form-field__required" aria-hidden="true">*</span>
            </label>
            <select
              id="mapping-add-user"
              value={addUserId}
              onChange={(event) => {
                setAddUserId(event.target.value);
                setAddError('');
              }}
            >
              <option value="">-- Select User --</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.fullName} ({u.mobileNo})</option>
              ))}
            </select>
          </div>
          <div className="toolbar__actions">
            <button type="submit" className="toolbar__btn toolbar__btn--primary" disabled={isAdding}>
              <PlusIcon /> {isAdding ? 'Adding…' : 'Add Mapping'}
            </button>
          </div>
        </form>
        {addError && (
          <p className="login-card__form-error" role="alert" style={{ marginTop: '0.75rem' }}>
            {addError}
          </p>
        )}
      </div>

      {error && (
        <p className="login-card__form-error" role="alert">
          {error}{' '}
          <button type="button" className="data-table__link-btn" onClick={load}>
            Retry
          </button>
        </p>
      )}

      <div className="panel">
        <div className="toolbar">
          <div className="toolbar__field">
            <label htmlFor="mapping-filter-ew">Filter by Electoral Ward</label>
            <select id="mapping-filter-ew" value={filterEwId} onChange={(event) => setFilterEwId(event.target.value)}>
              <option value="">All Electoral Wards</option>
              {electoralWards.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <TableLoading />
        ) : filtered.length === 0 ? (
          <TableEmpty message="No mappings found." />
        ) : (
          <>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Electoral Ward</th>
                    <th scope="col">User</th>
                    <th scope="col">Mobile</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((mapping) => {
                    const user = userById.get(mapping.appUserId);
                    return (
                      <tr key={mapping.id}>
                        <td className="data-table__primary">{ewNameById.get(mapping.electoralWardId) ?? '—'}</td>
                        <td>{user?.fullName ?? '—'}</td>
                        <td>{user?.mobileNo ?? '—'}</td>
                        <td>
                          <div className="data-table__actions">
                            <button
                              type="button"
                              className="data-table__icon-btn data-table__icon-btn--danger"
                              onClick={() => {
                                setActionError('');
                                setConfirmItem(mapping);
                              }}
                              aria-label="Remove mapping"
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
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
              totalItems={filtered.length}
            />
          </>
        )}
      </div>

      {confirmItem && (
        <ConfirmDialog
          title="Remove Mapping"
          message={`Remove "${userById.get(confirmItem.appUserId)?.fullName ?? 'this user'}" from "${ewNameById.get(confirmItem.electoralWardId) ?? 'this electoral ward'}"?`}
          confirmLabel="Remove"
          danger
          isLoading={isDeleting}
          error={actionError}
          onConfirm={() => handleDelete(confirmItem)}
          onCancel={() => {
            setConfirmItem(null);
            setActionError('');
          }}
        />
      )}
    </AdminLayout>
  );
}

export default ElectoralWardUserMappingPage;
