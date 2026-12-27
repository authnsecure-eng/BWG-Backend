import { useCallback, useEffect, useRef, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import { TableLoading } from '../../components/TableStatus';
import { EyeIcon } from '../../components/Icons';
import ReportFilters from './components/ReportFilters';
import ReportTable from './components/ReportTable';
import SurveyDetailModal from './components/SurveyDetailModal';
import reportService from '../../services/reportService';
import { zoneService, administrativeWardService } from '../../services/masterService';
import { ApiError } from '../../services/apiClient';

const DEFAULT_PAGE_SIZE = 20;

// Category isn't backed by its own master table (just a fixed enum on
// bwg_survey), so it stays a plain constant. Zone and Ward are both fetched
// live from their master tables below (zoneService / administrativeWardService),
// so a rename/add/remove there shows up in these filters immediately.
const CATEGORIES = ['Industrial', 'Institutional', 'Commercial'];

const INITIAL_FILTERS = {
  search: '',
  zone: '',
  ward: '',
  category: '',
  status: '',
};
const INITIAL_DATE_RANGE = { start: '', end: '' };

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function Reports() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const [dateRange, setDateRange] = useState(INITIAL_DATE_RANGE);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [surveys, setSurveys] = useState([]);
  const [pageMeta, setPageMeta] = useState({ totalElements: 0, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [zoneNames, setZoneNames] = useState([]);
  const [wardNames, setWardNames] = useState([]);

  const [detailId, setDetailId] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const downloadInFlight = useRef(false);

  // Filter changes (e.g. several selects clicked in quick succession) can
  // fire overlapping requests with no cancellation; without this guard an
  // older response that resolves last would overwrite newer results.
  const latestRequestId = useRef(0);

  // Debounce free-text search so it doesn't fire a request per keystroke.
  // Skip when searchInput already matches the committed filter value (e.g.
  // on mount, or after the commit below fires) to avoid a redundant refetch.
  useEffect(() => {
    if (searchInput === filters.search) return;
    const timeoutId = setTimeout(() => {
      setFilters((current) => ({ ...current, search: searchInput }));
      setPage(0);
    }, 400);
    return () => clearTimeout(timeoutId);
  }, [searchInput, filters.search]);

  const fetchSurveys = useCallback(async () => {
    const requestId = ++latestRequestId.current;
    setIsLoading(true);
    try {
      const data = await reportService.list({
        ...filters,
        fromDate: dateRange.start,
        toDate: dateRange.end,
        page,
        size: pageSize,
      });
      if (requestId !== latestRequestId.current) return; // superseded by a newer request
      setSurveys(data.content ?? []);
      setPageMeta({ totalElements: data.totalElements ?? 0, totalPages: data.totalPages ?? 0 });
      setError('');
    } catch (err) {
      if (requestId !== latestRequestId.current) return;
      setError(errorMessage(err, 'Failed to load reports.'));
    } finally {
      if (requestId === latestRequestId.current) setIsLoading(false);
    }
  }, [filters, dateRange, page, pageSize]);

  function handlePageSizeChange(nextSize) {
    setPageSize(nextSize);
    setPage(0);
  }

  useEffect(() => {
    fetchSurveys();
  }, [fetchSurveys]);

  useEffect(() => {
    zoneService
      .list()
      .then((data) => setZoneNames((data ?? []).map((zone) => zone.name)))
      .catch(() => {}); // filter dropdown just stays empty; the report itself still loads
    administrativeWardService
      .list()
      .then((data) => setWardNames((data ?? []).map((ward) => ward.name)))
      .catch(() => {});
  }, []);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(0);
  }

  function handleDateRangeChange(value) {
    setDateRange(value);
    setPage(0);
  }

  function handleClearFilters() {
    setFilters(INITIAL_FILTERS);
    setSearchInput('');
    setDateRange(INITIAL_DATE_RANGE);
    setPage(0);
  }

  async function handleDownload() {
    if (downloadInFlight.current) return;
    downloadInFlight.current = true;
    setIsDownloading(true);
    setDownloadError('');
    try {
      const { blob, filename } = await reportService.exportExcel({
        ...filters,
        search: searchInput,
        fromDate: dateRange.start,
        toDate: dateRange.end,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(errorMessage(err, 'Failed to download Excel report.'));
    } finally {
      downloadInFlight.current = false;
      setIsDownloading(false);
    }
  }

  function handleStatusUpdated(updated) {
    setSurveys((current) => current.map((row) => (row.id === updated.id ? { ...row, status: updated.status } : row)));
  }

  const columns = [
    { key: 'applicationNo', label: 'BWG ID / Application No' },
    {
      key: 'bwgName',
      label: 'BWG Name',
      render: (row) => (
        <span className="data-table__truncate" title={row.bwgName}>
          {row.bwgName}
        </span>
      ),
    },
    {
      key: 'contactPerson',
      label: 'Contact Person',
      render: (row) => (
        <span className="data-table__truncate" title={row.contactPerson}>
          {row.contactPerson}
        </span>
      ),
    },
    { key: 'mobileNo', label: 'Mobile No' },
    { key: 'zone', label: 'Zone' },
    { key: 'ward', label: 'Ward' },
    { key: 'category', label: 'Category' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'visitStatus',
      label: 'Visit Status',
      render: (row) =>
        row.visitStatus ? (
          <StatusBadge status={row.visitStatus[0].toUpperCase() + row.visitStatus.slice(1)} />
        ) : (
          <span className="data-table__muted">—</span>
        ),
    },
    {
      key: 'view',
      label: 'View',
      render: (row) => (
        <button
          type="button"
          className="data-table__icon-btn"
          aria-label={`View survey ${row.applicationNo}`}
          onClick={() => setDetailId(row.id)}
        >
          <EyeIcon />
        </button>
      ),
    },
  ];

  return (
    <AdminLayout title="Reports">
      <ReportFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        zone={filters.zone}
        onZoneChange={(value) => updateFilter('zone', value)}
        zones={zoneNames}
        ward={filters.ward}
        onWardChange={(value) => updateFilter('ward', value)}
        wards={wardNames}
        category={filters.category}
        onCategoryChange={(value) => updateFilter('category', value)}
        categories={CATEGORIES}
        status={filters.status}
        onStatusChange={(value) => updateFilter('status', value)}
        dateRange={dateRange}
        onDateRangeChange={handleDateRangeChange}
        onClearFilters={handleClearFilters}
        onDownload={handleDownload}
        isDownloading={isDownloading}
      />

      {downloadError && (
        <p className="login-card__form-error" role="alert">
          {downloadError}
        </p>
      )}

      <section className="panel">
        <h2 className="dashboard-section-title">BWG Survey Report</h2>

        {error && (
          <p className="login-card__form-error" role="alert">
            {error}{' '}
            <button type="button" className="data-table__link-btn" onClick={fetchSurveys}>
              Retry
            </button>
          </p>
        )}

        {isLoading ? (
          <TableLoading message="Loading reports…" />
        ) : (
          <>
            <ReportTable columns={columns} rows={surveys} />
            <Pagination
              page={page}
              totalPages={pageMeta.totalPages}
              onPageChange={setPage}
              pageSize={pageSize}
              onPageSizeChange={handlePageSizeChange}
              totalItems={pageMeta.totalElements}
            />
          </>
        )}
      </section>

      {detailId !== null && (
        <SurveyDetailModal
          surveyId={detailId}
          onClose={() => setDetailId(null)}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </AdminLayout>
  );
}

export default Reports;
