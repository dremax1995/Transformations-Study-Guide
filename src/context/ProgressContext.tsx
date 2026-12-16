/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from 'react';

interface ProgressContextType {
  completedLessons: string[];
  markLessonComplete: (id: string) => void;
  toggleLessonComplete: (id: string) => void;
  isLessonComplete: (id: string) => boolean;
  quizScores: Record<string, number>;
  saveQuizScore: (quizId: string, score: number) => void;
  bookmarkedQuestions: string[];
  toggleBookmark: (qId: string) => void;
  isBookmarked: (qId: string) => boolean;
  incorrectQuestions: string[];
  addIncorrectQuestion: (qId: string) => void;
  clearProgress: () => void;
  exportProgress: () => string;
  importProgress: (jsonData: string) => boolean;
  overallProgressPercentage: number;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

const STORAGE_KEY = 'csec_transformations_progress_v1';

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_lessons');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [quizScores, setQuizScores] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_scores');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [bookmarkedQuestions, setBookmarkedQuestions] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [incorrectQuestions, setIncorrectQuestions] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_incorrect');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_lessons', JSON.stringify(completedLessons));
  }, [completedLessons]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_scores', JSON.stringify(quizScores));
  }, [quizScores]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_bookmarks', JSON.stringify(bookmarkedQuestions));
  }, [bookmarkedQuestions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_incorrect', JSON.stringify(incorrectQuestions));
  }, [incorrectQuestions]);

  const markLessonComplete = (id: string) => {
    if (!completedLessons.includes(id)) {
      setCompletedLessons(prev => [...prev, id]);
    }
  };

  const isLessonComplete = (id: string) => completedLessons.includes(id);

  const toggleLessonComplete = (id: string) => {
    setCompletedLessons(prev => prev.includes(id) ? prev.filter(lessonId => lessonId !== id) : [...prev, id]);
  };

  const saveQuizScore = (quizId: string, score: number) => {
    setQuizScores(prev => ({ ...prev, [quizId]: Math.max(prev[quizId] || 0, score) }));
  };

  const toggleBookmark = (qId: string) => {
    setBookmarkedQuestions(prev =>
      prev.includes(qId) ? prev.filter(id => id !== qId) : [...prev, qId]
    );
  };

  const isBookmarked = (qId: string) => bookmarkedQuestions.includes(qId);

  const addIncorrectQuestion = (qId: string) => {
    if (!incorrectQuestions.includes(qId)) {
      setIncorrectQuestions(prev => [...prev, qId]);
    }
  };

  const clearProgress = () => {
    setCompletedLessons([]);
    setQuizScores({});
    setBookmarkedQuestions([]);
    setIncorrectQuestions([]);
    localStorage.removeItem(STORAGE_KEY + '_lessons');
    localStorage.removeItem(STORAGE_KEY + '_scores');
    localStorage.removeItem(STORAGE_KEY + '_bookmarks');
    localStorage.removeItem(STORAGE_KEY + '_incorrect');
  };

  const exportProgress = () => {
    const data = {
      completedLessons,
      quizScores,
      bookmarkedQuestions,
      incorrectQuestions,
      exportDate: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  };

  const importProgress = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed && Array.isArray(parsed.completedLessons)) {
        setCompletedLessons(parsed.completedLessons);
        if (parsed.quizScores) setQuizScores(parsed.quizScores);
        if (parsed.bookmarkedQuestions) setBookmarkedQuestions(parsed.bookmarkedQuestions);
        if (parsed.incorrectQuestions) setIncorrectQuestions(parsed.incorrectQuestions);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Thirty lesson pages can be marked complete; the two combined-transformation activities are practice tools.
  const totalEstimatedLessons = 30;
  const overallProgressPercentage = Math.min(
    100,
    Math.round((completedLessons.length / totalEstimatedLessons) * 100)
  );

  return (
    <ProgressContext.Provider
      value={{
        completedLessons,
        markLessonComplete,
        toggleLessonComplete,
        isLessonComplete,
        quizScores,
        saveQuizScore,
        bookmarkedQuestions,
        toggleBookmark,
        isBookmarked,
        incorrectQuestions,
        addIncorrectQuestion,
        clearProgress,
        exportProgress,
        importProgress,
        overallProgressPercentage,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used within a ProgressProvider');
  return context;
};
