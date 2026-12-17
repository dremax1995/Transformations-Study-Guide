/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Home, BarChart2, Compass, Move, FlipHorizontal, RotateCw, Maximize, 
  Layers, Cpu, Search, FileText, Eye, Zap, Table, Award, AlertCircle, 
  Bookmark, Settings, Palette, ChevronDown, ChevronRight, CheckCircle2, 
  BookOpen, ChevronLeft
} from 'lucide-react';
import { navigationGroups } from '../../data/navigation';
import { useProgress } from '../../context/ProgressContext';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isOpen: boolean; // Mobile drawer open
  onClose: () => void;
  isCollapsed: boolean; // Desktop collapsed state (~72px vs 260px)
  onToggleCollapse: () => void;
  onOpenSearch?: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  Home,
  BarChart2,
  Compass,
  Move,
  FlipHorizontal,
  RotateCw,
  Maximize,
  Layers,
  Cpu,
  Search,
  FileText,
  Eye,
  Zap,
  Table,
  Award,
  AlertCircle,
  Bookmark,
  Settings,
  Palette,
  BookOpen,
};

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath,
  onNavigate,
  isOpen,
  onClose,
  isCollapsed,
  onToggleCollapse,
  onOpenSearch,
}) => {
  const { isLessonComplete } = useProgress();

  // Track expanded state for expandable learn topics
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({
    introduction: currentPath.startsWith('/intro'),
    translations: currentPath.startsWith('/translations'),
    reflections: currentPath.startsWith('/reflections'),
    rotations: currentPath.startsWith('/rotations'),
    enlargements: currentPath.startsWith('/enlargements'),
  });

  const toggleTopic = (id: string) => {
    setExpandedTopics(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={onClose} 
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-40 lg:top-[68px] flex flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-all duration-300 ease-in-out select-none
        ${isOpen ? 'translate-x-0 w-[270px]' : '-translate-x-full lg:translate-x-0'}
        ${isCollapsed ? 'lg:w-[72px]' : 'lg:w-[260px]'}
      `}>
        {/* Mobile Header (Only visible on mobile screen) */}
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between lg:hidden">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center text-white font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm text-[var(--text)]">Navigation</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--muted)] hover:bg-[var(--surface-hover)]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-hidden">
          {navigationGroups.map(group => (
            <div key={group.id} className="space-y-1">
              {/* Group Header Label */}
              {!isCollapsed ? (
                <div className="px-3 text-[10px] font-black uppercase tracking-wider text-[var(--muted)] mb-1">
                  {group.groupTitle}
                </div>
              ) : (
                <div className="w-full flex justify-center py-1">
                  <div className="w-6 h-0.5 bg-[var(--border)] rounded-full" />
                </div>
              )}

              {/* Group Items */}
              {group.items.map(item => {
                const Icon = iconMap[item.iconName] || BookOpen;
                const hasSub = item.subtopics && item.subtopics.length > 0;
                const isExpanded = expandedTopics[item.id];
                const isActive = currentPath === item.path || (hasSub && currentPath.startsWith(item.path));

                return (
                  <div key={item.id} className="space-y-0.5">
                    {/* Main Nav Item */}
                    <div
                      onClick={() => {
                        if (item.id === 'search' && onOpenSearch) {
                          onOpenSearch();
                          onClose();
                        } else if (hasSub) {
                          toggleTopic(item.id);
                        } else {
                          onNavigate(item.path);
                          onClose();
                        }
                      }}
                      className={`
                        flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all relative group
                        ${isActive && !hasSub 
                          ? 'bg-[var(--primary)]/15 text-[var(--primary)] font-bold' 
                          : 'text-[var(--text)] hover:bg-[var(--surface-hover)]'}
                      `}
                      title={isCollapsed ? item.title : undefined}
                    >
                      <div className={`flex items-center ${isCollapsed ? 'justify-center w-full' : 'space-x-3'}`}>
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[var(--primary)]' : 'text-[var(--muted)] group-hover:text-[var(--text)]'}`} />
                        {!isCollapsed && (
                          <span className="truncate">{item.title}</span>
                        )}
                      </div>

                      {!isCollapsed && hasSub && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleTopic(item.id); }}
                          className="p-1 rounded-md text-[var(--muted)] hover:bg-[var(--surface-hover)]"
                        >
                          {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                      )}

                      {/* Tooltip on Collapsed Desktop view */}
                      {isCollapsed && (
                        <div className="hidden lg:group-hover:block absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-[var(--surface)] text-[var(--text)] text-xs font-bold shadow-xl border border-[var(--border)] whitespace-nowrap z-50">
                          {item.title}
                        </div>
                      )}
                    </div>

                    {/* Subtopics (Visible when expanded) */}
                    {!isCollapsed && hasSub && isExpanded && item.subtopics && (
                      <div className="ml-4 pl-3 border-l-2 border-[var(--border)] space-y-1 my-1">
                        {item.subtopics.map(sub => {
                          const isSubActive = currentPath === sub.path;
                          const completed = isLessonComplete(sub.id);

                          return (
                            <div
                              key={sub.id}
                              onClick={() => { onNavigate(sub.path); onClose(); }}
                              className={`
                                flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all
                                ${isSubActive 
                                  ? 'bg-[var(--primary)] text-white font-bold shadow-xs' 
                                  : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'}
                              `}
                            >
                              <span className="truncate pr-1.5">{sub.title}</span>
                              {completed && (
                                <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isSubActive ? 'text-white' : 'text-emerald-500'}`} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer Collapse Toggle Button (Desktop only) */}
        <div className="hidden lg:flex p-3 border-t border-[var(--border)] items-center justify-center">
          <button
            onClick={onToggleCollapse}
            className="w-full py-2 px-3 rounded-xl hover:bg-[var(--surface-hover)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] flex items-center justify-center space-x-2 transition-colors border border-[var(--border)]"
            title={isCollapsed ? "Expand Sidebar (260px)" : "Collapse Sidebar (72px)"}
          >
            <ChevronLeft className={`w-4 h-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} />
            {!isCollapsed && <span>Collapse Sidebar</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
