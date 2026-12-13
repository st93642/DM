// Pure, deterministic mathematical engines for the Boolean ANF & Post Lab,
// Graph Metrics / Coloring / Havel-Hakimi Lab, and 3D Spatial Graph Explorer.

// ============================================================================
// 1. BOOLEAN ALGEBRA, ZHEGALKIN ANF & POST COMPLETENESS (Tickets 5, 7, 9, 11)
// ============================================================================

export type Bit = 0 | 1;

export interface BooleanTruthRow {
  index: number;
  x: Bit;
  y: Bit;
  z: Bit;
  value: Bit;
}

export interface PostClassMembership {
  T0: boolean;
  T1: boolean;
  S: boolean;
  M: boolean;
  L: boolean;
}

export interface BooleanAnalysis {
  vector: Bit[];
  truthTable: BooleanTruthRow[];
  pdnf: string;
  pcnf: string;
  pascalTriangle: Bit[][];
  anfCoefficients: Bit[];
  anf: string;
  anfDegree: number;
  essentialVars: { x: boolean; y: boolean; z: boolean };
  dualVector: Bit[];
  postClasses: PostClassMembership;
}

const ANF_MONOMIALS = ['1', 'z', 'y', 'yz', 'x', 'xz', 'xy', 'xyz'] as const;
const ANF_DEGREES = [0, 1, 1, 2, 1, 2, 2, 3] as const;

export function analyzeBoolean3(rawVector: readonly Bit[]): BooleanAnalysis {
  const vector: Bit[] = Array.from({ length: 8 }, (_, i) => (rawVector[i] ? 1 : 0));

  const truthTable: BooleanTruthRow[] = vector.map((value, idx) => ({
    index: idx,
    x: ((idx >> 2) & 1) as Bit,
    y: ((idx >> 1) & 1) as Bit,
    z: (idx & 1) as Bit,
    value,
  }));

  // PDNF (from 1-rows)
  const minterms = truthTable
    .filter((r) => r.value === 1)
    .map((r) => `${r.x ? 'x' : 'x̄'}${r.y ? 'y' : 'ȳ'}${r.z ? 'z' : 'z̄'}`);
  const pdnf = minterms.length === 0 ? '0 (Contradiction — no 1-rows)' : minterms.join(' ∨ ');

  // PCNF (from 0-rows)
  const maxterms = truthTable
    .filter((r) => r.value === 0)
    .map((r) => `(${r.x ? 'x̄' : 'x'} ∨ ${r.y ? 'ȳ' : 'y'} ∨ ${r.z ? 'z̄' : 'z'})`);
  const pcnf = maxterms.length === 0 ? '1 (Tautology — no 0-rows)' : maxterms.join(' ∧ ');

  // Pascal XOR Triangle for Zhegalkin Polynomial (ANF)
  const pascalTriangle: Bit[][] = [vector];
  while (pascalTriangle[pascalTriangle.length - 1].length > 1) {
    const prev = pascalTriangle[pascalTriangle.length - 1];
    const next: Bit[] = [];
    for (let i = 0; i < prev.length - 1; i++) {
      next.push((prev[i] ^ prev[i + 1]) as Bit);
    }
    pascalTriangle.push(next);
  }
  const anfCoefficients: Bit[] = pascalTriangle.map((row) => row[0]);

  const anfTerms: string[] = [];
  let anfDegree = 0;
  for (let i = 0; i < 8; i++) {
    if (anfCoefficients[i] === 1) {
      anfTerms.push(ANF_MONOMIALS[i]);
      if (ANF_DEGREES[i] > anfDegree) anfDegree = ANF_DEGREES[i];
    }
  }
  const anf = anfTerms.length === 0 ? '0' : anfTerms.join(' ⊕ ');

  // Essential vs. fictitious variables
  let xEss = false;
  let yEss = false;
  let zEss = false;
  for (let i = 0; i < 8; i++) {
    if (vector[i] !== vector[i ^ 4]) xEss = true;
    if (vector[i] !== vector[i ^ 2]) yEss = true;
    if (vector[i] !== vector[i ^ 1]) zEss = true;
  }

  // Dual function f*(x,y,z) = ¬f(¬x, ¬y, ¬z)
  const dualVector: Bit[] = vector.map((_, i) => (vector[7 - i] === 1 ? 0 : 1));

  // Post 5 maximal classes
  const T0 = vector[0] === 0;
  const T1 = vector[7] === 1;
  const S = vector.every((val, i) => val === dualVector[i]);

  let M = true;
  for (let i = 0; i < 8 && M; i++) {
    for (let j = 0; j < 8; j++) {
      if ((i & j) === i && vector[i] > vector[j]) {
        M = false;
        break;
      }
    }
  }
  const L = anfDegree <= 1;

  return {
    vector,
    truthTable,
    pdnf,
    pcnf,
    pascalTriangle,
    anfCoefficients,
    anf,
    anfDegree,
    essentialVars: { x: xEss, y: yEss, z: zEss },
    dualVector,
    postClasses: { T0, T1, S, M, L },
  };
}

export function evaluateAnfAt(coeffs: readonly Bit[], x: Bit, y: Bit, z: Bit): Bit {
  const vals: Bit[] = [
    1,
    z,
    y,
    (y & z) as Bit,
    x,
    (x & z) as Bit,
    (x & y) as Bit,
    (x & y & z) as Bit,
  ];
  let acc = 0;
  for (let i = 0; i < 8; i++) {
    if (coeffs[i] === 1) acc ^= vals[i];
  }
  return (acc & 1) as Bit;
}

export interface BooleanPreset {
  id: string;
  label: string;
  formula: string;
  source: string;
  vector: Bit[];
}

export const BOOLEAN_PRESETS: BooleanPreset[] = [
  {
    id: 't7-f2',
    label: 'Ticket 7 · f₂(x,y,z) = (x→y) ∧ ¬(y⊕z)',
    formula: '(x → y) ∧ ¬(y ⊕ z)',
    source: 'Ticket 7 Q2 Worked Solution',
    vector: [1, 0, 0, 1, 0, 0, 0, 1],
  },
  {
    id: 't7-exam',
    label: 'Official Ticket 7 Exam · (z∨x) → (x∧(x→y))',
    formula: '(z ∨ x) → (x ∧ (x → y))',
    source: 'Official Ticket 7 Exam Variant',
    vector: [1, 0, 1, 0, 0, 0, 1, 1],
  },
  {
    id: 't7-f1',
    label: 'Ticket 7 · f₁(x,y,z) = ((x∧ȳ)∨(x̄∧z)) ⊕ (y∧z)',
    formula: '((x ∧ ȳ) ∨ (x̄ ∧ z)) ⊕ (y ∧ z)',
    source: 'Ticket 7 Q2 Worked Solution',
    vector: [0, 1, 0, 0, 1, 1, 0, 1],
  },
  {
    id: 'maj',
    label: 'Majority Maj(x,y,z) = xy ∨ yz ∨ xz',
    formula: '(x ∧ y) ∨ (y ∧ z) ∨ (x ∧ z)',
    source: 'Ticket 7 Q3 & Ticket 9 Q3 (Self-Dual & Monotone)',
    vector: [0, 0, 0, 1, 0, 1, 1, 1],
  },
  {
    id: 'parity3',
    label: 'Linear Parity x ⊕ y ⊕ z',
    formula: 'x ⊕ y ⊕ z',
    source: 'Ticket 9 Q3 (Linear & Self-Dual)',
    vector: [0, 1, 1, 0, 1, 0, 0, 1],
  },
  {
    id: 't8-exam',
    label: 'Ticket 8 Exam · (x ∧ ¬y) ∨ ¬z',
    formula: '(x ∧ ¬y) ∨ ¬z',
    source: 'Official Ticket 8 Circuit',
    vector: [1, 0, 1, 0, 1, 1, 1, 0],
  },
  {
    id: 'nand3',
    label: '3-Input NAND ¬(x ∧ y ∧ z)',
    formula: '¬(x ∧ y ∧ z)',
    source: 'Ticket 9 Q3 (Single-Function Universal Basis!)',
    vector: [1, 1, 1, 1, 1, 1, 1, 0],
  },
];

export interface PostBasisFunction {
  id: string;
  label: string;
  classes: PostClassMembership;
}

export const STANDARD_POST_FUNCTIONS: PostBasisFunction[] = [
  { id: 'c0', label: '0', classes: { T0: true, T1: false, S: false, M: true, L: true } },
  { id: 'c1', label: '1', classes: { T0: false, T1: true, S: false, M: true, L: true } },
  { id: 'not', label: '¬x', classes: { T0: false, T1: false, S: true, M: false, L: true } },
  { id: 'and', label: 'x ∧ y', classes: { T0: true, T1: true, S: false, M: true, L: false } },
  { id: 'or', label: 'x ∨ y', classes: { T0: true, T1: true, S: false, M: true, L: false } },
  { id: 'xor', label: 'x ⊕ y', classes: { T0: true, T1: false, S: false, M: false, L: true } },
  { id: 'imp', label: 'x → y', classes: { T0: false, T1: true, S: false, M: false, L: false } },
  { id: 'nand', label: 'x ↑ y (NAND)', classes: { T0: false, T1: false, S: false, M: false, L: false } },
  { id: 'nor', label: 'x ↓ y (NOR)', classes: { T0: false, T1: false, S: false, M: false, L: false } },
];

export type PostClassCode = 'T₀' | 'T₁' | 'S' | 'M' | 'L';

export interface PostCompletenessResult {
  complete: boolean;
  trappedClasses: PostClassCode[];
  summary: string;
}

export function checkPostCompleteness(functions: PostBasisFunction[]): PostCompletenessResult {
  if (functions.length === 0) {
    return {
      complete: false,
      trappedClasses: ['T₀', 'T₁', 'S', 'M', 'L'],
      summary: 'Select at least one Boolean function to test functional completeness.',
    };
  }
  const trappedClasses: PostClassCode[] = [];
  if (functions.every((fn) => fn.classes.T0)) trappedClasses.push('T₀');
  if (functions.every((fn) => fn.classes.T1)) trappedClasses.push('T₁');
  if (functions.every((fn) => fn.classes.S)) trappedClasses.push('S');
  if (functions.every((fn) => fn.classes.M)) trappedClasses.push('M');
  if (functions.every((fn) => fn.classes.L)) trappedClasses.push('L');

  const complete = trappedClasses.length === 0;
  return {
    complete,
    trappedClasses,
    summary: complete
      ? `COMPLETE BASIS — Escapes all five Post classes (T₀, T₁, S, M, L), so {${functions.map((f) => f.label).join(', ')}} can build every Boolean function.`
      : `INCOMPLETE — Wholly trapped inside Post class${trappedClasses.length > 1 ? 'es' : ''} ${trappedClasses.join(', ')}.`,
  };
}

// ============================================================================
// 1B. KARNAUGH MAP & MINIMAL DNF (Ticket 7 Q2 · 3 variables, Gray-code map)
// ============================================================================

const KMAP_VARS = ['x', 'y', 'z'];
const MACRON = String.fromCharCode(0x0304);
/** Column order of the course map: yz in Gray code, so neighbours differ in one letter. */
export const KMAP_COLS = ['00', '01', '11', '10'];

export interface KMapTerm {
  id: string;
  /** bit 2 = x, bit 1 = y, bit 0 = z is pinned by this term. */
  mask: number;
  values: number;
  literals: string[];
  term: string;
  cells: number[];
  size: number;
  shape: 'single' | 'pair' | 'quad' | 'octet';
}

export interface KMapSolution {
  ones: number[];
  grid: number[][];
  implicants: KMapTerm[];
  primes: KMapTerm[];
  essentialIds: string[];
  best: KMapTerm[][];
  bestTermCount: number;
  bestLiteralCount: number;
  expression: string;
  steps: string[];
}

const kMapCellsOf = (mask: number, values: number): number[] => {
  const cells: number[] = [];
  for (let i = 0; i < 8; i++) {
    if ((i & mask) === (values & mask)) cells.push(i);
  }
  return cells;
};

const kMapShape = (size: number): KMapTerm['shape'] =>
  size === 1 ? 'single' : size === 2 ? 'pair' : size === 4 ? 'quad' : 'octet';

const kMapTermOf = (mask: number, values: number): KMapTerm => {
  const literals: string[] = [];
  for (let bit = 2; bit >= 0; bit--) {
    if (mask & (1 << bit)) {
      const name = KMAP_VARS[2 - bit];
      literals.push(values & (1 << bit) ? name : name + MACRON);
    }
  }
  const cells = kMapCellsOf(mask, values);
  return {
    id: `${mask}:${values}`,
    mask,
    values,
    literals,
    term: literals.join('') || '1',
    cells,
    size: cells.length,
    shape: kMapShape(cells.length),
  };
};

const mintermLabel = (i: number) => `m${i} (${i.toString(2).padStart(3, '0')})`;

/** Every product term that implies f = 1 on the given truth vector (3 variables). */
export function listKMapImplicants(vector: readonly Bit[]): KMapTerm[] {
  const ones = new Set(vector.flatMap((b, i) => (b ? [i] : [])));
  if (ones.size === 0) return [];
  const out: KMapTerm[] = [];
  for (let mask = 0; mask < 8; mask++) {
    for (let values = 0; values < 8; values++) {
      if (values & ~mask) continue;
      const cells = kMapCellsOf(mask, values);
      if (cells.every((c) => ones.has(c))) out.push(kMapTermOf(mask, values));
    }
  }
  return out;
}

/** Prime implicants (maximal blocks), the essential ones, and every minimal cover. */
export function solveKMap(vector: readonly Bit[]): KMapSolution {
  const ones = vector.flatMap((b, i) => (b ? [i] : []));
  const grid = [0, 1].map((x) => KMAP_COLS.map((yz) => x * 4 + parseInt(yz, 2)));
  const implicants = listKMapImplicants(vector);
  const keys = new Set(implicants.map((t) => t.id));

  const primes = implicants.filter((t) => {
    for (let bit = 0; bit < 3; bit++) {
      if (!(t.mask & (1 << bit))) continue;
      const relaxed = t.mask & ~(1 << bit);
      if (keys.has(`${relaxed}:${t.values & relaxed}`)) return false;
    }
    return true;
  });

  const varKey = (t: KMapTerm) => {
    let key = '';
    for (let bit = 2; bit >= 0; bit--) if (t.mask & (1 << bit)) key += KMAP_VARS[2 - bit];
    return key;
  };
  primes.sort((a, b) => a.cells[0] - b.cells[0] || b.literals.length - a.literals.length || (varKey(a) < varKey(b) ? -1 : varKey(a) > varKey(b) ? 1 : 0));

  const soleCells = (p: KMapTerm) => p.cells.filter((c) => primes.every((q) => q === p || !q.cells.includes(c)));
  const essential = primes.filter((p) => soleCells(p).length > 0);
  const essentialIds = essential.map((p) => p.id);

  const coveredBy = (sel: KMapTerm[]) => {
    const set = new Set<number>();
    for (const t of sel) for (const c of t.cells) set.add(c);
    return set;
  };

  let best: KMapTerm[][] = [];
  let bestTermCount = Infinity;
  let bestLiteralCount = Infinity;
  if (ones.length > 0) {
    const total = 1 << primes.length;
    for (let combo = 1; combo < total; combo++) {
      const sel: KMapTerm[] = [];
      let bits = 0;
      let lits = 0;
      for (let j = 0; j < primes.length; j++) {
        if (combo & (1 << j)) {
          sel.push(primes[j]);
          bits++;
          lits += primes[j].literals.length;
        }
      }
      if (bits > bestTermCount || (bits === bestTermCount && lits > bestLiteralCount)) continue;
      const cover = coveredBy(sel);
      if (!ones.every((c) => cover.has(c))) continue;
      const better = bits < bestTermCount || (bits === bestTermCount && lits < bestLiteralCount);
      if (better) {
        best = [];
        bestTermCount = bits;
        bestLiteralCount = lits;
      } else if (bits !== bestTermCount || lits !== bestLiteralCount) {
        continue;
      }
      best.push(sel);
    }
  }

  const expression =
    ones.length === 0 ? '0' : ones.length === 8 ? '1' : best[0]?.map((t) => t.term).join(' ∨ ') ?? '0';

  const steps: string[] = [];
  steps.push(
    ones.length === 0
      ? 'No 1-cells: the map is identically 0, so there is nothing to group.'
      : `Mark the ${ones.length} cell${ones.length === 1 ? '' : 's'} where f = 1: ${ones
          .map(mintermLabel)
          .join(', ')}.`
  );
  if (ones.length === 8) {
    steps.push('Every cell is 1, so the whole map is one octet and f = 1 with no literals at all.');
  } else {
    steps.push(
      `Largest blocks that stay inside the 1s (${primes.length} prime implicant${
        primes.length === 1 ? '' : 's'
      }): ${primes
        .map((p) => `${p.term} = ${p.shape} over ${p.cells.map((c) => `m${c}`).join(',')}`)
        .join('; ')}.`
    );
    steps.push(
      essential.length === 0
        ? 'No prime is forced: every 1-cell is shared by at least two blocks, so the choice of cover matters.'
        : `Essential prime${essential.length === 1 ? '' : 's'} (${essential.length} of ${primes.length}) — ${essential
            .map((p) => `${p.term} alone covers ${soleCells(p).map((c) => `m${c}`).join(', ')}`)
            .join(', while ')}.`
    );
    steps.push(
      `${bestTermCount} term${bestTermCount === 1 ? '' : 's'} with ${bestLiteralCount} literal${
        bestLiteralCount === 1 ? '' : 's'
      } is minimal${
        best.length > 1
          ? `; ${best.length} equally minimal covers exist: ${best
              .map((c) => c.map((t) => t.term).join(' ∨ '))
              .join(' and ')}`
          : ''
      }.`
    );
  }

  return {
    ones,
    grid,
    implicants,
    primes,
    essentialIds,
    best,
    bestTermCount: ones.length === 0 || ones.length === 8 ? (ones.length === 8 ? 1 : 0) : bestTermCount,
    bestLiteralCount: ones.length === 8 ? 0 : ones.length === 0 ? 0 : bestLiteralCount,
    expression,
    steps,
  };
}

/** Independent check of a cover the student picked themselves. */
export interface KMapCoverCheck {
  expression: string;
  covered: number[];
  missing: number[];
  extra: number[];
  termCount: number;
  literalCount: number;
  equivalent: boolean;
  verdict: string;
}

export function checkKMapCover(vector: readonly Bit[], sel: readonly KMapTerm[]): KMapCoverCheck {
  const ones = new Set(vector.flatMap((b, i) => (b ? [i] : [])));
  const cover = new Set<number>();
  for (const t of sel) for (const c of t.cells) cover.add(c);
  const covered = [...cover].sort((a, b) => a - b);
  const missing = [...ones].filter((c) => !cover.has(c));
  const extra = covered.filter((c) => !ones.has(c));
  const literalCount = sel.reduce((a, t) => a + t.literals.length, 0);
  const equivalent = missing.length === 0 && extra.length === 0;
  const expression = sel.length === 0 ? '0' : sel.map((t) => t.term).join(' ∨ ');
  return {
    expression,
    covered,
    missing,
    extra,
    termCount: sel.length,
    literalCount,
    equivalent,
    verdict:
      sel.length === 0
        ? 'Pick at least one block.'
        : equivalent
          ? `Correct: ${expression} matches f on all 8 rows (${sel.length} term${sel.length === 1 ? '' : 's'}, ${literalCount} literal${literalCount === 1 ? '' : 's'}).`
          : missing.length > 0 && extra.length > 0
            ? `Not equivalent: it misses ${missing.map((c) => `m${c}`).join(', ')} and also fires on ${extra
                .map((c) => `m${c}`)
                .join(', ')} where f = 0.`
            : missing.length > 0
              ? `Not equivalent: it misses the 1-cells ${missing.map((c) => `m${c}`).join(', ')}.`
              : `Not equivalent: it fires on ${extra.map((c) => `m${c}`).join(', ')} where f = 0.`,
  };
}

// ============================================================================
// 2. GRAPH METRICS, COLORING, MATRICES & HAVEL-HAKIMI (Tickets 1, 3, 4, 6, 12)
// ============================================================================

export type SandboxGraphId = 'wheel5' | 'center9' | 'tree7' | 'bowtie' | 'k4' | 'p4';

export interface SandboxGraphPreset {
  id: SandboxGraphId;
  name: string;
  ticketRef: string;
  chromaticNumber: number;
  nodes: string[];
  coords: Record<string, { x: number; y: number }>;
  edges: Array<{ u: string; v: string }>;
}

export const GRAPH_SANDBOX_PRESETS: Record<SandboxGraphId, SandboxGraphPreset> = {
  wheel5: {
    id: 'wheel5',
    name: 'Wheel W₅ (6 Vertices, χ = 4)',
    ticketRef: 'Ticket 3 Q1',
    chromaticNumber: 4,
    nodes: ['h', 'v₁', 'v₂', 'v₃', 'v₄', 'v₅'],
    coords: {
      h: { x: 300, y: 128 },
      'v₁': { x: 300, y: 34 },
      'v₂': { x: 400, y: 98 },
      'v₃': { x: 364, y: 210 },
      'v₄': { x: 236, y: 210 },
      'v₅': { x: 200, y: 98 },
    },
    edges: [
      { u: 'v₁', v: 'v₂' },
      { u: 'v₂', v: 'v₃' },
      { u: 'v₃', v: 'v₄' },
      { u: 'v₄', v: 'v₅' },
      { u: 'v₅', v: 'v₁' },
      { u: 'h', v: 'v₁' },
      { u: 'h', v: 'v₂' },
      { u: 'h', v: 'v₃' },
      { u: 'h', v: 'v₄' },
      { u: 'h', v: 'v₅' },
    ],
  },
  center9: {
    id: 'center9',
    name: 'Professor’s 9-Node Metric Graph (Center {C, E, F})',
    ticketRef: 'Ticket 12 Q1 · Fig S12.1',
    chromaticNumber: 3,
    nodes: ['B', 'A', 'D', 'C', 'E', 'F', 'G', 'H', 'I'],
    coords: {
      B: { x: 56, y: 125 },
      A: { x: 145, y: 58 },
      D: { x: 145, y: 192 },
      C: { x: 250, y: 125 },
      E: { x: 348, y: 58 },
      F: { x: 348, y: 192 },
      G: { x: 455, y: 58 },
      H: { x: 455, y: 192 },
      I: { x: 544, y: 125 },
    },
    edges: [
      { u: 'B', v: 'A' },
      { u: 'B', v: 'D' },
      { u: 'A', v: 'C' },
      { u: 'D', v: 'C' },
      { u: 'C', v: 'E' },
      { u: 'C', v: 'F' },
      { u: 'E', v: 'F' },
      { u: 'E', v: 'G' },
      { u: 'F', v: 'H' },
      { u: 'G', v: 'I' },
      { u: 'H', v: 'I' },
    ],
  },
  tree7: {
    id: 'tree7',
    name: '7-Vertex Metric Tree (rad=2, diam=4, Center={v₃})',
    ticketRef: 'Ticket 12 Q1 · Fig 12.1',
    chromaticNumber: 2,
    nodes: ['v₁', 'v₂', 'v₃', 'v₄', 'v₅', 'v₆', 'v₇'],
    coords: {
      'v₁': { x: 80, y: 125 },
      'v₂': { x: 190, y: 125 },
      'v₃': { x: 300, y: 125 },
      'v₄': { x: 410, y: 125 },
      'v₅': { x: 520, y: 125 },
      'v₆': { x: 300, y: 42 },
      'v₇': { x: 300, y: 208 },
    },
    edges: [
      { u: 'v₁', v: 'v₂' },
      { u: 'v₂', v: 'v₃' },
      { u: 'v₃', v: 'v₄' },
      { u: 'v₄', v: 'v₅' },
      { u: 'v₃', v: 'v₆' },
      { u: 'v₃', v: 'v₇' },
    ],
  },
  bowtie: {
    id: 'bowtie',
    name: 'Eulerian Bowtie Graph (All Even Degrees)',
    ticketRef: 'Ticket 3 Q1 · Hierholzer',
    chromaticNumber: 3,
    nodes: ['a', 'b', 'c', 'd', 'e'],
    coords: {
      a: { x: 150, y: 60 },
      b: { x: 150, y: 190 },
      c: { x: 300, y: 125 },
      d: { x: 450, y: 60 },
      e: { x: 450, y: 190 },
    },
    edges: [
      { u: 'a', v: 'b' },
      { u: 'b', v: 'c' },
      { u: 'c', v: 'a' },
      { u: 'c', v: 'd' },
      { u: 'd', v: 'e' },
      { u: 'e', v: 'c' },
    ],
  },
  k4: {
    id: 'k4',
    name: 'Complete Graph K₄ (Planar, χ = 4)',
    ticketRef: 'Ticket 3 Q1 & Ticket 4 Q1',
    chromaticNumber: 4,
    nodes: ['a', 'b', 'c', 'd'],
    coords: {
      a: { x: 300, y: 42 },
      b: { x: 180, y: 205 },
      c: { x: 420, y: 205 },
      d: { x: 300, y: 145 },
    },
    edges: [
      { u: 'a', v: 'b' },
      { u: 'a', v: 'c' },
      { u: 'a', v: 'd' },
      { u: 'b', v: 'c' },
      { u: 'b', v: 'd' },
      { u: 'c', v: 'd' },
    ],
  },
  p4: {
    id: 'p4',
    name: 'Path P₄ (Self-Complementary, Eulerian Trail)',
    ticketRef: 'Ticket 4 Q1',
    chromaticNumber: 2,
    nodes: ['1', '2', '3', '4'],
    coords: {
      '1': { x: 110, y: 125 },
      '2': { x: 235, y: 125 },
      '3': { x: 365, y: 125 },
      '4': { x: 490, y: 125 },
    },
    edges: [
      { u: '1', v: '2' },
      { u: '2', v: '3' },
      { u: '3', v: '4' },
    ],
  },
};

