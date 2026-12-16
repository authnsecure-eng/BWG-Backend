import { useEffect, useState } from 'react';
import Sidebar from '../pages/Dashboard/components/Sidebar';
import DashboardHeader from '../pages/Dashboard/components/DashboardHeader';
import authService from '../services/authService';
import useDocumentTitle from '../hooks/useDocumentTitle';
import '../pages/Dashboard/Dashboard.css';

/** Every page renders its own <AdminLayout>, so React Router fully
 * unmounts/remounts it on each navigation (no shared layout route/Outlet).
 * A plain useState(false) would therefore reset the sidebar to closed on
 * every single link click, regardless of screen size or the desktop-only
 * guard in handleSidebarNavigate below. Mirroring the open/closed flag into
 * this module-level variable lets a freshly-mounted AdminLayout pick up
 * where the last one left off instead of always starting closed. */
let sharedSidebarOpen = false;

/** Defaults closed everywhere: on mobile that's the existing off-canvas
 * drawer behavior; on desktop (>=1024px) "closed" is the persistent
 * icon-only rail (see Sidebar.css), which is now the default look rather
 * than something the user has to collapse into. */
function getInitialSidebarState() {
  return sharedSidebarOpen;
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

function AdminLayout({ title, children }) {
  const [isSidebarOpen, setIsSidebarOpenState] = useState(getInitialSidebarState);

  function setIsSidebarOpen(update) {
    setIsSidebarOpenState((current) => {
      const next = typeof update === 'function' ? update(current) : update;
      sharedSidebarOpen = next;
      return next;
    });
  }
  const currentUser = authService.getCurrentUser() ?? { name: 'Admin', role: 'ADMIN' };
  const displayUser = {
    name: currentUser.name,
    role: currentUser.role === 'ADMIN' ? 'Administrator' : currentUser.role,
  };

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
