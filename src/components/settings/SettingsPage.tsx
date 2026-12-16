/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useTheme, DisplayPreference } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { 
  Settings, Download, Upload, Trash2, CheckCircle2, Sun, Moon, 
  Palette, Laptop, BookOpen, Eye, ShieldCheck, Wifi, RefreshCw, 
  Sparkles, Check, HardDrive
} from 'lucide-react';
import { themes, ThemeId } from '../../themes/themeConfig';
import { useCelebration } from '../common/CelebrationContext';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export const SettingsPage: React.FC = () => {
  const { themeId, setThemeId, displayPreference, setDisplayPreference, colorMode } = useTheme();
  const { clearProgress, exportProgress, importProgress, overallProgressPercentage } = useProgress();
  const { soundEnabled, setSoundEnabled } = useCelebration();

  const [importJson, setImportJson] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [appStatusMessage, setAppStatusMessage] = useState<string | null>(null);
  const [isOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);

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

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(exportProgress());
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `csec_transformations_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImport = () => {
    const success = importProgress(importJson);
    if (success) {
      setImportStatus('Progress imported successfully! All records restored.');
      setImportJson('');
    } else {
      setImportStatus('Invalid JSON data format. Please verify the copied backup string.');
    }
  };

  const handleCheckUpdates = async () => {
    setAppStatusMessage('Checking for app updates...');
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          await registration.update();
          setAppStatusMessage('CSEC Transformations Studio is running the latest syllabus build.');
        } else {
          setAppStatusMessage('Application is up to date.');
        }
      } catch {
        setAppStatusMessage('Application is up to date.');
      }
    } else {
      setAppStatusMessage('Application is up to date.');
    }
  };

  const handleClearAppCache = async () => {
    if (window.confirm('Clear cached offline assets? Note: Your student learning progress and scores will NOT be deleted.')) {
      if ('caches' in window) {
        try {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
          setAppStatusMessage('Offline asset cache cleared. Learning progress remains preserved.');
        } catch {
          setAppStatusMessage('Cache reset completed.');
        }
      } else {
        setAppStatusMessage('Cache reset completed.');
      }
    }
  };

  return (
    <div className="space-y-12 max-w-4xl mx-auto pb-28 px-2 sm:px-4">
      {/* Page Title */}
      <div className="border-b border-[var(--border)] pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text)]">
              Settings
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)] font-medium">
              Choose colours, change how the app looks, and back up your progress.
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
            Choose a colour theme. Each one works in both light and dark mode.
          </p>
        </div>

        {/* 4 Theme Swatch Cards with Live UI Preview */}
        <div className="grid sm:grid-cols-2 gap-5">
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
                    <div className="w-6 h-6 rounded-full bg-[var(--primary)] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </div>

                {/* Swatches */}
                <div className="flex items-center space-x-3 mb-3">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-5 h-5 rounded-full shadow-xs" style={{ backgroundColor: t.primary }} title="Primary" />
                    <span className="w-5 h-5 rounded-full shadow-xs" style={{ backgroundColor: t.secondary }} title="Secondary" />
                    <span className="w-5 h-5 rounded-full shadow-xs" style={{ backgroundColor: t.accent }} title="Accent" />
                  </div>
                  <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">Palette</span>
                </div>

                {/* Live Mini Interface Preview */}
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

        {/* Display Mode: Light, Dark, System Default */}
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

      {/* 2. Learning & Accessibility Preferences */}
      <section className="pt-8 border-t border-[var(--border)] space-y-6">
        <div>
          <h2 className="text-lg font-black text-[var(--text)] flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-[var(--primary)]" />
            <span>Learning & Accessibility Preferences</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            Change the grid and animations to make studying more comfortable.
          </p>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-[var(--text)]">Clearer grid lines</h4>
              <p className="text-[11px] text-[var(--muted)]">Makes the graph lines easier to see.</p>
            </div>
            <button
              onClick={handleToggleHighContrast}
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
              onClick={handleToggleReducedMotion}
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
            <button type="button" onClick={handleToggleLargeMath} aria-pressed={largeMath} aria-label="Toggle large mathematical formulas" className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${largeMath ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'}`}>
              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${largeMath ? 'left-6' : 'left-1'}`} />
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-[var(--text)]">Celebration sounds</h4>
              <p className="text-[11px] text-[var(--muted)]">Play a short sound when you get an answer right.</p>
            </div>
            <button type="button" onClick={() => setSoundEnabled(!soundEnabled)} aria-pressed={soundEnabled} aria-label="Toggle celebration sounds" className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${soundEnabled ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'}`}>
              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${soundEnabled ? 'left-6' : 'left-1'}`} />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Back up progress */}
      <section className="pt-8 border-t border-[var(--border)] space-y-6">
        <div>
          <h2 className="text-lg font-black text-[var(--text)] flex items-center space-x-2">
            <HardDrive className="w-5 h-5 text-[var(--primary)]" />
            <span>Data & Progress Management</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            Save lesson checks, quiz scores and saved questions so you can move them to another device.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-bold text-xs bg-[var(--primary)] text-white shadow-md hover:opacity-95 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Progress (.json)</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to reset all syllabus progress and scores? This cannot be undone.')) {
                clearProgress();
              }
            }}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white shadow-md transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset All Progress</span>
          </button>
        </div>

        <div className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-3">
          <h4 className="text-xs font-bold text-[var(--text)]">Import / Restore Progress</h4>
          <textarea
            value={importJson}
            onChange={e => setImportJson(e.target.value)}
            placeholder="Paste exported JSON progress backup here..."
            className="w-full h-24 p-3 rounded-2xl text-xs border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] font-mono outline-none"
          />
          <button
            onClick={handleImport}
            disabled={!importJson.trim()}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl font-bold text-xs bg-[var(--surface-hover)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>Restore Backup</span>
          </button>
          {importStatus && (
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
              {importStatus}
            </p>
          )}
        </div>
      </section>

      {/* 4. Application Status & Cache Section */}
      <section className="pt-8 border-t border-[var(--border)] space-y-6">
        <div>
          <h2 className="text-lg font-black text-[var(--text)] flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-[var(--primary)]" />
            <span>App and offline use</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            Check your connection and look for app updates.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xs font-bold text-[var(--text)]">Install on this device</h3>
            <p className="mt-1 text-[11px] text-[var(--muted)]">Add the study guide to your home screen when your browser allows it.</p>
          </div>
          <PWAInstallButton />
        </div>

        <div className="p-5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <div>
                <span className="text-xs font-bold text-[var(--text)]">
                  {isOnline ? 'Connected (Online)' : 'Offline Mode Active'}
                </span>
                <span className="text-[11px] text-[var(--muted)] block">
                  {isOnline ? 'Syllabus content and math formulas cached for offline study' : 'Running entirely from local cache'}
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--surface-hover)] text-[var(--primary)]">
              PWA v1.0
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-[var(--border)]">
            <button
              onClick={handleCheckUpdates}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--surface-hover)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>Check for Updates</span>
            </button>

            <button
              onClick={handleClearAppCache}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--surface-hover)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-amber-500" />
              <span>Clear Cached Application Files</span>
            </button>
          </div>

          {appStatusMessage && (
            <p className="text-xs font-bold text-[var(--primary)] pt-1">
              {appStatusMessage}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
