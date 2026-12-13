import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../routes/paths.js';
import {
  DIAGNOSTIC_MINUTES,
  DIAGNOSTIC_SUBJECT,
  getQuestions,
  submitDiagnostic,
} from '../services/diagnosticService.js';

//subject = default value if walay pilion sa subject picker
export default function useDiagnosticTest(subject = DIAGNOSTIC_SUBJECT) {
  const navigate = useNavigate();
//navigate para i redirect ang user sa lain nga page after sa submission sa test
  const [questions, setQuestions] = useState([]); //questions state kay array of questions nga gikan sa backend
  const [isLoading, setIsLoading] = useState(true); //isLoading state kay boolean nga nag indicate kung nag load pa ba ang questions gikan sa backend
  const [loadError, setLoadError] = useState(''); //loadError state kay string nga nag store sa error message kung naay error sa pag load sa questions gikan sa backend
  const [currentIndex, setCurrentIndex] = useState(0); //currentIndex state kay number nga nag indicate sa current question nga gi display sa user
  const [answers, setAnswers] = useState({}); //answers state kay object nga nag store sa answers sa user, ang key kay questionId ug ang value kay optionId
  const [flagged, setFlagged] = useState({}); //flagged state kay object nga nag store sa flagged questions sa user, ang key kay questionId ug ang value kay boolean
  const [timeLeft, setTimeLeft] = useState(DIAGNOSTIC_MINUTES * 60); //timeLeft state kay number nga nag indicate sa time left sa test in seconds, default value kay DIAGNOSTIC_MINUTES * 60
  const [isSubmitting, setIsSubmitting] = useState(false); //isSubmitting state kay boolean nga nag indicate kung nag submit pa ba ang test sa backend
  const [submitError, setSubmitError] = useState(''); //submitError state kay string nga nag store sa error message kung naay error sa pag submit sa test sa backend
  //9 ka useState, 2 ka useRef, 4 ka useEffect, 5 ka useCallback

  //ang useRef ky para latest value ang iya i store, so if e rerender ky ma remember japon niya ang latestvalue

  const answersRef = useRef(answers); //answersRef kay reference sa answers state, para ma access ang latest value sa answers state sa submit function
  //ang useRef kay para ma store ang latest value sa answers state, so if e rerender ky ma remember japon niya ang latestvalue
  //so kung e submit ang test, ma access niya ang latest value sa answers state nga gi store sa answersRef.current
  const submittedRef = useRef(false); //submittedRef kay reference sa boolean nga nag indicate kung na submit na ba ang test, para ma prevent ang multiple submission sa test

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  //ang useEffect nga naay dependency sa answers, so kung naay changes sa answers, i update niya ang answersRef.current sa latest value sa answers

  //i load ang questions gikan sa backend kung mo mount ang component
  useEffect(() => {
    let cancelled = false; //initialize ang cancelled variable sa false, para ma check if na cancel ba ang request sa backend

    getQuestions(subject)
      .then((data) => {
        if (!cancelled) setQuestions(data);
      }) //if wala gi cancel, i set ang questions state sa data nga gikan sa backend
      .catch((error) => {
        if (!cancelled) setLoadError(error.message || 'Could not load the test. Refresh to try again.');
      }) //if wala gi cancel, i set ang loadError state sa error message nga gikan sa backend or default message
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });//if wala gi cancel, i set ang isLoading state sa false

    return () => {
      cancelled = true;
    };
  }, [subject]); //ang useEffect nga naay dependency sa subject, so kung naay changes sa subject, i re run niya ang effect

  const submit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setIsSubmitting(true); //if false ang submittedRef.current, i set niya sa true, para dili na ma submit ang test pag balik sa submit function
    setSubmitError('');
    //ang submit function kay async, so mag return siya og promise(for the future use)
    try {
      const result = await submitDiagnostic(answersRef.current, subject);
      navigate(ROUTES.DIAGNOSTIC_RESULTS, { replace: true, state: { result } });
    } catch (error) {
      submittedRef.current = false;
      setSubmitError(error.message || 'Could not submit your test. Try again.');
    } finally {
      setIsSubmitting(false);
    }
    //if true ang submittedRef.current, i set niya sa false, para ma submit ang test pag balik sa submit function
  }, [navigate, subject]);

  // Countdown starts once the questions are ready
  useEffect(() => {
    if (isLoading || loadError) return undefined;

    const id = setInterval(() => {
      setTimeLeft((seconds) => Math.max(seconds - 1, 0));
    }, 1000);

    return () => clearInterval(id);
  }, [isLoading, loadError]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (!isLoading && !loadError && timeLeft === 0) submit();
  }, [timeLeft, isLoading, loadError, submit]);
  //if ma abot ug 0 ang time ky ma auto submit ang test, which i call ang submit function
  const total = questions.length;
  const currentQuestion = questions[currentIndex] ?? null;

  const selectAnswer = useCallback(
    (optionId) => {
      if (!currentQuestion) return;
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
    },
    [currentQuestion]
    //i set ang answer sa current question adto sa answer state
    //gamit ang useCallback para ma cache niya ang exact memory referene sa function
    //in simpler terms, ang useCallback kay para ma avoid ang unnecessary re-render sa component nga nag gamit sa function
  );

  const toggleFlag = useCallback(() => {
    if (!currentQuestion) return;
    setFlagged((prev) => {
      const next = { ...prev };
      if (next[currentQuestion.id]) delete next[currentQuestion.id];
      else next[currentQuestion.id] = true;
      return next;
    });
    //i toggle ang flag sa current question adto sa flagged state
  }, [currentQuestion]);

  const goTo = useCallback(
    (index) => {
      if (index >= 0 && index < total) setCurrentIndex(index);
    },
    [total]
  ); //in simpler terms, ang goTo function kay para mo navigate sa specific question base sa index nga gi pass sa function
  //since ang questions kay array, so ang index kay 0 to total-1, so if ang index nga gi pass sa function kay less than 0 or greater than total-1, dili niya i set ang currentIndex state

  const goNext = useCallback(() => goTo(currentIndex + 1), [goTo, currentIndex]);
  const goPrevious = useCallback(() => goTo(currentIndex - 1), [goTo, currentIndex]);
  //navigation ni sya sa questions, goNext for next question
  //goPrevious for previous question, gamit ang goTo function para i set ang currentIndex state
  //base sila sa currentIndex state
  return {
    questions,
    currentQuestion,
    currentIndex,
    total,
    answers,
    flagged,
    selectedOptionId: currentQuestion ? answers[currentQuestion.id] : undefined,
    isCurrentFlagged: currentQuestion ? Boolean(flagged[currentQuestion.id]) : false,
    answeredCount: Object.keys(answers).length,
    isFirst: currentIndex === 0,
    isLast: total > 0 && currentIndex === total - 1,
    timeLeft,
    isLoading,
    loadError,
    isSubmitting,
    submitError,
    selectAnswer,
    toggleFlag,
    goTo,
    goNext,
    goPrevious,
    submit,
    //mao ni ang mga state ug functions nga i pang return sa components
    //nga nag gamit sa useDiagnosticTest hook, para ma access nila ang state ug functions nga gi define sa hook
    //btw useDiagnosticTest ky a custom hook
  };
}