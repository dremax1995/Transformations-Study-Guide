/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Compass, Cpu, Award, Settings, Palette, Menu, Home, BookOpen, Sun, Moon, Sparkles
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { themes, ThemeId } from '../../themes/themeConfig';

interface CommandBarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onToggleDrawer: () => void;
}

export const CommandBar: React.FC<CommandBarProps> = ({ currentPath, onNavigate, onToggleDrawer }) => {
  const { themeId, setThemeId, colorMode, toggleColorMode } = useTheme();
  const [showPalette, setShowPalette] = useState(false);

  return (
    <div className="sticky top-4 z-40 max-w-5xl mx-auto px-4">
      <nav className="backdrop-blur-2xl bg-[var(--surface)]/90 border border-[var(--border)] rounded-3xl shadow-xl px-4 py-3 flex items-center justify-between text-[var(--text)]">
        
        {/* Left: Drawer Toggle & Brand */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onToggleDrawer}
            className="p-2.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--primary)] transition-all shadow-inner"
            title="Open Studio Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div 
            onClick={() => onNavigate('/')}
            className="flex items-center space-x-2 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-2xl bg-[var(--primary)] flex items-center justify-center text-white font-black shadow-lg shadow-[var(--primary)]/30">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="hidden sm:inline font-black text-sm tracking-tight text-[var(--text)]">
              CSEC Studio
            </span>
          </div>
        </div>

        {/* Center: Quick Command Dock */}
        <div className="hidden md:flex items-center space-x-1 bg-[var(--surface-hover)] border border-[var(--border)] rounded-2xl p-1 shadow-inner">
          <button
            onClick={() => onNavigate('/')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              currentPath === '/' ? 'bg-[var(--surface)] text-[var(--primary)] shadow-sm' : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => onNavigate('/lab')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              currentPath === '/lab' ? 'bg-[var(--surface)] text-[var(--primary)] shadow-sm' : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Studio Lab</span>
          </button>

          <button
            onClick={() => onNavigate('/assessment')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
              currentPath === '/assessment' ? 'bg-[var(--surface)] text-[var(--primary)] shadow-sm' : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Final Exam</span>
          </button>
        </div>

        {/* Right: Theme Picker, Dark Mode Toggle & Settings */}
        <div className="flex items-center space-x-2">
          {/* Quick Light/Dark Toggle */}
          <button
            onClick={toggleColorMode}
            className="p-2.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] transition-all"
            title="Toggle Light/Dark Mode"
          >
            {colorMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>

          {/* Theme Palette */}
          <div className="relative">
            <button
              onClick={() => setShowPalette(!showPalette)}
              className="p-2.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] transition-all flex items-center space-x-1.5"
              title="Select Colour Theme"
            >
              <Palette className="w-4 h-4 text-[var(--primary)]" />
            </button>

            {showPalette && (
              <div className="absolute right-0 mt-3 w-56 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl p-2 z-50 backdrop-blur-2xl">
                <div className="px-3 py-2 text-[10px] font-black text-[var(--muted)] uppercase tracking-wider border-b border-[var(--border)]">
                  Select Colour Theme
                </div>
                <div className="space-y-1 pt-1">
                  {(Object.keys(themes) as ThemeId[]).map(id => {
                    const t = themes[id];
                    return (
                      <button
                        key={id}
                        onClick={() => { setThemeId(id); setShowPalette(false); }}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center space-x-3 hover:bg-[var(--surface-hover)] transition-colors ${
                          themeId === id ? 'font-black text-[var(--primary)] bg-[var(--primary)]/10' : 'text-[var(--text)]'
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full shadow-md shrink-0" style={{ backgroundColor: t.primary }} />
                        <span className="truncate">{t.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('/settings')}
            className="p-2.5 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] transition-all"
            title="Settings & Appearance"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </nav>
    </div>
  );
};
