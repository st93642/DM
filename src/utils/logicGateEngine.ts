import { analyzeBoolean3, type Bit, type BooleanAnalysis } from './labAlgorithms';

// ============================================================================
// 1. SINGLE LOGIC GATE CATALOG & UNIVERSAL BASIS (NAND / NOR) ENGINE
// ============================================================================

export type GateType = 'NOT' | 'AND' | 'OR' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';
export type BinaryGateType = Exclude<GateType, 'NOT'>;

export interface SingleGateSpec {
  id: GateType;
  name: string;
  arity: 1 | 2;
  symbol: string;
  formula: string;
  plainRule: string;
  nandFormula: string;
  nandCount: number;
  norFormula: string;
  norCount: number;
  postNote: string;
  hardwareNote: string;
}

export const GATE_ORDER: readonly GateType[] = [
  'NOT',
  'AND',
  'OR',
  'NAND',
  'NOR',
  'XOR',
  'XNOR',
];

export const BINARY_GATES: readonly BinaryGateType[] = [
  'AND',
  'OR',
  'NAND',
  'NOR',
  'XOR',
  'XNOR',
];

export const SINGLE_GATE_SPECS: Record<GateType, SingleGateSpec> = {
  NOT: {
    id: 'NOT',
    name: 'NOT Gate (Inverter)',
    arity: 1,
    symbol: '¬p',
    formula: 'Y = ¬p = p̄',
    plainRule: 'Flips the input bit: 0 becomes 1 and 1 becomes 0.',
    nandFormula: 'p ↑ p',
    nandCount: 1,
    norFormula: 'p ↓ p',
    norCount: 1,
    postNote: 'Escapes T₀, T₁, and M (non-monotone, self-dual, linear).',
    hardwareNote: 'CMOS inverter uses only 2 transistors (1 PMOS + 1 NMOS) — the smallest logic gate.',
  },
  AND: {
    id: 'AND',
    name: 'AND Gate (Conjunction)',
    arity: 2,
    symbol: 'p ∧ q',
    formula: 'Y = p ∧ q',
    plainRule: 'Outputs 1 ONLY when BOTH inputs are 1; otherwise outputs 0.',
    nandFormula: '(p ↑ q) ↑ (p ↑ q)',
    nandCount: 2,
    norFormula: '(p ↓ p) ↓ (q ↓ q)',
    norCount: 3,
    postNote: 'Belongs to T₀, T₁, M; escapes S and L (non-linear).',
    hardwareNote: 'Used for masking bits, address decoding, and carry generation (C = x ∧ y).',
  },
  OR: {
    id: 'OR',
    name: 'OR Gate (Disjunction)',
    arity: 2,
    symbol: 'p ∨ q',
    formula: 'Y = p ∨ q',
    plainRule: 'Outputs 1 whenever AT LEAST ONE input is 1; outputs 0 only for (0, 0).',
    nandFormula: '(p ↑ p) ↑ (q ↑ q)',
    nandCount: 3,
    norFormula: '(p ↓ q) ↓ (p ↓ q)',
    norCount: 2,
    postNote: 'Belongs to T₀, T₁, M; escapes S and L (dual of AND).',
    hardwareNote: 'Used to combine interrupt lines and merge partial carry signals in adders.',
  },
  NAND: {
    id: 'NAND',
    name: 'NAND Gate (Sheffer Stroke)',
    arity: 2,
    symbol: 'p ↑ q',
    formula: 'Y = p ↑ q = ¬(p ∧ q)',
    plainRule: 'Outputs 0 ONLY when BOTH inputs are 1; outputs 1 for all other pairs.',
    nandFormula: 'p ↑ q',
    nandCount: 1,
    norFormula: '((p ↓ p) ↓ (q ↓ q)) ↓ ((p ↓ p) ↓ (q ↓ q))',
    norCount: 4,
    postNote: 'Functionally COMPLETE alone! Escapes all 5 Post classes (T₀, T₁, S, M, L).',
    hardwareNote: 'Preferred universal standard-cell gate in CMOS silicon & Flash memory (4 transistors).',
  },
  NOR: {
    id: 'NOR',
    name: 'NOR Gate (Peirce Arrow)',
    arity: 2,
    symbol: 'p ↓ q',
    formula: 'Y = p ↓ q = ¬(p ∨ q)',
    plainRule: 'Outputs 1 ONLY when BOTH inputs are 0; outputs 0 whenever any input is 1.',
    nandFormula: '((p ↑ p) ↑ (q ↑ q)) ↑ ((p ↑ p) ↑ (q ↑ q))',
    nandCount: 4,
    norFormula: 'p ↓ q',
    norCount: 1,
    postNote: 'Functionally COMPLETE alone! Escapes all 5 Post classes (dual of NAND).',
    hardwareNote: 'Cross-coupling two NOR gates forms an SR-Latch (1-bit sequential memory); powered Apollo AGC.',
  },
  XOR: {
    id: 'XOR',
    name: 'XOR Gate (Exclusive OR / Mod-2 Sum)',
    arity: 2,
    symbol: 'p ⊕ q',
    formula: 'Y = p ⊕ q = (p ∧ ¬q) ∨ (¬p ∧ q)',
    plainRule: 'Outputs 1 when inputs DIFFER (one is 0, one is 1); outputs 0 when inputs match.',
    nandFormula: '(p ↑ (p ↑ q)) ↑ (q ↑ (p ↑ q))',
    nandCount: 4,
    norFormula: '((p ↓ (p ↓ q)) ↓ (q ↓ (p ↓ q))) ↓ ((p ↓ (p ↓ q)) ↓ (q ↓ (p ↓ q)))',
    norCount: 5,
    postNote: 'Belongs to T₀ and L (linear); forms the addition operator in Zhegalkin ANF.',
    hardwareNote: 'Core of binary addition (Sum = x ⊕ y), parity checkers, CRC checksums, and stream ciphers.',
  },
  XNOR: {
    id: 'XNOR',
    name: 'XNOR Gate (Equivalence / Biconditional)',
    arity: 2,
    symbol: 'p ↔ q',
    formula: 'Y = p ↔ q = ¬(p ⊕ q)',
    plainRule: 'Outputs 1 when inputs are EQUAL (0,0 or 1,1); outputs 0 when inputs differ.',
    nandFormula: '((p ↑ (p ↑ q)) ↑ (q ↑ (p ↑ q))) ↑ ((p ↑ (p ↑ q)) ↑ (q ↑ (p ↑ q)))',
    nandCount: 5,
    norFormula: '(p ↓ (p ↓ q)) ↓ (q ↓ (p ↓ q))',
    norCount: 4,
    postNote: 'Belongs to T₁ and L (linear); equals 1 ⊕ p ⊕ q in Zhegalkin ANF.',
    hardwareNote: 'Hardware 1-bit equality comparator: chaining XNORs into an AND tests if two CPU words match.',
  },
};

