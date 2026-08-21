import { Link } from 'react-router-dom';
import DonutChart from './charts/DonutChart';
import { ArrowRightIcon } from '../../../components/Icons';
import { CATEGORY_COLORS } from '../../../data/dashboardData';
import './ChartPanel.css';

function CategoryChart({ data }) {
  const total = data.reduce((sum, entry) => sum + entry.value, 0);
  const segments = data.map((entry) => ({
    ...entry,
    color: CATEGORY_COLORS[entry.label],
  }));

  return (
    <section className="chart-panel panel" aria-label="Category-wise applications">
      <div className="chart-panel__header">
        <h3 className="chart-panel__title">Category-wise Applications</h3>
      </div>

      <div className="chart-panel__body">
        <DonutChart
          segments={segments}
          centerValue={total.toLocaleString('en-IN')}
          centerLabel="Total"
        />

        <ul className="chart-legend">
          {segments.map((segment) => (
            <li key={segment.label} className="chart-legend__item">
              <span
                className="chart-legend__dot"
                style={{ background: segment.color }}
                aria-hidden="true"
              />
              <span className="chart-legend__label">{segment.label}</span>
              <span className="chart-legend__value">
                {segment.value} ({total > 0 ? ((segment.value / total) * 100).toFixed(2) : '0.00'}%)
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Link className="chart-panel__link" to="/reports">
        View Details
        <ArrowRightIcon />
      </Link>
    </section>
  );
}

export default CategoryChart;
