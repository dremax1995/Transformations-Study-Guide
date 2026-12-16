/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Share2, X, Smartphone, PlusSquare } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already installed, hide prompt button
  if (isInstalled) {
    return null;
  }

  // Chromium / Android / Desktop flow
  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="flex items-center space-x-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] hover:opacity-90 text-white text-xs font-bold shadow-md shadow-[var(--primary)]/20 transition-all cursor-pointer"
        title="Install CSEC Transformations Studio as an app"
      >
        <Download className="w-3.5 h-3.5 text-white" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  // iOS Safari flow
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--border)] text-[var(--text)] border border-[var(--border)] text-xs font-semibold transition-all cursor-pointer"
          title="Install on iOS Safari"
        >
          <Smartphone className="w-3.5 h-3.5 text-[var(--primary)]" />
          <span className="hidden sm:inline">Add to Home</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-2xl relative text-[var(--text)]">
              <button
                onClick={() => setShowIOSGuide(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--muted)]"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[var(--text)]">Install on iPhone / iPad</h3>
                  <p className="text-xs text-[var(--muted)]">Study offline anytime</p>
                </div>
              </div>
              <div className="space-y-3 text-xs leading-relaxed text-[var(--muted)] border-t border-[var(--border)] pt-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-[var(--surface-hover)] flex items-center justify-center font-bold text-[var(--primary)] shrink-0">
                    1
                  </div>
                  <div>
                    Tap the <strong className="text-[var(--text)]">Share <Share2 className="w-3.5 h-3.5 inline text-[var(--primary)]" /></strong> icon in the Safari toolbar at the bottom of your screen.
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-[var(--surface-hover)] flex items-center justify-center font-bold text-[var(--primary)] shrink-0">
                    2
                  </div>
                  <div>
                    Scroll down and tap <strong className="text-[var(--text)]">Add to Home Screen <PlusSquare className="w-3.5 h-3.5 inline text-[var(--primary)]" /></strong>.
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-[var(--surface-hover)] flex items-center justify-center font-bold text-[var(--primary)] shrink-0">
                    3
                  </div>
                  <div>
                    Tap <strong className="text-[var(--text)]">Add</strong> in the top right corner to launch directly from your home screen.
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shadow-md hover:opacity-95 transition-all"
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