export function evalGate(gate: GateType, a: Bit, b: Bit = 0): Bit {
  switch (gate) {
    case 'NOT':
      return a === 1 ? 0 : 1;
    case 'AND':
      return (a & b) as Bit;
    case 'OR':
      return (a | b) as Bit;
    case 'NAND':
      return a & b ? 0 : 1;
    case 'NOR':
      return a | b ? 0 : 1;
    case 'XOR':
      return (a ^ b) as Bit;
    case 'XNOR':
      return a === b ? 1 : 0;
  }
}

export function evalNandSynthesis(gate: GateType, p: Bit, q: Bit = 0): Bit {
  const nand = (x: Bit, y: Bit): Bit => (x & y ? 0 : 1);
  switch (gate) {
    case 'NOT':
      return nand(p, p);
    case 'AND': {
      const t = nand(p, q);
      return nand(t, t);
    }
    case 'OR':
      return nand(nand(p, p), nand(q, q));
    case 'NAND':
      return nand(p, q);
    case 'NOR': {
      const orVal = nand(nand(p, p), nand(q, q));
      return nand(orVal, orVal);
    }
    case 'XOR': {
      const w = nand(p, q);
      return nand(nand(p, w), nand(q, w));
    }
    case 'XNOR': {
      const w = nand(p, q);
      const xorVal = nand(nand(p, w), nand(q, w));
      return nand(xorVal, xorVal);
    }
  }
}

export function evalNorSynthesis(gate: GateType, p: Bit, q: Bit = 0): Bit {
  const nor = (x: Bit, y: Bit): Bit => (x | y ? 0 : 1);
  switch (gate) {
    case 'NOT':
      return nor(p, p);
    case 'AND':
      return nor(nor(p, p), nor(q, q));
    case 'OR': {
      const t = nor(p, q);
      return nor(t, t);
    }
    case 'NAND': {
      const andVal = nor(nor(p, p), nor(q, q));
      return nor(andVal, andVal);
    }
    case 'NOR':
      return nor(p, q);
    case 'XOR': {
      const w = nor(p, q);
      const xnorVal = nor(nor(p, w), nor(q, w));
      return nor(xnorVal, xnorVal);
    }
    case 'XNOR': {
      const w = nor(p, q);
      return nor(nor(p, w), nor(q, w));
    }
  }
}

