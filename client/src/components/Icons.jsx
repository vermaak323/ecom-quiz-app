import React from 'react';

export function SparkStarIcon({ size = 28, color = '#000000' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 1L19.9 12.1L31 16L19.9 19.9L16 31L12.1 19.9L1 16L12.1 12.1L16 1Z"
        fill={color}
        stroke="#000000"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function QuestionBadgeIcon({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="12" fill="#FFCD4D" stroke="#000000" strokeWidth="2.5" />
      <path
        d="M11.2 10.6C11.2 9.05 12.45 7.9 14.1 7.9C15.75 7.9 16.95 8.95 16.95 10.4C16.95 11.7 16.05 12.35 14.95 13.05C14.1 13.6 13.85 14.15 13.85 15.2V15.7"
        stroke="#000000"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx="13.9" cy="19.2" r="1.4" fill="#000000" />
    </svg>
  );
}

export function ClockIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2.4" />
      <path
        d="M12 7V12.2L15.4 14.2"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
