import React, { useCallback, useMemo, useState } from 'react';
import {
  downloadFacultyExport,
  getFacultyResults,
  verifyFacultyPin,
} from '../api/examApi';
import { LOCAL_DEFAULT_FACULTY_PIN } from '../api/localExamEngine';
import { formatTimestamp } from '../utils/session';
import { SparkStarIcon } from './Icons';

export function FacultyDashboardView({ storageMode }) {
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [verifiedPin, setVerifiedPin] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [data, setData] = useState({
    stats: { totalAttempts: 0, averageScore: 0, highestScore: 0 },
    results: [],
  });
  const [loadingResults, setLoadingResults] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [dashboardError, setDashboardError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchResults = useCallback(async (pin) => {
    setLoadingResults(true);
    setDashboardError('');
    try {
      const payload = await getFacultyResults(pin);
      setData(payload);
    } catch (err) {
      setDashboardError(err.message || 'Unable to load faculty results.');
      if (err.status === 401) {
        setVerifiedPin('');
      }
    } finally {
      setLoadingResults(false);
    }
  }, []);

  async function handleVerify(event) {
    event.preventDefault();
    setAuthError('');

    if (!pinInput.trim()) {
      setAuthError('Please enter the faculty access PIN.');
      return;
    }

    setAuthLoading(true);
    try {
      await verifyFacultyPin(pinInput);
      setVerifiedPin(pinInput);
      setPinInput('');
      await fetchResults(pinInput);
    } catch (err) {
      setAuthError(err.message || 'PIN verification failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleExportExcel() {
    setExporting(true);
    setDashboardError('');
    try {
      const { blob, filename } = await downloadFacultyExport(verifiedPin);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setDashboardError(err.message || 'Excel export failed.');
    } finally {
      setExporting(false);
    }
  }

  const filteredResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return data.results;
    return data.results.filter(
      (row) =>
        row.fullName.toLowerCase().includes(query) ||
        row.registrationNumber.toLowerCase().includes(query) ||
        row.email.toLowerCase().includes(query)
    );
  }, [data.results, searchQuery]);

  if (!verifiedPin) {
    return (
      <section
        className="cq_hero_card"
        style={{ maxWidth: '560px', margin: '0 auto' }}
        aria-labelledby="faculty-login-heading"
      >
        <div className="cq_eyebrow">
          <SparkStarIcon size={20} color="#FF5A62" />
          <span>Protected Faculty Access</span>
        </div>

        <h1 id="faculty-login-heading" style={{ fontSize: '30px', marginBottom: '10px' }}>
          Faculty Results Console
        </h1>
        <p className="cq_lead" style={{ marginBottom: '22px' }}>
          Enter the faculty PIN configured on the server to view student scores,
          cohort statistics, and download Excel (.xlsx) grade reports.
        </p>

        {storageMode === 'local' && (
          <div
            className="cq_alert cq_alert--info"
            style={{ marginBottom: '18px' }}
          >
            <strong>Local Storage Mode active:</strong> Results are saved in your
            browser. Default demo Faculty PIN:{' '}
            <code>{LOCAL_DEFAULT_FACULTY_PIN}</code>
          </div>
        )}

        {authError && (
          <div
            className="cq_alert cq_alert--error"
            role="alert"
            style={{ marginBottom: '18px' }}
          >
            {authError}
          </div>
        )}

        <form className="cq_form" onSubmit={handleVerify} noValidate>
          <div className="cq_field">
            <label className="cq_label" htmlFor="faculty-pin-input">
              Faculty PIN
            </label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                id="faculty-pin-input"
                type={showPin ? 'text' : 'password'}
                className="cq_input"
                placeholder="Enter faculty PIN"
                autoComplete="current-password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                required
              />
              <button
                type="button"
                className="cq_button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? 'Hide faculty PIN' : 'Show faculty PIN'}
              >
                <span className="cq_button_inner cq_button_inner--secondary cq_button_inner--compact">
                  {showPin ? 'Hide' : 'Show'}
                </span>
              </button>
            </div>
          </div>

          <button type="submit" className="cq_button" disabled={authLoading}>
            <span
              className="cq_button_inner cq_button_inner--coral"
              style={{ width: '100%' }}
            >
              {authLoading ? 'Verifying PIN…' : 'Unlock Faculty Dashboard →'}
            </span>
          </button>
        </form>
      </section>
    );
  }

  return (
    <section aria-labelledby="faculty-dashboard-heading">
      <div className="cq_toolbar" style={{ marginBottom: '24px' }}>
        <div>
          <div className="cq_eyebrow" style={{ marginBottom: '6px' }}>
            <SparkStarIcon size={18} color="#FF5A62" />
            <span>CEC2001 Faculty Analytics</span>
          </div>
          <h1 id="faculty-dashboard-heading" style={{ fontSize: '30px' }}>
            Student Examination Results
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="cq_button"
            disabled={loadingResults}
            onClick={() => fetchResults(verifiedPin)}
          >
            <span className="cq_button_inner cq_button_inner--secondary cq_button_inner--compact">
              {loadingResults ? 'Refreshing…' : 'Refresh'}
            </span>
          </button>

          <button
            type="button"
            className="cq_button"
            disabled={exporting}
            onClick={handleExportExcel}
          >
            <span className="cq_button_inner cq_button_inner--coral cq_button_inner--compact">
              {exporting ? 'Exporting .xlsx…' : 'Export Excel (.xlsx)'}
            </span>
          </button>

          <button
            type="button"
            className="cq_button"
            onClick={() => {
              setVerifiedPin('');
              setData({
                stats: { totalAttempts: 0, averageScore: 0, highestScore: 0 },
                results: [],
              });
            }}
          >
            <span className="cq_button_inner cq_button_inner--compact">
              Lock Console
            </span>
          </button>
        </div>
      </div>

      {dashboardError && (
        <div
          className="cq_alert cq_alert--error"
          role="alert"
          style={{ marginBottom: '20px' }}
        >
          {dashboardError}
        </div>
      )}

      <div className="cq_stats_grid">
        <div className="cq_stat_card cq_card_blush">
          <div className="cq_stat_label">Total Submissions</div>
          <div className="cq_stat_value">{data.stats.totalAttempts}</div>
        </div>
        <div className="cq_stat_card">
          <div className="cq_stat_label">Average Score</div>
          <div className="cq_stat_value">
            {data.stats.averageScore} <span style={{ fontSize: '18px' }}>/ 20</span>
          </div>
        </div>
        <div className="cq_stat_card cq_card_coral">
          <div className="cq_stat_label" style={{ color: '#000' }}>
            Highest Score
          </div>
          <div className="cq_stat_value">
            {data.stats.highestScore} <span style={{ fontSize: '18px' }}>/ 20</span>
          </div>
        </div>
      </div>

      <div className="cq_toolbar">
        <label htmlFor="faculty-search" className="cq_label" style={{ position: 'absolute', left: '-9999px' }}>
          Search students by name, registration number, or email
        </label>
        <input
          id="faculty-search"
          type="search"
          className="cq_input"
          style={{ maxWidth: '380px' }}
          placeholder="Search name, reg. number, or email…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <span className="cq_tag">
          Showing {filteredResults.length} of {data.results.length} records
        </span>
      </div>

      <div className="cq_table_wrap">
        <table className="cq_table">
          <thead>
            <tr>
              <th scope="col">Submission Time</th>
              <th scope="col">Full Name</th>
              <th scope="col">Registration No.</th>
              <th scope="col">Email</th>
              <th scope="col">Marks</th>
              <th scope="col">Percentage</th>
              <th scope="col">Attempted</th>
            </tr>
          </thead>
          <tbody>
            {filteredResults.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '32px' }}>
                  {loadingResults
                    ? 'Loading student results…'
                    : 'No matching examination results found.'}
                </td>
              </tr>
            ) : (
              filteredResults.map((row, idx) => (
                <tr key={`${row.registrationNumber}-${row.submittedAt}-${idx}`}>
                  <td>{formatTimestamp(row.submittedAt)}</td>
                  <td style={{ fontWeight: 600 }}>{row.fullName}</td>
                  <td>{row.registrationNumber}</td>
                  <td>{row.email}</td>
                  <td>
                    <span className="cq_tag cq_tag--yellow">
                      {row.marks} / 20
                    </span>
                  </td>
                  <td style={{ fontWeight: 700 }}>{row.percentage}%</td>
                  <td>{row.attemptedCount} / 20</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