export function getSingleGateTruthTable(
  gate: GateType
): Array<{ p: Bit; q?: Bit; out: Bit }> {
  if (gate === 'NOT') {
    return [
      { p: 0, out: evalGate('NOT', 0) },
      { p: 1, out: evalGate('NOT', 1) },
    ];
  }
  const rows: Array<{ p: Bit; q: Bit; out: Bit }> = [];
  for (const p of [0, 1] as const) {
    for (const q of [0, 1] as const) {
      rows.push({ p, q, out: evalGate(gate, p, q) });
    }
  }
  return rows;
}

// ============================================================================
// 2. 8 INTERACTIVE COMBINATIONAL CIRCUIT PRESETS (Live Schematic + Truth Table)
// ============================================================================

export type SchematicCircuitId =
  | 'ticket8Fig'
  | 'ticket8Exam'
  | 'test3'
  | 'test4a'
  | 'test4b'
  | 'fullAdder'
  | 'mux2to1'
  | 'majority3';

export interface CircuitPresetSpec {
  id: SchematicCircuitId;
  shortLabel: string;
  label: string;
  kicker: string;
  inputNames: string[];
  outputNames: string[];
  formula: string;
  simplifiedFormula: string;
  gateCount: number;
  depth: number;
  insight: string;
}

export const CIRCUIT_PRESET_ORDER: readonly SchematicCircuitId[] = [
  'ticket8Fig',
  'ticket8Exam',
  'test3',
  'test4a',
  'test4b',
  'fullAdder',
  'mux2to1',
  'majority3',
];

export const SCHEMATIC_CIRCUIT_SPECS: Record<SchematicCircuitId, CircuitPresetSpec> = {
  ticket8Fig: {
    id: 'ticket8Fig',
    shortLabel: 'Ticket 8 Fig 8.2',
    label: 'Ticket 8 · Fig 8.2 (6-Gate Network)',
    kicker: 'Ticket 8 Q2 · Multi-Level 6-Gate Network',
    inputNames: ['A', 'B', 'C'],
    outputNames: ['Y'],
    formula: 'Y = ((A ∧ ¬B) ∨ (B ⊕ C)) ∧ ¬(A ∧ C)',
    simplifiedFormula: '(A ∨ B) ⊕ C',
    gateCount: 6,
    depth: 4,
    insight:
      'Algebraic simplification collapses all 6 gates (depth 4) down to just 2 gates: (A ∨ B) ⊕ C (depth 2).',
  },
  ticket8Exam: {
    id: 'ticket8Exam',
    shortLabel: 'Ticket 8 Exam',
    label: 'Official Ticket 8 Exam · (p ∧ ¬q) ∨ ¬r',
    kicker: 'Official Exam Supplement · Ticket 8 Circuit',
    inputNames: ['p', 'q', 'r'],
    outputNames: ['G'],
    formula: 'G(p, q, r) = (p ∧ ¬q) ∨ ¬r',
    simplifiedFormula: '(p ∧ ¬q) ∨ ¬r',
    gateCount: 4,
    depth: 3,
    insight:
      'Outputs 0 ONLY when r = 1 AND (p = 0 or q = 1) — rows 001, 011, and 111. Realizable in just 3 NAND gates!',
  },
  test3: {
    id: 'test3',
    shortLabel: 'Test #3 (Fig 3)',
    label: 'Official Test #3 · (p ∨ ¬r) ∧ (¬p ∨ (q ∨ ¬r))',
    kicker: 'Official Test-Problems Sheet · Problem 3 (Figure 3)',
    inputNames: ['p', 'q', 'r'],
    outputNames: ['F'],
    formula: 'F(p, q, r) = (p ∨ ¬r) ∧ (¬p ∨ (q ∨ ¬r))',
    simplifiedFormula: '¬r ∨ (p ∧ q)',
    gateCount: 6,
    depth: 4,
    insight:
      'Factoring the common ¬r via distributivity simplifies this 6-gate circuit to ¬r ∨ (p ∧ q) ≡ r → (p ∧ q).',
  },
  test4a: {
    id: 'test4a',
    shortLabel: 'Test #4a (NAND)',
    label: 'Official Test #4a · ¬p ∨ ¬q (De Morgan NAND)',
    kicker: 'Official Test-Problems Sheet · Problem 4a (Rosen #40a)',
    inputNames: ['p', 'q'],
    outputNames: ['Out'],
    formula: 'Out(p, q) = ¬p ∨ ¬q',
    simplifiedFormula: '¬(p ∧ q) = p ↑ q',
    gateCount: 3,
    depth: 2,
    insight:
      'Bubble-pushing the two input inverters through the OR gate via De Morgan’s Law turns this 3-gate circuit into a single NAND gate!',
  },
  test4b: {
    id: 'test4b',
    shortLabel: 'Test #4b (NOR)',
    label: 'Official Test #4b · ¬(p ∨ (¬p ∧ q)) (NOR)',
    kicker: 'Official Test-Problems Sheet · Problem 4b (Rosen #40b)',
    inputNames: ['p', 'q'],
    outputNames: ['Out'],
    formula: 'Out(p, q) = ¬(p ∨ (¬p ∧ q))',
    simplifiedFormula: '¬p ∧ ¬q = p ↓ q',
    gateCount: 4,
    depth: 4,
    insight:
      'First apply absorption p ∨ (¬p ∧ q) ≡ p ∨ q, then negate to get ¬(p ∨ q) = ¬p ∧ ¬q = p ↓ q (a single NOR gate)!',
  },
  fullAdder: {
    id: 'fullAdder',
    shortLabel: '1-Bit Full-Adder',
    label: '1-Bit Full-Adder (Sum S & Carry C_out)',
    kicker: 'Ticket 8 Q1 · Fundamental CPU ALU Building Block',
    inputNames: ['x', 'y', 'c_in'],
    outputNames: ['S', 'C_out'],
    formula: 'S = x ⊕ y ⊕ c_in,   C_out = (x ∧ y) ∨ (c_in ∧ (x ⊕ y))',
    simplifiedFormula: '2·C_out + S = x + y + c_in',
    gateCount: 5,
    depth: 3,
    insight:
      'Built from two Half-Adders + one OR gate. Notice C_out is identical to the 3-input Majority function Maj(x, y, c_in)!',
  },
  mux2to1: {
    id: 'mux2to1',
    shortLabel: '2-to-1 MUX',
    label: '2-to-1 Multiplexer (Data Selector)',
    kicker: 'Ticket 8 Q1 · Shannon Expansion in Hardware',
    inputNames: ['d₀', 'd₁', 's'],
    outputNames: ['Y'],
    formula: 'Y = (¬s ∧ d₀) ∨ (s ∧ d₁)',
    simplifiedFormula: 's = 0 ⇒ d₀,  s = 1 ⇒ d₁',
    gateCount: 4,
    depth: 3,
    insight:
      'When selector s = 0, Y copies d₀; when s = 1, Y copies d₁. Directly implements Shannon’s Expansion Theorem in FPGAs!',
  },
  majority3: {
    id: 'majority3',
    shortLabel: '3-Input Majority',
    label: '3-Input Majority Voter · Maj(x, y, z)',
    kicker: 'Tickets 7, 8 & 9 · Self-Dual Monotone Voter Circuit',
    inputNames: ['x', 'y', 'z'],
    outputNames: ['Maj'],
    formula: 'Maj(x, y, z) = (x ∧ y) ∨ (y ∧ z) ∨ (x ∧ z)',
    simplifiedFormula: '1 iff x + y + z ≥ 2',
    gateCount: 5,
    depth: 3,
    insight:
      'Used in Triple Modular Redundancy (TMR) aerospace hardware: tolerates any single faulty bit. Both Self-Dual (S) and Monotone (M)!',
  },
};

