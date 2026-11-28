import styles from './Recheck.module.css';

// the last column of the assessment history table
export default function RecheckAction({ attempt, request, onRequest }) {
  if (request?.status === 'Pending') {
    return <span className={`${styles.badge} ${styles.pending}`}>Pending</span>;
  }
  if (request?.status === 'Approved') {
    return <span className={`${styles.badge} ${styles.approved}`}>Approved</span>;
  }

  return (
    <span className={styles.actionCell}>
      {request?.status === 'Rejected' && (
        <span className={`${styles.badge} ${styles.rejected}`}>Rejected</span>
      )}
      <button type="button" className={styles.requestBtn} onClick={() => onRequest(attempt)}>
        {request ? 'Request again' : 'Request recheck'}
      </button>
    </span>
  );
}
