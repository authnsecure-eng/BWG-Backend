// Color mappings for the Dashboard's category/zone donut charts. Keys must
// match the real category/zone values stored in bwg_survey (see
// Reports.jsx's ZONES/CATEGORIES constants) - not display-only labels.

export const CATEGORY_COLORS = {
  Industrial: 'var(--color-chart-blue)',
  Commercial: 'var(--color-chart-green)',
  Institutional: 'var(--color-chart-orange)',
};

export const ZONE_COLORS = {
  'Zone A': 'var(--color-chart-blue)',
  'Zone B': 'var(--color-chart-green)',
  'Zone C': 'var(--color-chart-orange)',
  'Zone D': 'var(--color-chart-purple)',
};