export interface SchematicEvaluation {
  presetId: SchematicCircuitId;
  inputs: Bit[];
  wires: Record<string, Bit>;
  stages: Array<{ label: string; value: Bit }>;
  outputs: Array<{ label: string; value: Bit }>;
  simplified: Bit;
}

export function evaluateSchematicCircuit(
  presetId: SchematicCircuitId,
  in0: Bit,
  in1: Bit,
  in2: Bit = 0
): SchematicEvaluation {
  switch (presetId) {
    case 'ticket8Fig': {
      const notB = evalGate('NOT', in1);
      const aAndNotB = evalGate('AND', in0, notB);
      const bXorC = evalGate('XOR', in1, in2);
      const aNandC = evalGate('NAND', in0, in2);
      const orOut = evalGate('OR', aAndNotB, bXorC);
      const y = evalGate('AND', orOut, aNandC);
      const simplified = evalGate('XOR', evalGate('OR', in0, in1), in2);
      return {
        presetId,
        inputs: [in0, in1, in2],
        wires: {
          A: in0,
          B: in1,
          C: in2,
          notB,
          aAndNotB,
          bXorC,
          aNandC,
          orOut,
          Y: y,
        },
        stages: [
          { label: '¬B', value: notB },
          { label: 'A ∧ ¬B', value: aAndNotB },
          { label: 'B ⊕ C', value: bXorC },
          { label: '¬(A ∧ C)', value: aNandC },
          { label: 'OR Stage', value: orOut },
        ],
        outputs: [{ label: 'Y', value: y }],
        simplified,
      };
    }

    case 'ticket8Exam': {
      const notQ = evalGate('NOT', in1);
      const notR = evalGate('NOT', in2);
      const pAndNotQ = evalGate('AND', in0, notQ);
      const out = evalGate('OR', pAndNotQ, notR);
      return {
        presetId,
        inputs: [in0, in1, in2],
        wires: { p: in0, q: in1, r: in2, notQ, notR, pAndNotQ, G: out },
        stages: [
          { label: '¬q', value: notQ },
          { label: '¬r', value: notR },
          { label: 'p ∧ ¬q', value: pAndNotQ },
        ],
        outputs: [{ label: 'G', value: out }],
        simplified: out,
      };
    }

    case 'test3': {
      const notP = evalGate('NOT', in0);
      const notR = evalGate('NOT', in2);
      const pOrNotR = evalGate('OR', in0, notR);
      const qOrNotR = evalGate('OR', in1, notR);
      const bottomOr = evalGate('OR', notP, qOrNotR);
      const out = evalGate('AND', pOrNotR, bottomOr);
      const simplified = evalGate('OR', notR, evalGate('AND', in0, in1));
      return {
        presetId,
        inputs: [in0, in1, in2],
        wires: { p: in0, q: in1, r: in2, notP, notR, pOrNotR, qOrNotR, bottomOr, F: out },
        stages: [
          { label: '¬p', value: notP },
          { label: '¬r', value: notR },
          { label: 'p ∨ ¬r', value: pOrNotR },
          { label: 'q ∨ ¬r', value: qOrNotR },
          { label: '¬p ∨ (q ∨ ¬r)', value: bottomOr },
        ],
        outputs: [{ label: 'F', value: out }],
        simplified,
      };
    }

    case 'test4a': {
      const notP = evalGate('NOT', in0);
      const notQ = evalGate('NOT', in1);
      const out = evalGate('OR', notP, notQ);
      const simplified = evalGate('NAND', in0, in1);
      return {
        presetId,
        inputs: [in0, in1],
        wires: { p: in0, q: in1, notP, notQ, Out: out },
        stages: [
          { label: '¬p', value: notP },
          { label: '¬q', value: notQ },
        ],
        outputs: [{ label: 'Out', value: out }],
        simplified,
      };
    }

    case 'test4b': {
      const notP = evalGate('NOT', in0);
      const notPAndQ = evalGate('AND', notP, in1);
      const orOut = evalGate('OR', in0, notPAndQ);
      const out = evalGate('NOT', orOut);
      const simplified = evalGate('NOR', in0, in1);
      return {
        presetId,
        inputs: [in0, in1],
        wires: { p: in0, q: in1, notP, notPAndQ, orOut, Out: out },
        stages: [
          { label: '¬p', value: notP },
          { label: '¬p ∧ q', value: notPAndQ },
          { label: 'p ∨ (¬p ∧ q)', value: orOut },
        ],
        outputs: [{ label: 'Out', value: out }],
        simplified,
      };
    }

    case 'fullAdder': {
      const xXorY = evalGate('XOR', in0, in1);
      const xAndY = evalGate('AND', in0, in1);
      const sum = evalGate('XOR', xXorY, in2);
      const cAndXor = evalGate('AND', in2, xXorY);
      const cOut = evalGate('OR', xAndY, cAndXor);
      return {
        presetId,
        inputs: [in0, in1, in2],
        wires: { x: in0, y: in1, c_in: in2, xXorY, xAndY, cAndXor, S: sum, C_out: cOut },
        stages: [
          { label: 'x ⊕ y', value: xXorY },
          { label: 'x ∧ y', value: xAndY },
          { label: 'c_in ∧ (x⊕y)', value: cAndXor },
        ],
        outputs: [
          { label: 'S', value: sum },
          { label: 'C_out', value: cOut },
        ],
        simplified: sum,
      };
    }

    case 'mux2to1': {
      const notS = evalGate('NOT', in2);
      const d0Path = evalGate('AND', in0, notS);
      const d1Path = evalGate('AND', in1, in2);
      const y = evalGate('OR', d0Path, d1Path);
      const simplified = in2 === 0 ? in0 : in1;
      return {
        presetId,
        inputs: [in0, in1, in2],
        wires: { d0: in0, d1: in1, s: in2, notS, d0Path, d1Path, Y: y },
        stages: [
          { label: '¬s', value: notS },
          { label: 'd₀ ∧ ¬s', value: d0Path },
          { label: 'd₁ ∧ s', value: d1Path },
        ],
        outputs: [{ label: 'Y', value: y }],
        simplified,
      };
    }

    case 'majority3': {
      const xy = evalGate('AND', in0, in1);
      const yz = evalGate('AND', in1, in2);
      const xz = evalGate('AND', in0, in2);
      const or1 = evalGate('OR', xy, yz);
      const maj = evalGate('OR', or1, xz);
      const simplified: Bit = in0 + in1 + in2 >= 2 ? 1 : 0;
      return {
        presetId,
        inputs: [in0, in1, in2],
        wires: { x: in0, y: in1, z: in2, xy, yz, xz, or1, Maj: maj },
        stages: [
          { label: 'x ∧ y', value: xy },
          { label: 'y ∧ z', value: yz },
          { label: 'x ∧ z', value: xz },
          { label: '(x∧y)∨(y∧z)', value: or1 },
        ],
        outputs: [{ label: 'Maj', value: maj }],
        simplified,
      };
    }
  }
}

