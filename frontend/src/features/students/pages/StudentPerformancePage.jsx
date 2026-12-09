import { useEffect, useState } from 'react';
import { Award, BookOpen, ChartNoAxesColumnIncreasing, TrendingUp } from 'lucide-react';
import StudentLayout from '../../../components/layout/StudentLayout/StudentLayout.jsx';
import useCurrentUser from '../../../hooks/useCurrentUser.js';
import {
  formatScore,
  getRecentResults,
  getSubjectPerformance,
} from '../data/studentDashboardData.js';
import { getStudentDashboard } from '../services/studentDashboardService.js';
import { getStudentRechecks } from '../services/recheckService.js';
import MyRecheckRequests from '../components/MyRecheckRequests.jsx';
import ReviewProgress from '../components/ReviewProgress.jsx';
import { getMaterialLogs } from '../services/materialLogService.js';
import RecheckAction from '../components/RecheckAction.jsx';
import RecheckModal from '../components/RecheckModal.jsx';
import styles from './StudentPerformancePage.module.css';

// Set to true to bring back the recheck request feature.
const RECHECK_ENABLED = false;

function formatDate(value, options = { dateStyle: 'medium' }) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, options).format(date);
}

function getTopicPerformance(attempts) {
  const topicScores = new Map();
  attempts.forEach((attempt) => {
    Object.entries(attempt.byTopic ?? {}).forEach(([topic, result]) => {
      const key = JSON.stringify([attempt.subject, topic]);
      const current = topicScores.get(key) ?? {
        subject: attempt.subject,
        topic,
        correct: 0,
        total: 0,
      };
      current.correct += result.correct;
      current.total += result.total;
      topicScores.set(key, current);
    });
  });

  return [...topicScores.values()]
    .map((item) => ({
      ...item,
      score: item.total ? (item.correct / item.total) * 100 : 0,
    }))
    .sort((first, second) => first.score - second.score || first.topic.localeCompare(second.topic));
}

function scoreLabel(score) {
  if (score >= 80) return 'Strong';
  if (score >= 60) return 'Building';
  return 'Needs review';
}

function MetricCard({ label, value, detail, Icon }) {
  return (
    <article className={styles.metricCard}>
      <div className={styles.metricHeader}>
        <span>{label}</span>
        <span className={styles.metricIcon} aria-hidden="true">
          <Icon size={18} />
        </span>
      </div>
      <p className={styles.metricValue}>{value}</p>
      <p className={styles.metricDetail}>{detail}</p>
    </article>
  );
}

