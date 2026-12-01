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

// GET /api/materiallog/getLogsByUser/{userId}  -> materials this student marked as reviewed
export async function getMaterialLogs(userId, { signal } = {}) {
  const data = await request(`/materiallog/getLogsByUser/${userId}`, { signal });
  if (!Array.isArray(data)) {
    throw new Error('The backend returned an invalid review list.');
  }
  return data;
}

// POST /api/materiallog/markReviewed
export function markMaterialReviewed({ userId, materialId }) {
  return request('/materiallog/markReviewed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, materialId }),
  });
}
