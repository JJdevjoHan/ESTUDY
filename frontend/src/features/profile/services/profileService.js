import { getCurrentUser, saveUser } from '../../auth/services/authService.js';
import { API_BASE_URL } from '../../../config/api.js';

async function request(path, method, body) {
  if (!API_BASE_URL) {
    throw new Error('The backend is not connected. Check VITE_API_BASE_URL in .env.');
  }
  //if wala na set ang API_BASE_URL, i throw niya ang error message nga "The backend is not connected. Check VITE_API_BASE_URL in .env."

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  //ang response mo fetch sa api base url + path

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message ?? 'Something went wrong. Please try again.');
  }
  //if ang response kay dili ok, i throw niya ang error message nga gikan sa backend or default message
  return data;
}

function currentUserId() {
  const userId = getCurrentUser()?.userId;
  if (!userId) {
    throw new Error('Please log out and log in again.');
  }
  //if dili mao ang userId nga gi return sa getCurrentUser
  //i throw niya ang error messagge
  return userId;
}

//GET /api/user/getProfile/{id}, PUT /putProfile/{id}, PUT /changePassword/{id}
export const getProfile = () => request(`/user/getProfile/${currentUserId()}`, 'GET');
export const getStudentRecord = () => request(`/student/getStudentByUser/${currentUserId()}`, 'GET');
//ikuha ang profile sa user gikan sa backend gamit ang GET request
//student record
export async function updateProfile(values) {
  const profile = await request(`/user/putProfile/${currentUserId()}`, 'PUT', values);
//PUT request for updating the User Prfoile
  //sync ang session 
  const current = getCurrentUser();
  saveUser({
    ...current,
    fullName: `${profile.firstName} ${profile.lastName}`.trim(),
    email: profile.email,
    year: profile.yearLevel ?? current.year,
  });

  return profile;
}

export const changePassword = ({ currentPassword, newPassword }) =>
  request(`/user/changePassword/${currentUserId()}`, 'PUT', { currentPassword, newPassword });
//if i change ang passwird, ky isend sa backend ang current password ug ang new
//i check sa backend kung sakto ba ang current, i validate niya ang pass
//if sakto, i update dayun niya gamit atong new password ang database.