import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Pagination from '../../components/Pagination';
import PageHeaderRow from '../../components/PageHeaderRow';
import FilterSearchClear from '../../components/FilterSearchClear';
import { TableLoading, TableEmpty } from '../../components/TableStatus';
import Button from '../../components/Button';
import FormInput from '../../components/FormInput';
import StatusBadge from '../../components/StatusBadge';
import { EditIcon, TrashIcon, UserIcon, DownloadIcon } from '../../components/Icons';
import { ApiError } from '../../services/apiClient';
import { MOBILE_REGEX, EMAIL_REGEX } from '../../utils/validators';
import officerService from '../../services/officerService';
import { departmentService, designationService, zoneService, administrativeWardService } from '../../services/masterService';

const DEFAULT_PAGE_SIZE = 10;

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
}

function officerCode(index) {
  return `OFF-${1000 + index}`;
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

const EMPTY_FORM = {
  fullName: '',
  mobileNo: '',
  email: '',
  departmentId: '',
  designationId: '',
  zoneId: '',
  administrativeWardId: '',
};

function OfficerFormModal({ officer, departments, designations, zones, wards, onClose, onSaved }) {
  const isEdit = Boolean(officer);
  const [form, setForm] = useState(
    officer
      ? {
          ...EMPTY_FORM,
          ...officer,
          departmentId: String(officer.departmentId ?? ''),
          designationId: String(officer.designationId ?? ''),
          zoneId: officer.zoneId ? String(officer.zoneId) : '',
          administrativeWardId: officer.administrativeWardId ? String(officer.administrativeWardId) : '',
        }
      : EMPTY_FORM,
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const wardOptions = form.zoneId ? wards.filter((w) => String(w.parentId) === String(form.zoneId)) : wards;

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function validate() {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!MOBILE_REGEX.test(form.mobileNo.trim())) nextErrors.mobileNo = 'Enter a valid 10-digit mobile number.';
    if (form.email && !EMAIL_REGEX.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!form.departmentId) nextErrors.departmentId = 'Department is required.';
    if (!form.designationId) nextErrors.designationId = 'Designation is required.';
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      fullName: form.fullName.trim(),
      mobileNo: form.mobileNo.trim(),
      email: form.email.trim() || null,
      departmentId: Number(form.departmentId),
      designationId: Number(form.designationId),
      zoneId: form.zoneId ? Number(form.zoneId) : null,
      administrativeWardId: form.administrativeWardId ? Number(form.administrativeWardId) : null,
    };

    setIsSubmitting(true);
    try {
      if (isEdit) {
        await officerService.update(officer.id, payload);
      } else {
        await officerService.create(payload);
      }
      onSaved();
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        setErrors((current) => ({ ...current, ...error.fieldErrors }));
      }
      setFormError(errorMessage(error, 'Unable to reach the server. Please try again.'));
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? 'Edit Officer' : 'Add Officer'}
      subtitle={isEdit ? `Update details for ${officer.fullName}` : 'Register a new field or zonal officer'}
      onClose={onClose}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="officer-form"
            isLoading={isSubmitting}
            loadingText="Saving…"
          >
            {isEdit ? 'Save Changes' : 'Add Officer'}
          </Button>
        </>
      }
    >
      <form id="officer-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="login-card__form-error form-grid__full" role="alert">
            {formError}
          </p>
        )}

        <FormInput
          id="officer-name"
          label="Full Name"
          icon={UserIcon}
          placeholder="Full name"
          value={form.fullName}
          onChange={(event) => update('fullName', event.target.value)}
          error={errors.fullName}
        />
        <FormInput
          id="officer-mobile"
          label="Mobile"
          type="tel"
          placeholder="10-digit mobile number"
          value={form.mobileNo}
          maxLength={10}
          onChange={(event) => update('mobileNo', event.target.value.replace(/\D/g, ''))}
          error={errors.mobileNo}
        />
        <FormInput
          id="officer-email"
          label="Email"
          type="email"
          placeholder="officer@example.com"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          error={errors.email}
        />

        <div className="form-field">
          <label className="form-field__label" htmlFor="officer-department">
            Department
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.departmentId ? ' form-field__control--error' : ''}`}>
            <select
              id="officer-department"
              className="form-field__input"
              value={form.departmentId}
              onChange={(event) => update('departmentId', event.target.value)}
            >
              <option value="">-- Select Department --</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <p className="form-field__error" role={errors.departmentId ? 'alert' : undefined}>{errors.departmentId || ' '}</p>
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="officer-designation">
            Designation
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.designationId ? ' form-field__control--error' : ''}`}>
            <select
              id="officer-designation"
              className="form-field__input"
              value={form.designationId}
              onChange={(event) => update('designationId', event.target.value)}
            >
              <option value="">-- Select Designation --</option>
              {designations.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <p className="form-field__error" role={errors.designationId ? 'alert' : undefined}>{errors.designationId || ' '}</p>
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="officer-zone">Zone (optional)</label>
          <div className="form-field__control">
            <select
              id="officer-zone"
              className="form-field__input"
              value={form.zoneId}
              onChange={(event) => setForm((current) => ({ ...current, zoneId: event.target.value, administrativeWardId: '' }))}
            >
              <option value="">-- Select Zone --</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>{z.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="officer-ward">Administrative Ward (optional)</label>
          <div className="form-field__control">
            <select
              id="officer-ward"
              className="form-field__input"
              value={form.administrativeWardId}
              onChange={(event) => update('administrativeWardId', event.target.value)}
            >
              <option value="">-- Select Ward --</option>
              {wardOptions.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function OfficerMasterPage() {
  const [officers, setOfficers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [zones, setZones] = useState([]);
  const [wards, setWards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [draftSearch, setDraftSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [editing, setEditing] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isActing, setIsActing] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [officersData, departmentsData, designationsData, zonesData, wardsData] = await Promise.all([
        officerService.list(),
        departmentService.list(),
        designationService.list(),
        zoneService.list(),
        administrativeWardService.list(),
      ]);
      setOfficers(officersData ?? []);
      setDepartments(departmentsData ?? []);
      setDesignations(designationsData ?? []);
      setZones(zonesData ?? []);
      setWards(wardsData ?? []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Failed to load officers.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const departmentNameById = useMemo(() => new Map(departments.map((d) => [d.id, d.name])), [departments]);
  const designationNameById = useMemo(() => new Map(designations.map((d) => [d.id, d.name])), [designations]);
  const zoneNameById = useMemo(() => new Map(zones.map((z) => [z.id, z.name])), [zones]);

  const codedOfficers = useMemo(
    () => officers.map((officer, index) => ({ ...officer, __code: officerCode(index) })),
    [officers],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return codedOfficers;
    return codedOfficers.filter(
      (o) => o.fullName.toLowerCase().includes(q) || o.mobileNo.includes(q),
    );
  }, [codedOfficers, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    setPage(0);
  }, [search, pageSize]);

  function handleFilterSearch() {
    setSearch(draftSearch);
  }

  function handleFilterClear() {
    setDraftSearch('');
    setSearch('');
  }

  function handleExport() {
    const headers = ['#', 'Officer', 'Code', 'Mobile', 'Department', 'Designation', 'Zone', 'Status', 'Last Updated'];
    const rows = filtered.map((officer, index) => [
      index + 1,
      officer.fullName,
      officer.__code,
      officer.mobileNo,
      departmentNameById.get(officer.departmentId) ?? '',
      designationNameById.get(officer.designationId) ?? '',
      officer.zoneId ? zoneNameById.get(officer.zoneId) ?? '' : '',
      officer.status === 'ACTIVE' ? 'Active' : 'Inactive',
      formatDate(officer.updatedAt),
    ]);
    downloadCsv('officer-master-export.csv', headers, rows);
  }

  async function handleDelete(officer) {
    setIsActing(true);
    setActionError('');
    try {
      await officerService.remove(officer.id);
      setConfirmState(null);
      load();
    } catch (err) {
      setActionError(errorMessage(err, 'Failed to delete this officer.'));
    } finally {
      setIsActing(false);
    }
  }

  async function handleToggleStatus(officer) {
    const nextStatus = officer.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setIsActing(true);
    setActionError('');
    try {
      await officerService.setStatus(officer.id, nextStatus);
      setConfirmState(null);
      load();
    } catch (err) {
      setActionError(errorMessage(err, 'Failed to update status.'));
    } finally {
      setIsActing(false);
    }
  }

  function confirmProps() {
    if (!confirmState) return null;
    const { type, item } = confirmState;
    if (type === 'delete') {
      return {
        title: 'Delete Officer',
        message: `Delete "${item.fullName}"? This cannot be undone.`,
        confirmLabel: 'Delete',
        danger: true,
        onConfirm: () => handleDelete(item),
      };
    }
    const activating = item.status !== 'ACTIVE';
    return {
      title: activating ? 'Activate Officer' : 'Deactivate Officer',
      message: `${activating ? 'Activate' : 'Deactivate'} "${item.fullName}"?`,
      confirmLabel: activating ? 'Activate' : 'Deactivate',
      danger: !activating,
      onConfirm: () => handleToggleStatus(item),
    };
  }

  const confirm = confirmProps();

  return (
    <AdminLayout title="Officer Master">
      <PageHeaderRow
        title="Officer Master"
        count={filtered.length}
        addLabel="Add Officer"
        onAdd={() => setEditing({})}
        addDisabled={departments.length === 0 || designations.length === 0}
      />

      {!isLoading && (departments.length === 0 || designations.length === 0) && (
        <TableEmpty message="Add at least one Department and Designation before creating officers." />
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
          <div className="filter-panel__field">
            <label htmlFor="officer-search">Name / Mobile</label>
            <input
              id="officer-search"
              type="search"
              className="filter-panel__text-input"
              placeholder="Search by name or mobile"
              value={draftSearch}
              onChange={(event) => setDraftSearch(event.target.value)}
            />
          </div>
          <FilterSearchClear onSearch={handleFilterSearch} onClear={handleFilterClear} />
          <button type="button" className="toolbar__btn toolbar__btn--outline" onClick={handleExport}>
            <DownloadIcon /> Export
          </button>
        </div>

        {isLoading ? (
          <TableLoading />
        ) : filtered.length === 0 ? (
          <TableEmpty message="No officers match your search." />
        ) : (
          <>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Officer</th>
                    <th scope="col">Code</th>
                    <th scope="col">Mobile</th>
                    <th scope="col">Department</th>
                    <th scope="col">Designation</th>
                    <th scope="col">Zone</th>
                    <th scope="col">Status</th>
                    <th scope="col">Last Updated</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((officer, index) => (
                    <tr key={officer.id}>
                      <td className="data-table__muted">{String(page * pageSize + index + 1).padStart(2, '0')}</td>
                      <td className="data-table__primary">{officer.fullName}</td>
                      <td className="data-table__muted">{officer.__code}</td>
                      <td>{officer.mobileNo}</td>
                      <td>{departmentNameById.get(officer.departmentId) ?? '—'}</td>
                      <td>{designationNameById.get(officer.designationId) ?? '—'}</td>
                      <td>{officer.zoneId ? zoneNameById.get(officer.zoneId) ?? '—' : '—'}</td>
                      <td>
                        <StatusBadge status={officer.status === 'ACTIVE' ? 'Active' : 'Inactive'} />
                      </td>
                      <td className="data-table__muted">{formatDate(officer.updatedAt)}</td>
                      <td>
                        <div className="data-table__actions">
                          <button
                            type="button"
                            className="data-table__icon-btn"
                            onClick={() => setEditing(officer)}
                            aria-label={`Edit ${officer.fullName}`}
                          >
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="data-table__text-btn"
                            onClick={() => {
                              setActionError('');
                              setConfirmState({ type: 'toggle', item: officer });
                            }}
                          >
                            {officer.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="data-table__icon-btn data-table__icon-btn--danger"
                            onClick={() => {
                              setActionError('');
                              setConfirmState({ type: 'delete', item: officer });
                            }}
                            aria-label={`Delete ${officer.fullName}`}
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
        <OfficerFormModal
          officer={editing.id ? editing : null}
          departments={departments}
          designations={designations}
          zones={zones}
          wards={wards}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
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

export default OfficerMasterPage;
