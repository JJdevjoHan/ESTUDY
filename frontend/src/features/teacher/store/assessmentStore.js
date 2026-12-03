import { useSyncExternalStore } from 'react';

import { getCurrentUser } from '../../auth/services/authService.js';
import { request } from '../services/backendApi.js';

// The teacher's assessments. They are saved in the database (/api/assessment/...)
// and each one is linked to the subject the teacher chose.

const EMPTY = { ownerId: null, assessments: [], loaded: false, error: '' };

const listeners = new Set();
let state = EMPTY;

const currentUserId = () => getCurrentUser()?.userId ?? null;

function setState(next) {
  state = next;
  listeners.forEach((listener) => listener());
}

function getSnapshot() {
  return state.ownerId === currentUserId() ? state : EMPTY;
}

export async function refreshAssessments() {
  const userId = currentUserId();
  if (!userId) return;

  try {
    const assessments = await request(`/assessment/getTeacherAssessments/${userId}`);
    setState({ ownerId: userId, assessments: assessments ?? [], loaded: true, error: '' });
  } catch (error) {
    const keep = state.ownerId === userId ? state.assessments : [];
    setState({ ownerId: userId, assessments: keep, loaded: true, error: error.message });
  }
}

function subscribe(listener) {
  listeners.add(listener);
  if (listeners.size === 1) refreshAssessments();
  return () => listeners.delete(listener);
}

/** { assessments, loaded, error } for the logged-in teacher. */
export function useAssessments() {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export async function addAssessment({ title, subjectId, questions }) {
  const cleanTitle = String(title ?? '').trim();
  if (!cleanTitle) return { ok: false, error: 'Enter a title for the assessment.' };
  if (!subjectId) return { ok: false, error: 'Choose a subject.' };
  if (questions.length === 0) return { ok: false, error: 'Add at least one question.' };

  try {
    await request('/assessment/postNewAssessment', {
      method: 'POST',
      body: {
        teacherUserId: currentUserId(),
        title: cleanTitle,
        subjectId: Number(subjectId),
        questions: questions.map(({ text, choices, answer }) => ({ text, choices, answer })),
      },
    });
    await refreshAssessments();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

export async function deleteAssessment(id) {
  try {
    await request(`/assessment/deleteAssessment/${id}?teacherUserId=${currentUserId()}`, {
      method: 'DELETE',
    });
    await refreshAssessments();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}