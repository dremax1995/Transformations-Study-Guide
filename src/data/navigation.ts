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
      {
        id: 'search',
        title: 'Search',
        iconName: 'Search',
        path: '/search',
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
          { id: 'intro-what', title: 'Understanding Transformations', path: '/intro/what', description: 'What transformations are in CSEC mathematics.' },
          { id: 'intro-object', title: 'Object and Image', path: '/intro/object', description: 'Original shapes, image shapes, and prime notation.' },
          { id: 'intro-plane', title: 'The Coordinate Plane', path: '/intro/plane', description: 'Plotting points and navigating the Cartesian grid.' },
          { id: 'intro-orientation', title: 'Orientation', path: '/intro/orientation', description: 'Understanding shape orientation and sense.' },
          { id: 'intro-congruency', title: 'Congruency and Similarity', path: '/intro/congruency', description: 'Comparing side lengths and angles.' },
          { id: 'intro-approach', title: 'How to Approach Questions', path: '/intro/approach', description: 'Exam strategies for transformation problems.' },
        ],
      },
      {
        id: 'translations',
        title: 'Translations',
        iconName: 'Move',
        path: '/translations',
        subtopics: [
          { id: 'trans-understand', title: 'Understanding Translations', path: '/translations/understanding', description: 'Moving figures through specified displacements.' },
          { id: 'trans-vectors', title: 'Translation Vectors', path: '/translations/vectors', description: 'Column vector notation and components.' },
          { id: 'trans-points', title: 'Translating Points and Shapes', path: '/translations/points', description: 'Forward and reverse mapping on the grid.' },
          { id: 'trans-properties', title: 'Properties of Translations', path: '/translations/properties', description: 'Preservation of lengths, angles, and orientation.' },
          { id: 'trans-practice', title: 'Translation Practice', path: '/translations/practice', description: 'Interactive exercises and coordinate practice.' },
        ],
      },
      {
        id: 'reflections',
        title: 'Reflections',
        iconName: 'FlipHorizontal',
        path: '/reflections',
        subtopics: [
          { id: 'ref-understand', title: 'Understanding Reflections', path: '/reflections/understanding', description: 'Mirror lines and symmetrical images.' },
          { id: 'ref-axes', title: 'Horizontal and Vertical Mirror Lines', path: '/reflections/axes', description: 'Reflections in x-axis, y-axis, y=b, and x=a.' },
          { id: 'ref-diagonal', title: 'Diagonal Mirror Lines', path: '/reflections/diagonal', description: 'Reflections in y = x and y = -x.' },
          { id: 'ref-images', title: 'Finding Images and Original Points', path: '/reflections/images', description: 'Working forwards and backwards.' },
          { id: 'ref-properties', title: 'Properties of Reflections', path: '/reflections/properties', description: 'Perpendicular distances and orientation reversal.' },
          { id: 'ref-practice', title: 'Reflection Practice', path: '/reflections/practice', description: 'Grid challenges and structured exam questions.' },
        ],
      },
      {
        id: 'rotations',
        title: 'Rotations',
        iconName: 'RotateCw',
        path: '/rotations',
        subtopics: [
          { id: 'rot-understand', title: 'Understanding Rotations', path: '/rotations/understanding', description: 'Turning shapes about a fixed centre.' },
          { id: 'rot-origin', title: 'Rotations About the Origin', path: '/rotations/origin', description: 'Standard 90°, 180°, and 270° rotations.' },
          { id: 'rot-centres', title: 'Rotations About Other Centres', path: '/rotations/centres', description: 'Rotating about arbitrary coordinate centres (h, k).' },
          { id: 'rot-identify', title: 'Identifying and Describing Rotations', path: '/rotations/identify', description: 'Locating centres and calculating angles.' },
          { id: 'rot-properties', title: 'Properties of Rotations', path: '/rotations/properties', description: 'Preservation of lengths, angles, and orientation.' },
          { id: 'rot-practice', title: 'Rotation Practice', path: '/rotations/practice', description: 'Interactive coordinate mapping and rotation drills.' },
        ],
      },
      {
        id: 'enlargements',
        title: 'Enlargements',
        iconName: 'Maximize',
        path: '/enlargements',
        subtopics: [
          { id: 'enl-understand', title: 'Understanding Enlargements', path: '/enlargements/understanding', description: 'Changing size while preserving shape and angles.' },
          { id: 'enl-greater', title: 'Scale Factors Greater Than One', path: '/enlargements/greater', description: 'Construction rays and positive enlargement.' },
          { id: 'enl-fractional', title: 'Fractional Scale Factors', path: '/enlargements/fractional', description: 'Reductions where 0 < k < 1.' },
          { id: 'enl-negative', title: 'Negative Scale Factors', path: '/enlargements/negative', description: 'Enlargements on the opposite side of the centre.' },
          { id: 'enl-centre', title: 'Finding the Centre and Scale Factor', path: '/enlargements/centre', description: 'Using construction rays to locate centres.' },
          { id: 'enl-properties', title: 'Properties of Enlargements', path: '/enlargements/properties', description: 'Similarity, scale factors, and area scaling.' },
          { id: 'enl-practice', title: 'Enlargement Practice', path: '/enlargements/practice', description: 'Structured problems and scale factor practice.' },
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
