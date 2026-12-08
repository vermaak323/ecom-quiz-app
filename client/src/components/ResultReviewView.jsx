import React, { useMemo, useState } from 'react';
import { SparkStarIcon } from './Icons';
import { formatTimestamp } from '../utils/session';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export function ResultReviewView({ result, student, onResetPortal }) {
  const [filter, setFilter] = useState('ALL');

  const counts = useMemo(() => {
    const review = result.review || [];
    const correct = review.filter((item) => item.isCorrect).length;
    const unattempted = review.filter((item) => item.selectedOption === null).length;
    const incorrect = review.length - correct - unattempted;
    return { all: review.length, correct, incorrect, unattempted };
  }, [result.review]);

  const filteredReview = useMemo(() => {
    const review = result.review || [];
    if (filter === 'CORRECT') return review.filter((item) => item.isCorrect);
    if (filter === 'INCORRECT')
      return review.filter(
        (item) => !item.isCorrect && item.selectedOption !== null
      );
    if (filter === 'UNATTEMPTED')
      return review.filter((item) => item.selectedOption === null);
    return review;
  }, [result.review, filter]);

  return (
    <section aria-labelledby="result-heading">
      <div className="cq_score_banner">
        <div className="cq_score_circle" aria-label={`Score ${result.marks} out of ${result.totalMarks}`}>
          <span className="cq_score_big">{result.marks}</span>
          <span className="cq_score_den">of {result.totalMarks} Marks</span>
        </div>

        <div>
          <div className="cq_eyebrow" style={{ color: '#000', marginBottom: '8px' }}>
            <SparkStarIcon size={18} color="#FFCD4D" />
            <span>Submission Evaluated</span>
          </div>
          <h1 id="result-heading" style={{ fontSize: '30px', marginBottom: '10px' }}>
            {student?.fullName ? `Results for ${student.fullName}` : 'Examination Results'}
          </h1>
          <div className="cq_meta_pills" style={{ marginBottom: 0 }}>
            <span className="cq_tag cq_tag--yellow">
              {result.percentage}% Score
            </span>
            <span className="cq_tag">
              Attempted: {result.attemptedCount} / {result.totalMarks}
            </span>
            <span className="cq_tag">
              Submitted: {formatTimestamp(result.submittedAt)}
            </span>
          </div>
        </div>

        <div>
          <button type="button" className="cq_button" onClick={onResetPortal}>
            <span className="cq_button_inner cq_button_inner--secondary">
              Back to Home
            </span>
          </button>
        </div>
      </div>

      <div className="cq_toolbar">
        <h2 style={{ fontSize: '22px' }}>Answer Key & Explanations</h2>
        <div className="cq_mode_switcher" role="tablist" aria-label="Filter reviewed questions">
          {[
            { id: 'ALL', label: `All (${counts.all})` },
            { id: 'CORRECT', label: `Correct (${counts.correct})` },
            { id: 'INCORRECT', label: `Incorrect (${counts.incorrect})` },
            { id: 'UNATTEMPTED', label: `Skipped (${counts.unattempted})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              className={`cq_mode_option ${filter === tab.id ? 'active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="cq_review_list">
        {filteredReview.map((item) => {
          const statusTag = item.isCorrect
            ? { label: 'Correct (+1)', className: 'cq_tag--green' }
            : item.selectedOption === null
            ? { label: 'Unattempted (0)', className: 'cq_tag--yellow' }
            : { label: 'Incorrect (0)', className: 'cq_tag--red' };

          return (
            <article key={item.id} className="cq_review_card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                  marginBottom: '12px',
                }}
              >
                <span className="cq_tag">{item.module}</span>
                <span className={`cq_tag ${statusTag.className}`}>
                  {statusTag.label}
                </span>
              </div>

              <h3 style={{ fontSize: '18px', lineHeight: 1.35 }}>
                Q{item.id}. {item.question}
              </h3>

              <div className="cq_review_options">
                {OPTION_KEYS.map((key) => {
                  const isCorrectOpt = item.correctOption === key;
                  const isSelectedWrong =
                    item.selectedOption === key && !item.isCorrect;

                  const optClass = [
                    'cq_review_opt',
                    isCorrectOpt ? 'correct' : '',
                    isSelectedWrong ? 'wrong' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <div key={key} className={optClass}>
                      <strong>{key}.</strong> {item.options[key]}
                      {isCorrectOpt && (
                        <span style={{ marginLeft: '8px', fontSize: '12px' }}>
                          ✓ Correct
                        </span>
                      )}
                      {isSelectedWrong && (
                        <span style={{ marginLeft: '8px', fontSize: '12px' }}>
                          ✗ Your Choice
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="cq_explanation">
                <strong>Explanation:</strong> {item.explanation}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