export function getSchematicTruthTable(presetId: SchematicCircuitId): SchematicEvaluation[] {
  const arity = SCHEMATIC_CIRCUIT_SPECS[presetId].inputNames.length;
  const rows: SchematicEvaluation[] = [];
  if (arity === 2) {
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        rows.push(evaluateSchematicCircuit(presetId, a, b, 0));
      }
    }
    return rows;
  }
  for (const a of [0, 1] as const) {
    for (const b of [0, 1] as const) {
      for (const c of [0, 1] as const) {
        rows.push(evaluateSchematicCircuit(presetId, a, b, c));
      }
    }
  }
  return rows;
}

// ============================================================================
// 3. INTERACTIVE CUSTOM CIRCUIT BUILDER SANDBOX & EQUIVALENCE CHECKER
// ============================================================================

export type Layer1Source = 'p' | 'notP' | 'q' | 'notQ' | 'r' | 'notR' | '0' | '1';
export type Layer2Source = 'G1' | 'G2' | Layer1Source;

export interface CustomCircuitConfig {
  g1Type: BinaryGateType;
  g1InA: Layer1Source;
  g1InB: Layer1Source;
  g2Type: BinaryGateType;
  g2InA: Layer1Source;
  g2InB: Layer1Source;
  g3Type: BinaryGateType;
  g3InA: Layer2Source;
  g3InB: Layer2Source;
  invertOut: boolean;
}