export interface GraphMetricsReport {
  connected: boolean;
  degrees: Record<string, number>;
  degreeSequence: number[];
  minDegree: number;
  maxDegree: number;
  handshakingSum: number;
  distances: Record<string, Record<string, number>>;
  eccentricities: Record<string, number>;
  radius: number;
  diameter: number;
  center: string[];
  periphery: string[];
  oddDegreeVertices: string[];
  eulerStatus: 'circuit' | 'trail' | 'none';
  adjacencyMatrix: number[][];
  adjacencySquared: number[][];
  incidenceMatrix: number[][];
}

export function computeGraphMetrics(
  nodes: readonly string[],
  edges: ReadonlyArray<{ u: string; v: string }>
): GraphMetricsReport {
  const n = nodes.length;
  const idxMap: Record<string, number> = {};
  nodes.forEach((v, i) => {
    idxMap[v] = i;
  });

  const adj: Record<string, string[]> = {};
  const degrees: Record<string, number> = {};
  for (const v of nodes) {
    adj[v] = [];
    degrees[v] = 0;
  }

  const adjacencyMatrix = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const incidenceMatrix = Array.from({ length: n }, () => Array<number>(edges.length).fill(0));

  edges.forEach((e, eIdx) => {
    const iu = idxMap[e.u];
    const iv = idxMap[e.v];
    if (iu === undefined || iv === undefined) return;
    adj[e.u].push(e.v);
    adj[e.v].push(e.u);
    degrees[e.u] += 1;
    degrees[e.v] += 1;
    adjacencyMatrix[iu][iv] += 1;
    adjacencyMatrix[iv][iu] += 1;
    incidenceMatrix[iu][eIdx] += 1;
    incidenceMatrix[iv][eIdx] += 1;
  });

  // A^2 walk counts
  const adjacencySquared = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += adjacencyMatrix[i][k] * adjacencyMatrix[k][j];
      }
      adjacencySquared[i][j] = sum;
    }
  }

  // All-pairs shortest path via BFS
  const distances: Record<string, Record<string, number>> = {};
  let connected = true;
  for (const start of nodes) {
    const dist: Record<string, number> = {};
    for (const v of nodes) dist[v] = Infinity;
    dist[start] = 0;
    const queue = [start];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const nxt of adj[cur]) {
        if (dist[nxt] === Infinity) {
          dist[nxt] = dist[cur] + 1;
          queue.push(nxt);
        }
      }
    }
    distances[start] = dist;
    if (Object.values(dist).some((d) => d === Infinity)) connected = false;
  }

  const eccentricities: Record<string, number> = {};
  for (const v of nodes) {
    eccentricities[v] = Math.max(...Object.values(distances[v]));
  }

  const eccVals = Object.values(eccentricities);
  const radius = eccVals.length ? Math.min(...eccVals) : 0;
  const diameter = eccVals.length ? Math.max(...eccVals) : 0;
  const center = nodes.filter((v) => eccentricities[v] === radius);
  const periphery = nodes.filter((v) => eccentricities[v] === diameter);

  const degValues = nodes.map((v) => degrees[v]);
  const degreeSequence = [...degValues].sort((a, b) => b - a);
  const minDegree = degValues.length ? Math.min(...degValues) : 0;
  const maxDegree = degValues.length ? Math.max(...degValues) : 0;
  const handshakingSum = degValues.reduce((a, b) => a + b, 0);
  const oddDegreeVertices = nodes.filter((v) => degrees[v] % 2 === 1);

  let eulerStatus: 'circuit' | 'trail' | 'none' = 'none';
  if (connected && edges.length > 0) {
    if (oddDegreeVertices.length === 0) eulerStatus = 'circuit';
    else if (oddDegreeVertices.length === 2) eulerStatus = 'trail';
  }

  return {
    connected,
    degrees,
    degreeSequence,
    minDegree,
    maxDegree,
    handshakingSum,
    distances,
    eccentricities,
    radius,
    diameter,
    center,
    periphery,
    oddDegreeVertices,
    eulerStatus,
    adjacencyMatrix,
    adjacencySquared,
    incidenceMatrix,
  };
}

export interface ColoringValidation {
  conflicts: Array<{ u: string; v: string }>;
  coloredCount: number;
  totalNodes: number;
  colorsUsed: number;
  isCompleteAndProper: boolean;
}

export function validateColoring(
  nodes: readonly string[],
  edges: ReadonlyArray<{ u: string; v: string }>,
  colors: Record<string, number>
): ColoringValidation {
  const conflicts: Array<{ u: string; v: string }> = [];
  for (const e of edges) {
    const cu = colors[e.u];
    const cv = colors[e.v];
    if (cu !== undefined && cv !== undefined && cu === cv) {
      conflicts.push(e);
    }
  }
  const usedSet = new Set<number>();
  let coloredCount = 0;
  for (const v of nodes) {
    if (colors[v] !== undefined) {
      coloredCount++;
      usedSet.add(colors[v]);
    }
  }
  return {
    conflicts,
    coloredCount,
    totalNodes: nodes.length,
    colorsUsed: usedSet.size,
    isCompleteAndProper: coloredCount === nodes.length && conflicts.length === 0,
  };
}

export interface HavelHakimiStep {
  step: number;
  before: number[];
  removed: number;
  after: number[];
  note: string;
}

export interface HavelHakimiResult {
  validInput: boolean;
  graphical: boolean;
  reason: string;
  steps: HavelHakimiStep[];
}

export function runHavelHakimi(rawSeq: readonly number[]): HavelHakimiResult {
  if (rawSeq.length === 0) {
    return {
      validInput: false,
      graphical: false,
      reason: 'Enter at least one non-negative integer degree.',
      steps: [],
    };
  }
  if (rawSeq.some((d) => !Number.isInteger(d) || d < 0)) {
    return {
      validInput: false,
      graphical: false,
      reason: 'Degrees must be non-negative integers.',
      steps: [],
    };
  }
  const sorted = [...rawSeq].sort((a, b) => b - a);
  const sum = sorted.reduce((a, b) => a + b, 0);
  if (sum % 2 !== 0) {
    return {
      validInput: true,
      graphical: false,
      reason: `NOT graphical — sum of degrees ∑ d(v) = ${sum} is ODD, violating the Handshaking Lemma (∑ d(v) = 2|E|).`,
      steps: [],
    };
  }
  if (sorted[0] >= sorted.length) {
    return {
      validInput: true,
      graphical: false,
      reason: `NOT graphical — maximum degree Δ = ${sorted[0]} exceeds n − 1 = ${sorted.length - 1} for a simple graph.`,
      steps: [],
    };
  }

  let cur = [...sorted];
  const steps: HavelHakimiStep[] = [];
  let iter = 1;

  while (cur.length > 0 && cur[0] > 0) {
    const before = [...cur];
    const d1 = cur.shift()!;
    if (d1 > cur.length) {
      steps.push({
        step: iter,
        before,
        removed: d1,
        after: [...cur],
        note: `Cannot subtract 1 from ${d1} remaining entries — only ${cur.length} vertices left!`,
      });
      return {
        validInput: true,
        graphical: false,
        reason: `NOT graphical — Step ${iter} requires ${d1} neighbors, but only ${cur.length} vertices remain.`,
        steps,
      };
    }

    for (let i = 0; i < d1; i++) cur[i] -= 1;
    const hasNeg = cur.some((x) => x < 0);
    // A copy per step: the trace is kept live in the table, so `cur` must not alias it.
    const afterSorted = [...cur].sort((a, b) => b - a);
    steps.push({
      step: iter,
      before,
      removed: d1,
      after: afterSorted,
      note: hasNeg
        ? `Removed ${d1} and subtracted 1 from next ${d1} entries → negative degree reached!`
        : `Removed ${d1}, subtracted 1 from next ${d1} entries, and re-sorted descending.`,
    });
    if (hasNeg) {
      return {
        validInput: true,
        graphical: false,
        reason: `NOT graphical — Havel–Hakimi produced a negative degree at Step ${iter}.`,
        steps,
      };
    }
    cur = [...afterSorted];
    iter++;
  }

  return {
    validInput: true,
    graphical: true,
    reason: `GRAPHICAL — Reduces cleanly to all zeros in ${steps.length} step${steps.length === 1 ? '' : 's'} (realizable as a simple ${rawSeq.length}-vertex, ${sum / 2}-edge graph).`,
    steps,
  };
}

// ============================================================================
// 2B. PLANE EMBEDDINGS, FACE WALKS & GEOMETRIC DUALS (Tickets 3, 4)
// ============================================================================

export interface PlanePoint {
  x: number;
  y: number;
}

export interface PlaneCrossing {
  a: [string, string];
  b: [string, string];
  at: PlanePoint;
}

export interface PlaneFace {
  id: string;
  boundary: string[];
  points: PlanePoint[];
  degree: number;
  signedArea: number;
  centroid: PlanePoint;
  outer: boolean;
}

export interface PlaneDualEdge {
  from: string;
  to: string;
  kind: 'edge' | 'loop';
  through: [string, string];
  mid: PlanePoint;
}

export interface PlaneAnalysis {
  v: number;
  e: number;
  components: number;
  connected: boolean;
  crossings: PlaneCrossing[];
  crossingFree: boolean;
  faces: PlaneFace[];
  r: number;
  euler: number;
  eulerTarget: number;
  eulerOk: boolean;
  degrees: number[];
  dualNodes: Array<{ id: string; point: PlanePoint; outer: boolean }>;
  dualEdges: PlaneDualEdge[];
  loops: number;
  faceOf: Record<string, string>;
}

const orientOf = (p: PlanePoint, q: PlanePoint, r: PlanePoint) =>
  (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);

/** Proper crossing of two segments; edges that meet on a shared endpoint are not crossing. */
function segmentCrossing(p1: PlanePoint, p2: PlanePoint, q1: PlanePoint, q2: PlanePoint): PlanePoint | null {
  const d1 = orientOf(q1, q2, p1);
  const d2 = orientOf(q1, q2, p2);
  const d3 = orientOf(p1, p2, q1);
  const d4 = orientOf(p1, p2, q2);
  const straddles = (x: number, y: number) => (x > 0 && y < 0) || (x < 0 && y > 0);
  if (straddles(d1, d2) && straddles(d3, d4)) {
    const t = d1 / (d1 - d2);
    return { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
  }
  return null;
}

const signedAreaOf = (pts: readonly PlanePoint[]) => {
  let acc = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    acc += a.x * b.y - b.x * a.y;
  }
  return acc / 2;
};

const centroidOf = (pts: readonly PlanePoint[]): PlanePoint => {
  const area = signedAreaOf(pts);
  if (Math.abs(area) < 1e-6) {
    return {
      x: pts.reduce((acc, p) => acc + p.x, 0) / pts.length,
      y: pts.reduce((acc, p) => acc + p.y, 0) / pts.length,
    };
  }
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    const f = p.x * q.y - q.x * p.y;
    cx += (p.x + q.x) * f;
    cy += (p.y + q.y) * f;
  }
  return { x: cx / (6 * area), y: cy / (6 * area) };
};

/**
 * Read a straight-line drawing as a plane map: count the crossings, walk every
 * face from the rotation system, check Euler's formula, and build the geometric
 * dual (one vertex per region, one edge per shared border, a loop per bridge).
 */
export function analyzePlaneEmbedding(
  nodes: readonly string[],
  edges: ReadonlyArray<{ u: string; v: string }>,
  coords: Record<string, PlanePoint>
): PlaneAnalysis {
  const nbrs = new Map<string, string[]>();
  for (const n of nodes) nbrs.set(n, []);
  for (const e of edges) {
    nbrs.get(e.u)?.push(e.v);
    nbrs.get(e.v)?.push(e.u);
  }
  for (const [n, list] of nbrs) {
    list.sort((p, q) => {
      const ap = Math.atan2(coords[p].y - coords[n].y, coords[p].x - coords[n].x);
      const aq = Math.atan2(coords[q].y - coords[n].y, coords[q].x - coords[n].x);
      return ap - aq;
    });
  }

  const crossings: PlaneCrossing[] = [];
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const A = edges[i];
      const B = edges[j];
      if (A.u === B.u || A.u === B.v || A.v === B.u || A.v === B.v) continue;
      const hit = segmentCrossing(coords[A.u], coords[A.v], coords[B.u], coords[B.v]);
      if (hit) crossings.push({ a: [A.u, A.v], b: [B.u, B.v], at: hit });
    }
  }

  const compSeen = new Set<string>();
  let components = 0;
  for (const n of nodes) {
    if (compSeen.has(n)) continue;
    components += 1;
    const stack = [n];
    compSeen.add(n);
    while (stack.length > 0) {
      const cur = stack.pop() as string;
      for (const w of nbrs.get(cur) ?? []) {
        if (!compSeen.has(w)) {
          compSeen.add(w);
          stack.push(w);
        }
      }
    }
  }

  const walks: Array<{ halfs: string[]; points: PlanePoint[]; area: number }> = [];
  const faceOf: Record<string, string> = {};
  if (crossings.length === 0) {
    const used = new Set<string>();
    const budget = edges.length * 2 + 4;
    for (const e of edges) {
      for (const seed of [
        [e.u, e.v],
        [e.v, e.u],
      ] as Array<[string, string]>) {
        if (used.has(`${seed[0]}>${seed[1]}`)) continue;
        const halfs: string[] = [];
        const points: PlanePoint[] = [];
        let u = seed[0];
        let v = seed[1];
        for (let guard = 0; guard < budget; guard++) {
          const key = `${u}>${v}`;
          if (used.has(key)) break;
          used.add(key);
          halfs.push(key);
          points.push(coords[u]);
          const ring = nbrs.get(v) ?? [];
          const next = ring[(ring.indexOf(u) + 1) % ring.length];
          u = v;
          v = next;
        }
        walks.push({ halfs, points, area: signedAreaOf(points) });
      }
    }
  }

  let outerIdx = -1;
  let biggest = -1;
  walks.forEach((w, i) => {
    if (Math.abs(w.area) > biggest) {
      biggest = Math.abs(w.area);
      outerIdx = i;
    }
  });

  const xs = nodes.map((n) => coords[n].x);
  const ys = nodes.map((n) => coords[n].y);
  const box = {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };

  const faces: PlaneFace[] = walks.map((w, i) => ({
    id: `F${i + 1}`,
    boundary: w.halfs.map((h) => h.split('>')[0]),
    points: w.points,
    degree: w.halfs.length,
    signedArea: w.area,
    centroid: centroidOf(w.points),
    outer: i === outerIdx,
  }));
  walks.forEach((w, i) => {
    for (const h of w.halfs) faceOf[h] = faces[i].id;
  });

  // The dual vertex of the outer region sits outside every inner region's dot.
  const corners: PlanePoint[] = [
    { x: box.minX - 56, y: box.minY - 44 },
    { x: box.maxX + 56, y: box.minY - 44 },
    { x: box.minX - 56, y: box.maxY + 44 },
    { x: box.maxX + 56, y: box.maxY + 44 },
  ];
  const innerCentres = faces.filter((f) => !f.outer).map((f) => f.centroid);
  const clamp = (p: PlanePoint): PlanePoint => ({
    x: Math.min(624, Math.max(16, p.x)),
    y: Math.min(404, Math.max(16, p.y)),
  });
  let outerSpot: PlanePoint = clamp({ x: (box.minX + box.maxX) / 2, y: box.minY - 44 });
  if (innerCentres.length > 0) {
    let best = -1;
    for (const c of corners) {
      const cc = clamp(c);
      const nearest = Math.min(
        ...innerCentres.map((p) => Math.hypot(cc.x - p.x, cc.y - p.y))
      );
      if (nearest > best) {
        best = nearest;
        outerSpot = cc;
      }
    }
  }

  const dualNodes = faces.map((f) => ({
    id: f.id,
    point: f.outer ? outerSpot : clamp(f.centroid),
    outer: f.outer,
  }));

  const dualEdges: PlaneDualEdge[] = [];
  if (crossings.length === 0) {
    for (const e of edges) {
      const left = faceOf[`${e.u}>${e.v}`];
      const right = faceOf[`${e.v}>${e.u}`];
      if (!left || !right) continue;
      dualEdges.push({
        from: left,
        to: right,
        kind: left === right ? 'loop' : 'edge',
        through: [e.u, e.v],
        mid: {
          x: (coords[e.u].x + coords[e.v].x) / 2,
          y: (coords[e.u].y + coords[e.v].y) / 2,
        },
      });
    }
  }

  const r = faces.length;
  return {
    v: nodes.length,
    e: edges.length,
    components,
    connected: components === 1,
    crossings,
    crossingFree: crossings.length === 0,
    faces,
    r,
    euler: nodes.length - edges.length + r,
    eulerTarget: 1 + components,
    eulerOk: crossings.length === 0 && nodes.length - edges.length + r === 1 + components,
    degrees: faces.map((f) => f.degree),
    dualNodes,
    dualEdges,
    loops: dualEdges.filter((d) => d.kind === 'loop').length,
    faceOf,
  };
}

// ============================================================================
// 2C. PLANE WORKBENCH DRAWINGS (drag the vertices, read off the faces)
// ============================================================================

export type PlanePresetId =
  | 'wheel5'
  | 'k4'
  | 'bowtie'
  | 'p4'
  | 'cube'
  | 'octahedron'
  | 'k5'
  | 'k33';

export interface PlanePreset {
  id: PlanePresetId;
  name: string;
  ticketRef: string;
  note: string;
  /** Theorem-backed verdict about the graph itself, shown when a drawing has crossings. */
  verdict: string;
  nodes: string[];
  edges: Array<{ u: string; v: string }>;
  coords: Record<string, PlanePoint>;
}

/** Sandbox drawings live in a 600×250 plate; the plane workbench is 640×420. */
const toPlate = (g: SandboxGraphPreset): PlanePreset => ({
  id: g.id as PlanePresetId,
  name: g.name,
  ticketRef: g.ticketRef,
  note: '',
  verdict: '',
  nodes: [...g.nodes],
  edges: g.edges.map((e) => ({ ...e })),
  coords: Object.fromEntries(
    Object.entries(g.coords).map(([k, p]) => [k, { x: p.x + 20, y: p.y + 85 }])
  ),
});

const pentagon = (cx: number, cy: number, rx: number, ry: number) =>
  [0, 1, 2, 3, 4].map((i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return { x: Math.round(cx + rx * Math.cos(a)), y: Math.round(cy + ry * Math.sin(a)) };
  });

const bipartite = (top: string[], bottom: string[]) =>
  top.flatMap((u) => bottom.map((v) => ({ u, v })));

export const PLANE_PRESETS: Record<PlanePresetId, PlanePreset> = {
  wheel5: {
    ...toPlate(GRAPH_SANDBOX_PRESETS.wheel5),
    name: 'Wheel W₅ (6 vertices, 10 edges)',
    note: 'Self-dual: the five rim triangles plus the hub give the same W₅ back.',
  },
  k4: {
    ...toPlate(GRAPH_SANDBOX_PRESETS.k4),
    name: 'Complete graph K₄ (4 vertices, 6 edges)',
    note: 'K₄ is self-dual — 4 regions, 6 borders, and every face is a triangle.',
  },
  bowtie: {
    ...toPlate(GRAPH_SANDBOX_PRESETS.bowtie),
    name: 'Bowtie graph (5 vertices, 6 edges)',
    note: 'A cut-vertex map: the outer region walks around both triangles (degree 6).',
  },
  p4: {
    ...toPlate(GRAPH_SANDBOX_PRESETS.p4),
    name: 'Path P₄ — a tree (4 vertices, 3 edges)',
    note: 'A tree has ONE region, so every bridge becomes a loop on the single dual vertex.',
  },
  cube: {
    id: 'cube',
    name: 'Cube graph Q₃ (8 vertices, 12 edges)',
    ticketRef: 'Ticket 3 Q1 · planar dual pair',
    note: 'Planar dual of the cube is the octahedron: 6 regions, 12 borders.',
    verdict: '',
    nodes: ['A1', 'B1', 'C1', 'D1', 'A2', 'B2', 'C2', 'D2'],
    edges: [
      { u: 'A1', v: 'B1' },
      { u: 'B1', v: 'C1' },
      { u: 'C1', v: 'D1' },
      { u: 'D1', v: 'A1' },
      { u: 'A2', v: 'B2' },
      { u: 'B2', v: 'C2' },
      { u: 'C2', v: 'D2' },
      { u: 'D2', v: 'A2' },
      { u: 'A1', v: 'A2' },
      { u: 'B1', v: 'B2' },
      { u: 'C1', v: 'C2' },
      { u: 'D1', v: 'D2' },
    ],
    coords: {
      A1: { x: 200, y: 140 },
      B1: { x: 440, y: 140 },
      C1: { x: 440, y: 380 },
      D1: { x: 200, y: 380 },
      A2: { x: 270, y: 210 },
      B2: { x: 370, y: 210 },
      C2: { x: 370, y: 310 },
      D2: { x: 270, y: 310 },
    },
  },
  octahedron: {
    id: 'octahedron',
    name: 'Octahedron graph (6 vertices, 12 edges)',
    ticketRef: 'Ticket 3 Q1 · planar dual pair',
    note: 'Dual of the cube, so its own dual is Q₃ again: (G*)* ≅ G.',
    verdict: '',
    nodes: ['P', 'Q', 'R', 'p', 'q', 'r'],
    edges: [
      { u: 'P', v: 'Q' },
      { u: 'Q', v: 'R' },
      { u: 'R', v: 'P' },
      { u: 'p', v: 'q' },
      { u: 'q', v: 'r' },
      { u: 'r', v: 'p' },
      { u: 'P', v: 'p' },
      { u: 'P', v: 'r' },
      { u: 'Q', v: 'q' },
      { u: 'Q', v: 'p' },
      { u: 'R', v: 'r' },
      { u: 'R', v: 'q' },
    ],
    coords: {
      P: { x: 320, y: 40 },
      Q: { x: 540, y: 360 },
      R: { x: 100, y: 360 },
      p: { x: 395, y: 165 },
      q: { x: 420, y: 280 },
      r: { x: 240, y: 250 },
    },
  },
  k5: {
    id: 'k5',
    name: 'Complete graph K₅ (non-planar)',
    ticketRef: 'Ticket 3 Q1 · Kuratowski',
    note: 'This pentagram drawing shows 5 crossings; no drawing of K₅ can avoid all of them.',
    verdict: 'K₅ is genuinely non-planar: e = 10 > 3v − 6 = 9, so no drawing of it can be crossing-free.',
    nodes: ['1', '2', '3', '4', '5'],
    edges: [
      { u: '1', v: '2' },
      { u: '2', v: '3' },
      { u: '3', v: '4' },
      { u: '4', v: '5' },
      { u: '5', v: '1' },
      { u: '1', v: '3' },
      { u: '3', v: '5' },
      { u: '5', v: '2' },
      { u: '2', v: '4' },
      { u: '4', v: '1' },
    ],
    coords: Object.fromEntries(
      pentagon(320, 220, 200, 170).map((p, i) => [String(i + 1), p])
    ),
  },
  k33: {
    id: 'k33',
    name: 'Complete bipartite K₃,₃ (non-planar)',
    ticketRef: 'Ticket 3 Q1 · three utilities',
    note: 'Nine straight pipes give nine crossings — the classic three-houses puzzle.',
    verdict:
      'K₃,₃ is genuinely non-planar: it has no triangles, so the bound to cite is e ≤ 2v − 4 = 8, but e = 9.',
    nodes: ['a', 'b', 'c', 'x', 'y', 'z'],
    edges: bipartite(['a', 'b', 'c'], ['x', 'y', 'z']),
    coords: {
      a: { x: 140, y: 140 },
      b: { x: 320, y: 140 },
      c: { x: 500, y: 140 },
      x: { x: 140, y: 300 },
      y: { x: 320, y: 300 },
      z: { x: 500, y: 300 },
    },
  },
};

