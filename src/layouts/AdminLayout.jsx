import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '../pages/Dashboard/components/Sidebar';
import DashboardHeader from '../pages/Dashboard/components/DashboardHeader';
import authService from '../services/authService';
import { getBreadcrumb } from '../config/navigation';
import useDocumentTitle from '../hooks/useDocumentTitle';
import '../pages/Dashboard/Dashboard.css';

function getInitialSidebarState() {
  if (typeof window === 'undefined') {
    return true;
  }
  return window.matchMedia('(min-width: 1024px)').matches;
}

/** Below 1024px the sidebar is an overlay drawer, so picking a menu item
 * should dismiss it. At/above 1024px it's a persistent rail - closing it
 * there only collapses it to icons, which reads as the sidebar "shutting"
 * on every click, so leave it open. */
function handleSidebarNavigate(setIsSidebarOpen) {
  if (!window.matchMedia('(min-width: 1024px)').matches) {
    setIsSidebarOpen(false);
  }
}

/**
 * `breadcrumb` is optional - most pages don't need to pass it, since it's
 * derived from the current route via the shared navigation.js config (the
 * same source of truth the sidebar uses). Pass it explicitly only for a
 * route that isn't part of the sidebar / needs a custom breadcrumb.
 */
function AdminLayout({ title, breadcrumb, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(getInitialSidebarState);
  const location = useLocation();
  const currentUser = authService.getCurrentUser() ?? { name: 'Admin', role: 'ADMIN' };
  const displayUser = {
    name: currentUser.name,
    role: currentUser.role === 'ADMIN' ? 'Administrator' : currentUser.role,
  };
  const resolvedBreadcrumb = breadcrumb ?? getBreadcrumb(location.pathname, title);

  useDocumentTitle(title);

  useEffect(() => {
    if (!isSidebarOpen || window.matchMedia('(min-width: 1024px)').matches) return;
    function handleEscape(event) {
      if (event.key === 'Escape') setIsSidebarOpen(false);
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isSidebarOpen]);

  return (
    <div className={`dashboard${isSidebarOpen ? ' dashboard--sidebar-open' : ''}`}>
      <Sidebar isOpen={isSidebarOpen} onNavigate={() => handleSidebarNavigate(setIsSidebarOpen)} />

      {isSidebarOpen && (
        <button
          type="button"
          className="dashboard__scrim"
          aria-label="Close sidebar"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className="dashboard__main-column">
        <DashboardHeader
          title={title}
          breadcrumb={resolvedBreadcrumb}
          user={displayUser}
          onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
          isSidebarOpen={isSidebarOpen}
        />

        <main className="dashboard__content">{children}</main>
      </div>
    </div>
  );
}

export default AdminLayout;
