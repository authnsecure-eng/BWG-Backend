export const AUTH_STORAGE_KEY = 'bwg_auth_session';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

/** Prefixes a backend-relative path (e.g. photoPath) with the API base URL.
 * The mobile app's newer uploads already store a full http(s) URL rather
 * than a backend-relative path, so leave those as-is instead of prefixing
 * them again. */
export function resolveApiUrl(path) {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${BASE_URL}${path}`;
}

export class ApiError extends Error {
  constructor(status, body) {
    const message = body?.message || body?.error || `Request failed with status ${status}`;
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.error = body?.error ?? null;
    this.fieldErrors = body?.fieldErrors ?? null;
  }
}

function readStoredAuth() {
  const raw = sessionStorage.getItem(AUTH_STORAGE_KEY) ?? localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Builds the Authorization header for an authenticated request, or {} if not logged in. */
export function getAuthHeaders() {
  const storedAuth = readStoredAuth();
  if (!storedAuth?.token) return {};
  return { Authorization: `${storedAuth.tokenType ?? 'Bearer'} ${storedAuth.token}` };
}

function clearAuthAndRedirect() {
  const auth = readStoredAuth();
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_STORAGE_KEY);

  const loginPath = auth?.role === 'SURVEY_OFFICER' ? '/officer/login' : '/login';
  if (window.location.pathname !== loginPath) {
    window.location.assign(loginPath);
  }
}

/**
 * Thin fetch wrapper for the PCMC BWG backend. Injects the stored bearer
 * token unless { auth: false } (public auth/otp/onboarding endpoints),
 * JSON-encodes the body unless { isMultipart: true } (raw FormData — the
 * browser must set its own multipart boundary, so Content-Type is left
 * unset), and normalizes non-2xx responses into a thrown ApiError with the
 * backend's { status, error, message, fieldErrors } shape. A 401 clears
 * the stored session and redirects to the appropriate login page.
 */
export async function apiRequest(path, { method = 'GET', body, isMultipart = false, auth = true } = {}) {
  const headers = {};
  let requestBody = body;

  if (!isMultipart && body !== undefined) {
    headers['Content-Type'] = 'application/json';
    requestBody = JSON.stringify(body);
  }

  if (auth) {
    Object.assign(headers, getAuthHeaders());
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: requestBody,
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthAndRedirect();
    }
    throw new ApiError(response.status, data);
  }

  return data;
}
