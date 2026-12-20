/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';

const terms = [
  { term: 'Anticlockwise', meaning: 'Turning in the opposite direction to a clock’s hands.' },
  { term: 'Clockwise', meaning: 'Turning in the same direction as a clock’s hands.' },
  { term: 'Column vector', meaning: 'Two numbers written one above the other. For a translation, the top number moves x and the bottom number moves y.' },
  { term: 'Corresponding vertices', meaning: 'Corners that match on the object and its image.' },
  { term: 'Angle', meaning: 'The amount of turn between two lines or sides.' },
  { term: 'Centre of enlargement', meaning: 'The fixed point from which an enlargement moves each point.' },
  { term: 'Centre of rotation', meaning: 'The fixed point around which a shape turns.' },
  { term: 'Congruent', meaning: 'Same size and same shape.' },
  { term: 'Coordinate', meaning: 'A pair of numbers, such as (3, 2), that gives a point’s position on a grid.' },
  { term: 'Enlargement', meaning: 'A change in size from a fixed centre. It can make a shape larger or smaller.' },
  { term: 'Image', meaning: 'The new point or shape after a transformation.' },
  { term: 'Mirror line', meaning: 'The line a shape flips across in a reflection.' },
  { term: 'Object', meaning: 'The original point or shape before it moves or changes.' },
  { term: 'Origin', meaning: 'The point (0, 0) where the x-axis and y-axis meet.' },
  { term: 'Perpendicular', meaning: 'Two lines that meet at a right angle (90°).' },
  { term: 'Perpendicular bisector', meaning: 'A line that cuts a line segment in half at a right angle.' },
  { term: 'Quadrant', meaning: 'One of the four sections of the coordinate grid.' },
  { term: 'Right angle', meaning: 'A 90° angle, like the corner of a square.' },
  { term: 'Orientation', meaning: 'The order you meet the corners as you go around a shape.' },
  { term: 'Reflection', meaning: 'A flip across a mirror line.' },
  { term: 'Rotation', meaning: 'A turn around a fixed centre.' },
  { term: 'Scale factor', meaning: 'The number that tells how lengths change in an enlargement. A negative value places the image on the other side of the centre.' },
  { term: 'Similar', meaning: 'Same shape, but sizes may differ. Matching side lengths have the same ratio.' },
  { term: 'Transformation', meaning: 'A rule that moves, flips, turns or resizes a point or shape.' },
  { term: 'Translation', meaning: 'A slide where every point moves the same distance in the same direction.' },
  { term: 'Translation vector', meaning: 'A column of two numbers: the top number gives the left/right move, and the bottom number gives the up/down move.' },
  { term: 'Vertex', meaning: 'A corner of a shape. More than one corner is called vertices.' },
];

export const DictionaryPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const filteredTerms = useMemo(() => {
    const search = query.trim().toLowerCase();
    return search ? terms.filter(item => `${item.term} ${item.meaning}`.toLowerCase().includes(search)) : terms;
  }, [query]);

  return (
    <section className="mx-auto max-w-5xl space-y-6 pb-24 text-[var(--text)]">
      <header className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
          <BookOpen className="h-4 w-4" />
          <span>Maths Dictionary</span>
        </div>
        <h1 className="text-2xl font-black sm:text-4xl">Transformation Words</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Short, clear meanings for words you will see in these lessons.</p>
        <label className="mt-5 flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          <span className="sr-only">Search the dictionary</span>
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search a word…" className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" />
        </label>
      </header>

      <p className="text-xs font-semibold text-[var(--muted)]" aria-live="polite">{filteredTerms.length} words</p>
      {filteredTerms.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredTerms.map(item => (
            <article key={item.term} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <h2 className="font-black text-[var(--primary)]">{item.term}</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text)]">{item.meaning}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm">No matching words. Try another search.</p>
      )}
    </section>
  );
};
