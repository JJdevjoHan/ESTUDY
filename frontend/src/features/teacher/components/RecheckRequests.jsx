import { useState, useEffect, useRef, useMemo, useCallback, memo } from 'react';
import { updateRecheck } from '../store/recheckStore.js';
import { request } from '../services/backendApi.js';
import styles from './DashboardWidgets.module.css';

const draftKey = (id) => `recheckNote-${id}`;

const today = () =>
  new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const RecheckItem = memo(function RecheckItem({ req, onResolve, onReopen }) {
  const [isOpen, setIsOpen] = useState(false);
  const [note, setNote] = useState(() => localStorage.getItem(draftKey(req.id)) ?? '');
  const [review, setReview] = useState(null);
  const [reviewError, setReviewError] = useState('');
  const noteRef = useRef(null);

  useEffect(() => {
    if (isOpen && noteRef.current) noteRef.current.focus();
  }, [isOpen]);

  // load the score and the wrong questions when the teacher opens the review
  useEffect(() => {
    if (!isOpen || review || !req.attemptId) return undefined;
    let cancelled = false;
    request(`/attempt/getWrongAnswers/${req.attemptId}`)
      .then((data) => {
        if (!cancelled) setReview(data);
      })
      .catch((error) => {
        if (!cancelled) setReviewError(error.message);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, review, req.attemptId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (note) localStorage.setItem(draftKey(req.id), note);
      else localStorage.removeItem(draftKey(req.id));
    }, 1000);
    return () => clearTimeout(timer);
  }, [note, req.id]);

  function decide(outcome) {
    onResolve(req.id, outcome, note.trim());
    setNote('');
    setIsOpen(false);
  }

  const isResolved = req.status === 'resolved';

  return (
    <li className={styles.item} data-status={req.status}>
      <span className={`${styles.avatar} ${styles.avatarSoft}`} aria-hidden="true">
        {req.student.charAt(0)}
      </span>
      <div className={styles.itemBody}>
        <p className={styles.itemTitle}>
          {req.activity} · {req.question}
        </p>
        <p className={styles.itemText}>
          {req.student} · {req.date}
        </p>
      </div>
      <div className={styles.itemSide}>
        <span className={styles.pill} data-status={req.status}>
          {isResolved ? 'Resolved' : 'In Review'}
        </span>
        <button type="button" className={styles.ghostBtn} onClick={() => setIsOpen((prev) => !prev)}>
          {isOpen ? 'Hide' : isResolved ? 'View' : 'Review'}
        </button>
      </div>

      {isOpen && (
        <div className={styles.review}>
          <p className={styles.reviewLabel}>Student's reason</p>
          <p className={styles.reviewText}>{req.reason}</p>
          <p className={styles.reviewLabel}>Assessment score</p>
          <p className={styles.reviewText}>{req.answer}</p>

          <p className={styles.reviewLabel}>Questions marked wrong</p>
          {reviewError ? (
            <p className={styles.reviewText}>{reviewError}</p>
          ) : !review ? (
            <p className={styles.reviewText}>Loading…</p>
          ) : !review.available ? (
            <p className={styles.reviewText}>The question details were not saved for this attempt.</p>
          ) : review.wrong.length === 0 ? (
            <p className={styles.reviewText}>No wrong answers in this attempt.</p>
          ) : (
            <ul className={styles.wrongList}>
              {review.wrong.map((item) => (
                <li key={item.number} className={styles.wrongItem}>
                  <p className={styles.wrongQuestion}>
                    {item.number}. {item.question}
                  </p>
                  <p className={styles.wrongLine}>
                    Student answer: <span className={styles.wrongValue}>{item.chosen ?? 'No answer saved'}</span>
                  </p>
                  <p className={styles.wrongLine}>
                    Right answer: <span className={styles.rightValue}>{item.correct}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}

          {isResolved ? (
            <>
              <p className={styles.reviewLabel}>Decision</p>
              <p className={styles.reviewText}>
                {req.outcome === 'approved' ? 'Approved. Score was re-checked' : 'Original score kept'}
                {req.resolvedOn ? ` on ${req.resolvedOn}` : ''}
                {req.note ? `\n${req.note}` : ''}
              </p>
              <div className={styles.reviewActions}>
                <button type="button" className={styles.ghostBtn} onClick={() => onReopen(req.id)}>
                  Reopen
                </button>
              </div>
            </>
          ) : (
            <>
              <label className={styles.reviewLabel} htmlFor={`note-${req.id}`}>
                Note to student (optional)
              </label>
              <textarea
                id={`note-${req.id}`}
                ref={noteRef}
                className={styles.noteBox}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Explain your decision"
              />
              <div className={styles.reviewActions}>
                <button type="button" className={styles.solidBtn} onClick={() => decide('approved')}>
                  Approve re-check
                </button>
                <button type="button" className={styles.ghostBtn} onClick={() => decide('declined')}>
                  Keep original score
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </li>
  );
});

export default function RecheckRequests({ requests }) {
  const [search, setSearch] = useState('');

  const open = useMemo(
    () => requests.filter((r) => r.status === 'in-review').length,
    [requests]
  );

  const filtered = useMemo(
    () => requests.filter((r) => (r.student ?? '').toLowerCase().includes(search.toLowerCase())),
    [requests, search]
  );

  const handleResolve = useCallback((id, outcome, note) => {
    updateRecheck(id, { status: 'resolved', outcome, note, resolvedOn: today() });
  }, []);

  const handleReopen = useCallback((id) => {
    updateRecheck(id, { status: 'in-review', outcome: null, note: '', resolvedOn: null });
  }, []);

  return (
    <section id="recheck-queue" className={styles.panel}>
      <div className={styles.panelHead}>
        <h2 className={styles.panelTitle}>Re-check queue</h2>
        <span className={styles.pill} data-status="in-review">
          {open} pending
        </span>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by student"
        className={styles.search}
      />

      {requests.length === 0 && <p className={styles.itemText}>No re-check requests.</p>}
      {requests.length > 0 && filtered.length === 0 && <p className={styles.itemText}>No match found.</p>}

      <ul className={styles.list}>
        {filtered.map((req) => (
          <RecheckItem key={req.id} req={req} onResolve={handleResolve} onReopen={handleReopen} />
        ))}
      </ul>
    </section>
  );
}