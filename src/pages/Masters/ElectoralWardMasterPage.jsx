import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Button from '../../components/Button';
import Pagination from '../../components/Pagination';
import PageHeaderRow from '../../components/PageHeaderRow';
import FilterSelect from '../../components/FilterSelect';
import FilterSearchClear from '../../components/FilterSearchClear';
import { TableLoading, TableEmpty } from '../../components/TableStatus';
import { PlusIcon, EditIcon, TrashIcon } from '../../components/Icons';
import { ApiError } from '../../services/apiClient';
import { administrativeWardService, electoralWardService } from '../../services/masterService';

const DEFAULT_PAGE_SIZE = 10;

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function ElectoralWardEditModal({ ew, wards, onClose, onSaved }) {
  const [wardId, setWardId] = useState(ew.parentId ? String(ew.parentId) : '');
  const [name, setName] = useState(ew.name);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const nextErrors = {};
    if (!wardId) nextErrors.wardId = 'Administrative Ward is required.';
    if (!name.trim()) nextErrors.name = 'Electoral Ward name is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const saved = await electoralWardService.update(ew.id, Number(wardId), name.trim());
      onSaved(saved);
    } catch (err) {
      setFormError(errorMessage(err, 'Unable to reach the server. Please try again.'));
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title="Edit Electoral Ward"
      onClose={onClose}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="ew-edit-form"
            isLoading={isSubmitting}
            loadingText="Saving…"
          >
            Update Electoral Ward
          </Button>
        </>
      }
    >
      <form id="ew-edit-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="login-card__form-error form-grid__full" role="alert">
            {formError}
          </p>
        )}
        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="ew-edit-ward">
            Select Administrative Ward
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.wardId ? ' form-field__control--error' : ''}`}>
            <select
              id="ew-edit-ward"
              className="form-field__input"
              value={wardId}
              onChange={(event) => {
                setWardId(event.target.value);
                setErrors((current) => (current.wardId ? { ...current, wardId: undefined } : current));
              }}
            >
              <option value="">-- Select Administrative Ward --</option>
              {wards.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
          <p className="form-field__error" role={errors.wardId ? 'alert' : undefined}>{errors.wardId || ' '}</p>
        </div>
        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="ew-edit-name">
            Electoral Ward Name
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.name ? ' form-field__control--error' : ''}`}>
            <input
              id="ew-edit-name"
              className="form-field__input"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((current) => (current.name ? { ...current, name: undefined } : current));
              }}
            />
          </div>
          <p className="form-field__error" role={errors.name ? 'alert' : undefined}>{errors.name || ' '}</p>
        </div>
      </form>
    </Modal>
  );
}

/** Electoral Ward Master - belongs to an Administrative Ward. Matches the
 * prototype exactly: an inline "Add Electoral Ward" card (Administrative
 * Ward select + name + submit, no modal) sits above the filter row, while
 * editing an existing row still opens a modal. No status column. */
