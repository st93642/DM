import { TableScroll } from './TableScroll';
import React, { useMemo, useRef, useState } from 'react';
import { fig, labelSpot } from '../utils/figurePalette';
import { ArrowLeftRight, Eraser, Link2, RotateCcw, Target } from 'lucide-react';
import {
  DIGRAPH_LIMIT,
  DIGRAPH_PRESETS,
  digraphAddVertex,
  digraphConverse,
  digraphConnectivity,
  digraphDegrees,
  digraphEuler,
  digraphHasArc,
  digraphIncidence,
  digraphMatrix,
  digraphMoveVertex,
  digraphRemoveVertex,
  digraphSccs,
  digraphToggleArc,
  digraphTopo,
  directedWalkReport,
  type Digraph,
  type DigraphPresetId,
  type PlanePoint,
} from '../utils/labAlgorithms';

const PLATE_W = 640;
const PLATE_H = 420;
const NODE_R = 20;
const TAP_SLOP = 5;

const SCC_FILLS = [fig.primaryMid, fig.tealMid, fig.amberMid, fig.pinkMid, fig.cyanMid, fig.redMid, fig.blueMid, fig.subtle];
const SCC_STROKES = [fig.primary, fig.teal, fig.amber, fig.pink, fig.cyan, fig.red, fig.blue, fig.muted];

const KIND_TAG: Record<string, string> = {
  source: 'source',
  sink: 'sink',
  balanced: 'balanced',
  mixed: 'uneven',
  isolated: 'idle',
};

const emptyPlate = (): Digraph => ({ nodes: [], coords: {}, arcs: [] });

const clonePreset = (id: DigraphPresetId): Digraph => ({
  nodes: [...DIGRAPH_PRESETS[id].nodes],
  coords: Object.fromEntries(DIGRAPH_PRESETS[id].nodes.map((n) => [n, { ...DIGRAPH_PRESETS[id].coords[n] }])),
  arcs: DIGRAPH_PRESETS[id].arcs.map((a) => ({ ...a })),
});

const superscript: Record<number, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸' };

const powerLabel = (k: number) => `A${String(k)
  .split('')
  .map((d) => superscript[Number(d)])
  .join('')}`;

/** Quadratic bow between two disc rims, trimmed so the arrowhead lands on the edge. */
function arcPath(from: PlanePoint, to: PlanePoint, bow: number): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const mx = (from.x + to.x) / 2 - (dy / len) * bow;
  const my = (from.y + to.y) / 2 + (dx / len) * bow;
  const outAng = Math.atan2(my - from.y, mx - from.x);
  const inAng = Math.atan2(to.y - my, to.x - mx);
  const sx = from.x + Math.cos(outAng) * NODE_R;
  const sy = from.y + Math.sin(outAng) * NODE_R;
  const ex = to.x - Math.cos(inAng) * (NODE_R + 6);
  const ey = to.y - Math.sin(inAng) * (NODE_R + 6);
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

