import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import RecentRegistrations from './components/RecentRegistrations';
import WasteCollected from './components/WasteCollected';
import QuickAccessMasters from './components/QuickAccessMasters';
import StatCard from '../../components/StatCard';
import dashboardService from '../../services/dashboardService';
import reportService from '../../services/reportService';
import agencyService from '../../services/agencyService';
import { zoneService, administrativeWardService } from '../../services/masterService';
import { ApiError } from '../../services/apiClient';
import { TruckIcon, DocumentIcon, MapPinIcon, UsersIcon } from '../../components/Icons';
import './Dashboard.css';

const EMPTY_SUMMARY = { totalApplications: 0, bwgCount: 0, approved: 0, rejected: 0 };
const EMPTY_WASTE = { wetWasteMt: 0, dryWasteMt: 0, sanitaryWasteMt: 0, eWasteMt: 0, totalWasteMt: 0 };

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

/**
 * Matches the prototype's Dashboard screen: four KPI cards, a Recent BWG
 * Registrations table, a "Waste Collected Today (MT)" panel (see
 * WasteCollected.jsx - backed by the backend's real WasteSummary aggregate),
 * and a Quick Access - Masters grid. Every number here comes from a real
 * endpoint (dashboardService, zoneService, administrativeWardService,
 * agencyService, reportService) - nothing is hardcoded the way the
 * prototype's demo data is.
 */
function Dashboard() {
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [waste, setWaste] = useState(EMPTY_WASTE);
  const [zoneCount, setZoneCount] = useState(0);
  const [wardCount, setWardCount] = useState(0);
  const [agencyCount, setAgencyCount] = useState(0);
  const [activeAgencyCount, setActiveAgencyCount] = useState(0);
  const [recentRows, setRecentRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [summaryResult, zones, wards, agencies, recent] = await Promise.all([
        dashboardService.getSummary({}),
        zoneService.list(),
        administrativeWardService.list(),
        agencyService.list(),
        reportService.list({ page: 0, size: 5 }),
      ]);
      const summaryData = summaryResult ?? {};

      setSummary({
        totalApplications: Number(summaryData.totalApplications ?? 0),
        bwgCount: Number(summaryData.bwgCount ?? 0),
        approved: Number(summaryData.approved ?? 0),
        rejected: Number(summaryData.rejected ?? 0),
      });
      setWaste({
        wetWasteMt: Number(summaryData.wasteSummary?.wetWasteMt ?? 0),
        dryWasteMt: Number(summaryData.wasteSummary?.dryWasteMt ?? 0),
        sanitaryWasteMt: Number(summaryData.wasteSummary?.sanitaryWasteMt ?? 0),
        eWasteMt: Number(summaryData.wasteSummary?.eWasteMt ?? 0),
        totalWasteMt: Number(summaryData.wasteSummary?.totalWasteMt ?? 0),
      });
      setZoneCount((zones ?? []).length);
      setWardCount((wards ?? []).length);
      const agencyList = agencies ?? [];
      setAgencyCount(agencyList.length);
      setActiveAgencyCount(
        agencyList.filter((agency) => (agency.status ?? 'ACTIVE') === 'ACTIVE').length,
      );
      setRecentRows(recent?.content ?? []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pendingApprovals = Math.max(summary.totalApplications - summary.approved - summary.rejected, 0);

  const kpis = [
    {
      icon: TruckIcon,
      iconVariant: 'teal',
      title: 'Total Registered BWGs',
      value: summary.bwgCount.toLocaleString('en-IN'),
      meta: 'Live count',
    },
    {
      icon: DocumentIcon,
      iconVariant: 'orange',
      title: 'Pending Approvals',
      value: pendingApprovals.toLocaleString('en-IN'),
      meta: 'Needs review',
    },
    {
      icon: MapPinIcon,
      iconVariant: 'blue',
      title: 'Active Zones / Wards',
      value: `${zoneCount} / ${wardCount}`,
      meta: 'Across PCMC limits',
    },
    {
      icon: UsersIcon,
      iconVariant: 'green',
      title: 'Agencies',
      value: activeAgencyCount.toLocaleString('en-IN'),
      meta: `${activeAgencyCount} of ${agencyCount} active`,
    },
  ];

  return (
    <AdminLayout title="Dashboard">
      {error && (
        <p className="login-card__form-error" role="alert">
          {error}{' '}
          <button type="button" className="data-table__link-btn" onClick={load}>
            Retry
          </button>
        </p>
      )}

      <section className="dashboard__kpi-grid" aria-label="Key metrics">
        {kpis.map((kpi) => (
          <StatCard key={kpi.title} {...kpi} />
        ))}
      </section>

      <div className="dashboard__lower-grid">
        <RecentRegistrations rows={recentRows} isLoading={isLoading} />
        <WasteCollected waste={waste} isLoading={isLoading} />
      </div>

      <QuickAccessMasters />
    </AdminLayout>
  );
}

export default Dashboard;
