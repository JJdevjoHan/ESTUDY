import { getCurrentUser, saveUser } from '../../auth/services/authService.js';
import { API_BASE_URL } from '../../../config/api.js';

//fallback or deafault value if walay pilion
export const DIAGNOSTIC_SUBJECT = 'Java Programming';
export const DIAGNOSTIC_MINUTES = 20;
export const QUESTION_COUNT = 9;

function requireApiUrl() {
  if (!API_BASE_URL) {
    throw new Error('The backend is not connected. Set VITE_API_BASE_URL to your API URL.');
  }
  //ang requireApiUrl function mag check kung ang API_BASE_URL variable kay na set ba or wala
}

async function readResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message ?? data.error ?? fallbackMessage);
  }
  return data;
  //what is parse? i convert ang string to object or react element para maka sabot ang browser and render
  //ang readResponse ky if dili ok ang respomse, ky i throw niya ang error message nga gikan sa backend or fallback message nga gi pass sa function
}

export async function getQuestions(subject = DIAGNOSTIC_SUBJECT) {
  requireApiUrl();
  const response = await fetch(
    `${API_BASE_URL}/question/getQuestionsBySubject/${encodeURIComponent(subject)}`
  );
  const questions = await readResponse(response, 'Could not load the test. Refresh to try again.');
  if (!Array.isArray(questions)) {
    throw new Error('The backend returned an invalid question list.');
  }
  return questions;
  //ang getQuestions (GET - kuhaon) function mag fetch sa questions gikan sa backend
}

export async function submitDiagnostic(answers, subject = DIAGNOSTIC_SUBJECT) {
  requireApiUrl();
  const user = getCurrentUser();
  if (!user?.userId) {
    throw new Error('Your session is missing its account ID. Log in again before submitting.');
  }
  //ang submitDiagnostic (POST - create) function mag submit sa answers sa backend

  const response = await fetch(`${API_BASE_URL}/attempt/postNewAttempt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: user.userId, subject, answers }),
  });
  const result = await readResponse(response, 'Could not submit your test. Try again.');

  saveUser({ ...user, hasCompletedDiagnostic: true });
  return result;
  //ang submitDiagnostic function mag save sa user data ug i update ang hasCompletedDiagnostic flag
}

export async function getMaterialsForTopics(topics) {
  requireApiUrl();
  const params = new URLSearchParams();
  topics.forEach((topic) => params.append('topics', topic));
  const response = await fetch(`${API_BASE_URL}/material/getMaterialsByTopics?${params}`);
  return readResponse(response, 'Could not load study materials.');
  //ang getMaterialsForTopics (put - read) function mag fetch sa materials gikan sa backend base sa topics nga gi pass sa function
}

export async function getAttemptResult(attemptId) {
  requireApiUrl();
  const response = await fetch(`${API_BASE_URL}/attempt/getAttempt/${attemptId}`);
  return readResponse(response, 'Could not load this attempt.');
  //ang getAttemptResult (GET - read) function mag fetch sa attempt result gikan sa backend base sa attemptId nga gi pass sa function
  //ang attemptId kay gikan sa backend, gikan sa postNewAttempt function nga nag return sa attemptId
  //makit an ni sya sa UI katong number of attempts nga gi display sa Diagnostic Results page
}