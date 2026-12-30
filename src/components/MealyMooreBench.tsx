import { TableScroll } from './TableScroll';
import { useMemo, useState } from 'react';
import { Check, Lightbulb, X } from 'lucide-react';
import {
  MEALY_TABLES,
  compareTransducers,
  mealyToMoore,
  mooreToMealy,
  runMealyTable,
  runMooreTable,
  type MealyTableId,
} from '../utils/mathEngine';

const BENCH_SAMPLES: Record<MealyTableId, string[]> = {
  edge01: ['01101', '01', '1100', '1'],
  threeOnes: ['10111', '1110', '111', '0111'],
  unitDelay: ['1101', '1111', '010', '0'],
};

/**
 * The ticket-10 conversion made visible: which Mealy states split, where each arrow goes
 * afterwards, and the two output streams laid under each other so the one-symbol lead of
 * the Moore machine is something the student reads off the page.
 */
export function MealyMooreBench() {
  const [tableId, setTableId] = useState<MealyTableId>('edge01');
  const [word, setWord] = useState<string>('01101');
  const [picked, setPicked] = useState<string | null>('s₀');

  const m = MEALY_TABLES[tableId];
  const conv = useMemo(() => mealyToMoore(m), [m]);
  const cmp = useMemo(() => compareTransducers(m, conv.moore, 6), [m, conv]);
  const reverse = useMemo(() => mooreToMealy(conv.moore), [conv]);
  const mealyRun = useMemo(() => runMealyTable(m, word), [m, word]);
  const mooreRun = useMemo(() => runMooreTable(conv.moore, word), [conv, word]);
  const pickNote = conv.splits.find((s) => s.state === picked);
  const incomingArrows = picked
    ? m.states
        .filter((p) => m.inputs.some((a) => m.delta[p][a] === picked))
        .flatMap((p) =>
          m.inputs
            .filter((a) => m.delta[p][a] === picked)
            .map((a) => `${p} —${a}/${m.gamma[p][a]}→ ${picked}`)
        )
    : [];

  const pick = (id: MealyTableId) => {
    setTableId(id);
    setWord(BENCH_SAMPLES[id][0]);
    setPicked(MEALY_TABLES[id].states[0]);
  };

  return (
    <div className="space-y-4 rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900/60 dark:bg-blue-950/25">
      <div>
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Mealy → Moore by state splitting (Ticket 10 Q1)
        </h4>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          A Moore state prints one symbol forever, so a Mealy state that is <i>entered</i> with two
          different outputs has to become two states — one per output — and every incoming arrow is
          redirected to the copy matching the symbol it used to write on the way in. A state entered
          with a single output keeps its one state, and a state no arrow enters still needs one copy,
          printing the symbol the machine writes before it has read anything.
        </p>
        <p className="info-box mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          <b className="text-slate-800 dark:text-slate-200">What to do:</b> pick one of the three
          course machines, then <b>tap a state in the left table</b> — the arrows entering it are
          printed under the table, and the copies that replace it light up in the Moore table on the
          right. Then <b>type a word</b> (or tap a sample) and read the two output streams at the
          bottom: the amber symbol is the extra leading one, and the rest of the row is identical.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(MEALY_TABLES) as MealyTableId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => pick(id)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              tableId === id
                ? 'border-blue-500 bg-blue-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {MEALY_TABLES[id].title}
          </button>
        ))}
      </div>
      <p className="text-2xs leading-relaxed text-slate-600 dark:text-slate-400">{m.why}</p>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Mealy table — f(s, x) and g(s, x) share one row
          </p>
          <TableScroll matrix className="mt-2 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
              <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                <tr>
                  <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">state</th>
                  {m.inputs.map((a) => (
                    <th key={a} className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">
                      on {a} → next / out
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-700 dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {m.states.map((s) => (
                  <tr key={s} className={picked === s ? 'bg-blue-50/70 dark:bg-blue-950/40' : undefined}>
                    <td className="px-2 py-1.5">
                      <button
                        type="button"
                        onClick={() => setPicked(s)}
                        aria-pressed={picked === s}
                        className={`rounded border px-1.5 py-0.5 font-bold transition ${
                          picked === s
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {s}
                      </button>
                      {s === m.start && (
                        <span className="ml-1 text-2xs font-semibold text-blue-700 dark:text-blue-300">→</span>
                      )}
                    </td>
                    {m.inputs.map((a) => (
                      <td key={a} className="px-2 py-1.5">
                        {m.delta[s][a]} <span className="text-slate-500 dark:text-slate-400">/</span>{' '}
                        <b className="text-teal-700 dark:text-teal-300">{m.gamma[s][a]}</b>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>

          {pickNote && (
            <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-2xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
              <b className="font-mono text-slate-900 dark:text-slate-100">{pickNote.state}</b>{' '}
              {pickNote.note}
              {incomingArrows.length > 0 && (
                <span className="mt-1 block font-mono">{incomingArrows.join('   ')}</span>
              )}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Moore table after the split — {conv.moore.states.length} states, {conv.splitCount} state
            {conv.splitCount === 1 ? '' : 's'} split
          </p>
          <TableScroll matrix className="mt-2 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
              <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                <tr>
                  <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">state</th>
                  <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">prints</th>
                  {conv.moore.inputs.map((a) => (
                    <th key={a} className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">
                      f(·, {a})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-700 dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {conv.moore.states.map((s) => (
                  <tr
                    key={s}
                    className={
                      s === conv.moore.start
                        ? 'bg-teal-50/70 dark:bg-teal-950/30'
                        : picked && s.startsWith(`${picked}/`)
                          ? 'bg-blue-50/70 dark:bg-blue-950/40'
                          : undefined
                    }
                  >
                    <td className="px-2 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                      {s}
                      {s === conv.moore.start && (
                        <span className="ml-1 text-2xs font-semibold text-blue-700 dark:text-blue-300">→</span>
                      )}
                    </td>
                    <td className="px-2 py-1.5">
                      <b className="text-teal-700 dark:text-teal-300">{conv.moore.output[s]}</b>
                    </td>
                    {conv.moore.inputs.map((a) => (
                      <td key={a} className="px-2 py-1.5">
                        {conv.moore.delta[s][a]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
          <p className="mt-2 flex items-start gap-1.5 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
            <Lightbulb size={13} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Read the state names as pairs: <b className="font-mono">s₀/1</b> means “the copy of s₀
              that prints 1”. Nothing is lost — converting the{' '}
              <b className="font-mono">{conv.moore.states.length}</b> Moore states back yields a{' '}
              <b className="font-mono">{reverse.states.length}</b>-state Mealy machine without
              splitting: each arrow simply prints the symbol of the state it arrives at.
            </span>
          </p>
        </div>
      </div>

      <div>
        <label
          htmlFor="moore-word"
          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Run one word on both machines
        </label>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <input
            id="moore-word"
            type="text"
            value={word}
            onChange={(ev) => setWord(ev.target.value)}
            placeholder="e.g. 01101 — 0 and 1 only"
            className="min-w-0 flex-1 basis-[160px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          {BENCH_SAMPLES[tableId].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setWord(s)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {!mealyRun.valid || !mooreRun.valid ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
        >
          {mealyRun.error ?? mooreRun.error} Both tables above stay on screen.
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left font-mono text-xs">
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
                <tr>
                  <td className="w-40 px-3 py-2 text-2xs font-semibold text-slate-600 dark:text-slate-400">
                    Mealy g(s, x)
                  </td>
                  <td className="break-all px-3 py-2 tracking-widest text-slate-900 dark:text-slate-100">
                    {mealyRun.output.split('').map((c, i) => (
                      <span key={i}>{c}</span>
                    ))}
                    {mealyRun.output.length === 0 && <span className="text-slate-500 dark:text-slate-400">λ</span>}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-2xs font-semibold text-slate-600 dark:text-slate-400">
                    Moore g(s) on states
                  </td>
                  <td className="break-all px-3 py-2 tracking-widest text-slate-900 dark:text-slate-100">
                    {mooreRun.output.split('').map((c, i) => (
                      <span
                        key={i}
                        className={
                          i === 0
                            ? 'rounded bg-amber-200/80 px-0.5 font-bold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200'
                            : undefined
                        }
                      >
                        {c}
                      </span>
                    ))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
            The amber symbol is what the Moore machine prints before it has read anything, because it
            sits in <b className="font-mono">{conv.moore.start}</b>. Drop it and the two rows are the
            same string — that is the whole difference between the two models, not a different
            language.
          </p>
        </>
      )}

      <div
        className={`rounded-lg border p-3 text-xs leading-relaxed ${
          cmp.bad.length === 0
            ? 'border-teal-200 bg-teal-50/70 text-teal-900 dark:border-teal-900/70 dark:bg-teal-950/35 dark:text-teal-200'
            : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300'
        }`}
      >
        {cmp.bad.length === 0 ? (
          <>
            <Check size={13} className="mr-1 inline-block" />
            Equivalence proved, not claimed: all {cmp.tested} words over {'{'}
            {m.inputs.join(', ')}{'}'} up to length 6 come out of the Moore machine as{' '}
            <b className="font-mono">{conv.initialOutput}</b> followed by the Mealy output.
          </>
        ) : (
          <>
            <X size={13} className="mr-1 inline-block" />
            {cmp.bad.length} of {cmp.tested} words disagree — first: {cmp.bad[0] || 'λ'}.
          </>
        )}
        <span className="mt-1 block text-2xs">
          The split is mechanical, not minimal: {m.id === 'unitDelay'
            ? 'this one gives 5 states while the lecture’s hand-drawn unit delay gets by with 3 — same stream, fewer names, and only a human spots that.'
            : `here it costs exactly ${conv.splitCount} extra state${conv.splitCount === 1 ? '' : 's'} over the ${m.states.length} Mealy states.`}
        </span>
      </div>
    </div>
  );
}
