import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import StatusBadge from '../../components/StatusBadge';
import { LogoutIcon } from '../../components/Icons';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import pcmcLogo from '../../assets/pcmc-logo.webp';
import './OfficerDashboard.css';

function OfficerDashboard() {
  useDocumentTitle('Officer Dashboard');
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  function handleLogout() {
    authService.logout();
    navigate('/officer/login', { replace: true });
  }

  return (
    <div className="officer-dashboard">
      <header className="officer-dashboard__header">
        <div className="officer-dashboard__brand">
          <img src={pcmcLogo} alt="PCMC emblem" />
          <span className="officer-dashboard__brand-text">BWG Survey Officer</span>
        </div>
        <button type="button" className="officer-dashboard__logout" onClick={handleLogout}>
          <LogoutIcon />
          <span>Logout</span>
        </button>
      </header>

      <main className="officer-dashboard__main">
        <div className="officer-dashboard__card">
          <span className="officer-dashboard__avatar" aria-hidden="true">
            {user?.name ? user.name.charAt(0) : '?'}
          </span>
          <p className="officer-dashboard__name">{user?.name ?? 'Survey Officer'}</p>
          <div className="officer-dashboard__role">
            <StatusBadge status="Survey Officer" variant="blue" />
          </div>

          {/*
            TODO: once a self-profile endpoint exists for officers (e.g.
            GET /api/officer/me), fetch and show agency name, photo
            (photoPath), and mobile/Aadhaar verification badges here.
            Today an officer's own token can't reach GET
            /api/admin/users/{id} (admin-only), and the login response
            only carries { id, name, role }.
          */}
          <p className="officer-dashboard__note">
            Your agency, photo, and verification status will appear here once
            they&apos;re available from your account.
          </p>
        </div>
      </main>
    </div>
  );
}

export default OfficerDashboard;
