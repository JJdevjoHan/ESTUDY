import { API_BASE_URL } from '../../../config/api.js';

async function get(path, signal) {
  if (!API_BASE_URL) {
    throw new Error('The backend is not connected. Check VITE_API_BASE_URL in .env.');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { signal });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message ?? data.error ?? 'Could not load admin data.');
  }
  return data;
}

// GET /api/admin/getDashboard
export async function getAdminDashboard({ signal } = {}) {
  const data = await get('/admin/getDashboard', signal);
  if (!data?.totals || !Array.isArray(data.recentAttempts)) {
    throw new Error('The backend returned an invalid admin dashboard.');
  }
  return data;
}

// GET /api/admin/getUsers
export async function getAdminUsers({ signal } = {}) {
  const data = await get('/admin/getUsers', signal);
  if (!Array.isArray(data)) {
    throw new Error('The backend returned an invalid user list.');
  }
  return data;
}
