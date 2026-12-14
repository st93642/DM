import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_TICKETS, DIAGRAMS } from '../data/tickets';
import { PRACTICE_PROBLEMS } from '../data/supplements';
import {
  DFA_SPECS,
  FLOW_PRESETS,
  MEALY_TABLES,
  NFA_EPS,
  NFA_SPECS,
  checkDfaAgainstLanguage,
  checkNfaAgainstLanguage,
  checkQuant,
  checkSetIdentity,
  compareTransducers,
  dfaToRegex,
  evaluateCircuit,
  evaluateCircuitPreset,
  evalQuant,
  evalSetElements,
  evalSetPattern,
  estimateTicketPages,
  explainQuant,
  explainSetExpr,
  filterPracticeProblems,
  filterTickets,
  getCircuitPresetTruthTable,
  getCircuitTruthTable,
  gradeFlowAssignment,
  gradeSTCut,
  mealyToMoore,
  mooreToMealy,
  minimizeDfa,
  negateQuant,
  nfaEpsilonClosure,
  nfaSetAfterKeys,
  nfaWitnessPath,
  parseQuant,
  parseSetExpr,
  parseSetIdentity,
  parseRegex,
  QUANT_PRESETS,
  QUANT_STRUCTURES,
  quantFreeVars,
  quantText,
  SET_IDENTITY_PRESETS,
  SET_PATTERNS,
  SET_PRESETS,
  inclusionExclusion,
  powerSetSample,
  productSample,
  setExprText,
  setRegions,
  regexAcceptsKeys,
  regexText,
  regexToNfaSpec,
  REGEX_PRESETS,
  resolveFlowArcs,
  runDfa,
  runDijkstra,
  runMaxFlow,
  runMealy,
  runMealyTable,
  runMooreTable,
  runMst,
  runNfaSpec,
  runTuringMachine,
  simplifyRegex,
  simulateDfaKeys,
  subsetConstruction,
  subsetToDfaSpec,
  type DfaId,
  type QuantStructure,
  type SetVar,
  type DfaSpec,
  type NfaId,
  type NfaSpec,
} from './mathEngine';
import { buildStandaloneExamHtml } from './htmlExporter';
import {
  SHEET_SEARCH_EXAMPLES,
  collectFormulaEntries,
  groupFormulaEntries,
  matchesSheetTerm,
} from './formulaSheet';
import {
  allocationOf,
  attemptPace,
  clock,
  digestPace,
  isExamAttempt,
  isExamSession,
  lastGradeMap,
  paceOf,
  summarizeAttempts,
  type ExamAttempt,
} from './examStats';
import {
  BOOLEAN_PRESETS,
  DIGRAPH_LIMIT,
  DIGRAPH_PRESETS,
  GRAPH_SANDBOX_PRESETS,
  HAMILTON_PRESETS,
  KMAP_COLS,
  PLANE_PRESETS,
  SANDBOX_HAMILTON_BUDGET,
  SANDBOX_LIMIT,
  SANDBOX_PLATE,
  SANDBOX_STARTERS,
  SANDBOX_STARTER_ORDER,
  SPATIAL_GRAPH_MODELS,
  STANDARD_POST_FUNCTIONS,
  analyzeBoolean3,
  analyzeDiracOre,
  analyzePlaneEmbedding,
  analyzeTorusEmbedding,
  buildSpatialSandboxModel,
  checkKMapCover,
  checkPostCompleteness,
  computeBfsFromVertex,
  computeGraphMetrics,
  directedWalkReport,
  digraphAddVertex,
  digraphConnectivity,
  digraphConverse,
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
  emptySandboxGraph,
  evaluateAnfAt,
  findHamiltonCycle,
  gradeHamiltonWalk,
  greedyColoring,
  hamiltonBadgeSpots,
  HAMILTON_PLATE,
  layoutGraphIn3d,
  listCutVertices,
  listKMapImplicants,
  TORUS_PRESETS,
  heawoodBound,
  project4d,
  rotate4d,
  runHavelHakimi,
  sandboxAddVertex,
  sandboxHasEdge,
  sandboxLabel,
  sandboxRemoveVertex,
  sandboxToggleEdge,
  solveKMap,
  spatialQuality,
  spatialTriangleCost,
  torusDisplacement,
  torusGeodesic,
  validateColoring,
  type Bit,
  type Digraph,
  type PlanePoint,
  type PlanePresetId,
  type TorusPresetId,
} from './labAlgorithms';
import {
  BUILDER_TEMPLATES,
  CIRCUIT_PRESET_ORDER,
  EQUIVALENCE_TARGETS,
  GATE_ORDER,
  analyzeCustomCircuit,
  checkCircuitEquivalence,
  evalGate,
  evalNandSynthesis,
  evalNorSynthesis,
  getSchematicTruthTable,
  getSingleGateTruthTable,
} from './logicGateEngine';

test('compendium contains all 12 tickets, 36 questions, >= 4.5 handwritten pages per ticket, and valid diagram IDs', () => {
  assert.equal(EXAM_TICKETS.length, 12);
  let totalQuestions = 0;

  for (let i = 0; i < EXAM_TICKETS.length; i++) {
    const ticket = EXAM_TICKETS[i];
    assert.equal(ticket.id, i + 1);
    assert.equal(ticket.questions.length, 3);
    totalQuestions += ticket.questions.length;

    const pages = estimateTicketPages(ticket);
    assert.ok(
      pages >= 4.5,
      `Ticket ${ticket.id} must have at least 4.5 handwritten pages (got ${pages})`
    );

    for (const q of ticket.questions) {
      assert.ok(q.sections.length >= 3, `Question ${q.id} should have rich structured content`);
      for (const block of q.sections) {
        if (block.type === 'diagram') {
          assert.ok(
            DIAGRAMS[block.diagramId],
            `Missing diagram asset "${block.diagramId}" referenced in ${q.id}`
          );
        }
      }
    }
  }

  // Every question must send the student somewhere they can practise it, by a named button.
  const labIds = new Set(['spatial3d', 'tm', 'dfa', 'circuit', 'boolean', 'dijkstra', 'graphProps']);
  let strategyCallouts = 0;
  for (const ticket of EXAM_TICKETS) {
    for (const q of ticket.questions) {
      assert.ok(q.labLink && labIds.has(q.labLink), `Question ${q.id} links to no lab`);
      let strategies = 0;
      for (const block of q.sections) {
        if (block.type === 'callout' && block.label === 'Exam Strategy') strategies += 1;
      }
      assert.ok(strategies >= 1, `Question ${q.id} has no Exam Strategy callout`);
      strategyCallouts += strategies;
    }
  }
  assert.equal(strategyCallouts, 37, 'raises when a question gains a second playbook');

  assert.equal(totalQuestions, 36);
});

test('Official Practice Test Bank contains all 30 problems with valid diagrams and filter support', () => {
  assert.equal(PRACTICE_PROBLEMS.length, 30);
  // PracticeBankView.renderPracticeBlock returns null for any other block type.
  const renderable = new Set(['prose', 'theorem', 'solution', 'table', 'callout', 'diagram']);
  const labs = new Set(['spatial3d', 'tm', 'dfa', 'circuit', 'boolean', 'dijkstra', 'graphProps']);
  PRACTICE_PROBLEMS.forEach((p, idx) => {
    assert.equal(p.number, idx + 1);
    assert.ok(p.solutionBlocks.length >= 1);
    assert.ok(p.prompt.length > 20, `Thin prompt on ${p.id}`);
    assert.ok(p.finalAnswerSummary.length > 10, `Thin summary on ${p.id}`);
    p.solutionBlocks.forEach((b) => {
      assert.ok(renderable.has(b.type), `Practice problem ${p.id} uses unrenderable block "${b.type}"`);
      if (b.type === 'diagram') assert.ok(DIAGRAMS[b.diagramId], `Missing inline diagram ${b.diagramId}`);
    });
    if (p.diagramId) {
      assert.ok(DIAGRAMS[p.diagramId], `Missing practice diagram ${p.diagramId}`);
    }
    if (p.labLink) assert.ok(labs.has(p.labLink), `Unknown lab link ${p.labLink} on ${p.id}`);
  });
  assert.equal(filterPracticeProblems(PRACTICE_PROBLEMS, '', 'graphs').length, 9);
  assert.equal(filterPracticeProblems(PRACTICE_PROBLEMS, '', 'logic').length, 12);
  assert.equal(filterPracticeProblems(PRACTICE_PROBLEMS, '', 'sets').length, 3);
  assert.equal(filterPracticeProblems(PRACTICE_PROBLEMS, '', 'automata').length, 6);
  assert.equal(
    filterPracticeProblems(PRACTICE_PROBLEMS, '', 'all').length,
    PRACTICE_PROBLEMS.length
  );
  assert.equal(filterPracticeProblems(PRACTICE_PROBLEMS, '241', 'all').length, 1);
});

test('Turing machine simulator accurately executes original and course exam supplement programs', () => {
  const inc11 = runTuringMachine('increment', '1011');
  assert.equal(inc11.valid, true);
  assert.equal(inc11.finalTape, '1100');

  const inc7 = runTuringMachine('increment', '111');
  assert.equal(inc7.finalTape, '1000');

  // Ticket 5 Exam: Prepend 0 to 101 -> 0101 in 2 steps
  const pre0 = runTuringMachine('prepend0', '101');
  assert.equal(pre0.valid, true);
  assert.equal(pre0.finalTape, '0101');
  assert.equal(pre0.haltedState, 'S0');
  assert.equal(pre0.steps.length, 3); // steps 0, 1, 2 (HALT)

  // Ticket 10 Exam: Word Copier aa -> aaBaa
  const copy = runTuringMachine('wordCopy', 'aa');
  assert.equal(copy.valid, true);
  assert.equal(copy.finalTape, 'aaBaa');
  assert.equal(copy.haltedState, 'S0');

  // Ticket 11: 1^x 0 1^y and Exam 1^{n+1} * 1^{m+1}
  const unary = runTuringMachine('unaryAdd', '110111');
  assert.equal(unary.finalTape, '11111');

  const unaryStar12 = runTuringMachine('unaryStar', '11*111');
  assert.equal(unaryStar12.valid, true);
  assert.equal(unaryStar12.finalTape, '1111'); // 1 + 2 = 3 -> 1^4

  const unaryStar02 = runTuringMachine('unaryStar', '1*111');
  assert.equal(unaryStar02.valid, true);
  assert.equal(unaryStar02.finalTape, '111'); // 0 + 2 = 2 -> 1^3

  assert.equal(runTuringMachine('parity', '1010').haltedState, 'S0');
  assert.equal(runTuringMachine('parity', '111').haltedState, 'S3');
  assert.equal(runTuringMachine('increment', '102').valid, false);

  // Verify Turing Machine steps use S-states and quintuple format (no q-states or δ)
  for (const step of inc11.steps) {
    assert.ok(/^S\d+$/.test(step.state), `Expected S-state, got ${step.state}`);
    assert.ok(!step.rule.includes('δ('), `Unexpected δ( in TM rule: ${step.rule}`);
  }
});

test('DFA and Mealy FSM simulators match all course supplement examples accurately', () => {
  const ends01Ok = runDfa('ends01', '1001');
  assert.equal(ends01Ok.accepted, true);
  assert.ok(ends01Ok.trace.every((st) => st.fromState.startsWith('s') && st.toState.startsWith('s')));
  assert.equal(runDfa('ends01', '0110').accepted, false);

  // Ticket 6 Exam L={1^n}
  assert.equal(runDfa('allOnes', '').accepted, true);
  assert.equal(runDfa('allOnes', '1111').accepted, true);
  assert.equal(runDfa('allOnes', '101').accepted, false);

  // FSM-with-NO-output supplement
  assert.equal(runDfa('contains00', '10011').accepted, true);
  assert.equal(runDfa('contains00', '10101').accepted, false);
  assert.equal(runDfa('noBB', 'abca').accepted, true);
  assert.equal(runDfa('noBB', 'abba').accepted, false);

  assert.equal(runDfa('div3', '110').accepted, true);
  assert.equal(runDfa('identifier', 'x42').accepted, true);

  // Mealy: Ticket 6 "111" detector (10111 -> 00001)
  const m111 = runMealy('threeOnes', '10111');
  assert.equal(m111.valid, true);
  assert.equal(m111.outputString, '00001');

  // Mealy: Unit-Delay Machine (1101 -> 0110)
  const mDelay = runMealy('unitDelay', '1101');
  assert.equal(mDelay.outputString, '0110');

  // Mealy: Serial Binary Adder (53 + 22 = 75 -> 110101 + 010110 = 1001011)
  const mAdd = runMealy('binaryAdder', '110101 + 010110');
  assert.equal(mAdd.valid, true);
  assert.equal(mAdd.outputString, '1001011');
});

test('Every preset DFA table recognises exactly its stated language and is already minimal', () => {
  const ids = Object.keys(DFA_SPECS) as DfaId[];
  assert.equal(ids.length, 6);
  for (const id of ids) {
    const spec = DFA_SPECS[id];
    let words = 0;
    let level = 1;
    for (let len = 0; len <= 6; len++) {
      words += level;
      level *= spec.classes.length;
    }
    const check = checkDfaAgainstLanguage(spec, 6);
    assert.equal(check.tested, words, `${id} did not enumerate every word up to length 6`);
    assert.deepEqual(check.mismatches, [], `${id} disagrees with its own language definition`);
    const min = minimizeDfa(spec);
    assert.deepEqual(min.unreachable, [], `${id} carries an unreachable state`);
    assert.equal(min.merged, 0, `${id} should already be minimal`);
    assert.equal(min.minimal, true);
    assert.equal(min.wordMismatches, 0, `${id} reduction changed the language`);
  }
});

test('DFA minimizer drops unreachable states and merges equivalent ones without changing the language', () => {
  const bloated: DfaSpec = {
    ...DFA_SPECS.ends01,
    states: ['s₀', 's₁', 's₂', 's₃', 's₄'],
    delta: {
      's₀': { '0': 's₁', '1': 's₀' },
      's₁': { '0': 's₁', '1': 's₂' },
      's₂': { '0': 's₃', '1': 's₀' },
      's₃': { '0': 's₁', '1': 's₂' },
      's₄': { '0': 's₄', '1': 's₄' },
    },
  };
  const min = minimizeDfa(bloated);
  assert.deepEqual(min.unreachable, ['s₄']);
  assert.equal(min.classes.length, 3);
  assert.ok(min.classes.some((block) => block.join(',') === 's₁,s₃'));
  assert.equal(min.merged, 1);
  assert.equal(min.minimal, false);
  assert.ok(min.wordsChecked > 0);
  assert.equal(min.wordMismatches, 0);
  assert.equal(min.rounds[0].blocks.length, 2);
  assert.equal(min.rounds[min.rounds.length - 1].changed, false);
  assert.ok(checkDfaAgainstLanguage(min.reduced, 6).ok);

  let mismatches = 0;
  const walk = (keys: string[]) => {
    const before = bloated.accepting.includes(simulateDfaKeys(bloated, keys));
    const after = min.reduced.accepting.includes(simulateDfaKeys(min.reduced, keys));
    if (before !== after) mismatches += 1;
    if (keys.length < 7) for (const bit of ['0', '1']) walk([...keys, bit]);
  };
  walk([]);
  assert.equal(mismatches, 0);
  assert.equal(
    min.reduced.accepting.includes(simulateDfaKeys(min.reduced, ['1', '0', '0', '1'])),
    runDfa('ends01', '1001').accepted
  );
});

test('Logic circuit evaluator matches algebraic simplifications for Ticket 8 Fig 8.2, Ticket 8 Exam, and Test #3', () => {
  const table = getCircuitTruthTable();
  assert.equal(table.length, 8);
  const expected = [0, 1, 1, 0, 1, 0, 1, 0];
  table.forEach((row, idx) => {
    assert.equal(row.y, expected[idx]);
    assert.equal(row.y, row.simplifiedY);
  });
  assert.equal(evaluateCircuit(1, 1, 0).y, 1);

  // Test #3: (p ∨ ¬r) ∧ (¬p ∨ (q ∨ ¬r)) ≡ ¬r ∨ (p ∧ q)
  const test3Table = getCircuitPresetTruthTable('test3');
  assert.equal(test3Table.length, 8);
  test3Table.forEach((row) => assert.equal(row.output, row.simplified));
  assert.equal(evaluateCircuitPreset('test3', 1, 0, 1).output, 0);
  assert.equal(evaluateCircuitPreset('test3', 1, 1, 1).output, 1);

  // Ticket 8 Exam: (p ∧ ¬q) ∨ ¬r -> 0 only on 001, 011, 111
  const t8Exam = getCircuitPresetTruthTable('ticket8Exam');
  assert.deepEqual(
    t8Exam.map((r) => r.output),
    [1, 0, 1, 0, 1, 1, 1, 0]
  );
});

test('All 5 Dijkstra presets and MST algorithms (=24) compute exact optima', () => {
  const rMain = runDijkstra('A', 'compendium');
  assert.equal(rMain.finalDistances.F, 13);
  assert.deepEqual(rMain.shortestPathTo('F'), ['A', 'C', 'B', 'D', 'E', 'F']);

  const rDag = runDijkstra('0', 'ticket2Exam');
  assert.equal(rDag.finalDistances['7'], 11);
  assert.deepEqual(rDag.shortestPathTo('7'), ['0', '1', '4', '7']);

  const rTest16 = runDijkstra('a', 'test16');
  assert.equal(rTest16.finalDistances.z, 6);
  assert.deepEqual(rTest16.shortestPathTo('z'), ['a', 'd', 'e', 'z']);

  // Course Lecture 6-vertex undirected graph (More_shortest_path)
  const rLec6 = runDijkstra('A', 'courseLecture6');
  assert.equal(rLec6.finalDistances.D, 20);
  assert.equal(rLec6.finalDistances.E, 20);
  assert.deepEqual(rLec6.shortestPathTo('E'), ['A', 'C', 'F', 'E']);

  // Course Lecture 8-vertex directed graph (More_shortest_path)
  const rLec8 = runDijkstra('A', 'courseLecture8');
  assert.equal(rLec8.finalDistances.H, 7);
  assert.deepEqual(rLec8.shortestPathTo('H'), ['A', 'D', 'G', 'H']);

  const mstK = runMst('kruskal');
  assert.equal(mstK.finalEdgeIds.length, 5);
  assert.equal(mstK.totalWeight, 24);

  const mstR = runMst('reverseDelete');
  assert.equal(mstR.finalEdgeIds.length, 5);
  assert.equal(mstR.totalWeight, 24);
});

test('filterTickets narrows results by search query and question kind', () => {
  const dijkstraMatches = filterTickets(EXAM_TICKETS, 'Dijkstra', 'all');
  assert.equal(dijkstraMatches.length, 1);
  assert.equal(dijkstraMatches[0].id, 2);

  const turingMatches = filterTickets(EXAM_TICKETS, 'Turing', 'practical');
  assert.ok(turingMatches.some((t) => t.id === 5));
  assert.ok(turingMatches.some((t) => t.id === 11));
});

test('buildStandaloneExamHtml starts the export in the app theme and labels the toggle for the opposite mode', () => {
  const light = buildStandaloneExamHtml(EXAM_TICKETS, DIAGRAMS, PRACTICE_PROBLEMS);
  const dark = buildStandaloneExamHtml(EXAM_TICKETS, DIAGRAMS, PRACTICE_PROBLEMS, 'dark');
  assert.ok(light.includes('<html lang="en" data-theme="light">'));
  assert.ok(dark.includes('<html lang="en" data-theme="dark">'));
  assert.ok(dark.includes('>Light Mode</button>'));
  assert.ok(light.includes('>Dark Mode</button>'));
});

