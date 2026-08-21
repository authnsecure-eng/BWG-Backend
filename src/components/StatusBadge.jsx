import './StatusBadge.css';

const DEFAULT_VARIANTS = {
  Active: 'green',
  Approved: 'green',
  Verified: 'green',
  Segregated: 'green',
  Pending: 'orange',
  'Not Sent': 'orange',
  Partial: 'orange',
  'Under Review': 'orange',
  Inactive: 'red',
  Rejected: 'red',
  'Not Verified': 'red',
  'Not Segregated': 'red',
  SUBMITTED: 'orange',
  COMPLETED: 'green',
  REJECTED: 'red',
};

function StatusBadge({ status, variant }) {
  const resolvedVariant = variant ?? DEFAULT_VARIANTS[status] ?? 'gray';

  return <span className={`status-badge status-badge--${resolvedVariant}`}>{status}</span>;
}

export default StatusBadge;
