import { TableScroll } from './TableScroll';
import React, { useMemo, useState } from 'react';
import { fig } from '../utils/figurePalette';
import { CheckCircle2, RotateCcw, Sparkles, Wand2, XCircle } from 'lucide-react';
import { QuantifierBench } from './QuantifierBench';
import { SetAlgebraBench } from './SetAlgebraBench';
import { SelectedName } from './SelectedName';
import {
  analyzeBoolean3,
  BOOLEAN_PRESETS,
  checkKMapCover,
  checkPostCompleteness,
  KMAP_COLS,
  solveKMap,
  STANDARD_POST_FUNCTIONS,
  type Bit,
  type PostBasisFunction,
} from '../utils/labAlgorithms';

const MONOMIAL_LABELS = ['1', 'z', 'y', 'yz', 'x', 'xz', 'xy', 'xyz'] as const;

// Geometry of the 2 x 4 Karnaugh plate, mirrored on the course map: x down the side, yz in Gray code across.
const K_HEAD_W = 46;
const K_HEAD_H = 34;
const K_CELL_W = 78;
const K_CELL_H = 82;
const K_GAP = 12;
const kColX = (c: number) => K_HEAD_W + K_GAP + c * (K_CELL_W + K_GAP);
const kRowY = (r: number) => K_HEAD_H + K_GAP + r * (K_CELL_H + K_GAP);
const K_PLATE_W = kColX(3) + K_CELL_W;
const K_PLATE_H = kRowY(1) + K_CELL_H;
// Horizontal sizes are shares of the plate, so the map shrinks on phones.
const kx = (px: number) => `${(px / K_PLATE_W) * 100}%`;
const K_COLORS = [fig.primary, fig.teal, fig.orange, fig.blue, fig.red, fig.pink, fig.cyan, fig.amber];

/** Cell index -> column of the Gray-code map (00 01 11 10). */
const kColOf = (cell: number) => KMAP_COLS.indexOf((cell & 3).toString(2).padStart(2, '0'));
const kRowOf = (cell: number) => (cell < 4 ? 0 : 1);

/** Contiguous horizontal runs a block occupies, so wrap-around pairs draw as two loops. */
function kRuns(cells: number[]) {
  const runs: Array<{ row: number; c0: number; c1: number }> = [];
  for (const row of [0, 1]) {
    const cols = cells
      .filter((c) => kRowOf(c) === row)
      .map(kColOf)
      .sort((a, b) => a - b);
    let i = 0;
    while (i < cols.length) {
      let j = i;
      while (j + 1 < cols.length && cols[j + 1] === cols[j] + 1) j++;
      runs.push({ row, c0: cols[i], c1: cols[j] });
      i = j + 1;
    }
  }
  return runs;
}

