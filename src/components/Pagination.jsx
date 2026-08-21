import './Pagination.css';

function pageNumbers(page, totalPages) {
  const current = page + 1;
  const items = [];
  const add = (value) => items.push(value);

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) add(i);
    return items;
  }

  add(1);
  if (current > 3) add('…');
  for (let i = Math.max(2, current - 1); i <= Math.min(totalPages - 1, current + 1); i += 1) add(i);
  if (current < totalPages - 2) add('…');
  add(totalPages);
  return items;
}

function Pagination({
  page,
  totalPages,
  onPageChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  totalItems,
  showNumbers = false,
}) {
  const hasSizeControl = typeof onPageSizeChange === 'function' && typeof pageSize === 'number';
  const hasSummary = typeof totalItems === 'number';

  if (totalPages <= 1 && !hasSizeControl && !hasSummary) return null;

  const rangeStart = hasSummary && totalItems > 0 ? page * pageSize + 1 : 0;
  const rangeEnd = hasSummary ? Math.min(totalItems, (page + 1) * pageSize) : 0;

  return (
    <div className="pagination">
      {hasSummary && (
        <span className="pagination__summary">
          {totalItems > 0 ? `Showing ${rangeStart}–${rangeEnd} of ${totalItems} records` : 'No records'}
        </span>
      )}

      {hasSizeControl && (
        <label className="pagination__size">
          Rows per page
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="pagination__nav">
        <button
          type="button"
          className="data-table__text-btn"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>

        {showNumbers ? (
          <div className="pagination__numbers">
            {pageNumbers(page, totalPages).map((item, index) =>
              item === '…' ? (
                <span key={`ellipsis-${index}`} className="pagination__ellipsis">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={`pagination__page${item === page + 1 ? ' pagination__page--active' : ''}`}
                  aria-current={item === page + 1 ? 'page' : undefined}
                  onClick={() => onPageChange(item - 1)}
                >
                  {item}
                </button>
              ),
            )}
          </div>
        ) : (
          <span className="pagination__label">
            Page {page + 1} of {totalPages}
          </span>
        )}

        <button
          type="button"
          className="data-table__text-btn"
          disabled={page >= totalPages - 1}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Pagination;