function ScoreTrend({ attempts, subject }) {
  const points = attempts.map((attempt, index) => {
    const x = attempts.length === 1 ? 50 : 5 + (90 * index) / (attempts.length - 1);
    const score = Math.max(0, Math.min(100, Number(attempt.score) || 0));
    return { x, y: 95 - score * 0.9, attempt, score };
  });
  const coordinates = points.map(({ x, y }) => `${x},${y}`).join(' ');

  return (
    <section className={styles.card} aria-labelledby="score-trend-heading">
      <div className={styles.cardHeading}>
        <div>
          <h2 id="score-trend-heading">Score trend</h2>
          <p>
            {subject === 'all'
              ? `Your latest ${attempts.length} assessment scores, in order`
              : `Your latest ${attempts.length} ${subject} scores, in order`}
          </p>
        </div>
        <span className={`${styles.headingIcon} ${styles.headingIconRed}`} aria-hidden="true">
          <TrendingUp size={18} />
        </span>
      </div>
      {points.length === 0 ? (
        <p className={styles.emptyState}>
          {subject === 'all'
            ? 'Complete an assessment to see your score trend.'
            : `No ${subject} assessments are available yet.`}
        </p>
      ) : (
        <>
          <div className={styles.chart}>
            <div className={styles.chartAxis} aria-hidden="true">
              <span>100%</span>
              <span>50%</span>
              <span>0%</span>
            </div>
            <svg
              className={styles.chartPlot}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              role="img"
              aria-label={`Score trend across ${points.length} assessments`}
            >
              <line className={styles.gridLine} x1="5" x2="95" y1="5" y2="5" />
              <line className={styles.gridLine} x1="5" x2="95" y1="50" y2="50" />
              <line className={styles.gridLine} x1="5" x2="95" y1="95" y2="95" />
              {points.length > 1 && <polyline className={styles.trendLine} points={coordinates} />}
              {points.map(({ x, y, attempt, score }) => (
                <circle className={styles.trendPoint} key={attempt.attemptId} cx={x} cy={y} r="1.7">
                  <title>{`${attempt.subject}: ${formatScore(score)}% on ${formatDate(attempt.dateTaken)}`}</title>
                </circle>
              ))}
            </svg>
          </div>
          <div
            className={styles.chartLabels}
            style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}
          >
            {points.map(({ attempt, score }) => (
              <div key={attempt.attemptId} title={`${attempt.subject}: ${formatScore(score)}%`}>
                <strong>{formatScore(score)}%</strong>
                <span>{formatDate(attempt.dateTaken, { month: 'short', day: 'numeric' })}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default function StudentPerformancePage() {
  const { user } = useCurrentUser();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [rechecks, setRechecks] = useState([]);
  const [recheckError, setRecheckError] = useState('');
  const [recheckAttempt, setRecheckAttempt] = useState(null);
  const [reviewLogs, setReviewLogs] = useState([]);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getStudentDashboard(user?.userId, { signal: controller.signal })
      .then(setDashboard)
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      });

    return () => controller.abort();
  }, [user?.userId]);

  useEffect(() => {
    if (!user?.userId) return undefined;
    const controller = new AbortController();
    getMaterialLogs(user.userId, { signal: controller.signal })
      .then(setReviewLogs)
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setReviewError(loadError.message);
      });

    return () => controller.abort();
  }, [user?.userId]);

  const studentId = dashboard?.student?.studentId;

  useEffect(() => {
    if (!RECHECK_ENABLED || !studentId) return undefined;
    const controller = new AbortController();
    getStudentRechecks(studentId, { signal: controller.signal })
      .then(setRechecks)
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setRecheckError(loadError.message);
      });

    return () => controller.abort();
  }, [studentId]);

  // newest request per attempt (the backend sends them newest first)
  const latestRecheckByAttempt = new Map();
  rechecks.forEach((item) => {
    if (!latestRecheckByAttempt.has(item.attemptId)) latestRecheckByAttempt.set(item.attemptId, item);
  });

  const attempts = dashboard?.attempts ?? [];
  const displayedAttempts = selectedSubject === 'all'
    ? attempts
    : attempts.filter((attempt) => attempt.subject === selectedSubject);
  const recentAttempts = getRecentResults(displayedAttempts);
  const chronologicalAttempts = [...recentAttempts].reverse().slice(-8);
  const subjectPerformance = getSubjectPerformance(attempts);
  const topicPerformance = getTopicPerformance(displayedAttempts);
  const averageScore = displayedAttempts.length
    ? displayedAttempts.reduce((sum, attempt) => sum + Number(attempt.score || 0), 0) / displayedAttempts.length
    : null;
  const bestAttempt = displayedAttempts.reduce(
    (best, attempt) => (!best || attempt.score > best.score ? attempt : best),
    null
  );
  const scoreChange = recentAttempts.length > 1
    ? recentAttempts[0].score - recentAttempts[1].score
    : null;
  const changeDetail = scoreChange === null
    ? 'Take another assessment to see your trend'
    : `${scoreChange > 0 ? '+' : ''}${formatScore(scoreChange)} points from your previous result`;
  const completedAttempts = displayedAttempts.filter((attempt) => attempt.status === 'Completed').length;

  return (
    <StudentLayout activeNav="performance">
      <div className={styles.page}>
        <header className={styles.pageHeader}>
          <p className={styles.eyebrow}>Your learning overview</p>
          <h1>My Performance</h1>
          <p>
            {attempts.length
              ? `Explore your results across ${subjectPerformance.length} ${subjectPerformance.length === 1 ? 'subject' : 'subjects'}.`
              : 'See your assessment results, subject progress, and topic strengths in one place.'}
          </p>
        </header>

        {error ? (
          <p className={styles.error} role="alert">{error}</p>
        ) : !dashboard ? (
          <p className={styles.loading} role="status">Loading your performance…</p>
        ) : (
          <>
            <section className={styles.selectionBar} aria-label="Choose performance details">
              <div>
                <h2>Explore by subject</h2>
                <p>Choose a subject to filter the scorecards and detailed results; the subject comparison stays visible.</p>
              </div>
              <label htmlFor="performance-subject">
                Show details for
                <select
                  id="performance-subject"
                  value={selectedSubject}
                  onChange={(event) => setSelectedSubject(event.target.value)}
                >
                  <option value="all">All subjects</option>
                  {subjectPerformance.map((item) => (
                    <option key={item.subject} value={item.subject}>{item.subject}</option>
                  ))}
                </select>
              </label>
            </section>

            <section className={styles.metrics} aria-label={selectedSubject === 'all' ? 'Overall performance summary' : `${selectedSubject} performance summary`}>
              <MetricCard
                label={selectedSubject === 'all' ? 'Average score' : `${selectedSubject} average`}
                value={averageScore === null ? '—' : `${formatScore(averageScore)}%`}
                detail={displayedAttempts.length ? `Across ${displayedAttempts.length} assessments` : 'No results yet'}
                Icon={ChartNoAxesColumnIncreasing}
              />
              <MetricCard
                label="Best result"
                value={bestAttempt ? `${formatScore(bestAttempt.score)}%` : '—'}
                detail={bestAttempt ? `${bestAttempt.subject} · ${formatDate(bestAttempt.dateTaken)}` : 'No results yet'}
                Icon={Award}
              />
              <MetricCard
                label="Assessments taken"
                value={String(displayedAttempts.length)}
                detail={`${completedAttempts} completed`}
                Icon={BookOpen}
              />
              <MetricCard
                label="Recent change"
                value={scoreChange === null ? '—' : `${scoreChange > 0 ? '+' : ''}${formatScore(scoreChange)}`}
                detail={changeDetail}
                Icon={TrendingUp}
              />
            </section>

            <div className={styles.overviewGrid}>
              <section className={styles.card} aria-labelledby="subject-performance-heading">
                <div className={styles.cardHeading}>
                  <div>
                    <h2 id="subject-performance-heading">Performance by subject</h2>
                    <p>Average score across your attempts in each subject</p>
                  </div>
                  <span className={`${styles.headingIcon} ${styles.headingIconGold}`} aria-hidden="true">
                    <Award size={18} />
                  </span>
                </div>
                {subjectPerformance.length === 0 ? (
                  <p className={styles.emptyState}>Your subject results will appear here after an assessment.</p>
                ) : (
                  <ul className={styles.subjectList}>
                    {subjectPerformance.map((item) => (
                      <li key={item.subject}>
                        <div className={styles.subjectTopline}>
                          <div>
                            <strong>{item.subject}</strong>
                            <span>
                              {item.attemptCount} {item.attemptCount === 1 ? 'assessment' : 'assessments'}
                            </span>
                          </div>
                          <div className={styles.subjectScore}>
                            <strong>{formatScore(item.score)}%</strong>
                            <span className={item.score < 60 ? styles.needsReview : item.score < 80 ? styles.building : styles.strong}>
                              {scoreLabel(item.score)}
                            </span>
                          </div>
                        </div>
                        <div
                          className={styles.progressTrack}
                          role="progressbar"
                          aria-label={`${item.subject} average score`}
                          aria-valuenow={Math.round(item.score)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <span
                            className={`${styles.progressFill} ${item.score < 60 ? styles.lowFill : item.score < 80 ? styles.midFill : styles.highFill}`}
                            style={{ width: `${Math.max(0, Math.min(100, item.score))}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <ScoreTrend attempts={chronologicalAttempts} subject={selectedSubject} />
            </div>

            <section className={styles.card} aria-labelledby="topic-performance-heading">
              <div className={styles.cardHeading}>
                <div>
                  <h2 id="topic-performance-heading">Topic performance</h2>
                  <p>
                    {selectedSubject === 'all'
                      ? 'Combined results for every topic you’ve been assessed on'
                      : `Combined topic results for ${selectedSubject}`}
                  </p>
                </div>
                <span className={`${styles.headingIcon} ${styles.headingIconRed}`} aria-hidden="true">
                  <TrendingUp size={18} />
                </span>
              </div>
              {topicPerformance.length === 0 ? (
                <p className={styles.emptyState}>Topic breakdowns will appear here when available.</p>
              ) : (
                <ul className={styles.topicList}>
                  {topicPerformance.map((item) => (
                    <li key={`${item.subject}-${item.topic}`}>
                      <div className={styles.topicTopline}>
                        <div>
                          <span>{item.subject}</span>
                          <strong>{item.topic}</strong>
                          <small>{item.correct} of {item.total} questions correct</small>
                        </div>
                        <div className={styles.subjectScore}>
                          <strong>{formatScore(item.score)}%</strong>
                          <span className={item.score < 60 ? styles.needsReview : item.score < 80 ? styles.building : styles.strong}>
                            {scoreLabel(item.score)}
                          </span>
                        </div>
                      </div>
                      <div
                        className={styles.progressTrack}
                        role="progressbar"
                        aria-label={`${item.subject} ${item.topic} score`}
                        aria-valuenow={Math.round(item.score)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <span
                          className={`${styles.progressFill} ${item.score < 60 ? styles.lowFill : item.score < 80 ? styles.midFill : styles.highFill}`}
                          style={{ width: `${Math.max(0, Math.min(100, item.score))}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={styles.card} aria-labelledby="assessment-history-heading">
              <div className={styles.cardHeading}>
                <div>
                  <h2 id="assessment-history-heading">Assessment history</h2>
                  <p>
                    {selectedSubject === 'all'
                      ? 'All your recorded assessment attempts'
                      : `Your recorded ${selectedSubject} attempts`}
                  </p>
                </div>
                <span className={`${styles.headingIcon} ${styles.headingIconGold}`} aria-hidden="true">
                  <BookOpen size={18} />
                </span>
              </div>
              <div className={styles.tableScroller}>
                <table className={styles.historyTable}>
                  <thead>
                    <tr>
                      <th scope="col">Subject</th>
                      <th scope="col">Questions correct</th>
                      <th scope="col">Score</th>
                      <th scope="col">Status</th>
                      <th scope="col">Date taken</th>
                      {RECHECK_ENABLED && <th scope="col">Recheck</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {recentAttempts.length === 0 ? (
                      <tr>
                        <td colSpan={RECHECK_ENABLED ? 6 : 5}>
                          {selectedSubject === 'all'
                            ? 'No assessment attempts yet.'
                            : `No ${selectedSubject} assessment attempts yet.`}
                        </td>
                      </tr>
                    ) : recentAttempts.map((attempt) => (
                      <tr key={attempt.attemptId}>
                        <th scope="row">{attempt.subject}</th>
                        <td>{attempt.correct}/{attempt.total}</td>
                        <td className={styles.historyScore}>{formatScore(attempt.score)}%</td>
                        <td>
                          <span className={`${styles.status} ${attempt.status === 'Completed' ? styles.statusComplete : styles.statusOther}`}>
                            {attempt.status || 'Recorded'}
                          </span>
                        </td>
                        <td>{formatDate(attempt.dateTaken)}</td>
                        {RECHECK_ENABLED && (
                          <td>
                            <RecheckAction
                              attempt={attempt}
                              request={latestRecheckByAttempt.get(attempt.attemptId)}
                              onRequest={setRecheckAttempt}
                            />
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <ReviewProgress logs={reviewLogs} attempts={attempts} error={reviewError} />

            {RECHECK_ENABLED && <MyRecheckRequests requests={rechecks} error={recheckError} />}
          </>
        )}

        {recheckAttempt && (
          <RecheckModal
            attempt={recheckAttempt}
            studentId={studentId}
            onClose={() => setRecheckAttempt(null)}
            onCreated={(created) => {
              setRechecks((current) => [created, ...current]);
              setRecheckAttempt(null);
            }}
          />
        )}
      </div>
    </StudentLayout>
  );
}