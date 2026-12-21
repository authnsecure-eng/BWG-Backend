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
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons';
import { ApiError } from '../../services/apiClient';
import { zoneService, administrativeWardService, electoralWardService, beatService } from '../../services/masterService';

const DEFAULT_PAGE_SIZE = 10;

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function ddlOptions(list, placeholder) {
  return (
    <>
      <option value="">{placeholder}</option>
      {list.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}
        </option>
      ))}
    </>
  );
}

function BeatEditModal({ beat, zones, wards, electoralWards, wardIdOfEw, zoneIdOfWard, onClose, onSaved }) {
  const initialEwId = beat.parentId;
  const initialWardId = wardIdOfEw(initialEwId) ?? '';
  const initialZoneId = zoneIdOfWard(initialWardId) ?? '';

  const [zoneId, setZoneId] = useState(String(initialZoneId || ''));
  const [wardId, setWardId] = useState(String(initialWardId || ''));
  const [ewId, setEwId] = useState(String(initialEwId || ''));
  const [name, setName] = useState(beat.name);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const wardOptions = zoneId ? wards.filter((w) => String(w.parentId) === String(zoneId)) : wards;
  const ewOptions = wardId ? electoralWards.filter((e) => String(e.parentId) === String(wardId)) : electoralWards;

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const nextErrors = {};
    if (!zoneId) nextErrors.zoneId = 'Zone is required.';
    if (!wardId) nextErrors.wardId = 'Administrative Ward is required.';
    if (!ewId) nextErrors.ewId = 'Electoral Ward is required.';
    if (!name.trim()) nextErrors.name = 'Beat name is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const saved = await beatService.update(beat.id, Number(ewId), name.trim());
      onSaved(saved);
    } catch (err) {
      setFormError(errorMessage(err, 'Unable to reach the server. Please try again.'));
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title="Edit Beat"
      onClose={onClose}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="beat-edit-form"
            isLoading={isSubmitting}
            loadingText="Saving…"
          >
            Update Beat
          </Button>
        </>
      }
    >
      <form id="beat-edit-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="login-card__form-error form-grid__full" role="alert">
            {formError}
          </p>
        )}
        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="beat-edit-zone">
            Select Zone Name
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.zoneId ? ' form-field__control--error' : ''}`}>
            <select
              id="beat-edit-zone"
              className="form-field__input"
              value={zoneId}
              onChange={(event) => {
                setZoneId(event.target.value);
                setWardId('');
                setEwId('');
                setErrors((current) => (current.zoneId ? { ...current, zoneId: undefined } : current));
              }}
            >
              {ddlOptions(zones, '-- Select Zone --')}
            </select>
          </div>
          <p className="form-field__error" role={errors.zoneId ? 'alert' : undefined}>{errors.zoneId || ' '}</p>
        </div>
        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="beat-edit-ward">
            Select Administrative Ward
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.wardId ? ' form-field__control--error' : ''}`}>
            <select
              id="beat-edit-ward"
              className="form-field__input"
              value={wardId}
              onChange={(event) => {
                setWardId(event.target.value);
                setEwId('');
                setErrors((current) => (current.wardId ? { ...current, wardId: undefined } : current));
              }}
            >
              {ddlOptions(wardOptions, '-- Select Administrative Ward --')}
            </select>
          </div>
          <p className="form-field__error" role={errors.wardId ? 'alert' : undefined}>{errors.wardId || ' '}</p>
        </div>
        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="beat-edit-ew">
            Select Electoral Ward
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.ewId ? ' form-field__control--error' : ''}`}>
            <select
              id="beat-edit-ew"
              className="form-field__input"
              value={ewId}
              onChange={(event) => {
                setEwId(event.target.value);
                setErrors((current) => (current.ewId ? { ...current, ewId: undefined } : current));
              }}
            >
              {ddlOptions(ewOptions, '-- Select Electoral Ward --')}
            </select>
          </div>
          <p className="form-field__error" role={errors.ewId ? 'alert' : undefined}>{errors.ewId || ' '}</p>
        </div>
        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="beat-edit-name">
            Beat Name
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.name ? ' form-field__control--error' : ''}`}>
            <input
              id="beat-edit-name"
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

/** Beat Master - the deepest level of the Location/Jurisdiction chain.
 * Matches the prototype exactly: an inline Zone -> Ward -> Electoral Ward ->
 * Beat Name add-form card sits above the filter row (no modal for adding);
 * editing an existing beat opens a modal with the same cascade. No status
 * column - Beats are just Active by nature in the prototype. */
