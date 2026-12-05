import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '../../../components/layout/StudentLayout/StudentLayout.jsx';
import useCurrentUser from '../../../hooks/useCurrentUser.js';
import { getCurrentUser, saveUser } from '../../auth/services/authService.js';
import { ROUTES } from '../../../routes/paths.js';
import { DIAGNOSTIC_MINUTES } from '../services/diagnosticService.js';
import QuestionCard from '../components/QuestionCard/QuestionCard.jsx';
import QuestionNavigator from '../components/QuestionNavigator/QuestionNavigator.jsx';
import TestControls from '../components/TestControls/TestControls.jsx';
import TestTimer from '../components/TestTimer/TestTimer.jsx';
import styles from './DiagnosticTestPage.module.css';
import { program, subjects } from '../data/mockData.js';
import './DiagnosticTest.css';

const MAX_SUBJECTS = 3;
const LETTERS = ['a', 'b', 'c', 'd'];

// Turn the mock data of the chosen subjects into the same question shape the old test uses:
// { id, topic, prompt, options: [{ id, text }], correctId }
function buildQuestions(chosenSubjects) {
  return chosenSubjects.flatMap((subject) =>
    subject.subtopics.flatMap((subtopic, sIdx) =>
      subtopic.questions.map((q, qIdx) => ({
        id: `${subject.subjectCode}-${sIdx}-${qIdx}`,
        topic: subtopic.name,
        prompt: q.text,
        options: q.choices.map((text, i) => ({ id: LETTERS[i], text })),
        correctId: LETTERS[q.answer],
      }))
    )
  );
}

function DiagnosticTestContent() {
  const navigate = useNavigate();

  const [step, setStep] = useState('pick'); // 'pick' -> 'test'
  const [selected, setSelected] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [timeLeft, setTimeLeft] = useState(DIAGNOSTIC_MINUTES * 60);
  const submittedRef = useRef(false);

  // ---------- Step 1: pick subjects ----------
  function toggleSubject(code) {
    if (selected.includes(code)) {
      setSelected(selected.filter((c) => c !== code));
    } else if (selected.length < MAX_SUBJECTS) {
      setSelected([...selected, code]);
    }
  }

  function startTest() {
    const chosen = subjects.filter((s) => selected.includes(s.subjectCode));
    setQuestions(buildQuestions(chosen));
    setCurrentIndex(0);
    setAnswers({});
    setFlagged({});
    setTimeLeft(DIAGNOSTIC_MINUTES * 60);
    submittedRef.current = false;
    setStep('test');
  }

  // ---------- Timer ----------
  useEffect(() => {
    if (step !== 'test') return undefined;
    const id = setInterval(() => setTimeLeft((s) => Math.max(s - 1, 0)), 1000);
    return () => clearInterval(id);
  }, [step]);

  // Auto-submit when the time runs out (runs every render so it always sees the latest answers)
  useEffect(() => {
    if (step === 'test' && timeLeft === 0) submitTest();
  });

  // ---------- Step 2: answer ----------
  const total = questions.length;
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  function selectAnswer(optionId) {
    setAnswers({ ...answers, [currentQuestion.id]: optionId });
  }

  function toggleFlag() {
    const next = { ...flagged };
    if (next[currentQuestion.id]) delete next[currentQuestion.id];
    else next[currentQuestion.id] = true;
    setFlagged(next);
  }

  const goTo = (index) => {
    if (index >= 0 && index < total) setCurrentIndex(index);
  };

  function handleSubmit() {
    const unanswered = total - answeredCount;
    const message =
      unanswered > 0
        ? `You still have ${unanswered} unanswered question${unanswered === 1 ? '' : 's'}. Submit anyway?`
        : 'Submit your diagnostic test?';
    if (window.confirm(message)) submitTest();
  }

  // ---------- Step 3: automatic score calculation ----------
  function submitTest() {
    if (submittedRef.current) return;
    submittedRef.current = true;

    const byTopic = {};
    let correct = 0;

    questions.forEach((q) => {
      if (!byTopic[q.topic]) byTopic[q.topic] = { correct: 0, total: 0 };
      byTopic[q.topic].total += 1;
      if (answers[q.id] === q.correctId) {
        byTopic[q.topic].correct += 1;
        correct += 1;
      }
    });

    const result = {
      subject: subjects
        .filter((s) => selected.includes(s.subjectCode))
        .map((s) => s.subjectName)
        .join(', '),
      correct,
      total,
      score: total ? Math.round((correct / total) * 10000) / 100 : 0,
      byTopic,
    };

    // TODO (backend): POST the attempt to the Spring Boot API here to save an AssessmentAttempt.

    // Unlock the dashboard (this is the same flag the old test sets after it submits).
    const user = getCurrentUser();
    saveUser({ ...user, hasCompletedDiagnostic: true });

    navigate(ROUTES.DIAGNOSTIC_RESULTS, { replace: true, state: { result } });
  }

  // ---------- Screens ----------
  if (step === 'pick') {
    return (
      <div className="dt">
        <h2>Choose your subjects</h2>
        <p>
          Program: <strong>{program}</strong>. Pick up to {MAX_SUBJECTS} subjects to be tested on.
        </p>

        <div className="dt-subjects">
          {subjects.map((s) => (
            <label
              key={s.subjectCode}
              className={'dt-card' + (selected.includes(s.subjectCode) ? ' dt-selected' : '')}
            >
              <input
                type="checkbox"
                checked={selected.includes(s.subjectCode)}
                onChange={() => toggleSubject(s.subjectCode)}
              />
              {s.subjectName}
            </label>
          ))}
        </div>

        <button className="dt-start" disabled={selected.length === 0} onClick={startTest}>
          Start test
        </button>
      </div>
    );
  }

  if (!currentQuestion) return <p role="alert">No questions available.</p>;

  const progressPercent = ((currentIndex + 1) / total) * 100;

  return (
    <>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h1>Personalized Diagnostic Test</h1>
          <p>
            Question {currentIndex + 1} of {total}
          </p>
          <div className={styles.progressTrack} role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={currentIndex + 1} aria-label="Test progress">
            <div className={styles.progressFill} style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
        <TestTimer secondsLeft={timeLeft} />
      </div>

      <div className={styles.grid}>
        <section className={styles.questionPanel}>
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            selectedOptionId={answers[currentQuestion.id]}
            onSelect={selectAnswer}
          />
          <TestControls
            isFirst={currentIndex === 0}
            isLast={currentIndex === total - 1}
            isFlagged={Boolean(flagged[currentQuestion.id])}
            onPrevious={() => goTo(currentIndex - 1)}
            onNext={() => goTo(currentIndex + 1)}
            onToggleFlag={toggleFlag}
          />
        </section>

        <aside className={styles.sidePanel}>
          <QuestionNavigator
            questions={questions}
            currentIndex={currentIndex}
            answers={answers}
            flagged={flagged}
            onSelect={goTo}
          />

          <button type="button" className={styles.submitButton} onClick={handleSubmit}>
            Submit test
          </button>
        </aside>
      </div>
    </>
  );
}

// Wrap with the student layout (sidebar + header)
export default function DiagnosticTest() {
  const { user } = useCurrentUser();
  return (
    <StudentLayout sidebarLocked={!user?.hasCompletedDiagnostic}>
      <DiagnosticTestContent />
    </StudentLayout>
  );
}