// ============================================================================
// 2D. HAMILTONIAN WALKS, CUT VERTICES, DIRAC & ORE (Tickets 3, 4 & 12)
// ============================================================================

export type HamiltonPresetId = 'dodeca' | 'petersen' | 'q3' | 'bowtie' | 'k5' | 'k33';

export interface HamiltonPreset {
  id: HamiltonPresetId;
  name: string;
  ticketRef: string;
  note: string;
  nodes: string[];
  edges: Array<{ u: string; v: string }>;
  coords: Record<string, PlanePoint>;
  display: Record<string, string>;
}

const polar = (cx: number, cy: number, deg: number, r: number): PlanePoint => {
  const a = (deg * Math.PI) / 180;
  return { x: Math.round(cx + r * Math.cos(a)), y: Math.round(cy - r * Math.sin(a)) };
};

const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const sub = (k: number): string =>
  String(k)
    .split('')
    .map((c) => SUBS[Number(c)])
    .join('');

/** Adjacency with loops and parallel edges ignored, so the tests read off a simple graph. */
const hamiltonAdjacency = (
  nodes: string[],
  edges: Array<{ u: string; v: string }>
): Record<string, string[]> => {
  const adj: Record<string, string[]> = {};
  for (const n of nodes) adj[n] = [];
  for (const e of edges) {
    if (e.u === e.v) continue;
    if (!adj[e.u]?.includes(e.v)) adj[e.u]?.push(e.v);
    if (!adj[e.v]?.includes(e.u)) adj[e.v]?.push(e.u);
  }
  return adj;
};

const reachableWithin = (
  adj: Record<string, string[]>,
  verts: string[],
  from: string
): Set<string> => {
  const pool = new Set(verts);
  const seen = new Set<string>([from]);
  const queue = [from];
  while (queue.length > 0) {
    const cur = queue.shift() as string;
    for (const nxt of adj[cur] ?? []) {
      if (!pool.has(nxt) || seen.has(nxt)) continue;
      seen.add(nxt);
      queue.push(nxt);
    }
  }
  return seen;
};

/** Vertices whose removal disconnects the graph; a Hamiltonian graph has none. */
export function listCutVertices(nodes: string[], edges: Array<{ u: string; v: string }>): string[] {
  if (nodes.length <= 2) return [];
  const adj = hamiltonAdjacency(nodes, edges);
  if (reachableWithin(adj, nodes, nodes[0]).size !== nodes.length) return [];
  return nodes.filter((n) => reachableWithin(adj, nodes.filter((x) => x !== n), nodes.find((x) => x !== n) as string).size !== nodes.length - 1);
}

export interface DiracOreReport {
  n: number;
  degrees: Record<string, number>;
  minDegree: number;
  connected: boolean;
  cutVertices: string[];
  diracThreshold: number;
  diracOk: boolean;
  oreOk: boolean;
  worstPair: { u: string; v: string; sum: number } | null;
  verdict: string;
}

/** The two sufficient tests, reported honestly as passing, failing or inapplicable. */
export function analyzeDiracOre(
  nodes: string[],
  edges: Array<{ u: string; v: string }>
): DiracOreReport {
  const adj = hamiltonAdjacency(nodes, edges);
  const n = nodes.length;
  const degrees: Record<string, number> = {};
  for (const v of nodes) degrees[v] = (adj[v] ?? []).length;
  const minDegree = n === 0 ? 0 : Math.min(...nodes.map((v) => degrees[v]));

  let worstPair: { u: string; v: string; sum: number } | null = null;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const u = nodes[i];
      const v = nodes[j];
      if ((adj[u] ?? []).includes(v)) continue;
      const sum = degrees[u] + degrees[v];
      if (!worstPair || sum < worstPair.sum) worstPair = { u, v, sum };
    }
  }

  const connected = n > 0 && reachableWithin(adj, nodes, nodes[0]).size === n;
  const cutVertices = listCutVertices(nodes, edges);
  const diracThreshold = n / 2;
  const diracOk = n >= 3 && minDegree >= diracThreshold;
  const oreOk = n >= 3 && (worstPair === null || worstPair.sum >= n);

  let verdict: string;
  if (!connected) {
    verdict = `The graph is disconnected, so no walk can cover every vertex — both tests assume a connected graph.`;
  } else if (cutVertices.length > 0) {
    verdict = `A cut vertex (${cutVertices.join(', ')}) kills any Hamiltonian cycle outright: leaving it means never returning to it, staying means never leaving.`;
  } else if (diracOk) {
    verdict = `Dirac decides it: d_min = ${minDegree} ≥ n / 2 = ${diracThreshold}, so a Hamiltonian cycle is GUARANTEED.`;
  } else if (oreOk) {
    verdict = `Dirac fails (d_min = ${minDegree} < n / 2 = ${diracThreshold}) but Ore decides it: even the weakest non-adjacent pair sums to ${worstPair?.sum} ≥ n = ${n}.`;
  } else {
    verdict = `Neither test decides it: d_min = ${minDegree} < n / 2 = ${diracThreshold}, and ${worstPair ? `even the weakest non-adjacent pair sums to ${worstPair.sum} < n = ${n}` : 'there is no non-adjacent pair'}. The walk itself has to settle the question.`;
  }

  return {
    n,
    degrees,
    minDegree,
    connected,
    cutVertices,
    diracThreshold,
    diracOk,
    oreOk,
    worstPair,
    verdict,
  };
}

export interface HamiltonSearch {
  found: boolean;
  /** Cycle as a vertex list with the start repeated at the end, or null. */
  cycle: string[] | null;
  /** Partial walks examined, which is what makes a failed search a proof. */
  explored: number;
  /** True when the walk budget ran out, so `found: false` proves nothing. */
  inconclusive: boolean;
  degrees: Record<string, number>;
  hint: string;
}

/** Exact backtracking search; on these course-sized graphs it always finishes in milliseconds. */
export function findHamiltonCycle(
  nodes: string[],
  edges: Array<{ u: string; v: string }>,
  maxExplored = Number.POSITIVE_INFINITY
): HamiltonSearch {
  const adj = hamiltonAdjacency(nodes, edges);
  const degrees: Record<string, number> = {};
  for (const v of nodes) degrees[v] = (adj[v] ?? []).length;

  const start = nodes[0];
  const path: string[] = [];
  const onPath = new Set<string>();
  let explored = 0;
  let cycle: string[] | null = null;
  let exhaustedBudget = false;

  const search = (): boolean => {
    explored++;
    if (explored > maxExplored) {
      exhaustedBudget = true;
      return true; // unwind: the answer is unknown, so keep no claim
    }
    if (path.length === nodes.length) {
      const last = path[path.length - 1];
      if (!(adj[last] ?? []).includes(start)) return false;
      cycle = [...path, start];
      return true;
    }
    const last = path[path.length - 1];
    for (const nxt of adj[last] ?? []) {
      if (onPath.has(nxt)) continue;
      path.push(nxt);
      onPath.add(nxt);
      const rest = nodes.filter((v) => !onPath.has(v));
      // The unvisited vertices must still form one chain, so their induced subgraph must be connected.
      const feasible =
        rest.length === 0 || rest.length === reachableWithin(adj, rest, rest[0]).size;
      if (feasible && search()) return true;
      onPath.delete(nxt);
      path.pop();
    }
    return false;
  };

  if (nodes.length >= 3) {
    path.push(start);
    onPath.add(start);
    search();
  }

  const cutVertices = listCutVertices(nodes, edges);
  const report = analyzeDiracOre(nodes, edges);
  const hint = cycle
    ? `Found after ${explored} partial walks.`
    : exhaustedBudget
      ? `Stopped after ${explored} partial walks without closing a cycle — with this many corners the search is only inconclusive, not a proof.`
      : cutVertices.length > 0
        ? `Proved impossible: ${cutVertices[0]} is a cut vertex.`
        : `Exhaustive: ${explored} partial walks examined, none closes over all ${nodes.length} vertices — ${report.diracOk || report.oreOk ? 'which is remarkable since a sufficient test applies.' : 'and neither sufficient test applies either.'}`;

  return { found: Boolean(cycle), cycle, explored, inconclusive: exhaustedBudget, degrees, hint };
}

export interface HamiltonWalkGrade {
  steps: number;
  covered: number;
  total: number;
  breakAt: number | null;
  repeats: string[];
  closed: boolean;
  hamiltonian: boolean;
  pathOnly: boolean;
  verdict: string;
}

export function gradeHamiltonWalk(
  nodes: string[],
  edges: Array<{ u: string; v: string }>,
  seq: string[],
  labels?: Record<string, string>
): HamiltonWalkGrade {
  const adj = hamiltonAdjacency(nodes, edges);
  const L = (v: string) => labels?.[v] ?? v;
  const total = nodes.length;
  let breakAt: number | null = null;
  for (let i = 0; i + 1 < seq.length; i++) {
    if (!(adj[seq[i]] ?? []).includes(seq[i + 1])) {
      breakAt = i + 1;
      break;
    }
  }
  // Clicking the start again is how a student closes the loop, so it is not a repeat.
  const closing = seq.length >= 3 && seq[seq.length - 1] === seq[0];
  const body = closing ? seq.slice(0, -1) : seq;
  const counts: Record<string, number> = {};
  for (const v of body) counts[v] = (counts[v] ?? 0) + 1;
  const repeats = Object.keys(counts).filter((v) => counts[v] > 1);
  const covered = Object.keys(counts).length;
  const closed = closing && breakAt === null;
  const hamiltonian = breakAt === null && repeats.length === 0 && covered === total && closed;

  let verdict: string;
  if (seq.length === 0) {
    verdict = 'Click a vertex to start the walk, then click its neighbours in order.';
  } else if (breakAt !== null) {
    verdict = `Illegal step ${breakAt}: ${L(seq[breakAt - 1])} → ${L(seq[breakAt])} is not an edge of this graph.`;
  } else if (repeats.length > 0) {
    verdict = `${repeats.map(L).join(', ')} is visited twice — a Hamiltonian cycle passes every vertex exactly once.`;
  } else if (covered === total && closed) {
    verdict = `Hamiltonian cycle: ${total} vertices, ${total} edges, back to ${L(seq[0])}.`;
  } else if (covered === total) {
    verdict = `All ${total} vertices once, but ${L(seq[seq.length - 1])} is not adjacent to ${L(seq[0])} — that is a Hamiltonian PATH, not a cycle.`;
  } else {
    verdict = `${covered} of ${total} vertices covered${closed ? ', loop already closed' : ''} — keep going, or undo the step that trapped you.`;
  }

  return {
    steps: Math.max(0, seq.length - 1),
    covered,
    total,
    breakAt,
    repeats,
    closed,
    hamiltonian,
    pathOnly: covered === total && !closed && breakAt === null && repeats.length === 0,
    verdict,
  };
}

const cycleEdges = (ring: number[], name: (i: number) => string) =>
  ring.map((_, i) => ({ u: name(ring[i]), v: name(ring[(i + 1) % ring.length]) }));

/** Uniform shrink plus a nudge so every node disc stays inside the 640×420 plate. */
const plateFit = (p: PlanePoint): PlanePoint => ({
  x: Math.round(320 + (p.x - 320) * 0.93),
  y: Math.round(210 + (p.y - 215) * 0.93),
});

const dodecaName = (i: number) => (i < 5 ? `a${i + 1}` : i < 15 ? `b${i - 4}` : `c${i - 14}`);
const dodecaNodes = Array.from({ length: 20 }, (_, i) => dodecaName(i));
const dodecaCoords: Record<string, PlanePoint> = Object.fromEntries(
  dodecaNodes.map((_, i) => {
    const p =
      i < 5
        ? polar(320, 215, -90 + 72 * i, 200)
        : i < 15
          ? polar(320, 215, -90 + 36 * (i - 5), (i - 5) % 2 === 0 ? 150 : 118)
          : polar(320, 215, -54 + 72 * (i - 15), 72);
    return [dodecaName(i), plateFit(p)];
  })
);
const dodecaEdges = [
  ...cycleEdges([0, 1, 2, 3, 4], dodecaName),
  ...[0, 1, 2, 3, 4].map((i) => ({ u: dodecaName(i), v: dodecaName(5 + 2 * i) })),
  ...cycleEdges([5, 6, 7, 8, 9, 10, 11, 12, 13, 14], dodecaName),
  ...[0, 1, 2, 3, 4].map((i) => ({ u: dodecaName(5 + 2 * i + 1), v: dodecaName(15 + i) })),
  ...cycleEdges([15, 16, 17, 18, 19], dodecaName),
];

const peteName = (i: number) => (i < 5 ? `u${i + 1}` : `w${i - 4}`);
const peteNodes = Array.from({ length: 10 }, (_, i) => peteName(i));
const peteCoords: Record<string, PlanePoint> = Object.fromEntries(
  peteNodes.map((_, i) => [
    peteName(i),
    plateFit(polar(320, 215, -90 + 72 * (i < 5 ? i : i - 5), i < 5 ? 195 : 108)),
  ])
);
const peteEdges = [
  ...cycleEdges([0, 1, 2, 3, 4], peteName),
  ...[0, 1, 2, 3, 4].map((i) => ({ u: peteName(i), v: peteName(5 + i) })),
  ...[0, 1, 2, 3, 4].map((i) => ({ u: peteName(5 + i), v: peteName(5 + ((i + 2) % 5)) })),
];

/** v10 → v₁₀ so the plate reads in the course's subscript style. */
const plainLabels = (nodes: string[]): Record<string, string> =>
  Object.fromEntries(nodes.map((v) => [v, v.replace(/\d+/g, (m) => sub(Number(m)))]));

/** The walk plate needs more room than the sandbox drawings: up to 20 discs plus step tokens. */
export const HAMILTON_PLATE = { w: 640, h: 420, nodeR: 17, badgeR: 9.5, badgeRing: 25 };

/**
 * Where each step token sits: the roomiest of eight slots on its node's rim, so badges never
 * cover a neighbour's label and never run off the plate.
 */
export function hamiltonBadgeSpots(
  nodes: string[],
  coords: Record<string, PlanePoint>
): Record<string, PlanePoint> {
  const { w, h, nodeR, badgeR, badgeRing } = HAMILTON_PLATE;
  const spots: Record<string, PlanePoint> = {};
  for (const n of nodes) {
    const pt = coords[n];
    let best = { x: pt.x, y: pt.y - badgeRing, score: -Infinity };
    for (let k = 0; k < 8; k++) {
      const a = (Math.PI / 4) * k - Math.PI / 2;
      const x = pt.x + badgeRing * Math.cos(a);
      const y = pt.y + badgeRing * Math.sin(a);
      const gap = Math.min(
        ...nodes
          .filter((o) => o !== n)
          .map((o) => Math.hypot(x - coords[o].x, y - coords[o].y) - nodeR - badgeR),
        x - badgeR,
        w - x - badgeR,
        y - badgeR,
        h - y - badgeR
      );
      if (gap > best.score) best = { x, y, score: gap };
    }
    spots[n] = { x: Math.round(best.x), y: Math.round(best.y) };
  }
  return spots;
}

const hamiltonFromPlane = (
  id: HamiltonPresetId,
  name: string,
  ticketRef: string,
  note: string,
  source: PlanePresetId
): HamiltonPreset => {
  const p = PLANE_PRESETS[source];
  return {
    id,
    name,
    ticketRef,
    note,
    nodes: [...p.nodes],
    edges: p.edges.map((e) => ({ ...e })),
    coords: { ...p.coords },
    display: plainLabels(p.nodes),
  };
};

export const HAMILTON_PRESETS: Record<HamiltonPresetId, HamiltonPreset> = {
  dodeca: {
    id: 'dodeca',
    name: 'Hamilton’s dodecahedron (20 vertices, 30 edges)',
    ticketRef: 'Ticket 12 Q1 · Hamilton graphs',
    note: '3-regular with n = 20, so d = 3 fails Dirac (which needs 10) and every non-adjacent pair sums to 6, failing Ore — yet the cycle exists. This is the game Hamilton sold in 1857.',
    nodes: dodecaNodes,
    edges: dodecaEdges,
    coords: dodecaCoords,
    display: plainLabels(dodecaNodes),
  },
  petersen: {
    id: 'petersen',
    name: 'Petersen graph (10 vertices, 15 edges)',
    ticketRef: 'Ticket 12 Q1 · the standard counterexample',
    note: '3-regular, connected, no cut vertex, and every non-adjacent pair sums to 6 < 10 — so neither test applies. Only the exhaustive search shows there is no cycle here.',
    nodes: peteNodes,
    edges: peteEdges,
    coords: peteCoords,
    display: plainLabels(peteNodes),
  },
  q3: hamiltonFromPlane(
    'q3',
    'Cube graph Q₃ (8 vertices, 12 edges)',
    'Ticket 12 Q1 · the cube drawn in Figure 12.2',
    '3-regular with n = 8: Dirac wants d ≥ 4 and Ore wants a pair sum of 8, so both fail — but the ticket traces this cycle, and it is here.',
    'cube'
  ),
  bowtie: hamiltonFromPlane(
    'bowtie',
    'Bowtie graph (5 vertices, 6 edges)',
    'Ticket 3 Q1 · cut vertices',
    'The shared middle vertex is a cut vertex, which alone rules out a Hamiltonian cycle — no degree arithmetic required.',
    'bowtie'
  ),
  k5: hamiltonFromPlane(
    'k5',
    'Complete graph K₅ (5 vertices, 10 edges)',
    'Ticket 12 Q1 · Dirac’s test',
    'd_min = 4 ≥ n / 2 = 2.5, so Dirac guarantees a cycle before you look. The five crossings in the pentagram drawing say nothing about Hamiltonicity.',
    'k5'
  ),
  k33: hamiltonFromPlane(
    'k33',
    'Complete bipartite K₃,₃ (6 vertices, 9 edges)',
    'Ticket 3 Q1 · three utilities',
    'Exactly on the Dirac boundary: d_min = 3 = n / 2. A cycle in a bipartite graph must alternate between the two sides, so it closes only at even length.',
    'k33'
  ),
};

// ============================================================================
// 2E. TORUS (WRAP-AROUND) EMBEDDINGS — genus, Euler characteristic (Tickets 3, 4)
// ============================================================================

/**
 * A flat rectangle whose opposite edges are glued is a torus: a line that walks
 * off the right wall comes back on the left, and off the top comes back on the
 * bottom. Every edge of a drawing is then the shortest such straight run
 * (a geodesic), so an edge can leave the plate and still be one straight stroke.
 */
export interface TorusBox {
  w: number;
  h: number;
}

export interface TorusFace {
  id: string;
  boundary: string[];
  degree: number;
  /** How many times the region walk runs around the donut: [horizontal, vertical]. */
  winding: [number, number];
  closedOnce: boolean;
}

export interface TorusCrossing {
  a: [string, string];
  b: [string, string];
  at: PlanePoint;
  /** 'cross' = two edges overlap; 'kiss' = a corner sits on an edge it does not end. */
  kind: 'cross' | 'kiss';
}

export interface TorusAnalysis {
  v: number;
  e: number;
  box: TorusBox;
  crossings: TorusCrossing[];
  crossingFree: boolean;
  faces: TorusFace[];
  r: number;
  /** v − e + r: the Euler characteristic of the surface the drawing fills. */
  euler: number;
  /** (2 − χ) / 2 for an even χ; how many holes the surface needs. */
  genus: number | null;
  /** χ = 0: the regions tile a one-holed surface, so this is a torus embedding. */
  torusOk: boolean;
  /** χ = 2: the walk counts the sphere, so the donut is not actually being used. */
  sheetOk: boolean;
  degrees: number[];
  faceOf: Record<string, string>;
  /** Wrapped straight runs, ready to stroke: each piece lies inside the box. */
  geodesics: Array<{ u: string; v: string; pieces: PlanePoint[][] }>;
}

/** Shortest wrapped run from p to q: the displacement, folded into one period. */
export function torusDisplacement(p: PlanePoint, q: PlanePoint, box: TorusBox): PlanePoint {
  return {
    x: q.x - p.x - box.w * Math.round((q.x - p.x) / box.w),
    y: q.y - p.y - box.h * Math.round((q.y - p.y) / box.h),
  };
}

/** Fold a point of the infinite strip back into the plate. */
export const foldIntoBox = (p: PlanePoint, box: TorusBox): PlanePoint => ({
  x: ((p.x % box.w) + box.w) % box.w,
  y: ((p.y % box.h) + box.h) % box.h,
});

/**
 * The single geodesic between two corners, cut where it crosses a wall and each
 * piece slid back onto the plate — so a wrapped edge still draws as straight ink.
 */
export function torusGeodesic(p: PlanePoint, q: PlanePoint, box: TorusBox): PlanePoint[][] {
  const d = torusDisplacement(p, q, box);
  const cuts = new Set<number>([0, 1]);
  for (const k of [-1, 0, 1]) {
    if (Math.abs(d.x) > 1e-9) {
      const t = (k * box.w - p.x) / d.x;
      if (t > 1e-9 && t < 1 - 1e-9) cuts.add(t);
    }
    if (Math.abs(d.y) > 1e-9) {
      const t = (k * box.h - p.y) / d.y;
      if (t > 1e-9 && t < 1 - 1e-9) cuts.add(t);
    }
  }
  const ts = [...cuts].sort((a, b) => a - b);
  const pieces: PlanePoint[][] = [];
  for (let i = 0; i < ts.length - 1; i++) {
    const mid = { x: p.x + d.x * (ts[i] + ts[i + 1]) / 2, y: p.y + d.y * (ts[i] + ts[i + 1]) / 2 };
    const off = {
      x: Math.floor(mid.x / box.w) * box.w,
      y: Math.floor(mid.y / box.h) * box.h,
    };
    pieces.push([
      { x: p.x + d.x * ts[i] - off.x, y: p.y + d.y * ts[i] - off.y },
      { x: p.x + d.x * ts[i + 1] - off.x, y: p.y + d.y * ts[i + 1] - off.y },
    ]);
  }
  return pieces;
}

