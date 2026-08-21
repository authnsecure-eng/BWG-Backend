import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import authService from '../../../services/authService';
import pcmcLogo from '../../../assets/pcmc-logo.webp';
import { TOP_SECTIONS, MASTERS_GROUPS, BOTTOM_SECTIONS } from '../../../config/navigation';
import { LogoutIcon, SearchIcon, CloseIcon, ChevronDownIcon } from '../../../components/Icons';
import './Sidebar.css';

/* Masters groups are collapsible (accordion) - the group containing the
   current route auto-expands on navigation, everything else starts
   collapsed so a 15-item list doesn't force scrolling on every visit. While
   searching, every matching group force-expands so results are never hidden
   behind a collapsed head. The sidebar search box filters items live: a
   group stays visible if its title or any of its items match, and once a
   query is typed, only the matching items are shown (unless the group's own
   title matches, in which case all of its items stay visible). */
function filterSections(sections, query) {
  if (!query) return sections;
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => item.label.toLowerCase().includes(query)),
    }))
    .filter((section) => section.items.length > 0);
}

function filterGroups(groups, query) {
  if (!query) return groups;
  return groups
    .map((group) => {
      const titleMatches = group.title.toLowerCase().includes(query);
      const matchedItems = group.items.filter((item) => item.label.toLowerCase().includes(query));
      if (!titleMatches && matchedItems.length === 0) return null;
      return { ...group, items: titleMatches ? group.items : matchedItems };
    })
    .filter(Boolean);
}

function Sidebar({ isOpen, onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [expandedGroups, setExpandedGroups] = useState(() => {
    const activeGroup = MASTERS_GROUPS.find((group) =>
      group.items.some((item) => item.to === location.pathname),
    );
    return activeGroup ? new Set([activeGroup.key]) : new Set();
  });

  useEffect(() => {
    const activeGroup = MASTERS_GROUPS.find((group) =>
      group.items.some((item) => item.to === location.pathname),
    );
    if (!activeGroup) return;
    setExpandedGroups((current) =>
      current.has(activeGroup.key) ? current : new Set(current).add(activeGroup.key),
    );
  }, [location.pathname]);

  function toggleGroup(key) {
    setExpandedGroups((current) => {
      const next = new Set(current);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  const normalizedQuery = query.trim().toLowerCase();
  const visibleTopSections = useMemo(
    () => filterSections(TOP_SECTIONS, normalizedQuery),
    [normalizedQuery],
  );
  const visibleMastersGroups = useMemo(
    () => filterGroups(MASTERS_GROUPS, normalizedQuery),
    [normalizedQuery],
  );
  const visibleBottomSections = useMemo(
    () => filterSections(BOTTOM_SECTIONS, normalizedQuery),
    [normalizedQuery],
  );
  const hasResults =
    visibleTopSections.length > 0 || visibleMastersGroups.length > 0 || visibleBottomSections.length > 0;

  function handleLogout() {
    authService.logout();
    navigate('/login', { replace: true });
  }

  function renderTopLevelItem({ to, label, icon: Icon }) {
    return (
      <NavLink
        key={to}
        to={to}
        title={label}
        className={({ isActive }) =>
          `sidebar__nav-item${isActive ? ' sidebar__nav-item--active' : ''}`
        }
        onClick={onNavigate}
      >
        <span className="sidebar__nav-icon-chip">
          <Icon className="sidebar__nav-icon" />
        </span>
        <span className="sidebar__nav-item-label">{label}</span>
      </NavLink>
    );
  }

  function renderSubItem({ to, label }) {
    return (
      <NavLink
        key={to}
        to={to}
        title={label}
        className={({ isActive }) =>
          `sidebar__nav-item sidebar__nav-item--sub${isActive ? ' sidebar__nav-item--active' : ''}`
        }
        onClick={onNavigate}
      >
        <span className="sidebar__nav-item-dot" aria-hidden="true" />
        <span className="sidebar__nav-item-label">{label}</span>
      </NavLink>
    );
  }

  return (
    <aside
      className={`sidebar${isOpen ? ' sidebar--open' : ''}`}
      aria-label="Admin navigation"
    >
      <div className="sidebar__brand">
        <img className="sidebar__logo" src={pcmcLogo} alt="PCMC emblem" />
        <div>
          <p className="sidebar__brand-bwg">BWG</p>
          <p className="sidebar__brand-full">BULK WASTE GENERATOR SYSTEM</p>
        </div>
      </div>

      <div className="sidebar__search">
        <SearchIcon className="sidebar__search-icon" />
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search menu..."
          aria-label="Search menu"
        />
        {query && (
          <button
            type="button"
            className="sidebar__search-clear"
            onClick={() => setQuery('')}
            aria-label="Clear search"
          >
            <CloseIcon />
          </button>
        )}
      </div>

      <nav className="sidebar__nav" aria-label="Primary">
        {visibleTopSections.map((section) => (
          <div className="sidebar__section" key={section.label}>
            <p className="sidebar__section-label">{section.label}</p>
            {section.items.map(renderTopLevelItem)}
          </div>
        ))}

        {visibleMastersGroups.length > 0 && (
          <div className="sidebar__section">
            <p className="sidebar__section-label">Masters</p>
            {visibleMastersGroups.map((group) => {
              const hasActive = group.items.some((item) => item.to === location.pathname);
              const isExpanded = Boolean(normalizedQuery) || expandedGroups.has(group.key);
              const GroupIcon = group.icon;
              return (
                <div className="sidebar__group" key={group.key}>
                  <button
                    type="button"
                    className={`sidebar__group-head${hasActive ? ' sidebar__group-head--active' : ''}`}
                    onClick={() => toggleGroup(group.key)}
                    aria-expanded={isExpanded}
                  >
                    <span className="sidebar__group-head-main">
                      <span className="sidebar__nav-icon-chip">
                        <GroupIcon className="sidebar__nav-icon" />
                      </span>
                      <span>{group.title}</span>
                    </span>
                    <ChevronDownIcon
                      className={`sidebar__group-chevron${isExpanded ? ' sidebar__group-chevron--open' : ''}`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="sidebar__group-items">{group.items.map(renderSubItem)}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {visibleBottomSections.map((section) => (
          <div className="sidebar__section" key={section.label}>
            <p className="sidebar__section-label">{section.label}</p>
            {section.items.map(renderTopLevelItem)}
          </div>
        ))}

        {!hasResults && <p className="sidebar__empty">No matching menu items.</p>}
      </nav>

      <div className="sidebar__footer">
        <button
          type="button"
          className="sidebar__logout"
          title="Logout"
          onClick={handleLogout}
        >
          <LogoutIcon className="sidebar__logout-icon" />
          <span>Logout</span>
        </button>
        <p className="sidebar__copyright">© 2025 PCMC. All rights reserved.</p>
      </div>
    </aside>
  );
}

export default Sidebar;
