import React, { useState } from 'react';
import { SparkStarIcon } from './Icons';

export function StartExamView({
  onStartExam,
  savedSession,
  onResumeSaved,
  onDiscardSaved,
}) {
  const [fullName, setFullName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setFieldErrors({});

    const nextFieldErrors = {};
    if (!fullName.trim()) {
      nextFieldErrors.fullName = 'Please enter your full name.';
    }
    if (!registrationNumber.trim()) {
      nextFieldErrors.registrationNumber = 'Please enter your registration number.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextFieldErrors.email = 'Please enter a valid email address.';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onStartExam({
        fullName: fullName.trim(),
        registrationNumber: registrationNumber.trim(),
        email: email.trim(),
      });
    } catch (err) {
      setErrorMessage(err.message || 'Unable to start the examination.');
      if (Array.isArray(err.errors)) {
        const mapped = {};
        for (const item of err.errors) {
          if (item.field) {
            mapped[item.field] = item.message;
          }
        }
        setFieldErrors(mapped);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="cq_hero_card" aria-labelledby="exam-portal-heading">
      <div className="cq_hero_grid">
        <div>
          <div className="cq_eyebrow">
            <SparkStarIcon size={20} color="#FF5A62" />
            <span>University Online Assessment · CEC2001</span>
          </div>

          <h1 id="exam-portal-heading" className="cq_display_title">
            Introduction to E-Commerce MCQ Examination
          </h1>

          <p className="cq_lead">
            Complete 20 university-level multiple-choice questions covering
            E-Commerce models, strategy, organizational coordination, and web
            infrastructure. Your timer starts as soon as you begin.
          </p>

          <div className="cq_meta_pills" aria-label="Exam specifications">
            <span className="cq_tag cq_tag--coral">20 Questions</span>
            <span className="cq_tag cq_tag--yellow">20 Minutes</span>
            <span className="cq_tag cq_tag--blue">20 Total Marks</span>
            <span className="cq_tag">No Negative Marking</span>
          </div>

          <div className="cq_rules_box">
            <h2>Examination Guidelines</h2>
            <ul className="cq_rules_list">
              <li>
                <strong>Module 1 (Q1–Q10):</strong> E-Commerce features, B2C/B2B/C2C
                models, strategy, and business processes.
              </li>
              <li>
                <strong>Module 2 (Q11–Q20):</strong> Internet, ISPs, HTTP/HTTPS,
                browsers, CMS, hardware/software, and responsive mobile web.
              </li>
              <li>
                <strong>Single Attempt:</strong> Once submitted, answers cannot be
                modified. An automatic submit occurs when the countdown expires.
              </li>
              <li>
                <strong>Instant Feedback:</strong> Receive your exact score and
                question-by-question explanations immediately after submission.
              </li>
            </ul>
          </div>
        </div>

        <div className="cq_card cq_quiz_card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '21px' }}>Candidate Check-In</h2>
              <p
                style={{
                  fontSize: '13px',
                  color: 'var(--colors-grey-400)',
                  marginTop: '2px',
                }}
              >
                Enter your academic details to begin.
              </p>
            </div>
            <span className="cq_quiz_start_star">
              <SparkStarIcon size={28} color="#FFCD4D" />
            </span>
          </div>

          {savedSession && (
            <div
              className="cq_alert cq_alert--info"
              style={{ marginBottom: '20px' }}
              role="region"
              aria-label="In-progress exam session detected"
            >
              <p style={{ fontWeight: 700, marginBottom: '8px' }}>
                In-progress exam found for {savedSession.student?.fullName} (
                {savedSession.student?.registrationNumber})
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="cq_button"
                  onClick={onResumeSaved}
                >
                  <span className="cq_button_inner cq_button_inner--compact">
                    Resume Exam
                  </span>
                </button>
                <button
                  type="button"
                  className="cq_button"
                  onClick={onDiscardSaved}
                >
                  <span className="cq_button_inner cq_button_inner--secondary cq_button_inner--compact">
                    Discard Session
                  </span>
                </button>
              </div>
            </div>
          )}

          {errorMessage && (
            <div
              className="cq_alert cq_alert--error"
              role="alert"
              style={{ marginBottom: '18px' }}
            >
              {errorMessage}
            </div>
          )}

          <form className="cq_form" onSubmit={handleSubmit} noValidate>
            <div className="cq_field">
              <label className="cq_label" htmlFor="student-fullname">
                Full Name
              </label>
              <input
                id="student-fullname"
                name="fullName"
                type="text"
                className="cq_input"
                placeholder="e.g. Aarav Sharma"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={
                  fieldErrors.fullName ? 'err-fullname' : undefined
                }
              />
              {fieldErrors.fullName && (
                <span
                  id="err-fullname"
                  style={{ color: 'var(--colors-red-800)', fontSize: '13px' }}
                >
                  {fieldErrors.fullName}
                </span>
              )}
            </div>

            <div className="cq_field">
              <label className="cq_label" htmlFor="student-regno">
                Registration Number
              </label>
              <input
                id="student-regno"
                name="registrationNumber"
                type="text"
                className="cq_input"
                placeholder="e.g. 23BCE1042"
                required
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                aria-invalid={Boolean(fieldErrors.registrationNumber)}
                aria-describedby={
                  fieldErrors.registrationNumber ? 'err-regno' : undefined
                }
              />
              {fieldErrors.registrationNumber && (
                <span
                  id="err-regno"
                  style={{ color: 'var(--colors-red-800)', fontSize: '13px' }}
                >
                  {fieldErrors.registrationNumber}
                </span>
              )}
            </div>

            <div className="cq_field">
              <label className="cq_label" htmlFor="student-email">
                Email Address
              </label>
              <input
                id="student-email"
                name="email"
                type="email"
                className="cq_input"
                placeholder="e.g. aarav.sharma@university.edu"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'err-email' : undefined}
              />
              {fieldErrors.email && (
                <span
                  id="err-email"
                  style={{ color: 'var(--colors-red-800)', fontSize: '13px' }}
                >
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="cq_button"
              disabled={submitting}
              style={{ marginTop: '6px' }}
            >
              <span
                className="cq_button_inner cq_button_inner--coral"
                style={{ width: '100%' }}
              >
                {submitting ? 'Starting Examination…' : 'Start 20-Min Exam →'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
