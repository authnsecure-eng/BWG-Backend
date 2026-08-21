import { useEffect, useRef, useState } from 'react';
import { CalendarIcon, ChevronDownIcon } from '../../../components/Icons';
import './DateRangeSelector.css';

const DISPLAY_FORMAT = { day: '2-digit', month: 'short', year: 'numeric' };

function formatDisplayDate(isoDate) {
  if (!isoDate) return null;
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', DISPLAY_FORMAT);
}

function DateRangeSelector({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftRange, setDraftRange] = useState(value);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleApply(event) {
    event.preventDefault();
    onChange(draftRange);
    setIsOpen(false);
  }

  function handleToggle() {
    setDraftRange(value);
    setIsOpen((open) => !open);
  }

  return (
    <div className="date-range" ref={containerRef}>
      <button
        type="button"
        className="date-range__trigger"
        onClick={handleToggle}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <CalendarIcon className="date-range__icon" />
        <span>
          {value.start || value.end
            ? `${formatDisplayDate(value.start) ?? '…'} - ${formatDisplayDate(value.end) ?? '…'}`
            : 'All Dates'}
        </span>
        <ChevronDownIcon className="date-range__chevron" />
      </button>

      {isOpen && (
        <form className="date-range__panel" onSubmit={handleApply} role="dialog" aria-label="Select date range">
          <div className="date-range__field">
            <label htmlFor="date-range-start">From</label>
            <input
              id="date-range-start"
              type="date"
              value={draftRange.start}
              max={draftRange.end}
              onChange={(event) =>
                setDraftRange((range) => ({ ...range, start: event.target.value }))
              }
              required
            />
          </div>
          <div className="date-range__field">
            <label htmlFor="date-range-end">To</label>
            <input
              id="date-range-end"
              type="date"
              value={draftRange.end}
              min={draftRange.start}
              onChange={(event) =>
                setDraftRange((range) => ({ ...range, end: event.target.value }))
              }
              required
            />
          </div>
          <button type="submit" className="date-range__apply">
            Apply
          </button>
        </form>
      )}
    </div>
  );
}

export default DateRangeSelector;
