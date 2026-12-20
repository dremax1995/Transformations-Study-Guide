/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Point } from '../engine/mathEngine';

export type AssessmentTopicId =
  | 'translations'
  | 'reflections'
  | 'rotations'
  | 'enlargements'
  | 'combined';

export type AssessmentFormat =
  | 'mcq'
  | 'vector'
  | 'coord'
  | 'number'
  | 'plot-point';

export interface AssessmentQuestion {
  id: string;
  topic: AssessmentTopicId;
  topicLabel: string;
  format: AssessmentFormat;
  marks: number;
  prompt: string;
  math?: string;
  hint: string;
  explanation: string;
  // Optional diagram context
  objectPolygon?: Point[];
  imagePolygon?: Point[];
  objectLabel?: string;
  imageLabel?: string;
  objectVertexLabels?: string[];
  imageVertexLabels?: string[];
  mirrorLine?: { type: 'axis' | 'vertical' | 'horizontal' | 'diagonal'; value?: number; name?: string };
  centrePoint?: Point;
  centreLabel?: string;
  vector?: [number, number];
  gridMin?: number;
  gridMax?: number;
  // Format-specific answer data
  options?: string[];
  correctIndex?: number;
  expectedVector?: [number, number];
  expectedCoord?: [number, number];
  expectedNumber?: number;
  numberLabel?: string;
  numberUnit?: string;
  tolerance?: number;
  expectedPoint?: Point;
}

export const ASSESSMENT_TOPICS: {
  id: AssessmentTopicId;
  label: string;
  description: string;
}[] = [
  {
    id: 'translations',
    label: 'Translations',
    description: 'Column vectors, image points, working backwards, and plotting translated points.',
  },
  {
    id: 'reflections',
    label: 'Reflections',
    description: 'Axes, diagonal lines, horizontal/vertical mirror lines, invariant points, and plotting.',
  },
  {
    id: 'rotations',
    label: 'Rotations',
    description: 'Quarter-turns, half-turns, non-origin centres, inverse turns, and full descriptions.',
  },
  {
    id: 'enlargements',
    label: 'Enlargements',
    description: 'Positive, fractional, and negative scale factors, area scaling, and centres.',
  },
  {
    id: 'combined',
    label: 'Combined Transformations',
    description: 'Successive moves, intermediate images, order effects, and single equivalents.',
  },
];

