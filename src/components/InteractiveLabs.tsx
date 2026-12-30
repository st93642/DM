import { TableScroll } from './TableScroll';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { fig, labelSpot } from '../utils/figurePalette';
import {
  Binary,
  Box,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GitBranch,
  Network,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Waypoints,
} from 'lucide-react';
import type { LabId } from '../data/types';
import { BooleanPostLab } from './BooleanPostLab';
import { GraphPropertiesLab } from './GraphPropertiesLab';
import { LogicGateLab } from './LogicGateLab';
import { MaxFlowLab } from './MaxFlowLab';
import { MealyMooreBench } from './MealyMooreBench';
import { NfaLab } from './NfaLab';
import {
  DIJKSTRA_PRESETS,
  DFA_SPECS,
  MST_COORDS,
  MST_EDGES,
  MST_NODES,
  checkDfaAgainstLanguage,
  minimizeDfa,
  runDfaSpec,
  runDijkstra,
  runMealy,
  runMst,
  runTuringMachine,
  type DfaId,
  type DfaSpec,
  type DijkstraPresetId,
  type MealyId,
  type TMProgramId,
} from '../utils/mathEngine';
import { SelectedName } from './SelectedName';
import {
  SPATIAL_GRAPH_MODELS,
  buildSpatialSandboxModel,
  emptySandboxGraph,
  type SandboxGraph,
} from '../utils/labAlgorithms';

// three.js is the heaviest dependency in the app; only the 3D tab needs it.
const SpatialGraph3DLab = React.lazy(() =>
  import('./SpatialGraph3DLab').then((m) => ({ default: m.SpatialGraph3DLab }))
);

interface InteractiveLabsProps {
  initialLab?: LabId;
  isDark?: boolean;
}

const TM_DEFAULTS: Record<TMProgramId, { sample: string; presets: string[]; format: string }> = {
  increment: {
    sample: '1011',
    presets: ['1011', '111'],
    format: '0 and 1 only, 1–12 bits. The blank tape cell is B.',
  },
  prepend0: {
    sample: '101',
    presets: ['101', '0110'],
    format: '0 and 1 only, 1–12 bits. The blank tape cell is B.',
  },
  wordCopy: {
    sample: 'aa',
    presets: ['aa', 'aaa'],
    format: 'the letter a only, 1–5 of them. The blank tape cell is B.',
  },
  unaryAdd: {
    sample: '110111',
    presets: ['110111', '1011'],
    format: 'write 1ˣ01ʸ — ones, a single 0, ones (max 8 per side). The blank cell is B.',
  },
  unaryStar: {
    sample: '11*111',
    presets: ['11*111', '1*111'],
    format: 'write 1ⁿ*1ᵐ — ones, one star, ones (max 8 per side). The blank cell is B.',
  },
  parity: {
    sample: '1010',
    presets: ['1010', '111'],
    format: '0 and 1 only, up to 14 bits; an empty tape is allowed. The blank cell is B.',
  },
};

const DFA_DEFAULTS: Record<DfaId, { sample: string; presets: string[] }> = {
  ends01: { sample: '1001', presets: ['1001', '0110'] },
  allOnes: { sample: '1111', presets: ['1111', '101', ''] },
  contains00: { sample: '10011', presets: ['10011', '10101'] },
  noBB: { sample: 'abca', presets: ['abca', 'abba'] },
  div3: { sample: '110', presets: ['110', '101'] },
  identifier: { sample: 'x42', presets: ['x42', '9var'] },
};

const MEALY_DEFAULTS: Record<MealyId, { sample: string; presets: string[]; format: string }> = {
  threeOnes: {
    sample: '10111',
    presets: ['10111', '11110'],
    format: '0 and 1 only, 1–24 digits — the stream is fed in from the left.',
  },
  unitDelay: {
    sample: '1101',
    presets: ['1101', '1111'],
    format: '0 and 1 only, 1–24 digits — the output is the input delayed by one clock.',
  },
  binaryAdder: {
    sample: '110101 + 010110',
    presets: ['110101 + 010110', '01100 + 10011'],
    format: 'two binary numbers with “ + ” between them, least significant bit first.',
  },
};

const describeEditedDfa: DfaSpec['describe'] = (input, accepted, finalState) =>
  accepted
    ? `ACCEPTED: "${input || 'λ'}" ended in ${finalState} ∈ F of your table.`
    : `REJECTED: "${input || 'λ'}" ended in ${finalState} ∉ F of your table.`;

  /** What the button on a ticket says when it sends you to that lab. */
export const LAB_BUTTON: Record<LabId, string> = {
  spatial3d: 'Open 3D Graph Lab',
  boolean: 'Open Boolean / Post Lab',
  graphProps: 'Open Graph Metrics Lab',
  tm: 'Open Turing Machine Lab',
  dfa: 'Open DFA & Mealy Lab',
  circuit: 'Open Logic Gates Lab',
  dijkstra: 'Open Dijkstra / Flow Lab',
};

