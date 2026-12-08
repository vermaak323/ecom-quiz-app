import React from 'react';
import { QuestionBadgeIcon } from './Icons';

export function Header({ mode, onSwitchMode, apiStatus, examActive }) {
  return (
    <header className="cq_header">
      <div className="cq_header_inner">
        <button
          type="button"
          className="cq_brand"
          onClick={() => onSwitchMode('student')}
          aria-label="CEC2001 Online MCQ Portal Home"
        >
          <span className="cq_brand_mark">
            <QuestionBadgeIcon size={26} />
          </span>
          <span>
            <span className="cq_brand_title">CEC2001 QuizZone</span>
            <span className="cq_brand_sub">Introduction to E-Commerce</span>
          </span>
        </button>

        <div className="cq_nav_group">
          <nav className="cq_mode_switcher" aria-label="Portal sections">
            <button
              type="button"
              className={`cq_mode_option ${mode === 'student' ? 'active' : ''}`}
              onClick={() => onSwitchMode('student')}
            >
              {examActive ? 'Active Exam' : 'Student Portal'}
            </button>
            <button
              type="button"
              className={`cq_mode_option ${mode === 'faculty' ? 'active' : ''}`}
              onClick={() => onSwitchMode('faculty')}
            >
              Faculty Console
            </button>
          </nav>

          <div
            className="cq_status_pill"
            role="status"
            aria-live="polite"
            title={
              apiStatus === 'api'
                ? 'Connected to Express & MongoDB backend'
                : apiStatus === 'local'
                ? 'Offline localStorage demo mode enabled'
                : 'Backend API or MongoDB connection unavailable'
            }
          >
            <span
              className={`cq_status_dot ${
                apiStatus === 'api'
                  ? 'online'
                  : apiStatus === 'offline'
                  ? 'offline'
                  : ''
              }`}
              style={
                apiStatus === 'local'
                  ? { backgroundColor: 'var(--colors-yellow)' }
                  : undefined
              }
              aria-hidden="true"
            />
            <span>
              {apiStatus === 'api'
                ? 'API & DB Online'
                : apiStatus === 'offline'
                ? 'API / DB Offline'
                : apiStatus === 'local'
                ? 'Local Demo Mode'
                : 'Connecting…'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
