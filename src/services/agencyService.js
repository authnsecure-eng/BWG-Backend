import { apiRequest } from './apiClient';

function list() {
  return apiRequest('/api/admin/agencies');
}

function get(id) {
  return apiRequest(`/api/admin/agencies/${id}`);
}

function create(data) {
  return apiRequest('/api/admin/agencies', { method: 'POST', body: data });
}

function update(id, data) {
  return apiRequest(`/api/admin/agencies/${id}`, { method: 'PUT', body: data });
}

function setStatus(id, status) {
  return apiRequest(`/api/admin/agencies/${id}/status`, { method: 'PATCH', body: { status } });
}

function remove(id) {
  return apiRequest(`/api/admin/agencies/${id}`, { method: 'DELETE' });
}

const agencyService = { list, get, create, update, setStatus, remove };

export default agencyService;
