import {
  localDownloadFacultyExport,
  localGetFacultyResults,
  localStartExam,
  localSubmitExam,
  localVerifyFacultyPin,
} from './localExamEngine';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const OFFLINE_DEMO = import.meta.env.VITE_OFFLINE_DEMO === 'true';

let currentStorageMode = OFFLINE_DEMO ? 'local' : 'checking'; // 'checking' | 'api' | 'offline' | 'local'
const modeListeners = new Set();

function setStorageMode(nextMode) {
  if (currentStorageMode !== nextMode) {
    currentStorageMode = nextMode;
    for (const listener of modeListeners) {
      listener(nextMode);
    }
  }
}

export function getStorageMode() {
  return currentStorageMode;
}

export function subscribeStorageMode(listener) {
  modeListeners.add(listener);
  return () => modeListeners.delete(listener);
}

export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function requestJson(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch {
    setStorageMode('offline');
    throw new ApiError(
      503,
      'Cannot reach the backend server. Ensure the API server and MongoDB are running.'
    );
  }

  const payload = await response.json().catch(() => null);

  if (payload === null) {
    setStorageMode('offline');
    throw new ApiError(
      response.status || 503,
      `Backend API returned non-JSON response (HTTP ${response.status}). Make sure the backend server and MongoDB are running.`
    );
  }

  if (!response.ok) {
    if (response.status >= 500) {
      setStorageMode('offline');
    }
    const message =
      payload?.message || `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message, payload?.errors || []);
  }

  setStorageMode('api');
  return payload;
}

export async function getHealth() {
  if (OFFLINE_DEMO) {
    setStorageMode('local');
    return {
      status: 'local',
      timestamp: new Date().toISOString(),
      mode: 'local',
    };
  }

  const res = await requestJson('/health', { method: 'GET' });
  const mode = res.database === 'disconnected' ? 'offline' : 'api';
  setStorageMode(mode);
  return { ...res, mode };
}

export async function startExam({ fullName, registrationNumber, email }) {
  if (OFFLINE_DEMO) {
    return localStartExam({ fullName, registrationNumber, email });
  }

  const payload = await requestJson('/exam/start', {
    method: 'POST',
    body: JSON.stringify({ fullName, registrationNumber, email }),
  });
  return payload.data;
}

export async function submitExam({ attemptToken, answers }) {
  if (OFFLINE_DEMO) {
    return localSubmitExam({ attemptToken, answers });
  }

  const payload = await requestJson('/exam/submit', {
    method: 'POST',
    body: JSON.stringify({ attemptToken, answers }),
  });
  return payload.data;
}

export async function verifyFacultyPin(pin) {
  if (OFFLINE_DEMO) {
    return localVerifyFacultyPin(pin);
  }

  return requestJson('/faculty/verify', {
    method: 'POST',
    headers: {
      'x-faculty-pin': pin,
    },
  });
}

export async function getFacultyResults(pin) {
  if (OFFLINE_DEMO) {
    return localGetFacultyResults(pin);
  }

  const payload = await requestJson('/faculty/results', {
    method: 'GET',
    headers: {
      'x-faculty-pin': pin,
    },
  });
  return payload.data;
}

export async function downloadFacultyExport(pin) {
  if (OFFLINE_DEMO) {
    return localDownloadFacultyExport(pin);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}/faculty/export`, {
      method: 'GET',
      headers: {
        'x-faculty-pin': pin,
      },
    });
  } catch {
    throw new ApiError(
      503,
      'Cannot reach the backend server to export Excel results.'
    );
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      payload?.message || `Export failed with status ${response.status}`,
      payload?.errors || []
    );
  }

  const disposition = response.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="([^"]+)"/i);
  const filename = match ? match[1] : 'CEC2001_MCQ_Results.xlsx';
  const blob = await response.blob();

  return { blob, filename };
}
