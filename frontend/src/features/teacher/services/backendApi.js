import { API_BASE_URL } from '../../../config/api.js';

// One small helper for the teacher pages that talk to the Spring Boot backend.
// It returns the JSON, or null when the server sends no body (delete).
// On a problem it throws an Error with a message the page can show.
export async function request(path, { method = 'GET', body } = {}) {
  if (!API_BASE_URL) {
    throw new Error('The backend is not connected. Set VITE_API_BASE_URL to your API URL.');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'Something went wrong. Please try again.');
  }
  return data;
}