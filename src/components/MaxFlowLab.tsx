import { TableScroll } from './TableScroll';
import React, { useMemo, useState } from 'react';
import { fig, FIG_MONO, labelSpot } from '../utils/figurePalette';
import { Check, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { SelectedName } from './SelectedName';
import {
  FLOW_PRESETS,
  gradeFlowAssignment,
  gradeSTCut,
  runMaxFlow,
  type FlowPresetId,
  type FlowSolveResult,
} from '../utils/mathEngine';

type WorkbenchMode = 'trace' | 'myflow' | 'mycut';

const NODE_R = 17;

export function MaxFlowLab() {
  const [presetId, setPresetId] = useState<FlowPresetId>('fig21');
  const [caps, setCaps] = useState<Record<string, number>>({});
  const [stepIdx, setStepIdx] = useState(0);
  const [mode, setMode] = useState<WorkbenchMode>('trace');
  const [mine, setMine] = useState<Record<string, string>>({});
  const [myCut, setMyCut] = useState<string[]>([]);

  const spec = FLOW_PRESETS[presetId];
  const result: FlowSolveResult = useMemo(() => runMaxFlow(spec, caps), [spec, caps]);
  const lastIdx = Math.max(0, result.steps.length - 1);
  const idx = Math.min(stepIdx, lastIdx);
  const step = result.steps[idx];
  const atEnd = idx >= lastIdx;
  const label = (n: string) => spec.display?.[n] ?? n;
  const arcLabel = (id: string) => {
    const a = result.arcs.find((x) => x.id === id)!;
    return `${label(a.u)}→${label(a.v)}`;
  };

  const swapPreset = (next: FlowPresetId) => {
    setPresetId(next);
    setCaps({});
    setStepIdx(0);
    setMine({});
    setMyCut([]);
  };

  const editCap = (id: string, raw: string) => {
    const n = Number(raw);
    setCaps((c) => ({ ...c, [id]: Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0 }));
    setStepIdx(0);
  };

  const grade = mode === 'myflow' ? gradeFlowAssignment(result, mapNumbers(mine)) : null;
  const cutSide = [spec.source, ...myCut.filter((n) => n !== spec.source)];
  const cutGrade = mode === 'mycut' ? gradeSTCut(result, cutSide) : null;
  const sSet = new Set(result.sSide);
  const myFlowSolved = Boolean(grade?.complete && grade.maximal);
  const myCutSolved = Boolean(cutGrade?.isMinimum);
  const shown = mode === 'myflow' ? mapNumbers(mine) : mode === 'mycut' ? {} : (step?.flows ?? {});
  // Showing which vertices the residual graph reaches is the answer key, so it waits until solved.
  const revealS =
    (mode === 'trace' && atEnd) ||
    (mode === 'myflow' && myFlowSolved) ||
    (mode === 'mycut' && myCutSolved);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <label
            htmlFor="flow-preset"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Course Flow Network
          </label>
          <select
            id="flow-preset"
            value={presetId}
            onChange={(e) => swapPreset(e.target.value as FlowPresetId)}
            className="mt-1 w-full max-w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 sm:w-auto dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {(Object.keys(FLOW_PRESETS) as FlowPresetId[]).map((pid) => (
              <option key={pid} value={pid}>
                {FLOW_PRESETS[pid].name}
              </option>
            ))}
          </select>
            <SelectedName />
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{spec.courseRef}</p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-950">
          {(
            [
              ['trace', 'Edmonds–Karp trace'],
              ['myflow', 'Grade my flow'],
              ['mycut', 'Build my cut'],
            ] as Array<[WorkbenchMode, string]>
          ).map(([key, text]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                mode === key
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <p className="info-box text-xs leading-relaxed text-slate-700 dark:text-slate-300">
        <b className="text-slate-900 dark:text-slate-100">What to do:</b> pick a network, then work the
        three tabs in order. In <b>Edmonds–Karp trace</b>, press <b>Next augmentation</b> (or click a
        table row, or <b>Run to the end</b>) and watch the orange path appear on the plate: each row
        shows the BFS path, the residuals along it, the bottleneck Δ, the arcs that go tight and the
        running ω(f); <b>f ≡ 0</b> rewinds to the zero flow. Read the <b>Min-cut certificate</b> card
        only at the end — the theorem is the equality ω(f) = c(S, T), and the card says so either way.
        In <b>Grade my flow</b>, type a number in every arc box (that arc&apos;s capacity is printed on
        the label); the verdict re-checks on each keystroke, the residual rings stay hidden until your
        flow is complete and maximal, and the div(u) row is your own conservation audit. In{' '}
        <b>Build my cut</b>, click the vertex chips to move vertices between S and T — the source is
        pinned in S and dragging the sink into S is reported as an invalid cut — and the panel sums
        only the forward arcs across your partition. Finish in <b>Edit the capacities and re-solve</b>:{' '}
        change one c(u,v) and watch ω(f), the cut and the augmentation count all move together, then{' '}
        <b>Restore course numbers</b> brings back the lecture values.
      </p>

      <div className="fig-plate p-4">
        <svg viewBox="0 0 640 290" className="mx-auto max-w-full">
          <defs>
            <marker id="flow-arr-idle" markerWidth="8" markerHeight="6" refX="24" refY="3" orient="auto">
              <polygon points="0 0,8 3,0 6" fill={fig.faint} />
            </marker>
            <marker id="flow-arr-live" markerWidth="8" markerHeight="6" refX="24" refY="3" orient="auto">
              <polygon points="0 0,8 3,0 6" fill={fig.primary} />
            </marker>
            <marker id="flow-arr-full" markerWidth="8" markerHeight="6" refX="24" refY="3" orient="auto">
              <polygon points="0 0,8 3,0 6" fill={fig.red} />
            </marker>
            <marker id="flow-arr-path" markerWidth="9" markerHeight="7" refX="24" refY="3.5" orient="auto">
              <polygon points="0 0,9 3.5,0 7" fill={fig.orange} />
            </marker>
          </defs>

          {result.arcs.map((a) => {
            const p1 = spec.coords[a.u];
            const p2 = spec.coords[a.v];
            const f = shown[a.id] ?? 0;
            const onPath = mode === 'trace' && (step?.legs.some((l) => l.arcId === a.id) ?? false);
            const reversed = mode === 'trace' && (step?.reversedArcIds.includes(a.id) ?? false);
            const isCut = revealS && result.cutArcIds.includes(a.id);
            const full = mode !== 'mycut' && a.cap > 0 && f >= a.cap;
            const stroke = onPath
              ? fig.orange
              : isCut
                ? fig.red
                : full
                  ? fig.red
                  : f > 0
                    ? fig.primary
                    : fig.faint;
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            return (
              <g key={a.id}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={stroke}
                  strokeWidth={onPath ? 3.6 : f > 0 ? 2.6 : 1.9}
                  strokeDasharray={reversed ? '7 4' : isCut ? '2 3' : undefined}
                  markerEnd={
                    onPath
                      ? 'url(#flow-arr-path)'
                      : full
                        ? 'url(#flow-arr-full)'
                        : f > 0
                          ? 'url(#flow-arr-live)'
                          : 'url(#flow-arr-idle)'
                  }
                />
                <rect
                  x={mx - 28}
                  y={my - 11}
                  width="56"
                  height="22"
                  rx="5"
                  fill={fig.surface}
                  stroke={onPath ? fig.orange : isCut ? fig.red : fig.faint}
                />
                <text
                  x={mx}
                  y={my + 4.5}
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="700"
                  fontFamily={FIG_MONO}
                  fill={onPath ? fig.orange : full ? fig.red : f > 0 ? fig.primary : fig.muted}
                >
                  {mode === 'mycut' ? `c=${a.cap}` : `${a.cap}(${f})`}
                </text>
                {mode !== 'mycut' && a.cap - f > 0 && (
                  <text className="fig-halo" x={mx} y={my + 21} textAnchor="middle" fontSize="10.5" fill={fig.muted}>
                    +{a.cap - f} free
                  </text>
                )}
              </g>
            );
          })}

          {spec.nodes.map((n) => {
            const pt = spec.coords[n];
            const isSource = n === spec.source;
            const isSink = n === spec.sink;
            const inS = revealS && sSet.has(n);
            const picked = mode === 'mycut' && cutSide.includes(n);
            const spot = labelSpot(n, spec.coords, result.arcs, NODE_R, 40, { w: 640, h: 290 });
            const fill = picked ? fig.amberSoft : inS ? fig.primarySoft : fig.surface;
            const ring = picked
              ? fig.amber
              : isSource
                ? fig.primary
                : isSink
                  ? fig.red
                  : inS
                    ? fig.primary
                    : fig.muted;
            return (
              <g key={n}>
                <circle cx={pt.x} cy={pt.y} r={NODE_R} fill={fill} stroke={ring} strokeWidth="2.4" />
                <text
                  x={pt.x}
                  y={pt.y + 4.5}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="700"
                  fill={fig.ink}
                >
                  {label(n)}
                </text>
                {(isSource || isSink) && (
                  <text className="fig-halo" x={pt.x} y={pt.y - 24} textAnchor="middle" fontSize="11" fontWeight="700" fill={ring}>
                    {isSource ? 'SOURCE' : 'SINK'}
                  </text>
                )}
                {mode === 'trace' && atEnd && !isSource && !isSink && (
                  <text className="fig-halo" x={spot.x} y={spot.y} textAnchor="middle" fontSize="10.5" fill={fig.muted}>
                    div={result.div[n]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <p className="mt-2 text-center text-xs text-slate-600 dark:text-slate-400">
          Arc labels read <span className="font-mono font-bold">capacity(flow)</span> — the course
          lecture writes <span className="font-mono font-bold">m(n)</span>. Violet ring = vertex in S
          (reachable in the residual graph); in “Grade my flow” the S rings and the cut stay hidden
          until your flow is complete and maximal; dashed red = arc across the minimum cut;
          dashed orange = arc being cancelled by this augmentation; amber disc = vertex you put in S.
        </p>
      </div>

      {mode === 'trace' && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStepIdx(0)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            f ≡ 0
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            disabled={idx === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.min(lastIdx, s + 1))}
            disabled={atEnd}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Next augmentation
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setStepIdx(lastIdx)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Run to the end
          </button>
          <div className="ml-auto flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span>ω(f) = {step ? step.valueAfter : 0}</span>
            <span className="text-slate-500 dark:text-slate-400">|</span>
            <span>max = {result.value}</span>
          </div>
        </div>
      )}

      {mode === 'trace' && (
        <>
          <div
            className={`rounded-lg border p-4 text-sm ${
              step?.reversedArcIds.length
                ? 'border-amber-300 bg-amber-50 text-slate-800 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-100'
                : 'border-blue-200 bg-blue-50 text-slate-800 dark:border-blue-900/70 dark:bg-blue-950/40 dark:text-slate-200'
            }`}
          >
            <span className="font-bold text-blue-900 dark:text-blue-300">
              {spec.seedPath && step?.seeded
                ? `Step ${step.step} — the course's greedy first choice`
                : `Step ${step?.step ?? 1} — BFS shortest augmenting path`}
              :{' '}
            </span>
            {step ? step.explanation : 'No augmenting path exists from the zero flow.'}
            {step?.reversedArcIds.length ? (
              <div className="mt-1 text-xs font-semibold text-amber-900 dark:text-amber-200">
                Backward residual edge in play: {step.reversedArcIds.map(arcLabel).join(', ')}{' '}
                carried flow before this step, so the new path pushes against it and re-routes that
                flow. Without the reversal this network would look stuck.
              </div>
            ) : null}
          </div>

          <TableScroll stack className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left font-mono text-xs tabular-nums sm:text-sm">
              <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">#</th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                    Augmenting path in G<sub>f</sub>
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                    Residuals on path
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Δ</th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                    Tight arc(s)
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 text-right dark:border-slate-700">
                    ω(f)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
                {result.steps.map((s) => (
                  <tr
                    key={s.step}
                    onClick={() => setStepIdx(s.step - 1)}
                    className={`cursor-pointer ${
                      s.step - 1 === idx
                        ? 'bg-blue-50 font-semibold text-blue-900 dark:bg-blue-950/50 dark:text-blue-200'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <td className="px-3 py-2">{s.step}</td>
                    <td className="px-3 py-2">
                      {s.chain}
                      {s.reversedArcIds.length ? (
                        <span className="ml-1 text-amber-700 dark:text-amber-400">
                          (cancels {s.reversedArcIds.map(arcLabel).join(', ')})
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                      {s.legs.map((l) => l.residual).join(', ')}
                    </td>
                    <td className="px-3 py-2 font-bold">{s.bottleneck}</td>
                    <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                      {s.tightArcIds.map(arcLabel).join(', ')}
                    </td>
                    <td className="px-3 py-2 text-right font-bold">{s.valueAfter}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                  <td className="px-3 py-2" colSpan={5}>
                    {result.certified
                      ? `No s→t path left in G_f ⇒ S = {${result.sSide.map(label).join(', ')}} is the residual-reachable side, cut arcs ${result.cutArcIds.map(arcLabel).join(' + ')} are saturated`
                      : 'Run the algorithm to completion to certify the cut'}
                  </td>
                  <td className="px-3 py-2 text-right">{result.value}</td>
                </tr>
              </tbody>
            </table>
          </TableScroll>

          <div
            className={`rounded-lg border p-4 text-sm ${
              result.certified
                ? 'border-teal-300 bg-teal-50 text-slate-800 dark:border-teal-900/70 dark:bg-teal-950/40 dark:text-teal-100'
                : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-300'
            }`}
          >
            <div className="font-bold">Min-cut certificate</div>
            <p className="mt-1">
              S = {'{'}
              {result.sSide.map(label).join(', ')}
              {'}'}, T = {'{'}
              {result.tSide.map(label).join(', ')}
              {'}'} and c(S, T) = {result.cutArcIds.map((id) => {
                const a = result.arcs.find((x) => x.id === id)!;
                return `c(${label(a.u)}, ${label(a.v)}) = ${a.cap}`;
              }).join(' + ')} = <strong>{result.cutCapacity}</strong>.
            </p>
            <p className="mt-1">
              ω(f) = {result.value} {result.certified ? '=' : '≠'} c(S, T) = {result.cutCapacity}{' '}
              {result.certified
                ? '— equal, so by the Max-Flow Min-Cut Theorem this flow is maximum and this cut is minimum. Every internal vertex has div = 0.'
                : '— not certified; check the conservation column.'}
            </p>
          </div>
        </>
      )}

      {mode === 'myflow' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Write the flow on every arc — it is graded as you type
                </h4>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Type a number into every arc box below ({result.arcs.length} arcs). The verdict
                  panel appears as soon as one box is filled and re-checks on each keystroke. Hidden
                  from you until you finish: the residual graph and the trace table. Grading checks
                  0 ≤ f(u,v) ≤ c(u,v), div(u) = 0 at every internal vertex, and whether ω(f)
                  actually reaches the maximum {result.value}.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMine({})}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setMine(Object.fromEntries(result.arcs.map((a) => [a.id, String(result.flows[a.id])])))}
                  className="rounded-lg bg-blue-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600"
                >
                  Reveal a maximum flow
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {result.arcs.map((a) => {
                const v = mine[a.id];
                const num = v === undefined || v === '' ? Number.NaN : Number(v);
                const over = Number.isFinite(num) && (num < 0 || num > a.cap);
                return (
                  <label
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <span className="font-mono">
                      {label(a.u)}→{label(a.v)}
                      <span className="ml-1 text-slate-500">c={a.cap}</span>
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={a.cap}
                      value={v ?? ''}
                      onChange={(e) => setMine((m) => ({ ...m, [a.id]: e.target.value }))}
                      className={`w-20 rounded-md border px-3 py-1 text-right font-mono text-sm ${
                        over
                          ? 'border-red-400 bg-red-50 text-red-700 dark:bg-red-950/40'
                          : 'border-slate-300 bg-white text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100'
                      }`}
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {grade && (
            <div
              className={`rounded-lg border p-4 text-sm ${
                grade.maximal
                  ? 'border-teal-300 bg-teal-50 dark:border-teal-900/70 dark:bg-teal-950/40'
                  : grade.feasible
                    ? 'border-amber-300 bg-amber-50 dark:border-amber-900/70 dark:bg-amber-950/40'
                    : 'border-red-300 bg-red-50 dark:border-red-900/70 dark:bg-red-950/40'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                {grade.maximal ? (
                  <Check className="h-4 w-4 text-teal-700" />
                ) : (
                  <X className="h-4 w-4 text-red-600" />
                )}
                {grade.verdict}
              </div>
              {grade.complete && (
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  ω(f) from s = {grade.value}, ω(f) from t = {grade.valueAtSink}, max-flow value ={' '}
                  {grade.maxValue}.
                </p>
              )}
              {grade.problems.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-red-800 dark:text-red-200">
                  {grade.problems.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              )}
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-slate-600 dark:text-slate-400">
                {result.nodes.map((n) => (
                  <span key={n}>
                    div({label(n)}) = {grade.div[n]}
                    {n !== spec.source && n !== spec.sink && grade.div[n] !== 0 ? ' ✗' : ''}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'mycut' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Pick the S side of a cut and prove it is minimum
            </h4>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Click a vertex chip to move it between S and T — the chips below are the only way to
              build the cut. {label(spec.source)} is pinned in S and {label(spec.sink)} must stay in
              T. An s-t cut partitions V with the source in S and the sink in T. Its capacity sums
              forward arcs only — arcs pointing back into S are not counted. A cut is proved minimum
              the moment you exhibit a feasible flow with ω(f) = c(S, T).
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {spec.nodes.map((n) => {
                const locked = n === spec.source;
                const on = cutSide.includes(n);
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={locked}
                    title={locked ? 'The source always sits in S' : undefined}
                    onClick={() =>
                      setMyCut((cur) =>
                        cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]
                      )
                    }
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition ${
                      locked
                        ? 'border-blue-400 bg-blue-600 text-white'
                        : on
                          ? 'border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                          : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {label(n)}
                    {locked ? ' ∈ S' : on ? ' ∈ S' : ' ∈ T'}
                  </button>
                );
              })}
            </div>
            {cutGrade && (
              <div
                className={`mt-4 rounded-lg border p-4 text-sm ${
                  !cutGrade.valid
                    ? 'border-red-300 bg-red-50 dark:border-red-900/70 dark:bg-red-950/40'
                    : cutGrade.isMinimum
                      ? 'border-teal-300 bg-teal-50 dark:border-teal-900/70 dark:bg-teal-950/40'
                      : 'border-amber-300 bg-amber-50 dark:border-amber-900/70 dark:bg-amber-950/40'
                }`}
              >
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  {cutGrade.verdict}
                </div>
                {cutGrade.arcIds.length > 0 && (
                  <p className="mt-1 font-mono text-xs text-slate-700 dark:text-slate-300">
                    forward arcs across your cut: {'{'}
                    {cutGrade.arcIds.map(arcLabel).join(', ')}
                    {'}'} = {cutGrade.capacity}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Edit the capacities and re-solve
          </h4>
          <button
            type="button"
            onClick={() => {
              setCaps({});
              setStepIdx(0);
              setMine({});
            }}
            disabled={Object.keys(caps).length === 0}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Restore course numbers
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {spec.arcs.map((a) => (
            <label
              key={a.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <span className="font-mono">
                c({label(a.u)}, {label(a.v)})
              </span>
              <input
                type="number"
                min={0}
                value={caps[a.id] ?? a.cap}
                onChange={(e) => editCap(a.id, e.target.value)}
                className="w-20 rounded-md border border-slate-300 bg-white px-3 py-1 text-right font-mono text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
          Current network: ω(f) = <strong>{result.value}</strong>, minimum cut c(S, T) ={' '}
          <strong>{result.cutCapacity}</strong> with S = {'{'}
          {result.sSide.map(label).join(', ')}
          {'}'}, over {result.steps.length} augmentation
          {result.steps.length === 1 ? '' : 's'}. Integer capacities always give an integer optimal
          flow, so the exam answer never needs fractions.
        </p>
      </div>
    </div>
  );
}

function mapNumbers(src: Record<string, string>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(src)) out[k] = v === '' ? Number.NaN : Number(v);
  return out;
}
