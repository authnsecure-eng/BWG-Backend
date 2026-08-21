import { Navigate } from 'react-router-dom';
import authService from '../services/authService';

function ProtectedRoute({ children, role }) {
  if (!authService.isAuthenticated()) {
    const loginPath = role === 'SURVEY_OFFICER' ? '/officer/login' : '/login';
    return <Navigate to={loginPath} replace />;
  }

  if (role && authService.getRole() !== role) {
    const home = authService.getRole() === 'SURVEY_OFFICER' ? '/officer/dashboard' : '/dashboard';
    return <Navigate to={home} replace />;
  }

  return children;
}

export default ProtectedRoute;
