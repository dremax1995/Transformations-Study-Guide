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
  properties?: string[];
  gridConfig: {
    objectPolygon: Point[];
    imagePolygon: Point[];
    objectLabel?: string;
    imageLabel?: string;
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
    title: 'The Coordinate Plane',
    subtitle: 'Navigating Cartesian axes, four quadrants, and ordered pairs (x, y)',
    whatYouWillLearn: [
      'Plot and read points in all four quadrants.',
      'Understand origin (0, 0) as the reference datum.',
      'Interpret positive and negative displacements on the x and y axes.'
    ],
    conceptExplanation: 'In CSEC Mathematics, all transformations occur on a Cartesian coordinate plane defined by two perpendicular axes intersecting at the origin (0, 0). Points are located by ordered pairs (x, y) where x measures horizontal displacement and y measures vertical displacement.',
    conceptMath:'P(x, y): \\quad x \\text{ (abscissa)}, \\quad y \\text{ (ordinate)}',
    properties: [
      'Quadrant I: x > 0, y > 0 (Top-right)',
      'Quadrant II: x < 0, y > 0 (Top-left)',
      'Quadrant III: x < 0, y < 0 (Bottom-left)',
      'Quadrant IV: x > 0, y < 0 (Bottom-right)'
    ],
    gridConfig: {
      objectPolygon: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 3, y: 4 }],
      imagePolygon: [{ x: -5, y: 1 }, { x: -2, y: 1 }, { x: -4, y: 4 }],
      objectLabel: 'Quad I',
      imageLabel: 'Quad II',
      showConstructionRays: false,
    },
    guidedExample: {
      problemStatement: 'State the quadrant and coordinates of the midpoint between A(-4, 2) and B(2, -6).',
      steps: [
        { title: 'Calculate midpoint x-coordinate', explanation: 'x = (-4 + 2) / 2 = -2 / 2 = -1.' },
        { title: 'Calculate midpoint y-coordinate', explanation: 'y = (2 + -6) / 2 = -4 / 2 = -2.' },
        { title: 'Determine quadrant', explanation: 'Both coordinates are negative: (-1, -2) lies in Quadrant III.', math: 'M(-1, -2) \\in \\text{Quadrant III}' }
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
    title: 'Orientation in Transformations',
    subtitle: 'Understanding direct isometries vs. opposite isometries',
    whatYouWillLearn: [
      'Recognise the cyclic reading order of polygon vertices.',
      'Distinguish between transformations that preserve orientation and those that reverse it.',
      'Use orientation reversal as the immediate identifier for reflections.'
    ],
    conceptExplanation: 'Orientation refers to the rotational sense (clockwise or anticlockwise) in which the vertices of a shape are labelled. Translations, rotations, and non-zero enlargements preserve orientation; reflections reverse it. An enlargement with scale factor 0 collapses the figure, so its orientation is undefined.',
    conceptMath:'\\text{Direct: } A \\to B \\to C \\text{ is ACW} \\implies A\' \\to B\' \\to C\' \\text{ is ACW}',
    properties: [
      'Translations: Orientation is strictly PRESERVED',
      'Rotations: Orientation is strictly PRESERVED',
      'Reflections: Orientation is strictly REVERSED (lateral inversion)',
      'Enlargements (k ≠ 0): Orientation is PRESERVED, including negative k; k = 0 collapses the figure.'
    ],
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 2, y: 4 }],
      imagePolygon: [{ x: -1, y: 1 }, { x: -4, y: 1 }, { x: -2, y: 4 }],
      objectLabel: 'ACW (Object)',
      imageLabel: 'CW (Reversed)',
      mirrorLine: { type: 'axis', name: 'y-axis' },
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Triangle ABC is mapped onto Triangle A\'B\'C\'. Vertices A, B, C are ordered clockwise, but A\', B\', C\' are ordered anticlockwise. Side lengths are unchanged. What type of transformation has taken place?',
      steps: [
        { title: 'Check congruency', explanation: 'Since side lengths are unchanged, it is an isometry.' },
        { title: 'Check orientation', explanation: 'The orientation flipped from clockwise to anticlockwise.' },
        { title: 'Deduce transformation', explanation: 'The only single isometry that reverses orientation is a reflection.' }
      ]
    },
    examApproach: [
      'Trace your finger along A -> B -> C on the object, then A\' -> B\' -> C\' on the image.',
      'If the direction flips from clockwise to anticlockwise, it is definitely a reflection.'
    ],
    quizQuestions: [
      {
        question: 'Which of the following transformations reverses the orientation of a figure?',
        options: ['Translation', 'Rotation', 'Reflection', 'Positive Enlargement'],
        correctIndex: 2,
        explanation: 'A reflection creates a mirror image, reversing the circular order of the vertices.'
      }
    ],
    prevPath: '/intro/plane',
    nextPath: '/intro/congruency'
  },

  '/intro/congruency': {
    id: 'intro-congruency',
    title: 'Congruency and Similarity',
    subtitle: 'Isometries, shape preservation, and scale factors',
    whatYouWillLearn: [
      'Define congruent figures (identical size and shape).',
      'Define similar figures (identical shape, proportional sides).',
      'Classify translations, reflections, and rotations as isometries.'
    ],
    conceptExplanation: 'Two figures are congruent (≅) if all corresponding sides are equal in length and all corresponding angles are equal. Two figures are similar (∼) if corresponding angles are equal and corresponding sides are in the same constant ratio.',
    conceptMath:'\\text{Isometry: } AB = A\'B\', \\quad \\text{Similarity: } \\frac{A\'B\'}{AB} = |k|',
    properties: [
      'Translations, reflections, and rotations are ISOMETRIES (Congruent)',
      'Every non-zero enlargement produces a similar image; it is congruent to the object when |k| = 1.',
      'Area ratio of similar figures is k²'
    ],
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 1, y: 3 }],
      imagePolygon: [{ x: 2, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 6 }],
      objectLabel: 'Object (Area 2)',
      imageLabel: 'Image (Area 8)',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Triangle T has side lengths 3 cm, 4 cm, 5 cm. Its image T\' has side lengths 6 cm, 8 cm, 10 cm. Are the triangles congruent or similar? State the scale factor.',
      steps: [
        { title: 'Compare side ratios', explanation: '6/3 = 8/4 = 10/5 = 2. Sides are in a constant ratio of 2.' },
        { title: 'Check congruency vs similarity', explanation: 'Sides are not equal, so not congruent. Because angles are equal and sides proportional, they are similar.' },
        { title: 'State scale factor', explanation: 'Scale factor k = 2.' }
      ]
    },
    examApproach: [
      'An enlargement preserves lengths only when |k| = 1; k = 1 leaves the figure unchanged and k = -1 gives a half-turn about the centre.',
      'When corresponding lengths differ by a common positive ratio, check whether a single centre and signed scale factor map the object to the image.'
    ],
    quizQuestions: [
      {
        question: 'Which of the following is NOT an isometry?',
        options: ['Translation by (3, 2)ᵀ', 'Reflection in y = x', 'Enlargement by scale factor 3', 'Rotation 180°'],
        correctIndex: 2,
        explanation: 'Enlargement multiplies side lengths by 3, so distances are not preserved.'
      }
    ],
    prevPath: '/intro/orientation',
    nextPath: '/intro/approach'
  },

  '/intro/approach': {
    id: 'intro-approach',
    title: 'How to Approach CSEC Questions',
    subtitle: 'A clear checklist for complete transformation descriptions',
    whatYouWillLearn: [
      'Follow the CSEC 3-step transformation identification flowchart.',
      'State all required parameters for each transformation type.',
      'Avoid common fatal examination errors.'
    ],
    conceptExplanation: 'A complete transformation description identifies the transformation and gives its defining information. The exact mark allocation depends on the question. Use the checklist below to make your answer clear and complete.',
    conceptMath:'\\text{Translation: Vector } \\begin{pmatrix} a \\\\ b \\end{pmatrix}; \\quad \\text{Reflection: Mirror Line } L; \\quad \\text{Rotation: Centre, Angle, Direction}',
    properties: [
      'Translation: name it and give the vector in column notation.',
      'Reflection: name it and state the mirror line.',
      'Rotation: give the centre, angle and direction.',
      'Enlargement: give the centre and signed scale factor k.'
    ],
    gridConfig: {
      objectPolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 3 }],
      imagePolygon: [{ x: 4, y: 2 }, { x: 7, y: 2 }, { x: 4, y: 4 }],
      objectLabel: 'T',
      imageLabel: "T'",
      vector: [3, 1],
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Describe fully the single transformation that maps T onto T\'.',
      steps: [
        { title: 'Check congruency and orientation', explanation: 'T and T\' are congruent and orientation is preserved without turning. It is a translation.' },
        { title: 'Calculate displacement vector', explanation: 'Corresponding vertex (1, 1) -> (4, 2). Change in x = 4 - 1 = 3; change in y = 2 - 1 = 1.' },
        { title: 'Write complete description', explanation: 'Translation by vector (3, 1)ᵀ.', math: '\\text{Translation by vector } \\begin{pmatrix} 3 \\\\ 1 \\end{pmatrix}' }
      ]
    },
    examApproach: [
      'Never write two transformations when asked for a SINGLE transformation.',
      'Never write "turn" for rotation, "slide" for translation, or "flip" for reflection.'
    ],
    quizQuestions: [
      {
        question: 'A student writes: "The shape was shifted 3 units right and 2 units down." What would make this a clearer formal description?',
        options: ['Shift is not accepted; they must write Translation and use column vector notation', 'The math was incorrect', 'They needed to draw a ray', 'They needed to provide a matrix'],
        correctIndex: 0,
        explanation: 'Name it as a translation and state the displacement as a column vector, for example (3, -2)ᵀ.'
      }
    ],
    prevPath: '/intro/congruency',
    nextPath: '/translations/understanding'
  },

  // 2. Translations Subtopics
  '/translations/points': {
    id: 'trans-points',
    title: 'Translating Points and Shapes',
    subtitle: 'Forward mapping and finding original pre-images',
    whatYouWillLearn: [
      'Translate individual coordinate points using vector addition.',
      'Reverse a translation to find the original pre-image: Object = Image - Vector.',
      'Map multi-vertex polygons onto the coordinate plane.'
    ],
    conceptExplanation: 'To translate any point P(x, y) by vector (a, b)ᵀ, add a to x and add b to y. To reverse the process when given the image P\'(x\', y\') and vector (a, b)ᵀ, subtract the vector from the image.',
    conceptMath:'(x\', y\') = (x + a, y + b) \\iff (x, y) = (x\' - a, y\' - b)',
    gridConfig: {
      objectPolygon: [{ x: -3, y: 1 }, { x: -1, y: 1 }, { x: -3, y: 4 }],
      imagePolygon: [{ x: 1, y: -2 }, { x: 3, y: -2 }, { x: 1, y: 1 }],
      objectLabel: 'Pre-image P',
      imageLabel: "Image P'",
      vector: [4, -3],
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Point B\'(1, 5) is the image of B after translation by vector (-3, 4). Find the coordinates of B.',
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
        question: 'If the image of point Q is Q\'(2, -3) under translation vector (5, -1), what is point Q?',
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
    title: 'Properties of Translations',
    subtitle: 'Isometry, parallel vectors, and absence of invariant points',
    whatYouWillLearn: [
      'Understand why translation is a rigid motion (isometry).',
      'Explain why corresponding line segments are equal and parallel.',
      'Identify invariant points under translation (none for non-zero vectors).'
    ],
    conceptExplanation: 'Under translation, every point moves the same distance in the same direction. Consequently, every line segment AB is parallel and equal in length to its image A\'B\'. Because every point moves, there are NO invariant points unless the translation vector is the zero vector (0, 0)ᵀ.',
    conceptMath:'AB \\parallel A\'B\', \\quad AB = A\'B\', \\quad \\angle ABC = \\angle A\'B\'C\'',
    gridConfig: {
      objectPolygon: [{ x: -4, y: -2 }, { x: -1, y: -2 }, { x: -3, y: 1 }],
      imagePolygon: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 2, y: 4 }],
      objectLabel: 'Original',
      imageLabel: 'Parallel Image',
      vector: [5, 3],
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Does the line 2x + y = 5 contain any invariant points under translation by vector (2, -1)?',
      steps: [
        { title: 'Examine translation vector', explanation: 'The vector is non-zero (2, -1).' },
        { title: 'Apply invariant point property', explanation: 'A point is invariant if and only if it maps to itself.' },
        { title: 'Conclude', explanation: 'Since every point moves by (2, -1), there are NO invariant points.' }
      ]
    },
    examApproach: [
      'If an exam question asks: "State the number of invariant points under translation by (a, b)", write "None" if (a, b) is non-zero.'
    ],
    quizQuestions: [
      {
        question: 'Under a non-zero translation, how many invariant points exist?',
        options: ['None', 'Exactly one', 'Two points', 'Infinitely many'],
        correctIndex: 0,
        explanation: 'Every point on the Cartesian plane is displaced, so zero invariant points exist.'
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
      'Graph translated figures on Cartesian grids.',
      'Express displacement accurately using column vectors.'
    ],
    conceptExplanation: 'Review all skills: translating vertices, determining displacement vectors from coordinates, reversing transformations, and writing a complete formal description.',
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
        { title: 'Compute x displacement', explanation: '-2 - 2 = -4.' },
        { title: 'Compute y displacement', explanation: '2 - (-3) = 5.' },
        { title: 'Write column vector', explanation: 'Vector is (-4, 5)ᵀ.', math: '\\begin{pmatrix} -4 \\\\ 5 \\end{pmatrix}' }
      ]
    },
    examApproach: [
      'Write the vector in vertical column brackets. Writing ( -4, 5 ) horizontally may cost 1 mark.'
    ],
    quizQuestions: [
      {
        question: 'Which vector translates point (-1, 4) to (3, -2)?',
        options: ['(4, -6)ᵀ', '(-4, 6)ᵀ', '(2, 2)ᵀ', '(4, 2)ᵀ'],
        correctIndex: 0,
        explanation: '3 - (-1) = 4; -2 - 4 = -6. Vector is (4, -6)ᵀ.'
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
      'Reflect across arbitrary vertical line x = a and horizontal line y = b.'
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
      'Verify that the mirror line is the perpendicular bisector of AA\'.'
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
    title: 'Finding Images and Mirror Lines',
    subtitle: 'Constructing perpendicular bisectors between corresponding points',
    whatYouWillLearn: [
      'Find the equation of a mirror line given object and image.',
      'Use the midpoint formula to locate points on the mirror line.',
      'Verify that the mirror line is perpendicular to AA\'.'
    ],
    conceptExplanation: 'When asked to find the mirror line between an object and its image, join any vertex A to its image A\'. The mirror line is the perpendicular bisector of segment AA\'. Its midpoint lies on the mirror line, and its gradient is the negative reciprocal of the gradient of AA\'.',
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
        { title: 'Find midpoint of x', explanation: 'x = (1 + 5) / 2 = 6 / 2 = 3.' },
        { title: 'State line equation', explanation: 'The line is vertical: x = 3.' }
      ]
    },
    examApproach: [
      'If y-coordinates are equal, the mirror line is vertical: x = (x1 + x2)/2.',
      'If x-coordinates are equal, the mirror line is horizontal: y = (y1 + y2)/2.'
    ],
    quizQuestions: [
      {
        question: 'Point (3, 7) maps to (3, -1) under a reflection. What is the equation of the mirror line?',
        options: ['y = 3', 'x = 3', 'y = 4', 'y = 0'],
        correctIndex: 0,
        explanation: 'x is unchanged. Midpoint of y: (7 + (-1))/2 = 3. The mirror line is y = 3.'
      }
    ],
    prevPath: '/reflections/diagonal',
    nextPath: '/reflections/properties'
  },

  '/reflections/properties': {
    id: 'ref-properties',
    title: 'Properties of Reflections',
    subtitle: 'Perpendicular bisectors, invariant lines, and lateral inversion',
    whatYouWillLearn: [
      'Identify invariant points (any point on the mirror line is invariant).',
      'Explain why reflections reverse orientation.',
      'Prove congruency between object and image.'
    ],
    conceptExplanation: 'Reflections preserve side lengths, angles, and area. However, they reverse orientation (clockwise becomes anticlockwise). Every point lying on the mirror line is invariant (maps onto itself). Lines perpendicular to the mirror line are invariant lines.',
    conceptMath:'P \\in L \\implies P\' = P \\quad (\\text{Invariant})',
    gridConfig: {
      objectPolygon: [{ x: 0, y: 1 }, { x: 3, y: 1 }, { x: 0, y: 4 }],
      imagePolygon: [{ x: 0, y: 1 }, { x: -3, y: 1 }, { x: 0, y: 4 }],
      objectLabel: 'Object',
      imageLabel: 'Reflected',
      mirrorLine: { type: 'axis', name: 'y-axis (x = 0)' },
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Which vertices of triangle ABC with A(0, 2), B(4, 2), C(0, 5) are invariant under reflection in the y-axis?',
      steps: [
        { title: 'Equation of y-axis', explanation: 'The y-axis is the line x = 0.' },
        { title: 'Check x-coordinates', explanation: 'A has x = 0 and C has x = 0. Both lie on the mirror line.' },
        { title: 'State invariant vertices', explanation: 'Vertices A and C are invariant.' }
      ]
    },
    examApproach: [
      'In CSEC questions asking: "State any invariant point(s)", look for vertices that lie directly on the mirror line.'
    ],
    quizQuestions: [
      {
        question: 'Under reflection in the line x = 4, which point is invariant?',
        options: ['(4, -2)', '(0, 4)', '(-4, 2)', '(2, 4)'],
        correctIndex: 0,
        explanation: 'Any point whose x-coordinate is 4 lies on the mirror line and is invariant.'
      }
    ],
    prevPath: '/reflections/images',
    nextPath: '/reflections/practice'
  },

  '/reflections/practice': {
    id: 'ref-practice',
    title: 'Reflection Examination Practice',
    subtitle: 'Past CXC question patterns and full description practice',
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
        { title: 'Observe congruency and orientation', explanation: 'Side lengths are identical, but orientation is laterally inverted. It is a reflection.' },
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
    subtitle: 'Pivoting shapes about non-origin points on the coordinate plane',
    whatYouWillLearn: [
      'Rotate shapes about arbitrary coordinate centres (h, k).',
      'Use the translate-rotate-translate method.',
      'Use tracing paper or perpendicular vector methods.'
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
      'If tracing paper is available and permitted, place it over the grid, trace the shape, keep the centre (h, k) fixed, and turn. Otherwise, use the coordinate rules or perpendicular-bisector method.'
    ],
    quizQuestions: [
      {
        question: 'If a point is rotated about itself as the centre of rotation, what are the image coordinates?',
        options: ['The exact same coordinates (it is invariant)', '(0, 0)', 'Opposite coordinates', 'Undefined'],
        correctIndex: 0,
        explanation: 'The centre of rotation is always an invariant point.'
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
      'Locate the centre of rotation using intersecting perpendicular bisectors.',
      'Measure the angle of rotation between ray CA and ray CA\'.',
      'State the centre, angle and direction.'
    ],
    conceptExplanation: 'To find the centre of rotation C: (1) Join A to A\' and draw its perpendicular bisector, (2) Join B to B\' and draw its perpendicular bisector. The intersection point of the two bisectors is the centre of rotation C. The angle between CA and CA\' is the rotation angle.',
    conceptMath:'C = \\text{Perpendicular Bisector}(AA\') \\cap \\text{Perpendicular Bisector}(BB\')',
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
        { title: 'Check shape and orientation', explanation: 'Both triangles are congruent. Orientation is preserved, but sides are rotated. It is a rotation.' },
        { title: 'Find centre of rotation', explanation: 'Bisectors of AA\' and BB\' intersect at (0, 0).' },
        { title: 'Determine angle and direction', explanation: 'Vector (1, 2) maps to (-2, 1). This is 90° anticlockwise.' },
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
    title: 'Properties of Rotations',
    subtitle: 'Isometry, circular symmetry, and invariant centres',
    whatYouWillLearn: [
      'Explain why rotations preserve side lengths and angles (isometry).',
      'Identify the unique invariant point of a rotation.',
      'Understand why distance from centre to vertex is constant.'
    ],
    conceptExplanation: 'Under rotation, every point moves along a circular arc centred at the centre of rotation. The distance from the centre to any object point P equals the distance from the centre to its image point P\'. The centre of rotation itself is the ONLY invariant point.',
    conceptMath:'CP = CP\', \\quad \\angle PCP\' = \\theta',
    gridConfig: {
      objectPolygon: [{ x: 2, y: 1 }, { x: 4, y: 1 }, { x: 3, y: 3 }],
      imagePolygon: [{ x: -1, y: 2 }, { x: -1, y: 4 }, { x: -3, y: 3 }],
      objectLabel: 'Object',
      imageLabel: 'Image',
      centrePoint: { x: 0, y: 0 },
      centreLabel: 'Invariant Centre (0,0)',
      showConstructionRays: true
    },
    guidedExample: {
      problemStatement: 'Point A(3, 4) is rotated about origin O(0, 0) to A\'. Find the distance OA\'.',
      steps: [
        { title: 'Calculate distance OA', explanation: 'OA = √(3² + 4²) = √(9 + 16) = √25 = 5 units.' },
        { title: 'Apply rotation distance property', explanation: 'Rotations preserve distances from the centre.' },
        { title: 'State OA\'', explanation: 'OA\' = OA = 5 units.' }
      ]
    },
    examApproach: [
      'If given a rotation, check that distance from centre to A equals distance from centre to A\'.'
    ],
    quizQuestions: [
      {
        question: 'How many invariant points exist under a non-trivial rotation (angle not a multiple of 360°)?',
        options: ['Exactly 1 (the centre)', '0', '2', 'Infinitely many'],
        correctIndex: 0,
        explanation: 'The centre of rotation is the only point that does not change position.'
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
    conceptExplanation: 'Practise determining centres, calculating angles, and stating full descriptions under timed exam conditions.',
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
        options: ['Rotation 90° anticlockwise about (0,0)', 'Rotation 90° clockwise about (0,0)', 'Reflection in y = -x', 'Translation by (-3, 5)ᵀ'],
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
    conceptExplanation: 'When k > 1, the image is larger than the object and lies further from the centre on the same side of the centre. Each image point satisfies: Vector(Centre -> Image) = k * Vector(Centre -> Object).',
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
      'Understand why enlargements with 0 < k < 1 reduce the size of the figure.',
      'Calculate coordinates under fractional scale factors like k = 1/2 or k = 1/3.',
      'Explain why CSEC refers to reductions as enlargements.'
    ],
    conceptExplanation: 'In mathematics, the term "enlargement" includes reductions! When 0 < k < 1, the image is smaller than the object and lies between the centre and the object along the construction rays.',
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
      problemStatement: 'A shape with base 8 cm is enlarged by scale factor k = 1/4. What is the base of the image?',
      steps: [
        { title: 'Multiply length by scale factor', explanation: 'Image base = 8 × (1/4) = 2 cm.' }
      ]
    },
    examApproach: [
      'Do NOT write "Reduction" as the transformation name in CSEC. You MUST write "Enlargement with scale factor 1/2".'
    ],
    quizQuestions: [
      {
        question: 'What is the correct CSEC term for a transformation that halves the dimensions of a shape?',
        options: ['Enlargement with scale factor 1/2', 'Reduction by 2', 'Shrinkage of 1/2', 'Compression'],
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
      'Multiply displacement vectors by negative numbers: Vector(C -> A\') = k * Vector(C -> A).',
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
        options: ['Rotation of 180° about (0, 0)', 'Reflection in y-axis', 'Translation by (-1, -1)', 'Reflection in y = x'],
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
      'Calculate the scale factor k = Image length / Object length.',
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
        { title: 'Calculate scale factor', explanation: 'k = 9 / 3 = 3.' },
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
      'Identify invariant points under enlargement: for k ≠ 1, the centre is the only invariant point; for k = 1, every point is invariant.'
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
        explanation: 'k² = 45 / 5 = 9, so k = √9 = 3.'
      }
    ],
    prevPath: '/enlargements/centre',
    nextPath: '/enlargements/practice'
  },

  '/enlargements/practice': {
    id: 'enl-practice',
    title: 'Enlargement Examination Practice',
    subtitle: 'Past CXC question patterns and full description practice',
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
        options: ['2', '-2', '4', '1/2'],
        correctIndex: 0,
        explanation: 'Lengths and perimeters are positive distances, multiplied by |k| = |-2| = 2.'
      }
    ],
    prevPath: '/enlargements/properties',
    nextPath: '/combinations'
  }
};