export function DigraphBench() {
  const [presetId, setPresetId] = useState<DigraphPresetId>('fig11');
  const [graph, setGraph] = useState<Digraph>(() => clonePreset('fig11'));
  const [tool, setTool] = useState<'arc' | 'loop' | 'erase' | 'reach'>('arc');
  const [pending, setPending] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [note, setNote] = useState('Figure 1.1 loaded — tap a corner, then another, to lay an arrow.');
  const plateRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ id: string; from: PlanePoint; moved: boolean } | null>(null);

  const deg = useMemo(() => digraphDegrees(graph), [graph]);
  const matrix = useMemo(() => digraphMatrix(graph), [graph]);
  const reach = useMemo(() => directedWalkReport(graph), [graph]);
  const conn = useMemo(() => digraphConnectivity(graph, reach), [graph, reach]);
  const scc = useMemo(() => digraphSccs(graph), [graph]);
  const topo = useMemo(() => digraphTopo(graph), [graph]);
  const euler = useMemo(() => digraphEuler(graph), [graph]);
  const inc = useMemo(() => digraphIncidence(graph), [graph]);
  const colSums = graph.nodes.map((_, j) => matrix.reduce((s, row) => s + row[j], 0));

  const focusSet = focus && reach.reachBy[focus] ? reach.reachBy[focus] : null;
  const reaches = (id: string) => !focusSet || id === focus || focusSet.includes(id);

  const platePoint = (ev: React.PointerEvent): PlanePoint | null => {
    const el = plateRef.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return null;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const nearest = (p: PlanePoint): string | null => {
    let hit: string | null = null;
    let best = NODE_R + 8;
    for (const n of graph.nodes) {
      const c = graph.coords[n];
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d <= best) {
        best = d;
        hit = n;
      }
    }
    return hit;
  };

  const loadPreset = (id: DigraphPresetId) => {
    setPresetId(id);
    setGraph(clonePreset(id));
    setPending(null);
    setFocus(null);
    setNote(`${DIGRAPH_PRESETS[id].name} loaded — the degree columns and every verdict below rebuilt themselves.`);
  };

  const tapCorner = (id: string) => {
    if (tool === 'erase') {
      const res = digraphRemoveVertex(graph, id);
      if (res.error) {
        setNote(res.error);
        return;
      }
      setGraph(res.graph);
      setPending(null);
      if (focus === id) setFocus(null);
      setNote(`${id} and every arc through it are gone; the matrix shrank to ${res.graph.nodes.length}×${res.graph.nodes.length}.`);
      return;
    }
    if (tool === 'reach') {
      setFocus(id);
      const set = reach.reachBy[id] ?? [];
      const blocked = graph.nodes.filter((n) => n !== id && !set.includes(n));
      const home = set.includes(id)
        ? `${id} is in its own set because a directed cycle brings it back home.`
        : `${id} is absent from its own set — no directed path returns, so it is not on a cycle.`;
      setNote(
        set.length
          ? `${id} reaches {${set.join(', ')}} — ${
              blocked.length ? `blocked from ${blocked.join(', ')}` : 'every other corner'
            }. ${home}`
          : `${id} reaches nobody: every arc at ${id} points inward, or there are none. ${home}`
      );
      return;
    }
    if (tool === 'loop') {
      const res = digraphToggleArc(graph, id, id);
      if (res.error) {
        setNote(res.error);
        return;
      }
      setGraph(res.graph);
      setNote(
        digraphHasArc(graph, id, id)
          ? `Self-loop at ${id} removed — d⁻ and d⁺ each dropped by 1 and the diagonal went back to 0.`
          : `Self-loop added at ${id}: it contributes +1 to d⁻ AND +1 to d⁺, so its total degree grows by 2.`
      );
      return;
    }
    if (!pending) {
      setPending(id);
      setNote(`${id} is the tail — tap where the arrow should point, or tap ${id} again to cancel.`);
      return;
    }
    if (pending === id) {
      setPending(null);
      setNote(`${id} deselected.`);
      return;
    }
    const adding = !digraphHasArc(graph, pending, id);
    const res = digraphToggleArc(graph, pending, id);
    if (res.error) {
      setNote(res.error);
      return;
    }
    const pair = `${pending} → ${id}`;
    setGraph(res.graph);
    setPending(null);
    setNote(
      adding
        ? res.secondWay
          ? `${pair} laid, and ${id} → ${pending} already existed — that pair is two-way, so both corners land in the same SCC.`
          : `${pair} laid: row ${pending} gained an out-degree, column ${id} an in-degree, and A stays asymmetric.`
        : `${pair} erased${digraphHasArc(res.graph, id, pending) ? `, but the reverse arrow ${id} → ${pending} stayed.` : '.'}`
    );
  };

  const onCornerDown = (ev: React.PointerEvent, id: string) => {
    ev.preventDefault();
    ev.stopPropagation();
    const at = platePoint(ev);
    if (!at) return;
    dragRef.current = { id, from: at, moved: false };
    try {
      plateRef.current?.setPointerCapture?.(ev.pointerId);
    } catch {
      // Touch pointers are captured implicitly.
    }
  };

  const onPlateMove = (ev: React.PointerEvent) => {
    const drag = dragRef.current;
    const at = platePoint(ev);
    if (!drag || !at) return;
    if (!drag.moved && Math.hypot(at.x - drag.from.x, at.y - drag.from.y) < TAP_SLOP) return;
    drag.moved = true;
    setGraph((prev) => digraphMoveVertex(prev, drag.id, at));
  };

  const onPlateUp = (ev: React.PointerEvent) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    if (drag.moved) {
      const at = platePoint(ev);
      setNote(`${drag.id} moved to (${Math.round(at?.x ?? 0)}, ${Math.round(at?.y ?? 0)}) — arrowheads redraw, the arc list does not change.`);
      return;
    }
    tapCorner(drag.id);
  };

  const onPlateDown = (ev: React.PointerEvent) => {
    if (tool !== 'arc') return;
    const at = platePoint(ev);
    if (!at || nearest(at)) return;
    const res = digraphAddVertex(graph, at);
    if (res.error) {
      setNote(res.error);
      return;
    }
    const id = res.graph.nodes[res.graph.nodes.length - 1];
    setGraph(res.graph);
    setPending(id);
    setNote(`${id} placed — tap a second corner to point the first arrow at it.`);
  };

  const flip = () => {
    setGraph((prev) => digraphConverse(prev));
    setPending(null);
    setNote('Every arrow now points the other way: the d⁻ and d⁺ columns swapped and the source became the sink, but the components and the corners on a cycle are unchanged — only the direction of each path flipped.');
  };

  return (
    <div className="space-y-5 rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900/60 dark:bg-blue-950/25">
      <div>
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Digraphs, reachability and topological order (Tickets 1, 3, 4 &amp; 10)
        </h4>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          A digraph asks two questions of every corner instead of one, so the whole undirected
          habit — symmetric <b className="font-mono">A</b>, one degree per row — has to be put down.
          This plate keeps the arc list as its only source of truth: tap an arrow and the degree
          table, <b className="font-mono">A</b>, the walk powers, the SCC condensation, Kahn&apos;s
          order and the Euler test all recompute from it.
        </p>
      </div>

      <p className="info-box text-xs leading-relaxed text-slate-700 dark:text-slate-300">
        <b className="text-slate-900 dark:text-slate-100">What to do:</b> pick a preset, then use the
        four tools — <b>Arrow</b> taps a tail and then a head (the same pair again erases just that
        direction, so a one-way arc and its reverse are separate decisions), <b>Self-loop</b> taps
        one corner to add or remove its loop, <b>Reach from</b> taps a corner and shades everything
        it can get to, <b>Erase corner</b> deletes that corner with its arcs. In <b>Arrow</b> mode,
        tapping an empty spot places a new corner; dragging a corner only moves it. <b>Flip every
        arrow</b> rebuilds the converse — the quickest way to see which readings are symmetric —{' '}
        <b>Undo my edits</b> restores the preset, <b>Clear plate</b> empties it, and a button is
        greyed only when the plate has nothing for it to act on. Every card below is recomputed from
        the arcs you see: the degree table, <b className="font-mono">A</b> with its d⁺ strip and d⁻
        footer, <b className="font-mono">B</b> with one column per arc, the walk powers and closure{' '}
        <b className="font-mono">R</b>, the SCC condensation, Kahn&apos;s order and the Euler test.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(DIGRAPH_PRESETS) as DigraphPresetId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => loadPreset(id)}
            aria-pressed={presetId === id}
            className={`digraph-preset max-w-full rounded-lg border px-3 py-3 text-2xs font-semibold transition ${
              presetId === id
                ? 'border-blue-500 bg-blue-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {DIGRAPH_PRESETS[id].name}
          </button>
        ))}
      </div>
      <p className="text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
        {DIGRAPH_PRESETS[presetId].ticketRef} · {DIGRAPH_PRESETS[presetId].note}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
          {(
            [
              { id: 'arc', label: 'Arrow' },
              { id: 'loop', label: 'Self-loop' },
              { id: 'reach', label: 'Reach from' },
              { id: 'erase', label: 'Erase corner' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTool(t.id);
                setPending(null);
                setNote(
                  t.id === 'arc'
                    ? 'Arrow tool: tap a tail, then a head. Tap an empty spot first to place a corner.'
                    : t.id === 'loop'
                      ? 'Self-loop tool: tap one corner to add or remove its loop.'
                      : t.id === 'reach'
                        ? 'Reach tool: tap a corner to shade the corners it can get to.'
                        : 'Erase tool: tap a corner to delete it and every arc through it.'
                );
              }}
              aria-pressed={tool === t.id}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-2xs font-semibold transition ${
                tool === t.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {t.id === 'arc' ? (
                <Link2 className="h-3.5 w-3.5" />
              ) : t.id === 'erase' ? (
                <Eraser className="h-3.5 w-3.5" />
              ) : t.id === 'reach' ? (
                <Target className="h-3.5 w-3.5" />
              ) : (
                <ArrowLeftRight className="h-3.5 w-3.5" />
              )}
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={flip}
          disabled={!graph.arcs.length}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-2xs font-semibold transition ${
            graph.arcs.length
              ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              : 'cursor-not-allowed border-slate-200 text-slate-400 dark:border-slate-800 dark:text-slate-600'
          }`}
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          Flip every arrow
        </button>
        <button
          type="button"
          onClick={() => loadPreset(presetId)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-2xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Undo my edits
        </button>
        <button
          type="button"
          onClick={() => {
            setGraph(emptyPlate());
            setPending(null);
            setFocus(null);
            setNote(`Empty plate — tap anywhere to place the first of up to ${DIGRAPH_LIMIT} corners.`);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-2xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Clear plate
        </button>
      </div>

      <p role="status" className="min-h-8 rounded-lg bg-slate-900/90 px-3 py-2 text-2xs font-semibold text-slate-50 dark:bg-slate-800">
        {note}
      </p>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
        <div className="overflow-x-auto">
          <svg
            ref={plateRef}
            viewBox={`0 0 ${PLATE_W} ${PLATE_H}`}
            className="w-full max-w-160 touch-none select-none fig-plate"
            role="img"
            aria-label="Directed graph plate"
            onPointerDown={onPlateDown}
            onPointerMove={onPlateMove}
            onPointerUp={onPlateUp}
            onPointerLeave={() => {
              dragRef.current = null;
            }}
          >
            <defs>
              <marker
                id="dg-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={fig.muted} />
              </marker>
              <marker
                id="dg-arrow-dim"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={fig.faint} />
              </marker>
            </defs>

            {graph.arcs.map((a, i) => {
              const from = graph.coords[a.u];
              const to = graph.coords[a.v];
              if (!from || !to) return null;
              const live = !focusSet || (reaches(a.u) && reaches(a.v));
              if (a.u === a.v) {
                return (
                  <g key={`loop${i}`} opacity={live ? 1 : 0.3}>
                    <circle
                      cx={from.x}
                      cy={from.y - NODE_R - 12}
                      r={12}
                      fill="none"
                      strokeWidth={2}
                      stroke={fig.red}
                      markerEnd="url(#dg-arrow)"
                    />
                    <text
                      className="fig-halo"
                      x={from.x}
                      y={from.y - NODE_R - 28}
                      textAnchor="middle"
                      fontSize={10}
                      fill={fig.red}
                    >
                      loop
                    </text>
                  </g>
                );
              }
              const bow = digraphHasArc(graph, a.v, a.u) ? 16 : 0;
              return (
                <path
                  key={`arc${i}`}
                  d={arcPath(from, to, bow)}
                  fill="none"
                  strokeWidth={live ? 2.2 : 1.6}
                  markerEnd={live ? 'url(#dg-arrow)' : 'url(#dg-arrow-dim)'}
                  stroke={live ? fig.muted : fig.faint}
                />
              );
            })}

            {graph.nodes.map((n) => {
              const c = graph.coords[n];
              const ci = scc.componentOf[n] ?? 0;
              const size = scc.groups[ci]?.length ?? 1;
              const row = deg.rows.find((r) => r.id === n);
              const on = reaches(n);
              const note = row ? `(${row.inn}, ${row.out}) ${KIND_TAG[row.kind]}` : '';
              const spot = labelSpot(n, graph.coords, graph.arcs, NODE_R, note.length * 5.5, { w: PLATE_W, h: PLATE_H });
              return (
                <g key={n} onPointerDown={(ev) => onCornerDown(ev, n)} opacity={on ? 1 : 0.35}>
                  {focus === n ? (
                    <circle cx={c.x} cy={c.y} r={NODE_R + 6} fill="none" strokeWidth={2} stroke={fig.ink} />
                  ) : null}
                  {pending === n ? (
                    <circle cx={c.x} cy={c.y} r={NODE_R + 4} fill="none" strokeDasharray="4 3" strokeWidth={2} stroke={fig.amber} />
                  ) : null}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={NODE_R}
                    strokeWidth={2}
                    stroke={SCC_STROKES[ci % SCC_STROKES.length]}
                    fill={SCC_FILLS[ci % SCC_FILLS.length]}
                    className="cursor-pointer"
                  />
                  <text x={c.x} y={c.y + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill={fig.ink}>
                    {n}
                  </text>
                  <text className="fig-halo" x={spot.x} y={spot.y} textAnchor="middle" fontSize={11} fill={fig.muted}>
                    {note}
                  </text>
                  {size > 1 ? (
                    <text
                      className="fig-halo"
                      x={digraphHasArc(graph, n, n) ? c.x - NODE_R - 4 : c.x}
                      y={
                        digraphHasArc(graph, n, n)
                          ? c.y - NODE_R
                          : spot.y < c.y - NODE_R
                            ? c.y + NODE_R + 14
                            : c.y - NODE_R - 6
                      }
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={700}
                      fill={fig.ink}
                    >
                      C{ci + 1}
                    </text>
                  ) : null}
                </g>
              );
            })}

            {!graph.nodes.length ? (
              <text x={PLATE_W / 2} y={PLATE_H / 2} textAnchor="middle" fontSize={14} fill={fig.muted}>
                Tap anywhere on the plate to place your first corner.
              </text>
            ) : null}
          </svg>
          <p className="mt-1 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
            Beside each corner: <b className="font-mono">(d⁻, d⁺)</b>. The fill is its strongly
            connected component — same colour means each can reach the other both ways, and{' '}
            <b className="font-mono">C1, C2, …</b> labels the components in condensation order. A
            pair of opposing arrows is drawn as two curves; a lone curve with one head is a
            one-way arc.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">Degrees &amp; balance</h5>
            <TableScroll stack>
            <table className="mt-2 w-full text-2xs">
              <thead>
                <tr className="text-left text-slate-500 dark:text-slate-400">
                  <th className="py-0.5 font-semibold">v</th>
                  <th className="py-0.5 font-semibold">d⁻</th>
                  <th className="py-0.5 font-semibold">d⁺</th>
                  <th className="py-0.5 font-semibold">d</th>
                  <th className="py-0.5 font-semibold">reads as</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {deg.rows.map((r) => (
                  <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-1">{r.id}</td>
                    <td className="py-1">{r.inn}</td>
                    <td className="py-1">{r.out}</td>
                    <td className="py-1">{r.total}</td>
                    <td className="font-sans">
                      {KIND_TAG[r.kind]}
                      {r.loops ? ` · ${r.loops} loop` : ''}
                    </td>
                  </tr>
                ))}
                <tr className="border-t border-slate-300 dark:border-slate-600">
                  <td className="py-1">Σ</td>
                  <td className="py-1 font-bold">{deg.sumIn}</td>
                  <td className="py-1 font-bold">{deg.sumOut}</td>
                  <td className="py-1">{deg.sumIn + deg.sumOut}</td>
                  <td className="font-sans">|E| = {deg.arcCount}</td>
                </tr>
              </tbody>
            </table>
            </TableScroll>
            <p className={`mt-2 text-2xs font-semibold ${deg.balanced ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
              {deg.balanced
                ? `✓ ∑d⁻ = ∑d⁺ = ${deg.sumIn} = |E| — the handshaking count for digraphs closes.`
                : `✗ ∑d⁻ = ${deg.sumIn} and ∑d⁺ = ${deg.sumOut} but |E| = ${deg.arcCount}: an arc touches a corner that is no longer on the plate.`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">Connectivity</h5>
            <ul className="mt-2 space-y-1.5 text-2xs leading-relaxed text-slate-700 dark:text-slate-300">
              <li>
                <b>Strong</b> {conn.strong ? '✓' : '✗'}
                {!conn.strong && conn.fail?.level === 'strong'
                  ? ` — ${conn.fail.u} cannot get to ${conn.fail.v}`
                  : ''}
              </li>
              <li>
                <b>Unilateral</b> {conn.unilateral ? '✓' : '✗'}
                {conn.fail?.level === 'unilateral'
                  ? ` — ${conn.fail.u} and ${conn.fail.v} are blocked both ways`
                  : ''}
              </li>
              <li>
                <b>Weak</b> {conn.weak ? '✓' : '✗'}
                {conn.fail?.level === 'weak' ? ` — ${conn.fail.u} and ${conn.fail.v} sit in different pieces` : ''}
              </li>
            </ul>
            {conn.coveringPath ? (
              <p className="mt-2 text-2xs text-slate-600 dark:text-slate-400">
                One directed path covers everyone: <b className="font-mono">{conn.coveringPath.join(' → ')}</b>.
              </p>
            ) : (
              <p className="mt-2 text-2xs text-slate-600 dark:text-slate-400">
                No single directed path visits every corner, so no “just follow the arrows” proof of
                unilateral connectivity will do here.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">Directed Euler test</h5>
            <p className={`mt-1.5 text-2xs leading-relaxed ${euler.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'}`}>
              {graph.arcs.length
                ? euler.note
                : 'No arcs yet — an Euler circuit needs every corner balanced and the arcs in one piece.'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
            Adjacency matrix A · rows = d⁺, columns = d⁻
          </h5>
          {graph.nodes.length ? (
            <TableScroll matrix className="mt-2 overflow-x-auto">
              <table className="text-2xs">
                <thead>
                  <tr>
                    <th className="px-1.5 py-1 text-left font-semibold text-slate-500 dark:text-slate-400">v</th>
                    {graph.nodes.map((n) => (
                      <th key={n} className="px-1.5 py-1 font-mono font-semibold text-slate-500 dark:text-slate-400">
                        {n}
                      </th>
                    ))}
                    <th className="px-1.5 py-1 text-right font-semibold text-slate-500 dark:text-slate-400">d⁺</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {matrix.map((row, i) => (
                    <tr key={graph.nodes[i]} className="border-t border-slate-100 dark:border-slate-800">
                      <td className="px-1.5 py-1 font-bold">{graph.nodes[i]}</td>
                      {row.map((cell, j) => (
                        <td
                          key={graph.nodes[j]}
                          className={`px-1.5 py-1 text-center ${
                            cell
                              ? i === j
                                ? 'font-bold text-rose-600 dark:text-rose-400'
                                : 'font-bold text-blue-700 dark:text-blue-300'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                      <td className="px-1.5 py-1 text-right font-bold">{row.reduce((s, x) => s + x, 0)}</td>
                    </tr>
                  ))}
                  <tr className="border-t border-slate-300 dark:border-slate-600">
                    <td className="px-1.5 py-1 font-semibold">d⁻</td>
                    {colSums.map((s, j) => (
                      <td key={graph.nodes[j]} className="px-1.5 py-1 text-center font-bold">
                        {s}
                      </td>
                    ))}
                    <td className="px-1.5 py-1 text-right font-bold">{deg.arcCount}</td>
                  </tr>
                </tbody>
              </table>
            </TableScroll>
          ) : (
            <p className="mt-2 text-2xs text-slate-500 dark:text-slate-400">Place a corner and the grid appears.</p>
          )}
          <p className="mt-2 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
            {graph.nodes.length
              ? matrix.every((row, i) => row.every((cell, j) => cell === matrix[j][i]))
                ? 'This A is symmetric, so every arrow has its partner — the digraph is really an undirected graph wearing arrowheads.'
                : 'A ≠ Aᵀ: the entry below the diagonal is not mirrored above it, which is exactly what a one-way arc looks like in a matrix.'
              : ''}
            {' Read row '}
            {graph.nodes[0] ?? '—'} for “where can I go from {graph.nodes[0] ?? '—'}?” and column{' '}
            {graph.nodes[0] ?? '—'} for “who can arrive here?”.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
            Walk counts and the reachability closure
          </h5>
          {graph.nodes.length ? (
            <div className="mt-2 space-y-2">
              {reach.powers.map((p) => (
                <div key={p.k} className="text-2xs">
                  <p className="font-semibold text-slate-700 dark:text-slate-300">
                    {p.k === 1 ? 'A' : powerLabel(p.k)}
                    <span className="ml-2 font-normal text-slate-500 dark:text-slate-400">
                      {p.added.length
                        ? `opens ${p.added.map((x) => `${x.u}→${x.v}`).join(', ') || 'nothing'}`
                        : 'adds no new pair — the closure is already complete'}
                    </span>
                  </p>
                  {p.k === 2 ? (
                    <p className="mt-0.5 font-mono text-slate-600 dark:text-slate-400">
                      row {graph.nodes[0]}: [{p.counts[0].join(', ')}] — {(p.counts[0] || []).reduce((s, x) => s + x, 0)} two-step walks out of {graph.nodes[0]}
                    </p>
                  ) : null}
                </div>
              ))}
              <div className="border-t border-slate-200 pt-2 dark:border-slate-700">
                <p className="text-2xs font-semibold text-slate-700 dark:text-slate-300">
                  R = {reach.powers
                    .slice(0, Math.max(1, reach.closedAt))
                    .map((p) => (p.k === 1 ? 'A' : powerLabel(p.k)))
                    .join(' ∨ ')}{' '}
                  settled at {powerLabel(reach.closedAt)}
                </p>
                <div className="mt-1 grid gap-1">
                  {graph.nodes.map((n) => {
                    const set = reach.reachBy[n] ?? [];
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setFocus(n);
                          setTool('reach');
                        }}
                        aria-pressed={focus === n}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-2 py-1 text-left font-mono text-2xs transition ${
                          focus === n
                            ? 'border-blue-500 bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span className="font-bold">{n}</span>
                        <span>{set.length ? `{${set.join(', ')}}` : '∅'}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {reach.agreesWithBfs
                    ? `Two independent methods agree: the Boolean powers and a breadth-first search from every corner${reach.onCycle.length ? `. On a cycle: ${reach.onCycle.join(', ')} — that is why they appear in their own reach set` : ''}.`
                    : 'The Boolean powers and the breadth-first search disagree — report this, it is a bug.'}
                </p>
                {focus && focusSet ? (
                  <p className="mt-1.5 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
                    From <b className="font-mono">{focus}</b>:{' '}
                    {graph.nodes
                      .filter((n) => n !== focus)
                      .map((n) => {
                        const d = reach.distances[focus]?.[n];
                        if (d === null || d === undefined) return `${n} unreachable`;
                        const path: string[] = [];
                        let cur: string | null = n;
                        while (cur) {
                          path.unshift(cur);
                          cur = reach.via[focus]?.[cur] ?? null;
                        }
                        return `${n} in ${d} (${path.join(' → ')})`;
                      })
                      .join(', ')}
                    .
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mt-2 text-2xs text-slate-500 dark:text-slate-400">Place a corner to build the powers.</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
          Incidence matrix B · one column per arc, −1 at the tail and +1 at the head
        </h5>
        {graph.arcs.length ? (
          <TableScroll matrix className="mt-2 overflow-x-auto">
            <table className="text-2xs">
              <thead>
                <tr>
                  <th className="px-1.5 py-1 text-left font-semibold text-slate-500 dark:text-slate-400">v \ e</th>
                  {inc.arcNames.slice(0, 14).map((name, j) => (
                    <th key={`${name}${j}`} className="whitespace-nowrap px-1.5 py-1 font-mono font-semibold text-slate-500 dark:text-slate-400">
                      {name}
                    </th>
                  ))}
                  <th className="px-1.5 py-1 text-right font-semibold text-slate-500 dark:text-slate-400">d⁻ − d⁺</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {inc.grid.map((row, i) => (
                  <tr key={graph.nodes[i]} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-1.5 py-1 font-bold">{graph.nodes[i]}</td>
                    {row.slice(0, 14).map((cell, j) => (
                      <td
                        key={`${graph.nodes[i]}${j}`}
                        className={`px-1.5 py-1 text-center ${
                          cell === -1
                            ? 'font-bold text-rose-600 dark:text-rose-400'
                            : cell === 1
                              ? 'font-bold text-blue-700 dark:text-blue-400'
                              : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {cell === 0 ? '0' : cell > 0 ? '+1' : '−1'}
                      </td>
                    ))}
                    <td className={`px-1.5 py-1 text-right font-bold ${inc.rowSums[i] ? 'text-slate-700 dark:text-slate-200' : 'text-emerald-700 dark:text-emerald-400'}`}>
                      {inc.rowSums[i] > 0 ? `+${inc.rowSums[i]}` : inc.rowSums[i] < 0 ? `−${Math.abs(inc.rowSums[i])}` : '0'}
                    </td>
                  </tr>
                ))}
                <tr className="border-t border-slate-300 dark:border-slate-600">
                  <td className="px-1.5 py-1 font-semibold">Σ down</td>
                  {inc.arcNames.slice(0, 14).map((_, j) => (
                    <td key={`sum${j}`} className="px-1.5 py-1 text-center font-bold text-emerald-700 dark:text-emerald-400">
                      {inc.grid.reduce((s, row) => s + row[j], 0)}
                    </td>
                  ))}
                  <td className="px-1.5 py-1 text-right font-bold">0</td>
                </tr>
              </tbody>
            </table>
            {graph.arcs.length > 14 ? (
              <p className="mt-1 text-2xs text-slate-500 dark:text-slate-400">
                …and {graph.arcs.length - 14} more arc columns, each with the same −1 / +1 pair.
              </p>
            ) : null}
          </TableScroll>
        ) : (
          <p className="mt-2 text-2xs text-slate-500 dark:text-slate-400">
            Lay an arrow and its column appears — a digraph needs one column per <b>arc</b>, so this
            grid is <b className="font-mono">{graph.nodes.length} × {graph.arcs.length}</b> (corners by
            arcs), not square.
          </p>
        )}
        <p className="mt-2 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
          {inc.columnsSumZero
            ? `Every one of the ${graph.arcs.length} column${graph.arcs.length === 1 ? '' : 's'} sums to 0 and no row has two +1 in the same column — that is the directed convention, and it is what “the sum of one row is d⁻ − d⁺” means.`
            : 'A column does not sum to 0, so an arc is being written against a corner that is no longer on the plate.'}
          {inc.loopArcs.length
            ? ` The self-loop${inc.loopArcs.length > 1 ? 's' : ''} at ${inc.loopArcs.map((j) => graph.arcs[j]?.u).join(', ')} ${inc.loopArcs.length > 1 ? 'give' : 'gives'} an all-zero column: −1 and +1 land in the same row and cancel. The undirected rule (a 2 in one row) belongs to B of an undirected graph, not here.`
            : ' Add a self-loop with the Self-loop tool and its column stays all zeros — −1 and +1 cancel in one row.'}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
            SCCs shrunk to a DAG
          </h5>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {scc.groups.map((grp, i) => (
              <span
                key={grp.join('|')}
                className="rounded-lg border px-3 py-1 font-mono text-2xs font-bold"
                style={{ borderColor: SCC_STROKES[i % SCC_STROKES.length], background: SCC_FILLS[i % SCC_FILLS.length], color: fig.ink }}
              >
                C{i + 1} = {'{'}{grp.join(', ')}{'}'}
              </span>
            ))}
            {!scc.groups.length ? <span className="text-2xs text-slate-500">no corners yet</span> : null}
          </div>
          <p className="mt-2 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
            {scc.condensation.length
              ? `Arcs between components: ${scc.condensation.map((e) => `C${e.from + 1}→C${e.to + 1}${e.arcs.length > 1 ? ` (${e.arcs.map((x) => `${x.u}→${x.v}`).join(', ')})` : ''}`).join(', ')}.`
              : scc.groups.length > 1
                ? 'No arc survives the shrink, so the components sit side by side.'
                : ''}{' '}
            {scc.acyclic
              ? 'Nothing circular remains — that is the check that the grouping was a condensation and not a guess.'
              : 'A cycle survived the shrink, which means two components should have been merged.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
            Topological order by Kahn&apos;s rule
          </h5>
          {topo.ok ? (
            <>
              <p className="mt-2 font-mono text-xs font-bold text-blue-700 dark:text-blue-300">
                [{topo.order.join(', ')}]
              </p>
              <ol className="mt-1.5 space-y-1 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
                {topo.steps.map((s, i) => (
                  <li key={`${s.picked}${i}`}>
                    {i + 1}. free corners {'{'}
                    {s.ready.join(', ')}
                    {'}'} → take <b className="font-mono">{s.picked}</b>
                    {s.unlocked.length ? `, which frees ${s.unlocked.join(', ')}` : ''}
                  </li>
                ))}
              </ol>
              <p className="mt-1.5 text-2xs text-slate-600 dark:text-slate-400">
                The rule never stalled, so this digraph is a DAG — and the list above is the schedule
                answer, written as an order rather than asserted.
              </p>
            </>
          ) : (
            <p className="mt-2 text-2xs leading-relaxed text-slate-600 dark:text-slate-400">
              {topo.order.length ? (
                <>
                  Released [{topo.order.join(', ')}], then stalled with{' '}
                  <b className="font-mono">{topo.stuck.join(', ')}</b> still holding incoming arcs.
                </>
              ) : (
                <>
                  Stalled immediately — no corner has d⁻ = 0, every corner is entered
                  {graph.arcs.some((a) => a.u === a.v) ? ' (or loops at itself)' : ''}.
                </>
              )}{' '}
              {topo.cycle ? (
                <>
                  The survivors contain the directed cycle <b className="font-mono text-rose-700 dark:text-rose-400">{topo.cycle.join(' → ')}</b>, which is
                  the answer to “is this feasible?” — <b>no order exists</b>, and the cycle is the proof.
                </>
              ) : null}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
