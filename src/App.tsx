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
import { InteractiveCoordinateGrid } from './components/math/InteractiveCoordinateGrid';
import { CongruencySimilarityVisuals } from './components/math/CongruencySimilarityVisuals';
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

    // 1. Introduction Subtopics
    if (currentPath === '/intro' || currentPath === '/intro/what') {
      return (
        <LessonTemplate
          key="intro-what"
          lessonId="intro-what"
          title="Understanding Transformations"
          subtitle="Learn how shapes move, flip, turn and change size"
          whatYouWillLearn={[
            'Explain how shapes can move, flip, turn or change size.',
            'Distinguish between original objects and transformed images.',
            'Identify the four core transformations: Translation, Reflection, Rotation, and Enlargement.'
          ]}
          conceptExplanation="A transformation moves, flips, turns or resizes a shape. The original shape is the object; the new shape is the image. We can show both on a coordinate grid."
          conceptMath="\text{Object } (x, y) \longrightarrow \text{Image } (x', y')"
          properties={[
            'The original shape is the object; it may be labelled ABC.',
            'Image corners may use prime marks or new labels like PQR',
            'Translations, reflections, and rotations keep the same size and shape',
            'Enlargements keep the same shape but can change its size.'
          ]}
          interactiveComponent={
            <InteractiveCoordinateGrid
              objectPolygon={[{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 3 }]}
              imagePolygon={[{ x: 3, y: 3 }, { x: 6, y: 3 }, { x: 3, y: 5 }]}
              objectLabel="Object ABC"
              imageLabel="Image PQR"
              objectVertexLabels={['A', 'B', 'C']}
              imageVertexLabels={['P', 'Q', 'R']}
              vector={[2, 2]}
              showConstructionRays={true}
              width={420}
              height={420}
            />
          }
          graphCanDrag={false}
          guidedExample={{
            problemStatement: 'A shape moves 3 units right and 2 units up. Describe the move and say what stays the same.',
            steps: [
              { title: 'Check shape and size', explanation: 'The shape and size remain unchanged.' },
              { title: 'Identify transformation', explanation: 'Since every point moves by the same vector, it is a translation.', math: '\\text{Vector } \\begin{pmatrix} 3 \\\\ 2 \\end{pmatrix}' },
              { title: 'State what stays the same', explanation: 'The shape keeps the same size while every point moves the same way.' }
            ]
          }}
          examApproach={[
            'Match corresponding vertices (A to A\', B to B\').',
            'Compare the size and direction of the object and image.',
            'Name the transformation and state its vector, mirror line, centre, angle or scale factor.'
          ]}
          commonMistakes={[
            { mistake: 'Confusing object ABC with image A\'B\'C\'.', correction: 'Match the corner labels before finding the translation vector.' }
          ]}
          quizQuestions={[
            {
              question: 'Which of the following transformations does not preserve side lengths?',
              options: ['Translation', 'Reflection', 'Enlargement', 'Rotation'],
              correctIndex: 2,
              explanation: 'Enlargement changes side lengths by the absolute scale factor |k|.'
            }
          ]}
          prevPath="/"
          nextPath="/intro/object"
          onNavigate={navigateTo}
        />
      );
    }

    if (currentPath === '/intro/object') {
      return (
        <LessonTemplate
          key="intro-object"
          lessonId="intro-object"
          title="Object and Image"
          subtitle="Match corners on the original shape and its image"
          whatYouWillLearn={[
            'Match corners with the same label on a shape and its image.',
            'Read prime marks, such as A′ and A′′, when a question uses them.',
            'Find the translation vector from a point to its image.',
          ]}
          conceptExplanation="The original shape is called the object. The new shape is the image. Some questions use prime marks to match corners, such as A to A′. Other questions use different labels, such as shape ABC and image DEF. Follow the labels in the question."
          conceptMath="A(x, y) \longrightarrow A'(x', y')"
          properties={[
            'A prime mark can label the first image, such as A′.',
            'A double prime can label a second image, such as A′′.',
            'Match the corners in the order shown by their labels.'
          ]}
          interactiveComponent={
            <InteractiveCoordinateGrid
              objectPolygon={[{ x: -3, y: 1 }, { x: -1, y: 1 }, { x: -3, y: 4 }]}
              imagePolygon={[{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 4 }]}
              objectLabel="Shape ABC"
              imageLabel="Image DEF"
              objectVertexLabels={['A', 'B', 'C']}
              imageVertexLabels={['D', 'E', 'F']}
              width={420}
              height={420}
            />
          }
          graphCanDrag={false}
          guidedExample={{
            problemStatement: 'Point A(3, 4) maps to A\'(7, -1). Find the translation vector from A to its image.',
            steps: [
              { title: 'Calculate horizontal change', explanation: '7 - 3 = 4 units in the positive x direction.' },
              { title: 'Calculate vertical change', explanation: '-1 - 4 = -5 units in the negative y direction.' },
              { title: 'State column vector', explanation: 'Write the horizontal change above the vertical change.', math: '\\begin{pmatrix} 4 \\\\ -5 \\end{pmatrix}' }
            ]
          }}
          examApproach={[
            'Subtract the original coordinates from the image coordinates (image − object).',
            'Write vectors as vertical column vectors, not horizontal coordinate pairs.'
          ]}
          quizQuestions={[
            {
              question: 'If vertex P(2, -4) maps to P\'(-1, 3), what is the horizontal change?',
              options: ['-3 units', '+3 units', '+1 unit', '-1 unit'],
              correctIndex: 0,
              explanation: 'Horizontal change = -1 - 2 = -3 units.'
            }
          ]}
          prevPath="/intro/what"
          nextPath="/intro/plane"
          onNavigate={navigateTo}
        />
      );
    }

    // 2. Translations Subtopics
    if (currentPath === '/translations' || currentPath === '/translations/understanding') {
      return (
        <LessonTemplate
          key="trans-understand"
          lessonId="trans-understand"
          title="Understanding Translations"
          subtitle="Slide shapes across the grid using a translation vector"
          whatYouWillLearn={[
            'Understand translation as a rigid slide of a figure.',
            'Express translations using column vector notation.',
            'Apply vector addition to translate vertices.'
          ]}
          conceptExplanation="A translation moves every point of a figure by the exact same distance and in the exact same direction. The shape keeps the same size and shape, and it does not flip or turn."
          conceptMath="\begin{pmatrix} x' \\ y' \end{pmatrix} = \begin{pmatrix} x \\ y \end{pmatrix} + \begin{pmatrix} a \\ b \end{pmatrix}"
          properties={[
            'Keeps side lengths the same',
            'Keeps the same shape and size',
            'Does not flip the shape',
            'Every vertex moves by the same vector'
          ]}
          interactiveComponent={
            <InteractiveCoordinateGrid
              objectPolygon={[{ x: -4, y: -2 }, { x: -1, y: -2 }, { x: -3, y: 1 }]}
              imagePolygon={[{ x: 0, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 4 }]}
              objectLabel="Object T"
              imageLabel="Image T'"
              vector={[4, 3]}
              showConstructionRays={true}
              interactive={true}
              width={420}
              height={420}
            />
          }
          guidedExample={{
            problemStatement: 'Triangle ABC with vertices A(1, 2), B(3, 1), and C(2, 4) is translated by column vector $\\begin{pmatrix} -3 \\\\ 2 \\end{pmatrix}$. Find the coordinates of A\', B\', and C\'.',
            steps: [
              { title: 'Translate vertex A', explanation: 'A\' = (1 + (-3), 2 + 2) = (-2, 4).' },
              { title: 'Translate vertex B', explanation: 'B\' = (3 + (-3), 1 + 2) = (0, 3).' },
              { title: 'Translate vertex C', explanation: 'C\' = (2 + (-3), 4 + 2) = (-1, 6).' }
            ]
          }}
          examApproach={[
            'Add the top number of the vector to x.',
            'Add the bottom number of the vector to y.',
            'Name the transformation, object, and image, and give the vector in column notation.'
          ]}
          quizQuestions={[
            {
              question: 'What is the image of point (4, -1) translated by column vector $\\begin{pmatrix} -2 \\\\ 5 \\end{pmatrix}$?',
              options: ['(2, 4)', '(6, -6)', '(-8, -5)', '(2, -6)'],
              correctIndex: 0,
              explanation: '4 + (-2) = 2 and -1 + 5 = 4, giving (2, 4).'
            }
          ]}
          prevPath="/intro/congruency"
          nextPath="/translations/vectors"
          onNavigate={navigateTo}
        />
      );
    }

    if (currentPath === '/translations/vectors') {
      return (
        <LessonTemplate
          key="trans-vectors"
          lessonId="trans-vectors"
          title="Translation Vectors"
          subtitle="Column vector notation and directional components"
          whatYouWillLearn={[
            'Interpret column vectors with positive and negative components.',
            'Reverse a translation using the inverse vector.',
            'Calculate the vector joining any two corresponding points.'
          ]}
          conceptExplanation="In CSEC Mathematics, translations are described by column vectors. The top component 'a' represents horizontal movement (positive = right, negative = left). The bottom component 'b' represents vertical movement (positive = up, negative = down)."
          conceptMath="\vec{v} = \begin{pmatrix} a \\ b \end{pmatrix}, \quad \vec{v}^{-1} = \begin{pmatrix} -a \\ -b \end{pmatrix}"
          interactiveComponent={
            <InteractiveCoordinateGrid
              objectPolygon={[{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 0, y: 2 }]}
              imagePolygon={[{ x: -3, y: 3 }, { x: 0, y: 3 }, { x: -3, y: 5 }]}
              vector={[-3, 3]}
              width={420}
              height={420}
            />
          }
          guidedExample={{
            problemStatement: 'Find the inverse vector that returns Image (5, -2) back to Object (1, 4).',
            steps: [
              { title: 'Determine forward vector', explanation: 'Subtract the object coordinates from the image coordinates.', math: '\\begin{pmatrix} 4 \\\\ -6 \\end{pmatrix}' },
              { title: 'Negate components', explanation: 'The inverse vector is:', math: '\\begin{pmatrix} -4 \\\\ 6 \\end{pmatrix}' }
            ]
          }}
          quizQuestions={[
            {
              question: 'If a shape moves 5 units left and 3 units up, how is this written in column vector notation?',
              options: [
                '$\\begin{pmatrix} -5 \\\\ 3 \\end{pmatrix}$',
                '$\\begin{pmatrix} 5 \\\\ -3 \\end{pmatrix}$',
                '$\\begin{pmatrix} 3 \\\\ -5 \\end{pmatrix}$',
                '$\\begin{pmatrix} -3 \\\\ 5 \\end{pmatrix}$'
              ],
              correctIndex: 0,
              explanation: '5 units left = -5 on top, and 3 units up = 3 on the bottom.'
            }
          ]}
          prevPath="/translations/understanding"
          nextPath="/translations/points"
          onNavigate={navigateTo}
        />
      );
    }

    // 3. Reflections Subtopics
    if (currentPath === '/reflections' || currentPath === '/reflections/understanding') {
      return (
        <LessonTemplate
          key="ref-understand"
          lessonId="ref-understand"
          title="Understanding Reflections"
          subtitle="Mirror transformations across lines of symmetry"
          whatYouWillLearn={[
            'Define reflection as a flip over a mirror line.',
            'See why matching points sit the same distance from the mirror line.',
            'Notice that a reflection flips the shape.'
          ]}
          conceptExplanation="A reflection flips a shape across a mirror line. Each corner and its matching image corner are the same distance from the line. The line meets the segment between them at a right angle."
          conceptMath="A \text{ and } A' \text{ are equidistant from mirror line } L"
          properties={[
            'Keeps the same size and shape',
            'Flips the shape over the mirror line',
            'The mirror line cuts the line between matching corners in half at a right angle.',
            'Matching points are the same distance from the mirror line.'
          ]}
          interactiveComponent={
            <InteractiveCoordinateGrid
              objectPolygon={[{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 2, y: 4 }]}
              imagePolygon={[{ x: -1, y: 1 }, { x: -4, y: 1 }, { x: -2, y: 4 }]}
              mirrorLine={{ type: 'axis', name: 'y-axis' }}
              showConstructionRays={true}
              width={420}
              height={420}
            />
          }
          guidedExample={{
            problemStatement: 'Point A(3, 5) is reflected in the line x = 1. Find the coordinates of A\'.',
            steps: [
              { title: 'Calculate distance to mirror line', explanation: 'Distance from x = 3 to x = 1 is 3 - 1 = 2 units to the left.' },
              { title: 'Place the image the same distance on the other side', explanation: 'Subtract 2 units from line x = 1: 1 - 2 = -1.' },
              { title: 'Determine coordinates', explanation: 'The y-coordinate remains unchanged: A\' = (-1, 5).' }
            ]
          }}
          quizQuestions={[
            {
              question: 'Point (5, 1) is reflected in the line y = 3. What is its image?',
              options: ['(5, 5)', '(1, 5)', '(5, -1)', '(3, 1)'],
              correctIndex: 0,
              explanation: 'The point is 2 units below y = 3. Its image is 2 units above the line, at (5, 5).'
            }
          ]}
          prevPath="/translations/practice"
          nextPath="/reflections/axes"
          onNavigate={navigateTo}
        />
      );
    }

    // 4. Rotations Subtopics
    if (currentPath === '/rotations' || currentPath === '/rotations/understanding') {
      return (
        <LessonTemplate
          key="rot-understand"
          lessonId="rot-understand"
          title="Understanding Rotations"
          subtitle="Turn shapes around a fixed centre point"
          whatYouWillLearn={[
            'Identify the three requirements to describe a rotation: centre, angle, direction.',
            'Apply standard quarter-turn (90°) and half-turn (180°) rules.',
            'The shape keeps the same direction as it turns.'
          ]}
          conceptExplanation="A rotation turns a shape around a fixed point called the centre. To describe it, give the centre, the angle, and whether it turns clockwise or anticlockwise."
          conceptMath="(x, y) \xrightarrow{90^\circ \text{ ACW about } (0,0)} (-y, x)"
          properties={[
            'Keeps the same size and shape',
            'Turns without flipping the shape',
            'Points stay the same distance from the centre during a turn',
            'Distance from centre to object equals distance from centre to image'
          ]}
          interactiveComponent={
            <InteractiveCoordinateGrid
              objectPolygon={[{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }]}
              imagePolygon={[{ x: -1, y: 1 }, { x: -1, y: 3 }, { x: -3, y: 1 }]}
              centrePoint={{ x: 0, y: 0 }}
              centreLabel="Origin (0,0)"
              width={420}
              height={420}
            />
          }
          guidedExample={{
            problemStatement: 'Describe fully the single transformation that maps A(2, 4) to A\'(-4, 2).',
            steps: [
              { title: 'Compare coordinates', explanation: '(x, y) = (2, 4) maps to (-y, x) = (-4, 2).' },
              { title: 'Identify coordinate rule', explanation: 'This matches the standard rule for 90° anticlockwise rotation about origin.' },
              { title: 'State full description', explanation: 'Rotation of 90° anticlockwise about centre (0, 0).' }
            ]
          }}
          quizQuestions={[
            {
              question: 'How many items of information are required to describe a rotation fully?',
              options: ['One', 'Two', 'Three (centre, angle, direction)', 'Four'],
              correctIndex: 2,
              explanation: 'You must state the centre, the angle, and the direction.'
            }
          ]}
          prevPath="/reflections/practice"
          nextPath="/rotations/origin"
          onNavigate={navigateTo}
        />
      );
    }

    // 5. Enlargements Subtopics
    if (currentPath === '/enlargements' || currentPath === '/enlargements/understanding') {
      return (
        <LessonTemplate
          key="enl-understand"
          lessonId="enl-understand"
          title="Understanding Enlargements"
          subtitle="Scaling figures from a centre of enlargement"
          whatYouWillLearn={[
            'Define enlargement using centre and scale factor k.',
            'Differentiate between enlargements (k > 1) and reductions (0 < k < 1).',
            'See what happens when the scale factor is negative.'
          ]}
          conceptExplanation="An enlargement keeps the same shape but changes its size. The scale factor tells how each side length changes. Lines from the centre pass through matching corners."
          conceptMath="\text{Scale factor } k = \frac{\text{Image length}}{\text{Object length}}"
          properties={[
            'Keeps the same shape and angles, but may change size',
            'Every side is multiplied by the scale factor size |k|',
            'Area of image multiplied by k²',
            'A negative scale factor places the image on the opposite side of the centre'
          ]}
          interactiveComponent={
            <InteractiveCoordinateGrid
              objectPolygon={[{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }]}
              imagePolygon={[{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 6 }]}
              centrePoint={{ x: 0, y: 0 }}
              centreLabel="Centre (0,0)"
              showConstructionRays={true}
              width={420}
              height={420}
            />
          }
          guidedExample={{
            problemStatement: 'A square of area 9 cm² is enlarged with scale factor k = 3. What is the area of the image?',
            steps: [
              { title: 'Determine area scale factor', explanation: 'Area scale factor = k² = 3² = 9.' },
              { title: 'Multiply original area', explanation: 'Image area = 9 cm² × 9 = 81 cm².' }
            ]
          }}
          quizQuestions={[
            {
              question: 'If scale factor k = 0.5, what happens to the shape?',
              options: ['It doubles in size', 'It is reduced to half its side lengths', 'It flips upside down', 'It stays identical'],
              correctIndex: 1,
              explanation: 'Scale factors between 0 and 1 reduce the size of the shape.'
            }
          ]}
          prevPath="/rotations/practice"
          nextPath="/enlargements/greater"
          onNavigate={navigateTo}
        />
      );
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
