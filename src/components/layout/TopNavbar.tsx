/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Menu, Search, Settings, Sparkles
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface TopNavbarProps {
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
  onNavigate: (path: string) => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ onToggleSidebar, onOpenSearch, onNavigate }) => {
  const { overallProgressPercentage } = useProgress();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 sm:h-[68px] bg-[var(--surface)] border-b border-[var(--border)] shadow-xs flex items-center justify-between px-2.5 sm:px-4 lg:px-6 transition-colors duration-200">
      {/* Left: Hamburger & Brand */}
      <div className="flex min-w-0 flex-1 items-center space-x-2 sm:space-x-4">
        <button
          onClick={onToggleSidebar}
          className="shrink-0 p-2 sm:p-2.5 rounded-xl hover:bg-[var(--surface-hover)] text-[var(--text)] transition-colors border border-[var(--border)]"
          aria-label="Open or close navigation"
          title="Open or close navigation"
        >
          <Menu className="w-5 h-5 text-[var(--primary)]" />
        </button>

        <div 
          onClick={() => onNavigate('/')}
          className="flex min-w-0 items-center space-x-2.5 cursor-pointer select-none group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center text-white font-black shadow-md shadow-[var(--primary)]/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-black text-sm sm:text-base tracking-tight text-[var(--text)] leading-tight">
                <span className="sm:hidden">Transformations</span>
                <span className="hidden sm:inline">CSEC Transformations Studio</span>
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[var(--muted)] hidden sm:block">
              Interactive Study Guide & Laboratory
            </span>
          </div>
        </div>
      </div>

      {/* Right: Search, progress and Settings */}
      <div className="flex shrink-0 items-center space-x-1.5 sm:space-x-3">
        {/* Search button */}
        <button
          onClick={onOpenSearch}
          className="flex items-center space-x-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] text-xs font-semibold transition-all border border-[var(--border)]"
          title="Search lessons and tools (Ctrl + K)"
        >
          <Search className="w-4 h-4 text-[var(--primary)]" />
          <span className="hidden md:inline">Search...</span>
          <kbd className="hidden lg:inline text-[9px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--muted)] font-mono border border-[var(--border)]">
            ⌘K
          </kbd>
        </button>

        {/* PWA In-App Install Button */}
        <div className="hidden sm:block">
          <PWAInstallButton />
        </div>

        {/* Online / Offline Status Indicator */}
        <div 
          className="hidden md:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] text-xs font-medium"
          title={isOnline ? "Online: lessons are saved for offline study" : "Offline: saved lessons are available"}
        >
          {isOnline ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="hidden xl:inline text-[11px] text-[var(--muted)]">Online</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="hidden xl:inline text-[11px] text-amber-600 font-bold">Offline</span>
            </>
          )}
        </div>

        {/* Progress Pill */}
        <button
          type="button"
          onClick={() => onNavigate('/progress')}
          className="hidden sm:flex items-center gap-2.5 rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/10 px-3 py-1.5 transition-colors hover:bg-[var(--primary)]/20"
          title="View my progress"
          aria-label={`My progress: ${overallProgressPercentage}% complete`}
        >
          <span aria-hidden="true" className="text-base">🏆</span>
          <span className="text-xs font-bold text-[var(--primary)]">{overallProgressPercentage}%</span>
          <span aria-hidden="true" className="text-sm">🏁</span>
          <span role="progressbar" aria-label="Overall lesson progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overallProgressPercentage} className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--surface)]">
            <span className="block h-full rounded-full bg-[var(--primary)] transition-all" style={{ width: `${overallProgressPercentage}%` }} />
          </span>
        </button>

        {/* Settings Button */}
        <button
          onClick={() => onNavigate('/settings')}
          className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--border)] text-[var(--text)] transition-colors border border-[var(--border)]"
          title="Settings & Preferences" aria-label="Open settings"
        >
          <Settings className="w-4 h-4 text-[var(--muted)] hover:text-[var(--text)]" />
        </button>
      </div>
    </header>
  );
};