const straddle = (p1: PlanePoint, p2: PlanePoint, p3: PlanePoint, p4: PlanePoint) => {
  const d1x = p2.x - p1.x;
  const d1y = p2.y - p1.y;
  const d2x = p4.x - p3.x;
  const d2y = p4.y - p3.y;
  const den = d1x * d2y - d1y * d2x;
  if (Math.abs(den) < 1e-7) return null;
  const rx = p3.x - p1.x;
  const ry = p3.y - p1.y;
  const t = (rx * d2y - ry * d2x) / den;
  const s = (rx * d1y - ry * d1x) / den;
  if (t <= 1e-5 || t >= 1 - 1e-5 || s <= 1e-5 || s >= 1 - 1e-5) return null;
  return { x: p1.x + d1x * t, y: p1.y + d1y * t };
};

/** Shortest distance from a point to the interior of a segment, with that foot. */
const dropToSegment = (p: PlanePoint, a: PlanePoint, b: PlanePoint) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.min(1 - 1e-6, Math.max(1e-6, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  const foot = { x: a.x + dx * t, y: a.y + dy * t };
  return { d: Math.hypot(p.x - foot.x, p.y - foot.y), foot };
};

/** How close a corner may sit on someone else’s edge before the drawing stops counting as clean. */
const KISS_TOL = 9;

/**
 * Read a wrap-around drawing the way the donut reads it: crossings are tested
 * against every neighbouring copy of the plate, and the regions come from the
 * rotation system that the wrapped directions induce at each corner.
 */
export function analyzeTorusEmbedding(
  nodes: readonly string[],
  edges: ReadonlyArray<{ u: string; v: string }>,
  coords: Record<string, PlanePoint>,
  box: TorusBox
): TorusAnalysis {
  const ring = new Map<string, string[]>();
  for (const n of nodes) ring.set(n, []);
  for (const e of edges) {
    ring.get(e.u)?.push(e.v);
    ring.get(e.v)?.push(e.u);
  }
  for (const [n, list] of ring) {
    list.sort((p, q) => {
      const dp = torusDisplacement(coords[n], coords[p], box);
      const dq = torusDisplacement(coords[n], coords[q], box);
      return Math.atan2(dp.y, dp.x) - Math.atan2(dq.y, dq.x);
    });
  }

  const crossings: TorusCrossing[] = [];
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const A = edges[i];
      const B = edges[j];
      if (A.u === B.u || A.u === B.v || A.v === B.u || A.v === B.v) continue;
      const pa = coords[A.u];
      const da = torusDisplacement(pa, coords[A.v], box);
      const pb = coords[B.u];
      const db = torusDisplacement(pb, coords[B.v], box);
      let hit: PlanePoint | null = null;
      for (let m = -1; m <= 1 && !hit; m++) {
        for (let k = -1; k <= 1 && !hit; k++) {
          hit = straddle(
            pa,
            { x: pa.x + da.x, y: pa.y + da.y },
            { x: pb.x + m * box.w, y: pb.y + k * box.h },
            { x: pb.x + m * box.w + db.x, y: pb.y + k * box.h + db.y }
          );
        }
      }
      if (hit) crossings.push({ a: [A.u, A.v], b: [B.u, B.v], at: foldIntoBox(hit, box), kind: 'cross' });
    }
  }

  // A corner parked on a stranger’s edge divides nothing, yet the drawing is not clean either.
  for (const n of nodes) {
    const p = coords[n];
    for (const e of edges) {
      if (e.u === n || e.v === n) continue;
      const pa = coords[e.u];
      const da = torusDisplacement(pa, coords[e.v], box);
      let best = Infinity;
      let foot: PlanePoint | null = null;
      for (let m = -1; m <= 1; m++) {
        for (let k = -1; k <= 1; k++) {
          const q = dropToSegment(
            { x: p.x + m * box.w, y: p.y + k * box.h },
            pa,
            { x: pa.x + da.x, y: pa.y + da.y }
          );
          if (q.d < best) {
            best = q.d;
            foot = q.foot;
          }
        }
      }
      if (foot && best < KISS_TOL) {
        crossings.push({
          a: [n, n],
          b: [e.u, e.v],
          at: foldIntoBox(foot, box),
          kind: 'kiss',
        });
      }
    }
  }

  const faces: TorusFace[] = [];
  const faceOf: Record<string, string> = {};
  if (crossings.length === 0) {
    const used = new Set<string>();
    const budget = edges.length * 2 + 4;
    for (const e of edges) {
      for (const seed of [
        [e.u, e.v],
        [e.v, e.u],
      ] as Array<[string, string]>) {
        if (used.has(`${seed[0]}>${seed[1]}`)) continue;
        const boundary: string[] = [];
        let run = { x: 0, y: 0 };
        let u = seed[0];
        let v = seed[1];
        for (let guard = 0; guard < budget; guard++) {
          const key = `${u}>${v}`;
          if (used.has(key)) break;
          used.add(key);
          boundary.push(u);
          const d = torusDisplacement(coords[u], coords[v], box);
          run = { x: run.x + d.x, y: run.y + d.y };
          const list = ring.get(v) ?? [];
          const next = list[(list.indexOf(u) + 1) % list.length];
          u = v;
          v = next;
        }
        const id = `F${faces.length + 1}`;
        boundary.forEach((_, i) => {
          faceOf[`${boundary[i]}>${boundary[(i + 1) % boundary.length]}`] = id;
        });
        faces.push({
          id,
          boundary,
          degree: boundary.length,
          winding: [Math.round(run.x / box.w), Math.round(run.y / box.h)],
          closedOnce: new Set(boundary).size === boundary.length,
        });
      }
    }
  }

  const r = faces.length;
  const euler = nodes.length - edges.length + r;
  return {
    v: nodes.length,
    e: edges.length,
    box,
    crossings,
    crossingFree: crossings.length === 0,
    faces,
    r,
    euler,
    genus: Number.isInteger(euler) && (2 - euler) % 2 === 0 && euler <= 2 ? (2 - euler) / 2 : null,
    torusOk: crossings.length === 0 && euler === 0,
    sheetOk: crossings.length === 0 && euler === 2,
    degrees: faces.map((f) => f.degree),
    faceOf,
    geodesics: edges.map((e) => ({
      u: e.u,
      v: e.v,
      pieces: torusGeodesic(coords[e.u], coords[e.v], box),
    })),
  };
}

/** Heawood's bound: K_n fits on a genus-g surface only for n ≤ ⌊(7+√(1+48g))/2⌋. */
export const heawoodBound = (genus: number) =>
  genus === 0 ? 4 : Math.floor((7 + Math.sqrt(1 + 48 * genus)) / 2);

export type TorusPresetId = 'k33' | 'k5' | 'k7' | 'q4grid' | 'cube';

export interface TorusPreset {
  id: TorusPresetId;
  name: string;
  ticketRef: string;
  /** What the flat sheet cannot do, stated as the counting bound that fails. */
  sheetBound: string;
  note: string;
  nodes: string[];
  edges: Array<{ u: string; v: string }>;
  coords: Record<string, PlanePoint>;
  box: TorusBox;
}

const DONUT: TorusBox = { w: 480, h: 360 };

const gridEdges = (m: number, n: number) => {
  const nodes: string[] = [];
  const edges: Array<{ u: string; v: string }> = [];
  const coords: Record<string, PlanePoint> = {};
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const id = `${i}${j}`;
      nodes.push(id);
      coords[id] = { x: ((i + 0.5) * DONUT.w) / m, y: ((j + 0.5) * DONUT.h) / n };
    }
  }
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      edges.push({ u: `${i}${j}`, v: `${(i + 1) % m}${j}` });
      edges.push({ u: `${i}${j}`, v: `${i}${(j + 1) % n}` });
    }
  }
  return { nodes, edges, coords };
};

const completeEdges = (n: number, prefix = 'v') => {
  const nodes = Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`);
  const edges: Array<{ u: string; v: string }> = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) edges.push({ u: nodes[i], v: nodes[j] });
  return { nodes, edges };
};

/**
 * Layouts found by annealing random wrap drawings down to zero crossings, then
 * frozen here; test 24 re-reads every one of them from the plate geometry.
 */
export const TORUS_PRESETS: Record<TorusPresetId, TorusPreset> = {
  k33: {
    id: 'k33',
    name: 'K₃,₃ — three utilities on a donut',
    ticketRef: 'Ticket 3 Q1 · non-planar graphs',
    sheetBound: 'e = 9 > 2v − 4 = 8, so no crossing-free drawing exists',
    note: 'Three hexagonal regions: v − e + r = 6 − 9 + 3 = 0. A plane needs 2, so the extra pair of holes costs exactly one handle.',
    nodes: ['a1', 'a2', 'a3', 'b1', 'b2', 'b3'],
    edges: ['a1', 'a2', 'a3'].flatMap((u) => ['b1', 'b2', 'b3'].map((v) => ({ u, v }))),
    coords: {
      a1: { x: 373, y: 342 },
      a2: { x: 120, y: 46 },
      a3: { x: 420, y: 224 },
      b1: { x: 199, y: 202 },
      b2: { x: 177, y: 317 },
      b3: { x: 26, y: 161 },
    },
    box: DONUT,
  },
  k5: {
    id: 'k5',
    name: 'K₅ on a donut',
    ticketRef: 'Ticket 3 Q1 · Kuratowski graph',
    sheetBound: 'e = 10 > 3v − 6 = 9 — K₅ never draws flat',
    note: 'Five quadrilateral regions: v − e + r = 5 − 10 + 5 = 0. Every pair of corners is joined and still nothing crosses.',
    nodes: completeEdges(5).nodes,
    edges: completeEdges(5).edges,
    coords: {
      v1: { x: 397, y: 220 },
      v2: { x: 144, y: 212 },
      v3: { x: 58, y: 38 },
      v4: { x: 209, y: 25 },
      v5: { x: 344, y: 67 },
    },
    box: DONUT,
  },
  k7: {
    id: 'k7',
    name: 'K₇ — the biggest complete graph on a donut',
    ticketRef: 'Ticket 3 Q1 · beyond the planar bound',
    sheetBound: 'e = 21 > 3v − 6 = 15 — K₇ needs a handle',
    note: 'Fourteen triangular regions: v − e + r = 7 − 21 + 14 = 0. Heawood’s bound ⌊(7+√49)/2⌋ = 7 says K₇ is the last complete graph that fits, and K₈ cannot.',
    nodes: completeEdges(7).nodes,
    edges: completeEdges(7).edges,
    coords: {
      v1: { x: 118, y: 259 },
      v2: { x: 271, y: 310 },
      v3: { x: 209, y: 128 },
      v4: { x: 329, y: 186 },
      v5: { x: 389, y: 14 },
      v6: { x: 457, y: 195 },
      v7: { x: 55, y: 29 },
    },
    box: DONUT,
  },
  q4grid: {
    id: 'q4grid',
    name: 'Tesseract graph Q₄ as a 4×4 grid',
    ticketRef: 'Ticket 4 Q1 & Ticket 12 Q1 · Q₄ = C₄ □ C₄',
    sheetBound: 'e = 32 > 2v − 4 = 28 — the tesseract graph is not planar',
    note: 'Q₄ ≅ C₄ □ C₄: the sixteen 4-bit corners are exactly a 4×4 grid whose rows and columns wrap, so 32 edges give 16 square regions and v − e + r = 16 − 32 + 16 = 0.',
    ...gridEdges(4, 4),
    box: DONUT,
  },
  cube: {
    id: 'cube',
    name: 'Cube graph Q₃ — the control case',
    ticketRef: 'Ticket 3 Q1 · planar dual pair',
    sheetBound: 'e = 12 ≤ 3v − 6 = 18, so nothing was missing',
    note: 'Six regions and v − e + r = 8 − 12 + 6 = 2 — the sphere value. The outside region runs around the whole donut instead of filling it, so the handle is doing nothing here.',
    nodes: ['A1', 'B1', 'C1', 'D1', 'A2', 'B2', 'C2', 'D2'],
    edges: [
      { u: 'A1', v: 'B1' },
      { u: 'B1', v: 'C1' },
      { u: 'C1', v: 'D1' },
      { u: 'D1', v: 'A1' },
      { u: 'A2', v: 'B2' },
      { u: 'B2', v: 'C2' },
      { u: 'C2', v: 'D2' },
      { u: 'D2', v: 'A2' },
      { u: 'A1', v: 'A2' },
      { u: 'B1', v: 'B2' },
      { u: 'C1', v: 'C2' },
      { u: 'D1', v: 'D2' },
    ],
    coords: {
      A1: { x: 160, y: 100 },
      B1: { x: 300, y: 100 },
      C1: { x: 300, y: 250 },
      D1: { x: 160, y: 250 },
      A2: { x: 205, y: 145 },
      B2: { x: 255, y: 145 },
      C2: { x: 255, y: 205 },
      D2: { x: 205, y: 205 },
    },
    box: DONUT,
  },
};

// ============================================================================
// 2F. DIGRAPHS — two degrees, walk counts, reachability, SCCs, topological order
//     (Tickets 1, 3, 9, 10 & 12)
// ============================================================================
// Every other graph bench above is undirected, which is the half a reader loses on
// Ticket 1: for a digraph A is not symmetric, row sums are d⁺ while column sums are
// d⁻, and connectivity has to be proved twice — once each way. These functions
// answer the exam questions from the arc list alone: the two-column degree table
// with the ∑d⁻ = ∑d⁺ = |E| balance check, walk counts Aᵏ, the transitive closure
// built as R = A ∨ A² ∨ … ∨ Aⁿ⁻¹ (so the closure is *seen* accumulating and is then
// cross-checked against a breadth-first search), the strong / unilateral / weak
// verdict with a named failing pair, the SCC condensation, Kahn's topological sort
// that reports the cycle it choked on, and the Eulerian-circuit test of Ticket 3.

export interface Digraph {
  nodes: string[];
  coords: Record<string, PlanePoint>;
  /** Ordered pairs: {u, v} is the arc u → v, and u === v is a self-loop. */
  arcs: Array<{ u: string; v: string }>;
}

/** Past eight corners a 0/1 matrix stops being readable on a tablet. */
export const DIGRAPH_LIMIT = 8;

export const emptyDigraph = (): Digraph => ({ nodes: [], coords: {}, arcs: [] });

export interface DigraphEdit {
  graph: Digraph;
  /** Null when the edit applied; otherwise the reason shown to the reader. */
  error: string | null;
  /** Set by digraphToggleArc when the reverse arc also exists, i.e. a two-way pair. */
  secondWay?: boolean;
}

export const digraphHasArc = (g: Digraph, a: string, b: string): boolean =>
  g.arcs.some((x) => x.u === a && x.v === b);

const DIGRAPH_MARGIN = 34;

const snapToDigraphPlate = (p: PlanePoint): PlanePoint => ({
  x: Math.min(SANDBOX_PLATE.w - DIGRAPH_MARGIN, Math.max(DIGRAPH_MARGIN, Math.round(p.x))),
  y: Math.min(SANDBOX_PLATE.h - DIGRAPH_MARGIN, Math.max(DIGRAPH_MARGIN, Math.round(p.y))),
});

export function digraphAddVertex(g: Digraph, at: PlanePoint): DigraphEdit {
  if (g.nodes.length >= DIGRAPH_LIMIT) {
    return { graph: g, error: `${DIGRAPH_LIMIT} corners is this bench's limit — the matrix stops fitting.` };
  }
  let id = '';
  for (let i = 0; i < 64; i++) {
    const candidate = sandboxLabel(i);
    if (!g.nodes.includes(candidate)) {
      id = candidate;
      break;
    }
  }
  const p = snapToDigraphPlate(at);
  return { graph: { ...g, nodes: [...g.nodes, id], coords: { ...g.coords, [id]: p } }, error: null };
}

export function digraphMoveVertex(g: Digraph, id: string, at: PlanePoint): Digraph {
  if (!g.coords[id]) return g;
  return { ...g, coords: { ...g.coords, [id]: snapToDigraphPlate(at) } };
}

export function digraphRemoveVertex(g: Digraph, id: string): DigraphEdit {
  if (!g.coords[id]) return { graph: g, error: 'That corner is already gone.' };
  return {
    graph: {
      nodes: g.nodes.filter((n) => n !== id),
      coords: Object.fromEntries(g.nodes.filter((n) => n !== id).map((n) => [n, g.coords[n]])),
      arcs: g.arcs.filter((a) => a.u !== id && a.v !== id),
    },
    error: null,
  };
}

/** Draw the arc a → b, or erase just that direction. Opposite arrows stay separate. */
export function digraphToggleArc(g: Digraph, a: string, b: string): DigraphEdit {
  if (!g.coords[a] || !g.coords[b]) return { graph: g, error: 'Pick two corners on the plate.' };
  if (digraphHasArc(g, a, b)) {
    return { graph: { ...g, arcs: g.arcs.filter((x) => !(x.u === a && x.v === b)) }, error: null };
  }
  return {
    graph: { ...g, arcs: [...g.arcs, { u: a, v: b }] },
    error: null,
    secondWay: digraphHasArc(g, b, a),
  };
}

export type DigraphKind = 'source' | 'sink' | 'balanced' | 'mixed' | 'isolated';

export interface DigraphDegreeRow {
  id: string;
  inn: number;
  out: number;
  total: number;
  loops: number;
  kind: DigraphKind;
}

export interface DigraphDegreeReport {
  rows: DigraphDegreeRow[];
  sumIn: number;
  sumOut: number;
  arcCount: number;
  /** ∑d⁻ = ∑d⁺ = |E|; can only fail while the arc list is being typed out. */
  balanced: boolean;
  sources: string[];
  sinks: string[];
  loopVertices: string[];
}

export function digraphDegrees(g: Digraph): DigraphDegreeReport {
  const rows: DigraphDegreeRow[] = g.nodes.map((id) => ({
    id,
    inn: 0,
    out: 0,
    total: 0,
    loops: 0,
    kind: 'isolated' as DigraphKind,
  }));
  const byId: Record<string, DigraphDegreeRow> = {};
  for (const r of rows) byId[r.id] = r;
  for (const a of g.arcs) {
    const tail = byId[a.u];
    const head = byId[a.v];
    if (!tail || !head) continue;
    tail.out += 1;
    head.inn += 1;
    if (a.u === a.v) tail.loops += 1;
  }
  for (const r of rows) {
    r.total = r.inn + r.out;
    if (r.total === 0) r.kind = 'isolated';
    else if (r.inn === 0) r.kind = 'source';
    else if (r.out === 0) r.kind = 'sink';
    else if (r.inn === r.out) r.kind = 'balanced';
    else r.kind = 'mixed';
  }
  return {
    rows,
    sumIn: rows.reduce((s, r) => s + r.inn, 0),
    sumOut: rows.reduce((s, r) => s + r.out, 0),
    arcCount: g.arcs.length,
    balanced:
      rows.reduce((s, r) => s + r.inn, 0) === g.arcs.length &&
      rows.reduce((s, r) => s + r.out, 0) === g.arcs.length,
    sources: rows.filter((r) => r.kind === 'source').map((r) => r.id),
    sinks: rows.filter((r) => r.kind === 'sink').map((r) => r.id),
    loopVertices: rows.filter((r) => r.loops > 0).map((r) => r.id),
  };
}

/** A[i][j] = number of arcs v_i → v_j, so row i sums to d⁺ and column j to d⁻. */
export function digraphMatrix(g: Digraph): number[][] {
  const idx: Record<string, number> = {};
  g.nodes.forEach((n, i) => {
    idx[n] = i;
  });
  const m = g.nodes.map(() => g.nodes.map(() => 0));
  for (const a of g.arcs) {
    if (idx[a.u] === undefined || idx[a.v] === undefined) continue;
    m[idx[a.u]][idx[a.v]] += 1;
  }
  return m;
}

export function matrixTimesInt(A: readonly number[][], B: readonly number[][]): number[][] {
  const n = A.length;
  const k = B.length;
  const p = B[0] ? B[0].length : 0;
  const out = A.map((row) => row.map(() => 0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < p; j++) {
      let sum = 0;
      for (let t = 0; t < k; t++) sum += (A[i][t] || 0) * (B[t][j] || 0);
      out[i][j] = sum;
    }
  }
  return out;
}

/** Boolean product: 1 means "some route through", not "how many". */
export function matrixTimesBool(A: readonly number[][], B: readonly number[][]): number[][] {
  const n = A.length;
  const k = B.length;
  const p = B[0] ? B[0].length : 0;
  const out: number[][] = A.map((row) => row.map(() => 0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < p; j++) {
      let hit = 0;
      for (let t = 0; t < k; t++) {
        if ((A[i][t] || 0) > 0 && (B[t][j] || 0) > 0) {
          hit = 1;
          break;
        }
      }
      out[i][j] = hit;
    }
  }
  return out;
}

export interface WalkPower {
  k: number;
  /** Aᵏ as walk counts, so a diagonal entry is an out-and-back walk. */
  counts: number[][];
  /** Aᵏ as 0/1 reachability in exactly k steps. */
  bool: number[][];
  /** Ordered pairs this power makes true for the first time. */
  added: Array<{ u: string; v: string }>;
  total: number;
}

export interface DigraphReachReport {
  powers: WalkPower[];
  /** R = A ∨ A² ∨ … ∨ Aⁿ⁻¹: 1 means a directed path of length ≥ 1. */
  reach: number[][];
  reachBy: Record<string, string[]>;
  /** BFS shortest lengths per source — the independent cross-check. */
  distances: Record<string, Record<string, number | null>>;
  via: Record<string, Record<string, string | null>>;
  /** Vertices that reach themselves, i.e. they sit on a directed cycle. */
  onCycle: string[];
  pairs: number;
  missing: Array<{ u: string; v: string }>;
  /** The power after which no new pair ever appears. */
  closedAt: number;
  agreesWithBfs: boolean;
}

export function bfsFrom(
  g: Digraph,
  src: string
): { dist: Record<string, number | null>; via: Record<string, string | null> } {
  const adj: Record<string, string[]> = {};
  for (const n of g.nodes) adj[n] = [];
  for (const a of g.arcs) if (adj[a.u]) adj[a.u].push(a.v);
  const dist: Record<string, number | null> = {};
  const via: Record<string, string | null> = {};
  for (const n of g.nodes) {
    dist[n] = null;
    via[n] = null;
  }
  if (dist[src] === undefined) return { dist, via };
  dist[src] = 0;
  const queue = [src];
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    for (const v of adj[u]) {
      if (dist[v] === null) {
        dist[v] = (dist[u] as number) + 1;
        via[v] = u;
        queue.push(v);
      }
    }
  }
  return { dist, via };
}

