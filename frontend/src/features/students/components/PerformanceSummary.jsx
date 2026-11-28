import { ArrowRight, ChartNoAxesColumnIncreasing } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../routes/paths.js';
import { formatScore } from '../data/studentDashboardData.js';
import styles from './DashboardWidgets.module.css';

export default function PerformanceSummary({ performance }) {
  return (
    <section className={styles.panel} aria-labelledby="performance-heading">
      <div className={styles.panelHeading}>
        <div>
          <h2 id="performance-heading">Performance</h2>
          <p>Average scores by subject</p>
        </div>
        <span className={`${styles.panelIcon} ${styles.panelIconBlue}`} aria-hidden="true">
          <ChartNoAxesColumnIncreasing size={17} />
        </span>
      </div>
      <ul className={styles.performanceList}>
        {performance.length === 0 ? (
          <li className={styles.emptyState}>No subject results yet.</li>
        ) : performance.map((item) => (
          <li className={styles.performanceItem} key={item.subject}>
            <div className={styles.performanceLabel}>
              <span>{item.subject}</span>
              <span>{formatScore(item.score)}%</span>
            </div>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-label={`${item.subject} performance`}
              aria-valuenow={item.score}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span
                className={`${styles.progressFill} ${styles[item.tone]}`}
                style={{ width: `${item.score}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <Link to={ROUTES.PERFORMANCE_STUDENT} className={styles.performanceLink}>
        View full performance
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </section>
  );
}
