import { apiRequest } from './apiClient';

function toQueryString(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, value);
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

function getSummary(params) {
  return apiRequest(`/api/admin/dashboard/summary${toQueryString(params)}`);
}

const dashboardService = { getSummary };

export default dashboardService;
