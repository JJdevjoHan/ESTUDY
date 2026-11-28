import { ChartNoAxesColumnIncreasing } from 'lucide-react';
import { formatScore } from '../utils/format.js';
import styles from './AdminWidgets.module.css';

export default function SubjectPerformance({ subjects }) {
  return (
    <section className={styles.panel} aria-labelledby="admin-performance-heading">
      <div className={styles.panelHeading}>
        <div>
          <h2 id="admin-performance-heading">Performance</h2>
          <p>Average score by subject, all students</p>
        </div>
        <span className={`${styles.panelIcon} ${styles.panelIconGray}`} aria-hidden="true">
          <ChartNoAxesColumnIncreasing size={17} />
        </span>
      </div>

      <ul className={styles.performanceList}>
        {subjects.length === 0 ? (
          <li className={styles.emptyState}>No subject results yet.</li>
        ) : (
          subjects.map((item) => (
            <li key={item.subject}>
              <div className={styles.performanceLabel}>
                <span>{item.subject}</span>
                <span>{formatScore(item.averageScore)}%</span>
              </div>
              <div
                className={styles.progressTrack}
                role="progressbar"
                aria-label={`${item.subject} average score`}
                aria-valuenow={item.averageScore}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span className={styles.progressFill} style={{ width: `${Math.min(100, item.averageScore)}%` }} />
              </div>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
