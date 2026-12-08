import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ClockIcon } from './Icons';
import { formatCountdown } from '../utils/session';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export function ExamWorkspaceView({ session, onSyncProgress, onSubmitExam }) {
  const { attemptToken, durationMinutes, startedAt, questions, student } = session;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(() => session.answers || {});
  const [flaggedIds, setFlaggedIds] = useState(() => session.flaggedIds || []);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const dialogRef = useRef(null);
  const autoSubmittedRef = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const deadlineMs = useMemo(() => {
    const startMs = new Date(startedAt).getTime();
    return startMs + durationMinutes * 60 * 1000;
  }, [startedAt, durationMinutes]);

  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000))
  );

  useEffect(() => {
    onSyncProgress?.({ answers, flaggedIds });
  }, [answers, flaggedIds, onSyncProgress]);

  useEffect(() => {
    const tick = () => {
      const secs = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setRemainingSeconds(secs);
      if (secs === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        handleFinalSubmit(answersRef.current);
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deadlineMs]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questions.length - answeredCount;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);

  const timerStateClass =
    remainingSeconds <= 60
      ? 'urgent'
      : remainingSeconds <= 180
      ? 'warning'
      : '';

  function handleSelectOption(questionId, optionKey) {
    setAnswers((prev) => ({
      ...prev,
      [String(questionId)]: optionKey,
    }));
  }

  function handleClearAnswer(questionId) {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[String(questionId)];
      return next;
    });
  }

  function toggleFlag(questionId) {
    setFlaggedIds((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  }

  function openConfirmDialog() {
    setSubmitError('');
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }

  function closeConfirmDialog() {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }

  async function handleFinalSubmit(answersToSubmit = answers) {
    closeConfirmDialog();
    setSubmitting(true);
    setSubmitError('');
    try {
      await onSubmitExam({ attemptToken, answers: answersToSubmit });
    } catch (err) {
      setSubmitError(err.message || 'Submission failed. Please try again.');
      autoSubmittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  }

  const selectedForCurrent = answers[String(currentQuestion.id)] || null;
  const isFlagged = flaggedIds.includes(currentQuestion.id);

  return (
    <section aria-label="Active MCQ Examination">
      <div className="cq_exam_topbar">
        <div>
          <span className="cq_tag cq_tag--blush" style={{ marginBottom: '8px' }}>
            {student.fullName} · {student.registrationNumber}
          </span>
          <h1 style={{ fontSize: '26px' }}>
            Question {currentIndex + 1} of {questions.length}
          </h1>
        </div>

        <div
          className={`cq_timer_pill ${timerStateClass}`}
          role="timer"
          aria-live="off"
          aria-label={`Time remaining: ${formatCountdown(remainingSeconds)}`}
        >
          <ClockIcon size={22} />
          <span>{formatCountdown(remainingSeconds)}</span>
        </div>
      </div>

      {submitError && (
        <div
          className="cq_alert cq_alert--error"
          role="alert"
          style={{ marginBottom: '20px' }}
        >
          {submitError}
        </div>
      )}

      <div className="cq_exam_layout">
        {/* Main Question Card */}
        <article className="cq_card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
              marginBottom: '15px',
            }}
          >
            <span className="cq_tag cq_tag--coral">{currentQuestion.module}</span>
            <span className="cq_tag">
              {answeredCount} / {questions.length} Answered
            </span>
          </div>

          <div
            className="cq_progress_track"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Exam completion progress"
          >
            <div
              className="cq_progress_fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <h2 className="cq_question_stem">
            Q{currentQuestion.id}. {currentQuestion.question}
          </h2>

          <div
            className="cq_options_list"
            role="radiogroup"
            aria-label={`Options for Question ${currentQuestion.id}`}
          >
            {OPTION_KEYS.map((key) => {
              const isSelected = selectedForCurrent === key;
              return (
                <label
                  key={key}
                  className={`cq_option_label ${isSelected ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={key}
                    checked={isSelected}
                    onChange={() => handleSelectOption(currentQuestion.id, key)}
                    className="cq_option_input"
                  />
                  <span className="cq_option_key">{key}</span>
                  <span className="cq_option_text">
                    {currentQuestion.options[key]}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="cq_question_actions">
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="cq_button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
              >
                <span className="cq_button_inner cq_button_inner--secondary cq_button_inner--compact">
                  ← Previous
                </span>
              </button>

              <button
                type="button"
                className="cq_button"
                onClick={() => toggleFlag(currentQuestion.id)}
              >
                <span
                  className="cq_button_inner cq_button_inner--compact"
                  style={{
                    backgroundColor: isFlagged ? 'var(--colors-yellow)' : '#fff',
                    color: '#000',
                  }}
                >
                  {isFlagged ? '★ Flagged' : '☆ Flag for Review'}
                </span>
              </button>

              {selectedForCurrent && (
                <button
                  type="button"
                  className="cq_button"
                  onClick={() => handleClearAnswer(currentQuestion.id)}
                >
                  <span className="cq_button_inner cq_button_inner--secondary cq_button_inner--compact">
                    Clear Choice
                  </span>
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  className="cq_button"
                  onClick={() =>
                    setCurrentIndex((idx) =>
                      Math.min(questions.length - 1, idx + 1)
                    )
                  }
                >
                  <span className="cq_button_inner cq_button_inner--compact">
                    Next →
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  className="cq_button"
                  disabled={submitting}
                  onClick={openConfirmDialog}
                >
                  <span className="cq_button_inner cq_button_inner--coral cq_button_inner--compact">
                    {submitting ? 'Submitting…' : 'Review & Submit'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </article>

        {/* Navigator Sidebar */}
        <aside className="cq_card" aria-label="Question navigator">
          <h2 style={{ fontSize: '18px' }}>Question Palette</h2>
          <p
            style={{
              fontSize: '13px',
              color: 'var(--colors-grey-400)',
              marginTop: '4px',
            }}
          >
            Jump directly to any question (Q1–Q20).
          </p>

          <div className="cq_palette_grid">
            {questions.map((q, index) => {
              const isAnswered = Boolean(answers[String(q.id)]);
              const isCurrent = index === currentIndex;
              const qFlagged = flaggedIds.includes(q.id);
              const cls = [
                'cq_palette_btn',
                isAnswered ? 'answered' : '',
                qFlagged ? 'flagged' : '',
                isCurrent ? 'current' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={q.id}
                  type="button"
                  className={cls}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Question ${q.id}${isAnswered ? ', answered' : ''}${
                    qFlagged ? ', flagged' : ''
                  }${isCurrent ? ', current' : ''}`}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {q.id}
                </button>
              );
            })}
          </div>

          <div className="cq_legend" style={{ marginBottom: '20px' }}>
            <div className="cq_legend_row">
              <span
                className="cq_legend_swatch"
                style={{ backgroundColor: 'var(--colors-blue)' }}
              />
              <span>Answered ({answeredCount})</span>
            </div>
            <div className="cq_legend_row">
              <span
                className="cq_legend_swatch"
                style={{ backgroundColor: 'var(--colors-yellow)' }}
              />
              <span>Flagged ({flaggedIds.length})</span>
            </div>
            <div className="cq_legend_row">
              <span
                className="cq_legend_swatch"
                style={{ backgroundColor: 'var(--colors-white)' }}
              />
              <span>Unanswered ({unansweredCount})</span>
            </div>
          </div>

          <button
            type="button"
            className="cq_button"
            disabled={submitting}
            onClick={openConfirmDialog}
            style={{ width: '100%' }}
          >
            <span
              className="cq_button_inner cq_button_inner--coral"
              style={{ width: '100%' }}
            >
              {submitting ? 'Submitting…' : 'Submit Exam'}
            </span>
          </button>
        </aside>
      </div>

      {/* Accessible Native Confirmation Modal */}
      <dialog
        ref={dialogRef}
        className="cq_dialog"
        aria-labelledby="confirm-submit-title"
      >
        <h2 id="confirm-submit-title" style={{ fontSize: '24px', marginBottom: '12px' }}>
          Submit Final Answers?
        </h2>
        <p
          style={{
            fontSize: '15px',
            lineHeight: '22px',
            color: 'var(--colors-grey-500)',
            marginBottom: '18px',
          }}
        >
          Once submitted, your attempt is locked and graded immediately.
        </p>

        <div
          style={{
            display: 'grid',
            gap: '8px',
            padding: '14px',
            borderRadius: '10px',
            backgroundColor: 'var(--colors-grey-50)',
            marginBottom: '22px',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          <div>Answered Questions: {answeredCount} / {questions.length}</div>
          <div>Unanswered Questions: {unansweredCount}</div>
          <div>Flagged for Review: {flaggedIds.length}</div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="cq_button"
            onClick={closeConfirmDialog}
          >
            <span className="cq_button_inner cq_button_inner--secondary cq_button_inner--compact">
              Keep Reviewing
            </span>
          </button>
          <button
            type="button"
            className="cq_button"
            disabled={submitting}
            onClick={() => handleFinalSubmit(answers)}
          >
            <span className="cq_button_inner cq_button_inner--coral cq_button_inner--compact">
              {submitting ? 'Submitting…' : 'Confirm Submit'}
            </span>
          </button>
        </div>
      </dialog>
    </section>
  );
}
