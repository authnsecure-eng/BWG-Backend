import { apiRequest } from './apiClient';

const BASE = '/api/admin/masters/officers';

function list() {
  return apiRequest(BASE);
}

function create(data) {
  return apiRequest(BASE, { method: 'POST', body: data });
}

function update(id, data) {
  return apiRequest(`${BASE}/${id}`, { method: 'PUT', body: data });
}

function setStatus(id, status) {
  return apiRequest(`${BASE}/${id}/status`, { method: 'PATCH', body: { status } });
}

function remove(id) {
  return apiRequest(`${BASE}/${id}`, { method: 'DELETE' });
}

const officerService = { list, create, update, setStatus, remove };

export default officerService;
