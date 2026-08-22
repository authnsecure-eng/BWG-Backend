import { PlusIcon } from './Icons';

/** Title / "Total Count: N" / + Add button row shown above a list page's
 * filter panel. `onAdd` is optional - Role Master (read-only) omits it and
 * gets no Add button. */
function PageHeaderRow({ title, count, addLabel, onAdd, addDisabled = false }) {
  return (
    <div className="page-header-row">
      <h2 className="page-header-row__title">{title}</h2>
      <p className="page-header-row__count">Total Count: {count}</p>
      {onAdd ? (
        <button
          type="button"
          className="toolbar__btn toolbar__btn--primary"
          onClick={onAdd}
          disabled={addDisabled}
        >
          <PlusIcon /> {addLabel}
        </button>
      ) : (
        <span />
      )}
    </div>
  );
}

export default PageHeaderRow;