function ElectoralWardMasterPage() {
  const [wards, setWards] = useState([]);
  const [electoralWards, setElectoralWards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [addWardId, setAddWardId] = useState('');
  const [addName, setAddName] = useState('');
  const [addError, setAddError] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [filterWardId, setFilterWardId] = useState('');
  const [filterEwId, setFilterEwId] = useState('');
  const [draftFilterWardId, setDraftFilterWardId] = useState('');
  const [draftFilterEwId, setDraftFilterEwId] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [wardsData, ewData] = await Promise.all([administrativeWardService.list(), electoralWardService.list()]);
      setWards(wardsData ?? []);
      setElectoralWards(ewData ?? []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Failed to load electoral wards.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const wardNameById = useMemo(() => new Map(wards.map((w) => [w.id, w.name])), [wards]);

  const draftFilterEwOptions = draftFilterWardId
    ? electoralWards.filter((e) => String(e.parentId) === String(draftFilterWardId))
    : electoralWards;

  const rows = electoralWards.filter((e) => {
    if (filterWardId && String(e.parentId) !== String(filterWardId)) return false;
    if (filterEwId && String(e.id) !== String(filterEwId)) return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageRows = rows.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    setPage(0);
  }, [filterWardId, filterEwId, pageSize]);

  function handleFilterSearch() {
    setFilterWardId(draftFilterWardId);
    setFilterEwId(draftFilterEwId);
  }

  function handleFilterClear() {
    setDraftFilterWardId('');
    setDraftFilterEwId('');
    setFilterWardId('');
    setFilterEwId('');
  }

  async function handleAdd(event) {
    event.preventDefault();
    setAddError('');
    if (!addWardId || !addName.trim()) {
      setAddError('Select an administrative ward and enter an electoral ward name.');
      return;
    }
    setIsAdding(true);
    try {
      const saved = await electoralWardService.create(Number(addWardId), addName.trim());
      setAddName('');
      setElectoralWards((current) => [...current, saved]);
    } catch (err) {
      setAddError(errorMessage(err, 'Failed to create electoral ward.'));
    } finally {
      setIsAdding(false);
    }
  }

  async function handleDelete(ew) {
    setIsDeleting(true);
    setActionError('');
    try {
      await electoralWardService.remove(ew.id);
      setDeleting(null);
      setElectoralWards((current) => current.filter((e) => e.id !== ew.id));
    } catch (err) {
      setActionError(errorMessage(err, 'Failed to delete this electoral ward.'));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AdminLayout title="Electoral Ward Master">
      <PageHeaderRow title="Electoral Ward Master" count={rows.length} />

      <div className="panel" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleAdd} className="toolbar" style={{ marginBottom: 0 }}>
          <div className="toolbar__field">
            <label htmlFor="ew-add-ward">
              Select Administrative Ward
              <span className="form-field__required" aria-hidden="true">*</span>
            </label>
            <select
              id="ew-add-ward"
              value={addWardId}
              onChange={(event) => {
                setAddWardId(event.target.value);
                setAddError('');
              }}
            >
              <option value="">-- Select Administrative Ward --</option>
              {wards.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
          <div className="toolbar__search" style={{ flex: '1 1 16rem' }}>
            <input
              placeholder="Enter Electoral Ward Name"
              value={addName}
              onChange={(event) => {
                setAddName(event.target.value);
                setAddError('');
              }}
            />
          </div>
          <div className="toolbar__actions">
            <button type="submit" className="toolbar__btn toolbar__btn--primary" disabled={isAdding}>
              <PlusIcon /> {isAdding ? 'Adding…' : 'Add Electoral Ward'}
            </button>
          </div>
        </form>
        {addError && (
          <p className="login-card__form-error" role="alert" style={{ marginTop: '0.75rem' }}>
            {addError}
          </p>
        )}
      </div>

      {!isLoading && wards.length === 0 && (
        <TableEmpty message="Add an administrative ward first before creating electoral wards." />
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
            id="ew-filter-ward"
            label="Administrative Ward"
            value={draftFilterWardId}
            onChange={(value) => {
              setDraftFilterWardId(value);
              setDraftFilterEwId('');
            }}
            options={wards.map((w) => ({ value: w.id, label: w.name }))}
            placeholder="-- All Administrative Wards --"
          />
          <FilterSelect
            id="ew-filter-ew"
            label="Electoral Ward"
            value={draftFilterEwId}
            onChange={setDraftFilterEwId}
            options={draftFilterEwOptions.map((e) => ({ value: e.id, label: e.name }))}
            placeholder="-- All Electoral Wards --"
          />
          <FilterSearchClear onSearch={handleFilterSearch} onClear={handleFilterClear} />
        </div>

        {isLoading ? (
          <TableLoading />
        ) : rows.length === 0 ? (
          <TableEmpty message="No electoral wards found." />
        ) : (
          <>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Administrative Ward Name</th>
                    <th scope="col">Electoral Ward Name</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((ew, index) => (
                    <tr key={ew.id}>
                      <td className="data-table__muted">{String(page * pageSize + index + 1).padStart(2, '0')}</td>
                      <td>{wardNameById.get(ew.parentId) ?? '—'}</td>
                      <td className="data-table__primary">{ew.name}</td>
                      <td>
                        <div className="data-table__actions">
                          <button
                            type="button"
                            className="data-table__icon-btn"
                            onClick={() => setEditing(ew)}
                            aria-label={`Edit ${ew.name}`}
                          >
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="data-table__icon-btn data-table__icon-btn--danger"
                            onClick={() => {
                              setActionError('');
                              setDeleting(ew);
                            }}
                            aria-label={`Delete ${ew.name}`}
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
        <ElectoralWardEditModal
          ew={editing}
          wards={wards}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setEditing(null);
            setElectoralWards((current) => current.map((e) => (e.id === saved.id ? saved : e)));
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete Electoral Ward"
          message={`Delete "${deleting.name}"? This will also remove all beats under it. This cannot be undone.`}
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

export default ElectoralWardMasterPage;