test('buildStandaloneExamHtml exports complete offline HTML with Dark Mode, course symbols, all 12 tickets, Practice Appendix, and embedded SVGs', () => {
  const html = buildStandaloneExamHtml(EXAM_TICKETS, DIAGRAMS, PRACTICE_PROBLEMS);
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('id="ticket-1"'));
  assert.ok(html.includes('id="ticket-12"'));
  assert.ok(html.includes('id="practice-appendix"'));
  assert.ok(html.includes('id="tp-16"'));
  assert.ok(html.includes('id="tp-30"'));
  assert.ok(html.includes('id="formula-sheet"'));
  assert.ok(html.includes('Formula &amp; Theorem Sheet (46)'));
  assert.equal((html.match(/class="sheet-kind"/g) || []).length, 46);
  // Every entry links to the answer it was collected from, and no link may be dead.
  assert.equal((html.match(/class="sheet-jump"/g) || []).length, 46);
  const sheetTargets = Array.from(
    html.matchAll(/class="sheet-jump" href="#([^"]+)"/g),
    (m) => m[1]
  );
  assert.equal(sheetTargets.length, 46);
  assert.ok(sheetTargets.includes('t10-q2'), 'Ticket 10 Q2 entry must link to its worked answer');
  assert.ok(sheetTargets.includes('t8-q1'), 'Ticket 8 Q1 entry must link to its worked answer');
  assert.ok(sheetTargets.includes('t6-q2'), 'Ticket 6 Q2 minimisation rule must link to its answer');
  assert.ok(sheetTargets.includes('t7-q1'), 'Ticket 7 Q1 MST formula must link to its answer');
  assert.ok(html.includes('Myhill–Nerode Minimisation'));
  assert.ok(html.includes('O(|E| log |E|)'));
  for (const target of sheetTargets) {
    assert.ok(html.includes(`id="${target}"`), `sheet link #${target} has no target in the document`);
  }
  assert.ok(html.includes('Kuratowski'));
  assert.ok(html.includes('Petersen'));
  assert.ok(html.includes('[data-theme="dark"]'));
  assert.ok(html.includes('toggleTheme()'));
  assert.ok(html.includes('<svg viewBox='));
  assert.ok(html.length > 75000, `Expected substantial expanded HTML output (got ${html.length} bytes)`);

  // Strictly offline: no remote fonts, API paths, or loaded assets. The footer's school link
  // is the only external href, and it is a link the reader chooses to follow, never a fetch.
  assert.ok(!html.includes('fonts.googleapis'), 'Exported HTML must not reference Google Fonts');
  assert.ok(!html.includes('fonts.gstatic'), 'Exported HTML must not reference gstatic');
  assert.ok(!html.includes('/api/'), 'Exported HTML must not reference /api/ routes');
  const externalUrls = (html.match(/https?:\/\/[^\s"'<>]+/g) || []).filter(
    (u) => u !== 'http://www.w3.org/2000/svg' && u !== 'https://sias.lv'
  );
  assert.deepEqual(externalUrls, [], `Unexpected external URLs in offline HTML: ${externalUrls.join(', ')}`);
  assert.ok(html.includes('<footer class="doc-foot">'), 'Exported HTML needs the credit footer');
  assert.ok(html.includes('&copy; 2026'), 'Exported footer needs the 2026 line');
  assert.equal((html.match(/https:\/\/sias\.lv/g) || []).length, 1, 'The school link appears exactly once');

  // Course notation consistency: no legacy q-states, transition δ(s,...), or deg(...)
  assert.ok(
    !/(q₀|q₁|q₂|q₃|q_acc|q_rej|q_dead|q_f|q_even|q_odd|δ\([^G]|deg⁻|deg⁺|deg\()/.test(html),
    'Exported HTML must use supplement symbols (S-states, s-states, f(...), d(v))'
  );
});

test('Boolean ANF, Post closed-class analyzer, and functional completeness engine are mathematically exact', () => {
  // Verify ANF evaluation reproduces the exact truth vector on all 8 inputs for every preset
  for (const preset of BOOLEAN_PRESETS) {
    const analysis = analyzeBoolean3(preset.vector);
    for (let i = 0; i < 8; i++) {
      const x = ((i >> 2) & 1) as 0 | 1;
      const y = ((i >> 1) & 1) as 0 | 1;
      const z = (i & 1) as 0 | 1;
      assert.equal(
        evaluateAnfAt(analysis.anfCoefficients, x, y, z),
        preset.vector[i],
        `ANF mismatch on preset ${preset.id} at (${x},${y},${z})`
      );
    }
  }

  // Ticket 7 Q2 f₂ = (x → y) ∧ ¬(y ⊕ z) = (1,0,0,1,0,0,0,1): exact Zhegalkin polynomial
  const f2 = analyzeBoolean3([1, 0, 0, 1, 0, 0, 0, 1]);
  assert.equal(f2.anf, '1 ⊕ z ⊕ y ⊕ x ⊕ xz ⊕ xy ⊕ xyz');
  assert.deepEqual(f2.postClasses, { T0: false, T1: true, S: false, M: false, L: false });

  // Majority Maj(x,y,z) = (0,0,0,1,0,1,1,1) is T0, T1, Self-Dual, Monotone, Non-Linear
  const maj = analyzeBoolean3([0, 0, 0, 1, 0, 1, 1, 1]);
  assert.deepEqual(maj.postClasses, { T0: true, T1: true, S: true, M: true, L: false });
  assert.equal(maj.dualVector.join(''), '00010111');

  // Linear XOR x ⊕ y ⊕ z = (0,1,1,0,1,0,0,1) is T0, T1, Self-Dual, Non-Monotone, Linear
  const xor3 = analyzeBoolean3([0, 1, 1, 0, 1, 0, 0, 1]);
  assert.deepEqual(xor3.postClasses, { T0: true, T1: true, S: true, M: false, L: true });
  assert.equal(xor3.anf, 'z ⊕ y ⊕ x');

  // Post Functional Completeness Criterion
  const pick = (ids: string[]) => STANDARD_POST_FUNCTIONS.filter((fn) => ids.includes(fn.id));
  assert.equal(checkPostCompleteness(pick(['imp', 'c0'])).complete, true);
  assert.equal(checkPostCompleteness(pick(['xor', 'and', 'c1'])).complete, true);
  assert.equal(checkPostCompleteness(pick(['nand'])).complete, true);
  const linearOnly = checkPostCompleteness(pick(['xor', 'c1', 'not']));
  assert.equal(linearOnly.complete, false);
  assert.deepEqual(linearOnly.trappedClasses, ['L']);
  const monotoneOnly = checkPostCompleteness(pick(['and', 'or', 'c0', 'c1']));
  assert.equal(monotoneOnly.complete, false);
  assert.deepEqual(monotoneOnly.trappedClasses, ['M']);
});

test('Karnaugh map engine recovers the course minimal DNFs and the true optimum on every 3-variable function', () => {
  const BAR = String.fromCharCode(0x0304);
  const lit = (v: 'x' | 'y' | 'z', on: boolean) => (on ? v : v + BAR);
  const join = (...terms: string[]) => terms.join(' \u2228 ');
  const preset = (id: string) => BOOLEAN_PRESETS.find((p) => p.id === id)!.vector as Bit[];
  const onesOf = (v: readonly Bit[]) => v.flatMap((b, i) => (b ? [i] : []));

  // Ticket 7 Q2 worked answer: f2 = 1 on m0, m3, m7.
  const f2 = solveKMap(preset('t7-f2'));
  assert.deepEqual(onesOf(preset('t7-f2')), [0, 3, 7]);
  assert.deepEqual(f2.primes.map((p) => p.term), [lit('x', false) + lit('y', false) + lit('z', false), 'yz']);
  assert.equal(f2.expression, join(lit('x', false) + lit('y', false) + lit('z', false), 'yz'));
  assert.deepEqual(f2.essentialIds, f2.primes.map((p) => p.id));
  assert.deepEqual([f2.bestTermCount, f2.bestLiteralCount, f2.best.length], [2, 5, 1]);

  // Ticket 7 exam variant m0,m2,m6,m7: yz-bar is a legal prime but redundant in the minimum.
  const t7 = solveKMap(preset('t7-exam'));
  assert.deepEqual(
    t7.primes.map((p) => p.term),
    [lit('x', false) + lit('z', false), lit('y', true) + lit('z', false), lit('x', true) + lit('y', true)]
  );
  assert.equal(t7.expression, join(lit('x', false) + lit('z', false), lit('x', true) + lit('y', true)));
  assert.equal(t7.bestTermCount, 2);
  assert.equal(t7.bestLiteralCount, 4);
  assert.equal(t7.best.length, 1);
  assert.equal(t7.essentialIds.length, 2);
  const redundant = t7.primes.find((p) => !t7.essentialIds.includes(p.id))!;
  assert.equal(checkKMapCover(preset('t7-exam'), t7.primes).equivalent, true);
  assert.equal(
    solveKMap(preset('t7-exam')).best.some((cover) => cover.some((t) => t.id === redundant.id)),
    false
  );

  // Majority / consensus: three essential pairs, no way down from 6 literals.
  const maj = solveKMap(preset('maj'));
  assert.deepEqual(maj.primes.map((p) => p.term), ['yz', 'xz', 'xy']);
  assert.deepEqual([maj.bestTermCount, maj.bestLiteralCount, maj.essentialIds.length], [3, 6, 3]);

  // Parity: no two 1-cells are adjacent, so every prime is a lone minterm.
  const parity = solveKMap(preset('parity3'));
  assert.deepEqual(onesOf(preset('parity3')), [1, 2, 4, 7]);
  assert.deepEqual(parity.primes.map((p) => p.size), [1, 1, 1, 1]);
  assert.deepEqual([parity.bestTermCount, parity.bestLiteralCount], [4, 12]);

  // Sheffer stroke: three quads, and De Morgan falls out at 3 literals.
  const nand = solveKMap(preset('nand3'));
  assert.deepEqual(nand.primes.map((p) => p.term), [lit('x', false), lit('y', false), lit('z', false)]);
  assert.equal(nand.expression, join(lit('x', false), lit('y', false), lit('z', false)));
  assert.deepEqual([nand.bestTermCount, nand.bestLiteralCount], [3, 3]);

  // Ticket 8 network function: (x and not y) or not z.
  const t8 = solveKMap(preset('t8-exam'));
  assert.equal(t8.expression, join(lit('z', false), lit('x', true) + lit('y', false)));
  assert.deepEqual([t8.bestTermCount, t8.bestLiteralCount, t8.essentialIds.length], [2, 3, 2]);

  // Degenerate maps.
  const zeros = solveKMap([0, 0, 0, 0, 0, 0, 0, 0] as Bit[]);
  assert.equal(zeros.expression, '0');
  assert.deepEqual(zeros.primes, []);
  assert.deepEqual(zeros.best, []);
  const ones = solveKMap([1, 1, 1, 1, 1, 1, 1, 1] as Bit[]);
  assert.equal(ones.expression, '1');
  assert.deepEqual([ones.primes.length, ones.bestTermCount, ones.bestLiteralCount], [1, 1, 0]);

  // The cyclic prime-implicant chart: nothing is forced, two covers tie at 3 terms / 6 literals.
  const cyclic = solveKMap([1, 1, 1, 0, 0, 1, 1, 1] as Bit[]);
  assert.equal(cyclic.primes.length, 6);
  assert.deepEqual(cyclic.primes.map((p) => p.size), [2, 2, 2, 2, 2, 2]);
  assert.deepEqual(cyclic.essentialIds, []);
  assert.deepEqual([cyclic.bestTermCount, cyclic.bestLiteralCount, cyclic.best.length], [3, 6, 2]);

  // Gray layout of the plate: adjacent columns and the two rows differ in exactly one letter.
  const grid = f2.grid;
  assert.deepEqual(grid, [[0, 1, 3, 2], [4, 5, 7, 6]]);
  for (let c = 0; c + 1 < 4; c++) {
    assert.equal(KMAP_COLS[c], (grid[0][c] & 3).toString(2).padStart(2, '0'));
    const flip = grid[0][c] ^ grid[0][c + 1];
    assert.equal(flip & (flip - 1), 0);
    assert.equal(grid[1][c], grid[0][c] + 4);
  }

  // Independent ground truth: maximal terms by set inclusion (not single-letter relaxation),
  // then the smallest cover searched over that chart.
  const terms: Array<{ cells: number[]; lits: number }> = [];
  for (let mask = 0; mask < 8; mask++) {
    for (let values = 0; values < 8; values++) {
      if (values & ~mask) continue;
      const cells: number[] = [];
      for (let i = 0; i < 8; i++) if ((i & mask) === (values & mask)) cells.push(i);
      terms.push({ cells, lits: (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1) });
    }
  }
  for (let v = 0; v < 256; v++) {
    const vector = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ((v >> i) & 1) as Bit);
    const ones = onesOf(vector);
    const sol = solveKMap(vector);
    if (ones.length === 0) {
      assert.equal(sol.expression, '0');
      continue;
    }
    const legal = terms.filter((t) => t.cells.every((c) => vector[c] === 1));
    const chart = legal.filter(
      (p) => !legal.some((q) => q !== p && q.cells.length > p.cells.length && p.cells.every((c) => q.cells.includes(c)))
    );
    let bestTerms = Infinity;
    let bestLits = Infinity;
    for (let combo = 1; combo < 1 << chart.length; combo++) {
      const sel = chart.filter((_, j) => combo & (1 << j));
      const count = sel.length;
      const lits = sel.reduce((a, t) => a + t.lits, 0);
      if (count > bestTerms || (count === bestTerms && lits >= bestLits)) continue;
      if (!ones.every((c) => sel.some((t) => t.cells.includes(c)))) continue;
      bestTerms = count;
      bestLits = lits;
    }
    assert.deepEqual(
      [sol.bestTermCount, sol.bestLiteralCount],
      [bestTerms, bestLits],
      `${v}: optimum over the independent chart`
    );
    const reach = new Set(sol.primes.flatMap((p) => p.cells));
    assert.ok(ones.every((c) => reach.has(c)), `${v}: 1-cell unreachable by primes`);
    for (const cover of sol.best) {
      assert.deepEqual(
        [...new Set(cover.flatMap((t) => t.cells))].sort((a, b) => a - b),
        ones,
        `${v}: cover ${cover.map((t) => t.term)} does not reproduce f`
      );
    }
    assert.equal(checkKMapCover(vector, sol.best[0]).equivalent, true, `${v}: own cover rejected`);
  }

  // Every listed implicant really implies f = 1, and only maximal ones are called prime.
  const imp = listKMapImplicants(preset('t7-exam'));
  assert.ok(imp.every((t) => t.cells.every((c) => preset('t7-exam')[c] === 1)));
  assert.ok(imp.length > t7.primes.length);
  for (const p of t7.primes) {
    assert.ok(!imp.some((q) => q.cells.length > p.cells.length && p.cells.every((c) => q.cells.includes(c))));
  }

  // The student checker rejects a short cover and a block that fires on a 0-cell.
  const short = checkKMapCover(preset('t7-f2'), [f2.primes[1]]);
  assert.equal(short.equivalent, false);
  assert.deepEqual(short.missing, [0]);
  const doctored = { ...f2.primes[1], cells: [3, 7, 4] };
  const wrong = checkKMapCover(preset('t7-f2'), [f2.primes[0], doctored]);
  assert.equal(wrong.equivalent, false);
  assert.deepEqual(wrong.extra, [4]);
  assert.equal(checkKMapCover(preset('t7-f2'), f2.primes).equivalent, true);
});

test('Graph metrics, coloring validation, and Havel-Hakimi algorithm match all course examples', () => {
  const c9 = GRAPH_SANDBOX_PRESETS.center9;
  const m9 = computeGraphMetrics(c9.nodes, c9.edges);
  assert.equal(m9.radius, 3);
  assert.equal(m9.diameter, 5);
  assert.deepEqual(m9.center, ['C', 'E', 'F']);
  assert.equal(m9.handshakingSum, 2 * c9.edges.length);

  const t7 = GRAPH_SANDBOX_PRESETS.tree7;
  const m7 = computeGraphMetrics(t7.nodes, t7.edges);
  assert.equal(m7.radius, 2);
  assert.equal(m7.diameter, 4);
  assert.deepEqual(m7.center, ['v₃']);

  const bt = GRAPH_SANDBOX_PRESETS.bowtie;
  assert.equal(computeGraphMetrics(bt.nodes, bt.edges).eulerStatus, 'circuit');

  const p4 = GRAPH_SANDBOX_PRESETS.p4;
  assert.equal(computeGraphMetrics(p4.nodes, p4.edges).eulerStatus, 'trail');
  const colOk = validateColoring(p4.nodes, p4.edges, { '1': 0, '2': 1, '3': 0, '4': 1 });
  assert.equal(colOk.isCompleteAndProper, true);
  assert.equal(colOk.colorsUsed, 2);

  // Havel-Hakimi: graphical, non-graphical (Ticket 4 Q2), and odd-sum (Ticket 9 Q2)
  assert.equal(runHavelHakimi([4, 3, 3, 2, 2, 2]).graphical, true);
  assert.equal(runHavelHakimi([5, 5, 3, 2, 2, 1]).graphical, false);
  assert.equal(runHavelHakimi([3, 3, 3, 3, 3, 3, 3]).graphical, false);
});

test('Havel-Hakimi trace reports each intermediate sequence it actually produced', () => {
  const small = runHavelHakimi([3, 3, 2, 2, 2]);
  assert.deepEqual(
    small.steps.map((s) => s.before),
    [[3, 3, 2, 2, 2], [2, 2, 1, 1], [1, 1, 0]]
  );
  assert.deepEqual(
    small.steps.map((s) => s.after),
    [[2, 2, 1, 1], [1, 1, 0], [0, 0]]
  );

  // Each row is shown in the table, so a later step must never rewrite an earlier one.
  for (const seq of [[5, 5, 4, 4, 3, 3, 2, 2], [4, 4, 4, 4, 2], [4, 3, 3, 2, 2, 2]]) {
    const run = runHavelHakimi(seq);
    assert.equal(run.steps[0].before.join(','), [...seq].sort((a, b) => b - a).join(','));
    for (let i = 0; i + 1 < run.steps.length; i++) {
      assert.equal(
        run.steps[i].after.join(','),
        run.steps[i + 1].before.join(','),
        `step ${i + 1} of ${seq.join(',')} breaks the trace chain`
      );
    }
  }
});

test('Plane workbench reads faces, Euler characteristic, crossings and the geometric dual off every preset', () => {
  interface Want {
    v: number;
    e: number;
    r: number;
    cross: number;
    loops: number;
    dualV: number;
    dualE: number;
    faceDegs?: number[];
  }
  const want: Record<PlanePresetId, Want> = {
    wheel5: { v: 6, e: 10, r: 6, cross: 0, loops: 0, dualV: 6, dualE: 10, faceDegs: [3, 3, 3, 3, 3, 5] },
    k4: { v: 4, e: 6, r: 4, cross: 0, loops: 0, dualV: 4, dualE: 6, faceDegs: [3, 3, 3, 3] },
    bowtie: { v: 5, e: 6, r: 3, cross: 0, loops: 0, dualV: 3, dualE: 6, faceDegs: [3, 3, 6] },
    p4: { v: 4, e: 3, r: 1, cross: 0, loops: 3, dualV: 1, dualE: 3, faceDegs: [6] },
    cube: { v: 8, e: 12, r: 6, cross: 0, loops: 0, dualV: 6, dualE: 12, faceDegs: [4, 4, 4, 4, 4, 4] },
    octahedron: {
      v: 6, e: 12, r: 8, cross: 0, loops: 0, dualV: 8, dualE: 12,
      faceDegs: [3, 3, 3, 3, 3, 3, 3, 3],
    },
    k5: { v: 5, e: 10, r: 0, cross: 5, loops: 0, dualV: 0, dualE: 0 },
    k33: { v: 6, e: 9, r: 0, cross: 9, loops: 0, dualV: 0, dualE: 0 },
  };
  const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);
  const ids = Object.keys(PLANE_PRESETS) as PlanePresetId[];
  assert.equal(ids.length, 8);

  const runs: Record<string, ReturnType<typeof analyzePlaneEmbedding>> = {};
  for (const id of ids) {
    const g = PLANE_PRESETS[id];
    const w = want[id];
    const a = analyzePlaneEmbedding(g.nodes, g.edges, g.coords);
    runs[id] = a;
    assert.equal(a.v, w.v, `${id} vertices`);
    assert.equal(a.e, w.e, `${id} edges`);
    assert.equal(a.r, w.r, `${id} regions`);
    assert.equal(a.crossings.length, w.cross, `${id} crossings`);
    assert.equal(a.loops, w.loops, `${id} dual loops`);
    assert.equal(a.dualNodes.length, w.dualV, `${id} dual vertices`);
    assert.equal(a.dualEdges.length, w.dualE, `${id} dual edges`);
    assert.equal(a.crossingFree, w.cross === 0, `${id} crossing-free flag`);
    assert.equal(a.eulerOk, w.cross === 0, `${id} Euler verdict`);
    if (w.faceDegs) assert.deepEqual(sorted(a.degrees), w.faceDegs, `${id} face degrees`);
    if (a.crossingFree) {
      assert.equal(a.faces.filter((f) => f.outer).length, 1, `${id} has exactly one outer region`);
      assert.equal(a.euler, a.eulerTarget, `${id} v − e + r = 1 + c`);
      assert.equal(a.degrees.reduce((x, y) => x + y, 0), 2 * a.e, `${id} Σ deg(face) = 2e`);
      assert.equal(a.dualNodes.length, a.r, `${id} one dual vertex per region`);
      assert.equal(a.dualEdges.length, a.e, `${id} one dual edge per border`);
      for (const d of a.dualEdges) {
        assert.ok(a.faces.some((f) => f.id === d.from) && a.faces.some((f) => f.id === d.to));
      }
    }
  }

  // Cube ↔ octahedron are a genuine dual pair: each other's vertex and region counts swap.
  assert.equal(runs.cube.dualNodes.length, runs.octahedron.v);
  assert.equal(runs.cube.dualEdges.length, runs.octahedron.e);
  assert.equal(runs.octahedron.dualNodes.length, runs.cube.v);
  assert.equal(runs.octahedron.dualEdges.length, runs.cube.e);
  assert.equal(runs.cube.r, runs.octahedron.v);
  assert.equal(runs.octahedron.r, runs.cube.v);

  // Wheel W5 and K4 are self-dual, so the dual keeps v and e.
  for (const id of ['wheel5', 'k4'] as PlanePresetId[]) {
    assert.equal(runs[id].dualNodes.length, runs[id].v, `${id} self-dual`);
    assert.equal(runs[id].dualEdges.length, runs[id].e, `${id} self-dual`);
  }

  // (G*)* for a bridge-free 3-connected drawing: feed the dual back through the same analyser.
  const k4a = runs.k4;
  const k4b = analyzePlaneEmbedding(
    k4a.dualNodes.map((n) => n.id),
    k4a.dualEdges.map((d) => ({ u: d.from, v: d.to })),
    Object.fromEntries(k4a.dualNodes.map((n) => [n.id, n.point]))
  );
  assert.equal(k4b.v, 4);
  assert.equal(k4b.e, 6);
  assert.equal(k4b.r, 4);
  assert.equal(k4b.eulerOk, true);

  // A rigid slide of the whole drawing changes nothing combinatorial.
  const wheel = PLANE_PRESETS.wheel5;
  const shifted = Object.fromEntries(
    Object.entries(wheel.coords).map(([k, p]) => [k, { x: p.x + 13, y: p.y + 7 }])
  );
  const shiftedRun = analyzePlaneEmbedding(wheel.nodes, wheel.edges, shifted);
  assert.deepEqual(sorted(shiftedRun.degrees), sorted(runs.wheel5.degrees));
  assert.equal(shiftedRun.crossings.length, 0);
  assert.equal(shiftedRun.eulerOk, true);

  // Dragging the hub outside the rim breaks the embedding, so regions stop being defined.
  const stranded = Object.fromEntries(
    Object.entries(wheel.coords).map(([k, p]) => [k, k === 'h' ? { x: p.x, y: 30 } : p])
  );
  const strandedRun = analyzePlaneEmbedding(wheel.nodes, wheel.edges, stranded);
  assert.ok(strandedRun.crossings.length > 0, 'hub outside the rim must cross the rim');
  assert.equal(strandedRun.r, 0);
  assert.equal(strandedRun.dualNodes.length, 0);
  assert.equal(strandedRun.eulerOk, false);
});