export function directedWalkReport(g: Digraph): DigraphReachReport {
  const n = g.nodes.length;
  const A = digraphMatrix(g);
  const toBool = (m: number[][]): number[][] => m.map((row) => row.map((x) => (x > 0 ? 1 : 0)));
  const idx: Record<string, number> = {};
  g.nodes.forEach((id, i) => {
    idx[id] = i;
  });
  const acc: number[][] = g.nodes.map(() => g.nodes.map(() => 0));
  let power = A;
  let boolPower = toBool(A);
  const powers: WalkPower[] = [];
  let closedAt = 0;
  // A shortest path between two vertices never needs more than n − 1 arcs, and a
  // vertex returning to itself needs a cycle of at most n, so n powers cover all.
  for (let k = 1; k <= Math.max(1, n); k++) {
    const bool = boolPower;
    const added: Array<{ u: string; v: string }> = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (bool[i][j] && !acc[i][j]) {
          acc[i][j] = 1;
          added.push({ u: g.nodes[i], v: g.nodes[j] });
        }
      }
    }
    powers.push({
      k,
      counts: power.map((row) => [...row]),
      bool,
      added,
      total: bool.reduce((s, row) => s + row.reduce((t, x) => t + x, 0), 0),
    });
    if (added.length === 0) {
      closedAt = k - 1;
      break;
    }
    closedAt = k;
    // Two different products: integer powers count the walks, Boolean ones only the
    // possibility, and collapsing the first into the second would lose (A²)₁₄ = 2.
    power = matrixTimesInt(power, A);
    boolPower = matrixTimesBool(boolPower, A);
  }
  const reachBy: Record<string, string[]> = {};
  const distances: Record<string, Record<string, number | null>> = {};
  const via: Record<string, Record<string, string | null>> = {};
  let agrees = true;
  g.nodes.forEach((u, i) => {
    // The course lists a corner among the vertices it reaches when it sits on a cycle,
    // and acc[i][i] is 1 exactly then, so self-membership comes from the closure itself.
    reachBy[u] = g.nodes.filter((_, j) => acc[i][j] === 1);
    const bfs = bfsFrom(g, u);
    distances[u] = bfs.dist;
    via[u] = bfs.via;
    g.nodes.forEach((v, j) => {
      if (i === j) return;
      if ((bfs.dist[v] !== null) !== (acc[i][j] === 1)) agrees = false;
    });
    // BFS cannot see a return to the start (dist[u] is 0 by definition), so the cycle
    // check is its own question: does an arc enter u from somewhere BFS reached?
    const looped = g.arcs.some((a) => a.u === u && a.v === u);
    const returns = g.arcs.some((a) => a.v === u && a.u !== u && bfs.dist[a.u] !== null);
    if ((looped || returns) !== (acc[i][i] === 1)) agrees = false;
  });
  const missing: Array<{ u: string; v: string }> = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j && acc[i][j] === 0) missing.push({ u: g.nodes[i], v: g.nodes[j] });
    }
  }
  return {
    powers,
    reach: acc,
    reachBy,
    distances,
    via,
    onCycle: g.nodes.filter((_, i) => acc[i][i] === 1),
    pairs: n * (n - 1),
    missing,
    closedAt,
    agreesWithBfs: agrees,
  };
}

export interface ConnectivityVerdict {
  strong: boolean;
  unilateral: boolean;
  weak: boolean;
  /** The strictest level that fails, with the pair that proves it. */
  fail: { level: 'strong' | 'unilateral' | 'weak'; u: string; v: string } | null;
  /** One directed path through every vertex, when such a path exists. */
  coveringPath: string[] | null;
}

export function digraphConnectivity(
  g: Digraph,
  reach?: DigraphReachReport
): ConnectivityVerdict {
  const rep = reach ?? directedWalkReport(g);
  const idx: Record<string, number> = {};
  g.nodes.forEach((id, i) => {
    idx[id] = i;
  });
  const at = (u: string, v: string) => idx[u] !== undefined && idx[v] !== undefined && rep.reach[idx[u]][idx[v]] === 1;

  // Weak connectivity: erase the arrowheads and walk the underlying graph.
  const und: Record<string, string[]> = {};
  for (const n of g.nodes) und[n] = [];
  for (const a of g.arcs) {
    if (a.u === a.v) continue;
    if (und[a.u] && und[a.v]) {
      und[a.u].push(a.v);
      und[a.v].push(a.u);
    }
  }
  const weakSeen: string[] = [];
  if (g.nodes.length) {
    const seen = new Set<string>([g.nodes[0]]);
    const queue = [g.nodes[0]];
    weakSeen.push(g.nodes[0]);
    for (let head = 0; head < queue.length; head++) {
      for (const v of und[queue[head]]) {
        if (seen.has(v)) continue;
        seen.add(v);
        queue.push(v);
        weakSeen.push(v);
      }
    }
  }
  const weak = weakSeen.length === g.nodes.length;

  let oneWay: { u: string; v: string } | null = null;
  let twoWay: { u: string; v: string } | null = null;
  for (let i = 0; i < g.nodes.length; i++) {
    for (let j = 0; j < g.nodes.length; j++) {
      if (i === j) continue;
      const u = g.nodes[i];
      const v = g.nodes[j];
      if (!at(u, v) && !at(v, u)) {
        if (!twoWay) twoWay = { u, v };
      } else if (!at(u, v) && !oneWay) {
        oneWay = { u, v };
      }
    }
  }

  let coveringPath: string[] | null = null;
  const walk = (u: string, visited: Set<string>, seq: string[]): boolean => {
    if (seq.length === g.nodes.length) {
      coveringPath = seq;
      return true;
    }
    for (const v of g.nodes) {
      if (visited.has(v) || !at(u, v)) continue;
      visited.add(v);
      if (walk(v, visited, [...seq, v])) return true;
      visited.delete(v);
    }
    return false;
  };
  for (const u of g.nodes) {
    if (walk(u, new Set([u]), [u])) break;
  }

  const strong = g.nodes.length <= 1 || rep.missing.length === 0;
  const unilateral = twoWay === null;
  let fail: ConnectivityVerdict['fail'] = null;
  if (!weak && twoWay) fail = { level: 'weak', u: twoWay.u, v: twoWay.v };
  else if (!unilateral && twoWay) fail = { level: 'unilateral', u: twoWay.u, v: twoWay.v };
  else if (!strong && oneWay) fail = { level: 'strong', u: oneWay.u, v: oneWay.v };
  return { strong, unilateral, weak, fail, coveringPath };
}

export interface SccReport {
  /** Components in condensation order: every arc between components points forward. */
  groups: string[][];
  componentOf: Record<string, number>;
  condensation: Array<{ from: number; to: number; arcs: Array<{ u: string; v: string }> }>;
  acyclic: boolean;
  trivial: boolean;
  largest: number;
}

/** Kosaraju: order by finish time on G, then flood Gᵀ from the latest finisher. */
export function digraphSccs(g: Digraph): SccReport {
  const adj: Record<string, string[]> = {};
  const rev: Record<string, string[]> = {};
  for (const n of g.nodes) {
    adj[n] = [];
    rev[n] = [];
  }
  for (const a of g.arcs) {
    if (a.u === a.v) continue;
    if (adj[a.u] && rev[a.v]) {
      adj[a.u].push(a.v);
      rev[a.v].push(a.u);
    }
  }
  const seen: Record<string, boolean> = {};
  const order: string[] = [];
  const visit = (start: string) => {
    // Iterative DFS with a per-frame cursor, so a long chain cannot exhaust the stack.
    const stack: Array<{ id: string; i: number }> = [{ id: start, i: 0 }];
    seen[start] = true;
    while (stack.length) {
      const top = stack[stack.length - 1];
      if (top.i < adj[top.id].length) {
        const nxt = adj[top.id][top.i];
        top.i += 1;
        if (!seen[nxt]) {
          seen[nxt] = true;
          stack.push({ id: nxt, i: 0 });
        }
      } else {
        order.push(top.id);
        stack.pop();
      }
    }
  };
  for (const n of g.nodes) if (!seen[n]) visit(n);

  const assigned: Record<string, boolean> = {};
  const groups: string[][] = [];
  const componentOf: Record<string, number> = {};
  for (let i = order.length - 1; i >= 0; i--) {
    const start = order[i];
    if (assigned[start]) continue;
    const group: string[] = [];
    const stack = [start];
    assigned[start] = true;
    while (stack.length) {
      const u = stack.pop() as string;
      group.push(u);
      for (const v of rev[u]) {
        if (!assigned[v]) {
          assigned[v] = true;
          stack.push(v);
        }
      }
    }
    group.sort((a, b) => g.nodes.indexOf(a) - g.nodes.indexOf(b));
    const gi = groups.length;
    for (const u of group) componentOf[u] = gi;
    groups.push(group);
  }

  const arcsOut: Record<number, Record<number, Array<{ u: string; v: string }>>> = {};
  for (const a of g.arcs) {
    const c1 = componentOf[a.u];
    const c2 = componentOf[a.v];
    if (c1 === undefined || c2 === undefined || c1 === c2) continue;
    arcsOut[c1] = arcsOut[c1] || {};
    arcsOut[c1][c2] = arcsOut[c1][c2] || [];
    arcsOut[c1][c2].push({ u: a.u, v: a.v });
  }
  const condensation = Object.keys(arcsOut)
    .map(Number)
    .sort((a, b) => a - b)
    .flatMap((from) =>
      Object.keys(arcsOut[from])
        .map(Number)
        .sort((a, b) => a - b)
        .map((to) => ({ from, to, arcs: arcsOut[from][to] }))
    );

  // The condensation must be acyclic — verified with its own Kahn pass, not assumed —
  // and that pass doubles as the source-first reading order for the printed chain.
  const compIn: Record<number, number> = {};
  for (let i = 0; i < groups.length; i++) compIn[i] = 0;
  for (const e of condensation) compIn[e.to] += 1;
  const done = new Set<number>();
  const seq: number[] = [];
  while (seq.length < groups.length) {
    const ready = Object.keys(compIn)
      .map(Number)
      .filter((i) => !done.has(i) && compIn[i] === 0);
    if (!ready.length) break;
    const pick = Math.min(...ready);
    done.add(pick);
    seq.push(pick);
    for (const e of condensation) {
      if (e.from !== pick) continue;
      compIn[e.to] -= 1;
    }
  }
  const acyclic = seq.length === groups.length;
  let finalGroups = groups;
  let finalComponentOf = componentOf;
  let finalCondensation = condensation;
  if (acyclic) {
    const rank: Record<number, number> = {};
    seq.forEach((old, i) => {
      rank[old] = i;
    });
    finalGroups = seq.map((old) => groups[old]);
    finalComponentOf = {};
    for (const n of g.nodes) finalComponentOf[n] = rank[componentOf[n]];
    finalCondensation = condensation
      .map((e) => ({ ...e, from: rank[e.from], to: rank[e.to] }))
      .sort((a, b) => a.from - b.from || a.to - b.to);
  }
  return {
    groups: finalGroups,
    componentOf: finalComponentOf,
    condensation: finalCondensation,
    acyclic,
    trivial: finalGroups.every((x) => x.length === 1),
    largest: finalGroups.reduce((m, x) => Math.max(m, x.length), 0),
  };
}

export interface TopoStep {
  picked: string;
  ready: string[];
  unlocked: string[];
}

export interface TopoReport {
  ok: boolean;
  order: string[];
  steps: TopoStep[];
  /** Vertices Kahn could never release — they hold a directed cycle between them. */
  stuck: string[];
  cycle: string[] | null;
}

/** Kahn's algorithm, always taking the first free vertex in node order. */
export function digraphTopo(g: Digraph): TopoReport {
  const indeg: Record<string, number> = {};
  for (const n of g.nodes) indeg[n] = 0;
  for (const a of g.arcs) {
    if (indeg[a.v] === undefined) continue;
    indeg[a.v] += 1; // a self-loop keeps its own vertex stuck forever, which is correct
  }
  const out: Record<string, string[]> = {};
  for (const n of g.nodes) out[n] = [];
  for (const a of g.arcs) {
    if (out[a.u] && a.u !== a.v) out[a.u].push(a.v);
  }
  const steps: TopoStep[] = [];
  const order: string[] = [];
  const removed = new Set<string>();
  for (;;) {
    const ready = g.nodes.filter((n) => !removed.has(n) && indeg[n] === 0);
    if (!ready.length) break;
    const picked = ready[0];
    removed.add(picked);
    order.push(picked);
    const unlocked: string[] = [];
    for (const v of out[picked]) {
      indeg[v] -= 1;
      if (indeg[v] === 0 && !removed.has(v)) unlocked.push(v);
    }
    steps.push({ picked, ready, unlocked });
  }
  const stuck = g.nodes.filter((n) => !removed.has(n));
  let cycle: string[] | null = null;
  if (stuck.length) {
    // A forward walk can dead-end in a sink, so this is a depth-first search with an
    // on-stack set: the first arc that hits a corner already on the stack closes a cycle.
    const inStuck = new Set(stuck);
    const state: Record<string, number> = {};
    const stack: string[] = [];
    const dfs = (u: string): string[] | null => {
      state[u] = 1;
      stack.push(u);
      for (const v of out[u]) {
        if (!inStuck.has(v)) continue;
        if (state[v] === 1) return [...stack.slice(stack.indexOf(v)), v];
        if (!state[v]) {
          const hit = dfs(v);
          if (hit) return hit;
        }
      }
      stack.pop();
      state[u] = 2;
      return null;
    };
    for (const v of stuck) {
      if (state[v]) continue;
      const hit = dfs(v);
      if (hit) {
        cycle = hit;
        break;
      }
    }
    // The search skips arcs that stay on one corner, so a lone self-loop is the only
    // cycle it cannot report — and it is still the witness the stall needs.
    if (!cycle) {
      const loop = g.arcs.find((a) => a.u === a.v && inStuck.has(a.u));
      if (loop) cycle = [loop.u, loop.u];
    }
  }
  return { ok: stuck.length === 0, order, steps, stuck, cycle };
}

export interface DigraphEulerReport {
  offenders: Array<{ id: string; inn: number; out: number }>;
  connectedOnArcs: boolean;
  ok: boolean;
  note: string;
}

/** Ticket 3's theorem: a digraph has an Eulerian circuit iff every vertex is
 *  balanced and all arc-carrying vertices sit in one weak component. */
export function digraphEuler(g: Digraph): DigraphEulerReport {
  const deg = digraphDegrees(g);
  const offenders = deg.rows
    .filter((r) => r.inn !== r.out)
    .map((r) => ({ id: r.id, inn: r.inn, out: r.out }));
  const live = deg.rows.filter((r) => r.total > 0).map((r) => r.id);
  const und: Record<string, string[]> = {};
  for (const n of g.nodes) und[n] = [];
  for (const a of g.arcs) {
    if (a.u === a.v) continue;
    und[a.u].push(a.v);
    und[a.v].push(a.u);
  }
  let connectedOnArcs = true;
  if (live.length > 1) {
    const seen = new Set<string>([live[0]]);
    const queue = [live[0]];
    for (let head = 0; head < queue.length; head++) {
      for (const v of und[queue[head]]) {
        if (!seen.has(v)) {
          seen.add(v);
          queue.push(v);
        }
      }
    }
    connectedOnArcs = live.every((n) => seen.has(n));
  }
  const ok = offenders.length === 0 && connectedOnArcs;
  return {
    offenders,
    connectedOnArcs,
    ok,
    note: ok
      ? 'Every vertex has d⁻ = d⁺ and the arcs sit in one piece, so a directed Eulerian circuit exists here.'
      : offenders.length
        ? `Blocked by ${offenders.map((o) => `${o.id} (${o.inn} in / ${o.out} out)`).join(', ')} — an Euler circuit needs d⁻ = d⁺ at every corner.`
        : 'Balanced everywhere, but the arcs fall in separate pieces, so one circuit cannot cover them all.',
  };
}

/** Flip every arrowhead: d⁻ and d⁺ swap, the SCCs and closure shape survive, and the
 *  topological order reverses. The one-button way to see which readings are symmetric. */
export function digraphConverse(g: Digraph): Digraph {
  return { ...g, arcs: g.arcs.map((a) => ({ u: a.v, v: a.u })) };
}

export interface DigraphIncidenceReport {
  grid: number[][];
  arcNames: string[];
  loopArcs: number[];
  rowSums: number[];
  columnsSumZero: boolean;
}

/** Directed incidence: one column per ARC, −1 at its tail and +1 at its head. A self-loop
 *  writes −1 and +1 into the same row, so its column is all zeros — the fact students most
 *  often lose marks on when they copy the undirected 2-into-one-row rule across. */
export function digraphIncidence(g: Digraph): DigraphIncidenceReport {
  const grid: number[][] = g.nodes.map(() => g.arcs.map(() => 0));
  const rowOf = new Map(g.nodes.map((n, i) => [n, i] as const));
  const arcNames: string[] = [];
  const loopArcs: number[] = [];
  g.arcs.forEach((a, j) => {
    const iu = rowOf.get(a.u);
    const iv = rowOf.get(a.v);
    arcNames.push(iu === undefined || iv === undefined ? `${a.u}→${a.v}?` : `${a.u}→${a.v}`);
    if (iu === undefined || iv === undefined) return;
    if (iu === iv) loopArcs.push(j);
    grid[iu][j] -= 1;
    grid[iv][j] += 1;
  });
  const rowSums = grid.map((row) => row.reduce((s, x) => s + x, 0));
  const columnsSumZero = grid.length
    ? grid[0].every((_, j) => grid.reduce((s, row) => s + row[j], 0) === 0)
    : true;
  return { grid, arcNames, loopArcs, rowSums, columnsSumZero };
}

export type DigraphPresetId = 'fig11' | 'reach4' | 'prereq' | 'cycle3' | 'tournament4' | 'split';

export interface DigraphPreset extends Digraph {
  name: string;
  ticketRef: string;
  note: string;
}

export const DIGRAPH_PRESETS: Record<DigraphPresetId, DigraphPreset> = {
  fig11: {
    name: 'Figure 1.1 — 5 corners, 9 arcs, one self-loop',
    ticketRef: 'Ticket 1 Q1 & Q2',
    nodes: ['v₁', 'v₂', 'v₃', 'v₄', 'v₅'],
    coords: {
      'v₁': { x: 70, y: 210 },
      'v₂': { x: 215, y: 110 },
      'v₃': { x: 215, y: 310 },
      'v₄': { x: 400, y: 210 },
      'v₅': { x: 565, y: 210 },
    },
    arcs: [
      { u: 'v₁', v: 'v₂' },
      { u: 'v₁', v: 'v₃' },
      { u: 'v₂', v: 'v₃' },
      { u: 'v₂', v: 'v₄' },
      { u: 'v₃', v: 'v₄' },
      { u: 'v₃', v: 'v₅' },
      { u: 'v₄', v: 'v₂' },
      { u: 'v₄', v: 'v₄' },
      { u: 'v₄', v: 'v₅' },
    ],
    note: 'The course digraph: v₁ is a source, v₅ a sink, and the self-loop at v₄ adds +1 to BOTH of its columns, which is why it reads (3, 3).',
  },
  reach4: {
    name: 'Ticket 1 Q2 — 4 corners, reachability by hand',
    ticketRef: 'Ticket 1 Q2',
    nodes: ['v₁', 'v₂', 'v₃', 'v₄'],
    coords: {
      'v₁': { x: 90, y: 210 },
      'v₂': { x: 265, y: 120 },
      'v₃': { x: 435, y: 120 },
      'v₄': { x: 435, y: 310 },
    },
    arcs: [
      { u: 'v₁', v: 'v₂' },
      { u: 'v₂', v: 'v₃' },
      { u: 'v₃', v: 'v₄' },
      { u: 'v₃', v: 'v₂' },
    ],
    note: 'R = A ∨ A² ∨ A³ here: v₁ reaches {v₂, v₃, v₄}, the two-cycle leaves v₂ and v₃ reaching {v₂, v₃, v₄}, and the sink v₄ reaches nobody.',
  },
  prereq: {
    name: 'Prerequisite schedule — a DAG to topologically sort',
    ticketRef: 'Ticket 1 Q1 & Ticket 5',
    nodes: ['M', 'D', 'A', 'T', 'C'],
    coords: {
      M: { x: 80, y: 210 },
      D: { x: 250, y: 110 },
      A: { x: 250, y: 310 },
      T: { x: 420, y: 110 },
      C: { x: 560, y: 310 },
    },
    arcs: [
      { u: 'M', v: 'D' },
      { u: 'M', v: 'A' },
      { u: 'D', v: 'A' },
      { u: 'D', v: 'T' },
      { u: 'A', v: 'C' },
      { u: 'T', v: 'C' },
    ],
    note: 'Courses as vertices, "must come first" as arrows. Kahn releases M, then D, then A and T, then C — that order IS the proof the schedule is feasible.',
  },
  cycle3: {
    name: 'Three-cycle — the strongly connected control',
    ticketRef: 'Ticket 1 Q1',
    nodes: ['v₁', 'v₂', 'v₃'],
    coords: {
      'v₁': { x: 120, y: 210 },
      'v₂': { x: 320, y: 100 },
      'v₃': { x: 320, y: 320 },
    },
    arcs: [
      { u: 'v₁', v: 'v₂' },
      { u: 'v₂', v: 'v₃' },
      { u: 'v₃', v: 'v₁' },
    ],
    note: 'Every corner is balanced at (1, 1), one SCC holds all three, no topological order exists, and reversing the arrows gives the same machine running backwards.',
  },
  tournament4: {
    name: 'Four-player tournament — one arrow per pair',
    ticketRef: 'Ticket 1 Q1',
    nodes: ['A', 'B', 'C', 'D'],
    coords: {
      A: { x: 80, y: 210 },
      B: { x: 245, y: 120 },
      C: { x: 400, y: 300 },
      D: { x: 560, y: 210 },
    },
    arcs: [
      { u: 'A', v: 'B' },
      { u: 'A', v: 'C' },
      { u: 'A', v: 'D' },
      { u: 'B', v: 'C' },
      { u: 'B', v: 'D' },
      { u: 'C', v: 'D' },
    ],
    note: 'A transitive tournament: strong connectivity fails for every pair yet unilateral holds throughout, so it is one directed chain with a lone source and a lone sink.',
  },
  split: {
    name: 'Two pieces + an idle corner — weak connectivity fails',
    ticketRef: 'Ticket 1 Q1',
    nodes: ['v₁', 'v₂', 'v₃', 'v₄', 'v₅'],
    coords: {
      'v₁': { x: 110, y: 140 },
      'v₂': { x: 270, y: 140 },
      'v₃': { x: 430, y: 250 },
      'v₄': { x: 570, y: 250 },
      'v₅': { x: 330, y: 340 },
    },
    arcs: [
      { u: 'v₁', v: 'v₂' },
      { u: 'v₂', v: 'v₁' },
      { u: 'v₃', v: 'v₄' },
    ],
    note: 'The mutual pair is one SCC and v₃ → v₄ is another, but no amount of arrow-erasing joins them — the control that keeps "weakly connected" from being a free claim.',
  },
};

// ============================================================================
// 3. 3D SPATIAL POLYHEDRA & COURSE GRAPH PRESETS (Three.js Spatial Lab)
// ============================================================================

export type SpatialGraphId =
  | 'q3'
  | 'tesseract'
  | 'octahedron'
  | 'k4'
  | 'dodecahedron'
  | 'icosahedron'
  | 'w5'
  | 'petersen'
  | 'k5'
  | 'k33'
  | 'decisionTree3d'
  | 'flowNet';

export interface SpatialVertex {
  id: string;
  label: string;
  pos3d: [number, number, number];
  pos2d: [number, number, number];
  pos4d?: [number, number, number, number]; // Only for 4-dimensional models (Q4)
  colorGroup: number; // Proper coloring index (0..4)
  cutSide?: 'S' | 'T'; // For Flow Network Min-Cut
}

export interface SpatialEdge {
  u: string;
  v: string;
  directed?: boolean;
  flow?: number;
  capacity?: number;
  inMinCut?: boolean;
}

