import { Link } from 'react-router-dom';
import BarChart from './charts/BarChart';
import { ArrowRightIcon } from '../../../components/Icons';
import './ChartPanel.css';

function WardChart({ data }) {
  return (
    <section className="chart-panel panel" aria-label="Ward-wise applications, top 5">
      <div className="chart-panel__header">
        <h3 className="chart-panel__title">Ward-wise Applications (Top 5)</h3>
      </div>

      <div className="chart-panel__body chart-panel__body--bar">
        <BarChart data={data} />
      </div>

      <Link className="chart-panel__link" to="/reports">
        View All
        <ArrowRightIcon />
      </Link>
    </section>
  );
}

export default WardChart;
