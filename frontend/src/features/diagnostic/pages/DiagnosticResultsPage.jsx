import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import StudentLayout from '../../../components/layout/StudentLayout/StudentLayout.jsx';
import useCurrentUser from '../../../hooks/useCurrentUser.js';
import { ROUTES } from '../../../routes/paths.js';
import { DIAGNOSTIC_SUBJECT, getAttemptResult, getMaterialsForTopics } from '../services/diagnosticService.js';
import styles from './DiagnosticResultsPage.module.css';


const WEAK_BELOW = 60;
const STUDY_MINUTES = 30;
const LAST_ATTEMPT_KEY = 'lastDiagnosticAttemptId';


const percent = (correct, total) => (total ? Math.round((correct / total) * 10000) / 100 : 0);

const toDateInputValue = (date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000);
  return localDate.toISOString().slice(0, 10);
};

const parseDateInputValue = (value) => new Date(`${value}T12:00:00`);

function createStudyDates(count, examDateValue) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const examDate = parseDateInputValue(examDateValue);
  const latestStudyDate = new Date(examDate);
  latestStudyDate.setDate(latestStudyDate.getDate() - 1);
  if (latestStudyDate < today) latestStudyDate.setTime(today.getTime());

  let nextDate = new Date(today);
  nextDate.setDate(nextDate.getDate() + ((8 - nextDate.getDay()) % 7 || 7));
  if (nextDate > latestStudyDate) nextDate.setTime(latestStudyDate.getTime());

  return Array.from({ length: count }, () => {
    const date = new Date(nextDate);
    if (date > today && date.getDay() === 0) date.setDate(date.getDate() - 2);
    if (date > today && date.getDay() === 6) date.setDate(date.getDate() - 1);
    if (date < today) date.setTime(today.getTime());

    nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 2);
    if (nextDate.getDay() === 6) nextDate.setDate(nextDate.getDate() + 2);
    if (nextDate.getDay() === 0) nextDate.setDate(nextDate.getDate() + 1);
    if (nextDate > latestStudyDate) nextDate.setTime(latestStudyDate.getTime());
    return date;
  });
}

const weakTopicsOf = (result) =>
  Object.entries(result?.byTopic ?? {})
    .filter(([, t]) => percent(t.correct, t.total) < WEAK_BELOW)
    .map(([topic]) => topic);

function formatStudyDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

function getStoredAttemptId() {
  try {
    return sessionStorage.getItem(LAST_ATTEMPT_KEY);
  } catch {
    return null;
  }
}

function saveStoredAttemptId(attemptId) {
  if (!attemptId) return;
  try {
    sessionStorage.setItem(LAST_ATTEMPT_KEY, String(attemptId));
  } catch {
    return;
  }
}

