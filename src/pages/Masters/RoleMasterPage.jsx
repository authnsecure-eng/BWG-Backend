import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import Pagination from '../../components/Pagination';
import PageHeaderRow from '../../components/PageHeaderRow';
import FilterSearchClear from '../../components/FilterSearchClear';
import { DownloadIcon } from '../../components/Icons';
import { TableLoading, TableEmpty } from '../../components/TableStatus';
import { ApiError } from '../../services/apiClient';
import { roleMasterService } from '../../services/masterService';

const PAGE_SIZE = 10;

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function downloadCsv(filename, headers, rows) {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((row) => row.map(escape).join(','))].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Role Master - matches the prototype exactly: a read-only list (search +
 * Export only, no Add/Edit/Delete/Status). The prototype's own Role Master
 * screen never wires up any create/update/delete UI, just a name search
 * over the seeded role list. */
function RoleMasterPage() {
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [draftSearch, setDraftSearch] = useState('');
  const [page, setPage] = useState(0);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await roleMasterService.list();
      setRoles(data ?? []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Failed to load roles.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter((role) => role.name.toLowerCase().includes(q));
  }, [roles, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  useEffect(() => {
    setPage(0);
  }, [search]);

  function handleFilterSearch() {
    setSearch(draftSearch);
  }

  function handleFilterClear() {
    setDraftSearch('');
    setSearch('');
  }

  function handleExport() {
    downloadCsv(
      'role-master-export.csv',
      ['#', 'Role Name'],
      filtered.map((role, index) => [index + 1, role.name]),
    );
  }

  return (
    <AdminLayout title="Role Master">
      <PageHeaderRow title="Role Master" count={filtered.length} />

      <div className="filter-panel">
        <div className="filter-panel__field">
          <label htmlFor="role-search">Role Name</label>
          <input
            id="role-search"
            type="search"
            className="filter-panel__text-input"
            placeholder="Search by role name"
            value={draftSearch}
            onChange={(event) => setDraftSearch(event.target.value)}
          />
        </div>
        <FilterSearchClear onSearch={handleFilterSearch} onClear={handleFilterClear} />
        <button type="button" className="toolbar__btn toolbar__btn--outline" onClick={handleExport}>
          <DownloadIcon /> Export
        </button>
      </div>

      {error && (
        <p className="login-card__form-error" role="alert">
          {error}{' '}
          <button type="button" className="data-table__link-btn" onClick={load}>
            Retry
          </button>
        </p>
      )}

      {isLoading ? (
        <TableLoading />
      ) : filtered.length === 0 ? (
        <TableEmpty message="No roles found." />
      ) : (
        <>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Role Name</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((role, index) => (
                  <tr key={role.id}>
                    <td className="data-table__muted">{String(page * PAGE_SIZE + index + 1).padStart(2, '0')}</td>
                    <td className="data-table__primary">{role.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={filtered.length}
            showNumbers
          />
        </>
      )}
    </AdminLayout>
  );
}

export default RoleMasterPage;
