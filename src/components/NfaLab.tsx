import { TableScroll } from './TableScroll';
import { useMemo, useState } from 'react';
import { Check, Lightbulb, RotateCcw, X } from 'lucide-react';
import { SelectedName } from './SelectedName';
import {
  NFA_EPS,
  NFA_SPECS,
  REGEX_PRESETS,
  checkDfaAgainstLanguage,
  checkNfaAgainstLanguage,
  dfaToRegex,
  minimizeDfa,
  regexAcceptsKeys,
  regexText,
  regexToNfaSpec,
  runNfaSpec,
  subsetConstruction,
  subsetToDfaSpec,
  type NfaId,
  type NfaSpec,
} from '../utils/mathEngine';

type NfaOverride = { delta: NfaSpec['delta']; epsilon: Record<string, string[]> };

const NFA_SAMPLES: Record<NfaId, string[]> = {
  secondLast1: ['1011', '0101', '1', ''],
  begins11: ['110', '011', '0', ''],
  union00or11: ['0101', '110', '001', '10'],
};

/** Words offered when the machine came from a regular expression instead of a preset. */
const REGEX_SAMPLES = ['0', '1', '00', '11', '010', '1101', '0110'];

const setText = (set: readonly string[]) => (set.length === 0 ? '∅' : `{${set.join(', ')}}`);

const cloneSpec = (spec: Pick<NfaSpec, 'delta' | 'epsilon'>): NfaOverride => ({
  delta: Object.fromEntries(
    Object.entries(spec.delta).map(([s, row]) => [
      s,
      Object.fromEntries(Object.entries(row).map(([k, list]) => [k, [...list]])),
    ])
  ),
  epsilon: Object.fromEntries(Object.entries(spec.epsilon).map(([s, list]) => [s, [...list]])),
});

