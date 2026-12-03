import { useEffect, useState } from 'react';
import { getAssessmentToTake, submitAssessment } from '../services/teacherAssessmentService.js';
import styles from './TakeAssessmentModal.module.css';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function TakeAssessmentModal({ assessmentId, userId, onClose, onSubmitted }) {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getAssessmentToTake(assessmentId, { signal: controller.signal })
      .then((data) => {
        setQuiz(data);
        setAnswers(data.questions.map(() => null));
      })
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      });
    return () => controller.abort();
  }, [assessmentId]);

  function choose(questionIndex, choiceIndex) {
    setAnswers((current) => current.map((value, i) => (i === questionIndex ? choiceIndex : value)));
  }

  async function handleSubmit() {
    setError('');
    setSaving(true);
    try {
      const data = await submitAssessment(assessmentId, userId, answers);
      setResult(data);
      onSubmitted?.();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  const unanswered = answers.filter((value) => value === null).length;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Answer assessment">
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2>{quiz?.title ?? 'Assessment'}</h2>
            {quiz && <p>{quiz.subjectName}</p>}
          </div>
          <button className={styles.closeButton} type="button" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}
        {!quiz && !error && <p className={styles.note}>Loading questions…</p>}

        {result ? (
          <div className={styles.result}>
            <p className={styles.score}>{result.score}%</p>
            <p className={styles.note}>
              You got {result.correct} out of {result.total} correct.
            </p>
            <button className={styles.submitButton} type="button" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          quiz && (
            <>
              <div className={styles.body}>
                {quiz.questions.map((question, qIndex) => (
                  <fieldset key={qIndex} className={styles.question}>
                    <legend>
                      {qIndex + 1}. {question.text}
                    </legend>
                    {question.choices.map((choice, cIndex) => (
                      <label key={cIndex} className={styles.choice}>
                        <input
                          type="radio"
                          name={`question-${qIndex}`}
                          checked={answers[qIndex] === cIndex}
                          onChange={() => choose(qIndex, cIndex)}
                        />
                        <span>
                          {LETTERS[cIndex]}. {choice}
                        </span>
                      </label>
                    ))}
                  </fieldset>
                ))}
              </div>
              <div className={styles.footer}>
                <span className={styles.note}>
                  {unanswered === 0 ? 'All questions answered.' : `${unanswered} not answered yet.`}
                </span>
                <button
                  className={styles.submitButton}
                  type="button"
                  onClick={handleSubmit}
                  disabled={saving}
                >
                  {saving ? 'Sending…' : 'Submit answers'}
                </button>
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}