export interface BuilderTemplate {
  id: string;
  name: string;
  description: string;
  config: CustomCircuitConfig;
}

export const BUILDER_TEMPLATES: readonly BuilderTemplate[] = [
  {
    id: 'mux',
    name: '2-to-1 Multiplexer',
    description: '(¬r ∧ p) ∨ (r ∧ q) — r selects p (0) or q (1)',
    config: {
      g1Type: 'AND',
      g1InA: 'p',
      g1InB: 'notR',
      g2Type: 'AND',
      g2InA: 'q',
      g2InB: 'r',
      g3Type: 'OR',
      g3InA: 'G1',
      g3InB: 'G2',
      invertOut: false,
    },
  },
  {
    id: 'parity3',
    name: '3-Bit Odd Parity',
    description: '(p ⊕ q) ⊕ r — outputs 1 when an odd number of bits are 1',
    config: {
      g1Type: 'XOR',
      g1InA: 'p',
      g1InB: 'q',
      g2Type: 'AND',
      g2InA: 'q',
      g2InB: 'r',
      g3Type: 'XOR',
      g3InA: 'G1',
      g3InB: 'r',
      invertOut: false,
    },
  },
  {
    id: 'allEqual',
    name: '3-Bit Equality (p = q = r)',
    description: '(p ↔ q) ∧ (q ↔ r) — outputs 1 only on 000 and 111',
    config: {
      g1Type: 'XNOR',
      g1InA: 'p',
      g1InB: 'q',
      g2Type: 'XNOR',
      g2InA: 'q',
      g2InB: 'r',
      g3Type: 'AND',
      g3InA: 'G1',
      g3InB: 'G2',
      invertOut: false,
    },
  },
  {
    id: 'ticket8Nand',
    name: 'NAND-Only Ticket 8',
    description: 'Pure NAND realization of (p ∧ ¬q) ∨ ¬r = (p ↑ ¬q) ↑ r',
    config: {
      g1Type: 'NAND',
      g1InA: 'p',
      g1InB: 'notQ',
      g2Type: 'NAND',
      g2InA: 'q',
      g2InB: 'q',
      g3Type: 'NAND',
      g3InA: 'G1',
      g3InB: 'r',
      invertOut: false,
    },
  },
  {
    id: 'xorFromNand',
    name: 'XOR via NANDs (p ⊕ q)',
    description: '(p ↑ ¬q) ↑ (¬p ↑ q) — pure NAND construction of p ⊕ q',
    config: {
      g1Type: 'NAND',
      g1InA: 'p',
      g1InB: 'notQ',
      g2Type: 'NAND',
      g2InA: 'notP',
      g2InB: 'q',
      g3Type: 'NAND',
      g3InA: 'G1',
      g3InB: 'G2',
      invertOut: false,
    },
  },
  {
    id: 'test3Min',
    name: 'Simplified Test #3',
    description: '(p ∧ q) ∨ ¬r — minimal 2-gate form of Test Problem #3',
    config: {
      g1Type: 'AND',
      g1InA: 'p',
      g1InB: 'q',
      g2Type: 'OR',
      g2InA: 'p',
      g2InB: 'notR',
      g3Type: 'OR',
      g3InA: 'G1',
      g3InB: 'notR',
      invertOut: false,
    },
  },
];