export function InteractiveLabs({ initialLab = 'spatial3d', isDark = false }: InteractiveLabsProps) {
  const [activeLab, setActiveLab] = useState<LabId>(initialLab);

  // The build plate lives here so switching tabs keeps the reader's graph; the solid is
  // assembled only while the 3D tab is open, so a plate edit is always what they see next.
  const [sandboxGraph, setSandboxGraph] = useState<SandboxGraph>(emptySandboxGraph);
  const [sandboxPublished, setSandboxPublished] = useState<boolean>(false);
  const sandbox3d = useMemo(
    () =>
      sandboxPublished && activeLab === 'spatial3d' && sandboxGraph.nodes.length > 0
        ? buildSpatialSandboxModel(sandboxGraph)
        : null,
    [sandboxPublished, activeLab, sandboxGraph]
  );

  useEffect(() => {
    setActiveLab(initialLab);
  }, [initialLab]);

  // --- Lab 1: Turing Machine Simulator ---
  const [tmProgram, setTmProgram] = useState<TMProgramId>('increment');
  const [tmInput, setTmInput] = useState<string>('1011');
  const [tmStepIdx, setTmStepIdx] = useState<number>(0);
  const [tmPlaying, setTmPlaying] = useState<boolean>(false);

  const tmResult = useMemo(() => runTuringMachine(tmProgram, tmInput), [tmProgram, tmInput]);
  const clampedTmStep = Math.min(tmStepIdx, Math.max(0, tmResult.steps.length - 1));
  const currentTmSnapshot = tmResult.steps[clampedTmStep];

  useEffect(() => {
    setTmStepIdx(0);
    setTmPlaying(false);
  }, [tmProgram, tmInput]);

  useEffect(() => {
    if (!tmPlaying || !tmResult.valid) return;
    if (clampedTmStep >= tmResult.steps.length - 1) {
      setTmPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setTmStepIdx((prev) => Math.min(prev + 1, tmResult.steps.length - 1));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [tmPlaying, clampedTmStep, tmResult.steps.length, tmResult.valid]);

  // --- Lab 2: Automata Lab (DFA & Mealy FSM) ---
  const [automataMode, setAutomataMode] = useState<'dfa' | 'mealy' | 'nfa'>('dfa');
  const [dfaId, setDfaId] = useState<DfaId>('ends01');
  const [dfaInput, setDfaInput] = useState<string>('1001');
  const [dfaDelta, setDfaDelta] = useState<Record<string, Record<string, string>> | null>(null);
  const dfaBase = DFA_SPECS[dfaId];
  const dfaSpec = useMemo<DfaSpec>(
    () => (dfaDelta ? { ...dfaBase, delta: dfaDelta, describe: describeEditedDfa } : dfaBase),
    [dfaBase, dfaDelta]
  );
  const dfaResult = useMemo(() => runDfaSpec(dfaSpec, dfaInput), [dfaSpec, dfaInput]);
  const dfaConformance = useMemo(() => checkDfaAgainstLanguage(dfaSpec, 5), [dfaSpec]);
  const dfaMinimization = useMemo(() => minimizeDfa(dfaSpec), [dfaSpec]);
  const setDfaCell = (state: string, key: string, target: string) =>
    setDfaDelta((prev) => {
      const base = prev ?? dfaBase.delta;
      return { ...base, [state]: { ...base[state], [key]: target } };
    });

  const [mealyId, setMealyId] = useState<MealyId>('threeOnes');
  const [mealyInput, setMealyInput] = useState<string>('10111');
  const mealyResult = useMemo(() => runMealy(mealyId, mealyInput), [mealyId, mealyInput]);

  // --- Lab 4: Graph Algorithms (Dijkstra 5 Presets + MST Kruskal/Reverse-Delete) ---
  const [graphLabMode, setGraphLabMode] = useState<'dijkstra' | 'mst' | 'flow'>('dijkstra');
  const [dijkstraPresetId, setDijkstraPresetId] = useState<DijkstraPresetId>('compendium');
  const [dijkstraSource, setDijkstraSource] = useState<string>('A');
  const [dijkstraStepIdx, setDijkstraStepIdx] = useState<number>(0);

  const activePreset = DIJKSTRA_PRESETS[dijkstraPresetId];
  const dijkstraRun = useMemo(
    () => runDijkstra(dijkstraSource, dijkstraPresetId),
    [dijkstraSource, dijkstraPresetId]
  );
  const activeDijkstraStep =
    dijkstraRun.steps[Math.min(dijkstraStepIdx, Math.max(0, dijkstraRun.steps.length - 1))];

  useEffect(() => {
    setDijkstraStepIdx(0);
  }, [dijkstraSource, dijkstraPresetId]);

  const [mstAlgo, setMstAlgo] = useState<'kruskal' | 'reverseDelete'>('kruskal');
  const [mstStepIdx, setMstStepIdx] = useState<number>(0);
  const mstRun = useMemo(() => runMst(mstAlgo), [mstAlgo]);
  const activeMstStep = mstRun.steps[Math.min(mstStepIdx, Math.max(0, mstRun.steps.length - 1))];

  useEffect(() => {
    setMstStepIdx(0);
  }, [mstAlgo]);

const tabs: Array<{ id: LabId; label: string; subtitle: string; icon: React.ReactNode }> = [
    {
      id: 'spatial3d',
      label: '3D Polyhedra & Graphs',
      subtitle: `Three.js · ${Object.keys(SPATIAL_GRAPH_MODELS).length} Models + Yours · Duals & Circuits`,
      icon: <Box className="h-4 w-4" />,
    },
    {
      id: 'boolean',
      label: 'Boolean, Sets & Logic',
      subtitle: 'ANF · Post · K-Map · Sets · ∀/∃',
      icon: <Binary className="h-4 w-4" />,
    },
    {
      id: 'graphProps',
      label: 'Graphs, Digraphs & Maps',
      subtitle: 'Metrics · Plane/Torus · Hamilton',
      icon: <Network className="h-4 w-4" />,
    },
    {
      id: 'tm',
      label: 'Turing Machine Tape',
      subtitle: 'Tickets 5, 10 & 11',
      icon: <Cpu className="h-4 w-4" />,
    },
    {
      id: 'dfa',
      label: 'Automata & Regex Lab',
      subtitle: 'DFA · NFA · Mealy ↔ Moore',
      icon: <GitBranch className="h-4 w-4" />,
    },
    {
      id: 'circuit',
      label: 'Logic Gates & Circuits',
      subtitle: '7 Gates · 8 Circuits · Builder',
      icon: <Sliders className="h-4 w-4" />,
    },
    {
      id: 'dijkstra',
      label: 'Dijkstra, MST & Max-Flow',
      subtitle: '5 Graphs · Kruskal · Edmonds–Karp',
      icon: <Waypoints className="h-4 w-4" />,
    },
  ];

  return (
    <div className="labs mx-auto max-w-5xl space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-xs font-semibold tracking-wide text-blue-700 uppercase dark:text-blue-400">
          Offline Practice Tools
        </div>
        <h1 className="mt-1 font-serif text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-50">
          Interactive Practice Labs
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Explore {Object.keys(SPATIAL_GRAPH_MODELS).length} interactive 3D models (polyhedral faces,
          Dual G*, Eulerian circuits, Hamiltonian
          paths, Petersen Graph, a tesseract you can spin in 4D, binary decision tree, and max-flow cuts)
          in Three.js, simulate all
          7 logic gates, 8 combinational circuits, and a live circuit builder with equivalence
          checks, compute Zhegalkin ANF polynomials and Post’s closed classes with a Karnaugh map,
          verify graph metrics,
          Havel–Hakimi sequences and Euler’s formula by dragging plane maps and their geometric duals,
          draw K₃,₃, K₅, K₇ and Q₄ crossing-free on a wrap-around torus sheet,
          or step through Turing machines, finite-state machines, 5
          Dijkstra graphs, and MST algorithms completely offline.
        </p>

        <div
          role="tablist"
          aria-label="Interactive math labs"
          className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {tabs.map((tab) => {
            const active = activeLab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveLab(tab.id)}
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:shadow-[0_6px_20px_#2119570d]'
                }`}
              >
                <span className={`mt-0.5 ${active ? 'text-blue-700 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>
                  {tab.icon}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{tab.label}</span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400">{tab.subtitle}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* LAB 0: THREE.JS 3D SPATIAL POLYHEDRA, DUALS, PLANARITY & MAX-FLOW */}
      {activeLab === 'spatial3d' && (
        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Loading 3D engine…
            </div>
          }
        >
          <SpatialGraph3DLab isDark={isDark} customModel={sandbox3d} />
        </Suspense>
      )}

      {/* LAB 0B: BOOLEAN ANF, PDNF/PCNF & POST COMPLETENESS */}
      {activeLab === 'boolean' && <BooleanPostLab />}

      {/* LAB 0C: GRAPH METRICS, COLORING, MATRICES & HAVEL-HAKIMI */}
      {activeLab === 'graphProps' && (
        <GraphPropertiesLab
          buildGraph={sandboxGraph}
          setBuildGraph={setSandboxGraph}
          onOpenIn3d={() => {
            setSandboxPublished(true);
            setActiveLab('spatial3d');
          }}
        />
      )}

      {/* LAB 1: TURING MACHINE */}
      {activeLab === 'tm' && (
        <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="info-box text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <b className="text-slate-900 dark:text-slate-100">What to do:</b> pick one of the six programs
            first, then read the format line above the tape box — it states the alphabet and the length
            limit for that program, and an illegal string only produces a red message. Tap a sample chip
            or type your own word, then walk the run: <b>Next</b> and <b>Prev</b> move one quintuple,{' '}
            <b>Animate</b> plays it, clicking a row in the trace table jumps to that step and{' '}
            <b>Reset</b> returns to step 0. At every step record three things together — the cell under{' '}
            <b>HEAD</b>, the state in the header, and the <b>Quintuple</b> line (State, Read, Next, Write,
            Move) — because the exam wants the protocol line, not a picture of a tape. The header counts
            transitions as <span className="font-mono">Step k / N</span>: rehearse writing that N beside
            your answer, it is the cost the question asks for. Scroll the trace table to its last row,{' '}
            <span className="font-mono">NO RULE (STOP)</span>, and check the verdict in teal next to it —
            halting and accepting are different claims.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="tm-program" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select Turing Machine Program (Includes Official Exam Supplements)
              </label>
              <select
                id="tm-program"
                value={tmProgram}
                onChange={(e) => {
                  const next = e.target.value as TMProgramId;
                  setTmProgram(next);
                  setTmInput(TM_DEFAULTS[next].sample);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="increment">Binary Incrementer (n → n + 1) — Ticket 5</option>
                <option value="prepend0">Prepend &quot;0&quot; to Word — Ticket 5 Exam Supplement</option>
                <option value="wordCopy">Unary Word Copier (aⁿ → aⁿ B aⁿ) — Ticket 10 Exam</option>
                <option value="unaryAdd">Unary Addition f(x,y) = x + y (1ˣ01ʸ) — Ticket 11</option>
                <option value="unaryStar">Unary Addition (1^(n+1)*1^(m+1)) — Ticket 11 Exam</option>
                <option value="parity">Even Parity Decider (Even # of 1s) — Ticket 10</option>
              </select>
                <SelectedName />
            </div>

            <div>
              <label htmlFor="tm-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Input Tape String — type it, or tap a sample
              </label>
              <p className="mt-1 text-2xs text-slate-500 dark:text-slate-400">
                {TM_DEFAULTS[tmProgram].format}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <input
                  id="tm-input"
                  type="text"
                  value={tmInput}
                  onChange={(e) => setTmInput(e.target.value)}
                  className="min-w-0 flex-1 basis-[140px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {TM_DEFAULTS[tmProgram].presets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setTmInput(p)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {!tmResult.valid ? (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300">
              {tmResult.error}
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <span>
                    Step {currentTmSnapshot.step} / {tmResult.steps.length - 1} · State:{' '}
                    <span className="font-mono text-blue-700 dark:text-blue-400">{currentTmSnapshot.state}</span>
                  </span>
                  <span className="font-mono text-teal-800 dark:text-teal-300">{tmResult.verdict}</span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1.5 py-3">
                  {currentTmSnapshot.tape.map((cell, idx) => {
                    const isHead = idx === currentTmSnapshot.head;
                    return (
                      <div key={idx} className="flex flex-col items-center">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-base font-bold transition duration-200 ${
                            isHead
                              ? 'border-blue-700 bg-blue-700 text-white shadow-sm dark:border-blue-500 dark:bg-blue-600'
                              : cell === 'B'
                                ? 'border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
                                : 'border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {cell}
                        </div>
                        <span className="mt-1 h-4 font-mono text-2xs font-bold text-blue-700 dark:text-blue-400">
                          {isHead ? 'HEAD' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-1 text-center text-xs text-slate-600 dark:text-slate-400">
                  The tape is drawn for you — you cannot click a cell. Use “Animate” to play the run,
                  “Prev / Next” for one quintuple at a time, or tap a row in the trace table below to
                  jump to that step. “Reset” returns to step 0.
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="font-mono text-xs text-slate-800 dark:text-slate-300">
                    Quintuple: <span className="font-semibold text-blue-800 dark:text-blue-300">{currentTmSnapshot.rule}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTmPlaying(false);
                        setTmStepIdx(0);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTmPlaying(false);
                        setTmStepIdx((s) => Math.max(0, s - 1));
                      }}
                      disabled={clampedTmStep === 0}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (clampedTmStep >= tmResult.steps.length - 1) setTmStepIdx(0);
                        setTmPlaying((p) => !p);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                    >
                      {tmPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {tmPlaying ? 'Pause' : 'Animate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTmPlaying(false);
                        setTmStepIdx((s) => Math.min(tmResult.steps.length - 1, s + 1));
                      }}
                      disabled={clampedTmStep >= tmResult.steps.length - 1}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <TableScroll stack className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                  <thead className="sticky top-0 bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                    <tr>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Step</th>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Protocol Line</th>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Turing Quintuple (State, Read, Next, Write, Move)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {tmResult.steps.map((s, idx) => (
                      <tr
                        key={s.step}
                        onClick={() => {
                          setTmPlaying(false);
                          setTmStepIdx(idx);
                        }}
                        className={`cursor-pointer transition ${
                          idx === clampedTmStep
                            ? 'bg-blue-50 font-semibold text-blue-900 dark:bg-blue-950/70 dark:text-blue-200'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <td className="px-3 py-1.5">{s.step}</td>
                        <td className="px-3 py-1.5">{s.configuration}</td>
                        <td className="px-3 py-1.5">{s.rule}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableScroll>
            </>
          )}
        </section>
      )}

      {/* LAB 2: DFA ACCEPTOR & MEALY TRANSDUCER */}
      {activeLab === 'dfa' && (
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setAutomataMode('dfa')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  automataMode === 'dfa'
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                DFA Acceptors (No Output)
              </button>
              <button
                type="button"
                onClick={() => setAutomataMode('mealy')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  automataMode === 'mealy'
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Mealy FSMs (With Output)
              </button>
              <button
                type="button"
                onClick={() => setAutomataMode('nfa')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  automataMode === 'nfa'
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                NFA → DFA Construction
              </button>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {automataMode === 'dfa'
                ? '6 DFAs from Tickets 6, 8, 9 & FSM-with-NO-output supplement'
                : automataMode === 'mealy'
                  ? '3 Mealy transducers from Ticket 6, 10 & FSM-with-output supplement'
                  : 'Ticket 6 Q1 — subset construction, ε-moves and the dead set ∅'}
            </span>
          </div>

          <p className="info-box text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <b className="text-slate-900 dark:text-slate-100">What to do:</b> the three tabs are three
            different exam tasks. In <b>DFA Acceptors</b>, choose a machine and tap a sample or type a word —
            the run recomputes as you type, so the summary card and the one-row-per-symbol trace are already
            the answer written out. Then edit the cells of <b>f(state, symbol)</b> to build a machine of your
            own: the check under the table tests every word up to a fixed length against the definition of L
            and names the words where your table disagrees, and the <b>Myhill–Nerode</b> rounds show the
            reduction you would write by hand. <b>Reset to course table</b> appears once you have changed a
            cell. In <b>Mealy FSMs</b>, read the four trace columns in order — step, input,{' '}
            <span className="font-mono">f(s, x)</span>, <span className="font-mono">g(s, x)</span> — because
            the output string is built only from the last one, and the adder wants both operands in{' '}
            <span className="font-mono">A + B</span> form. <b>NFA → DFA Construction</b> hands you to its own
            bench with its own instructions. Test a rejected word as carefully as an accepted one: the empty
            word <span className="font-mono">λ</span> and a single wrong digit are where marks are lost.
          </p>

          {automataMode === 'nfa' ? (
            <NfaLab />
          ) : automataMode === 'dfa' ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="dfa-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Deterministic Finite Automaton
                  </label>
                  <select
                    id="dfa-select"
                    value={dfaId}
                    onChange={(e) => {
                      const next = e.target.value as DfaId;
                      setDfaId(next);
                      setDfaInput(DFA_DEFAULTS[next].sample);
                      setDfaDelta(null);
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="ends01">Strings ending in &quot;01&quot; — Ticket 6</option>
                    <option value="allOnes">Language L(M) = &#123;1ⁿ | n ≥ 0&#125; — Ticket 6 Exam</option>
                    <option value="contains00">Bit strings containing &quot;00&quot; — FSM Supplement</option>
                    <option value="noBB">Strings over &#123;a,b,c&#125; with NO &quot;bb&quot; — FSM Supplement</option>
                    <option value="div3">Binary integers divisible by 3 — Ticket 9</option>
                    <option value="identifier">Identifier Lexer [a-zA-Z][a-zA-Z0-9]* — Ticket 8</option>
                  </select>
                    <SelectedName />
                </div>
                <div>
                  <label htmlFor="dfa-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Test Input String — type it, or tap a sample
                  </label>
                  <p className="mt-1 text-2xs text-slate-500 dark:text-slate-400">
                    {DFA_SPECS[dfaId].alphabetError} The word runs through the machine as you type.
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <input
                      id="dfa-input"
                      type="text"
                      value={dfaInput}
                      onChange={(e) => setDfaInput(e.target.value)}
                      placeholder={
                        dfaId === 'identifier'
                          ? 'e.g. x42 — letters and digits'
                          : dfaId === 'noBB'
                            ? 'e.g. abca — a, b, c only'
                            : 'e.g. 1001 — 0 and 1 only'
                      }
                      className="min-w-0 flex-1 basis-[140px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    {DFA_DEFAULTS[dfaId].presets.map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setDfaInput(p)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        {p === '' ? 'λ (empty)' : p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {!dfaResult.valid ? (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300">
                  {dfaResult.error}
                </div>
              ) : (
                <>
                  <div
                    className={`rounded-lg border p-4 text-sm font-semibold ${
                      dfaResult.accepted
                        ? 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200'
                        : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                    }`}
                  >
                    {dfaResult.summary}
                  </div>

                  <TableScroll stack className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                      <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                        <tr>
                          <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Step</th>
                          <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Read Symbol</th>
                          <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Transition</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        {dfaResult.trace.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="px-3 py-3 text-slate-500 dark:text-slate-400">
                              Empty string λ — stayed in start state {dfaResult.finalState}.
                            </td>
                          </tr>
                        ) : (
                          dfaResult.trace.map((step) => (
                            <tr key={step.index}>
                              <td className="px-3 py-2">{step.index}</td>
                              <td className="px-3 py-2 font-bold text-blue-700 dark:text-blue-400">{step.symbol}</td>
                              <td className="px-3 py-2">
                                f({step.fromState}, {step.symbol}) = {step.toState}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </TableScroll>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          Transition table f(state, symbol)
                        </h4>
                        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {dfaSpec.language} — every cell is editable, so you can build a machine from
                          scratch and have the lab check it against the definition.
                        </p>
                      </div>
                      {dfaDelta && (
                        <button
                          type="button"
                          onClick={() => setDfaDelta(null)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <RotateCcw size={13} />
                          Reset to course table
                        </button>
                      )}
                    </div>

                    <TableScroll matrix className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                      <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                        <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                          <tr>
                            <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">state</th>
                            {dfaSpec.classes.map((c) => (
                              <th key={c.key} className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                                {c.key}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white text-slate-700 dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                          {dfaSpec.states.map((s) => (
                            <tr key={s}>
                              <td className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">
                                {s}
                                {s === dfaSpec.start && (
                                  <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-2xs font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                                    start
                                  </span>
                                )}
                                {dfaSpec.accepting.includes(s) && (
                                  <span className="ml-2 rounded bg-teal-50 px-1.5 py-0.5 text-2xs font-semibold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                                    final
                                  </span>
                                )}
                              </td>
                              {dfaSpec.classes.map((c) => (
                                <td key={c.key} className="px-2 py-1.5">
                                  <select
                                    aria-label={`f(${s}, ${c.key})`}
                                    value={dfaSpec.delta[s][c.key]}
                                    onChange={(e) => setDfaCell(s, c.key, e.target.value)}
                                    className={`w-full min-w-[4.75rem] rounded-md border px-3 py-1 font-mono text-xs focus:outline-none ${
                                      dfaSpec.accepting.includes(dfaSpec.delta[s][c.key])
                                        ? 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-200'
                                        : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                                    }`}
                                  >
                                    {dfaSpec.states.map((t) => (
                                      <option key={t} value={t}>
                                        {t}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </TableScroll>

                    <div
                      className={`mt-3 rounded-lg border p-3 text-xs leading-relaxed ${
                        dfaConformance.ok
                          ? 'border-teal-200 bg-teal-50/70 text-teal-900 dark:border-teal-900/70 dark:bg-teal-950/35 dark:text-teal-200'
                          : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300'
                      }`}
                    >
                      {dfaConformance.ok ? (
                        <>
                          Language check passed: all {dfaConformance.tested} words up to length{' '}
                          {dfaConformance.maxLen} give the same verdict as the definition of L.
                        </>
                      ) : (
                        <>
                          <span className="font-semibold">
                            {dfaConformance.mismatches.length} of {dfaConformance.tested} words up to
                            length {dfaConformance.maxLen} disagree with the definition.
                          </span>{' '}
                          {dfaConformance.mismatches.slice(0, 3).map((m, i) => (
                            <span key={i} className="mr-2 font-mono">
                              {m.keys.length
                                ? m.keys.join(m.keys[0].length === 1 ? '' : ' ')
                                : 'λ'}{' '}
                              →{' '}
                              {m.got ? 'your table accepts' : 'your table rejects'}, L{' '}
                              {m.expected ? 'accepts' : 'rejects'}
                            </span>
                          ))}
                        </>
                      )}
                    </div>

                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                      <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                          State equivalence (Myhill–Nerode)
                        </h5>
                        <ol className="mt-2 space-y-2">
                          {dfaMinimization.rounds.map((r) => (
                            <li key={r.index} className="text-xs text-slate-700 dark:text-slate-300">
                              <span className="font-semibold">{r.label}</span>
                              <div className="mt-1 flex flex-wrap gap-1.5 font-mono">
                                {r.blocks.map((b, i) => (
                                  <span
                                    key={i}
                                    className="rounded border border-slate-300 bg-slate-50 px-3 py-0.5 dark:border-slate-700 dark:bg-slate-800"
                                  >
                                    {`{ ${b.join(' , ')} }`}
                                  </span>
                                ))}
                              </div>
                            </li>
                          ))}
                        </ol>
                        {dfaMinimization.unreachable.length > 0 && (
                          <p className="mt-2 text-xs text-amber-800 dark:text-amber-300">
                            Unreachable from the start state: {dfaMinimization.unreachable.join(', ')} —
                            they are dropped by the reduction.
                          </p>
                        )}
                      </div>
                      <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                          Reduced machine
                        </h5>
                        {dfaMinimization.minimal && dfaMinimization.unreachable.length === 0 ? (
                          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            All {dfaMinimization.classes.length} reachable states are pairwise
                            distinguishable, so this table is already minimal. No two states can be
                            merged without changing L(M).
                          </p>
                        ) : (
                          <>
                            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                              {dfaMinimization.merged > 0
                                ? `${dfaMinimization.merged} state${dfaMinimization.merged > 1 ? 's' : ''} merge${dfaMinimization.merged > 1 ? '' : 's'} → ${dfaMinimization.classes.length} states remain; all ${dfaMinimization.wordsChecked} words up to length 5 still get the same verdict (${dfaMinimization.wordMismatches} disagreements).`
                                : `${dfaMinimization.classes.length} reachable states after dropping the unreachable ones.`}
                            </p>
                            <TableScroll matrix className="mt-2 overflow-x-auto rounded border border-slate-200 dark:border-slate-700">
                              <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                                <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                                  <tr>
                                    <th className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">block</th>
                                    {dfaSpec.classes.map((c) => (
                                      <th key={c.key} className="border-b border-slate-200 px-2 py-1.5 dark:border-slate-700">
                                        {c.key}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 bg-white text-slate-700 dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                  {dfaMinimization.classes.map((b) => {
                                    const label = `⟨${b.join(',')}⟩`;
                                    return (
                                      <tr key={label}>
                                        <td className="px-2 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                                          {label}
                                          {b.includes(dfaSpec.start) && (
                                            <span className="ml-1 text-2xs font-semibold text-blue-700 dark:text-blue-300">→</span>
                                          )}
                                          {b.some((s) => dfaSpec.accepting.includes(s)) && (
                                            <span className="ml-1 text-2xs font-semibold text-teal-700 dark:text-teal-300">◎</span>
                                          )}
                                        </td>
                                        {dfaSpec.classes.map((c) => (
                                          <td key={c.key} className="px-2 py-1.5">
                                            {dfaMinimization.reduced.delta[label]?.[c.key] ?? '—'}
                                          </td>
                                        ))}
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </TableScroll>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="mealy-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mealy Finite-State Machine (With Output)
                  </label>
                  <select
                    id="mealy-select"
                    value={mealyId}
                    onChange={(e) => {
                      const next = e.target.value as MealyId;
                      setMealyId(next);
                      setMealyInput(MEALY_DEFAULTS[next].sample);
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="threeOnes">3-Consecutive-1s Detector (&quot;111&quot;) — Ticket 6 Exam</option>
                    <option value="unitDelay">Unit-Delay Machine (x₁…x_k ↦ 0x₁…x_(k-1)) — FSM Supplement</option>
                    <option value="binaryAdder">Serial Binary Adder (LSB-First) — Ticket 10 / FSM Supplement</option>
                  </select>
                    <SelectedName />
                </div>
                <div>
                  <label htmlFor="mealy-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {mealyId === 'binaryAdder'
                      ? 'Two Binary Operands (A + B) — type them, or tap a sample'
                      : 'Binary Input Stream — type it, or tap a sample'}
                  </label>
                  <p className="mt-1 text-2xs text-slate-500 dark:text-slate-400">
                    {MEALY_DEFAULTS[mealyId].format}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <input
                      id="mealy-input"
                      type="text"
                      value={mealyInput}
                      onChange={(e) => setMealyInput(e.target.value)}
                      placeholder={
                        mealyId === 'binaryAdder' ? 'e.g. 110101 + 010110' : 'e.g. 10111 — 0 and 1 only'
                      }
                      className="min-w-0 flex-1 basis-[160px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    {MEALY_DEFAULTS[mealyId].presets.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setMealyInput(p)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {!mealyResult.valid ? (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300">
                  {mealyResult.error}
                </div>
              ) : (
                <>
                  <div className="rounded-lg border border-teal-300 bg-teal-50 p-4 text-sm font-semibold text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200">
                    {mealyResult.summary}
                  </div>
                  <TableScroll stack className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                      <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                        <tr>
                          <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Step</th>
                          <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Input</th>
                          <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">State Transition f(s, x)</th>
                          <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Output g(s, x)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        {mealyResult.trace.map((step) => (
                          <tr key={step.index}>
                            <td className="px-3 py-2">{step.index}</td>
                            <td className="px-3 py-2 font-bold text-blue-700 dark:text-blue-400">{step.inputSymbol}</td>
                            <td className="px-3 py-2">
                              {step.fromState} → {step.toState}
                            </td>
                            <td className="px-3 py-2 font-bold text-teal-700 dark:text-teal-400">{step.outputSymbol}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </TableScroll>
                </>
              )}
              <MealyMooreBench />
            </>
          )}
        </section>
      )}

      {/* LAB 3: LOGIC GATE & COMBINATIONAL CIRCUIT STUDIO */}
      {activeLab === 'circuit' && <LogicGateLab isDark={isDark} />}

      {/* LAB 4: DIJKSTRA 5-PRESET, MST (KRUSKAL/REVERSE-DELETE) & MAX-FLOW/MIN-CUT */}
      {activeLab === 'dijkstra' && (
        <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setGraphLabMode('dijkstra')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  graphLabMode === 'dijkstra'
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Dijkstra Shortest Path (5 Presets)
              </button>
              <button
                type="button"
                onClick={() => setGraphLabMode('mst')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  graphLabMode === 'mst'
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Minimum Spanning Tree (Kruskal &amp; Reverse-Delete)
              </button>
              <button
                type="button"
                onClick={() => setGraphLabMode('flow')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  graphLabMode === 'flow'
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Max-Flow &amp; Min-Cut (Ford–Fulkerson)
              </button>
            </div>
          </div>

          <p className="info-box text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <b className="text-slate-900 dark:text-slate-100">What to do:</b> three exam jobs share this
            bench, and each one only asks you to read a different column. <b>Dijkstra</b> — choose a
            preset and a source, then press <b>Next Step</b> until a vertex turns teal: the{' '}
            <span className="font-mono">λ(v)</span> row and the <b>Predecessor</b> row under the plate are
            the two lines you write, and the violet band names the vertex being settled and the relaxations
            it caused. <b>Minimum Spanning Tree</b> — step one edge at a time, then flip{' '}
            <b>MST Algorithm</b> between Kruskal’s (add cheapest acyclic) and Reverse-Delete (remove the
            heaviest edge on each cycle) and check both stop with the same total weight on n − 1 edges —
            that agreement is the exam argument, not a coincidence. <b>Max-Flow &amp; Min-Cut</b> opens the
            flow bench with its own instructions: run the augmentation trace, then grade your own flow and
            build your own cut there. Switch presets before you trust a memorised answer — the numbers
            change but the procedure does not.
          </p>

          {graphLabMode === 'dijkstra' && activeDijkstraStep && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex w-full min-w-0 flex-wrap items-end gap-3 sm:w-auto">
                  <div className="min-w-0 flex-1 basis-56 sm:flex-initial">
                    <label htmlFor="dijkstra-preset" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Course Graph Preset
                    </label>
                    <select
                      id="dijkstra-preset"
                      value={dijkstraPresetId}
                      onChange={(e) => {
                        const nextId = e.target.value as DijkstraPresetId;
                        setDijkstraPresetId(nextId);
                        setDijkstraSource(DIJKSTRA_PRESETS[nextId].defaultSource);
                      }}
                      className="mt-1 w-full max-w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 sm:w-auto dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {(Object.keys(DIJKSTRA_PRESETS) as DijkstraPresetId[]).map((pid) => (
                        <option key={pid} value={pid}>
                          {DIJKSTRA_PRESETS[pid].name}
                        </option>
                      ))}
                    </select>
                      <SelectedName />
                  </div>

                  <div>
                    <label htmlFor="dijkstra-source" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Source
                    </label>
                    <select
                      id="dijkstra-source"
                      value={dijkstraSource}
                      onChange={(e) => setDijkstraSource(e.target.value)}
                      className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {activePreset.nodes.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDijkstraStepIdx(0)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setDijkstraStepIdx((s) => Math.max(0, s - 1))}
                    disabled={dijkstraStepIdx === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDijkstraStepIdx((s) => Math.min(dijkstraRun.steps.length - 1, s + 1))
                    }
                    disabled={dijkstraStepIdx >= dijkstraRun.steps.length - 1}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    Next Step
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                Pick a preset and a source vertex, then press “Next Step” to settle one vertex at a
                time. “Prev” greys out on step 0 and “Next Step” on the last settle; “Reset” returns to
                the start.
              </p>

              <div className="fig-plate p-4">
                <svg viewBox="0 0 600 250" className="mx-auto max-w-full">
                  {activePreset.directed && (
                    <defs>
                      <marker id="lab-arr-gray" markerWidth="8" markerHeight="6" refX="26" refY="3" orient="auto">
                        <polygon points="0 0,8 3,0 6" fill={fig.faint} />
                      </marker>
                      <marker id="lab-arr-blue" markerWidth="8" markerHeight="6" refX="26" refY="3" orient="auto">
                        <polygon points="0 0,8 3,0 6" fill={fig.primary} />
                      </marker>
                    </defs>
                  )}
                  {activePreset.edges.map((e) => {
                    const p1 = activePreset.coords[e.u];
                    const p2 = activePreset.coords[e.v];
                    const inTree = activePreset.directed
                      ? activeDijkstraStep.predecessors[e.v] === e.u
                      : activeDijkstraStep.predecessors[e.u] === e.v ||
                        activeDijkstraStep.predecessors[e.v] === e.u;
                    const mx = (p1.x + p2.x) / 2;
                    const my = (p1.y + p2.y) / 2;
                    return (
                      <g key={`${e.u}-${e.v}`}>
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke={inTree ? fig.primary : fig.faint}
                          strokeWidth={inTree ? 3.2 : 2}
                          markerEnd={
                            activePreset.directed
                              ? inTree
                                ? 'url(#lab-arr-blue)'
                                : 'url(#lab-arr-gray)'
                              : undefined
                          }
                        />
                        <rect
                          x={mx - 11}
                          y={my - 9}
                          width="22"
                          height="18"
                          rx="4"
                          fill={fig.surface}
                          stroke={inTree ? fig.primary : fig.faint}
                        />
                        <text
                          x={mx}
                          y={my + 4}
                          textAnchor="middle"
                          fontSize="12.5"
                          fontWeight="700"
                          fill={inTree ? fig.primary : fig.muted}
                        >
                          {e.w}
                        </text>
                      </g>
                    );
                  })}

                  {activePreset.nodes.map((n) => {
                    const pt = activePreset.coords[n];
                    const settled = activeDijkstraStep.settledList.includes(n);
                    const current = activeDijkstraStep.settledNode === n;
                    const d = activeDijkstraStep.distances[n];
                    const spot = labelSpot(n, activePreset.coords, activePreset.edges, 20, 36, { w: 600, h: 250 });
                    return (
                      <g key={n}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="20"
                          fill={current ? fig.primary : settled ? fig.teal : fig.surface}
                          stroke={current ? fig.primary : settled ? fig.teal : fig.muted}
                          strokeWidth="2.4"
                        />
                        <text
                          x={pt.x}
                          y={pt.y + 4}
                          textAnchor="middle"
                          fontSize="15"
                          fontWeight="700"
                          fill={settled ? fig.onAccent : fig.ink}
                        >
                          {n}
                        </text>
                        <text
                          className="fig-halo"
                          x={spot.x}
                          y={spot.y}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fill={fig.ink}
                        >
                          λ={d === Infinity ? '∞' : d}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-slate-800 dark:border-blue-900/70 dark:bg-blue-950/40 dark:text-slate-200">
                <span className="font-bold text-blue-900 dark:text-blue-300">
                  Step {activeDijkstraStep.step} — ACTUAL / OUT vertex {activeDijkstraStep.settledNode}:
                </span>{' '}
                {activeDijkstraStep.relaxations}
              </div>

              <TableScroll matrix className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full border-collapse text-center font-mono text-xs tabular-nums sm:text-sm">
                  <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                    <tr>
                      <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">Vertex</th>
                      {activePreset.nodes.map((n) => (
                        <th key={n} className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                          {n}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    <tr>
                      <td className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">λ(v)</td>
                      {activePreset.nodes.map((n) => {
                        const val = activeDijkstraStep.distances[n];
                        return (
                          <td key={n} className="px-3 py-2">
                            {val === Infinity ? '∞' : val}
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">Predecessor</td>
                      {activePreset.nodes.map((n) => (
                        <td key={n} className="px-3 py-2">
                          {activeDijkstraStep.predecessors[n] ?? '—'}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </TableScroll>
            </>
          )}

          {graphLabMode === 'mst' && activeMstStep && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex w-full min-w-0 flex-col gap-1.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
                  <label htmlFor="mst-algo" className="shrink-0 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    MST Algorithm
                  </label>
                  <select
                    id="mst-algo"
                    value={mstAlgo}
                    onChange={(e) => setMstAlgo(e.target.value as 'kruskal' | 'reverseDelete')}
                    className="w-full max-w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 sm:w-auto dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="kruskal">Kruskal’s Algorithm (Add Cheapest Acyclic)</option>
                    <option value="reverseDelete">Reverse-Delete Algorithm (Remove Heaviest Cycle Edge)</option>
                  </select>
                    <SelectedName />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMstStepIdx(0)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setMstStepIdx((s) => Math.max(0, s - 1))}
                    disabled={mstStepIdx === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setMstStepIdx((s) => Math.min(mstRun.steps.length - 1, s + 1))}
                    disabled={mstStepIdx >= mstRun.steps.length - 1}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    Next Step
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                Press “Next Step” to test one edge at a time in Kruskal order: amber is the edge under
                consideration, violet is accepted into the tree, and a dashed light edge was rejected for
                closing a cycle. “Prev” greys out on the first step, “Next Step” once every edge is
                decided, and “Reset” returns to the start.
              </p>

              <div className="fig-plate p-4">
                <svg viewBox="0 0 600 250" className="mx-auto max-w-full">
                  {MST_EDGES.map((e) => {
                    const p1 = MST_COORDS[e.u];
                    const p2 = MST_COORDS[e.v];
                    const isSelected = activeMstStep.selectedEdgeIds.includes(e.id);
                    const isRemoved = activeMstStep.removedEdgeIds.includes(e.id);
                    const isCurrent = activeMstStep.consideredEdge.id === e.id;
                    const t = e.id === 'BE' ? 0.3 : e.id === 'CD' ? 0.3 : 0.5;
                    const mx = p1.x + (p2.x - p1.x) * t;
                    const my = p1.y + (p2.y - p1.y) * t;
                    return (
                      <g key={e.id}>
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke={
                            isCurrent
                              ? fig.amber
                              : isSelected
                                ? fig.primary
                                : isRemoved
                                  ? fig.faint
                                  : fig.muted
                          }
                          strokeWidth={isCurrent ? 4 : isSelected ? 3.2 : 1.8}
                          strokeDasharray={isRemoved ? '5,5' : undefined}
                        />
                        <rect
                          x={mx - 12}
                          y={my - 9}
                          width="24"
                          height="18"
                          rx="4"
                          fill={fig.surface}
                          stroke={isCurrent ? fig.amber : isSelected ? fig.primary : fig.faint}
                        />
                        <text
                          x={mx}
                          y={my + 4}
                          textAnchor="middle"
                          fontSize="12.5"
                          fontWeight="700"
                          fill={isCurrent ? fig.amber : isSelected ? fig.primary : fig.muted}
                        >
                          {e.w}
                        </text>
                      </g>
                    );
                  })}
                  {MST_NODES.map((n) => {
                    const pt = MST_COORDS[n];
                    return (
                      <g key={n}>
                        <circle cx={pt.x} cy={pt.y} r="20" fill={fig.primarySoft} stroke={fig.primary} strokeWidth="2.4" />
                        <text x={pt.x} y={pt.y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={fig.ink}>
                          {n}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950 dark:border-teal-900/70 dark:bg-teal-950/40 dark:text-teal-100">
                <div>
                  <span className="font-bold">
                    Step {activeMstStep.step} / {mstRun.steps.length}:
                  </span>{' '}
                  {activeMstStep.explanation}
                </div>
                <div className="font-mono text-xs font-bold text-teal-900 dark:text-teal-300">
                  Active Weight = {activeMstStep.currentWeight} (Final MST = {mstRun.totalWeight})
                </div>
              </div>
            </>
          )}

          {graphLabMode === 'flow' && <MaxFlowLab />}
        </section>
      )}
    </div>
  );
}
