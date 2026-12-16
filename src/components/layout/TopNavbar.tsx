/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Menu, Search, Sun, Moon, Palette, Settings, Wifi, WifiOff, Sparkles, CheckCircle2
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { themes, ThemeId } from '../../themes/themeConfig';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface TopNavbarProps {
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
  onNavigate: (path: string) => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ onToggleSidebar, onOpenSearch, onNavigate }) => {
  const { themeId, setThemeId, colorMode, toggleColorMode } = useTheme();
  const { overallProgressPercentage } = useProgress();
  const [showPalette, setShowPalette] = useState(false);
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
    <header className="sticky top-0 z-30 h-16 sm:h-[68px] bg-[var(--surface)] border-b border-[var(--border)] shadow-xs flex items-center justify-between px-4 sm:px-6 transition-colors duration-200">
      {/* Left: Hamburger & Brand */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 sm:p-2.5 rounded-xl hover:bg-[var(--surface-hover)] text-[var(--text)] transition-colors border border-[var(--border)]"
          aria-label="Toggle Sidebar"
          title="Toggle Navigation Sidebar"
        >
          <Menu className="w-5 h-5 text-[var(--primary)]" />
        </button>

        <div 
          onClick={() => onNavigate('/')}
          className="flex items-center space-x-2.5 cursor-pointer select-none group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center text-white font-black shadow-md shadow-[var(--primary)]/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-black text-sm sm:text-base tracking-tight text-[var(--text)] leading-tight">
                CSEC Transformations Studio
              </span>
              <span className="hidden lg:inline text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--primary)]/10 text-[var(--primary)]">
                CSEC Mathematics 2027
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[var(--muted)] hidden sm:block">
              Interactive Study Guide & Laboratory
            </span>
          </div>
        </div>
      </div>

      {/* Right: Search, Status, Appearance, Progress & Settings */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Search button */}
        <button
          onClick={onOpenSearch}
          className="flex items-center space-x-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] text-xs font-semibold transition-all border border-[var(--border)]"
          title="Search Topics (Ctrl + K)"
        >
          <Search className="w-4 h-4 text-[var(--primary)]" />
          <span className="hidden md:inline">Search...</span>
          <kbd className="hidden lg:inline text-[9px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--muted)] font-mono border border-[var(--border)]">
            ⌘K
          </kbd>
        </button>

        {/* PWA In-App Install Button */}
        <PWAInstallButton />

        {/* Online / Offline Status Indicator */}
        <div 
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--surface-hover)] border border-[var(--border)] text-xs font-medium"
          title={isOnline ? "Online: PWA cached for offline use" : "Offline Mode: Full access available"}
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
        <div 
          onClick={() => onNavigate('/progress')}
          className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/20 cursor-pointer hover:bg-[var(--primary)]/20 transition-colors"
          title="View Student Progress"
        >
          <div className="w-2 h-2 rounded-full bg-[var(--primary)]" />
          <span className="text-xs font-bold text-[var(--primary)]">
            {overallProgressPercentage}% Complete
          </span>
        </div>

        {/* Theme Palette Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowPalette(!showPalette)}
            className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--border)] text-[var(--text)] transition-colors border border-[var(--border)]"
            title="Choose Theme Colour"
          >
            <Palette className="w-4 h-4 text-[var(--primary)]" />
          </button>

          {showPalette && (
            <div className="absolute right-0 mt-3 w-56 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl p-2 z-50 backdrop-blur-2xl">
              <div className="px-3 py-2 text-[10px] font-black text-[var(--muted)] uppercase tracking-wider border-b border-[var(--border)]">
                Colour Theme
              </div>
              <div className="space-y-1 pt-1">
                {(Object.keys(themes) as ThemeId[]).map(id => {
                  const t = themes[id];
                  const isSelected = themeId === id;
                  return (
                    <button
                      key={id}
                      onClick={() => { setThemeId(id); setShowPalette(false); }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center justify-between hover:bg-[var(--surface-hover)] transition-colors ${
                        isSelected ? 'font-black text-[var(--primary)] bg-[var(--primary)]/10' : 'text-[var(--text)]'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <span className="w-3.5 h-3.5 rounded-full shadow-md shrink-0" style={{ backgroundColor: t.primary }} />
                        <span className="truncate">{t.name}</span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary)]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Light / Dark Mode Toggle */}
        <button
          onClick={toggleColorMode}
          className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--border)] text-[var(--text)] transition-colors border border-[var(--border)]"
          title="Toggle Light/Dark Mode"
        >
          {colorMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>

        {/* Settings Button */}
        <button
          onClick={() => onNavigate('/settings')}
          className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--border)] text-[var(--text)] transition-colors border border-[var(--border)]"
          title="Settings & Preferences"
        >
          <Settings className="w-4 h-4 text-[var(--muted)] hover:text-[var(--text)]" />
        </button>
      </div>
    </header>
  );
};
