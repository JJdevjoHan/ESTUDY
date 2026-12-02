import { Link } from 'react-router-dom';

import { ROUTES } from '../../../routes/paths.js';
import pageStyles from '../pages/StudentPerformancePage.module.css';
import { getReviewProgress } from '../utils/reviewProgress.js';
import styles from './ReviewProgress.module.css';

const formatDate = (value) =>
  value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value)) : '';

function changeBadge(change) {
  if (change > 0) return <span className={`${styles.change} ${styles.up}`}>+{change} points</span>;
  if (change < 0) return <span className={`${styles.change} ${styles.down}`}>{change} points</span>;
  return <span className={`${styles.change} ${styles.same}`}>no change</span>;
}

export default function ReviewProgress({ logs, attempts, error }) {
  const rows = getReviewProgress(logs, attempts);
  const hasWaiting = rows.some((row) => row.afterScore === null);

  return (
    <section className={pageStyles.card} aria-labelledby="review-progress-heading">
      <div className={pageStyles.cardHeading}>
        <div>
          <h2 id="review-progress-heading">After you reviewed</h2>
          <p>Your topic accuracy before and after you marked study materials as reviewed</p>
        </div>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {rows.length === 0 ? (
        <p className={styles.empty}>
          Nothing reviewed yet. Mark a topic as reviewed in your study plan and your progress will show up here.
        </p>
      ) : (
        <>
          <ul className={styles.list}>
            {rows.map((row) => (
              <li key={`${row.subject}-${row.topic}`} className={styles.item}>
                <div className={styles.top}>
                  <p className={styles.topic}>
                    {row.topic} <span className={styles.meta}>· {row.subject}</span>
                  </p>
                </div>
                <p className={styles.meta}>
                  Reviewed {formatDate(row.reviewedAt)} · {row.materials.join(', ')}
                </p>

                {row.afterScore === null ? (
                  <p className={styles.waiting}>
                    Retake the test to see your improvement.{' '}
                    <Link to={ROUTES.DIAGNOSTIC} className={styles.link}>Go to Test Hub</Link>
                  </p>
                ) : (
                  <p className={styles.scores}>
                    {row.beforeScore === null ? '—' : `${row.beforeScore}%`} → {row.afterScore}%
                    {row.change !== null && changeBadge(row.change)}
                  </p>
                )}
              </li>
            ))}
          </ul>
          {!hasWaiting && (
            <p className={styles.note}>
              Based on the questions you answered on each topic. A small number of questions can swing a percentage a lot,
              so treat this as a guide.
            </p>
          )}
        </>
      )}
    </section>
  );
}