test('All 12 3D Spatial Graph models satisfy Euler formula, proper colorings, Dual G*, Eulerian circuits, Hamiltonian cycles/paths, and Max-Flow conservation', () => {
  const allModels = Object.values(SPATIAL_GRAPH_MODELS);
  assert.equal(allModels.length, 12);

  for (const model of allModels) {
    const vIds = new Set(model.vertices.map((v) => v.id));
    assert.equal(vIds.size, model.vertices.length, `Duplicate vertex id in ${model.id}`);

    const edgeLookup = new Set<string>();
    for (const e of model.edges) {
      edgeLookup.add(`${e.u}::${e.v}`);
      edgeLookup.add(`${e.v}::${e.u}`);
    }

    // Euler's formula on planar polyhedra & tree
    if (model.planar && model.eulerFaces) {
      assert.equal(
        model.vertices.length - model.edges.length + model.eulerFaces,
        2,
        `Euler formula v - e + r = 2 failed for ${model.id}`
      );
    }

    // Non-planar models must carry the counting bound they break (the lab prints it verbatim)
    if (!model.planar && !model.isFlowNetwork) {
      assert.ok(model.planarityProof, `${model.id} is non-planar but has no planarityProof`);
    }

    // Proper coloring verification (arc direction ignored: a colouring is on the underlying graph)
    {
      const colorMap: Record<string, number> = {};
      for (const v of model.vertices) colorMap[v.id] = v.colorGroup;
      const val = validateColoring(
        model.vertices.map((v) => v.id),
        model.edges,
        colorMap
      );
      assert.equal(val.isCompleteAndProper, true, `Coloring conflict in 3D model ${model.id}`);
      assert.ok(
        val.colorsUsed <= model.chromaticNumber,
        `${model.id} used ${val.colorsUsed} > χ=${model.chromaticNumber}`
      );
    }

    // Hamiltonian cycle verification
    if (model.hamiltonianCycle) {
      const cyc = model.hamiltonianCycle;
      assert.equal(cyc.length, model.vertices.length + 1, `Hamiltonian cycle length mismatch in ${model.id}`);
      assert.equal(cyc[0], cyc[cyc.length - 1], `Cycle must close in ${model.id}`);
      const uniqueVisited = new Set(cyc.slice(0, -1));
      assert.equal(uniqueVisited.size, model.vertices.length, `Cycle must visit all vertices in ${model.id}`);
      for (let i = 0; i < cyc.length - 1; i++) {
        assert.ok(
          edgeLookup.has(`${cyc[i]}::${cyc[i + 1]}`),
          `Invalid Hamiltonian edge ${cyc[i]}-${cyc[i + 1]} in ${model.id}`
        );
      }
    }

    // Hamiltonian path verification (for traceable non-Hamiltonian graphs like Petersen)
    if (model.hamiltonianPath) {
      const p = model.hamiltonianPath;
      assert.equal(p.length, model.vertices.length, `Hamiltonian path length mismatch in ${model.id}`);
      assert.equal(new Set(p).size, model.vertices.length, `Hamiltonian path must visit all unique vertices in ${model.id}`);
      for (let i = 0; i < p.length - 1; i++) {
        assert.ok(
          edgeLookup.has(`${p[i]}::${p[i + 1]}`),
          `Invalid Hamiltonian path edge ${p[i]}-${p[i + 1]} in ${model.id}`
        );
      }
    }

    // Eulerian circuit verification: closed trail visiting every undirected edge exactly once
    if (model.eulerianCircuit) {
      const ec = model.eulerianCircuit;
      assert.equal(ec[0], ec[ec.length - 1], `Eulerian circuit must close in ${model.id}`);
      assert.equal(ec.length, model.edges.length + 1, `Eulerian circuit must traverse every edge once in ${model.id}`);
      const usedUndirected = new Set<string>();
      for (let i = 0; i < ec.length - 1; i++) {
        const a = ec[i];
        const b = ec[i + 1];
        assert.ok(edgeLookup.has(`${a}::${b}`), `Invalid Eulerian edge ${a}-${b} in ${model.id}`);
        const canon = a < b ? `${a}::${b}` : `${b}::${a}`;
        assert.ok(!usedUndirected.has(canon), `Repeated edge ${canon} in Eulerian circuit of ${model.id}`);
        usedUndirected.add(canon);
      }
      assert.equal(usedUndirected.size, model.edges.length);
    }
  }

  // Dual polyhedra edge counts: dual always has same number of edges as primal (|E*| = |E|) and |V*| = r
  assert.equal(SPATIAL_GRAPH_MODELS.q3.faces?.length, 6);
  assert.equal(SPATIAL_GRAPH_MODELS.q3.dualEdges?.length, 12); // Octahedron
  assert.equal(SPATIAL_GRAPH_MODELS.octahedron.faces?.length, 8);
  assert.equal(SPATIAL_GRAPH_MODELS.octahedron.dualEdges?.length, 12); // Cube Q3
  assert.equal(SPATIAL_GRAPH_MODELS.k4.faces?.length, 4);
  assert.equal(SPATIAL_GRAPH_MODELS.k4.dualEdges?.length, 6); // Self-dual K4
  assert.equal(SPATIAL_GRAPH_MODELS.w5.faces?.length, 6);
  assert.equal(SPATIAL_GRAPH_MODELS.w5.dualEdges?.length, 10); // Self-dual W5
  assert.equal(SPATIAL_GRAPH_MODELS.dodecahedron.faces?.length, 12);
  assert.equal(SPATIAL_GRAPH_MODELS.dodecahedron.dualEdges?.length, 30); // Icosahedron!
  assert.equal(SPATIAL_GRAPH_MODELS.icosahedron.faces?.length, 20);
  assert.equal(SPATIAL_GRAPH_MODELS.icosahedron.dualEdges?.length, 30); // Dodecahedron!

  // Dodecahedron: 20V, 30E, 3-regular
  const dodec = SPATIAL_GRAPH_MODELS.dodecahedron;
  const dodecMetrics = computeGraphMetrics(dodec.vertices.map((v) => v.id), dodec.edges);
  assert.equal(dodecMetrics.minDegree, 3);
  assert.equal(dodecMetrics.maxDegree, 3);

  // Icosahedron: 12V, 30E, 5-regular, maximal planar (e = 3v − 6), every facet a triangle
  const ico = SPATIAL_GRAPH_MODELS.icosahedron;
  assert.equal(ico.vertices.length, 12);
  assert.equal(ico.edges.length, 30);
  assert.equal(ico.eulerFaces, 20);
  const icoMetrics = computeGraphMetrics(ico.vertices.map((v) => v.id), ico.edges);
  assert.equal(icoMetrics.minDegree, 5);
  assert.equal(icoMetrics.maxDegree, 5);
  assert.equal(ico.edges.length, 3 * ico.vertices.length - 6);
  assert.ok(ico.faces?.every((f) => f.length === 3), 'Every icosahedron facet must be a triangle');

  // The Platonic dual pair closes: Icosahedron* has the Dodecahedron's vertex count, edges, and 3-regular shape.
  assert.equal(ico.faces!.length, dodec.vertices.length);
  assert.equal(ico.dualEdges!.length, dodec.edges.length);
  assert.equal(dodec.faces!.length, ico.vertices.length);
  assert.equal(dodec.dualEdges!.length, ico.edges.length);
  const icoDualMetrics = computeGraphMetrics(
    ico.faces!.map((_, i) => String(i)),
    ico.dualEdges!.map(([a, b]) => ({ u: String(a), v: String(b) }))
  );
  assert.equal(icoDualMetrics.minDegree, 3);
  assert.equal(icoDualMetrics.maxDegree, 3);

  // χ = 4 exactly: brute force finds no proper 3-colouring, so the shipped 4-colouring is optimal.
  {
    const ids = ico.vertices.map((v) => v.id);
    const nbr: Record<string, string[]> = Object.fromEntries(ids.map((id) => [id, []]));
    for (const e of ico.edges) {
      nbr[e.u].push(e.v);
      nbr[e.v].push(e.u);
    }
    const color: Record<string, number> = {};
    const colorable = (i: number, k: number): boolean => {
      if (i === ids.length) return true;
      for (let c = 0; c < k; c++) {
        if (nbr[ids[i]].every((n) => color[n] !== c)) {
          color[ids[i]] = c;
          if (colorable(i + 1, k)) return true;
          delete color[ids[i]];
        }
      }
      return false;
    };
    assert.equal(colorable(0, 3), false, 'Icosahedron must not be 3-colourable (odd wheel C5 + hub)');
    assert.equal(colorable(0, 4), true, 'Icosahedron must be 4-colourable');
  }

  // Petersen Graph: 10V, 15E, 3-regular, rad = diam = 2
  const pet = SPATIAL_GRAPH_MODELS.petersen;
  assert.equal(pet.vertices.length, 10);
  assert.equal(pet.edges.length, 15);
  const petMetrics = computeGraphMetrics(pet.vertices.map((v) => v.id), pet.edges);
  assert.equal(petMetrics.minDegree, 3);
  assert.equal(petMetrics.maxDegree, 3);
  assert.equal(petMetrics.radius, 2);
  assert.equal(petMetrics.diameter, 2);

  // 3D Binary Decision Tree: 15V, 14E, connected, BFS depth from root = 3
  const tree = SPATIAL_GRAPH_MODELS.decisionTree3d;
  assert.equal(tree.vertices.length, 15);
  assert.equal(tree.edges.length, 14);
  const treeBfs = computeBfsFromVertex(tree, 'n1');
  assert.equal(treeBfs.eccentricity, 3);

  // Q3 BFS check
  const bfsQ3 = computeBfsFromVertex(SPATIAL_GRAPH_MODELS.q3, 'A');
  assert.equal(bfsQ3.eccentricity, 3);
  assert.equal(bfsQ3.distances.c, 3);

  // Flow Network conservation and Max-Flow = Min-Cut = 19
  const fn = SPATIAL_GRAPH_MODELS.flowNet;
  const netFlow: Record<string, number> = {};
  for (const v of fn.vertices) netFlow[v.id] = 0;
  let minCutCap = 0;
  for (const e of fn.edges) {
    const f = e.flow ?? 0;
    const cap = e.capacity ?? 0;
    assert.ok(f >= 0 && f <= cap, `Flow exceeds capacity on (${e.u},${e.v})`);
    netFlow[e.u] += f;
    netFlow[e.v] -= f;
    if (e.inMinCut) minCutCap += cap;
  }
  assert.equal(netFlow.s, 19);
  assert.equal(netFlow.t, -19);
  for (const internal of ['a', 'b', 'c', 'd']) {
    assert.equal(netFlow[internal], 0, `Flow conservation violated at vertex ${internal}`);
  }
  assert.equal(minCutCap, 19);
});

test('Tesseract Q4 model is a genuine 4-hypercube: 16 corners, 32 edges, 4-regular, bipartite, 24 squares, 8 cubes, chi = 0', () => {
  const q4 = SPATIAL_GRAPH_MODELS.tesseract;
  const ids = q4.vertices.map((v) => v.id);
  assert.equal(ids.length, 16);
  assert.equal(q4.edges.length, 32);
  assert.equal(q4.planar, false);
  assert.equal(q4.faces, undefined, 'Q4 has no 3D face overlay — its cells are cubes, not plane polygons');

  const differ = (a: string, b: string) => a.split('').filter((c, i) => c !== b[i]).length;
  const edgeKeys = new Set(q4.edges.map((e) => [e.u, e.v].sort().join('|')));
  assert.equal(edgeKeys.size, 32, 'Duplicate edge shipped in Q4');
  const theoretical = new Set<string>();
  for (const a of ids) for (const b of ids) if (differ(a, b) === 1) theoretical.add([a, b].sort().join('|'));
  assert.deepEqual([...edgeKeys].sort(), [...theoretical].sort(), 'Q4 edges must be exactly the one-bit pairs');

  const deg: Record<string, number> = Object.fromEntries(ids.map((id) => [id, 0]));
  for (const e of q4.edges) {
    deg[e.u]++;
    deg[e.v]++;
  }
  for (const v of q4.vertices) {
    assert.equal(deg[v.id], 4, `${v.id} is not 4-regular`);
    assert.equal(v.colorGroup, v.id.split('').filter((c) => c === '1').length % 2, 'Colour must be bit parity');
    assert.ok(v.pos4d?.every((c) => c === 1 || c === -1), `${v.id} must be a unit 4-cube corner`);
  }

  // the stored 3D picture is exactly the projection the lab recomputes when spinning
  const proj = q4.proj4d!;
  const atRest = q4.vertices.map((v) => project4d(v.pos4d!, proj));
  q4.vertices.forEach((v, i) => {
    assert.ok(Math.abs(v.pos3d[0] - atRest[i][0]) < 0.005, `pos3d x drifted for ${v.id}`);
    assert.ok(Math.abs(v.pos3d[1] - atRest[i][1]) < 0.005, `pos3d y drifted for ${v.id}`);
    assert.ok(Math.abs(v.pos3d[2] - atRest[i][2]) < 0.005, `pos3d z drifted for ${v.id}`);
  });

  // a 4D turn is an isometry and a full circle returns the shadow to rest
  for (const v of q4.vertices) {
    for (const plane of ['x', 'y', 'z'] as const) {
      for (const deg of [0, 17, 45, 90, 133, 180, 271, 360]) {
        const q = rotate4d(v.pos4d!, plane, deg);
        assert.ok(Math.abs(Math.hypot(q[0], q[1], q[2], q[3]) - 2) < 1e-9, 'rotate4d must preserve 4D length');
        if (deg === 360) {
          const back = project4d(q, proj);
          const i = q4.vertices.indexOf(v);
          assert.ok(Math.abs(back[0] - atRest[i][0]) < 1e-9, 'a full turn must land back on the rest shadow');
        }
      }
    }
  }

  // across the whole sweep no corner may hide behind another, and the shadow must really move
  const gap = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const plane of ['x', 'y', 'z'] as const) {
    for (let deg = 0; deg <= 180; deg += 5) {
      const pts = q4.vertices.map((v) => project4d(rotate4d(v.pos4d!, plane, deg), proj));
      for (let i = 0; i < 16; i++)
        for (let j = i + 1; j < 16; j++)
          assert.ok(gap(pts[i], pts[j]) > 0.25, `corners overlap at ${plane}W ${deg} deg`);
      for (const p of pts) assert.ok(Math.hypot(p[0], p[1], p[2]) < 2.4, `shadow escapes the camera frame at ${plane}W ${deg} deg`);
    }
  }
  const quarter = q4.vertices.map((v) => project4d(rotate4d(v.pos4d!, 'x', 90), proj));
  q4.vertices.forEach((v, i) => {
    assert.ok(gap(quarter[i], atRest[i]) > 0.3, `${v.id} does not move when spun to 90 deg`);
  });
  // at 90 deg in XW the nesting along w becomes a separation along x: eight corners each side
  assert.equal(quarter.filter((p) => p[0] < 0).length, 8);
  assert.equal(quarter.filter((p) => p[0] > 0).length, 8);

  // the flattened 2D target must keep all 16 discs apart, or the shadow would hide a vertex
  let minGap = Infinity;
  for (let i = 0; i < 16; i++)
    for (let j = i + 1; j < 16; j++)
      minGap = Math.min(
        minGap,
        Math.hypot(
          q4.vertices[i].pos2d[0] - q4.vertices[j].pos2d[0],
          q4.vertices[i].pos2d[2] - q4.vertices[j].pos2d[2]
        )
      );
  assert.ok(minGap > 0.7, `Flattened tesseract corners collide (gap ${minGap})`);

  // squares and cubic cells enumerated from the shipped edge set, not from the 2^(n-2)C(n,2) formula
  const setBit = (a: string, i: number, c: string) => a.slice(0, i) + c + a.slice(i + 1);
  const isEdge = (a: string, b: string) => edgeKeys.has([a, b].sort().join('|'));
  const squares = new Set<string>();
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++)
      for (const a of ids) {
        if (a[i] !== '0' || a[j] !== '0') continue;
        const corners = [a, setBit(a, i, '1'), setBit(setBit(a, i, '1'), j, '1'), setBit(a, j, '1')];
        assert.ok(
          corners.every((c, idx) => isEdge(c, corners[(idx + 1) % 4])),
          `Enumerated square ${corners.join(',')} is not a cycle in the shipped graph`
        );
        squares.add([...corners].sort().join('|'));
      }
  assert.equal(squares.size, 24, 'Q4 must bound 24 square faces');

  const cells = new Set<string>();
  for (let i = 0; i < 4; i++)
    for (const c of ['0', '1']) {
      const cornerSet = ids.filter((id) => id[i] === c);
      assert.equal(cornerSet.length, 8);
      let internal = 0;
      for (const a of cornerSet) for (const b of cornerSet) if (a < b && isEdge(a, b)) internal++;
      assert.equal(internal, 12, `Cell w=${c} fixed at axis ${i} must be a cube (12 edges)`);
      cells.add([...cornerSet].sort().join('|'));
    }
  assert.equal(cells.size, 8, 'Q4 must bound 8 cubic cells');

  // the boundary of a 4-polytope is a 3-sphere: chi = 0, so no Euler = 2 claim is made anywhere
  assert.equal(16 - 32 + squares.size - cells.size, 0);
  assert.ok(q4.edges.length > 2 * q4.vertices.length - 4, 'Q4 breaks the planar edge bound');
  assert.equal(q4.planarityProof, 'e = 32 > 2v − 4 = 28');

  // BFS depth of Q4 is 4 hops from any corner
  const bfsQ4 = computeBfsFromVertex(q4, '0000');
  assert.equal(bfsQ4.eccentricity, 4);
});

test('Logic Gate Studio engine verifies all 7 single gates (NAND/NOR syntheses), 8 schematic circuits, and Custom Builder equivalence checks', () => {
  // 1. All 7 standard single gates & universal NAND/NOR syntheses
  assert.equal(GATE_ORDER.length, 7);
  for (const gate of GATE_ORDER) {
    const rows = getSingleGateTruthTable(gate);
    assert.equal(rows.length, gate === 'NOT' ? 2 : 4);
    for (const row of rows) {
      const expected = evalGate(gate, row.p, row.q);
      assert.equal(row.out, expected, `Gate ${gate} truth table mismatch`);
      assert.equal(
        evalNandSynthesis(gate, row.p, row.q),
        expected,
        `NAND-only synthesis mismatch for ${gate} at (${row.p},${row.q})`
      );
      assert.equal(
        evalNorSynthesis(gate, row.p, row.q),
        expected,
        `NOR-only synthesis mismatch for ${gate} at (${row.p},${row.q})`
      );
    }
  }

  // 2. All 8 combinational schematic circuit presets
  assert.equal(CIRCUIT_PRESET_ORDER.length, 8);
  assert.deepEqual(
    getSchematicTruthTable('ticket8Fig').map((r) => r.outputs[0].value),
    [0, 1, 1, 0, 1, 0, 1, 0]
  );
  assert.deepEqual(
    getSchematicTruthTable('ticket8Exam').map((r) => r.outputs[0].value),
    [1, 0, 1, 0, 1, 1, 1, 0]
  );
  assert.deepEqual(
    getSchematicTruthTable('test3').map((r) => r.outputs[0].value),
    [1, 0, 1, 0, 1, 0, 1, 1]
  );
  assert.deepEqual(
    getSchematicTruthTable('test4a').map((r) => r.outputs[0].value),
    [1, 1, 1, 0]
  );
  assert.deepEqual(
    getSchematicTruthTable('test4b').map((r) => r.outputs[0].value),
    [1, 0, 0, 0]
  );

  // Full-Adder arithmetic invariant: 2*C_out + S === x + y + c_in
  const faTable = getSchematicTruthTable('fullAdder');
  assert.equal(faTable.length, 8);
  for (const row of faTable) {
    const [x, y, cin] = row.inputs;
    const sum = row.outputs[0].value;
    const cout = row.outputs[1].value;
    assert.equal(2 * cout + sum, x + y + cin, `Full-Adder invariant failed at (${x},${y},${cin})`);
  }

  // 2-to-1 MUX: Y === (s ? d1 : d0)
  const muxTable = getSchematicTruthTable('mux2to1');
  assert.equal(muxTable.length, 8);
  for (const row of muxTable) {
    const [d0, d1, s] = row.inputs;
    assert.equal(row.outputs[0].value, s === 1 ? d1 : d0, `MUX mismatch at (${d0},${d1},${s})`);
  }

  // 3-Input Majority Voter: 1 iff x+y+z >= 2
  const majTable = getSchematicTruthTable('majority3');
  assert.equal(majTable.length, 8);
  for (const row of majTable) {
    const [x, y, z] = row.inputs;
    assert.equal(row.outputs[0].value, x + y + z >= 2 ? 1 : 0);
  }

  // 3. Custom Builder starter templates vs. Equivalence Targets
  const targetById = Object.fromEntries(EQUIVALENCE_TARGETS.map((t) => [t.id, t]));
  const templateToTarget: Record<string, string> = {
    mux: 'mux',
    parity3: 'parityOdd',
    allEqual: 'allEqual',
    ticket8Nand: 'ticket8Exam',
    xorFromNand: 'xor2',
    test3Min: 'test3',
  };
  for (const tpl of BUILDER_TEMPLATES) {
    const target = targetById[templateToTarget[tpl.id]];
    assert.ok(target, `Missing target for template ${tpl.id}`);
    const analysis = analyzeCustomCircuit(tpl.config);
    const report = checkCircuitEquivalence(analysis.vector, target.vector);
    assert.equal(report.equivalent, true, `Builder template ${tpl.id} should match target ${target.id}`);
    assert.equal(report.matchedRows, 8);
    assert.equal(report.firstCounterexample, null);

    // Flipping output inverter must break equivalence on all 8 rows and yield a valid counterexample
    const inverted = analyzeCustomCircuit({ ...tpl.config, invertOut: !tpl.config.invertOut });
    const badReport = checkCircuitEquivalence(inverted.vector, target.vector);
    assert.equal(badReport.equivalent, false);
    assert.equal(badReport.matchedRows, 0);
    assert.ok(badReport.firstCounterexample);
    assert.notEqual(badReport.firstCounterexample.actual, badReport.firstCounterexample.expected);
  }
});



test('Exam self-test stats: clock formatting, latest grade per ticket, readiness summary, log validation', () => {
  assert.equal(clock(0), '00:00');
  assert.equal(clock(9), '00:09');
  assert.equal(clock(75), '01:15');
  assert.equal(clock(5400), '90:00');

  const attempts: ExamAttempt[] = [
    { ticketId: 3, grade: 'recalled', seconds: 600, at: 300 },
    { ticketId: 1, grade: 'recalled', seconds: 700, at: 250 },
    { ticketId: 1, grade: 'partial', seconds: 800, at: 200 },
    { ticketId: 2, grade: 'missed', seconds: 900, at: 100 },
  ];

  // The log is newest-first, so the first hit for a re-graded ticket is the current grade.
  const latest = lastGradeMap(attempts);
  assert.equal(latest.size, 3);
  assert.equal(latest.get(1), 'recalled');
  assert.equal(latest.get(2), 'missed');
  assert.equal(latest.get(3), 'recalled');

  const summary = summarizeAttempts(attempts, [1, 2, 3, 4, 5]);
  assert.equal(summary.gradedAttempts, 4);
  assert.equal(summary.ticketsCovered, 3);
  assert.equal(summary.ticketsMissing, 2);
  assert.deepEqual(summary.counts, { recalled: 2, partial: 0, missed: 1 });

  const empty = summarizeAttempts([], [1, 2]);
  assert.equal(empty.ticketsCovered, 0);
  assert.equal(empty.ticketsMissing, 2);
  assert.deepEqual(empty.counts, { recalled: 0, partial: 0, missed: 0 });

  // Stored attempts are validated on read; malformed records must not reach the UI.
  assert.equal(isExamAttempt({ ticketId: 1, grade: 'partial', seconds: 12, at: 1 }), true);
  assert.equal(isExamAttempt({ ticketId: 1, grade: 'guessed', seconds: 12, at: 1 }), false);
  assert.equal(isExamAttempt({ ticketId: 1, seconds: 12, at: 1 }), false);
  assert.equal(isExamAttempt({ grade: 'missed', seconds: 12, at: 1 }), false);
  assert.equal(isExamAttempt(null), false);
  assert.equal(isExamAttempt('Ticket 1'), false);

  // A reload must be able to resume the attempt that was on the table; junk cannot be restored.
  assert.equal(
    isExamSession({ ticketId: 4, seconds: 120, revealed: false, running: true, target: 60 }),
    true
  );
  assert.equal(
    isExamSession({ ticketId: 4, seconds: -1, revealed: false, running: true, target: 60 }),
    false
  );
  assert.equal(isExamSession({ ticketId: 4, seconds: 120, running: true, target: 60 }), false);
  assert.equal(isExamSession({ seconds: 120, revealed: false, running: true, target: 60 }), false);
  assert.equal(isExamSession(null), false);

  // Per-question ticks ride along with the session, and a pre-tick record still resumes.
  assert.equal(
    isExamSession({
      ticketId: 4,
      seconds: 120,
      revealed: false,
      running: true,
      target: 60,
      done: { 't4-q1': 61 },
    }),
    true
  );
});