function BeatMasterPage() {
  const [zones, setZones] = useState([]);
  const [wards, setWards] = useState([]);
  const [electoralWards, setElectoralWards] = useState([]);
  const [beats, setBeats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [addZoneId, setAddZoneId] = useState('');
  const [addWardId, setAddWardId] = useState('');
  const [addEwId, setAddEwId] = useState('');
  const [addName, setAddName] = useState('');
  const [addErrors, setAddErrors] = useState({});
  const [addFormError, setAddFormError] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [filter, setFilter] = useState({ zoneId: '', wardId: '', ewId: '', beatId: '' });
  const [draftFilter, setDraftFilter] = useState({ zoneId: '', wardId: '', ewId: '', beatId: '' });
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [zonesData, wardsData, ewData, beatsData] = await Promise.all([
        zoneService.list(),
        administrativeWardService.list(),
        electoralWardService.list(),
        beatService.list(),
      ]);
      setZones(zonesData ?? []);
      setWards(wardsData ?? []);
      setElectoralWards(ewData ?? []);
      setBeats(beatsData ?? []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Failed to load beats.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const wardById = useMemo(() => new Map(wards.map((w) => [w.id, w])), [wards]);
  const ewById = useMemo(() => new Map(electoralWards.map((e) => [e.id, e])), [electoralWards]);
  const zoneNameOf = useCallback((zoneId) => zones.find((z) => z.id === zoneId)?.name ?? '—', [zones]);
  const wardNameOf = useCallback((wardId) => wardById.get(wardId)?.name ?? '—', [wardById]);
  const ewNameOf = useCallback((ewId) => ewById.get(ewId)?.name ?? '—', [ewById]);
  const wardIdOfEw = useCallback((ewId) => ewById.get(ewId)?.parentId ?? null, [ewById]);
  const zoneIdOfWard = useCallback((wardId) => wardById.get(wardId)?.parentId ?? null, [wardById]);

  const addWardOptions = addZoneId ? wards.filter((w) => String(w.parentId) === String(addZoneId)) : wards;
  const addEwOptions = addWardId ? electoralWards.filter((e) => String(e.parentId) === String(addWardId)) : electoralWards;

  const draftFilterWardOptions = draftFilter.zoneId
    ? wards.filter((w) => String(w.parentId) === String(draftFilter.zoneId))
    : wards;
  const draftFilterEwOptions = draftFilter.wardId
    ? electoralWards.filter((e) => String(e.parentId) === String(draftFilter.wardId))
    : electoralWards;
  const draftFilterBeatOptions = draftFilter.ewId
    ? beats.filter((b) => String(b.parentId) === String(draftFilter.ewId))
    : beats;

  const filteredBeats = beats.filter((beat) => {
    const wardId = wardIdOfEw(beat.parentId);
    const zoneId = zoneIdOfWard(wardId);
    if (filter.zoneId && String(zoneId) !== String(filter.zoneId)) return false;
    if (filter.wardId && String(wardId) !== String(filter.wardId)) return false;
    if (filter.ewId && String(beat.parentId) !== String(filter.ewId)) return false;
    if (filter.beatId && String(beat.id) !== String(filter.beatId)) return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filteredBeats.length / pageSize));
  const pageBeats = filteredBeats.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    setPage(0);
  }, [filter, pageSize]);

  function handleFilterSearch() {
    setFilter(draftFilter);
  }

  function handleFilterClear() {
    const empty = { zoneId: '', wardId: '', ewId: '', beatId: '' };
    setDraftFilter(empty);
    setFilter(empty);
  }

  async function handleAdd(event) {
    event.preventDefault();
    setAddFormError('');
    const nextErrors = {};
    if (!addZoneId) nextErrors.zoneId = 'Zone is required.';
    if (!addWardId) nextErrors.wardId = 'Administrative Ward is required.';
    if (!addEwId) nextErrors.ewId = 'Electoral Ward is required.';
    if (!addName.trim()) nextErrors.name = 'Beat name is required.';
    setAddErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsAdding(true);
    try {
      const saved = await beatService.create(Number(addEwId), addName.trim());
      setAddName('');
      setBeats((current) => [...current, saved]);
    } catch (err) {
      setAddFormError(errorMessage(err, 'Failed to create beat.'));
    } finally {
      setIsAdding(false);
    }
  }

  async function handleDelete(beat) {
    setIsDeleting(true);
    setActionError('');
    try {
      await beatService.remove(beat.id);
      setDeleting(null);
      setBeats((current) => current.filter((b) => b.id !== beat.id));
    } catch (err) {
      setActionError(errorMessage(err, 'Failed to delete this beat.'));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AdminLayout title="Beat Master">
      <PageHeaderRow title="Beat Master" count={filteredBeats.length} />

      <div className="panel" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleAdd} className="toolbar" style={{ marginBottom: 0 }}>
          <div className="toolbar__field">
            <label htmlFor="beat-add-zone">
              Select Zone Name
              <span className="form-field__required" aria-hidden="true">*</span>
            </label>
            <select
              id="beat-add-zone"
              value={addZoneId}
              onChange={(event) => {
                setAddZoneId(event.target.value);
                setAddWardId('');
                setAddEwId('');
                setAddFormError('');
              }}
            >
              {ddlOptions(zones, '-- Select Zone --')}
            </select>
          </div>
          <div className="toolbar__field">
            <label htmlFor="beat-add-ward">
              Select Administrative Ward
              <span className="form-field__required" aria-hidden="true">*</span>
            </label>
            <select
              id="beat-add-ward"
              value={addWardId}
              onChange={(event) => {
                setAddWardId(event.target.value);
                setAddEwId('');
                setAddFormError('');
              }}
            >
              {ddlOptions(addWardOptions, '-- Select Administrative Ward --')}
            </select>
          </div>
          <div className="toolbar__field">
            <label htmlFor="beat-add-ew">
              Select Electoral Ward
              <span className="form-field__required" aria-hidden="true">*</span>
            </label>
            <select
              id="beat-add-ew"
              value={addEwId}
              onChange={(event) => {
                setAddEwId(event.target.value);
                setAddFormError('');
              }}
            >
              {ddlOptions(addEwOptions, '-- Select Electoral Ward --')}
            </select>
          </div>
          <div className="toolbar__search" style={{ flex: '1 1 14rem' }}>
            <input
              placeholder="Enter Beat Name"
              value={addName}
              onChange={(event) => {
                setAddName(event.target.value);
                setAddFormError('');
              }}
            />
          </div>
          <div className="toolbar__actions">
            <button type="submit" className="toolbar__btn toolbar__btn--primary" disabled={isAdding}>
              <PlusIcon /> {isAdding ? 'Adding…' : 'Add Beat'}
            </button>
          </div>
        </form>
        {(addFormError || Object.keys(addErrors).length > 0) && (
          <p className="login-card__form-error" role="alert" style={{ marginTop: '0.75rem' }}>
            {addFormError || Object.values(addErrors)[0]}
          </p>
        )}
      </div>

      {!isLoading && electoralWards.length === 0 && (
        <TableEmpty message="Add zones, administrative wards and electoral wards first before creating beats." />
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
            id="beat-filter-zone"
            label="Zone"
            value={draftFilter.zoneId}
            onChange={(value) => setDraftFilter({ zoneId: value, wardId: '', ewId: '', beatId: '' })}
            options={zones.map((z) => ({ value: z.id, label: z.name }))}
            placeholder="-- All Zones --"
          />
          <FilterSelect
            id="beat-filter-ward"
            label="Admin. Ward"
            value={draftFilter.wardId}
            onChange={(value) => setDraftFilter((current) => ({ ...current, wardId: value, ewId: '', beatId: '' }))}
            options={draftFilterWardOptions.map((w) => ({ value: w.id, label: w.name }))}
            placeholder="-- All Wards --"
          />
          <FilterSelect
            id="beat-filter-ew"
            label="Electoral Ward"
            value={draftFilter.ewId}
            onChange={(value) => setDraftFilter((current) => ({ ...current, ewId: value, beatId: '' }))}
            options={draftFilterEwOptions.map((e) => ({ value: e.id, label: e.name }))}
            placeholder="-- All Electoral Wards --"
          />
          <FilterSelect
            id="beat-filter-beat"
            label="Beat"
            value={draftFilter.beatId}
            onChange={(value) => setDraftFilter((current) => ({ ...current, beatId: value }))}
            options={draftFilterBeatOptions.map((b) => ({ value: b.id, label: b.name }))}
            placeholder="-- All Beats --"
          />
          <FilterSearchClear onSearch={handleFilterSearch} onClear={handleFilterClear} />
        </div>

        {isLoading ? (
          <TableLoading />
        ) : filteredBeats.length === 0 ? (
          <TableEmpty message="No beats found." />
        ) : (
          <>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Zone Name</th>
                    <th scope="col">Administrative Ward Name</th>
                    <th scope="col">Electoral Ward Name</th>
                    <th scope="col">Beat Name</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageBeats.map((beat, index) => {
                    const wardId = wardIdOfEw(beat.parentId);
                    const zoneId = zoneIdOfWard(wardId);
                    return (
                      <tr key={beat.id}>
                        <td className="data-table__muted">{String(page * pageSize + index + 1).padStart(2, '0')}</td>
                        <td>{zoneNameOf(zoneId)}</td>
                        <td>{wardNameOf(wardId)}</td>
                        <td>{ewNameOf(beat.parentId)}</td>
                        <td className="data-table__primary">{beat.name}</td>
                        <td>
                          <div className="data-table__actions">
                            <button
                              type="button"
                              className="data-table__icon-btn"
                              onClick={() => setEditing(beat)}
                              aria-label={`Edit ${beat.name}`}
                            >
                              <EditIcon />
                            </button>
                            <button
                              type="button"
                              className="data-table__icon-btn data-table__icon-btn--danger"
                              onClick={() => {
                                setActionError('');
                                setDeleting(beat);
                              }}
                              aria-label={`Delete ${beat.name}`}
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
              totalItems={filteredBeats.length}
            />
          </>
        )}
      </div>

      {editing && (
        <BeatEditModal
          beat={editing}
          zones={zones}
          wards={wards}
          electoralWards={electoralWards}
          wardIdOfEw={wardIdOfEw}
          zoneIdOfWard={zoneIdOfWard}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setEditing(null);
            setBeats((current) => current.map((b) => (b.id === saved.id ? saved : b)));
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete Beat"
          message={`Delete "${deleting.name}"? This cannot be undone.`}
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

export default BeatMasterPage;
