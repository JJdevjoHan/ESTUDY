import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../routes/paths.js'; 
import { formatScore } from '../data/studentDashboardData.js';
import styles from './DashboardWidgets.module.css';
import { getAttemptResult } from '../../diagnostic/services/diagnosticService.js';

function formatDate(dateTaken) {
  if (!dateTaken) return '—';
  const date = new Date(dateTaken);
  return Number.isNaN(date.getTime())
    ? dateTaken
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

export default function RecentResults({ results }) {
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState(''); 
  const visibleResults = showAll ? results : results.slice(0, 4);

   async function viewMaterials(attemptId) {
    setError('');
    setLoadingId(attemptId);
    try {
      const result = await getAttemptResult(attemptId);
      navigate(ROUTES.DIAGNOSTIC_RESULTS, { state: { result } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingId(null);
    }
  }


  return (
    <section className={styles.resultsSection} aria-labelledby="recent-results-heading">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="recent-results-heading">Recent results</h2>
          <p>Your latest assessment attempts</p>
        </div>
        {results.length > 4 && (
          <button
            className={styles.viewAllButton}
            type="button"
            onClick={() => setShowAll((current) => !current)}
            aria-expanded={showAll}
          >
            {showAll ? 'Show less' : 'View all'}
          </button>
        )}
      </div>

      {error && <p role="alert">{error}</p>}

      <div className={styles.tableScroller}>
        <table className={styles.resultsTable}>
          <thead>
            <tr>
              <th scope="col">Subject</th>
              <th scope="col">Correct</th>
              <th scope="col">Score</th>
              <th scope="col">Status</th>
              <th scope="col">Date taken</th>
              <th scope="col">Study materials</th>
            </tr>
          </thead>
          <tbody>
            {visibleResults.length === 0 ? (
              <tr>
                <td colSpan="6">No assessment attempts yet.</td>
              </tr>
            ) : (
              visibleResults.map((result) => (
                <tr key={result.attemptId}>
                  <th scope="row">{result.subject}</th>
                  <td>
                    {result.correct}/{result.total}
                  </td>
                  <td className={styles.scoreCell}>{formatScore(result.score)}%</td>
                  <td>
                    <span
                      className={`${styles.status} ${
                        result.status === 'Completed' ? styles.passed : styles.review
                      }`}
                    >
                      {result.status}
                    </span>
                  </td>
                  <td>{formatDate(result.dateTaken)}</td>
                  <td>
                    <button
                      className={styles.viewAllButton}
                      type="button"
                      onClick={() => viewMaterials(result.attemptId)}
                      disabled={loadingId === result.attemptId}
                    >
                      {loadingId === result.attemptId ? 'Loading…' : 'View materials'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
