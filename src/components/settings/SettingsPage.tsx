/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { useTheme, DisplayPreference } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import {
  Settings, Download, Upload, Trash2, Sun, Moon,
  Palette, Laptop, BookOpen, ShieldCheck, Check,
  HardDrive, Volume2, Copy, ArrowLeft
} from 'lucide-react';
import { themes, ThemeId } from '../../themes/themeConfig';
import { useCelebration } from '../common/CelebrationContext';
import { CrossPlatformInstallInstructions, PWAInstallButton } from '../pwa/PWAInstallButton';
import { usePWAInstall } from '../pwa/usePWAInstall';
import {
  formatBytes,
  isWebSpeechSupported,
  PreGeneratedVoice,
  stopAllMathSpeech,
  useMathSpeechPlayer,
  VoiceChoice,
} from '../../services/mathSpeechService';
import { MathSpeechControls, SpeechSpeedPill } from '../common/MathSpeechControls';

function encodeSyncCode(json: string): string {
  try {
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach(b => { binary += String.fromCharCode(b); });
    return `CSEC1:${btoa(binary)}`;
  } catch {
    return json;
  }
}

function decodeSyncCode(input: string): string {
  const trimmed = input.trim();
  if (!trimmed.startsWith('CSEC1:')) return trimmed;
  try {
    const binary = atob(trimmed.slice(6).trim());
    const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return trimmed;
  }
}