test('Exam Mode pace splits the stopwatch into per-question writing times', () => {
  // Tap order, not question order: the splits are gaps between consecutive readings.
  const pace = paceOf({ 't2-q3': 660, 't2-q1': 120, 't2-q2': 300 }, ['t2-q1', 't2-q2', 't2-q3'], 45);
  assert.deepEqual(pace.ids, ['t2-q1', 't2-q2', 't2-q3']);
  assert.deepEqual(pace.splits, [120, 180, 360]);
  assert.equal(pace.doneCount, 3);
  assert.equal(pace.totalQuestions, 3);
  assert.equal(pace.spent, 660);
  assert.equal(pace.average, 220);
  assert.equal(pace.left, 45 * 60 - 660);
  assert.equal(pace.budget, null, 'nothing left to write means no per-answer budget');

  // Two of three ticked at a 45-minute target, spending 15:40 of the 30 minutes allowed for them.
  const part = paceOf({ 't2-q1': 1000, 't2-q2': 1900 }, ['t2-q1', 't2-q2', 't2-q3'], 45);
  assert.deepEqual(part.splits, [1000, 900]);
  assert.equal(part.spent, 1900);
  assert.equal(part.average, 950);
  assert.equal(part.left, 45 * 60 - 1900);
  assert.equal(part.budget, 45 * 60 - 1900, 'the whole remainder belongs to the last answer');
  assert.ok(part.average > part.budget!, 'this run is over pace and the strip must say so');

  // Nothing ticked yet: every reading is zero and the target is intact.
  const fresh = paceOf({}, ['t2-q1', 't2-q2'], 60);
  assert.deepEqual(fresh.ids, []);
  assert.equal(fresh.spent, 0);
  assert.equal(fresh.average, 0);
  assert.equal(fresh.left, 3600);
  assert.equal(fresh.budget, 1800);

  // A tick past the target leaves nothing, and it never goes negative.
  const late = paceOf({ 't9-q1': 46 * 60 }, ['t9-q1', 't9-q2'], 45);
  assert.equal(late.left, 0);
  assert.equal(late.budget, 0);

  // Junk in stored data must not create a phantom tick.
  const junk = paceOf({ 't9-q1': NaN, 't9-q2': 300 }, ['t9-q1', 't9-q2'], 45);
  assert.deepEqual(junk.ids, ['t9-q2']);
  assert.equal(junk.doneCount, 1);
});

test('Allocation weights the target by the handwritten-page estimates and sums to it exactly', () => {
  // Ticket 08's real estimates (2.2 / 2.1 / 1.6 pages) against a 45-minute target = 2700 seconds.
  const t8 = allocationOf([2.2, 2.1, 1.6], 45);
  assert.equal(t8.reduce((a, b) => a + b, 0), 2700, 'no second of the target may go unassigned');
  assert.ok(t8[0] > t8[1] && t8[1] > t8[2], 'the longer answer gets the longer share');
  assert.ok(Math.abs(t8[0] / 2.2 - t8[1] / 2.1) <= 1, 'shares must stay proportional to page weight');

  // Even weights divide evenly at any target.
  assert.deepEqual(allocationOf([1, 1, 1], 45), [900, 900, 900]);
  assert.deepEqual(allocationOf([1, 1, 1], 46), [920, 920, 920]);

  // A single question owns the whole target, and an empty list allocates nothing.
  assert.deepEqual(allocationOf([1.7], 30), [1800]);
  assert.deepEqual(allocationOf([], 45), []);

  // Every drawn ticket must be able to show three shares that add up to its target.
  for (const ticket of EXAM_TICKETS) {
    const shares = allocationOf(ticket.questions.map((q) => q.estimatedPages), 60);
    assert.equal(shares.length, ticket.questions.length);
    assert.equal(shares.reduce((a, b) => a + b, 0), 3600, `${ticket.code} shares drift off the target`);
    assert.ok(shares.every((s) => s > 0), `${ticket.code} allocated a zero-second answer`);
  }
});

test('A graded attempt keeps its per-answer writing times and names the slowest', () => {
  const ids = ['t3-q1', 't3-q2', 't3-q3'];

  // Ticked out of order: q1 at 1000s, q3 at 1200s, q2 at 2400s.
  const ticks = paceOf({ 't3-q1': 1000, 't3-q3': 1200, 't3-q2': 2400 }, ids, 45);
  assert.deepEqual(ticks.ids, ['t3-q1', 't3-q3', 't3-q2'], 'paceOf reports tap order');
  const stored = Object.fromEntries(ticks.ids.map((id, i) => [id, ticks.splits[i]]));
  assert.deepEqual(stored, { 't3-q1': 1000, 't3-q3': 200, 't3-q2': 1200 });

  const run = attemptPace(stored, ids);
  assert.deepEqual(
    run.entries.map((e) => e.id),
    ids,
    'the log must list the answers in question order, not tap order'
  );
  assert.deepEqual(run.entries.map((e) => e.seconds), [1000, 1200, 200]);
  assert.equal(run.slowest?.id, 't3-q2');
  assert.equal(run.slowest?.seconds, 1200);
  assert.equal(run.span, 2400);
  assert.equal(run.written, 3);
  assert.equal(run.total, 3);

  // A run graded with one tick reports coverage instead of pretending the rest was written.
  const one = attemptPace({ 't3-q1': 600 }, ids);
  assert.deepEqual([one.written, one.total, one.span], [1, 3, 600]);
  assert.equal(one.slowest?.id, 't3-q1');

  // An attempt logged without ticks, or with junk, has no pace line.
  const bare = attemptPace(undefined, ids);
  assert.deepEqual([bare.entries.length, bare.slowest, bare.span], [0, null, 0]);
  const junk = attemptPace({ 't3-q1': 0, 't3-q2': -5, 't3-q3': NaN, 't9-q9': 400 }, ids);
  assert.deepEqual(junk.entries, [], 'zero, negative, NaN and foreign ids are not writing times');

  // Old stored attempts stay readable; a corrupt splits payload is rejected at load time.
  const base = { ticketId: 3, grade: 'partial' as const, seconds: 2400, at: 1700000000000 };
  assert.ok(isExamAttempt(base), 'a record without splits must still load');
  assert.ok(isExamAttempt({ ...base, splits: { 't3-q1': 1000 } }));
  assert.ok(!isExamAttempt({ ...base, splits: { 't3-q1': 'soon' } }));
  assert.ok(!isExamAttempt({ ...base, splits: { 't3-q1': -2 } }));
  assert.ok(!isExamAttempt({ ...base, splits: 'nope' }));
});

test('The pace digest averages logged timings and names the costliest answers', () => {
  const t3 = EXAM_TICKETS.find((t) => t.id === 3);
  const t8 = EXAM_TICKETS.find((t) => t.id === 8);
  assert.ok(t3 && t8);
  const a3 = t3!.questions.map((q) => q.id);

  const history: ExamAttempt[] = [
    { ticketId: 3, grade: 'partial', seconds: 2400, at: 3, splits: { [a3[0]]: 1000, [a3[1]]: 1200, [a3[2]]: 200 } },
    { ticketId: 3, grade: 'recalled', seconds: 2000, at: 2, splits: { [a3[0]]: 800, [a3[1]]: 600 } },
    { ticketId: 8, grade: 'missed', seconds: 3200, at: 1, splits: { [t8!.questions[0].id]: 3000 } },
    { ticketId: 11, grade: 'recalled', seconds: 1200, at: 0 },
  ];

  const d = digestPace(history, EXAM_TICKETS);
  assert.equal(d.runs, 3, 'a run without any tick contributes nothing');
  assert.equal(d.answers, 6);
  assert.equal(d.average, (1000 + 1200 + 200 + 800 + 600 + 3000) / 6);
  assert.equal(d.slowest.length, 4, 'one entry per distinct timed question');
  assert.ok(
    d.slowest.every((e) => /^Ticket \d\d Q\d$/.test(`${e.ticketCode} Q${e.number}`)),
    'digest lines must name a real ticket question'
  );
  assert.equal(d.slowest[0].ticketCode, 'Ticket 08');
  assert.equal(d.slowest[0].ticketId, 8, 'the digest must carry the id needed to reopen the ticket');
  assert.equal(d.slowest[0].samples, 1);
  assert.equal(d.slowest[0].average, 3000);

  const twice = d.slowest.find(
    (e) => e.ticketCode === 'Ticket 03' && e.number === t3!.questions[0].number
  );
  assert.ok(twice);
  assert.deepEqual([twice!.samples, twice!.average, twice!.worst], [2, 900, 1000]);
  assert.equal(twice!.ticketId, 3);

  const avgs = d.slowest.map((e) => e.average);
  assert.deepEqual(avgs, [...avgs].sort((x, y) => y - x), 'costliest average first');

  // Nothing logged yet, and logged junk, both produce an empty digest.
  assert.deepEqual(digestPace([], EXAM_TICKETS), { runs: 0, answers: 0, average: 0, slowest: [] });
  const dirty = digestPace(
    [
      {
        ticketId: 3,
        grade: 'partial',
        seconds: 10,
        at: 1,
        splits: { zzz: 500, [a3[0]]: 0, [a3[1]]: NaN, [a3[2]]: -4 },
      },
    ],
    EXAM_TICKETS
  );
  assert.deepEqual([dirty.runs, dirty.answers, dirty.slowest], [0, 0, []]);
});

test('Formula sheet collects every definition formula and theorem statement from the 12 tickets', () => {
  const entries = collectFormulaEntries(EXAM_TICKETS);
  const formulas = entries.filter((e) => e.kind === 'formula');
  const rules = entries.filter((e) => e.kind === 'rule');

  assert.equal(entries.length, 46);
  assert.equal(formulas.length, 25);
  assert.equal(rules.length, 21);

  // Every entry must point back at real content and carry something printable.
  const ticketById = new Map(EXAM_TICKETS.map((t) => [t.id, t]));
  const ids = new Set<string>();
  for (const e of entries) {
    assert.ok(!ids.has(e.id), `duplicate entry id ${e.id}`);
    ids.add(e.id);
    assert.ok(e.label.trim().length > 0, `entry ${e.id} has no label`);
    assert.ok(e.text.trim().length > 2, `entry ${e.id} has no text`);
    const ticket = ticketById.get(e.ticketId);
    assert.ok(ticket, `entry ${e.id} references unknown ticket ${e.ticketId}`);
    const question = ticket!.questions.find((q) => q.number === e.questionNumber);
    assert.ok(question, `entry ${e.id} references unknown question ${e.ticketCode} Q${e.questionNumber}`);
    assert.equal(question!.title, e.questionTitle);
    assert.equal(question!.id, e.questionId, `entry ${e.id} has a stale question anchor`);
  }

  // Ticket order is preserved and every ticket has to be representable on the cram sheet.
  const groups = groupFormulaEntries(entries, EXAM_TICKETS);
  assert.equal(groups.length, EXAM_TICKETS.length);
  assert.deepEqual(groups.map((g) => g.ticketId), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.ok(groups.every((g) => g.entries.length > 0), 'a ticket contributes nothing to the sheet');
  assert.ok(groups.every((g) => g.entries.every((e) => e.ticketId === g.ticketId)));

  // Ticket 10 is pinned by content, not just by count: transducer lengths, the |S| vs |S|·|O|
  // bound, the parity cost and the encoding sizes must all read straight off the sheet.
  const t10 = groups.find((g) => g.ticketId === 10)!.entries;
  assert.ok(t10.some((e) => e.text.includes('|out(w)| = n + 1')));
  assert.ok(t10.some((e) => e.kind === 'rule' && e.text.includes('g_Mealy(s, a) = g_Moore(f(s, a))')));
  assert.ok(t10.some((e) => e.text.includes('|w| + 1')));
  assert.ok(t10.some((e) => e.text.includes('Θ(n + m)')));

  // Ticket 8 is pinned the same way: the cost pair, the universal bases, and the vector invariant.
  const t8 = groups.find((g) => g.ticketId === 8)!.entries;
  assert.ok(t8.some((e) => e.text.includes('S(C) = #gates')));
  assert.ok(t8.some((e) => e.kind === 'rule' && e.text.includes('(x ↑ x) ↑ (y ↑ y)')));
  assert.ok(t8.some((e) => e.kind === 'rule' && e.text.includes('α(f) unchanged')));

  // Both filter views promise all 12 cards, so no ticket may be formula-only or rule-only.
  for (const grp of groups) {
    assert.ok(
      grp.entries.some((e) => e.kind === 'formula'),
      `${grp.ticketCode} contributes no formula to the sheet`
    );
    assert.ok(
      grp.entries.some((e) => e.kind === 'rule'),
      `${grp.ticketCode} contributes no rule to the sheet`
    );
  }

  // A ticket with no entries still contributes no group.
  assert.equal(
    groupFormulaEntries(entries.filter((e) => e.ticketId !== 10), EXAM_TICKETS).length,
    11
  );

  // Filtering the same way the sheet UI does leaves only the requested kind.
  const onlyRules = groupFormulaEntries(rules, EXAM_TICKETS);
  assert.equal(onlyRules.reduce((n, g) => n + g.entries.length, 0), 21);
  const onlyFormulas = groupFormulaEntries(formulas, EXAM_TICKETS);
  assert.equal(onlyFormulas.reduce((n, g) => n + g.entries.length, 0), 25);
  assert.equal(groupFormulaEntries([], EXAM_TICKETS).length, 0);
});

test('The cram sheet collects every search example, including one for every ticket, and filters with AND', () => {
  const entries = collectFormulaEntries(EXAM_TICKETS);

  // A suggestion that returns nothing tells the student the sheet lacks a theorem it has, so the
  // printed examples are pinned to the collector instead of being typed out by hand.
  for (const example of SHEET_SEARCH_EXAMPLES) {
    const hits = entries.filter((e) => matchesSheetTerm(e, example));
    assert.ok(hits.length > 0, `the sheet suggests "${example}" but no entry matches it`);
  }

  // Ticket 6 Q2 is pinned by content: the rule must name Myhill–Nerode and state the block count,
  // because the search box invites students to type exactly that word.
  const t6 = entries.filter((e) => e.ticketId === 6 && e.questionNumber === 2);
  const minimise = t6.find((e) => e.kind === 'rule' && e.label.includes('Myhill–Nerode'));
  assert.ok(minimise, 'Ticket 6 Q2 must put the Myhill–Nerode minimisation rule on the sheet');
  assert.equal(minimise!.questionNumber, 2);
  assert.ok(minimise!.text.includes('one state per block'));
  assert.ok(minimise!.text.toLowerCase().includes('distinguishable'));
  const t7 = entries.find((e) => e.ticketId === 7 && e.label.startsWith('Minimum Spanning Tree'));
  assert.ok(t7, 'the MST definition must reach the sheet');
  assert.ok(t7!.text.includes('|T| = n − 1'), 'the MST formula must carry the edge count');
  assert.ok(t7!.text.includes('O(|E| log |E|)'), 'the MST formula must carry the sort cost');
  assert.ok(t7!.text.includes('3 + 4 + 4 + 6 + 7 = 24'), 'the MST formula must carry the course total');

  // The term filter is an AND over words, and empty input keeps the whole sheet.
  assert.equal(entries.filter((e) => matchesSheetTerm(e, 'Euler formula')).length, 1);
  assert.ok(entries.filter((e) => matchesSheetTerm(e, 'Euler')).length >= 3);
  assert.equal(entries.filter((e) => matchesSheetTerm(e, '   ')).length, entries.length);
  assert.equal(entries.filter((e) => matchesSheetTerm(e, 'Euler zzzqqq')).length, 0);
});

test('Max-flow workbench replays all three course augmenting-path traces and certifies each min cut', () => {
  // Ticket 2, Figure 2.1 — the ticket's own Edmonds–Karp table, path for path.
  const fig = runMaxFlow(FLOW_PRESETS.fig21);
  assert.deepEqual(
    fig.steps.map((s) => [s.chain, s.bottleneck, s.valueAfter]),
    [
      ['s → a → c → t', 4, 4],
      ['s → a → d → t', 6, 10],
      ['s → b → d → t', 4, 14],
      ['s → b → d → c → t', 5, 19],
    ]
  );
  assert.equal(fig.value, 19);
  assert.deepEqual(fig.flows, {
    's-a': 10,
    's-b': 9,
    'a-b': 0,
    'a-c': 4,
    'a-d': 6,
    'b-d': 9,
    'd-c': 5,
    'c-t': 9,
    'd-t': 10,
  });
  assert.deepEqual(fig.sSide, ['s', 'b']);
  assert.deepEqual(fig.tSide, ['a', 'c', 'd', 't']);
  assert.deepEqual(fig.cutArcIds, ['s-a', 'b-d']);
  assert.equal(fig.cutCapacity, 19); // c(s, a) + c(b, d) = 10 + 9
  assert.ok(fig.certified && fig.conservationOk);
  assert.ok(!fig.reachable.includes('t'));
  assert.deepEqual(fig.saturatedArcIds, ['s-a', 'a-c', 'b-d', 'd-t']);

  // Worked Example 2 — the greedy first choice strands ω(f) = 1; only a reversal finishes it.
  const diamond = runMaxFlow(FLOW_PRESETS.unitDiamond);
  assert.ok(diamond.steps[0].seeded, 'the course first path must be the seeded one');
  assert.deepEqual(
    diamond.steps.map((s) => [s.chain, s.reversedArcIds]),
    [
      ['s → x → y → t', []],
      ['s → y → x → t', ['x-y']],
    ]
  );
  assert.equal(diamond.value, 2);
  assert.deepEqual(diamond.flows, { 's-x': 1, 's-y': 1, 'x-y': 0, 'x-t': 1, 'y-t': 1 });
  assert.deepEqual(diamond.sSide, ['s']);
  assert.equal(diamond.cutCapacity, 2);
  assert.ok(diamond.steps[1].explanation.includes('cancels 1 on x→y'));
  // Edmonds–Karp from zero never needs the reversal, which is exactly why the demo is seeded.
  const bfsOnly = runMaxFlow({ ...FLOW_PRESETS.unitDiamond, seedPath: undefined });
  assert.equal(bfsOnly.value, 2);
  assert.ok(bfsOnly.steps.every((s) => s.reversedArcIds.length === 0));

  // Extremal Problems lecture demo: 4 augmentations to ω(f) = 10 with div(vᵢ) = 0 throughout.
  const lecture = runMaxFlow(FLOW_PRESETS.lecture7);
  assert.deepEqual(
    lecture.steps.map((s) => [s.chain, s.bottleneck, s.valueAfter]),
    [
      ['s → v₁ → v₃ → t', 4, 4],
      ['s → v₂ → v₃ → t', 2, 6],
      ['s → v₂ → v₅ → t', 2, 8],
      ['s → v₁ → v₄ → v₅ → t', 2, 10],
    ]
  );
  assert.equal(lecture.value, 10);
  assert.deepEqual(lecture.sSide, ['s']);
  assert.deepEqual(lecture.cutArcIds, ['s-v1', 's-v2']);
  assert.equal(lecture.cutCapacity, 10);
  for (const v of ['v1', 'v2', 'v3', 'v4', 'v5']) assert.equal(lecture.div[v], 0);

  // Independent oracle: on random capacity vectors compare the flow with the smallest s-t cut
  // found by enumerating every vertex subset that keeps s and drops t (max-flow = min-cut).
  const specs = Object.values(FLOW_PRESETS);
  let seed = 20261213;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  let reversals = 0;
  for (let trial = 0; trial < 240; trial++) {
    const spec = specs[trial % specs.length];
    const caps: Record<string, number> = {};
    for (const a of spec.arcs) caps[a.id] = Math.floor(rnd() * 8);
    const res = runMaxFlow(spec, caps);
    const arcs = resolveFlowArcs(spec, caps);
    const rest = spec.nodes.filter((n) => n !== spec.source && n !== spec.sink);
    let enumerated = Number.POSITIVE_INFINITY;
    for (let mask = 0; mask < 1 << rest.length; mask++) {
      const inS = new Set([spec.source]);
      rest.forEach((n, i) => {
        if (mask & (1 << i)) inS.add(n);
      });
      let cap = 0;
      for (const a of arcs) if (inS.has(a.u) && !inS.has(a.v)) cap += a.cap;
      if (cap < enumerated) enumerated = cap;
    }
    assert.equal(res.value, enumerated, `trial ${trial} ${spec.id}: flow vs enumerated cut`);
    assert.equal(res.cutCapacity, enumerated, `trial ${trial} ${spec.id}: reported cut`);
    assert.ok(res.certified && res.conservationOk, `trial ${trial} ${spec.id}: certification`);
    for (const a of arcs) {
      assert.ok(
        res.flows[a.id] >= 0 && res.flows[a.id] <= a.cap,
        `trial ${trial} ${spec.id}: bounds on ${a.id}`
      );
    }
    const replay: Record<string, number> = {};
    for (const a of arcs) replay[a.id] = 0;
    for (const st of res.steps) {
      assert.ok(st.bottleneck > 0 && st.tightArcIds.length > 0, `trial ${trial}: step ${st.step}`);
      for (const leg of st.legs) {
        replay[leg.arcId] += (leg.forward ? 1 : -1) * st.bottleneck;
      }
    }
    assert.deepEqual(replay, res.flows, `trial ${trial} ${spec.id}: steps replay to the flow`);
    if (res.steps.some((st) => st.reversedArcIds.length > 0)) reversals++;
  }
  assert.ok(reversals > 10, `sweep must exercise backward residual arcs (saw ${reversals})`);

  // Grading a hand-entered flow.
  assert.deepEqual(
    [gradeFlowAssignment(fig, fig.flows).feasible, gradeFlowAssignment(fig, fig.flows).maximal],
    [true, true]
  );
  const overCap = gradeFlowAssignment(fig, { ...fig.flows, 'a-d': 9 });
  assert.ok(!overCap.feasible && overCap.problems.some((p) => p.includes('capacity constraint')));
  const leaking = gradeFlowAssignment(fig, { ...fig.flows, 'd-c': 0 });
  assert.ok(!leaking.feasible && leaking.problems.some((p) => p.includes('div(c) = -5')));
  const negative = gradeFlowAssignment(fig, { ...fig.flows, 's-b': -3 });
  assert.ok(negative.problems.some((p) => p.includes('can never be negative')));
  const blank = gradeFlowAssignment(fig, {});
  assert.ok(!blank.complete && blank.missingArcIds.length === fig.arcs.length);
  const subopt = gradeFlowAssignment(fig, {
    's-a': 4,
    's-b': 4,
    'a-b': 0,
    'a-c': 4,
    'a-d': 0,
    'b-d': 4,
    'd-c': 0,
    'c-t': 4,
    'd-t': 4,
  });
  assert.ok(subopt.feasible && !subopt.maximal);
  assert.deepEqual([subopt.value, subopt.maxValue, subopt.deficit], [8, 19, 11]);
  assert.match(subopt.verdict, /not maximum/);

  // Grading a hand-chosen cut.
  const best = gradeSTCut(fig, ['s', 'b']);
  assert.ok(best.valid && best.isMinimum && best.capacity === 19);
  assert.deepEqual(best.arcIds, ['s-a', 'b-d']);
  assert.ok(!gradeSTCut(fig, ['a', 'c']).valid, 'S must contain the source, T must contain the sink');
  assert.ok(!gradeSTCut(fig, ['s', 'a', 'b', 'c', 'd', 't']).valid, 'the sink cannot sit in S');
  const wider = gradeSTCut(fig, ['s', 'a', 'b', 'd']);
  assert.ok(wider.valid && !wider.isMinimum && wider.capacity === 20);
});

test('Hamilton bench finds the dodecahedral cycle, proves the Petersen graph has none, and grades every walk state', () => {
  const isArc = (edges: Array<{ u: string; v: string }>, u: string, v: string) =>
    edges.some((e) => (e.u === u && e.v === v) || (e.u === v && e.v === u));
  const assertCycle = (id: string, preset: (typeof HAMILTON_PRESETS)['dodeca'], cycle: string[]) => {
    assert.equal(cycle[0], cycle[cycle.length - 1], `${id} walk must close`);
    assert.equal(cycle.length, preset.nodes.length + 1, `${id} visits every vertex once`);
    assert.equal(new Set(cycle.slice(0, -1)).size, preset.nodes.length, `${id} has no repeat`);
    for (let i = 0; i + 1 < cycle.length; i += 1) {
      assert.ok(isArc(preset.edges, cycle[i], cycle[i + 1]), `${id} arc ${cycle[i]}–${cycle[i + 1]} is not an edge`);
    }
  };
  const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);

  // Every node disc stays inside the plate, and so does each step token — clear of neighbours too.
  const plate = HAMILTON_PLATE;
  for (const id of Object.keys(HAMILTON_PRESETS) as (keyof typeof HAMILTON_PRESETS)[]) {
    const g = HAMILTON_PRESETS[id];
    const spots = hamiltonBadgeSpots(g.nodes, g.coords);
    for (const n of g.nodes) {
      const p = g.coords[n];
      assert.ok(
        p.x - plate.nodeR >= 0 && p.x + plate.nodeR <= plate.w,
        `${id} ${n} disc spills left/right: x = ${p.x}`
      );
      assert.ok(
        p.y - plate.nodeR >= 0 && p.y + plate.nodeR <= plate.h,
        `${id} ${n} disc spills top/bottom: y = ${p.y}`
      );
      const s = spots[n];
      assert.ok(
        s.x - plate.badgeR >= 0 &&
          s.x + plate.badgeR <= plate.w &&
          s.y - plate.badgeR >= 0 &&
          s.y + plate.badgeR <= plate.h,
        `${id} badge of ${n} runs off the plate: ${s.x},${s.y}`
      );
      assert.ok(
        Math.abs(Math.hypot(s.x - p.x, s.y - p.y) - plate.badgeRing) < 0.6,
        `${id} badge of ${n} must ride its own rim`
      );
      for (const o of g.nodes) {
        if (o === n) continue;
        const d = Math.hypot(s.x - g.coords[o].x, s.y - g.coords[o].y);
        assert.ok(
          d >= plate.nodeR + plate.badgeR,
          `${id} badge of ${n} sits on node ${o} (d = ${d.toFixed(1)})`
        );
      }
    }
  }

  // Hamilton's 1857 dodecahedron: the teaching case where both tests fail and a cycle still exists.
  const dodeca = HAMILTON_PRESETS.dodeca;
  assert.equal(dodeca.nodes.length, 20);
  assert.equal(dodeca.edges.length, 30);
  const dodecaReport = analyzeDiracOre(dodeca.nodes, dodeca.edges);
  assert.ok(dodecaReport.connected);
  assert.deepEqual(sorted(Object.values(dodecaReport.degrees)), new Array(20).fill(3), '3-regular');
  assert.equal(dodecaReport.diracThreshold, 10);
  assert.equal(dodecaReport.diracOk, false, 'd = 3 < n / 2 = 10');
  assert.equal(dodecaReport.oreOk, false, 'every non-adjacent pair sums to 6');
  assert.equal(dodecaReport.cutVertices.length, 0);
  const dodecaSearch = findHamiltonCycle(dodeca.nodes, dodeca.edges);
  assert.ok(dodecaSearch.found, 'the dodecahedron is Hamiltonian');
  assertCycle('dodeca', dodeca, dodecaSearch.cycle as string[]);

  // The hand-built ring layout must really be a plane drawing of the dodecahedron, not just a
  // pretty picture: 12 pentagonal regions and χ = 2 prove it embeds without crossings.
  const dodecaPlate = analyzePlaneEmbedding(dodeca.nodes, dodeca.edges, dodeca.coords);
  assert.equal(dodecaPlate.crossings.length, 0, 'layout is crossing-free');
  assert.ok(dodecaPlate.crossingFree);
  assert.equal(dodecaPlate.r, 12);
  assert.deepEqual(sorted(dodecaPlate.faces.map((f) => f.boundary.length)), new Array(12).fill(5));
  assert.equal(dodecaPlate.euler, 2);
  assert.equal(dodecaPlate.faces.filter((f) => f.outer).length, 1);
  assert.equal(dodeca.nodes.every((n) => dodeca.coords[n] && dodeca.display[n]), true);

  // Petersen: connected, 3-regular, no cut vertex, both tests silent — only search disproves it.
  const pete = HAMILTON_PRESETS.petersen;
  assert.equal(pete.nodes.length, 10);
  assert.equal(pete.edges.length, 15);
  const peteReport = analyzeDiracOre(pete.nodes, pete.edges);
  assert.ok(peteReport.connected);
  assert.equal(peteReport.minDegree, 3);
  assert.equal(peteReport.cutVertices.length, 0, 'no cut vertex, so that argument is unavailable');
  assert.equal(peteReport.diracOk, false);
  assert.equal(peteReport.oreOk, false);
  const peteSearch = findHamiltonCycle(pete.nodes, pete.edges);
  assert.equal(peteSearch.found, false);
  assert.equal(peteSearch.cycle, null);
  assert.equal(peteSearch.explored, 190, 'the exhaustive partial-walk count is the proof');
  assert.match(peteSearch.hint, /none closes over all 10 vertices/);

  // Q3 is the cycle the ticket itself traces; the bowtie dies on a cut vertex alone.
  const q3 = HAMILTON_PRESETS.q3;
  assert.equal(q3.nodes.length, 8);
  assert.equal(q3.edges.length, 12);
  const q3Search = findHamiltonCycle(q3.nodes, q3.edges);
  assert.ok(q3Search.found);
  assertCycle('q3', q3, q3Search.cycle as string[]);
  assert.ok(analyzePlaneEmbedding(q3.nodes, q3.edges, q3.coords).crossingFree, 'cube plate stays planar');

  const bowtie = HAMILTON_PRESETS.bowtie;
  assert.deepEqual(listCutVertices(bowtie.nodes, bowtie.edges), ['c']);
  const bowtieReport = analyzeDiracOre(bowtie.nodes, bowtie.edges);
  assert.equal(bowtieReport.cutVertices.length, 1);
  assert.match(bowtieReport.verdict, /cut vertex/);
  assert.equal(findHamiltonCycle(bowtie.nodes, bowtie.edges).found, false);

  // K5 and K3,3 clear Dirac, so the verdict must name the theorem rather than the search.
  const k5 = analyzeDiracOre(HAMILTON_PRESETS.k5.nodes, HAMILTON_PRESETS.k5.edges);
  assert.ok(k5.diracOk, 'd_min = 4 ≥ 2.5');
  assert.match(k5.verdict, /Dirac/);
  assert.ok(findHamiltonCycle(HAMILTON_PRESETS.k5.nodes, HAMILTON_PRESETS.k5.edges).found);
  const k33 = analyzeDiracOre(HAMILTON_PRESETS.k33.nodes, HAMILTON_PRESETS.k33.edges);
  assert.ok(k33.diracOk, 'd_min = 3 = n / 2 sits exactly on the boundary');
  const k33Search = findHamiltonCycle(HAMILTON_PRESETS.k33.nodes, HAMILTON_PRESETS.k33.edges);
  assert.ok(k33Search.found);
  assertCycle('k33', HAMILTON_PRESETS.k33, k33Search.cycle as string[]);
  // Bipartite: the found cycle must alternate sides, so it has even length.
  const houses = new Set(['a', 'b', 'c']);  const sideOf = (v: string) => (houses.has(v) ? 'L' : 'R');
  const k33Cycle = k33Search.cycle as string[];
  for (let i = 0; i + 1 < k33Cycle.length; i += 1) {
    assert.notEqual(sideOf(k33Cycle[i]), sideOf(k33Cycle[i + 1]), 'bipartite cycle alternates');
  }

  // The grader: every distinct verdict a student's clicked walk can produce.
  const grade = (seq: string[]) => gradeHamiltonWalk(q3.nodes, q3.edges, seq);
  assert.match(grade([]).verdict, /^Click a vertex to start/);
  const illegal = grade(['A1', 'C1']);
  assert.equal(illegal.hamiltonian, false);
  assert.equal(illegal.breakAt, 1, 'A1–C1 is a face diagonal, not an edge of the cube plate');
  assert.match(illegal.verdict, /Illegal step 1/);
  assert.match(illegal.verdict, /A1 → C1/);
  assert.match(
    gradeHamiltonWalk(q3.nodes, q3.edges, ['A1', 'C1'], q3.display).verdict,
    /A₁ → C₁/,
    'the workbench grades in the plate’s subscript notation'
  );
  const cyc = (q3Search.cycle as string[]).slice(0, -1);
  const open = grade(cyc);
  assert.equal(open.hamiltonian, false);
  assert.equal(open.closed, false);
  assert.ok(open.pathOnly, 'a full lap that never returns is a Hamilton path');
  assert.equal(open.steps, 7);
  const roundTrip = grade(cyc.concat([cyc[0]]));
  assert.ok(roundTrip.hamiltonian && roundTrip.closed, 'reclicking the start closes the loop, not a repeat');
  assert.equal(roundTrip.steps, 8);
  assert.equal(roundTrip.covered, 8);
  assert.deepEqual(roundTrip.repeats, []);
  assert.match(roundTrip.verdict, /Hamiltonian cycle: 8 vertices/);
  const looped = grade([cyc[0], cyc[1], cyc[2], cyc[1]]);
  assert.deepEqual(looped.repeats, [cyc[1]], 'revisiting a vertex mid-walk is reported');
  assert.match(looped.verdict, /visited twice/);
  // A closed triangle on K5 covers too little to be Hamiltonian.
  const k5Preset = HAMILTON_PRESETS.k5;
  const k5Cyc = (findHamiltonCycle(k5Preset.nodes, k5Preset.edges).cycle as string[]).slice(0, -1);
  const shortLoop = gradeHamiltonWalk(k5Preset.nodes, k5Preset.edges, k5Cyc.slice(0, 4).concat([k5Cyc[0]]));
  assert.ok(shortLoop.closed && !shortLoop.hamiltonian, 'a loop over part of the graph is not Hamiltonian');
  assert.equal(shortLoop.covered, 4);
  assert.equal(shortLoop.total, 5);
});

