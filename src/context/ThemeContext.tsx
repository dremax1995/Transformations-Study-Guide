/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ColorMode, ThemeId } from '../themes/themeConfig';

export type DisplayPreference = 'light' | 'dark' | 'system';

interface ThemeContextType {
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  colorMode: ColorMode;
  displayPreference: DisplayPreference;
  setDisplayPreference: (pref: DisplayPreference) => void;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => {
    return (localStorage.getItem('csec_theme_id') as ThemeId) || 'ocean';
  });

  const [displayPreference, setDisplayPreferenceState] = useState<DisplayPreference>(() => {
    return (localStorage.getItem('csec_display_pref') as DisplayPreference) || 'light';
  });

  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Listen to system dark mode changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemIsDark(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Compute active colorMode based on preference
  const colorMode: ColorMode = displayPreference === 'system' ? (systemIsDark ? 'dark' : 'light') : displayPreference;

  useEffect(() => {
    localStorage.setItem('csec_theme_id', themeId);
    document.documentElement.setAttribute('data-theme', themeId);
  }, [themeId]);

  useEffect(() => {
    localStorage.setItem('csec_display_pref', displayPreference);
    localStorage.setItem('csec_color_mode', colorMode);
    document.documentElement.setAttribute('data-mode', colorMode);
    if (colorMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [displayPreference, colorMode]);

  const setThemeId = (id: ThemeId) => setThemeIdState(id);
  const setDisplayPreference = (pref: DisplayPreference) => setDisplayPreferenceState(pref);
  const setColorMode = (mode: ColorMode) => setDisplayPreferenceState(mode);
  const toggleColorMode = () => {
    setDisplayPreferenceState(prev => {
      const currentEffective = prev === 'system' ? (systemIsDark ? 'dark' : 'light') : prev;
      return currentEffective === 'light' ? 'dark' : 'light';
    });
  };

  return (
    <ThemeContext.Provider value={{
      themeId,
      setThemeId,
      colorMode,
      displayPreference,
      setDisplayPreference,
      setColorMode,
      toggleColorMode
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
