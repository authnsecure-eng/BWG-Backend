import { apiRequest } from './apiClient';

/** Factory for the 10 flat name+status lookup masters (Zone, Department, ...). */
export function createSimpleMasterService(basePath) {
  return {
    list: () => apiRequest(basePath),
    get: (id) => apiRequest(`${basePath}/${id}`),
    create: (name) => apiRequest(basePath, { method: 'POST', body: { name } }),
    update: (id, name) => apiRequest(`${basePath}/${id}`, { method: 'PUT', body: { name } }),
    setStatus: (id, status) => apiRequest(`${basePath}/${id}/status`, { method: 'PATCH', body: { status } }),
    remove: (id) => apiRequest(`${basePath}/${id}`, { method: 'DELETE' }),
  };
}

/** Factory for cascading masters that belong to a parent master (Administrative
 *  Ward -> Zone, Electoral Ward -> Administrative Ward, Beat -> Electoral
 *  Ward, BWG Sub-Category -> BWG Category). */
export function createChildMasterService(basePath) {
  return {
    list: (parentId) => apiRequest(`${basePath}${parentId ? `?parentId=${parentId}` : ''}`),
    get: (id) => apiRequest(`${basePath}/${id}`),
    create: (parentId, name) => apiRequest(basePath, { method: 'POST', body: { parentId, name } }),
    update: (id, parentId, name) => apiRequest(`${basePath}/${id}`, { method: 'PUT', body: { parentId, name } }),
    setStatus: (id, status) => apiRequest(`${basePath}/${id}/status`, { method: 'PATCH', body: { status } }),
    remove: (id) => apiRequest(`${basePath}/${id}`, { method: 'DELETE' }),
  };
}

export const roleMasterService = createSimpleMasterService('/api/admin/masters/roles');
export const zoneService = createSimpleMasterService('/api/admin/masters/zones');
export const departmentService = createSimpleMasterService('/api/admin/masters/departments');
export const designationService = createSimpleMasterService('/api/admin/masters/designations');
export const bwgCategoryService = createSimpleMasterService('/api/admin/masters/bwg-categories');
export const propertyTypeService = createSimpleMasterService('/api/admin/masters/property-types');
export const ownershipTypeService = createSimpleMasterService('/api/admin/masters/ownership-types');
export const unitTypeService = createSimpleMasterService('/api/admin/masters/unit-types');
export const wasteTypeService = createSimpleMasterService('/api/admin/masters/waste-types');
export const processingInfrastructureTypeService = createSimpleMasterService(
  '/api/admin/masters/processing-infrastructure-types',
);

export const administrativeWardService = createChildMasterService('/api/admin/masters/administrative-wards');
export const electoralWardService = createChildMasterService('/api/admin/masters/electoral-wards');
export const beatService = createChildMasterService('/api/admin/masters/beats');
export const bwgSubCategoryService = createChildMasterService('/api/admin/masters/bwg-sub-categories');