export function NfaLab() {
  const [nfaId, setNfaId] = useState<NfaId>('secondLast1');
  const [word, setWord] = useState<string>('1011');
  const [regexSrc, setRegexSrc] = useState<string>('');
  const [regexDraft, setRegexDraft] = useState<string>('(0 + 1)*1(0 + 1)');
  const [regexSpec, setRegexSpec] = useState<NfaSpec | null>(null);
  const [regexError, setRegexError] = useState<string | null>(null);
  const [override, setOverride] = useState<NfaOverride | null>(null);
  const [note, setNote] = useState<string>(
    'Tap a sample word, then read the live set row by row.'
  );

  const presetSpec = NFA_SPECS[nfaId];
  // A failed rebuild keeps the last working machine on screen, so a typo cannot silently
  // swap the panels back to the preset the selector happens to be showing.
  const preset: NfaSpec = regexSpec ?? presetSpec;
  const fromRegex = regexSpec !== null;
  const samples = useMemo(
    () =>
      fromRegex
        ? REGEX_SAMPLES.filter((w) =>
            w
              .split('')
              .every((ch) => (regexSpec as NfaSpec).classes.some((c) => c.match(ch)))
          )
        : NFA_SAMPLES[nfaId],
    [fromRegex, nfaId, regexSpec]
  );
  const spec = useMemo<NfaSpec>(
    () => ({ ...preset, ...(override ?? { delta: preset.delta, epsilon: preset.epsilon }) }),
    [preset, override]
  );
  const run = useMemo(() => runNfaSpec(spec, word), [spec, word]);
  const built = useMemo(() => subsetConstruction(spec), [spec]);
  const derived = useMemo(() => subsetToDfaSpec(spec, built), [spec, built]);
  const minimized = useMemo(() => minimizeDfa(derived), [derived]);
  const nfaCheck = useMemo(() => checkNfaAgainstLanguage(spec, 5), [spec]);
  const dfaCheck = useMemo(() => checkDfaAgainstLanguage(derived, 5), [derived]);
  const edited = override !== null;
  const generated = fromRegex;

  // State elimination runs on whichever DFA is on screen, and the elimination order is
  // remembered per machine — a rebuild or a preset swap must not replay a stale order.
  const elimKey = useMemo(
    () =>
      [
        derived.states.join(','),
        derived.start,
        derived.accepting.join(','),
        derived.classes.map((c) => c.key).join(','),
        Object.entries(derived.delta)
          .map(([s, row]) => `${s}:${Object.entries(row).map(([k, t]) => `${k}→${t}`).join(';')}`)
          .join('|'),
      ].join('#'),
    [derived]
  );
  const [elimChoice, setElimChoice] = useState<{ key: string; source: 'derived' | 'minimal'; order: string[] }>({
    key: '',
    source: 'minimal',
    order: [],
  });
  const onThisMachine = elimChoice.key === elimKey;
  const elimSource = onThisMachine ? elimChoice.source : 'minimal';
  const elimMachine = elimSource === 'derived' ? derived : minimized.reduced;
  const elimOrder = onThisMachine ? elimChoice.order.filter((s) => elimMachine.states.includes(s)) : [];
  const gnfa = useMemo(() => dfaToRegex(elimMachine, elimOrder), [elimMachine, elimOrder]);
  const elimStage = gnfa.stages[Math.min(elimOrder.length, gnfa.stages.length - 1)];
  const elimDone = elimOrder.length === elimMachine.states.length;
  const elimSweep = useMemo(() => {
    const letters = elimMachine.classes.map((c) => c.key);
    let tested = 0;
    let bad = 0;
    const walk = (prefix: string[]) => {
      tested += 1;
      if (regexAcceptsKeys(gnfa.ast, prefix) !== elimMachine.acceptsKeys(prefix)) bad += 1;
      if (prefix.length < 6) for (const c of letters) walk([...prefix, c]);
    };
    walk([]);
    return { tested, bad };
  }, [gnfa, elimMachine]);
  const setElim = (order: string[], source: 'derived' | 'minimal') =>
    setElimChoice({ key: elimKey, source, order });
  // The other table is always one tap away, so the card can say how much shorter it would be.
  const elimAlt = useMemo(() => {
    const other = elimSource === 'derived' ? minimized.reduced : derived;
    return {
      source: elimSource === 'derived' ? ('minimal' as const) : ('derived' as const),
      states: other.states.length,
      length: dfaToRegex(other).expression.length,
    };
  }, [elimSource, derived, minimized]);

  const pick = (id: NfaId) => {
    setNfaId(id);
    setRegexSrc('');
    setRegexSpec(null);
    setRegexError(null);
    setOverride(null);
    setWord(NFA_SAMPLES[id][0]);
    setNote(`${NFA_SPECS[id].title} loaded — ${NFA_SPECS[id].why}`);
  };

  const applyRegex = (src: string) => {
    const compiled = regexToNfaSpec(src);
    if (!compiled.ok) {
      setRegexError(compiled.error);
      setNote(`Nothing was built: ${compiled.error}`);
      return;
    }
    setRegexError(null);
    setRegexSrc(src);
    setRegexSpec(compiled.spec);
    setOverride(null);
    setWord(REGEX_SAMPLES.find((w) => w.split('').every((ch) => compiled.letters.includes(ch))) ?? '');
    setNote(
      `R = ${regexText(compiled.ast)} compiled into ${compiled.spec.states.length} states with ${
        Object.keys(compiled.spec.epsilon).length
      } states holding ε-moves — the alphabet is {${compiled.letters.join(', ')}}.`
    );
  };

  const toggle = (state: string, key: string, target: string) => {
    // A fresh object every tap: React skips the memos when the override is mutated in place,
    // so the table would repaint while the run, construction and language check stayed stale.
    const base = cloneSpec(override ?? preset);
    const list = key === NFA_EPS ? (base.epsilon[state] ?? []) : (base.delta[state]?.[key] ?? []);
    const next = list.includes(target) ? list.filter((t) => t !== target) : [...list, target];
    if (key === NFA_EPS) base.epsilon[state] = next;
    else base.delta[state] = { ...base.delta[state], [key]: next };
    setOverride(base);
    setNote(
      `${state} ${key === NFA_EPS ? '→ ε' : `on "${key}"`} now goes to ${setText(next)}${
        next.length === 0 ? ' — that branch dies here.' : '.'
      }`
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          From a regular expression (Kleene’s theorem, Ticket 9 Q1)
        </h4>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Type an expression and the bench compiles it into an ε-NFA by Thompson construction, then
          determinises that machine with the very same subset construction below. Use <b>+</b> (or{' '}
          <b>|</b>) for union, write symbols side by side for concatenation, <b>*</b> for repetition
          and <b>λ</b> for the empty word — so <b>(0 + 1)*00</b> reads “anything, then 00”.{' '}
          <span className="font-semibold text-blue-800 dark:text-blue-300">
            Tap “Build the machine”, or tap one of the course expressions.
          </span>
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <label htmlFor="nfa-regex" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            R =
          </label>
          <input
            id="nfa-regex"
            type="text"
            value={regexDraft}
            onChange={(ev) => setRegexDraft(ev.target.value)}
            placeholder="(0 + 1)*1(0 + 1)"
            className="min-w-0 flex-1 basis-[180px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={() => applyRegex(regexDraft)}
            className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-blue-800"
          >
            Build the machine
          </button>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {REGEX_PRESETS.map((presetExpr) => (
            <button
              key={presetExpr.src}
              type="button"
              onClick={() => {
                setRegexDraft(presetExpr.src);
                applyRegex(presetExpr.src);
              }}
              className={`rounded-lg border px-3 py-2 text-left transition ${
                regexSrc === presetExpr.src
                  ? 'border-blue-400 bg-blue-100 dark:border-blue-700 dark:bg-blue-950/60'
                  : 'border-slate-300 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700'
              }`}
            >
              <span className="block font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                {presetExpr.src}
              </span>
              <span className="mt-0.5 block text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
                {presetExpr.caption}
              </span>
            </button>
          ))}
        </div>
        {regexError && (
          <p
            role="alert"
            className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
          >
            {regexError} — the machine from your last successful build is still on screen.
          </p>
        )}
        {fromRegex && (
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            <b className="text-slate-800 dark:text-slate-200">Now showing your expression:</b>{' '}
            {preset.language}. Its arrows come from the construction, so they are listed rather than
            tapped — pick a course preset in the selector below to edit arrows chip by chip.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="nfa-select"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Nondeterministic machine
          </label>
          <select
            id="nfa-select"
            value={nfaId}
            onChange={(ev) => pick(ev.target.value as NfaId)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="secondLast1">Ticket 6 Q1 — 2nd-to-last symbol is 1</option>
            <option value="begins11">Strings beginning with &quot;11&quot; — needs ∅</option>
            <option value="union00or11">ε-NFA: &quot;contains 00&quot; OR &quot;begins 11&quot;</option>
          </select>
            <SelectedName />
          <p className="mt-1.5 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
            {fromRegex
              ? `The machine below is yours, not the selected preset (“${presetSpec.title}”) — tap any option here to go back and edit arrows.`
              : preset.language}
          </p>
        </div>
        <div>
          <label
            htmlFor="nfa-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Test word — type it, or tap a sample
          </label>
          <p className="mt-1 text-2xs text-slate-500 dark:text-slate-400">{spec.alphabetError}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <input
              id="nfa-input"
              type="text"
              value={word}
              onChange={(ev) => setWord(ev.target.value)}
              placeholder="e.g. 0101 — 0 and 1 only"
              className="min-w-0 flex-1 basis-[130px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {samples.map((sample, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setWord(sample)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {sample === '' ? 'λ (empty)' : sample}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="info-box text-xs leading-relaxed text-slate-600 dark:text-slate-400">
        <b className="text-slate-800 dark:text-slate-200">What to do:</b> every cell below lists{' '}
        <i>all</i> the states the machine may jump to, so a cell with two entries means the machine
        splits into two branches and an empty cell means that branch dies. Read a word and watch the{' '}
        <b>live set</b> column: the machine is accepted as soon as <i>one</i> state in the set is final.
        Then compare with the <b>equivalent DFA</b> table — one DFA state per set that actually appears,
        plus a ∅ row if some word kills every branch. Tap a state chip in a cell to add or remove that
        move; the construction, the minimisation and the language check all recompute. Finish with{' '}
        <b>state elimination</b> at the bottom of the page to get a regular expression back.{' '}
        <span className="font-semibold text-blue-800 dark:text-blue-300">Now:</span> {note}
      </p>

      {!run.valid ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
        >
          {run.error}
        </div>
      ) : (
        <div
          className={`rounded-lg border p-4 text-sm font-semibold ${
            run.accepted
              ? 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200'
              : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
          }`}
        >
          {run.summary}
          {run.witness && (
            <span className="mt-1 block font-mono text-xs font-normal">
              one accepting branch: {run.witness.join(' → ')}
            </span>
          )}
        </div>
      )}

      {run.valid && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              The run as sets of states
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Row 0 is the ε-closure of {spec.start} — the states free to reach before any input is
              read.
            </p>
            <TableScroll stack className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                  <tr>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">step</th>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">read</th>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">
                      live set
                    </th>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">
                      branches
                    </th>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">
                      final?
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white text-slate-700 dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  <tr>
                    <td className="px-2 py-1.5">0</td>
                    <td className="px-2 py-1.5 text-slate-500 dark:text-slate-400">—</td>
                    <td className="px-2 py-1.5">{setText(run.startSet)}</td>
                    <td className="px-2 py-1.5">{run.startSet.length}</td>
                    <td className="px-2 py-1.5">
                      {run.steps.length === 0 && word.trim() === ''
                        ? run.accepted
                          ? 'yes (λ)'
                          : 'no (λ)'
                        : '—'}
                    </td>
                  </tr>
                  {run.steps.map((st) => (
                    <tr key={st.index}>
                      <td className="px-2 py-1.5">{st.index}</td>
                      <td className="px-2 py-1.5 font-bold text-blue-700 dark:text-blue-400">
                        {st.symbol}
                      </td>
                      <td className="px-2 py-1.5">
                        {setText(st.move)} → {setText(st.after)}
                      </td>
                      <td className="px-2 py-1.5">{st.after.length}</td>
                      <td className="px-2 py-1.5">
                        {st.hasFinal ? (
                          <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-300">
                            <Check size={13} /> yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <X size={13} /> no
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              After &quot;{word.trim() || 'λ'}&quot; the live set is{' '}
              <span className="font-mono">{setText(run.finalSet)}</span>
              {run.finalSet.length === 0
                ? ' — no branch survived, so the NFA simply stops with nothing to be in.'
                : run.accepted
                  ? `, which contains ${run.finalSet.filter((s) => spec.accepting.includes(s)).join(' + ')} ∈ F.`
                  : ', and none of its states is final.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Equivalent DFA by subset construction
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {built.rows.length} DFA state{built.rows.length === 1 ? '' : 's'} from{' '}
              {spec.states.length} NFA states
              {built.epsUsed ? `, and the start set is ${built.epsAtStart + 1} wide because of ε-moves` : ''}
              {built.deadReached
                ? `. Reading ${built.deadWord?.join('') || 'λ'} kills every branch, so ∅ needs its own row`
                : ''}
              .
            </p>
            <TableScroll stack className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                  <tr>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">state</th>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">
                      subset of NFA states
                    </th>
                    {built.keys.map((k) => (
                      <th key={k} className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">
                        f(·, {k})
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white text-slate-700 dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {built.rows.map((row) => (
                    <tr
                      key={row.name}
                      className={
                        row.dead
                          ? 'bg-rose-50/70 dark:bg-rose-950/30'
                          : row.accepting
                            ? 'bg-teal-50/70 dark:bg-teal-950/30'
                            : undefined
                      }
                    >
                      <td className="px-2 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                        {row.name}
                        {row.name === built.startName && (
                          <span className="ml-1 text-2xs font-semibold text-blue-700 dark:text-blue-300">
                            →
                          </span>
                        )}
                        {row.accepting && (
                          <span className="ml-1 text-2xs font-semibold text-teal-700 dark:text-teal-300">
                            ◎
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-1.5">{row.label}</td>
                      {built.keys.map((k) => (
                        <td key={k} className="px-2 py-1.5">
                          {row.targets[k]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
            <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <Lightbulb size={14} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                Myhill–Nerode on this table keeps{' '}
                <b className="text-slate-800 dark:text-slate-200">
                  {minimized.reduced.states.length}
                </b>{' '}
                {minimized.reduced.states.length === 1 ? 'state' : 'states'}
                {minimized.minimal
                  ? ' — the construction is already minimal, so these subsets are the whole answer.'
                  : minimized.reduced.states.length === 1
                    ? ': every subset demands the same future, so one state is enough.'
                    : `: your ${built.rows.length} subsets collapse into ${minimized.reduced.states.length}, because different branch-sets can still demand the same future.`}
              </span>
            </p>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Transition table f(state, symbol) — every cell is a set
            </h4>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {generated
                ? 'These arrows were produced by the construction, so they are printed as sets instead of tapped. Choose a course preset in the selector above to add or remove moves one chip at a time.'
                : 'Tap a state chip to make that move exist or stop existing. The ε column is the free moves. A row with no chip for a symbol is a branch that dies.'}
            </p>
          </div>
          {edited && (
            <button
              type="button"
              onClick={() => {
                setOverride(null);
                setNote('Table reset to the course machine.');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw size={13} />
              Reset to course table
            </button>
          )}
          {generated && (
            <button
              type="button"
              onClick={() => pick('secondLast1')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw size={13} />
              Back to the Ticket 6 machine
            </button>
          )}
        </div>

        <TableScroll matrix className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
              <tr>
                <th className="border-b border-slate-200 px-3 py-2 font-semibold dark:border-slate-700">
                  state
                </th>
                {[...spec.classes.map((c) => c.key), NFA_EPS].map((k) => (
                  <th
                    key={k}
                    className="border-b border-slate-200 px-2 py-2 font-semibold dark:border-slate-700"
                  >
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
              {spec.states.map((s) => (
                <tr key={s}>
                  <td className="px-3 py-2 font-mono font-bold text-slate-900 dark:text-slate-100">
                    {s}
                    {s === spec.start && (
                      <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-2xs font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                        start
                      </span>
                    )}
                    {spec.accepting.includes(s) && (
                      <span className="ml-2 rounded bg-teal-50 px-1.5 py-0.5 text-2xs font-semibold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                        final
                      </span>
                    )}
                  </td>
                  {[...spec.classes.map((c) => c.key), NFA_EPS].map((k) => (
                    <td key={k} className="px-2 py-1.5 align-top">
                      {generated ? (
                        <span className="font-mono text-2xs text-slate-700 dark:text-slate-300">
                          {setText(k === NFA_EPS ? spec.epsilon[s] ?? [] : spec.delta[s]?.[k] ?? [])}
                        </span>
                      ) : (
                      <div
                        role="group"
                        aria-label={`targets of ${s} on ${k}`}
                        className="flex flex-wrap gap-1"
                      >
                        {spec.states.map((t) => {
                          const on = (
                            k === NFA_EPS ? spec.epsilon[s] ?? [] : spec.delta[s]?.[k] ?? []
                          ).includes(t);
                          return (
                            <button
                              key={t}
                              type="button"
                              aria-pressed={on}
                              onClick={() => toggle(s, k, t)}
                              className={`rounded border px-1.5 py-0.5 font-mono text-2xs font-semibold transition ${
                                on
                                  ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-400 dark:bg-blue-500'
                                  : 'border-slate-300 bg-slate-50 text-slate-500 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-slate-600'
                              }`}
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>

        <div
          className={`mt-3 rounded-lg border p-3 text-xs leading-relaxed ${
            nfaCheck.ok && dfaCheck.ok
              ? 'border-teal-200 bg-teal-50/70 text-teal-900 dark:border-teal-900/70 dark:bg-teal-950/35 dark:text-teal-200'
              : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300'
          }`}
        >
          {nfaCheck.ok ? (
            <>
              NFA check passed: all {nfaCheck.tested} words up to length {nfaCheck.maxLen} accept
              exactly when the definition of L says so.
            </>
          ) : (
            <>
              <span className="font-semibold">
                {nfaCheck.mismatches.length} of {nfaCheck.tested} words disagree with the definition
                of L.
              </span>{' '}
              {nfaCheck.mismatches.slice(0, 3).map((m, i) => (
                <span key={i} className="mr-2 font-mono">
                  {m.keys.length ? m.keys.join('') : 'λ'} → the table{' '}
                  {m.got ? 'accepts' : 'rejects'}, L {m.expected ? 'accepts' : 'rejects'}
                </span>
              ))}
            </>
          )}{' '}
          {dfaCheck.ok ? (
            <>The derived DFA agrees with the same definition on all {dfaCheck.tested} words.</>
          ) : (
            <>
              <span className="font-semibold">
                The derived DFA disagrees on the same {dfaCheck.mismatches.length} words —
                determinising preserves the language, so a wrong machine stays exactly as wrong after
                the construction.
              </span>
            </>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Automaton → expression by state elimination
        </h4>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          The other half of Kleene’s theorem. Each state is removed one at a time; before it leaves,
          every pair of arrows <b>p → m → q</b> is folded into a single arrow labelled{' '}
          <b className="font-mono">R(p,q) + R(p,m)·R(m,m)*·R(m,q)</b>, and the two arrows through{' '}
          <b className="font-mono">m</b> are dropped. Two extra arrows are added first:{' '}
          <b className="font-mono">S → start</b> and <b className="font-mono">f → E</b> for every final
          state, both labelled <b className="font-mono">λ</b>.{' '}
          <span className="font-semibold text-blue-800 dark:text-blue-300">
            Tap a state to eliminate it next — the order is yours, and it changes the size of the
            answer.
          </span>
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {(['minimal', 'derived'] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setElim([], src)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                elimSource === src
                  ? 'border-blue-500 bg-blue-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {src === 'minimal'
                ? `minimal DFA — ${minimized.reduced.states.length} states`
                : `derived DFA — ${derived.states.length} states`}
            </button>
          ))}
          <span className="text-2xs text-slate-500 dark:text-slate-400">
            {elimMachine.language}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {elimMachine.states.length === 0 ? (
            <span className="text-xs text-slate-600 dark:text-slate-400">
              This machine has no states to remove.
            </span>
          ) : elimStage.live.length === 0 ? (
            <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
              Every state is gone — only S and E remain.
            </span>
          ) : (
            elimStage.live.map((s) => {
              const loop = elimStage.rows.find((r) => r.from === s && r.to === s)?.text ?? '∅';
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setElim([...elimOrder, s], elimSource)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-left transition hover:border-blue-500 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-blue-400 dark:hover:bg-blue-950/50"
                >
                  <span className="block font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                    remove {s}
                  </span>
                  <span className="mt-0.5 block font-mono text-2xs text-slate-500 dark:text-slate-400">
                    R({s},{s}) = {loop}
                  </span>
                </button>
              );
            })
          )}
          {elimOrder.length > 0 && (
            <button
              type="button"
              onClick={() => setElim(elimOrder.slice(0, -1), elimSource)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw size={13} />
              Undo last
            </button>
          )}
          {elimStage.live.length > 0 && (
            <button
              type="button"
              onClick={() => setElim([...elimOrder, ...elimStage.live], elimSource)}
              className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-blue-800"
            >
              Eliminate the remaining {elimStage.live.length}
            </button>
          )}
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Arrows left after {elimOrder.length} of {elimMachine.states.length} removals
            </p>
            <TableScroll stack className="mt-2 max-h-64 overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="w-full border-collapse text-left font-mono text-2xs">
                <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                  <tr>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">from</th>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">to</th>
                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">
                      R(from, to)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white text-slate-700 dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {elimStage.rows.map((r, i) => (
                    <tr key={`${r.from}>${r.to}-${i}`}>
                      <td className="px-2 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                        {r.from}
                      </td>
                      <td className="px-2 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                        {r.to}
                      </td>
                      <td className="break-words px-2 py-1.5">{r.text}</td>
                    </tr>
                  ))}
                  {elimStage.rows.length === 0 && (
                    <tr>
                      <td className="px-2 py-1.5 text-slate-500" colSpan={3}>
                        no arrow is left
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </TableScroll>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              What each removal did
            </p>
            <ol className="mt-2 max-h-64 space-y-2 overflow-auto pr-1 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
              {gnfa.steps.slice(0, elimOrder.length).map((st, i) => (
                <li
                  key={`${st.removed}-${i}`}
                  className={`rounded-lg border px-2.5 py-2 ${
                    i === elimOrder.length - 1 && !elimDone
                      ? 'border-blue-300 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/40'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60'
                  }`}
                >
                  <b className="font-mono text-slate-800 dark:text-slate-200">{i + 1}. {st.removed}</b>{' '}
                  {st.detail}
                </li>
              ))}
              {elimOrder.length === 0 && (
                <li className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/60">
                  Nothing removed yet: the table is the machine with λ added at both ends, so each
                  letter move appears exactly once.
                </li>
              )}
            </ol>
          </div>
        </div>

        <div
          className={`mt-3 rounded-lg border p-3 text-xs leading-relaxed ${
            elimDone
              ? 'border-teal-200 bg-teal-50/70 text-teal-900 dark:border-teal-900/70 dark:bg-teal-950/35 dark:text-teal-200'
              : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
          }`}
        >
          {elimDone ? (
            <>
              <span className="font-semibold">R = </span>
              <span className="break-words font-mono">{gnfa.expression}</span>
              <span className="mt-1 block">
                {elimSweep.bad === 0
                  ? `Verified: this expression and the machine accept the same words — all ${elimSweep.tested} over the alphabet {${elimMachine.classes
                      .map((c) => c.key)
                      .join(', ')}} up to length 6. Order used: ${gnfa.order.join(' → ')}.`
                  : `${elimSweep.bad} of ${elimSweep.tested} words disagree with the machine — report this, the elimination itself is deterministic.`}
              </span>
              <span className="mt-1 block">
                {elimAlt.length < gnfa.expression.length &&
                  `The ${elimAlt.source} DFA has only ${elimAlt.states} states and gives the same language in ${elimAlt.length} characters — switch the table above to see it. A longer answer is not a wrong answer, just a harder one to copy.`}
              </span>
              <span className="mt-1 block">
                Read it back as a proof of Kleene’s theorem: the machine you started with, the
                expression above, and the NFA that expression compiles to all describe the same
                language.
              </span>
            </>
          ) : (
            <>
              <span className="font-semibold">R(S,E) so far: </span>
              <span className="break-words font-mono">{elimStage.expression}</span>
              <span className="mt-1 block">
                {elimOrder.length === 0
                  ? 'Nothing removed yet, so the direct answer is the arrow S → E alone.'
                  : 'The S → E arrow is only the finished answer once every state has been removed — keep going.'}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
