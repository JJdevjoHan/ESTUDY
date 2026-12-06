import { useSyncExternalStore } from 'react';

import { API_BASE_URL } from '../../../config/api.js';
import { getCurrentUser } from '../../auth/services/authService.js';

// Re-check requests now come from the backend (/api/recheck/...).
// The teacher pages still use the same two things: useRechecks() and updateRecheck().

const POLL_MS = 15000;

const listeners = new Set();
let snapshot = [];
let timer = null;
let owner = null;

const shortDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null;

// backend response -> the shape the teacher pages already use
function toRequest(r) {
  const resolved = r.status !== 'Pending';
  return {
    id: r.requestId,
    studentId: r.studentId,
    student: r.studentName,
    subject: r.subject,
    activity: `${r.subject} assessment`,
    question: r.questions || 'Whole assessment',
    date: shortDate(r.dateRequested),
    reason: r.reason,
    answer: `Score: ${r.correct}/${r.total} (${r.score}%)`,
    status: resolved ? 'resolved' : 'in-review',
    outcome: r.status === 'Approved' ? 'approved' : r.status === 'Rejected' ? 'declined' : null,
    note: r.teacherNote ?? '',
    resolvedOn: shortDate(r.dateResolved),
     attemptId: r.attemptId,
  };
}

function notify() {
  listeners.forEach((listener) => listener());
}

export async function refreshRechecks() {
  const userId = getCurrentUser()?.userId;
  if (!userId) return;

  // a different teacher logged in on this browser: clear the other teacher's list
  if (owner !== userId) {
    owner = userId;
    snapshot = [];
    notify();
  }

  try {
    const response = await fetch(`${API_BASE_URL}/recheck/getTeacherRechecks/${userId}`);
    if (!response.ok) return;
    const data = await response.json();
    if (Array.isArray(data)) {
      snapshot = data.map(toRequest);
      notify();
    }
  } catch {
    // backend offline: keep showing what we already have
  }
}

function subscribe(listener) {
  listeners.add(listener);
  if (listeners.size === 1) {
    refreshRechecks();
    timer = setInterval(refreshRechecks, POLL_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/** The re-check requests of this teacher's students, newest first. Reloads while a teacher page is open. */
export function useRechecks() {
  return useSyncExternalStore(subscribe, () => snapshot);
}

/** Approve, decline or reopen a request and save it in the backend. */
export async function updateRecheck(id, changes) {
  // show the change right away
  snapshot = snapshot.map((request) => (request.id === id ? { ...request, ...changes } : request));
  notify();

  const status =
    changes.status === 'in-review' ? 'Pending' : changes.outcome === 'approved' ? 'Approved' : 'Rejected';

  try {
    await fetch(`${API_BASE_URL}/recheck/reviewRecheck/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        note: changes.note ?? null,
        teacherUserId: getCurrentUser()?.userId ?? null,
      }),
    });
  } catch {
    // handled by the reload below
  }

  // always reload, so the screen shows what was really saved (and undoes the change if saving failed)
  await refreshRechecks();
}