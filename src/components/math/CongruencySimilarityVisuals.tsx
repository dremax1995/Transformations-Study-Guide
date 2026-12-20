/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export const CongruencySimilarityVisuals: React.FC = () => {
  return (
    <div className="grid sm:grid-cols-2 gap-4 pt-2">
      {/* Congruent Example */}
      <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Congruent
          </span>
          <span className="text-[11px] font-bold text-[var(--muted)]">Same shape &amp; same size</span>
        </div>
        <svg viewBox="0 0 260 120" className="w-full h-auto rounded-xl bg-[var(--surface)] border border-[var(--border)]" role="img" aria-label="Two congruent right-angled triangles with sides 3 cm, 4 cm, and 5 cm">
          {/* Triangle 1 */}
          <polygon points="26,92 90,92 26,44" fill="rgba(16, 185, 129, 0.18)" stroke="#10b981" strokeWidth="2.5" />
          <rect x="26" y="82" width="10" height="10" fill="none" stroke="#10b981" strokeWidth="1.5" />
          <text x="58" y="106" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">4 cm</text>
          <text x="16" y="70" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">3</text>
          <text x="64" y="63" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">5 cm</text>

          {/* Equals / Congruent badge */}
          <text x="130" y="72" textAnchor="middle" className="text-sm font-black fill-emerald-600 dark:fill-emerald-400">≅</text>

          {/* Triangle 2 (exact same size, shifted/turned) */}
          <polygon points="168,92 232,92 232,44" fill="rgba(16, 185, 129, 0.25)" stroke="#10b981" strokeWidth="2.5" />
          <rect x="222" y="82" width="10" height="10" fill="none" stroke="#10b981" strokeWidth="1.5" />
          <text x="200" y="106" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">4 cm</text>
          <text x="244" y="70" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">3</text>
          <text x="192" y="63" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">5 cm</text>
        </svg>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          Matching angles are equal (<strong>90°, 53°, 37°</strong>) and matching sides are equal (<strong>3 cm, 4 cm, 5 cm</strong>).
        </p>
      </div>

      {/* Similar (Not Congruent) Example */}
      <div className="p-4 rounded-2xl bg-[var(--surface-hover)] border border-[var(--border)] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Similar (Not Congruent)
          </span>
          <span className="text-[11px] font-bold text-[var(--muted)]">Same angles, different size</span>
        </div>
        <svg viewBox="0 0 260 120" className="w-full h-auto rounded-xl bg-[var(--surface)] border border-[var(--border)]" role="img" aria-label="Two similar triangles with equal angles and sides 3, 4, 5 cm and 6, 8, 10 cm">
          {/* Small triangle */}
          <polygon points="22,98 70,98 22,62" fill="rgba(16, 185, 129, 0.18)" stroke="#10b981" strokeWidth="2.5" />
          <rect x="22" y="90" width="8" height="8" fill="none" stroke="#10b981" strokeWidth="1.5" />
          <text x="46" y="111" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">4 cm</text>
          <text x="13" y="83" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">3</text>
          <text x="52" y="75" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">5 cm</text>

          {/* Scale arrow */}
          <text x="104" y="75" textAnchor="middle" className="text-[11px] font-black fill-amber-600 dark:fill-amber-400">× 2</text>

          {/* Large similar triangle */}
          <polygon points="136,98 232,98 136,26" fill="rgba(244, 63, 94, 0.16)" stroke="#f43f5e" strokeWidth="2.5" />
          <rect x="136" y="88" width="10" height="10" fill="none" stroke="#f43f5e" strokeWidth="1.5" />
          <text x="184" y="111" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">8 cm</text>
          <text x="125" y="64" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">6</text>
          <text x="192" y="55" textAnchor="middle" className="text-[10px] font-bold fill-[var(--text)]">10 cm</text>
        </svg>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          All interior angles stay identical (<strong>90°, 53°, 37°</strong>), but sides double. Same shape, different size = <strong>similar, not congruent</strong>.
        </p>
      </div>
    </div>
  );
};