export interface SpatialGraphModel {
  id: SpatialGraphId | 'custom';
  name: string;
  shortLabel: string;
  ticketRef: string;
  subtitle: string;
  planar: boolean;
  eulerFaces?: number;
  planarityProof?: string; // For non-planar models: the counting bound that fails
  /** Overrides the badge the lab computes from planar/eulerFaces (used by the sandbox graph). */
  badgeText?: string;
  badgeTone?: 'planar' | 'nonPlanar' | 'unknown';
  proj4d?: { k: number; scale: number }; // Perspective divisor + size for models whose vertices carry pos4d
  chromaticNumber: number;
  isFlowNetwork?: boolean;
  vertices: SpatialVertex[];
  edges: SpatialEdge[];
  faces?: string[][]; // Ordered polygon cycles for 3D polyhedral faces & dual G*
  dualName?: string; // Name of dual polyhedron G*
  dualEdges?: Array<[number, number]>; // Pairs of face indices sharing an edge
  hamiltonianCycle?: string[];
  hamiltonianPath?: string[]; // For non-Hamiltonian traceable graphs (e.g., Petersen)
  eulerianCircuit?: string[]; // Closed trail visiting every edge exactly once
  notes: string;
}

export function computeDualEdges(faces: string[][]): Array<[number, number]> {
  const edgeToFaces = new Map<string, number[]>();
  faces.forEach((face, fIdx) => {
    for (let i = 0; i < face.length; i++) {
      const a = face[i];
      const b = face[(i + 1) % face.length];
      const key = a < b ? `${a}::${b}` : `${b}::${a}`;
      const list = edgeToFaces.get(key) ?? [];
      list.push(fIdx);
      edgeToFaces.set(key, list);
    }
  });
  const pairSet = new Set<string>();
  const dualEdges: Array<[number, number]> = [];
  for (const list of edgeToFaces.values()) {
    if (list.length === 2) {
      const a = Math.min(list[0], list[1]);
      const b = Math.max(list[0], list[1]);
      const key = `${a}::${b}`;
      if (!pairSet.has(key)) {
        pairSet.add(key);
        dualEdges.push([a, b]);
      }
    }
  }
  return dualEdges;
}

export type Rot4Plane = 'x' | 'y' | 'z';

/** Turn a 4D point inside the plane spanned by the chosen axis and w (degrees). */
export function rotate4d(
  p: [number, number, number, number],
  plane: Rot4Plane,
  deg: number
): [number, number, number, number] {
  const th = (deg * Math.PI) / 180;
  const cos = Math.cos(th);
  const sin = Math.sin(th);
  const axis = plane === 'y' ? 1 : plane === 'z' ? 2 : 0;
  const a = p[axis];
  const w = p[3];
  const q: [number, number, number, number] = [p[0], p[1], p[2], p[3]];
  q[axis] = a * cos - w * sin;
  q[3] = a * sin + w * cos;
  return q;
}

/** Depth division that turns a 4D point into the 3D shadow the lab draws. */
export function project4d(
  p: [number, number, number, number],
  opts: { k: number; scale: number }
): [number, number, number] {
  const s = opts.scale / (1 - opts.k * p[3]);
  return [p[0] * s, p[1] * s, p[2] * s];
}

function buildDodecahedronModel(): SpatialGraphModel {
  const phi = (1 + Math.sqrt(5)) / 2;
  const inv = 1 / phi;
  const scale = 1.32;

  const rawCoords: Array<[number, number, number]> = [
    // 0..7: cube (±1, ±1, ±1)
    [1, 1, 1],
    [1, 1, -1],
    [1, -1, 1],
    [1, -1, -1],
    [-1, 1, 1],
    [-1, 1, -1],
    [-1, -1, 1],
    [-1, -1, -1],
    // 8..11: (0, ±1/φ, ±φ)
    [0, inv, phi],
    [0, inv, -phi],
    [0, -inv, phi],
    [0, -inv, -phi],
    // 12..15: (±1/φ, ±φ, 0)
    [inv, phi, 0],
    [inv, -phi, 0],
    [-inv, phi, 0],
    [-inv, -phi, 0],
    // 16..19: (±φ, 0, ±1/φ)
    [phi, 0, inv],
    [phi, 0, -inv],
    [-phi, 0, inv],
    [-phi, 0, -inv],
  ];

  const targetEdgeLen = 2 * inv;
  const adj: number[][] = Array.from({ length: 20 }, () => []);
  const edges: SpatialEdge[] = [];

  for (let i = 0; i < 20; i++) {
    for (let j = i + 1; j < 20; j++) {
      const dx = rawCoords[i][0] - rawCoords[j][0];
      const dy = rawCoords[i][1] - rawCoords[j][1];
      const dz = rawCoords[i][2] - rawCoords[j][2];
      const dist = Math.hypot(dx, dy, dz);
      if (Math.abs(dist - targetEdgeLen) < 0.05) {
        adj[i].push(j);
        adj[j].push(i);
        edges.push({ u: `v${i + 1}`, v: `v${j + 1}` });
      }
    }
  }

  // Compute exact 12 pentagonal faces using the 12 dual icosahedron face normals matching rawCoords
  const icoNormals: Array<[number, number, number]> = [
    [0, phi, 1],
    [0, phi, -1],
    [0, -phi, 1],
    [0, -phi, -1],
    [phi, 1, 0],
    [phi, -1, 0],
    [-phi, 1, 0],
    [-phi, -1, 0],
    [1, 0, phi],
    [-1, 0, phi],
    [1, 0, -phi],
    [-1, 0, -phi],
  ];

  const faces: string[][] = icoNormals.map((normal) => {
    const nLen = Math.hypot(normal[0], normal[1], normal[2]);
    const nx = normal[0] / nLen;
    const ny = normal[1] / nLen;
    const nz = normal[2] / nLen;

    // Pick 5 vertices with largest projection onto normal
    const scored = rawCoords
      .map((p, idx) => ({ idx, dot: p[0] * nx + p[1] * ny + p[2] * nz }))
      .sort((a, b) => b.dot - a.dot)
      .slice(0, 5);

    // Orthonormal tangent basis (tx, ty) perpendicular to normal
    const ref: [number, number, number] = Math.abs(ny) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let tx = ref[1] * nz - ref[2] * ny;
    let ty = ref[2] * nx - ref[0] * nz;
    let tz = ref[0] * ny - ref[1] * nx;
    const tLen = Math.hypot(tx, ty, tz);
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;
    const bx = ny * tz - nz * ty;
    const by = nz * tx - nx * tz;
    const bz = nx * ty - ny * tx;

    const ordered = scored
      .map((item) => {
        const p = rawCoords[item.idx];
        const u = p[0] * tx + p[1] * ty + p[2] * tz;
        const v = p[0] * bx + p[1] * by + p[2] * bz;
        return { idx: item.idx, angle: Math.atan2(v, u) };
      })
      .sort((a, b) => a.angle - b.angle);

    return ordered.map((o) => `v${o.idx + 1}`);
  });

  // Deterministic backtracking to find a valid 20-vertex Hamiltonian cycle
  const visited = new Array<boolean>(20).fill(false);
  const path: number[] = [0];
  visited[0] = true;
  let foundCycle: number[] = [];

  const dfsHam = (cur: number): boolean => {
    if (path.length === 20) {
      if (adj[cur].includes(0)) {
        foundCycle = [...path, 0];
        return true;
      }
      return false;
    }
    for (const nxt of adj[cur]) {
      if (!visited[nxt]) {
        visited[nxt] = true;
        path.push(nxt);
        if (dfsHam(nxt)) return true;
        path.pop();
        visited[nxt] = false;
      }
    }
    return false;
  };
  dfsHam(0);

  // Exact 3-coloring via deterministic backtracking (χ(Dodecahedron) = 3)
  const colorArr = new Array<number>(20).fill(-1);
  const dfsColor = (idx: number): boolean => {
    if (idx === 20) return true;
    for (let c = 0; c < 3; c++) {
      if (adj[idx].every((nb) => colorArr[nb] !== c)) {
        colorArr[idx] = c;
        if (dfsColor(idx + 1)) return true;
        colorArr[idx] = -1;
      }
    }
    return false;
  };
  dfsColor(0);

  // Stereographic projection from face normal through vertices {0, 8, 10, 2, 16}
  const fx = (2 + phi) / 5;
  const fz = (2 + 2 * phi + inv) / 5;
  const fnLen = Math.hypot(fx, fz);
  const nx = fx / fnLen;
  const nz = fz / fnLen;
  const vertices: SpatialVertex[] = rawCoords.map((p, i) => {
    const px = p[0] * scale;
    const py = p[1] * scale;
    const pz = p[2] * scale;
    const r = Math.hypot(p[0], p[1], p[2]);
    const ux = (p[0] * nz - p[2] * nx) / r;
    const vy = p[1] / r;
    const wn = (p[0] * nx + p[2] * nz) / r;
    const denom = Math.max(0.28, 1.05 - wn);
    const sx = (ux / denom) * 1.45;
    const sy = (vy / denom) * 1.45;
    return {
      id: `v${i + 1}`,
      label: `${i + 1}`,
      pos3d: [px, py, pz],
      pos2d: [sx, 0, -sy],
      colorGroup: colorArr[i],
    };
  });

  return {
    id: 'dodecahedron',
    name: 'Dodecahedron (Hamilton’s 1857 Icosian Puzzle)',
    shortLabel: 'Dodecahedron',
    ticketRef: 'Ticket 12 Q1 & Ticket 3 Q1',
    subtitle: '20 vertices, 30 edges, 12 pentagonal faces (v − e + r = 20 − 30 + 12 = 2)',
    planar: true,
    eulerFaces: 12,
    chromaticNumber: 3,
    vertices,
    edges,
    faces,
    dualName: 'Icosahedron (12V, 30E)',
    dualEdges: computeDualEdges(faces),
    hamiltonianCycle: foundCycle.map((i) => `v${i + 1}`),
    notes:
      '3-regular planar graph where Dirac’s test fails (d = 3 < 20/2 = 10), yet Hamilton’s Icosian Cycle visits all 20 cities once! Toggle "Dual G*" to reveal the inscribed 12-vertex Icosahedron.',
  };
}

function buildIcosahedronModel(): SpatialGraphModel {
  const phi = (1 + Math.sqrt(5)) / 2;
  const scale = 1.08;

  // Golden-rectangle construction: 12 vertices, every edge exactly length 2.
  const rawCoords: Array<[number, number, number]> = [
    [0, 1, phi],
    [0, 1, -phi],
    [0, -1, phi],
    [0, -1, -phi],
    [1, phi, 0],
    [1, -phi, 0],
    [-1, phi, 0],
    [-1, -phi, 0],
    [phi, 0, 1],
    [phi, 0, -1],
    [-phi, 0, 1],
    [-phi, 0, -1],
  ];

  const adj: number[][] = Array.from({ length: 12 }, () => []);
  const edges: SpatialEdge[] = [];
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      const dist = Math.hypot(
        rawCoords[i][0] - rawCoords[j][0],
        rawCoords[i][1] - rawCoords[j][1],
        rawCoords[i][2] - rawCoords[j][2]
      );
      if (Math.abs(dist - 2) < 0.05) {
        adj[i].push(j);
        adj[j].push(i);
        edges.push({ u: `v${i + 1}`, v: `v${j + 1}` });
      }
    }
  }

  // A triangle is a real facet only if all remaining vertices sit strictly on one side of its plane.
  const faces: string[][] = [];
  for (let i = 0; i < 12; i++) {
    for (const j of adj[i]) {
      if (j <= i) continue;
      for (const k of adj[i]) {
        if (k <= j || !adj[j].includes(k)) continue;
        const a = rawCoords[i];
        const b = rawCoords[j];
        const c = rawCoords[k];
        const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let nx = e1[1] * e2[2] - e1[2] * e2[1];
        let ny = e1[2] * e2[0] - e1[0] * e2[2];
        let nz = e1[0] * e2[1] - e1[1] * e2[0];
        let above = 0;
        let below = 0;
        for (let p = 0; p < 12; p++) {
          if (p === i || p === j || p === k) continue;
          const side =
            (rawCoords[p][0] - a[0]) * nx +
            (rawCoords[p][1] - a[1]) * ny +
            (rawCoords[p][2] - a[2]) * nz;
          if (side > 1e-9) above++;
          else if (side < -1e-9) below++;
        }
        if (above !== 0 && below !== 0) continue;

        // Winding: order counter-clockwise around the outward (away from origin) normal.
        const cx = (a[0] + b[0] + c[0]) / 3;
        const cy = (a[1] + b[1] + c[1]) / 3;
        const cz = (a[2] + b[2] + c[2]) / 3;
        if (nx * cx + ny * cy + nz * cz < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }
        const nLen = Math.hypot(nx, ny, nz);
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;
        const ref: [number, number, number] = Math.abs(ny) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        let tx = ref[1] * nz - ref[2] * ny;
        let ty = ref[2] * nx - ref[0] * nz;
        let tz = ref[0] * ny - ref[1] * nx;
        const tLen = Math.hypot(tx, ty, tz);
        tx /= tLen;
        ty /= tLen;
        tz /= tLen;
        const bxv = ny * tz - nz * ty;
        const byv = nz * tx - nx * tz;
        const bzv = nx * ty - ny * tx;
        const ordered = [i, j, k]
          .map((idx) => {
            const p = rawCoords[idx];
            const u = p[0] * tx + p[1] * ty + p[2] * tz;
            const v = p[0] * bxv + p[1] * byv + p[2] * bzv;
            return { idx, angle: Math.atan2(v, u) };
          })
          .sort((x, y) => x.angle - y.angle);
        faces.push(ordered.map((o) => `v${o.idx + 1}`));
      }
    }
  }

  // χ(Icosahedron) = 4: each vertex plus its five neighbours is an odd wheel W₆ = C₅ + hub.
  const colorArr = new Array<number>(12).fill(-1);
  const dfsColor = (idx: number): boolean => {
    if (idx === 12) return true;
    for (let c = 0; c < 4; c++) {
      if (adj[idx].every((nb) => colorArr[nb] !== c)) {
        colorArr[idx] = c;
        if (dfsColor(idx + 1)) return true;
        colorArr[idx] = -1;
      }
    }
    return false;
  };
  dfsColor(0);

  const visited = new Array<boolean>(12).fill(false);
  const path: number[] = [0];
  visited[0] = true;
  let foundCycle: number[] = [];
  const dfsHam = (cur: number): boolean => {
    if (path.length === 12) {
      if (adj[cur].includes(0)) {
        foundCycle = [...path, 0];
        return true;
      }
      return false;
    }
    for (const nxt of adj[cur]) {
      if (!visited[nxt]) {
        visited[nxt] = true;
        path.push(nxt);
        if (dfsHam(nxt)) return true;
        path.pop();
        visited[nxt] = false;
      }
    }
    return false;
  };
  dfsHam(0);

  // Stereographic unfolding from the first facet so it becomes the outer triangle.
  const first = faces[0].map((id) => rawCoords[Number(id.slice(1)) - 1]);
  let px = (first[0][0] + first[1][0] + first[2][0]) / 3;
  let py = (first[0][1] + first[1][1] + first[2][1]) / 3;
  let pz = (first[0][2] + first[1][2] + first[2][2]) / 3;
  const pLen = Math.hypot(px, py, pz);
  px /= pLen;
  py /= pLen;
  pz /= pLen;
  const pref: [number, number, number] = Math.abs(py) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let ax = pref[1] * pz - pref[2] * py;
  let ay = pref[2] * px - pref[0] * pz;
  let az = pref[0] * py - pref[1] * px;
  const aLen = Math.hypot(ax, ay, az);
  ax /= aLen;
  ay /= aLen;
  az /= aLen;
  const bx = py * az - pz * ay;
  const by = pz * ax - px * az;
  const bz = px * ay - py * ax;

  const vertices: SpatialVertex[] = rawCoords.map((p, i) => {
    const r = Math.hypot(p[0], p[1], p[2]);
    const u = (p[0] * ax + p[1] * ay + p[2] * az) / r;
    const v = (p[0] * bx + p[1] * by + p[2] * bz) / r;
    const wn = (p[0] * px + p[1] * py + p[2] * pz) / r;
    // No floor on the denominator: clamping it folds the outer triangle inward and creates edge crossings.
    const denom = 1.05 - wn;
    return {
      id: `v${i + 1}`,
      label: `${i + 1}`,
      pos3d: [p[0] * scale, p[1] * scale, p[2] * scale],
      pos2d: [(u / denom) * 1.35, 0, -(v / denom) * 1.35],
      colorGroup: colorArr[i],
    };
  });

  return {
    id: 'icosahedron',
    name: 'Icosahedron (Dual of the Dodecahedron)',
    shortLabel: 'Icosahedron',
    ticketRef: 'Ticket 3 Q1 & Ticket 12 Q1',
    subtitle: '12 vertices, 30 edges, 5-regular, 20 triangular faces (v − e + r = 12 − 30 + 20 = 2), χ = 4',
    planar: true,
    eulerFaces: 20,
    chromaticNumber: 4,
    vertices,
    edges,
    faces,
    dualName: 'Dodecahedron (20V, 30E)',
    dualEdges: computeDualEdges(faces),
    hamiltonianCycle: foundCycle.map((i) => `v${i + 1}`),
    notes:
      '5-regular and the densest Platonic graph: e = 3v − 6 = 30 meets the maximal-planar bound exactly, so all 20 faces are triangles. χ = 4 because every vertex sits inside an odd wheel (C₅ + hub). Toggle "Dual G*" to see the 20-vertex Dodecahedron inscribed in its 20 face centroids.',
  };
}

function buildPetersenModel(): SpatialGraphModel {
  const outerR3d = 2.1;
  const innerR3d = 1.12;
  const outerR2d = 2.2;
  const innerR2d = 1.08;
  const outerColors = [0, 1, 0, 1, 2];
  const innerColors = [1, 0, 2, 2, 1];

  const vertices: SpatialVertex[] = [];
  for (let k = 0; k < 5; k++) {
    const theta = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    vertices.push({
      id: `o${k + 1}`,
      label: `o${k + 1}`,
      pos3d: [cos * outerR3d, 0.72, sin * outerR3d],
      pos2d: [cos * outerR2d, 0, sin * outerR2d],
      colorGroup: outerColors[k],
    });
  }
  for (let k = 0; k < 5; k++) {
    const theta = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    vertices.push({
      id: `i${k + 1}`,
      label: `i${k + 1}`,
      pos3d: [cos * innerR3d, -0.82, sin * innerR3d],
      pos2d: [cos * innerR2d, 0, sin * innerR2d],
      colorGroup: innerColors[k],
    });
  }

  const edges: SpatialEdge[] = [];
  for (let k = 0; k < 5; k++) {
    // Outer 5-cycle
    edges.push({ u: `o${k + 1}`, v: `o${((k + 1) % 5) + 1}` });
    // Spokes
    edges.push({ u: `o${k + 1}`, v: `i${k + 1}` });
    // Inner pentagram {5/2}
    edges.push({ u: `i${k + 1}`, v: `i${((k + 2) % 5) + 1}` });
  }

  return {
    id: 'petersen',
    name: 'Petersen Graph (Non-Planar & Non-Hamiltonian)',
    shortLabel: 'Petersen Graph',
    ticketRef: 'Ticket 3 Q1 & Ticket 12 Q1',
    subtitle: '10 vertices, 15 edges, 3-regular, girth = 5, χ = 3, rad = diam = 2',
    planar: false,
    planarityProof: 'e = 15 > (5/3)(v − 2) = 13⅓ (girth 5)',
    chromaticNumber: 3,
    vertices,
    edges,
    hamiltonianPath: ['o1', 'o2', 'o3', 'o4', 'o5', 'i5', 'i3', 'i1', 'i4', 'i2'],
    notes:
      'Course lecture classic! Its girth is 5, so the applicable bound is e ≤ (5/3)(v − 2) = 13⅓, and 15 > 13⅓ forces non-planarity (it also contains a K₃,₃ subdivision). Also a famous counterexample: has a 9-edge Hamiltonian Path visiting all 10 vertices, but ZERO closed Hamiltonian cycles!',
  };
}

function buildDecisionTree3DModel(): SpatialGraphModel {
  const vertices: SpatialVertex[] = [];
  const edges: SpatialEdge[] = [];

  // Level 0: Root (1)
  vertices.push({
    id: 'n1',
    label: 'root',
    pos3d: [0, 1.85, 0],
    pos2d: [0, 0, -1.95],
    colorGroup: 0,
  });

  // Level 1: 2 children (n2, n3)
  const lvl1Angles = [0, Math.PI];
  lvl1Angles.forEach((ang, idx) => {
    const id = `n${idx + 2}`;
    vertices.push({
      id,
      label: idx === 0 ? 'L' : 'R',
      pos3d: [Math.cos(ang) * 1.15, 0.78, Math.sin(ang) * 0.65],
      pos2d: [idx === 0 ? -1.45 : 1.45, 0, -0.65],
      colorGroup: 1,
    });
    edges.push({ u: 'n1', v: id });
  });

  // Level 2: 4 nodes (n4..n7)
  const lvl2X2d = [-2.15, -0.75, 0.75, 2.15];
  for (let i = 0; i < 4; i++) {
    const id = `n${i + 4}`;
    const parentId = `n${Math.floor(i / 2) + 2}`;
    const theta = -Math.PI / 4 + (i * Math.PI) / 2;
    vertices.push({
      id,
      label: ['LL', 'LR', 'RL', 'RR'][i],
      pos3d: [Math.cos(theta) * 1.85, -0.32, Math.sin(theta) * 1.35],
      pos2d: [lvl2X2d[i], 0, 0.65],
      colorGroup: 0,
    });
    edges.push({ u: parentId, v: id });
  }

  // Level 3: 8 leaves (n8..n15)
  const lvl3X2d = [-2.55, -1.82, -1.09, -0.36, 0.36, 1.09, 1.82, 2.55];
  for (let i = 0; i < 8; i++) {
    const id = `n${i + 8}`;
    const parentId = `n${Math.floor(i / 2) + 4}`;
    const theta = -Math.PI / 4 - Math.PI / 8 + (i * Math.PI) / 4;
    vertices.push({
      id,
      label: `L${i + 1}`,
      pos3d: [Math.cos(theta) * 2.55, -1.42, Math.sin(theta) * 2.05],
      pos2d: [lvl3X2d[i], 0, 1.95],
      colorGroup: 1,
    });
    edges.push({ u: parentId, v: id });
  }

  return {
    id: 'decisionTree3d',
    name: '3D Full Binary Decision Tree (Height h = 3)',
    shortLabel: 'Binary Tree 3D',
    ticketRef: 'Ticket 7 Q1 (Trees & Decision Bounds)',
    subtitle: '15 vertices, 14 edges (|E| = |V| − 1), 8 leaves (2³), bipartite χ = 2, r = 1',
    planar: true,
    eulerFaces: 1,
    chromaticNumber: 2,
    vertices,
    edges,
    notes:
      'Every tree is acyclic, planar (r = 1 exterior face: 15 − 14 + 1 = 2), and 2-colorable by alternating depth parity! Click "root" to see exact BFS depth levels 0, 1, 2, 3, or flatten to 2D for a classic sorting decision tree.',
  };
}

const Q3_FACES: string[][] = [
  ['A', 'B', 'C', 'D'], // Front (+z)
  ['a', 'd', 'c', 'b'], // Back (-z)
  ['A', 'a', 'b', 'B'], // Top (+y)
  ['D', 'C', 'c', 'd'], // Bottom (-y)
  ['B', 'b', 'c', 'C'], // Right (+x)
  ['A', 'D', 'd', 'a'], // Left (-x)
];

const OCT_FACES: string[][] = [
  ['T', 'N', 'E'],
  ['T', 'E', 'S'],
  ['T', 'S', 'W'],
  ['T', 'W', 'N'],
  ['B', 'E', 'N'],
  ['B', 'S', 'E'],
  ['B', 'W', 'S'],
  ['B', 'N', 'W'],
];

