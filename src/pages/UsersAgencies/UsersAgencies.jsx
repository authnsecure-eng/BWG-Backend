import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import Tabs from '../../components/Tabs';
import StatCard from '../../components/StatCard';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import AgenciesTable from './components/AgenciesTable';
import UsersTable from './components/UsersTable';
import AgencyFormModal from './components/AgencyFormModal';
import UserFormModal from './components/UserFormModal';
import OnboardingFlow from '../../features/onboarding/OnboardingFlow';
import Pagination from '../../components/Pagination';
import { TableLoading } from '../../components/TableStatus';
import {
  BuildingIcon,
  UsersIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  SearchIcon,
  PlusIcon,
} from '../../components/Icons';
import agencyService from '../../services/agencyService';
import userService from '../../services/userService';
import { ApiError } from '../../services/apiClient';
import './UsersAgencies.css';

const TABS = [
  { id: 'agencies', label: 'Agencies', icon: BuildingIcon },
  { id: 'users', label: 'Users', icon: UsersIcon },
];

const DEFAULT_PAGE_SIZE = 10;

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function buildConfirmProps(state) {
  if (!state) return null;
  const { type, action, record } = state;

  if (type === 'agency' && action === 'delete') {
    return {
      title: 'Delete Agency',
      message: `Delete "${record.agencyName}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    };
  }
  if (type === 'agency' && action === 'toggle') {
    const activating = record.status !== 'ACTIVE';
    return {
      title: activating ? 'Activate Agency' : 'Deactivate Agency',
      message: `${activating ? 'Activate' : 'Deactivate'} "${record.agencyName}"?`,
      confirmLabel: activating ? 'Activate' : 'Deactivate',
      danger: !activating,
    };
  }
  if (type === 'user' && action === 'delete') {
    return {
      title: 'Delete User',
      message: `Delete "${record.fullName}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    };
  }
  if (type === 'user' && action === 'toggle') {
    const activating = record.status !== 'ACTIVE';
    return {
      title: activating ? 'Activate User' : 'Deactivate User',
      message: `${activating ? 'Activate' : 'Deactivate'} "${record.fullName}"?`,
      confirmLabel: activating ? 'Activate' : 'Deactivate',
      danger: !activating,
    };
  }
  return null;
}

function UsersAgencies() {
  const [agencies, setAgencies] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoadingAgencies, setIsLoadingAgencies] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [agenciesError, setAgenciesError] = useState('');
  const [usersError, setUsersError] = useState('');

  const [activeTab, setActiveTab] = useState('agencies');
  const [agencySearch, setAgencySearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userAgencyFilter, setUserAgencyFilter] = useState('all');

  const [agencyPage, setAgencyPage] = useState(0);
  const [agencyPageSize, setAgencyPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [userPage, setUserPage] = useState(0);
  const [userPageSize, setUserPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [modal, setModal] = useState(null); // { type: 'agency' | 'user', record: object | null }
  const [confirmState, setConfirmState] = useState(null);
  const [onboardingUser, setOnboardingUser] = useState(null);

  const fetchAgencies = useCallback(async () => {
    setIsLoadingAgencies(true);
    try {
      const data = await agencyService.list();
      setAgencies(data ?? []);
      setAgenciesError('');
    } catch (error) {
      setAgenciesError(errorMessage(error, 'Failed to load agencies.'));
    } finally {
      setIsLoadingAgencies(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    try {
      const data = await userService.list();
      setUsers(data ?? []);
      setUsersError('');
    } catch (error) {
      setUsersError(errorMessage(error, 'Failed to load users.'));
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    fetchAgencies();
    fetchUsers();
  }, [fetchAgencies, fetchUsers]);

  const userCounts = useMemo(() => {
    const counts = {};
    for (const user of users) {
      counts[user.agencyId] = (counts[user.agencyId] ?? 0) + 1;
    }
    return counts;
  }, [users]);

  const filteredAgencies = useMemo(() => {
    const term = agencySearch.trim().toLowerCase();
    if (!term) return agencies;
    return agencies.filter(
      (agency) =>
        agency.agencyName?.toLowerCase().includes(term) ||
        agency.agencyCode?.toLowerCase().includes(term) ||
        agency.contactPersonName?.toLowerCase().includes(term) ||
        agency.mobileNo?.includes(term),
    );
  }, [agencies, agencySearch]);

  const filteredUsers = useMemo(() => {
    const term = userSearch.trim().toLowerCase();
    return users.filter((user) => {
      const matchesAgency = userAgencyFilter === 'all' || user.agencyId === userAgencyFilter;
      const matchesSearch =
        term === '' ||
        user.fullName?.toLowerCase().includes(term) ||
        user.mobileNo?.includes(term) ||
        user.email?.toLowerCase().includes(term);
      return matchesAgency && matchesSearch;
    });
  }, [users, userSearch, userAgencyFilter]);

  const agencyTotalPages = Math.max(1, Math.ceil(filteredAgencies.length / agencyPageSize));
  const pageAgencies = filteredAgencies.slice(
    agencyPage * agencyPageSize,
    agencyPage * agencyPageSize + agencyPageSize,
  );
  const userTotalPages = Math.max(1, Math.ceil(filteredUsers.length / userPageSize));
  const pageUsers = filteredUsers.slice(userPage * userPageSize, userPage * userPageSize + userPageSize);

  useEffect(() => {
    setAgencyPage(0);
  }, [agencySearch, agencyPageSize]);

  useEffect(() => {
    setUserPage(0);
  }, [userSearch, userAgencyFilter, userPageSize]);

  const activeAgencyCount = agencies.filter((agency) => agency.status === 'ACTIVE').length;
  const activeUserCount = users.filter((user) => user.status === 'ACTIVE').length;
  const verifiedUserCount = users.filter((user) => user.mobileVerified).length;

  function handleViewUsers(agencyId) {
    setUserAgencyFilter(agencyId);
    setActiveTab('users');
  }

  function handleAgencySaved() {
    setModal(null);
    fetchAgencies();
  }

  function handleUserSaved(saved) {
    const wasCreate = !modal?.record;
    setModal(null);
    fetchUsers();
    if (wasCreate && saved?.id && !saved.mobileVerified) {
      setOnboardingUser(saved);
    }
  }

  function handlePhotoUpdated() {
    fetchUsers();
  }

  async function handleConfirm() {
    if (!confirmState) return;
    setConfirmState((current) => ({ ...current, isLoading: true, error: '' }));
    const { type, action, record } = confirmState;

    try {
      if (type === 'agency' && action === 'delete') {
        await agencyService.remove(record.id);
        await fetchAgencies();
      } else if (type === 'agency' && action === 'toggle') {
        await agencyService.setStatus(record.id, record.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
        await fetchAgencies();
      } else if (type === 'user' && action === 'delete') {
        await userService.remove(record.id);
        await fetchUsers();
      } else if (type === 'user' && action === 'toggle') {
        await userService.setStatus(record.id, record.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
        await fetchUsers();
      }
      setConfirmState(null);
    } catch (error) {
      setConfirmState((current) => ({
        ...current,
        isLoading: false,
        error: errorMessage(error, 'Action failed. Please try again.'),
      }));
    }
  }

  return (
    <AdminLayout title="Users & Agencies">
      <section className="users-agencies__stats" aria-label="Users and agencies summary">
        <StatCard
          icon={BuildingIcon}
          iconVariant="green"
          title="Total Agencies"
          value={agencies.length}
          meta={`${activeAgencyCount} active`}
        />
        <StatCard
          icon={UsersIcon}
          iconVariant="blue"
          title="Total Users"
          value={users.length}
          meta={`${activeUserCount} active`}
        />
        <StatCard
          icon={ShieldCheckIcon}
          iconVariant="orange"
          title="Verified Users"
          value={verifiedUserCount}
          meta="Mobile verified"
        />
        <StatCard
          icon={CheckCircleIcon}
          iconVariant="green"
          title="Active Agencies"
          value={activeAgencyCount}
          meta={`of ${agencies.length} total`}
          metaVariant="positive"
        />
      </section>

      <section className="panel">
        <div className="users-agencies__panel-head">
          <Tabs tabs={TABS} activeId={activeTab} onChange={setActiveTab} />
          <span className="users-agencies__count">
            {activeTab === 'agencies'
              ? `${filteredAgencies.length} of ${agencies.length} agencies`
              : `${filteredUsers.length} of ${users.length} users`}
          </span>
        </div>

        {activeTab === 'agencies' ? (
          <>
            <div className="toolbar">
              <label className="toolbar__search">
                <span className="sr-only">Search agencies</span>
                <SearchIcon />
                <input
                  type="search"
                  placeholder="Search by agency name, code, contact person or mobile…"
                  value={agencySearch}
                  onChange={(event) => setAgencySearch(event.target.value)}
                />
              </label>
              <div className="toolbar__actions">
                <button
                  type="button"
                  className="toolbar__btn toolbar__btn--primary"
                  onClick={() => setModal({ type: 'agency', record: null })}
                >
                  <PlusIcon />
                  <span>Add Agency</span>
                </button>
              </div>
            </div>

            {agenciesError && (
              <p className="login-card__form-error" role="alert">
                {agenciesError}{' '}
                <button type="button" className="data-table__link-btn" onClick={fetchAgencies}>
                  Retry
                </button>
              </p>
            )}

            {isLoadingAgencies ? (
              <TableLoading message="Loading agencies…" />
            ) : (
              <>
                <AgenciesTable
                  agencies={pageAgencies}
                  userCounts={userCounts}
                  onEdit={(agency) => setModal({ type: 'agency', record: agency })}
                  onViewUsers={handleViewUsers}
                  onToggleStatus={(agency) =>
                    setConfirmState({ type: 'agency', action: 'toggle', record: agency, isLoading: false })
                  }
                  onDelete={(agency) =>
                    setConfirmState({ type: 'agency', action: 'delete', record: agency, isLoading: false })
                  }
                />
                <Pagination
                  page={agencyPage}
                  totalPages={agencyTotalPages}
                  onPageChange={setAgencyPage}
                  pageSize={agencyPageSize}
                  onPageSizeChange={setAgencyPageSize}
                />
              </>
            )}
          </>
        ) : (
          <>
            <div className="toolbar">
              <label className="toolbar__search">
                <span className="sr-only">Search users</span>
                <SearchIcon />
                <input
                  type="search"
                  placeholder="Search by name, mobile or email…"
                  value={userSearch}
                  onChange={(event) => setUserSearch(event.target.value)}
                />
              </label>
              <div className="toolbar__field">
                <label htmlFor="user-agency-filter" className="sr-only">
                  Filter by agency
                </label>
                <select
                  id="user-agency-filter"
                  value={userAgencyFilter}
                  onChange={(event) => setUserAgencyFilter(event.target.value)}
                >
                  <option value="all">All Agencies</option>
                  {agencies.map((agency) => (
                    <option key={agency.id} value={agency.id}>
                      {agency.agencyName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="toolbar__actions">
                <button
                  type="button"
                  className="toolbar__btn toolbar__btn--primary"
                  disabled={agencies.length === 0}
                  onClick={() =>
                    setModal({
                      type: 'user',
                      record: null,
                      defaultAgencyId: userAgencyFilter !== 'all' ? userAgencyFilter : undefined,
                    })
                  }
                >
                  <PlusIcon />
                  <span>Add User</span>
                </button>
              </div>
            </div>

            {usersError && (
              <p className="login-card__form-error" role="alert">
                {usersError}{' '}
                <button type="button" className="data-table__link-btn" onClick={fetchUsers}>
                  Retry
                </button>
              </p>
            )}

            {isLoadingUsers ? (
              <TableLoading message="Loading users…" />
            ) : (
              <>
                <UsersTable
                  users={pageUsers}
                  onEdit={(user) => setModal({ type: 'user', record: user })}
                  onVerify={(user) => setOnboardingUser(user)}
                  onToggleStatus={(user) =>
                    setConfirmState({ type: 'user', action: 'toggle', record: user, isLoading: false })
                  }
                  onDelete={(user) =>
                    setConfirmState({ type: 'user', action: 'delete', record: user, isLoading: false })
                  }
                />
                <Pagination
                  page={userPage}
                  totalPages={userTotalPages}
                  onPageChange={setUserPage}
                  pageSize={userPageSize}
                  onPageSizeChange={setUserPageSize}
                />
              </>
            )}
          </>
        )}
      </section>

      {modal?.type === 'agency' && (
        <AgencyFormModal
          agency={modal.record}
          onClose={() => setModal(null)}
          onSaved={handleAgencySaved}
        />
      )}

      {modal?.type === 'user' && (
        <UserFormModal
          user={modal.record}
          agencies={agencies}
          defaultAgencyId={modal.defaultAgencyId}
          onClose={() => setModal(null)}
          onSaved={handleUserSaved}
          onPhotoUpdated={handlePhotoUpdated}
        />
      )}

      {confirmState && (
        <ConfirmDialog
          {...buildConfirmProps(confirmState)}
          isLoading={confirmState.isLoading}
          error={confirmState.error}
          onCancel={() => setConfirmState(null)}
          onConfirm={handleConfirm}
        />
      )}

      {onboardingUser && (
        <Modal
          title="Verify Officer"
          subtitle={`Complete mobile verification for ${onboardingUser.fullName}`}
          onClose={() => {
            setOnboardingUser(null);
            fetchUsers();
          }}
        >
          <OnboardingFlow
            mobileNo={onboardingUser.mobileNo}
            initialMobileVerified={onboardingUser.mobileVerified}
            onComplete={() => {
              setOnboardingUser(null);
              fetchUsers();
            }}
          />
        </Modal>
      )}
    </AdminLayout>
  );
}

export default UsersAgencies;
