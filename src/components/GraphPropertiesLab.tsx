import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import {
  computeGraphMetrics,
  GRAPH_SANDBOX_PRESETS,
  runHavelHakimi,
  validateColoring,
  type SandboxGraphId,
} from '../utils/labAlgorithms';

const COLOR_PALETTE = [
  { id: 0, name: 'C1 (Blue)', fill: '#dbeafe', stroke: '#1d4ed8', text: '#1e3a8a' },
  { id: 1, name: 'C2 (Teal)', fill: '#ccfbf1', stroke: '#0f766e', text: '#134e4a' },
  { id: 2, name: 'C3 (Amber)', fill: '#fef3c7', stroke: '#b45309', text: '#78350f' },
  { id: 3, name: 'C4 (Rose)', fill: '#ffe4e6', stroke: '#be123c', text: '#881337' },
] as const;

const HH_PRESETS = [
  { label: 'Ticket 4: (4,3,3,2,2,2)', value: '4, 3, 3, 2, 2, 2' },
  { label: 'Non-Graphical: (5,5,3,2,2,1)', value: '5, 5, 3, 2, 2, 1' },
  { label: 'Cube Q₃: (3,3,3,3,3,3,3,3)', value: '3, 3, 3, 3, 3, 3, 3, 3' },
  { label: 'Odd Sum: (3,3,3,3,3,3,3)', value: '3, 3, 3, 3, 3, 3, 3' },
];

type MatrixTab = 'adj' | 'adj2' | 'inc' | 'dist';

