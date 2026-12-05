import { useState } from "react";
import { program, subjects } from "./mockData";
import "./DiagnosticTest.css";

const WEAK_BELOW = 60; // a subtopic under 60% is flagged as a learning gap
const MAX_SUBJECTS = 3;

export default function DiagnosticTest() {
  const [step, setStep] = useState("pick"); // "pick" -> "test" -> "result"
  const [selected, setSelected] = useState([]); // chosen subjectCodes
  const [answers, setAnswers] = useState({}); // { questionKey: chosenIndex }
  const [result, setResult] = useState([]);

  const chosenSubjects = subjects.filter((s) => selected.includes(s.subjectCode));

  // ---------- Step 1: pick subjects ----------
  function toggleSubject(code) {
    if (selected.includes(code)) {
      setSelected(selected.filter((c) => c !== code));
    } else if (selected.length < MAX_SUBJECTS) {
      setSelected([...selected, code]);
    }
  }

  // ---------- Step 2: answer ----------
  const keyOf = (code, sIdx, qIdx) => `${code}-${sIdx}-${qIdx}`;

  function pickAnswer(key, choiceIdx) {
    setAnswers({ ...answers, [key]: choiceIdx });
  }

  const totalQuestions = chosenSubjects.reduce(
    (sum, s) => sum + s.subtopics.reduce((n, st) => n + st.questions.length, 0),
    0
  );
  const allAnswered = Object.keys(answers).length === totalQuestions;

  // ---------- Step 3: automatic score calculation ----------
  function submitTest() {
    const computed = chosenSubjects.map((subject) => {
      let subjectCorrect = 0;
      let subjectTotal = 0;

      const subtopics = subject.subtopics.map((st, sIdx) => {
        const correct = st.questions.filter(
          (question, qIdx) => answers[keyOf(subject.subjectCode, sIdx, qIdx)] === question.answer
        ).length;
        subjectCorrect += correct;
        subjectTotal += st.questions.length;
        return {
          name: st.name,
          material: st.material,
          percent: Math.round((correct / st.questions.length) * 100),
        };
      });

      return {
        subjectName: subject.subjectName,
        percent: Math.round((subjectCorrect / subjectTotal) * 100),
        subtopics,
      };
    });

    // TODO (backend): POST `computed` to the Spring Boot API to save an AssessmentAttempt,
    // e.g. fetch("/api/attempts", { method: "POST", body: JSON.stringify(computed), ... })
    setResult(computed);
    setStep("result");
  }

  function retake() {
    setSelected([]);
    setAnswers({});
    setResult([]);
    setStep("pick");
  }

  // ---------- Screens ----------
  if (step === "pick") {
    return (
      <div className="dt">
        <h2>Diagnostic Test</h2>
        <p>
          Program: <strong>{program}</strong>. Choose up to {MAX_SUBJECTS} subjects to be tested on.
        </p>

        <div className="dt-subjects">
          {subjects.map((s) => (
            <label
              key={s.subjectCode}
              className={"dt-card" + (selected.includes(s.subjectCode) ? " dt-selected" : "")}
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

        <button disabled={selected.length === 0} onClick={() => setStep("test")}>
          Start test
        </button>
      </div>
    );
  }

  if (step === "test") {
    return (
      <div className="dt">
        <h2>Diagnostic Test</h2>

        {chosenSubjects.map((subject) => (
          <section key={subject.subjectCode}>
            <h3>{subject.subjectName}</h3>

            {subject.subtopics.map((st, sIdx) =>
              st.questions.map((question, qIdx) => {
                const key = keyOf(subject.subjectCode, sIdx, qIdx);
                return (
                  <div className="dt-question" key={key}>
                    <p>{question.text}</p>
                    {question.choices.map((choice, cIdx) => (
                      <label key={cIdx} className="dt-choice">
                        <input
                          type="radio"
                          name={key}
                          checked={answers[key] === cIdx}
                          onChange={() => pickAnswer(key, cIdx)}
                        />
                        {choice}
                      </label>
                    ))}
                  </div>
                );
              })
            )}
          </section>
        ))}

        <p>
          Answered {Object.keys(answers).length} of {totalQuestions}
        </p>
        <button disabled={!allAnswered} onClick={submitTest}>
          Submit
        </button>
      </div>
    );
  }

  // step === "result"
  return (
    <div className="dt">
      <h2>Your Results</h2>

      {result.map((subject) => (
        <section key={subject.subjectName}>
          <h3>
            {subject.subjectName}: {subject.percent}%
          </h3>

          {subject.subtopics.map((st) => {
            const weak = st.percent < WEAK_BELOW;
            return (
              <div key={st.name} className="dt-result-row">
                <div className="dt-result-label">
                  <span>{st.name}</span>
                  <span>{st.percent}%</span>
                </div>
                <div className="dt-bar">
                  <div
                    className={"dt-bar-fill" + (weak ? " dt-weak" : "")}
                    style={{ width: st.percent + "%" }}
                  />
                </div>
                {weak && (
                  <p className="dt-gap">
                    Learning gap found. Review:{" "}
                    <a href={st.material.url} target="_blank" rel="noreferrer">
                      {st.material.title}
                    </a>
                  </p>
                )}
              </div>
            );
          })}
        </section>
      ))}

      <button onClick={retake}>Take another test</button>
    </div>
  );
}