test('Torus bench draws K3,3, K5, K7 and Q4 on a wrap-around sheet with zero crossings and chi = 0', () => {
  const wantR = { k33: 3, k5: 5, k7: 14, q4grid: 16, cube: 6 } as Record<TorusPresetId, number>;
  const wantChi = { k33: 0, k5: 0, k7: 0, q4grid: 0, cube: 2 } as Record<TorusPresetId, number>;
  const wantLens: Record<TorusPresetId, string> = {
    k33: Array(3).fill(6).join(','),
    k5: Array(5).fill(4).join(','),
    k7: Array(14).fill(3).join(','),
    q4grid: Array(16).fill(4).join(','),
    cube: Array(6).fill(4).join(','),
  };
  for (const id of Object.keys(TORUS_PRESETS) as TorusPresetId[]) {
    const preset = TORUS_PRESETS[id];
    const box = preset.box;
    for (const n of preset.nodes) {
      const c = preset.coords[n];
      assert.ok(
        c.x >= 0 && c.x < box.w && c.y >= 0 && c.y < box.h,
        `${id}: corner ${n} is not on the sheet`
      );
    }
    const a = analyzeTorusEmbedding(preset.nodes, preset.edges, preset.coords, box);
    assert.equal(a.crossings.length, 0, `${id}: ${JSON.stringify(a.crossings.slice(0, 2))}`);
    assert.ok(a.crossingFree);
    assert.equal(a.r, wantR[id], `${id}: region count`);
    assert.equal(a.euler, wantChi[id], `${id}: v − e + r`);
    assert.equal(a.v - a.e + a.r, a.euler);
    assert.equal(
      a.degrees.slice().sort((x, y) => x - y).join(','),
      wantLens[id],
      `${id}: region shapes`
    );
    assert.equal(
      a.degrees.reduce((s, d) => s + d, 0),
      2 * a.e,
      `${id}: every border is shared by two regions`
    );
    assert.ok(a.faces.every((f) => f.closedOnce), `${id}: a region walks a corner twice`);
    assert.equal(a.genus, a.euler === 0 ? 1 : 0);
    assert.equal(a.torusOk, a.euler === 0);
    assert.equal(a.sheetOk, a.euler === 2);
    for (const g of a.geodesics) {
      assert.ok(g.pieces.length >= 1 && g.pieces.length <= 3, `${id}: ${g.pieces.length} pieces`);
      for (const piece of g.pieces)
        for (const pt of piece)
          assert.ok(
            pt.x >= -0.01 && pt.x <= box.w + 0.01 && pt.y >= -0.01 && pt.y <= box.h + 0.01,
            `${id}: geodesic piece ${JSON.stringify(pt)} is off the sheet`
          );
      // Re-assembling the pieces must reproduce the shortest wrapped run.
      const d = torusDisplacement(preset.coords[g.u], preset.coords[g.v], box);
      assert.ok(Math.abs(d.x) <= box.w / 2 + 1e-9 && Math.abs(d.y) <= box.h / 2 + 1e-9);
    }
    // Non-adjacent edges of a clean drawing never meet, so face ids cover every dart.
    assert.equal(Object.keys(a.faceOf).length, 2 * a.e, `${id}: darts left without a region`);
  }

  // The donut is needed, not decorative: the flat-sheet bound fails on each toroidal preset.
  const bip = (id: TorusPresetId) => {
    const p = TORUS_PRESETS[id];
    return p.edges.length > 2 * p.nodes.length - 4;
  };
  const tri = (id: TorusPresetId) => {
    const p = TORUS_PRESETS[id];
    return p.edges.length > 3 * p.nodes.length - 6;
  };
  assert.ok(bip('k33'), 'K3,3 breaks e > 2v − 4');
  assert.ok(bip('q4grid'), 'the tesseract graph breaks e > 2v − 4');
  assert.ok(tri('k5'), 'K5 breaks e > 3v − 6');
  assert.ok(tri('k7'), 'K7 breaks e > 3v − 6');
  // On a torus the same counting gives e ≤ 3v, and K8 is the first complete graph that fails it.
  for (const id of ['k33', 'k5', 'k7', 'q4grid'] as TorusPresetId[])
    assert.ok(TORUS_PRESETS[id].edges.length <= 3 * TORUS_PRESETS[id].nodes.length, `${id} vs e ≤ 3v`);
  assert.ok(28 > 3 * 8, 'K8 has 28 edges but a torus allows 3v = 24, so Heawood stops at 7');
  assert.equal(heawoodBound(0), 4);
  assert.equal(heawoodBound(1), 7);
  assert.equal(heawoodBound(2), 8);

  // Q4 as C4 □ C4 really is the shipped tesseract graph, edge set for edge set.
  const gray = ['00', '01', '11', '10'];
  const bitOf = (id: string) => gray[Number(id[0])] + gray[Number(id[1])];
  const q4 = SPATIAL_GRAPH_MODELS.tesseract;
  const shipped = new Set(q4.edges.map((e) => (e.u < e.v ? `${e.u}|${e.v}` : `${e.v}|${e.u}`)));
  const mapped = TORUS_PRESETS.q4grid.edges.map((e) => {
    const u = bitOf(e.u);
    const v = bitOf(e.v);
    return u < v ? `${u}|${v}` : `${v}|${u}`;
  });
  assert.equal(mapped.length, 32);
  assert.equal(new Set(mapped).size, 32, 'the grid map collapsed two tesseract edges');
  for (const key of mapped) assert.ok(shipped.has(key), `grid edge ${key} is not an edge of Q4`);
  assert.equal(shipped.size, 32);

  // Positive controls — the wrap test can fail, it is not silently reporting zero.
  const sheet = { w: 480, h: 360 };
  const crossA = analyzeTorusEmbedding(
    ['n1', 'n2', 'n3', 'n4'],
    [
      { u: 'n1', v: 'n3' },
      { u: 'n2', v: 'n4' },
    ],
    {
      n1: { x: 100, y: 100 },
      n3: { x: 300, y: 300 },
      n2: { x: 100, y: 300 },
      n4: { x: 300, y: 100 },
    },
    sheet
  );
  assert.equal(crossA.crossings.length, 1);
  assert.equal(crossA.crossings[0].kind, 'cross');
  assert.equal(crossA.r, 0, 'a dirty drawing has no regions to walk');
  const kissA = analyzeTorusEmbedding(
    ['p', 'a', 'b', 'c'],
    [
      { u: 'a', v: 'b' },
      { u: 'p', v: 'c' },
    ],
    { p: { x: 200, y: 178 }, a: { x: 100, y: 100 }, b: { x: 300, y: 260 }, c: { x: 400, y: 40 } },
    sheet
  );
  assert.equal(kissA.crossings.length, 1);
  assert.equal(kissA.crossings[0].kind, 'kiss', 'a corner sitting on a stranger edge is reported');
  const k8nodes = Array.from({ length: 8 }, (_, i) => `v${i + 1}`);
  const k8edges: Array<{ u: string; v: string }> = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++) k8edges.push({ u: k8nodes[i], v: k8nodes[j] });
  const k8coords: Record<string, PlanePoint> = {};
  for (let i = 0; i < 8; i++)
    k8coords[k8nodes[i]] = {
      x: 240 + 210 * Math.cos((i * Math.PI) / 4),
      y: 180 + 150 * Math.sin((i * Math.PI) / 4),
    };
  const k8 = analyzeTorusEmbedding(k8nodes, k8edges, k8coords, sheet);
  assert.ok(k8.crossings.length > 0, 'K8 cannot live on a torus, so the test must notice');
  const single = torusGeodesic({ x: 450, y: 300 }, { x: 30, y: 100 }, sheet);
  assert.equal(single.length, 3, 'a run over the corner of the sheet draws as three pieces');
  const oneWall = torusGeodesic({ x: 450, y: 100 }, { x: 30, y: 180 }, sheet);
  assert.equal(oneWall.length, 2, 'a run through one wall draws as two pieces');
  assert.ok(
    Math.abs(oneWall[0][1].x - 480) < 1e-9 && Math.abs(oneWall[1][0].x) < 1e-9,
    'the two pieces must meet on opposite walls'
  );
  const straight = torusGeodesic({ x: 100, y: 100 }, { x: 200, y: 150 }, sheet);
  assert.equal(straight.length, 1, 'a short run stays one stroke');
});

test('Spatial lab quality profile trades pixels, triangles and frame rate monotonically', () => {
  const full = spatialQuality({ software: false, lite: false, devicePixelRatio: 2 });
  const lite = spatialQuality({ software: false, lite: true, devicePixelRatio: 2 });
  assert.equal(full.pixelRatio, 2);
  assert.equal(lite.pixelRatio, 1, 'the cheap profile must not render more pixels than CSS pixels');
  assert.equal(full.antialias, true);
  assert.equal(lite.antialias, false);
  assert.equal(full.clearcoat, true);
  assert.equal(lite.clearcoat, false);
  assert.equal(full.minFrameIntervalMs, 0, 'the full profile draws every animation frame');
  assert.equal(lite.minFrameIntervalMs, 33, 'the cheap profile caps at ~30 fps');
  assert.ok(lite.nodeSegments < full.nodeSegments);
  assert.ok(lite.tubeSegments < full.tubeSegments);
  assert.ok(lite.pulseSegments < full.pulseSegments);
  assert.ok(lite.ringSegments[0] < full.ringSegments[0] && lite.ringSegments[1] < full.ringSegments[1]);

  // A 1x display must never be upsampled just because the full profile allows 2x.
  assert.equal(spatialQuality({ software: false, lite: false, devicePixelRatio: 1 }).pixelRatio, 1);
  // Junk readings fall back to 1 rather than producing a zero-size framebuffer.
  assert.equal(spatialQuality({ software: false, lite: false, devicePixelRatio: 0 }).pixelRatio, 1);
  assert.equal(spatialQuality({ software: false, lite: false, devicePixelRatio: NaN }).pixelRatio, 1);

  // Software rasterisers get the floor of both knobs, whichever way the switch sits.
  const soft = spatialQuality({ software: true, lite: false, devicePixelRatio: 3 });
  assert.equal(soft.pixelRatio, 1);
  assert.equal(soft.minFrameIntervalMs, 64);
  assert.equal(spatialQuality({ software: true, lite: true, devicePixelRatio: 2 }).minFrameIntervalMs, 64);

  // The label numbers must move in the right direction on the biggest course model.
  const tess = SPATIAL_GRAPH_MODELS.tesseract;
  const fullTri = spatialTriangleCost(full, tess.vertices.length, tess.edges.length);
  const liteTri = spatialTriangleCost(lite, tess.vertices.length, tess.edges.length);
  assert.ok(liteTri * 3 < fullTri, `lite geometry should cut triangles by more than 3x (got ${fullTri} -> ${liteTri})`);
  const fullPixels = full.pixelRatio ** 2;
  const litePixels = lite.pixelRatio ** 2;
  assert.equal(fullPixels / litePixels, 4, 'pixel rate 2 -> 1 quarters the fragment work');
});