interface SettingsPageProps {
  onBack?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onBack }) => {
  const { themeId, setThemeId, displayPreference, setDisplayPreference } = useTheme();
  const { clearProgress, exportProgress, importProgress } = useProgress();
  const { soundEnabled, setSoundEnabled } = useCelebration();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importInput, setImportInput] = useState('');
  const [importStatus, setImportStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [resetStatus, setResetStatus] = useState<string | null>(null);
  const [confirmingResetProgress, setConfirmingResetProgress] = useState(false);
  const [confirmingClearCache, setConfirmingClearCache] = useState(false);
  const [appStatusMessage, setAppStatusMessage] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);

  // Strictly 3 voices: Female, Male, System Default (optimal math speech settings locked in)
  const speechPlayer = useMathSpeechPlayer('settings-page');
  const { isInstallable, isInstalled } = usePWAInstall();
  const [, setVoicesLoaded] = useState(0);
  const [packStatusMsg, setPackStatusMsg] = useState<string | null>(null);
  const [removingPack, setRemovingPack] = useState<PreGeneratedVoice | null>(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const loadVoices = () => setVoicesLoaded(v => v + 1);
    if (isWebSpeechSupported()) {
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if (isWebSpeechSupported()) {
        window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      }
      stopAllMathSpeech();
    };
  }, []);

  const selectVoice = (voice: VoiceChoice) => {
    setPackStatusMsg(null);
    speechPlayer.updatePrefs({ voice });
  };

  const handleDownloadPack = async (pack: PreGeneratedVoice) => {
    setPackStatusMsg(null);
    const res = await speechPlayer.downloadPack(pack);
    setPackStatusMsg(res.message);
  };

  const handleRemovePack = async (pack: PreGeneratedVoice) => {
    setPackStatusMsg(null);
    setRemovingPack(pack);
    try {
      const res = await speechPlayer.removePack(pack);
      setPackStatusMsg(res.message);
    } finally {
      setRemovingPack(null);
    }
  };

  const previewSampleText =
    'Welcome to CSEC Transformations Study Guide. For example, solve $\\frac{(x + 4)^2}{2} = 8$ and translate $A\'$ by the vector $\\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix}$.';

  const activeVoiceLabel =
    speechPlayer.prefs.voice === 'female'
      ? 'Female'
      : speechPlayer.prefs.voice === 'male'
      ? 'Male'
      : 'System Default';

  // Study settings stored in localStorage
  const [highContrastGrid, setHighContrastGrid] = useState<boolean>(() => {
    return localStorage.getItem('csec_high_contrast_grid') === 'true';
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    return localStorage.getItem('csec_reduced_motion') === 'true';
  });
  const [largeMath, setLargeMath] = useState<boolean>(() => {
    return localStorage.getItem('csec_large_math') === 'true';
  });

  const handleToggleHighContrast = () => {
    const next = !highContrastGrid;
    setHighContrastGrid(next);
    localStorage.setItem('csec_high_contrast_grid', String(next));
  };

  const handleToggleReducedMotion = () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    localStorage.setItem('csec_reduced_motion', String(next));
  };

  const handleToggleLargeMath = () => {
    const next = !largeMath;
    setLargeMath(next);
    localStorage.setItem('csec_large_math', String(next));
  };

  const handleExportFile = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(exportProgress());
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `csec_transformations_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopySyncCode = async () => {
    const code = encodeSyncCode(exportProgress());
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus('Sync code copied. Paste it on your other device under Restore Progress.');
    } catch {
      setImportInput(code);
      setCopyStatus('Sync code placed in the box below so you can copy it manually.');
    }
    window.setTimeout(() => setCopyStatus(null), 5000);
  };

  const handleImportText = () => {
    const decoded = decodeSyncCode(importInput);
    const success = importProgress(decoded);
    if (success) {
      setImportStatus({ ok: true, msg: 'Progress restored successfully! All lessons, scores and bookmarks are up to date.' });
      setImportInput('');
    } else {
      setImportStatus({ ok: false, msg: 'Invalid sync code or JSON file. Please copy the full backup and try again.' });
    }
  };

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const success = importProgress(decodeSyncCode(content));
      if (success) {
        setImportStatus({ ok: true, msg: `Imported progress from "${file.name}" successfully!` });
      } else {
        setImportStatus({ ok: false, msg: `Could not read progress from "${file.name}". Please choose a valid backup file.` });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleClearAppCache = async () => {
    setConfirmingClearCache(false);
    if ('caches' in window) {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter(k => !k.startsWith('csec-audio-'))
            .map(k => caches.delete(k))
        );
        setAppStatusMessage('Offline app files cleared. Your progress and voice packs are still saved.');
      } catch {
        setAppStatusMessage('Offline app files cleared.');
      }
    } else {
      setAppStatusMessage('Cache reset completed.');
    }
  };

  const handleConfirmResetProgress = () => {
    clearProgress();
    setConfirmingResetProgress(false);
    setCopyStatus(null);
    setImportStatus(null);
    setResetStatus('All syllabus progress, scores, bookmarks, and review items have been reset.');
  };

  return (
    <div className="space-y-10 max-w-4xl mx-auto pb-28 px-2 sm:px-4">
      {/* Page Title */}
      <div className="border-b border-[var(--border)] pb-6">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 mb-4 rounded-xl text-xs font-bold bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        )}
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text)]">
              Settings
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)] font-medium">
              Choose colours, install the app, pick your narrator voice, and transfer your progress between devices.
            </p>
          </div>
        </div>
      </div>

      {/* 1. Appearance Section */}
      <section id="appearance" className="space-y-6 scroll-mt-24">
        <div>
          <h2 className="text-lg font-black text-[var(--text)] flex items-center space-x-2">
            <Palette className="w-5 h-5 text-[var(--primary)]" />
            <span>Colour Themes</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            Choose from five colour themes. Each one works in both light and dark mode.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Object.keys(themes) as ThemeId[]).map(id => {
            const t = themes[id];
            const isSelected = themeId === id;

            return (
              <div
                key={id}
                onClick={() => setThemeId(id)}
                className={`p-5 rounded-3xl border cursor-pointer transition-all relative overflow-hidden select-none ${
                  isSelected
                    ? 'border-[var(--primary)] bg-[var(--surface)] shadow-md ring-2 ring-[var(--primary)]/30'
                    : 'border-[var(--border)] bg-[var(--surface)]/80 hover:border-[var(--primary)]/50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-black text-sm text-[var(--text)]">{t.name}</h3>
                    <p className="text-[11px] text-[var(--muted)] font-medium">{t.description}</p>
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-3 mb-3">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-5 h-5 rounded-full shadow-xs" style={{ backgroundColor: t.primary }} title="Primary" />
                    <span className="w-5 h-5 rounded-full shadow-xs" style={{ backgroundColor: t.secondary }} title="Secondary" />
                    <span className="w-5 h-5 rounded-full shadow-xs" style={{ backgroundColor: t.accent }} title="Accent" />
                  </div>
                  <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">Palette</span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-1.5">
                  <div className="h-2 rounded-full w-2/3" style={{ backgroundColor: t.primary }} />
                  <div className="h-1.5 rounded-full w-1/2" style={{ backgroundColor: t.secondary, opacity: 0.7 }} />
                  <div className="flex space-x-1 pt-1">
                    <div className="h-3 w-8 rounded-md" style={{ backgroundColor: t.primary, opacity: 0.2 }} />
                    <div className="h-3 w-8 rounded-md" style={{ backgroundColor: t.accent, opacity: 0.3 }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 space-y-3">
          <h3 className="text-sm font-black text-[var(--text)]">Display Mode</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'light', label: 'Light Mode', icon: Sun, desc: 'Clean, high-contrast surfaces' },
              { id: 'dark', label: 'Dark Mode', icon: Moon, desc: 'Deep slate, easy on the eyes' },
              { id: 'system', label: 'System Default', icon: Laptop, desc: 'Follows your device setting' },
            ].map(m => {
              const Icon = m.icon;
              const isSelected = displayPreference === m.id;

              return (
                <div
                  key={m.id}
                  onClick={() => setDisplayPreference(m.id as DisplayPreference)}
                  className={`p-4 rounded-2xl border cursor-pointer flex flex-col justify-between transition-all select-none ${
                    isSelected
                      ? 'border-[var(--primary)] bg-[var(--surface)] shadow-md ring-2 ring-[var(--primary)]/30 font-bold'
                      : 'border-[var(--border)] bg-[var(--surface)]/70 text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--border)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`p-2 rounded-xl ${isSelected ? 'bg-[var(--primary)] text-white' : 'bg-[var(--surface-hover)]'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[var(--primary)] stroke-[3]" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-[var(--text)]">{m.label}</h4>
                    <p className="text-[11px] text-[var(--muted)] font-normal mt-0.5">{m.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. App Download & Natural Voice Options (grouped together) */}
      <section className="pt-8 border-t border-[var(--border)] space-y-5">
        <div>
          <h2 className="text-lg font-black text-[var(--text)] flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-[var(--primary)]" />
            <span>Download App &amp; Voice Narration</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            Install the study guide on your iPhone, Android phone, tablet, laptop or PC, and pick a smooth US English voice.
          </p>
        </div>

        {/* Install / Download App card with always-available button + cross-platform fallback instructions */}
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-black text-[var(--text)]">Install on this guide</h3>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Add CSEC Transformations Study Guide to your home screen or desktop for quick offline access (~1.2 MB).
              </p>
            </div>
            <PWAInstallButton alwaysShowInSettings />
          </div>

          {!isInstalled && !isInstallable && (
            <div className="pt-3 border-t border-[var(--border)] space-y-2.5">
              <p className="text-[11px] font-bold text-[var(--muted)]">
                If your browser does not show a one-tap install popup, follow the steps for your device:
              </p>
              <CrossPlatformInstallInstructions />
            </div>
          )}
        </div>

        {/* Strictly 3-Option Voice Selector */}
        <div className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[var(--primary)]" />
              <h3 className="text-sm font-black text-[var(--text)]">Narrator Voice &amp; Speed</h3>
            </div>
            <SpeechSpeedPill compact />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {([
              {
                id: 'female',
                label: 'Female',
                desc:
                  speechPlayer.packStates.female.status === 'verified'
                    ? 'Complete pack available offline.'
                    : 'Streams online without download.',
              },
              {
                id: 'male',
                label: 'Male',
                desc:
                  speechPlayer.packStates.male.status === 'verified'
                    ? 'Complete pack available offline.'
                    : 'Streams online without download.',
              },
              {
                id: 'system',
                label: 'System Default',
                desc: 'Device built-in voice. Offline support depends on your OS.',
              },
            ] as { id: VoiceChoice; label: string; desc: string }[]).map(opt => {
              const selected = speechPlayer.prefs.voice === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => selectVoice(opt.id)}
                  aria-pressed={selected}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[var(--primary)] bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]/30'
                      : 'border-[var(--border)] bg-[var(--surface-hover)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[var(--text)]">{opt.label}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[var(--primary)] stroke-[3]" />}
                  </div>
                  <p className="text-[11px] text-[var(--muted)] mt-1 leading-snug">{opt.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Minimal Preview Player (Play/Pause, Replay, Progress only) */}
          <MathSpeechControls
            clipId="settings-voice-preview"
            text={previewSampleText}
            label="Preview Voice"
          />

          <p className="text-[11px] text-[var(--muted)]">
            Active voice: <strong className="text-[var(--text)]">{activeVoiceLabel}</strong>
          </p>
        </div>

        {/* Separate Complete Offline Voice Packs (Female & Male ONLY) */}
        <div className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
          <div>
            <h3 className="text-sm font-black text-[var(--text)] flex items-center gap-2">
              <Download className="w-4 h-4 text-[var(--primary)]" />
              <span>Offline Voice Packs</span>
            </h3>
            <p className="text-xs text-[var(--muted)] mt-1">
              Online playback streams directly without saving partial audio files. For offline listening, download the complete Female or Male voice pack below. Each pack is stored separately and can be removed independently.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['female', 'male'] as PreGeneratedVoice[]).map(voiceKey => {
              const pack = speechPlayer.packStates[voiceKey];
              const label = voiceKey === 'female' ? 'Female Voice Pack' : 'Male Voice Pack';
              const isVerified = pack.status === 'verified';
              const isDownloading = pack.status === 'downloading';
              const isRemoving = removingPack === voiceKey;
              const estTotalLabel =
                pack.completeOnServer && pack.totalBytes > 0
                  ? `Approx. ${formatBytes(pack.totalBytes)} (${pack.clipCount} clips)`
                  : pack.expectedClipCount > 0
                  ? `${pack.clipCount} of ${pack.expectedClipCount} clips generated (approx. 8.3 MB when complete)`
                  : 'Size unavailable until manifest loads';

              return (
                <div
                  key={voiceKey}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                    isVerified
                      ? 'border-emerald-500/45 bg-emerald-500/8'
                      : 'border-[var(--border)] bg-[var(--surface-hover)]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-[var(--text)]">{label}</span>
                      {isVerified && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          <Check className="w-3 h-3 stroke-[3]" />
                          Available offline
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--muted)] leading-snug">
                      {isVerified
                        ? `Verified complete pack saved on this device (${formatBytes(pack.totalBytes)}).`
                        : estTotalLabel}
                    </p>
                  </div>

                  {isDownloading && (
                    <div className="space-y-1.5">
                      <div className="w-full h-2 rounded-full bg-[var(--border)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--primary)] transition-all duration-200"
                          style={{ width: `${Math.max(4, pack.progress)}%` }}
                        />
                      </div>
                      <p className="text-[11px] font-semibold text-[var(--primary)]">
                        Downloading {pack.progress}% ({formatBytes(pack.downloadedBytes)} / {formatBytes(pack.totalBytes)})
                      </p>
                    </div>
                  )}

                  {!isDownloading && pack.status === 'error' && pack.error && (
                    <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 leading-snug">
                      {pack.error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    {!isVerified && (
                      <button
                        type="button"
                        disabled={isDownloading || isRemoving || !pack.completeOnServer}
                        onClick={() => void handleDownloadPack(voiceKey)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--primary)] text-white text-[11px] font-bold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {isDownloading
                            ? `Downloading ${pack.progress}%`
                            : pack.completeOnServer
                            ? 'Download Complete Pack'
                            : 'Complete pack not built yet'}
                        </span>
                      </button>
                    )}

                    {isVerified && (
                      <button
                        type="button"
                        disabled={isDownloading || isRemoving}
                        onClick={() => void handleRemovePack(voiceKey)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-[11px] font-bold hover:bg-rose-500/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isRemoving ? 'Removing...' : 'Remove'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-[var(--muted)]">
            System Default uses your device&apos;s built-in voice and needs no pack download. Whether it works offline depends on your device and operating system.
          </p>

          {packStatusMsg && (
            <p className="text-xs font-semibold text-[var(--primary)]">
              {packStatusMsg}
            </p>
          )}
        </div>

        {/* Offline Storage Status */}
        <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <div>
              <span className="text-xs font-bold text-[var(--text)]">
                {isOnline ? 'Connected (Online)' : 'Offline Mode Active'}
              </span>
              <span className="text-[11px] text-[var(--muted)] block">
                {isOnline ? 'Lessons saved for offline study' : 'Using saved lessons'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold px-2 py-1 rounded-md bg-[var(--surface-hover)] text-[var(--primary)]">
              Version 2.0
            </span>
            {!confirmingClearCache ? (
              <button
                type="button"
                onClick={() => {
                  setAppStatusMessage(null);
                  setConfirmingClearCache(true);
                }}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--surface-hover)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-amber-500" />
                <span>Clear offline files</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleClearAppCache()}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer"
                >
                  Clear Files
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingClearCache(false)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--surface-hover)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
          {confirmingClearCache && (
            <p className="w-full text-xs font-semibold text-amber-700 dark:text-amber-300 pt-1">
              Clear saved offline app files? Your progress, scores and downloaded voice packs stay saved.
            </p>
          )}
          {appStatusMessage && (
            <p className="w-full text-xs font-bold text-[var(--primary)] pt-1">
              {appStatusMessage}
            </p>
          )}
        </div>
      </section>

      {/* 3. Learning & Accessibility Preferences */}
      <section className="pt-8 border-t border-[var(--border)] space-y-6">
        <div>
          <h2 className="text-lg font-black text-[var(--text)] flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-[var(--primary)]" />
            <span>Learning &amp; Accessibility Preferences</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            Change the grid, formulas and animations to make studying more comfortable.
          </p>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-[var(--text)]">Clearer grid lines</h4>
              <p className="text-[11px] text-[var(--muted)]">Makes the graph lines easier to see.</p>
            </div>
            <button
              type="button"
              onClick={handleToggleHighContrast}
              aria-pressed={highContrastGrid}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                highContrastGrid ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'
              }`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                highContrastGrid ? 'left-6' : 'left-1'
              }`} />
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-[var(--text)]">Fewer animations</h4>
              <p className="text-[11px] text-[var(--muted)]">Reduces movement on the screen.</p>
            </div>
            <button
              type="button"
              onClick={handleToggleReducedMotion}
              aria-pressed={reducedMotion}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                reducedMotion ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'
              }`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                reducedMotion ? 'left-6' : 'left-1'
              }`} />
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-[var(--text)]">Larger formulas</h4>
              <p className="text-[11px] text-[var(--muted)]">Makes formulas and vectors easier to read.</p>
            </div>
            <button
              type="button"
              onClick={handleToggleLargeMath}
              aria-pressed={largeMath}
              aria-label="Toggle large mathematical formulas"
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${largeMath ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'}`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${largeMath ? 'left-6' : 'left-1'}`} />
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-[var(--text)]">Celebration sounds</h4>
              <p className="text-[11px] text-[var(--muted)]">Play a short upbeat sound when you get an answer right.</p>
            </div>
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              aria-pressed={soundEnabled}
              aria-label="Toggle celebration sounds"
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${soundEnabled ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'}`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${soundEnabled ? 'left-6' : 'left-1'}`} />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Transfer & Back Up Progress */}
      <section className="pt-8 border-t border-[var(--border)] space-y-6">
        <div>
          <h2 className="text-lg font-black text-[var(--text)] flex items-center space-x-2">
            <HardDrive className="w-5 h-5 text-[var(--primary)]" />
            <span>Data &amp; Cross-Device Progress Transfer</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            Move your completed lessons, scores and bookmarks to another phone, tablet or laptop with one tap.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCopySyncCode}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-bold text-xs bg-[var(--primary)] text-white shadow-md hover:opacity-95 transition-all cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            <span>Copy Sync Code</span>
          </button>

          <button
            type="button"
            onClick={handleExportFile}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-bold text-xs bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-hover)] text-[var(--text)] transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-[var(--primary)]" />
            <span>Download Backup (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-bold text-xs bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-hover)] text-[var(--text)] transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4 text-emerald-600" />
            <span>Upload Backup File</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json,text/plain"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              setResetStatus(null);
              setConfirmingResetProgress(true);
            }}
            disabled={confirmingResetProgress}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-bold text-xs bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-md transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset All Progress</span>
          </button>
        </div>

        {confirmingResetProgress && (
          <div
            role="alertdialog"
            aria-label="Confirm reset all progress"
            className="p-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-xs font-semibold text-rose-800 dark:text-rose-200">
              Reset all syllabus progress, quiz scores, bookmarks, and review items? This cannot be undone.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleConfirmResetProgress}
                className="px-3.5 py-2 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer"
              >
                Yes, Reset Everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmingResetProgress(false)}
                className="px-3.5 py-2 rounded-xl font-bold text-xs bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-hover)] text-[var(--text)] transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {copyStatus && (
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {copyStatus}
          </p>
        )}

        {resetStatus && (
          <p role="status" className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {resetStatus}
          </p>
        )}

        <div className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-3">
          <h4 className="text-xs font-bold text-[var(--text)]">Restore From Sync Code or JSON</h4>
          <p className="text-[11px] text-[var(--muted)]">
            On your second device, paste the copied sync code (starting with <code className="font-mono font-bold">CSEC1:</code>) or a backup JSON file below.
          </p>
          <textarea
            value={importInput}
            onChange={e => setImportInput(e.target.value)}
            placeholder="Paste sync code (CSEC1:...) or JSON backup here..."
            className="w-full h-24 p-3 rounded-2xl text-xs border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] font-mono outline-none"
          />
          <button
            type="button"
            onClick={handleImportText}
            disabled={!importInput.trim()}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs bg-[var(--surface-hover)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>Restore Progress</span>
          </button>
          {importStatus && (
            <p className={`text-xs font-semibold mt-2 ${importStatus.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {importStatus.msg}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
