import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../../services/authService';
import { MenuIcon, LogoutIcon } from '../../../components/Icons';
import pcmcLogo from '../../../assets/pcmc-logo.webp';
import './DashboardHeader.css';

function DashboardHeader({ user, onToggleSidebar, isSidebarOpen }) {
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
        <img className="dashboard-header__logo" src={pcmcLogo} alt="PCMC emblem" />
      </div>

      <div className="dashboard-header__brand">
        <p className="dashboard-header__brand-bwg">BWG</p>
        <p className="dashboard-header__brand-full">BULK WASTE GENERATOR SYSTEM</p>
      </div>

      <div className="dashboard-header__right">
        <div className="dashboard-header__profile" ref={menuRef}>
          <button
            type="button"
            className="dashboard-header__profile-btn"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            aria-label={`${user.name}, ${user.role}`}
          >
            <span className="dashboard-header__avatar" aria-hidden="true">
              {user.name?.charAt(0) ?? '?'}
            </span>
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
