import React, { useCallback, useEffect, useState } from 'react';
import {
  getHealth,
  getStorageMode,
  startExam,
  submitExam,
  subscribeStorageMode,
} from './api/examApi';
import {
  clearExamSession,
  loadExamSession,
  saveExamSession,
} from './utils/session';
import { Header } from './components/Header';
import { StartExamView } from './components/StartExamView';
import { ExamWorkspaceView } from './components/ExamWorkspaceView';
import { ResultReviewView } from './components/ResultReviewView';
import { FacultyDashboardView } from './components/FacultyDashboardView';

export function App() {
  const [mode, setMode] = useState('student'); // 'student' | 'faculty'
  const [apiStatus, setApiStatus] = useState(() => getStorageMode()); // 'checking' | 'api' | 'local'

  const [savedSession, setSavedSession] = useState(() => loadExamSession());
  const [activeExam, setActiveExam] = useState(null);
  const [submittedResult, setSubmittedResult] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeStorageMode(setApiStatus);
    let active = true;
    const check = async () => {
      try {
        const health = await getHealth();
        if (active) setApiStatus(health.mode || 'api');
      } catch {
        if (active) setApiStatus('offline');
      }
    };
    check();
    const timer = setInterval(check, 30000);
    return () => {
      active = false;
      unsubscribe();
      clearInterval(timer);
    };
  }, []);

  const syncProgress = useCallback(({ answers, flaggedIds }) => {
    setActiveExam((prev) => {
      if (!prev) return prev;
      if (prev.answers === answers && prev.flaggedIds === flaggedIds) {
        return prev;
      }
      const updated = { ...prev, answers, flaggedIds };
      saveExamSession({
        attemptToken: updated.attemptToken,
        durationMinutes: updated.durationMinutes,
        startedAt: updated.startedAt,
        questions: updated.questions,
        student: updated.student,
        answers,
        flaggedIds,
      });
      return updated;
    });
  }, []);

  async function handleStartExam(studentInfo) {
    const data = await startExam(studentInfo);
    const nextSession = {
      attemptToken: data.attemptToken,
      durationMinutes: data.durationMinutes,
      startedAt: data.startedAt,
      questions: data.questions,
      student: studentInfo,
      answers: {},
      flaggedIds: [],
    };
    saveExamSession(nextSession);
    setSavedSession(null);
    setSubmittedResult(null);
    setActiveExam(nextSession);
  }

  function handleResumeSaved() {
    if (!savedSession) return;
    setActiveExam(savedSession);
    setSubmittedResult(null);
  }

  function handleDiscardSaved() {
    clearExamSession();
    setSavedSession(null);
  }

  async function handleSubmitExam({ attemptToken, answers }) {
    const resultData = await submitExam({ attemptToken, answers });
    clearExamSession();
    setSavedSession(null);
    setSubmittedResult({
      result: resultData,
      student: activeExam?.student || null,
    });
    setActiveExam(null);
  }

  function handleResetPortal() {
    setSubmittedResult(null);
    setActiveExam(null);
    setSavedSession(loadExamSession());
  }

  return (
    <div className="cq_shell">
      <div className="cq_grid_backdrop" aria-hidden="true" />

      <Header
        mode={mode}
        onSwitchMode={setMode}
        apiStatus={apiStatus}
        examActive={Boolean(activeExam)}
      />

      <main className="cq_main">
        {mode === 'faculty' ? (
          <FacultyDashboardView storageMode={apiStatus} />
        ) : activeExam ? (
          <ExamWorkspaceView
            session={activeExam}
            onSyncProgress={syncProgress}
            onSubmitExam={handleSubmitExam}
          />
        ) : submittedResult ? (
          <ResultReviewView
            result={submittedResult.result}
            student={submittedResult.student}
            onResetPortal={handleResetPortal}
          />
        ) : (
          <StartExamView
            onStartExam={handleStartExam}
            savedSession={savedSession}
            onResumeSaved={handleResumeSaved}
            onDiscardSaved={handleDiscardSaved}
          />
        )}
      </main>
    </div>
  );
}

export default App;
