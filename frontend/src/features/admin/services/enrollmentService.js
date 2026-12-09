import { API_BASE_URL } from '../../../config/api.js';

async function request(path, { method = 'GET', body, signal } = {}) {
  if (!API_BASE_URL) {
    throw new Error('The backend is not connected. Check VITE_API_BASE_URL in .env.');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    signal,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message ?? data.error ?? 'Something went wrong.');
  }
  return data;
}

export const getTeacherSubjects = (options) => request('/admin/getTeacherSubjects', options);

export const saveTeacherSubjects = (userId, subjects) =>
  request(`/admin/putTeacherSubjects/${userId}`, { method: 'PUT', body: { subjects } });

export const getEnrollments = (options) => request('/admin/getEnrollments', options);

export const createEnrollment = (body) =>
  request('/admin/postEnrollment', { method: 'POST', body });

export const deleteEnrollment = (id) =>
  request(`/admin/deleteEnrollment/${id}`, { method: 'DELETE' });