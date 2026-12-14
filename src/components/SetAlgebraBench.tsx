import { useMemo, useState } from 'react';
import { Check, Lightbulb, X } from 'lucide-react';
import {
  SET_IDENTITY_PRESETS,
  SET_PATTERNS,
  SET_PRESETS,
  checkSetIdentity,
  evalSetElements,
  evalSetPattern,
  explainSetExpr,
  inclusionExclusion,
  parseSetExpr,
  parseSetIdentity,
  powerSetSample,
  productSample,
  setExprText,
  setRegions,
  type SetIdentityCheck,
  type SetVar,
} from '../utils/mathEngine';

/** Where each of the eight membership regions is drawn on the three-circle plate. */
const REGION_SPOTS: Record<string, { x: number; y: number }> = {
  '111': { x: 130, y: 116 },
  '110': { x: 130, y: 74 },
  '101': { x: 104, y: 138 },
  '011': { x: 156, y: 138 },
  '100': { x: 70, y: 76 },
  '010': { x: 190, y: 76 },
  '001': { x: 130, y: 186 },
};

const CIRCLES: { name: SetVar; cx: number; cy: number }[] = [
  { name: 'A', cx: 95, cy: 92 },
  { name: 'B', cx: 165, cy: 92 },
  { name: 'C', cx: 130, cy: 152 },
];

const VAR_KEYS: SetVar[] = ['A', 'B', 'C'];

const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

const sup = (n: number) => String(n).split('').map((d) => SUPERSCRIPT[d] ?? d).join('');
const braces = (xs: string[]) => (xs.length ? `{${xs.join(', ')}}` : '∅');

/**
 * Ticket 2 Q3 as a plate: every element of U answers “in A? in B? in C?”, so there are eight
 * regions, an expression is a choice of regions, and an identity either survives all eight or
 * dies in a named one.
 */
