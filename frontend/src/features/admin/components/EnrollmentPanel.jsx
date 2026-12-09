import { useEffect, useState } from 'react';

import {
  createEnrollment,
  deleteEnrollment,
  getEnrollments,
  getTeacherSubjects,
  saveTeacherSubjects,
} from '../services/enrollmentService.js';
import widgets from './AdminWidgets.module.css';
import styles from './EnrollmentPanel.module.css';

// must match the subject names of the questions
const SUBJECTS = ['Java Programming', 'React JS', 'Information Management (SQL)', 'Data Analytics'];

export default function EnrollmentPanel({ users }) {
  const students = users.filter((u) => u.role === 'student');
  const teachers = users.filter((u) => u.role === 'teacher');

  const [teacherSubjects, setTeacherSubjects] = useState({});
  const [enrollments, setEnrollments] = useState([]);
  const [studentId, setStudentId] = useState('');
  const [subject, setSubject] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getTeacherSubjects(), getEnrollments()])
      .then(([subjectRows, enrollmentRows]) => {
        const bySubject = {};
        subjectRows.forEach((row) => {
          bySubject[row.userId] = row.subjects;
        });
        setTeacherSubjects(bySubject);
        setEnrollments(enrollmentRows);
      })
      .catch((loadError) => setError(loadError.message));
  }, []);

  const subjectsOf = (userId) => teacherSubjects[userId] ?? [];
  const handles = (userId, name) =>
    subjectsOf(userId).some((s) => s.toLowerCase() === name.toLowerCase());
  const teachersForSubject = teachers.filter((t) => handles(t.userId, subject));

  async function toggleSubject(teacherUserId, name) {
    const current = subjectsOf(teacherUserId);
    const next = handles(teacherUserId, name)
      ? current.filter((s) => s.toLowerCase() !== name.toLowerCase())
      : [...current, name];

    setError('');
    setMessage('');
    try {
      const saved = await saveTeacherSubjects(teacherUserId, next);
      setTeacherSubjects({ ...teacherSubjects, [teacherUserId]: saved.subjects });
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  async function handleEnroll() {
    setError('');
    setMessage('');
    try {
      const created = await createEnrollment({
        studentUserId: Number(studentId),
        teacherUserId: Number(teacherId),
        subject,
      });
      setEnrollments([created, ...enrollments]);
      setMessage(`${created.studentName} is now enrolled in ${created.subject} under ${created.teacherName}.`);
      setStudentId('');
      setTeacherId('');
    } catch (enrollError) {
      setError(enrollError.message);
    }
  }

  async function handleRemove(id) {
    setError('');
    setMessage('');
    try {
      await deleteEnrollment(id);
      setEnrollments(enrollments.filter((e) => e.enrollmentId !== id));
    } catch (removeError) {
      setError(removeError.message);
    }
  }

  return (
    <section className={`${widgets.resultsSection} ${styles.panel}`}>
      <div className={widgets.sectionHeading}>
        <div>
          <h2>Enrollment</h2>
          <p>Set the subjects each teacher handles, then enroll students under them.</p>
        </div>
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {message && <p className={styles.message} role="status">{message}</p>}

      <div className={styles.block}>
        <h3>Teacher subjects</h3>
        {teachers.length === 0 ? (
          <p className={styles.empty}>No teachers yet.</p>
        ) : (
          teachers.map((t) => (
            <div key={t.userId} className={styles.teacherRow}>
              <span className={styles.teacherName}>
                {t.fullName} <small>{t.schoolId}</small>
              </span>
              <div className={styles.checks}>
                {SUBJECTS.map((name) => (
                  <label key={name}>
                    <input
                      type="checkbox"
                      checked={handles(t.userId, name)}
                      onChange={() => toggleSubject(t.userId, name)}
                    />
                    {name}
                  </label>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <div className={styles.block}>
        <h3>Enroll a student</h3>
        <div className={styles.form}>
          <select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">Student</option>
            {students.map((s) => (
              <option key={s.userId} value={s.userId}>{s.fullName} ({s.schoolId})</option>
            ))}
          </select>

          <select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setTeacherId('');
            }}
          >
            <option value="">Subject</option>
            {SUBJECTS.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>

          <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} disabled={!subject}>
            <option value="">{subject && teachersForSubject.length === 0 ? 'No teacher for this subject' : 'Teacher'}</option>
            {teachersForSubject.map((t) => (
              <option key={t.userId} value={t.userId}>{t.fullName} ({t.schoolId})</option>
            ))}
          </select>

          <button type="button" onClick={handleEnroll} disabled={!studentId || !subject || !teacherId}>
            Enroll
          </button>
        </div>
      </div>

      <div className={widgets.tableScroller}>
        <table className={widgets.table}>
          <thead>
            <tr>
              <th scope="col">Student</th>
              <th scope="col">Subject</th>
              <th scope="col">Teacher</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            {enrollments.length === 0 ? (
              <tr>
                <td colSpan="4" className={widgets.emptyCell}>No enrollments yet.</td>
              </tr>
            ) : (
              enrollments.map((e) => (
                <tr key={e.enrollmentId}>
                  <th scope="row">{e.studentName}</th>
                  <td>{e.subject}</td>
                  <td>{e.teacherName}</td>
                  <td>
                    <button type="button" className={styles.remove} onClick={() => handleRemove(e.enrollmentId)}>
                      Remove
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