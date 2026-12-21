/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';

interface SignedNumberInputProps {
  id?: string;
  value: string | number;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number | 'any';
  disabled?: boolean;
  placeholder?: string;
  'aria-label'?: string;
  className?: string;
  containerClassName?: string;
  showSignToggle?: boolean;
}

const SIGNED_NUMBER_RE = /^-?\d*\.?\d*$/;

const normalizeSignedInput = (raw: string): string =>
  raw.replace(/[−–—]/g, '-').trim();

const formatStepped = (num: number, step: number): string => {
  const decimals = (step.toString().split('.')[1] ?? '').length;
  return decimals > 0 ? String(Number(num.toFixed(decimals))) : String(Math.round(num));
};

/**
 * Signed numeric input that accepts both positive and negative numbers
 * (integers and decimals) on all mobile keyboards, including iOS Safari,
 * where `type="number"` and `inputMode="decimal"` omit the minus key.
 */
export const SignedNumberInput: React.FC<SignedNumberInputProps> = ({
  id,
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled = false,
  placeholder,
  'aria-label': ariaLabel,
  className = '',
  containerClassName = '',
  showSignToggle = true,
}) => {
  const [draft, setDraft] = useState<string>(() => String(value ?? ''));

  useEffect(() => {
    const ext = String(value ?? '');
    // Keep partial drafts like "-" or "2." intact while the user is typing
    if (draft === '-' || draft === '.' || draft === '-.' || draft.endsWith('.')) {
      if (ext === '' || Number(draft) === Number(ext)) return;
    }
    if (draft !== ext) {
      setDraft(ext);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const applyValue = (next: string) => {
    setDraft(next);
    onChange(next);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const normalized = normalizeSignedInput(e.target.value);
    if (!SIGNED_NUMBER_RE.test(normalized)) return;
    applyValue(normalized);
  };

  const handleToggleSign = () => {
    if (disabled) return;
    if (draft === '' || draft === '0') {
      applyValue('-');
      return;
    }
    if (draft.startsWith('-')) {
      applyValue(draft.slice(1));
    } else {
      applyValue(`-${draft}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    const numericStep = step === 'any' ? 1 : step;
    if (!Number.isFinite(numericStep) || numericStep <= 0) return;

    e.preventDefault();
    const current = draft === '' || draft === '-' ? 0 : Number(draft);
    if (!Number.isFinite(current)) return;

    let next = current + (e.key === 'ArrowUp' ? numericStep : -numericStep);
    if (typeof min === 'number') next = Math.max(min, next);
    if (typeof max === 'number') next = Math.min(max, next);
    applyValue(formatStepped(next, numericStep));
  };

  const handleBlur = () => {
    if (typeof value === 'number' && (draft === '' || draft === '-' || draft === '.' || draft === '-.')) {
      setDraft(String(value));
    }
  };

  const isNegative = draft.startsWith('-');

  if (!showSignToggle) {
    return (
      <input
        id={id}
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        disabled={disabled}
        value={draft}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={className}
      />
    );
  }

  return (
    <div className={`inline-flex items-stretch min-w-0 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--primary)]/35 focus-within:border-[var(--primary)] ${containerClassName}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={handleToggleSign}
        aria-label={ariaLabel ? `Toggle positive or negative sign for ${ariaLabel}` : 'Toggle positive or negative sign'}
        title="Switch + / −"
        className={`shrink-0 px-2 text-xs font-black border-r border-[var(--border)] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
          isNegative
            ? 'bg-[var(--primary)]/15 text-[var(--primary)]'
            : 'bg-[var(--surface-hover)] text-[var(--muted)] hover:text-[var(--text)]'
        }`}
      >
        ±
      </button>
      <input
        id={id}
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        disabled={disabled}
        value={draft}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={`min-w-0 w-full bg-transparent outline-none disabled:opacity-50 ${className}`}
      />
    </div>
  );
};
