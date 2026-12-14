import React, { useMemo, useRef, useState } from 'react';
import { Boxes, Eraser, Link2, RotateCcw } from 'lucide-react';
import {
  SANDBOX_LIMIT,
  SANDBOX_HAMILTON_BUDGET,
  SANDBOX_PLATE,
  SANDBOX_STARTERS,
  SANDBOX_STARTER_ORDER,
  analyzeDiracOre,
  analyzePlaneEmbedding,
  computeGraphMetrics,
  emptySandboxGraph,
  greedyColoring,
  findHamiltonCycle,
  runHavelHakimi,
  sandboxAddVertex,
  sandboxMoveVertex,
  sandboxRemoveVertex,
  sandboxToggleEdge,
  type PlanePoint,
  type SandboxGraph,
  type SandboxStarterId,
  type SpatialGraphModel,
} from '../utils/labAlgorithms';

const NODE_R = SANDBOX_PLATE.nodeR;
const TAP_SLOP = 5;

const GROUP_FILL = ['#dbeafe', '#ccfbf1', '#fef3c7', '#ffe4e6', '#e0e7ff'];
const GROUP_STROKE = ['#1d4ed8', '#0f766e', '#b45309', '#be123c', '#4338ca'];

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** sandboxToggleEdge both draws and erases, so the caller asks which one is about to happen. */
function sandboxToggleEdgeIsAdd(g: SandboxGraph, a: string, b: string): boolean {
  return !g.edges.some((ed) => (ed.u === a && ed.v === b) || (ed.u === b && ed.v === a));
}

