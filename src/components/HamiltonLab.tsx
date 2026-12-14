import React, { useMemo, useState } from 'react';
import { Check, Lightbulb, Redo2, RotateCcw, Undo2, X } from 'lucide-react';
import {
  HAMILTON_PLATE,
  HAMILTON_PRESETS,
  analyzeDiracOre,
  findHamiltonCycle,
  gradeHamiltonWalk,
  hamiltonBadgeSpots,
  type HamiltonPresetId,
} from '../utils/labAlgorithms';

const edgeKey = (u: string, v: string) => (u < v ? `${u}|${v}` : `${v}|${u}`);

export function HamiltonLab() {
  const [presetId, setPresetId] = useState<HamiltonPresetId>('dodeca');
  const [walk, setWalk] = useState<string[]>([]);
  const [graded, setGraded] = useState(false);

  const preset = HAMILTON_PRESETS[presetId];
  const report = useMemo(() => analyzeDiracOre(preset.nodes, preset.edges), [preset]);
  const search = useMemo(() => findHamiltonCycle(preset.nodes, preset.edges), [preset]);
  const grade = useMemo(
    () => gradeHamiltonWalk(preset.nodes, preset.edges, walk, preset.display),
    [preset, walk]
  );
  const label = (n: string) => preset.display[n] ?? n;
  const isEdge = (u: string, v: string) =>
    preset.edges.some((e) => (e.u === u && e.v === v) || (e.v === u && e.u === v));

  const usedEdges = new Set<string>();
  for (let i = 1; i < walk.length; i++) usedEdges.add(edgeKey(walk[i - 1], walk[i]));
  const orderOf: Record<string, number> = {};
  walk.forEach((v, i) => {
    if (orderOf[v] === undefined) orderOf[v] = i + 1;
  });
  const last = walk[walk.length - 1];

  const badgeSpots = useMemo(() => hamiltonBadgeSpots(preset.nodes, preset.coords), [preset]);

  const swapPreset = (next: HamiltonPresetId) => {
    setPresetId(next);
    setWalk([]);
    setGraded(false);
  };

  const clickVertex = (n: string) => {
    setGraded(false);
    if (walk.length === 0 || (!walk.includes(n) && !isEdge(last, n))) {
      setWalk([n]);
      return;
    }
    if (n === last) {
      setWalk((w) => (w.length > 1 ? w.slice(0, -1) : w));
      return;
    }
    if (walk.includes(n)) {
      setWalk([n]);
      return;
    }
    setWalk((w) => [...w, n]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <label
            htmlFor="hamilton-preset"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Course Graph for the Walk
          </label>
          <select
            id="hamilton-preset"
            value={presetId}
            onChange={(e) => swapPreset(e.target.value as HamiltonPresetId)}
            className="mt-1 w-full max-w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 sm:w-auto dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {(Object.keys(HAMILTON_PRESETS) as HamiltonPresetId[]).map((pid) => (
              <option key={pid} value={pid}>
                {HAMILTON_PRESETS[pid].name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{preset.ticketRef}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setWalk((w) => (w.length > 1 ? w.slice(0, -1) : []));
              setGraded(false);
            }}
            disabled={walk.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo last
          </button>
          <button
            type="button"
            onClick={() => {
              setWalk([]);
              setGraded(false);
            }}
            disabled={walk.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={() => {
              setWalk(search.cycle ?? []);
              setGraded(true);
            }}
            disabled={!search.found}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 dark:bg-blue-600"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Trace a witness cycle
          </button>
        </div>
      </div>

      {!search.found && (
        <p className="-mt-3 text-xs text-slate-600 dark:text-slate-400">
          “Trace a witness cycle” stays greyed on purpose: the search below proved that this graph has
          no Hamiltonian cycle, so there is nothing to reveal. Click a walk anyway and grade it to see
          exactly where it dies.
        </p>
      )}

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
        <b className="text-slate-900 dark:text-slate-100">What to do:</b> pick a graph, then read the
        two theorem badges before you touch the plate — <b>Dirac d ≥ n / 2</b> checks every single
        degree and <b>Ore d(u) + d(v) ≥ n</b> checks each non-adjacent pair (the weakest failing pair is
        named below), and a red <b>cut</b> chip is a full stop: a cut vertex makes a Hamiltonian cycle
        impossible. Then lay your own route on the plate and press <b>Grade my walk</b> once two
        vertices are down — the table under the plate tracks the edge, the degree at arrival and how
        much of the graph is covered at every step, so you can see where a route dies instead of
        guessing. Use <b>Trace a witness cycle</b> to load a correct cycle when one exists and copy its
        shape into your notes; when it is greyed, the search proved there is nothing to reveal, so build
        a walk anyway and grade it. A target answer uses exactly {report.n} edges — one into and one out
        of every vertex — and returns to where it started; switching the dropdown clears the plate and
        loads a new graph.
      </p>

      <p className="text-xs text-slate-600 dark:text-slate-400">{preset.note}</p>

      {/* Light drafting plate: dark ink stays legible in Dark Mode, as in the other labs */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-100">
        <svg
          viewBox={`0 0 ${HAMILTON_PLATE.w} ${HAMILTON_PLATE.h}`}
          className="mx-auto max-w-full"
        >
          {preset.edges.map((e) => {
            const p1 = preset.coords[e.u];
            const p2 = preset.coords[e.v];
            const on = usedEdges.has(edgeKey(e.u, e.v));
            return (
              <line
                key={`${e.u}-${e.v}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={on ? '#c2410c' : '#94a3b8'}
                strokeWidth={on ? 3.4 : 1.7}
              />
            );
          })}

          {walk.slice(1).map((v, i) => {
            const p1 = preset.coords[walk[i]];
            const p2 = preset.coords[v];
            const ax = p1.x + (p2.x - p1.x) * 0.5 + (p2.y - p1.y) * 0.11;
            const ay = p1.y + (p2.y - p1.y) * 0.5 - (p2.x - p1.x) * 0.11;
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.max(1, Math.hypot(dx, dy));
            const ux = dx / len;
            const uy = dy / len;
            return (
              <polygon
                key={`dir-${v}-${i}`}
                points={`0 0, 9 3.5, 0 7`}
                transform={`translate(${ax.toFixed(1)},${ay.toFixed(1)}) rotate(${((Math.atan2(uy, ux) * 180) / Math.PI).toFixed(1)})`}
                fill="#c2410c"
              />
            );
          })}

          {preset.nodes.map((n) => {
            const pt = preset.coords[n];
            const step = orderOf[n];
            const isStart = walk[0] === n && walk.length > 0;
            const isTip = last === n && walk.length > 0;
            const reachable = walk.length === 0 ? true : isEdge(last, n) || walk.includes(n);
            const fill = isTip ? '#ffedd5' : step ? '#fff7ed' : reachable ? '#ffffff' : '#f1f5f9';
            const ring = isTip ? '#c2410c' : isStart ? '#1d4ed8' : step ? '#f97316' : '#64748b';
            return (
              <g key={n} onClick={() => clickVertex(n)} className="cursor-pointer">
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={HAMILTON_PLATE.nodeR}
                  fill={fill}
                  stroke={ring}
                  strokeWidth={isTip || isStart ? 3 : 1.8}
                  opacity={reachable ? 1 : 0.55}
                />
                <text
                  x={pt.x}
                  y={pt.y + 4.5}
                  textAnchor="middle"
                  fontSize="13.5"
                  fontWeight="700"
                  fontFamily="ui-monospace, Menlo, Consolas, monospace"
                  fill="#0f172a"
                >
                  {label(n)}
                </text>
                {step !== undefined && (
                  <g>
                    <circle
                      cx={badgeSpots[n].x}
                      cy={badgeSpots[n].y}
                      r={HAMILTON_PLATE.badgeR}
                      fill="#c2410c"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={badgeSpots[n].x}
                      y={badgeSpots[n].y + 3.5}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {step}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
        <p className="mt-2 text-center text-xs text-slate-600 dark:text-slate-400">
          Click a vertex to start, then click a neighbour to extend the walk. Click the ringed vertex
          again to undo one step. Grey vertices are not adjacent to the current end — clicking one of
          those (or any vertex already in the walk) restarts the walk from the vertex you clicked.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Before searching: what do the two theorems say?
          </h4>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              n = {report.n}, e = {preset.edges.length}, d_min = {report.minDegree}
            </span>
            <span
              className={`rounded-lg px-2.5 py-1 ${
                report.diracOk
                  ? 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              Dirac d ≥ n / 2 = {report.diracThreshold}: {report.diracOk ? 'SATISFIED' : 'fails'}
            </span>
            <span
              className={`rounded-lg px-2.5 py-1 ${
                report.oreOk
                  ? 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              Ore d(u) + d(v) ≥ n: {report.oreOk ? 'SATISFIED' : 'fails'}
            </span>
            {report.cutVertices.length > 0 && (
              <span className="rounded-lg bg-red-100 px-2.5 py-1 text-red-800 dark:bg-red-950/60 dark:text-red-300">
                cut {report.cutVertices.map(label).join(', ')}
              </span>
            )}
          </div>
          <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">{report.verdict}</p>
          {report.worstPair && !report.oreOk && (
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Weakest non-adjacent pair for Ore: {label(report.worstPair.u)} +{' '}
              {label(report.worstPair.v)} = {report.worstPair.sum} &lt; n = {report.n}.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Exhaustive backtracking from {label(preset.nodes[0])}
          </h4>
          <p
            className={`mt-2 text-sm ${
              search.found ? 'text-slate-700 dark:text-slate-300' : 'text-red-700 dark:text-red-400'
            }`}
          >
            {search.hint}
          </p>
          {search.cycle ? (
            <p className="mt-2 font-mono text-xs text-slate-700 dark:text-slate-300">
              {search.cycle.map(label).join(' → ')}
            </p>
          ) : (
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              Because the search explores every ordering that can still close, a failed search is a
              proof for this particular graph — not evidence about graphs in general.
            </p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2 text-2xs text-slate-600 sm:grid-cols-3 dark:text-slate-400">
            {preset.nodes.map((n) => (
              <span key={n} className="font-mono">
                {label(n)}: d = {report.degrees[n]}
              </span>
            ))}
          </div>
        </div>
      </div>

      {walk.length > 1 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Your walk ({grade.steps} edges)
          </h4>
          <table className="mt-3 w-full text-xs">
            <thead>
              <tr className="border-b border-slate-300 text-left font-bold text-slate-700 dark:border-slate-700 dark:text-slate-300">
                <th className="py-1.5 pr-3">Step</th>
                <th className="py-1.5 pr-3">Arc</th>
                <th className="py-1.5 pr-3">d at arrival</th>
                <th className="py-1.5">Covered</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {walk.slice(1).map((v, i) => (
                <tr key={`${v}-${i}`} className="border-b border-slate-200 dark:border-slate-800">
                  <td className="py-1 pr-3">{i + 1}</td>
                  <td className="py-1 pr-3">
                    {label(walk[i])} → {label(v)}
                  </td>
                  <td className="py-1 pr-3">{report.degrees[v]}</td>
                  <td className="py-1">
                    {new Set(walk.slice(0, i + 2)).size} / {report.n}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setGraded(true)}
          disabled={walk.length < 2}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 dark:bg-blue-600"
        >
          <Redo2 className="h-3.5 w-3.5" />
          Grade my walk
        </button>
        <span className="text-xs text-slate-600 dark:text-slate-400">
          {walk.length < 2
            ? 'Grading unlocks after two vertices — click a vertex, then one of its neighbours.'
            : graded
              ? `A Hamiltonian cycle uses ${report.n} edges: one into and one out of every vertex.`
              : `Your walk has ${grade.steps} of the ${report.n} edges a Hamiltonian cycle needs — press Grade to check it.`}
        </span>
      </div>

      {graded && (
        <div
          className={`rounded-lg border p-4 text-sm ${
            grade.hamiltonian
              ? 'border-teal-300 bg-teal-50 dark:border-teal-900/70 dark:bg-teal-950/40'
              : grade.pathOnly
                ? 'border-amber-300 bg-amber-50 dark:border-amber-900/70 dark:bg-amber-950/40'
                : 'border-red-300 bg-red-50 dark:border-red-900/70 dark:bg-red-950/40'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
            {grade.hamiltonian ? (
              <Check className="h-4 w-4 text-teal-700" />
            ) : (
              <X className="h-4 w-4 text-red-600" />
            )}
            {grade.verdict}
          </div>
          {search.found && !grade.hamiltonian && (
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
              A cycle does exist on this graph, so the obstruction is your route, not the graph.
              Undo the step that painted you into a corner.
            </p>
          )}
          {!search.found && walk.length >= 2 && (
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
              Nothing you try can succeed here: the exhaustive search above already ruled it out.
              Write the reason (cut vertex, or the parity of a bipartite side) instead of guessing.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
