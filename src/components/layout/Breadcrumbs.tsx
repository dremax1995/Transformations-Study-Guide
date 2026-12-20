/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { navigationGroups } from '../../data/navigation';

interface BreadcrumbsProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ currentPath, onNavigate }) => {
  if (currentPath === '/') return null;

  let sectionTitle = '';
  let subTitle = '';
  let sectionPath = '/';

  for (const group of navigationGroups) {
    for (const item of group.items) {
      if (item.path === currentPath) {
        sectionTitle = item.title;
        sectionPath = item.path;
        break;
      }
      if (item.subtopics) {
        const foundSub = item.subtopics.find(sub => sub.path === currentPath);
        if (foundSub) {
          sectionTitle = item.title;
          sectionPath = item.path;
          subTitle = foundSub.title;
          break;
        }
      }
    }
    if (sectionTitle) break;
  }

  // Fallback if not found
  if (!sectionTitle) {
    if (currentPath === '/progress') sectionTitle = 'My Progress';
    else if (currentPath === '/mistakes') sectionTitle = 'My Mistakes';
    else if (currentPath === '/saved') sectionTitle = 'Saved Questions';
    else sectionTitle = 'Transformations Studio';
  }

  return (
    <nav className="flex items-center space-x-2 text-xs text-[var(--muted)] mb-6 font-medium select-none overflow-x-auto scrollbar-hidden py-1">
      <button 
        onClick={() => onNavigate('/')} 
        className="flex items-center space-x-1 hover:text-[var(--primary)] transition-colors shrink-0"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Home</span>
      </button>
      <ChevronRight className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" />
      {subTitle ? (
        <>
          <button 
            onClick={() => onNavigate(sectionPath)} 
            className="hover:text-[var(--primary)] transition-colors shrink-0"
          >
            {sectionTitle}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" />
          <span className="text-[var(--text)] font-bold truncate">{subTitle}</span>
        </>
      ) : (
        <span className="text-[var(--text)] font-bold truncate">{sectionTitle}</span>
      )}
    </nav>
  );
};