const K4_FACES: string[][] = [
  ['a', 'b', 'c'],
  ['a', 'c', 'd'],
  ['a', 'd', 'b'],
  ['b', 'd', 'c'],
];

const W5_FACES: string[][] = [
  ['h', 'v1', 'v2'],
  ['h', 'v2', 'v3'],
  ['h', 'v3', 'v4'],
  ['h', 'v4', 'v5'],
  ['h', 'v5', 'v1'],
  ['v1', 'v5', 'v4', 'v3', 'v2'],
];

export const SPATIAL_GRAPH_MODELS: Record<SpatialGraphId, SpatialGraphModel> = {
  q3: {
    id: 'q3',
    name: '3-Hypercube Q₃ (Cube Graph)',
    shortLabel: 'Cube Q₃',
    ticketRef: 'Ticket 4 Q1 & Ticket 12 Q1 (Fig 12.1)',
    subtitle: '8 vertices, 12 edges, 3-regular, bipartite (χ = 2), rad = diam = 3',
    planar: true,
    eulerFaces: 6,
    chromaticNumber: 2,
    vertices: [
      { id: 'A', label: 'A (000)', pos3d: [-1.45, 1.45, 1.45], pos2d: [-2.1, 0, -1.7], colorGroup: 0 },
      { id: 'B', label: 'B (001)', pos3d: [1.45, 1.45, 1.45], pos2d: [2.1, 0, -1.7], colorGroup: 1 },
      { id: 'C', label: 'C (011)', pos3d: [1.45, -1.45, 1.45], pos2d: [2.1, 0, 1.7], colorGroup: 0 },
      { id: 'D', label: 'D (010)', pos3d: [-1.45, -1.45, 1.45], pos2d: [-2.1, 0, 1.7], colorGroup: 1 },
      { id: 'a', label: 'a (100)', pos3d: [-1.45, 1.45, -1.45], pos2d: [-1.0, 0, -0.82], colorGroup: 1 },
      { id: 'b', label: 'b (101)', pos3d: [1.45, 1.45, -1.45], pos2d: [1.0, 0, -0.82], colorGroup: 0 },
      { id: 'c', label: 'c (111)', pos3d: [1.45, -1.45, -1.45], pos2d: [1.0, 0, 0.82], colorGroup: 1 },
      { id: 'd', label: 'd (110)', pos3d: [-1.45, -1.45, -1.45], pos2d: [-1.0, 0, 0.82], colorGroup: 0 },
    ],
    edges: [
      { u: 'A', v: 'B' },
      { u: 'B', v: 'C' },
      { u: 'C', v: 'D' },
      { u: 'D', v: 'A' },
      { u: 'a', v: 'b' },
      { u: 'b', v: 'c' },
      { u: 'c', v: 'd' },
      { u: 'd', v: 'a' },
      { u: 'A', v: 'a' },
      { u: 'B', v: 'b' },
      { u: 'C', v: 'c' },
      { u: 'D', v: 'd' },
    ],
    faces: Q3_FACES,
    dualName: 'Octahedron (6V, 12E)',
    dualEdges: computeDualEdges(Q3_FACES),
    hamiltonianCycle: ['A', 'B', 'C', 'c', 'b', 'a', 'd', 'D', 'A'],
    notes:
      'Matches Figure 12.1 right! Toggle "Polyhedron Faces" and "Dual G*" to see the inscribed 6-vertex Octahedron connecting all 6 face centroids (v=8, e=12, r=6).',
  },
  tesseract: {
    id: 'tesseract',
    name: '4-Hypercube Q₄ (Tesseract Graph)',
    shortLabel: 'Tesseract Q₄',
    ticketRef: 'Ticket 4 Q1 & Ticket 12 Q1 (Q₃ one dimension up)',
    subtitle:
      '16 vertices, 32 edges, 4-regular, bipartite (χ = 2), Hamiltonian + Eulerian, non-planar',
    planar: false,
    planarityProof: 'e = 32 > 2v − 4 = 28',
    proj4d: { k: 0.35, scale: 0.835 },
    chromaticNumber: 2,
    vertices: [
      { id: '0000', label: '0000', pos4d: [-1, -1, -1, -1], pos3d: [-0.619, -0.619, -0.619], pos2d: [-0.17, 0, -1.612], colorGroup: 0 },
      { id: '0001', label: '0001', pos4d: [-1, -1, -1, 1], pos3d: [-1.285, -1.285, -1.285], pos2d: [-2.73, 0, -2.21], colorGroup: 1 },
      { id: '0010', label: '0010', pos4d: [-1, -1, 1, -1], pos3d: [-0.619, -0.619, 0.619], pos2d: [1.612, 0, 0.17], colorGroup: 1 },
      { id: '0011', label: '0011', pos4d: [-1, -1, 1, 1], pos3d: [-1.285, -1.285, 1.285], pos2d: [2.73, 0, -2.21], colorGroup: 0 },
      { id: '0100', label: '0100', pos4d: [-1, 1, -1, -1], pos3d: [-0.619, 0.619, -0.619], pos2d: [-1.612, 0, -0.17], colorGroup: 1 },
      { id: '0101', label: '0101', pos4d: [-1, 1, -1, 1], pos3d: [-1.285, 1.285, -1.285], pos2d: [-2.73, 0, 2.21], colorGroup: 0 },
      { id: '0110', label: '0110', pos4d: [-1, 1, 1, -1], pos3d: [-0.619, 0.619, 0.619], pos2d: [0.17, 0, 1.612], colorGroup: 0 },
      { id: '0111', label: '0111', pos4d: [-1, 1, 1, 1], pos3d: [-1.285, 1.285, 1.285], pos2d: [2.73, 0, 2.21], colorGroup: 1 },
      { id: '1000', label: '1000', pos4d: [1, -1, -1, -1], pos3d: [0.619, -0.619, -0.619], pos2d: [-0.076, 0, -0.772], colorGroup: 1 },
      { id: '1001', label: '1001', pos4d: [1, -1, -1, 1], pos3d: [1.285, -1.285, -1.285], pos2d: [-1.3, 0, -1.066], colorGroup: 0 },
      { id: '1010', label: '1010', pos4d: [1, -1, 1, -1], pos3d: [0.619, -0.619, 0.619], pos2d: [0.772, 0, 0.076], colorGroup: 0 },
      { id: '1011', label: '1011', pos4d: [1, -1, 1, 1], pos3d: [1.285, -1.285, 1.285], pos2d: [1.3, 0, -1.066], colorGroup: 1 },
      { id: '1100', label: '1100', pos4d: [1, 1, -1, -1], pos3d: [0.619, 0.619, -0.619], pos2d: [-0.772, 0, -0.076], colorGroup: 0 },
      { id: '1101', label: '1101', pos4d: [1, 1, -1, 1], pos3d: [1.285, 1.285, -1.285], pos2d: [-1.3, 0, 1.066], colorGroup: 1 },
      { id: '1110', label: '1110', pos4d: [1, 1, 1, -1], pos3d: [0.619, 0.619, 0.619], pos2d: [0.076, 0, 0.772], colorGroup: 1 },
      { id: '1111', label: '1111', pos4d: [1, 1, 1, 1], pos3d: [1.285, 1.285, 1.285], pos2d: [1.3, 0, 1.066], colorGroup: 0 },
    ],
    edges: [
      { u: '0000', v: '1000' },
      { u: '0000', v: '0100' },
      { u: '0000', v: '0010' },
      { u: '0000', v: '0001' },
      { u: '0001', v: '1001' },
      { u: '0001', v: '0101' },
      { u: '0001', v: '0011' },
      { u: '0010', v: '1010' },
      { u: '0010', v: '0110' },
      { u: '0010', v: '0011' },
      { u: '0011', v: '1011' },
      { u: '0011', v: '0111' },
      { u: '0100', v: '1100' },
      { u: '0100', v: '0110' },
      { u: '0100', v: '0101' },
      { u: '0101', v: '1101' },
      { u: '0101', v: '0111' },
      { u: '0110', v: '1110' },
      { u: '0110', v: '0111' },
      { u: '0111', v: '1111' },
      { u: '1000', v: '1100' },
      { u: '1000', v: '1010' },
      { u: '1000', v: '1001' },
      { u: '1001', v: '1101' },
      { u: '1001', v: '1011' },
      { u: '1010', v: '1110' },
      { u: '1010', v: '1011' },
      { u: '1011', v: '1111' },
      { u: '1100', v: '1110' },
      { u: '1100', v: '1101' },
      { u: '1101', v: '1111' },
      { u: '1110', v: '1111' },
    ],
    hamiltonianCycle: [
      '0000', '0001', '0011', '0010', '0110', '0100', '0101', '0111', '1111', '1011', '1001', '1101',
      '1100', '1110', '1010', '1000', '0000',
    ],
    eulerianCircuit: [
      '0000', '0001', '0011', '0010', '0000', '0100', '0101', '0111', '0110', '0100', '1100', '1101',
      '1111', '1110', '1100', '1000', '1001', '1101', '0101', '0001', '1001', '1011', '1111', '0111',
      '0011', '1011', '1010', '1110', '0110', '0010', '1010', '1000', '0000',
    ],
    notes:
      'Q₄ is the cube drawn inside a cube: the eight strings ending in 1 (w = +1) form the outer cube, the eight ending in 0 (w = −1) the inner one, and the last eight edges join matching corners. Two vertices are adjacent exactly when their four-bit strings differ in one place, so |V| = 2⁴ = 16, |E| = 4·2³ = 32 and d(v) = 4 everywhere. Drag the “4D rotation” slider: at 0° you see a cube inside a cube, and by 90° the very same 4D object pulls apart into two side-by-side cubes — both pictures are shadows of one tesseract. Bipartite (odd vs even bit count, χ = 2), Hamiltonian and Eulerian, yet not planar because 32 > 2·16 − 4 = 28. Its 24 square faces bound 8 cubic cells, so v − e + f − c = 16 − 32 + 24 − 8 = 0: the Euler characteristic of a 3-sphere, not of an ordinary sphere — which is why no “Faces / Dual G*” overlay is offered here.',
  },
  octahedron: {
    id: 'octahedron',
    name: 'Octahedron (Eulerian & Hamiltonian, Dual of Q₃)',
    shortLabel: 'Octahedron',
    ticketRef: 'Ticket 3 Q1 (Eulerian & Dual Polyhedra)',
    subtitle: '6 vertices, 12 edges, 4-regular (all even d=4), 8 faces, χ = 3',
    planar: true,
    eulerFaces: 8,
    chromaticNumber: 3,
    vertices: [
      { id: 'T', label: 'T (Top)', pos3d: [0, 2.05, 0], pos2d: [0, 0, -2.2], colorGroup: 0 },
      { id: 'B', label: 'B (Bot)', pos3d: [0, -2.05, 0], pos2d: [0, 0, 0.72], colorGroup: 0 },
      { id: 'N', label: 'N', pos3d: [0, 0, -2.05], pos2d: [-1.92, 0, 1.1], colorGroup: 1 },
      { id: 'S', label: 'S', pos3d: [0, 0, 2.05], pos2d: [0.64, 0, -0.35], colorGroup: 1 },
      { id: 'E', label: 'E', pos3d: [2.05, 0, 0], pos2d: [1.92, 0, 1.1], colorGroup: 2 },
      { id: 'W', label: 'W', pos3d: [-2.05, 0, 0], pos2d: [-0.64, 0, -0.35], colorGroup: 2 },
    ],
    edges: [
      { u: 'T', v: 'N' },
      { u: 'T', v: 'E' },
      { u: 'T', v: 'S' },
      { u: 'T', v: 'W' },
      { u: 'B', v: 'N' },
      { u: 'B', v: 'E' },
      { u: 'B', v: 'S' },
      { u: 'B', v: 'W' },
      { u: 'N', v: 'E' },
      { u: 'E', v: 'S' },
      { u: 'S', v: 'W' },
      { u: 'W', v: 'N' },
    ],
    faces: OCT_FACES,
    dualName: 'Cube Q₃ (8V, 12E)',
    dualEdges: computeDualEdges(OCT_FACES),
    hamiltonianCycle: ['T', 'N', 'E', 'B', 'S', 'W', 'T'],
    eulerianCircuit: ['T', 'N', 'E', 'T', 'S', 'E', 'B', 'S', 'W', 'B', 'N', 'W', 'T'],
    notes:
      'Every vertex has even degree d(v) = 4, making the Octahedron BOTH Eulerian (12-edge closed trail!) AND Hamiltonian (6-vertex cycle)! Toggle "Dual G*" to see Cube Q₃ inscribed inside its 8 triangular faces.',
  },
  k4: {
    id: 'k4',
    name: 'Tetrahedron K₄ (Self-Dual Planar & 4-Coloring)',
    shortLabel: 'Tetrahedron K₄',
    ticketRef: 'Ticket 3 Q1 (Fig S3.1)',
    subtitle: '4 vertices, 6 edges, 4 faces (r = 6 − 4 + 2 = 4), χ(K₄) = 4',
    planar: true,
    eulerFaces: 4,
    chromaticNumber: 4,
    vertices: [
      { id: 'a', label: 'a', pos3d: [0, 1.75, -1.1], pos2d: [0, 0, -1.95], colorGroup: 0 },
      { id: 'b', label: 'b', pos3d: [-1.75, -1.0, 1.05], pos2d: [-2.05, 0, 1.55], colorGroup: 1 },
      { id: 'c', label: 'c', pos3d: [1.75, -1.0, 1.05], pos2d: [2.05, 0, 1.55], colorGroup: 2 },
      { id: 'd', label: 'd', pos3d: [0, 0.45, 0.45], pos2d: [0, 0, 0.42], colorGroup: 3 },
    ],
    edges: [
      { u: 'a', v: 'b' },
      { u: 'a', v: 'c' },
      { u: 'a', v: 'd' },
      { u: 'b', v: 'c' },
      { u: 'b', v: 'd' },
      { u: 'c', v: 'd' },
    ],
    faces: K4_FACES,
    dualName: 'Self-Dual K₄ (4V, 6E)',
    dualEdges: computeDualEdges(K4_FACES),
    hamiltonianCycle: ['a', 'b', 'c', 'd', 'a'],
    notes:
      'Morph K₄ from 3D tetrahedron into 2D planar Figure S3.1 — zero crossings and r = 4 triangular faces. Toggle "Dual G*" to see K₄ is SELF-DUAL (its face centroids form an inverted tetrahedron)!',
  },
  dodecahedron: buildDodecahedronModel(),
  icosahedron: buildIcosahedronModel(),
  w5: {
    id: 'w5',
    name: 'Wheel Pyramid W₅ (Self-Dual & χ = 4 Example)',
    shortLabel: 'Wheel W₅',
    ticketRef: 'Ticket 3 Q1 (Fig 3.1)',
    subtitle: '6 vertices (5 rim + 1 hub), 10 edges, 6 faces (r = 10 − 6 + 2 = 6), χ(W₅) = 4',
    planar: true,
    eulerFaces: 6,
    chromaticNumber: 4,
    vertices: [
      { id: 'h', label: 'h (hub)', pos3d: [0, 1.75, 0], pos2d: [0, 0, 0], colorGroup: 3 },
      { id: 'v1', label: 'v₁', pos3d: [0, -0.75, -2.0], pos2d: [0, 0, -2.05], colorGroup: 0 },
      { id: 'v2', label: 'v₂', pos3d: [1.9, -0.75, -0.62], pos2d: [1.95, 0, -0.63], colorGroup: 1 },
      { id: 'v3', label: 'v₃', pos3d: [1.18, -0.75, 1.62], pos2d: [1.21, 0, 1.66], colorGroup: 0 },
      { id: 'v4', label: 'v₄', pos3d: [-1.18, -0.75, 1.62], pos2d: [-1.21, 0, 1.66], colorGroup: 1 },
      { id: 'v5', label: 'v₅', pos3d: [-1.9, -0.75, -0.62], pos2d: [-1.95, 0, -0.63], colorGroup: 2 },
    ],
    edges: [
      { u: 'v1', v: 'v2' },
      { u: 'v2', v: 'v3' },
      { u: 'v3', v: 'v4' },
      { u: 'v4', v: 'v5' },
      { u: 'v5', v: 'v1' },
      { u: 'h', v: 'v1' },
      { u: 'h', v: 'v2' },
      { u: 'h', v: 'v3' },
      { u: 'h', v: 'v4' },
      { u: 'h', v: 'v5' },
    ],
    faces: W5_FACES,
    dualName: 'Self-Dual W₅ (6V, 10E)',
    dualEdges: computeDualEdges(W5_FACES),
    hamiltonianCycle: ['h', 'v1', 'v2', 'v3', 'v4', 'v5', 'h'],
    notes:
      'The odd outer 5-cycle C₅ forces 3 rim colors, and the apex hub h connects to all 5 rim vertices, forcing a 4th color (χ(W₅) = 4). Every wheel W_n is also self-dual!',
  },
  petersen: buildPetersenModel(),
  k5: {
    id: 'k5',
    name: 'Non-Planar K₅ (Kuratowski Obstruction #1)',
    shortLabel: 'Non-Planar K₅',
    ticketRef: 'Ticket 3 Q1 (Kuratowski)',
    subtitle: '5 vertices, 10 edges > 3v − 6 = 9 — Eulerian (d = 4), crossing-free in 3D only!',
    planar: false,
    planarityProof: 'e = 10 > 3v − 6 = 9',
    chromaticNumber: 5,
    vertices: [
      { id: 'v1', label: 'v₁', pos3d: [0, 1.9, 0], pos2d: [0, 0, -2.0], colorGroup: 0 },
      { id: 'v2', label: 'v₂', pos3d: [1.85, 0.2, 0.4], pos2d: [1.9, 0, -0.62], colorGroup: 1 },
      { id: 'v3', label: 'v₃', pos3d: [0.8, -1.5, 1.45], pos2d: [1.18, 0, 1.62], colorGroup: 2 },
      { id: 'v4', label: 'v₄', pos3d: [-1.5, -1.35, 0.7], pos2d: [-1.18, 0, 1.62], colorGroup: 3 },
      { id: 'v5', label: 'v₅', pos3d: [-1.2, 0.45, -1.55], pos2d: [-1.9, 0, -0.62], colorGroup: 4 },
    ],
    edges: [
      { u: 'v1', v: 'v2' },
      { u: 'v1', v: 'v3' },
      { u: 'v1', v: 'v4' },
      { u: 'v1', v: 'v5' },
      { u: 'v2', v: 'v3' },
      { u: 'v2', v: 'v4' },
      { u: 'v2', v: 'v5' },
      { u: 'v3', v: 'v4' },
      { u: 'v3', v: 'v5' },
      { u: 'v4', v: 'v5' },
    ],
    hamiltonianCycle: ['v1', 'v2', 'v3', 'v4', 'v5', 'v1'],
    eulerianCircuit: ['v1', 'v2', 'v3', 'v4', 'v5', 'v1', 'v3', 'v5', 'v2', 'v4', 'v1'],
    notes:
      'Every finite graph embeds without crossings in ℝ³! Drag the Planar Projection slider toward 2D to watch interior star chords unavoidably collide (e = 10 > 3(5) − 6 = 9). Also Eulerian (every d(v) = 4)!',
  },
  k33: {
    id: 'k33',
    name: 'Non-Planar K₃,₃ (Three Houses & Three Utilities)',
    shortLabel: 'Non-Planar K₃,₃',
    ticketRef: 'Ticket 3 Q1 (Fig S3.1)',
    subtitle: '6 vertices, 9 edges > 2v − 4 = 8 (triangle-free) — bipartite χ = 2, non-planar!',
    planar: false,
    planarityProof: 'e = 9 > 2v − 4 = 8',
    chromaticNumber: 2,
    vertices: [
      { id: 'H1', label: 'H₁', pos3d: [-1.9, 1.25, 0.7], pos2d: [-1.9, 0, -1.3], colorGroup: 0 },
      { id: 'H2', label: 'H₂', pos3d: [0, 1.55, -0.95], pos2d: [0, 0, -1.3], colorGroup: 0 },
      { id: 'H3', label: 'H₃', pos3d: [1.9, 1.25, 0.7], pos2d: [1.9, 0, -1.3], colorGroup: 0 },
      { id: 'W', label: 'W', pos3d: [-1.9, -1.25, -0.7], pos2d: [-1.9, 0, 1.3], colorGroup: 1 },
      { id: 'G', label: 'G', pos3d: [0, -1.55, 0.95], pos2d: [0, 0, 1.3], colorGroup: 1 },
      { id: 'E', label: 'E', pos3d: [1.9, -1.25, -0.7], pos2d: [1.9, 0, 1.3], colorGroup: 1 },
    ],
    edges: [
      { u: 'H1', v: 'W' },
      { u: 'H1', v: 'G' },
      { u: 'H1', v: 'E' },
      { u: 'H2', v: 'W' },
      { u: 'H2', v: 'G' },
      { u: 'H2', v: 'E' },
      { u: 'H3', v: 'W' },
      { u: 'H3', v: 'G' },
      { u: 'H3', v: 'E' },
    ],
    hamiltonianCycle: ['H1', 'W', 'H2', 'G', 'H3', 'E', 'H1'],
    notes:
      'In 3D space the 9 utility pipes pass cleanly over and under one another. Flattening to 2D makes crossings mathematically unavoidable because e = 9 > 2(6) − 4 = 8.',
  },
  decisionTree3d: buildDecisionTree3DModel(),
  flowNet: {
    id: 'flowNet',
    name: '3D Max-Flow / Min-Cut Network (|f| = 19)',
    shortLabel: 'Flow Network',
    ticketRef: 'Ticket 2 Q1 (Fig 2.1)',
    subtitle: 'Animated flow pipes from source s to sink t with Min-Cut plane separating {s, b} from {a, c, d, t}',
    planar: true,
    chromaticNumber: 3,
    isFlowNetwork: true,
    vertices: [
      { id: 's', label: 's (src)', pos3d: [-2.8, 0.15, 0], pos2d: [-2.8, 0, 0], colorGroup: 0, cutSide: 'S' },
      { id: 'a', label: 'a', pos3d: [-0.8, 1.35, -0.7], pos2d: [-0.8, 0, -1.35], colorGroup: 1, cutSide: 'T' },
      { id: 'b', label: 'b', pos3d: [-0.8, -1.2, 0.8], pos2d: [-0.8, 0, 1.35], colorGroup: 2, cutSide: 'S' },
      { id: 'c', label: 'c', pos3d: [1.1, 1.35, 0.65], pos2d: [1.1, 0, -1.35], colorGroup: 2, cutSide: 'T' },
      { id: 'd', label: 'd', pos3d: [1.1, -1.2, -0.65], pos2d: [1.1, 0, 1.35], colorGroup: 0, cutSide: 'T' },
      { id: 't', label: 't (sink)', pos3d: [2.8, 0.15, 0], pos2d: [2.8, 0, 0], colorGroup: 1, cutSide: 'T' },
    ],
    edges: [
      { u: 's', v: 'a', directed: true, flow: 10, capacity: 10, inMinCut: true },
      { u: 's', v: 'b', directed: true, flow: 9, capacity: 10 },
      { u: 'a', v: 'b', directed: true, flow: 0, capacity: 2 },
      { u: 'a', v: 'c', directed: true, flow: 4, capacity: 4 },
      { u: 'a', v: 'd', directed: true, flow: 6, capacity: 8 },
      { u: 'b', v: 'd', directed: true, flow: 9, capacity: 9, inMinCut: true },
      { u: 'd', v: 'c', directed: true, flow: 5, capacity: 6 },
      { u: 'c', v: 't', directed: true, flow: 9, capacity: 10 },
      { u: 'd', v: 't', directed: true, flow: 10, capacity: 10 },
    ],
    notes:
      'Matches Ticket 2 Figure 2.1! Pipe thickness scales with capacity, moving pulses show active flow f(u,v), and the red Min-Cut plane slices saturated arcs (s,a)=10/10 and (b,d)=9/9 ⇒ c(S,T) = 19.',
  },
};

