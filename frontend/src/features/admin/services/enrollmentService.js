import { API_BASE_URL } from '../../../config/api.js';

async function request(path, { method = 'GET', body, signal } = {}) {
  if (!API_BASE_URL) {
    throw new Error('The backend is not connected. Check VITE_API_BASE_URL in .env.');
  }
  //if wala na set ang API_BASE_URL, i throw niya ang error message nga "The backend is not connected. Check VITE_API_BASE_URL in .env."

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
} //ang request function kay mag fetch sa backend gamit ang API_BASE_URL + path, ug i return niya ang data nga gikan sa backend

export const getTeacherSubjects = (options) => request('/admin/getTeacherSubjects', options);
//ang getTeacherSubjects function kay mag fetch sa subjects nga gi assign sa teacher gikan sa backend
export const saveTeacherSubjects = (userId, subjects) =>
  request(`/admin/putTeacherSubjects/${userId}`, { method: 'PUT', body: { subjects } });
//ang saveTeacherSubjects function kay mag save sa subjects nga gi assign sa teacher ngadto sa backend gamit ang PUT request
export const getEnrollments = (options) => request('/admin/getEnrollments', options);
//ang getEnrollments function kay mag fetch sa enrollments gikan sa backend
export const createEnrollment = (body) =>
  request('/admin/postEnrollment', { method: 'POST', body });
//ang createEnrollment function kay mag create sa enrollment ngadto sa backend gamit ang POST request
export const deleteEnrollment = (id) =>
  request(`/admin/deleteEnrollment/${id}`, { method: 'DELETE' });
//ang deleteEnrollment function kay mag delete sa enrollment gikan sa backend gamit ang DELETE request