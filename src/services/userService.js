import { apiRequest } from './apiClient';

function list(agencyId) {
  const query = agencyId ? `?agencyId=${encodeURIComponent(agencyId)}` : '';
  return apiRequest(`/api/admin/users${query}`);
}

function get(id) {
  return apiRequest(`/api/admin/users/${id}`);
}

function create(formData) {
  return apiRequest('/api/admin/users', { method: 'POST', body: formData, isMultipart: true });
}

function update(id, data) {
  return apiRequest(`/api/admin/users/${id}`, { method: 'PUT', body: data });
}

function setStatus(id, status) {
  return apiRequest(`/api/admin/users/${id}/status`, { method: 'PATCH', body: { status } });
}

function uploadPhoto(id, file) {
  const formData = new FormData();
  formData.append('photo', file);
  return apiRequest(`/api/admin/users/${id}/photo`, { method: 'POST', body: formData, isMultipart: true });
}

function remove(id) {
  return apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' });
}

const userService = { list, get, create, update, setStatus, uploadPhoto, remove };

export default userService;