test('Sandbox plate edits keep labels, bounds and edge pairs consistent', () => {
  let g = emptySandboxGraph();
  for (const p of [
    { x: 100, y: 100 },
    { x: 300, y: 100 },
    { x: 300, y: 300 },
  ]) {
    const r = sandboxAddVertex(g, p);
    assert.equal(r.error, null, `adding (${p.x}, ${p.y}) must succeed`);
    g = r.graph;
  }
  assert.deepEqual(g.nodes, [sandboxLabel(0), sandboxLabel(1), sandboxLabel(2)]);

  // Off-plate taps are pulled inside the margin instead of disappearing under the border.
  const far = sandboxAddVertex(g, { x: -4000, y: 9000 }).graph;
  const p = far.coords[sandboxLabel(3)];
  assert.ok(p.x >= SANDBOX_PLATE.margin && p.x <= SANDBOX_PLATE.w - SANDBOX_PLATE.margin, 'x clamped');
  assert.ok(p.y >= SANDBOX_PLATE.margin && p.y <= SANDBOX_PLATE.h - SANDBOX_PLATE.margin, 'y clamped');

  // A tap on top of an existing corner is refused, not stacked.
  assert.match(sandboxAddVertex(far, { x: p.x + 6, y: p.y + 6 }).error ?? '', /on top of/);

  // Edges are unordered pairs, never loops, and toggling is its own inverse.
  assert.match(sandboxToggleEdge(far, sandboxLabel(0), sandboxLabel(0)).error ?? '', /loop/);
  assert.match(sandboxToggleEdge(far, sandboxLabel(0), 'zz').error ?? '', /Pick two corners/);
  const joined = sandboxToggleEdge(far, sandboxLabel(0), sandboxLabel(1)).graph;
  assert.equal(joined.edges.length, 1);
  assert.equal(sandboxHasEdge(joined, sandboxLabel(1), sandboxLabel(0)), true, 'pair lookup is unordered');
  assert.equal(sandboxToggleEdge(joined, sandboxLabel(1), sandboxLabel(0)).graph.edges.length, 0);

  // Removing a corner drops its edges and renumbers the rest, so labels stay v1..vk.
  let built = emptySandboxGraph();
  for (const q of [
    { x: 90, y: 120 },
    { x: 240, y: 120 },
    { x: 390, y: 120 },
    { x: 540, y: 120 },
  ]) {
    built = sandboxAddVertex(built, q).graph;
  }
  built = sandboxToggleEdge(built, sandboxLabel(0), sandboxLabel(1)).graph;
  built = sandboxToggleEdge(built, sandboxLabel(1), sandboxLabel(2)).graph;
  built = sandboxToggleEdge(built, sandboxLabel(2), sandboxLabel(3)).graph;
  const dropped = sandboxRemoveVertex(built, sandboxLabel(1)).graph;
  assert.deepEqual(dropped.nodes, [sandboxLabel(0), sandboxLabel(1), sandboxLabel(2)]);
  assert.equal(dropped.edges.length, 1, 'the two edges on the removed corner go with it');
  assert.deepEqual(dropped.edges[0], { u: sandboxLabel(1), v: sandboxLabel(2) });
  assert.match(sandboxRemoveVertex(dropped, sandboxLabel(3)).error ?? '', /already gone/);

  // The plate is capped so the 3D hand-off and the subscript labels stay readable.
  let full = built;
  let guard = 0;
  while (full.nodes.length < SANDBOX_LIMIT && guard < 200) {
    const at = { x: 40 + ((guard * 97) % 560), y: 40 + ((guard * 53) % 340) };
    const next = sandboxAddVertex(full, at);
    if (next.error === null) full = next.graph;
    guard += 1;
  }
  assert.equal(full.nodes.length, SANDBOX_LIMIT);
  assert.match(sandboxAddVertex(full, { x: 60, y: 60 }).error ?? '', /plate limit/);
});

test('Every starter drawing and its published 3D model agree with the theorems', () => {
  for (const id of SANDBOX_STARTER_ORDER) {
    const g = SANDBOX_STARTERS[id].graph;
    assert.ok(g.nodes.length >= 3 && g.nodes.length <= SANDBOX_LIMIT, `${id} fits the plate`);
    assert.deepEqual(g.nodes, g.nodes.map((_, i) => sandboxLabel(i)), `${id} labels are positional`);
    const seen = new Set<string>();
    for (const e of g.edges) {
      assert.ok(g.coords[e.u] && g.coords[e.v], `${id} edge touches a missing corner`);
      assert.notEqual(e.u, e.v, `${id} has no loops`);
      const key = e.u < e.v ? `${e.u}|${e.v}` : `${e.v}|${e.u}`;
      assert.ok(!seen.has(key), `${id} repeats the edge ${key}`);
      seen.add(key);
    }
    for (const [n, m] of Object.entries(g.coords)) {
      for (const [o, q] of Object.entries(g.coords)) {
        if (n === o) continue;
        assert.ok(
          Math.hypot(m.x - q.x, m.y - q.y) >= SANDBOX_PLATE.nodeR * 2,
          `${id} corners ${n}/${o} overlap`
        );
      }
      assert.ok(
        m.x >= SANDBOX_PLATE.margin && m.x <= SANDBOX_PLATE.w - SANDBOX_PLATE.margin,
        `${id} ${n} off plate`
      );
      assert.ok(
        m.y >= SANDBOX_PLATE.margin && m.y <= SANDBOX_PLATE.h - SANDBOX_PLATE.margin,
        `${id} ${n} off plate`
      );
    }
    const colour = greedyColoring(g.nodes, g.edges);
    for (const e of g.edges) {
      assert.notEqual(colour.colors[e.u], colour.colors[e.v], `${id} greedy colouring is improper`);
    }
    // A degree sequence read off a real drawing must always pass Havel-Hakimi.
    const seq = g.nodes
      .map((n) => g.edges.filter((e) => e.u === n || e.v === n).length)
      .sort((a, b) => b - a);
    const hh = runHavelHakimi(seq);
    assert.ok(hh.validInput && hh.graphical, `${id} degrees must be graphical: ${seq.join(',')}`);
  }

  const cube = SANDBOX_STARTERS.cube.graph;
  const cubePlane = analyzePlaneEmbedding(cube.nodes, cube.edges, cube.coords);
  assert.equal(cubePlane.crossings.length, 0, 'the nested-square cube drawing is crossing-free');
  assert.equal(cubePlane.r, 6, 'Q3 on a plane bounds 6 regions');
  assert.equal(cubePlane.eulerOk, true, '8 - 12 + 6 = 2');

  const model = buildSpatialSandboxModel(cube);
  assert.equal(model.id, 'custom');
  assert.equal(model.planar, true);
  assert.equal(model.badgeTone, 'planar');
  assert.match(model.badgeText ?? '', /8 . 12 . 6 = 2/);
  assert.equal(model.vertices.length, cube.nodes.length);
  assert.equal(model.edges.length, cube.edges.length);
  assert.deepEqual(model.vertices.map((x) => x.id), cube.nodes);
  assert.equal(model.chromaticNumber, 2, 'the cube is bipartite');
  assert.equal(model.hamiltonianCycle?.length, 9, '8 corners plus the closing repeat');
  for (const vtx of model.vertices) {
    assert.equal(vtx.pos2d[1], 0, 'the flat projection lies in the y = 0 plane');
    assert.ok(Math.abs(vtx.pos2d[0]) <= 1.91, 'pos2d stays inside the stage width');
    assert.ok(Math.abs(vtx.pos2d[2]) <= 1.26, 'pos2d stays inside the stage depth');
    for (const c of vtx.pos3d) assert.ok(Number.isFinite(c));
    const r = Math.hypot(vtx.pos3d[0], vtx.pos3d[1], vtx.pos3d[2]);
    assert.ok(r > 0.3 && r <= 2.21, `relaxed radius ${r} within the camera framing`);
  }
  assert.deepEqual(buildSpatialSandboxModel(cube), model, 'the layout is deterministic, no seeded jitter');

  // Course models must keep the badge the lab computes for itself.
  for (const id of Object.keys(SPATIAL_GRAPH_MODELS)) {
    const m = SPATIAL_GRAPH_MODELS[id as keyof typeof SPATIAL_GRAPH_MODELS];
    assert.equal(m.badgeText, undefined, `${id} keeps the computed Euler badge`);
    assert.equal(m.badgeTone, undefined, `${id} keeps the computed badge tone`);
  }

  // A crossed drawing is reported as inconclusive, never as a non-planar proof.
  const k33 = buildSpatialSandboxModel(SANDBOX_STARTERS.k33.graph);
  assert.equal(k33.planar, false);
  assert.equal(k33.badgeTone, 'unknown');
  assert.match(k33.badgeText ?? '', /crossing/);
  assert.match(k33.notes, /crossings/);

  // Petersen: 3-regular, chi = 3, and provably not Hamiltonian within the budget.
  const pet = SANDBOX_STARTERS.petersen.graph;
  const petHam = findHamiltonCycle([...pet.nodes], pet.edges.map((e) => ({ ...e })), SANDBOX_HAMILTON_BUDGET);
  assert.equal(petHam.found, false);
  assert.equal(petHam.inconclusive, false, 'the search finished, so the negative answer is a proof');
  const petModel = buildSpatialSandboxModel(pet);
  assert.equal(petModel.chromaticNumber, 3);
  assert.equal(petModel.hamiltonianCycle, undefined);
  assert.match(petModel.notes, /Exhaustive|cut vertex/);

  // A starved budget must say so instead of claiming impossibility.
  const starved = findHamiltonCycle([...pet.nodes], pet.edges.map((e) => ({ ...e })), 4);
  assert.equal(starved.inconclusive, true);
  assert.equal(starved.found, false);
  assert.match(starved.hint, /inconclusive/);

  // The 3D relaxation must keep joined corners closer than the diagonals.
  const ring = SANDBOX_STARTERS.cycle5.graph;
  const pos = layoutGraphIn3d(ring.nodes, ring.edges);
  const len = (a: [number, number, number], b: [number, number, number]) =>
    Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const edgeLen = ring.edges.map((e) => len(pos[e.u], pos[e.v]));
  let far = 0;
  for (let i = 0; i < ring.nodes.length; i++) {
    for (let j = i + 2; j < ring.nodes.length; j++) {
      far = Math.max(far, len(pos[ring.nodes[i]], pos[ring.nodes[j]]));
    }
  }
  assert.ok(Math.max(...edgeLen) < far, 'edges stay shorter than the diagonals they share a solid with');
});

test('NFA runs, ε-closures and subset construction all accept the same language', () => {
  const allWords = (maxLen: number) => {
    const out: string[][] = [[]];
    const grow = (prefix: string[]) => {
      if (prefix.length >= maxLen) return;
      for (const k of ['0', '1']) {
        const next = [...prefix, k];
        out.push(next);
        grow(next);
      }
    };
    grow([]);
    return out;
  };
  const words = allWords(5);
  assert.equal(words.length, 63, 'λ plus every binary word up to length 5');

  // The free-move closure: a plain machine closes to itself, the union ε-NFA starts three wide.
  assert.deepEqual(nfaEpsilonClosure(NFA_SPECS.secondLast1, ['s₀']), ['s₀']);
  const eps = NFA_SPECS.union00or11;
  assert.deepEqual(nfaEpsilonClosure(eps, ['s₀']), ['s₀', 's₁', 's₄']);
  assert.deepEqual(
    nfaEpsilonClosure(eps, nfaEpsilonClosure(eps, ['s₀'])),
    nfaEpsilonClosure(eps, ['s₀']),
    'closure is idempotent'
  );
  assert.deepEqual(nfaEpsilonClosure(eps, ['zz']), [], 'unknown names are dropped, not crash');

  for (const id of Object.keys(NFA_SPECS) as NfaId[]) {
    const spec = NFA_SPECS[id];
    const built = subsetConstruction(spec);
    const derived = subsetToDfaSpec(spec, built);

    // A DFA must answer for every symbol from every state, and never invent a state.
    const names = new Set(derived.states);
    assert.equal(names.size, derived.states.length, `${id} row names are unique`);
    assert.equal(built.rows[0].name, 'A', `${id} discovery order starts at A`);
    assert.equal(built.startName, 'A');
    for (const row of built.rows) {
      for (const key of built.keys) {
        assert.ok(row.targets[key], `${id} row ${row.name} has no ${key} target`);
        assert.ok(names.has(row.targets[key]), `${id} target ${row.targets[key]} is not a row`);
      }
      assert.ok(
        row.subset.every((s) => spec.states.includes(s)),
        `${id} row ${row.name} holds unknown states`
      );
      assert.equal(row.accepting, row.subset.some((s) => spec.accepting.includes(s)));
    }

    // The three verdicts must never disagree: run the NFA, run the constructed DFA, read the definition.
    for (const keys of words) {
      const viaNfa = runNfaSpec(spec, keys.join(''));
      assert.equal(viaNfa.valid, true, `${id} rejected its own alphabet symbol`);
      const viaDfa = derived.accepting.includes(simulateDfaKeys(derived, keys));
      assert.equal(
        viaNfa.accepted,
        viaDfa,
        `${id} construction changed the answer for ${keys.join('') || 'λ'}`
      );
      assert.equal(viaNfa.accepted, spec.acceptsKeys(keys), `${id} NFA vs definition for ${keys}`);
    }

    const conformance = checkNfaAgainstLanguage(spec, 5);
    assert.ok(conformance.ok, `${id} disagrees with its own language definition`);
    assert.equal(conformance.tested, 63);
    assert.equal(
      checkDfaAgainstLanguage(derived, 5).ok,
      true,
      `${id} derived DFA disagrees with the definition`
    );
  }

  // The course NFA must reproduce the ticket's own worked table, letters and all.
  const second = subsetConstruction(NFA_SPECS.secondLast1);
  assert.deepEqual(
    second.rows.map((r) => `${r.name}=${r.label}${r.accepting ? 'F' : ''}`),
    ['A={s₀}', 'B={s₀, s₁}', 'C={s₀, s₂}F', 'D={s₀, s₁, s₂}F'],
    'same subsets, same discovery letters as Ticket 6 Q1'
  );
  assert.deepEqual(
    second.rows.map((r) => `${r.targets['0']}/${r.targets['1']}`),
    ['A/B', 'C/D', 'A/B', 'C/D'],
    'f_D matches the ticket step by step'
  );
  assert.deepEqual(
    second.rows.filter((r) => r.accepting).map((r) => r.name),
    ['C', 'D'],
    'F_D = {C, D} as published'
  );
  assert.equal(second.rows.length, 4);
  assert.equal(second.deadReached, false, 's₀ survives every symbol, so no branch set is ever empty');
  assert.equal(second.epsUsed, false);
  const begins = subsetConstruction(NFA_SPECS.begins11);
  assert.equal(begins.rows.length, 4, 'A, B, C and the dead row ∅');
  assert.equal(begins.deadReached, true);
  assert.deepEqual(begins.deadWord, ['0'], 'one wrong bit is enough to lose every branch');
  assert.equal(begins.epsUsed, false);
  const union = subsetConstruction(eps);
  assert.equal(union.rows.length, 10);
  assert.equal(union.deadReached, false, 'the "contains 00" half always keeps a branch alive');
  assert.equal(union.epsUsed, true);
  assert.equal(union.epsAtStart, 2, 'two free moves widen the start set');

  // Subset construction can overshoot: 10 subsets, but only 5 distinguishable futures.
  const unionMin = minimizeDfa(subsetToDfaSpec(eps, union));
  assert.equal(unionMin.reduced.states.length, 5);
  assert.equal(unionMin.minimal, false);
  assert.equal(unionMin.wordMismatches, 0);
  for (const id of ['secondLast1', 'begins11'] as NfaId[]) {
    const m = minimizeDfa(subsetToDfaSpec(NFA_SPECS[id]));
    assert.ok(m.minimal, `${id} construction is already minimal`);
    assert.equal(m.wordMismatches, 0);
  }
  assert.equal(
    minimizeDfa(subsetToDfaSpec(NFA_SPECS.secondLast1)).reduced.states.length,
    4,
    'the ticket’s claim that the 4-subset DFA is minimal holds'
  );

  // The Exam Strategy callout names the splitter for each of the 6 pairs; each one must actually split.
  const ticket6 = subsetToDfaSpec(NFA_SPECS.secondLast1, second);
  assert.equal(ticket6.id, 'derived', 'the construction flags itself as derived, not a course DFA');
  const lands = (from: string, keys: string[]) =>
    keys.reduce((s, k) => ticket6.delta[s][k], from);
  const final = (s: string) => ticket6.accepting.includes(s);
  const splitters: Array<[string, string, string[]]> = [
    ['A', 'C', []],
    ['A', 'D', []],
    ['B', 'C', []],
    ['B', 'D', []],
    ['A', 'B', ['1']],
    ['C', 'D', ['0']],
  ];
  for (const [x, y, keys] of splitters) {
    assert.notEqual(
      final(lands(x, keys)),
      final(lands(y, keys)),
      `"${keys.join('') || 'λ'}" separates ${x} from ${y}, so no two subsets may merge`
    );
  }

  // A witness run is only useful if it really consumes the word and lands in F.
  const w1011 = runNfaSpec(NFA_SPECS.secondLast1, '1011');
  assert.equal(w1011.accepted, true, 'the 2nd-to-last symbol of 1011 is 1');
  assert.ok(w1011.witness);
  assert.equal(w1011.witness![0], 's₀');
  assert.equal(w1011.witness![w1011.witness!.length - 1], 's₂');
  assert.equal(w1011.witness!.filter((t) => t === '0' || t === '1').length, 4);
  assert.equal(w1011.witness!.includes(NFA_EPS), false, 'this machine has no free moves');
  assert.equal(runNfaSpec(NFA_SPECS.secondLast1, '1001').accepted, false);
  assert.equal(runNfaSpec(NFA_SPECS.secondLast1, '1').accepted, false, 'one bit has no 2nd-to-last');
  const w110 = runNfaSpec(eps, '110');
  assert.equal(w110.accepted, true);
  assert.ok(w110.witness!.includes(NFA_EPS), 'the union branch is chosen for free');
  assert.equal(w110.steps[0].after.length >= 2, true);
  assert.equal(runNfaSpec(eps, '10').accepted, false);
  assert.equal(runNfaSpec(eps, '').accepted, false, 'λ is in neither half of the union');
  assert.equal(runNfaSpec(NFA_SPECS.begins11, '0').accepted, false);
  assert.equal(runNfaSpec(NFA_SPECS.begins11, '2').valid, false, 'foreign symbols are refused');

  // Positive control: a hand-edited machine must FAIL the checks, not silently pass them.
  const tampered: NfaSpec = {
    ...NFA_SPECS.secondLast1,
    delta: {
      ...NFA_SPECS.secondLast1.delta,
      's₁': { '0': [], '1': [] },
    },
  };
  assert.equal(runNfaSpec(tampered, '11').accepted, false, 'the broken branch cannot reach s₂');
  assert.equal(tampered.acceptsKeys(['1', '1']), true);
  const broken = checkNfaAgainstLanguage(tampered, 4);
  assert.equal(broken.ok, false);
  assert.ok(broken.mismatches.length > 0);
  assert.equal(subsetConstruction(tampered).rows.length, 2, 'and the construction shrinks with it');
});

test('regular expressions compile to ε-NFAs accepting exactly what the course says', () => {
  const words = (maxLen: number, alphabet: string[]) => {
    const out: string[][] = [[]];
    const grow = (prefix: string[]) => {
      if (prefix.length >= maxLen) return;
      for (const k of alphabet) {
        const next = [...prefix, k];
        out.push(next);
        grow(next);
      }
    };
    grow([]);
    return out;
  };
  const all = words(6, ['0', '1']);
  assert.equal(all.length, 127, '1 + 2 + 4 + … + 64 words up to length 6');

  // The printer must not invent or hide precedence.
  const printed = (src: string) => {
    const p = parseRegex(src);
    return p.ok ? regexText(p.ast) : `ERR ${p.error}`;
  };
  assert.equal(printed('0 + 11*'), '0 + 11*', 'star binds tighter than concatenation, which binds tighter than union');
  assert.equal(printed('(0+1)(0+1)'), '(0 + 1)(0 + 1)', 'a starred group keeps its parentheses');
  assert.equal(printed('(0 + 1(01*0)*1)*'), '(0 + 1(01*0)*1)*', 'the ticket round-trips unchanged');
  assert.equal(printed('0·1'), '01', 'the explicit concatenation dot is a spacer');
  assert.equal(printed('λ + 1'), 'λ + 1');

  // Each expression must accept exactly what the course machine for that language accepts.
  const pairs: Array<[string, (keys: readonly string[]) => boolean]> = [
    ['(0 + 1)*1(0 + 1)', NFA_SPECS.secondLast1.acceptsKeys],
    ['(0 + 1)*00(0 + 1)*', DFA_SPECS.contains00.acceptsKeys],
    ['(0 + 1(01*0)*1)*', DFA_SPECS.div3.acceptsKeys],
    ['11(0 + 1)*', NFA_SPECS.begins11.acceptsKeys],
  ];
  const shapes: Record<string, number> = {};
  for (const [src, truth] of pairs) {
    const built = regexToNfaSpec(src);
    assert.ok(built.ok, `${src} parses`);
    const spec = built.spec;
    assert.equal(spec.id, 'regex', 'a generated machine is marked, never a preset');
    assert.equal(spec.states.length, new Set(spec.states).size);
    assert.equal(spec.accepting.length, 1, 'Thompson construction has one accepting state');
    assert.ok(spec.states.includes(spec.start));
    for (const s of spec.states) {
      for (const c of spec.classes) {
        assert.ok(Array.isArray(spec.delta[s][c.key]), `${src}: ${s} has a row for ${c.key}`);
      }
    }
    let wrong: string[] = [];
    for (const w of all) {
      if (spec.acceptsKeys(w) !== truth(w)) wrong.push(w.join('') || 'λ');
      const viaRun = runNfaSpec(spec, w.join('')).accepted;
      if (viaRun !== regexAcceptsKeys(built.ast, w)) wrong.push(`run≠tree:${w.join('') || 'λ'}`);
    }
    assert.deepEqual(wrong, [], `${src} agrees with its course oracle and with the syntax tree`);
    const conformance = checkNfaAgainstLanguage(spec, 6);
    assert.equal(conformance.ok, true, `${src} passes the swept check`);
    assert.equal(conformance.tested, 127);
    shapes[src] = spec.states.length;
  }
  assert.deepEqual(shapes, {
    '(0 + 1)*1(0 + 1)': 16,
    '(0 + 1)*00(0 + 1)*': 20,
    '(0 + 1(01*0)*1)*': 20,
    '11(0 + 1)*': 12,
  });

  // The construction side of Kleene: a 16-state ε-NFA lands on Ticket 6’s 4-state DFA, and
  // Ticket 9’s R lands on Figure 9.1’s 3-state DFA.
  const second = regexToNfaSpec('(0 + 1)*1(0 + 1)');
  assert.ok(second.ok);
  const secondBuilt = subsetConstruction(second.spec);
  assert.equal(secondBuilt.rows.length, 5, 'four live subsets plus the dead ∅');
  assert.equal(secondBuilt.epsAtStart, 5, 'the start set opens five states wide through ε-moves');
  const secondMin = minimizeDfa(subsetToDfaSpec(second.spec, secondBuilt));
  assert.equal(secondMin.reduced.states.length, 4, 'and Myhill–Nerode returns the ticket’s 4');
  assert.equal(secondMin.wordMismatches, 0);

  const div3 = regexToNfaSpec('(0 + 1(01*0)*1)*');
  assert.ok(div3.ok);
  const div3Min = minimizeDfa(subsetToDfaSpec(div3.spec));
  assert.equal(div3Min.reduced.states.length, 3, 'Figure 9.1 has three remainder states');
  assert.equal(div3Min.wordMismatches, 0);
  assert.equal(div3.spec.language, 'L = { w ∈ {0, 1}* | w matches R = (0 + 1(01*0)*1)* }');

  // Malformed input is refused with a position, and a symbol-less expression is refused at all.
  for (const bad of ['(0 + 1', '0 + )', '*1', 'a??', 'a{2}']) {
    const r = regexToNfaSpec(bad);
    assert.equal(r.ok, false, `${bad} is refused`);
    if (r.ok === false) assert.match(r.error, /position \d+|not part of this syntax/);
  }
  // ∅ is legal syntax but names no symbol, so the parser takes it and the builder refuses it.
  const noneAst = parseRegex('∅');
  assert.ok(noneAst.ok, '∅ parses as the empty language');
  assert.equal(regexText(noneAst.ast), '∅');
  assert.equal(regexAcceptsKeys(noneAst.ast, ['0']), false);
  const noneMachine = regexToNfaSpec('∅');
  assert.equal(noneMachine.ok, false, 'a machine with no alphabet cannot be swept');
  if (!noneMachine.ok) assert.match(noneMachine.error, /names no input symbol/);
  const empty = regexToNfaSpec('   ');
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.match(empty.error, /Type an expression first/);
  const symbolless = regexToNfaSpec('λ*');
  assert.equal(symbolless.ok, false, 'a machine with no alphabet cannot be swept');

  // Every shipped course expression parses.
  for (const preset of REGEX_PRESETS) assert.ok(parseRegex(preset.src).ok, preset.src);

  // Positive control: drop the tail of the expression and the cross-check must notice.
  const shorter = regexToNfaSpec('(0 + 1)*1');
  assert.ok(shorter.ok);
  const drift = all.filter((w) => shorter.spec.acceptsKeys(w) !== NFA_SPECS.secondLast1.acceptsKeys(w));
  assert.ok(drift.length > 0, 'otherwise the agreement above proves nothing');
});