export interface EquivalenceTarget {
  id: string;
  label: string;
  formula: string;
  vector: readonly Bit[]; // 8-bit truth vector for (p,q,r) in 000..111
}

export const EQUIVALENCE_TARGETS: readonly EquivalenceTarget[] = [
  {
    id: 'mux',
    label: '2-to-1 MUX: (¬r ∧ p) ∨ (r ∧ q)',
    formula: '(¬r ∧ p) ∨ (r ∧ q)',
    vector: [0, 0, 0, 1, 1, 0, 1, 1],
  },
  {
    id: 'ticket8Exam',
    label: 'Ticket 8 Exam: (p ∧ ¬q) ∨ ¬r',
    formula: '(p ∧ ¬q) ∨ ¬r',
    vector: [1, 0, 1, 0, 1, 1, 1, 0],
  },
  {
    id: 'test3',
    label: 'Test #3: ¬r ∨ (p ∧ q)',
    formula: '¬r ∨ (p ∧ q)',
    vector: [1, 0, 1, 0, 1, 0, 1, 1],
  },
  {
    id: 'ticket8Fig',
    label: 'Ticket 8 Fig 8.2: (p ∨ q) ⊕ r',
    formula: '(p ∨ q) ⊕ r',
    vector: [0, 1, 1, 0, 1, 0, 1, 0],
  },
  {
    id: 'parityOdd',
    label: '3-Bit Odd Parity: p ⊕ q ⊕ r',
    formula: 'p ⊕ q ⊕ r',
    vector: [0, 1, 1, 0, 1, 0, 0, 1],
  },
  {
    id: 'xor2',
    label: '2-Input XOR: p ⊕ q (ignore r)',
    formula: 'p ⊕ q',
    vector: [0, 0, 1, 1, 1, 1, 0, 0],
  },
  {
    id: 'allEqual',
    label: '3-Bit Equality: p = q = r',
    formula: '(p ↔ q) ∧ (q ↔ r)',
    vector: [1, 0, 0, 0, 0, 0, 0, 1],
  },
];

const SOURCE_LABELS: Record<Layer2Source, string> = {
  p: 'p',
  notP: '¬p',
  q: 'q',
  notQ: '¬q',
  r: 'r',
  notR: '¬r',
  '0': '0',
  '1': '1',
  G1: 'G₁',
  G2: 'G₂',
};

const GATE_INFIX: Record<BinaryGateType, string> = {
  AND: '∧',
  OR: '∨',
  NAND: '↑',
  NOR: '↓',
  XOR: '⊕',
  XNOR: '↔',
};

export function sourceLabel(src: Layer2Source): string {
  return SOURCE_LABELS[src];
}

function evalLayer1Source(src: Layer1Source, p: Bit, q: Bit, r: Bit): Bit {
  switch (src) {
    case 'p':
      return p;
    case 'notP':
      return p === 1 ? 0 : 1;
    case 'q':
      return q;
    case 'notQ':
      return q === 1 ? 0 : 1;
    case 'r':
      return r;
    case 'notR':
      return r === 1 ? 0 : 1;
    case '0':
      return 0;
    case '1':
      return 1;
  }
}

export interface CustomCircuitEvalPoint {
  p: Bit;
  q: Bit;
  r: Bit;
  g1: Bit;
  g2: Bit;
  g3Raw: Bit;
  out: Bit;
}

