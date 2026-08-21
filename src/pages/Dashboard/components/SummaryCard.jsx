import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../../../components/Icons';
import './SummaryCard.css';

function SummaryCard({ icon: Icon, iconVariant, title, value, meta, metaVariant, viewAllHref }) {
  return (
    <div className="summary-card panel">
      <span className={`summary-card__icon summary-card__icon--${iconVariant}`}>
        <Icon />
      </span>
      <div className="summary-card__body">
        <p className="summary-card__title">{title}</p>
        <p className="summary-card__value">{value}</p>
        {meta && (
          <p className={`summary-card__meta summary-card__meta--${metaVariant ?? 'muted'}`}>
            {meta}
          </p>
        )}
        <Link className="summary-card__link" to={viewAllHref}>
          View all
          <ArrowRightIcon />
        </Link>
      </div>
    </div>
  );
}

export default SummaryCard;