const sweepWords = (letters: readonly string[], maxLen: number) => {
  const out: string[][] = [[]];
  let frontier: string[][] = [[]];
  for (let n = 0; n < maxLen; n += 1) {
    const next = frontier.flatMap((w) => letters.map((c) => [...w, c]));
    out.push(...next);
    frontier = next;
  }
  return out;
};

test('state elimination turns every course machine back into an equivalent expression', () => {
  // The identities the eliminator leans on, each one pinned as printed text.
  const parse = (src: string) => {
    const r = parseRegex(src);
    assert.ok(r.ok, src);
    return r.ast;
  };
  assert.equal(regexText(simplifyRegex(parse('∅ + 01'))), '01');
  assert.equal(regexText(simplifyRegex(parse('λ01'))), '01');
  assert.equal(regexText(simplifyRegex(parse('∅01'))), '∅');
  assert.equal(regexText(simplifyRegex(parse('∅*'))), 'λ');
  assert.equal(regexText(simplifyRegex(parse('(0*)*'))), '0*');
  assert.equal(regexText(simplifyRegex(parse('0 + 0'))), '0');

  for (const id of Object.keys(DFA_SPECS) as DfaId[]) {
    const spec = DFA_SPECS[id];
    const letters = spec.classes.map((c) => c.key);
    const g = dfaToRegex(spec);
    const words = sweepWords(letters, id === 'div3' ? 8 : 6);
    const bad = words.filter((w) => regexAcceptsKeys(g.ast, w) !== spec.acceptsKeys(w));
    assert.deepEqual(
      bad.slice(0, 3).map((w) => w.join('') || 'λ'),
      [],
      `${id}: ${bad.length} words disagree between R and the machine`
    );
    assert.equal(g.stages.length, spec.states.length + 1, `${id}: one stage per removal`);
    assert.equal(g.stages[0].live.length, spec.states.length);
    assert.equal(g.stages[g.stages.length - 1].live.length, 0);
    assert.equal(g.stages[g.stages.length - 1].done, true);
    assert.ok(
      g.steps.every((s) => s.merged >= 0 && s.detail.includes(s.removed)),
      `${id}: every step explains the state it removed`
    );
  }

  // Ticket 9 Q1 writes R = (0 + 1(01*0)*1)* for the divisible-by-3 machine. Eliminating
  // Figure 9.1 in the opposite order to the rows reproduces the course expression exactly.
  const div3 = dfaToRegex(DFA_SPECS.div3, [...DFA_SPECS.div3.states].reverse());
  assert.equal(div3.expression, '(0 + 1(01*0)*1)*');
  // The order genuinely changes the size of the answer, which is what the bench tells the student.
  const div3CourseOrder = dfaToRegex(DFA_SPECS.div3);
  assert.ok(
    div3CourseOrder.expression.length > div3.expression.length + 20,
    `${div3CourseOrder.expression.length} vs ${div3.expression.length}`
  );

  // A machine whose language is empty answers ∅, and a partial order is finished for you.
  const nothing: DfaSpec = {
    id: 'derived',
    title: 'a DFA with no final state',
    language: 'L = ∅',
    classes: [
      { key: '0', match: (c) => c === '0' },
      { key: '1', match: (c) => c === '1' },
    ],
    states: ['x', 'y'],
    start: 'x',
    accepting: [],
    delta: { x: { '0': 'y', '1': 'x' }, y: { '0': 'x', '1': 'y' } },
    alphabetError: '',
    acceptsKeys: () => false,
    describe: () => '',
  };
  assert.equal(dfaToRegex(nothing).expression, '∅');
  const partial = dfaToRegex(DFA_SPECS.contains00, ['s₀']);
  assert.equal(partial.order.length, 3, 'the two states not tapped are still eliminated');
  const containsWords = sweepWords(['0', '1'], 6);
  assert.equal(
    containsWords.filter((w) => regexAcceptsKeys(partial.ast, w) !== DFA_SPECS.contains00.acceptsKeys(w))
      .length,
    0
  );

  // Kleene both ways on the derived machine: regex → NFA → DFA → regex keeps the language.
  const compiled = regexToNfaSpec('(0 + 1)*1(0 + 1)');
  assert.ok(compiled.ok);
  const roundTrip = dfaToRegex(minimizeDfa(subsetToDfaSpec(compiled.spec)).reduced);
  const rtWords = sweepWords(['0', '1'], 6);
  assert.equal(
    rtWords.filter((w) => regexAcceptsKeys(roundTrip.ast, w) !== compiled.spec.acceptsKeys(w)).length,
    0,
    'the printed expression must describe the ticket language'
  );
  const unionTrip = dfaToRegex(minimizeDfa(subsetToDfaSpec(NFA_SPECS.union00or11)).reduced);
  assert.equal(
    sweepWords(['0', '1'], 6).filter(
      (w) => regexAcceptsKeys(unionTrip.ast, w) !== NFA_SPECS.union00or11.acceptsKeys(w)
    ).length,
    0
  );

  // Positive control: a hand-broken expression must fail the same sweep that passes above.
  const wrong = parse('(0 + 1)*00(0 + 1)');
  assert.ok(
    containsWords.some((w) => regexAcceptsKeys(wrong, w) !== DFA_SPECS.ends01.acceptsKeys(w)),
    'otherwise the agreement above proves nothing'
  );
});

test('Mealy machines convert to Moore by state splitting and print the same stream one symbol late', () => {
  // Ticket 10 Q1 works this exact conversion by hand: s₁ is entered only with 0, s₀ with both.
  const edge = MEALY_TABLES.edge01;
  const conv = mealyToMoore(edge);
  assert.deepEqual(conv.splits.find((s) => s.state === 's₁')?.incoming, ['0']);
  assert.equal(conv.splits.find((s) => s.state === 's₁')?.action, 'keep');
  assert.deepEqual(
    conv.splits.find((s) => s.state === 's₀')?.copies,
    ['s₀/0', 's₀/1'],
    'the ticket splits s₀ into s_{0,0} and s_{0,1}'
  );
  assert.equal(conv.moore.states.length, 3, '2 Mealy states become the ticket’s 3 Moore states');
  assert.equal(conv.moore.start, 's₀/0', 'and the start copy is the one that prints the leading 0');
  assert.equal(conv.splitCount, 1);
  // Ticket step 2 and step 3, arrow by arrow.
  assert.equal(conv.moore.delta['s₀/0']['0'], 's₁/0');
  assert.equal(conv.moore.delta['s₀/0']['1'], 's₀/0');
  assert.equal(conv.moore.delta['s₀/1']['0'], 's₁/0');
  assert.equal(conv.moore.delta['s₀/1']['1'], 's₀/0');
  assert.equal(conv.moore.delta['s₁/0']['0'], 's₁/0');
  assert.equal(conv.moore.delta['s₁/0']['1'], 's₀/1', 'the arc that wrote 1 is redirected to the new copy');
  assert.equal(conv.moore.output['s₀/1'], '1');

  // Ticket 1 Q1 traces the rising-edge Moore machine on 01101 and publishes "001001".
  assert.equal(runMealyTable(edge, '01101').output, '01001');
  assert.equal(runMooreTable(conv.moore, '01101').output, '001001');

  // The theorem, swept: Moore output = leading symbol + Mealy output, for every word.
  for (const id of Object.keys(MEALY_TABLES) as (keyof typeof MEALY_TABLES)[]) {
    const m = MEALY_TABLES[id];
    const built = mealyToMoore(m);
    const cmp = compareTransducers(m, built.moore, 6);
    assert.equal(cmp.bad.length, 0, `${id}: ${cmp.bad.join(', ')} disagree`);
    assert.equal(cmp.tested, 127, `${id}: every binary word up to length 6`);
    assert.equal(built.moore.output[built.moore.start], built.initialOutput);
    assert.equal(runMooreTable(built.moore, '').valid, false, 'λ prints the state symbol only');

    // The reverse direction never splits, so it round-trips the state count.
    const back = mooreToMealy(built.moore);
    assert.deepEqual(back.states, built.moore.states);
    assert.equal(compareTransducers(back, built.moore, 5).bad.length, 0);
    for (const w of ['0', '1', '01', '110', '01101']) {
      assert.equal(runMealyTable(back, w).output, runMooreTable(built.moore, w).output.slice(1), w);
    }
  }

  // Which states split is the exam sentence worth memorising.
  assert.deepEqual(
    mealyToMoore(MEALY_TABLES.threeOnes).splits.map((s) => s.action),
    ['keep', 'keep', 'split'],
    'S2 is entered with 0 on the way in and with 1 on the way round'
  );
  const delay = mealyToMoore(MEALY_TABLES.unitDelay);
  assert.equal(delay.moore.states.length, 5, 'the mechanical split is correct but not minimal');
  assert.deepEqual(delay.splits.find((s) => s.state === 'S0')?.incoming, [], 'nothing returns to S0');

  // The lecture’s published unit-delay table and its shift, kept honest.
  assert.deepEqual(MEALY_TABLES.unitDelay.delta.S1, { '0': 'S2', '1': 'S1' });
  assert.deepEqual(MEALY_TABLES.unitDelay.gamma.S1, { '0': '1', '1': '1' });
  assert.equal(runMealyTable(MEALY_TABLES.unitDelay, '1101').output, '0110');
  assert.equal(runMealyTable(MEALY_TABLES.unitDelay, '1111').output, '0111');
  assert.equal(runMealyTable(MEALY_TABLES.unitDelay, '0101').output, '0010');

  // Bad symbols are refused rather than skipped.
  assert.equal(runMealyTable(edge, '0x1').valid, false);
  assert.equal(runMooreTable(conv.moore, '2').valid, false);

  // Positive control: move one output label and the sweep must notice it.
  const broken = { ...conv.moore, output: { ...conv.moore.output, 's₁/0': '1' } };
  assert.ok(compareTransducers(edge, broken, 4).bad.length > 0);
});

test('quantified statements unroll into countable cases and negate rule by rule', () => {
  // Ticket 4 Q3 asks for the expansion and for ¬φ in normal form; both are computed, not recited.
  const expected: Record<string, boolean> = {
    primeToBig: false,
    primeNotBig: true,
    orSplit: true,
    splitOr: false,
    depends: true,
    fixed: false,
    nestedChain: true,
    hasNeighbour: false,
    starVertex: false,
    hasMultiple: true,
    commonMultiple: true,
  };
  assert.equal(QUANT_PRESETS.length, Object.keys(expected).length);

  for (const preset of QUANT_PRESETS) {
    const dom = QUANT_STRUCTURES[preset.structure];
    const parsed = parseQuant(preset.source, dom);
    assert.equal(parsed.ok, true, `${preset.id}: ${parsed.ok ? '' : parsed.error}`);
    if (!parsed.ok) continue;
    assert.equal(checkQuant(parsed.ast, dom), null, `${preset.id} must be a sentence`);
    assert.deepEqual(quantFreeVars(parsed.ast), [], `${preset.id} has no free variable`);
    assert.equal(expected[preset.id] !== undefined, true, `${preset.id} is pinned below`);

    const ex = explainQuant(parsed.ast, dom);
    assert.equal(ex.value, expected[preset.id], `${preset.id} truth on its own domain`);
    for (const step of ex.steps) {
      assert.equal(step.cases.length, dom.elements.length, `${preset.id}: one case per element`);
      assert.equal(
        step.join,
        step.binder === '∀' ? '∧' : '∨',
        `${preset.id}: ∀ is the conjunction, ∃ the disjunction`,
      );
    }

    const neg = negateQuant(parsed.ast, dom);
    assert.equal(neg.isNnf, true, `${preset.id}: every ¬ ends on an atom — ${neg.text}`);
    assert.equal(neg.agrees, true, `${preset.id}: the rewrite still says ¬φ`);
    assert.equal(evalQuant(neg.result, dom), !expected[preset.id]);
  }

  // The two slips the question is marked on, shown rather than described.
  const nums = QUANT_STRUCTURES.numbers;
  const chain = parseQuant('∀x (P(x) → ∃y (Q(y) ∧ x ≠ y))', nums);
  assert.equal(chain.ok, true);
  if (chain.ok) {
    const neg = negateQuant(chain.ast, nums);
    assert.equal(neg.steps.length, 4);
    assert.equal(neg.text, '∃x (P(x) ∧ ∀y (¬Q(y) ∨ ¬(x ≠ y)))');
    assert.deepEqual(
      neg.steps.map((s) => s.rule),
      ['¬∀x φ ⇒ ∃x ¬φ', '¬(P → Q) ⇒ P ∧ ¬Q', '¬∃x φ ⇒ ∀x ¬φ', '¬(P ∧ Q) ⇒ ¬P ∨ ¬Q'],
    );
    // Each line is a complete formula, and no line carries doubled brackets.
    for (const s of neg.steps) {
      assert.equal(s.to.includes('))(') || s.to.includes('¬(('), false, s.to);
    }
  }
  const scope = parseQuant('∀x P(x) → Q(x)', nums);
  assert.equal(scope.ok, true);
  if (scope.ok) {
    assert.match(checkQuant(scope.ast, nums) ?? '', /neither bound/);
    assert.equal(quantText(scope.ast), '(∀x P(x)) → Q(x)', 'the scope is bracketed when it is read back');
  }

  // ∀ does not distribute over ∨: same letters, different sentence, different answer.
  const of = (src: string, dom: QuantStructure) => {
    const r = parseQuant(src, dom);
    if (!r.ok) throw new Error(`${src}: ${r.error}`);
    return r.ast;
  };
  assert.equal(evalQuant(of('∀x (P(x) ∨ Q(x))', nums), nums), true);
  assert.equal(
    evalQuant(of('∀x P(x) ∨ ∀x Q(x)', nums), nums),
    false,
    'the split reading is false because 2 and 3 are not > 3',
  );

  // ASCII aliases reach the same formula.
  const ascii = parseQuant('exists x (P(x) & !Q(x))', nums);
  assert.equal(ascii.ok, true);
  if (ascii.ok) assert.equal(quantText(ascii.ast), '∃x (P(x) ∧ ¬Q(x))');

  // Malformed or out-of-domain input is refused with a sentence a student can act on.
  for (const [src, re] of [
    ['∀x (P(x)', /never closed/],
    ['P(x) ∧', /ends early/],
    ['∀ (x)', /must be followed by a variable/],
    ['Z(x)', /is not a relation/],
    ['P(x, y)', /takes 1 argument/],
    ['Q(9)', /is not an element of D/],
    ['@x P(x)', /is not part of this notation/],
  ] as [string, RegExp][]) {
    const dom = QUANT_STRUCTURES.numbers;
    const r = parseQuant(src, dom);
    const msg = r.ok ? (checkQuant(r.ast, dom) ?? '') : r.error;
    assert.match(msg, re, src);
  }

  // The expansion names the element that decides the answer.
  const graph = QUANT_STRUCTURES.graph;
  const neighbour = parseQuant('∀x ∃y Adj(x, y)', graph);
  assert.equal(neighbour.ok, true);
  if (neighbour.ok) {
    assert.equal(explainQuant(neighbour.ast, graph).steps[0].verdict, 'counterexample: x = e');
    const withoutE = { ...graph, elements: graph.elements.filter((el) => el !== 'e') };
    assert.equal(evalQuant(neighbour.ast, withoutE), true, 'drop the isolated vertex and it holds');
  }
  const div = QUANT_STRUCTURES.divides;
  const common = parseQuant('∃y ∀x Dvd(x, y)', div);
  assert.equal(common.ok, true);
  if (common.ok) {
    assert.equal(explainQuant(common.ast, div).steps[0].verdict, 'witness: y = 12');
    // Order is free here, which is exactly why the ticket picks this domain.
    assert.equal(evalQuant(of('∀x ∃y Dvd(x, y)', div), div), true);
  }

  // Positive control: re-read the same statements on perturbed domains. The rewriter must stay
  // equivalent while at least one truth value flips, so the pinned values above are not vacuous.
  const variants = [
    { P: [['2'], ['3'], ['5']] },
    { P: [['2'], ['3'], ['5'], ['6']] },
    { P: [['4'], ['5'], ['6']] },
    { P: [['2']] },
  ];
  let flipped = 0;
  for (const v of variants) {
    const dom = {
      ...nums,
      relations: { ...nums.relations, P: { ...nums.relations.P, tuples: v.P } },
    };
    for (const src of ['∀x (P(x) → Q(x))', '∀x (P(x) → ∃y (Q(y) ∧ x ≠ y))', '∀x (P(x) ∨ Q(x))']) {
      const ast = of(src, dom);
      const value = evalQuant(ast, dom);
      const neg = negateQuant(ast, dom);
      assert.equal(evalQuant(neg.result, dom), !value, `${src} on ${v.P.join('')}`);
      assert.equal(neg.isNnf, true, src);
      if (src === '∀x (P(x) → Q(x))' && value === true) flipped += 1;
    }
  }
  assert.ok(flipped > 0, 'a variant must make the false universal true, or the sweep proves nothing');
});

test('set operations are region arithmetic and an identity dies in a named region', () => {
  const must = (src: string) => {
    const r = parseSetExpr(src);
    if (!r.ok) throw new Error(`${src}: ${r.error}`);
    return r.expr;
  };
  const of = (src: string) => {
    const r = parseSetIdentity(src);
    if (!r.ok || !r.rhs) throw new Error(`${src}: ${r.ok ? 'no rhs' : r.error}`);
    return { lhs: r.expr, rhs: r.rhs };
  };
  const list = (xs: string[]) => xs.join(',');

  // Worked Example 1 of ticket 2 publishes these lines on U = {1..7}; the plate must agree.
  const ticket = SET_PRESETS[0];
  const U = ticket.universe;
  const sets: Record<SetVar, string[]> = { A: ticket.sets.A, B: ticket.sets.B, C: ticket.sets.C };
  assert.equal(list(evalSetElements(must('A \\ B'), U, sets)), '1,2');
  assert.equal(list(evalSetElements(must('B - A'), U, sets)), '5,6');
  assert.equal(list(evalSetElements(must('A △ B'), U, sets)), '1,2,5,6');
  assert.equal(list(evalSetElements(must("A'"), U, sets)), '5,6,7');
  assert.equal(list(evalSetElements(must('Bᶜ'), U, sets)), '1,2,7');
  assert.equal(list(evalSetElements(must('(A ∪ B)ᶜ'), U, sets)), '7');
  assert.equal(list(evalSetElements(must('Aᶜ ∩ Bᶜ'), U, sets)), '7');
  assert.equal(
    list(evalSetElements(must('U ∖ A'), U, sets)),
    list(evalSetElements(must('Aᶜ'), U, sets)),
    'the complement IS a difference',
  );
  for (const preset of SET_PRESETS) {
    for (const v of ['A', 'B', 'C'] as SetVar[]) {
      assert.ok(preset.sets[v].every((x) => preset.universe.includes(x)), `${preset.id}.${v} is not inside U`);
    }
  }

  // Eight regions, every element in exactly one of them.
  const regions = setRegions(U, sets);
  assert.equal(regions.length, 8);
  assert.equal(regions.reduce((n, r) => n + r.elements.length, 0), U.length);
  assert.equal(list(regions.find((r) => r.pattern.code === '111')!.elements), '4');
  assert.equal(list(regions.find((r) => r.pattern.code === '000')!.elements), '7');
  assert.equal(regions.find((r) => r.pattern.code === '001')!.elements.length, 0);
  assert.equal(
    SET_PATTERNS.filter((p) => evalSetPattern(must('A ∖ B'), p))
      .map((p) => p.code)
      .join(' '),
    '101 100',
    'A ∖ B is exactly the regions where A holds and B does not',
  );

  // Element-level arithmetic is what the student has to be able to write down.
  const diff = must('A ∖ (B ∪ C)');
  const lines = explainSetExpr(diff, U, sets);
  assert.equal(lines.length, 7);
  assert.equal(lines[0].trace, '(✓ ∖ (✗ ∪ ✗)) = ✓ in');
  assert.equal(lines[0].pattern.code, '100');
  assert.equal(lines.find((l) => l.element === '3')!.trace, '(✓ ∖ (✓ ∪ ✗)) = ✗ out');
  assert.equal(list(evalSetElements(diff, U, sets)), '1', 'only 1 is outside B and C');

  // Laws and traps: twelve of the sixteen hold, and every failure names its regions.
  const verdicts: Record<string, boolean> = {};
  const uu = SET_PATTERNS.map((p) => p.code);
  const regionSets: Record<SetVar, string[]> = {
    A: uu.filter((c) => c[0] === '1'),
    B: uu.filter((c) => c[1] === '1'),
    C: uu.filter((c) => c[2] === '1'),
  };
  for (const preset of SET_IDENTITY_PRESETS) {
    const { lhs, rhs } = of(preset.statement);
    const chk = checkSetIdentity(lhs, rhs);
    assert.equal(chk.rows.length, 8);
    verdicts[preset.id] = chk.holds;

    // Independent path: one element per region refutes exactly the dirty regions.
    const l = evalSetElements(lhs, uu, regionSets);
    const r = evalSetElements(rhs, uu, regionSets);
    const witness = l.filter((x) => !r.includes(x)).concat(r.filter((x) => !l.includes(x)));
    assert.equal(witness.length, chk.differ.length, preset.id);
    assert.equal(chk.holds, witness.length === 0, preset.id);

    // Random instances, computed element by element instead of region by region.
    let equal = 0;
    const trials = 200;
    for (let t = 0; t < trials; t += 1) {
      const pick = () => uu.slice(0, 5).filter(() => Math.random() < 0.5);
      const ss = { A: pick(), B: pick(), C: pick() };
      if (evalSetElements(lhs, uu, ss).join() === evalSetElements(rhs, uu, ss).join()) equal += 1;
    }
    assert.equal(chk.holds, equal === trials, `${preset.id}: ${equal}/${trials} random instances agreed`);
  }
  assert.deepEqual(
    Object.entries(verdicts)
      .filter(([, v]) => !v)
      .map(([k]) => k)
      .sort(),
    ['demSwapped', 'diffOverInter', 'diffSym', 'unionDiff'],
    'the four traps must fail and nothing else may',
  );
  assert.equal(verdicts.xorAssoc, true, '△ really is associative');
  assert.equal(verdicts.xorDistr, true, '∩ distributes over △');
  assert.equal(SET_IDENTITY_PRESETS.length, 16);

  const trap = of('A ∖ (B ∩ C) = (A ∖ B) ∩ (A ∖ C)');
  assert.match(checkSetIdentity(trap.lhs, trap.rhs).note, /^false in 2 regions — start with A ∩ B ∩ C/);
  const law = of('(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ');
  assert.match(checkSetIdentity(law.lhs, law.rhs).note, /^true in all eight regions/);

  // Printing keeps apart the readings the course keeps apart.
  assert.equal(setExprText(must("A - (B + C)'")), 'A ∖ (B ∪ C)ᶜ');
  assert.equal(setExprText(must('A ∩ (B ∪ C)')), 'A ∩ (B ∪ C)', 'a looser connective keeps its brackets');
  assert.equal(setExprText(must('A ∪ (B ∩ C)')), 'A ∪ B ∩ C', 'a tighter one does not need them');
  assert.notEqual(setExprText(must('A △ (B △ C)')), setExprText(must('(A △ B) △ C')));
  assert.equal(setExprText(must('(Aᶜ)ᶜ')), '(Aᶜ)ᶜ');
  assert.equal(setExprText(must('A ∖ B ∩ C')), '(A ∖ B) ∩ C', '∖ and ∩ share a level and run left to right');

  // Malformed input is refused in words the student can act on.
  for (const [src, re] of [
    ['A B', /nothing can follow/],
    ['A = B', /is not part of set notation/],
    ['(A ∩ B', /never closed/],
    ['A ∪', /ends early/],
    ['D ∪ A', /is not part of set notation/],
    ['A ∩ )', /cannot start/],
    ['', /no expression/],
  ] as [string, RegExp][]) {
    const r = parseSetExpr(src);
    assert.equal(r.ok, false, src);
    if (!r.ok) assert.match(r.error, re, src);
  }
  assert.equal(parseSetIdentity('A ∪ B').ok, false);

  // Counts the ticket quotes: inclusion–exclusion checked against the union actually built.
  const ie = inclusionExclusion(U, sets);
  assert.equal(ie.arithmetic, '4 + 4 + 3 − 2 − 2 − 2 + 1 = 6');
  assert.equal(ie.union.join(','), '1,2,3,4,5,6', 'the union is listed in order');
  assert.equal(ie.ok, true);
  const nested = SET_PRESETS[2];
  const ie2 = inclusionExclusion(nested.universe, nested.sets);
  assert.equal(ie2.arithmetic, '2 + 4 + 3 − 2 − 1 − 2 + 1 = 5');
  assert.equal(ie2.union.length, 5);
  assert.equal(ie2.ok, true);

  // |𝒫(A)| = 2^|A| and |A × B| = |A|·|B|, with the listing capped but the count exact.
  const power = powerSetSample(sets.A);
  assert.equal(power.total, 16);
  assert.equal(power.listed.length, 16);
  assert.equal(power.truncated, false);
  assert.deepEqual(power.listed[0], []);
  assert.deepEqual(power.listed[1], ['1'], 'the listing runs from the smallest subsets up');
  assert.deepEqual(power.listed[15], ['1', '2', '3', '4']);
  const big = powerSetSample(U, 8);
  assert.equal(big.total, 128);
  assert.equal(big.listed.length, 8);
  assert.equal(big.truncated, true);
  assert.deepEqual(big.listed.map((x) => x.length), [0, 1, 1, 1, 1, 1, 1, 2], 'a capped listing still starts at ∅');
  assert.deepEqual(big.listed[7], ['1', '2'], 'the cap cuts the two-element subsets in order');
  assert.equal(powerSetSample([]).total, 1, '𝒫(∅) = {∅}');
  const times = productSample(sets.A, sets.B);
  assert.equal(times.total, 16, '4 · 4');
  assert.equal(times.listed.length, 16);
  assert.equal(times.listed[0], '(1, 3)');
  assert.equal(times.listed[15], '(4, 6)');
  assert.equal(productSample([], sets.B).total, 0);
  const capped = productSample(sets.A, sets.B, 5);
  assert.equal(capped.total, 16);
  assert.equal(capped.listed.length, 5);
  assert.equal(capped.truncated, true);
});

