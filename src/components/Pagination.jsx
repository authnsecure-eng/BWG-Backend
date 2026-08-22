import './Pagination.css';

/** `< previous  (●N)  next >` pill pagination. Callers still pass the same
 * page/totalPages/onPageChange contract as before (plus the legacy
 * pageSize/onPageSizeChange/totalItems props, silently accepted so no call
 * site needs to change) - only the rendered controls changed. */
function Pagination({ page, totalPages, onPageChange, ...legacyProps }) {
  void legacyProps;

  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <div className="pagination__nav">
        <button
          type="button"
          className="pagination__side-btn"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
        >
          &lsaquo; previous
        </button>

        <span className="pagination__badge" aria-current="page">
          {page + 1}
        </span>

        <button
          type="button"
          className="pagination__side-btn"
          disabled={page >= totalPages - 1}
          onClick={() => onPageChange(page + 1)}
        >
          next &rsaquo;
        </button>
      </div>
    </div>
  );
}

export default Pagination;