export default function DiagnosticResultsPage() {
  const { user } = useCurrentUser();
  const { state } = useLocation();
  const [searchParams] = useSearchParams();
  const attemptIdFromUrl = searchParams.get('attemptId');
  const routeResult = state?.result ?? null;
  const fallbackAttemptId = routeResult ? null : attemptIdFromUrl || getStoredAttemptId();

  const [fetchedAttempt, setFetchedAttempt] = useState({ id: null, result: null, error: '' });
  const [materialsState, setMaterialsState] = useState({ result: null, items: [], error: '' });
  const [examDate, setExamDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 14);
    return toDateInputValue(date);
  });
  const [isChangingExamDate, setIsChangingExamDate] = useState(false);
  const [completion, setCompletion] = useState({ result: null, topics: [] });

  useEffect(() => {
    saveStoredAttemptId(routeResult?.attemptId);
  }, [routeResult]);

  useEffect(() => {
    if (routeResult || !fallbackAttemptId) return undefined;
    let cancelled = false;
    getAttemptResult(fallbackAttemptId)
      .then((data) => {
        if (!cancelled) {
          saveStoredAttemptId(data?.attemptId);
          setFetchedAttempt({ id: fallbackAttemptId, result: data, error: '' });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFetchedAttempt({ id: fallbackAttemptId, result: null, error: err.message });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [routeResult, fallbackAttemptId]);

  const hasLoadedFallback = Boolean(fallbackAttemptId) && fetchedAttempt.id === fallbackAttemptId;
  const isLoadingResult = !routeResult && Boolean(fallbackAttemptId) && !hasLoadedFallback;
  const resultError = !routeResult && hasLoadedFallback ? fetchedAttempt.error : '';
  const result = routeResult ?? (hasLoadedFallback ? fetchedAttempt.result : null);

  useEffect(() => {
    const weak = weakTopicsOf(result);
    if (weak.length === 0) return undefined;
    let cancelled = false;
    getMaterialsForTopics(weak)
      .then((data) => {
        if (!cancelled) {
          setMaterialsState({ result, items: data, error: '' });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setMaterialsState({ result, items: [], error: err.message });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [result]);

  const materials = materialsState.result === result ? materialsState.items : [];
  const materialsError = materialsState.result === result ? materialsState.error : '';

  if (isLoadingResult) {
    return (
      <StudentLayout sidebarLocked={!user?.hasCompletedDiagnostic}>
        <p role="status">Loading your results…</p>
      </StudentLayout>
    );
  }

  if (resultError) {
    return (
      <StudentLayout sidebarLocked={!user?.hasCompletedDiagnostic}>
        <p role="alert">{resultError}</p>
      </StudentLayout>
    );
  }

  if (!result) return <Navigate to={ROUTES.DIAGNOSTIC} replace />;

  const { correct, total, score, byTopic } = result;
  const subject = result.subject || DIAGNOSTIC_SUBJECT;
  const topics = Object.entries(byTopic ?? {});
  const weakTopics = weakTopicsOf(result);
  const studyDates = createStudyDates(weakTopics.length, examDate);
  const masteredCount = topics.length - weakTopics.length;
  const completedTopics = completion.result === result ? completion.topics : [];

  const toggleCompletedTopic = (topic) => {
    setCompletion((current) => {
      const currentTopics = current.result === result ? current.topics : [];
      return {
        result,
        topics: currentTopics.includes(topic)
          ? currentTopics.filter((completedTopic) => completedTopic !== topic)
          : [...currentTopics, topic],
      };
    });
  };

  return (
    <StudentLayout sidebarLocked={!user?.hasCompletedDiagnostic}>
      <section className={styles.scoreCard}>
        <div>
          <p className={styles.tag}>Diagnostic results / {subject}</p>
          <h1>You scored {score}%</h1>
          <p>
            {correct} out of {total} questions correct. Let’s turn your results into a clear next step.
          </p>
        </div>
        <div className={styles.circle}>
          <span className={styles.circleNumber}>{Math.round(score)}</span>
          <span className={styles.circleLabel}>percent</span>
        </div>
      </section>

      <section className={styles.topicCard}>
        <div className={styles.sectionHeading}>
          <h2>Score by topic</h2>
          <span>{masteredCount} topics mastered · {weakTopics.length} need attention</span>
        </div>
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

      <section
        className={styles.studyPlan}
        aria-labelledby="study-plan-heading"
        aria-label={`${subject} actionable study plan`}
      >
        <div className={styles.planHeader}>
          <div>
            <h2 id="study-plan-heading">Actionable Study Plan</h2>
            <p>Start with step 1. Review the material, then practice what you learned.</p>
            <span className={styles.planSummary}>
              {weakTopics.length > 0
                ? `${weakTopics.length} topics to review · ${STUDY_MINUTES} minutes each`
                : `All ${masteredCount} topics are mastered.`}
            </span>
          </div>
          <div className={styles.examDate}>
            <strong>
              Exam: {formatStudyDate(parseDateInputValue(examDate))}{' '}
              {parseDateInputValue(examDate).getFullYear()}
            </strong>
            <button
              type="button"
              className={styles.changeDate}
              aria-expanded={isChangingExamDate}
              onClick={() => setIsChangingExamDate((isOpen) => !isOpen)}
            >
              {isChangingExamDate ? 'Close' : 'Change date'}
            </button>
            {isChangingExamDate && (
              <label className={styles.datePickerLabel}>
                Exam date
                <input
                  type="date"
                  value={examDate}
                  min={toDateInputValue(new Date())}
                  onChange={(event) => {
                    if (event.target.value) setExamDate(event.target.value);
                  }}
                />
              </label>
            )}
          </div>
        </div>

        {weakTopics.length > 0 ? (
          <ol className={styles.planList}>
            {weakTopics.map((topic, index) => {
              const topicMaterials = materials.filter((material) => material.topic === topic);
              const firstMaterial = topicMaterials[0];
              const reviewMaterial = topicMaterials.find(
                (material) => !/quiz|practice/i.test(`${material.contentType} ${material.title}`)
              ) || firstMaterial;
              const practiceMaterial = topicMaterials.find(
                (material) =>
                  material !== reviewMaterial &&
                  /quiz|practice/i.test(`${material.contentType} ${material.title}`)
              );
              const isCompleted = completedTopics.includes(topic);
              return (
                <li
                  key={topic}
                  className={`${styles.planStep} ${index === 0 ? styles.currentStep : ''}`}
                >
                  <span className={`${styles.stepNumber} ${isCompleted ? styles.completedStep : ''}`}>
                    {isCompleted ? '✓' : index + 1}
                  </span>
                  <div className={styles.stepDetails}>
                    <strong>{topic}</strong>
                    <p>
                      {reviewMaterial
                        ? `Review ${reviewMaterial.title}${practiceMaterial ? `, then practice ${practiceMaterial.title.toLowerCase()}` : ''}.`
                        : `Review ${topic.toLowerCase()} and practice what you have learned.`}
                    </p>
                  </div>
                  <div className={styles.stepSchedule}>
                    <strong>{formatStudyDate(studyDates[index])}</strong>
                    <span>{STUDY_MINUTES} min</span>
                  </div>
                  {firstMaterial ? (
                    <a
                      className={`${styles.materialButton} ${index === 0 ? styles.primaryMaterialButton : ''}`}
                      href={firstMaterial.resourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => toggleCompletedTopic(topic)}
                    >
                      {isCompleted ? 'Completed' : index === 0 ? 'Start studying' : 'View material'}
                    </a>
                  ) : (
                    <span className={styles.noMaterial}>No material available</span>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          <p className={styles.emptyPlan}>Great job! You don’t have any topics to review.</p>
        )}

        <div className={styles.planFooter}>
          <span>
            {weakTopics.length > 0
              ? `${completedTopics.length} of ${weakTopics.length} topics completed`
              : 'No review steps needed'}
          </span>
          <span>Follow the steps in order, starting with {subject}.</span>
        </div>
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