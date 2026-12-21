import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Button from '../../components/Button';
import FormInput from '../../components/FormInput';
import Pagination from '../../components/Pagination';
import PageHeaderRow from '../../components/PageHeaderRow';
import FilterSelect from '../../components/FilterSelect';
import FilterSearchClear from '../../components/FilterSearchClear';
import { TableLoading, TableEmpty } from '../../components/TableStatus';
import { EditIcon, TrashIcon } from '../../components/Icons';
import { ApiError } from '../../services/apiClient';
import { zoneService } from '../../services/masterService';

const DEFAULT_PAGE_SIZE = 10;

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function zoneCode(id) {
  return `Z${String(id).padStart(3, '0')}`;
}

function ZoneFormModal({ zone, onClose, onSaved }) {
  const isEdit = Boolean(zone);
  const [name, setName] = useState(zone?.name ?? '');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Zone name is required.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const saved = isEdit
        ? await zoneService.update(zone.id, trimmed)
        : await zoneService.create(trimmed);
      onSaved(saved);
    } catch (err) {
      setFormError(errorMessage(err, 'Unable to reach the server. Please try again.'));
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? 'Edit Zone' : 'Add New Zone'}
      onClose={onClose}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="zone-form"
            isLoading={isSubmitting}
            loadingText="Saving…"
          >
            {isEdit ? 'Update Zone' : 'Save Zone'}
          </Button>
        </>
      }
    >
      <form id="zone-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="login-card__form-error form-grid__full" role="alert">
            {formError}
          </p>
        )}
        <div className="form-grid__full">
          <FormInput
            id="zone-name"
            label="Zone Name"
            placeholder="e.g. Rajgad Zone"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
            error={error}
          />
        </div>
        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="zone-code">
            Zone Code
          </label>
          <div className="form-field__control">
            <input
              id="zone-code"
              className="form-field__input"
              value={zone ? zoneCode(zone.id) : 'Auto-generated on save'}
              disabled
              readOnly
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}

/** Zone Master - the root of the Location/Jurisdiction chain. Matches the
 * prototype's dedicated (simpler than the generic master table) layout: no
 * status column, a single "filter by zone" dropdown, and a plain record
 * count instead of real pagination controls. */
function ZoneMasterPage() {
  const [zones, setZones] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterZoneId, setFilterZoneId] = useState('');
  const [draftFilterZoneId, setDraftFilterZoneId] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await zoneService.list();
      setZones(data ?? []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Failed to load zones.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const rows = filterZoneId ? zones.filter((z) => String(z.id) === String(filterZoneId)) : zones;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageRows = rows.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    setPage(0);
  }, [filterZoneId, pageSize]);

  function handleFilterSearch() {
    setFilterZoneId(draftFilterZoneId);
  }

  function handleFilterClear() {
    setDraftFilterZoneId('');
    setFilterZoneId('');
  }

  async function handleDelete(zone) {
    setIsDeleting(true);
    setActionError('');
    try {
      await zoneService.remove(zone.id);
      setDeleting(null);
      setZones((current) => current.filter((z) => z.id !== zone.id));
    } catch (err) {
      setActionError(errorMessage(err, 'Failed to delete this zone.'));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AdminLayout title="Zone Master">
      <PageHeaderRow
        title="Zone Master"
        count={rows.length}
        addLabel="Add Zone"
        onAdd={() => setEditing({})}
      />

      {error && (
        <p className="login-card__form-error" role="alert">
          {error}{' '}
          <button type="button" className="data-table__link-btn" onClick={load}>
            Retry
          </button>
        </p>
      )}

      <div className="panel">
        <div className="filter-panel">
          <FilterSelect
            id="zone-filter"
            label="Zone Name"
            value={draftFilterZoneId}
            onChange={setDraftFilterZoneId}
            options={zones.map((z) => ({ value: z.id, label: z.name }))}
            placeholder="-- All Zones --"
          />
          <FilterSearchClear onSearch={handleFilterSearch} onClear={handleFilterClear} />
        </div>

        {isLoading ? (
          <TableLoading />
        ) : rows.length === 0 ? (
          <TableEmpty message="No zones found." />
        ) : (
          <>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Zone Code</th>
                    <th scope="col">Zone Name</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((zone, index) => (
                    <tr key={zone.id}>
                      <td className="data-table__muted">{String(page * pageSize + index + 1).padStart(2, '0')}</td>
                      <td className="data-table__muted">{zoneCode(zone.id)}</td>
                      <td className="data-table__primary">{zone.name}</td>
                      <td>
                        <div className="data-table__actions">
                          <button
                            type="button"
                            className="data-table__icon-btn"
                            onClick={() => setEditing(zone)}
                            aria-label={`Edit ${zone.name}`}
                          >
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="data-table__icon-btn data-table__icon-btn--danger"
                            onClick={() => {
                              setActionError('');
                              setDeleting(zone);
                            }}
                            aria-label={`Delete ${zone.name}`}
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
              totalItems={rows.length}
            />
          </>
        )}
      </div>

      {editing && (
        <ZoneFormModal
          zone={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setEditing(null);
            setZones((current) => {
              const exists = current.some((z) => z.id === saved.id);
              return exists
                ? current.map((z) => (z.id === saved.id ? saved : z))
                : [...current, saved];
            });
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete Zone"
          message={`Delete "${deleting.name}"? This will also remove all administrative wards, electoral wards and beats under it. This cannot be undone.`}
          confirmLabel="Delete"
          danger
          isLoading={isDeleting}
          error={actionError}
          onConfirm={() => handleDelete(deleting)}
          onCancel={() => {
            setDeleting(null);
            setActionError('');
          }}
        />
      )}
    </AdminLayout>
  );
}

export default ZoneMasterPage;
