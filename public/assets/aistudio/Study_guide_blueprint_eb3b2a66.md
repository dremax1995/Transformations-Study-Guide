# Reusable Interactive CSEC Study Guide Blueprint

Build an interactive, offline-first PWA study guide for [INSERT SUBJECT & TOPIC] aligned with the CSEC [SUBJECT] syllabus. Keep all content strictly within syllabus scope (explicitly exclude [OUT-OF-SCOPE TOPICS]). Use British English throughout and avoid em dashes.

## 1. Visual Design & Layout
- Professional, modern academic layout with persistent top bar, collapsible sidebar, breadcrumb navigation, Previous/Next lesson buttons, and local progress indicators.
- Support 4 independent colour themes (Ocean Blue, Emerald Green, Royal Violet, Sunset Amber) × 2 independent modes (Light and Dark), powered purely by centralised CSS variables/design tokens.
- Clean scrolling: hide distracting scrollbar tracks on definition cards, formula blocks, tables, and breadcrumbs while keeping content swipeable/scrollable.
- Responsive across mobile phones, tablets, laptops, and desktops. Touch-friendly controls and keyboard accessibility; never rely on colour alone to convey meaning.

## 2. Lesson Architecture & Pedagogy
Each main topic and meaningful subtopic gets its own lesson page following this scaffolded flow:
1. Brief introduction and clear learning objectives.
2. Concise conceptual explanations (no long walls of text).
3. Interactive visual demonstrations/investigations (SVG for exact math/diagrams, pointer events for mouse/touch dragging, snapping, undo/reset, plus numerical input alternatives for every drag task).
4. Step-by-step **animated worked examples** (with Play/Pause/Replay/Step controls, synced highlights between steps, formula, and diagram, and clear visual distinction between object, intermediate state, and final result).
5. Examination tips and common mistakes.
6. Guided practice and short knowledge checks.
7. End each lesson/section with original **CSEC-style examination questions** (MCQ, calculations, interactive plotting, structured written descriptions) with partial marks, equivalent-answer acceptance, and meaningful feedback explaining mistakes.

## 3. Mathematical / Scientific Notation
- Render all equations, variables, symbols, coordinates, and vectors offline using **KaTeX**. Never expose raw LaTeX to students.
- Verify all calculations, worked examples, and question answers independently of the UI with unit tests (Vitest).

## 4. Natural Voice & Audio System
- **Do NOT bundle any neural TTS/ONNX model in the student browser app.**
- Use **Kokoro-82M** (`kokoro-js` in `devDependencies` only) as a build-time Node generator script (`scripts/generate-audio.mjs`) exporting compact mono 24 kHz 32 kbps MP3 files plus `public/audio/manifest.json` (with exact byte sizes, durations, text hashes, and SHA-256 checksums).
- Offer **exactly 3 voice choices** in the UI: **Female** (`af_heart`), **Male** (`am_puck`), and **System Default** (browser `speechSynthesis`). No voice pickers, no playback speed sliders, no MathSpeak/ClearSpeak toggles, and no per-clip download buttons.
- Simple playback bar only: Play/Pause, Replay, and progress bar.
- **Shared Stage 1 Math-to-Speech Normaliser** (`src/services/mathNormalizer.ts`):
  - Convert LaTeX via Speech Rule Engine (SRE) with bundled local `sre-mathmaps/*.json` plus deterministic fallbacks and a custom pronunciation dictionary (e.g. `CSEC` → `"see sec"`, `ACW` → `"anticlockwise"`, fractions as `"over"` not `"slash"`, clean degree/angle/vector wording, no raw LaTeX/SRE artifacts like `empty`, `right arrow`, or `open paren`).
  - Include a `prepareTextForTts()` polish pass before synthesis to fix phonemiser quirks (for example, `A prime` → `A-prime` and `A double prime` → `A-double-prime` so English TTS voices say `"AY prime"` instead of `"uh prime"`, while keeping lowercase prose like `"a prime symbol"` untouched).
- **Generator safeguards**:
  - Split long narration scripts into sentence chunks (<= ~260 chars) with short ~220 ms pauses between chunks so Kokoro-82M never silently truncates past its ~510-token limit.
  - Save `manifest.json` incrementally after every generated clip so interrupted runs resume cleanly.
- **Strict Online/Offline Audio Rules**:
  - Online without a downloaded pack: stream MP3s directly (`cache: 'no-store'`) without saving partial offline files. If a clip is not generated yet while online, fall back immediately to System Default with a clear notice.
  - Offline: allow Female/Male playback **only** if that voice's complete pack is verified inside its dedicated Cache API bucket (with a `/.pack-verified.json` marker). Removing one pack must never delete the other pack or app progress. Never silently switch voices offline.
  - Offline Voice Packs UI in Settings: show only two independent download/remove options (Female pack, Male pack) plus one clear note about System Default depending on the device's installed voices.

## 5. Technical Stack, PWA & GitHub Pages
- React + TypeScript + Vite + Tailwind CSS + SVG + KaTeX + Vitest. No backend or external APIs required.
- Persist student progress, theme, mode, and voice choice in `localStorage`.
- GitHub Pages ready: `base: './'` in `vite.config.ts`, relative `./` paths in `index.html`, `manifest.webmanifest`, and `public/sw.js`, plus `.github/workflows/deploy-gh-pages.yml` running `bun install`, `bun run build`, and `touch dist/.nojekyll`.
- Include an iOS-aware PWA Install section in Settings: show a one-tap install button where supported (Chrome/Edge/Android) and clean platform instructions (especially Safari on iPhone/iPad) where the browser does not support a prompt.
- Include `apple-touch-icon.png`, `viewport-fit=cover`, and Apple Web App meta tags in `index.html`.
- Keep lockfiles (`bun.lock`) in sync whenever changing `package.json`.