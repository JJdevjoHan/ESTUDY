import { formatDate, formatScore } from '../utils/format.js';
import styles from './AdminWidgets.module.css';

export default function RecentAttempts({ attempts }) {
  return (
    <section className={styles.resultsSection} aria-labelledby="admin-recent-heading">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="admin-recent-heading">Recent attempts</h2>
          <p>Latest assessment attempts across all students</p>
        </div>
      </div>

      <div className={styles.tableScroller}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Student</th>
              <th scope="col">Subject</th>
              <th scope="col">Correct</th>
              <th scope="col">Score</th>
              <th scope="col">Status</th>
              <th scope="col">Date taken</th>
            </tr>
          </thead>
          <tbody>
            {attempts.length === 0 ? (
              <tr>
                <td colSpan="6" className={styles.emptyCell}>No assessment attempts yet.</td>
              </tr>
            ) : (
              attempts.map((a) => (
                <tr key={a.attemptId}>
                  <th scope="row">{a.studentName}</th>
                  <td>{a.subject}</td>
                  <td>{a.correct}/{a.total}</td>
                  <td className={styles.scoreCell}>{formatScore(a.score)}%</td>
                  <td>
                    <span className={`${styles.badge} ${a.status === 'Completed' ? styles.ok : styles.warn}`}>
                      {a.status}
                    </span>
                  </td>
                  <td>{formatDate(a.dateTaken)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
