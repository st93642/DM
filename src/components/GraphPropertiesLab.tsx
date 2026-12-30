import { TableScroll } from './TableScroll';
import React, { useMemo, useRef, useState } from 'react';
import { fig, FIG_MONO, labelSpot } from '../utils/figurePalette';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import {
  analyzePlaneEmbedding,
  computeGraphMetrics,
  GRAPH_SANDBOX_PRESETS,
  PLANE_PRESETS,
  runHavelHakimi,
  validateColoring,
  type PlanePresetId,
  type PlanePoint,
  type SandboxGraph,
  type SandboxGraphId,
} from '../utils/labAlgorithms';
import { HamiltonLab } from './HamiltonLab';
import { TorusLabBench } from './TorusLabBench';
import { GraphBuildLab } from './GraphBuildLab';
import { DigraphBench } from './DigraphBench';
import { SelectedName } from './SelectedName';

const COLOR_PALETTE = [
  { id: 0, name: 'C1 (Violet)', fill: fig.primaryMid, stroke: fig.primary, text: fig.ink },
  { id: 1, name: 'C2 (Teal)', fill: fig.tealMid, stroke: fig.teal, text: fig.ink },
  { id: 2, name: 'C3 (Amber)', fill: fig.amberMid, stroke: fig.amber, text: fig.ink },
  { id: 3, name: 'C4 (Pink)', fill: fig.pinkMid, stroke: fig.pink, text: fig.ink },
];

type MatrixTab = 'adj' | 'adj2' | 'inc' | 'dist';

const PLATE_W = 640;
const PLATE_H = 420;
const PLANE_MARGIN = 28;

const HH_PRESETS = [
  { label: 'Ticket 4: (4,3,3,2,2,2)', value: '4, 3, 3, 2, 2, 2' },
  { label: 'Non-Graphical: (5,5,3,2,2,1)', value: '5, 5, 3, 2, 2, 1' },
  { label: 'Cube Q₃: (3,3,3,3,3,3,3,3)', value: '3, 3, 3, 3, 3, 3, 3, 3' },
  { label: 'Odd Sum: (3,3,3,3,3,3,3)', value: '3, 3, 3, 3, 3, 3, 3' },
];

const FACE_FILLS = [fig.primaryMid, fig.tealMid, fig.amberMid, fig.pinkMid, fig.orangeMid, fig.redMid, fig.blueMid, fig.cyanMid];

const pairKey = (u: string, v: string) => (u < v ? `${u}|${v}` : `${v}|${u}`);

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const LOOP_R = 14;

const clampPlate = (p: PlanePoint): PlanePoint => ({
  x: Math.round(Math.min(PLATE_W - PLANE_MARGIN, Math.max(PLANE_MARGIN, p.x))),
  y: Math.round(Math.min(PLATE_H - PLANE_MARGIN, Math.max(PLANE_MARGIN, p.y))),
});

/** A bridge has one region on both sides, so its dual edge is a lollipop on that region's vertex. */
const loopShape = (from: PlanePoint, mid: PlanePoint) => {
  const dx = mid.x - from.x;
  const dy = mid.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return {
    cx: mid.x,
    cy: mid.y,
    x1: from.x,
    y1: from.y,
    x2: mid.x - (dx / len) * LOOP_R,
    y2: mid.y - (dy / len) * LOOP_R,
  };
};