export function SetAlgebraBench() {
  const [presetId, setPresetId] = useState(SET_PRESETS[0].id);
  const preset = SET_PRESETS.find((p) => p.id === presetId) ?? SET_PRESETS[0];
  const [universe, setUniverse] = useState<string[]>(preset.universe);
  const [sets, setSets] = useState<Record<SetVar, string[]>>(preset.sets);
  const [source, setSource] = useState('A ∖ (B ∪ C)');
  const [identity, setIdentity] = useState('(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ');
  const [region, setRegion] = useState<string | null>(null);

  const regions = useMemo(() => setRegions(universe, sets), [universe, sets]);
  const parsed = parseSetExpr(source);
  const expr = parsed.ok ? parsed.expr : null;
  const result = expr ? evalSetElements(expr, universe, sets) : [];
  const explained = useMemo(
    () => (expr ? explainSetExpr(expr, universe, sets) : []),
    [expr, universe, sets],
  );
  const litPatterns = expr ? SET_PATTERNS.filter((p) => evalSetPattern(expr, p)).map((p) => p.code) : [];
  const identityCheck = useMemo<{ ok: false; error: string } | { ok: true; check: SetIdentityCheck }>(() => {
    const split = parseSetIdentity(identity);
    if (!split.ok) return { ok: false, error: split.error };
    if (!split.rhs) return { ok: false, error: 'an identity needs one = sign, e.g. A ∖ B = A ∩ Bᶜ' };
    return { ok: true, check: checkSetIdentity(split.expr, split.rhs) };
  }, [identity]);
  const counts = inclusionExclusion(universe, sets);
  const power = powerSetSample(sets.A);
  const times = productSample(sets.A, sets.B);
  const failing = identityCheck.ok && !identityCheck.check.holds ? identityCheck.check.differ : [];
  const counter = {
    u: failing.map((d) => 'x' + d.pattern.code),
    A: failing.filter((d) => d.pattern.bits.A).map((d) => 'x' + d.pattern.code),
    B: failing.filter((d) => d.pattern.bits.B).map((d) => 'x' + d.pattern.code),
    C: failing.filter((d) => d.pattern.bits.C).map((d) => 'x' + d.pattern.code),
  };
  const shared = sets.A.filter((x) => sets.B.includes(x));
  const outside = regions.find((r) => r.pattern.code === '000');
  const outsideChosen = region === '000';

  const loadPreset = (id: string) => {
    const next = SET_PRESETS.find((p) => p.id === id);
    if (!next) return;
    setPresetId(id);
    setUniverse(next.universe);
    setSets(next.sets);
    setRegion(null);
  };

  const toggle = (element: string, v: SetVar) => {
    setSets((prev) => ({
      ...prev,
      [v]: prev[v].includes(element) ? prev[v].filter((x) => x !== element) : [...prev[v], element].sort(),
    }));
  };

  const toggleUniverse = (element: string) => {
    const leaving = universe.includes(element);
    setUniverse((prev) => (leaving ? prev.filter((x) => x !== element) : [...prev, element].sort()));
    if (leaving) {
      setSets((prev) => {
        const next: Record<SetVar, string[]> = { A: [], B: [], C: [] };
        for (const v of VAR_KEYS) next[v] = prev[v].filter((x) => x !== element);
        return next;
      });
    }
    setRegion(null);
  };

  const selected = regions.find((r) => r.pattern.code === region);

  return (
    <div className="space-y-4 rounded-xl border border-cyan-200 bg-cyan-50/50 p-4 dark:border-cyan-900/60 dark:bg-cyan-950/25">
      <div>
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Sets as membership regions (Ticket 2 Q3)
        </h4>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          An element of <b className="font-mono">U</b> answers exactly three questions — in{' '}
          <b className="font-mono">A</b>?, in <b className="font-mono">B</b>?, in{' '}
          <b className="font-mono">C</b>? — so there are eight possible answers and every set
          operation is only a choice among them. That is the same ✓/✗ arithmetic as the ANF panel
          above it: <b className="font-mono">A ∩ B</b> is conjunction, <b className="font-mono">∪</b>{' '}
          is disjunction, <b className="font-mono">∖</b> is <b className="font-mono">x ∧ ¬y</b> and{' '}
          <b className="font-mono">△</b> is <b className="font-mono">x ⊕ y</b>. A law either survives
          all eight regions for every choice of the sets, or it dies in a region you can name.
        </p>
        <p className="mt-2 rounded-lg bg-white/70 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-950/60 dark:text-slate-400">
          <b className="text-slate-800 dark:text-slate-200">What to do:</b> tap a preset, then{' '}
          <b>tap A / B / C under each element</b> to move it between regions — the plate and the
          region counts follow. <b>Pick or type an expression</b> to see which elements it selects
          and the ✓/✗ arithmetic that decided each one. Then <b>tap a suggested identity</b> (or
          type your own with one <b className="font-mono">=</b>) and read which region breaks it.
          The counts strip at the bottom is inclusion–exclusion, <b className="font-mono">𝒫(A)</b>{' '}
          and <b className="font-mono">A × B</b> on the sets you built.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {SET_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => loadPreset(p.id)}
            aria-pressed={presetId === p.id}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              presetId === p.id
                ? 'border-cyan-500 bg-cyan-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>
      <p className="text-2xs leading-relaxed text-slate-600 dark:text-slate-400">{preset.note}</p>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Universe U = {'{'}
            {universe.join(', ')}{'}'} — tap a number to put that element in or out of U, tap{' '}
            <b className="font-mono">A</b> / <b className="font-mono">B</b> /{' '}
            <b className="font-mono">C</b> to say which sets hold it
          </p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {Array.from(new Set([...universe, ...VAR_KEYS.flatMap((v) => sets[v])])).map((el) => {
              const inU = universe.includes(el);
              const spot = SET_PATTERNS.find(
                (p) => p.bits.A === sets.A.includes(el) && p.bits.B === sets.B.includes(el) && p.bits.C === sets.C.includes(el),
              );
              const lit = inU && expr ? evalSetPattern(expr, spot!) : false;
              return (
                <div
                  key={el}
                  className={`rounded-lg border px-2 py-1.5 ${
                    lit
                      ? 'border-cyan-500 bg-cyan-100/70 dark:border-cyan-700 dark:bg-cyan-950/60'
                      : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleUniverse(el)}
                    aria-pressed={inU}
                    className={`block w-full text-center font-mono text-xs font-bold ${
                      inU
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-400 line-through dark:text-slate-500'
                    }`}
                  >
                    {el}
                  </button>
                  <div className="mt-1 flex gap-1">
                    {VAR_KEYS.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => toggle(el, v)}
                        disabled={!inU}
                        aria-pressed={sets[v].includes(el)}
                        className={`h-6 w-6 rounded border font-mono text-2xs font-bold transition disabled:opacity-40 ${
                          sets[v].includes(el)
                            ? 'border-cyan-600 bg-cyan-600 text-white'
                            : 'border-slate-300 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-center font-mono text-2xs text-slate-500 dark:text-slate-400">
                    {inU ? spot!.code : 'outside U'}
                  </p>
                </div>
              );
            })}
          </div>

          <label
            htmlFor="set-expr"
            className="mt-4 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Expression to build
          </label>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {['A ∖ B', 'A △ B', '(A ∪ B)ᶜ', 'A ∩ (B ∪ C)', 'A △ C △ B'].map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSource(src)}
                aria-pressed={source === src}
                className={`rounded-lg border px-2.5 py-1 font-mono text-2xs transition ${
                  source === src
                    ? 'border-cyan-500 bg-cyan-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {src}
              </button>
            ))}
          </div>
          <input
            id="set-expr"
            type="text"
            value={source}
            onChange={(ev) => setSource(ev.target.value)}
            placeholder="A - (B + C)'"
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-cyan-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <p className="mt-1 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
            Symbols: <b className="font-mono">∪ ∩ ∖ △ ᶜ U ∅</b> (also{' '}
            <b className="font-mono">+ * - ^ ' ( )</b>). ∩ and ∖ bind at the same level, left to
            right; ∪ and △ bind looser — when in doubt write the brackets, because the marker reads
            what you wrote, not what you meant.
          </p>
        </div>

        <div>
          <svg viewBox="0 0 260 230" className="w-full max-w-[280px]" role="img" aria-label="Three-set Venn plate">
            <rect x="4" y="4" width="252" height="222" rx="10" className="fill-white/70 stroke-slate-300 dark:fill-slate-950/60 dark:stroke-slate-700" />
            {CIRCLES.map((c) => (
              <circle
                key={c.name}
                cx={c.cx}
                cy={c.cy}
                r="62"
                className="fill-cyan-500/10 stroke-cyan-600/70 dark:fill-cyan-400/10 dark:stroke-cyan-500/70"
                strokeWidth="1.5"
              />
            ))}
            {CIRCLES.map((c) => (
              <text
                key={`lbl-${c.name}`}
                x={c.name === 'A' ? 46 : c.name === 'B' ? 214 : 130}
                y={c.name === 'C' ? 216 : 42}
                className="fill-slate-700 text-xs font-bold dark:fill-slate-200"
                textAnchor="middle"
              >
                {c.name}
              </text>
            ))}
            {regions.map((r) => {
              const spot = REGION_SPOTS[r.pattern.code];
              if (!spot) return null;
              const lit = litPatterns.includes(r.pattern.code);
              const chosen = region === r.pattern.code;
              return (
                <g key={r.pattern.code} onClick={() => setRegion(chosen ? null : r.pattern.code)} className="cursor-pointer">
                  <circle cx={spot.x} cy={spot.y} r="13" className="fill-transparent" />
                  <text
                    x={spot.x}
                    y={spot.y + 4}
                    textAnchor="middle"
                    className={
                      chosen
                        ? 'fill-amber-600 text-sm font-black'
                        : lit
                          ? 'fill-cyan-700 text-sm font-black dark:fill-cyan-300'
                          : 'fill-slate-500 text-xs dark:fill-slate-400'
                    }
                  >
                    {r.elements.length}
                  </text>
                </g>
              );
            })}
            <g onClick={() => setRegion(outsideChosen ? null : '000')} className="cursor-pointer">
              <rect
                x="124"
                y="6"
                width="126"
                height="17"
                rx="6"
                className={
                  outsideChosen
                    ? 'fill-amber-100 dark:fill-amber-950/60'
                    : litPatterns.includes('000')
                      ? 'fill-cyan-100 dark:fill-cyan-950/60'
                      : 'fill-slate-100 dark:fill-slate-800'
                }
              />
              <text
                x="187"
                y="19"
                textAnchor="middle"
                className="fill-slate-700 text-2xs font-semibold dark:fill-slate-200"
              >
                outside all three: {outside ? outside.elements.length : 0}
              </text>
            </g>
          </svg>
          <p className="mt-1 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
            Numbers are how many elements of U sit in that region.{' '}
            <b className="text-cyan-700 dark:text-cyan-300">Cyan</b> = the expression selects this
            region; tap any number to read the region.
          </p>
          {selected && (
            <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-2xs leading-relaxed text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200">
              <b className="font-mono">{selected.pattern.label}</b> — {selected.pattern.reading} ·{' '}
              {selected.elements.length
                ? `this U places ${selected.elements.join(', ')} here`
                : 'empty on this U, so it cannot supply a counterexample here'}
            </div>
          )}
        </div>
      </div>

      {!parsed.ok ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
        >
          {parsed.error} The sets and the plate above stay as they are.
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <p className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
              {setExprText(expr!)} = {result.length ? `{${result.join(', ')}}` : '∅'}
            </p>
            <p className="mt-1 text-2xs text-slate-600 dark:text-slate-400">
              {result.length} of {universe.length} elements · regions used:{' '}
              <b className="font-mono">{litPatterns.join(' ') || 'none'}</b>
            </p>
            <ul className="mt-2 space-y-1">
              {explained.map((v) => (
                <li key={v.element} className="flex flex-wrap items-baseline gap-2 font-mono text-2xs">
                  <span
                    className={`inline-block w-16 rounded border px-1.5 py-0.5 text-center font-bold ${
                      v.holds
                        ? 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-900/70 dark:bg-teal-950/40 dark:text-teal-200'
                        : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200'
                    }`}
                  >
                    {v.element} {v.holds ? '∈' : '∉'}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">region {v.pattern.code}</span>
                  <span className="text-slate-800 dark:text-slate-200">{v.trace}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Is it a law? Check the identity in all eight regions
            </p>
            <input
              type="text"
              value={identity}
              onChange={(ev) => setIdentity(ev.target.value)}
              placeholder="A ∖ (B ∩ C) = (A ∖ B) ∩ (A ∖ C)"
              aria-label="Identity to check"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-cyan-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <div className="flex flex-wrap gap-1.5">
              {SET_IDENTITY_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setIdentity(p.statement)}
                  aria-pressed={identity === p.statement}
                  className={`rounded-lg border px-2 py-1 text-2xs font-semibold transition ${
                    identity === p.statement
                      ? 'border-cyan-500 bg-cyan-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            {!identityCheck.ok ? (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
              >
                {identityCheck.error}
              </p>
            ) : (
              <>
                <p
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                    identityCheck.check.holds
                      ? 'border-teal-200 bg-teal-50/70 text-teal-900 dark:border-teal-900/70 dark:bg-teal-950/35 dark:text-teal-200'
                      : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300'
                  }`}
                >
                  {identityCheck.check.holds ? <Check size={13} className="mr-1 inline-block" /> : <X size={13} className="mr-1 inline-block" />}
                  {identityCheck.check.note}.
                </p>
                <table className="w-full text-2xs">
                  <thead>
                    <tr className="text-left font-semibold text-slate-600 dark:text-slate-400">
                      <th className="py-1 font-mono">region</th>
                      <th className="py-1 font-mono">{identityCheck.check.lhs}</th>
                      <th className="py-1 font-mono">{identityCheck.check.rhs}</th>
                      <th className="py-1">elements here</th>
                    </tr>
                  </thead>
                  <tbody>
                    {identityCheck.check.rows.map((row) => {
                      const here = regions.find((r) => r.pattern.code === row.pattern.code);
                      const clash = row.lhs !== row.rhs;
                      return (
                        <tr
                          key={row.pattern.code}
                          className={`border-t border-slate-200 dark:border-slate-700 ${
                            clash ? 'bg-red-50/70 dark:bg-red-950/30' : ''
                          }`}
                        >
                          <td className="py-1 pr-2 font-mono text-slate-800 dark:text-slate-200">
                            {row.pattern.code} <span className="text-slate-500">{row.pattern.label}</span>
                          </td>
                          <td className="py-1 pr-2 font-mono">{row.lhs ? '✓' : '✗'}</td>
                          <td className="py-1 pr-2 font-mono">{row.rhs ? '✓' : '✗'}</td>
                          <td className="py-1 font-mono text-slate-600 dark:text-slate-400">
                            {here && here.elements.length ? here.elements.join(', ') : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {!identityCheck.check.holds && (
                  <p className="flex items-start gap-1.5 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
                    <Lightbulb size={13} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>
                      Each failing region becomes ONE fresh element, named after the region it came
                      from: <b className="font-mono">x101</b> is in A and C but not in B. So U ={' '}
                      {braces(counter.u)}, A = {braces(counter.A)}, B = {braces(counter.B)}, C ={' '}
                      {braces(counter.C)} make the two sides differ — four lines that refute a law
                      which “looks right on a picture”. Your own U already supplies such elements
                      whenever the last column is not “—”.
                    </span>
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-2xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          <b className="text-slate-900 dark:text-slate-100">Inclusion–exclusion</b>
          <p className="mt-1 font-mono">{counts.arithmetic}</p>
          <p className="mt-1">
            {counts.ok
              ? `matches the union actually built: ${counts.union.length} elements ${counts.union.length ? `{${counts.union.join(', ')}}` : '∅'}`
              : 'does not match the union — recount the intersections'}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-2xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          <b className="text-slate-900 dark:text-slate-100">Power set 𝒫(A)</b>
          <p className="mt-1 font-mono">
            |A| = {sets.A.length} ⇒ |𝒫(A)| = 2{sup(sets.A.length)} = {power.total}
          </p>
          <p className="mt-1 font-mono">
            {power.listed.map((s) => (s.length ? `{${s.join(', ')}}` : '∅')).join(' ')}
            {power.truncated ? ' …' : ''}
          </p>
          <p className="mt-1">
            {power.truncated
              ? `first ${power.listed.length} of ${power.total} listed — the count, not the list, is what the ticket asks for`
              : 'the whole of 𝒫(A), including ∅ and A itself'}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-2xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          <b className="text-slate-900 dark:text-slate-100">Product A × B</b>
          <p className="mt-1 font-mono">
            |A| · |B| = {sets.A.length} · {sets.B.length} = {times.total} ordered pairs
          </p>
          <p className="mt-1 font-mono">
            {times.listed.join(' ')}
            {times.truncated ? ' …' : ''}
          </p>
          <p className="mt-1">
            ordered, so (x, y) and (y, x) are different pairs unless x = y — and{' '}
            {shared.length === 0
              ? 'A and B share no element, so A × B contains no diagonal pair at all'
              : `the diagonal pairs (x, x) live here for x = ${shared.join(', ')}`}
          </p>
        </div>
      </div>

      <p className="text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
        Worked Example 1 of the ticket publishes A ∖ B = {'{'}1, 2{'}'}, B ∖ A = {'{'}5, 6{'}'},{' '}
        (A ∪ B)ᶜ = {'{'}7{'}'} = Ā ∩ B̄ on U = {'{'}1…7{'}'}. Load “The ticket’s own sets”
        and type the same four expressions to see the plate agree; then try{' '}
        <b className="font-mono">A ∖ (B ∩ C) = (A ∖ B) ∩ (A ∖ C)</b> and read the region where it
        fails — ∖ only reaches through a connective by <b>flipping</b> it: over ∪ it becomes{' '}
        <b className="font-mono">∩</b>, over ∩ it becomes <b className="font-mono">∪</b>.
      </p>
    </div>
  );
}
