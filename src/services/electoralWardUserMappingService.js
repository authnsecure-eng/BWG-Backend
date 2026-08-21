import { apiRequest } from './apiClient';

const BASE = '/api/admin/masters/electoral-ward-user-mappings';

function list(electoralWardId) {
  return apiRequest(`${BASE}${electoralWardId ? `?electoralWardId=${electoralWardId}` : ''}`);
}

function create(electoralWardId, appUserId) {
  return apiRequest(BASE, { method: 'POST', body: { electoralWardId, appUserId } });
}

function remove(id) {
  return apiRequest(`${BASE}/${id}`, { method: 'DELETE' });
}

const electoralWardUserMappingService = { list, create, remove };

export default electoralWardUserMappingService;
