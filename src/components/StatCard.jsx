import './StatCard.css';

function StatCard({ icon: Icon, iconVariant = 'green', title, value, meta, metaVariant }) {
  return (
    <div className="stat-card panel">
      <span className={`stat-card__icon stat-card__icon--${iconVariant}`}>
        <Icon />
      </span>
      <div className="stat-card__body">
        <p className="stat-card__title">{title}</p>
        <p className="stat-card__value">{value}</p>
        {meta && (
          <p className={`stat-card__meta stat-card__meta--${metaVariant ?? 'muted'}`}>{meta}</p>
        )}
      </div>
    </div>
  );
}

export default StatCard;
