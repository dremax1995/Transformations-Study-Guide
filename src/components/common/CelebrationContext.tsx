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
  { icon: '🎉', message: 'Great job!', confetti: ['🎊', '✨', '⭐', '🎉', '🟡', '🎊', '🎈'], notes: [523, 659, 784, 1046] },
  { icon: '🚀', message: 'Blast off! Spot on!', confetti: ['🚀', '⭐', '✨', '🪐', '🌟', '🚀', '💫'], notes: [587, 740, 880, 1174] },
  { icon: '👍', message: 'Nice work!', confetti: ['👍', '💙', '✨', '⭐', '👍', '💫', '🙌'], notes: [494, 622, 784] },
  { icon: '😄', message: 'That is correct!', confetti: ['😄', '💛', '✨', '🌈', '😄', '⭐', '🎉'], notes: [440, 554, 659, 880] },
  { icon: '🌟', message: 'Brilliant thinking!', confetti: ['🌟', '✨', '💫', '⭐', '🌟', '✨', '💎'], notes: [659, 784, 988, 1318] },
  { icon: '🏆', message: 'Champion answer!', confetti: ['🏆', '🎊', '⭐', '✨', '🏆', '🎉', '🥇'], notes: [523, 698, 880, 1046] },
  { icon: '🥳', message: 'You nailed it!', confetti: ['🥳', '🎈', '🎊', '✨', '🎉', '⭐', '🥳'], notes: [523, 659, 784, 988, 1046] },
  { icon: '💎', message: 'Sharp geometry!', confetti: ['💎', '✨', '🔷', '⭐', '💫', '💎', '🌟'], notes: [698, 880, 1046, 1396] },
];

interface CelebrationContextValue {
  celebrate: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

const CelebrationContext = createContext<CelebrationContextValue | null>(null);

function playCelebration(notes: number[]) {
  try {
    const AudioContextConstructor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;
    const context = new AudioContextConstructor();
    const now = context.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = now + index * 0.095;
      oscillator.type = index === notes.length - 1 ? 'triangle' : 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.26);
    });
    window.setTimeout(() => void context.close(), notes.length * 105 + 400);
  } catch {
    // Sound is optional; visual celebration still displays.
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
    if (celebrations.length > 1 && nextIndex === lastIndex) {
      nextIndex = (nextIndex + 1) % celebrations.length;
    }
    setLastIndex(nextIndex);
    const celebration = celebrations[nextIndex];
    setActive({ burst: Date.now(), celebration });
    if (soundEnabled) playCelebration(celebration.notes);
  };

  useEffect(() => {
    if (!active) return;
    const timeout = window.setTimeout(() => setActive(null), 1500);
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
              <span
                key={index}
                className="celebration-piece"
                style={{
                  left: `${8 + index * 13}%`,
                  animationDelay: `${index * 35}ms`,
                  fontSize: `${1.5 + (index % 3) * 0.35}rem`,
                }}
              >
                {piece}
              </span>
            ))}
            <span className="celebration-main">{active.celebration.icon}</span>
            <span className="celebration-message">{active.celebration.message}</span>
          </div>
        )}
      </div>
      <style>{`
        .celebration-stage { position: fixed; inset: 18% 0 auto; display: flex; justify-content: center; align-items: center; }
        .celebration-main { position: absolute; font-size: 4.2rem; animation: celebration-pop 900ms cubic-bezier(.17,.67,.35,1.4) both; filter: drop-shadow(0 8px 18px #0003); }
        .celebration-message { position: absolute; top: 4.7rem; border-radius: 999px; padding: .48rem 1rem; color: #fff; background: linear-gradient(135deg, #0f172a, #1e293b); border: 1px solid #ffffff26; font: 800 0.98rem system-ui; animation: celebration-fade 1.35s ease both; box-shadow: 0 8px 24px #0004; }
        .celebration-piece { position: absolute; top: 3rem; animation: celebration-float 1.25s ease-out both; }
        @keyframes celebration-pop { 0% { transform: scale(.2) rotate(-20deg); opacity: 0; } 60% { transform: scale(1.22) rotate(8deg); opacity: 1; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
        @keyframes celebration-float { 0% { transform: translateY(35px) rotate(-25deg) scale(.4); opacity: 0; } 20% { opacity: 1; } 100% { transform: translateY(-125px) rotate(40deg) scale(1.15); opacity: 0; } }
        @keyframes celebration-fade { 0%, 15% { opacity: 0; transform: translateY(-6px); } 28%, 78% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; } }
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
