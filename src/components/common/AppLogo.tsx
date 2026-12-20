/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface AppLogoProps {
  className?: string;
}

/**
 * Polygonal coordinate geometry emblem representing Cartesian transformations:
 * A distinctive geometric polygonal line in Quadrant I reflected across the
 * x-axis and y-axis in four vibrant theme colours, meeting at the axes to form
 * a complete symmetric geometric polygon with coordinate grid and node aesthetic.
 */
export const AppLogo: React.FC<AppLogoProps> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 64 64"
    className={`shrink-0 rounded-xl shadow-md shadow-black/20 ${className}`}
    role="img"
    aria-label="CSEC Transformations Study Guide logo"
  >
    {/* Deep blueprint coordinate slate background */}
    <rect width="64" height="64" rx="14" fill="#090D16" />

    {/* Subtle Cartesian grid lines */}
    <g stroke="#1E293B" strokeWidth="0.8" strokeOpacity="0.85">
      <line x1="12" y1="6" x2="12" y2="58" />
      <line x1="22" y1="6" x2="22" y2="58" />
      <line x1="42" y1="6" x2="42" y2="58" />
      <line x1="52" y1="6" x2="52" y2="58" />
      <line x1="6" y1="12" x2="58" y2="12" />
      <line x1="6" y1="22" x2="58" y2="22" />
      <line x1="6" y1="42" x2="58" y2="42" />
      <line x1="6" y1="52" x2="58" y2="52" />
    </g>

    {/* Dashed orthogonal reflection projection lines connecting corresponding vertices */}
    <g stroke="#475569" strokeWidth="0.9" strokeDasharray="2 2" strokeOpacity="0.6">
      {/* Horizontal reflection guides across y-axis */}
      <line x1="16" y1="18" x2="48" y2="18" />
      <line x1="16" y1="46" x2="48" y2="46" />
      {/* Vertical reflection guides across x-axis */}
      <line x1="48" y1="18" x2="48" y2="46" />
      <line x1="16" y1="18" x2="16" y2="46" />
    </g>

    {/* Primary Cartesian coordinate axes with arrowheads */}
    <g stroke="#64748B" strokeWidth="1.2">
      {/* y-axis */}
      <line x1="32" y1="8" x2="32" y2="56" />
      {/* x-axis */}
      <line x1="8" y1="32" x2="56" y2="32" />
      {/* Axis tick marks */}
      <line x1="30" y1="22" x2="34" y2="22" />
      <line x1="30" y1="42" x2="34" y2="42" />
      <line x1="22" y1="30" x2="22" y2="34" />
      <line x1="42" y1="30" x2="42" y2="34" />
    </g>

    {/* Axis arrowheads */}
    <polygon points="32,6 30,10 34,10" fill="#94A3B8" />
    <polygon points="58,32 54,30 54,34" fill="#94A3B8" />

    {/* Translucent polygon facet fills */}
    <polygon points="32,12 48,18 41,27 52,32 32,32" fill="#38BDF8" fillOpacity="0.16" />
    <polygon points="32,12 16,18 23,27 12,32 32,32" fill="#34D399" fillOpacity="0.16" />
    <polygon points="12,32 23,37 16,46 32,52 32,32" fill="#FBBF24" fillOpacity="0.16" />
    <polygon points="52,32 41,37 48,46 32,52 32,32" fill="#F472B6" fillOpacity="0.16" />

    {/*
      Four Reflected Coloured Lines:
      Line 1 (Quadrant I): Electric Ocean Blue (#38BDF8)
      Line 2 (Quadrant II): Emerald Green (#34D399) - reflected across y-axis
      Line 3 (Quadrant III): Sunset Amber Gold (#FBBF24) - reflected across both axes
      Line 4 (Quadrant IV): Blossom Pink (#F472B6) - reflected across x-axis
    */}
    <polyline
      points="32,12 48,18 41,27 52,32"
      fill="none"
      stroke="#38BDF8"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="32,12 16,18 23,27 12,32"
      fill="none"
      stroke="#34D399"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="12,32 23,37 16,46 32,52"
      fill="none"
      stroke="#FBBF24"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="52,32 41,37 48,46 32,52"
      fill="none"
      stroke="#F472B6"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Glowing Coordinate Vertex Nodes */}
    {/* Q1 Outer Vertex (48, 18) */}
    <circle cx="48" cy="18" r="2.6" fill="#38BDF8" />
    <circle cx="48" cy="18" r="1.2" fill="#FFFFFF" />

    {/* Q2 Outer Vertex (16, 18) */}
    <circle cx="16" cy="18" r="2.6" fill="#34D399" />
    <circle cx="16" cy="18" r="1.2" fill="#FFFFFF" />

    {/* Q3 Outer Vertex (16, 46) */}
    <circle cx="16" cy="46" r="2.6" fill="#FBBF24" />
    <circle cx="16" cy="46" r="1.2" fill="#FFFFFF" />

    {/* Q4 Outer Vertex (48, 46) */}
    <circle cx="48" cy="46" r="2.6" fill="#F472B6" />
    <circle cx="48" cy="46" r="1.2" fill="#FFFFFF" />

    {/* Inset Vertex Accent Dots */}
    <circle cx="41" cy="27" r="1.6" fill="#38BDF8" />
    <circle cx="23" cy="27" r="1.6" fill="#34D399" />
    <circle cx="23" cy="37" r="1.6" fill="#FBBF24" />
    <circle cx="41" cy="37" r="1.6" fill="#F472B6" />

    {/* Axis Intercept Diamonds (Shared Nodes Where Lines Meet) */}
    <polygon points="32,10.5 33.5,12 32,13.5 30.5,12" fill="#FFFFFF" />
    <polygon points="53.5,32 52,33.5 50.5,32 52,30.5" fill="#FFFFFF" />
    <polygon points="32,53.5 33.5,52 32,50.5 30.5,52" fill="#FFFFFF" />
    <polygon points="10.5,32 12,33.5 13.5,32 12,30.5" fill="#FFFFFF" />

    {/* Origin Point (0, 0) */}
    <circle cx="32" cy="32" r="2.2" fill="#090D16" stroke="#94A3B8" strokeWidth="1.2" />
    <circle cx="32" cy="32" r="0.8" fill="#F8FAFC" />
  </svg>
);
