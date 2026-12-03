import { useEffect, useState } from 'react';
import useCurrentUser from '../../../hooks/useCurrentUser.js';
import { getTeacherAssessments } from '../services/teacherAssessmentService.js';
import TakeAssessmentModal from './TakeAssessmentModal.jsx';
import styles from './DashboardWidgets.module.css';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

export default function TeacherAssessments({ onSubmitted }) {
  const { user } = useCurrentUser();
  const [assessments, setAssessments] = useState(null);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getTeacherAssessments({ signal: controller.signal })
      .then(setAssessments)
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      });
    return () => controller.abort();
  }, []);

  const list = assessments ?? [];
  const visible = showAll ? list : list.slice(0, 6);

  return (
    <section className={styles.resultsSection} aria-labelledby="teacher-assessments-heading">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="teacher-assessments-heading">Teacher assessments</h2>
          <p>All assessments made by your teachers</p>
        </div>
        {list.length > 6 && (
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
              <th scope="col">Teacher</th>
              <th scope="col">Assessment</th>
              <th scope="col">Subject</th>
              <th scope="col">Questions</th>
              <th scope="col">Created</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {assessments === null && !error ? (
              <tr>
                <td colSpan="6">Loading assessments…</td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan="6">No teacher has made an assessment yet.</td>
              </tr>
            ) : (
              visible.map((item) => (
                <tr key={item.assessmentId}>
                  <th scope="row">{item.teacherName}</th>
                  <td>{item.title}</td>
                  <td>{item.subjectName}</td>
                  <td>{item.questionCount}</td>
                  <td>{formatDate(item.createdAt)}</td>
                  <td>
                    <button
                      className={styles.viewAllButton}
                      type="button"
                      disabled={item.questionCount === 0}
                      onClick={() => setOpenId(item.assessmentId)}
                    >
                      Take
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {openId && (
        <TakeAssessmentModal
          assessmentId={openId}
          userId={user?.userId}
          onClose={() => setOpenId(null)}
          onSubmitted={onSubmitted}
        />
      )}
    </section>
  );
}