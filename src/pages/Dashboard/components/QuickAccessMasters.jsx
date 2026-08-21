import { Link } from 'react-router-dom';
import { MapPinIcon, UsersIcon, DocumentIcon, BuildingIcon } from '../../../components/Icons';

// Prototype's "Quick Access" shortcuts (Zone/Beat/User/Agency/BWG Category/
// Waste Type Master) mapped onto this app's real routes - "User Master" and
// the standalone "Agency Master" from the prototype don't exist as separate
// pages here, so they're swapped for the closest real equivalents (Officer
// Master and the Users & Agencies page).
const QUICK_LINKS = [
  { to: '/masters/zones', label: 'Zone Master', group: 'Location / Jurisdiction Masters', icon: MapPinIcon },
  { to: '/masters/beats', label: 'Beat Master', group: 'Location / Jurisdiction Masters', icon: MapPinIcon },
  { to: '/masters/officers', label: 'Officer Master', group: 'Organizational / User Masters', icon: UsersIcon },
  { to: '/users-agencies', label: 'Users & Agencies', group: 'Operations', icon: UsersIcon },
  { to: '/masters/bwg-categories', label: 'BWG Category Master', group: 'BWG Classification Masters', icon: DocumentIcon },
  { to: '/masters/waste-types', label: 'Waste Type Master', group: 'Waste & Infrastructure Masters', icon: BuildingIcon },
];

function QuickAccessMasters() {
  return (
    <section aria-label="Quick access to masters">
      <h2 className="dashboard-section-title">Quick Access — Masters</h2>
      <div className="dashboard__quick-grid">
        {QUICK_LINKS.map(({ to, label, group, icon: Icon }) => (
          <Link to={to} key={to} className="dashboard__quick-card panel">
            <span className="dashboard__quick-icon">
              <Icon />
            </span>
            <p className="dashboard__quick-label">{label}</p>
            <p className="dashboard__quick-group">{group}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default QuickAccessMasters;
