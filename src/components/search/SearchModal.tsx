/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ChevronRight, BookOpen } from 'lucide-react';
import { navigationGroups } from '../../data/navigation';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

interface SearchResult {
  title: string;
  category: string;
  path: string;
  description?: string;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Build searchable index
  const results: SearchResult[] = [];
  const q = query.toLowerCase().trim();

  navigationGroups.forEach(group => {
    group.items.forEach(item => {
      if (!q || item.title.toLowerCase().includes(q)) {
        results.push({
          title: item.title,
          category: group.groupTitle,
          path: item.path,
        });
      }
      if (item.subtopics) {
        item.subtopics.forEach(sub => {
          if (!q || sub.title.toLowerCase().includes(q) || sub.description.toLowerCase().includes(q)) {
            results.push({
              title: sub.title,
              category: `${item.title}`,
              path: sub.path,
              description: sub.description,
            });
          }
        });
      }
    });
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 backdrop-blur-xs" onClick={onClose}>
      <div 
        className="w-full max-w-2xl rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl overflow-hidden text-[var(--text)]"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-[var(--border)] flex items-center space-x-3">
          <Search className="w-5 h-5 text-[var(--primary)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search topics, vectors, mirror lines, scale factors, rotation angles..."
            className="w-full bg-transparent text-sm sm:text-base outline-none text-[var(--text)] placeholder-[var(--muted)]"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-[var(--muted)] hover:text-[var(--text)]">
              <X className="w-4 h-4" />
            </button>
          )}
          <button onClick={onClose} className="px-2 py-1 rounded-lg text-xs bg-[var(--surface-hover)] font-bold text-[var(--muted)]">
            ESC
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-[var(--border)]">
          {results.length > 0 ? (
            results.slice(0, 10).map((r, idx) => (
              <div
                key={idx}
                onClick={() => { onNavigate(r.path); onClose(); }}
                className="p-3 rounded-2xl hover:bg-[var(--surface-hover)] cursor-pointer transition-colors flex items-center justify-between group"
              >
                <div className="space-y-0.5 pr-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[var(--primary)] px-2 py-0.5 rounded-md bg-[var(--primary)]/10">
                      {r.category}
                    </span>
                    <span className="font-bold text-sm text-[var(--text)]">{r.title}</span>
                  </div>
                  {r.description && (
                    <p className="text-xs text-[var(--muted)] line-clamp-1">{r.description}</p>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary)] group-hover:translate-x-1 transition-all shrink-0" />
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-sm text-[var(--muted)]">
              No matching topics found for "{query}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
