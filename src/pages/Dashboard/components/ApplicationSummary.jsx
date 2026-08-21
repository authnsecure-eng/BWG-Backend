import SummaryCard from './SummaryCard';
import { DocumentIcon, UsersIcon, CheckCircleIcon, XCircleIcon } from '../../../components/Icons';
import './ApplicationSummary.css';

function percentOfTotal(part, total) {
  if (total === 0) {
    return '0.00';
  }
  return ((part / total) * 100).toFixed(2);
}

function ApplicationSummary({ data }) {
  const { totalApplications, bwgCount, approved, rejected } = data;

  const cards = [
    {
      icon: DocumentIcon,
      iconVariant: 'green',
      title: 'Total Applications',
      value: totalApplications.toLocaleString('en-IN'),
      meta: 'All Time',
      viewAllHref: '/applications',
    },
    {
      icon: UsersIcon,
      iconVariant: 'orange',
      title: 'BWG Count',
      value: bwgCount.toLocaleString('en-IN'),
      meta: 'All Time',
      viewAllHref: '/users-agencies',
    },
    {
      icon: CheckCircleIcon,
      iconVariant: 'green',
      title: 'Approved',
      value: approved.toLocaleString('en-IN'),
      meta: `${percentOfTotal(approved, totalApplications)}% of total`,
      metaVariant: 'positive',
      viewAllHref: '/applications?status=approved',
    },
    {
      icon: XCircleIcon,
      iconVariant: 'red',
      title: 'Rejected',
      value: rejected.toLocaleString('en-IN'),
      meta: `${percentOfTotal(rejected, totalApplications)}% of total`,
      metaVariant: 'negative',
      viewAllHref: '/applications?status=rejected',
    },
  ];

  return (
    <section className="application-summary" aria-label="Application summary">
      <h2 className="dashboard-section-title">Application Summary</h2>
      <div className="application-summary__grid">
        {cards.map((card) => (
          <SummaryCard key={card.title} {...card} />
        ))}
      </div>
    </section>
  );
}

export default ApplicationSummary;
