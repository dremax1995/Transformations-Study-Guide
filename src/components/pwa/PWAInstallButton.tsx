/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Laptop,
  MoreVertical,
  PlusSquare,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

type PlatformTab = 'ios' | 'android' | 'desktop' | 'safari-firefox';

interface PWAInstallButtonProps {
  /** When true, always renders an install button (or "Installed" status) with cross-platform instructions fallback. */
  alwaysShowInSettings?: boolean;
}

export const CrossPlatformInstallInstructions: React.FC<{
  defaultTab?: PlatformTab;
}> = ({ defaultTab }) => {
  const { isIOS } = usePWAInstall();
  const initialTab: PlatformTab = defaultTab ?? (isIOS ? 'ios' : 'android');
  const [tab, setTab] = useState<PlatformTab>(initialTab);

  const tabs: { id: PlatformTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'ios', label: 'iPhone / iPad', icon: Smartphone },
    { id: 'android', label: 'Android', icon: Smartphone },
    { id: 'desktop', label: 'Chrome / Edge', icon: Laptop },
    { id: 'safari-firefox', label: 'Mac Safari / Firefox', icon: Laptop },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Install instructions by device">
        {tabs.map(t => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                  : 'border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)] hover:border-[var(--primary)]/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)]/70 p-4 text-xs leading-relaxed text-[var(--text)] space-y-2.5">
        {tab === 'ios' && (
          <ol className="space-y-2">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">1</span>
              <span>Open this study guide in <strong>Safari</strong> (iPhone or iPad).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">2</span>
              <span>Tap the <strong>Share <Share2 className="w-3.5 h-3.5 inline text-[var(--primary)]" /></strong> button in the browser bar.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">3</span>
              <span>Scroll down, tap <strong>Add to Home Screen <PlusSquare className="w-3.5 h-3.5 inline text-[var(--primary)]" /></strong>, then tap <strong>Add</strong>.</span>
            </li>
          </ol>
        )}

        {tab === 'android' && (
          <ol className="space-y-2">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">1</span>
              <span>Open this study guide in <strong>Chrome</strong> or <strong>Samsung Internet</strong>.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">2</span>
              <span>Tap the menu button <strong><MoreVertical className="w-3.5 h-3.5 inline text-[var(--primary)]" /></strong> (top right on Chrome, bottom right on Samsung Internet).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">3</span>
              <span>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong> and confirm.</span>
            </li>
          </ol>
        )}

        {tab === 'desktop' && (
          <ol className="space-y-2">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">1</span>
              <span>Open this study guide in <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong> on Windows, Mac, or Chromebook.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">2</span>
              <span>Click the <strong>Install icon <Download className="w-3.5 h-3.5 inline text-[var(--primary)]" /></strong> on the right side of the address bar.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">3</span>
              <span>Click <strong>Install</strong> to add it as a desktop app window you can launch anytime.</span>
            </li>
          </ol>
        )}

        {tab === 'safari-firefox' && (
          <ul className="space-y-2">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">•</span>
              <span><strong>Mac Safari (macOS Sonoma+):</strong> Click <strong>File</strong> in the top menu bar, then choose <strong>Add to Dock</strong>.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">•</span>
              <span><strong>Firefox (Android):</strong> Tap the menu button <strong><MoreVertical className="w-3.5 h-3.5 inline text-[var(--primary)]" /></strong> and tap <strong>Install</strong>.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">•</span>
              <span><strong>Firefox (Desktop):</strong> Bookmark this page for quick access, or open it in Chrome/Edge to install it as a standalone app.</span>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  alwaysShowInSettings = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // If already installed, show crisp badge in Settings or hide in header
  if (isInstalled) {
    if (!alwaysShowInSettings) return null;
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold shrink-0">
        <CheckCircle2 className="w-4 h-4" />
        <span>Installed</span>
      </span>
    );
  }

  // Chromium / Android / Desktop native one-tap install
  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] hover:opacity-90 text-white text-xs font-bold shadow-md shadow-[var(--primary)]/20 transition-all cursor-pointer shrink-0"
        title="Install CSEC Transformations Study Guide as an app"
      >
        <Download className="w-3.5 h-3.5 text-white shrink-0" />
        <span className="whitespace-nowrap">Install App</span>
      </button>
    );
  }

  // iOS Safari OR Settings fallback when direct install prompt isn't supported
  if (isIOS || alwaysShowInSettings) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[var(--primary)] hover:opacity-90 text-white text-xs font-bold shadow-sm transition-all cursor-pointer shrink-0"
          title="Install instructions for your device"
        >
          {isIOS ? (
            <Smartphone className="w-3.5 h-3.5 text-white shrink-0" />
          ) : (
            <Download className="w-3.5 h-3.5 text-white shrink-0" />
          )}
          <span className="whitespace-nowrap">{isIOS ? 'Add to Home' : 'Install App'}</span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="w-full max-w-md rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-2xl relative text-[var(--text)] space-y-4">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center space-x-3 pr-8">
                <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[var(--text)]">Install Study Guide</h3>
                  <p className="text-xs text-[var(--muted)]">
                    Direct install is not available in this browser view. Follow the steps for your device:
                  </p>
                </div>
              </div>

              <CrossPlatformInstallInstructions />

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shadow-md hover:opacity-95 transition-all cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