export function GraphPropertiesLab({
  buildGraph,
  setBuildGraph,
  onOpenIn3d,
}: {
  /** The reader's own plate, kept by the labs page so it survives tab switches. */
  buildGraph: SandboxGraph;
  setBuildGraph: React.Dispatch<React.SetStateAction<SandboxGraph>>;
  /** Publishes the plate to the Three.js tab. */
  onOpenIn3d?: () => void;
}) {
  const [mode, setMode] = useState<'sandbox' | 'havel' | 'plane' | 'ham' | 'torus' | 'digraph' | 'build'>(
    'sandbox'
  );
  const [presetId, setPresetId] = useState<SandboxGraphId>('wheel5');
  const [interactionTool, setInteractionTool] = useState<'color' | 'bfs'>('color');
  const [activeColor, setActiveColor] = useState<number>(0);
  const [vertexColors, setVertexColors] = useState<Record<string, number>>({});
  const [bfsOrigin, setBfsOrigin] = useState<string>('h');
  const [matrixTab, setMatrixTab] = useState<MatrixTab>('dist');

  const [hhInput, setHhInput] = useState<string>('4, 3, 3, 2, 2, 2');

  const [planeId, setPlaneId] = useState<PlanePresetId>('wheel5');
  const [planeDrag, setPlaneDrag] = useState<Record<string, PlanePoint> | null>(null);
  const [showDual, setShowDual] = useState(true);
  const plateRef = useRef<SVGSVGElement | null>(null);
  const dragIdRef = useRef<string | null>(null);

  const preset = GRAPH_SANDBOX_PRESETS[presetId];
  const metrics = useMemo(
    () => computeGraphMetrics(preset.nodes, preset.edges),
    [preset]
  );

  const coloringCheck = useMemo(
    () => validateColoring(preset.nodes, preset.edges, vertexColors),
    [preset, vertexColors]
  );

  const effectiveBfsOrigin = preset.nodes.includes(bfsOrigin) ? bfsOrigin : preset.nodes[0];

  const handleSelectPreset = (nextId: SandboxGraphId) => {
    setPresetId(nextId);
    setVertexColors({});
    setBfsOrigin(GRAPH_SANDBOX_PRESETS[nextId].nodes[0]);
  };

  const handleVertexClick = (v: string) => {
    if (interactionTool === 'bfs') {
      setBfsOrigin(v);
      return;
    }
    setVertexColors((prev) => {
      if (prev[v] === activeColor) {
        const next = { ...prev };
        delete next[v];
        return next;
      }
      return { ...prev, [v]: activeColor };
    });
  };

  const handleAutoColor = () => {
    const sorted = [...preset.nodes].sort((a, b) => metrics.degrees[b] - metrics.degrees[a]);
    const assigned: Record<string, number> = {};
    for (const v of sorted) {
      const neighborColors = new Set<number>();
      for (const e of preset.edges) {
        if (e.u === v && assigned[e.v] !== undefined) neighborColors.add(assigned[e.v]);
        if (e.v === v && assigned[e.u] !== undefined) neighborColors.add(assigned[e.u]);
      }
      let c = 0;
      while (neighborColors.has(c)) c++;
      assigned[v] = c % COLOR_PALETTE.length;
    }
    setVertexColors(assigned);
  };

  const hhResult = useMemo(() => {
    const tokens = hhInput
      .split(/[\s,;()]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) {
      return runHavelHakimi([]);
    }
    const nums = tokens.map((t) => Number(t));
    if (nums.some((n) => Number.isNaN(n))) {
      return {
        validInput: false,
        graphical: false,
        reason: 'Enter comma- or space-separated non-negative integers (e.g., 4, 3, 3, 2, 2, 2).',
        steps: [],
      };
    }
    return runHavelHakimi(nums);
  }, [hhInput]);

  const planePreset = PLANE_PRESETS[planeId];
  const planeCoords = useMemo<Record<string, PlanePoint>>(
    () => (planeDrag ? { ...planePreset.coords, ...planeDrag } : planePreset.coords),
    [planePreset, planeDrag]
  );
  const plane = useMemo(
    () => analyzePlaneEmbedding(planePreset.nodes, planePreset.edges, planeCoords),
    [planePreset, planeCoords]
  );
  const dualPoints = useMemo(
    () => Object.fromEntries(plane.dualNodes.map((d) => [d.id, d.point])),
    [plane]
  );
  const crossedEdges = useMemo(() => {
    const set = new Set<string>();
    for (const c of plane.crossings) {
      set.add(pairKey(c.a[0], c.a[1]));
      set.add(pairKey(c.b[0], c.b[1]));
    }
    return set;
  }, [plane]);
  const faceDegSum = plane.degrees.reduce((a, b) => a + b, 0);
  const vertexDeg = useMemo(() => {
    const m: Record<string, number> = {};
    for (const n of planePreset.nodes) m[n] = 0;
    for (const e of planePreset.edges) {
      m[e.u] += 1;
      m[e.v] += 1;
    }
    return m;
  }, [planePreset]);

  const platePoint = (ev: React.PointerEvent): PlanePoint | null => {
    const el = plateRef.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return null;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(ctm.inverse());
    return clampPlate({ x: p.x, y: p.y });
  };

  const moveVertex = (id: string, point: PlanePoint) =>
    setPlaneDrag((prev) => ({ ...prev, [id]: point }));

  const nudgeVertex = (id: string, dx: number, dy: number) =>
    setPlaneDrag((prev) => ({
      ...prev,
      [id]: clampPlate({
        x: (prev?.[id] ?? planePreset.coords[id]).x + dx,
        y: (prev?.[id] ?? planePreset.coords[id]).y + dy,
      }),
    }));

  const handleSelectPlanePreset = (nextId: PlanePresetId) => {
    setPlaneId(nextId);
    setPlaneDrag(null);
  };

  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => setMode('sandbox')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'sandbox'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Graph Coloring, Metrics &amp; Matrices
          </button>
          <button
            type="button"
            onClick={() => setMode('havel')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'havel'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Havel–Hakimi Degree Tester
          </button>
          <button
            type="button"
            onClick={() => setMode('plane')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'plane'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Plane Map &amp; Dual Workbench
          </button>
          <button
            type="button"
            onClick={() => setMode('ham')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'ham'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Hamilton Walk &amp; Dirac–Ore
          </button>
          <button
            type="button"
            onClick={() => setMode('torus')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'torus'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Torus &amp; Genus Bench
          </button>
          <button
            type="button"
            onClick={() => setMode('digraph')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'digraph'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Digraphs, SCCs &amp; Topological Order
          </button>
          <button
            type="button"
            onClick={() => setMode('build')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'build'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Build Your Own Graph
          </button>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Tickets 1, 3, 4, 6 &amp; 12 · Live χ(G), e(v), rad(G), diam(G), A², B, Graphicality, v − e
          + r, Hamilton walks, the genus of a surface, d⁻/d⁺ with SCCs &amp; Kahn&apos;s order
          &amp; a plate you draw yourself
        </span>
      </div>

      {mode === 'sandbox' ? (
        <>
          <p className="info-box text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <b className="text-slate-900 dark:text-slate-100">What to do:</b> this is the colouring and
            metrics desk. Pick one of the six course graphs in <b>Select Course Graph</b> — the label
            prints the ticket it comes from, and switching wipes your paint and moves the distance
            origin to the first vertex. Two tools share the plate: <b>Paint Coloring</b> (default) and
            <b> Inspect d(u, v)</b>. In paint mode choose a brush <b>C1 (Violet) … C4 (Pink)</b> and click
            vertices; a second click on a painted vertex with the same brush erases it, and the reading
            at the right of the brush row either counts <b>edge conflicts</b> (drawn as red dashed
            edges) or confirms a <b>Valid k-coloring</b> and compares it with χ(G). <b>Welsh–Powell
            Auto-Color</b> drops a greedy colouring on the plate — an upper bound, not a proof that
            fewer colours are impossible — and <b>Clear</b> empties it. In <b>Inspect d(u, v)</b>{' '}
            clicking any vertex makes it the origin, every label under the plate becomes d(origin, v),
            and centre vertices keep their eccentricity in teal. Then read the four cards under the
            plate (|V| and |E| with ∑d(v) = 2|E|, rad ≤ diam ≤ 2·rad, Center and Periphery, Euler status
            with χ(G)) and switch the table below between <b>Distance d(u,v) &amp; e(v)</b> (★ marks a
            centre vertex), <b>Adjacency A</b>, <b>2-Step Walks A²</b> — the cell (u, v) counts u → v
            walks of length 2 and the diagonal reads d(u) — and <b>Incidence B</b>, which has one column
            per edge plus a <b>d(v)</b> audit column. The <b>Degree seq</b> printed beside those tabs is
            exactly what you paste into the <b>Havel–Hakimi Degree Tester</b> above.
          </p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 flex-1 basis-[16rem] sm:max-w-md">
              <label htmlFor="sandbox-graph" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select Course Graph ({preset.ticketRef})
              </label>
              <select
                id="sandbox-graph"
                value={presetId}
                onChange={(e) => handleSelectPreset(e.target.value as SandboxGraphId)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {(Object.keys(GRAPH_SANDBOX_PRESETS) as SandboxGraphId[]).map((gid) => (
                  <option key={gid} value={gid}>
                    {GRAPH_SANDBOX_PRESETS[gid].name}
                  </option>
                ))}
              </select>
                <SelectedName />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setInteractionTool('color')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    interactionTool === 'color'
                      ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  Paint Coloring
                </button>
                <button
                  type="button"
                  onClick={() => setInteractionTool('bfs')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    interactionTool === 'bfs'
                      ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  Inspect d(u, v)
                </button>
              </div>

              {interactionTool === 'color' && (
                <>
                  <button
                    type="button"
                    onClick={handleAutoColor}
                    className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    Welsh–Powell Auto-Color
                  </button>
                  <button
                    type="button"
                    onClick={() => setVertexColors({})}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear
                  </button>
                </>
              )}
            </div>
          </div>

          {interactionTool === 'color' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Brush Color:</span>
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveColor(c.id)}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold transition ${
                      activeColor === c.id
                        ? 'ring-2 ring-blue-600 ring-offset-1 dark:ring-blue-400 dark:ring-offset-slate-900'
                        : 'hover:brightness-95'
                    }`}
                    style={{ backgroundColor: c.fill, borderColor: c.stroke, color: c.text }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <div className="font-mono text-xs font-semibold">
                {coloringCheck.conflicts.length > 0 ? (
                  <span className="text-red-700 dark:text-red-400">
                    {coloringCheck.conflicts.length} edge conflict
                    {coloringCheck.conflicts.length > 1 ? 's' : ''}!
                  </span>
                ) : coloringCheck.isCompleteAndProper ? (
                  <span className="text-teal-700 dark:text-teal-400">
                    Valid {coloringCheck.colorsUsed}-coloring (χ(G) = {preset.chromaticNumber}
                    {coloringCheck.colorsUsed === preset.chromaticNumber ? ' — Optimal!' : ''})
                  </span>
                ) : (
                  <span className="text-slate-600 dark:text-slate-400">
                    Colored {coloringCheck.coloredCount}/{coloringCheck.totalNodes} · Click vertices
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Interactive SVG Canvas on crisp drafting plate */}
          <div className="fig-plate p-4">
            <svg viewBox="0 0 600 250" className="mx-auto max-w-full select-none">
              {preset.edges.map((e) => {
                const p1 = preset.coords[e.u];
                const p2 = preset.coords[e.v];
                const conflict =
                  interactionTool === 'color' &&
                  coloringCheck.conflicts.some(
                    (c) => (c.u === e.u && c.v === e.v) || (c.u === e.v && c.v === e.u)
                  );
                return (
                  <line
                    key={`${e.u}-${e.v}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={conflict ? fig.red : fig.muted}
                    strokeWidth={conflict ? 3.8 : 2.2}
                    strokeDasharray={conflict ? '6,3' : undefined}
                  />
                );
              })}

              {preset.nodes.map((v) => {
                const pt = preset.coords[v];
                const isCenter = metrics.center.includes(v);
                const cIdx = vertexColors[v];
                const pal = cIdx !== undefined ? COLOR_PALETTE[cIdx] : null;
                const isBfsOrigin = interactionTool === 'bfs' && effectiveBfsOrigin === v;
                const distFromOrigin = metrics.distances[effectiveBfsOrigin]?.[v] ?? 0;
                const note =
                  interactionTool === 'bfs'
                    ? `d(${effectiveBfsOrigin},${v})=${distFromOrigin}`
                    : `d=${metrics.degrees[v]}, e=${metrics.eccentricities[v]}`;
                const spot = labelSpot(v, preset.coords, preset.edges, 20, note.length * 7.2, { w: 600, h: 250 });

                const fill =
                  interactionTool === 'bfs'
                    ? isBfsOrigin
                      ? fig.primary
                      : isCenter
                        ? fig.tealSoft
                        : fig.surface
                    : pal
                      ? pal.fill
                      : fig.surface;

                const stroke =
                  interactionTool === 'bfs'
                    ? isBfsOrigin
                      ? fig.primary
                      : isCenter
                        ? fig.teal
                        : fig.muted
                    : pal
                      ? pal.stroke
                      : fig.muted;

                const textColor =
                  interactionTool === 'bfs'
                    ? isBfsOrigin
                      ? fig.onAccent
                      : fig.ink
                    : pal
                      ? pal.text
                      : fig.ink;

                return (
                  <g
                    key={v}
                    onClick={() => handleVertexClick(v)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Vertex ${v}`}
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        handleVertexClick(v);
                      }
                    }}
                  >
                    <circle cx={pt.x} cy={pt.y} r="20" fill={fill} stroke={stroke} strokeWidth="2.4" />
                    <text
                      x={pt.x}
                      y={pt.y + 4}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="700"
                      fontFamily={FIG_MONO}
                      fill={textColor}
                    >
                      {v}
                    </text>
                    <text
                      className="fig-halo"
                      x={spot.x}
                      y={spot.y}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fontFamily={FIG_MONO}
                      fill={isCenter ? fig.teal : fig.ink}
                    >
                      {note}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="mt-2 text-center text-xs text-slate-600 dark:text-slate-400">
              {interactionTool === 'bfs'
                ? 'Click any vertex to make it the distance origin — every label beside a node then reads d(origin, v). Pick “Paint Coloring” to go back to colouring.'
                : 'Choose a brush colour above, then click a vertex to paint it. Click a painted vertex with the same brush to erase it; a proper colouring needs no edge with two equally coloured ends.'}
            </p>
          </div>

          {/* Key Graph Invariants Summary */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                Order &amp; Size
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                |V| = {preset.nodes.length}, |E| = {preset.edges.length}
              </div>
              <div className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                ∑ d(v) = {metrics.handshakingSum} = 2|E| · δ={metrics.minDegree}, Δ={metrics.maxDegree}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                Radius &amp; Diameter
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-blue-800 dark:text-blue-300">
                rad(G) = {metrics.radius}, diam(G) = {metrics.diameter}
              </div>
              <div className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                rad ≤ diam ≤ 2·rad ({metrics.radius} ≤ {metrics.diameter} ≤ {metrics.radius * 2} ✓)
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                Center &amp; Periphery
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-teal-800 dark:text-teal-300">
                Center = &#123;{metrics.center.join(', ')}&#125;
              </div>
              <div className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                P(G) = &#123;{metrics.periphery.join(', ')}&#125;
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                Eulerian &amp; Chromatic
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                {metrics.eulerStatus === 'circuit'
                  ? 'Eulerian Circuit ✓'
                  : metrics.eulerStatus === 'trail'
                    ? 'Open Eulerian Trail'
                    : 'Non-Eulerian'}
              </div>
              <div className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                Odd vertices: {metrics.oddDegreeVertices.length} · χ(G) = {preset.chromaticNumber}
              </div>
            </div>
          </div>

          {/* Matrix & Distance Table Switcher */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-950">
                {(
                  [
                    { id: 'dist', label: 'Distance d(u,v) & e(v)' },
                    { id: 'adj', label: 'Adjacency A' },
                    { id: 'adj2', label: '2-Step Walks A²' },
                    { id: 'inc', label: 'Incidence B' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setMatrixTab(t.id)}
                    className={`rounded-md px-2.5 py-1 font-semibold transition ${
                      matrixTab === t.id
                        ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Degree seq: ({metrics.degreeSequence.join(', ')})
              </span>
            </div>

            <TableScroll matrix className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              {matrixTab === 'dist' && (
                <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
                  <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                    <tr>
                      <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">d(u,v)</th>
                      {preset.nodes.map((n) => (
                        <th key={n} className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">
                          {n}
                        </th>
                      ))}
                      <th className="border-b border-slate-200 bg-blue-50 px-2.5 py-2 text-blue-800 dark:border-slate-700 dark:bg-blue-950/70 dark:text-blue-300">
                        e(v)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
                    {preset.nodes.map((u) => {
                      const isCtr = metrics.center.includes(u);
                      return (
                        <tr key={u} className={isCtr ? 'bg-teal-50/40 dark:bg-teal-950/30' : ''}>
                          <td className="px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-100">{u}</td>
                          {preset.nodes.map((v) => (
                            <td key={v} className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300">
                              {metrics.distances[u][v]}
                            </td>
                          ))}
                          <td
                            className={`px-2.5 py-1.5 font-bold ${
                              isCtr
                                ? 'text-teal-700 dark:text-teal-300'
                                : 'text-blue-800 dark:text-blue-300'
                            }`}
                          >
                            {metrics.eccentricities[u]}
                            {isCtr ? ' ★' : ''}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {(matrixTab === 'adj' || matrixTab === 'adj2') && (
                <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
                  <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                    <tr>
                      <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">
                        {matrixTab === 'adj' ? 'A' : 'A²'}
                      </th>
                      {preset.nodes.map((n) => (
                        <th key={n} className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">
                          {n}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
                    {(matrixTab === 'adj' ? metrics.adjacencyMatrix : metrics.adjacencySquared).map(
                      (row, rIdx) => (
                        <tr key={preset.nodes[rIdx]}>
                          <td className="px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-100">
                            {preset.nodes[rIdx]}
                          </td>
                          {row.map((val, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-2.5 py-1.5 ${
                                val > 0
                                  ? 'font-bold text-blue-700 dark:text-blue-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {val}
                            </td>
                          ))}
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              )}

              {matrixTab === 'inc' && (
                <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
                  <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                    <tr>
                      <th className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">B</th>
                      {preset.edges.map((e, idx) => (
                        <th key={idx} className="border-b border-slate-200 px-2.5 py-2 dark:border-slate-700">
                          e{idx + 1} ({e.u}{e.v})
                        </th>
                      ))}
                      <th className="border-b border-slate-200 bg-blue-50 px-2.5 py-2 text-blue-800 dark:border-slate-700 dark:bg-blue-950/70 dark:text-blue-300">
                        d(v)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
                    {metrics.incidenceMatrix.map((row, rIdx) => (
                      <tr key={preset.nodes[rIdx]}>
                        <td className="px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-100">
                          {preset.nodes[rIdx]}
                        </td>
                        {row.map((val, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-2.5 py-1.5 ${
                              val > 0
                                ? 'font-bold text-blue-700 dark:text-blue-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {val}
                          </td>
                        ))}
                        <td className="px-2.5 py-1.5 font-bold text-blue-800 dark:text-blue-300">
                          {metrics.degrees[preset.nodes[rIdx]]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </TableScroll>
          </div>
        </>
      ) : mode === 'havel' ? (
        /* HAVEL-HAKIMI TESTER */
        <div className="space-y-4">
          <div>
            <label htmlFor="hh-seq" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Degree Sequence d = (d₁, d₂, …, d_n)
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <input
                id="hh-seq"
                type="text"
                value={hhInput}
                onChange={(e) => setHhInput(e.target.value)}
                placeholder="e.g., 4, 3, 3, 2, 2, 2"
                className="min-w-0 flex-1 basis-[200px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {HH_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setHhInput(p.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`flex items-start gap-2.5 rounded-lg border p-4 text-sm font-semibold ${
              hhResult.graphical
                ? 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200'
                : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
            }`}
          >
            {hhResult.graphical ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
            )}
            <span>{hhResult.reason}</span>
          </div>

          {hhResult.steps.length > 0 && (
            <TableScroll stack className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                  <tr>
                    <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Step</th>
                    <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Before</th>
                    <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Removed d₁</th>
                    <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">After (Sorted)</th>
                    <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {hhResult.steps.map((st) => (
                    <tr key={st.step}>
                      <td className="px-3 py-2">{st.step}</td>
                      <td className="px-3 py-2">({st.before.join(', ')})</td>
                      <td className="px-3 py-2 font-bold text-blue-700 dark:text-blue-400">{st.removed}</td>
                      <td className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">
                        ({st.after.join(', ')})
                      </td>
                      <td className="px-3 py-2 font-sans text-slate-700 dark:text-slate-300">{st.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
          )}
        </div>
      ) : mode === 'plane' ? (
        /* PLANE MAP & DUAL WORKBENCH */
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 flex-1 basis-[16rem] sm:max-w-md">
              <label htmlFor="plane-graph" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select Course Drawing ({planePreset.ticketRef})
              </label>
              <select
                id="plane-graph"
                value={planeId}
                onChange={(e) => handleSelectPlanePreset(e.target.value as PlanePresetId)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {(Object.keys(PLANE_PRESETS) as PlanePresetId[]).map((pid) => (
                  <option key={pid} value={pid}>
                    {PLANE_PRESETS[pid].name}
                  </option>
                ))}
              </select>
                <SelectedName />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowDual((prev) => !prev)}
                disabled={!plane.crossingFree}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  showDual && plane.crossingFree
                    ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {showDual ? 'Hide dual G*' : 'Show dual G*'}
              </button>
              <button
                type="button"
                onClick={() => setPlaneDrag(null)}
                disabled={!planeDrag}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset drawing
              </button>
            </div>
          </div>

          {!plane.crossingFree && (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              The “dual G*” toggle is greyed while the drawing still has crossings: a dual needs
              genuine regions, so drag a vertex until every × mark is gone. “Reset drawing” is greyed
              until you have dragged something, because the picture is still the lecture’s own.
            </p>
          )}

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { key: 'v', value: plane.v, label: 'vertices' },
              { key: 'e', value: plane.e, label: 'edges' },
              { key: 'r', value: plane.r, label: plane.crossingFree ? 'regions' : 'regions (undefined)' },
              { key: 'c', value: plane.components, label: 'components' },
            ].map((cell) => (
              <div
                key={cell.key}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950/60"
              >
                <div className="font-mono text-lg font-bold text-slate-900 dark:text-slate-100">
                  {cell.value}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">{cell.label}</div>
              </div>
            ))}
          </div>

          {plane.crossingFree ? (
            <div className="space-y-1.5 rounded-lg border border-teal-300 bg-teal-50 p-4 text-sm dark:border-teal-800 dark:bg-teal-950/50">
              <div className="font-mono font-semibold text-teal-900 dark:text-teal-200">
                v − e + r = {plane.v} − {plane.e} + {plane.r} = {plane.euler} &nbsp;vs&nbsp; 1 + c ={' '}
                {plane.eulerTarget}
                {plane.eulerOk ? (
                  <span className="ml-2 inline-flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                    Euler’s formula holds
                  </span>
                ) : (
                  <span className="ml-2 inline-flex items-center gap-1 text-amber-800 dark:text-amber-300">
                    <XCircle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                    mismatch — report this drawing
                  </span>
                )}
              </div>
              <div className="font-mono text-xs text-teal-800 dark:text-teal-300">
                Σ d(face) = {faceDegSum} = 2e {faceDegSum === 2 * plane.e ? '✓' : '✗'} · every border is
                counted once from each side, and a bridge is counted twice by the same region.
              </div>
              <div className="text-xs text-teal-900 dark:text-teal-200">
                Crossing-free drawing of a {plane.connected ? 'connected' : 'disconnected'} map:{' '}
                {plural(plane.faces.length, 'region', 'regions')} —{' '}
                {plane.faces
                  .map((f) => `${f.id}${f.outer ? ' (outer)' : ''}: ${f.degree}`)
                  .join(', ')}
                .
              </div>
            </div>
          ) : (
            <div className="space-y-1 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-800 dark:bg-amber-950/50">
              <div className="font-semibold text-amber-900 dark:text-amber-200">
                {plane.crossings.length} edge pair{plane.crossings.length === 1 ? '' : 's'} cross in this
                drawing, so it is not a plane map and regions are not defined yet.
              </div>
              <div className="text-xs text-amber-900 dark:text-amber-200">
                Drag a vertex onto an × mark to clear that pair. A crossing only proves that this{' '}
                <em>current drawing</em> is not a plane map.{' '}
                {planePreset.verdict ||
                  'To prove the graph planar, exhibit one crossing-free drawing; to prove it non-planar you need an argument about every drawing (Kuratowski, or an edge-count bound).'}
              </div>
            </div>
          )}

          <div className="fig-plate p-4">
            <svg
              ref={plateRef}
              viewBox={`0 0 ${PLATE_W} ${PLATE_H}`}
              className="mx-auto max-w-full touch-none select-none"
              onPointerMove={(ev) => {
                const id = dragIdRef.current;
                if (!id) return;
                ev.preventDefault();
                const p = platePoint(ev);
                if (p) moveVertex(id, p);
              }}
              onPointerUp={() => {
                dragIdRef.current = null;
              }}
              onPointerLeave={() => {
                dragIdRef.current = null;
              }}
            >
              {plane.crossingFree &&
                plane.faces.map((f, i) =>
                  f.outer ? null : (
                    <polygon
                      key={`region-${f.id}`}
                      points={f.points.map((p) => `${p.x},${p.y}`).join(' ')}
                      fill={FACE_FILLS[i % FACE_FILLS.length]}
                      fillOpacity="0.75"
                    />
                  )
                )}

              {planePreset.edges.map((e) => {
                const p1 = planeCoords[e.u];
                const p2 = planeCoords[e.v];
                const bad = crossedEdges.has(pairKey(e.u, e.v));
                return (
                  <line
                    key={`edge-${e.u}-${e.v}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={bad ? fig.red : fig.muted}
                    strokeWidth={bad ? 3.4 : 2.6}
                    strokeDasharray={bad ? '7,4' : undefined}
                    strokeLinecap="round"
                  />
                );
              })}

              {showDual &&
                plane.crossingFree &&
                plane.dualEdges.map((d, i) => {
                  const a = dualPoints[d.from];
                  const b = dualPoints[d.to];
                  if (!a || !b) return null;
                  if (d.kind === 'loop') {
                    const s = loopShape(a, d.mid);
                    return (
                      <g key={`dual-${i}`}>
                        <line
                          x1={s.x1}
                          y1={s.y1}
                          x2={s.x2}
                          y2={s.y2}
                          stroke={fig.amber}
                          strokeWidth="2"
                          strokeDasharray="5,3"
                        />
                        <circle
                          cx={s.cx}
                          cy={s.cy}
                          r={LOOP_R}
                          fill="none"
                          stroke={fig.amber}
                          strokeWidth="2"
                          strokeDasharray="5,3"
                        />
                      </g>
                    );
                  }
                  return (
                    <polyline
                      key={`dual-${i}`}
                      points={`${a.x},${a.y} ${d.mid.x},${d.mid.y} ${b.x},${b.y}`}
                      fill="none"
                      stroke={fig.amber}
                      strokeWidth="2"
                      strokeDasharray="5,3"
                      strokeLinejoin="round"
                    />
                  );
                })}

              {!showDual &&
                plane.crossingFree &&
                plane.faces.map((f) => {
                  const at = dualPoints[f.id];
                  if (!at) return null;
                  return (
                    <text
                      key={`rlabel-${f.id}`}
                      x={at.x}
                      y={at.y}
                      textAnchor="middle"
                      className="font-mono"
                      fontSize="14"
                      fontWeight="700"
                      fill={fig.ink}
                    >
                      {f.id} · {f.degree}
                    </text>
                  );
                })}

              {plane.crossings.map((c, i) => (
                <g key={`cross-${i}`}>
                  <circle
                    cx={c.at.x}
                    cy={c.at.y}
                    r="9"
                    fill={fig.redSoft}
                    stroke={fig.red}
                    strokeWidth="2"
                  />
                  <text
                    x={c.at.x}
                    y={c.at.y + 4}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="700"
                    fill={fig.red}
                  >
                    ×
                  </text>
                </g>
              ))}

              {showDual &&
                plane.crossingFree &&
                plane.dualNodes.map((d) => (
                  <g key={`dual-node-${d.id}`}>
                    <circle
                      cx={d.point.x}
                      cy={d.point.y}
                      r="13"
                      fill={d.outer ? fig.amberMid : fig.amberSoft}
                      stroke={fig.amber}
                      strokeWidth="2"
                    />
                    <text
                      x={d.point.x}
                      y={d.point.y + 4}
                      textAnchor="middle"
                      className="font-mono"
                      fontSize="12.5"
                      fontWeight="700"
                      fill={fig.amber}
                    >
                      {d.id}
                    </text>
                  </g>
                ))}

              {planePreset.nodes.map((v) => {
                const pt = planeCoords[v];
                const dragging = dragIdRef.current === v;
                const spot = labelSpot(v, planeCoords, planePreset.edges, 16, 30, { w: PLATE_W, h: PLATE_H });
                return (
                  <g
                    key={v}
                    role="button"
                    tabIndex={0}
                    aria-label={`Vertex ${v} — drag it, or use the arrow keys`}
                    className="cursor-grab focus:outline-none active:cursor-grabbing"
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      dragIdRef.current = v;
                      try {
                        ev.currentTarget.setPointerCapture?.(ev.pointerId);
                      } catch {
                        // Touch pointers are captured implicitly; nothing to do.
                      }
                    }}
                    onPointerUp={() => {
                      dragIdRef.current = null;
                    }}
                    onKeyDown={(ev) => {
                      const step = ev.shiftKey ? 24 : 8;
                      const moves: Record<string, [number, number]> = {
                        ArrowLeft: [-step, 0],
                        ArrowRight: [step, 0],
                        ArrowUp: [0, -step],
                        ArrowDown: [0, step],
                      };
                      const mv = moves[ev.key];
                      if (!mv) return;
                      ev.preventDefault();
                      nudgeVertex(v, mv[0], mv[1]);
                    }}
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="16"
                      fill={dragging ? fig.primaryMid : fig.surface}
                      stroke={dragging ? fig.primary : fig.ink}
                      strokeWidth="2.4"
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 4}
                      textAnchor="middle"
                      className="font-mono"
                      fontSize="14"
                      fontWeight="700"
                      fill={fig.ink}
                    >
                      {v}
                    </text>
                    <text
                      x={spot.x}
                      y={spot.y}
                      textAnchor="middle"
                      className="fig-halo font-mono"
                      fontSize="12"
                      fill={fig.muted}
                    >
                      d={vertexDeg[v]}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="mt-2 text-center text-xs text-slate-600 dark:text-slate-400">
              Drag any vertex (or focus it and use the arrow keys) to redraw the map — regions, r and
              the Euler check recompute on every move. Grey = the drawing you placed · filled regions
              = faces of this embedding · amber dashed = the geometric dual G* (one vertex per region,
              one edge per shared border, one loop per bridge)
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            {plane.crossingFree && (
              <TableScroll stack className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                    <tr>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Region</th>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                        Boundary walk (rotation system)
                      </th>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                        d(face)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {plane.faces.map((f) => (
                      <tr key={f.id}>
                        <td className="px-3 py-2 font-mono font-bold text-blue-800 dark:text-blue-300">
                          {f.id}
                          {f.outer ? ' ∞' : ''}
                        </td>
                        <td className="px-3 py-2 font-mono text-slate-700 dark:text-slate-300">
                          {[...f.boundary, f.boundary[0]].join(' → ')}
                        </td>
                        <td className="px-3 py-2 font-mono font-bold">{f.degree}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableScroll>
            )}

            <div className="space-y-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                <div className="mb-1 font-semibold text-slate-900 dark:text-slate-100">
                  Dual {planePreset.name.split('(')[0].trim()}
                </div>
                {plane.crossingFree ? (
                  <p>
                    G* has <b>{plane.dualNodes.length}</b>{' '}
                    {plane.dualNodes.length === 1 ? 'vertex' : 'vertices'} and{' '}
                    <b>{plane.dualEdges.length}</b>{' '}
                    {plane.dualEdges.length === 1 ? 'edge' : 'edges'}
                    {plane.loops > 0 ? (
                      <>
                        , of which <b>{plane.loops}</b>{' '}
                        {plane.loops === 1 ? 'is a loop' : 'are loops'} from bridges
                      </>
                    ) : null}
                    .{' '}
                    {plane.loops === 0 && plane.dualNodes.length === plane.v && plane.dualEdges.length === plane.e
                      ? 'Same counts as G, so this one is self-dual.'
                      : 'Swap v ↔ r: G* trades the vertex count of G for its region count.'}
                  </p>
                ) : (
                  <p>No dual yet — it is built from the regions, and this drawing has crossings.</p>
                )}
              </div>
              {planePreset.note && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                  {planePreset.note}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : mode === 'ham' ? (
        /* HAMILTON WALK & DIRAC–ORE BENCH */
        <HamiltonLab />
      ) : mode === 'torus' ? (
        /* TORUS (WRAP-AROUND) EMBEDDING BENCH */
        <TorusLabBench />
      ) : mode === 'digraph' ? (
        /* ARCS, TWO DEGREES, REACHABILITY, SCCs AND KAHN'S ORDER */
        <DigraphBench />
      ) : (
        /* BUILD-YOUR-OWN PLATE, WITH THE 3D HAND-OFF */
        <GraphBuildLab
          graph={buildGraph}
          setGraph={setBuildGraph}
          onOpenIn3d={onOpenIn3d}
        />
      )}
    </section>
  );
}
