import { SpinnerIcon, DocumentIcon } from './Icons';
import './TableStatus.css';

export function TableLoading({ message = 'Loading…' }) {
  return (
    <div className="table-status" role="status">
      <SpinnerIcon className="table-status__spinner" />
      <p className="table-status__message">{message}</p>
    </div>
  );
}

export function TableEmpty({ message = 'No records found.' }) {
  return (
    <div className="table-status">
      <DocumentIcon className="table-status__icon" />
      <p className="table-status__message">{message}</p>
    </div>
  );
}
