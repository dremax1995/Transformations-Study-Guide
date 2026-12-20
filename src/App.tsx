/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ProgressProvider } from './context/ProgressContext';
import { CelebrationProvider } from './components/common/CelebrationContext';
import { AppShell } from './components/layout/AppShell';
import { Dashboard } from './components/dashboard/Dashboard';
import { InteractiveCoordinateGrid } from './components/math/InteractiveCoordinateGrid';
import { scaffoldedLessons } from './data/scaffoldedLessons';
import { subtopicsData } from './data/subtopicsData';

const InteractiveLab = lazy(() =>
  import('./components/labs/InteractiveLab').then(m => ({ default: m.InteractiveLab }))
);
const CombinedTransformations = lazy(() =>
  import('./components/labs/CombinedTransformations').then(m => ({ default: m.CombinedTransformations }))
);
const DescribeFullyBuilder = lazy(() =>
  import('./components/tools/DescribeFullyBuilder').then(m => ({ default: m.DescribeFullyBuilder }))
);
const ObjectVsImageChallenge = lazy(() =>
  import('./components/tools/ObjectVsImageChallenge').then(m => ({ default: m.ObjectVsImageChallenge }))
);
const QuickRevision = lazy(() =>
  import('./components/tools/QuickRevision').then(m => ({ default: m.QuickRevision }))
);
const DictionaryPage = lazy(() =>
  import('./components/tools/DictionaryPage').then(m => ({ default: m.DictionaryPage }))
);
const PastPapersPage = lazy(() =>
  import('./components/tools/PastPapersPage').then(m => ({ default: m.PastPapersPage }))
);
const FinalAssessment = lazy(() =>
  import('./components/assessment/FinalAssessment').then(m => ({ default: m.FinalAssessment }))
);
const SettingsPage = lazy(() =>
  import('./components/settings/SettingsPage').then(m => ({ default: m.SettingsPage }))
);
const ProgressDashboard = lazy(() =>
  import('./components/progress/ProgressDashboard').then(m => ({ default: m.ProgressDashboard }))
);
const LessonTemplate = lazy(() =>
  import('./components/common/LessonTemplate').then(m => ({ default: m.LessonTemplate }))
);
const ScaffoldedLessonPage = lazy(() =>
  import('./components/lessons/ScaffoldedLessonPage').then(m => ({ default: m.ScaffoldedLessonPage }))
);
const TopicPracticePage = lazy(() =>
  import('./components/lessons/TopicPracticePage').then(m => ({ default: m.TopicPracticePage }))
);
const CongruencySimilarityVisuals = lazy(() =>
  import('./components/math/CongruencySimilarityVisuals').then(m => ({ default: m.CongruencySimilarityVisuals }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="max-w-5xl mx-auto py-16 px-4 flex items-center justify-center">
    <div className="px-5 py-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--muted)] shadow-xs">
      Loading workspace...
    </div>
  </div>
);

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || '/';
  });
  const currentPathRef = useRef<string>(currentPath);
  const [lastNonSettingsPath, setLastNonSettingsPath] = useState<string>(() => {
    const hash = window.location.hash.replace('#', '');
    return hash && hash !== '/settings' ? hash : '/';
  });

  const applyRouteChange = useCallback((nextPath: string) => {
    const prev = currentPathRef.current;
    if (prev !== '/settings' && nextPath !== prev) {
      setLastNonSettingsPath(prev);
    }
    currentPathRef.current = nextPath;
    setCurrentPath(nextPath);
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      applyRouteChange(hash || '/');
    };
    window.addEventListener('hashchange', handleHashChange);
    if (!window.location.hash) {
      window.location.hash = '#/';
    }
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [applyRouteChange]);

  const closeSettings = useCallback(() => {
    const target = lastNonSettingsPath || '/';
    window.location.hash = '#' + target;
    applyRouteChange(target);
  }, [applyRouteChange, lastNonSettingsPath]);

  const navigateTo = useCallback((path: string) => {
    const prev = currentPathRef.current;
    if (prev === '/settings' && path === '/settings') {
      closeSettings();
      return;
    }
    window.location.hash = '#' + path;
    applyRouteChange(path);
    if (prev !== '/settings' && path !== '/settings') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [applyRouteChange, closeSettings]);

  const isSettingsOpen = currentPath === '/settings';
  const activePagePath = isSettingsOpen ? lastNonSettingsPath : currentPath;

  // Warm lazy route chunks on idle while online so fast initial load doesn't sacrifice offline PWA coverage
  useEffect(() => {
    if (typeof window === 'undefined' || navigator.onLine === false) return;
    let cancelled = false;
    const warmChunks = () => {
      if (cancelled || navigator.onLine === false) return;
      void Promise.allSettled([
        import('./components/lessons/ScaffoldedLessonPage'),
        import('./components/common/LessonTemplate'),
        import('./components/labs/CombinedTransformations'),
        import('./components/labs/InteractiveLab'),
        import('./components/lessons/TopicPracticePage'),
        import('./components/assessment/FinalAssessment'),
        import('./components/tools/QuickRevision'),
        import('./components/tools/DescribeFullyBuilder'),
        import('./components/tools/ObjectVsImageChallenge'),
        import('./components/progress/ProgressDashboard'),
        import('./components/settings/SettingsPage'),
        import('./components/tools/DictionaryPage'),
        import('./components/tools/PastPapersPage'),
        import('./components/math/CongruencySimilarityVisuals'),
      ]);
    };

    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
    if (typeof ric === 'function') {
      const idleId = ric(warmChunks, { timeout: 2500 });
      return () => {
        cancelled = true;
        cic?.(idleId);
      };
    }
    const timer = window.setTimeout(warmChunks, 1800);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Lock background page scroll and allow Escape to close Settings overlay cleanly
  useEffect(() => {
    if (!isSettingsOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSettings();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSettingsOpen, closeSettings]);

  // Render underlying page content based on activePagePath so state & scroll stay preserved behind Settings
  const renderPageContent = () => {
    if (activePagePath === '/') {
      return <Dashboard onNavigate={navigateTo} />;
    }
    if (activePagePath === '/progress') {
      return <ProgressDashboard onNavigate={navigateTo} view="overview" />;
    }
    if (activePagePath === '/mistakes') {
      return <ProgressDashboard onNavigate={navigateTo} view="mistakes" />;
    }
    if (activePagePath === '/saved') {
      return <ProgressDashboard onNavigate={navigateTo} view="saved" />;
    }
    if (activePagePath === '/lab') {
      return <InteractiveLab />;
    }
    if (activePagePath === '/describe-builder' || activePagePath === '/identification') {
      return <DescribeFullyBuilder />;
    }
    if (activePagePath === '/object-vs-image') {
      return <ObjectVsImageChallenge />;
    }
    if (activePagePath === '/reference') {
      return <QuickRevision initialTab="table" />;
    }
    if (activePagePath === '/intro/approach') {
      return <QuickRevision initialTab="approach" />;
    }
    if (activePagePath === '/revision') {
      return <QuickRevision initialTab="guide" />;
    }
    if (activePagePath === '/dictionary') {
      return <DictionaryPage />;
    }
    if (activePagePath === '/past-papers') {
      return <PastPapersPage />;
    }
    if (activePagePath === '/assessment') {
      return <FinalAssessment />;
    }

    // Dedicated randomised practice pages
    const practiceRouteMap: Record<string, 'translations' | 'reflections' | 'rotations' | 'enlargements'> = {
      '/translations/practice': 'translations',
      '/reflections/practice': 'reflections',
      '/rotations/practice': 'rotations',
      '/enl/practice': 'enlargements',
      '/enlargements/practice': 'enlargements',
    };
    if (practiceRouteMap[activePagePath]) {
      return <TopicPracticePage topic={practiceRouteMap[activePagePath]} onNavigate={navigateTo} />;
    }

    // Legacy route aliases mapping cleanly onto the condensed curriculum
    const legacyRouteMap: Record<string, string> = {
      '/intro': '/intro/overview',
      '/intro/what': '/intro/overview',
      '/intro/object': '/intro/overview',
      '/intro/orientation': '/intro/overview',
      '/intro/congruency': '/intro/overview',
      '/intro/plane': '/intro/grid',
      '/translations': '/translations/core',
      '/translations/understanding': '/translations/core',
      '/translations/vectors': '/translations/core',
      '/translations/points': '/translations/core',
      '/translations/properties': '/translations/core',
      '/reflections': '/reflections/core',
      '/reflections/understanding': '/reflections/core',
      '/reflections/axes': '/reflections/core',
      '/reflections/diagonal': '/reflections/core',
      '/reflections/images': '/reflections/lines',
      '/reflections/properties': '/reflections/lines',
      '/rotations': '/rotations/core',
      '/rotations/understanding': '/rotations/core',
      '/rotations/origin': '/rotations/core',
      '/rotations/properties': '/rotations/core',
      '/rotations/identify': '/rotations/centres',
      '/enlargements': '/enl/core',
      '/enlargements/understanding': '/enl/core',
      '/enlargements/greater': '/enl/core',
      '/enlargements/fractional': '/enl/core',
      '/enlargements/centre': '/enl/core',
      '/enlargements/negative': '/enl/negative',
      '/enlargements/properties': '/enl/negative',
    };
    const resolvedPath = legacyRouteMap[activePagePath] ?? activePagePath;
    const scaffolded = scaffoldedLessons[resolvedPath];
    if (scaffolded) {
      return <ScaffoldedLessonPage key={scaffolded.lessonId} lesson={scaffolded} onNavigate={navigateTo} />;
    }

    // 6. Combined Transformations
    if (activePagePath === '/combinations') {
      return <CombinedTransformations />;
    }

    // Check dictionary of structured CSEC subtopic lessons
    const subtopic = subtopicsData[activePagePath];
    if (subtopic) {
      return (
        <LessonTemplate
          key={subtopic.id}
          lessonId={subtopic.id}
          title={subtopic.title}
          subtitle={subtopic.subtitle}
          whatYouWillLearn={subtopic.whatYouWillLearn}
          conceptExplanation={subtopic.conceptExplanation}
          conceptMath={subtopic.conceptMath}
          conceptVisuals={subtopic.visualType === 'congruency-similarity' ? <CongruencySimilarityVisuals /> : undefined}
          properties={subtopic.properties}
          interactiveComponent={
            <InteractiveCoordinateGrid
              objectPolygon={subtopic.gridConfig.objectPolygon}
              imagePolygon={subtopic.gridConfig.imagePolygon}
              objectLabel={subtopic.gridConfig.objectLabel || 'Object'}
              imageLabel={subtopic.gridConfig.imageLabel || 'Image'}
              objectVertexLabels={subtopic.gridConfig.objectVertexLabels}
              imageVertexLabels={subtopic.gridConfig.imageVertexLabels}
              vector={subtopic.gridConfig.vector}
              mirrorLine={subtopic.gridConfig.mirrorLine}
              centrePoint={subtopic.gridConfig.centrePoint}
              centreLabel={subtopic.gridConfig.centreLabel}
              showConstructionRays={subtopic.gridConfig.showConstructionRays ?? true}
              width={420}
              height={420}
            />
          }
          graphCanDrag={subtopic.id === 'intro-plane'}
          guidedExample={subtopic.guidedExample}
          examApproach={subtopic.examApproach}
          commonMistakes={subtopic.commonMistakes}
          quizQuestions={subtopic.quizQuestions}
          prevPath={subtopic.prevPath}
          nextPath={subtopic.nextPath}
          onNavigate={navigateTo}
        />
      );
    }

    // General fallback for any other subtopic route
    return (
      <LessonTemplate
        lessonId={activePagePath.replace(/\//g, '_')}
        title="CSEC Maths Practice"
        subtitle="Learn this topic with examples and a coordinate grid."
        whatYouWillLearn={[
          'Use the coordinate grid to solve questions on this topic.',
          'Find where each point goes, or work backwards from the image.',
          'Use a clear step-by-step method in exam questions.'
        ]}
        conceptExplanation="Use the grid and practice questions below to learn how the shapes move and change."
        conceptMath="(x, y) \longrightarrow (x', y')"
        interactiveComponent={
          <InteractiveCoordinateGrid
            objectPolygon={[{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 4 }]}
            imagePolygon={[{ x: -1, y: 1 }, { x: -4, y: 1 }, { x: -1, y: 4 }]}
            objectLabel="Object"
            imageLabel="Image"
            width={420}
            height={420}
          />
        }
        examApproach={[
          'Match the corners on the object and its image.',
          'Check your answers on the coordinate grid.'
        ]}
        quizQuestions={[
          {
            question: 'What is the primary objective when solving CSEC transformation questions?',
            options: ['To describe the transformation and give accurate coordinates', 'To guess coordinates randomly', 'To draw freehand sketches without axes', 'To use matrices'],
            correctIndex: 0,
            explanation: 'Accurate coordinates and a clear description help explain how the shape moves.'
          }
        ]}
        prevPath="/"
        nextPath="/lab"
        onNavigate={navigateTo}
      />
    );
  };

  return (
    <ThemeProvider>
      <ProgressProvider>
        <CelebrationProvider>
          <AppShell currentPath={activePagePath} onNavigate={navigateTo}>
            <Suspense fallback={<RouteLoadingFallback />}>
              {renderPageContent()}
            </Suspense>
          </AppShell>

          {isSettingsOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Settings"
              className="fixed inset-0 z-50 overflow-y-auto bg-[var(--background)]/95 backdrop-blur-xs animate-fadeIn"
            >
              <div className="min-h-full py-6 px-3 sm:px-6 lg:px-8">
                <Suspense fallback={<RouteLoadingFallback />}>
                  <SettingsPage onBack={closeSettings} />
                </Suspense>
              </div>
            </div>
          )}
        </CelebrationProvider>
      </ProgressProvider>
    </ThemeProvider>
  );
}
