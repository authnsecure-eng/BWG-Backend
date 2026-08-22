import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Pagination from '../../components/Pagination';
import PageHeaderRow from '../../components/PageHeaderRow';
import FilterSelect from '../../components/FilterSelect';
import FilterSearchClear from '../../components/FilterSearchClear';
import Button from '../../components/Button';
import { TableLoading, TableEmpty } from '../../components/TableStatus';
import FormInput from '../../components/FormInput';
import StatusBadge from '../../components/StatusBadge';
import { EditIcon, TrashIcon, EyeIcon, DownloadIcon } from '../../components/Icons';
import { ApiError } from '../../services/apiClient';

const DEFAULT_PAGE_SIZE = 10;

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
}

function codeFor(entityLabel, index) {
  const prefix = entityLabel.replace(/[^A-Za-z]/g, '').substring(0, 3).toUpperCase();
  return `${prefix}-${1000 + index}`;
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

function MasterFormModal({ entityLabel, nameLabel, item, code, service, parent, onClose, onSaved }) {
  const isEdit = Boolean(item);
  const [name, setName] = useState(item?.name ?? '');
  const [parentId, setParentId] = useState(item?.parentId ? String(item.parentId) : '');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = `${nameLabel} is required.`;
    if (parent && !parentId) nextErrors.parentId = `${parent.label} is required.`;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      if (parent) {
        if (isEdit) {
          await service.update(item.id, Number(parentId), name.trim());
        } else {
          await service.create(Number(parentId), name.trim());
        }
      } else if (isEdit) {
        await service.update(item.id, name.trim());
      } else {
        await service.create(name.trim());
      }
      onSaved();
    } catch (err) {
      setFormError(errorMessage(err, 'Unable to reach the server. Please try again.'));
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? `Edit ${entityLabel}` : `Add ${entityLabel}`}
      subtitle={isEdit ? `Update details for ${item.name}` : undefined}
      onClose={onClose}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="master-form"
            isLoading={isSubmitting}
            loadingText="Saving…"
          >
            {isEdit ? 'Save Changes' : `Add ${entityLabel}`}
          </Button>
        </>
      }
    >
      <form id="master-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="login-card__form-error form-grid__full" role="alert">
            {formError}
          </p>
        )}

        {parent && (
          <div className="form-field form-grid__full">
            <label className="form-field__label" htmlFor="master-parent">
              {parent.label}
              <span className="form-field__required" aria-hidden="true">*</span>
            </label>
            <div className={`form-field__control${errors.parentId ? ' form-field__control--error' : ''}`}>
              <select
                id="master-parent"
                className="form-field__input"
                value={parentId}
                onChange={(event) => {
                  setParentId(event.target.value);
                  setErrors((current) => (current.parentId ? { ...current, parentId: undefined } : current));
                }}
              >
                <option value="">{`-- Select ${parent.label} --`}</option>
                {parent.options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="form-field__error" role={errors.parentId ? 'alert' : undefined}>
              {errors.parentId || ' '}
            </p>
          </div>
        )}

        <div className="form-grid__full">
          <FormInput
            id="master-name"
            label={nameLabel}
            placeholder={`Enter ${nameLabel.toLowerCase()}`}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((current) => (current.name ? { ...current, name: undefined } : current));
            }}
            error={errors.name}
          />
        </div>

        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="master-code">
            Code
          </label>
          <div className="form-field__control">
            <input id="master-code" className="form-field__input" value={code} disabled readOnly />
          </div>
        </div>
      </form>
    </Modal>
  );
}

function MasterViewModal({ entityLabel, item, code, parent, onClose }) {
  const row = [
    ['Name', item.name],
    ...(parent ? [[parent.label, parent.options.find((o) => o.id === item.parentId)?.name ?? '—']] : []),
    ['Code', code],
    ['Status', item.status === 'ACTIVE' ? 'Active' : 'Inactive'],
    ['Created', formatDate(item.createdAt)],
    ['Last Updated', formatDate(item.updatedAt)],
  ];

  return (
    <Modal title={`View ${entityLabel}`} onClose={onClose}>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {row.map(([label, value]) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>{label}</span>
            <span style={{ color: 'var(--color-text-heading)' }}>{value}</span>
          </div>
        ))}
      </div>
    </Modal>
  );
}

