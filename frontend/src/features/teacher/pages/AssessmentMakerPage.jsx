import { Fragment, useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import TeacherLayout from '../components/TeacherLayout.jsx';
import { useSubjects, addSubject, deleteSubject } from '../store/subjectStore.js';
import { useAssessments, addAssessment, deleteAssessment } from '../store/assessmentStore.js';
import widgets from '../components/Widgets.module.css';
import tools from '../components/ClassTools.module.css';
import styles from './AssessmentMakerPage.module.css';
import AssessmentResults from '../components/AssessmentResults.jsx';

const EMPTY_QUESTION = { text: '', choices: ['', '', '', ''], answer: 0 };
const LETTERS = ['A', 'B', 'C', 'D'];

export default function AssessmentMakerPage() {
  const { subjects, loaded: subjectsLoaded, error: subjectsError } = useSubjects();
  const { assessments, error: assessmentsError } = useAssessments();

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [draft, setDraft] = useState(EMPTY_QUESTION);
  const [message, setMessage] = useState(null); // { type: 'error' | 'success', text }
  const [saving, setSaving] = useState(false);

  // Add / remove subjects
  const [showSubjects, setShowSubjects] = useState(false);
  const [newSubject, setNewSubject] = useState('');
    const [openResultsId, setOpenResultsId] = useState(null);
  const [subjectMessage, setSubjectMessage] = useState(null); // { type: 'error' | 'success', text }

  const shortDate = (value) =>
    value ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';

  const handleAddSubject = async (event) => {
    event.preventDefault();
    const result = await addSubject(newSubject);
    if (!result.ok) {
      setSubjectMessage({ type: 'error', text: result.error });
      return;
    }
    // pick the new subject right away so the teacher can keep working
    setSubjectId(String(result.subject.subjectId));
    setNewSubject('');
    setSubjectMessage({ type: 'success', text: `${result.subject.name} was added.` });
    setMessage(null);
  };

  const handleRemoveSubject = async (subject) => {
    if (!window.confirm(`Remove ${subject.name}?`)) return;
    const result = await deleteSubject(subject.subjectId);
    if (!result.ok) {
      setSubjectMessage({ type: 'error', text: result.error });
      return;
    }
    if (String(subject.subjectId) === subjectId) setSubjectId('');
    setSubjectMessage({ type: 'success', text: `${subject.name} was removed.` });
  };

  const changeChoice = (index, value) => {
    setDraft((current) => ({
      ...current,
      choices: current.choices.map((choice, i) => (i === index ? value : choice)),
    }));
    setMessage(null);
  };

  const addQuestion = () => {
    const text = draft.text.trim();
    const choices = draft.choices.map((choice) => choice.trim());
    if (!text) {
      setMessage({ type: 'error', text: 'Write the question first.' });
      return;
    }
    if (choices.some((choice) => !choice)) {
      setMessage({ type: 'error', text: 'Fill in all four choices.' });
      return;
    }
    setQuestions((current) => [
      ...current,
      { id: `question-${Date.now()}`, text, choices, answer: draft.answer },
    ]);
    setDraft(EMPTY_QUESTION);
    setMessage(null);
  };

  const removeQuestion = (id) => {
    setQuestions((current) => current.filter((question) => question.id !== id));
  };

  const saveAssessment = async () => {
    setSaving(true);
    const result = await addAssessment({ title, subjectId, questions });
    setSaving(false);
    if (!result.ok) {
      setMessage({ type: 'error', text: result.error });
      return;
    }
    setTitle('');
    setSubjectId('');
    setQuestions([]);
    setDraft(EMPTY_QUESTION);
    setMessage({ type: 'success', text: 'Assessment saved.' });
  };

  const handleDelete = async (assessment) => {
    if (!window.confirm(`Delete ${assessment.title}?`)) return;
    const result = await deleteAssessment(assessment.assessmentId);
    if (!result.ok) setMessage({ type: 'error', text: result.error });
  };

  return (
    <TeacherLayout activeKey="assessment" title="ASSESSMENT MAKER">
      <div className={tools.panel}>
        <h2 className={tools.panelTitle}>New assessment</h2>

        <div className={tools.formRow}>
          <label className={tools.field}>
            <span>Title</span>
            <input
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setMessage(null);
              }}
              placeholder="e.g. Quiz 1"
            />
          </label>

          <label className={tools.field}>
            <span>Subject</span>
            <select
              value={subjectId}
              onChange={(event) => {
                setSubjectId(event.target.value);
                setMessage(null);
              }}
            >
              <option value="">Choose a subject</option>
              {subjects.map((subject) => (
                <option key={subject.subjectId} value={subject.subjectId}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className={styles.subjectTools}>
          <button
            type="button"
            className={tools.secondary}
            onClick={() => {
              setShowSubjects((open) => !open);
              setSubjectMessage(null);
            }}
            aria-expanded={showSubjects}
          >
            <Plus size={16} aria-hidden="true" />
            {showSubjects ? 'Close' : 'Add subject'}
          </button>
          {subjectsLoaded && subjects.length === 0 && !subjectsError && (
            <span className={tools.hint}>No subjects yet. Add one to start.</span>
          )}
          {subjectsError && (
            <span className={tools.error} role="alert">
              {subjectsError}
            </span>
          )}
        </div>

        {showSubjects && (
          <div className={styles.subjectPanel}>
            <form className={tools.formRow} onSubmit={handleAddSubject}>
              <label className={tools.field}>
                <span>New subject name</span>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(event) => {
                    setNewSubject(event.target.value);
                    setSubjectMessage(null);
                  }}
                  placeholder="e.g. Chemistry"
                  maxLength={100}
                  autoFocus
                />
              </label>
              <div className={tools.formActions}>
                <button type="submit" className={tools.primary}>
                  Add
                </button>
              </div>
            </form>

            {subjectMessage && (
              <p className={subjectMessage.type === 'error' ? tools.error : tools.success} role="alert">
                {subjectMessage.text}
              </p>
            )}

            {subjects.length > 0 && (
              <ul className={styles.subjectList}>
                {subjects.map((subject) => (
                  <li key={subject.subjectId}>
                    <span>{subject.name}</span>
                    <button type="button" className={tools.danger} onClick={() => handleRemoveSubject(subject)}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <h3 className={tools.panelTitle} style={{ marginTop: 18 }}>
          Add a question
        </h3>

        <label className={tools.field}>
          <span>Question</span>
          <input
            type="text"
            value={draft.text}
            onChange={(event) => {
              setDraft((current) => ({ ...current, text: event.target.value }));
              setMessage(null);
            }}
            placeholder="Write the question"
          />
        </label>

        <p className={tools.hint} style={{ marginTop: 10 }}>
          Choose the circle beside the right answer.
        </p>
        {draft.choices.map((choice, index) => (
          <div key={LETTERS[index]} className={styles.choiceRow}>
            <input
              type="radio"
              name="answer"
              checked={draft.answer === index}
              onChange={() => setDraft((current) => ({ ...current, answer: index }))}
              aria-label={`Choice ${LETTERS[index]} is the right answer`}
            />
            <input
              type="text"
              value={choice}
              onChange={(event) => changeChoice(index, event.target.value)}
              placeholder={`Choice ${LETTERS[index]}`}
            />
          </div>
        ))}

        <div className={tools.formActions} style={{ marginTop: 14 }}>
          <button type="button" className={tools.secondary} onClick={addQuestion}>
            <Plus size={16} aria-hidden="true" />
            Add question
          </button>
        </div>

        {questions.length > 0 && (
          <ol className={styles.questionList}>
            {questions.map((question) => (
              <li key={question.id}>
                {question.text} <span className={styles.answer}>Answer: {LETTERS[question.answer]}. {question.choices[question.answer]}</span>{' '}
                <button type="button" className={tools.danger} onClick={() => removeQuestion(question.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ol>
        )}

        <div className={tools.formActions} style={{ marginTop: 16 }}>
          <button type="button" className={tools.primary} onClick={saveAssessment} disabled={saving}>
            Save assessment
          </button>
        </div>

        {message && (
          <p className={message.type === 'error' ? tools.error : tools.success} role="alert">
            {message.text}
          </p>
        )}
      </div>

      <section className={widgets.card}>
        <h2 className={widgets.cardTitle}>Saved assessments</h2>
        {assessmentsError && (
          <p className={tools.error} role="alert">
            {assessmentsError}
          </p>
        )}
        {assessments.length === 0 ? (
          <p className={styles.empty}>No assessments yet. Create one above.</p>
        ) : (
          <div className={widgets.tableWrap}>
            <table className={widgets.table}>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Subject</th>
                  <th>Questions</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                               {assessments.map((assessment) => (
                  <Fragment key={assessment.assessmentId}>
                    <tr>
                      <td>{assessment.title}</td>
                      <td>{assessment.subjectName}</td>
                      <td>{assessment.questions.length}</td>
                      <td>{shortDate(assessment.createdAt)}</td>
                      <td>
                        <div className={styles.actionGroup}>
                          <button
                            type="button"
                            className={tools.secondary}
                            aria-expanded={openResultsId === assessment.assessmentId}
                            onClick={() =>
                              setOpenResultsId(
                                openResultsId === assessment.assessmentId ? null : assessment.assessmentId
                              )
                            }
                          >
                            <Users size={16} aria-hidden="true" />
                            {openResultsId === assessment.assessmentId ? 'Hide results' : 'Results'}
                          </button>
                          <button type="button" className={tools.danger} onClick={() => handleDelete(assessment)}>
                            <Trash2 size={16} aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                    {openResultsId === assessment.assessmentId && (
                      <tr>
                        <td colSpan="5">
                          <AssessmentResults assessmentId={assessment.assessmentId} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </TeacherLayout>
  );
}