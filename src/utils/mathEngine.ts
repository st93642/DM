import type { ExamTicket, PracticeCategory, PracticeProblem, QuestionKind } from '../data/types';

// ============================================================================
// 1. TURING MACHINE SIMULATOR (Original + Course Exam Supplements)
// ============================================================================

export type TMProgramId =
  | 'increment'
  | 'prepend0'
  | 'wordCopy'
  | 'unaryAdd'
  | 'unaryStar'
  | 'parity';

export interface TMStep {
  step: number;
  state: string;
  tape: string[];
  head: number;
  readSymbol: string;
  rule: string;
  configuration: string;
}

export interface TMResult {
  valid: boolean;
  error?: string;
  program: TMProgramId;
  input: string;
  steps: TMStep[];
  finalTape: string;
  haltedState: string;
  verdict: string;
}

type Direction = 'L' | 'R' | 'N';
type TransitionMap = Record<string, Record<string, [string, string, Direction]>>;

const TM_PROGRAMS: Record<
  TMProgramId,
  {
    name: string;
    startState: string;
    haltingStates: string[];
    validate: (input: string) => string | null;
    transitions: TransitionMap;
  }
> = {
  increment: {
    name: 'Binary Incrementer (n → n + 1)',
    startState: 'S1',
    haltingStates: ['S0'],
    validate: (s) =>
      /^[01]{1,12}$/.test(s) ? null : 'Enter a binary number of 1–12 bits (0 and 1 only).',
    transitions: {
      S1: {
        '0': ['S1', '0', 'R'],
        '1': ['S1', '1', 'R'],
        B: ['S2', 'B', 'L'],
      },
      S2: {
        '1': ['S2', '0', 'L'],
        '0': ['S3', '1', 'L'],
        B: ['S0', '1', 'N'],
      },
      S3: {
        '0': ['S3', '0', 'L'],
        '1': ['S3', '1', 'L'],
        B: ['S0', 'B', 'R'],
      },
    },
  },
  prepend0: {
    name: 'Prepend "0" to Binary Word — Ticket 5 Exam',
    startState: 'S1',
    haltingStates: ['S0'],
    validate: (s) =>
      /^[01]{1,12}$/.test(s) ? null : 'Enter a binary word of 1–12 bits (e.g., 101).',
    transitions: {
      S1: {
        B: ['S0', '0', 'N'],
        '0': ['S1', '0', 'L'],
        '1': ['S1', '1', 'L'],
      },
    },
  },
  wordCopy: {
    name: 'Unary Word Copier (aⁿ → aⁿ B aⁿ) — Ticket 10 Exam',
    startState: 'S1',
    haltingStates: ['S0'],
    validate: (s) =>
      /^a{1,5}$/.test(s) ? null : 'Enter 1–5 copies of "a" (e.g., aa or aaa).',
    transitions: {
      S1: {
        B: ['S6', 'B', 'L'],
        a: ['S2', 'B', 'R'],
      },
      S2: {
        B: ['S3', 'B', 'R'],
        a: ['S2', 'a', 'R'],
      },
      S3: {
        B: ['S4', 'a', 'L'],
        a: ['S3', 'a', 'R'],
      },
      S4: {
        B: ['S5', 'B', 'L'],
        a: ['S4', 'a', 'L'],
      },
      S5: {
        B: ['S1', 'a', 'R'],
        a: ['S5', 'a', 'L'],
      },
      S6: {
        B: ['S0', 'B', 'R'],
        a: ['S6', 'a', 'L'],
      },
    },
  },
  unaryAdd: {
    name: 'Unary Addition f(x, y) = x + y (1ˣ01ʸ) — Ticket 11',
    startState: 'S1',
    haltingStates: ['S0'],
    validate: (s) =>
      /^1{1,8}01{1,8}$/.test(s)
        ? null
        : 'Enter unary pair 1ˣ01ʸ (e.g., 110111 for 2 + 3, max 8 ones per side).',
    transitions: {
      S1: {
        '1': ['S1', '1', 'R'],
        '0': ['S2', '1', 'R'],
      },
      S2: {
        '1': ['S2', '1', 'R'],
        B: ['S3', 'B', 'L'],
      },
      S3: {
        '1': ['S4', 'B', 'L'],
      },
      S4: {
        '1': ['S4', '1', 'L'],
        B: ['S0', 'B', 'R'],
      },
    },
  },
  unaryStar: {
    name: 'Unary Addition 1^{n+1}*1^{m+1} — Ticket 11 Exam',
    startState: 'S0',
    haltingStates: ['S3'],
    validate: (s) =>
      /^1{1,8}\*1{1,8}$/.test(s)
        ? null
        : 'Enter 1^{n+1}*1^{m+1} (e.g., 11*111 for 1 + 2, or 1*111 for 0 + 2).',
    transitions: {
      S0: {
        '1': ['S1', 'B', 'R'],
      },
      S1: {
        '*': ['S3', 'B', 'R'],
        '1': ['S2', 'B', 'R'],
      },
      S2: {
        '1': ['S2', '1', 'R'],
        '*': ['S3', '1', 'N'],
      },
    },
  },
  parity: {
    name: 'Even Parity Checker (Even # of 1s)',
    startState: 'S1',
    haltingStates: ['S0', 'S3'],
    validate: (s) =>
      /^[01]{0,14}$/.test(s) ? null : 'Enter up to 14 binary digits (0 and 1 only).',
    transitions: {
      S1: {
        '0': ['S1', '0', 'R'],
        '1': ['S2', '1', 'R'],
        B: ['S0', 'B', 'N'],
      },
      S2: {
        '0': ['S2', '0', 'R'],
        '1': ['S1', '1', 'R'],
        B: ['S3', 'B', 'N'],
      },
    },
  },
};

function formatConfig(tape: string[], head: number, state: string): string {
  let first = 0;
  let last = tape.length - 1;
  while (first < head && tape[first] === 'B') first++;
  while (last > head && tape[last] === 'B') last--;
  const start = Math.max(0, first - 1);
  const end = Math.min(tape.length - 1, last + 1);
  const cells = tape
    .slice(start, end + 1)
    .map((sym, idx) => (start + idx === head ? `[${sym}]` : sym))
    .join(' ');
  return `${state}, ${cells}`;
}

export function runTuringMachine(program: TMProgramId, rawInput: string): TMResult {
  const input = rawInput.trim();
  const spec = TM_PROGRAMS[program];
  const err = spec.validate(input);
  if (err) {
    return {
      valid: false,
      error: err,
      program,
      input,
      steps: [],
      finalTape: '',
      haltedState: '',
      verdict: 'Invalid input',
    };
  }

  const tape = ['B', 'B', ...(input.length ? input.split('') : ['B']), 'B', 'B'];
  let head = 2;
  let state = spec.startState;
  const steps: TMStep[] = [];

  for (let step = 0; step <= 200; step++) {
    const readSymbol = tape[head] ?? 'B';
    if (spec.haltingStates.includes(state)) {
      steps.push({
        step,
        state,
        tape: [...tape],
        head,
        readSymbol,
        rule: 'STOP',
        configuration: formatConfig(tape, head, state),
      });
      break;
    }

    const next = spec.transitions[state]?.[readSymbol];
    if (!next) {
      steps.push({
        step,
        state,
        tape: [...tape],
        head,
        readSymbol,
        rule: 'NO RULE (STOP)',
        configuration: formatConfig(tape, head, state),
      });
      break;
    }

    const [nextState, writeSymbol, dir] = next;
    steps.push({
      step,
      state,
      tape: [...tape],
      head,
      readSymbol,
      rule: `${state}  ${readSymbol}  ${nextState}  ${writeSymbol}  ${dir}`,
      configuration: formatConfig(tape, head, state),
    });

    tape[head] = writeSymbol;
    state = nextState;
    if (dir === 'R') {
      head += 1;
      if (head >= tape.length) tape.push('B');
    } else if (dir === 'L') {
      if (head === 0) {
        tape.unshift('B');
      } else {
        head -= 1;
      }
    }
  }

  const finalTape = tape.join('').replace(/^B+|B+$/g, '') || 'B';
  let verdict = `Stopped in ${state} · Tape = ${finalTape}`;
  if (program === 'increment') {
    const before = parseInt(input, 2);
    const after = parseInt(finalTape, 2);
    verdict = `${input}₂ (${before}) → ${finalTape}₂ (${after})`;
  } else if (program === 'prepend0') {
    verdict = `"${input}" → "${finalTape}" (added 0 at start in ${steps.length - 1} steps)`;
  } else if (program === 'wordCopy') {
    verdict = `"${input}" → "${finalTape}" (${steps.length - 1} steps)`;
  } else if (program === 'unaryAdd') {
    const [a, b] = input.split('0');
    verdict = `${a.length} + ${b.length} = ${finalTape.length} (tape: ${finalTape})`;
  } else if (program === 'unaryStar') {
    const [a, b] = input.split('*');
    const n = a.length - 1;
    const m = b.length - 1;
    const sum = finalTape.length - 1;
    verdict = `${n}₁₀ + ${m}₁₀ = ${sum}₁₀ (unary 1^{${sum + 1}} = "${finalTape}")`;
  } else if (program === 'parity') {
    verdict =
      state === 'S0'
        ? 'ACCEPTED — Even # of 1s (stopped in S0)'
        : 'REJECTED — Odd # of 1s (stopped in S3)';
  }

  return {
    valid: true,
    program,
    input,
    steps,
    finalTape,
    haltedState: state,
    verdict,
  };
}

// ============================================================================
// 2. DFA ACCEPTORS & MEALY TRANSDUCERS (Original + FSM Supplements)
// ============================================================================

export type DfaId = 'ends01' | 'allOnes' | 'div3' | 'identifier' | 'contains00' | 'noBB';

export interface DfaStep {
  index: number;
  symbol: string;
  fromState: string;
  toState: string;
}

export interface DfaResult {
  valid: boolean;
  error?: string;
  accepted: boolean;
  finalState: string;
  trace: DfaStep[];
  summary: string;
}

/** One input-symbol class, e.g. the bit "0" or "any letter". */
export interface DfaAlphabetClass {
  key: string;
  match: (ch: string) => boolean;
}

/**
 * A complete DFA over symbol classes. `acceptsKeys` is the language the machine
 * is supposed to recognise, written independently of the transition table so a
 * hand-edited table can be checked against it.
 */
export interface DfaSpec {
  /** `'derived'` marks the machine that subset construction produced from an NFA. */
  id: DfaId | 'derived';
  title: string;
  language: string;
  classes: DfaAlphabetClass[];
  states: string[];
  start: string;
  accepting: string[];
  delta: Record<string, Record<string, string>>;
  alphabetError: string;
  acceptsKeys: (keys: readonly string[]) => boolean;
  describe: (input: string, accepted: boolean, finalState: string) => string;
}

const binaryClasses: DfaAlphabetClass[] = [
  { key: '0', match: (ch) => ch === '0' },
  { key: '1', match: (ch) => ch === '1' },
];
const BIT_ERROR = 'Input alphabet I = {0, 1}. Enter only 0 and 1 characters.';
const bitsAsDecimal = (keys: readonly string[]) => parseInt(keys.join('') || '0', 2);
const endsWith01 = (keys: readonly string[]) =>
  keys.length >= 2 && keys[keys.length - 2] === '0' && keys[keys.length - 1] === '1';
const has00 = (keys: readonly string[]) => keys.some((k, i) => k === '0' && keys[i + 1] === '0');
const hasBB = (keys: readonly string[]) => keys.some((k, i) => k === 'b' && keys[i + 1] === 'b');

export const DFA_SPECS: Record<DfaId, DfaSpec> = {
  ends01: {
    id: 'ends01',
    title: 'Binary strings ending in "01"',
    language: 'L = { w ∈ {0,1}* | w ends with the factor "01" }',
    classes: binaryClasses,
    states: ['s₀', 's₁', 's₂'],
    start: 's₀',
    accepting: ['s₂'],
    delta: {
      's₀': { '0': 's₁', '1': 's₀' },
      's₁': { '0': 's₁', '1': 's₂' },
      's₂': { '0': 's₁', '1': 's₀' },
    },
    alphabetError: BIT_ERROR,
    acceptsKeys: endsWith01,
    describe: (input, ok, st) =>
      ok
        ? `ACCEPTED: "${input}" ends with "01" (stopped in final state s₂ ∈ F).`
        : `REJECTED: "${input || 'λ'}" ended in ${st} ∉ F.`,
  },
  allOnes: {
    id: 'allOnes',
    title: 'All-ones language {1ⁿ}',
    language: 'L = {1ⁿ | n ≥ 0} — includes the empty word λ',
    classes: binaryClasses,
    states: ['s₀', 's₁'],
    start: 's₀',
    accepting: ['s₀'],
    delta: {
      's₀': { '1': 's₀', '0': 's₁' },
      's₁': { '1': 's₁', '0': 's₁' },
    },
    alphabetError: BIT_ERROR,
    acceptsKeys: (keys) => keys.every((k) => k === '1'),
    describe: (input, ok, st) =>
      ok
        ? `ACCEPTED: "${input || 'λ'}" ∈ L(M) = {1ⁿ | n ≥ 0} (n = ${input.length}).`
        : `REJECTED: read "0" and stayed in ${st} ∉ F.`,
  },
  contains00: {
    id: 'contains00',
    title: 'Binary strings containing "00"',
    language: 'L = { w ∈ {0,1}* | "00" occurs as a factor of w }',
    classes: binaryClasses,
    states: ['s₀', 's₁', 's₂'],
    start: 's₀',
    accepting: ['s₂'],
    delta: {
      's₀': { '0': 's₁', '1': 's₀' },
      's₁': { '0': 's₂', '1': 's₀' },
      's₂': { '0': 's₂', '1': 's₂' },
    },
    alphabetError: BIT_ERROR,
    acceptsKeys: has00,
    describe: (input, ok, st) =>
      ok
        ? `ACCEPTED: "${input}" contains "00" (reached final state s₂ ∈ F).`
        : `REJECTED: "${input || 'λ'}" has no "00" (ended in ${st} ∉ F).`,
  },
  noBB: {
    id: 'noBB',
    title: 'Words over {a,b,c} without "bb"',
    language: 'L = { w ∈ {a,b,c}* | "bb" never occurs }',
    classes: [
      { key: 'a', match: (ch) => ch === 'a' },
      { key: 'b', match: (ch) => ch === 'b' },
      { key: 'c', match: (ch) => ch === 'c' },
    ],
    states: ['s₀', 's₁', 's₂'],
    start: 's₀',
    accepting: ['s₀', 's₁'],
    delta: {
      's₀': { a: 's₀', c: 's₀', b: 's₁' },
      's₁': { a: 's₀', c: 's₀', b: 's₂' },
      's₂': { a: 's₂', b: 's₂', c: 's₂' },
    },
    alphabetError: 'Input alphabet I = {a, b, c}. Enter only lowercase a, b, and c.',
    acceptsKeys: (keys) => !hasBB(keys),
    describe: (input, ok, st) =>
      ok
        ? `ACCEPTED: "${input || 'λ'}" has no "bb" (ended in ${st} ∈ F).`
        : `REJECTED: "${input}" contains "bb" (moved to trap state s₂ ∉ F).`,
  },
  div3: {
    id: 'div3',
    title: 'Binary multiples of 3',
    language: 'L = { w ∈ {0,1}* | value(w) ≡ 0 (mod 3) }',
    classes: binaryClasses,
    states: ['s₀', 's₁', 's₂'],
    start: 's₀',
    accepting: ['s₀'],
    delta: {
      's₀': { '0': 's₀', '1': 's₁' },
      's₁': { '0': 's₂', '1': 's₀' },
      's₂': { '0': 's₁', '1': 's₂' },
    },
    alphabetError: BIT_ERROR,
    acceptsKeys: (keys) => bitsAsDecimal(keys) % 3 === 0,
    describe: (input, ok, st) => {
      const dec = bitsAsDecimal(input.split(''));
      return ok
        ? `ACCEPTED: ${input || '0'}₂ = ${dec}₁₀ (remainder 0 mod 3, stopped in ${st}).`
        : `REJECTED: ${input}₂ = ${dec}₁₀ (remainder ${dec % 3} mod 3).`;
    },
  },
  identifier: {
    id: 'identifier',
    title: 'Program identifier lexer [a-zA-Z][a-zA-Z0-9]*',
    language: 'L = { w | w starts with a letter, then letters or digits }',
    classes: [
      { key: 'Letter', match: (ch) => /[a-zA-Z]/.test(ch) },
      { key: 'Digit', match: (ch) => /[0-9]/.test(ch) },
    ],
    states: ['s₀', 's₁', 's₂'],
    start: 's₀',
    accepting: ['s₁'],
    delta: {
      's₀': { Letter: 's₁', Digit: 's₂' },
      's₁': { Letter: 's₁', Digit: 's₁' },
      's₂': { Letter: 's₂', Digit: 's₂' },
    },
    alphabetError: 'Enter letters (a–z, A–Z) and digits (0–9) only.',
    acceptsKeys: (keys) => keys.length > 0 && keys[0] === 'Letter',
    describe: (input, ok, st) =>
      ok
        ? `ACCEPTED: "${input}" starts with a letter and uses only letters/digits (stopped in ${st} ∈ F).`
        : `REJECTED: "${input || 'λ'}" ended in ${st} ∉ F.`,
  },
};

export function dfaClassKey(spec: DfaSpec, ch: string): string | null {
  for (const c of spec.classes) if (c.match(ch)) return c.key;
  return null;
}

/** Walk a class-key sequence and return the state reached from `spec.start`. */
export function simulateDfaKeys(spec: DfaSpec, keys: readonly string[]): string {
  let state = spec.start;
  for (const key of keys) state = spec.delta[state][key];
  return state;
}

export function runDfaSpec(spec: DfaSpec, rawInput: string): DfaResult {
  const input = rawInput.trim();
  const trace: DfaStep[] = [];
  let state = spec.start;
  for (let i = 0; i < input.length; i++) {
    const sym = input[i];
    const key = dfaClassKey(spec, sym);
    if (key === null) {
      return {
        valid: false,
        error: spec.alphabetError,
        accepted: false,
        finalState: spec.start,
        trace: [],
        summary: 'Invalid input symbol',
      };
    }
    const next = spec.delta[state][key];
    trace.push({ index: i + 1, symbol: sym, fromState: state, toState: next });
    state = next;
  }
  const accepted = spec.accepting.includes(state);
  return {
    valid: true,
    accepted,
    finalState: state,
    trace,
    summary: spec.describe(input, accepted, state),
  };
}

export function runDfa(machine: DfaId, rawInput: string): DfaResult {
  return runDfaSpec(DFA_SPECS[machine], rawInput);
}

export interface DfaEquivRound {
  index: number;
  label: string;
  blocks: string[][];
  changed: boolean;
}

export interface DfaMinimizeResult {
  reachable: string[];
  unreachable: string[];
  rounds: DfaEquivRound[];
  classes: string[][];
  reduced: DfaSpec;
  merged: number;
  minimal: boolean;
  wordsChecked: number;
  wordMismatches: number;
}

const classLabel = (members: readonly string[]) => `⟨${members.join(',')}⟩`;

/**
 * Myhill–Nerode partition refinement: split by output first, then repeatedly
 * split any two states whose transition targets land in different blocks.
 */
