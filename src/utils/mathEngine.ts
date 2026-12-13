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
  id: DfaId;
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
