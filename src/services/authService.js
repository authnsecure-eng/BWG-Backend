import { apiRequest, AUTH_STORAGE_KEY } from './apiClient';

function persistAuth(payload, rememberMe) {
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...payload, issuedAt: Date.now() }));
}

function readAuth() {
  const raw = sessionStorage.getItem(AUTH_STORAGE_KEY) ?? localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function loginAdmin(username, password, { rememberMe = false } = {}) {
  const result = await apiRequest('/api/auth/admin/login', {
    method: 'POST',
    auth: false,
    body: { username, password },
  });
  persistAuth(result, rememberMe);
  return result;
}

async function loginOfficer(mobileNo, password, { rememberMe = false } = {}) {
  const result = await apiRequest('/api/auth/user/login', {
    method: 'POST',
    auth: false,
    body: { mobileNo, password },
  });
  persistAuth(result, rememberMe);
  return result;
}

function sendAdminForgotPasswordOtp(fullName, email, mobileNo) {
  return apiRequest('/api/auth/admin/forgot-password/send-otp', {
    method: 'POST',
    auth: false,
    body: { fullName, email, mobileNo },
  });
}

function resendAdminForgotPasswordOtp(mobileNo) {
  return apiRequest('/api/auth/admin/forgot-password/resend-otp', {
    method: 'POST',
    auth: false,
    body: { mobileNo },
  });
}

function resetAdminPassword(mobileNo, otp, newPassword, confirmPassword) {
  return apiRequest('/api/auth/admin/forgot-password/reset', {
    method: 'POST',
    auth: false,
    body: { mobileNo, otp, newPassword, confirmPassword },
  });
}

function sendOfficerForgotPasswordOtp(fullName, email, mobileNo) {
  return apiRequest('/api/auth/user/forgot-password/send-otp', {
    method: 'POST',
    auth: false,
    body: { fullName, email, mobileNo },
  });
}

function resendOfficerForgotPasswordOtp(mobileNo) {
  return apiRequest('/api/auth/user/forgot-password/resend-otp', {
    method: 'POST',
    auth: false,
    body: { mobileNo },
  });
}

function resetOfficerPassword(mobileNo, otp, newPassword, confirmPassword) {
  return apiRequest('/api/auth/user/forgot-password/reset', {
    method: 'POST',
    auth: false,
    body: { mobileNo, otp, newPassword, confirmPassword },
  });
}

function logout() {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

function isAuthenticated() {
  const auth = readAuth();
  if (!auth?.token) return false;

  const expiresInMinutes = auth.expiresInMinutes ?? 60;
  const expiresAt = (auth.issuedAt ?? 0) + expiresInMinutes * 60_000;
  if (Date.now() >= expiresAt) {
    logout();
    return false;
  }
  return true;
}

function getToken() {
  return readAuth()?.token ?? null;
}

function getRole() {
  return readAuth()?.role ?? null;
}

function getCurrentUser() {
  const auth = readAuth();
  if (!auth) return null;
  const { id, name, role } = auth;
  return { id, name, role };
}

const authService = {
  loginAdmin,
  loginOfficer,
  sendAdminForgotPasswordOtp,
  resendAdminForgotPasswordOtp,
  resetAdminPassword,
  sendOfficerForgotPasswordOtp,
  resendOfficerForgotPasswordOtp,
  resetOfficerPassword,
  logout,
  isAuthenticated,
  getToken,
  getRole,
  getCurrentUser,
};

export default authService;
