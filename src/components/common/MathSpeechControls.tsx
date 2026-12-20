/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, ChevronRight, Loader2, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { SPEECH_SPEED_OPTIONS, SpeechSpeed, useMathSpeechPlayer } from '../../services/mathSpeechService';

interface MathSpeechControlsProps {
  clipId: string;
  text: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

interface SpeechSpeedPillProps {
  compact?: boolean;
  className?: string;
}

export const SpeechSpeedPill: React.FC<SpeechSpeedPillProps> = ({
  compact = false,
  className = '',
}) => {
  const player = useMathSpeechPlayer(undefined, '__speed-pill__');
  const currentSpeed: SpeechSpeed = player.prefs.speed ?? 1;
  const currentIdx = Math.max(
    0,
    SPEECH_SPEED_OPTIONS.findIndex(s => s === currentSpeed)
  );

  const changeSpeed = (delta: -1 | 1) => {
    const nextIdx = Math.min(
      SPEECH_SPEED_OPTIONS.length - 1,
      Math.max(0, currentIdx + delta)
    );
    if (nextIdx !== currentIdx) {
      player.updatePrefs({ speed: SPEECH_SPEED_OPTIONS[nextIdx] });
    }
  };

  return (
    <div
      role="group"
      aria-label="Narration speed"
      className={`inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-2xs shrink-0 ${
        compact ? 'px-1 py-0.5 text-[10px]' : 'px-1.5 py-0.5 text-[11px]'
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => changeSpeed(-1)}
        disabled={currentIdx <= 0}
        aria-label="Decrease narration speed"
        title="Slower"
        className="p-1 rounded-full text-[var(--muted)] hover:text-[var(--primary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>
      <span className="px-1.5 font-bold whitespace-nowrap select-none flex items-center gap-1">
        <span className="text-[var(--muted)] font-semibold">Speed</span>
        <span className="text-[var(--primary)] font-black tabular-nums">{currentSpeed}x</span>
      </span>
      <button
        type="button"
        onClick={() => changeSpeed(1)}
        disabled={currentIdx >= SPEECH_SPEED_OPTIONS.length - 1}
        aria-label="Increase narration speed"
        title="Faster"
        className="p-1 rounded-full text-[var(--muted)] hover:text-[var(--primary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

/**
 * Student audio controls:
 * Play/Pause, Replay, Speed multiplier pill, and a simple playback progress indicator.
 */
export const MathSpeechControls: React.FC<MathSpeechControlsProps> = ({
  clipId,
  text,
  label = 'Listen',
  compact = false,
  className = '',
}) => {
  const player = useMathSpeechPlayer(undefined, clipId);

  const isThisClip = player.activeClipId === clipId;
  const isPlaying = isThisClip && player.status === 'playing';
  const isPaused = isThisClip && player.status === 'paused';
  const isLoading = isThisClip && player.status === 'loading';
  const progressPct = isThisClip ? Math.max(0, Math.min(100, Math.round(player.progress * 100))) : 0;

  const handlePrimaryClick = () => {
    player.playOrToggle(clipId, text);
  };

  const handleReplay = () => {
    player.replay(clipId, text);
  };

  const showMessage = isThisClip && (player.error || player.notice);

  if (compact) {
    return (
      <div className={`inline-flex flex-col items-end gap-1 ${className}`}>
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrimaryClick}
            disabled={!player.isSupported}
            aria-pressed={isPlaying}
            title={
              isLoading
                ? 'Loading audio...'
                : isPlaying
                ? 'Pause'
                : isPaused
                ? 'Resume'
                : 'Play'
            }
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors shrink-0 cursor-pointer ${
              isThisClip
                ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)]'
                : 'border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] hover:border-[var(--primary)]'
            } disabled:opacity-45 disabled:cursor-not-allowed`}
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--primary)]" />
            ) : isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : isPaused ? (
              <Play className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[var(--primary)]" />
            )}
            <span>
              {isLoading ? 'Loading' : isPlaying ? 'Pause' : isPaused ? 'Resume' : label}
            </span>
          </button>

          {isThisClip && !isLoading && (
            <button
              type="button"
              onClick={handleReplay}
              title="Replay"
              aria-label="Replay"
              className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-1.5 text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {isThisClip && !isLoading && (
          <div className="w-24 h-1 rounded-full bg-[var(--border)] overflow-hidden" aria-hidden="true">
            <div
              className="h-full bg-[var(--primary)] transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        {showMessage && (
          <p className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 max-w-[240px] text-right leading-snug">
            {player.error ?? player.notice}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border p-3 sm:p-3.5 space-y-2.5 transition-colors ${
        isThisClip
          ? 'border-[var(--primary)] bg-[var(--primary)]/8'
          : 'border-[var(--border)] bg-[var(--surface-hover)]/70'
      } ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handlePrimaryClick}
          disabled={!player.isSupported}
          aria-pressed={isPlaying}
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold bg-[var(--primary)] text-white hover:opacity-90 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-3.5 h-3.5 fill-white" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-white" />
          )}
          <span>
            {isLoading ? 'Loading...' : isPlaying ? 'Pause' : isPaused ? 'Resume' : label}
          </span>
        </button>

        <button
          type="button"
          onClick={handleReplay}
          disabled={!player.isSupported || isLoading}
          title="Replay"
          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[var(--text)] hover:border-[var(--primary)] transition-colors disabled:opacity-45 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay</span>
        </button>

        <SpeechSpeedPill compact />

        {isThisClip && player.duration > 0 && (
          <span className="ml-auto text-[11px] font-mono font-semibold text-[var(--muted)]">
            {formatTime(player.currentTime)} / {formatTime(player.duration)}
          </span>
        )}
      </div>

      {/* Simple playback progress indicator */}
      {isThisClip && (
        <div
          className="w-full h-1.5 rounded-full bg-[var(--border)] overflow-hidden"
          role="progressbar"
          aria-label="Audio playback progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
        >
          <div
            className="h-full bg-[var(--primary)] transition-all duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {showMessage && (
        <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 leading-snug">
          {player.error ?? player.notice}
        </p>
      )}
    </div>
  );
};

