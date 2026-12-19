/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ProgressProvider } from './context/ProgressContext';
import { CelebrationProvider } from './components/common/CelebrationContext';
import { AppShell } from './components/layout/AppShell';
import { Dashboard } from './components/dashboard/Dashboard';
import { InteractiveLab } from './components/labs/InteractiveLab';
import { CombinedTransformations } from './components/labs/CombinedTransformations';
import { DescribeFullyBuilder } from './components/tools/DescribeFullyBuilder';
import { TransformationIdentification } from './components/tools/TransformationIdentification';
import { ObjectVsImageChallenge } from './components/tools/ObjectVsImageChallenge';
import { ReferenceTable } from './components/tools/ReferenceTable';
import { QuickRevision } from './components/tools/QuickRevision';
import { DictionaryPage } from './components/tools/DictionaryPage';
import { PastPapersPage } from './components/tools/PastPapersPage';
import { FinalAssessment } from './components/assessment/FinalAssessment';
import { SettingsPage } from './components/settings/SettingsPage';
import { ProgressDashboard } from './components/progress/ProgressDashboard';
import { LessonTemplate } from './components/common/LessonTemplate';
import { ScaffoldedLessonPage } from './components/lessons/ScaffoldedLessonPage';
import { TopicPracticePage } from './components/lessons/TopicPracticePage';
import { InteractiveCoordinateGrid } from './components/math/InteractiveCoordinateGrid';
import { CongruencySimilarityVisuals } from './components/math/CongruencySimilarityVisuals';
import { scaffoldedLessons } from './data/scaffoldedLessons';
import { subtopicsData } from './data/subtopicsData';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || '/';
  });

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      setCurrentPath(hash || '/');
    };
    window.addEventListener('hashchange', handleHashChange);
    if (!window.location.hash) {
      window.location.hash = '#/';
    }
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (path: string) => {
    window.location.hash = '#' + path;
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render correct page content based on currentPath
  const renderPageContent = () => {
    if (currentPath === '/') {
      return <Dashboard onNavigate={navigateTo} />;
    }
    if (currentPath === '/progress') {
      return <ProgressDashboard onNavigate={navigateTo} view="overview" />;
    }
    if (currentPath === '/mistakes') {
      return <ProgressDashboard onNavigate={navigateTo} view="mistakes" />;
    }
    if (currentPath === '/saved') {
      return <ProgressDashboard onNavigate={navigateTo} view="saved" />;
    }
    if (currentPath === '/lab') {
      return <InteractiveLab />;
    }
    if (currentPath === '/describe-builder') {
      return <DescribeFullyBuilder />;
    }
    if (currentPath === '/identification') {
      return <TransformationIdentification />;
    }
    if (currentPath === '/object-vs-image') {
      return <ObjectVsImageChallenge />;
    }
    if (currentPath === '/reference') {
      return <ReferenceTable />;
    }
    if (currentPath === '/revision') {
      return <QuickRevision />;
    }
    if (currentPath === '/dictionary') {
      return <DictionaryPage />;
    }
    if (currentPath === '/past-papers') {
      return <PastPapersPage />;
    }
    if (currentPath === '/assessment') {
      return <FinalAssessment />;
    }
    if (currentPath === '/settings') {
      return <SettingsPage />;
    }

    // Dedicated randomised practice pages
    const practiceRouteMap: Record<string, 'translations' | 'reflections' | 'rotations' | 'enlargements'> = {
      '/translations/practice': 'translations',
      '/reflections/practice': 'reflections',
      '/rotations/practice': 'rotations',
      '/enl/practice': 'enlargements',
      '/enlargements/practice': 'enlargements',
    };
    if (practiceRouteMap[currentPath]) {
      return <TopicPracticePage topic={practiceRouteMap[currentPath]} onNavigate={navigateTo} />;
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
    const resolvedPath = legacyRouteMap[currentPath] ?? currentPath;
    const scaffolded = scaffoldedLessons[resolvedPath];
    if (scaffolded) {
      return <ScaffoldedLessonPage key={scaffolded.lessonId} lesson={scaffolded} onNavigate={navigateTo} />;
    }

    // 6. Combined Transformations
    if (currentPath === '/combinations') {
      return <CombinedTransformations />;
    }

    // Check dictionary of structured CSEC subtopic lessons
    const subtopic = subtopicsData[currentPath];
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
        lessonId={currentPath.replace(/\//g, '_')}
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
          <AppShell currentPath={currentPath} onNavigate={navigateTo}>
            {renderPageContent()}
          </AppShell>
        </CelebrationProvider>
      </ProgressProvider>
    </ThemeProvider>
  );
}
