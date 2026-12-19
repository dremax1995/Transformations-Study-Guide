/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NavGroup, NavItem } from '../types/navigation';

export const navigationGroups: NavGroup[] = [
  {
    id: 'general',
    groupTitle: 'GENERAL',
    items: [
      {
        id: 'dashboard',
        title: 'Home',
        iconName: 'Home',
        path: '/',
      },
      {
        id: 'progress',
        title: 'My Progress',
        iconName: 'BarChart2',
        path: '/progress',
      },
    ],
  },
  {
    id: 'learn',
    groupTitle: 'LEARN',
    items: [
      {
        id: 'introduction',
        title: 'Introduction',
        iconName: 'Compass',
        path: '/intro',
        subtopics: [
          { id: 'intro-overview', title: 'Understanding Transformations, Object & Image', path: '/intro/overview', description: 'Core concept of mapping original objects to image shapes using prime notation.' },
          { id: 'intro-grid', title: 'The Coordinate Grid & Quadrants', path: '/intro/grid', description: 'Plotting points, drawing polygons, quadrants, and counting squares with positive/negative movements.' },
        ],
      },
      {
        id: 'translations',
        title: 'Translations',
        iconName: 'Move',
        path: '/translations',
        subtopics: [
          { id: 'trans-core', title: 'Understanding, Vectors & Translating Shapes', path: '/translations/core', description: 'Moving figures, column vectors, forward/reverse mapping, and describing translations.' },
          { id: 'trans-practice', title: 'Translation Practice', path: '/translations/practice', description: 'Mixed examination practice on translations and column vectors.' },
        ],
      },
      {
        id: 'reflections',
        title: 'Reflections',
        iconName: 'FlipHorizontal',
        path: '/reflections',
        subtopics: [
          { id: 'ref-core', title: 'Understanding, Axes & Diagonal Mirror Lines', path: '/reflections/core', description: 'Mirror lines, x-axis, y-axis, y=x, y=-x, and reflection coordinate rules.' },
          { id: 'ref-lines', title: 'Parallel Lines & Describing Reflections', path: '/reflections/lines', description: 'Vertical and horizontal lines (x=a, y=b), finding mirror lines, and describing reflections.' },
          { id: 'ref-practice', title: 'Reflection Practice', path: '/reflections/practice', description: 'Random repeating questions and CSEC reflection drills.' },
        ],
      },
      {
        id: 'rotations',
        title: 'Rotations',
        iconName: 'RotateCw',
        path: '/rotations',
        subtopics: [
          { id: 'rot-core', title: 'Understanding, Properties & Origin Rotations', path: '/rotations/core', description: 'Turning shapes, 90°, 180°, 270° clockwise or counter-clockwise about the origin.' },
          { id: 'rot-centres', title: 'Finding Centres of Rotation & Bisectors', path: '/rotations/centres', description: 'Perpendicular bisectors with compass construction and locating rotation centres.' },
          { id: 'rot-practice', title: 'Rotation Practice', path: '/rotations/practice', description: 'Interactive coordinate mapping and rotation drills.' },
        ],
      },
      {
        id: 'enlargements',
        title: 'Enlargements',
        iconName: 'Maximize',
        path: '/enlargements',
        subtopics: [
          { id: 'enl-core', title: 'Understanding, Scale Factors (k > 0) & Centres', path: '/enl/core', description: 'Positive scale factors (including rational/fractions), construction rays, and locating centres.' },
          { id: 'enl-negative', title: 'Negative Scale Factors & Describing Enlargements', path: '/enl/negative', description: 'Negative scale factors, property changes, and fully describing enlargements.' },
          { id: 'enl-practice', title: 'Enlargement Practice', path: '/enl/practice', description: 'Structured problems and scale factor practice.' },
        ],
      },
      {
        id: 'dictionary',
        title: 'Maths Dictionary',
        iconName: 'BookOpen',
        path: '/dictionary',
      },
      {
        id: 'combinations',
        title: 'Combined Transformations',
        iconName: 'Layers',
        path: '/combinations',
      },
    ],
  },
  {
    id: 'explore',
    groupTitle: 'EXPLORE',
    items: [
      {
        id: 'lab',
        title: 'Interactive Transformation Laboratory',
        iconName: 'Cpu',
        path: '/lab',
      },
      {
        id: 'identification',
        title: 'Transformation Identification',
        iconName: 'Compass',
        path: '/identification',
      },
      {
        id: 'describe-builder',
        title: 'Describe Fully Builder',
        iconName: 'FileText',
        path: '/describe-builder',
      },
      {
        id: 'object-vs-image',
        title: 'Object vs. Image Challenge',
        iconName: 'Eye',
        path: '/object-vs-image',
      },
    ],
  },
  {
    id: 'revision-assessment',
    groupTitle: 'REVISION AND ASSESSMENT',
    items: [
      {
        id: 'intro-approach',
        title: 'How to Approach Questions',
        iconName: 'Compass',
        path: '/intro/approach',
      },
      {
        id: 'revision',
        title: 'Quick Revision',
        iconName: 'Zap',
        path: '/revision',
      },
      {
        id: 'reference',
        title: 'Transformation Reference Table',
        iconName: 'Table',
        path: '/reference',
      },
      {
        id: 'assessment',
        title: 'Final Mixed Assessment',
        iconName: 'Award',
        path: '/assessment',
      },
      {
        id: 'past-papers',
        title: 'CSEC Past Paper Practice',
        iconName: 'FileText',
        path: '/past-papers',
      },
      {
        id: 'mistakes',
        title: 'My Mistakes',
        iconName: 'AlertCircle',
        path: '/mistakes',
      },
      {
        id: 'saved',
        title: 'Saved Questions',
        iconName: 'Bookmark',
        path: '/saved',
      },
    ],
  },
  {
    id: 'preferences',
    groupTitle: 'PREFERENCES',
    items: [
      {
        id: 'settings',
        title: 'Settings',
        iconName: 'Settings',
        path: '/settings',
      },
    ],
  },
];

// Flat list helper for search and lookup
export const allNavItems: NavItem[] = navigationGroups.flatMap(g => g.items);