export const ASSESSMENT_BANK: AssessmentQuestion[] = [
  // =========================================================
  // TRANSLATIONS (10 verified questions)
  // =========================================================
  {
    id: 'tr-1',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'mcq',
    marks: 1,
    prompt: 'A triangle with vertices A(1, 1), B(4, 1), and C(1, 4) is translated by the column vector below. What are the coordinates of A′, B′, and C′?',
    math: '\\begin{pmatrix} -3 \\\\ 4 \\end{pmatrix}',
    hint: 'Add -3 to every x-coordinate and add 4 to every y-coordinate.',
    options: [
      "A'(-2, 5), B'(1, 5), C'(-2, 8)",
      "A'(4, 5), B'(7, 5), C'(4, 8)",
      "A'(-3, 4), B'(0, 4), C'(-3, 7)",
      "A'(-2, -3), B'(1, -3), C'(-2, 0)",
    ],
    correctIndex: 0,
    explanation: 'A(1-3, 1+4) = (-2, 5), B(4-3, 1+4) = (1, 5), and C(1-3, 4+4) = (-2, 8).',
  },
  {
    id: 'tr-2',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'vector',
    marks: 2,
    prompt: 'Point P(2, -1) is mapped onto P′(-3, 4) by a translation. Write the translation as a column vector.',
    hint: 'Subtract the object coordinates from the image coordinates: Image minus Object.',
    expectedVector: [-5, 5],
    explanation: 'Vector = (-3 - 2, 4 - (-1)) = (-5, 5) written vertically as a column vector.',
  },
  {
    id: 'tr-3',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'coord',
    marks: 2,
    prompt: 'The image of a point M under the translation below is M′(5, 2). Find the coordinates of the original object M.',
    math: '\\begin{pmatrix} 4 \\\\ -3 \\end{pmatrix}',
    hint: 'To go backwards from image to object, subtract the translation vector.',
    expectedCoord: [1, 5],
    explanation: 'M = (5 - 4, 2 - (-3)) = (1, 5). Check: (1+4, 5-3) = (5, 2).',
  },
  {
    id: 'tr-4',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'plot-point',
    marks: 2,
    prompt: 'Plot the image A′ of point A(-2, 1) after a translation by the column vector shown.',
    math: '\\begin{pmatrix} 5 \\\\ 3 \\end{pmatrix}',
    hint: 'Move 5 squares right and 3 squares up from (-2, 1).',
    objectPolygon: [{ x: -2, y: 1 }],
    objectLabel: 'A(-2, 1)',
    expectedPoint: { x: 3, y: 4 },
    gridMin: -5,
    gridMax: 6,
    explanation: '(-2 + 5, 1 + 3) = (3, 4).',
  },
  {
    id: 'tr-5',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'mcq',
    marks: 1,
    prompt: 'Which column vector moves a shape 6 units left and 2 units down?',
    hint: 'Left is negative in x, and down is negative in y.',
    options: [
      '$\\begin{pmatrix} -6 \\\\ -2 \\end{pmatrix}$',
      '$\\begin{pmatrix} 6 \\\\ -2 \\end{pmatrix}$',
      '$\\begin{pmatrix} -2 \\\\ -6 \\end{pmatrix}$',
      '$\\begin{pmatrix} -6 \\\\ 2 \\end{pmatrix}$',
    ],
    correctIndex: 0,
    explanation: 'Left 6 gives -6 on top; down 2 gives -2 on the bottom.',
  },
  {
    id: 'tr-6',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'vector',
    marks: 2,
    prompt: 'Triangle ABC is translated to triangle PQR. If B(0, 4) maps to Q(3, 0), what is the column vector?',
    hint: 'Calculate Q minus B carefully.',
    expectedVector: [3, -4],
    explanation: 'x-shift = 3 - 0 = 3, y-shift = 0 - 4 = -4.',
  },
  {
    id: 'tr-7',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'mcq',
    marks: 1,
    prompt: 'Which statement is always true for a non-zero translation?',
    hint: 'Think about congruency, orientation, and whether any point stays fixed.',
    options: [
      'The shape changes orientation.',
      'No point on the plane is invariant.',
      'Side lengths double.',
      'Corresponding segments cross at a centre.',
    ],
    correctIndex: 1,
    explanation: 'Every point shifts by the same non-zero vector, so no point stays in its original position.',
  },
  {
    id: 'tr-8',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'coord',
    marks: 2,
    prompt: 'Point K(-4, -3) is translated by the vector below. Find the coordinates of K′.',
    math: '\\begin{pmatrix} 7 \\\\ -2 \\end{pmatrix}',
    hint: 'Add 7 to -4, and add -2 to -3.',
    expectedCoord: [3, -5],
    explanation: 'K′ = (-4 + 7, -3 - 2) = (3, -5).',
  },
  {
    id: 'tr-9',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'vector',
    marks: 2,
    prompt: 'What column vector returns a shape back to its original position after it was translated by the vector shown?',
    math: '\\begin{pmatrix} -4 \\\\ 7 \\end{pmatrix}',
    hint: 'The reverse (inverse) translation reverses the sign of both components.',
    expectedVector: [4, -7],
    explanation: 'The inverse vector negates both numbers: top 4, bottom -7.',
  },
  {
    id: 'tr-10',
    topic: 'translations',
    topicLabel: 'Translations',
    format: 'mcq',
    marks: 1,
    prompt: 'What is the single column vector equivalent to moving by the first vector and then the second vector?',
    math: '\\begin{pmatrix} 2 \\\\ -5 \\end{pmatrix} \\text{ then } \\begin{pmatrix} 4 \\\\ 3 \\end{pmatrix}',
    hint: 'Add the top numbers together and add the bottom numbers together.',
    options: [
      '$\\begin{pmatrix} 6 \\\\ -2 \\end{pmatrix}$',
      '$\\begin{pmatrix} -2 \\\\ -8 \\end{pmatrix}$',
      '$\\begin{pmatrix} 6 \\\\ 8 \\end{pmatrix}$',
      '$\\begin{pmatrix} 8 \\\\ -15 \\end{pmatrix}$',
    ],
    correctIndex: 0,
    explanation: 'Top: 2 + 4 = 6. Bottom: -5 + 3 = -2.',
  },

  // =========================================================
  // REFLECTIONS (10 verified questions)
  // =========================================================
  {
    id: 'rf-1',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'coord',
    marks: 1,
    prompt: 'Point Q(-4, 3) is reflected in the diagonal line y = x. Find the coordinates of Q′.',
    math: '(x, y) \\longrightarrow (y, x)',
    hint: 'Reflecting in y = x swaps the x- and y-coordinates.',
    expectedCoord: [3, -4],
    explanation: 'Swapping (-4, 3) gives Q′(3, -4).',
  },
  {
    id: 'rf-2',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'mcq',
    marks: 1,
    prompt: 'What is the image of A(5, -2) when reflected in the x-axis (line y = 0)?',
    hint: 'The x-coordinate stays the same; the y-coordinate changes sign.',
    options: ['(5, 2)', '(-5, -2)', '(-2, 5)', '(-5, 2)'],
    correctIndex: 0,
    explanation: 'Across the x-axis, (x, y) becomes (x, -y), so (5, -2) maps to (5, 2).',
  },
  {
    id: 'rf-3',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'coord',
    marks: 2,
    prompt: 'Point R(2, 6) is reflected in the line y = -x. Find the coordinates of R′.',
    math: '(x, y) \\longrightarrow (-y, -x)',
    hint: 'Swap the coordinates and change both signs.',
    expectedCoord: [-6, -2],
    explanation: 'Under reflection in y = -x, (2, 6) maps to (-6, -2).',
  },
  {
    id: 'rf-4',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'plot-point',
    marks: 2,
    prompt: 'Plot the image B′ of point B(1, 2) after reflection in the vertical line x = 3.',
    hint: 'Count how far B is to the left of x = 3, then go the same distance to the right.',
    objectPolygon: [{ x: 1, y: 2 }],
    objectLabel: 'B(1, 2)',
    mirrorLine: { type: 'vertical', value: 3, name: 'x = 3' },
    expectedPoint: { x: 5, y: 2 },
    gridMin: -2,
    gridMax: 7,
    explanation: 'B is 2 units left of x = 3, so B′ is 2 units right of x = 3 at (5, 2).',
  },
  {
    id: 'rf-5',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'number',
    marks: 2,
    prompt: 'Triangle ABC with vertex A(2, 5) maps onto triangle PQR with P(2, -1) under a reflection in a horizontal line y = c. What is the value of c?',
    hint: 'The mirror line passes through the midpoint of the y-coordinates.',
    expectedNumber: 2,
    numberLabel: 'c =',
    explanation: 'Midpoint of y = 5 and y = -1 is (5 + (-1)) / 2 = 4 / 2 = 2, so the mirror line is y = 2.',
  },
  {
    id: 'rf-6',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'mcq',
    marks: 1,
    prompt: 'Which points are invariant (do not move) during a reflection in the y-axis?',
    hint: 'Points on the mirror line stay in the exact same spot.',
    options: [
      'All points on the x-axis',
      'All points on the y-axis',
      'All points on the line y = x',
      'No points are invariant',
    ],
    correctIndex: 1,
    explanation: 'Every point with x = 0 lies on the mirror line (the y-axis) and maps onto itself.',
  },
  {
    id: 'rf-7',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'coord',
    marks: 2,
    prompt: 'Point T′(4, -3) is the image after reflecting T in the vertical line x = 1. Find the original object T.',
    hint: 'A reflection is its own inverse, so reflect T′ back across x = 1.',
    expectedCoord: [-2, -3],
    explanation: 'T′ is 3 units right of x = 1, so T is 3 units left of x = 1 at (-2, -3).',
  },
  {
    id: 'rf-8',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'mcq',
    marks: 1,
    prompt: 'How does reflection affect the orientation and size of a polygon?',
    hint: 'Compare flipping a shape over with sliding or turning it.',
    options: [
      'Same size and same orientation',
      'Same size and reversed orientation',
      'Different size and same orientation',
      'Different size and reversed orientation',
    ],
    correctIndex: 1,
    explanation: 'Reflections produce a congruent image (same size) with reversed orientation.',
  },
  {
    id: 'rf-9',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'number',
    marks: 2,
    prompt: 'A point (-1, 3) is reflected to (7, 3) across the vertical line x = a. Find the value of a.',
    hint: 'Find the midpoint of x = -1 and x = 7.',
    expectedNumber: 3,
    numberLabel: 'a =',
    explanation: 'a = (-1 + 7) / 2 = 6 / 2 = 3.',
  },
  {
    id: 'rf-10',
    topic: 'reflections',
    topicLabel: 'Reflections',
    format: 'plot-point',
    marks: 2,
    prompt: 'Plot the image C′ of point C(-3, 2) after reflection in the horizontal line y = 0 (the x-axis).',
    hint: 'Keep x = -3 and flip the sign of y.',
    objectPolygon: [{ x: -3, y: 2 }],
    objectLabel: 'C(-3, 2)',
    mirrorLine: { type: 'axis', name: 'x-axis' },
    expectedPoint: { x: -3, y: -2 },
    gridMin: -5,
    gridMax: 5,
    explanation: 'C is 2 units above the x-axis, so C′ is 2 units below at (-3, -2).',
  },

  // =========================================================
  // ROTATIONS (10 verified questions)
  // =========================================================
  {
    id: 'rt-1',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'mcq',
    marks: 1,
    prompt: 'Triangle T is rotated 90° anticlockwise about the origin (0, 0). Which coordinate rule describes this rotation?',
    hint: 'Swap x and y, and negate the new x-coordinate.',
    options: [
      '(x, y) → (-y, x)',
      '(x, y) → (y, -x)',
      '(x, y) → (-x, -y)',
      '(x, y) → (x, -y)',
    ],
    correctIndex: 0,
    explanation: 'A 90° anticlockwise turn about (0, 0) maps (x, y) to (-y, x).',
  },
  {
    id: 'rt-2',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'coord',
    marks: 2,
    prompt: 'Find the image of A(3, 1) after a rotation of 90° clockwise about the origin (0, 0).',
    math: '(x, y) \\longrightarrow (y, -x)',
    hint: 'A 90° clockwise turn maps (x, y) to (y, -x).',
    expectedCoord: [1, -3],
    explanation: 'Applying (y, -x) to (3, 1) gives A′(1, -3).',
  },
  {
    id: 'rt-3',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'coord',
    marks: 2,
    prompt: 'Find the image of P(-4, 2) after a 180° rotation about the origin (0, 0).',
    hint: 'A 180° turn about the origin negates both coordinates.',
    expectedCoord: [4, -2],
    explanation: '(-x, -y) gives (4, -2).',
  },
  {
    id: 'rt-4',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'plot-point',
    marks: 2,
    prompt: 'Plot the image Q′ of point Q(3, 2) after a 90° anticlockwise rotation about the origin (0, 0).',
    hint: 'Use (x, y) → (-y, x).',
    objectPolygon: [{ x: 3, y: 2 }],
    objectLabel: 'Q(3, 2)',
    centrePoint: { x: 0, y: 0 },
    centreLabel: 'Centre (0, 0)',
    expectedPoint: { x: -2, y: 3 },
    gridMin: -5,
    gridMax: 5,
    explanation: 'Under 90° ACW about (0, 0), (3, 2) maps to (-2, 3).',
  },
  {
    id: 'rt-5',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'mcq',
    marks: 1,
    prompt: 'Which three pieces of information are required to describe a 90° rotation fully (after naming the object and image)?',
    hint: 'A quarter turn needs to know where it pivots, how far, and which way.',
    options: [
      'Centre, angle, and direction',
      'Scale factor, centre, and vector',
      'Mirror line, angle, and direction',
      'Vector, angle, and area',
    ],
    correctIndex: 0,
    explanation: 'Always state the centre of rotation, the angle, and the direction (clockwise or anticlockwise).',
  },
  {
    id: 'rt-6',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'coord',
    marks: 2,
    prompt: 'Point R(4, 1) is rotated 90° anticlockwise about the centre C(1, 1). Find the image R′.',
    hint: 'Measure relative to C: (4-1, 1-1) = (3, 0). Rotate (3, 0) 90° ACW to (0, 3), then add C back.',
    expectedCoord: [1, 4],
    centrePoint: { x: 1, y: 1 },
    explanation: 'Vector CR = (3, 0). Rotated 90° ACW it becomes (0, 3). Adding C(1, 1) gives R′(1, 4).',
  },
  {
    id: 'rt-7',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'mcq',
    marks: 1,
    prompt: 'Which rotation is exactly the same as a 270° anticlockwise rotation about the origin?',
    hint: 'A full circle is 360°.',
    options: [
      '90° clockwise about the origin',
      '90° anticlockwise about the origin',
      '180° about the origin',
      'Reflection in y = -x',
    ],
    correctIndex: 0,
    explanation: '360° − 270° = 90° in the opposite direction (clockwise).',
  },
  {
    id: 'rt-8',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'mcq',
    marks: 1,
    prompt: 'During a rotation about a centre C(2, -1) with angle 90°, which point is invariant?',
    hint: 'Which point stays pinned down while the rest of the plane turns?',
    options: ['(0, 0)', '(2, -1)', '(-1, 2)', '(-2, 1)'],
    correctIndex: 1,
    explanation: 'The centre of rotation C(2, -1) is the only invariant point.',
  },
  {
    id: 'rt-9',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'mcq',
    marks: 1,
    prompt: 'What construction line finds the centre of rotation between two matching points A and A′?',
    hint: 'Every centre is equidistant from A and A′.',
    options: [
      'The perpendicular bisector of segment AA′',
      'A ray through A and A′',
      'A line parallel to the x-axis',
      'A translation vector arrow',
    ],
    correctIndex: 0,
    explanation: 'The centre lies on the intersection of the perpendicular bisectors of two pairs of corresponding vertices.',
  },
  {
    id: 'rt-10',
    topic: 'rotations',
    topicLabel: 'Rotations',
    format: 'plot-point',
    marks: 2,
    prompt: 'Plot the image S′ of point S(-1, 3) after a 180° rotation about the origin (0, 0).',
    hint: 'Negate both coordinates of (-1, 3).',
    objectPolygon: [{ x: -1, y: 3 }],
    objectLabel: 'S(-1, 3)',
    centrePoint: { x: 0, y: 0 },
    centreLabel: 'Centre (0, 0)',
    expectedPoint: { x: 1, y: -3 },
    gridMin: -5,
    gridMax: 5,
    explanation: 'A half-turn about (0, 0) maps (-1, 3) to (1, -3).',
  },

  // =========================================================
  // ENLARGEMENTS (10 verified questions)
  // =========================================================
  {
    id: 'en-1',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'number',
    marks: 2,
    prompt: 'A polygon with an area of 14 cm² is enlarged with scale factor k = -2 about the origin. What is the area of the image?',
    math: '\\text{Area of Image} = k^2 \\times \\text{Area of Object}',
    hint: 'Area scales by k², and (-2)² is positive 4.',
    expectedNumber: 56,
    numberLabel: 'Area =',
    numberUnit: 'cm²',
    explanation: 'k² = (-2)² = 4. Image area = 14 × 4 = 56 cm².',
  },
  {
    id: 'en-2',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'coord',
    marks: 2,
    prompt: 'Point A(2, -1) is enlarged with scale factor k = 3 and centre (0, 0). Find A′.',
    hint: 'Multiply both coordinates by 3 when the centre is the origin.',
    expectedCoord: [6, -3],
    explanation: 'A′ = (3 × 2, 3 × (-1)) = (6, -3).',
  },
  {
    id: 'en-3',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'coord',
    marks: 2,
    prompt: 'Point B(4, 2) is enlarged with scale factor k = -1.5 about the origin (0, 0). Find B′.',
    hint: 'Multiply both coordinates by -1.5.',
    expectedCoord: [-6, -3],
    explanation: 'B′ = (-1.5 × 4, -1.5 × 2) = (-6, -3).',
  },
  {
    id: 'en-4',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'number',
    marks: 2,
    prompt: 'A shape has base 6 cm. Its enlarged image has base 15 cm on the same side of the centre. Find the scale factor k.',
    hint: 'Divide image length by object length.',
    expectedNumber: 2.5,
    numberLabel: 'k =',
    tolerance: 0.05,
    explanation: 'k = 15 / 6 = 2.5.',
  },
  {
    id: 'en-5',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'plot-point',
    marks: 2,
    prompt: 'Plot the image P′ of point P(2, 1) under enlargement scale factor k = 2 about the origin (0, 0).',
    hint: 'Double both the distance right and the distance up from (0, 0).',
    objectPolygon: [{ x: 2, y: 1 }],
    objectLabel: 'P(2, 1)',
    centrePoint: { x: 0, y: 0 },
    centreLabel: 'Centre (0, 0)',
    expectedPoint: { x: 4, y: 2 },
    gridMin: -2,
    gridMax: 6,
    explanation: 'P′ = (2 × 2, 2 × 1) = (4, 2).',
  },
  {
    id: 'en-6',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'mcq',
    marks: 1,
    prompt: 'Where does the image lie when the scale factor k is negative?',
    hint: 'Think about the direction along the ray from the centre.',
    options: [
      'On the same side of the centre as the object',
      'On the opposite side of the centre, inverted',
      'Directly on top of the object',
      'Reflected across the x-axis only',
    ],
    correctIndex: 1,
    explanation: 'A negative scale factor places the image on the opposite side of the centre and turns it upside down (180° inverted).',
  },
  {
    id: 'en-7',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'coord',
    marks: 2,
    prompt: 'Point D(3, 2) is enlarged by scale factor k = 2 about the centre C(1, 1). Find D′.',
    hint: 'Vector CD = (3-1, 2-1) = (2, 1). Double it to (4, 2), then add C(1, 1).',
    expectedCoord: [5, 3],
    centrePoint: { x: 1, y: 1 },
    explanation: 'D′ = (1 + 2(3-1), 1 + 2(2-1)) = (1+4, 1+2) = (5, 3).',
  },
  {
    id: 'en-8',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'mcq',
    marks: 1,
    prompt: 'An enlargement has scale factor k = 0.5. Which statement is true?',
    hint: 'Compare the interior angles and the side lengths.',
    options: [
      'Interior angles are halved and side lengths are halved.',
      'Interior angles stay equal and side lengths are halved.',
      'Interior angles stay equal and area is halved.',
      'The shape is congruent to the object.',
    ],
    correctIndex: 1,
    explanation: 'Similar shapes keep equal interior angles. Side lengths multiply by 0.5; area multiplies by 0.25.',
  },
  {
    id: 'en-9',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'number',
    marks: 2,
    prompt: 'An object has area 40 cm². After an enlargement of scale factor k = 0.5, what is the image area?',
    hint: 'Area scales by k² = (0.5)² = 0.25.',
    expectedNumber: 10,
    numberLabel: 'Area =',
    numberUnit: 'cm²',
    explanation: '40 × (0.5)² = 40 × 0.25 = 10 cm².',
  },
  {
    id: 'en-10',
    topic: 'enlargements',
    topicLabel: 'Enlargements',
    format: 'mcq',
    marks: 1,
    prompt: 'How do you locate the centre of enlargement from an object and its image?',
    hint: 'Connect matching corners with straight lines.',
    options: [
      'Find where straight lines through matching vertices intersect.',
      'Draw the perpendicular bisector of one side.',
      'Add the x-coordinates of two corners.',
      'Measure the area of both shapes.',
    ],
    correctIndex: 0,
    explanation: 'Rays drawn through corresponding vertices (A to A′, B to B′) meet at the centre of enlargement.',
  },

  // =========================================================
  // COMBINED TRANSFORMATIONS (10 verified questions)
  // =========================================================
  {
    id: 'cb-1',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'mcq',
    marks: 1,
    prompt: 'Which pair of transformations always produces the same final image when the order is reversed?',
    hint: 'Vector addition gives the same sum in either order.',
    options: [
      'A translation followed by a reflection',
      'Two successive translations',
      'A reflection in y = 0 followed by an enlargement',
      'A 90° rotation followed by a reflection',
    ],
    correctIndex: 1,
    explanation: 'Two translations are commutative: u + v = v + u always gives the same final image.',
  },
  {
    id: 'cb-2',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'coord',
    marks: 2,
    prompt: 'Point A(2, 3) is translated by the column vector below, then reflected in the x-axis. Find A″.',
    math: '\\begin{pmatrix} 1 \\\\ -2 \\end{pmatrix}',
    hint: 'First find A′ = (2+1, 3-2) = (3, 1), then reflect A′ across the x-axis.',
    expectedCoord: [3, -1],
    explanation: 'A′ = (3, 1). Reflecting (3, 1) across the x-axis gives A″(3, -1).',
  },
  {
    id: 'cb-3',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'coord',
    marks: 2,
    prompt: 'Same two moves, reversed! Point A(2, 3) is reflected in the x-axis first, then translated by the column vector below. Find the final image.',
    math: '\\begin{pmatrix} 1 \\\\ -2 \\end{pmatrix}',
    hint: 'First reflect (2, 3) across the x-axis to get (2, -3), then add the vector.',
    expectedCoord: [3, -5],
    explanation: 'Intermediate image = (2, -3). Adding the translation vector gives (3, -5). Notice this differs from (3, -1)!',
  },
  {
    id: 'cb-4',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'mcq',
    marks: 1,
    prompt: 'Reflecting a shape in the x-axis and then reflecting the intermediate image in the y-axis is equivalent to which single transformation?',
    hint: 'Trace (x, y) → (x, -y) → (-x, -y).',
    options: [
      'Rotation of 180° about the origin (0, 0)',
      'Rotation of 90° clockwise about (0, 0)',
      'Reflection in the line y = x',
      'Enlargement scale factor 2 about (0, 0)',
    ],
    correctIndex: 0,
    explanation: '(x, y) maps to (x, -y) then (-x, -y), which is a 180° half-turn about (0, 0).',
  },
  {
    id: 'cb-5',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'coord',
    marks: 2,
    prompt: 'Point P(1, 2) is rotated 90° anticlockwise about (0, 0) to P′, then enlarged by scale factor k = 2 about (0, 0) to P″. Find P″.',
    hint: 'First find P′ = (-2, 1), then multiply both coordinates by 2.',
    expectedCoord: [-4, 2],
    explanation: 'P′ = (-2, 1). Enlarging by k = 2 gives P″(-4, 2).',
  },
  {
    id: 'cb-6',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'mcq',
    marks: 1,
    prompt: 'When applying transformation T₁ followed by T₂ to an object P, what must T₂ act on?',
    hint: 'Combined transformations happen in a chain.',
    options: [
      'The original object P again',
      'The intermediate image P′ produced by T₁',
      'Only the origin (0, 0)',
      'The midpoint between P and the origin',
    ],
    correctIndex: 1,
    explanation: 'Always apply T₁ to P to obtain P′, then apply T₂ to P′ to obtain the final image P″.',
  },
  {
    id: 'cb-7',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'mcq',
    marks: 1,
    prompt: 'Reflecting in the line y = x and then reflecting in the line y = -x maps (x, y) to which coordinates?',
    hint: 'First (x, y) → (y, x), then swap and negate both.',
    options: ['(-x, -y)', '(x, -y)', '(-y, x)', '(y, -x)'],
    correctIndex: 0,
    explanation: '(x, y) → (y, x) → (-x, -y), which is a 180° rotation about the origin.',
  },
  {
    id: 'cb-8',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'plot-point',
    marks: 2,
    prompt: 'Point K(1, 3) is reflected in the y-axis to K′, then translated by the column vector below to K″. Plot K″.',
    math: '\\begin{pmatrix} 2 \\\\ -1 \\end{pmatrix}',
    hint: 'First reflect (1, 3) to (-1, 3), then add the column vector.',
    objectPolygon: [{ x: 1, y: 3 }],
    objectLabel: 'K(1, 3)',
    expectedPoint: { x: 1, y: 2 },
    gridMin: -4,
    gridMax: 5,
    explanation: 'K′ = (-1, 3). Translating by the vector gives K″(1, 2).',
  },
  {
    id: 'cb-9',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'vector',
    marks: 2,
    prompt: 'A shape is translated by the first column vector and then by the second column vector shown below. State the single equivalent column vector.',
    math: '\\begin{pmatrix} -2 \\\\ 5 \\end{pmatrix} \\text{ then } \\begin{pmatrix} 6 \\\\ -3 \\end{pmatrix}',
    hint: 'Add the top components and add the bottom components.',
    expectedVector: [4, 2],
    explanation: 'Top: -2 + 6 = 4. Bottom: 5 + (-3) = 2.',
  },
  {
    id: 'cb-10',
    topic: 'combined',
    topicLabel: 'Combined Transformations',
    format: 'coord',
    marks: 2,
    prompt: 'Point M(2, 1) is enlarged by k = 2 about (0, 0) to M′, then reflected in the line y = x to M″. Find M″.',
    hint: 'M′ = (4, 2). Now swap x and y.',
    expectedCoord: [2, 4],
    explanation: 'M′ = (4, 2). Reflecting in y = x swaps the coordinates to give M″(2, 4).',
  },
];

export const pickRandomMixedAssessment = (count = 10): AssessmentQuestion[] => {
  // Guarantee balanced coverage: 2 from each of the 5 topics for a 10-question exam
  const selected: AssessmentQuestion[] = [];
  const perTopic = Math.max(1, Math.floor(count / ASSESSMENT_TOPICS.length));
  ASSESSMENT_TOPICS.forEach(t => {
    const pool = ASSESSMENT_BANK.filter(q => q.topic === t.id);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    selected.push(...shuffled.slice(0, perTopic));
  });
  return selected.sort(() => Math.random() - 0.5).slice(0, count);
};
