/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Point } from '../engine/mathEngine';
import { QuizQuestion } from '../components/common/LessonTemplate';

export interface SubtopicLessonConfig {
  id: string;
  title: string;
  subtitle: string;
  whatYouWillLearn: string[];
  conceptExplanation: string;
  conceptMath?: string;
  visualType?: 'congruency-similarity';
  properties?: string[];
  gridConfig: {
    objectPolygon: Point[];
    imagePolygon: Point[];
    objectLabel?: string;
    imageLabel?: string;
    objectVertexLabels?: string[];
    imageVertexLabels?: string[];
    vector?: [number, number];
    mirrorLine?: { type: 'axis' | 'vertical' | 'horizontal' | 'diagonal'; value?: number; name?: string };
    centrePoint?: Point;
    centreLabel?: string;
    showConstructionRays?: boolean;
  };
  guidedExample: {
    problemStatement: string;
    steps: { title: string; explanation: string; math?: string }[];
  };
  examApproach: string[];
  commonMistakes?: { mistake: string; correction: string }[];
  quizQuestions: QuizQuestion[];
  prevPath: string;
  nextPath: string;
}

export const subtopicsData: Record<string, SubtopicLessonConfig> = {
  // 1. Introduction Subtopics
  '/intro/plane': {
    id: 'intro-plane',
    title: 'The Coordinate Grid',
    subtitle: 'Read x, then y, to find a point',
    whatYouWillLearn: [
      'Plot and read points in all four quadrants.',
      'Know that the axes meet at the origin (0, 0).',
      'Use positive and negative numbers to move along the axes.'
    ],
    conceptExplanation: 'A coordinate grid has a horizontal x-axis and a vertical y-axis. They meet at the origin (0, 0). Write a point as (x, y): move across by x, then up or down by y.',
    conceptMath:'P(x, y): \\quad x \\text{ across}, \\quad y \\text{ up or down}',
    properties: [
      'Quadrant I: x > 0, y > 0 (Top-right)',
      'Quadrant II: x < 0, y > 0 (Top-left)',
      'Quadrant III: x < 0, y < 0 (Bottom-left)',
      'Quadrant IV: x > 0, y < 0 (Bottom-right)'
    ],
    gridConfig: {
      objectPolygon: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 3, y: 4 }],
      imagePolygon: [{ x: -5, y: 1 }, { x: -2, y: 1 }, { x: -4, y: 4 }],
      objectLabel: 'Quadrant I Shape',
      imageLabel: 'Quadrant II Shape',
      showConstructionRays: false,
    },
    guidedExample: {
      problemStatement: 'State the quadrant and coordinates of the midpoint between $A(-4, 2)$ and $B(2, -6)$.',
      steps: [
        { title: 'Calculate midpoint x-coordinate', explanation: 'Average the x-values: $x = \\frac{-4 + 2}{2} = \\frac{-2}{2} = -1$.' },
        { title: 'Calculate midpoint y-coordinate', explanation: 'Average the y-values: $y = \\frac{2 + (-6)}{2} = \\frac{-4}{2} = -2$.' },
        { title: 'Determine quadrant', explanation: 'Both coordinates are negative, so $M(-1, -2)$ lies in Quadrant III.', math: 'M(-1, -2) \\in \\text{Quadrant III}' }
      ]
    },
    examApproach: [
      'Always read the horizontal x-axis first, then the vertical y-axis.',
      'Double-check scale increments (e.g. 1 cm = 1 unit or 2 cm = 1 unit on CXC grid papers).'
    ],
    quizQuestions: [
      {
        question: 'In which quadrant does the point (-3, 5) lie?',
        options: ['Quadrant I', 'Quadrant II', 'Quadrant III', 'Quadrant IV'],
        correctIndex: 1,
        explanation: 'x is negative and y is positive, which is Quadrant II.'
      }
    ],
    prevPath: '/intro/object',
    nextPath: '/intro/orientation'
  },

  '/intro/orientation': {
    id: 'intro-orientation',
    title: 'Which Way a Shape Faces',
    subtitle: 'Spot when a shape has flipped',
    whatYouWillLearn: [
      'Follow the corners in matching letter order (for example, A to B to C, then P to Q to R).',
      'Tell whether a transformation keeps the shape facing the same way or flips it.',
      'Use a flip in vertex order to spot a reflection immediately.'
    ],
    conceptExplanation: 'Orientation is the direction you go around a shape when following its matching corners in order. Put your finger on the first corner, move to the second, then the third. On Object ABC on the grid, moving $A \\to B \\to C$ goes anticlockwise. On its mirror image PQR, moving through the matching corners $P \\to Q \\to R$ goes clockwise. Whenever the direction reverses (from anticlockwise to clockwise, or clockwise to anticlockwise), the shape has been flipped by a reflection. Slides (translations), turns (rotations), and enlargements keep the corner order the same.',
    conceptMath: '\\text{Same way: } A \\to B \\to C \\text{ (ACW)} \\implies \\text{Image stays ACW} \\qquad \\text{Flipped: } A \\to B \\to C \\text{ (ACW)} \\implies P \\to Q \\to R \\text{ (CW)}',
    properties: [
      'Translations: slide the shape without turning or flipping, so vertex order stays the same.',
      'Rotations: turn the shape around a centre, so vertex order stays the same.',
      'Reflections: flip the shape across a mirror line, reversing vertex order (clockwise becomes anticlockwise).',
      'Enlargements: change size while keeping the vertex order the same.'
    ],
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 2, y: 4 }],
      imagePolygon: [{ x: -1, y: 1 }, { x: -4, y: 1 }, { x: -2, y: 4 }],
      objectLabel: 'Object ABC',
      imageLabel: 'Image PQR',
      objectVertexLabels: ['A', 'B', 'C'],
      imageVertexLabels: ['P', 'Q', 'R'],
      mirrorLine: { type: 'axis', name: 'y-axis' },
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Triangle ABC is mapped onto Triangle PQR on the grid, where A maps to P, B maps to Q, and C maps to R. Both triangles have the same side lengths. Moving $A \\to B \\to C$ goes anticlockwise, while moving $P \\to Q \\to R$ goes clockwise. What type of transformation took place?',
      steps: [
        { title: 'Compare size and shape', explanation: 'Object ABC and Image PQR have the exact same side lengths and angles.' },
        { title: 'Trace the corner order', explanation: 'From $A(1, 1) \\to B(4, 1) \\to C(2, 4)$ goes anticlockwise. On the image, $P(-1, 1) \\to Q(-4, 1) \\to R(-2, 4)$ goes clockwise.' },
        { title: 'Identify the transformation', explanation: 'Because the vertex order reversed while the size stayed the same, the shape was flipped by a reflection across the y-axis.' }
      ]
    },
    examApproach: [
      'Place your pencil on the first corner of the object and trace A -> B -> C to see whether it goes clockwise or anticlockwise.',
      'Trace the matching corners on the image (P -> Q -> R or A\' -> B\' -> C\'). If the direction reverses, it is a reflection.'
    ],
    quizQuestions: [
      {
        question: 'When tracing corners in matching order, which transformation flips the shape so clockwise becomes anticlockwise?',
        options: ['Translation', 'Rotation', 'Reflection', 'Enlargement'],
        correctIndex: 2,
        explanation: 'A reflection produces a mirror image, so tracing matching corners goes in the opposite direction.'
      }
    ],
    prevPath: '/intro/plane',
    nextPath: '/intro/congruency'
  },

  '/intro/congruency': {
    id: 'intro-congruency',
    title: 'Same Size or Similar Shape',
    subtitle: 'What stays the same and what can change',
    whatYouWillLearn: [
      'Recognise that congruent shapes have the exact same shape and the exact same size.',
      'Recognise that similar shapes have the same interior angles but can be different sizes.',
      'Identify when two shapes are similar but not congruent.'
    ],
    conceptExplanation: 'Two shapes are congruent when they are an exact match in both shape and size — all matching side lengths are equal and all matching interior angles are equal. Two shapes are similar when they are the same shape (all matching interior angles are equal), even if one shape is larger or smaller than the other. Notice an important rule: if two shapes have all the same interior angles but are different sizes, they are similar, NOT congruent.',
    visualType: 'congruency-similarity',
    properties: [
      'Congruent shapes: equal matching angles AND equal matching side lengths (same shape, same size).',
      'Similar shapes: equal matching angles and sides scaled by the same number (same shape, size may differ).',
      'All congruent shapes are also similar, because their scale factor is 1.',
      'Shapes with equal interior angles and different sizes are similar, not congruent.'
    ],
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
      imagePolygon: [{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 6 }],
      objectLabel: 'Original Triangle (Sides 2, 2, 2√2)',
      imageLabel: 'Similar Triangle (Sides 4, 4, 4√2)',
      objectVertexLabels: ['A', 'B', 'C'],
      imageVertexLabels: ['P', 'Q', 'R'],
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Triangle T has side lengths 3 cm, 4 cm and 5 cm. Triangle U has the same interior angles, with side lengths 6 cm, 8 cm and 10 cm. Are T and U congruent or similar? Find the ratio comparing their sides.',
      steps: [
        { title: 'Compare matching side ratios', explanation: 'Divide each side of U by the matching side of T: $\\frac{6}{3} = \\frac{8}{4} = \\frac{10}{5} = 2$. Every side is multiplied by $2$.' },
        { title: 'Check angles and size', explanation: 'Both triangles have the exact same interior angles, so they have the same shape, but Triangle U is twice as wide and twice as tall.' },
        { title: 'Conclude congruent or similar', explanation: 'Because the interior angles are equal but the sizes are different, Triangle T and Triangle U are similar, not congruent.' }
      ]
    },
    examApproach: [
      'Check the interior angles first: if they do not match, the shapes are neither congruent nor similar.',
      'Next check the matching side lengths: if all ratios equal $1$, the shapes are congruent; if all ratios equal another constant like $2$ or $\\frac{1}{2}$, they are similar but not congruent.'
    ],
    quizQuestions: [
      {
        question: 'Two triangles have the exact same interior angles (30°, 60°, and 90°), but the second triangle has sides twice as long as the first. How should you describe them?',
        options: [
          'Similar, but not congruent',
          'Congruent, because the angles match',
          'Neither similar nor congruent',
          'Congruent only if flipped'
        ],
        correctIndex: 0,
        explanation: 'Equal interior angles give the same shape (similar), while different side lengths mean they are different sizes (not congruent).'
      },
      {
        question: 'Which statement describes two congruent shapes?',
        options: [
          'Same shape and exact same size',
          'Same interior angles but one is larger',
          'Same area only, with different angles',
          'Different angles and different side lengths'
        ],
        correctIndex: 0,
        explanation: 'Congruent shapes match completely in both shape (angles) and size (side lengths).'
      }
    ],
    prevPath: '/intro/orientation',
    nextPath: '/translations/understanding'
  },

  '/intro/approach': {
    id: 'intro-approach',
    title: 'How to Approach CSEC Questions',
    subtitle: 'A clear checklist for complete transformation descriptions',
    whatYouWillLearn: [
      'Identify both the object and the image before naming the transformation.',
      'State every detail required for Translations, Reflections, Rotations, and Enlargements.',
      'Avoid the most common CSEC Paper 02 mark losses.'
    ],
    conceptExplanation: 'A complete CSEC answer must clearly state the object, the image, the single transformation name, and all required geometric details for that transformation. Never omit the object and image names, and always write translation vectors as column vectors.',
    conceptMath: '\\text{Translation: Vector } \\begin{pmatrix} a \\\\ b \\end{pmatrix}; \\quad \\text{Reflection: Mirror Line } L; \\quad \\text{Rotation: Centre, Angle, Direction}; \\quad \\text{Enlargement: Centre, Scale Factor } k',
    properties: [
      'Object & Image: explicitly name which shape is the object and which is the image (e.g. maps $T$ onto $T\'$).',
      'Translation: state "Translation", the object and image, and the column vector $\\begin{pmatrix} a \\\\ b \\end{pmatrix}$.',
      'Reflection: state "Reflection", the object and image, and the exact mirror line equation (e.g. $x = 2$ or $y = -x$).',
      'Rotation: state "Rotation", the object and image, the centre $(h, k)$, the angle, and direction (clockwise or anticlockwise).',
      'Enlargement: state "Enlargement", the object and image, the centre $(h, k)$, and the signed scale factor $k$ (including negative or fractional $k$).'
    ],
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 3 }],
      imagePolygon: [{ x: 4, y: 2 }, { x: 7, y: 2 }, { x: 4, y: 4 }],
      objectLabel: 'Object T',
      imageLabel: "Image T'",
      objectVertexLabels: ['A', 'B', 'C'],
      imageVertexLabels: ["A'", "B'", "C'"],
      vector: [3, 1],
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Describe fully the single transformation that maps Object $T$ onto Image $T\'$.',
      steps: [
        { title: 'Name the object and image and check size', explanation: 'Object $T$ maps onto Image $T\'$. Both shapes are congruent and face the same way without turning or flipping, so it is a translation.' },
        { title: 'Find the column vector', explanation: 'Compare matching vertices: $A(1, 1) \\to A\'(4, 2)$. Horizontal change $= 4 - 1 = 3$; vertical change $= 2 - 1 = 1$.' },
        { title: 'Write complete description', explanation: 'A translation of Object $T$ onto Image $T\'$ by the column vector:', math: '\\begin{pmatrix} 3 \\\\ 1 \\end{pmatrix}' }
      ]
    },
    examApproach: [
      'Always state both the object and the image in your final sentence (for example, "maps triangle T onto triangle T\'").',
      'Never write two transformations when asked for a SINGLE transformation.',
      'For Enlargements, always check whether the image is upside down on the other side of the centre (negative $k$) or smaller than the object (fractional $k$).'
    ],
    quizQuestions: [
      {
        question: 'A student writes: "The shape was shifted 3 units right and 2 units down." What two things are missing for full CSEC marks?',
        options: [
          'They must name the object and image, write "Translation", and give the column vector $\\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix}$',
          'They needed to give an angle and direction',
          'They needed to draw enlargement rays from the origin',
          'They needed to provide a transformation matrix'
        ],
        correctIndex: 0,
        explanation: 'Use the formal word Translation, state both the object and image, and write the movement as a stacked column vector.'
      }
    ],
    prevPath: '/enlargements/practice',
    nextPath: '/assessment'
  },

  // 2. Translations Subtopics
  '/translations/points': {
    id: 'trans-points',
    title: 'Translating Points and Shapes',
    subtitle: 'Move points to their images, or work backwards',
    whatYouWillLearn: [
      'Translate individual coordinate points using vector addition.',
      'Work backwards from the image to find the original point: object = image − vector.',
      'Map multi-vertex polygons onto the coordinate plane.'
    ],
    conceptExplanation: 'To translate any point $P(x, y)$ by column vector $\\begin{pmatrix} a \\\\ b \\end{pmatrix}$, add $a$ to $x$ and add $b$ to $y$. To reverse the process when given the image $P\'(x\', y\')$ and column vector $\\begin{pmatrix} a \\\\ b \\end{pmatrix}$, subtract the vector from the image.',
    conceptMath:'(x\', y\') = (x + a, y + b) \\iff (x, y) = (x\' - a, y\' - b)',
    gridConfig: {
      objectPolygon: [{ x: -3, y: 1 }, { x: -1, y: 1 }, { x: -3, y: 4 }],
      imagePolygon: [{ x: 1, y: -2 }, { x: 3, y: -2 }, { x: 1, y: 1 }],
      objectLabel: 'Object P',
      imageLabel: "Image Q",
      vector: [4, -3],
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Point $B\'(1, 5)$ is the image of $B$ after translation by column vector $\\begin{pmatrix} -3 \\\\ 4 \\end{pmatrix}$. Find the coordinates of $B$.',
      steps: [
        { title: 'Set up reverse equation', explanation: 'Object = Image - Vector.' },
        { title: 'Calculate x-coordinate', explanation: 'x = 1 - (-3) = 1 + 3 = 4.' },
        { title: 'Calculate y-coordinate', explanation: 'y = 5 - 4 = 1.' },
        { title: 'State coordinates', explanation: 'B has coordinates (4, 1).' }
      ]
    },
    examApproach: [
      'To find Image: Add vector to Object.',
      'To find Object: Subtract vector from Image.'
    ],
    quizQuestions: [
      {
        question: 'If the image of point Q is $Q\'(2, -3)$ under translation vector $\\begin{pmatrix} 5 \\\\ -1 \\end{pmatrix}$, what is point Q?',
        options: ['(-3, -2)', '(7, -4)', '(3, 2)', '(-3, -4)'],
        correctIndex: 0,
        explanation: 'Q = (2 - 5, -3 - (-1)) = (-3, -2).'
      }
    ],
    prevPath: '/translations/vectors',
    nextPath: '/translations/properties'
  },

  '/translations/properties': {
    id: 'trans-properties',
    title: 'Checking a Translation',
    subtitle: 'Every point moves by the same vector',
    whatYouWillLearn: [
      'Check that matching points move the same number of units.',
      'Use the translation vector to check each vertex.',
      'Recognise that a translation keeps the shape the same size.'
    ],
    conceptExplanation: 'A translation moves every point by the same vector. If one vertex moves 5 units right and 3 units up, every other vertex must move 5 units right and 3 units up too.',
    conceptMath: '\\begin{pmatrix} x\' \\\\ y\' \\end{pmatrix} = \\begin{pmatrix} x \\\\ y \\end{pmatrix} + \\begin{pmatrix} a \\\\ b \\end{pmatrix}',
    gridConfig: {
      objectPolygon: [{ x: -4, y: -2 }, { x: -1, y: -2 }, { x: -3, y: 1 }],
      imagePolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 2, y: 4 }],
      objectLabel: 'Object',
      imageLabel: 'Image',
      vector: [5, 3],
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Point $A(-4, -2)$ moves to $A\'(1, 1)$. Check whether point $B(-1, -2)$ moves to $B\'(4, 1)$ under the same translation.',
      steps: [
        { title: 'Find the vector from A', explanation: 'The x-value changes by $1 - (-4) = 5$. The y-value changes by $1 - (-2) = 3$, giving column vector $\\begin{pmatrix} 5 \\\\ 3 \\end{pmatrix}$.' },
        { title: 'Check point B', explanation: 'Add $\\begin{pmatrix} 5 \\\\ 3 \\end{pmatrix}$ to $B(-1, -2)$: $(-1 + 5, -2 + 3) = (4, 1)$, so it matches $B\'$.' },
        { title: 'Conclude', explanation: 'Both points move by the same column vector, so the translation is consistent.' }
      ]
    },
    examApproach: [
      'Compare the x-change and y-change for matching points.',
      'Check that every matching pair has the same translation vector.'
    ],
    quizQuestions: [
      {
        question: 'A(1, 2) maps to A\'(4, 0), and B(3, 2) maps to B\'(6, 0). What translation vector moves both points?',
        options: [
          '$\\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix}$',
          '$\\begin{pmatrix} -3 \\\\ 2 \\end{pmatrix}$',
          '$\\begin{pmatrix} 4 \\\\ 0 \\end{pmatrix}$',
          '$\\begin{pmatrix} 2 \\\\ 3 \\end{pmatrix}$'
        ],
        correctIndex: 0,
        explanation: 'Both points move 3 units right and 2 units down, giving column vector $\\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix}$.'
      }
    ],
    prevPath: '/translations/points',
    nextPath: '/translations/practice'
  },

  '/translations/practice': {
    id: 'trans-practice',
    title: 'Translation Examination Practice',
    subtitle: 'Comprehensive CSEC exam problems on translations',
    whatYouWillLearn: [
      'Solve multi-part CSEC translation questions.',
      'Graph translated figures on coordinate grids.',
      'Write the translation vector as a vertical column.'
    ],
    conceptExplanation: 'Review how to move vertices, find translation vectors, work backwards and describe each move clearly.',
    conceptMath:'\\begin{pmatrix} x\' \\\\ y\' \\end{pmatrix} = \\begin{pmatrix} x \\\\ y \\end{pmatrix} + \\begin{pmatrix} a \\\\ b \\end{pmatrix}',
    gridConfig: {
      objectPolygon: [{ x: 2, y: -3 }, { x: 5, y: -3 }, { x: 4, y: -1 }],
      imagePolygon: [{ x: -2, y: 2 }, { x: 1, y: 2 }, { x: 0, y: 4 }],
      objectLabel: 'Shape A',
      imageLabel: "Shape A'",
      vector: [-4, 5],
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Shape A has vertices (2, -3), (5, -3), and (4, -1). It is translated to A\' with vertices (-2, 2), (1, 2), and (0, 4). Write down the vector that translates A to A\'.',
      steps: [
        { title: 'Pick corresponding vertex', explanation: '(2, -3) maps to (-2, 2).' },
        { title: 'Find horizontal change', explanation: '-2 - 2 = -4.' },
        { title: 'Find vertical change', explanation: '2 - (-3) = 5.' },
        { title: 'Write column vector', explanation: 'The column vector is:', math: '\\begin{pmatrix} -4 \\\\ 5 \\end{pmatrix}' }
      ]
    },
    examApproach: [
      'Write the vector in vertical column brackets like $\\begin{pmatrix} -4 \\\\ 5 \\end{pmatrix}$. Writing $(-4, 5)$ horizontally may cost 1 mark.'
    ],
    quizQuestions: [
      {
        question: 'Which vector translates point (-1, 4) to (3, -2)?',
        options: [
          '$\\begin{pmatrix} 4 \\\\ -6 \\end{pmatrix}$',
          '$\\begin{pmatrix} -4 \\\\ 6 \\end{pmatrix}$',
          '$\\begin{pmatrix} 2 \\\\ 2 \\end{pmatrix}$',
          '$\\begin{pmatrix} 4 \\\\ 2 \\end{pmatrix}$'
        ],
        correctIndex: 0,
        explanation: '$3 - (-1) = 4$ horizontally and $-2 - 4 = -6$ vertically, giving $\\begin{pmatrix} 4 \\\\ -6 \\end{pmatrix}$.'
      }
    ],
    prevPath: '/translations/properties',
    nextPath: '/reflections/understanding'
  },

  // 3. Reflections Subtopics
  '/reflections/axes': {
    id: 'ref-axes',
    title: 'Horizontal & Vertical Mirror Lines',
    subtitle: 'Reflections in x-axis, y-axis, and parallel lines x = a and y = b',
    whatYouWillLearn: [
      'Reflect across the x-axis (line y = 0): (x, y) -> (x, -y).',
      'Reflect across the y-axis (line x = 0): (x, y) -> (-x, y).',
      'Reflect across any vertical mirror line x = a or horizontal mirror line y = b.'
    ],
    conceptExplanation: 'When reflecting in the x-axis, the x-coordinate stays unchanged and the y-coordinate changes sign. In the y-axis, the y-coordinate stays unchanged and x changes sign. For line x = a, the distance from x to a is reflected on the opposite side: x\' = 2a - x.',
    conceptMath:'\\text{x-axis: } (x, -y); \\quad \\text{y-axis: } (-x, y); \\quad x=a: (2a - x, y); \\quad y=b: (x, 2b - y)',
    gridConfig: {
      objectPolygon: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 3, y: 4 }],
      imagePolygon: [{ x: 2, y: -1 }, { x: 5, y: -1 }, { x: 3, y: -4 }],
      objectLabel: 'Object',
      imageLabel: "Image in y = 0",
      mirrorLine: { type: 'axis', name: 'x-axis (y = 0)' },
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Point P(5, -2) is reflected in the vertical line x = 2. Find the coordinates of P\'.',
      steps: [
        { title: 'Calculate distance to mirror line', explanation: 'Distance from x = 5 to x = 2 is 5 - 2 = 3 units.' },
        { title: 'Step 3 units left of line x = 2', explanation: '2 - 3 = -1.' },
        { title: 'Vertical coordinate unchanged', explanation: 'y stays -2, so P\' = (-1, -2).' }
      ]
    },
    examApproach: [
      'Remember: The equation of the x-axis is y = 0. The equation of the y-axis is x = 0. Do not swap them!'
    ],
    quizQuestions: [
      {
        question: 'What is the reflection of point (-4, 7) in the x-axis?',
        options: ['(-4, -7)', '(4, 7)', '(4, -7)', '(-7, 4)'],
        correctIndex: 0,
        explanation: 'In the x-axis, x remains unchanged and y changes sign: (-4, -7).'
      }
    ],
    prevPath: '/reflections/understanding',
    nextPath: '/reflections/diagonal'
  },

  '/reflections/diagonal': {
    id: 'ref-diagonal',
    title: 'Diagonal Mirror Lines: y = x and y = -x',
    subtitle: 'Swapping coordinates and sign inversion across 45° lines',
    whatYouWillLearn: [
      'Reflect across the line y = x using the swap rule (x, y) -> (y, x).',
      'Reflect across the line y = -x using the rule (x, y) -> (-y, -x).',
      'Check that the mirror line is halfway between A and A′ and meets the line between them at a right angle.'
    ],
    conceptExplanation: 'The diagonal lines y = x and y = -x pass through the origin at 45°. Reflecting in y = x interchanges the coordinates: (x, y) becomes (y, x). Reflecting in y = -x interchanges and negates both coordinates: (x, y) becomes (-y, -x).',
    conceptMath:'(x, y) \\xrightarrow{\\text{in } y = x} (y, x), \\qquad (x, y) \\xrightarrow{\\text{in } y = -x} (-y, -x)',
    gridConfig: {
      objectPolygon: [{ x: 1, y: 3 }, { x: 4, y: 3 }, { x: 2, y: 5 }],
      imagePolygon: [{ x: 3, y: 1 }, { x: 3, y: 4 }, { x: 5, y: 2 }],
      objectLabel: 'Object',
      imageLabel: "Image in y = x",
      mirrorLine: { type: 'diagonal', name: 'line y = x' },
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Point A(-3, 5) is reflected in the line y = x. Find A\'.',
      steps: [
        { title: 'Apply the y = x rule', explanation: 'Swap x and y coordinates: (x, y) -> (y, x).' },
        { title: 'Substitute values', explanation: 'x = -3 becomes new y; y = 5 becomes new x.' },
        { title: 'State coordinates', explanation: 'A\' = (5, -3).' }
      ]
    },
    examApproach: [
      'On graph paper, draw the line y = x passing through (0,0), (1,1), (2,2), (-3,-3).',
      'Count diagonally to the line, then count the same distance on the other side.'
    ],
    quizQuestions: [
      {
        question: 'What is the image of point (2, -6) after reflection in the line y = -x?',
        options: ['(6, -2)', '(-6, 2)', '(-2, 6)', '(2, 6)'],
        correctIndex: 0,
        explanation: '(x, y) -> (-y, -x): -(-6) = 6 and -(2) = -2, giving (6, -2).'
      }
    ],
    prevPath: '/reflections/axes',
    nextPath: '/reflections/images'
  },

  '/reflections/images': {
    id: 'ref-images',
    title: 'Finding a Mirror Line',
    subtitle: 'Find the line halfway between matching points',
    whatYouWillLearn: [
      'Find the mirror line from the object and its image.',
      'Use the midpoint formula to locate points on the mirror line.',
      'Check that the mirror line meets the line between matching points at a right angle.'
    ],
    conceptExplanation: 'Join a corner to its matching image corner. The mirror line sits halfway between them and meets the line between them at a right angle. Use two matching pairs to check the line.',
    conceptMath:'\\text{Midpoint } M = \\left( \\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2} \\right), \\quad m_{\\text{mirror}} = -\\frac{1}{m_{AA\'}}',
    gridConfig: {
      objectPolygon: [{ x: 1, y: 2 }, { x: 4, y: 2 }, { x: 2, y: 5 }],
      imagePolygon: [{ x: 5, y: 2 }, { x: 8, y: 2 }, { x: 6, y: 5 }],
      objectLabel: 'A',
      imageLabel: "A'",
      mirrorLine: { type: 'vertical', value: 3, name: 'line x = 3' },
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'A(1, 4) is reflected onto A\'(5, 4). Find the equation of the mirror line.',
      steps: [
        { title: 'Examine coordinate changes', explanation: 'y is constant at 4; x changes from 1 to 5.' },
        { title: 'Find midpoint of x', explanation: '$x = \\frac{1 + 5}{2} = \\frac{6}{2} = 3$.' },
        { title: 'State line equation', explanation: 'The line is vertical: $x = 3$.' }
      ]
    },
    examApproach: [
      'If y-coordinates are equal, the mirror line is vertical: $x = \\frac{x_1 + x_2}{2}$.',
      'If x-coordinates are equal, the mirror line is horizontal: $y = \\frac{y_1 + y_2}{2}$.'
    ],
    quizQuestions: [
      {
        question: 'Point (3, 7) maps to (3, -1) under a reflection. What is the equation of the mirror line?',
        options: ['y = 3', 'x = 3', 'y = 4', 'y = 0'],
        correctIndex: 0,
        explanation: 'x is unchanged. Midpoint of y: $\\frac{7 + (-1)}{2} = 3$. The mirror line is $y = 3$.'
      }
    ],
    prevPath: '/reflections/diagonal',
    nextPath: '/reflections/properties'
  },

  '/reflections/properties': {
    id: 'ref-properties',
    title: 'How Reflections Work',
    subtitle: 'The mirror line sits halfway between matching points',
    whatYouWillLearn: [
      'Check that matching points are the same distance from the mirror line.',
      'Use a right angle to check the distance to the mirror line.',
      'Recognise that a reflection flips the order of the vertices.'
    ],
    conceptExplanation: 'In a reflection, the mirror line is halfway between each point and its image. The line joining matching points meets the mirror line at a right angle. Reflections keep lengths the same and flip the shape.',
    conceptMath: '\\text{The mirror line sits halfway between matching points, at a right angle}',
    gridConfig: {
      objectPolygon: [{ x: 0, y: 1 }, { x: 3, y: 1 }, { x: 0, y: 4 }],
      imagePolygon: [{ x: 0, y: 1 }, { x: -3, y: 1 }, { x: 0, y: 4 }],
      objectLabel: 'Object',
      imageLabel: 'Reflected image',
      mirrorLine: { type: 'axis', name: 'y-axis (x = 0)' },
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Point A(3, 5) is reflected in the line x = 1. Find the image point.',
      steps: [
        { title: 'Measure to the mirror line', explanation: 'A is 2 units to the right of x = 1.' },
        { title: 'Move the same distance across', explanation: 'The image is 2 units to the left of x = 1, so its x-coordinate is -1.' },
        { title: 'Keep the other coordinate', explanation: 'The y-coordinate stays 5. The image is (-1, 5).' }
      ]
    },
    examApproach: [
      'Find the distance from a point to the mirror line.',
      'Place its image the same distance on the other side.'
    ],
    quizQuestions: [
      {
        question: 'Point (5, 1) is reflected in the line y = 3. What is its image?',
        options: ['(5, 5)', '(1, 5)', '(5, -1)', '(3, 1)'],
        correctIndex: 0,
        explanation: 'The point is 2 units below y = 3, so its image is 2 units above the line: (5, 5).'
      }
    ],
    prevPath: '/reflections/images',
    nextPath: '/reflections/practice'
  },

  '/reflections/practice': {
    id: 'ref-practice',
    title: 'Reflection Examination Practice',
    subtitle: 'Complete description practice',
    whatYouWillLearn: [
      'Practise complete reflection descriptions.',
      'Plot reflected images on graph paper accurately.',
      'State mirror lines using correct algebraic equations.'
    ],
    conceptExplanation: 'A complete reflection description names the reflection and identifies its mirror line (for example, the line x = 2 or the y-axis). Follow the mark allocation given in each question.',
    conceptMath:'\\text{Reflection in the line } y = mx + c',
    gridConfig: {
      objectPolygon: [{ x: -3, y: 2 }, { x: -1, y: 2 }, { x: -2, y: 5 }],
      imagePolygon: [{ x: 1, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 5 }],
      objectLabel: 'T',
      imageLabel: "T'",
      mirrorLine: { type: 'vertical', value: 0, name: 'y-axis (x = 0)' },
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Describe fully the single transformation that maps T onto T\'.',
      steps: [
        { title: 'Check size and whether the shape flipped', explanation: 'The side lengths are the same, but the shape has flipped. It is a reflection.' },
        { title: 'Find mirror line', explanation: 'Midpoint of (-2, 5) and (2, 5) is (0, 5). The mirror line is the y-axis (x = 0).' },
        { title: 'Write full description', explanation: 'Reflection in the y-axis (or line x = 0).' }
      ]
    },
    examApproach: [
      'Writing just "Reflection" gets only 1 mark. You MUST specify the mirror line equation for the 2nd mark.'
    ],
    quizQuestions: [
      {
        question: 'Which is the full, correct CSEC description for mapping (2, 3) to (-2, 3)?',
        options: ['Reflection in the line x = 0 (y-axis)', 'Reflection', 'Flip across the vertical line', 'Rotation 180°'],
        correctIndex: 0,
        explanation: 'Must include "Reflection" and the specific mirror line equation "x = 0".'
      }
    ],
    prevPath: '/reflections/properties',
    nextPath: '/rotations/understanding'
  },

  // 4. Rotations Subtopics
  '/rotations/origin': {
    id: 'rot-origin',
    title: 'Rotations About the Origin (0, 0)',
    subtitle: 'Quarter turns and half turns about (0, 0)',
    whatYouWillLearn: [
      'Apply 90° anticlockwise rule: (x, y) -> (-y, x).',
      'Apply 90° clockwise rule: (x, y) -> (y, -x).',
      'Apply 180° rule: (x, y) -> (-x, -y).'
    ],
    conceptExplanation: 'When rotating about the origin (0, 0), algebraic coordinate rules provide rapid solutions: 90° anticlockwise swaps coordinates and negates the new x; 90° clockwise swaps coordinates and negates the new y; 180° negates both coordinates without swapping.',
    conceptMath:'90^\\circ \\text{ ACW: } (-y, x), \\quad 90^\\circ \\text{ CW: } (y, -x), \\quad 180^\\circ: (-x, -y)',
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 3 }],
      imagePolygon: [{ x: -1, y: 1 }, { x: -1, y: 4 }, { x: -3, y: 1 }],
      objectLabel: 'Object',
      imageLabel: '90° ACW',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Origin (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Rotate point P(3, 4) through 90° clockwise about the origin.',
      steps: [
        { title: 'Identify rule', explanation: '90° clockwise rule is (x, y) -> (y, -x).' },
        { title: 'Apply rule', explanation: 'x = 3, y = 4 -> (4, -3).' },
        { title: 'State coordinates', explanation: 'P\' = (4, -3).' }
      ]
    },
    examApproach: [
      'Note: 270° clockwise is identical to 90° anticlockwise.',
      '180° clockwise is identical to 180° anticlockwise (direction does not need to be specified for 180°).'
    ],
    quizQuestions: [
      {
        question: 'What is the image of (-2, 5) rotated 90° anticlockwise about (0, 0)?',
        options: ['(-5, -2)', '(5, 2)', '(-5, 2)', '(2, -5)'],
        correctIndex: 0,
        explanation: '(-y, x) = (-(5), -2) = (-5, -2).'
      }
    ],
    prevPath: '/rotations/understanding',
    nextPath: '/rotations/centres'
  },

  '/rotations/centres': {
    id: 'rot-centres',
    title: 'Rotations About Other Centres (h, k)',
    subtitle: 'Turn a shape around a point other than (0, 0)',
    whatYouWillLearn: [
      'Turn shapes around a chosen point, such as (h, k).',
      'Move the shape to the origin, turn it, then move it back.',
      'Use tracing paper or follow the coordinate steps.'
    ],
    conceptExplanation: 'When the centre of rotation is not the origin but (h, k), shift the coordinate system so (h, k) acts as the origin: (1) Subtract centre: (x - h, y - k), (2) Apply rotation rule, (3) Add centre back: (x\' + h, y\' + k).',
    conceptMath:'(x, y) \\xrightarrow{-(h, k)} (x-h, y-k) \\xrightarrow{\\text{rotate}} (X\', Y\') \\xrightarrow{+(h, k)} (X\'+h, Y\'+k)',
    gridConfig: {
      objectPolygon: [{ x: 2, y: 2 }, { x: 4, y: 2 }, { x: 2, y: 4 }],
      imagePolygon: [{ x: 0, y: 2 }, { x: 0, y: 4 }, { x: -2, y: 2 }],
      objectLabel: 'Object',
      imageLabel: 'Rotated',
      centrePoint: { x: 1, y: 1 },
      centreLabel: 'Centre (1,1)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Rotate point A(3, 2) by 90° anticlockwise about centre C(1, 1).',
      steps: [
        { title: 'Translate relative to centre', explanation: '(3 - 1, 2 - 1) = (2, 1).' },
        { title: 'Rotate 90° ACW about temp origin', explanation: '(-y, x) = (-1, 2).' },
        { title: 'Add centre back', explanation: '(-1 + 1, 2 + 1) = (0, 3).' },
        { title: 'State image coordinates', explanation: 'A\' = (0, 3).' }
      ]
    },
    examApproach: [
      'If tracing paper is available and permitted, place it over the grid, trace the shape, keep the centre (h, k) fixed, and turn. Otherwise, use the coordinate rules or draw lines halfway between matching points at right angles.'
    ],
    quizQuestions: [
      {
        question: 'Point A(3, 2) is rotated 90° anticlockwise about C(1, 1). What are the image coordinates?',
        options: ['(0, 3)', '(3, 0)', '(2, 1)', '(-1, 2)'],
        correctIndex: 0,
        explanation: 'From C(1, 1), the point is (2, 1). A 90° anticlockwise turn gives (-1, 2); add the centre back to get (0, 3).'
      }
    ],
    prevPath: '/rotations/origin',
    nextPath: '/rotations/identify'
  },

  '/rotations/identify': {
    id: 'rot-identify',
    title: 'Identifying & Describing Rotations',
    subtitle: 'Finding the centre, angle and direction of a rotation',
    whatYouWillLearn: [
      'Draw lines halfway between two pairs of matching corners. Where they cross is the centre of rotation.',
      'Measure the angle of rotation between ray CA and ray CA\'.',
      'State the centre, angle and direction.'
    ],
    conceptExplanation: 'Join two corners to their matching image corners. For each pair, draw a line halfway between them at a right angle. Where the two lines cross is the centre of rotation. The angle from the centre to a corner and its image gives the turn angle.',
    conceptMath:'C = \\text{where the two halfway lines meet}',
    gridConfig: {
      objectPolygon: [{ x: 1, y: 2 }, { x: 3, y: 2 }, { x: 1, y: 4 }],
      imagePolygon: [{ x: -2, y: 1 }, { x: -2, y: 3 }, { x: -4, y: 1 }],
      objectLabel: 'Object',
      imageLabel: 'Image',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Describe fully the transformation mapping Triangle P onto Triangle Q.',
      steps: [
        { title: 'Check size and whether the shape turned', explanation: 'The triangles are the same size and have not flipped. The shape has turned, so it is a rotation.' },
        { title: 'Find centre of rotation', explanation: 'The two halfway lines meet at (0, 0), so that is the rotation centre.' },
        { title: 'Determine angle and direction', explanation: 'Point (1, 2) maps to point (-2, 1). This is a 90° anticlockwise turn.' },
        { title: 'Write complete description', explanation: 'Rotation of 90° anticlockwise about the centre (0, 0).' }
      ]
    },
    examApproach: [
      'A complete description names the rotation, gives its centre, and states its angle and direction. Marks depend on the question.'
    ],
    quizQuestions: [
      {
        question: 'Which of the following is a complete description of this rotation?',
        options: ['Rotation of 90° anticlockwise about centre (2, 1)', 'Rotated by 90°', 'Turned about (2, 1)', 'Rotation about (0,0)'],
        correctIndex: 0,
        explanation: 'Must include all three: transformation type, angle & direction, and centre coordinates.'
      }
    ],
    prevPath: '/rotations/centres',
    nextPath: '/rotations/properties'
  },

  '/rotations/properties': {
    id: 'rot-properties',
    title: 'How Rotations Work',
    subtitle: 'A turn keeps every point the same distance from the centre',
    whatYouWillLearn: [
      'Check that a rotation keeps the shape the same size.',
      'Measure distances from the centre before and after a turn.',
      'Recognise that a rotation does not flip the shape.'
    ],
    conceptExplanation: 'A rotation turns a shape around a centre. Each point and its image stay the same distance from that centre. The side lengths and angles stay the same too.',
    conceptMath: 'OP = OP\'',
    gridConfig: {
      objectPolygon: [{ x: 2, y: 1 }, { x: 4, y: 1 }, { x: 3, y: 3 }],
      imagePolygon: [{ x: -1, y: 2 }, { x: -1, y: 4 }, { x: -3, y: 3 }],
      objectLabel: 'Object',
      imageLabel: 'Image',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Point A(3, 4) is rotated about the origin. How far is its image from the origin?',
      steps: [
        { title: 'Find the distance to the centre', explanation: 'OA = √(3² + 4²) = √25 = 5 units.' },
        { title: 'Use the rotation rule', explanation: 'Turning the point does not change its distance from the centre.' },
        { title: 'Answer', explanation: 'The image is 5 units from the origin.' }
      ]
    },
    examApproach: [
      'Check that matching points are the same distance from the rotation centre.',
      'Check that side lengths stay the same.'
    ],
    quizQuestions: [
      {
        question: 'Point A is 5 units from the centre of a rotation. How far is its image from the centre?',
        options: ['5 units', '10 units', 'It depends on the angle', '0 units'],
        correctIndex: 0,
        explanation: 'A rotation keeps each point the same distance from its centre.'
      }
    ],
    prevPath: '/rotations/identify',
    nextPath: '/rotations/practice'
  },

  '/rotations/practice': {
    id: 'rot-practice',
    title: 'Rotation Examination Practice',
    subtitle: 'Comprehensive CSEC practice problems on rotations',
    whatYouWillLearn: [
      'Solve past paper CSEC rotation questions.',
      'Identify centres from coordinate diagrams.',
      'Distinguish 90° clockwise vs. 90° anticlockwise.'
    ],
    conceptExplanation: 'Practise finding centres and angles, then writing complete rotation descriptions.',
    conceptMath:'(x, y) \\longrightarrow (x\', y\')',
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 2, y: 3 }],
      imagePolygon: [{ x: -1, y: -1 }, { x: -3, y: -1 }, { x: -2, y: -3 }],
      objectLabel: 'Object',
      imageLabel: '180° Image',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Describe fully the transformation that maps (1, 1), (3, 1), (2, 3) to (-1, -1), (-3, -1), (-2, -3).',
      steps: [
        { title: 'Check coordinates', explanation: '(x, y) maps to (-x, -y).' },
        { title: 'Identify transformation', explanation: 'This is a rotation of 180° about the origin (0, 0).' }
      ]
    },
    examApproach: [
      'For 180° rotations, writing "clockwise" or "anticlockwise" is optional, as both result in the same image.'
    ],
    quizQuestions: [
      {
        question: 'Which transformation maps both (4, -1) to (1, 4) and (2, 1) to (-1, 2)?',
        options: ['Rotation 90° anticlockwise about (0,0)', 'Rotation 90° clockwise about (0,0)', 'Reflection in y = -x', 'Translation by $\\begin{pmatrix} -3 \\\\ 5 \\end{pmatrix}$'],
        correctIndex: 0,
        explanation: 'A 90° anticlockwise rotation maps (x, y) to (-y, x), giving (1, 4) and (-1, 2). The second point rules out the translation that would also map the first point.'
      }
    ],
    prevPath: '/rotations/properties',
    nextPath: '/enlargements/understanding'
  },

  // 5. Enlargements Subtopics
  '/enlargements/greater': {
    id: 'enl-greater',
    title: 'Scale Factors Greater Than One (k > 1)',
    subtitle: 'Enlarging figures with rays emanating from the centre',
    whatYouWillLearn: [
      'Calculate image side lengths when k > 1.',
      'Draw construction rays from centre through object to image.',
      'Verify that distance from centre to image vertex is k times the distance to object vertex.'
    ],
    conceptExplanation: 'When $k > 1$, the image is larger than the object and lies further from the centre on the same side of the centre. Each image point is $k$ times as far from the centre as its matching object point along the same ray.',
    conceptMath:'\\vec{CA\'} = k \\cdot \\vec{CA}',
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
      imagePolygon: [{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 6 }],
      objectLabel: 'Object (k=1)',
      imageLabel: 'Image (k=2)',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Triangle ABC with A(2, 3) is enlarged with scale factor k = 3, centre (0, 0). Find A\'.',
      steps: [
        { title: 'Multiply coordinates by k', explanation: 'Since centre is (0,0), A\' = (3 × 2, 3 × 3).' },
        { title: 'State coordinates', explanation: 'A\' = (6, 9).' }
      ]
    },
    examApproach: [
      'Always draw straight construction rays with a ruler through corresponding vertices to verify the centre.'
    ],
    quizQuestions: [
      {
        question: 'Under an enlargement with centre (0,0) and scale factor k = 2.5, what is the image of point (4, -2)?',
        options: ['(10, -5)', '(8, -4)', '(6.5, 0.5)', '(10, 5)'],
        correctIndex: 0,
        explanation: '2.5 × 4 = 10; 2.5 × (-2) = -5.'
      }
    ],
    prevPath: '/enlargements/understanding',
    nextPath: '/enlargements/fractional'
  },

  '/enlargements/fractional': {
    id: 'enl-fractional',
    title: 'Fractional Scale Factors (0 < k < 1)',
    subtitle: 'Reductions in size where images lie closer to the centre',
    whatYouWillLearn: [
      'Understand why enlargements with $0 < k < 1$ reduce the size of the figure.',
      'Calculate coordinates under fractional scale factors like $k = \\frac{1}{2}$ or $k = \\frac{1}{3}$.',
      'Explain why CSEC refers to reductions as enlargements.'
    ],
    conceptExplanation: 'In mathematics, the term "enlargement" includes reductions! When $0 < k < 1$, the image is smaller than the object and lies between the centre and the object along the construction rays.',
    conceptMath:'0 < k < 1 \\implies \\text{Image is smaller than Object}',
    gridConfig: {
      objectPolygon: [{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 6 }],
      imagePolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
      objectLabel: 'Object',
      imageLabel: 'Reduced (k = 0.5)',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'A shape with base 8 cm is enlarged by scale factor $k = \\frac{1}{4}$. What is the base of the image?',
      steps: [
        { title: 'Multiply length by scale factor', explanation: 'Image base $= 8 \\times \\frac{1}{4} = 2\\text{ cm}$.' }
      ]
    },
    examApproach: [
      'For a reduction, describe an enlargement with a scale factor between $0$ and $1$; for example, $k = \\frac{1}{2}$.'
    ],
    quizQuestions: [
      {
        question: 'What is the correct CSEC term for a transformation that halves the dimensions of a shape?',
        options: ['Enlargement with scale factor $\\frac{1}{2}$', 'Reduction by 2', 'Shrinkage of $\\frac{1}{2}$', 'Compression'],
        correctIndex: 0,
        explanation: 'The syllabus specifies the formal term is "Enlargement", accompanied by the fractional scale factor.'
      }
    ],
    prevPath: '/enlargements/greater',
    nextPath: '/enlargements/negative'
  },

  '/enlargements/negative': {
    id: 'enl-negative',
    title: 'Negative Scale Factors (k < 0)',
    subtitle: 'Inverted figures located on the opposite side of the centre',
    whatYouWillLearn: [
      'Understand negative scale factors: the image is inverted and on the opposite side of the centre.',
      'A negative scale factor puts the image on the opposite side of the centre.',
      'Compare negative enlargement with combinations of enlargement and 180° rotation.'
    ],
    conceptExplanation: 'When k is negative, each image point lies on the opposite ray from the centre and its distance from the centre is multiplied by |k|. This is equivalent to a 180° rotation followed by an enlargement of scale factor |k|. For k = -1, it is exactly a 180° rotation about the centre.',
    conceptMath:'k < 0 \\implies \\vec{CA\'} = -|k| \\cdot \\vec{CA} \\quad (\\text{Opposite side})',
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
      imagePolygon: [{ x: -2, y: -2 }, { x: -6, y: -2 }, { x: -2, y: -6 }],
      objectLabel: 'Object',
      imageLabel: 'Image (k = -2)',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Point P(2, 3) is enlarged with scale factor k = -2 about centre (0, 0). Find P\'.',
      steps: [
        { title: 'Multiply coordinates by k', explanation: 'x\' = 2 × (-2) = -4; y\' = 3 × (-2) = -6.' },
        { title: 'State coordinates', explanation: 'P\' = (-4, -6).' }
      ]
    },
    examApproach: [
      'If the image is upside down and on the other side of the centre, check for a negative scale factor k.'
    ],
    quizQuestions: [
      {
        question: 'An enlargement with centre (0, 0) and scale factor k = -1 is geometrically identical to:',
        options: ['Rotation of 180° about (0, 0)', 'Reflection in y-axis', 'Translation by $\\begin{pmatrix} -1 \\\\ -1 \\end{pmatrix}$', 'Reflection in y = x'],
        correctIndex: 0,
        explanation: 'Both transformations map (x, y) to (-x, -y).'
      }
    ],
    prevPath: '/enlargements/fractional',
    nextPath: '/enlargements/centre'
  },

  '/enlargements/centre': {
    id: 'enl-centre',
    title: 'Finding the Centre and Scale Factor',
    subtitle: 'Drawing rays through corresponding vertices to locate the centre',
    whatYouWillLearn: [
      'Locate the centre of enlargement by extending rays through corresponding vertices.',
      'Calculate the scale factor $k = \\frac{\\text{Image length}}{\\text{Object length}}$.',
      'Determine the sign of k (+ for same side, - for opposite side).'
    ],
    conceptExplanation: 'To find the centre of enlargement: draw lines connecting vertex A to A\', B to B\', and C to C\'. Extend these lines until they intersect. The single point where all construction rays meet is the centre of enlargement.',
    conceptMath:'k = \\frac{\\text{Image Length}}{\\text{Object Length}}, \\qquad \\text{Rays } AA\', BB\', CC\' \\text{ intersect at Centre } C',
    gridConfig: {
      objectPolygon: [{ x: 2, y: 2 }, { x: 4, y: 2 }, { x: 2, y: 5 }],
      imagePolygon: [{ x: 4, y: 4 }, { x: 8, y: 4 }, { x: 4, y: 10 }],
      objectLabel: 'Object',
      imageLabel: 'Image',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Intersection Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Object side AB = 3 cm and Image side A\'B\' = 9 cm. Vertices lie on the same side of the ray intersection (1, 1). Describe the transformation fully.',
      steps: [
        { title: 'Calculate scale factor', explanation: '$k = \\frac{9}{3} = 3$.' },
        { title: 'State centre', explanation: 'Rays meet at (1, 1).' },
        { title: 'Write complete description', explanation: 'Enlargement with scale factor 3 and centre (1, 1).' }
      ]
    },
    examApproach: [
      'For a complete enlargement description, state the centre and signed scale factor. Marks depend on the question.'
    ],
    quizQuestions: [
      {
        question: 'Where do the construction rays connecting corresponding vertices of an enlargement meet?',
        options: ['At the centre of enlargement', 'At the origin always', 'At the midpoint of the object', 'They never meet'],
        correctIndex: 0,
        explanation: 'All construction rays project from or through the centre of enlargement.'
      }
    ],
    prevPath: '/enlargements/negative',
    nextPath: '/enlargements/properties'
  },

  '/enlargements/properties': {
    id: 'enl-properties',
    title: 'Properties & Area Scaling',
    subtitle: 'Linear scale factor k versus area scale factor k²',
    whatYouWillLearn: [
      'Distinguish linear scale factor k from area scale factor k².',
      'Calculate the area of an image given the object area and scale factor.',
      'Compare the area before and after an enlargement.'
    ],
    conceptExplanation: 'Under enlargement by scale factor k, all side lengths are multiplied by |k|. However, the area of the figure is multiplied by k²! This is one of CXC\'s favorite examination topics.',
    conceptMath:'\\text{Area of Image} = k^2 \\times \\text{Area of Object}',
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 4 }],
      imagePolygon: [{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 8 }],
      objectLabel: 'Base 2, Height 3 (Area 3)',
      imageLabel: 'Base 4, Height 6 (Area 12 = 3 × 2²)',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'A triangle with area 12 cm² is enlarged with scale factor k = -3. Find the area of the image.',
      steps: [
        { title: 'Calculate area scale factor', explanation: 'Area scale factor = k² = (-3)² = 9.' },
        { title: 'Multiply object area', explanation: 'Image area = 12 cm² × 9 = 108 cm².' }
      ]
    },
    examApproach: [
      'Note that area scale factor is ALWAYS positive, because (-k)² = k².'
    ],
    quizQuestions: [
      {
        question: 'If the area of an object is 5 cm² and the image area is 45 cm², what is the scale factor k (assuming k > 0)?',
        options: ['k = 3', 'k = 9', 'k = 40', 'k = 15'],
        correctIndex: 0,
        explanation: '$k^2 = \\frac{45}{5} = 9$, so $k = \\sqrt{9} = 3$.'
      }
    ],
    prevPath: '/enlargements/centre',
    nextPath: '/enlargements/practice'
  },

  '/enlargements/practice': {
    id: 'enl-practice',
    title: 'Enlargement Examination Practice',
    subtitle: 'Complete enlargement description practice',
    whatYouWillLearn: [
      'Practise enlargement calculations and complete descriptions.',
      'Calculate scale factors for reductions and negative enlargements.',
      'Determine missing coordinates using vector scale ratios.'
    ],
    conceptExplanation: 'Review all enlargement techniques for Paper 02: locating centres, writing descriptions, computing area scales, and verifying similarity.',
    conceptMath:'\\text{Scale factor } k = \\frac{\\text{Image Length}}{\\text{Object Length}}',
    gridConfig: {
      objectPolygon: [{ x: -2, y: 1 }, { x: 0, y: 1 }, { x: -2, y: 3 }],
      imagePolygon: [{ x: -4, y: 2 }, { x: 0, y: 2 }, { x: -4, y: 6 }],
      objectLabel: 'Object',
      imageLabel: 'Image (k=2)',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Triangle P is enlarged with centre (0, 0) and scale factor 2 to produce Triangle Q. If the perimeter of P is 14 cm, what is the perimeter of Q?',
      steps: [
        { title: 'Linear dimension property', explanation: 'Perimeter is a linear measurement, scaled by |k|.' },
        { title: 'Calculate image perimeter', explanation: 'Perimeter of Q = 14 cm × 2 = 28 cm.' }
      ]
    },
    examApproach: [
      'Side lengths and perimeters scale by |k|. Areas scale by k².'
    ],
    quizQuestions: [
      {
        question: 'Under an enlargement with k = -2, the perimeter is multiplied by:',
        options: ['2', '-2', '4', '$\\frac{1}{2}$'],
        correctIndex: 0,
        explanation: 'Lengths and perimeters are positive distances, multiplied by |k| = |-2| = 2.'
      }
    ],
    prevPath: '/enlargements/properties',
    nextPath: '/combinations'
  }
};
