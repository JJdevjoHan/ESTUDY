import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import StudentLayout from '../../../components/layout/StudentLayout/StudentLayout.jsx';
import useCurrentUser from '../../../hooks/useCurrentUser.js';
import { ROUTES } from '../../../routes/paths.js';
import { getMaterialLogs, markMaterialReviewed } from '../../students/services/materialLogService.js';
import { getStudentDashboard } from '../../students/services/studentDashboardService.js';
import { DIAGNOSTIC_MINUTES, DIAGNOSTIC_SUBJECT, getMaterialsForTopics } from '../services/diagnosticService.js';
import styles from './DiagnosticResultsPage.module.css';


const WEAK_BELOW = 60;
const STUDY_MINUTES = 30;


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

export default function DiagnosticResultsPage() {
  const { user } = useCurrentUser();
  const { state } = useLocation();
  const navigate = useNavigate();

  // Right after a test the result comes with the page. Otherwise (Test Hub link, page reload)
  // we load the student's latest attempt, so the study plan and materials are always reachable.
  const [latestAttempt, setLatestAttempt] = useState(null);
  const [isLoadingLatest, setIsLoadingLatest] = useState(!state?.result);
  const [latestError, setLatestError] = useState('');
  const result = state?.result ?? latestAttempt;

  const [materials, setMaterials] = useState([]);
  const [materialsError, setMaterialsError] = useState('');
  const [examDate, setExamDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 14);
    return toDateInputValue(date);
  });
  const [isChangingExamDate, setIsChangingExamDate] = useState(false);
  const [reviewedIds, setReviewedIds] = useState(() => new Set());
  const [savingId, setSavingId] = useState(null);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    const weak = weakTopicsOf(result);
    if (weak.length === 0) return;
    getMaterialsForTopics(weak)
      .then(setMaterials)
      .catch((err) => setMaterialsError(err.message));
  }, [result]);

  // materials this student already marked as reviewed (saved in the database)
  useEffect(() => {
    if (!user?.userId) return;
    getMaterialLogs(user.userId)
      .then((logs) => setReviewedIds(new Set(logs.map((log) => log.materialId))))
      .catch((err) => setReviewError(err.message));
  }, [user?.userId]);

  useEffect(() => {
    if (state?.result) return undefined;
    if (!user?.userId) {
      setIsLoadingLatest(false);
      return undefined;
    }

    const controller = new AbortController();
    getStudentDashboard(user.userId, { signal: controller.signal })
      .then((dashboard) => {
        const latest = dashboard.attempts
          .filter((attempt) => attempt.byTopic && Object.keys(attempt.byTopic).length > 0)
          .sort((first, second) => Date.parse(second.dateTaken) - Date.parse(first.dateTaken))[0];
        setLatestAttempt(latest ?? null);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setLatestError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingLatest(false);
      });

    return () => controller.abort();
  }, [state?.result, user?.userId]);

  if (!result) {
    if (isLoadingLatest) {
      return (
        <StudentLayout sidebarLocked={!user?.hasCompletedDiagnostic}>
          <p role="status">Loading your latest results…</p>
        </StudentLayout>
      );
    }
    if (latestError) {
      return (
        <StudentLayout sidebarLocked={!user?.hasCompletedDiagnostic}>
          <p role="alert" className={styles.emptyPlan}>{latestError}</p>
          <Link to={ROUTES.DIAGNOSTIC} className={styles.continueLink}>Back to Test Hub</Link>
        </StudentLayout>
      );
    }
    // no attempt yet: first-time students start at the Test Hub
    return <Navigate to={ROUTES.DIAGNOSTIC} replace />;
  }

  const { correct, total, score, byTopic } = result;
  const subject = result.subject || DIAGNOSTIC_SUBJECT;
  const topics = Object.entries(byTopic);
  const weakTopics = weakTopicsOf(result);
  const studyDates = createStudyDates(weakTopics.length, examDate);
  const masteredCount = topics.length - weakTopics.length;
  const pickReviewMaterial = (topic) => {
    const topicMaterials = materials.filter((material) => material.topic === topic);
    return (
      topicMaterials.find((material) => !/quiz|practice/i.test(`${material.contentType} ${material.title}`)) ||
      topicMaterials[0]
    );
  };
  const reviewedCount = weakTopics.filter((topic) => {
    const material = pickReviewMaterial(topic);
    return material && reviewedIds.has(material.materialId);
  }).length;

  const handleRetake = () => {
    if (window.confirm(`Start the test now? The ${DIAGNOSTIC_MINUTES}-minute timer begins right away.`)) {
      navigate(ROUTES.DIAGNOSTIC_SUBJECTS);
    }
  };

  const handleMarkReviewed = async (material) => {
    setReviewError('');
    setSavingId(material.materialId);
    try {
      await markMaterialReviewed({ userId: user?.userId, materialId: material.materialId });
      setReviewedIds((current) => new Set(current).add(material.materialId));
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSavingId(null);
    }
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

        {materialsError && <p className={styles.emptyPlan}>{materialsError}</p>}
        {reviewError && (
          <p className={styles.emptyPlan} role="alert">
            {reviewError}
          </p>
        )}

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
              const isCompleted = Boolean(reviewMaterial) && reviewedIds.has(reviewMaterial.materialId);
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
                    {reviewMaterial && (
                      <div className={styles.stepActions}>
                        {isCompleted ? (
                          <span className={styles.reviewedLabel}>✓ Reviewed</span>
                        ) : (
                          <button
                            type="button"
                            className={styles.reviewButton}
                            disabled={savingId === reviewMaterial.materialId}
                            onClick={() => handleMarkReviewed(reviewMaterial)}
                          >
                            {savingId === reviewMaterial.materialId ? 'Saving…' : 'Mark as reviewed'}
                          </button>
                        )}
                        {topicMaterials.length > 1 && (
                          <details className={styles.moreMaterials}>
                            <summary>All materials ({topicMaterials.length})</summary>
                            <ul>
                              {topicMaterials.map((material) => (
                                <li key={material.materialId}>
                                  <a href={material.resourceUrl} target="_blank" rel="noreferrer">
                                    {material.title}
                                  </a>
                                  <span className={styles.materialType}>{material.contentType}</span>
                                </li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </div>
                    )}
                  </div>
                  <div className={styles.stepSchedule}>
                    <strong>{formatStudyDate(studyDates[index])}</strong>
                    <span>{STUDY_MINUTES} min</span>
                  </div>
                  {reviewMaterial ? (
                    <a
                      className={`${styles.materialButton} ${index === 0 ? styles.primaryMaterialButton : ''}`}
                      href={reviewMaterial.resourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {isCompleted ? 'Open again' : index === 0 ? 'Start studying' : 'View material'}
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
              ? `${reviewedCount} of ${weakTopics.length} topics reviewed`
              : 'No review steps needed'}
          </span>
          <span>Follow the steps in order, starting with {subject}.</span>
        </div>
      </section>

      <section className={styles.retakeCard} aria-labelledby="retake-heading">
        <div>
          <h2 id="retake-heading">Ready to check your progress?</h2>
          <p>
            Take the test again whenever you like. Your study plan and materials stay here, so you can keep
            reviewing first.
          </p>
        </div>
        <button type="button" className={styles.retakeButton} onClick={handleRetake}>
          Retake the test
        </button>
      </section>

      <Link to={ROUTES.DASHBOARD_STUDENT} className={styles.continueLink}>
        Continue to my dashboard
      </Link>
    </StudentLayout>
  );
}