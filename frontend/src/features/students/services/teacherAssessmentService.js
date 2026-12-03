import { API_BASE_URL } from '../../../config/api.js';

export async function getTeacherAssessments({ signal } = {}) {
  if (!API_BASE_URL) {
    throw new Error('The backend is not connected. Check VITE_API_BASE_URL in .env.');
  }

  const response = await fetch(`${API_BASE_URL}/assessment/getAllAssessments`, { signal });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message ?? 'Could not load the teacher assessments.');
  }
  return Array.isArray(data) ? data : [];
}