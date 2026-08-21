import { Link } from 'react-router-dom';
import authService from '../../services/authService';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import './NotFound.css';

function homePath() {
  if (!authService.isAuthenticated()) {
    return '/login';
  }
  return authService.getRole() === 'SURVEY_OFFICER' ? '/officer/dashboard' : '/dashboard';
}

function NotFound() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="not-found">
      <div className="not-found__card">
        <p className="not-found__code">404</p>
        <h1 className="not-found__title">Page Not Found</h1>
        <p className="not-found__message">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <Link className="not-found__link" to={homePath()}>
          Back to safety
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
