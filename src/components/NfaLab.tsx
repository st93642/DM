import { useMemo, useState } from 'react';
import { Check, Lightbulb, RotateCcw, X } from 'lucide-react';
import {
  NFA_EPS,
  NFA_SPECS,
  checkDfaAgainstLanguage,
  checkNfaAgainstLanguage,
  minimizeDfa,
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
  const [override, setOverride] = useState<NfaOverride | null>(null);
  const [note, setNote] = useState<string>(
    'Tap a sample word, then read the live set row by row.'
  );

  const preset = NFA_SPECS[nfaId];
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

  const pick = (id: NfaId) => {
    setNfaId(id);
    setOverride(null);
    setWord(NFA_SAMPLES[id][0]);
    setNote(`${NFA_SPECS[id].title} loaded — ${NFA_SPECS[id].why}`);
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
          <p className="mt-1.5 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
            {preset.language}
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
              className="min-w-[130px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {NFA_SAMPLES[nfaId].map((sample, i) => (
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

      <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-950 dark:text-slate-400">
        <b className="text-slate-800 dark:text-slate-200">What to do:</b> every cell below lists{' '}
        <i>all</i> the states the machine may jump to, so a cell with two entries means the machine
        splits into two branches and an empty cell means that branch dies. Read a word and watch the{' '}
        <b>live set</b> column: the machine is accepted as soon as <i>one</i> state in the set is final.
        Then compare with the <b>equivalent DFA</b> table — one DFA state per set that actually appears,
        plus a ∅ row if some word kills every branch. Tap a state chip in a cell to add or remove that
        move; the construction, the minimisation and the language check all recompute.{' '}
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
            <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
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
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <X size={13} /> no
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
            <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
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
            </div>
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
              Tap a state chip to make that move exist or stop existing. The ε column is the free
              moves. A row with no chip for a symbol is a branch that dies.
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
        </div>

        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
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
                      <span className="ml-2 rounded bg-teal-100 px-1.5 py-0.5 text-2xs font-semibold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                        final
                      </span>
                    )}
                  </td>
                  {[...spec.classes.map((c) => c.key), NFA_EPS].map((k) => (
                    <td key={k} className="px-2 py-1.5 align-top">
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
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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
    </div>
  );
}