test('digraph bench reads two degrees, directed walks, B, SCCs and Kahn stalls off every preset', () => {
  // --- the plate is the source of truth: every preset must be self-consistent ---
  for (const [id, preset] of Object.entries(DIGRAPH_PRESETS)) {
    assert.ok(preset.nodes.length <= DIGRAPH_LIMIT, `${id} exceeds the corner limit`);
    assert.equal(Object.keys(preset.coords).length, preset.nodes.length, `${id} has a corner without coordinates`);
    for (const arc of preset.arcs) {
      assert.ok(preset.nodes.includes(arc.u) && preset.nodes.includes(arc.v), `${id} arc ${arc.u}→${arc.v} points at nothing`);
    }
    assert.ok(preset.ticketRef.length > 10 && preset.note.length > 10, `${id} needs a ticket reference and a note`);
  }

  // --- Ticket 1 Q1: Figure 1.1 read with two degree columns instead of one ---
  const fig = DIGRAPH_PRESETS.fig11;
  const deg = digraphDegrees(fig);
  assert.deepEqual(
    deg.rows.map((r) => [r.id, r.inn, r.out, r.total, r.kind]),
    [
      ['v₁', 0, 2, 2, 'source'],
      ['v₂', 2, 2, 4, 'balanced'],
      ['v₃', 2, 2, 4, 'balanced'],
      ['v₄', 3, 3, 6, 'balanced'],
      ['v₅', 2, 0, 2, 'sink'],
    ],
    'the self-loop at v₄ must add +1 to each column, never +2 to one'
  );
  assert.deepEqual(deg.sources, ['v₁']);
  assert.deepEqual(deg.sinks, ['v₅']);
  assert.deepEqual(deg.loopVertices, ['v₄']);
  assert.deepEqual([deg.sumIn, deg.sumOut, deg.arcCount], [9, 9, 9]);
  assert.equal(deg.balanced, true, '∑d⁻ = ∑d⁺ = |E| is the whole Degree-Sum rule for digraphs');

  // --- A: rows are d⁺, columns are d⁻, and the grid is not symmetric ---
  const A = digraphMatrix(fig);
  assert.deepEqual(A, [
    [0, 1, 1, 0, 0],
    [0, 0, 1, 1, 0],
    [0, 0, 0, 1, 1],
    [0, 1, 0, 1, 1],
    [0, 0, 0, 0, 0],
  ]);
  assert.deepEqual(A.map((row) => row.reduce((s, x) => s + x, 0)), deg.rows.map((r) => r.out));
  assert.deepEqual(
    fig.nodes.map((_, j) => A.reduce((s, row) => s + row[j], 0)),
    deg.rows.map((r) => r.inn)
  );
  assert.equal(A.some((row, i) => row.some((cell, j) => cell !== A[j][i])), true, 'a digraph matrix is asymmetric');

  // --- walks: integer powers count them, Boolean ones only decide them ---
  const reach = directedWalkReport(fig);
  assert.deepEqual(reach.powers[1].counts[0], [0, 0, 1, 2, 1], 'the published row 1 of A² from the ticket');
  assert.deepEqual(reach.powers[1].bool[0], [0, 0, 1, 1, 1], 'collapsing 2 walks to 1 would destroy the count');
  assert.deepEqual(reach.powers[1].added.map((x) => `${x.u}>${x.v}`), ['v₁>v₄', 'v₁>v₅', 'v₂>v₂', 'v₂>v₅', 'v₃>v₂', 'v₄>v₃']);
  assert.equal(reach.closedAt, 3, 'R = A ∨ A² ∨ A³ for this digraph');
  assert.deepEqual(reach.reachBy['v₁'], ['v₂', 'v₃', 'v₄', 'v₅'], 'a source is not on a cycle, so it is not in its own set');
  assert.deepEqual(reach.reachBy['v₂'], ['v₂', 'v₃', 'v₄', 'v₅'], 'v₂ returns to itself along v₂ → v₃ → v₄ → v₂');
  assert.deepEqual(reach.onCycle, ['v₂', 'v₃', 'v₄']);
  assert.deepEqual(reach.distances['v₁'], { 'v₁': 0, 'v₂': 1, 'v₃': 1, 'v₄': 2, 'v₅': 2 });
  assert.equal(reach.agreesWithBfs, true, 'the Boolean closure and a BFS from every corner must agree');

  // --- the three connectivity levels are separate verdicts, each with a named witness ---
  const conn = digraphConnectivity(fig, reach);
  assert.deepEqual([conn.strong, conn.unilateral, conn.weak], [false, true, true]);
  assert.deepEqual([conn.fail?.level, conn.fail?.u, conn.fail?.v], ['strong', 'v₂', 'v₁']);
  assert.deepEqual(conn.coveringPath, ['v₁', 'v₂', 'v₃', 'v₄', 'v₅'], 'one directed path covering everyone is the unilateral proof');

  // --- SCCs shrink to a DAG, listed in condensation order ---
  const scc = digraphSccs(fig);
  assert.deepEqual(scc.groups, [['v₁'], ['v₂', 'v₃', 'v₄'], ['v₅']]);
  assert.deepEqual(scc.condensation.map((e) => `${e.from}>${e.to}`), ['0>1', '1>2']);
  assert.deepEqual(scc.condensation[0].arcs.map((a) => `${a.u}>${a.v}`), ['v₁>v₂', 'v₁>v₃']);
  assert.deepEqual([scc.componentOf['v₁'], scc.componentOf['v₃'], scc.componentOf['v₅']], [0, 1, 2]);
  assert.deepEqual([scc.acyclic, scc.trivial, scc.largest], [true, false, 3]);

  // --- Kahn releases the source, then stalls with a cycle as the answer ---
  const topo = digraphTopo(fig);
  assert.equal(topo.ok, false);
  assert.deepEqual(topo.order, ['v₁']);
  assert.deepEqual(topo.stuck, ['v₂', 'v₃', 'v₄', 'v₅']);
  assert.deepEqual(topo.cycle, ['v₂', 'v₃', 'v₄', 'v₂'], 'the stall must name the cycle the ticket callout teaches');
  assert.deepEqual(topo.steps.map((s) => s.picked), ['v₁']);

  assert.deepEqual(digraphEuler(fig).offenders.map((o) => o.id), ['v₁', 'v₅']);
  assert.equal(digraphEuler(fig).ok, false);

  // --- B: one column per arc, −1 at the tail and +1 at the head ---
  const inc = digraphIncidence(fig);
  assert.deepEqual([inc.grid.length, inc.grid[0].length], [5, 9], 'n × m, not m × n');
  assert.deepEqual(inc.arcNames, ['v₁→v₂', 'v₁→v₃', 'v₂→v₃', 'v₂→v₄', 'v₃→v₄', 'v₃→v₅', 'v₄→v₂', 'v₄→v₄', 'v₄→v₅']);
  assert.deepEqual(inc.grid.map((row) => row[6]), [0, 1, 0, -1, 0], 'v₄ → v₂ writes −1 in the v₄ row and +1 in the v₂ row');
  assert.deepEqual(inc.grid.map((row) => row[7]), [0, 0, 0, 0, 0], 'the self-loop column cancels to all zeros');
  assert.deepEqual(inc.loopArcs, [7]);
  assert.deepEqual(inc.rowSums, [-2, 0, 0, 0, 2], 'row sums are d⁻ − d⁺');
  assert.equal(inc.columnsSumZero, true);

  // --- positive control: the loop is what makes v₄ read (3, 3) and own an all-zero column ---
  const stripped = digraphDegrees(digraphToggleArc(fig, 'v₄', 'v₄').graph);
  assert.deepEqual(stripped.rows.map((r) => `${r.id}(${r.inn},${r.out})`), ['v₁(0,2)', 'v₂(2,2)', 'v₃(2,2)', 'v₄(2,2)', 'v₅(2,0)']);
  assert.equal(stripped.arcCount, 8);
  assert.deepEqual(digraphIncidence(digraphToggleArc(fig, 'v₄', 'v₄').graph).loopArcs, []);

  // --- Ticket 1 Q2 by hand: reachability that is not symmetry ---
  const r4 = DIGRAPH_PRESETS.reach4;
  const reach4 = directedWalkReport(r4);
  assert.deepEqual(reach4.powers[1].counts[0], [0, 0, 1, 0], 'v₁ reaches v₃ in exactly two steps');
  assert.deepEqual(reach4.reachBy['v₁'], ['v₂', 'v₃', 'v₄']);
  assert.deepEqual(reach4.reachBy['v₄'], [], 'the sink reaches nobody, itself included');
  assert.equal(reach4.closedAt, 3);
  assert.deepEqual(digraphSccs(r4).groups, [['v₁'], ['v₂', 'v₃'], ['v₄']]);
  assert.deepEqual(digraphTopo(r4).cycle, ['v₂', 'v₃', 'v₂']);

  // --- Ticket 3's schedule: a DAG is proved by the order Kahn produces ---
  const pre = DIGRAPH_PRESETS.prereq;
  const preTopo = digraphTopo(pre);
  assert.equal(preTopo.ok, true);
  assert.deepEqual(preTopo.order, ['M', 'D', 'A', 'T', 'C']);
  assert.deepEqual(preTopo.steps.map((s) => s.picked), ['M', 'D', 'A', 'T', 'C']);
  assert.deepEqual(digraphSccs(pre).groups, [['M'], ['D'], ['T'], ['A'], ['C']], 'singletons everywhere is exactly what a DAG looks like');
  const preConn = digraphConnectivity(pre);
  assert.deepEqual([preConn.strong, preConn.unilateral, preConn.weak], [false, false, true]);
  assert.deepEqual([preConn.fail?.level, preConn.fail?.u, preConn.fail?.v], ['unilateral', 'A', 'T']);
  assert.equal(preConn.coveringPath, null);
  assert.deepEqual(digraphIncidence(pre).rowSums, [-2, -1, 1, 0, 2]);
  assert.equal(directedWalkReport(pre).closedAt, 2);

  // --- the strongly connected control: one component, all three levels, Euler yes ---
  const c3 = DIGRAPH_PRESETS.cycle3;
  const c3Conn = digraphConnectivity(c3);
  assert.deepEqual([c3Conn.strong, c3Conn.unilateral, c3Conn.weak], [true, true, true]);
  assert.equal(c3Conn.fail, null);
  assert.deepEqual(digraphSccs(c3).groups, [['v₁', 'v₂', 'v₃']]);
  assert.deepEqual(digraphSccs(c3).condensation, []);
  assert.deepEqual(digraphTopo(c3).cycle, ['v₁', 'v₂', 'v₃', 'v₁']);
  assert.equal(digraphEuler(c3).ok, true, 'C₃ is balanced in one piece, so the directed circuit exists');
  const c3Reach = directedWalkReport(c3);
  assert.deepEqual(c3Reach.reachBy['v₁'], ['v₁', 'v₂', 'v₃'], 'on a cycle every corner reaches itself');
  assert.deepEqual(c3Reach.onCycle, ['v₁', 'v₂', 'v₃']);

  // --- a transitive tournament closes its whole closure on A alone ---
  const tour = DIGRAPH_PRESETS.tournament4;
  const tourReach = directedWalkReport(tour);
  assert.equal(tourReach.closedAt, 1, 'every pair with a 2-step walk also has the direct arc here');
  assert.deepEqual(tourReach.reachBy['A'], ['B', 'C', 'D']);
  assert.deepEqual(tourReach.onCycle, []);
  assert.deepEqual(digraphTopo(tour).order, ['A', 'B', 'C', 'D']);
  assert.deepEqual(digraphConnectivity(tour).coveringPath, ['A', 'B', 'C', 'D']);
  assert.equal(digraphConnectivity(tour).strong, false);

  // --- the negative control: two pieces plus an idle corner fails even weak connectivity ---
  const split = DIGRAPH_PRESETS.split;
  const splitConn = digraphConnectivity(split);
  assert.deepEqual([splitConn.strong, splitConn.unilateral, splitConn.weak], [false, false, false]);
  assert.deepEqual([splitConn.fail?.level, splitConn.fail?.u, splitConn.fail?.v], ['weak', 'v₁', 'v₃']);
  assert.equal(digraphEuler(split).connectedOnArcs, false);
  assert.deepEqual(digraphEuler(split).offenders.map((o) => o.id), ['v₃', 'v₄']);
  assert.deepEqual(digraphSccs(split).groups, [['v₅'], ['v₃'], ['v₄'], ['v₁', 'v₂']]);
  assert.deepEqual(digraphTopo(split).stuck, ['v₁', 'v₂']);

  // --- the converse: the degree columns swap, everything circular survives ---
  const conv = digraphConverse(fig);
  assert.deepEqual(
    digraphDegrees(conv).rows.map((r) => `${r.id}(${r.inn},${r.out})`),
    deg.rows.map((r) => `${r.id}(${r.out},${r.inn})`),
    'flipping every arrow trades the two columns'
  );
  assert.deepEqual(digraphMatrix(conv), A[0].map((_, j) => A.map((row) => row[j])), 'the converse matrix is the transpose');
  const asSets = (groups: string[][]) => groups.map((grp) => [...grp].sort().join(',')).sort();
  assert.deepEqual(asSets(digraphSccs(conv).groups), asSets(scc.groups), 'reversing every arc keeps every mutual-reachability class');
  assert.deepEqual(directedWalkReport(conv).onCycle, reach.onCycle);
  assert.deepEqual(directedWalkReport(conv).reachBy['v₁'], [], 'the old source became a sink');
  assert.deepEqual(digraphConnectivity(conv).coveringPath, ['v₅', 'v₂', 'v₃', 'v₄', 'v₁'], 'the covering path runs backwards');
  assert.deepEqual(digraphTopo(conv).cycle, ['v₂', 'v₄', 'v₂']);
  assert.deepEqual(digraphConverse(conv).arcs, fig.arcs, 'the converse is its own inverse');

  // --- the editing paths the plate actually takes ---
  const oneWay = digraphToggleArc(pre, 'C', 'M');
  assert.equal(oneWay.error, null);
  assert.equal(oneWay.secondWay, false, 'M → C did not exist either, so this pair stays one-way');
  const cycleNow = oneWay.graph;
  assert.equal(digraphTopo(cycleNow).ok, false, 'adding C → M must break the schedule');
  assert.ok(digraphTopo(cycleNow).cycle, 'and stall on a named cycle');
  assert.deepEqual(digraphSccs(cycleNow).groups, [['M', 'D', 'A', 'T', 'C']], 'one cycle through the schedule merges every corner into one component');
  const both = digraphToggleArc(cycleNow, 'M', 'C');
  assert.equal(both.secondWay, true, 'the reverse C → M is already on the plate');
  assert.equal(both.graph.arcs.length, pre.arcs.length + 2);
  const clearedOne = digraphToggleArc(both.graph, 'M', 'C').graph;
  assert.deepEqual(clearedOne.arcs, cycleNow.arcs, 'erasing one direction leaves the other standing');
  const restored = digraphToggleArc(clearedOne, 'C', 'M').graph;
  assert.deepEqual(restored.arcs, pre.arcs, 'toggle is its own inverse');
  assert.equal(digraphToggleArc(fig, 'v₃', 'v₂').secondWay, true, 'v₂ → v₃ exists, so the new pair must be drawn bowed apart');
  assert.equal(digraphToggleArc(fig, 'v₁', 'v₅').error, null);

  const placed = digraphAddVertex(pre, { x: 900, y: -40 });
  assert.equal(placed.error, null);
  const fresh = placed.graph.nodes[placed.graph.nodes.length - 1];
  assert.equal(fresh, 'v₁', 'the schedule uses letters, so a new corner takes the first free v-label');
  assert.deepEqual(placed.graph.coords[fresh], { x: 606, y: 34 }, 'a tap outside the plate is clamped onto it');
  const full: Digraph = {
    nodes: ['v₁', 'v₂', 'v₃', 'v₄', 'v₅', 'v₆', 'v₇', 'v₈'],
    coords: Object.fromEntries(['v₁', 'v₂', 'v₃', 'v₄', 'v₅', 'v₆', 'v₇', 'v₈'].map((n, i) => [n, { x: 40 + i * 60, y: 60 }])),
    arcs: [],
  };
  assert.equal(full.nodes.length, DIGRAPH_LIMIT);
  const crowded = digraphAddVertex(full, { x: 60, y: 300 });
  assert.match(crowded.error ?? '', /limit/, 'the bench stops at 8 corners so the matrices stay readable');
  assert.equal(crowded.graph.nodes.length, DIGRAPH_LIMIT);
  const dropped = digraphRemoveVertex(fig, 'v₄');
  assert.equal(dropped.error, null);
  assert.equal(dropped.graph.arcs.some((a) => a.u === 'v₄' || a.v === 'v₄'), false, 'deleting a corner deletes its arcs too');
  assert.equal(digraphDegrees(dropped.graph).balanced, true, 'and the degree sums stay honest afterwards');
  const moved = digraphMoveVertex(fig, 'v₁', { x: 12, y: 12 });
  assert.deepEqual(moved.coords['v₁'], { x: 34, y: 34 }, 'dragging past the rim stops at the margin');
  assert.deepEqual(moved.arcs, fig.arcs, 'moving a corner never changes the arc list');

  // --- degenerate plates stay readable instead of throwing ---
  const empty: Digraph = { nodes: [], coords: {}, arcs: [] };
  assert.deepEqual(digraphDegrees(empty).rows, []);
  assert.equal(digraphTopo(empty).ok, true);
  assert.deepEqual(digraphSccs(empty).groups, []);
  assert.deepEqual(digraphIncidence(empty).grid, []);
  const lone = digraphAddVertex(empty, { x: 100, y: 100 }).graph;
  const looped = digraphToggleArc(lone, 'v₁', 'v₁').graph;
  assert.deepEqual(digraphDegrees(looped).rows.map((r) => [r.inn, r.out, r.kind]), [[1, 1, 'balanced']], 'one loop, +1 to each column');
  assert.deepEqual(digraphIncidence(looped).grid, [[0]], 'and its incidence column is all zeros');
  assert.deepEqual(digraphIncidence(looped).loopArcs, [0]);
  assert.deepEqual(digraphTopo(looped).cycle, ['v₁', 'v₁'], 'a self-loop is the cycle Kahn cannot walk past');
  assert.deepEqual(directedWalkReport(looped).onCycle, ['v₁']);
  assert.deepEqual(digraphConnectivity(looped).coveringPath, ['v₁']);
  assert.equal(digraphEuler(looped).ok, true);
  assert.deepEqual(digraphRemoveVertex(looped, 'v₁').graph, empty);
});

test('Regression: mealyToMoore handles start state entered only with non-default output and allocationOf guards zero weights', () => {
  const edited = {
    ...MEALY_TABLES.edge01,
    gamma: {
      's₀': { '0': '0', '1': '1' },
      's₁': { '0': '0', '1': '1' },
    },
  };
  const conv = mealyToMoore(edited);
  assert.ok(
    conv.moore.states.includes(conv.moore.start),
    'Moore start state must exist in state list when start has only output-1 incoming arrows'
  );
  assert.equal(conv.initialOutput, '1');
  const mooreRun = runMooreTable(conv.moore, '0101');
  const mealyRun = runMealyTable(edited, '0101');
  assert.equal(mooreRun.valid, true);
  assert.equal(mooreRun.output, conv.initialOutput + mealyRun.output);

  assert.deepEqual(allocationOf([0, 0, 0], 45), [900, 900, 900]);
});

