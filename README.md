# Discrete Mathematics Exam Study Guide

Offline, self-contained study companion for the 12-ticket Discrete Mathematics /
Graph Theory / Logic & Automata exam. No backend, no API keys, no network calls —
all content is static data in `src/data`, and every diagram is inline SVG.

## Contents

- **12 exam tickets** (36 answers) with worked solutions in course notation.
- **30 solved practice-test problems** in a filterable bank (logic, sets, graphs, automata).
- **7 interactive labs**: 3D Polyhedra & Graphs (including a tesseract Q₄ you can spin in 4D,
  a **Yours** model built from your own drawings, and a Full/Lite render switch for tablets — Lite
  quarters the pixels, simplifies the solids and caps the frame rate, with the live fps, triangle
  and pixel-ratio readings beside it),
  Boolean ANF & Post (truth vectors,
  Zhegalkin ANF, Post classes + an interactive Karnaugh map with prime-implicant loops and a
  minimality checker), a predicates & quantifiers bench that unrolls every ∀ and ∃ into the
  conjunction or disjunction it is over a domain you can count, names the witness or the
  counterexample, and pushes ¬ inward one complete formula per line, and a sets bench that treats
  A, B, C as the eight ✓/✗ membership regions of U — tap elements between the sets, type an
  expression in ASCII (`A - (B + C)'`), read the ✓/✗ arithmetic that decided each element, and check
  sixteen laws and traps region by region, with a counterexample universe handed to you whenever
  the identity dies), Graph Metrics
  (colouring, matrices, Havel–Hakimi, a digraph workbench where tapping out arrows produces the two
  degree columns `d⁻`/`d⁺` and the `∑d⁻ = ∑d⁺ = |E|` check, the asymmetric `A` with its row and
  column strips, integer `A²` walk counts beside the Boolean ones, the closure `R = A ∨ A² ∨ A³`
  cross-checked against a BFS, the directed incidence `B` where a self-loop column is all zeros, the
  strong components shrunk to a DAG, Kahn's order or the cycle it stalls on, and a one-button
  converse that swaps the degree columns but not the components, plane maps + the geometric dual `G*`, a Hamilton-walk
  bench that runs Dirac/Ore, grades your clicked cycle and proves the Petersen graph has none,
  and a wrap-around torus sheet where K₃,₃, K₅, K₇ and Q₄ finally draw without a single
  crossing so you can read off `χ = v − e + r = 2 − 2g`, and a build plate where you tap out
  your own graph up to v₁₄, join and drag corners, and hand it to the 3D lab as **Yours**),
  Turing Machine
  Tape, DFA & Mealy FSM (editable transition tables + Myhill–Nerode minimiser, plus an
  NFA → DFA bench that runs the ticket 6 machine bit by bit as state **sets**, shows the ε-closure,
  re-derives the subset-construction table when you toggle an arrow, compiles a regular
  expression you type into an ε-NFA by Thompson construction — then determinises that too — and
  runs the reverse half of Kleene’s theorem by state elimination, where you choose the order the
  states leave and every arrow folds into one expression that is re-checked against the machine;
  the Mealy tab ends with a Mealy → Moore state-splitting bench that shows which states divide,
  redirects the arrows, and prints both output streams one symbol apart,
  Logic Gates
  & Circuits, Dijkstra, MST & Max-Flow (Edmonds–Karp trace on the three course networks,
  editable capacities, a min-cut certificate, and self-grading for your own flow and your own
  cut). Step-by-step playback with per-step annotations.
- **Exam Mode** — draws one random ticket, runs a 45/60/90-minute stopwatch while you
  answer on paper, then reveals the model answers for self-grading. Tapping **Mark done** beside a
  question stamps the stopwatch, and the pace line then reports the writing time per answer, the
  average, and whether the remaining minutes still cover the unwritten answers. Every row also shows
  the minutes that answer is allotted — the target split by its handwritten-page estimate, so the
  longest answer is expected to take the most time and the pace line can say whether you spent more
  than that. Coverage chips and
  a readiness line show which tickets are still untouched, and each logged attempt keeps the
  per-answer writing times it was graded with, naming its slowest answer; a **Pace digest** above the
  attempt list averages those timings across every timed run and names the costliest questions, each
  with a button that jumps to the worked answer without disturbing the running attempt. The
  attempt log, the in-progress draw and its per-question ticks survive a reload or a tab switch.
- **Formula & theorem sheet** — 25 definition formulas + 21 theorem statements collected
  automatically from the ticket answers (every one of the 12 tickets contributes), in two printable
  columns with a blur "recall mode" and a search box that keeps a line only when every typed word
  appears in it (the example words it prints are checked against the collected entries by the test
  suite). Each entry carries an **Open Ticket NN · Qn** button that jumps to the full worked answer behind it.
  The same sheet is the first section of the exported standalone `.html`, where each entry links to the
  answer it came from.
- **Light / dark / follow-system theme** — printed and PDF-exported pages always
  render in light mode so the text stays readable.
- **Standalone export**: one self-contained `.html` file (sidebar navigation,
  print-to-PDF CSS, embedded diagrams) from the Export screen.
- **Local progress tracking** via `localStorage` — nothing leaves the machine.

## Run locally

```bash
npm install
npm run dev                      # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on port 3000 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` / `npm start` | Serve the built `dist/` |
| `npm run lint` | `tsc --noEmit` typecheck |
| `npx tsx --test src/utils/mathEngine.test.ts` | Lab-engine + export test suite |
| `npm run clean` | Remove `dist/` |

**Dependencies.** Both lockfiles are kept in sync: `bun.lock` for `bun install`,
`package-lock.json` for npm. Only what the app actually imports is declared —
no server framework, no animation library, no PostCSS plugin chain.

## Repository layout

```
src/data/        tickets, practice problems, diagram SVGs, type union
src/utils/       mathEngine.ts (shared lab logic + Edmonds–Karp max-flow/min-cut grader),
                 labAlgorithms.ts (3D graphs, plane
                 embeddings & geometric dual, the sandbox build plate + its 3D hand-off,
                 Karnaugh minimiser, Boolean/ANF & Post
                 engines),
                 logicGateEngine.ts (gate netlists),
                 examStats.ts (attempt log + readiness), formulaSheet.ts (cram-sheet
                 collector), htmlExporter.ts (standalone export)
src/components/  App, TicketView, PracticeBankView, ExamMode, FormulaSheet,
                 InteractiveLabs, SpatialGraph3DLab, BooleanPostLab, GraphPropertiesLab,
                 GraphBuildLab, LogicGateLab, export UI
source-materials/course-sources/  original lecture PDFs, FSM notes, test problems
```

`source-materials/` holds the course files the guide was built from. They are
not imported or served by the app — keep them out of `public/` so they are not
copied into `dist/`.