export function GraphPropertiesLab() {
  const [mode, setMode] = useState<'sandbox' | 'havel'>('sandbox');
  const [presetId, setPresetId] = useState<SandboxGraphId>('wheel5');
  const [interactionTool, setInteractionTool] = useState<'color' | 'bfs'>('color');
  const [activeColor, setActiveColor] = useState<number>(0);
  const [vertexColors, setVertexColors] = useState<Record<string, number>>({});
  const [bfsOrigin, setBfsOrigin] = useState<string>('h');
  const [matrixTab, setMatrixTab] = useState<MatrixTab>('dist');

  // Havel-Hakimi state
  const [hhInput, setHhInput] = useState<string>('4, 3, 3, 2, 2, 2');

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
    // Exact greedy Welsh-Powell coloring ordered by descending degree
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

  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode('sandbox')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'sandbox'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Graph Coloring, Metrics &amp; Matrices
          </button>
          <button
            type="button"
            onClick={() => setMode('havel')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'havel'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Havel–Hakimi Degree Tester
          </button>
        </div>
        <span className="text-xs text-slate-500">
          Tickets 1, 3, 4, 6 &amp; 12 · Live χ(G), e(v), rad(G), diam(G), A², B &amp; Graphicality
        </span>
      </div>

      {mode === 'sandbox' ? (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 flex-1 sm:max-w-md">
              <label htmlFor="sandbox-graph" className="block text-xs font-semibold text-slate-700">
                Select Course Graph ({preset.ticketRef})
              </label>
              <select
                id="sandbox-graph"
                value={presetId}
                onChange={(e) => handleSelectPreset(e.target.value as SandboxGraphId)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {(Object.keys(GRAPH_SANDBOX_PRESETS) as SandboxGraphId[]).map((gid) => (
                  <option key={gid} value={gid}>
                    {GRAPH_SANDBOX_PRESETS[gid].name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setInteractionTool('color')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    interactionTool === 'color'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Paint Coloring
                </button>
                <button
                  type="button"
                  onClick={() => setInteractionTool('bfs')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    interactionTool === 'bfs'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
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
                    className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Welsh–Powell Auto-Color
                  </button>
                  <button
                    type="button"
                    onClick={() => setVertexColors({})}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear
                  </button>
                </>
              )}
            </div>
          </div>

          {interactionTool === 'color' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Brush Color:</span>
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveColor(c.id)}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold transition ${
                      activeColor === c.id
                        ? 'ring-2 ring-blue-600 ring-offset-1'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.fill, borderColor: c.stroke, color: c.text }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <div className="font-mono text-xs font-semibold">
                {coloringCheck.conflicts.length > 0 ? (
                  <span className="text-red-700">
                    {coloringCheck.conflicts.length} edge conflict
                    {coloringCheck.conflicts.length > 1 ? 's' : ''}!
                  </span>
                ) : coloringCheck.isCompleteAndProper ? (
                  <span className="text-teal-700">
                    Valid {coloringCheck.colorsUsed}-coloring (χ(G) = {preset.chromaticNumber}
                    {coloringCheck.colorsUsed === preset.chromaticNumber ? ' — Optimal!' : ''})
                  </span>
                ) : (
                  <span className="text-slate-600">
                    Colored {coloringCheck.coloredCount}/{coloringCheck.totalNodes} · Click vertices
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Interactive SVG Canvas */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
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
                    stroke={conflict ? '#dc2626' : '#64748b'}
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

                const fill =
                  interactionTool === 'bfs'
                    ? isBfsOrigin
                      ? '#1d4ed8'
                      : isCenter
                        ? '#ecfdf5'
                        : '#ffffff'
                    : pal
                      ? pal.fill
                      : '#ffffff';

                const stroke =
                  interactionTool === 'bfs'
                    ? isBfsOrigin
                      ? '#1e3a8a'
                      : isCenter
                        ? '#059669'
                        : '#475569'
                    : pal
                      ? pal.stroke
                      : '#475569';

                const textColor =
                  interactionTool === 'bfs'
                    ? isBfsOrigin
                      ? '#ffffff'
                      : '#0f172a'
                    : pal
                      ? pal.text
                      : '#0f172a';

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
                      fontSize="12.5"
                      fontWeight="700"
                      fontFamily="ui-monospace, monospace"
                      fill={textColor}
                    >
                      {v}
                    </text>
                    <text
                      x={pt.x}
                      y={pt.y + 33}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="ui-monospace, monospace"
                      fill={isCenter ? '#059669' : '#475569'}
                    >
                      {interactionTool === 'bfs'
                        ? `d(${effectiveBfsOrigin},${v})=${distFromOrigin}`
                        : `d=${metrics.degrees[v]}, e=${metrics.eccentricities[v]}`}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Key Graph Invariants Summary */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Order &amp; Size</div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-900">
                |V| = {preset.nodes.length}, |E| = {preset.edges.length}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-600">
                ∑ d(v) = {metrics.handshakingSum} = 2|E| · δ={metrics.minDegree}, Δ={metrics.maxDegree}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">
                Radius &amp; Diameter
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-blue-800">
                rad(G) = {metrics.radius}, diam(G) = {metrics.diameter}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-600">
                rad ≤ diam ≤ 2·rad ({metrics.radius} ≤ {metrics.diameter} ≤ {metrics.radius * 2} ✓)
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">
                Center &amp; Periphery
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-teal-800">
                Center = &#123;{metrics.center.join(', ')}&#125;
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-600">
                P(G) = &#123;{metrics.periphery.join(', ')}&#125;
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">
                Eulerian &amp; Chromatic
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-900">
                {metrics.eulerStatus === 'circuit'
                  ? 'Eulerian Circuit ✓'
                  : metrics.eulerStatus === 'trail'
                    ? 'Open Eulerian Trail'
                    : 'Non-Eulerian'}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-600">
                Odd vertices: {metrics.oddDegreeVertices.length} · χ(G) = {preset.chromaticNumber}
              </div>
            </div>
          </div>

          {/* Matrix & Distance Table Switcher */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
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
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-slate-500">
                Degree seq: ({metrics.degreeSequence.join(', ')})
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              {matrixTab === 'dist' && (
                <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
                  <thead className="bg-slate-100 text-slate-900">
                    <tr>
                      <th className="border-b border-slate-200 px-2.5 py-2">d(u,v)</th>
                      {preset.nodes.map((n) => (
                        <th key={n} className="border-b border-slate-200 px-2.5 py-2">
                          {n}
                        </th>
                      ))}
                      <th className="border-b border-slate-200 bg-blue-50 px-2.5 py-2 text-blue-800">
                        e(v)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {preset.nodes.map((u) => {
                      const isCtr = metrics.center.includes(u);
                      return (
                        <tr key={u} className={isCtr ? 'bg-teal-50/40' : ''}>
                          <td className="px-2.5 py-1.5 font-bold text-slate-800">{u}</td>
                          {preset.nodes.map((v) => (
                            <td key={v} className="px-2.5 py-1.5 text-slate-700">
                              {metrics.distances[u][v]}
                            </td>
                          ))}
                          <td
                            className={`px-2.5 py-1.5 font-bold ${
                              isCtr ? 'text-teal-700' : 'text-blue-800'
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
                  <thead className="bg-slate-100 text-slate-900">
                    <tr>
                      <th className="border-b border-slate-200 px-2.5 py-2">
                        {matrixTab === 'adj' ? 'A' : 'A²'}
                      </th>
                      {preset.nodes.map((n) => (
                        <th key={n} className="border-b border-slate-200 px-2.5 py-2">
                          {n}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {(matrixTab === 'adj' ? metrics.adjacencyMatrix : metrics.adjacencySquared).map(
                      (row, rIdx) => (
                        <tr key={preset.nodes[rIdx]}>
                          <td className="px-2.5 py-1.5 font-bold text-slate-800">
                            {preset.nodes[rIdx]}
                          </td>
                          {row.map((val, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-2.5 py-1.5 ${
                                val > 0 ? 'font-bold text-blue-700' : 'text-slate-400'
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
                  <thead className="bg-slate-100 text-slate-900">
                    <tr>
                      <th className="border-b border-slate-200 px-2.5 py-2">B</th>
                      {preset.edges.map((e, idx) => (
                        <th key={idx} className="border-b border-slate-200 px-2 py-2">
                          e{idx + 1} ({e.u}{e.v})
                        </th>
                      ))}
                      <th className="border-b border-slate-200 bg-blue-50 px-2.5 py-2 text-blue-800">
                        d(v)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {metrics.incidenceMatrix.map((row, rIdx) => (
                      <tr key={preset.nodes[rIdx]}>
                        <td className="px-2.5 py-1.5 font-bold text-slate-800">
                          {preset.nodes[rIdx]}
                        </td>
                        {row.map((val, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-2 py-1.5 ${
                              val > 0 ? 'font-bold text-blue-700' : 'text-slate-400'
                            }`}
                          >
                            {val}
                          </td>
                        ))}
                        <td className="px-2.5 py-1.5 font-bold text-blue-800">
                          {metrics.degrees[preset.nodes[rIdx]]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      ) : (
        /* HAVEL-HAKIMI TESTER */
        <div className="space-y-4">
          <div>
            <label htmlFor="hh-seq" className="block text-xs font-semibold text-slate-700">
              Degree Sequence d = (d₁, d₂, …, d_n)
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <input
                id="hh-seq"
                type="text"
                value={hhInput}
                onChange={(e) => setHhInput(e.target.value)}
                placeholder="e.g., 4, 3, 3, 2, 2, 2"
                className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {HH_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setHhInput(p.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-700 hover:bg-slate-50"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`flex items-start gap-2.5 rounded-lg border p-4 text-sm font-semibold ${
              hhResult.graphical
                ? 'border-teal-300 bg-teal-50 text-teal-900'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {hhResult.graphical ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            )}
            <span>{hhResult.reason}</span>
          </div>

          {hhResult.steps.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                <thead className="bg-slate-100 text-slate-800">
                  <tr>
                    <th className="border-b border-slate-200 px-3 py-2">Step</th>
                    <th className="border-b border-slate-200 px-3 py-2">Before</th>
                    <th className="border-b border-slate-200 px-3 py-2">Removed d₁</th>
                    <th className="border-b border-slate-200 px-3 py-2">After (Sorted)</th>
                    <th className="border-b border-slate-200 px-3 py-2">Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {hhResult.steps.map((st) => (
                    <tr key={st.step}>
                      <td className="px-3 py-2">{st.step}</td>
                      <td className="px-3 py-2">({st.before.join(', ')})</td>
                      <td className="px-3 py-2 font-bold text-blue-700">{st.removed}</td>
                      <td className="px-3 py-2 font-bold text-slate-900">
                        ({st.after.join(', ')})
                      </td>
                      <td className="px-3 py-2 font-sans text-slate-700">{st.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
