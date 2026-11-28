import pageStyles from '../pages/StudentPerformancePage.module.css';
import styles from './Recheck.module.css';

const STATUS_CLASS = { Pending: styles.pending, Approved: styles.approved, Rejected: styles.rejected };

const formatDate = (value) =>
  value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value)) : '';

export default function MyRecheckRequests({ requests, error }) {
  return (
    <section className={pageStyles.card} aria-labelledby="my-rechecks-heading">
      <div className={pageStyles.cardHeading}>
        <div>
          <h2 id="my-rechecks-heading">Recheck requests</h2>
          <p>Requests you sent to your teachers and their answers</p>
        </div>
      </div>

      {error && <p className={styles.errorText}>{error}</p>}

      {requests.length === 0 ? (
        <p className={styles.emptyText}>
          No requests yet. Use "Request recheck" in the assessment history if you think a score is wrong.
        </p>
      ) : (
        <ul className={styles.requestList}>
          {requests.map((item) => (
            <li key={item.requestId} className={styles.requestItem}>
              <div className={styles.requestTop}>
                <p className={styles.requestTitle}>
                  {item.subject} assessment ({item.correct}/{item.total})
                </p>
                <span className={`${styles.badge} ${STATUS_CLASS[item.status] ?? ''}`}>{item.status}</span>
              </div>
              <p className={styles.requestMeta}>
                Sent {formatDate(item.dateRequested)}
                {item.questions ? ` · ${item.questions}` : ''}
              </p>
              <p className={styles.requestText}>{item.reason}</p>
              {item.status !== 'Pending' && (
                <p className={styles.teacherNote}>
                  {item.teacherName ? `${item.teacherName}: ` : 'Teacher: '}
                  {item.teacherNote || (item.status === 'Approved' ? 'Approved.' : 'The original score stays.')}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
