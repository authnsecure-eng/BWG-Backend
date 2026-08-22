import { CloseIcon } from './Icons';

/** A labelled filter dropdown with an inline "x" to clear it, used inside a
 * `.filter-panel`. `options` is an array of `{ value, label }` (or plain
 * strings, used as both). */
function FilterSelect({ id, label, value, onChange, options, placeholder = 'All', disabled = false }) {
  return (
    <div className="filter-panel__field">
      <label htmlFor={id}>{label}</label>
      <div className="filter-panel__select-wrap">
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled}>
          <option value="">{placeholder}</option>
          {options.map((option) => {
            const optionValue = typeof option === 'string' ? option : option.value;
            const optionLabel = typeof option === 'string' ? option : option.label;
            return (
              <option key={optionValue} value={optionValue}>
                {optionLabel}
              </option>
            );
          })}
        </select>
        {value && (
          <button
            type="button"
            className="filter-panel__select-clear"
            onClick={() => onChange('')}
            aria-label={`Clear ${label}`}
          >
            <CloseIcon />
          </button>
        )}
      </div>
    </div>
  );
}

export default FilterSelect;
