import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '../../../components/layout/StudentLayout/StudentLayout.jsx';
import useCurrentUser from '../../../hooks/useCurrentUser.js';
import { ROUTES } from '../../../routes/paths.js';
import './DiagnosticTest.css';

const PROGRAM = 'BSIT';
const SUBJECTS = [
  'Java Programming',
  'React JS',
  'Information Management (SQL)',
  'Data Analytics',
];

function SubjectPicker() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState('');

  const handleStart = () => {
    // The old test page loads this subject's questions from the backend.
    navigate(`${ROUTES.DIAGNOSTIC_TEST}?subject=${encodeURIComponent(selected)}`);
  };

  return (
    <div className="dt">
      <h2>Choose a subject</h2>
      <p>
        Program: <strong>{PROGRAM}</strong>. Pick the subject you want to be tested on. You can
        take another subject later.
      </p>

      <div className="dt-subjects">
        {SUBJECTS.map((subject) => (
          <label key={subject} className={'dt-card' + (selected === subject ? ' dt-selected' : '')}>
            <input
              type="radio"
              name="subject"
              checked={selected === subject}
              onChange={() => setSelected(subject)}
            />
            {subject}
          </label>
        ))}
      </div>

      <button className="dt-start" disabled={!selected} onClick={handleStart}>
        Start test
      </button>
    </div>
  );
}

export default function DiagnosticTest() {
  const { user } = useCurrentUser();
  return (
    <StudentLayout sidebarLocked={!user?.hasCompletedDiagnostic}>
      <SubjectPicker />
    </StudentLayout>
  );
}