export function GraphBuildLab({
  graph,
  setGraph,
  onOpenIn3d,
}: {
  /** Controlled by the labs page so the plate survives switching to the 3D tab. */
  graph: SandboxGraph;
  setGraph: React.Dispatch<React.SetStateAction<SandboxGraph>>;
  /** Publishes the plate to the Three.js tab. */
  onOpenIn3d?: () => void;
}) {
  const [tool, setTool] = useState<'link' | 'erase'>('link');
  const [pending, setPending] = useState<string | null>(null);
  const [note, setNote] = useState<string>(
    'Tap an empty spot on the plate to place your first corner.'
  );
  const plateRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ id: string; from: PlanePoint; moved: boolean } | null>(null);

  const v = graph.nodes.length;
  const e = graph.edges.length;

  const metrics = useMemo(() => computeGraphMetrics(graph.nodes, graph.edges), [graph]);
  const plane = useMemo(
    () => analyzePlaneEmbedding(graph.nodes, graph.edges, graph.coords),
    [graph]
  );
  const coloring = useMemo(() => greedyColoring(graph.nodes, graph.edges), [graph]);
  const diracOre = useMemo(() => analyzeDiracOre([...graph.nodes], graph.edges.map((x) => ({ ...x }))), [graph]);
  const ham = useMemo(
    () =>
      v >= 3
        ? findHamiltonCycle([...graph.nodes], graph.edges.map((x) => ({ ...x })), SANDBOX_HAMILTON_BUDGET)
        : null,
    [graph, v]
  );
  const havel = useMemo(() => runHavelHakimi([...metrics.degreeSequence].sort((a, b) => b - a)), [metrics]);

  const platePoint = (ev: React.PointerEvent): PlanePoint | null => {
    const el = plateRef.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return null;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const cornerAt = (p: PlanePoint): string | null => {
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

  const applyEdit = (next: { graph: SandboxGraph; error: string | null }, okText: string) => {
    if (next.error) {
      setNote(next.error);
      return;
    }
    setGraph(next.graph);
    setNote(okText);
  };

  const onPlateDown = (ev: React.PointerEvent) => {
    const at = platePoint(ev);
    if (!at) return;
    if (cornerAt(at)) return; // corners handle their own taps
    if (tool === 'erase') {
      setNote('Erase works on a corner — tap one of the discs.');
      return;
    }
    const res = sandboxAddVertex(graph, at);
    applyEdit(res, res.error ?? `Corner ${res.graph.nodes[res.graph.nodes.length - 1]} placed. Drag it, then tap two corners to join them.`);
  };

  const tapCorner = (id: string) => {
    if (tool === 'erase') {
      const res = sandboxRemoveVertex(graph, id);
      setPending(null);
      applyEdit(res, res.error ?? `${id} and its edges are gone — the rest keep their order.`);
      return;
    }
    if (!pending) {
      setPending(id);
      setNote(`${id} picked — tap a second corner to join them, or tap ${id} again to cancel.`);
      return;
    }
    if (pending === id) {
      setPending(null);
      setNote(`${id} deselected.`);
      return;
    }
    const joining = sandboxToggleEdgeIsAdd(graph, pending, id);
    const res = sandboxToggleEdge(graph, pending, id);
    const pair = `${pending}–${id}`;
    setPending(null);
    applyEdit(res, res.error ?? `${pair} ${joining ? 'joined' : 'erased'}.`);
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
      // Touch pointers are captured implicitly; nothing to do.
    }
  };

  const onPlateMove = (ev: React.PointerEvent) => {
    const drag = dragRef.current;
    const at = platePoint(ev);
    if (!drag || !at) return;
    if (!drag.moved && Math.hypot(at.x - drag.from.x, at.y - drag.from.y) < TAP_SLOP) return;
    drag.moved = true;
    setGraph((prev) => sandboxMoveVertex(prev, drag.id, at));
  };

  const onPlateUp = (ev: React.PointerEvent) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    const at = platePoint(ev);
    if (drag.moved) {
      setNote(`${drag.id} moved to (${Math.round(at?.x ?? 0)}, ${Math.round(at?.y ?? 0)}) — crossings recount themselves.`);
      return;
    }
    if (at) tapCorner(drag.id);
  };

  const loadStarter = (id: SandboxStarterId) => {
    const s = SANDBOX_STARTERS[id];
    setGraph({ nodes: [...s.graph.nodes], coords: { ...s.graph.coords }, edges: s.graph.edges.map((x) => ({ ...x })) });
    setPending(null);
    setNote(`${s.name} loaded: ${s.why}`);
  };

  const clearPlate = () => {
    setGraph(emptySandboxGraph());
    setPending(null);
    setNote('Plate cleared. Tap an empty spot to start again.');
  };

  const openIn3d = () => {
    if (!v) {
      setNote('Add at least one corner before opening the solid view.');
      return;
    }
    setPending(null);
    onOpenIn3d?.();
  };

  const planarBound = v >= 3 ? 3 * v - 6 : 0;
  const bipartiteBound = v >= 3 ? 2 * v - 4 : 0;
  const odd = metrics.oddDegreeVertices;

  const isBipartite = useMemo(() => {
    const adj = new Map<string, string[]>();
    for (const n of graph.nodes) adj.set(n, []);
    for (const edge of graph.edges) {
      adj.get(edge.u)?.push(edge.v);
      adj.get(edge.v)?.push(edge.u);
    }
    const side = new Map<string, 0 | 1>();
    for (const start of graph.nodes) {
      if (side.has(start)) continue;
      side.set(start, 0);
      const queue = [start];
      while (queue.length > 0) {
        const cur = queue.shift()!;
        const c = side.get(cur)!;
        for (const nxt of adj.get(cur) ?? []) {
          const prev = side.get(nxt);
          if (prev === undefined) {
            side.set(nxt, c === 0 ? 1 : 0);
            queue.push(nxt);
          } else if (prev === c) {
            return false;
          }
        }
      }
    }
    return true;
  }, [graph.nodes, graph.edges]);

  /** One honest paragraph about what the current drawing does and does not prove. */
  const mapNote = (): string => {
    if (v === 0) return 'Nothing to count yet.';
    if (plane.crossingFree) {
      if (!plane.eulerOk) {
        return 'Crossing-free but v − e + r ≠ 1 + c, which cannot happen for a genuine plane map — check the report.';
      }
      const faces = plane.faces.map((f) => `${f.id} = ${f.degree}-gon`).join(', ') || 'none';
      return `Crossing-free and Euler closes — this drawing is a proof that the graph is planar. Faces: ${faces}.`;
    }
    const head = `${plural(plane.crossings.length, 'crossing', 'crossings')} here. A crossed drawing proves nothing: even planar K₄ looks tangled if you drag a corner across an edge.`;
    if (v < 3) return `${head} The counting bounds need v ≥ 3.`;
    const planar =
      e > planarBound
        ? `e = ${e} > 3v − 6 = ${planarBound} — violated, so no crossing-free drawing exists.`
        : `e ≤ 3v − 6 = ${planarBound} is not violated, so the count alone cannot decide.`;
    const bip =
      isBipartite
        ? e > bipartiteBound
          ? ` A 2-colourable (bipartite) graph may also use e ≤ 2v − 4 = ${bipartiteBound}, which your e = ${e} breaks — that is the K₃,₃ argument.`
          : ` As a 2-colourable (bipartite) graph it may also use the sharper e ≤ 2v − 4 = ${bipartiteBound}.`
        : '';
    return `${head} ${planar}${bip}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            A tap on a corner does…
          </span>
          <div
            role="group"
            aria-label="Corner tap tool"
            className="mt-1.5 inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-950"
          >
            <button
              type="button"
              onClick={() => setTool('link')}
              aria-pressed={tool === 'link'}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                tool === 'link'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              Connect two
            </button>
            <button
              type="button"
              onClick={() => setTool('erase')}
              aria-pressed={tool === 'erase'}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                tool === 'erase'
                  ? 'bg-white text-rose-700 shadow-xs dark:bg-slate-800 dark:text-rose-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              Erase corner
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openIn3d}
            disabled={!v}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              v
                ? 'border-blue-600 bg-blue-700 text-white hover:bg-blue-800 dark:border-blue-500 dark:bg-blue-600 dark:hover:bg-blue-500'
                : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
            }`}
          >
            <Boxes className="h-3.5 w-3.5" />
            Show in 3D
          </button>
          <button
            type="button"
            onClick={clearPlate}
            disabled={!v}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              v
                ? 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                : 'cursor-not-allowed border-slate-100 text-slate-400 dark:border-slate-800 dark:text-slate-600'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear plate
          </button>
        </div>
      </div>

      <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-950 dark:text-slate-400">
        <b className="text-slate-800 dark:text-slate-200">What to do:</b> tap an empty spot to add a
        corner (up to {SANDBOX_LIMIT}), drag a corner to move it, then with <b>Connect two</b> tap one
        corner and another to draw that edge — tap the same pair again to erase it. <b>Erase corner</b>{' '}
        removes the corner and every edge on it. Edges that cross are flagged with a red{' '}
        <span className="font-semibold text-rose-600">×</span>, and every number on the right recomputes
        as you draw. Press <b>Show in 3D</b> to spin what you built. With a keyboard, press <b>Tab</b> to a
        corner and nudge it with the <b>arrow keys</b> (<b>Shift</b> for a longer step).{" "}
        <span className="font-semibold text-blue-800 dark:text-blue-300">Now:</span> {note}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Start from:</span>
        {SANDBOX_STARTER_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => loadStarter(id)}
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {SANDBOX_STARTERS[id].name}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,330px)]">
        <div className="overflow-x-auto">
          <svg
            ref={plateRef}
            viewBox={`0 0 ${SANDBOX_PLATE.w} ${SANDBOX_PLATE.h}`}
            className="w-full max-w-160 touch-none select-none rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
            role="img"
            aria-label={`Build plate with ${plural(v, 'corner', 'corners')} and ${plural(e, 'edge', 'edges')}`}
            onPointerDown={onPlateDown}
            onPointerMove={onPlateMove}
            onPointerUp={onPlateUp}
            onPointerLeave={() => {
              dragRef.current = null;
            }}
          >
            <rect
              x={0}
              y={0}
              width={SANDBOX_PLATE.w}
              height={SANDBOX_PLATE.h}
              className="fill-slate-50 stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-800"
              strokeWidth={2}
              strokeDasharray="10 7"
            />
            {graph.edges.map((ed) => {
              const a = graph.coords[ed.u];
              const b = graph.coords[ed.v];
              return (
                <line
                  key={`${ed.u}-${ed.v}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  className="stroke-slate-500 dark:stroke-slate-400"
                />
              );
            })}
            {plane.crossings.map((e2, i) => (
              <g key={`x${i}`}>
                <line
                  x1={e2.at.x - 7}
                  y1={e2.at.y - 7}
                  x2={e2.at.x + 7}
                  y2={e2.at.y + 7}
                  strokeWidth={3}
                  className="stroke-rose-500"
                />
                <line
                  x1={e2.at.x - 7}
                  y1={e2.at.y + 7}
                  x2={e2.at.x + 7}
                  y2={e2.at.y - 7}
                  strokeWidth={3}
                  className="stroke-rose-500"
                />
              </g>
            ))}
            {graph.nodes.map((id) => {
              const p = graph.coords[id];
              const g0 = coloring.colors[id] % 5;
              const isPending = pending === id;
              return (
                <g
                  key={id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Corner ${id}, degree ${metrics.degrees[id]} — drag to move, tap to ${
                    tool === 'erase' ? 'remove' : 'connect'
                  }`}
                  className="cursor-grab focus:outline-none active:cursor-grabbing"
                  onPointerDown={(ev) => onCornerDown(ev, id)}
                  onKeyDown={(ev) => {
                    const step = ev.shiftKey ? 24 : 8;
                    const moves: Record<string, [number, number]> = {
                      ArrowLeft: [-step, 0],
                      ArrowRight: [step, 0],
                      ArrowUp: [0, -step],
                      ArrowDown: [0, step],
                    };
                    const mv = moves[ev.key];
                    if (mv) {
                      ev.preventDefault();
                      const cur = graph.coords[id];
                      setGraph((prev) => sandboxMoveVertex(prev, id, { x: cur.x + mv[0], y: cur.y + mv[1] }));
                      setNote(`${id} nudged ${mv[0] === 0 ? (mv[1] < 0 ? 'up' : 'down') : mv[0] < 0 ? 'left' : 'right'} by ${step}px.`);
                      return;
                    }
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      tapCorner(id);
                    }
                  }}
                >
                  {isPending && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={NODE_R + 6}
                      fill="none"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      stroke={GROUP_STROKE[g0]}
                    />
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={NODE_R}
                    strokeWidth={2.4}
                    fill={GROUP_FILL[g0]}
                    stroke={GROUP_STROKE[g0]}
                  />
                  <text
                    x={p.x}
                    y={p.y + 4.5}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight={700}
                    className="fill-slate-900 dark:fill-slate-900"
                  >
                    {id}
                  </text>
                </g>
              );
            })}
            {v === 0 && (
              <text
                x={SANDBOX_PLATE.w / 2}
                y={SANDBOX_PLATE.h / 2}
                textAnchor="middle"
                fontSize={16}
                fontWeight={700}
                className="fill-slate-400"
              >
                Tap here to place v₁
              </text>
            )}
          </svg>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Counts
            </h4>
            <dl className="mt-2 space-y-1 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
              <div className="flex justify-between">
                <dt>v, e</dt>
                <dd className="font-bold text-slate-900 dark:text-slate-100">
                  {v}, {e}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Σ d(v) = 2e</dt>
                <dd className="font-bold text-slate-900 dark:text-slate-100">
                  {metrics.handshakingSum} = 2·{e}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>components</dt>
                <dd className="font-bold text-slate-900 dark:text-slate-100">{plane.components}</dd>
              </div>
              <div className="flex justify-between">
                <dt>radius / diameter</dt>
                <dd className="font-bold text-slate-900 dark:text-slate-100">
                  {Number.isFinite(metrics.radius) ? metrics.radius : '∞'} /{' '}
                  {Number.isFinite(metrics.diameter) ? metrics.diameter : '∞'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>centre</dt>
                <dd className="font-bold text-slate-900 dark:text-slate-100">
                  {metrics.center.join(', ') || '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>cut vertices</dt>
                <dd className="font-bold text-slate-900 dark:text-slate-100">
                  {diracOre.cutVertices.join(', ') || 'none'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Degrees &amp; colouring
            </h4>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {graph.nodes.map((id) => (
                <span
                  key={id}
                  className="rounded border px-1.5 py-0.5 font-mono text-2xs font-bold"
                  style={{
                    background: GROUP_FILL[coloring.colors[id] % 5],
                    borderColor: GROUP_STROKE[coloring.colors[id] % 5],
                    color: '#0f172a',
                  }}
                >
                  {id}:{metrics.degrees[id]}
                </span>
              ))}
              {!v && <span className="text-xs text-slate-500 dark:text-slate-400">no corners yet</span>}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {v ? (
                <>
                  Each disc is shaded by its greedy colour class, so an edge whose ends share a shade
                  would be a bad colouring. Greedy (degree order) needs <b>{coloring.colorCount}</b>{' '}
                  colours — an upper bound on χ(G), not a proof that fewer are impossible.
                </>
              ) : (
                'Colour classes appear once the plate has corners.'
              )}
            </p>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              plane.crossingFree
                ? 'border-teal-200 bg-teal-50/70 dark:border-teal-900/70 dark:bg-teal-950/35'
                : 'border-rose-200 bg-rose-50/70 dark:border-rose-900/70 dark:bg-rose-950/35'
            }`}
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Plane map
            </h4>
            <p className="mt-2 font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
              crossings = {plane.crossings.length} · r = {plane.crossingFree ? plane.r : '—'}
            </p>
            <p className="mt-1 font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
              v − e + r = {v} − {e} + {plane.crossingFree ? plane.r : '?'} ={' '}
              <b>{plane.crossingFree ? plane.euler : '?'}</b> vs 1 + c = {plane.eulerTarget}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {mapNote()}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Euler &amp; Hamilton
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {v === 0
                ? 'Add corners to get verdicts.'
                : `Odd-degree corners: ${odd.length ? odd.join(', ') : 'none'} → Euler ${
                    metrics.eulerStatus === 'circuit'
                      ? 'circuit exists (all even, connected)'
                      : metrics.eulerStatus === 'trail'
                        ? 'open Euler trail only (exactly two odd)'
                        : 'walk impossible'
                  }.`}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Dirac: δ = {diracOre.minDegree} vs n/2 = {diracOre.diracThreshold} —{' '}
              {diracOre.n >= 3 ? (diracOre.diracOk ? 'applies' : 'fails') : 'needs n ≥ 3'}. Ore:{' '}
              {diracOre.n >= 3 ? (diracOre.oreOk ? 'applies' : `fails (worst non-adjacent pair ${diracOre.worstPair?.u}+${diracOre.worstPair?.v} = ${diracOre.worstPair?.sum})`) : 'needs n ≥ 3'}.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {ham
                ? ham.found
                  ? `Hamilton cycle found: ${ham.cycle?.join(' → ')}.`
                  : ham.inconclusive
                    ? `Not settled — ${ham.hint}`
                    : `No Hamilton cycle. ${ham.hint}`
                : 'A Hamilton cycle needs at least three corners.'}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Havel–Hakimi on your own degree list {(metrics.degreeSequence.length ? [...metrics.degreeSequence].sort((a, b) => b - a).join(',') : '—')}:{' '}
              {havel.validInput ? (havel.graphical ? 'graphical, as drawn.' : 'not graphical — impossible.') : havel.reason}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
