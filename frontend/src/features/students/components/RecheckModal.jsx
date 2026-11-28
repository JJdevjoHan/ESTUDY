import { useEffect, useRef, useState } from 'react';

import { createRecheckRequest } from '../services/recheckService.js';
import styles from './Recheck.module.css';

export default function RecheckModal({ attempt, studentId, onClose, onCreated }) {
  const [reason, setReason] = useState('');
  const [questions, setQuestions] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const reasonRef = useRef(null);

  useEffect(() => {
    reasonRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && !saving) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (reason.trim().length < 10) {
      setError('Please explain why you want a recheck (at least 10 characters).');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const created = await createRecheckRequest({
        studentId,
        attemptId: attempt.attemptId,
        reason: reason.trim(),
        questions: questions.trim(),
      });
      onCreated(created);
    } catch (submitError) {
      setError(submitError.message);
      setSaving(false);
    }
  }

  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="recheck-title">
        <h2 id="recheck-title">Request a recheck</h2>
        <p className={styles.dialogSub}>
          {attempt.subject} assessment · {attempt.correct}/{attempt.total} correct. Your teachers will see this
          request and reply here.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label className={styles.field}>
            Why should it be rechecked?
            <textarea
              ref={reasonRef}
              value={reason}
              maxLength={1000}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Example: I think my answer for question 5 was marked wrong."
            />
          </label>

          <label className={styles.field}>
            <span>
              Which questions? <span className={styles.hint}>(optional)</span>
            </span>
            <input
              type="text"
              value={questions}
              maxLength={255}
              onChange={(event) => setQuestions(event.target.value)}
              placeholder="Example: Q5, Q7"
            />
          </label>

          {error && (
            <p className={styles.formError} role="alert">
              {error}
            </p>
          )}

          <div className={styles.dialogActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={saving}>
              {saving ? 'Sending…' : 'Send request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