export function minimizeDfa(spec: DfaSpec): DfaMinimizeResult {
  const reachable: string[] = [];
  const queue = [spec.start];
  const seen = new Set<string>([spec.start]);
  while (queue.length > 0) {
    const state = queue.shift() as string;
    reachable.push(state);
    for (const c of spec.classes) {
      const next = spec.delta[state][c.key];
      if (next && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  const live = reachable;
  const rounds: DfaEquivRound[] = [];

  let blocks: string[][] = [
    live.filter((s) => spec.accepting.includes(s)),
    live.filter((s) => !spec.accepting.includes(s)),
  ].filter((b) => b.length > 0);
  rounds.push({
    index: 0,
    label: 'Split F from S ∖ F (final vs. non-final)',
    blocks,
    changed: blocks.length > 1,
  });

  for (let round = 1; round <= live.length + 1; round++) {
    const blockOf = new Map<string, number>();
    blocks.forEach((b, i) => b.forEach((s) => blockOf.set(s, i)));
    const signature = (s: string) =>
      spec.classes.map((c) => blockOf.get(spec.delta[s][c.key])).join('-');
    const next: string[][] = [];
    let changed = false;
    for (const block of blocks) {
      const bySig = new Map<string, string[]>();
      for (const s of block) {
        const sig = signature(s);
        const bucket = bySig.get(sig);
        if (bucket) bucket.push(s);
        else bySig.set(sig, [s]);
      }
      const parts = [...bySig.values()];
      if (parts.length > 1) changed = true;
      for (const p of parts) next.push(p);
    }
    blocks = next;
    rounds.push({
      index: round,
      label: changed
        ? `Round ${round}: a block split, now ${next.length} groups`
        : `Round ${round}: every block is closed — no split left`,
      blocks,
      changed,
    });
    if (!changed) break;
  }

  const labelOf = new Map<string, string>();
  for (const b of blocks) {
    const label = classLabel(b);
    for (const s of b) labelOf.set(s, label);
  }
  const reducedStates = blocks.map((b) => classLabel(b));
  const reducedDelta: Record<string, Record<string, string>> = {};
  for (const b of blocks) {
    const label = classLabel(b);
    reducedDelta[label] = {};
    for (const c of spec.classes) {
      reducedDelta[label][c.key] = labelOf.get(spec.delta[b[0]][c.key]) ?? label;
    }
  }
  const reducedAccepting = blocks
    .filter((b) => b.some((s) => spec.accepting.includes(s)))
    .map((b) => classLabel(b));
  const reduced: DfaSpec = {
    ...spec,
    states: reducedStates,
    start: labelOf.get(spec.start) ?? spec.start,
    accepting: reducedAccepting,
    delta: reducedDelta,
    describe: (input, ok, st) =>
      ok
        ? `ACCEPTED: "${input || 'λ'}" ended in ${st} ∈ F of the reduced machine.`
        : `REJECTED: "${input || 'λ'}" ended in ${st} ∉ F of the reduced machine.`,
  };

  let wordsChecked = 0;
  let wordMismatches = 0;
  const classKeys = spec.classes.map((c) => c.key);
  const compare = (prefix: string[]) => {
    wordsChecked += 1;
    const before = spec.accepting.includes(simulateDfaKeys(spec, prefix));
    const after = reduced.accepting.includes(simulateDfaKeys(reduced, prefix));
    if (before !== after) wordMismatches += 1;
    if (prefix.length < 5) for (const k of classKeys) compare([...prefix, k]);
  };
  compare([]);

  return {
    reachable: live,
    unreachable: spec.states.filter((s) => !seen.has(s)),
    rounds,
    classes: blocks,
    reduced,
    merged: live.length - blocks.length,
    minimal: live.length === blocks.length,
    wordsChecked,
    wordMismatches,
  };
}

export interface DfaConformance {
  tested: number;
  maxLen: number;
  mismatches: { keys: string[]; expected: boolean; got: boolean }[];
  ok: boolean;
}

/** Enumerate every class-key word up to `maxLen` and compare the table against the language. */
export function checkDfaAgainstLanguage(spec: DfaSpec, maxLen = 5): DfaConformance {
  const keys = spec.classes.map((c) => c.key);
  const mismatches: DfaConformance['mismatches'] = [];
  let tested = 0;
  const walk = (prefix: string[]) => {
    tested += 1;
    const got = spec.accepting.includes(simulateDfaKeys(spec, prefix));
    const expected = spec.acceptsKeys(prefix);
    if (got !== expected) mismatches.push({ keys: [...prefix], expected, got });
    if (prefix.length < maxLen) {
      for (const k of keys) walk([...prefix, k]);
    }
  };
  walk([]);
  return { tested, maxLen, mismatches, ok: mismatches.length === 0 };
}

export type NfaId = 'secondLast1' | 'begins11' | 'union00or11';

/** The free-move symbol. */
export const NFA_EPS = 'ε';

/**
 * A nondeterministic acceptor. `delta[state][key]` is a *set* of targets (possibly
 * empty), and `epsilon[state]` lists the states reachable without consuming input.
 * `acceptsKeys` is the language written independently of the table, so an edited
 * machine can be checked against what it is supposed to accept.
 */
export interface NfaSpec {
  /** `'regex'` marks the machine Thompson construction built from an expression. */
  id: NfaId | 'regex';
  title: string;
  language: string;
  why: string;
  classes: DfaAlphabetClass[];
  states: string[];
  start: string;
  accepting: string[];
  delta: Record<string, Record<string, string[]>>;
  epsilon: Record<string, string[]>;
  alphabetError: string;
  acceptsKeys: (keys: readonly string[]) => boolean;
}

const NFA_BIT_ERROR = 'Input alphabet I = {0, 1}. Enter only 0 and 1 characters.';
const nfaSecondLastIs1 = (keys: readonly string[]) =>
  keys.length >= 2 && keys[keys.length - 2] === '1';
const nfaBeginsWith11 = (keys: readonly string[]) =>
  keys.length >= 2 && keys[0] === '1' && keys[1] === '1';
const nfaUnionOracle = (keys: readonly string[]) => has00(keys) || nfaBeginsWith11(keys);

export const NFA_SPECS: Record<NfaId, NfaSpec> = {
  secondLast1: {
    id: 'secondLast1',
    title: 'Course NFA — the 2nd-to-last symbol is 1 (Ticket 6, Q1)',
    language: 'L = { w ∈ {0,1}* | the second-to-last symbol of w is "1" }',
    why: 'This is the machine from the ticket’s worked example, and the subset table below reproduces its A, B, C, D rows in the same order.',
    classes: binaryClasses,
    states: ['s₀', 's₁', 's₂'],
    start: 's₀',
    accepting: ['s₂'],
    delta: {
      's₀': { '0': ['s₀'], '1': ['s₀', 's₁'] },
      's₁': { '0': ['s₂'], '1': ['s₂'] },
      's₂': { '0': [], '1': [] },
    },
    epsilon: {},
    alphabetError: NFA_BIT_ERROR,
    acceptsKeys: nfaSecondLastIs1,
  },
  begins11: {
    id: 'begins11',
    title: 'NFA for binary strings beginning with "11"',
    language: 'L = { w ∈ {0,1}* | w starts with the factor "11" }',
    why: 'A wrong first bit leaves no branch alive at all, so the construction has to invent the dead subset ∅ to stay a total function.',
    classes: binaryClasses,
    states: ['s₀', 's₁', 's₂'],
    start: 's₀',
    accepting: ['s₂'],
    delta: {
      's₀': { '0': [], '1': ['s₁'] },
      's₁': { '0': [], '1': ['s₂'] },
      's₂': { '0': ['s₂'], '1': ['s₂'] },
    },
    epsilon: {},
    alphabetError: NFA_BIT_ERROR,
    acceptsKeys: nfaBeginsWith11,
  },
  union00or11: {
    id: 'union00or11',
    title: 'ε-NFA for "contains 00" OR "begins with 11"',
    language: 'L = { w ∈ {0,1}* | "00" occurs in w } ∪ { w | w starts with "11" }',
    why: 'The union construction: s₀ spends one ε-move to choose which half of the language it will try, and the ε-closure of s₀ is already two states wide before any input is read.',
    classes: binaryClasses,
    states: ['s₀', 's₁', 's₂', 's₃', 's₄', 's₅', 's₆'],
    start: 's₀',
    accepting: ['s₃', 's₆'],
    delta: {
      's₀': { '0': [], '1': [] },
      's₁': { '0': ['s₁', 's₂'], '1': ['s₁'] },
      's₂': { '0': ['s₃'], '1': [] },
      's₃': { '0': ['s₃'], '1': ['s₃'] },
      's₄': { '0': [], '1': ['s₅'] },
      's₅': { '0': [], '1': ['s₆'] },
      's₆': { '0': ['s₆'], '1': ['s₆'] },
    },
    epsilon: { 's₀': ['s₁', 's₄'] },
    alphabetError: NFA_BIT_ERROR,
    acceptsKeys: nfaUnionOracle,
  },
};

const stateOrder = (spec: NfaSpec) => {
  const idx = new Map<string, number>();
  spec.states.forEach((s, i) => idx.set(s, i));
  return idx;
};

/** Drop unknown names, de-duplicate, and put the set back in the machine's own state order. */
export const orderNfaStates = (spec: NfaSpec, list: readonly string[]): string[] => {
  const idx = stateOrder(spec);
  return Array.from(new Set(list.filter((s) => idx.has(s)))).sort(
    (a, b) => (idx.get(a) as number) - (idx.get(b) as number)
  );
};

/** Every state reachable from `seeds` by zero or more free moves (the seeds themselves included). */
export function nfaEpsilonClosure(spec: NfaSpec, seeds: readonly string[]): string[] {
  const idx = stateOrder(spec);
  const seen = new Set<string>(orderNfaStates(spec, seeds));
  const queue = Array.from(seen);
  while (queue.length > 0) {
    const s = queue.shift() as string;
    for (const t of spec.epsilon[s] ?? []) {
      if (idx.has(t) && !seen.has(t)) {
        seen.add(t);
        queue.push(t);
      }
    }
  }
  return orderNfaStates(spec, Array.from(seen));
}

export function nfaAcceptingSubset(spec: NfaSpec, set: readonly string[]): boolean {
  return set.some((s) => spec.accepting.includes(s));
}

/** Shortest accepting run as interleaved tokens: `s₀, ε, s₁, 0, s₂, 1, s₃`. */
export function nfaWitnessPath(spec: NfaSpec, keys: readonly string[]): string[] | null {
  const keyOf = (ch: string) => {
    for (const c of spec.classes) if (c.match(ch)) return c.key;
    return null;
  };
  const node = (state: string, pos: number) => `${state}|${pos}`;
  const start = node(spec.start, 0);
  const parents = new Map<string, { prev: string; label: string }>();
  parents.set(start, { prev: '', label: '' });
  const queue = [start];
  let goal: string | null = null;
  while (queue.length > 0) {
    const cur = queue.shift() as string;
    const split = cur.lastIndexOf('|');
    const state = cur.slice(0, split);
    const pos = Number(cur.slice(split + 1));
    if (pos === keys.length && spec.accepting.includes(state)) {
      goal = cur;
      break;
    }
    const edges: { to: string; label: string; nextPos: number }[] = [];
    for (const t of spec.epsilon[state] ?? []) edges.push({ to: t, label: NFA_EPS, nextPos: pos });
    if (pos < keys.length) {
      const key = keyOf(keys[pos]);
      if (key) for (const t of spec.delta[state][key] ?? []) edges.push({ to: t, label: key, nextPos: pos + 1 });
    }
    for (const ed of edges) {
      if (!spec.states.includes(ed.to)) continue;
      const nx = node(ed.to, ed.nextPos);
      if (!parents.has(nx)) {
        parents.set(nx, { prev: cur, label: ed.label });
        queue.push(nx);
      }
    }
  }
  if (goal === null) return null;
  const tokens: string[] = [];
  let cur = goal;
  while (cur !== start) {
    const p = parents.get(cur) as { prev: string; label: string };
    const state = cur.slice(0, cur.lastIndexOf('|'));
    tokens.unshift(state);
    tokens.unshift(p.label);
    cur = p.prev;
  }
  tokens.unshift(spec.start);
  return tokens;
}

export interface NfaRunStep {
  index: number;
  symbol: string;
  key: string;
  before: string[];
  move: string[];
  after: string[];
  branches: number;
  hasFinal: boolean;
}

export interface NfaRun {
  valid: boolean;
  error?: string;
  accepted: boolean;
  steps: NfaRunStep[];
  startSet: string[];
  finalSet: string[];
  witness: string[] | null;
  summary: string;
}

const setText = (set: readonly string[]) => (set.length === 0 ? '∅' : `{${set.join(', ')}}`);

/** Run a word on the NFA: after each symbol the machine sits in a *set* of states. */
export function runNfaSpec(spec: NfaSpec, rawInput: string): NfaRun {
  const input = rawInput.trim();
  const keys = input.split('');
  const startSet = nfaEpsilonClosure(spec, [spec.start]);
  let set = startSet;
  const steps: NfaRunStep[] = [];
  for (let i = 0; i < keys.length; i++) {
    const key = spec.classes.find((c) => c.match(keys[i]))?.key;
    if (!key) {
      return {
        valid: false,
        error: spec.alphabetError,
        accepted: false,
        steps: [],
        startSet,
        finalSet: startSet,
        witness: null,
        summary: 'Invalid input symbol',
      };
    }
    const move = orderNfaStates(
      spec,
      set.flatMap((s) => spec.delta[s][key] ?? [])
    );
    const after = nfaEpsilonClosure(spec, move);
    steps.push({
      index: i + 1,
      symbol: keys[i],
      key,
      before: set,
      move,
      after,
      branches: move.length,
      hasFinal: nfaAcceptingSubset(spec, after),
    });
    set = after;
  }
  const accepted = nfaAcceptingSubset(spec, set);
  const witness = accepted ? nfaWitnessPath(spec, keys) : null;
  return {
    valid: true,
    accepted,
    steps,
    startSet,
    finalSet: set,
    witness,
    summary: accepted
      ? `ACCEPTED: after "${input || 'λ'}" the live set is ${setText(set)}, which holds ${set
          .filter((s) => spec.accepting.includes(s))
          .join(' + ')} ∈ F.`
      : `REJECTED: after "${input || 'λ'}" the live set is ${setText(set)} and no state in it is final.`,
  };
}

export function runNfa(machine: NfaId, rawInput: string): NfaRun {
  return runNfaSpec(NFA_SPECS[machine], rawInput);
}

export interface SubsetRow {
  name: string;
  subset: string[];
  label: string;
  accepting: boolean;
  dead: boolean;
  targets: Record<string, string>;
  discovered: number;
}

export interface SubsetConstruction {
  rows: SubsetRow[];
  startName: string;
  keys: string[];
  deadReached: boolean;
  /** Shortest class-key word that leaves the NFA with no live branch at all. */
  deadWord: string[] | null;
  epsAtStart: number;
  epsUsed: boolean;
}

const NAMES = 'ABCDEFGHIJKLMNOP';

/**
 * Subset construction, in the order a student would fill the table: BFS from the
 * ε-closure of the start state, one new row per subset actually reached. The empty
 * subset gets its own row named ∅ because a DFA must answer for every symbol.
 */
export function subsetConstruction(spec: NfaSpec): SubsetConstruction {
  const keys = spec.classes.map((c) => c.key);
  const startSet = nfaEpsilonClosure(spec, [spec.start]);
  const rows: SubsetRow[] = [];
  const byKey = new Map<string, SubsetRow>();
  let letters = 0;
  const register = (subset: string[]): SubsetRow => {
    const label = setText(subset);
    const hit = byKey.get(label);
    if (hit) return hit;
    const dead = subset.length === 0;
    const name = dead ? '∅' : NAMES[letters] ?? `X${letters}`;
    if (!dead) letters += 1;
    const row: SubsetRow = {
      name,
      subset,
      label,
      accepting: nfaAcceptingSubset(spec, subset),
      dead,
      targets: {},
      discovered: rows.length,
    };
    rows.push(row);
    byKey.set(label, row);
    return row;
  };
  const startRow = register(startSet);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    for (const key of keys) {
      const move = orderNfaStates(
        spec,
        row.subset.flatMap((s) => spec.delta[s][key] ?? [])
      );
      const next = register(nfaEpsilonClosure(spec, move));
      row.targets[key] = next.name;
    }
  }
  const epsUsed = spec.states.some(
    (s) => nfaEpsilonClosure(spec, [s]).length > 1 || (spec.epsilon[s]?.length ?? 0) > 0
  );
  const deadRow = rows.find((r) => r.dead);
  let deadWord: string[] | null = null;
  if (deadRow) {
    const seen = new Set<string>([startRow.name]);
    let frontier: { name: string; word: string[] }[] = [{ name: startRow.name, word: [] }];
    while (frontier.length > 0 && deadWord === null) {
      const nextFrontier: { name: string; word: string[] }[] = [];
      for (const node of frontier) {
        const row = rows.find((r) => r.name === node.name) as SubsetRow;
        for (const key of keys) {
          const target = row.targets[key];
          if (target === deadRow.name) {
            deadWord = [...node.word, key];
            break;
          }
          if (!seen.has(target)) {
            seen.add(target);
            nextFrontier.push({ name: target, word: [...node.word, key] });
          }
        }
        if (deadWord !== null) break;
      }
      frontier = nextFrontier;
    }
  }
  return {
    rows,
    startName: startRow.name,
    keys,
    deadReached: Boolean(deadRow),
    deadWord,
    epsAtStart: startSet.length - 1,
    epsUsed,
  };
}

/** The same machine as a complete DFA, so `minimizeDfa` and the word sweep can run on it. */
export function subsetToDfaSpec(spec: NfaSpec, built = subsetConstruction(spec)): DfaSpec {
  const delta: Record<string, Record<string, string>> = {};
  for (const row of built.rows) delta[row.name] = { ...row.targets };
  return {
    id: 'derived',
    title: `Subset-construction DFA for ${spec.title}`,
    language: spec.language,
    classes: spec.classes,
    states: built.rows.map((r) => r.name),
    start: built.startName,
    accepting: built.rows.filter((r) => r.accepting).map((r) => r.name),
    delta,
    alphabetError: spec.alphabetError,
    acceptsKeys: spec.acceptsKeys,
    describe: (input, ok, st) =>
      ok
        ? `ACCEPTED: "${input || 'λ'}" ends in subset ${st} ∈ F of the derived DFA.`
        : `REJECTED: "${input || 'λ'}" ends in subset ${st} ∉ F of the derived DFA.`,
  };
}

/** The live set after reading class keys, without going through characters. */
export function nfaSetAfterKeys(spec: NfaSpec, keys: readonly string[]): string[] {
  let set = nfaEpsilonClosure(spec, [spec.start]);
  for (const key of keys) {
    set = nfaEpsilonClosure(spec, set.flatMap((s) => spec.delta[s][key] ?? []));
  }
  return set;
}

/** Enumerate every word up to `maxLen` and compare the NFA's set-run against the language. */
export function checkNfaAgainstLanguage(spec: NfaSpec, maxLen = 5): DfaConformance {
  const keys = spec.classes.map((c) => c.key);
  const mismatches: DfaConformance['mismatches'] = [];
  let tested = 0;
  const walk = (prefix: string[]) => {
    tested += 1;
    const got = nfaAcceptingSubset(spec, nfaSetAfterKeys(spec, prefix));
    const expected = spec.acceptsKeys(prefix);
    if (got !== expected) mismatches.push({ keys: [...prefix], expected, got });
    if (prefix.length < maxLen) for (const k of keys) walk([...prefix, k]);
  };
  walk([]);
  return { tested, maxLen, mismatches, ok: mismatches.length === 0 };
}

/* ------------------------------------------------------------------ *
 * Regular expressions → ε-NFA (Thompson construction) — Ticket 9 Q1.
 * ------------------------------------------------------------------ */

const NFA_SUBS = '₀₁₂₃₄₅₆₇₈₉';
const nfaSub = (n: number) =>
  String(n)
    .split('')
    .map((d) => NFA_SUBS[Number(d)])
    .join('');

/** Course Kleene syntax: `+` (also `|` or `∪`) union, juxtaposition concatenation, `*` closure, `λ`/`ε` the empty word, `∅` the empty language. */
export type RegexNode =
  | { kind: 'empty' }
  | { kind: 'none' }
  | { kind: 'letter'; ch: string }
  | { kind: 'concat'; left: RegexNode; right: RegexNode }
  | { kind: 'union'; left: RegexNode; right: RegexNode }
  | { kind: 'star'; child: RegexNode };

export type RegexParse =
  | { ok: true; ast: RegexNode; letters: string[]; source: string }
  | { ok: false; error: string };

const REGEX_SPACES = ' \t\n\r';
const REGEX_UNION_CHARS = ['+', '|', '∪'];
const REGEX_LAMBDA_CHARS = ['λ', 'ε'];
const REGEX_UNSUPPORTED = ['?', '∧', '∘', '{', '}', '[', ']', ','];
const REGEX_NONE_CHARS = ['∅'];

/**
 * Recursive-descent parser: union binds loosest, then concatenation, then `*`.
 * Anything the course does not use (`?`, character classes) is refused with
 * the position it occurred at rather than silently reinterpreted.
 */
export function parseRegex(raw: string): RegexParse {
  const src = raw.replace(/·/g, ' ').trim();
  if (!src) return { ok: false, error: 'Type an expression first, for example (0 + 1)*1(0 + 1).' };
  const at = (k: number) => (k < src.length ? src[k] : '');
  const isUnion = (c: string) => REGEX_UNION_CHARS.includes(c);
  try {
    let i = 0;
    const skip = () => {
      while (i < src.length && REGEX_SPACES.includes(src[i])) i += 1;
    };
    const fail = (msg: string) => {
      throw new Error(`${msg} (at position ${i + 1} of “${src}”)`);
    };
    const parseAtom = (): RegexNode => {
      skip();
      const c = at(i);
      if (c === '') fail('the expression stops before an operand');
      if (c === ')') fail('a “)” has nothing to close');
      if (c === '*') fail('a “*” has nothing to repeat');
      if (isUnion(c)) fail('two operators in a row');
      if (REGEX_UNSUPPORTED.includes(c)) fail(`“${c}” is not part of this syntax`);
      i += 1;
      if (c === '(') {
        const inner = parseExpr();
        skip();
        if (at(i) !== ')') fail('a “(” was never closed');
        i += 1;
        return inner;
      }
      if (REGEX_LAMBDA_CHARS.includes(c)) return { kind: 'empty' };
      if (REGEX_NONE_CHARS.includes(c)) return { kind: 'none' };
      return { kind: 'letter', ch: c };
    };
    const parseRepeat = (): RegexNode => {
      let node = parseAtom();
      for (;;) {
        skip();
        if (at(i) !== '*') break;
        i += 1;
        node = { kind: 'star', child: node };
      }
      return node;
    };
    const parseConcat = (): RegexNode => {
      let left = parseRepeat();
      for (;;) {
        skip();
        const c = at(i);
        if (c === '' || c === ')' || isUnion(c)) break;
        left = { kind: 'concat', left, right: parseRepeat() };
      }
      return left;
    };
    function parseExpr(): RegexNode {
      let left = parseConcat();
      for (;;) {
        skip();
        if (!isUnion(at(i))) break;
        i += 1;
        left = { kind: 'union', left, right: parseConcat() };
      }
      return left;
    }
    const ast = parseExpr();
    skip();
    if (i < src.length) fail(`unexpected “${at(i)}”`);
    const letters: string[] = [];
    const collect = (node: RegexNode) => {
      if (node.kind === 'letter') {
        if (!letters.includes(node.ch)) letters.push(node.ch);
      } else if (node.kind === 'concat' || node.kind === 'union') {
        collect(node.left);
        collect(node.right);
      } else if (node.kind === 'star') collect(node.child);
    };
    collect(ast);
    letters.sort();
    return { ok: true, ast, letters, source: src };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

/** Re-print a parse tree with the minimum parentheses, so a precedence slip is visible. */
const regexPrec = (node: RegexNode) =>
  node.kind === 'union' ? 1 : node.kind === 'concat' ? 2 : node.kind === 'star' ? 3 : 4;

const regexPrint = (node: RegexNode, minPrec: number): string => {
  let body: string;
  if (node.kind === 'empty') body = 'λ';
  else if (node.kind === 'none') body = '∅';
  else if (node.kind === 'letter') body = node.ch;
  else if (node.kind === 'union')
    body = `${regexPrint(node.left, 2)} + ${regexPrint(node.right, 2)}`;
  else if (node.kind === 'concat')
    body = `${regexPrint(node.left, 2)}${regexPrint(node.right, 2)}`;
  else body = `${regexPrint(node.child, 3)}*`;
  return regexPrec(node) < minPrec ? `(${body})` : body;
};

export const regexText = (node: RegexNode): string => regexPrint(node, 1);

const sortedSet = (list: number[]) => Array.from(new Set(list)).sort((a, b) => a - b);

/** Positions in `keys` that `node` can land on when it starts reading at index `from`. */
function regexEnds(node: RegexNode, keys: readonly string[], from: number): number[] {
  switch (node.kind) {
    case 'empty':
      return [from];
    case 'none':
      return [];
    case 'letter':
      return keys[from] === node.ch ? [from + 1] : [];
    case 'concat': {
      const out: number[] = [];
      for (const p of regexEnds(node.left, keys, from)) out.push(...regexEnds(node.right, keys, p));
      return sortedSet(out);
    }
    case 'union':
      return sortedSet([
        ...regexEnds(node.left, keys, from),
        ...regexEnds(node.right, keys, from),
      ]);
    case 'star': {
      const seen = new Set<number>([from]);
      const queue = [from];
      while (queue.length > 0) {
        const p = queue.shift() as number;
        for (const q of regexEnds(node.child, keys, p)) {
          if (!seen.has(q)) {
            seen.add(q);
            queue.push(q);
          }
        }
      }
      return Array.from(seen).sort((a, b) => a - b);
    }
  }
}

/**
 * Direct membership test on the syntax tree. Written without states, ε-moves or
 * subset construction so that it can serve as an independent oracle for the
 * machine `regexThompson` builds from the same tree.
 */
export const regexAcceptsKeys = (node: RegexNode, keys: readonly string[]): boolean =>
  regexEnds(node, keys, 0).includes(keys.length);

export interface RegexNfaParts {
  states: string[];
  start: string;
  accepting: string[];
  delta: Record<string, Record<string, string[]>>;
  epsilon: Record<string, string[]>;
}

/** One two-state fragment per operator, glued together with ε-moves. */
export function regexThompson(ast: RegexNode, letters: readonly string[]): RegexNfaParts {
  let count = 0;
  const fresh = () => `p${nfaSub((count += 1))}`;
  const free: Record<string, string[]> = {};
  const moves: Record<string, Record<string, string[]>> = {};
  const link = (list: Record<string, string[]>, from: string, to: string) => {
    if (!list[from]) list[from] = [];
    if (!list[from].includes(to)) list[from].push(to);
  };
  const build = (node: RegexNode): { from: string; to: string } => {
    switch (node.kind) {
      case 'empty': {
        const from = fresh();
        const to = fresh();
        link(free, from, to);
        return { from, to };
      }
      case 'none': {
        // ∅ is a fragment whose far end is simply unreachable: no ε-move, no letter move.
        const from = fresh();
        const to = fresh();
        return { from, to };
      }
      case 'letter': {
        const from = fresh();
        const to = fresh();
        if (!moves[from]) moves[from] = {};
        moves[from][node.ch] = [to];
        return { from, to };
      }
      case 'concat': {
        const left = build(node.left);
        const right = build(node.right);
        link(free, left.to, right.from);
        return { from: left.from, to: right.to };
      }
      case 'union': {
        const from = fresh();
        const to = fresh();
        const left = build(node.left);
        const right = build(node.right);
        link(free, from, left.from);
        link(free, from, right.from);
        link(free, left.to, to);
        link(free, right.to, to);
        return { from, to };
      }
      case 'star': {
        const from = fresh();
        const to = fresh();
        const inner = build(node.child);
        link(free, from, inner.from);
        link(free, from, to);
        link(free, inner.to, inner.from);
        link(free, inner.to, to);
        return { from, to };
      }
    }
  };
  const top = build(ast);
  const states: string[] = [];
  for (let k = 1; k <= count; k += 1) states.push(`p${nfaSub(k)}`);
  const delta: Record<string, Record<string, string[]>> = {};
  for (const s of states) {
    delta[s] = Object.fromEntries(letters.map((ch) => [ch, moves[s]?.[ch] ? [...moves[s][ch]] : []]));
  }
  const epsilon: Record<string, string[]> = {};
  for (const s of states) if (free[s]) epsilon[s] = [...free[s]];
  return { states, start: top.from, accepting: [top.to], delta, epsilon };
}

export type RegexSpecResult =
  | { ok: true; spec: NfaSpec; ast: RegexNode; letters: string[] }
  | { ok: false; error: string };

/** The machine the course would draw for `R`, wrapped as an `NfaSpec` so every NFA tool accepts it. */
export function regexToNfaSpec(
  raw: string,
  opts?: { title?: string; why?: string }
): RegexSpecResult {
  const parsed = parseRegex(raw);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  if (parsed.letters.length === 0)
    return {
      ok: false,
      error: 'The expression names no input symbol — add at least one letter, such as 0 or 1.',
    };
  const r = regexText(parsed.ast);
  const parts = regexThompson(parsed.ast, parsed.letters);
  const alphabet = `{${parsed.letters.join(', ')}}`;
  return {
    ok: true,
    ast: parsed.ast,
    letters: parsed.letters,
    spec: {
      id: 'regex',
      title: opts?.title ?? `R = ${r}`,
      language: `L = { w ∈ ${alphabet}* | w matches R = ${r} }`,
      why:
        opts?.why ??
        'Thompson construction: every operator contributes its own two-state fragment, glued together with ε-moves, so the machine is written mechanically from the expression.',
      classes: parsed.letters.map((ch) => ({ key: ch, match: (c: string) => c === ch })),
      states: parts.states,
      start: parts.start,
      accepting: parts.accepting,
      delta: parts.delta,
      epsilon: parts.epsilon,
      alphabetError: `Input alphabet I = ${alphabet}. Enter only ${parsed.letters.join(', ')} characters.`,
      acceptsKeys: (keys) => regexAcceptsKeys(parsed.ast, keys),
    },
  };
}

/** Expressions the course itself writes down, with the language each one stands for. */
export const REGEX_PRESETS: Array<{ src: string; caption: string }> = [
  { src: '(0 + 1)*1(0 + 1)', caption: 'the 2nd-to-last symbol is 1 — Ticket 6 Q1’s language' },
  { src: '(0 + 1(01*0)*1)*', caption: 'the ticket’s R for binary words divisible by 3 (Ticket 9 Q1)' },
  { src: '(0 + 1)*00(0 + 1)*', caption: 'words containing the factor 00' },
  { src: '11(0 + 1)*', caption: 'words beginning with 11' },
];

/**
 * Language identities applied bottom-up: ∅ and λ vanish, `x + x` collapses, and a
 * doubled star is written once. Without this the elimination output grows at every
 * step and stops resembling anything a student would copy.
 */
export function simplifyRegex(node: RegexNode): RegexNode {
  if (node.kind === 'union') {
    const left = simplifyRegex(node.left);
    const right = simplifyRegex(node.right);
    if (left.kind === 'none') return right;
    if (right.kind === 'none') return left;
    if (regexText(left) === regexText(right)) return left;
    return { kind: 'union', left, right };
  }
  if (node.kind === 'concat') {
    const left = simplifyRegex(node.left);
    const right = simplifyRegex(node.right);
    if (left.kind === 'none' || right.kind === 'none') return { kind: 'none' };
    if (left.kind === 'empty') return right;
    if (right.kind === 'empty') return left;
    return { kind: 'concat', left, right };
  }
  if (node.kind === 'star') {
    const child = simplifyRegex(node.child);
    if (child.kind === 'none' || child.kind === 'empty') return { kind: 'empty' };
    if (child.kind === 'star') return child;
    return { kind: 'star', child };
  }
  return node;
}

export interface GnfaRow {
  from: string;
  to: string;
  text: string;
}

export interface GnfaStep {
  removed: string;
  detail: string;
  loop: string;
  merged: number;
}

export interface GnfaStage {
  /** States already eliminated, in the order they left the picture. */
  removed: string[];
  /** States still on screen. */
  live: string[];
  /** The generalized automaton as arrow labels after those removals. */
  rows: GnfaRow[];
  /** The S → E label so far: the answer once nothing is left to remove. */
  ast: RegexNode;
  expression: string;
  done: boolean;
}

export interface GnfaResult {
  ast: RegexNode;
  expression: string;
  steps: GnfaStep[];
  stages: GnfaStage[];
  order: string[];
  letters: string[];
}

/**
 * State elimination — ticket 9's "automaton → expression" half of Kleene's theorem.
 * The DFA is widened into a generalized automaton: one λ arrow S → start, one λ arrow
 * f → E for each accepting state, and between the real states one arrow per letter
 * labelled with that letter. Then each state is removed in turn and every path that
 * went through it is folded into `R(p,q) + R(p,m)·R(m,m)*·R(m,q)`. When no state is
 * left, the single S → E label is a regular expression for L(spec).
 */
export function dfaToRegex(spec: DfaSpec, order?: string[]): GnfaResult {
  const GNFA_START = '#S';
  const GNFA_END = '#E';
  const show = (n: string) => (n === GNFA_START ? 'S' : n === GNFA_END ? 'E' : n);
  const keyOf = (a: string, b: string) => `${a}>${b}`;
  const labels = new Map<string, RegexNode>();
  const NONE: RegexNode = { kind: 'none' };
  const get = (a: string, b: string) => labels.get(keyOf(a, b)) ?? NONE;
  const put = (a: string, b: string, node: RegexNode) => labels.set(keyOf(a, b), node);

  const letters = spec.classes.map((c) => c.key);
  put(GNFA_START, spec.start, { kind: 'empty' });
  for (const p of spec.states) {
    for (const c of spec.classes) {
      const q = spec.delta[p][c.key];
      const leg: RegexNode = { kind: 'letter', ch: c.key };
      const prior = get(p, q);
      put(p, q, prior.kind === 'none' ? leg : simplifyRegex({ kind: 'union', left: prior, right: leg }));
    }
    if (spec.accepting.includes(p)) {
      const prior = get(p, GNFA_END);
      put(
        p,
        GNFA_END,
        prior.kind === 'none'
          ? { kind: 'empty' }
          : simplifyRegex({ kind: 'union', left: prior, right: { kind: 'empty' } })
      );
    }
  }

  // A chosen order is completed with whatever the student did not tap, so a
  // half-picked sequence still eliminates the whole machine.
  const picked = (order ?? []).filter((s) => spec.states.includes(s));
  const queue = [...picked, ...spec.states.filter((s) => !picked.includes(s))];

  const liveOf = (removedCount: number) => spec.states.filter((s) => !queue.slice(0, removedCount).includes(s));
  const snapshot = (removedCount: number): GnfaRow[] => {
    const nodes = [GNFA_START, ...liveOf(removedCount), GNFA_END];
    const rows: GnfaRow[] = [];
    for (const a of nodes)
      for (const b of nodes) {
        const node = get(a, b);
        if (node.kind === 'none') continue;
        rows.push({ from: show(a), to: show(b), text: regexText(node) });
      }
    return rows;
  };
  const stageAt = (removed: string[]): GnfaStage => {
    const ast = simplifyRegex(get(GNFA_START, GNFA_END));
    return {
      removed: [...removed],
      live: spec.states.filter((s) => !removed.includes(s)),
      rows: snapshot(removed.length),
      ast,
      expression: regexText(ast),
      done: removed.length === spec.states.length,
    };
  };

  const stages: GnfaStage[] = [stageAt([])];
  const steps: GnfaStep[] = [];
  const removedSoFar: string[] = [];
  for (const m of queue) {
    const nodes = [GNFA_START, ...spec.states.filter((s) => s !== m), GNFA_END];
    const self = get(m, m);
    let merged = 0;
    for (const p of nodes) {
      for (const q of nodes) {
        const into = get(p, m);
        const out = get(m, q);
        if (into.kind === 'none' || out.kind === 'none') continue;
        const through = simplifyRegex({
          kind: 'concat',
          left: { kind: 'concat', left: into, right: { kind: 'star', child: self } },
          right: out,
        });
        if (through.kind === 'none') continue;
        put(p, q, simplifyRegex({ kind: 'union', left: get(p, q), right: through }));
        merged += 1;
      }
    }
    let dropped = 0;
    for (const n of [GNFA_START, ...spec.states, GNFA_END]) {
      if (labels.delete(keyOf(m, n))) dropped += 1;
      if (labels.delete(keyOf(n, m))) dropped += 1;
    }
    removedSoFar.push(m);
    steps.push({
      removed: show(m),
      loop: regexText(self),
      merged,
      detail: `R(${show(m)},${show(m)}) = ${regexText(self)}, so ${show(m)}* stands for ${
        self.kind === 'none' ? 'only λ — nothing can be repeated here' : self.kind === 'empty' ? 'λ, so the loop is free' : 'any number of passes through ' + show(m)
      }. ${merged} arrow${merged === 1 ? ' was' : 's were'} merged by R(p,q) + R(p,${show(m)})·R(${show(
        m
      )},${show(m)})*·R(${show(m)},q) and the ${dropped} arrow${dropped === 1 ? '' : 's'} touching ${show(
        m
      )} left the picture.`,
    });
    stages.push(stageAt(removedSoFar));
  }

  const last = stages[stages.length - 1];
  return {
    ast: last.ast,
    expression: last.expression,
    steps,
    stages,
    order: queue.map(show),
    letters,
  };
}

export type MealyId = 'threeOnes' | 'unitDelay' | 'binaryAdder';

export interface MealyStep {
  index: number;
  inputSymbol: string;
  fromState: string;
  toState: string;
  outputSymbol: string;
}

export interface MealyResult {
  valid: boolean;
  error?: string;
  outputString: string;
  finalState: string;
  trace: MealyStep[];
  summary: string;
}

export function runMealy(machine: MealyId, rawInput: string): MealyResult {
  const input = rawInput.trim();
  const trace: MealyStep[] = [];

  if (machine === 'threeOnes') {
    if (!/^[01]{1,24}$/.test(input)) {
      return {
        valid: false,
        error: 'Enter 1–24 binary digits (0 and 1 only), e.g., 10111.',
        outputString: '',
        finalState: 'S0',
        trace: [],
        summary: 'Invalid input',
      };
    }
    const trans: Record<string, Record<string, [string, string]>> = {
      S0: { '0': ['S0', '0'], '1': ['S1', '0'] },
      S1: { '0': ['S0', '0'], '1': ['S2', '0'] },
      S2: { '0': ['S0', '0'], '1': ['S2', '1'] },
    };
    let state = 'S0';
    let out = '';
    for (let i = 0; i < input.length; i++) {
      const sym = input[i];
      const [next, emit] = trans[state][sym];
      trace.push({ index: i + 1, inputSymbol: sym, fromState: state, toState: next, outputSymbol: emit });
      state = next;
      out += emit;
    }
    return {
      valid: true,
      outputString: out,
      finalState: state,
      trace,
      summary: `Input "${input}" → Output "${out}" (prints 1 whenever three 1s appear in a row).`,
    };
  }

  if (machine === 'unitDelay') {
    if (!/^[01]{1,24}$/.test(input)) {
      return {
        valid: false,
        error: 'Enter 1–24 binary digits (0 and 1 only), e.g., 1101.',
        outputString: '',
        finalState: 'S0',
        trace: [],
        summary: 'Invalid input',
      };
    }
    // FSM-with-output Fig 4: S0 start (prints 0), S1 last=1 (prints 1), S2 last=0 (prints 0)
    const trans: Record<string, Record<string, [string, string]>> = {
      S0: { '1': ['S1', '0'], '0': ['S2', '0'] },
      S1: { '1': ['S1', '1'], '0': ['S2', '1'] },
      S2: { '1': ['S1', '0'], '0': ['S2', '0'] },
    };
    let state = 'S0';
    let out = '';
    for (let i = 0; i < input.length; i++) {
      const sym = input[i];
      const [next, emit] = trans[state][sym];
      trace.push({ index: i + 1, inputSymbol: sym, fromState: state, toState: next, outputSymbol: emit });
      state = next;
      out += emit;
    }
    return {
      valid: true,
      outputString: out,
      finalState: state,
      trace,
      summary: `Unit-Delay shift: "${input}" → "${out}" (prints 0 first, then delays each bit by 1 step).`,
    };
  }

  // Serial Binary Adder: accepts "110101 + 010110" or "110101,010110"
  const match = input.match(/^([01]{1,12})\s*[+,]\s*([01]{1,12})$/);
  if (!match) {
    return {
      valid: false,
      error: 'Enter two binary numbers separated by "+" (e.g., 110101 + 010110 for 53 + 22).',
      outputString: '',
      finalState: 'n',
      trace: [],
      summary: 'Invalid input',
    };
  }
  const len = Math.max(match[1].length, match[2].length);
  const aPad = match[1].padStart(len, '0');
  const bPad = match[2].padStart(len, '0');
  const trans: Record<string, Record<string, [string, string]>> = {
    n: { '00': ['n', '0'], '01': ['n', '1'], '10': ['n', '1'], '11': ['c', '0'], b: ['s', '0'] },
    c: { '00': ['n', '1'], '01': ['c', '0'], '10': ['c', '0'], '11': ['c', '1'], b: ['s', '1'] },
  };
  let state = 'n';
  const bitsLsb: string[] = [];
  for (let i = 0; i < len; i++) {
    const pair = `${aPad[len - 1 - i]}${bPad[len - 1 - i]}`;
    const [next, emit] = trans[state][pair];
    trace.push({ index: i + 1, inputSymbol: pair, fromState: state, toState: next, outputSymbol: emit });
    state = next;
    bitsLsb.push(emit);
  }
  // Final blank b prints remaining carry and moves to stop state s
  const [finalSt, carryOut] = trans[state].b;
  trace.push({
    index: len + 1,
    inputSymbol: 'b (end)',
    fromState: state,
    toState: finalSt,
    outputSymbol: carryOut,
  });
  if (carryOut === '1') bitsLsb.push('1');
  const sumBin = bitsLsb.reverse().join('');
  const aDec = parseInt(aPad, 2);
  const bDec = parseInt(bPad, 2);
  const sumDec = parseInt(sumBin, 2);
  return {
    valid: true,
    outputString: sumBin,
    finalState: finalSt,
    trace,
    summary: `${aPad}₂ (${aDec}) + ${bPad}₂ (${bDec}) = ${sumBin}₂ (${sumDec}₁₀) adding from rightmost bit first.`,
  };
}

/* ------------------------------------------------------------------ *
 * Mealy ⇄ Moore conversion by state splitting — Ticket 10 Q1.
 * ------------------------------------------------------------------ */

/**
 * A Mealy transducer as a plain table. The ticket-10 "01" detector, the ticket-4
 * three-in-a-row detector and the lecture's unit-delay machine are all single-alphabet
 * transducers, so they convert mechanically; the serial adder reads two bits per tick and
 * is left to `runMealy`.
 */
export type MealyTableId = 'edge01' | 'threeOnes' | 'unitDelay';

export interface MealyTable {
  id: MealyTableId;
  title: string;
  why: string;
  inputs: string[];
  outputs: string[];
  states: string[];
  start: string;
  delta: Record<string, Record<string, string>>;
  gamma: Record<string, Record<string, string>>;
}

export interface MooreTable {
  id: string;
  title: string;
  inputs: string[];
  outputs: string[];
  states: string[];
  start: string;
  delta: Record<string, Record<string, string>>;
  output: Record<string, string>;
}

export const MEALY_TABLES: Record<MealyTableId, MealyTable> = {
  edge01: {
    id: 'edge01',
    title: 'Mealy “01” detector (Ticket 10 Q1)',
    why: 'The two-machine comparison the ticket converts by hand: s₁ remembers that the last bit was 0, so reading 1 there is the rising edge.',
    inputs: ['0', '1'],
    outputs: ['0', '1'],
    states: ['s₀', 's₁'],
    start: 's₀',
    delta: { 's₀': { '0': 's₁', '1': 's₀' }, 's₁': { '0': 's₁', '1': 's₀' } },
    gamma: { 's₀': { '0': '0', '1': '0' }, 's₁': { '0': '0', '1': '1' } },
  },
  threeOnes: {
    id: 'threeOnes',
    title: 'Three consecutive 1s (Ticket 4 Q1)',
    why: 'S2 means “two 1s seen”; it is entered with output 0 on the way in and with output 1 on the way around, so S2 is the state that splits.',
    inputs: ['0', '1'],
    outputs: ['0', '1'],
    states: ['S0', 'S1', 'S2'],
    start: 'S0',
    delta: {
      S0: { '0': 'S0', '1': 'S1' },
      S1: { '0': 'S0', '1': 'S2' },
      S2: { '0': 'S0', '1': 'S2' },
    },
    gamma: {
      S0: { '0': '0', '1': '0' },
      S1: { '0': '0', '1': '0' },
      S2: { '0': '0', '1': '1' },
    },
  },
  unitDelay: {
    id: 'unitDelay',
    title: 'Unit delay x₁…x_k ↦ 0x₁…x_{k−1} (FSM-with-output lecture)',
    why: 'Nothing ever returns to S0, so S0 has no incoming output at all and simply takes the machine’s leading 0.',
    inputs: ['0', '1'],
    outputs: ['0', '1'],
    states: ['S0', 'S1', 'S2'],
    start: 'S0',
    delta: {
      S0: { '0': 'S2', '1': 'S1' },
      S1: { '0': 'S2', '1': 'S1' },
      S2: { '0': 'S2', '1': 'S1' },
    },
    gamma: {
      S0: { '0': '0', '1': '0' },
      S1: { '0': '1', '1': '1' },
      S2: { '0': '0', '1': '0' },
    },
  },
};

export interface MooreSplitRow {
  state: string;
  incoming: string[];
  action: 'keep' | 'split';
  copies: string[];
  note: string;
}

export interface MealyToMooreResult {
  moore: MooreTable;
  splits: MooreSplitRow[];
  initialOutput: string;
  splitCount: number;
}

const copyName = (state: string, out: string) => `${state}/${out}`;

/**
 * State splitting: a Moore state may print only one symbol, so a Mealy state that is
 * entered with two different outputs must become two states, one per output. Every
 * arrow is then redirected to the copy matching the output it used to write. The start
 * state takes the machine’s first output symbol, which is why the Moore stream is the
 * Mealy stream with one extra symbol in front.
 */
export function mealyToMoore(m: MealyTable): MealyToMooreResult {
  const incoming = new Map<string, string[]>();
  for (const q of m.states) incoming.set(q, []);
  for (const p of m.states)
    for (const a of m.inputs) {
      const q = m.delta[p][a];
      const v = m.gamma[p][a];
      const list = incoming.get(q) ?? [];
      if (!list.includes(v)) list.push(v);
      incoming.set(q, list);
    }

  const initialOutput = m.outputs[0];
  const splits: MooreSplitRow[] = [];
  const plan: Array<{ state: string; copies: string[]; outs: string[] }> = [];
  const states: string[] = [];
  for (const q of m.states) {
    const seen = m.inputs
      .flatMap((a) => m.states.filter((p) => m.delta[p][a] === q).map((p) => m.gamma[p][a]))
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .sort();
    const outs = seen.length > 0 ? seen : [initialOutput];
    const copies = outs.map((v) => copyName(q, v));
    plan.push({ state: q, copies, outs });
    states.push(...copies);
    splits.push({
      state: q,
      incoming: seen,
      action: copies.length > 1 ? 'split' : 'keep',
      copies,
      note:
        copies.length > 1
          ? `${q} is entered writing ${outs.join(' and ')} — one Moore state cannot print both, so it becomes ${copies.join(' and ')}.`
          : seen.length === 1
            ? `${q} is only ever entered writing ${seen[0]}, so ${copies[0]} carries the same job alone.`
            : `${q} has no incoming arrow at all, so it takes the leading output ${initialOutput}.`,
    });
  }

  const delta: Record<string, Record<string, string>> = {};
  const output: Record<string, string> = {};
  for (const row of plan)
    row.copies.forEach((copy, idx) => {
      output[copy] = row.outs[idx];
      delta[copy] = Object.fromEntries(
        m.inputs.map((a) => {
          const target = m.delta[row.state][a];
          return [a, copyName(target, m.gamma[row.state][a])];
        })
      );
    });
  const startPlan = plan.find((row) => row.state === m.start) ?? plan[0];
  const startOutput = startPlan.outs.includes(initialOutput) ? initialOutput : startPlan.outs[0];
  const start = copyName(m.start, startOutput);
  return {
    moore: {
      id: `${m.id}-moore`,
      title: `Moore form of ${m.title}`,
      inputs: [...m.inputs],
      outputs: [...m.outputs],
      states,
      start,
      delta,
      output,
    },
    splits,
    initialOutput: startOutput,
    splitCount: splits.filter((s) => s.action === 'split').length,
  };
}

/** The easy direction: read the output off the state you arrive at instead of the arrow. */
export function mooreToMealy(m: MooreTable): MealyTable {
  const delta: Record<string, Record<string, string>> = {};
  const gamma: Record<string, Record<string, string>> = {};
  for (const p of m.states) {
    delta[p] = {};
    gamma[p] = {};
    for (const a of m.inputs) {
      const q = m.delta[p][a];
      delta[p][a] = q;
      gamma[p][a] = m.output[q];
    }
  }
  return {
    id: m.id as MealyTableId,
    title: `Mealy form of ${m.title}`,
    why: 'The easy direction: each arrow just prints the output written on the state it arrives at.',
    inputs: [...m.inputs],
    outputs: [...m.outputs],
    states: [...m.states],
    start: m.start,
    delta,
    gamma,
  };
}

export interface TransducerRun {
  valid: boolean;
  error?: string;
  output: string;
  finalState: string;
  trace: MealyStep[];
}

const checkTransducerInput = (m: { inputs: string[] }, rawInput: string, label: string) => {
  const input = rawInput.trim();
  if (!input) return { ok: false as const, error: `Type a word for the ${label} first.` };
  const bad = input.split('').find((ch) => !m.inputs.includes(ch));
  if (bad)
    return {
      ok: false as const,
      error: `“${bad}” is not in the input alphabet {${m.inputs.join(', ')}} of this machine.`,
    };
  return { ok: true as const, input };
};

export function runMealyTable(m: MealyTable, rawInput: string): TransducerRun {
  const chk = checkTransducerInput(m, rawInput, 'Mealy');
  if (!chk.ok) return { valid: false, error: chk.error, output: '', finalState: m.start, trace: [] };
  const trace: MealyStep[] = [];
  let state = m.start;
  let output = '';
  chk.input.split('').forEach((sym, i) => {
    const next = m.delta[state][sym];
    const emit = m.gamma[state][sym];
    trace.push({ index: i + 1, inputSymbol: sym, fromState: state, toState: next, outputSymbol: emit });
    state = next;
    output += emit;
  });
  return { valid: true, output, finalState: state, trace };
}

/** A Moore machine is one symbol longer: the state it starts in already prints. */
export function runMooreTable(m: MooreTable, rawInput: string): TransducerRun {
  const chk = checkTransducerInput(m, rawInput, 'Moore');
  if (!chk.ok) return { valid: false, error: chk.error, output: '', finalState: m.start, trace: [] };
  const trace: MealyStep[] = [];
  let state = m.start;
  let output = m.output[m.start];
  chk.input.split('').forEach((sym, i) => {
    const next = m.delta[state][sym];
    trace.push({
      index: i + 1,
      inputSymbol: sym,
      fromState: state,
      toState: next,
      outputSymbol: m.output[next],
    });
    state = next;
    output += m.output[next];
  });
  return { valid: true, output, finalState: state, trace };
}

/**
 * The equivalence theorem as a checkable sentence: for every word, the Moore output is
 * the Mealy output with the initial state’s symbol glued in front.
 */
export function compareTransducers(
  m: MealyTable,
  moore: MooreTable,
  maxLen = 5
): { tested: number; bad: string[] } {
  const mealyOut = (w: string) => {
    let s = m.start;
    let o = '';
    for (const c of w) {
      o += m.gamma[s][c];
      s = m.delta[s][c];
    }
    return o;
  };
  const mooreOut = (w: string) => {
    let s = moore.start;
    let o = moore.output[s];
    for (const c of w) {
      s = moore.delta[s][c];
      o += moore.output[s];
    }
    return o;
  };
  const lead = moore.output[moore.start];
  const bad: string[] = [];
  let tested = 0;
  const walk = (prefix: string) => {
    tested += 1;
    if (mooreOut(prefix) !== lead + mealyOut(prefix)) {
      bad.push(prefix);
      if (bad.length > 4) return;
    }
    if (prefix.length < maxLen) for (const sym of m.inputs) walk(prefix + sym);
  };
  walk('');
  return { tested, bad };
}

// ============================================================================
// 3. COMBINATIONAL LOGIC CIRCUITS (Ticket 8 Fig 8.2, Ticket 8 Exam, Test #3)
// ============================================================================

export type CircuitId = 'ticket8Fig' | 'ticket8Exam' | 'test3';

export interface CircuitEvaluation {
  a: 0 | 1;
  b: 0 | 1;
  c: 0 | 1;
  notB: 0 | 1;
  aAndNotB: 0 | 1;
  bXorC: 0 | 1;
  aNandC: 0 | 1;
  orOut: 0 | 1;
  y: 0 | 1;
  simplifiedY: 0 | 1;
}

export function evaluateCircuit(a: 0 | 1, b: 0 | 1, c: 0 | 1): CircuitEvaluation {
  const notB = (b === 0 ? 1 : 0) as 0 | 1;
  const aAndNotB = (a & notB) as 0 | 1;
  const bXorC = (b ^ c) as 0 | 1;
  const aNandC = (a & c ? 0 : 1) as 0 | 1;
  const orOut = (aAndNotB | bXorC) as 0 | 1;
  const y = (orOut & aNandC) as 0 | 1;
  const simplifiedY = ((a | b) ^ c) as 0 | 1;
  return { a, b, c, notB, aAndNotB, bXorC, aNandC, orOut, y, simplifiedY };
}

export function getCircuitTruthTable(): CircuitEvaluation[] {
  const rows: CircuitEvaluation[] = [];
  for (const a of [0, 1] as const) {
    for (const b of [0, 1] as const) {
      for (const c of [0, 1] as const) {
        rows.push(evaluateCircuit(a, b, c));
      }
    }
  }
  return rows;
}

export interface PresetCircuitRow {
  p: 0 | 1;
  q: 0 | 1;
  r: 0 | 1;
  stages: Array<{ label: string; value: 0 | 1 }>;
  output: 0 | 1;
  simplified: 0 | 1;
}

export function evaluateCircuitPreset(
  preset: CircuitId,
  p: 0 | 1,
  q: 0 | 1,
  r: 0 | 1
): PresetCircuitRow {
  if (preset === 'ticket8Fig') {
    const ev = evaluateCircuit(p, q, r);
    return {
      p,
      q,
      r,
      stages: [
        { label: '¬B', value: ev.notB },
        { label: 'A ∧ ¬B', value: ev.aAndNotB },
        { label: 'B ⊕ C', value: ev.bXorC },
        { label: '¬(A ∧ C)', value: ev.aNandC },
        { label: 'OR Stage', value: ev.orOut },
      ],
      output: ev.y,
      simplified: ev.simplifiedY,
    };
  }

  if (preset === 'ticket8Exam') {
    const notQ = (q === 0 ? 1 : 0) as 0 | 1;
    const notR = (r === 0 ? 1 : 0) as 0 | 1;
    const pAndNotQ = (p & notQ) as 0 | 1;
    const out = (pAndNotQ | notR) as 0 | 1;
    return {
      p,
      q,
      r,
      stages: [
        { label: '¬q', value: notQ },
        { label: '¬r', value: notR },
        { label: 'p ∧ ¬q', value: pAndNotQ },
      ],
      output: out,
      simplified: out,
    };
  }

  // Test #3: (p ∨ ¬r) ∧ (¬p ∨ (q ∨ ¬r)) ≡ ¬r ∨ (p ∧ q)
  const notP = (p === 0 ? 1 : 0) as 0 | 1;
  const notR = (r === 0 ? 1 : 0) as 0 | 1;
  const pOrNotR = (p | notR) as 0 | 1;
  const qOrNotR = (q | notR) as 0 | 1;
  const bottomOr = (notP | qOrNotR) as 0 | 1;
  const out = (pOrNotR & bottomOr) as 0 | 1;
  const simplified = (notR | (p & q)) as 0 | 1;
  return {
    p,
    q,
    r,
    stages: [
      { label: '¬p', value: notP },
      { label: '¬r', value: notR },
      { label: 'p ∨ ¬r', value: pOrNotR },
      { label: '¬p ∨ q ∨ ¬r', value: bottomOr },
    ],
    output: out,
    simplified,
  };
}

export function getCircuitPresetTruthTable(preset: CircuitId): PresetCircuitRow[] {
  const rows: PresetCircuitRow[] = [];
  for (const p of [0, 1] as const) {
    for (const q of [0, 1] as const) {
      for (const r of [0, 1] as const) {
        rows.push(evaluateCircuitPreset(preset, p, q, r));
      }
    }
  }
  return rows;
}

// ============================================================================
// 3B. PREDICATES & QUANTIFIERS OVER A FINITE DOMAIN (Ticket 4 Q3)
// ============================================================================

export type QuantTerm = { kind: 'var'; name: string } | { kind: 'const'; value: string };

export type QuantNode =
  | { kind: 'pred'; name: string; args: QuantTerm[] }
  | { kind: 'eq'; left: QuantTerm; right: QuantTerm }
  | { kind: 'neq'; left: QuantTerm; right: QuantTerm }
  | { kind: 'not'; child: QuantNode }
  | { kind: 'and'; left: QuantNode; right: QuantNode }
  | { kind: 'or'; left: QuantNode; right: QuantNode }
  | { kind: 'impl'; left: QuantNode; right: QuantNode }
  | { kind: 'iff'; left: QuantNode; right: QuantNode }
  | { kind: 'forall'; variable: string; child: QuantNode }
  | { kind: 'exists'; variable: string; child: QuantNode };

export type QuantAtomNode = Extract<QuantNode, { kind: 'pred' } | { kind: 'eq' } | { kind: 'neq' }>;

const isAtomNode = (n: QuantNode): n is QuantAtomNode =>
  n.kind === 'pred' || n.kind === 'eq' || n.kind === 'neq';

const isQuantNode = (n: QuantNode): n is Extract<QuantNode, { kind: 'forall' } | { kind: 'exists' }> =>
  n.kind === 'forall' || n.kind === 'exists';

export interface QuantRelation {
  arity: 1 | 2;
  reading: string;
  tuples: string[][];
}

export type QuantStructureId = 'numbers' | 'graph' | 'divides';

export interface QuantStructure {
  id: QuantStructureId;
  title: string;
  short: string;
  why: string;
  elements: string[];
  relations: Record<string, QuantRelation>;
}

const DIVIDES_ELS = ['1', '2', '3', '4', '6', '12'];

export const QUANT_STRUCTURES: Record<QuantStructureId, QuantStructure> = {
  numbers: {
    id: 'numbers',
    title: 'D = {2, 3, 4, 5, 6} with P(x) = “x is prime”, Q(x) = “x > 3”',
    short: 'Numbers 2–6',
    why: 'Deliberately tiny, so ∀x really is a five-term conjunction and ∃x a five-term disjunction — the ticket says this in words and here you can count the terms.',
    elements: ['2', '3', '4', '5', '6'],
    relations: {
      P: { arity: 1, reading: 'x is prime', tuples: [['2'], ['3'], ['5']] },
      Q: { arity: 1, reading: 'x > 3', tuples: [['4'], ['5'], ['6']] },
    },
  },
  graph: {
    id: 'graph',
    title: 'D = {a, b, c, d, e} with Adj(x, y) = “x is adjacent to y” — cycle a–b–c–d–a plus an isolated e',
    short: 'Graph C₄ + isolated e',
    why: 'The same quantifier pair read as a graph property, where the isolated vertex e is the counterexample a universal claim cannot get past.',
    elements: ['a', 'b', 'c', 'd', 'e'],
    relations: {
      Adj: {
        arity: 2,
        reading: 'x is adjacent to y',
        tuples: [
          ['a', 'b'], ['b', 'a'], ['b', 'c'], ['c', 'b'],
          ['c', 'd'], ['d', 'c'], ['d', 'a'], ['a', 'd'],
        ],
      },
    },
  },
  divides: {
    id: 'divides',
    title: 'D = {1, 2, 3, 4, 6, 12} with Dvd(x, y) = “x divides y”',
    short: 'Divisibility on {1,2,3,4,6,12}',
    why: 'The domain where swapping the quantifiers does NOT change the truth: 12 is a multiple of everything present, so one really does serve all.',
    elements: DIVIDES_ELS,
    relations: {
      Dvd: {
        arity: 2,
        reading: 'x divides y',
        tuples: DIVIDES_ELS.flatMap((x) =>
          DIVIDES_ELS.filter((y) => Number(y) % Number(x) === 0).map((y) => [x, y]),
        ),
      },
    },
  },
};

export const qv = (name: string): QuantTerm => ({ kind: 'var', name });
export const qc = (value: string): QuantTerm => ({ kind: 'const', value });
export const qp = (name: string, ...args: QuantTerm[]): QuantNode => ({ kind: 'pred', name, args });

const RANK = { iff: 1, impl: 2, or: 3, and: 4, not: 5, quant: 5, atom: 6 } as const;

const rankOf = (n: QuantNode): number =>
  n.kind === 'forall' || n.kind === 'exists' ? RANK.quant : isAtomNode(n) ? RANK.atom : RANK[n.kind];

const termText = (t: QuantTerm, env: Record<string, string>) =>
  t.kind === 'const' ? t.value : (env[t.name] ?? t.name);

/**
 * Course-style printing. `env` is what makes an expansion readable: a variable already
 * instantiated with an element prints as that element, and one mapped to `[x]` stays a placeholder.
 */
/**
 * Whether a printed quantifier prefix leaves its scope open, so a connective written after it could
 * be read as part of that scope: `∀x P(x) ∨ …` needs brackets, `∀x (P(x) ∨ Q(x)) ∨ …` does not.
 */
const quantScopeIsOpen = (node: QuantNode): boolean => {
  let cur: QuantNode = node;
  for (;;) {
    if (isQuantNode(cur)) {
      const c = cur.child;
      if (c.kind === 'pred' || c.kind === 'not' || isQuantNode(c)) {
        cur = c;
        continue;
      }
      return false;
    }
    if (cur.kind === 'not') {
      const c = cur.child;
      if (c.kind === 'not' || isQuantNode(c)) {
        cur = c;
        continue;
      }
      return c.kind === 'pred';
    }
    return cur.kind === 'pred';
  }
};

export function quantText(node: QuantNode, env: Record<string, string> = {}): string {
  const show = (n: QuantNode, min: number): string => {
    const out = raw(n);
    const grouped = isQuantNode(n) && min < RANK.not && quantScopeIsOpen(n);
    return rankOf(n) < min || grouped ? `(${out})` : out;
  };
  const raw = (n: QuantNode): string => {
    switch (n.kind) {
      case 'pred':
        return `${n.name}(${n.args.map((a) => termText(a, env)).join(', ')})`;
      case 'eq':
        return `${termText(n.left, env)} = ${termText(n.right, env)}`;
      case 'neq':
        return `${termText(n.left, env)} ≠ ${termText(n.right, env)}`;
      case 'not': {
        const body = show(n.child, RANK.not);
        return n.child.kind === 'eq' || n.child.kind === 'neq' ? `¬(${body})` : `¬${body}`;
      }
      case 'and':
        return `${show(n.left, RANK.and)} ∧ ${show(n.right, RANK.and)}`;
      case 'or':
        return `${show(n.left, RANK.or)} ∨ ${show(n.right, RANK.or)}`;
      case 'impl':
        return `${show(n.left, RANK.impl + 1)} → ${show(n.right, RANK.impl)}`;
      case 'iff':
        return `${show(n.left, RANK.iff + 1)} ↔ ${show(n.right, RANK.iff)}`;
      case 'forall':
      case 'exists': {
        const body = quantText(n.child, env);
        const bare =
          n.child.kind === 'pred' ||
          n.child.kind === 'not' ||
          n.child.kind === 'forall' ||
          n.child.kind === 'exists';
        return `${n.kind === 'forall' ? '∀' : '∃'}${n.variable}${bare ? ` ${body}` : ` (${body})`}`;
      }
    }
  };
  return raw(node);
}

/** Variables occurring outside every binder that could bind them. */
export function quantFreeVars(node: QuantNode, bound: string[] = []): string[] {
  const term = (t: QuantTerm) => (t.kind === 'var' && !bound.includes(t.name) ? [t.name] : []);
  switch (node.kind) {
    case 'pred':
      return node.args.flatMap(term);
    case 'eq':
    case 'neq':
      return [...term(node.left), ...term(node.right)];
    case 'not':
      return quantFreeVars(node.child, bound);
    case 'and':
    case 'or':
    case 'impl':
    case 'iff':
      return [...quantFreeVars(node.left, bound), ...quantFreeVars(node.right, bound)];
    case 'forall':
    case 'exists':
      return quantFreeVars(node.child, [...bound, node.variable]);
  }
}

/**
 * Structural sanity against one concrete domain: relation names exist, arities match, and every
 * term is either bound by an enclosing ∀/∃ or names an element of D. Returns the first complaint.
 */
export function checkQuant(node: QuantNode, dom: QuantStructure): string | null {
  const termBad = (t: QuantTerm, scope: Set<string>, where: string): string | null => {
    if (t.kind === 'const')
      return dom.elements.includes(t.value)
        ? null
        : `“${t.value}” in ${where} is not an element of D = {${dom.elements.join(', ')}}`;
    return scope.has(t.name)
      ? null
      : `“${t.name}” in ${where} is neither bound by a ∀/∃ nor an element of D`;
  };
  const walk = (n: QuantNode, scope: Set<string>): string | null => {
    switch (n.kind) {
      case 'pred': {
        const rel = dom.relations[n.name];
        if (!rel)
          return `“${n.name}” is not a relation of this domain — available: ${Object.keys(dom.relations).join(', ')}`;
        if (rel.arity !== n.args.length)
          return `${n.name} takes ${rel.arity} argument${rel.arity === 1 ? '' : 's'} (${rel.reading}), you wrote ${n.args.length}`;
        const where = quantText(n);
        for (const a of n.args) {
          const bad = termBad(a, scope, where);
          if (bad) return bad;
        }
        return null;
      }
      case 'eq':
      case 'neq':
        return termBad(n.left, scope, quantText(n)) ?? termBad(n.right, scope, quantText(n));
      case 'not':
        return walk(n.child, scope);
      case 'and':
      case 'or':
      case 'impl':
      case 'iff':
        return walk(n.left, scope) ?? walk(n.right, scope);
      case 'forall':
      case 'exists': {
        if (!/^[A-Za-zΑ-Ωα-ω][A-Za-z0-9Α-Ωα-ω_]*$/.test(n.variable))
          return `“${n.variable}” cannot be used as a variable name`;
        const inner = new Set(scope);
        inner.add(n.variable);
        return walk(n.child, inner);
      }
    }
  };
  return walk(node, new Set<string>());
}

const QUANT_KEYWORDS: Record<string, string> = {
  forall: '∀',
  exists: '∃',
  not: '¬',
  and: '∧',
  or: '∨',
  implies: '→',
  iff: '↔',
};

const QUANT_OPS: Record<string, string> = { '~': '¬', '!': '¬', '&': '∧', '|': '∨', '<=>': '↔', '<->': '↔', '=>': '→', '->': '→', '!=': '≠' };
const QUANT_CHARS = '∀∃¬∧∨→↔≠=(),~&|!';
const QUANT_CHAR_RE = new RegExp(`^[${QUANT_CHARS}]`);

type QuantToken = { kind: 'op'; op: string; i: number } | { kind: 'id'; name: string; i: number };

export type QuantParse = { ok: true; ast: QuantNode } | { ok: false; error: string };

/**
 * Course notation with precedence ¬ > ∧ > ∨ > → > ↔. ASCII aliases are accepted (`forall`, `exists`,
 * `~`/`!` for ¬, `&`, `|`, `->`, `<->`) because a tablet keyboard has no ∀ key. A quantifier binds
 * only what follows it, so `∀x P(x) → Q(x)` reads `(∀x P(x)) → Q(x)` — the parser reports that
 * instead of guessing, which is why the bench tells students to bracket the scope.
 */
export function parseQuant(raw: string, dom: QuantStructure): QuantParse {
  const tokens: QuantToken[] = [];
  let rest = raw;
  let offset = 0;
  while (rest.length > 0) {
    const ws = /^\s+/.exec(rest);
    if (ws) {
      offset += ws[0].length;
      rest = rest.slice(ws[0].length);
      continue;
    }
    const multi = /^(<=>|<->|->|=>|!=)/.exec(rest);
    if (multi) {
      tokens.push({ kind: 'op', op: QUANT_OPS[multi[0]], i: offset + 1 });
      offset += multi[0].length;
      rest = rest.slice(multi[0].length);
      continue;
    }
    const ch = QUANT_CHAR_RE.exec(rest);
    if (ch) {
      tokens.push({ kind: 'op', op: QUANT_OPS[ch[0]] ?? ch[0], i: offset + 1 });
      offset += 1;
      rest = rest.slice(1);
      continue;
    }
    const id = /^[A-Za-z0-9Α-Ωα-ω_]+/.exec(rest);
    if (id) {
      const kw = QUANT_KEYWORDS[id[0].toLowerCase()];
      tokens.push(kw ? { kind: 'op', op: kw, i: offset + 1 } : { kind: 'id', name: id[0], i: offset + 1 });
      offset += id[0].length;
      rest = rest.slice(id[0].length);
      continue;
    }
    return { ok: false, error: `“${rest[0]}” at position ${offset + 1} is not part of this notation` };
  }
  if (tokens.length === 0)
    return { ok: false, error: 'nothing to parse — write something like ∀x (P(x) → Q(x))' };

  const scope: string[] = [];
  let pos = 0;
  let parseError: string | null = null;
  const peek = (ahead = 0): QuantToken | undefined => tokens[pos + ahead];
  const op = (ahead = 0) => {
    const t = peek(ahead);
    return t?.kind === 'op' ? t.op : null;
  };
  const name = (ahead = 0) => {
    const t = peek(ahead);
    return t?.kind === 'id' ? t.name : null;
  };
  const fail = (error: string): null => {
    parseError = parseError ?? error;
    return null;
  };

  const parseTerm = (): QuantTerm | null => {
    const t = name();
    if (t === null) return fail(`expected a variable or an element of D at position ${peek()?.i ?? 'end of input'}`);
    pos += 1;
    return scope.includes(t) ? qv(t) : dom.elements.includes(t) || /^\d+$/.test(t) ? qc(t) : qv(t);
  };

  const parsePrimary = (): QuantNode | null => {
    const t = peek();
    if (!t) return fail('the formula ends early');
    if (t.kind === 'op' && t.op === '(') {
      pos += 1;
      const inner = parseIff();
      if (!inner) return null;
      if (op() !== ')') return fail('this ( was never closed');
      pos += 1;
      return inner;
    }
    if (t.kind === 'op' && (t.op === '∀' || t.op === '∃')) {
      pos += 1;
      const v = name();
      if (v === null) return fail(`${t.op} must be followed by a variable, e.g. ${t.op}x`);
      pos += 1;
      scope.push(v);
      const child = parseNot();
      scope.pop();
      if (!child) return null;
      return t.op === '∀' ? { kind: 'forall', variable: v, child } : { kind: 'exists', variable: v, child };
    }
    if (t.kind !== 'id') return fail(`“${t.op}” at position ${t.i} does not start a formula`);
    if (op(1) === '(') {
      pos += 2;
      const args: QuantTerm[] = [];
      if (op() === ')') {
        pos += 1;
        return qp(t.name);
      }
      for (;;) {
        const a = parseTerm();
        if (!a) return null;
        args.push(a);
        if (op() === ',') {
          pos += 1;
          continue;
        }
        break;
      }
      if (op() !== ')') return fail(`the call ${t.name}(...) is missing its )`);
      pos += 1;
      return qp(t.name, ...args);
    }
    if (op(1) === '=' || op(1) === '≠') {
      const relation = op(1);
      const left = dom.elements.includes(t.name) ? qc(t.name) : qv(t.name);
      pos += 2;
      const right = parseTerm();
      if (!right) return null;
      return relation === '=' ? { kind: 'eq', left, right } : { kind: 'neq', left, right };
    }
    const rel = dom.relations[t.name];
    if (rel)
      return fail(`${t.name} is a relation of arity ${rel.arity} (${t.name}: ${rel.reading}) — write ${t.name}(${rel.arity === 2 ? 'x, y' : 'x'})`);
    return fail(`“${t.name}” is a term, not a statement — write P(${t.name}) or a comparison like ${t.name} = y`);
  };

  const parseNot = (): QuantNode | null => {
    const t = peek();
    if (t?.kind === 'op' && t.op === '¬') {
      pos += 1;
      const child = parseNot();
      if (!child) return null;
      return { kind: 'not', child };
    }
    return parsePrimary();
  };

  const binary = (
    operator: string,
    next: () => QuantNode | null,
    make: (left: QuantNode, right: QuantNode) => QuantNode,
  ): QuantNode | null => {
    let left = next();
    if (!left) return null;
    while (op() === operator) {
      pos += 1;
      const right = next();
      if (!right) return null;
      left = make(left, right);
    }
    return left;
  };

  const parseAnd = () => binary('∧', parseNot, (left, right) => ({ kind: 'and', left, right }));
  const parseOr = () => binary('∨', parseAnd, (left, right) => ({ kind: 'or', left, right }));
  const parseImpl = () => binary('→', parseOr, (left, right) => ({ kind: 'impl', left, right }));
  const parseIff = () => binary('↔', parseImpl, (left, right) => ({ kind: 'iff', left, right }));

  const ast = parseIff();
  if (!ast) return { ok: false, error: parseError ?? 'the formula is incomplete' };
  if (pos < tokens.length) {
    const extra = peek();
    return {
      ok: false,
      error:
        parseError ??
        (extra?.kind === 'op' && extra.op === ')'
          ? 'one ) too many — check the brackets around a quantifier’s scope'
          : `“${extra?.kind === 'id' ? extra.name : extra?.op}” at position ${extra?.i} does not fit here. A quantifier covers only what follows it, so bracket the scope: ∀x (…)`),
    };
  }
  return { ok: true, ast };
}

export function evalQuant(node: QuantNode, dom: QuantStructure, env: Record<string, string> = {}): boolean {
  const value = (t: QuantTerm): string => (t.kind === 'const' ? t.value : (env[t.name] ?? ''));
  switch (node.kind) {
    case 'pred': {
      const args = node.args.map(value);
      return dom.relations[node.name].tuples.some(
        (tpl) => tpl.length === args.length && tpl.every((v, i) => v === args[i]),
      );
    }
    case 'eq':
      return value(node.left) === value(node.right);
    case 'neq':
      return value(node.left) !== value(node.right);
    case 'not':
      return !evalQuant(node.child, dom, env);
    case 'and':
      return evalQuant(node.left, dom, env) && evalQuant(node.right, dom, env);
    case 'or':
      return evalQuant(node.left, dom, env) || evalQuant(node.right, dom, env);
    case 'impl':
      return !evalQuant(node.left, dom, env) || evalQuant(node.right, dom, env);
    case 'iff':
      return evalQuant(node.left, dom, env) === evalQuant(node.right, dom, env);
    case 'forall':
      return dom.elements.every((el) => evalQuant(node.child, dom, { ...env, [node.variable]: el }));
    case 'exists':
      return dom.elements.some((el) => evalQuant(node.child, dom, { ...env, [node.variable]: el }));
  }
}

export interface QuantCase {
  value: string;
  text: string;
  holds: boolean;
}

export interface QuantStep {
  depth: number;
  binder: '∀' | '∃';
  variable: string;
  body: string;
  join: '∧' | '∨';
  expansion: string;
  cases: QuantCase[];
  holds: boolean;
  verdict: string;
}

export interface QuantExplain {
  value: boolean;
  sentence: string;
  steps: QuantStep[];
  truncated: boolean;
}

const QUANT_STEP_CAP = 20;

/**
 * Unrolls each quantifier into the explicit conjunction or disjunction the ticket describes — one
 * case per element of D — so a universal claim is refuted by a named counterexample and an
 * existential one is proved by a named witness rather than by an adjective.
 */
export function explainQuant(node: QuantNode, dom: QuantStructure): QuantExplain {
  const steps: QuantStep[] = [];
  const walk = (n: QuantNode, env: Record<string, string>, depth: number) => {
    if (steps.length >= QUANT_STEP_CAP) return;
    if (n.kind === 'forall' || n.kind === 'exists') {
      const isAll = n.kind === 'forall';
      const needsGroup =
        rankOf(n.child) <= RANK.and || (isQuantNode(n.child) && quantScopeIsOpen(n.child));
      const cases: QuantCase[] = dom.elements.map((el) => {
        const local = { ...env, [n.variable]: el };
        const text = quantText(n.child, local);
        return { value: el, text: needsGroup ? `(${text})` : text, holds: evalQuant(n.child, dom, local) };
      });
      const holds = isAll ? cases.every((c) => c.holds) : cases.some((c) => c.holds);
      const picked = cases.filter((c) => (isAll ? !c.holds : c.holds));
      const named = picked.slice(0, 3).map((c) => `${n.variable} = ${c.value}`).join(', ');
      const extra = picked.length > 3 ? ` (+${picked.length - 3} more)` : '';
      steps.push({
        depth,
        binder: isAll ? '∀' : '∃',
        variable: n.variable,
        body: quantText(n.child, { ...env, [n.variable]: `[${n.variable}]` }),
        join: isAll ? '∧' : '∨',
        expansion: cases.map((c) => c.text).join(isAll ? ' ∧ ' : ' ∨ '),
        cases,
        holds,
        verdict: holds
          ? isAll
            ? `all ${cases.length} elements hold, so the conjunction is true`
            : `witness${picked.length > 1 ? 'es' : ''}: ${named}${extra}`
          : isAll
            ? `counterexample${picked.length > 1 ? 's' : ''}: ${named}${extra}`
            : 'no element of D makes it true, so the disjunction is false',
      });
      for (const el of dom.elements) {
        if (steps.length >= QUANT_STEP_CAP) break;
        walk(n.child, { ...env, [n.variable]: el }, depth + 1);
      }
      return;
    }
    if (n.kind === 'not') {
      walk(n.child, env, depth);
      return;
    }
    if (n.kind === 'and' || n.kind === 'or' || n.kind === 'impl' || n.kind === 'iff') {
      walk(n.left, env, depth);
      walk(n.right, env, depth);
    }
  };
  walk(node, {}, 0);
  return {
    value: evalQuant(node, dom),
    sentence: quantText(node),
    steps,
    truncated: steps.length >= QUANT_STEP_CAP,
  };
}

export interface QuantRewrite {
  from: string;
  to: string;
  rule: string;
}

export interface QuantNegation {
  steps: QuantRewrite[];
  result: QuantNode;
  text: string;
  isNnf: boolean;
  agrees: boolean;
  originalHolds: boolean;
}

const nnfClean = (n: QuantNode): boolean => {
  if (isAtomNode(n)) return true;
  if (n.kind === 'not') return isAtomNode(n.child);
  if (n.kind === 'forall' || n.kind === 'exists') return nnfClean(n.child);
  return nnfClean(n.left) && nnfClean(n.right);
};

/** The first negation that can still move inward, anywhere in the tree. */
function quantNegRedex(n: QuantNode): { next: QuantNode; rule: string } | null {
  if (n.kind === 'not') {
    const c = n.child;
    if (c.kind === 'not') return { next: c.child, rule: '¬¬P ⇒ P' };
    if (c.kind === 'forall')
      return {
        next: { kind: 'exists', variable: c.variable, child: { kind: 'not', child: c.child } },
        rule: '¬∀x φ ⇒ ∃x ¬φ',
      };
    if (c.kind === 'exists')
      return {
        next: { kind: 'forall', variable: c.variable, child: { kind: 'not', child: c.child } },
        rule: '¬∃x φ ⇒ ∀x ¬φ',
      };
    if (c.kind === 'and')
      return {
        next: { kind: 'or', left: { kind: 'not', child: c.left }, right: { kind: 'not', child: c.right } },
        rule: '¬(P ∧ Q) ⇒ ¬P ∨ ¬Q',
      };
    if (c.kind === 'or')
      return {
        next: { kind: 'and', left: { kind: 'not', child: c.left }, right: { kind: 'not', child: c.right } },
        rule: '¬(P ∨ Q) ⇒ ¬P ∧ ¬Q',
      };
    if (c.kind === 'impl')
      return {
        next: { kind: 'and', left: c.left, right: { kind: 'not', child: c.right } },
        rule: '¬(P → Q) ⇒ P ∧ ¬Q',
      };
    if (c.kind === 'iff')
      return {
        next: {
          kind: 'or',
          left: { kind: 'and', left: c.left, right: { kind: 'not', child: c.right } },
          right: { kind: 'and', left: c.right, right: { kind: 'not', child: c.left } },
        },
        rule: '¬(P ↔ Q) ⇒ (P ∧ ¬Q) ∨ (Q ∧ ¬P)',
      };
    return null;
  }
  if (isAtomNode(n)) return null;
  if (n.kind === 'forall' || n.kind === 'exists') {
    const hit = quantNegRedex(n.child);
    return hit ? { next: { ...n, child: hit.next }, rule: hit.rule } : null;
  }
  const l = quantNegRedex(n.left);
  if (l) return { next: { ...n, left: l.next }, rule: l.rule };
  const r = quantNegRedex(n.right);
  return r ? { next: { ...n, right: r.next }, rule: r.rule } : null;
}

/**
 * The ticket’s ε-δ negation as a machine: wrap the statement in ¬, then push it inward one visible
 * rewrite at a time. Every line is a complete formula, and the last line is re-checked against ¬φ on
 * the domain so a missed flip cannot survive.
 */
export function negateQuant(node: QuantNode, dom: QuantStructure): QuantNegation {
  const start: QuantNode = { kind: 'not', child: node };
  const steps: QuantRewrite[] = [];
  let cur: QuantNode = start;
  for (let i = 0; i < 40; i += 1) {
    const hit = quantNegRedex(cur);
    if (!hit) break;
    steps.push({ from: quantText(cur), to: quantText(hit.next), rule: hit.rule });
    cur = hit.next;
  }
  return {
    steps,
    result: cur,
    text: quantText(cur),
    isNnf: nnfClean(cur),
    agrees: evalQuant(start, dom) === evalQuant(cur, dom),
    originalHolds: evalQuant(node, dom),
  };
}

export interface QuantPreset {
  id: string;
  structure: QuantStructureId;
  source: string;
  note: string;
}

export const QUANT_PRESETS: QuantPreset[] = [
  {
    id: 'primeToBig',
    structure: 'numbers',
    source: '∀x (P(x) → Q(x))',
    note: '“Every prime in D exceeds 3.” False — and the bench has to name the x that breaks it.',
  },
  {
    id: 'primeNotBig',
    structure: 'numbers',
    source: '∃x (P(x) ∧ ¬Q(x))',
    note: 'The line above with ¬ pushed through ∀ and →: the ticket’s ¬(∀x φ) ≡ ∃x ¬φ in one example.',
  },
  {
    id: 'orSplit',
    structure: 'numbers',
    source: '∀x (P(x) ∨ Q(x))',
    note: 'True — every element here is either prime or bigger than 3.',
  },
  {
    id: 'splitOr',
    structure: 'numbers',
    source: '∀x P(x) ∨ ∀x Q(x)',
    note: 'False. Together they cover D, neither one alone does: ∀ does not distribute over ∨.',
  },
  {
    id: 'depends',
    structure: 'numbers',
    source: '∀x ∃y (x ≠ y)',
    note: 'y is chosen after x, so it may depend on x — true as soon as D has two elements.',
  },
  {
    id: 'fixed',
    structure: 'numbers',
    source: '∃y ∀x (y ≠ x)',
    note: 'Same symbols, y fixed first — the single choice x = y defeats the whole statement.',
  },
  {
    id: 'nestedChain',
    structure: 'numbers',
    source: '∀x (P(x) → ∃y (Q(y) ∧ x ≠ y))',
    note: 'The ε-δ shape: ∀, then →, then ∃ inside it. Negate it and watch each symbol flip in turn.',
  },
  {
    id: 'hasNeighbour',
    structure: 'graph',
    source: '∀x ∃y Adj(x, y)',
    note: '“Everyone has a neighbour.” The isolated vertex e is the counterexample.',
  },
  {
    id: 'starVertex',
    structure: 'graph',
    source: '∃y ∀x Adj(x, y)',
    note: '“One vertex is adjacent to all of them.” False, and e is why in both readings.',
  },
  {
    id: 'hasMultiple',
    structure: 'divides',
    source: '∀x ∃y Dvd(x, y)',
    note: 'Every element divides something — itself counts.',
  },
  {
    id: 'commonMultiple',
    structure: 'divides',
    source: '∃y ∀x Dvd(x, y)',
    note: 'One y serves everybody: 12. Swapping quantifiers does not always change the truth, so check instead of assuming.',
  },
];

// ============================================================================
// 3C. SETS AS MEMBERSHIP PATTERNS (finite universe — Ticket 2 Q3)
// ============================================================================
//
// Every question in this ticket is answered by asking one thing of each element of U: which of
// A, B, C is it in? There are eight answers, so a set identity is either true in all eight
// regions or false, and the region where it fails is the counterexample the marker wants.

export type SetVar = 'A' | 'B' | 'C';

export const SET_VARS: SetVar[] = ['A', 'B', 'C'];

/** One of the eight ways an element can sit relative to A, B and C. */
export interface SetPattern {
  code: string;
  label: string;
  reading: string;
  bits: Record<SetVar, boolean>;
}

const patternOf = (inA: boolean, inB: boolean, inC: boolean): SetPattern => {
  const bar = (name: SetVar, inside: boolean) => (inside ? name : `${name}̄`);
  const bits = { A: inA, B: inB, C: inC };
  const held = SET_VARS.filter((v) => bits[v]);
  const out = SET_VARS.filter((v) => !bits[v]);
  return {
    code: `${inA ? 1 : 0}${inB ? 1 : 0}${inC ? 1 : 0}`,
    label: SET_VARS.map((v) => bar(v, bits[v])).join(' ∩ '),
    reading: held.length
      ? `in ${held.join(' and ')}${out.length ? `, not in ${out.join(' or ')}` : ''}`
      : 'in none of them',
    bits,
  };
};

/** Ordered outermost-first so a Venn plate can read its regions in a fixed order. */
export const SET_PATTERNS: SetPattern[] = [
  patternOf(true, true, true),
  patternOf(true, true, false),
  patternOf(true, false, true),
  patternOf(false, true, true),
  patternOf(true, false, false),
  patternOf(false, true, false),
  patternOf(false, false, true),
  patternOf(false, false, false),
];

export type SetExpr =
  | { kind: 'univ' }
  | { kind: 'empty' }
  | { kind: 'var'; name: SetVar }
  | { kind: 'not'; child: SetExpr }
  | { kind: 'and' | 'or' | 'diff' | 'xor'; left: SetExpr; right: SetExpr };

export const sv = (name: SetVar): SetExpr => ({ kind: 'var', name });
export const suniv: SetExpr = { kind: 'univ' };
export const sempty: SetExpr = { kind: 'empty' };

const SRANK = { or: 1, and: 2, not: 3, atom: 4 } as const;

const rankOfSet = (e: SetExpr): number =>
  e.kind === 'or' || e.kind === 'xor'
    ? SRANK.or
    : e.kind === 'and' || e.kind === 'diff'
      ? SRANK.and
      : e.kind === 'not'
        ? SRANK.not
        : SRANK.atom;

/** Renders with each variable replaced by ✓/✗ for one region, so the answer is arithmetic. */
export function setExprTrace(expr: SetExpr, pattern: SetPattern): string {
  const go = (e: SetExpr): string => {
    switch (e.kind) {
      case 'univ':
        return '✓';
      case 'empty':
        return '✗';
      case 'var':
        return pattern.bits[e.name] ? '✓' : '✗';
      case 'not': {
        const inner = go(e.child);
        return `¬${inner === '✓' || inner === '✗' ? inner : `(${inner})`}`;
      }
      case 'and':
        return `(${go(e.left)} ∩ ${go(e.right)})`;
      case 'or':
        return `(${go(e.left)} ∪ ${go(e.right)})`;
      case 'diff':
        return `(${go(e.left)} ∖ ${go(e.right)})`;
      case 'xor':
        return `(${go(e.left)} △ ${go(e.right)})`;
    }
  };
  return `${go(expr)} = ${evalSetPattern(expr, pattern) ? '✓ in' : '✗ out'}`;
}

/** Writes the expression back in course notation, bracketing only where the reading needs it. */
export function setExprText(expr: SetExpr): string {
  const show = (e: SetExpr, min: number): string => {
    const out = raw(e);
    // Same-rank operands keep their brackets so (A △ B) △ C is not printed as A △ B △ C.
    const binary = e.kind === 'and' || e.kind === 'or' || e.kind === 'diff' || e.kind === 'xor';
    return rankOfSet(e) < min || (binary && rankOfSet(e) === min) ? `(${out})` : out;
  };
  const raw = (e: SetExpr): string => {
    switch (e.kind) {
      case 'univ':
        return 'U';
      case 'empty':
        return '∅';
      case 'var':
        return e.name;
      case 'not': {
        const inner = raw(e.child);
        return e.child.kind === 'var' || e.child.kind === 'univ' || e.child.kind === 'empty'
          ? `${inner}ᶜ`
          : `(${inner})ᶜ`;
      }
      case 'and':
        return `${show(e.left, SRANK.and)} ∩ ${show(e.right, SRANK.and)}`;
      case 'diff':
        return `${show(e.left, SRANK.and)} ∖ ${show(e.right, SRANK.and)}`;
      case 'or':
        return `${show(e.left, SRANK.or)} ∪ ${show(e.right, SRANK.or)}`;
      case 'xor':
        return `${show(e.left, SRANK.or)} △ ${show(e.right, SRANK.or)}`;
    }
  };
  return raw(expr);
}

/** True when this element’s region belongs to the set the expression names. */
export function evalSetPattern(expr: SetExpr, pattern: SetPattern): boolean {
  switch (expr.kind) {
    case 'univ':
      return true;
    case 'empty':
      return false;
    case 'var':
      return pattern.bits[expr.name];
    case 'not':
      return !evalSetPattern(expr.child, pattern);
    case 'and':
      return evalSetPattern(expr.left, pattern) && evalSetPattern(expr.right, pattern);
    case 'or':
      return evalSetPattern(expr.left, pattern) || evalSetPattern(expr.right, pattern);
    case 'xor':
      return evalSetPattern(expr.left, pattern) !== evalSetPattern(expr.right, pattern);
    case 'diff':
      return evalSetPattern(expr.left, pattern) && !evalSetPattern(expr.right, pattern);
  }
}

const patternFor = (element: string, sets: Record<SetVar, string[]>): SetPattern => {
  const of = (v: SetVar) => sets[v].includes(element);
  return SET_PATTERNS.find(
    (p) => p.bits.A === of('A') && p.bits.B === of('B') && p.bits.C === of('C'),
  )!;
};

/** The elements of U that the expression picks, in universe order. */
export function evalSetElements(
  expr: SetExpr,
  universe: string[],
  sets: Record<SetVar, string[]>,
): string[] {
  return universe.filter((el) => evalSetPattern(expr, patternFor(el, sets)));
}

export interface SetRegion {
  pattern: SetPattern;
  elements: string[];
}

/** The eight Venn regions with whatever actually landed in them. */
export function setRegions(universe: string[], sets: Record<SetVar, string[]>): SetRegion[] {
  return SET_PATTERNS.map((pattern) => ({
    pattern,
    elements: universe.filter((el) => patternFor(el, sets).code === pattern.code),
  }));
}

export interface SetElementVerdict {
  element: string;
  pattern: SetPattern;
  holds: boolean;
  trace: string;
}

/** Element by element: the region it lives in and the ✓/✗ arithmetic that decides it. */
export function explainSetExpr(
  expr: SetExpr,
  universe: string[],
  sets: Record<SetVar, string[]>,
): SetElementVerdict[] {
  return universe.map((element) => {
    const pattern = patternFor(element, sets);
    return { element, pattern, holds: evalSetPattern(expr, pattern), trace: setExprTrace(expr, pattern) };
  });
}

const SET_OPS: Record<string, '∪' | '∩' | '∖' | '△'> = {
  '+': '∪',
  '|': '∪',
  '∪': '∪',
  '*': '∩',
  '&': '∩',
  '∩': '∩',
  '-': '∖',
  '\\': '∖',
  '∖': '∖',
  '^': '△',
  '△': '△',
};

const SET_ATOMS: Record<string, 'U' | '∅'> = {
  U: 'U',
  u: 'U',
  '∅': '∅',
  '{}': '∅',
  '0': '∅',
  '1': 'U',
};

const VAR_ALIASES: Record<string, SetVar> = {
  A: 'A',
  a: 'A',
  B: 'B',
  b: 'B',
  C: 'C',
  c: 'C',
};

type SetTok =
  | { kind: 'lparen' }
  | { kind: 'rparen' }
  | { kind: 'atom'; value: 'U' | '∅' }
  | { kind: 'var'; name: SetVar }
  | { kind: 'op'; op: '∪' | '∩' | '∖' | '△' }
  | { kind: 'not' }
  | { kind: 'postnot' };

const token = (ch: string): SetTok | string => {
  if (ch === '(') return { kind: 'lparen' };
  if (ch === ')') return { kind: 'rparen' };
  if (ch === '¬' || ch === '!') return { kind: 'not' };
  if (ch === 'ᶜ' || ch === "'") return { kind: 'postnot' };
  const op = SET_OPS[ch];
  if (op) return { kind: 'op', op };
  const atom = SET_ATOMS[ch];
  if (atom) return { kind: 'atom', value: atom };
  const name = VAR_ALIASES[ch];
  if (name) return { kind: 'var', name };
  return `“${ch}” is not part of set notation here — use ∪ ∩ ∖ △ ᶜ ( ) and A, B, C, U, ∅`;
};

const tokenizeSet = (raw: string): SetTok[] | string => {
  const toks: SetTok[] = [];
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === '{' && raw[i + 1] === '}') {
      toks.push({ kind: 'atom', value: '∅' });
      i += 2;
      continue;
    }
    const t = token(ch);
    if (typeof t === 'string') return t;
    toks.push(t);
    i += 1;
  }
  return toks;
};

export type SetParse = { ok: true; expr: SetExpr } | { ok: false; error: string };

/** Parses `A ∖ (B ∪ C)ᶜ` and the ASCII forms `A - (B + C)'`; ∩/∖ bind tighter than ∪/△. */
export function parseSetExpr(src: string): SetParse {
  const toks = tokenizeSet(src);
  if (typeof toks === 'string') return { ok: false, error: toks };
  if (!toks.length) return { ok: false, error: 'there is no expression to read' };
  let at = 0;
  const peek = () => toks[at];
  const fail = (msg: string): SetParse => ({ ok: false, error: msg });

  const atom = (): SetExpr | string => {
    const t = peek();
    if (!t) return 'the expression ends early';
    if (t.kind === 'atom') {
      at += 1;
      return t.value === 'U' ? suniv : sempty;
    }
    if (t.kind === 'var') {
      at += 1;
      return sv(t.name);
    }
    if (t.kind === 'not') {
      at += 1;
      const inner = atom();
      return typeof inner === 'string' ? inner : { kind: 'not', child: inner };
    }
    if (t.kind === 'lparen') {
      at += 1;
      const inner = low();
      if (typeof inner === 'string') return inner;
      if (!peek() || peek()!.kind !== 'rparen') return 'this ( was never closed';
      at += 1;
      return inner;
    }
    return `“${describe(t)}” cannot start a set expression`;
  };

  const describe = (t: SetTok): string => {
    if (t.kind === 'op') return t.op;
    if (t.kind === 'rparen') return ')';
    if (t.kind === 'lparen') return '(';
    if (t.kind === 'postnot') return 'ᶜ';
    if (t.kind === 'not') return '¬';
    if (t.kind === 'var') return t.name;
    return t.value;
  };

  const post = (): SetExpr | string => {
    let left = atom();
    if (typeof left === 'string') return left;
    while (peek() && peek()!.kind === 'postnot') {
      at += 1;
      left = { kind: 'not', child: left };
    }
    return left;
  };

  const high = (): SetExpr | string => {
    let left = post();
    if (typeof left === 'string') return left;
    for (;;) {
      const t = peek();
      if (!t || t.kind !== 'op' || (t.op !== '∩' && t.op !== '∖')) break;
      at += 1;
      const right = post();
      if (typeof right === 'string') return right;
      left = t.op === '∩' ? { kind: 'and', left, right } : { kind: 'diff', left, right };
    }
    return left;
  };

  function low(): SetExpr | string {
    let left = high();
    if (typeof left === 'string') return left;
    for (;;) {
      const t = peek();
      if (!t || t.kind !== 'op' || (t.op !== '∪' && t.op !== '△')) break;
      at += 1;
      const right = high();
      if (typeof right === 'string') return right;
      left = t.op === '∪' ? { kind: 'or', left, right } : { kind: 'xor', left, right };
    }
    return left;
  }

  const parsed = low();
  if (typeof parsed === 'string') return fail(parsed);
  if (at < toks.length)
    return fail(`nothing can follow “${describe(toks[at])}” — put ∪ ∩ ∖ △ between two sets`);
  return { ok: true, expr: parsed };
}

/** Splits `LHS = RHS` and parses both halves. */
export function parseSetIdentity(src: string): SetParse & { rhs?: SetExpr } {
  const idx = src.indexOf('=');
  if (idx < 0) return { ok: false, error: 'an identity has one = sign, e.g. A ∖ B = A ∩ Bᶜ' };
  const lhs = parseSetExpr(src.slice(0, idx));
  if (!lhs.ok) return lhs;
  const rhs = parseSetExpr(src.slice(idx + 1));
  if (!rhs.ok) return rhs;
  return { ok: true, expr: lhs.expr, rhs: rhs.expr };
}

export interface SetRegionRow {
  pattern: SetPattern;
  lhs: boolean;
  rhs: boolean;
}

export interface SetIdentityCheck {
  lhs: string;
  rhs: string;
  holds: boolean;
  rows: SetRegionRow[];
  differ: SetRegionRow[];
  note: string;
}

/**
 * Compares two expressions in all eight membership regions. Eight regions is the whole free
 * algebra on three sets, so a clean sweep is a proof, not a sample — and one dirty region is the
 * counterexample set to write on the page.
 */
export function checkSetIdentity(lhs: SetExpr, rhs: SetExpr): SetIdentityCheck {
  const rows = SET_PATTERNS.map((pattern) => ({
    pattern,
    lhs: evalSetPattern(lhs, pattern),
    rhs: evalSetPattern(rhs, pattern),
  }));
  const differ = rows.filter((r) => r.lhs !== r.rhs);
  return {
    lhs: setExprText(lhs),
    rhs: setExprText(rhs),
    holds: differ.length === 0,
    rows,
    differ,
    note: differ.length
      ? `false in ${differ.length} region${differ.length === 1 ? '' : 's'} — start with ${differ[0].pattern.label} (${differ[0].pattern.reading})`
      : 'true in all eight regions, so it holds for every universe and every choice of A, B, C',
  };
}

export interface SetIdentityPreset {
  id: string;
  name: string;
  statement: string;
}

/** Neutral names: the verdict is computed, never read off the label. */
export const SET_IDENTITY_PRESETS: SetIdentityPreset[] = [
  { id: 'demUnion', name: 'De Morgan over a union', statement: '(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ' },
  { id: 'demInter', name: 'De Morgan over an intersection', statement: '(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ' },
  { id: 'diffAsInter', name: 'Difference as an intersection', statement: 'A ∖ B = A ∩ Bᶜ' },
  { id: 'xorAsUnion', name: 'Symmetric difference, both ways', statement: 'A △ B = (A ∪ B) ∖ (A ∩ B)' },
  { id: 'xorPieces', name: 'Symmetric difference from two differences', statement: 'A △ B = (A ∖ B) ∪ (B ∖ A)' },
  { id: 'distrInter', name: '∩ over ∪', statement: 'A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)' },
  { id: 'distrUnion', name: '∪ over ∩', statement: 'A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)' },
  { id: 'absorbUnion', name: 'Absorption, union form', statement: 'A ∪ (A ∩ B) = A' },
  { id: 'absorbInter', name: 'Absorption, intersection form', statement: 'A ∩ (A ∪ B) = A' },
  { id: 'involution', name: 'Complement twice', statement: '(Aᶜ)ᶜ = A' },
  { id: 'xorAssoc', name: '△ is associative', statement: 'A △ (B △ C) = (A △ B) △ C' },
  { id: 'xorDistr', name: '∩ over △', statement: 'A ∩ (B △ C) = (A ∩ B) △ (A ∩ C)' },
  { id: 'diffOverInter', name: '∖ over ∩', statement: 'A ∖ (B ∩ C) = (A ∖ B) ∩ (A ∖ C)' },
  { id: 'diffSym', name: '∖ is symmetric', statement: 'A ∖ B = B ∖ A' },
  { id: 'unionDiff', name: '∪ over ∖', statement: 'A ∪ (B ∖ C) = (A ∪ B) ∖ (A ∪ C)' },
  { id: 'demSwapped', name: 'De Morgan with the connectives swapped', statement: '(A ∩ B)ᶜ = Aᶜ ∩ Bᶜ' },
];

export interface SetSizes {
  singles: { label: string; count: number }[];
  pairs: { label: string; count: number }[];
  triple: number;
  union: string[];
  formula: string;
  arithmetic: string;
  ok: boolean;
}

/** |A ∪ B ∪ C| counted the ticket’s way and checked against the union actually built. */
const compareElements = (p: string, q: string): number => {
  const np = Number(p);
  const nq = Number(q);
  if (Number.isFinite(np) && Number.isFinite(nq) && np !== nq) return np - nq;
  return p < q ? -1 : p > q ? 1 : 0;
};

export function inclusionExclusion(universe: string[], sets: Record<SetVar, string[]>): SetSizes {
  const at = (v: SetVar) => evalSetElements(sv(v), universe, sets);
  const inter = (a: string[], b: string[]) => a.filter((x) => b.includes(x));
  const uni = (a: string[], b: string[]) => a.concat(b.filter((x) => !a.includes(x)));
  const [A, B, C] = [at('A'), at('B'), at('C')];
  const ab = inter(A, B);
  const ac = inter(A, C);
  const bc = inter(B, C);
  const abc = inter(ab, C);
  const union = uni(uni(A, B), C).sort(compareElements);
  const total =
    A.length + B.length + C.length - ab.length - ac.length - bc.length + abc.length;
  return {
    singles: [
      { label: '|A|', count: A.length },
      { label: '|B|', count: B.length },
      { label: '|C|', count: C.length },
    ],
    pairs: [
      { label: '|A ∩ B|', count: ab.length },
      { label: '|A ∩ C|', count: ac.length },
      { label: '|B ∩ C|', count: bc.length },
    ],
    triple: abc.length,
    union,
    formula: '|A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|',
    arithmetic: `${A.length} + ${B.length} + ${C.length} − ${ab.length} − ${ac.length} − ${bc.length} + ${abc.length} = ${total}`,
    ok: total === union.length,
  };
}

export interface SetCounted {
  total: number;
  listed: string[][];
  truncated: boolean;
}

/** 𝒫(A) listed until the plate fills up; the count is always 2^|A|, not the listed length. */
export function powerSetSample(elements: string[], cap = 16): SetCounted {
  const all: string[][] = [];
  const n = Math.min(elements.length, 6);
  const walk = (i: number, chosen: string[]) => {
    if (i === n) {
      all.push(chosen);
      return;
    }
    walk(i + 1, chosen);
    walk(i + 1, [...chosen, elements[i]]);
  };
  walk(0, []);
  // Smallest subsets first, so a truncated listing still shows the ones a student writes down.
  all.sort((p, q) => {
    if (p.length !== q.length) return p.length - q.length;
    for (let i = 0; i < p.length; i += 1) {
      const c = compareElements(p[i], q[i]);
      if (c !== 0) return c;
    }
    return 0;
  });
  const listed = all.slice(0, cap);
  return { total: 2 ** elements.length, listed, truncated: 2 ** elements.length > listed.length };
}

export interface SetProduct {
  total: number;
  listed: string[];
  truncated: boolean;
}

export function productSample(a: string[], b: string[], cap = 18): SetProduct {
  const listed: string[] = [];
  for (const x of a) {
    for (const y of b) {
      if (listed.length < cap) listed.push(`(${x}, ${y})`);
    }
  }
  return { total: a.length * b.length, listed, truncated: a.length * b.length > listed.length };
}

export interface SetPreset {
  id: string;
  name: string;
  universe: string[];
  sets: Record<SetVar, string[]>;
  note: string;
}

export const SET_PRESETS: SetPreset[] = [
  {
    id: 'ticket',
    name: 'The ticket’s own sets',
    universe: ['1', '2', '3', '4', '5', '6', '7'],
    sets: { A: ['1', '2', '3', '4'], B: ['3', '4', '5', '6'], C: ['2', '4', '6'] },
    note: 'A ∖ B = {1, 2}, B ∖ A = {5, 6} and (A ∪ B)ᶜ = {7} are the published lines of Worked Example 1 — check them here before trusting the arithmetic.',
  },
  {
    id: 'disjoint',
    name: 'Disjoint pair',
    universe: ['1', '2', '3', '4', '5', '6'],
    sets: { A: ['1', '2', '3'], B: ['4', '5', '6'], C: ['2', '5'] },
    note: 'A ∩ B = ∅, so |A ∪ B| = |A| + |B| with nothing subtracted — the inclusion–exclusion term vanishes rather than the sets.',
  },
  {
    id: 'nested',
    name: 'Nested chain A ⊆ B',
    universe: ['1', '2', '3', '4', '5'],
    sets: { A: ['2', '3'], B: ['1', '2', '3', '4'], C: ['3', '4', '5'] },
    note: 'When A ⊆ B the difference A ∖ B is empty and A ∩ B = A, which is how a marker recognises that you understood ⊆ instead of just drawing two circles.',
  },
];

// ============================================================================
// 4. DIJKSTRA SHORTEST PATH (Multi-Preset) & MINIMUM SPANNING TREE (MST)
// ============================================================================

export type DijkstraPresetId = 'compendium' | 'ticket2Exam' | 'test16' | 'courseLecture6' | 'courseLecture8';

export interface GraphPresetSpec {
  id: DijkstraPresetId;
  name: string;
  directed: boolean;
  defaultSource: string;
  targetHint: string;
  nodes: string[];
  coords: Record<string, { x: number; y: number }>;
  edges: Array<{ u: string; v: string; w: number }>;
}

export const DIJKSTRA_PRESETS: Record<DijkstraPresetId, GraphPresetSpec> = {
  compendium: {
    id: 'compendium',
    name: 'Ticket 2 Main Graph (A → F = 13, Undirected)',
    directed: false,
    defaultSource: 'A',
    targetHint: 'F',
    nodes: ['A', 'B', 'C', 'D', 'E', 'F'],
    coords: {
      A: { x: 80, y: 125 },
      B: { x: 215, y: 55 },
      C: { x: 215, y: 195 },
      D: { x: 380, y: 65 },
      E: { x: 380, y: 195 },
      F: { x: 520, y: 125 },
    },
    edges: [
      { u: 'A', v: 'B', w: 4 },
      { u: 'A', v: 'C', w: 2 },
      { u: 'C', v: 'B', w: 1 },
      { u: 'B', v: 'D', w: 5 },
      { u: 'C', v: 'D', w: 8 },
      { u: 'C', v: 'E', w: 10 },
      { u: 'D', v: 'E', w: 2 },
      { u: 'D', v: 'F', w: 6 },
      { u: 'E', v: 'F', w: 3 },
    ],
  },
  ticket2Exam: {
    id: 'ticket2Exam',
    name: 'Official Ticket 2 Exam DAG (0 → 7 = 11, Directed)',
    directed: true,
    defaultSource: '0',
    targetHint: '7',
    nodes: ['0', '1', '2', '3', '4', '5', '6', '7'],
    coords: {
      '0': { x: 65, y: 125 },
      '1': { x: 195, y: 50 },
      '2': { x: 195, y: 125 },
      '3': { x: 195, y: 200 },
      '4': { x: 365, y: 50 },
      '5': { x: 365, y: 125 },
      '6': { x: 365, y: 200 },
      '7': { x: 535, y: 125 },
    },
    edges: [
      { u: '0', v: '1', w: 1 },
      { u: '0', v: '2', w: 1 },
      { u: '0', v: '3', w: 1 },
      { u: '1', v: '4', w: 2 },
      { u: '2', v: '4', w: 3 },
      { u: '2', v: '6', w: 4 },
      { u: '3', v: '6', w: 2 },
      { u: '4', v: '5', w: 6 },
      { u: '4', v: '7', w: 8 },
      { u: '5', v: '6', w: 7 },
      { u: '6', v: '7', w: 9 },
    ],
  },
  test16: {
    id: 'test16',
    name: 'Official Test Problem #16 (a → z = 6, Undirected)',
    directed: false,
    defaultSource: 'a',
    targetHint: 'z',
    nodes: ['a', 'b', 'c', 'd', 'e', 'z'],
    coords: {
      a: { x: 80, y: 125 },
      b: { x: 215, y: 55 },
      c: { x: 385, y: 55 },
      d: { x: 215, y: 195 },
      e: { x: 385, y: 195 },
      z: { x: 520, y: 125 },
    },
    edges: [
      { u: 'a', v: 'b', w: 4 },
      { u: 'a', v: 'd', w: 2 },
      { u: 'b', v: 'c', w: 3 },
      { u: 'b', v: 'e', w: 3 },
      { u: 'c', v: 'z', w: 2 },
      { u: 'd', v: 'e', w: 3 },
      { u: 'e', v: 'z', w: 1 },
    ],
  },
  courseLecture6: {
    id: 'courseLecture6',
    name: 'Lecture 6-Node Network (A → D/E = 20, Undirected)',
    directed: false,
    defaultSource: 'A',
    targetHint: 'E',
    nodes: ['A', 'B', 'C', 'D', 'E', 'F'],
    coords: {
      A: { x: 90, y: 185 },
      B: { x: 265, y: 205 },
      C: { x: 255, y: 120 },
      D: { x: 455, y: 175 },
      E: { x: 445, y: 55 },
      F: { x: 185, y: 50 },
    },
    edges: [
      { u: 'A', v: 'B', w: 7 },
      { u: 'A', v: 'C', w: 9 },
      { u: 'A', v: 'F', w: 14 },
      { u: 'B', v: 'C', w: 10 },
      { u: 'B', v: 'D', w: 15 },
      { u: 'C', v: 'D', w: 11 },
      { u: 'C', v: 'F', w: 2 },
      { u: 'D', v: 'E', w: 6 },
      { u: 'E', v: 'F', w: 9 },
    ],
  },
  courseLecture8: {
    id: 'courseLecture8',
    name: 'Lecture 8-Node Digraph (A → H = 7, Directed)',
    directed: true,
    defaultSource: 'A',
    targetHint: 'H',
    nodes: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    coords: {
      A: { x: 65, y: 125 },
      B: { x: 195, y: 50 },
      C: { x: 195, y: 125 },
      D: { x: 195, y: 200 },
      E: { x: 365, y: 50 },
      F: { x: 365, y: 125 },
      G: { x: 365, y: 200 },
      H: { x: 535, y: 125 },
    },
    edges: [
      { u: 'A', v: 'B', w: 1 },
      { u: 'A', v: 'C', w: 1 },
      { u: 'A', v: 'D', w: 1 },
      { u: 'B', v: 'E', w: 2 },
      { u: 'C', v: 'E', w: 3 },
      { u: 'C', v: 'G', w: 4 },
      { u: 'D', v: 'G', w: 2 },
      { u: 'E', v: 'F', w: 6 },
      { u: 'E', v: 'H', w: 8 },
      { u: 'F', v: 'G', w: 7 },
      { u: 'G', v: 'H', w: 4 },
    ],
  },
};

export interface DijkstraStep {
  step: number;
  settledNode: string;
  settledList: string[];
  distances: Record<string, number>;
  predecessors: Record<string, string | null>;
  relaxations: string;
}

export const DIJKSTRA_NODES = DIJKSTRA_PRESETS.compendium.nodes;
export const DIJKSTRA_EDGES = DIJKSTRA_PRESETS.compendium.edges;

export function runDijkstra(
  source: string = 'A',
  presetId: DijkstraPresetId = 'compendium'
): {
  preset: GraphPresetSpec;
  steps: DijkstraStep[];
  finalDistances: Record<string, number>;
  finalPredecessors: Record<string, string | null>;
  shortestPathTo: (target: string) => string[];
} {
  const preset = DIJKSTRA_PRESETS[presetId];
  const validSource = preset.nodes.includes(source) ? source : preset.defaultSource;

  const adj: Record<string, Array<{ to: string; w: number }>> = {};
  for (const n of preset.nodes) adj[n] = [];
  for (const e of preset.edges) {
    adj[e.u].push({ to: e.v, w: e.w });
    if (!preset.directed) {
      adj[e.v].push({ to: e.u, w: e.w });
    }
  }

  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  for (const n of preset.nodes) {
    dist[n] = n === validSource ? 0 : Infinity;
    prev[n] = null;
  }

  const settled = new Set<string>();
  const steps: DijkstraStep[] = [];

  for (let i = 1; i <= preset.nodes.length; i++) {
    let best: string | null = null;
    for (const n of preset.nodes) {
      if (!settled.has(n) && (best === null || dist[n] < dist[best])) {
        best = n;
      }
    }
    if (!best || dist[best] === Infinity) break;

    settled.add(best);
    const notes: string[] = [];

    for (const edge of adj[best]) {
      if (settled.has(edge.to)) continue;
      const candidate = dist[best] + edge.w;
      if (candidate < dist[edge.to]) {
        const oldStr = dist[edge.to] === Infinity ? '∞' : String(dist[edge.to]);
        dist[edge.to] = candidate;
        prev[edge.to] = best;
        notes.push(`λ(${edge.to}): ${oldStr} → ${candidate} via ${best}`);
      }
    }

    steps.push({
      step: i,
      settledNode: best,
      settledList: Array.from(settled),
      distances: { ...dist },
      predecessors: { ...prev },
      relaxations: notes.length ? notes.join('; ') : 'No further improvements',
    });
  }

  const shortestPathTo = (target: string): string[] => {
    const path: string[] = [];
    let cur: string | null = target;
    let guard = 0;
    while (cur && guard++ < 16) {
      path.unshift(cur);
      if (cur === validSource) break;
      cur = prev[cur];
    }
    return path[0] === validSource ? path : [];
  };

  return {
    preset,
    steps,
    finalDistances: dist,
    finalPredecessors: prev,
    shortestPathTo,
  };
}

// Minimum Spanning Tree (Course Extremal Problems 6-vertex graph)
export interface MstEdge {
  id: string;
  u: string;
  v: string;
  w: number;
}

export const MST_NODES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export const MST_COORDS: Record<string, { x: number; y: number }> = {
  A: { x: 80, y: 125 },
  B: { x: 225, y: 52 },
  C: { x: 395, y: 52 },
  D: { x: 225, y: 198 },
  E: { x: 395, y: 198 },
  F: { x: 530, y: 125 },
};

export const MST_EDGES: MstEdge[] = [
  { id: 'AB', u: 'A', v: 'B', w: 3 },
  { id: 'CD', u: 'C', v: 'D', w: 4 },
  { id: 'DE', u: 'D', v: 'E', w: 4 },
  { id: 'CE', u: 'C', v: 'E', w: 4 },
  { id: 'BC', u: 'B', v: 'C', w: 6 },
  { id: 'EF', u: 'E', v: 'F', w: 7 },
  { id: 'AD', u: 'A', v: 'D', w: 8 },
  { id: 'BD', u: 'B', v: 'D', w: 9 },
  { id: 'CF', u: 'C', v: 'F', w: 9 },
  { id: 'BE', u: 'B', v: 'E', w: 10 },
];

export interface MstStep {
  step: number;
  consideredEdge: MstEdge;
  action: 'added' | 'skipped-cycle' | 'deleted' | 'kept-bridge';
  selectedEdgeIds: string[];
  removedEdgeIds: string[];
  currentWeight: number;
  explanation: string;
}

function isGraphConnected(nodes: readonly string[], edges: MstEdge[]): boolean {
  if (nodes.length === 0) return true;
  const adj: Record<string, string[]> = {};
  for (const n of nodes) adj[n] = [];
  for (const e of edges) {
    adj[e.u].push(e.v);
    adj[e.v].push(e.u);
  }
  const seen = new Set<string>([nodes[0]]);
  const queue = [nodes[0]];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const nxt of adj[cur]) {
      if (!seen.has(nxt)) {
        seen.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return seen.size === nodes.length;
}

export function runMst(algorithm: 'kruskal' | 'reverseDelete'): {
  steps: MstStep[];
  finalEdgeIds: string[];
  totalWeight: number;
} {
  const steps: MstStep[] = [];

  if (algorithm === 'kruskal') {
    const sorted = [...MST_EDGES].sort((a, b) => a.w - b.w);
    const parent: Record<string, string> = {};
    for (const n of MST_NODES) parent[n] = n;
    const find = (x: string): string => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const selected: MstEdge[] = [];
    const rejected: string[] = [];

    for (const e of sorted) {
      if (selected.length === MST_NODES.length - 1) break;
      const ru = find(e.u);
      const rv = find(e.v);
      if (ru !== rv) {
        parent[ru] = rv;
        selected.push(e);
        steps.push({
          step: steps.length + 1,
          consideredEdge: e,
          action: 'added',
          selectedEdgeIds: selected.map((x) => x.id),
          removedEdgeIds: [...rejected],
          currentWeight: selected.reduce((s, x) => s + x.w, 0),
          explanation: `Add (${e.u}, ${e.v}) of weight ${e.w} — connects two disjoint components (${selected.length}/${MST_NODES.length - 1} edges).`,
        });
      } else {
        rejected.push(e.id);
        steps.push({
          step: steps.length + 1,
          consideredEdge: e,
          action: 'skipped-cycle',
          selectedEdgeIds: selected.map((x) => x.id),
          removedEdgeIds: [...rejected],
          currentWeight: selected.reduce((s, x) => s + x.w, 0),
          explanation: `Skip (${e.u}, ${e.v}) of weight ${e.w} — would form a cycle!`,
        });
      }
    }

    return {
      steps,
      finalEdgeIds: selected.map((x) => x.id),
      totalWeight: selected.reduce((s, x) => s + x.w, 0),
    };
  }

  // Reverse-Delete (sort descending, delete heaviest edge that keeps graph connected)
  const sortedDesc = [...MST_EDGES].sort((a, b) => b.w - a.w);
  let remaining = [...MST_EDGES];
  const deleted: string[] = [];

  for (const e of sortedDesc) {
    if (remaining.length === MST_NODES.length - 1) break;
    const without = remaining.filter((x) => x.id !== e.id);
    if (isGraphConnected(MST_NODES, without)) {
      remaining = without;
      deleted.push(e.id);
      steps.push({
        step: steps.length + 1,
        consideredEdge: e,
        action: 'deleted',
        selectedEdgeIds: remaining.map((x) => x.id),
        removedEdgeIds: [...deleted],
        currentWeight: remaining.reduce((s, x) => s + x.w, 0),
        explanation: `Delete heaviest cycle edge (${e.u}, ${e.v}) of weight ${e.w} — graph remains connected (${remaining.length} edges left).`,
      });
    } else {
      steps.push({
        step: steps.length + 1,
        consideredEdge: e,
        action: 'kept-bridge',
        selectedEdgeIds: remaining.map((x) => x.id),
        removedEdgeIds: [...deleted],
        currentWeight: remaining.reduce((s, x) => s + x.w, 0),
        explanation: `Keep (${e.u}, ${e.v}) of weight ${e.w} — deleting it would disconnect the graph (bridge)!`,
      });
    }
  }

  return {
    steps,
    finalEdgeIds: remaining.map((x) => x.id),
    totalWeight: remaining.reduce((s, x) => s + x.w, 0),
  };
}

// ============================================================================
// 4B. MAX-FLOW & MIN-CUT WORKBENCH (Ford–Fulkerson, BFS = Edmonds–Karp)
// ============================================================================

export type FlowPresetId = 'fig21' | 'unitDiamond' | 'lecture7';

export interface FlowArcSpec {
  id: string;
  u: string;
  v: string;
  cap: number;
}

export interface FlowNetworkSpec {
  id: string;
  name: string;
  courseRef: string;
  source: string;
  sink: string;
  nodes: string[];
  display?: Record<string, string>;
  coords: Record<string, { x: number; y: number }>;
  arcs: FlowArcSpec[];
  seedPath?: string[];
}

export const FLOW_PRESETS: Record<FlowPresetId, FlowNetworkSpec> = {
  fig21: {
    id: 'fig21',
    name: 'Ticket 2 Figure 2.1 — ω(f) = 19, min cut {s, b}',
    courseRef: 'Ticket 2 Q1 — Worked Augmenting-Path Trace (Edmonds–Karp)',
    source: 's',
    sink: 't',
    nodes: ['s', 'a', 'b', 'c', 'd', 't'],
    coords: {
      s: { x: 52, y: 140 },
      a: { x: 212, y: 58 },
      b: { x: 212, y: 222 },
      c: { x: 424, y: 58 },
      d: { x: 424, y: 222 },
      t: { x: 584, y: 140 },
    },
    arcs: [
      { id: 's-a', u: 's', v: 'a', cap: 10 },
      { id: 's-b', u: 's', v: 'b', cap: 10 },
      { id: 'a-b', u: 'a', v: 'b', cap: 2 },
      { id: 'a-c', u: 'a', v: 'c', cap: 4 },
      { id: 'a-d', u: 'a', v: 'd', cap: 8 },
      { id: 'b-d', u: 'b', v: 'd', cap: 9 },
      { id: 'd-c', u: 'd', v: 'c', cap: 6 },
      { id: 'c-t', u: 'c', v: 't', cap: 10 },
      { id: 'd-t', u: 'd', v: 't', cap: 10 },
    ],
  },
  unitDiamond: {
    id: 'unitDiamond',
    name: 'Ticket 2 Worked Example 2 — 4-vertex diamond, ω(f) = 2 needs a reversal',
    courseRef: 'Ticket 2 Q1 Worked Example 2 — Why Backward Residual Edges Are Essential',
    source: 's',
    sink: 't',
    nodes: ['s', 'x', 'y', 't'],
    coords: {
      s: { x: 70, y: 140 },
      x: { x: 300, y: 52 },
      y: { x: 300, y: 228 },
      t: { x: 530, y: 140 },
    },
    arcs: [
      { id: 's-x', u: 's', v: 'x', cap: 1 },
      { id: 's-y', u: 's', v: 'y', cap: 1 },
      { id: 'x-y', u: 'x', v: 'y', cap: 1 },
      { id: 'x-t', u: 'x', v: 't', cap: 1 },
      { id: 'y-t', u: 'y', v: 't', cap: 1 },
    ],
    seedPath: ['s', 'x', 'y', 't'],
  },
  lecture7: {
    id: 'lecture7',
    name: 'Extremal-Problems lecture 7-vertex demo — ω(f) = 10',
    courseRef: 'Ticket 2 Q1 Worked Example 3 — Course Lecture Notation (ω(f), div(u) = 0)',
    source: 's',
    sink: 't',
    nodes: ['s', 'v1', 'v2', 'v3', 'v4', 'v5', 't'],
    display: {
      v1: 'v₁',
      v2: 'v₂',
      v3: 'v₃',
      v4: 'v₄',
      v5: 'v₅',
    },
    coords: {
      s: { x: 50, y: 140 },
      v1: { x: 172, y: 56 },
      v2: { x: 172, y: 224 },
      v4: { x: 336, y: 56 },
      v3: { x: 336, y: 224 },
      v5: { x: 470, y: 100 },
      t: { x: 592, y: 108 },
    },
    arcs: [
      { id: 's-v1', u: 's', v: 'v1', cap: 6 },
      { id: 's-v2', u: 's', v: 'v2', cap: 4 },
      { id: 'v1-v3', u: 'v1', v: 'v3', cap: 4 },
      { id: 'v1-v4', u: 'v1', v: 'v4', cap: 2 },
      { id: 'v2-v3', u: 'v2', v: 'v3', cap: 2 },
      { id: 'v2-v5', u: 'v2', v: 'v5', cap: 4 },
      { id: 'v3-t', u: 'v3', v: 't', cap: 6 },
      { id: 'v4-v5', u: 'v4', v: 'v5', cap: 4 },
      { id: 'v5-t', u: 'v5', v: 't', cap: 4 },
    ],
  },
};

export interface FlowLeg {
  arcId: string;
  forward: boolean;
  residual: number;
}

export interface FlowStep {
  step: number;
  path: string[];
  chain: string;
  legs: FlowLeg[];
  bottleneck: number;
  tightArcIds: string[];
  reversedArcIds: string[];
  valueAfter: number;
  flows: Record<string, number>;
  seeded: boolean;
  explanation: string;
}

export interface FlowSolveResult {
  spec: FlowNetworkSpec;
  arcs: FlowArcSpec[];
  nodes: string[];
  flows: Record<string, number>;
  residual: Record<string, { fwd: number; back: number }>;
  value: number;
  steps: FlowStep[];
  reachable: string[];
  sSide: string[];
  tSide: string[];
  cutArcIds: string[];
  cutCapacity: number;
  certified: boolean;
  div: Record<string, number>;
  conservationOk: boolean;
  saturatedArcIds: string[];
}

export function resolveFlowArcs(
  spec: FlowNetworkSpec,
  capacityOverride?: Record<string, number>
): FlowArcSpec[] {
  return spec.arcs.map((a) => {
    const raw = capacityOverride?.[a.id];
    const cap = typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, raw) : a.cap;
    return { ...a, cap };
  });
}

export function runMaxFlow(
  spec: FlowNetworkSpec,
  capacityOverride?: Record<string, number>
): FlowSolveResult {
  const arcs = resolveFlowArcs(spec, capacityOverride);
  const byId: Record<string, FlowArcSpec> = {};
  for (const a of arcs) byId[a.id] = a;

  const nodes: string[] = [...spec.nodes];
  for (const a of arcs) {
    if (!nodes.includes(a.u)) nodes.push(a.u);
    if (!nodes.includes(a.v)) nodes.push(a.v);
  }

  const label = (n: string) => spec.display?.[n] ?? n;
  const outArcs: Record<string, FlowArcSpec[]> = {};
  const inArcs: Record<string, FlowArcSpec[]> = {};
  for (const n of nodes) {
    outArcs[n] = [];
    inArcs[n] = [];
  }
  for (const a of arcs) {
    outArcs[a.u].push(a);
    inArcs[a.v].push(a);
  }

  const flow: Record<string, number> = {};
  for (const a of arcs) flow[a.id] = 0;

  const legHead = (leg: FlowLeg) => {
    const a = byId[leg.arcId];
    return leg.forward ? a.v : a.u;
  };
  const legText = (leg: FlowLeg) => {
    const a = byId[leg.arcId];
    return leg.forward
      ? `${label(a.u)}→${label(a.v)}`
      : `${label(a.v)}→${label(a.u)}⁻¹`;
  };

  // Residual arcs of a node: unused headroom first, then cancellable flow.
  const residualFrom = (n: string): FlowLeg[] => {
    const legs: FlowLeg[] = [];
    for (const a of outArcs[n] ?? []) {
      const fwd = a.cap - flow[a.id];
      if (fwd > 0) legs.push({ arcId: a.id, forward: true, residual: fwd });
    }
    for (const a of inArcs[n] ?? []) {
      if (flow[a.id] > 0) legs.push({ arcId: a.id, forward: false, residual: flow[a.id] });
    }
    return legs;
  };

  const reachFromSource = (): string[] => {
    const seen = new Set<string>([spec.source]);
    const queue = [spec.source];
    for (let i = 0; i < queue.length; i++) {
      for (const leg of residualFrom(queue[i])) {
        const v = legHead(leg);
        if (!seen.has(v)) {
          seen.add(v);
          queue.push(v);
        }
      }
    }
    return nodes.filter((n) => seen.has(n));
  };

  const bfsPath = (): FlowLeg[] | null => {
    const parent: Record<string, FlowLeg | null> = { [spec.source]: null };
    const queue = [spec.source];
    for (let i = 0; i < queue.length && !Object.prototype.hasOwnProperty.call(parent, spec.sink); i++) {
      for (const leg of residualFrom(queue[i])) {
        const v = legHead(leg);
        if (Object.prototype.hasOwnProperty.call(parent, v)) continue;
        parent[v] = leg;
        if (v === spec.sink) break;
        queue.push(v);
      }
    }
    if (!Object.prototype.hasOwnProperty.call(parent, spec.sink)) return null;
    const legs: FlowLeg[] = [];
    let cur: string = spec.sink;
    let guard = 0;
    while (parent[cur] && guard++ < nodes.length + 4) {
      const leg = parent[cur] as FlowLeg;
      legs.unshift(leg);
      cur = leg.forward ? byId[leg.arcId].u : byId[leg.arcId].v;
    }
    return legs;
  };

  const steps: FlowStep[] = [];
  let value = 0;

  const pushLegs = (legs: FlowLeg[], seeded: boolean): void => {
    const bottleneck = Math.min(...legs.map((l) => l.residual));
    if (!(bottleneck > 0)) return;
    for (const leg of legs) {
      flow[leg.arcId] += leg.forward ? bottleneck : -bottleneck;
    }
    value += bottleneck;
    const path: string[] = [legs.length ? byId[legs[0].arcId].u : spec.source];
    for (const leg of legs) path.push(legHead(leg));
    const tightArcIds = legs.filter((l) => l.residual === bottleneck).map((l) => l.arcId);
    const reversedArcIds = legs.filter((l) => !l.forward).map((l) => l.arcId);
    steps.push({
      step: steps.length + 1,
      path,
      chain: path.map(label).join(' → '),
      legs,
      bottleneck,
      tightArcIds,
      reversedArcIds,
      valueAfter: value,
      flows: { ...flow },
      seeded,
      explanation: `${path.map(label).join(' → ')}; Δ = min(${legs
        .map((l) => l.residual)
        .join(', ')}) = ${bottleneck}${
        reversedArcIds.length
          ? ` — cancels ${bottleneck} on ${reversedArcIds
              .map((id) => `${label(byId[id].u)}→${label(byId[id].v)}`)
              .join(', ')}`
          : ''
      }; ω(f) = ${value}.`,
    });
  };

  const seed = spec.seedPath;
  if (seed && seed.length > 1) {
    const legs: FlowLeg[] = [];
    let ok = true;
    for (let i = 0; i < seed.length - 1; i++) {
      const hop = (outArcs[seed[i]] ?? []).find((a) => a.v === seed[i + 1]);
      if (!hop || hop.cap - flow[hop.id] <= 0) {
        ok = false;
        break;
      }
      legs.push({ arcId: hop.id, forward: true, residual: hop.cap - flow[hop.id] });
    }
    if (ok) pushLegs(legs, true);
  }

  for (let guard = 0; guard < 200; guard++) {
    const legs = bfsPath();
    if (!legs) break;
    pushLegs(legs, false);
  }

  const reachable = reachFromSource();
  const inS = new Set(reachable);
  const cutArcIds = arcs.filter((a) => inS.has(a.u) && !inS.has(a.v)).map((a) => a.id);
  const cutCapacity = cutArcIds.reduce((s, id) => s + byId[id].cap, 0);

  const div: Record<string, number> = {};
  for (const n of nodes) {
    const into = (inArcs[n] ?? []).reduce((s, a) => s + flow[a.id], 0);
    const out = (outArcs[n] ?? []).reduce((s, a) => s + flow[a.id], 0);
    div[n] = into - out;
  }
  const conservationOk = nodes
    .filter((n) => n !== spec.source && n !== spec.sink)
    .every((n) => div[n] === 0);

  const residual: Record<string, { fwd: number; back: number }> = {};
  for (const a of arcs) {
    residual[a.id] = { fwd: a.cap - flow[a.id], back: flow[a.id] };
  }

  return {
    spec,
    arcs,
    nodes,
    flows: { ...flow },
    residual,
    value,
    steps,
    reachable,
    sSide: reachable,
    tSide: nodes.filter((n) => !inS.has(n)),
    cutArcIds,
    cutCapacity,
    certified: !inS.has(spec.sink) && cutCapacity === value && conservationOk,
    div,
    conservationOk,
    saturatedArcIds: arcs.filter((a) => a.cap > 0 && flow[a.id] === a.cap).map((a) => a.id),
  };
}

export interface FlowGrade {
  complete: boolean;
  missingArcIds: string[];
  feasible: boolean;
  problems: string[];
  div: Record<string, number>;
  value: number;
  valueAtSink: number;
  maxValue: number;
  maximal: boolean;
  deficit: number;
  verdict: string;
}

export function gradeFlowAssignment(
  result: FlowSolveResult,
  entered: Record<string, number>
): FlowGrade {
  const { arcs, spec } = result;
  const label = (n: string) => spec.display?.[n] ?? n;
  const missingArcIds = arcs
    .filter((a) => {
      const v = entered[a.id];
      return v === undefined || v === null || !Number.isFinite(v);
    })
    .map((a) => a.id);
  const problems: string[] = [];

  for (const a of arcs) {
    const v = entered[a.id];
    if (!Number.isFinite(v)) continue;
    if (v < 0) {
      problems.push(
        `${label(a.u)}→${label(a.v)} carries ${v}: flow can never be negative (0 ≤ f ≤ c).`
      );
    } else if (v > a.cap) {
      problems.push(
        `${label(a.u)}→${label(a.v)} carries ${v} but c = ${a.cap}: the capacity constraint is violated.`
      );
    }
  }

  const div: Record<string, number> = {};
  for (const n of result.nodes) {
    const into = arcs
      .filter((a) => a.v === n && Number.isFinite(entered[a.id]))
      .reduce((s, a) => s + (entered[a.id] as number), 0);
    const out = arcs
      .filter((a) => a.u === n && Number.isFinite(entered[a.id]))
      .reduce((s, a) => s + (entered[a.id] as number), 0);
    div[n] = into - out;
  }
  for (const n of result.nodes) {
    if (n === spec.source || n === spec.sink) continue;
    if (div[n] !== 0) {
      problems.push(
        `div(${label(n)}) = ${div[n]} ≠ 0 — ${label(n)} must emit exactly what it receives.`
      );
    }
  }

  const outOfSource = arcs
    .filter((a) => a.u === spec.source && Number.isFinite(entered[a.id]))
    .reduce((s, a) => s + (entered[a.id] as number), 0);
  const intoSource = arcs
    .filter((a) => a.v === spec.source && Number.isFinite(entered[a.id]))
    .reduce((s, a) => s + (entered[a.id] as number), 0);
  const intoSink = arcs
    .filter((a) => a.v === spec.sink && Number.isFinite(entered[a.id]))
    .reduce((s, a) => s + (entered[a.id] as number), 0);
  const outOfSink = arcs
    .filter((a) => a.u === spec.sink && Number.isFinite(entered[a.id]))
    .reduce((s, a) => s + (entered[a.id] as number), 0);
  const value = outOfSource - intoSource;
  const valueAtSink = intoSink - outOfSink;
  const complete = missingArcIds.length === 0;
  if (complete && value !== valueAtSink) {
    problems.push(
      `ω(f) counted at s is ${value} but counted at t is ${valueAtSink}: the two must agree.`
    );
  }

  const feasible = complete && problems.length === 0;
  const maximal = feasible && value === result.value;
  const verdict = !complete
    ? `Fill all ${arcs.length} arc flows before grading (${arcs.length - missingArcIds.length} entered).`
    : problems.length > 0
      ? `Not a feasible flow — ${problems.length} violation${problems.length === 1 ? '' : 's'} above.`
      : maximal
        ? `Feasible and maximal: ω(f) = ${value} = c(S, T) = ${result.cutCapacity}. Certified optimal.`
        : `Feasible, but ω(f) = ${value} < ${result.value}: it is not maximum — ${result.value - value} more can still be pushed.`;

  return {
    complete,
    missingArcIds,
    feasible,
    problems,
    div,
    value,
    valueAtSink,
    maxValue: result.value,
    maximal,
    deficit: result.value - value,
    verdict,
  };
}

export interface CutGrade {
  valid: boolean;
  problems: string[];
  arcIds: string[];
  capacity: number;
  minCapacity: number;
  isMinimum: boolean;
  verdict: string;
}

export function gradeSTCut(result: FlowSolveResult, sSide: string[]): CutGrade {
  const { arcs, spec } = result;
  const label = (n: string) => spec.display?.[n] ?? n;
  const chosen = new Set(sSide);
  const problems: string[] = [];
  if (!chosen.has(spec.source)) problems.push(`An s-t cut must put the source ${label(spec.source)} in S.`);
  if (chosen.has(spec.sink)) problems.push(`An s-t cut must keep the sink ${label(spec.sink)} in T = V \\ S.`);

  const arcIds = arcs.filter((a) => chosen.has(a.u) && !chosen.has(a.v)).map((a) => a.id);
  const capacity = arcIds.reduce((s, id) => s + (arcs.find((a) => a.id === id)?.cap ?? 0), 0);
  const valid = problems.length === 0 && sSide.length > 0;

  return {
    valid,
    problems,
    arcIds,
    capacity,
    minCapacity: result.cutCapacity,
    isMinimum: valid && capacity === result.cutCapacity,
    verdict: !valid
      ? `Not a valid s-t cut: ${problems.join(' ')}`
      : `c(S, T) = ${capacity}${capacity === result.value ? ` = ω(f) = ${result.value}` : ` > ω(f) = ${result.value}`} — ${
          capacity === result.cutCapacity
            ? `this IS a minimum cut; every arc across it (${arcIds.map((id) => {const a = arcs.find((x) => x.id === id)!;return `${label(a.u)}→${label(a.v)}`;}).join(', ')}) is saturated.`
            : `not minimum: the reachable-side cut {${result.sSide.map(label).join(', ')}} has capacity ${result.cutCapacity}.`
        }`,
  };
}

// ============================================================================
// 5. COMPENDIUM & PRACTICE BANK FILTERS
// ============================================================================

export function estimateTicketPages(ticket: ExamTicket): number {
  const sum = ticket.questions.reduce((acc, q) => acc + q.estimatedPages, 0);
  return Math.round(sum * 10) / 10;
}

export function filterTickets(
  tickets: ExamTicket[],
  query: string,
  kindFilter: 'all' | QuestionKind
): ExamTicket[] {
  const normalized = query.trim().toLowerCase();
  return tickets.filter((ticket) => {
    const kindMatch =
      kindFilter === 'all' || ticket.questions.some((q) => q.kind === kindFilter);
    if (!kindMatch) return false;
    if (!normalized) return true;

    const haystack = [
      ticket.code,
      ticket.shortTitle,
      ...ticket.domainTags,
      ...ticket.questions.map((q) => `${q.title} ${q.summary}`),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalized);
  });
}

export function filterPracticeProblems(
  problems: PracticeProblem[],
  query: string,
  category: 'all' | PracticeCategory
): PracticeProblem[] {
  const normalized = query.trim().toLowerCase();
  return problems.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (!normalized) return true;
    const haystack = `${p.number} ${p.title} ${p.prompt} ${p.finalAnswerSummary} ${p.sourceNote}`.toLowerCase();
    return haystack.includes(normalized);
  });
}
