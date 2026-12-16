/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

type Celebration = {
  icon: string;
  message: string;
  confetti: string[];
  notes: number[];
};

const celebrations: Celebration[] = [
  { icon: '🎉', message: 'Great job!', confetti: ['🎊', '✨', '⭐', '🎉', '🟡', '🎊'], notes: [523, 659, 784] },
  { icon: '🚀', message: 'You got it!', confetti: ['🚀', '⭐', '✨', '🪐', '🌟', '🚀'], notes: [587, 740, 880] },
  { icon: '👍', message: 'Nice work!', confetti: ['👍', '💙', '✨', '⭐', '👍', '💫'], notes: [494, 622, 784] },
  { icon: '😄', message: 'That is correct!', confetti: ['😄', '💛', '✨', '🌈', '😄', '⭐'], notes: [440, 554, 659, 880] },
  { icon: '🌟', message: 'Brilliant!', confetti: ['🌟', '✨', '💫', '⭐', '🌟', '✨'], notes: [659, 784, 988] },
  { icon: '🏆', message: 'Excellent!', confetti: ['🏆', '🎊', '⭐', '✨', '🏆', '🎉'], notes: [523, 698, 880, 1046] },
];

interface CelebrationContextValue {
  celebrate: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

const CelebrationContext = createContext<CelebrationContextValue | null>(null);

function playCelebration(notes: number[]) {
  try {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;
    const context = new AudioContextConstructor();
    const now = context.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = now + index * 0.11;
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.23);
    });
    window.setTimeout(() => void context.close(), notes.length * 120 + 350);
  } catch {
    // Sound is optional; the visual celebration still appears.
  }
}

export const CelebrationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [soundEnabled, setSoundEnabledState] = useState(() => localStorage.getItem('csec_celebration_sound') !== 'false');
  const [active, setActive] = useState<{ burst: number; celebration: Celebration } | null>(null);
  const [lastIndex, setLastIndex] = useState(-1);

  const setSoundEnabled = (enabled: boolean) => {
    setSoundEnabledState(enabled);
    localStorage.setItem('csec_celebration_sound', String(enabled));
  };

  const celebrate = () => {
    let nextIndex = Math.floor(Math.random() * celebrations.length);
    if (celebrations.length > 1 && nextIndex === lastIndex) nextIndex = (nextIndex + 1) % celebrations.length;
    setLastIndex(nextIndex);
    const celebration = celebrations[nextIndex];
    setActive({ burst: Date.now(), celebration });
    if (soundEnabled) playCelebration(celebration.notes);
  };

  useEffect(() => {
    if (!active) return;
    const timeout = window.setTimeout(() => setActive(null), 1350);
    return () => window.clearTimeout(timeout);
  }, [active?.burst]);

  const value = useMemo(() => ({ celebrate, soundEnabled, setSoundEnabled }), [soundEnabled, lastIndex]);
  return (
    <CelebrationContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
        {active && (
          <div key={active.burst} className="celebration-stage">
            {active.celebration.confetti.map((piece, index) => (
              <span key={index} className="celebration-piece" style={{ left: `${12 + index * 14}%`, animationDelay: `${index * 35}ms` }}>{piece}</span>
            ))}
            <span className="celebration-main">{active.celebration.icon}</span>
            <span className="celebration-message">{active.celebration.message}</span>
          </div>
        )}
      </div>
      <style>{`
        .celebration-stage { position: fixed; inset: 20% 0 auto; display: flex; justify-content: center; align-items: center; }
        .celebration-main { position: absolute; font-size: 4rem; animation: celebration-pop 850ms cubic-bezier(.17,.67,.35,1.4) both; filter: drop-shadow(0 8px 18px #0003); }
        .celebration-message { position: absolute; top: 4.5rem; border-radius: 999px; padding: .45rem .9rem; color: #fff; background: #1e293b; font: 700 1rem system-ui; animation: celebration-fade 1.2s ease both; }
        .celebration-piece { position: absolute; top: 3.5rem; font-size: 1.7rem; animation: celebration-float 1.1s ease-out both; }
        @keyframes celebration-pop { 0% { transform: scale(.2) rotate(-20deg); opacity: 0; } 65% { transform: scale(1.2) rotate(8deg); opacity: 1; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
        @keyframes celebration-float { 0% { transform: translateY(30px) rotate(-25deg) scale(.4); opacity: 0; } 20% { opacity: 1; } 100% { transform: translateY(-115px) rotate(35deg) scale(1.1); opacity: 0; } }
        @keyframes celebration-fade { 0%, 15% { opacity: 0; transform: translateY(-6px); } 30%, 75% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .celebration-main, .celebration-piece, .celebration-message { animation-duration: 1ms; } }
      `}</style>
    </CelebrationContext.Provider>
  );
};

export const useCelebration = () => {
  const context = useContext(CelebrationContext);
  if (!context) throw new Error('useCelebration must be used inside CelebrationProvider');
  return context;
};
