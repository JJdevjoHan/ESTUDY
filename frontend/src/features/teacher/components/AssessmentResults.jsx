import { useEffect, useState } from 'react';
import { getCurrentUser } from '../../auth/services/authService.js';
import { request } from '../services/backendApi.js';
import widgets from './Widgets.module.css';
import styles from './AssessmentResults.module.css';

const shortDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';

export default function AssessmentResults({ assessmentId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const teacherUserId = getCurrentUser()?.userId;
    request(`/assessment/getAssessmentResults/${assessmentId}?teacherUserId=${teacherUserId}`)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message);
      });
    return () => {
      cancelled = true;
    };
  }, [assessmentId]);

  if (error) return <p className={styles.note}>{error}</p>;
  if (!data) return <p className={styles.note}>Loading results…</p>;
  if (data.takers.length === 0) {
    return <p className={styles.note}>No student has taken this assessment yet.</p>;
  }

  const top = data.mistakes[0];

  return (
    <div className={styles.results}>
      {top && (
        <p className={styles.insight}>
          Students struggle most with question {top.number}. {top.wrongCount} of {top.attempts} attempts got it wrong.
        </p>
      )}

      <h3 className={styles.heading}>Who took it ({data.takers.length})</h3>
      <div className={widgets.tableWrap}>
        <table className={widgets.table}>
          <thead>
            <tr>
              <th>Student</th>
              <th>Correct</th>
              <th>Score</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {data.takers.map((taker) => (
              <tr key={taker.attemptId}>
                <td>{taker.studentName}</td>
                <td>
                  {taker.correct}/{taker.total}
                </td>
                <td>{taker.score}%</td>
                <td>{taker.status}</td>
                <td>{shortDate(taker.dateTaken)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className={styles.heading}>Most missed questions</h3>
      {data.mistakes.length === 0 ? (
        <p className={styles.note}>No wrong answers yet. Everyone got every question right.</p>
      ) : (
        <ol className={styles.mistakeList}>
          {data.mistakes.map((item) => (
            <li key={item.number} className={styles.mistake}>
              <p className={styles.question}>
                {item.number}. {item.question}
              </p>
              <div className={styles.track} aria-hidden="true">
                <div className={styles.fill} style={{ width: `${item.wrongPercent}%` }} />
              </div>
              <p className={styles.line}>
                Missed by {item.wrongCount} of {item.attempts} ({item.wrongPercent}%)
              </p>
              <p className={styles.line}>
                Right answer: <span className={styles.right}>{item.correctAnswer}</span>
              </p>
              <p className={styles.line}>
                Most chosen wrong answer: <span className={styles.wrong}>{item.commonWrongAnswer}</span>
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}