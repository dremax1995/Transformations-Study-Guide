# Implementation Plan - Entirely New Design (Split-Screen Studio & Obsidian Neumorphic Aesthetic)

We will execute an entirely new design for **CSEC Transformations Studio**:
1. **Layout Architecture**: Immersive split-screen studio workspace (left panel: interactive study notes & steps; right panel: live interactive SVG coordinate geometry lab or calculator).
2. **Navigation**: Floating command bar at the top/bottom for rapid module switching, search, and theme controls.
3. **Visual Aesthetic**: Neumorphic dark obsidian (`bg-[#0b0f19]`) with glowing neon-gradient accents (cyan, emerald, violet, amber), soft depth shadows, and high-contrast typography.

## Proposed Changes

### 1. Obsidian Theme & Palette (`src/context/ThemeContext.tsx`, `src/types/theme.ts`)
- Establish deep obsidian backgrounds (`#0b0f19`, `#111827`) with soft neumorphic shadows and vivid neon gradients (`from-cyan-400 via-emerald-400 to-violet-500`).

### 2. Floating Command Bar & Split-Screen Shell (`src/components/layout/AppShell.tsx`, `src/components/layout/Header.tsx`, `src/components/layout/Sidebar.tsx`)
- Replace standard sidebar with a sleek floating command bar and drawer launcher.
- Structure main views into side-by-side split screens where theory meets interactive geometry.

### 3. Verification
- Compile and lint the application to ensure clean TypeScript types and zero build errors.
