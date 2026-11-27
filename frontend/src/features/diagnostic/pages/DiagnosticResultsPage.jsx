import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import StudentLayout from '../../../components/layout/StudentLayout/StudentLayout.jsx';
import useCurrentUser from '../../../hooks/useCurrentUser.js';
import { ROUTES } from '../../../routes/paths.js';
import { getMaterialsForTopics } from '../services/diagnosticService.js';
import styles from './DiagnosticResultsPage.module.css';


const WEAK_BELOW = 60;


const percent = (correct, total) => (total ? Math.round((correct / total) * 10000) / 100 : 0);


const weakTopicsOf = (result) =>
  Object.entries(result?.byTopic ?? {})
    .filter(([, t]) => percent(t.correct, t.total) < WEAK_BELOW)
    .map(([topic]) => topic);

export default function DiagnosticResultsPage() {
  const { user } = useCurrentUser();
  const { state } = useLocation();
  const result = state?.result;

  const [materials, setMaterials] = useState([]);
  const [materialsError, setMaterialsError] = useState('');

  useEffect(() => {
    const weak = weakTopicsOf(result);
    if (weak.length === 0) return;
    getMaterialsForTopics(weak)
      .then(setMaterials)
      .catch((err) => setMaterialsError(err.message));
  }, [result]);

  if (!result) return <Navigate to={ROUTES.DIAGNOSTIC} replace />;

  const { correct, total, score, byTopic } = result;
  const topics = Object.entries(byTopic);
  const weakTopics = weakTopicsOf(result);

  return (
    <StudentLayout sidebarLocked={!user?.hasCompletedDiagnostic}>
      <section className={styles.scoreCard}>
        <div>
          <p className={styles.tag}>Diagnostic results</p>
          <h1>You scored {score}%</h1>
          <p>
            {correct} out of {total} questions correct.
          </p>
        </div>
        <div className={styles.circle}>
          <span className={styles.circleNumber}>{Math.round(score)}</span>
          <span className={styles.circleLabel}>percent</span>
        </div>
      </section>

      <section className={styles.topicCard}>
        <h2>Score by topic</h2>
        <ul className={styles.topicList}>
          {topics.map(([topic, t]) => {
            const topicScore = percent(t.correct, t.total);
            return (
              <li key={topic}>
                <div className={styles.topicRow}>
                  <span>{topic}</span>
                  <strong>
                    {t.correct}/{t.total} · {topicScore}%
                  </strong>
                </div>
                <div
                  className={styles.bar}
                  role="progressbar"
                  aria-valuenow={topicScore}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${topic} score`}
                >
                  <div className={styles.barFill} style={{ width: `${topicScore}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={styles.topicCard}>
        <h2>Suggested study materials</h2>
        {weakTopics.length === 0 ? (
          <p>Great job! No weak topics found.</p>
        ) : materialsError ? (
          <p>{materialsError}</p>
        ) : (
          <ul className={styles.materialList}>
            {weakTopics.map((topic) => (
              <li key={topic}>
                <strong>{topic}</strong>
                <ul className={styles.materialLinks}>
                  {materials
                    .filter((m) => m.topic === topic)
                    .map((m) => (
                      <li key={m.materialId}>
                        <a href={m.resourceUrl} target="_blank" rel="noreferrer">
                          {m.title}
                        </a>
                        <span className={styles.materialType}>{m.contentType}</span>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link to={ROUTES.DASHBOARD_STUDENT} className={styles.continueLink}>
        Continue to my dashboard
      </Link>
    </StudentLayout>
  );
}