export function computeBfsFromVertex(
  model: SpatialGraphModel,
  startId: string
): { distances: Record<string, number>; eccentricity: number; neighbors: string[] } {
  const adj: Record<string, string[]> = {};
  for (const v of model.vertices) adj[v.id] = [];
  for (const e of model.edges) {
    adj[e.u].push(e.v);
    if (!e.directed) adj[e.v].push(e.u);
  }
  const distances: Record<string, number> = {};
  for (const v of model.vertices) distances[v.id] = Infinity;
  distances[startId] = 0;
  const q = [startId];
  while (q.length > 0) {
    const cur = q.shift()!;
    for (const nxt of adj[cur]) {
      if (distances[nxt] === Infinity) {
        distances[nxt] = distances[cur] + 1;
        q.push(nxt);
      }
    }
  }
  const finiteVals = Object.values(distances).filter((d) => Number.isFinite(d));
  return {
    distances,
    eccentricity: finiteVals.length ? Math.max(...finiteVals) : 0,
    neighbors: adj[startId] ?? [],
  };
}

// ============================================================================
// 3B. SPATIAL LAB RENDER QUALITY (tablet / low-power path)
// ============================================================================
// The 3D lab draws every vertex as a sphere plus a torus ring and every edge as a
// cylinder, so the cost is dominated by (a) how many pixels the framebuffer has and
// (b) how many triangles each primitive carries. On a phone/tablet GPU the default
// settings — device pixel ratio up to 2, 24x24 spheres, clearcoat physical materials —
// ask for several times more work than the scene is worth for a study diagram, so the
// reader can force a cheaper profile. These numbers are the single source of truth for
// that profile; the component reads them instead of holding its own magic constants.
// Sphere counts in spatialTriangleCost are approximate — they are only used to label
// the two profiles, never to drive behaviour.

export interface SpatialQuality {
  /** Resolved value handed to renderer.setPixelRatio(). */
  pixelRatio: number;
  antialias: boolean;
  /** widthSegments / heightSegments for a vertex sphere. */
  nodeSegments: number;
  /** radialSegments / tubularSegments for the selection ring (a torus). */
  ringSegments: [number, number];
  /** radialSegments for an edge tube (a cylinder). */
  tubeSegments: number;
  /** widthSegments / heightSegments for a flow-pulse sphere. */
  pulseSegments: number;
  /** Minimum milliseconds between two rendered frames; 0 = every animation frame. */
  minFrameIntervalMs: number;
  /** Use MeshPhysicalMaterial (clearcoat) instead of MeshStandardMaterial. */
  clearcoat: boolean;
  /** Ask the browser for the high-performance GPU when more than one is present. */
  highPerformanceGpu: boolean;
}

const QUALITY_FULL: SpatialQuality = {
  pixelRatio: 2,
  antialias: true,
  nodeSegments: 24,
  ringSegments: [12, 28],
  tubeSegments: 14,
  pulseSegments: 14,
  minFrameIntervalMs: 0,
  clearcoat: true,
  highPerformanceGpu: true,
};

const QUALITY_LITE: SpatialQuality = {
  pixelRatio: 1,
  antialias: false,
  nodeSegments: 12,
  ringSegments: [5, 14],
  tubeSegments: 8,
  pulseSegments: 8,
  minFrameIntervalMs: 33,
  clearcoat: false,
  highPerformanceGpu: false,
};

/** A software rasteriser (SwiftShader/llvmpipe) never pays for the full profile. */
const SOFTWARE_FRAME_INTERVAL_MS = 64;

export function spatialQuality(input: {
  software: boolean;
  lite: boolean;
  devicePixelRatio: number;
}): SpatialQuality {
  const tier = input.software || input.lite ? QUALITY_LITE : QUALITY_FULL;
  const dpr = Number.isFinite(input.devicePixelRatio) && input.devicePixelRatio > 0 ? input.devicePixelRatio : 1;
  return {
    ...tier,
    pixelRatio: Math.min(tier.pixelRatio, Math.max(1, dpr)),
    minFrameIntervalMs: input.software
      ? Math.max(tier.minFrameIntervalMs, SOFTWARE_FRAME_INTERVAL_MS)
      : tier.minFrameIntervalMs,
  };
}

/** Rough triangles per vertex sphere + ring and per edge tube, for the readout label. */
export function spatialTriangleCost(q: SpatialQuality, vertexCount: number, edgeCount: number): number {
  const sphere = 2 * q.nodeSegments * q.nodeSegments;
  const ring = 2 * q.ringSegments[0] * q.ringSegments[1];
  const tube = 4 * q.tubeSegments;
  return vertexCount * (sphere + ring) + edgeCount * tube;
}

// ============================================================================
// 3C. BUILD-YOUR-OWN GRAPH SANDBOX (all tickets)
// ============================================================================
// Every other bench starts from a course graph. This one starts from an empty
// plate: the reader taps out a graph, and the already-verified engines answer
// the questions the exam asks about it (degrees, handshaking, A and A², the
// centre, Euler status, colouring, cut vertices, Hamilton search). The graph is
// plain data — nodes, integer plate coordinates, unordered edge pairs — so every
// edit is a pure function and can be pinned by tests.

export interface SandboxGraph {
  nodes: string[];
  coords: Record<string, PlanePoint>;
  edges: Array<{ u: string; v: string }>;
}

export const SANDBOX_PLATE = { w: 640, h: 420, nodeR: 18, margin: 26 };

const SUBSCRIPTS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];

/** v₁ … v₁₂ — the labels the plate and the 3D hand-off both print. */
export function sandboxLabel(index: number): string {
  const digits = String(index + 1);
  return 'v' + digits.replace(/\d/g, (d) => SUBSCRIPTS[Number(d)]);
}

export const emptySandboxGraph = (): SandboxGraph => ({ nodes: [], coords: {}, edges: [] });

export const sandboxDegree = (g: SandboxGraph, id: string): number =>
  g.edges.reduce((n, e) => n + (e.u === id || e.v === id ? 1 : 0), 0);

export const sandboxHasEdge = (g: SandboxGraph, a: string, b: string): boolean =>
  g.edges.some((e) => (e.u === a && e.v === b) || (e.u === b && e.v === a));

export interface SandboxEdit {
  graph: SandboxGraph;
  /** Null when the edit applied; otherwise the reason shown to the reader. */
  error: string | null;
}

const snap = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v)));

const clampToPlate = (p: PlanePoint): PlanePoint => ({
  x: snap(p.x, SANDBOX_PLATE.margin, SANDBOX_PLATE.w - SANDBOX_PLATE.margin),
  y: snap(p.y, SANDBOX_PLATE.margin, SANDBOX_PLATE.h - SANDBOX_PLATE.margin),
});

/** Two corners closer than one disc diameter would be drawn on top of each other. */
const MIN_GAP = SANDBOX_PLATE.nodeR * 2 + 4;

const nearestNode = (g: SandboxGraph, p: PlanePoint): { id: string; dist: number } | null => {
  let best: { id: string; dist: number } | null = null;
  for (const n of g.nodes) {
    const c = g.coords[n];
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (!best || d < best.dist) best = { id: n, dist: d };
  }
  return best;
};

export const SANDBOX_LIMIT = 14;

export function sandboxAddVertex(g: SandboxGraph, at: PlanePoint): SandboxEdit {
  if (g.nodes.length >= SANDBOX_LIMIT) {
    return { graph: g, error: `${SANDBOX_LIMIT} corners is the plate limit — remove one first.` };
  }
  const p = clampToPlate(at);
  const near = nearestNode(g, p);
  if (near && near.dist < MIN_GAP) {
    return { graph: g, error: `That spot is on top of ${near.id} — tap an empty part of the plate.` };
  }
  const id = sandboxLabel(g.nodes.length);
  return {
    graph: { nodes: [...g.nodes, id], coords: { ...g.coords, [id]: p }, edges: g.edges },
    error: null,
  };
}

export function sandboxMoveVertex(g: SandboxGraph, id: string, at: PlanePoint): SandboxGraph {
  if (!g.coords[id]) return g;
  return { ...g, coords: { ...g.coords, [id]: clampToPlate(at) } };
}

/** Connect a pair, or erase the edge if it is already there. */
export function sandboxToggleEdge(g: SandboxGraph, a: string, b: string): SandboxEdit {
  if (!g.coords[a] || !g.coords[b]) return { graph: g, error: 'Pick two corners on the plate.' };
  if (a === b) return { graph: g, error: `${a} joined to itself is a loop — this bench draws plain edges.` };
  if (sandboxHasEdge(g, a, b)) {
    return {
      graph: { ...g, edges: g.edges.filter((e) => !((e.u === a && e.v === b) || (e.u === b && e.v === a))) },
      error: null,
    };
  }
  return { graph: { ...g, edges: [...g.edges, { u: a, v: b }] }, error: null };
}

export function sandboxRemoveVertex(g: SandboxGraph, id: string): SandboxEdit {
  if (!g.coords[id]) return { graph: g, error: 'That corner is already gone.' };
  const nodes = g.nodes.filter((n) => n !== id);
  const coords: Record<string, PlanePoint> = {};
  for (const n of nodes) coords[n] = g.coords[n];
  // Labels are positional, so relabel the rest to keep them v₁, v₂, … in order.
  const rename: Record<string, string> = {};
  nodes.forEach((n, i) => {
    rename[n] = sandboxLabel(i);
  });
  const relabelled: SandboxGraph = {
    nodes: nodes.map((_, i) => sandboxLabel(i)),
    coords: Object.fromEntries(nodes.map((n, i) => [sandboxLabel(i), coords[n]])),
    edges: g.edges
      .filter((e) => e.u !== id && e.v !== id)
      .map((e) => ({ u: rename[e.u], v: rename[e.v] })),
  };
  return { graph: relabelled, error: null };
}

/** Greedy colouring in degree order: an upper bound on χ, never a proof of minimality. */
export function greedyColoring(
  nodes: readonly string[],
  edges: ReadonlyArray<{ u: string; v: string }>
): { colors: Record<string, number>; colorCount: number; order: string[] } {
  const adj: Record<string, string[]> = {};
  for (const n of nodes) adj[n] = [];
  for (const e of edges) {
    if (e.u === e.v) continue;
    if (adj[e.u]) adj[e.u].push(e.v);
    if (adj[e.v]) adj[e.v].push(e.u);
  }
  const order = [...nodes].sort((a, b) => adj[b].length - adj[a].length || a.localeCompare(b));
  const colors: Record<string, number> = {};
  let colorCount = 0;
  for (const n of order) {
    const used = new Set(adj[n].filter((m) => colors[m] !== undefined).map((m) => colors[m]));
    let c = 0;
    while (used.has(c)) c += 1;
    colors[n] = c;
    colorCount = Math.max(colorCount, c + 1);
  }
  return { colors, colorCount, order };
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Deterministic 3D layout for a user graph: Fibonacci-sphere seeds, then spring
 * relaxation with no randomness, so the same graph always spins the same way.
 * Returned coordinates stay inside radius 2.2, which is what the 3D lab frames.
 */
export function layoutGraphIn3d(
  nodes: readonly string[],
  edges: ReadonlyArray<{ u: string; v: string }>
): Record<string, [number, number, number]> {
  const n = nodes.length;
  const out: Record<string, [number, number, number]> = {};
  if (n === 0) return out;
  const pts: Array<[number, number, number]> = nodes.map((_, i) => {
    if (n === 1) return [0, 0, 0];
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = GOLDEN_ANGLE * i;
    return [r * Math.cos(th), y, r * Math.sin(th)];
  });
  const idx: Record<string, number> = {};
  nodes.forEach((v, i) => {
    idx[v] = i;
  });
  const pairs = edges
    .map((e) => [idx[e.u], idx[e.v]] as [number, number])
    .filter(([a, b]) => a !== undefined && b !== undefined && a !== b);

  if (n > 1) {
    // Fruchterman–Reingold: repulsion k²/d between every pair, attraction d²/k
    // along every edge, cooled from a wide first step to a fine one.
    const k = 3.1 / Math.sqrt(n);
    let temp = 1.1;
    for (let step = 0; step < 120; step++) {
      const force: Array<[number, number, number]> = pts.map(() => [0, 0, 0]);
      for (let a = 0; a < n; a++) {
        for (let b = a + 1; b < n; b++) {
          const dx = pts[a][0] - pts[b][0];
          const dy = pts[a][1] - pts[b][1];
          const dz = pts[a][2] - pts[b][2];
          const d = Math.max(0.08, Math.hypot(dx, dy, dz));
          const f = (k * k) / d / d;
          force[a][0] += dx * f;
          force[a][1] += dy * f;
          force[a][2] += dz * f;
          force[b][0] -= dx * f;
          force[b][1] -= dy * f;
          force[b][2] -= dz * f;
        }
      }
      for (const [a, b] of pairs) {
        const dx = pts[a][0] - pts[b][0];
        const dy = pts[a][1] - pts[b][1];
        const dz = pts[a][2] - pts[b][2];
        const d = Math.max(0.08, Math.hypot(dx, dy, dz));
        // magnitude d²/k along the unit vector == delta × (d/k)
        const f = d / k;
        force[a][0] -= dx * f;
        force[a][1] -= dy * f;
        force[a][2] -= dz * f;
        force[b][0] += dx * f;
        force[b][1] += dy * f;
        force[b][2] += dz * f;
      }
      for (let i = 0; i < n; i++) {
        const mag = Math.max(0.0001, Math.hypot(force[i][0], force[i][1], force[i][2]));
        const lim = Math.min(mag, temp);
        pts[i] = [
          pts[i][0] + (force[i][0] / mag) * lim,
          pts[i][1] + (force[i][1] / mag) * lim,
          pts[i][2] + (force[i][2] / mag) * lim,
        ];
      }
      temp = Math.max(0.02, temp * 0.965);
    }
  }

  let maxR = 0;
  for (const p of pts) maxR = Math.max(maxR, Math.hypot(p[0], p[1], p[2]));
  const scale = maxR > 0 ? 2.2 / maxR : 1;
  nodes.forEach((v, i) => {
    out[v] = [pts[i][0] * scale, pts[i][1] * scale, pts[i][2] * scale];
  });
  return out;
}

/** Plate pixels to the 3D lab's flat-projection plane (y = 0, x ±1.9, z ±1.25). */
export function sandboxPlateToWorld(p: PlanePoint): [number, number, number] {
  return [(p.x / SANDBOX_PLATE.w - 0.5) * 3.8, 0, (p.y / SANDBOX_PLATE.h - 0.5) * 2.5];
}

/** Walk budget for the sandbox's Hamilton check: enough to prove small graphs, never a stall. */
export const SANDBOX_HAMILTON_BUDGET = 20000;

/**
 * Hand the reader's own graph to the 3D lab as a model object. Planarity is claimed
 * only when the current drawing is crossing-free, because that drawing *is* the
 * proof; a crossed drawing says nothing, since a planar graph can be drawn badly.
 */
export function buildSpatialSandboxModel(g: SandboxGraph): SpatialGraphModel {
  const v = g.nodes.length;
  const e = g.edges.length;
  const plane = analyzePlaneEmbedding(g.nodes, g.edges, g.coords);
  const { colors, colorCount } = greedyColoring(g.nodes, g.edges);
  const layout = layoutGraphIn3d(g.nodes, g.edges);
  const metrics = computeGraphMetrics(g.nodes, g.edges);
  const ham = v >= 3 ? findHamiltonCycle([...g.nodes], g.edges.map((ed) => ({ ...ed })), SANDBOX_HAMILTON_BUDGET) : null;
  const fmt = (n: number) => (Number.isFinite(n) ? String(n) : '∞');
  const badgeText = plane.crossingFree
    ? `v − e + r = ${v} − ${e} + ${plane.r} = ${plane.euler}${plane.eulerOk ? (plane.connected ? ' → planar' : ` = 1 + ${plane.components} pieces → planar`) : ' ≠ 1 + ' + plane.components}`
    : `${plane.crossings.length} crossing${plane.crossings.length === 1 ? '' : 's'} — this drawing proves nothing`;
  return {
    id: 'custom',
    name: `Your graph — ${v} corner${v === 1 ? '' : 's'}, ${e} edge${e === 1 ? '' : 's'}`,
    shortLabel: 'Yours',
    ticketRef: 'SANDBOX · drawn by you',
    subtitle:
      plane.crossingFree
        ? `crossing-free drawing: ${plane.r} region${plane.r === 1 ? '' : 's'}, greedy colouring needs ${colorCount}`
        : `crossings on the plate: greedy colouring needs ${colorCount}, ${plane.components} piece${plane.components === 1 ? '' : 's'}`,
    planar: plane.crossingFree && plane.eulerOk,
    eulerFaces: plane.crossingFree ? plane.r : undefined,
    badgeText,
    badgeTone: plane.crossingFree && plane.eulerOk ? 'planar' : 'unknown',
    chromaticNumber: colorCount,
    vertices: g.nodes.map((id) => ({
      id,
      label: id,
      pos3d: layout[id],
      pos2d: sandboxPlateToWorld(g.coords[id]),
      colorGroup: colors[id] % 5,
    })),
    edges: g.edges.map((ed) => ({ u: ed.u, v: ed.v })),
    hamiltonianCycle: ham?.cycle ?? undefined,
    notes:
      `Built on the plate: v = ${v}, e = ${e}, Σ d(v) = ${metrics.handshakingSum} = 2e, ` +
      `degrees ${metrics.degreeSequence.join(' ')}, radius ${fmt(metrics.radius)}, diameter ${fmt(metrics.diameter)}, ` +
      `${plane.components} component${plane.components === 1 ? '' : 's'}. ` +
      (colorCount > 5
        ? `Greedy needs ${colorCount} shades but the solid has 5, so same-shaded neighbours are expected. `
        : '') +
      (plane.crossingFree
        ? `Euler's formula closes: ${v} − ${e} + ${plane.r} = ${plane.euler}, and 1 + ${plane.components} = ${plane.eulerTarget}.`
        : `${plane.crossings.length} crossing${plane.crossings.length === 1 ? '' : 's'} on the plate: the face count and Euler's line are only meaningful once the edges stop crossing — drag a corner and watch them settle.`) +
      ' ' +
      (ham === null
        ? `Three corners are needed before a Hamilton cycle can exist.`
        : ham.inconclusive
          ? ham.hint
          : ham.found
            ? `A Hamilton cycle is on the ring: ${ham.cycle?.join(' → ')}.`
            : ham.hint),
  };
}

// --- Starter drawings -------------------------------------------------------
// Each one is placed by hand on the plate so the drawing itself is the exhibit:
// a crossing-free cube, a pentagram that must cross, a bipartite K₃,₃ whose
// crossings cannot be removed.

const ellipsePoints = (n: number, a: number, b: number, phase: number): PlanePoint[] =>
  Array.from({ length: n }, (_, i) => {
    const t = phase + (2 * Math.PI * i) / n;
    return { x: 320 + a * Math.cos(t), y: 210 + b * Math.sin(t) };
  });

const sandboxOf = (
  points: PlanePoint[],
  pairs: Array<[number, number]>
): SandboxGraph => {
  const nodes = points.map((_, i) => sandboxLabel(i));
  const coords: Record<string, PlanePoint> = {};
  nodes.forEach((id, i) => {
    coords[id] = clampToPlate(points[i]);
  });
  return { nodes, coords, edges: pairs.map(([i, j]) => ({ u: nodes[i], v: nodes[j] })) };
};

const cyclePairs = (n: number): Array<[number, number]> =>
  Array.from({ length: n }, (_, i) => [i, (i + 1) % n] as [number, number]);

export type SandboxStarterId = 'path' | 'cycle5' | 'star' | 'k4' | 'cube' | 'k33' | 'petersen';

export interface SandboxStarter {
  id: SandboxStarterId;
  name: string;
  /** What the reader should go looking for once the drawing is on the plate. */
  why: string;
  graph: SandboxGraph;
}

const STAR_POINTS: PlanePoint[] = [
  { x: 320, y: 210 },
  ...ellipsePoints(4, 205, 150, -Math.PI / 4),
];

const K33_POINTS: PlanePoint[] = [
  { x: 190, y: 100 },
  { x: 190, y: 210 },
  { x: 190, y: 320 },
  { x: 450, y: 100 },
  { x: 450, y: 210 },
  { x: 450, y: 320 },
];

const PETERSEN_OUTER = ellipsePoints(5, 205, 155, -Math.PI / 2);
const PETERSEN_INNER = ellipsePoints(5, 105, 80, -Math.PI / 2);

export const SANDBOX_STARTERS: Record<SandboxStarterId, SandboxStarter> = {
  path: {
    id: 'path',
    name: 'Path P₄',
    why: 'A tree: e = v − 1, χ = 2, every interior corner is a cut vertex, and no Hamilton cycle can exist.',
    graph: sandboxOf(
      [
        { x: 130, y: 210 },
        { x: 255, y: 210 },
        { x: 385, y: 210 },
        { x: 510, y: 210 },
      ],
      [
        [0, 1],
        [1, 2],
        [2, 3],
      ]
    ),
  },
  cycle5: {
    id: 'cycle5',
    name: 'Ring C₅',
    why: 'An odd ring: degree 2 everywhere, yet χ = 3 and the ring itself is the Hamilton cycle.',
    graph: sandboxOf(ellipsePoints(5, 205, 155, -Math.PI / 2), cyclePairs(5)),
  },
  star: {
    id: 'star',
    name: 'Star K₁,₄',
    why: 'One hub of degree 4: radius 1, diameter 2, χ = 2, and removing the hub splits the graph.',
    graph: sandboxOf(STAR_POINTS, [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ]),
  },
  k4: {
    id: 'k4',
    name: 'Complete K₄',
    why: 'Every pair joined: e = v(v − 1)/2 = 6, χ = 4, and the tetrahedron still draws without a crossing.',
    graph: sandboxOf([...ellipsePoints(3, 200, 150, -Math.PI / 2), { x: 320, y: 205 }], [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 3],
      [1, 3],
      [2, 3],
    ]),
  },
  cube: {
    id: 'cube',
    name: 'Cube Q₃',
    why: 'Bipartite, so χ = 2 and every cycle is even. Crossing-free here gives v − e + r = 8 − 12 + 6 = 2.',
    graph: sandboxOf([...ellipsePoints(4, 215, 165, -Math.PI / 4), ...ellipsePoints(4, 110, 85, 0)], [
      ...cyclePairs(4),
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ]),
  },
  k33: {
    id: 'k33',
    name: 'Complete bipartite K₃,₃',
    why: 'e = 9 > 2v − 4 = 8, the bound for a bipartite planar graph — so no dragging will ever remove every crossing.',
    graph: sandboxOf(K33_POINTS, [
      [0, 3],
      [0, 4],
      [0, 5],
      [1, 3],
      [1, 4],
      [1, 5],
      [2, 3],
      [2, 4],
      [2, 5],
    ]),
  },
  petersen: {
    id: 'petersen',
    name: 'Petersen graph',
    why: '3-regular with χ = 3 and the classic non-Hamiltonian example: press “Find the cycle” and the search exhausts itself.',
    graph: sandboxOf(
      [...PETERSEN_OUTER, ...PETERSEN_INNER],
      [
        ...cyclePairs(5),
        [5, 7],
        [7, 9],
        [9, 6],
        [6, 8],
        [8, 5],
        [0, 5],
        [1, 6],
        [2, 7],
        [3, 8],
        [4, 9],
      ]
    ),
  },
};

export const SANDBOX_STARTER_ORDER: SandboxStarterId[] = [
  'path',
  'cycle5',
  'star',
  'k4',
  'cube',
  'k33',
  'petersen',
];


