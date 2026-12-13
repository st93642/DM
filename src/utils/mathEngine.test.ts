import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_TICKETS, DIAGRAMS } from '../data/tickets';
import { PRACTICE_PROBLEMS } from '../data/supplements';
import {
  evaluateCircuit,
  evaluateCircuitPreset,
  estimateTicketPages,
  filterPracticeProblems,
  filterTickets,
  getCircuitPresetTruthTable,
  getCircuitTruthTable,
  runDfa,
  runDijkstra,
  runMealy,
  runMst,
  runTuringMachine,
} from './mathEngine';
import { buildStandaloneExamHtml } from './htmlExporter';
import {
  BOOLEAN_PRESETS,
  GRAPH_SANDBOX_PRESETS,
  SPATIAL_GRAPH_MODELS,
  STANDARD_POST_FUNCTIONS,
  analyzeBoolean3,
  checkPostCompleteness,
  computeBfsFromVertex,
  computeGraphMetrics,
  evaluateAnfAt,
  runHavelHakimi,
  validateColoring,
} from './labAlgorithms';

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

  assert.equal(totalQuestions, 36);
});

test('Official Practice Test Bank contains all 16 problems with valid diagrams and filter support', () => {
  assert.equal(PRACTICE_PROBLEMS.length, 16);
  PRACTICE_PROBLEMS.forEach((p, idx) => {
    assert.equal(p.number, idx + 1);
    assert.ok(p.solutionBlocks.length >= 1);
    if (p.diagramId) {
      assert.ok(DIAGRAMS[p.diagramId], `Missing practice diagram ${p.diagramId}`);
    }
  });
  assert.equal(filterPracticeProblems(PRACTICE_PROBLEMS, '', 'graphs').length, 4);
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

test('Dijkstra presets (Compendium=13, Ticket 2 Exam DAG=11, Test #16=6) and MST algorithms (=24) compute exact optima', () => {
  const rMain = runDijkstra('A', 'compendium');
  assert.equal(rMain.finalDistances.F, 13);
  assert.deepEqual(rMain.shortestPathTo('F'), ['A', 'C', 'B', 'D', 'E', 'F']);

  const rDag = runDijkstra('0', 'ticket2Exam');
  assert.equal(rDag.finalDistances['7'], 11);
  assert.deepEqual(rDag.shortestPathTo('7'), ['0', '1', '4', '7']);

  const rTest16 = runDijkstra('a', 'test16');
  assert.equal(rTest16.finalDistances.z, 6);
  assert.deepEqual(rTest16.shortestPathTo('z'), ['a', 'd', 'e', 'z']);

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

test('buildStandaloneExamHtml exports complete offline HTML with course symbols, all 12 tickets, Practice Appendix, and embedded SVGs', () => {
  const html = buildStandaloneExamHtml(EXAM_TICKETS, DIAGRAMS, PRACTICE_PROBLEMS);
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('id="ticket-1"'));
  assert.ok(html.includes('id="ticket-12"'));
  assert.ok(html.includes('id="practice-appendix"'));
  assert.ok(html.includes('id="tp-16"'));
  assert.ok(html.includes('Kuratowski'));
  assert.ok(html.includes('<svg viewBox='));
  assert.ok(html.length > 75000, `Expected substantial expanded HTML output (got ${html.length} bytes)`);

  // Strictly offline: no remote fonts, API paths, or external URLs (except SVG XML namespace if present)
  assert.ok(!html.includes('fonts.googleapis'), 'Exported HTML must not reference Google Fonts');
  assert.ok(!html.includes('fonts.gstatic'), 'Exported HTML must not reference gstatic');
  assert.ok(!html.includes('/api/'), 'Exported HTML must not reference /api/ routes');
  const externalUrls = (html.match(/https?:\/\/[^\s"'<>]+/g) || []).filter(
    (u) => u !== 'http://www.w3.org/2000/svg'
  );
  assert.deepEqual(externalUrls, [], `Unexpected external URLs in offline HTML: ${externalUrls.join(', ')}`);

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

test('All 7 3D Spatial Graph models satisfy Euler formula, proper colorings, Hamiltonian cycles, and Max-Flow conservation', () => {
  for (const model of Object.values(SPATIAL_GRAPH_MODELS)) {
    const vIds = new Set(model.vertices.map((v) => v.id));
    assert.equal(vIds.size, model.vertices.length, `Duplicate vertex id in ${model.id}`);

    // Euler's formula on planar polyhedra
    if (model.planar && model.eulerFaces) {
      assert.equal(
        model.vertices.length - model.edges.length + model.eulerFaces,
        2,
        `Euler formula v - e + r = 2 failed for ${model.id}`
      );
    }

    // Proper coloring verification on undirected graphs
    if (!model.isFlowNetwork) {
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
      const edgeLookup = new Set<string>();
      for (const e of model.edges) {
        edgeLookup.add(`${e.u}::${e.v}`);
        edgeLookup.add(`${e.v}::${e.u}`);
      }
      for (let i = 0; i < cyc.length - 1; i++) {
        assert.ok(
          edgeLookup.has(`${cyc[i]}::${cyc[i + 1]}`),
          `Invalid Hamiltonian edge ${cyc[i]}-${cyc[i + 1]} in ${model.id}`
        );
      }
    }
  }

  // Specific Dodecahedron verification: 20 vertices, 30 edges, 3-regular
  const dodec = SPATIAL_GRAPH_MODELS.dodecahedron;
  assert.equal(dodec.vertices.length, 20);
  assert.equal(dodec.edges.length, 30);
  const dodecMetrics = computeGraphMetrics(
    dodec.vertices.map((v) => v.id),
    dodec.edges
  );
  assert.equal(dodecMetrics.minDegree, 3);
  assert.equal(dodecMetrics.maxDegree, 3);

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

