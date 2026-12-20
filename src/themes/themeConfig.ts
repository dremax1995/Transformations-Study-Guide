/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ThemeId = 'ocean' | 'emerald' | 'violet' | 'amber' | 'pink';
export type ColorMode = 'light' | 'dark';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  primary: string;
  secondary: string;
  accent: string;
}

export const themes: Record<ThemeId, ThemeDefinition> = {
  ocean: {
    id: 'ocean',
    name: 'Ocean Blue',
    description: 'Calm · Professional · Academic',
    primary: '#2563EB',
    secondary: '#0EA5E9',
    accent: '#14B8A6',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Green',
    description: 'Fresh · Balanced · Focused',
    primary: '#047857',
    secondary: '#16A34A',
    accent: '#0D9488',
  },
  violet: {
    id: 'violet',
    name: 'Royal Violet',
    description: 'Modern · Creative · Distinctive',
    primary: '#6D28D9',
    secondary: '#9333EA',
    accent: '#C026D3',
  },
  amber: {
    id: 'amber',
    name: 'Sunset Amber',
    description: 'Warm · Energetic · Inviting',
    primary: '#B45309',
    secondary: '#EA580C',
    accent: '#CA8A04',
  },
  pink: {
    id: 'pink',
    name: 'Blossom Pink',
    description: 'Bright · Encouraging · Clear',
    primary: '#BE185D',
    secondary: '#EC4899',
    accent: '#F43F5E',
  },
};
