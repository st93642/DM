import React, { useMemo, useRef, useState } from 'react';
import { RotateCcw, Shuffle } from 'lucide-react';
import {
  TORUS_PRESETS,
  analyzeTorusEmbedding,
  heawoodBound,
  type PlanePoint,
  type TorusPresetId,
} from '../utils/labAlgorithms';

const DONUT_X = 26;
const DONUT_Y = 26;
const VIEW_W = 532;
const VIEW_H = 412;

const DOT_HUES = ['#0ea5e9', '#f97316', '#a855f7', '#10b981', '#e11d48', '#6366f1'];

const toPlate = (p: PlanePoint): PlanePoint => ({ x: p.x + DONUT_X, y: p.y + DONUT_Y });

const wrapCoord = (v: number, span: number) => ((v % span) + span) % span;

const wrapIntoBox = (p: PlanePoint, box: { w: number; h: number }): PlanePoint => ({
  x: Math.round(wrapCoord(p.x, box.w)),
  y: Math.round(wrapCoord(p.y, box.h)),
});

export function TorusLabBench() {
  const [presetId, setPresetId] = useState<TorusPresetId>('k33');
  const [drag, setDrag] = useState<Record<string, PlanePoint> | null>(null);
  const plateRef = useRef<SVGSVGElement | null>(null);
  const dragIdRef = useRef<string | null>(null);

  const preset = TORUS_PRESETS[presetId];
  const coords = useMemo<Record<string, PlanePoint>>(
    () => (drag ? { ...preset.coords, ...drag } : preset.coords),
    [preset, drag]
  );
  const report = useMemo(
    () => analyzeTorusEmbedding(preset.nodes, preset.edges, coords, preset.box),
    [preset, coords]
  );
  const degSum = report.degrees.reduce((a, b) => a + b, 0);
  const degreeOf = useMemo(() => {
    const m: Record<string, number> = {};
    for (const n of preset.nodes) m[n] = 0;
    for (const e of preset.edges) {
      m[e.u] += 1;
      m[e.v] += 1;
    }
    return m;
  }, [preset]);
  const wrappedEdges = report.geodesics.filter((g) => g.pieces.length > 1);
  const kisses = report.crossings.filter((c) => c.kind === 'kiss').length;
  const lens = [...new Set(report.degrees)].sort((a, b) => a - b);

  const platePoint = (ev: React.PointerEvent): PlanePoint | null => {
    const el = plateRef.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return null;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(ctm.inverse());
    return wrapIntoBox({ x: p.x - DONUT_X, y: p.y - DONUT_Y }, preset.box);
  };

  const swapPreset = (next: TorusPresetId) => {
    setPresetId(next);
    setDrag(null);
  };

  const shuffle = () => {
    const next: Record<string, PlanePoint> = {};
    for (const n of preset.nodes) {
      const cur = coords[n];
      next[n] = wrapIntoBox(
        {
          x: cur.x + (Math.random() - 0.5) * 90,
          y: cur.y + (Math.random() - 0.5) * 90,
        },
        preset.box
      );
    }
    setDrag(next);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <label
            htmlFor="torus-preset"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Graph on the Wrap-Around Sheet ({preset.ticketRef})
          </label>
          <select
            id="torus-preset"
            value={presetId}
            onChange={(ev) => swapPreset(ev.target.value as TorusPresetId)}
            className="mt-1 w-full min-w-56 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {(Object.keys(TORUS_PRESETS) as TorusPresetId[]).map((id) => (
              <option key={id} value={id}>
                {TORUS_PRESETS[id].name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={shuffle}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Scatter corners
          </button>
          <button
            type="button"
            onClick={() => setDrag(null)}
            disabled={!drag}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              drag
                ? 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                : 'cursor-not-allowed border-slate-100 text-slate-400 dark:border-slate-800 dark:text-slate-600'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset layout
          </button>
        </div>
      </div>

      <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-950 dark:text-slate-400">
        <b className="text-slate-800 dark:text-slate-200">What to do:</b> drag any corner — when it
        leaves a wall it walks back in on the opposite wall, and an edge that reaches a wall keeps
        going straight on the far side. Same arrow heads mark the two walls that are one and the
        same line. Chase the red <span className="font-semibold text-rose-600">×</span> marks to
        zero and watch <b>v − e + r</b>: a flat sheet must give 2, a drawing that really covers a
        donut gives 0.{" "}
        <span>
          On a keyboard: tap a corner once, then nudge it with the arrow keys — hold Shift for a
          longer step.{" "}
        </span>
        {!drag && (
          <span>
            This layout is already crossing-free — press <b>Scatter corners</b> and rebuild it
            yourself.
          </span>
        )}
      </p>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <div className="overflow-x-auto">
          <svg
            ref={plateRef}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="w-full max-w-135 touch-none select-none rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
            role="img"
            aria-label="Torus wrap-around drawing plate"
            onPointerMove={(ev) => {
              const id = dragIdRef.current;
              if (!id) return;
              const at = platePoint(ev);
              if (at) setDrag((prev) => ({ ...prev, [id]: at }));
            }}
            onPointerUp={() => {
              dragIdRef.current = null;
            }}
            onPointerLeave={() => {
              dragIdRef.current = null;
            }}
          >
            <rect
              x={DONUT_X}
              y={DONUT_Y}
              width={preset.box.w}
              height={preset.box.h}
              className="fill-slate-50 dark:fill-slate-900"
              stroke="none"
            />
            <rect
              x={DONUT_X}
              y={DONUT_Y}
              width={preset.box.w}
              height={preset.box.h}
              fill="none"
              strokeWidth={2}
              strokeDasharray="9 6"
              className="stroke-indigo-400"
            />
            {[
              { x: DONUT_X - 13, y: DONUT_Y + preset.box.h / 2, label: 'a', rot: -90 },
              {
                x: DONUT_X + preset.box.w + 13,
                y: DONUT_Y + preset.box.h / 2,
                label: 'a⁻¹',
                rot: -90,
              },
              { x: DONUT_X + preset.box.w / 2, y: DONUT_Y - 11, label: 'b⁻¹', rot: 0 },
              {
                x: DONUT_X + preset.box.w / 2,
                y: DONUT_Y + preset.box.h + 17,
                label: 'b',
                rot: 0,
              },
            ].map((m) => (
              <text
                key={m.label}
                x={m.x}
                y={m.y}
                textAnchor="middle"
                fontSize={13}
                fontWeight={700}
                className="fill-indigo-500"
              >
                {m.label}
              </text>
            ))}
            {[
              { x1: DONUT_X, y1: DONUT_Y + preset.box.h - 30, x2: DONUT_X, y2: DONUT_Y + 30 },
              {
                x1: DONUT_X + preset.box.w,
                y1: DONUT_Y + preset.box.h - 30,
                x2: DONUT_X + preset.box.w,
                y2: DONUT_Y + 30,
              },
            ].map((a, i) => (
              <line
                key={`va${i}`}
                x1={a.x1}
                y1={a.y1}
                x2={a.x2}
                y2={a.y2}
                strokeWidth={2}
                markerEnd="url(#torus-arrow)"
                className="stroke-indigo-400"
              />
            ))}
            {[
              { x1: DONUT_X + 30, y1: DONUT_Y, x2: DONUT_X + preset.box.w - 30, y2: DONUT_Y },
              {
                x1: DONUT_X + 30,
                y1: DONUT_Y + preset.box.h,
                x2: DONUT_X + preset.box.w - 30,
                y2: DONUT_Y + preset.box.h,
              },
            ].map((a, i) => (
              <line
                key={`ha${i}`}
                x1={a.x1}
                y1={a.y1}
                x2={a.x2}
                y2={a.y2}
                strokeWidth={2}
                markerEnd="url(#torus-arrow)"
                className="stroke-indigo-400"
              />
            ))}
            <defs>
              <marker
                id="torus-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" className="fill-indigo-400" />
              </marker>
            </defs>

            {report.geodesics.map((g, i) =>
              g.pieces.map((piece, k) => (
                <line
                  key={`${g.u}-${g.v}-${k}`}
                  x1={toPlate(piece[0]).x}
                  y1={toPlate(piece[0]).y}
                  x2={toPlate(piece[1]).x}
                  y2={toPlate(piece[1]).y}
                  strokeWidth={2}
                  strokeLinecap="round"
                  className={report.crossings.length ? 'stroke-slate-400' : 'stroke-slate-500'}
                />
              ))
            )}
            {report.geodesics.flatMap((g, i) =>
              g.pieces.length > 1
                ? g.pieces.flatMap((piece, k) =>
                    piece
                      .filter((p) =>
                        Math.abs(p.x) < 0.5 ||
                        Math.abs(p.y) < 0.5 ||
                        Math.abs(p.x - preset.box.w) < 0.5 ||
                        Math.abs(p.y - preset.box.h) < 0.5
                      )
                      .map((p, m) => (
                        <circle
                          key={`dot-${g.u}-${g.v}-${k}-${m}`}
                          cx={toPlate(p).x}
                          cy={toPlate(p).y}
                          r={4}
                          fill={DOT_HUES[i % DOT_HUES.length]}
                        />
                      ))
                  )
                : []
            )}
            {report.crossings.map((c, i) => (
              <g key={`x${i}`}>
                {c.kind === 'cross' ? (
                  <>
                    <line
                      x1={toPlate(c.at).x - 7}
                      y1={toPlate(c.at).y - 7}
                      x2={toPlate(c.at).x + 7}
                      y2={toPlate(c.at).y + 7}
                      strokeWidth={3}
                      className="stroke-rose-500"
                    />
                    <line
                      x1={toPlate(c.at).x - 7}
                      y1={toPlate(c.at).y + 7}
                      x2={toPlate(c.at).x + 7}
                      y2={toPlate(c.at).y - 7}
                      strokeWidth={3}
                      className="stroke-rose-500"
                    />
                  </>
                ) : (
                  <circle
                    cx={toPlate(c.at).x}
                    cy={toPlate(c.at).y}
                    r={9}
                    fill="none"
                    strokeWidth={3}
                    className="stroke-rose-500"
                  />
                )}
              </g>
            ))}
            {preset.nodes.map((n) => {
              const p = toPlate(coords[n]);
              const dragging = dragIdRef.current === n;
              return (
                <g
                  key={n}
                  role="button"
                  tabIndex={0}
                  aria-label={`Corner ${n} — drag it, or use the arrow keys`}
                  className="cursor-grab focus:outline-none active:cursor-grabbing"
                  onPointerDown={(ev) => {
                    ev.preventDefault();
                    dragIdRef.current = n;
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
                    const cur = coords[n];
                    setDrag((prev) => ({
                      ...prev,
                      [n]: wrapIntoBox({ x: cur.x + mv[0], y: cur.y + mv[1] }, preset.box),
                    }));
                  }}
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={14}
                    strokeWidth={2.4}
                    className={dragging ? 'fill-blue-200 stroke-blue-700' : 'fill-white stroke-slate-700'}
                  />
                  <text
                    x={p.x}
                    y={p.y + 4}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={700}
                    className="fill-slate-900 font-mono"
                  >
                    {n}
                  </text>
                  <text
                    x={p.x}
                    y={p.y + 28}
                    textAnchor="middle"
                    fontSize={11}
                    className="fill-slate-500 font-mono"
                  >
                    d={degreeOf[n]}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="mt-1 text-2xs text-slate-500 dark:text-slate-400">
            The dashed frame is one sheet whose opposite walls are glued. Coloured dots pair the two
            ends of an edge that leaves the plate — same colour, same edge.{' '}
            <b>{wrappedEdges.length}</b> of {report.e} edges use a wall here.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
              Count off the donut
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              {[
                { k: 'vertices v', val: report.v },
                { k: 'edges e', k2: true, val: report.e },
                {
                  k: report.crossingFree ? 'regions r' : 'regions (undefined)',
                  val: report.crossingFree ? report.r : '—',
                },
                { k: 'crossings', val: report.crossings.length },
              ].map((row) => (
                <div key={row.k} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-950">
                  <div className="text-2xs text-slate-500 dark:text-slate-400">{row.k}</div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {row.val}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1.5 text-xs font-semibold">
              {report.crossingFree ? (
                <>
                  <div
                    className={`rounded-lg px-3 py-2 ${
                      report.torusOk
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                    }`}
                  >
                    v − e + r = {report.v} − {report.e} + {report.r} = {report.euler} →{' '}
                    {report.torusOk
                      ? 'genus 1: this drawing really covers a torus, so one handle is exactly what the flat sheet was missing.'
                      : report.sheetOk
                        ? 'the sphere value — the outside region wraps around the whole donut, so this graph never needed the handle.'
                        : `genus ${(2 - report.euler) / 2}: the regions need more than one handle.`}
                  </div>
                  <div className="px-1 text-2xs font-medium text-slate-500 dark:text-slate-400">
                    Σ d(region) = {degSum} = 2e {degSum === 2 * report.e ? '✓' : '✗'} · region sizes{' '}
                    {lens.map((l) => `${l}-gon`).join(', ')} · each border is shared by two regions.
                  </div>
                </>
              ) : (
                <div className="rounded-lg bg-rose-50 px-3 py-2 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                  {report.crossings.filter((c) => c.kind === 'cross').length} wall-aware crossing
                  {report.crossings.filter((c) => c.kind === 'cross').length === 1 ? '' : 's'}
                  {kisses > 0 &&
                    ` plus ${kisses} corner${kisses === 1 ? '' : 's'} sitting on an edge it does not end`}
                  : two strokes still use the same patch of donut, so the regions are not defined
                  yet. Drag a corner through a wall — that is usually the cheapest fix.
                </div>
              )}
              <div className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                On a flat sheet: {preset.sheetBound}.
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
              Region walks
            </div>
            {report.crossingFree ? (
              <ol className="mt-2 max-h-56 space-y-1 overflow-y-auto text-2xs">
                {report.faces.map((f) => (
                  <li key={f.id} className="flex items-start gap-2">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{f.id}</span>
                    <span className="flex-1 text-slate-600 dark:text-slate-300">
                      {f.boundary.join(' → ')} → {f.boundary[0]}
                    </span>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      d={f.degree}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-2xs text-slate-500 dark:text-slate-400">
                Regions appear once the drawing has no crossings.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
              How many complete graphs fit?
            </div>
            <table className="mt-2 w-full text-2xs">
              <thead>
                <tr className="text-left text-slate-500 dark:text-slate-400">
                  <th className="py-1 font-semibold">surface</th>
                  <th className="py-1 font-semibold">χ = 2 − 2g</th>
                  <th className="py-1 font-semibold">biggest Kₙ</th>
                </tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-200">
                {[0, 1, 2].map((g) => (
                  <tr key={g} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-1">
                      {g === 0 ? 'flat sheet' : g === 1 ? 'one handle' : 'two handles'}
                    </td>
                    <td className="py-1">{2 - 2 * g}</td>
                    <td className="py-1 font-bold">K{heawoodBound(g)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-2xs text-slate-500 dark:text-slate-400">
              Heawood’s bound ⌊(7 + √(1 + 48g)) / 2⌋. The donut row is the K₇ preset above: 7 − 21 +
              14 = 0, fourteen triangles, no crossings.
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
        {preset.note}
      </p>
    </div>
  );
}
