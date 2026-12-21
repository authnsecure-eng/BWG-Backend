import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { zoneService, administrativeWardService } from '../../services/masterService';

const DEFAULT_PAGE_SIZE = 10;

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function WardFormModal({ ward, zones, onClose, onSaved }) {
  const isEdit = Boolean(ward);
  const [zoneId, setZoneId] = useState(ward?.parentId ? String(ward.parentId) : '');
  const [name, setName] = useState(ward?.name ?? '');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const nextErrors = {};
    if (!zoneId) nextErrors.zoneId = 'Zone is required.';
    if (!name.trim()) nextErrors.name = 'Administrative Ward name is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const saved = isEdit
        ? await administrativeWardService.update(ward.id, Number(zoneId), name.trim())
        : await administrativeWardService.create(Number(zoneId), name.trim());
      onSaved(saved);
    } catch (err) {
      setFormError(errorMessage(err, 'Unable to reach the server. Please try again.'));
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? 'Edit Administrative Ward' : 'Add Administrative Ward'}
      onClose={onClose}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="ward-form"
            isLoading={isSubmitting}
            loadingText="Saving…"
          >
            {isEdit ? 'Update Ward' : 'Save Ward'}
          </Button>
        </>
      }
    >
      <form id="ward-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="login-card__form-error form-grid__full" role="alert">
            {formError}
          </p>
        )}
        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="ward-zone">
            Select Zone Name
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.zoneId ? ' form-field__control--error' : ''}`}>
            <select
              id="ward-zone"
              className="form-field__input"
              value={zoneId}
              onChange={(event) => {
                setZoneId(event.target.value);
                setErrors((current) => (current.zoneId ? { ...current, zoneId: undefined } : current));
              }}
            >
              <option value="">-- Select Zone --</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>{z.name}</option>
              ))}
            </select>
          </div>
          <p className="form-field__error" role={errors.zoneId ? 'alert' : undefined}>{errors.zoneId || ' '}</p>
        </div>
        <div className="form-grid__full">
          <FormInput
            id="ward-name"
            label="Administrative Ward Name"
            placeholder="Enter administrative ward name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((current) => (current.name ? { ...current, name: undefined } : current));
            }}
            error={errors.name}
          />
        </div>
      </form>
    </Modal>
  );
}

/** Administrative Ward Master - belongs to a Zone. Matches the prototype's
 * dedicated layout: Zone Name + Administrative Ward Name columns only (no
 * status), a two-level filter (Zone, then the ward itself), plain record
 * count instead of real pagination. */
function AdministrativeWardMasterPage() {
  const [zones, setZones] = useState([]);
  const [wards, setWards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterZoneId, setFilterZoneId] = useState('');
  const [filterWardId, setFilterWardId] = useState('');
  const [draftFilterZoneId, setDraftFilterZoneId] = useState('');
  const [draftFilterWardId, setDraftFilterWardId] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [zonesData, wardsData] = await Promise.all([zoneService.list(), administrativeWardService.list()]);
      setZones(zonesData ?? []);
      setWards(wardsData ?? []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Failed to load administrative wards.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const zoneNameById = useMemo(() => new Map(zones.map((z) => [z.id, z.name])), [zones]);

  const draftFilterWardOptions = draftFilterZoneId
    ? wards.filter((w) => String(w.parentId) === String(draftFilterZoneId))
    : wards;

  const rows = wards.filter((w) => {
    if (filterZoneId && String(w.parentId) !== String(filterZoneId)) return false;
    if (filterWardId && String(w.id) !== String(filterWardId)) return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageRows = rows.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    setPage(0);
  }, [filterZoneId, filterWardId, pageSize]);

  function handleFilterSearch() {
    setFilterZoneId(draftFilterZoneId);
    setFilterWardId(draftFilterWardId);
  }

  function handleFilterClear() {
    setDraftFilterZoneId('');
    setDraftFilterWardId('');
    setFilterZoneId('');
    setFilterWardId('');
  }

  async function handleDelete(ward) {
    setIsDeleting(true);
    setActionError('');
    try {
      await administrativeWardService.remove(ward.id);
      setDeleting(null);
      setWards((current) => current.filter((w) => w.id !== ward.id));
    } catch (err) {
      setActionError(errorMessage(err, 'Failed to delete this administrative ward.'));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AdminLayout title="Administrative Ward Master">
      <PageHeaderRow
        title="Administrative Ward Master"
        count={rows.length}
        addLabel="Add Ward"
        onAdd={() => setEditing({})}
        addDisabled={zones.length === 0}
      />

      {!isLoading && zones.length === 0 && (
        <TableEmpty message="Add a zone first before creating administrative wards." />
      )}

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
            id="aw-filter-zone"
            label="Zone Name"
            value={draftFilterZoneId}
            onChange={(value) => {
              setDraftFilterZoneId(value);
              setDraftFilterWardId('');
            }}
            options={zones.map((z) => ({ value: z.id, label: z.name }))}
            placeholder="-- All Zones --"
          />
          <FilterSelect
            id="aw-filter-ward"
            label="Administrative Ward"
            value={draftFilterWardId}
            onChange={setDraftFilterWardId}
            options={draftFilterWardOptions.map((w) => ({ value: w.id, label: w.name }))}
            placeholder="-- All Wards --"
          />
          <FilterSearchClear onSearch={handleFilterSearch} onClear={handleFilterClear} />
        </div>

        {isLoading ? (
          <TableLoading />
        ) : rows.length === 0 ? (
          <TableEmpty message="No administrative wards found." />
        ) : (
          <>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Zone Name</th>
                    <th scope="col">Administrative Ward Name</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((ward, index) => (
                    <tr key={ward.id}>
                      <td className="data-table__muted">{String(page * pageSize + index + 1).padStart(2, '0')}</td>
                      <td>{zoneNameById.get(ward.parentId) ?? '—'}</td>
                      <td className="data-table__primary">{ward.name}</td>
                      <td>
                        <div className="data-table__actions">
                          <button
                            type="button"
                            className="data-table__icon-btn"
                            onClick={() => setEditing(ward)}
                            aria-label={`Edit ${ward.name}`}
                          >
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="data-table__icon-btn data-table__icon-btn--danger"
                            onClick={() => {
                              setActionError('');
                              setDeleting(ward);
                            }}
                            aria-label={`Delete ${ward.name}`}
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
        <WardFormModal
          ward={editing.id ? editing : null}
          zones={zones}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setEditing(null);
            setWards((current) => {
              const exists = current.some((w) => w.id === saved.id);
              return exists
                ? current.map((w) => (w.id === saved.id ? saved : w))
                : [...current, saved];
            });
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete Administrative Ward"
          message={`Delete "${deleting.name}"? This will also remove all electoral wards and beats under it. This cannot be undone.`}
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

export default AdministrativeWardMasterPage;
