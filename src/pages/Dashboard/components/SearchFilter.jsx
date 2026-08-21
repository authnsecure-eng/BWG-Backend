import { SearchIcon } from '../../../components/Icons';
import './SearchFilter.css';

function SearchFilter({ value, onChange, zones, wards, categories, onSearch }) {
  function handleSubmit(event) {
    event.preventDefault();
    onSearch();
  }

  return (
    <form className="search-filter panel" onSubmit={handleSubmit}>
      <h2 className="search-filter__heading">Search & Filter</h2>

      <div className="search-filter__row">
        <div className="search-filter__field search-filter__field--search">
          <label htmlFor="bwg-search" className="sr-only">
            Search by BWG Name, Contact Person, Mobile No
          </label>
          <div className="search-filter__input-wrap">
            <SearchIcon className="search-filter__input-icon" />
            <input
              id="bwg-search"
              type="search"
              placeholder="Search by BWG Name, Contact Person, Mobile No..."
              value={value.search}
              onChange={(event) => onChange({ ...value, search: event.target.value })}
            />
          </div>
        </div>

        <div className="search-filter__field">
          <label htmlFor="zone-filter">Zone</label>
          <select
            id="zone-filter"
            value={value.zone}
            onChange={(event) => onChange({ ...value, zone: event.target.value })}
          >
            <option>All Zones</option>
            {zones.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </div>

        <div className="search-filter__field">
          <label htmlFor="ward-filter">Ward</label>
          <select
            id="ward-filter"
            value={value.ward}
            onChange={(event) => onChange({ ...value, ward: event.target.value })}
          >
            <option>All Wards</option>
            {wards.map((ward) => (
              <option key={ward} value={ward}>
                {ward}
              </option>
            ))}
          </select>
        </div>

        <div className="search-filter__field">
          <label htmlFor="category-filter">Category</label>
          <select
            id="category-filter"
            value={value.category}
            onChange={(event) => onChange({ ...value, category: event.target.value })}
          >
            <option>All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="search-filter__actions">
          <button type="submit" className="search-filter__search-btn">
            <SearchIcon />
            <span>Search</span>
          </button>
        </div>
      </div>
    </form>
  );
}

export default SearchFilter;