export function evaluateCustomCircuitAt(
  cfg: CustomCircuitConfig,
  p: Bit,
  q: Bit,
  r: Bit
): CustomCircuitEvalPoint {
  const g1 = evalGate(
    cfg.g1Type,
    evalLayer1Source(cfg.g1InA, p, q, r),
    evalLayer1Source(cfg.g1InB, p, q, r)
  );
  const g2 = evalGate(
    cfg.g2Type,
    evalLayer1Source(cfg.g2InA, p, q, r),
    evalLayer1Source(cfg.g2InB, p, q, r)
  );

  const resolveL2 = (src: Layer2Source): Bit =>
    src === 'G1' ? g1 : src === 'G2' ? g2 : evalLayer1Source(src, p, q, r);

  const g3Raw = evalGate(cfg.g3Type, resolveL2(cfg.g3InA), resolveL2(cfg.g3InB));
  const out = cfg.invertOut ? evalGate('NOT', g3Raw) : g3Raw;
  return { p, q, r, g1, g2, g3Raw, out };
}

export function formatCustomCircuitFormula(cfg: CustomCircuitConfig): {
  g1Expr: string;
  g2Expr: string;
  fullFormula: string;
  activeGateCount: number;
} {
  const g1Expr = `(${SOURCE_LABELS[cfg.g1InA]} ${GATE_INFIX[cfg.g1Type]} ${SOURCE_LABELS[cfg.g1InB]})`;
  const g2Expr = `(${SOURCE_LABELS[cfg.g2InA]} ${GATE_INFIX[cfg.g2Type]} ${SOURCE_LABELS[cfg.g2InB]})`;

  const expandL2 = (src: Layer2Source): string =>
    src === 'G1' ? g1Expr : src === 'G2' ? g2Expr : SOURCE_LABELS[src];

  const usesG1 = cfg.g3InA === 'G1' || cfg.g3InB === 'G1';
  const usesG2 = cfg.g3InA === 'G2' || cfg.g3InB === 'G2';

  const core = `${expandL2(cfg.g3InA)} ${GATE_INFIX[cfg.g3Type]} ${expandL2(cfg.g3InB)}`;
  const fullFormula = cfg.invertOut ? `¬(${core})` : core;

  // Count active gates (G3 + used G1/G2 + output inverter + distinct input inverters used)
  const usedInverters = new Set<string>();
  const recordIfNot = (s: Layer2Source) => {
    if (s === 'notP' || s === 'notQ' || s === 'notR') usedInverters.add(s);
  };
  if (usesG1) {
    recordIfNot(cfg.g1InA);
    recordIfNot(cfg.g1InB);
  }
  if (usesG2) {
    recordIfNot(cfg.g2InA);
    recordIfNot(cfg.g2InB);
  }
  recordIfNot(cfg.g3InA);
  recordIfNot(cfg.g3InB);

  const activeGateCount =
    1 + (usesG1 ? 1 : 0) + (usesG2 ? 1 : 0) + (cfg.invertOut ? 1 : 0) + usedInverters.size;

  return { g1Expr, g2Expr, fullFormula, activeGateCount };
}

export interface CustomCircuitAnalysis {
  rows: CustomCircuitEvalPoint[];
  vector: Bit[];
  booleanAnalysis: BooleanAnalysis;
  formulaInfo: ReturnType<typeof formatCustomCircuitFormula>;
}

export function analyzeCustomCircuit(cfg: CustomCircuitConfig): CustomCircuitAnalysis {
  const rows: CustomCircuitEvalPoint[] = [];
  const vector: Bit[] = [];
  for (const p of [0, 1] as const) {
    for (const q of [0, 1] as const) {
      for (const r of [0, 1] as const) {
        const ev = evaluateCustomCircuitAt(cfg, p, q, r);
        rows.push(ev);
        vector.push(ev.out);
      }
    }
  }
  return {
    rows,
    vector,
    booleanAnalysis: analyzeBoolean3(vector),
    formulaInfo: formatCustomCircuitFormula(cfg),
  };
}

export interface EquivalenceReport {
  equivalent: boolean;
  matchedRows: number;
  totalRows: number;
  firstCounterexample: {
    p: Bit;
    q: Bit;
    r: Bit;
    actual: Bit;
    expected: Bit;
  } | null;
}

export function checkCircuitEquivalence(
  actualVector: readonly Bit[],
  targetVector: readonly Bit[]
): EquivalenceReport {
  let matchedRows = 0;
  let firstCounterexample: EquivalenceReport['firstCounterexample'] = null;
  for (let i = 0; i < 8; i++) {
    if (actualVector[i] === targetVector[i]) {
      matchedRows++;
    } else if (!firstCounterexample) {
      firstCounterexample = {
        p: ((i >> 2) & 1) as Bit,
        q: ((i >> 1) & 1) as Bit,
        r: (i & 1) as Bit,
        actual: actualVector[i],
        expected: targetVector[i],
      };
    }
  }
  return {
    equivalent: matchedRows === 8,
    matchedRows,
    totalRows: 8,
    firstCounterexample,
  };
}
