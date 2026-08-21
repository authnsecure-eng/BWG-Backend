import { apiRequest, ApiError, getAuthHeaders } from './apiClient';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

function toQueryString(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, value);
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

function list(params) {
  return apiRequest(`/api/admin/reports/surveys${toQueryString(params)}`);
}

function getById(id) {
  return apiRequest(`/api/admin/reports/surveys/${id}`);
}

function updateStatus(id, status) {
  return apiRequest(`/api/admin/reports/surveys/${id}/status`, { method: 'PUT', body: { status } });
}

function extractFilename(contentDisposition, fallback) {
  const match = contentDisposition?.match(/filename="?([^"]+)"?/);
  return match ? match[1] : fallback;
}

/**
 * Downloads the filtered survey report as an .xlsx file. Can't use apiRequest
 * here since it unconditionally parses the response body as JSON, which
 * would corrupt the binary spreadsheet.
 */
async function exportExcel(params) {
  const response = await fetch(`${BASE_URL}/api/admin/reports/surveys/export${toQueryString(params)}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }
    throw new ApiError(response.status, data);
  }

  const blob = await response.blob();
  const filename = extractFilename(
    response.headers.get('Content-Disposition'),
    `bwg-survey-report-${new Date().toISOString().slice(0, 10)}.xlsx`,
  );
  return { blob, filename };
}

const reportService = { list, getById, updateStatus, exportExcel };

export default reportService;