export function BooleanPostLab() {
  const [presetId, setPresetId] = useState<string>(BOOLEAN_PRESETS[0].id);
  const [vector, setVector] = useState<Bit[]>([...BOOLEAN_PRESETS[0].vector]);
  const [selectedBasisIds, setSelectedBasisIds] = useState<string[]>(['imp', 'c0']);
  const [includeCustomInBasis, setIncludeCustomInBasis] = useState<boolean>(false);

  const analysis = useMemo(() => analyzeBoolean3(vector), [vector]);
  const kmap = useMemo(() => solveKMap(vector), [vector]);
  const [pickedIds, setPickedIds] = useState<string[]>([]);

  const picked = kmap.primes.filter((p) => pickedIds.includes(p.id));
  const kCover = checkKMapCover(vector, picked);
  const kMinimal =
    kCover.equivalent && picked.length === kmap.bestTermCount && kCover.literalCount === kmap.bestLiteralCount;

  const applyVector = (next: Bit[], preset: string) => {
    setPresetId(preset);
    setVector(next);
    setPickedIds([]);
  };

  const toggleGroupId = (id: string) =>
    setPickedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const activeBasisFunctions = useMemo<PostBasisFunction[]>(() => {
    const list = STANDARD_POST_FUNCTIONS.filter((fn) => selectedBasisIds.includes(fn.id));
    if (includeCustomInBasis) {
      list.push({
        id: 'custom-f',
        label: 'Custom f(x,y,z)',
        classes: analysis.postClasses,
      });
    }
    return list;
  }, [selectedBasisIds, includeCustomInBasis, analysis.postClasses]);

  const postVerdict = useMemo(
    () => checkPostCompleteness(activeBasisFunctions),
    [activeBasisFunctions]
  );

  const toggleBit = (idx: number) => {
    applyVector(
      vector.map((b, i) => (i === idx ? ((b === 1 ? 0 : 1) as Bit) : b)),
      'custom'
    );
  };

  const toggleBasisFn = (id: string) => {
    setSelectedBasisIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const loadPreset = (id: string) => {
    const found = BOOLEAN_PRESETS.find((p) => p.id === id);
    if (!found) return;
    applyVector([...found.vector], found.id);
  };

  return (
    <section className="kmap-section space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold tracking-wide text-blue-700 uppercase dark:text-blue-400">
            Tickets 5, 7, 9 &amp; 11 · Boolean Algebra Studio
          </div>
          <h2 className="mt-1 font-serif text-xl font-bold text-slate-900 dark:text-slate-100">
            Truth Vector α(f), Zhegalkin Polynomial (ANF) &amp; Post Completeness
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Click any bit in the 8-row truth table or load an exam preset to compute PDNF, PCNF,
            Pascal XOR Triangle, Dual f*, essential variables, Post classes T₀, T₁, S, M, L — and
            minimize f on an interactive 3-variable Karnaugh map.
          </p>
        </div>

        <div className="w-full sm:w-80">
          <label htmlFor="bool-preset" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Course Function Preset
          </label>
          <select
            id="bool-preset"
            value={presetId}
            onChange={(e) => loadPreset(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {BOOLEAN_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
            {presetId === 'custom' && <option value="custom">Custom Truth Vector α(f)</option>}
          </select>
            <SelectedName />
        </div>
      </div>

      <p className="info-box text-xs leading-relaxed text-slate-700 dark:text-slate-300">
        <b className="text-slate-900 dark:text-slate-100">What to do:</b> every card on this page reads
        from one 8-bit vector, so decide your f first. Load a course function in{' '}
        <b>Course Function Preset</b> (the dropdown switches itself to <b>Custom Truth Vector α(f)</b>{' '}
        the moment you touch a bit), or flip the bits by hand — each of the eight chips prints its xyz
        row above its value, in the same order as the map’s m0…m7 numbering, so x is the leading bit.{' '}
        <b>Invert ¬f</b> replaces f by its negation, <b>Load Dual f*</b> replaces it by the dual vector,
        and <b>Reset</b> returns to the first preset. Then read back what the engine computed: <b>α(f)
        = (…)</b> in the bar header, the <b>Zhegalkin Polynomial (ANF)</b> with its degree, <b>PDNF</b>{' '}
        built from the 1-rows and <b>PCNF</b> from the 0-rows, <b>Dual Vector α(f*)</b>, and{' '}
        <b>Essential Variables</b> — a variable reported <b>Dummy</b> is one you may drop from any
        formula for f, which is the quickest way to see that a shorter expression exists. In the{' '}
        <b>Pascal XOR Triangle</b> the highlighted <b>Coeff</b> column is the ANF coefficient for the
        monomial named on the left (1, z, y, yz, x, xz, xy, xyz) and the <b>XOR Row</b> beside it is the
        chain of pairwise XORs that walks down to that coefficient — copy the left column, not the
        triangle’s edges. The five <b>Post Class Membership</b> chips state whether this f lies in T₀
        (f(0)=0), T₁ (f(1)=1), S (self-dual), M (monotone) and L (degree ≤ 1); write those five verdicts
        before arguing about any basis. The two workbenches below carry their own instructions:{' '}
        <b>lay blocks on the Karnaugh map</b> to minimise, and <b>tap function chips in the basis
        checker</b> to test completeness.
      </p>

      {/* Interactive Truth Vector Bar */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Click bits to toggle f(x, y, z) — Truth Vector{' '}
            <span className="font-mono text-blue-700 dark:text-blue-400">α(f) = ({vector.join('')})</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                applyVector(vector.map((b) => (b === 1 ? 0 : 1)), 'custom');
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Invert ¬f
            </button>
            <button
              type="button"
              onClick={() => {
                applyVector(analysis.dualVector, 'custom');
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Load Dual f*
            </button>
            <button
              type="button"
              onClick={() => loadPreset(BOOLEAN_PRESETS[0].id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 min-[400px]:grid-cols-4 md:grid-cols-8">
          {analysis.truthTable.map((row) => (
            <button
              key={row.index}
              type="button"
              onClick={() => toggleBit(row.index)}
              aria-pressed={row.value === 1}
              className={`rounded-lg border px-2 py-2.5 text-center font-mono transition ${
                row.value === 1
                  ? 'border-blue-700 bg-blue-700 text-white shadow-xs dark:border-blue-500 dark:bg-blue-600'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <div
                className={`text-2xs ${
                  row.value === 1 ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {row.x}
                {row.y}
                {row.z}
              </div>
              <div className="mt-0.5 text-base font-bold">{row.value}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Canonical Forms & Properties Grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
            Canonical Representations
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/60">
            <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
              Zhegalkin Polynomial (ANF · Degree {analysis.anfDegree})
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-blue-800 dark:text-blue-300">
              {analysis.anf}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/60">
            <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
              PDNF (Sum of 1-Minterms)
            </div>
            <div className="mt-1 break-words font-mono text-xs text-slate-900 dark:text-slate-100">
              {analysis.pdnf}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/60">
            <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
              PCNF (Product of 0-Maxterms)
            </div>
            <div className="mt-1 break-words font-mono text-xs text-slate-900 dark:text-slate-100">
              {analysis.pcnf}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950/50">
              <div className="font-semibold text-slate-600 dark:text-slate-400">Dual Vector α(f*)</div>
              <div className="mt-1 font-mono font-bold text-slate-900 dark:text-slate-100">
                ({analysis.dualVector.join('')})
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950/50">
              <div className="font-semibold text-slate-600 dark:text-slate-400">Essential Variables</div>
              <div className="mt-1 font-mono font-bold text-slate-900 dark:text-slate-100">
                {(['x', 'y', 'z'] as const)
                  .map((v) => `${v}: ${analysis.essentialVars[v] ? 'Essential' : 'Dummy'}`)
                  .join(' · ')}
              </div>
            </div>
          </div>
        </div>

        {/* Pascal XOR Triangle */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="min-w-0 max-w-full text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
              Pascal XOR Triangle (Left Column = ANF Coefficients)
            </div>
            <span className="pascal-coefficients max-w-full font-mono text-xs text-blue-700 dark:text-blue-400 [overflow-wrap:anywhere]">
              [{analysis.anfCoefficients.join(',')}]
            </span>
          </div>
          <TableScroll className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse font-mono text-xs tabular-nums">
              <thead>
                <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
                  <th className="pb-1.5 pr-3">Term</th>
                  <th className="pb-1.5 pr-3">Coeff</th>
                  <th className="pb-1.5">XOR Row</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {analysis.pascalTriangle.map((row, rIdx) => {
                  const active = row[0] === 1;
                  return (
                    <tr key={rIdx}>
                      <td
                        className={`py-1.5 pr-3 font-semibold ${
                          active ? 'text-blue-800 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {MONOMIAL_LABELS[rIdx]}
                      </td>
                      <td className="py-1.5 pr-3">
                        <span
                          className={`pascal-coeff inline-block rounded px-3 py-1 text-center font-bold ${
                            active
                              ? 'bg-blue-700 text-white dark:bg-blue-600'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {row[0]}
                        </span>
                      </td>
                      <td className="pascal-xor py-1.5 text-slate-700 dark:text-slate-300">
                        <div className="pascal-bits">
                          <span>{row.slice(0, 4).join('')}</span>
                          <span>{row.slice(4).join('')}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>

          {/* Single-function Post classes */}
          <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Post Class Membership of Current f(x, y, z):
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-center font-mono text-xs min-[480px]:grid-cols-3 sm:grid-cols-5">
              {(
                [
                  { code: 'T₀', member: analysis.postClasses.T0, hint: 'f(0)=0' },
                  { code: 'T₁', member: analysis.postClasses.T1, hint: 'f(1)=1' },
                  { code: 'S', member: analysis.postClasses.S, hint: 'f*=f' },
                  { code: 'M', member: analysis.postClasses.M, hint: 'Mono' },
                  { code: 'L', member: analysis.postClasses.L, hint: 'deg≤1' },
                ] as const
              ).map((cls) => (
                <div
                  key={cls.code}
                  className={`rounded-lg border px-2 py-2 ${
                    cls.member
                      ? 'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200'
                      : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400'
                  }`}
                >
                  <div className="font-bold">
                    {cls.code}: {cls.member ? '+' : '−'}
                  </div>
                  <div className="text-2xs">{cls.hint}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Karnaugh Map Minimization Workbench */}
      <div className="kmap-card space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="min-w-0">
            <h3 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
              Karnaugh Map &amp; Minimal DNF (Ticket 7 Q2)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              The plate keeps the course layout: x down the side, yz in Gray code across, so
              neighbours always differ in one letter. Blocks wrap left&#8596;right, top&#8596;bottom
              and around the four corners. Tap a 1-cell to flip it, tap a block below to lay the loop.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPickedIds(kmap.essentialIds)}
              disabled={kmap.essentialIds.length === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Sparkles className="h-3 w-3" />
              Force essentials
            </button>
            <button
              type="button"
              onClick={() => setPickedIds((kmap.best[0] ?? []).map((t) => t.id))}
              disabled={kmap.best.length === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-teal-800 dark:bg-slate-800 dark:text-teal-300 dark:hover:bg-teal-950/60"
            >
              <Wand2 className="h-3 w-3" />
              Show a minimal cover
            </button>
            <button
              type="button"
              onClick={() => setPickedIds([])}
              disabled={picked.length === 0}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Clear loops
            </button>
          </div>
        </div>
        <p className="-mt-2 text-2xs text-slate-500 dark:text-slate-400">
          A greyed button has nothing to act on: “Force essentials” needs a prime with a private cell,
          “Show a minimal cover” needs a map with 1-cells, and “Clear loops” needs a loop already laid.
        </p>

        {vector.every((b) => b === 0) ? (
          <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            No 1-cells: f is identically 0, so the minimal DNF is the constant <span className="font-mono text-blue-700 dark:text-blue-400">f = 0</span> and
            there is nothing to group. Flip a cell to start a map.
          </div>
        ) : (
          <div className="flex flex-wrap items-start gap-5">
            <div className="kmap-wrap" style={{ width: K_PLATE_W, maxWidth: '100%' }}>
              <div className="kmap-corner font-mono text-xs text-slate-500 dark:text-slate-400">
                {'x \\ yz'} <span className="font-sans">(rows / columns)</span>
              </div>
              <div className="kmap relative" style={{ width: '100%', height: K_PLATE_H }}>
                {KMAP_COLS.map((c, i) => (
                  <div
                    key={c}
                    className="kmap-col absolute flex items-center justify-center rounded-md bg-slate-200 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    data-col={i}
                    style={{ left: kx(kColX(i)), top: 0, width: kx(K_CELL_W), height: K_HEAD_H }}
                  >
                    {c}
                  </div>
                ))}
                {[0, 1].map((r) => (
                  <div
                    key={r}
                    className="kmap-row absolute flex items-center justify-center rounded-md bg-slate-200 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    data-row={r}
                    style={{ left: 0, top: kRowY(r), width: kx(K_HEAD_W), height: K_CELL_H }}
                  >
                    x={r}
                  </div>
                ))}
                {vector.map((b, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleBit(i)}
                    aria-pressed={b === 1}
                    aria-label={`Cell m${i} is ${b}`}
                    className={`absolute flex flex-col items-center justify-center rounded-lg border font-mono transition ${
                      b === 1
                        ? 'border-blue-700 bg-blue-700 text-white shadow-xs dark:border-blue-500 dark:bg-blue-600'
                        : 'border-slate-300 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                    data-col={kColOf(i)}
                    data-row={kRowOf(i)}
                    style={{ left: kx(kColX(kColOf(i))), top: kRowY(kRowOf(i)), width: kx(K_CELL_W), height: K_CELL_H }}
                  >
                    <span className={`kmap-id text-2xs ${b === 1 ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      <span>m{i}</span> <span>{i.toString(2).padStart(3, '0')}</span>
                    </span>
                    <span className="text-xl leading-tight font-bold">{b}</span>
                  </button>
                ))}
                {picked.flatMap((t, gi) => {
                  const color = K_COLORS[gi % K_COLORS.length];
                  return kRuns(t.cells).map((run, ri) => (
                    <div
                      key={`${t.id}-${ri}`}
                      className="kmap-area pointer-events-none absolute"
                      data-c0={run.c0}
                      data-c1={run.c1}
                      data-row={run.row}
                      style={{
                        left: kx(kColX(run.c0)),
                        top: kRowY(run.row),
                        width: kx(kColX(run.c1) + K_CELL_W - kColX(run.c0)),
                        height: K_CELL_H,
                        border: `2px solid ${color}`,
                        borderRadius: 12,
                        background: `color-mix(in srgb, ${color} 12%, transparent)`,
                      }}
                    />
                  ));
                })}
              </div>
              {picked.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Loop colors">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Loops:</span>
                  {picked.map((t, gi) => (
                    <span
                      key={t.id}
                      className="inline-flex items-center rounded-md px-3 py-1 font-mono text-xs font-bold"
                      style={{
                        border: `2px solid ${K_COLORS[gi % K_COLORS.length]}`,
                        background: `color-mix(in srgb, ${K_COLORS[gi % K_COLORS.length]} 16%, transparent)`,
                      }}
                    >
                      {t.term}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 basis-60 space-y-3">
              <div className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                Prime implicants ({kmap.primes.length}) — the largest legal blocks
              </div>
              <div className="flex flex-wrap gap-2">
                {kmap.primes.map((p) => {
                  const gi = pickedIds.indexOf(p.id);
                  const on = gi >= 0;
                  const color = on ? K_COLORS[gi % K_COLORS.length] : undefined;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleGroupId(p.id)}
                      aria-pressed={on}
                      className={`max-w-full rounded-lg border px-3 py-2.5 text-left font-mono text-xs transition ${
                        on
                          ? 'shadow-xs'
                          : 'bg-white text-slate-800 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
                      }`}
                      style={on ? { borderColor: color, background: color, color: fig.onAccent } : { borderColor: fig.hairline }}
                    >
                      <div className="flex flex-wrap items-center gap-2 font-bold">
                        {p.term}
                        {kmap.essentialIds.includes(p.id) && (
                          <span
                            className={`essential-badge inline-block rounded px-3 py-1.5 text-2xs uppercase ${
                              on ? 'bg-white text-slate-900 dark:bg-slate-950 dark:text-white' : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                            }`}
                          >
                            essential
                          </span>
                        )}
                      </div>
                      <div className={`text-2xs ${on ? 'opacity-80' : 'text-slate-500 dark:text-slate-400'}`}>
                        {p.shape} over {p.cells.map((c) => `m${c}`).join(', ')}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div
                className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-sm font-semibold ${
                  kMinimal
                    ? 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200'
                    : picked.length === 0
                      ? 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      : kCover.equivalent
                        ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                        : 'border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200'
                }`}
              >
                {kMinimal ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
                ) : picked.length === 0 ? (
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
                ) : (
                  <XCircle
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      kCover.equivalent ? 'text-amber-700 dark:text-amber-400' : 'text-red-700 dark:text-red-400'
                    }`}
                  />
                )}
                <span>
                  {picked.length === 0
                    ? `Nothing looped yet. The minimum for this map is ${kmap.bestTermCount} term${
                        kmap.bestTermCount === 1 ? '' : 's'
                      } using ${kmap.bestLiteralCount} literal${kmap.bestLiteralCount === 1 ? '' : 's'}.`
                    : kCover.verdict}
                  {picked.length > 0 && kCover.equivalent && !kMinimal &&
                    ` It is correct but not minimal — ${kmap.bestTermCount} terms with ${kmap.bestLiteralCount} literals is the smallest.`}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                  <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                    Your loops
                  </div>
                  <div className="mt-1 break-words font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                    {picked.length === 0
                      ? 'tap block chips above'
                      : kCover.expression === '0'
                        ? 'no block laid yet'
                        : kCover.expression}
                  </div>
                  <div className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {picked.length} term{picked.length === 1 ? '' : 's'} · {kCover.literalCount} literal
                    {kCover.literalCount === 1 ? '' : 's'}
                  </div>
                </div>
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950/50">
                  <div className="text-xs font-semibold text-blue-700 uppercase dark:text-blue-300">
                    Minimal DNF (engine-checked)
                  </div>
                  <div className="mt-1 break-words font-mono text-sm font-bold text-blue-900 dark:text-blue-200">
                    f = {kmap.expression}
                  </div>
                  <div className="mt-1 font-mono text-xs text-blue-700 dark:text-blue-300">
                    {kmap.bestTermCount} term{kmap.bestTermCount === 1 ? '' : 's'} · {kmap.bestLiteralCount} literal
                    {kmap.bestLiteralCount === 1 ? '' : 's'} · {kmap.essentialIds.length}/{kmap.primes.length} essential ·{' '}
                    {kmap.best.length} minimal cover{kmap.best.length === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {vector.some((b) => b === 1) && (
          <ol className="space-y-1.5 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
            {kmap.steps.map((step, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Post Functional Completeness Basis Checker */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
              Post Completeness Basis Checker (Ticket 9 Q3)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tap a function chip to put it in the basis (or tap a {'{…}'} preset at the right to load a
              course system), then read whether the system escapes all five maximal classes (T₀, T₁, S,
              M, L). A “−” means the function leaves that class.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedBasisIds(['imp', 'c0']);
                setIncludeCustomInBasis(false);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              &#123;→, 0&#125;
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedBasisIds(['xor', 'and', 'c1']);
                setIncludeCustomInBasis(false);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              &#123;⊕, ∧, 1&#125;
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedBasisIds(['xor', 'c1', 'not']);
                setIncludeCustomInBasis(false);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              &#123;⊕, 1, ¬&#125;
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedBasisIds(['nand']);
                setIncludeCustomInBasis(false);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              &#123;↑&#125;
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {STANDARD_POST_FUNCTIONS.map((fn) => {
            const selected = selectedBasisIds.includes(fn.id);
            return (
              <button
                key={fn.id}
                type="button"
                onClick={() => toggleBasisFn(fn.id)}
                aria-pressed={selected}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  selected
                    ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {fn.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIncludeCustomInBasis((v) => !v)}
            aria-pressed={includeCustomInBasis}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition ${
              includeCustomInBasis
                ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                : 'border-teal-300 bg-white text-teal-800 hover:bg-teal-50 dark:border-teal-800 dark:bg-slate-800 dark:text-teal-300 dark:hover:bg-teal-950/60'
            }`}
          >
            + Current f(x,y,z)
          </button>
        </div>

        <div
          className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-sm font-semibold ${
            postVerdict.complete
              ? 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200'
              : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
          }`}
        >
          {postVerdict.complete ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
          )}
          <span>{postVerdict.summary}</span>
        </div>

        {activeBasisFunctions.length > 0 && (
          <TableScroll stack className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
              <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2 text-left dark:border-slate-700">Function</th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">T₀</th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">T₁</th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">S</th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">M</th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {activeBasisFunctions.map((fn) => (
                  <tr key={fn.id}>
                    <td className="px-3 py-1.5 text-left font-semibold text-slate-900 dark:text-slate-100">
                      {fn.label}
                    </td>
                    {(['T0', 'T1', 'S', 'M', 'L'] as const).map((k) => (
                      <td
                        key={k}
                        className={`px-3 py-1.5 font-bold ${
                          fn.classes[k]
                            ? 'text-slate-700 dark:text-slate-300'
                            : 'text-teal-700 dark:text-teal-400'
                        }`}
                      >
                        {fn.classes[k] ? '+' : '−'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
        {activeBasisFunctions.length === 0 && (
          <p className="text-xs text-slate-600 dark:text-slate-400">
            The class table needs at least one function in the basis — tap a chip above, or one of the
            {'{…}'} presets, to fill it in.
          </p>
        )}
      </div>

      <QuantifierBench />

      <SetAlgebraBench />
    </section>
  );
}
