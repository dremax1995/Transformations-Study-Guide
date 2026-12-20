/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface RaceProgressBarProps {
  percent: number;
  compact?: boolean;
  label?: string;
}

/**
 * 2.5D race track progress indicator:
 * A sliding runner silhouette moves toward a stretched black-and-white
 * checkered finish-line tape held between two track posts at chest height.
 * At 100%, the tape snaps cleanly in two and flutters apart.
 */
export const RaceProgressBar: React.FC<RaceProgressBarProps> = ({
  percent,
  compact = false,
  label = 'Overall lesson progress',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const finished = clamped >= 100;

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clamped}
          className="relative h-6 w-28 overflow-visible"
        >
          {/* Track base */}
          <div className="absolute left-0 right-2 top-3 h-2 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] transition-all duration-500 ease-out"
              style={{ width: `${clamped}%` }}
            />
          </div>

          {/* Finish-line tape stretched between two slanted lane posts */}
          <svg
            viewBox="0 0 28 24"
            className="pointer-events-none absolute -right-1 top-0 h-6 w-7 overflow-visible"
            aria-hidden="true"
          >
            {/* Track ground posts */}
            <line x1="11.5" y1="3.5" x2="10" y2="21.5" stroke="var(--muted)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="23.5" y1="5" x2="22" y2="22.5" stroke="var(--muted)" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="11.5" cy="3.5" r="1.2" fill="var(--muted)" />
            <circle cx="23.5" cy="5" r="1.2" fill="var(--muted)" />

            {/* Stretched checkered runner's finish tape (breaks at 100%) */}
            {finished ? (
              <g className="transition-all duration-500">
                {/* Left torn tape fluttering back */}
                <g>
                  <polygon points="11.3,7.5 14.3,8.1 13.7,11.1 10.7,10.5" fill="#0F172A" />
                  <polygon points="14.3,8.1 16.5,7.2 15.8,10.2 13.7,11.1" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.35" />
                  <polygon points="10.7,10.5 13.7,11.1 13.1,14.1 10.1,13.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.35" />
                  <polygon points="13.7,11.1 15.8,10.2 15.2,13.2 13.1,14.1" fill="#0F172A" />
                </g>
                {/* Right torn tape fluttering forward */}
                <g>
                  <polygon points="19.3,8.6 21.5,9.4 20.9,12.4 18.7,11.6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.35" />
                  <polygon points="21.5,9.4 24.4,8.9 23.8,11.9 20.9,12.4" fill="#0F172A" />
                  <polygon points="18.7,11.6 20.9,12.4 20.3,15.4 18.1,14.6" fill="#0F172A" />
                  <polygon points="20.9,12.4 23.8,11.9 23.2,14.9 20.3,15.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.35" />
                </g>
              </g>
            ) : (
              <g>
                {/* 2 rows x 5 cols taut horizontal-perspective tape at runner chest height */}
                {/* Top row */}
                <polygon points="11.2,7.2 13.6,7.5 13.4,10.0 11.0,9.7" fill="#0F172A" />
                <polygon points="13.6,7.5 16.0,7.8 15.8,10.3 13.4,10.0" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.3" />
                <polygon points="16.0,7.8 18.4,8.1 18.2,10.6 15.8,10.3" fill="#0F172A" />
                <polygon points="18.4,8.1 20.8,8.4 20.6,10.9 18.2,10.6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.3" />
                <polygon points="20.8,8.4 23.3,8.7 23.1,11.2 20.6,10.9" fill="#0F172A" />
                {/* Bottom row */}
                <polygon points="11.0,9.7 13.4,10.0 13.2,12.5 10.8,12.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.3" />
                <polygon points="13.4,10.0 15.8,10.3 15.6,12.8 13.2,12.5" fill="#0F172A" />
                <polygon points="15.8,10.3 18.2,10.6 18.0,13.1 15.6,12.8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.3" />
                <polygon points="18.2,10.6 20.6,10.9 20.4,13.4 18.0,13.1" fill="#0F172A" />
                <polygon points="20.6,10.9 23.1,11.2 22.9,13.7 20.4,13.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.3" />
                {/* Crisp tape borders */}
                <line x1="11.2" y1="7.2" x2="23.3" y2="8.7" stroke="#0F172A" strokeWidth="0.55" />
                <line x1="10.8" y1="12.2" x2="22.9" y2="13.7" stroke="#0F172A" strokeWidth="0.55" />
              </g>
            )}
          </svg>

          {/* Static sliding runner silhouette */}
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute -top-0.5 h-5 w-5 -translate-x-1/2 transition-all duration-500 ease-out drop-shadow-xs"
            style={{ left: `${Math.max(8, Math.min(82, clamped * 0.82 + 4))}%` }}
            aria-hidden="true"
          >
            <circle cx="15" cy="4.8" r="2.2" fill="var(--primary)" />
            <path
              d="M11 8.6 L14.5 9.8 L13.2 14.2 L16.5 17.4 L15.3 19.2 L11.3 15.5 L8.8 18.6 L6.8 17.6 L9.9 13.2 L10.7 10.8 L7.5 12.1 L6.4 10.3 Z"
              fill="var(--primary)"
            />
            <path d="M14.2 10.2 L17.6 11.4 L18.3 10" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </div>
        <span className="text-xs font-black text-[var(--primary)] tabular-nums">{clamped}%</span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-[var(--muted)]">
          {finished ? 'Finish tape broken! Course complete.' : 'Progress to the finish tape'}
        </span>
        <span className="text-[var(--primary)] tabular-nums">{clamped}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className="relative h-12 w-full overflow-visible"
      >
        {/* Perspective track base */}
        <svg viewBox="0 0 400 22" preserveAspectRatio="none" className="absolute left-0 right-6 bottom-1 h-4 w-[calc(100%-24px)]" aria-hidden="true">
          <polygon points="8,0 392,0 400,22 0,22" fill="var(--surface-hover)" stroke="var(--border)" strokeWidth="1.5" />
          <line x1="12" y1="11" x2="388" y2="11" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="8 8" />
        </svg>

        {/* Active progress bar along the track */}
        <div className="absolute left-1 right-7 bottom-2 h-2.5 overflow-hidden rounded-full">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] transition-all duration-500 ease-out"
            style={{ width: `${clamped}%` }}
          />
        </div>

        {/* 2.5D Stretched Checkered Finish-Line Tape across the track */}
        <svg
          viewBox="0 0 56 48"
          className="pointer-events-none absolute -right-2 bottom-0 h-12 w-14 overflow-visible"
          aria-hidden="true"
        >
          {/* Checkered ground line on the track */}
          <polygon points="8,41 22,29 34,29 20,41" fill="#FFFFFF" stroke="var(--border)" strokeWidth="0.9" />
          <polygon points="10,39 15,35 19,35 14,39" fill="#0F172A" opacity="0.8" />
          <polygon points="17,36 22,32 26,32 21,36" fill="#0F172A" opacity="0.8" />
          <polygon points="22,33 27,29 31,29 26,33" fill="#0F172A" opacity="0.8" />

          {/* Back lane post */}
          <line x1="39" y1="9" x2="35" y2="41" stroke="var(--muted)" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="39" cy="9" r="1.8" fill="var(--muted)" />

          {/* Checkered runner's finish tape (splits at chest height when 100%) */}
          {finished ? (
            <g className="transition-all duration-500">
              {/* Left broken tape fluttering behind runner */}
              <g>
                <polygon points="13.5,14.5 9.2,16.5 8.4,20.5 12.7,18.5" fill="#0F172A" />
                <polygon points="9.2,16.5 4.8,19.2 4.0,23.2 8.4,20.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.45" />
                <polygon points="12.7,18.5 8.4,20.5 7.6,24.5 11.9,22.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.45" />
                <polygon points="8.4,20.5 4.0,23.2 3.2,27.2 7.6,24.5" fill="#0F172A" />
                <line x1="13.5" y1="14.5" x2="4.8" y2="19.2" stroke="#0F172A" strokeWidth="0.7" />
              </g>
              {/* Right broken tape fluttering forward */}
              <g>
                <polygon points="29.0,17.2 33.8,18.0 33.0,22.0 28.2,21.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.45" />
                <polygon points="33.8,18.0 38.6,17.2 37.8,21.2 33.0,22.0" fill="#0F172A" />
                <polygon points="28.2,21.2 33.0,22.0 32.2,26.0 27.4,25.2" fill="#0F172A" />
                <polygon points="33.0,22.0 37.8,21.2 37.0,25.2 32.2,26.0" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.45" />
                <line x1="29.0" y1="17.2" x2="38.6" y2="17.2" stroke="#0F172A" strokeWidth="0.7" />
              </g>
            </g>
          ) : (
            <g>
              {/* Continuous taut 2.5D checkered black-and-white finish tape (2 rows x 6 cols) */}
              {/* Top row */}
              <polygon points="14.0,14.5 18.2,15.1 17.8,18.8 13.6,18.2" fill="#0F172A" />
              <polygon points="18.2,15.1 22.4,15.7 22.0,19.4 17.8,18.8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.4" />
              <polygon points="22.4,15.7 26.6,16.3 26.2,20.0 22.0,19.4" fill="#0F172A" />
              <polygon points="26.6,16.3 30.8,16.9 30.4,20.6 26.2,20.0" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.4" />
              <polygon points="30.8,16.9 35.0,17.5 34.6,21.2 30.4,20.6" fill="#0F172A" />
              <polygon points="35.0,17.5 38.9,18.0 38.5,21.7 34.6,21.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.4" />
              {/* Bottom row */}
              <polygon points="13.6,18.2 17.8,18.8 17.4,22.5 13.2,21.9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.4" />
              <polygon points="17.8,18.8 22.0,19.4 21.6,23.1 17.4,22.5" fill="#0F172A" />
              <polygon points="22.0,19.4 26.2,20.0 25.8,23.7 21.6,23.1" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.4" />
              <polygon points="26.2,20.0 30.4,20.6 30.0,24.3 25.8,23.7" fill="#0F172A" />
              <polygon points="30.4,20.6 34.6,21.2 34.2,24.9 30.0,24.3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.4" />
              <polygon points="34.6,21.2 38.5,21.7 38.1,25.4 34.2,24.9" fill="#0F172A" />
              {/* Subtle top & bottom tape edge borders */}
              <line x1="14.0" y1="14.5" x2="38.9" y2="18.0" stroke="#0F172A" strokeWidth="0.8" />
              <line x1="13.2" y1="21.9" x2="38.1" y2="25.4" stroke="#0F172A" strokeWidth="0.8" />
            </g>
          )}

          {/* Front lane post (slightly in front for 2.5D depth) */}
          <line x1="14" y1="7" x2="10" y2="41" stroke="var(--muted)" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="14" cy="7" r="1.9" fill="var(--muted)" />
        </svg>

        {/* Static sliding runner silhouette */}
        <svg
          viewBox="0 0 28 28"
          className="pointer-events-none absolute bottom-3 h-9 w-9 -translate-x-1/2 transition-all duration-500 ease-out drop-shadow-sm"
          style={{ left: `${Math.max(4, Math.min(91, clamped * 0.87 + 4))}%` }}
          aria-hidden="true"
        >
          <circle cx="17.5" cy="5.5" r="2.7" fill="var(--primary)" />
          <path
            d="M12.5 9.8 L16.8 11.4 L15.2 16.5 L19.2 20.5 L17.6 22.8 L12.8 18.2 L9.8 22.2 L7.2 20.9 L11.2 15.2 L12.2 12.2 L8.4 13.8 L7 11.7 Z"
            fill="var(--primary)"
          />
          <path
            d="M16.5 11.6 L20.6 13.2 L21.8 11.5"
            stroke="var(--primary)"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>
    </div>
  );
};
