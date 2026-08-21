import { SearchIcon, DownloadIcon } from '../../../components/Icons';
import Button from '../../../components/Button';
import DateRangeSelector from '../../Dashboard/components/DateRangeSelector';
import '../../Dashboard/components/SearchFilter.css';

const STATUS_OPTIONS = ['SUBMITTED', 'COMPLETED', 'REJECTED'];

function ReportFilters({
  search,
  onSearchChange,
  zone,
  onZoneChange,
  zones,
  ward,
  onWardChange,
  wards,
  category,
  onCategoryChange,
  categories,
  status,
  onStatusChange,
  dateRange,
  onDateRangeChange,
  onClearFilters,
  onDownload,
  isDownloading,
}) {
  return (
    <div className="search-filter panel">
      <h2 className="search-filter__heading">Filters</h2>
      <div className="search-filter__row">
        <div className="search-filter__field search-filter__field--search">
          <label htmlFor="report-search" className="sr-only">
            Search
          </label>
          <div className="search-filter__input-wrap">
            <SearchIcon className="search-filter__input-icon" />
            <input
              id="report-search"
              type="search"
              placeholder="Search by application no, BWG name, contact person or mobile…"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>
        </div>

        <div className="search-filter__field">
          <label htmlFor="report-zone">Zone</label>
          <select id="report-zone" value={zone} onChange={(event) => onZoneChange(event.target.value)}>
            <option value="">All Zones</option>
            {zones.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </div>

        <div className="search-filter__field">
          <label htmlFor="report-ward">Ward</label>
          <select id="report-ward" value={ward} onChange={(event) => onWardChange(event.target.value)}>
            <option value="">All Wards</option>
            {wards.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>

        <div className="search-filter__field">
          <label htmlFor="report-category">Category</label>
          <select
            id="report-category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="search-filter__field">
          <label htmlFor="report-status">Status</label>
          <select id="report-status" value={status} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="search-filter__field">
          <span>Date Range</span>
          <DateRangeSelector value={dateRange} onChange={onDateRangeChange} />
        </div>

        <div className="search-filter__actions">
          <Button type="button" variant="secondary" onClick={onClearFilters}>
            Clear Filters
          </Button>
          <button type="button" className="search-filter__search-btn" onClick={onDownload} disabled={isDownloading}>
            <DownloadIcon />
            <span>{isDownloading ? 'Downloading…' : 'Download Excel'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReportFilters;
