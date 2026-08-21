import { apiRequest } from './apiClient';

function getProfile() {
  return apiRequest('/api/admin/profile');
}

function updateProfile({ fullName, email, mobileNo }) {
  return apiRequest('/api/admin/profile', { method: 'PUT', body: { fullName, email, mobileNo } });
}

function changePassword({ currentPassword, newPassword }) {
  return apiRequest('/api/admin/profile/password', { method: 'PUT', body: { currentPassword, newPassword } });
}

function uploadPhoto(file) {
  const formData = new FormData();
  formData.append('photo', file);
  return apiRequest('/api/admin/profile/photo', { method: 'POST', body: formData, isMultipart: true });
}

const adminService = { getProfile, updateProfile, changePassword, uploadPhoto };

export default adminService;
