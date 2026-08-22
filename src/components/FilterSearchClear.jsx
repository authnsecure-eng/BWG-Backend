/** The teal Search / red Clear button pair shown at the end of a filter
 * panel on every list page - the filter select(s) themselves stay
 * page-specific, but committing/resetting them always looks the same. */
function FilterSearchClear({ onSearch, onClear }) {
  return (
    <div className="filter-panel__actions">
      <button type="button" className="filter-panel__btn filter-panel__btn--search" onClick={onSearch}>
        Search
      </button>
      <button type="button" className="filter-panel__btn filter-panel__btn--clear" onClick={onClear}>
        Clear
      </button>
    </div>
  );
}

export default FilterSearchClear;
