import {
  DashboardIcon,
  UsersIcon,
  ReportsIcon,
  SettingsIcon,
  ShieldCheckIcon,
  MapPinIcon,
  BuildingIcon,
  IdCardIcon,
  DocumentIcon,
} from '../components/Icons';

/**
 * Single source of truth for the admin sidebar structure and for the page
 * breadcrumbs shown under the header title. Mirrors the prototype's own
 * NAV / MASTER_GROUP_TITLE data so the sidebar (Sidebar.jsx) and the
 * breadcrumb (AdminLayout.jsx) can never drift out of sync with each other -
 * both are derived from these same arrays instead of hand-duplicating the
 * label/route list in two places.
 */
export const TOP_SECTIONS = [
  {
    label: 'Main',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: DashboardIcon }],
  },
  {
    label: 'Role',
    items: [{ to: '/masters/roles', label: 'Role Master', icon: ShieldCheckIcon }],
  },
  {
    label: 'Operations',
    items: [{ to: '/reports', label: 'Reports', icon: ReportsIcon }],
  },
];

export const MASTERS_GROUPS = [
  {
    key: 'location',
    title: 'Location / Jurisdiction Masters',
    icon: MapPinIcon,
    items: [
      { to: '/masters/zones', label: 'Zone Master', icon: MapPinIcon },
      { to: '/masters/administrative-wards', label: 'Administrative Ward Master', icon: MapPinIcon },
      { to: '/masters/electoral-wards', label: 'Electoral Ward Master', icon: MapPinIcon },
      { to: '/masters/beats', label: 'Beat Master', icon: MapPinIcon },
    ],
  },
  {
    key: 'organizational',
    title: 'Organizational / User Masters',
    icon: IdCardIcon,
    items: [
      { to: '/users-agencies', label: 'Users & Agencies', icon: UsersIcon },
      { to: '/masters/departments', label: 'Department Master', icon: BuildingIcon },
      { to: '/masters/designations', label: 'Designation Master', icon: IdCardIcon },
      { to: '/masters/officers', label: 'Officer Master', icon: UsersIcon },
      { to: '/masters/electoral-ward-user-mapping', label: 'Electoral Ward wise User Mapping', icon: UsersIcon },
    ],
  },
  {
    key: 'classification',
    title: 'BWG Classification Masters',
    icon: DocumentIcon,
    items: [
      { to: '/masters/bwg-categories', label: 'BWG Category Master', icon: DocumentIcon },
      { to: '/masters/bwg-sub-categories', label: 'BWG Sub-Category Master', icon: DocumentIcon },
      { to: '/masters/property-types', label: 'Property Type Master', icon: DocumentIcon },
      { to: '/masters/ownership-types', label: 'Ownership Type Master', icon: DocumentIcon },
      { to: '/masters/unit-types', label: 'Unit Type Master', icon: DocumentIcon },
    ],
  },
  {
    key: 'infrastructure',
    title: 'Waste & Infrastructure Masters',
    icon: BuildingIcon,
    items: [
      { to: '/masters/waste-types', label: 'Waste Type Master', icon: BuildingIcon },
      { to: '/masters/processing-infrastructure-types', label: 'Processing Infrastructure Type Master', icon: BuildingIcon },
    ],
  },
];

export const BOTTOM_SECTIONS = [
  {
    label: 'Account',
    items: [{ to: '/settings', label: 'Settings', icon: SettingsIcon }],
  },
];

/* pathname -> "Section / Sub-section / Page" breadcrumb string, built once
   from the arrays above (see getBreadcrumb below). */
const BREADCRUMB_BY_PATH = new Map();

TOP_SECTIONS.forEach((section) => {
  section.items.forEach((item) => {
    BREADCRUMB_BY_PATH.set(item.to, `${section.label} / ${item.label}`);
  });
});

MASTERS_GROUPS.forEach((group) => {
  group.items.forEach((item) => {
    BREADCRUMB_BY_PATH.set(item.to, `Masters / ${group.title} / ${item.label}`);
  });
});

BOTTOM_SECTIONS.forEach((section) => {
  section.items.forEach((item) => {
    BREADCRUMB_BY_PATH.set(item.to, `${section.label} / ${item.label}`);
  });
});

/**
 * Breadcrumb text for the given route, e.g. "Masters / Location /
 * Jurisdiction Masters / Zone Master" - matches the prototype's own
 * `pageBreadcrumb` behaviour. Falls back to `fallbackTitle` (or an empty
 * string) for routes that aren't part of the sidebar (e.g. /login).
 */
export function getBreadcrumb(pathname, fallbackTitle = '') {
  return BREADCRUMB_BY_PATH.get(pathname) || fallbackTitle;
}
