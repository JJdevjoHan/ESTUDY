import { useSyncExternalStore } from 'react';

import { getCurrentUser } from '../../auth/services/authService.js';
import { request } from '../services/backendApi.js';

// The teacher's subjects. They are saved in the database (/api/subject/...),
// so they are still here after a refresh or a new login.
// Every page that calls useSubjects() sees the same list.

const EMPTY = { ownerId: null, subjects: [], loaded: false, error: '' };

const listeners = new Set();
let state = EMPTY;

const currentUserId = () => getCurrentUser()?.userId ?? null;

function setState(next) {
  state = next;
  listeners.forEach((listener) => listener());
}

// A different teacher logged in on this browser: do not show the other teacher's subjects.
function getSnapshot() {
  return state.ownerId === currentUserId() ? state : EMPTY;
}

export async function refreshSubjects() {
  const userId = currentUserId();
  if (!userId) return;

  try {
    const subjects = await request(`/subject/getTeacherSubjects/${userId}`);
    setState({ ownerId: userId, subjects: subjects ?? [], loaded: true, error: '' });
  } catch (error) {
    const keep = state.ownerId === userId ? state.subjects : [];
    setState({ ownerId: userId, subjects: keep, loaded: true, error: error.message });
  }
}

function subscribe(listener) {
  listeners.add(listener);
  if (listeners.size === 1) refreshSubjects();
  return () => listeners.delete(listener);
}

/** { subjects, loaded, error } for the logged-in teacher. */
export function useSubjects() {
  return useSyncExternalStore(subscribe, getSnapshot);
}

// Actions. Each one returns { ok, ... } so the page can show a message.

export async function addSubject(name) {
  const userId = currentUserId();
  const clean = String(name ?? '').trim().replace(/\s+/g, ' ');
  if (!clean) return { ok: false, error: 'Enter a subject name.' };

  // quick check on screen. The backend checks again, so it also works with two tabs open.
  if (getSnapshot().subjects.some((subject) => subject.name.toLowerCase() === clean.toLowerCase())) {
    return { ok: false, error: `${clean} already exists.` };
  }

  try {
    const subject = await request('/subject/postNewSubject', {
      method: 'POST',
      body: { teacherUserId: userId, name: clean },
    });
    await refreshSubjects();
    return { ok: true, subject };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

export async function deleteSubject(subjectId) {
  try {
    await request(`/subject/deleteSubject/${subjectId}?teacherUserId=${currentUserId()}`, {
      method: 'DELETE',
    });
    await refreshSubjects();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}