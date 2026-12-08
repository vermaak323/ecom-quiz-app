const EXAM_STORAGE_KEY = 'cec2001_active_exam_session_v1';

export function saveExamSession(session) {
  try {
    sessionStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function loadExamSession() {
  try {
    const raw = sessionStorage.getItem(EXAM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.attemptToken || !Array.isArray(parsed?.questions)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearExamSession() {
  try {
    sessionStorage.removeItem(EXAM_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function formatCountdown(remainingSeconds) {
  const clamped = Math.max(0, Math.floor(remainingSeconds));
  const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
  const secs = String(clamped % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function formatTimestamp(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
