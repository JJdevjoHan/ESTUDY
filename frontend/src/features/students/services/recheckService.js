import { API_BASE_URL } from '../../../config/api.js';

async function request(path, options) {
  if (!API_BASE_URL) {
    throw new Error('The backend is not connected. Check VITE_API_BASE_URL in .env.');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message ?? data.error ?? 'Something went wrong. Please try again.');
  }
  return data;
}

// GET /api/recheck/getStudentRechecks/{studentId}  (newest first)
export async function getStudentRechecks(studentId, { signal } = {}) {
  const data = await request(`/recheck/getStudentRechecks/${studentId}`, { signal });
  if (!Array.isArray(data)) {
    throw new Error('The backend returned an invalid recheck list.');
  }
  return data;
}

// POST /api/recheck/postNewRecheck
export function createRecheckRequest({ studentId, attemptId, reason, questions }) {
  return request('/recheck/postNewRecheck', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentId, attemptId, reason, questions }),
  });
}
