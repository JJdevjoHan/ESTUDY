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

export async function getAssessmentToTake(assessmentId, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/assessment/getAssessmentToTake/${assessmentId}`, { signal });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message ?? 'Could not open this assessment.');
  }
  return data;
}

export async function submitAssessment(assessmentId, userId, answers) {
  const response = await fetch(`${API_BASE_URL}/assessment/submitAssessment/${assessmentId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, answers }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message ?? 'Could not send your answers.');
  }
  return data;
}