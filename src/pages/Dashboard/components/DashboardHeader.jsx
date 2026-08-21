import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../../services/authService';
import { MenuIcon, ChevronDownIcon, LogoutIcon, BellIcon } from '../../../components/Icons';
import './DashboardHeader.css';

function DashboardHeader({ title, breadcrumb, user, onToggleSidebar, isSidebarOpen }) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  function handleLogout() {
    authService.logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="dashboard-header">
      <div className="dashboard-header__left">
        <button
          type="button"
          className="dashboard-header__menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar navigation"
          aria-expanded={isSidebarOpen}
        >
          <MenuIcon />
        </button>
        <div className="dashboard-header__title-group">
          <h1 className="dashboard-header__title">{title}</h1>
          {breadcrumb && <p className="dashboard-header__breadcrumb">{breadcrumb}</p>}
        </div>
      </div>

      <div className="dashboard-header__right">
        <button type="button" className="dashboard-header__bell" aria-label="Notifications">
          <BellIcon />
          <span className="dashboard-header__bell-dot" aria-hidden="true" />
        </button>

        <div className="dashboard-header__profile" ref={menuRef}>
          <button
            type="button"
            className="dashboard-header__profile-btn"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
          >
            <span className="dashboard-header__avatar" aria-hidden="true">
              {user.name?.charAt(0) ?? '?'}
            </span>
            <span className="dashboard-header__profile-text">
              <span className="dashboard-header__profile-name">{user.name}</span>
              <span className="dashboard-header__profile-role">{user.role}</span>
            </span>
            <ChevronDownIcon className="dashboard-header__chevron" />
          </button>

          {isMenuOpen && (
            <div className="dashboard-header__menu" role="menu">
              <button
                type="button"
                role="menuitem"
                className="dashboard-header__menu-item"
                onClick={handleLogout}
              >
                <LogoutIcon className="dashboard-header__menu-icon" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;