/**
 * Generic CRUD page matching the prototype's master-data table layout:
 * search + status filter + Export + Add New toolbar, a #/Name/Code/Status/
 * Last Updated/Actions table, and pagination. Used for every flat lookup
 * master (Department, Designation, Property/Ownership/Unit Type, Waste
 * Type, Processing Infrastructure Type) and - via the optional `parent`
 * prop - BWG Sub-Category, which needs a BWG Category selection.
 */
function SimpleMasterPage({ title, entityLabel, nameLabel = 'Name', service, parent }) {
  const [items, setItems] = useState([]);
  const [parentOptions, setParentOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [draftSearch, setDraftSearch] = useState('');
  const [draftStatusFilter, setDraftStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isActing, setIsActing] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [data, parentData] = await Promise.all([service.list(), parent ? parent.service.list() : Promise.resolve([])]);
      setItems(data ?? []);
      setParentOptions(parentData ?? []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, `Failed to load ${entityLabel.toLowerCase()} records.`));
    } finally {
      setIsLoading(false);
    }
  }, [service, parent, entityLabel]);

  useEffect(() => {
    load();
  }, [load]);

  const parentConfig = parent ? { label: parent.label, options: parentOptions } : null;

  const codedItems = useMemo(
    () => items.map((item, index) => ({ ...item, __code: codeFor(entityLabel, index) })),
    [items, entityLabel],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return codedItems.filter((item) => {
      if (q && !item.name.toLowerCase().includes(q)) return false;
      if (statusFilter && item.status !== statusFilter) return false;
      return true;
    });
  }, [codedItems, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    setPage(0);
  }, [search, statusFilter, pageSize]);

  const nameOptions = useMemo(() => [...new Set(codedItems.map((item) => item.name))].sort(), [codedItems]);

  function handleFilterSearch() {
    setSearch(draftSearch);
    setStatusFilter(draftStatusFilter);
  }

  function handleFilterClear() {
    setDraftSearch('');
    setDraftStatusFilter('');
    setSearch('');
    setStatusFilter('');
  }

  async function handleDelete(item) {
    setIsActing(true);
    setActionError('');
    try {
      await service.remove(item.id);
      setConfirmState(null);
      load();
    } catch (err) {
      setActionError(errorMessage(err, `Failed to delete this ${entityLabel.toLowerCase()}.`));
    } finally {
      setIsActing(false);
    }
  }

  async function handleToggleStatus(item) {
    const nextStatus = item.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setIsActing(true);
    setActionError('');
    try {
      await service.setStatus(item.id, nextStatus);
      setConfirmState(null);
      load();
    } catch (err) {
      setActionError(errorMessage(err, 'Failed to update status.'));
    } finally {
      setIsActing(false);
    }
  }

  function handleExport() {
    const headers = ['#', nameLabel, 'Code', ...(parent ? [parent.label] : []), 'Status', 'Last Updated'];
    const rows = filtered.map((item, index) => [
      index + 1,
      item.name,
      item.__code,
      ...(parent ? [parentOptions.find((o) => o.id === item.parentId)?.name ?? ''] : []),
      item.status === 'ACTIVE' ? 'Active' : 'Inactive',
      formatDate(item.updatedAt),
    ]);
    downloadCsv(`${entityLabel.toLowerCase().replace(/\s+/g, '-')}-export.csv`, headers, rows);
  }

  function confirmProps() {
    if (!confirmState) return null;
    const { type, item } = confirmState;
    if (type === 'delete') {
      return {
        title: `Delete ${entityLabel}`,
        message: `Delete "${item.name}"? This cannot be undone.`,
        confirmLabel: 'Delete',
        danger: true,
        onConfirm: () => handleDelete(item),
      };
    }
    const activating = item.status !== 'ACTIVE';
    return {
      title: activating ? `Activate ${entityLabel}` : `Deactivate ${entityLabel}`,
      message: `${activating ? 'Activate' : 'Deactivate'} "${item.name}"?`,
      confirmLabel: activating ? 'Activate' : 'Deactivate',
      danger: !activating,
      onConfirm: () => handleToggleStatus(item),
    };
  }

  const confirm = confirmProps();

  return (
    <AdminLayout title={title}>
      {parent && !isLoading && parentOptions.length === 0 && (
        <TableEmpty message={`Add a ${parent.label.toLowerCase()} first before creating ${entityLabel.toLowerCase()} records.`} />
      )}

      {error && (
        <p className="login-card__form-error" role="alert">
          {error}{' '}
          <button type="button" className="data-table__link-btn" onClick={load}>
            Retry
          </button>
        </p>
      )}

      <PageHeaderRow
        title={title}
        count={filtered.length}
        addLabel={`Add ${entityLabel}`}
        onAdd={() => setEditing({})}
        addDisabled={Boolean(parent) && parentOptions.length === 0}
      />

      <div className="panel">
        <div className="filter-panel">
          <FilterSelect
            id="name-filter"
            label={nameLabel}
            value={draftSearch}
            onChange={setDraftSearch}
            options={nameOptions}
            placeholder={`All ${nameLabel}s`}
          />
          <FilterSelect
            id="status-filter"
            label="Status"
            value={draftStatusFilter}
            onChange={setDraftStatusFilter}
            options={[
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Inactive' },
            ]}
            placeholder="All Status"
          />
          <FilterSearchClear onSearch={handleFilterSearch} onClear={handleFilterClear} />
          <button type="button" className="toolbar__btn toolbar__btn--outline" onClick={handleExport}>
            <DownloadIcon /> Export
          </button>
        </div>

        {isLoading ? (
          <TableLoading />
        ) : filtered.length === 0 ? (
          <TableEmpty message={`No ${entityLabel.toLowerCase()} records found.`} />
        ) : (
          <>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">{nameLabel}</th>
                    <th scope="col">Code</th>
                    {parent && <th scope="col">{parent.label}</th>}
                    <th scope="col">Status</th>
                    <th scope="col">Last Updated</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((item, index) => (
                    <tr key={item.id}>
                      <td className="data-table__muted">{String(page * pageSize + index + 1).padStart(2, '0')}</td>
                      <td className="data-table__primary">{item.name}</td>
                      <td className="data-table__muted">{item.__code}</td>
                      {parent && <td>{parentOptions.find((o) => o.id === item.parentId)?.name ?? '—'}</td>}
                      <td>
                        <StatusBadge status={item.status === 'ACTIVE' ? 'Active' : 'Inactive'} />
                      </td>
                      <td className="data-table__muted">{formatDate(item.updatedAt)}</td>
                      <td>
                        <div className="data-table__actions">
                          <button
                            type="button"
                            className="data-table__icon-btn"
                            onClick={() => setEditing(item)}
                            aria-label={`Edit ${item.name}`}
                          >
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="data-table__icon-btn"
                            onClick={() => setViewing(item)}
                            aria-label={`View ${item.name}`}
                          >
                            <EyeIcon />
                          </button>
                          <button
                            type="button"
                            className="data-table__text-btn"
                            onClick={() => {
                              setActionError('');
                              setConfirmState({ type: 'toggle', item });
                            }}
                          >
                            {item.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="data-table__icon-btn data-table__icon-btn--danger"
                            onClick={() => {
                              setActionError('');
                              setConfirmState({ type: 'delete', item });
                            }}
                            aria-label={`Delete ${item.name}`}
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
              totalItems={filtered.length}
            />
          </>
        )}
      </div>

      {editing && (
        <MasterFormModal
          entityLabel={entityLabel}
          nameLabel={nameLabel}
          item={editing.id ? editing : null}
          code={editing.id ? codedItems.find((i) => i.id === editing.id)?.__code : codeFor(entityLabel, items.length)}
          service={service}
          parent={parentConfig}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}

      {viewing && (
        <MasterViewModal
          entityLabel={entityLabel}
          item={viewing}
          code={codedItems.find((i) => i.id === viewing.id)?.__code}
          parent={parentConfig}
          onClose={() => setViewing(null)}
        />
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          isLoading={isActing}
          error={actionError}
          onConfirm={confirm.onConfirm}
          onCancel={() => {
            setConfirmState(null);
            setActionError('');
          }}
        />
      )}
    </AdminLayout>
  );
}

export default SimpleMasterPage;
