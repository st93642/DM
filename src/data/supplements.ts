import type { PracticeProblem } from './types';

export const PRACTICE_PROBLEMS: PracticeProblem[] = [
  {
    id: 'tp-01',
    number: 1,
    title: 'Truth Tables for Six Compound Propositions',
    category: 'logic',
    relatedTickets: [3, 5, 7],
    sourceNote: 'Official Test-Problems Sheet · Problem 1',
    prompt:
      'Construct a complete truth table for each compound proposition: (a) p → ¬q, (b) ¬p ↔ q, (c) (p → q) ∨ (¬p → q), (d) (p → q) ∧ (¬p → q), (e) (p ↔ q) ∨ (¬p ↔ q), and (f) (¬p ↔ ¬q) ↔ (p ↔ q). Classify any tautologies or notable equivalences.',
    finalAnswerSummary: '(c), (e), and (f) are tautologies; (d) ≡ q; (b) ≡ p ⊕ q.',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Unified 4-Row Truth Table for Propositions (a)–(f)',
        headers: ['p', 'q', '(a) p→¬q', '(b) ¬p↔q', '(c) (p→q)∨(¬p→q)', '(d) (p→q)∧(¬p→q)', '(e) (p↔q)∨(¬p↔q)', '(f) (¬p↔¬q)↔(p↔q)'],
        rows: [
          ['T', 'T', 'F', 'F', 'T', 'T', 'T', 'T'],
          ['T', 'F', 'T', 'T', 'T', 'F', 'T', 'T'],
          ['F', 'T', 'T', 'T', 'T', 'T', 'T', 'T'],
          ['F', 'F', 'T', 'F', 'T', 'F', 'T', 'T'],
        ],
      },
      {
        type: 'prose',
        heading: 'Quick Takeaways for the Exam',
        paragraphs: [
          'Propositions (c), (e), and (f) are True on every row, so they are tautologies. In (c), either p is true (making ¬p → q true) or p is false (making p → q true).',
          'Proposition (d) simplifies to q because (¬p ∨ q) ∧ (p ∨ q) ≡ (¬p ∧ p) ∨ q ≡ F ∨ q ≡ q. Proposition (b) ¬p ↔ q has the same truth table as exclusive OR (p ⊕ q).',
        ],
      },
    ],
  },
  {
    id: 'tp-02',
    number: 2,
    title: '16-Row Truth Table for ((p → q) → r) → s',
    category: 'logic',
    relatedTickets: [5, 7],
    sourceNote: 'Official Test-Problems Sheet · Problem 2',
    prompt: 'Construct the full 16-row truth table for the 4-variable nested implication ((p → q) → r) → s and identify all falsifying assignments.',
    finalAnswerSummary: 'True on 11 rows; False on exactly 5 rows where s = F and either r = T or (p = T, q = F).',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Complete 16-Row Truth Table for ((p → q) → r) → s',
        headers: ['p', 'q', 'r', 's', 'p → q', '(p → q) → r', '((p → q) → r) → s'],
        rows: [
          ['T', 'T', 'T', 'T', 'T', 'T', 'T'],
          ['T', 'T', 'T', 'F', 'T', 'T', 'F'],
          ['T', 'T', 'F', 'T', 'T', 'F', 'T'],
          ['T', 'T', 'F', 'F', 'T', 'F', 'T'],
          ['T', 'F', 'T', 'T', 'F', 'T', 'T'],
          ['T', 'F', 'T', 'F', 'F', 'T', 'F'],
          ['T', 'F', 'F', 'T', 'F', 'T', 'T'],
          ['T', 'F', 'F', 'F', 'F', 'T', 'F'],
          ['F', 'T', 'T', 'T', 'T', 'T', 'T'],
          ['F', 'T', 'T', 'F', 'T', 'T', 'F'],
          ['F', 'T', 'F', 'T', 'T', 'F', 'T'],
          ['F', 'T', 'F', 'F', 'T', 'F', 'T'],
          ['F', 'F', 'T', 'T', 'T', 'T', 'T'],
          ['F', 'F', 'T', 'F', 'T', 'T', 'F'],
          ['F', 'F', 'F', 'T', 'T', 'F', 'T'],
          ['F', 'F', 'F', 'F', 'T', 'F', 'T'],
        ],
      },
      {
        type: 'callout',
        label: 'Exam Strategy',
        items: [
          'Fast check: An implication A → s is False if and only if A = T and s = F. Here A = (p → q) → r is False only when (p → q) = T and r = F (3 rows with s = F). Hence among the 8 rows with s = F, 3 yield True and 5 yield False.',
        ],
      },
    ],
  },
  {
    id: 'tp-03',
    number: 3,
    title: 'Combinational Circuit Evaluation: (p ∨ ¬r) ∧ (¬p ∨ (q ∨ ¬r))',
    category: 'logic',
    relatedTickets: [8, 7],
    sourceNote: 'Official Test-Problems Sheet · Problem 3 (Figure 3)',
    prompt:
      'Analyze the combinational circuit computing F(p, q, r) = (p ∨ ¬r) ∧ (¬p ∨ (q ∨ ¬r)). Simplify it algebraically and compute its output across all 8 input triples.',
    labLink: 'circuit',
    diagramId: 'sup-test3-4-circuits',
    finalAnswerSummary: 'Simplifies by distributivity to ¬r ∨ (p ∧ q) ≡ r → (p ∧ q); outputs 1 on 5 of 8 rows.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Algebraic Simplification & Verification',
        problem: 'Simplify F(p, q, r) = (p ∨ ¬r) ∧ (¬p ∨ (q ∨ ¬r)) and evaluate at sample inputs.',
        steps: [
          {
            label: 'Step 1 (Factor common ¬r)',
            detail: 'Apply Associativity and Distributivity of ∨ over ∧ using the shared literal ¬r.',
            math: '(p ∨ ¬r) ∧ ((¬p ∨ q) ∨ ¬r) ≡ ¬r ∨ (p ∧ (¬p ∨ q))',
          },
          {
            label: 'Step 2 (Distribute p and drop contradiction)',
            detail: 'Expand p ∧ (¬p ∨ q) and eliminate p ∧ ¬p ≡ 0.',
            math: '¬r ∨ ((p ∧ ¬p) ∨ (p ∧ q)) ≡ ¬r ∨ (p ∧ q) ≡ r → (p ∧ q)',
          },
          {
            label: 'Step 3 (Sample evaluation)',
            detail: 'At (p, q, r) = (1, 0, 1): top OR = 1 ∨ 0 = 1; bottom OR = 0 ∨ (0 ∨ 0) = 0; final AND = 1 ∧ 0 = 0. At (1, 1, 1): 1 ∧ 1 = 1.',
          },
        ],
        finalAnswer: 'F(p, q, r) ≡ ¬r ∨ (p ∧ q), which equals 0 only for (0,0,1), (0,1,1), and (1,0,1).',
      },
      {
        type: 'table',
        caption: 'Truth Table for Test Problem #3 Circuit',
        headers: ['p', 'q', 'r', 'p ∨ ¬r', '¬p ∨ q ∨ ¬r', 'Output F', '¬r ∨ (p ∧ q)'],
        rows: [
          ['0', '0', '0', '1', '1', '1', '1'],
          ['0', '0', '1', '0', '1', '0', '0'],
          ['0', '1', '0', '1', '1', '1', '1'],
          ['0', '1', '1', '0', '1', '0', '0'],
          ['1', '0', '0', '1', '1', '1', '1'],
          ['1', '0', '1', '1', '0', '0', '0'],
          ['1', '1', '0', '1', '1', '1', '1'],
          ['1', '1', '1', '1', '1', '1', '1'],
        ],
      },
    ],
  },
  {
    id: 'tp-04',
    number: 4,
    title: 'Output Formulas of Two Combinatorial Circuits (Rosen #40)',
    category: 'logic',
    relatedTickets: [8, 11],
    sourceNote: 'Official Test-Problems Sheet · Problem 4',
    diagramId: 'sup-test4-circuits',
    labLink: 'circuit',
    prompt:
      'Find the Boolean output expression for each combinatorial circuit: (a) inverters on p and q feeding an OR gate; (b) p and (¬p ∧ q) feeding an OR gate followed by an output inverter.',
    finalAnswerSummary: '(a) ¬p ∨ ¬q ≡ ¬(p ∧ q) [NAND]; (b) ¬(p ∨ (¬p ∧ q)) ≡ ¬p ∧ ¬q [NOR].',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Gate-by-Gate Signal Tracing',
        problem: 'Trace inputs p and q from left to right and simplify with Boolean identities.',
        steps: [
          {
            label: 'Circuit (a)',
            detail: 'Top inverter outputs ¬p; bottom inverter outputs ¬q; final OR gate yields ¬p ∨ ¬q.',
            math: 'Out_a(p, q) = ¬p ∨ ¬q ≡ ¬(p ∧ q)  [De Morgan: NAND gate]',
          },
          {
            label: 'Circuit (b) Stage 1 & 2',
            detail: 'Lower inverter produces ¬p; AND gate combines ¬p with q to give ¬p ∧ q; OR gate computes p ∨ (¬p ∧ q).',
            math: 'p ∨ (¬p ∧ q) ≡ (p ∨ ¬p) ∧ (p ∨ q) ≡ 1 ∧ (p ∨ q) ≡ p ∨ q',
          },
          {
            label: 'Circuit (b) Final Inverter',
            detail: 'The trailing NOT gate negates p ∨ q.',
            math: 'Out_b(p, q) = ¬(p ∨ (¬p ∧ q)) ≡ ¬(p ∨ q) ≡ ¬p ∧ ¬q  [NOR gate]',
          },
        ],
        finalAnswer: '(a) ¬p ∨ ¬q (NAND); (b) ¬(p ∨ (¬p ∧ q)) ≡ ¬p ∧ ¬q (NOR).',
      },
    ],
  },
  {
    id: 'tp-05',
    number: 5,
    title: 'Prove De Morgan’s Laws of Propositional Logic',
    category: 'logic',
    relatedTickets: [11, 5, 3],
    sourceNote: 'Official Test-Problems Sheet · Problem 5 (Table 2)',
    prompt: 'Prove both De Morgan logical equivalences: ¬(p ∧ q) ≡ ¬p ∨ ¬q and ¬(p ∨ q) ≡ ¬p ∧ ¬q.',
    finalAnswerSummary: 'Verified identically across all 4 truth assignments of (p, q).',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Truth-Table Proof of Both De Morgan Laws',
        headers: ['p', 'q', '¬p', '¬q', 'p ∧ q', '¬(p ∧ q)', '¬p ∨ ¬q', 'p ∨ q', '¬(p ∨ q)', '¬p ∧ ¬q'],
        rows: [
          ['T', 'T', 'F', 'F', 'T', 'F', 'F', 'T', 'F', 'F'],
          ['T', 'F', 'F', 'T', 'F', 'T', 'T', 'T', 'F', 'F'],
          ['F', 'T', 'T', 'F', 'F', 'T', 'T', 'T', 'F', 'F'],
          ['F', 'F', 'T', 'T', 'F', 'T', 'T', 'F', 'T', 'T'],
        ],
      },
      {
        type: 'prose',
        paragraphs: [
          'Because columns ¬(p ∧ q) and ¬p ∨ ¬q match identically in every row (F, T, T, T), ¬(p ∧ q) ↔ (¬p ∨ ¬q) is a tautology. Likewise, columns ¬(p ∨ q) and ¬p ∧ ¬q match identically in every row (F, F, F, T).',
        ],
      },
    ],
  },
  {
    id: 'tp-06',
    number: 6,
    title: 'Disprove Equivalence of Nested Implications (Rosen #33)',
    category: 'logic',
    relatedTickets: [5, 11],
    sourceNote: 'Official Test-Problems Sheet · Problem 6',
    prompt: 'Show that (p → q) → (r → s) and (p → r) → (q → s) are NOT logically equivalent.',
    finalAnswerSummary: 'Counterexample: p = F, q = T, r = F, s = F yields LHS = True but RHS = False.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Counterexample Proof of Non-Equivalence',
        problem: 'Find a truth assignment (p, q, r, s) giving opposite truth values to the two formulas.',
        steps: [
          {
            label: 'Step 1 (Choose counterexample)',
            detail: 'Set p = F, q = T, r = F, s = F.',
          },
          {
            label: 'Step 2 (Evaluate LHS)',
            detail: 'Compute (p → q) → (r → s) under (F, T, F, F).',
            math: '(F → T) → (F → F) = T → T = True',
          },
          {
            label: 'Step 3 (Evaluate RHS)',
            detail: 'Compute (p → r) → (q → s) under (F, T, F, F).',
            math: '(F → F) → (T → F) = T → F = False',
          },
        ],
        finalAnswer: 'Because LHS = True ≠ False = RHS at (p,q,r,s) = (F,T,F,F), the formulas are NOT logically equivalent (symmetric counterexample: F,F,T,F).',
      },
    ],
  },
  {
    id: 'tp-07',
    number: 7,
    title: 'Negating Universal and Existential Quantifiers',
    category: 'logic',
    relatedTickets: [4, 12],
    sourceNote: 'Official Test-Problems Sheet · Problem 7',
    prompt: 'What are the formal negations of the statements ∀x(x² > x) and ∃x(x² = 2)?',
    finalAnswerSummary: '¬∀x(x² > x) ≡ ∃x(x² ≤ x) and ¬∃x(x² = 2) ≡ ∀x(x² ≠ 2).',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'De Morgan’s Laws for Quantifiers',
        problem: 'Push the negation symbol inward past each quantifier.',
        steps: [
          {
            label: 'First Statement',
            detail: 'By ¬∀x P(x) ≡ ∃x ¬P(x), negate the strict inequality x² > x to x² ≤ x.',
            math: '¬∀x (x² > x)  ≡  ∃x ¬(x² > x)  ≡  ∃x (x² ≤ x)',
          },
          {
            label: 'Second Statement',
            detail: 'By ¬∃x Q(x) ≡ ∀x ¬Q(x), negate equality x² = 2 to x² ≠ 2.',
            math: '¬∃x (x² = 2)  ≡  ∀x ¬(x² = 2)  ≡  ∀x (x² ≠ 2)',
          },
        ],
        finalAnswer: '∃x(x² ≤ x) and ∀x(x² ≠ 2).',
      },
    ],
  },
  {
    id: 'tp-08',
    number: 8,
    title: 'Truth Values of Quantified Statements over ℝ',
    category: 'logic',
    relatedTickets: [4, 12],
    sourceNote: 'Official Test-Problems Sheet · Problem 8',
    prompt:
      'Determine the truth value of each statement when the domain of discourse is all real numbers ℝ: (a) ∃x(x³ = −1), (b) ∃x(x⁴ < x²), (c) ∀x((−x)² = x²), (d) ∀x(2x > x).',
    finalAnswerSummary: '(a) True, (b) True, (c) True, (d) False.',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Evaluation over Domain U = ℝ',
        headers: ['Statement', 'Truth Value', 'Witness or Counterexample'],
        rows: [
          ['(a) ∃x (x³ = −1)', 'TRUE', 'Witness x = −1 ∈ ℝ since (−1)³ = −1'],
          ['(b) ∃x (x⁴ < x²)', 'TRUE', 'Witness x = 1/2 ∈ ℝ since (1/2)⁴ = 1/16 < 1/4 = (1/2)²'],
          ['(c) ∀x ((−x)² = x²)', 'TRUE', 'For every x ∈ ℝ, (−x)² = (−1)²x² = 1·x² = x²'],
          ['(d) ∀x (2x > x)', 'FALSE', 'Counterexample x = 0 (0 ≯ 0) or x = −1 (−2 ≯ −1)'],
        ],
      },
    ],
  },
  {
    id: 'tp-09',
    number: 9,
    title: 'Identifying the Fallacy in the Classic "2 = 1" Proof',
    category: 'logic',
    relatedTickets: [4, 11],
    sourceNote: 'Official Test-Problems Sheet · Problem 9',
    prompt:
      'What is wrong with the proof: (1) a = b → (2) a² = ab → (3) a² − b² = ab − b² → (4) (a − b)(a + b) = b(a − b) → (5) a + b = b → (6) 2b = b → (7) 2 = 1?',
    finalAnswerSummary: 'Step 4 → Step 5 divides both sides by (a − b), which equals 0 because Step 1 assumes a = b.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Line-by-Line Logical Audit',
        problem: 'Locate the exact invalid algebraic inference.',
        steps: [
          {
            label: 'Steps 1–4 (Valid)',
            detail: 'Multiplying both sides by a, subtracting b², and factoring a² − b² = (a − b)(a + b) are all valid algebra steps.',
          },
          {
            label: 'Step 4 → Step 5 (THE MISTAKE)',
            detail: 'Dividing both sides by (a − b) is illegal when a − b = 0. Because Step 1 says a = b, we have a − b = 0, so Step 4 just says 0 · (a + b) = b · 0 (0 = 0), which does not mean a + b = b.',
            math: 'a = b  ⇒  a − b = 0  ⇒  dividing by (a − b) is dividing by ZERO',
          },
          {
            label: 'Note on Step 6 → Step 7',
            detail: 'If b = 0, dividing 2b = b by b is a second division-by-zero mistake.',
          },
        ],
        finalAnswer: 'The proof breaks at Step 4 → Step 5 because it divides by (a − b) = 0.',
      },
    ],
  },
  {
    id: 'tp-10',
    number: 10,
    title: 'Cardinality Proof for Odd Positive Integers Less Than 10',
    category: 'sets',
    relatedTickets: [2],
    sourceNote: 'Official Test-Problems Sheet · Problem 10',
    prompt: 'Is the statement "Let A be the set of odd positive integers less than 10. Then |A| = 5" true? Prove it.',
    finalAnswerSummary: 'True: A = {1, 3, 5, 7, 9} admits an explicit bijection with {1, 2, 3, 4, 5}, so |A| = 5.',
    solutionBlocks: [
      {
        type: 'theorem',
        title: 'Proof that |A| = 5',
        statement: 'For A = {x ∈ ℤ⁺ | x is odd and x < 10}, the cardinality is |A| = 5.',
        proof: [
          'By definition, an odd positive integer has the form x = 2k − 1 for k ∈ {1, 2, 3, …}.',
          'Imposing x < 10 gives 2k − 1 < 10 ⇔ 2k < 11 ⇔ k ≤ 5, so k ∈ {1, 2, 3, 4, 5}.',
          'Listing all elements explicitly yields A = {1, 3, 5, 7, 9}.',
          'The map f: {1, 2, 3, 4, 5} → A defined by f(k) = 2k − 1 is both injective and surjective (a bijection), hence |A| = 5. Q.E.D.',
        ],
      },
    ],
  },
  {
    id: 'tp-11',
    number: 11,
    title: 'Roster Enumeration of Four Set-Builder Definitions',
    category: 'sets',
    relatedTickets: [2],
    sourceNote: 'Official Test-Problems Sheet · Problem 11',
    prompt:
      'List all members of: (a) {x ∈ ℝ | x² = 1}, (b) {x ∈ ℤ⁺ | x < 12}, (c) {x | x is the square of an integer and x < 100}, (d) {x ∈ ℤ | x² = 2}.',
    finalAnswerSummary: '(a) {−1, 1}; (b) {1..11}; (c) {0, 1, 4, 9, 16, 25, 36, 49, 64, 81}; (d) ∅.',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Roster Forms and Cardinalities',
        headers: ['Set', 'Roster Enumeration', 'Cardinality', 'Justification'],
        rows: [
          ['(a)', '{−1, 1}', '2', 'x² − 1 = (x − 1)(x + 1) = 0 in ℝ'],
          ['(b)', '{1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11}', '11', 'Positive integers start at 1 (0 excluded); strict < 12'],
          ['(c)', '{0, 1, 4, 9, 16, 25, 36, 49, 64, 81}', '10', 'k² for k ∈ {0, ±1, …, ±9}; 10² = 100 is excluded'],
          ['(d)', '∅ (empty set)', '0', '√2 ≈ 1.4142 is irrational, so no integer satisfies x² = 2'],
        ],
      },
    ],
  },
  {
    id: 'tp-12',
    number: 12,
    title: 'Binary Expansion of (241)₁₀',
    category: 'sets',
    relatedTickets: [5, 7, 10],
    sourceNote: 'Official Test-Problems Sheet · Problem 12',
    prompt: 'Find the binary (base-2) expansion of the decimal integer (241)₁₀ using successive Euclidean division by 2 and verify by positional weights.',
    finalAnswerSummary: '(241)₁₀ = (11110001)₂ = 128 + 64 + 32 + 16 + 1.',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Euclidean Division Algorithm by 2 (Read Remainders Bottom-to-Top)',
        headers: ['Step', 'Division', 'Quotient', 'Remainder (Bit)'],
        rows: [
          ['1 (LSB)', '241 ÷ 2', '120', '1 (b₀)'],
          ['2', '120 ÷ 2', '60', '0 (b₁)'],
          ['3', '60 ÷ 2', '30', '0 (b₂)'],
          ['4', '30 ÷ 2', '15', '0 (b₃)'],
          ['5', '15 ÷ 2', '7', '1 (b₄)'],
          ['6', '7 ÷ 2', '3', '1 (b₅)'],
          ['7', '3 ÷ 2', '1', '1 (b₆)'],
          ['8 (MSB)', '1 ÷ 2', '0', '1 (b₇)'],
        ],
      },
      {
        type: 'prose',
        paragraphs: [
          'Reading remainders from MSB to LSB gives (241)₁₀ = (11110001)₂. Positional verification: 1·2⁷ + 1·2⁶ + 1·2⁵ + 1·2⁴ + 0·2³ + 0·2² + 0·2¹ + 1·2⁰ = 128 + 64 + 32 + 16 + 1 = 241.',
        ],
      },
    ],
  },
  {
    id: 'tp-13',
    number: 13,
    title: 'Adjacency & Incidence Matrices for 3-Vertex Directed Graph {a, b, c}',
    category: 'graphs',
    relatedTickets: [1, 3],
    sourceNote: 'Official Test-Problems Sheet · Problem 13',
    prompt:
      'Construct both the adjacency matrix A and the directed incidence matrix M (using professor’s convention: −1 for start vertex / tail, +1 for end vertex / head) for the 3-vertex digraph with arcs e₁=(a,b), e₂=(a,c), e₃=(b,c), e₄=(c,b).',
    finalAnswerSummary: 'A has row sums (out-degrees) 2, 1, 1; M has 4 columns summing to 0 each.',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Adjacency Matrix A(G) (Row = Start, Column = End)',
        headers: ['From \\ To', 'a', 'b', 'c', 'd⁺(v)'],
        variant: 'matrix',
        rows: [
          ['a', '0', '1', '1', '2'],
          ['b', '0', '0', '1', '1'],
          ['c', '0', '1', '0', '1'],
        ],
      },
      {
        type: 'table',
        caption: 'Directed Incidence Matrix M(G) (−1 = Start Point, +1 = End Point)',
        headers: ['Vertex \\ Arc', 'e₁ (a→b)', 'e₂ (a→c)', 'e₃ (b→c)', 'e₄ (c→b)'],
        variant: 'matrix',
        rows: [
          ['a', '−1', '−1', '0', '0'],
          ['b', '+1', '0', '−1', '+1'],
          ['c', '0', '+1', '+1', '−1'],
        ],
      },
    ],
  },
  {
    id: 'tp-14',
    number: 14,
    title: 'In-Degrees & Out-Degrees of a 5-Vertex Directed Graph',
    category: 'graphs',
    relatedTickets: [4, 9, 1],
    sourceNote: 'Official Test-Problems Sheet · Problem 14',
    prompt:
      'Find the in-degree d⁻(v) and out-degree d⁺(v) of every vertex {a, b, c, d, e} in the directed graph (loops at a and d, plus two pairs of oppositely directed arcs: a⇄b and b⇄e), and check the directed degree-sum rule.',
    finalAnswerSummary: 'Every self-loop adds +1 to BOTH d⁻(v) and d⁺(v); ∑ d⁻(v) = ∑ d⁺(v) = |E| = 14.',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Degree Table for the 14-Arc Directed Graph {a, b, c, d, e}',
        headers: ['Vertex', 'Incoming Arcs', 'd⁻(v)', 'Outgoing Arcs', 'd⁺(v)'],
        highlightLastRow: true,
        rows: [
          ['a', '(a,a), (b,a), (d,a)', '3', '(a,a), (a,b), (a,c), (a,e)', '4'],
          ['b', '(a,b), (c,b), (d,b), (e,b)', '4', '(b,a), (b,e)', '2'],
          ['c', '(a,c), (d,c), (e,c)', '3', '(c,b)', '1'],
          ['d', '(d,d), (e,d)', '2', '(d,d), (d,a), (d,b), (d,c)', '4'],
          ['e', '(a,e), (b,e)', '2', '(e,b), (e,c), (e,d)', '3'],
          ['Sum', 'Directed Handshaking Check', '14', 'Matches |E| = 14', '14'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'In an undirected graph a self-loop adds +2 to d(v). In a directed graph a self-loop (v, v) adds +1 to d⁻(v) and +1 to d⁺(v) (still +2 in total).',
          'Two curved arcs between the same pair of vertices are NOT parallel copies: here a⇄b and b⇄e each carry one arc in each direction, so they contribute +1 to d⁺ of one endpoint and +1 to d⁻ of the other. Read every arrowhead before you write the table.',
        ],
      },
    ],
  },
  {
    id: 'tp-15',
    number: 15,
    title: 'Graph Isomorphism Between 6-Vertex Graphs G and H',
    category: 'graphs',
    relatedTickets: [6, 1],
    sourceNote: 'Official Test-Problems Sheet · Problem 15',
    prompt:
      'Find an explicit vertex bijection f: V(G) → V(H) proving that the 6-vertex graphs G (vertices u₁…u₆) and H (vertices v₁…v₆) are isomorphic, and verify edge preservation.',
    diagramId: 'sup-test15-iso',
    finalAnswerSummary: 'f(u₁)=v₄, f(u₂)=v₃, f(u₃)=v₆, f(u₄)=v₅, f(u₅)=v₁, f(u₆)=v₂ preserves all 7 edges.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Invariant-Guided Construction of Isomorphism f',
        problem: 'Match degree-3 hubs and connecting paths between G and H.',
        steps: [
          {
            label: 'Step 1 (Compare degree sequences)',
            detail: 'Both G and H have |V| = 6, |E| = 7, and identical degree sequence (3, 3, 2, 2, 2, 2).',
          },
          {
            label: 'Step 2 (Match degree-3 hubs)',
            detail: 'In G, the degree-3 vertices are {u₂, u₄}. In H, the degree-3 vertices are {v₃, v₅}. Set f(u₂) = v₃ and f(u₄) = v₅.',
          },
          {
            label: 'Step 3 (Match the unique length-3 path)',
            detail: 'Between u₂ and u₄ lies one length-3 path u₂–u₆–u₅–u₄ (and two length-2 paths via u₁ and u₃). Between v₃ and v₅ lies one length-3 path v₃–v₂–v₁–v₅ (and two length-2 paths via v₄ and v₆). Hence f(u₆) = v₂, f(u₅) = v₁, f(u₁) = v₄, f(u₃) = v₆.',
          },
        ],
        finalAnswer: 'All 7 edges map bijectively: {u₁u₂, u₂u₃, u₃u₄, u₄u₁, u₄u₅, u₅u₆, u₆u₂} ↦ {v₄v₃, v₃v₆, v₆v₅, v₅v₄, v₅v₁, v₁v₂, v₂v₃}. Hence G ≅ H.',
      },
    ],
  },
  {
    id: 'tp-16',
    number: 16,
    title: 'Dijkstra’s Shortest Path on 6-Vertex Graph {a, b, c, d, e, z}',
    category: 'graphs',
    relatedTickets: [2],
    sourceNote: 'Official Test-Problems Sheet · Problem 16',
    prompt:
      'Use Dijkstra’s algorithm to find the shortest path and distance from vertex a to vertex z in the undirected weighted graph with edges ab=4, ad=2, bc=3, be=3, cz=2, de=3, ez=1.',
    labLink: 'dijkstra',
    diagramId: 'sup-test16-dijkstra',
    finalAnswerSummary: 'Shortest path is a → d → e → z with minimum total distance λ(z) = 2 + 3 + 1 = 6.',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Dijkstra Execution Trace (Professor’s λ(v) / ACTUAL / OUT Format)',
        headers: ['Step', 'ACTUAL (Settled)', 'λ(a)', 'λ(b)', 'λ(c)', 'λ(d)', 'λ(e)', 'λ(z)', 'Relaxations'],
        highlightLastRow: true,
        rows: [
          ['Init', '—', '0', '∞', '∞', '∞', '∞', '∞', 'Initialize λ(a) = 0'],
          ['1', 'a (OUT)', '0*', '4 (a)', '∞', '2 (a)', '∞', '∞', 'Relax ab=4, ad=2'],
          ['2', 'd (OUT)', '0*', '4 (a)', '∞', '2*', '5 (d)', '∞', 'Relax de: 2+3=5'],
          ['3', 'b (OUT)', '0*', '4*', '7 (b)', '2*', '5 (d)', '∞', 'Relax bc: 4+3=7; be: min(5,7)=5'],
          ['4', 'e (OUT)', '0*', '4*', '7 (b)', '2*', '5*', '6 (e)', 'Relax ez: 5+1=6'],
          ['5', 'z (TARGET)', '0*', '4*', '7 (b)', '2*', '5*', '6*', 'Target z reached! Path a→d→e→z = 6'],
        ],
      },
    ],
  },
  {
    id: 'tp-17',
    number: 17,
    title: 'Adjacency Matrices of the Ticket 1 Undirected Graph and Digraph',
    category: 'graphs',
    relatedTickets: [1],
    sourceNote: 'Test-Problems Sheet · Section B, Tickets 1 and 4 (worked answers)',
    prompt:
      'Write the adjacency matrix of the 4-vertex undirected graph with edges e₁=AB, e₂=BC, e₃=CD, e₄=AC, e₅=BD, and of the digraph with arcs B→A, B→C, C→D, C→A, A→D. Read the degrees back off both matrices.',
    diagramId: 'sup-ticket1-graphs',
    finalAnswerSummary:
      'Undirected rows (A, B, C, D): 0110 | 1011 | 1101 | 0110. Directed rows: 0001 | 1010 | 1001 | 0000. Row sums give d = 2, 3, 3, 2 and d⁺ = 1, 2, 2, 0.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Filling the Adjacency Matrices',
        problem: 'Entry (v, w) counts edges joining v and w (undirected) or arcs from v to w (directed).',
        steps: [
          {
            label: 'Step 1 (Order the vertices)',
            detail:
              'Use the same order A, B, C, D for rows and columns in both matrices. An adjacency matrix is meaningless until that order is fixed, so write it on the answer sheet.',
          },
          {
            label: 'Step 2 (Undirected entries)',
            detail:
              'Mark 1 for each of AB, BC, CD, AC, BD and mirror it: row A = 0 1 1 0, row B = 1 0 1 1, row C = 1 1 0 1, row D = 0 1 1 0.',
          },
          {
            label: 'Step 3 (Symmetry check)',
            detail:
              'The undirected matrix must equal its transpose (edge AC appears at (A,C) and (C,A)) and its diagonal is 0 because the graph has no loops.',
          },
          {
            label: 'Step 4 (Directed entries)',
            detail:
              'Row = tail, column = head: A→D gives row A = 0 0 0 1; B→A and B→C give row B = 1 0 1 0; C→A and C→D give row C = 1 0 0 1; D has no outgoing arc → row D = 0 0 0 0.',
          },
          {
            label: 'Step 5 (Read the degrees)',
            detail:
              'Undirected row sums: 2, 3, 3, 2. Directed row sums are out-degrees (1, 2, 2, 0) and column sums are in-degrees (2, 0, 1, 2) — the same numbers Ticket 4 asks for.',
          },
          {
            label: 'Step 6 (Count the entries)',
            detail:
              'Every edge contributes 2 to the undirected total and every arc contributes 1 to the directed total: 10 = 2 · 5 and 5 = |arcs|, so nothing was missed.',
          },
        ],
        finalAnswer:
          'A(G) = 0110 / 1011 / 1101 / 0110 and A(H) = 0001 / 1010 / 1001 / 0000 (rows and columns ordered A, B, C, D).',
      },
      {
        type: 'table',
        caption: 'Adjacency Matrices Side by Side (row/column order A, B, C, D)',
        headers: ['Vertex', 'A(G) row', 'Row sum = d(v)', 'A(H) row', 'Row sum = d⁺(v)'],
        highlightLastRow: true,
        rows: [
          ['A', '0 1 1 0', '2', '0 0 0 1', '1'],
          ['B', '1 0 1 1', '3', '1 0 1 0', '2'],
          ['C', '1 1 0 1', '3', '1 0 0 1', '2'],
          ['D', '0 1 1 0', '2', '0 0 0 0', '0'],
          ['Total', '10 = 2|E|', '10', '5 = |arcs|', '5'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'In a directed adjacency matrix, entry (v, w) is the arc leaving v and arriving at w. Reading rows as “incoming” instead of “outgoing” turns every out-degree into an in-degree.',
          'The undirected matrix is symmetric about the main diagonal; the directed one is not. If your digraph matrix looks symmetric you have silently added the reverse arcs.',
          'The all-zero diagonal is a statement about the graph, not a default: a loop at v would put a 1 (or the loop count) at (v, v).',
        ],
      },
    ],
  },
  {
    id: 'tp-18',
    number: 18,
    title: 'Incidence Matrices of the Ticket 3 Graph and Digraph',
    category: 'graphs',
    relatedTickets: [3],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 3 (worked answer)',
    prompt:
      'Build the incidence matrix of the undirected graph with edges e₁=AB, e₂=BC, e₃=CD, e₄=AC, e₅=BD and of the digraph with arcs B→A, B→C, C→D, C→A, A→D, then verify each matrix against the vertex degrees.',
    diagramId: 'sup-ticket1-graphs',
    finalAnswerSummary:
      'Undirected rows: 1100 | 0110 | 0011 | 1010 | 0101. Directed rows (−1 at the tail, +1 at the head): +1−100 | 0−1+10 | 00−1+1 | +10−10 | −100+1.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Edges as Rows, Vertices as Columns',
        problem: 'The incidence matrix has one row per edge and one column per vertex.',
        steps: [
          {
            label: 'Step 1 (Fix the axes)',
            detail:
              'Rows are ordered e₁, e₂, e₃, e₄, e₅ and columns A, B, C, D. Any other order gives a row/column-permuted but equivalent matrix — state the order you used.',
          },
          {
            label: 'Step 2 (Undirected entries)',
            detail:
              'Write 1 in the two endpoint columns of each edge: e₁=AB → 1100, e₂=BC → 0110, e₃=CD → 0011, e₄=AC → 1010, e₅=BD → 0101.',
          },
          {
            label: 'Step 3 (Column sums are degrees)',
            detail:
              'Column A has 1s in e₁ and e₄ → d(A) = 2; column B in e₁, e₂, e₅ → 3; column C in e₂, e₃, e₄ → 3; column D in e₃, e₅ → 2. Total 10 ones = 2|E|.',
          },
          {
            label: 'Step 4 (Directed entries)',
            detail:
              'For each arc write −1 at the tail and +1 at the head: B→A → (+1, −1, 0, 0), B→C → (0, −1, +1, 0), C→D → (0, 0, −1, +1), C→A → (+1, 0, −1, 0), A→D → (−1, 0, 0, +1).',
          },
          {
            label: 'Step 5 (Check against in/out degrees)',
            detail:
              'Column sum = d⁻(v) − d⁺(v): A = 2 − 1 = +1, B = 0 − 2 = −2, C = 1 − 2 = −1, D = 2 − 0 = +2. The four sums add to 0, as they must, because the matrix holds five +1s and five −1s.',
          },
        ],
        finalAnswer:
          'B(G) rows: 1100, 0110, 0011, 1010, 0101. B(H) rows: +1−100, 0−1+10, 00−1+1, +10−10, −100+1. Column sums reproduce the Ticket 4 degrees exactly.',
      },
      {
        type: 'table',
        caption: 'Incidence Matrices (columns ordered A, B, C, D)',
        headers: ['Edge / Arc', 'Undirected row', 'Directed row', 'Directed column-sum check'],
        highlightLastRow: true,
        rows: [
          ['e₁ / B→A', '1 1 0 0', '+1 −1 0 0', 'A +1, B −1'],
          ['e₂ / B→C', '0 1 1 0', '0 −1 +1 0', 'B −1, C +1'],
          ['e₃ / C→D', '0 0 1 1', '0 0 −1 +1', 'C −1, D +1'],
          ['e₄ / C→A', '1 0 1 0', '+1 0 −1 0', 'A +1, C −1'],
          ['e₅ / A→D', '0 1 0 1', '−1 0 0 +1', 'A −1, D +1'],
          ['Column totals', '2 3 3 2 = d(v)', 'five +1 and five −1', '+1 −2 −1 +2 = 0'],
        ],
      },
      {
        type: 'callout',
        label: 'Exam Strategy',
        items: [
          'Some textbooks write +1 at the tail and −1 at the head. Both conventions are correct — declare yours, because the sign of every column sum depends on it.',
          'Incidence matrices are |E| × |V| while adjacency matrices are |V| × |V|. If your matrix came out square you built the wrong one.',
          'In an undirected incidence matrix every row contains exactly two 1s; a loop shows as a single 2 in its row.',
        ],
      },
    ],
  },
  {
    id: 'tp-19',
    number: 19,
    title: 'Vertex Degrees and the Handshake Checks on the Ticket 4 Graphs',
    category: 'graphs',
    relatedTickets: [4, 9],
    sourceNote: 'Test-Problems Sheet · Section B, Tickets 4 and 9 (Ticket 9 says “see ticket 4”)',
    prompt:
      'Compute d(v) for every vertex of the undirected graph {A, B, C, D} with edges AB, BC, CD, AC, BD, and d⁻(v), d⁺(v) for the digraph with arcs B→A, B→C, C→D, C→A, A→D. Verify both degree-sum rules.',
    diagramId: 'sup-ticket1-graphs',
    finalAnswerSummary:
      'Undirected: d(A)=2, d(B)=3, d(C)=3, d(D)=2 with ∑d = 10 = 2|E|. Directed: A 2/1, B 0/2, C 1/2, D 2/0 with ∑d⁻ = ∑d⁺ = 5 = |E|.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Counting Incident Edges and Arcs',
        problem: 'd(v) counts edges incident with v; d⁻ and d⁺ count arcs entering and leaving v.',
        steps: [
          {
            label: 'Step 1 (Undirected counts)',
            detail:
              'A is an endpoint of AB and AC → d(A) = 2. B: AB, BC, BD → 3. C: BC, CD, AC → 3. D: CD, BD → 2.',
          },
          {
            label: 'Step 2 (Handshake theorem)',
            detail:
              '∑d(v) = 2 + 3 + 3 + 2 = 10 = 2 · 5 = 2|E|. The number of odd-degree vertices (B and C) is even, exactly as the corollary requires.',
          },
          {
            label: 'Step 3 (Directed counts)',
            detail:
              'Into A: B→A, C→A → d⁻(A) = 2; out of A: A→D → d⁺(A) = 1. B: in 0, out 2. C: in 1 (B→C), out 2 (C→D, C→A). D: in 2 (C→D, A→D), out 0.',
          },
          {
            label: 'Step 4 (Directed degree-sum rule)',
            detail:
              '∑d⁻ = 2 + 0 + 1 + 2 = 5 and ∑d⁺ = 1 + 2 + 2 + 0 = 5, both equal |arcs| = 5 — every arc has exactly one tail and one head.',
          },
          {
            label: 'Step 5 (Classify the vertices)',
            detail: 'B is a source (d⁻ = 0) and D is a sink (d⁺ = 0). An isolated vertex would have d⁻ = d⁺ = 0; there is none here.',
          },
        ],
        finalAnswer:
          'd = (2, 3, 3, 2) with ∑d = 2|E| = 10; (d⁻, d⁺) = A(2,1), B(0,2), C(1,2), D(2,0) with ∑d⁻ = ∑d⁺ = |E| = 5.',
      },
      {
        type: 'table',
        caption: 'Degree Table with Both Handshake Checks',
        headers: ['Vertex', 'd(v) undirected', 'd⁻(v)', 'd⁺(v)', 'd⁻ + d⁺', 'Role in the digraph'],
        highlightLastRow: true,
        rows: [
          ['A', '2', '2', '1', '3', '—'],
          ['B', '3', '0', '2', '2', 'source'],
          ['C', '3', '1', '2', '3', '—'],
          ['D', '2', '2', '0', '2', 'sink'],
          ['Sum', '10 = 2|E|', '5 = |E|', '5 = |E|', '10 = 2|E|', '2 odd-degree vertices'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'A self-loop contributes 2 to the undirected degree (it is incident twice with the same vertex) but only 1 to d⁻ and 1 to d⁺ in a digraph.',
          'Parallel edges also count separately — d(v) counts incident edges, not distinct neighbours. d(v) = |N(v)| only in a simple graph.',
          'Ticket 9 is literally the same question (“see ticket 4”), so one rehearsed answer covers two tickets.',
        ],
      },
    ],
  },
  {
    id: 'tp-20',
    number: 20,
    title: 'Dijkstra on the Ticket 2 Weighted Digraph from 0 to 7',
    category: 'graphs',
    relatedTickets: [2],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 2 (worked answer)',
    prompt:
      'Run Dijkstra’s algorithm from vertex 0 over the digraph with arcs 0→1 (1), 0→2 (1), 0→3 (1), 1→4 (2), 2→4 (3), 2→6 (4), 3→6 (2), 4→5 (6), 4→7 (8), 5→6 (7), 6→7 (9). Record every λ(v), the ACTUAL vertex chosen at each step, and the shortest route to 7.',
    labLink: 'dijkstra',
    diagramId: 'sup-ticket2-dijkstra-07',
    finalAnswerSummary: 'λ = 0, 1, 1, 1, 3, 9, 3, 11 and the shortest path is 0 → 1 → 4 → 7 with length 1 + 2 + 8 = 11.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Settling Vertices in λ-Order',
        problem: 'Repeatedly mark the unsettled vertex with the smallest λ as ACTUAL, then relax its outgoing arcs.',
        steps: [
          {
            label: 'Step 1 (Initialise)',
            detail: 'λ(0) = 0 and every other λ = ∞. Ties are broken by the smaller index, which is why 1 is settled before 2 and 3.',
          },
          {
            label: 'Step 2 (ACTUAL 0)',
            detail: 'Relax the three arcs out of 0: λ(1) = 1, λ(2) = 1, λ(3) = 1, each with predecessor 0.',
          },
          {
            label: 'Step 3 (ACTUAL 1)',
            detail: 'Only arc 1→4 (2): λ(4) = 1 + 2 = 3 with predecessor 1.',
          },
          {
            label: 'Step 4 (ACTUAL 2)',
            detail: '2→4 (3) would give 1 + 3 = 4 ≥ 3, so λ(4) keeps predecessor 1. 2→6 (4) gives λ(6) = 5.',
          },
          {
            label: 'Step 5 (ACTUAL 3)',
            detail:
              '3→6 (2) gives 1 + 2 = 3 < 5, so λ(6) improves to 3 with predecessor 3. This is the step that punishes anyone who settles 6 too early.',
          },
          {
            label: 'Step 6 (ACTUAL 4)',
            detail: '4→5 (6): λ(5) = 9. 4→7 (8): λ(7) = 11 with predecessor 4.',
          },
          {
            label: 'Step 7 (ACTUAL 6, then 5)',
            detail:
              '6→7 (9) gives 3 + 9 = 12 ≥ 11, so the route through 6 loses. 5→6 (7) gives 9 + 7 = 16 ≥ 3, no change. Finally 7 is settled with λ(7) = 11.',
          },
          {
            label: 'Step 8 (Read the path back)',
            detail: 'Predecessor chain from 7: p(7) = 4, p(4) = 1, p(1) = 0 → 0 → 1 → 4 → 7, cost 1 + 2 + 8 = 11.',
          },
        ],
        finalAnswer:
          'λ = (0, 1, 1, 1, 3, 9, 3, 11); shortest path 0 → 1 → 4 → 7 = 11. Competing routes: 0→3→6→7 = 12 and 0→2→4→7 = 12.',
      },
      {
        type: 'table',
        caption: 'Dijkstra Execution Trace (predecessor in brackets, * = ACTUAL)',
        headers: ['Step', 'ACTUAL', 'λ(1)', 'λ(2)', 'λ(3)', 'λ(4)', 'λ(5)', 'λ(6)', 'λ(7)', 'Relaxations performed'],
        highlightLastRow: true,
        rows: [
          ['Init', '—', '∞', '∞', '∞', '∞', '∞', '∞', '∞', 'λ(0) = 0'],
          ['1', '0', '1 (0)', '1 (0)', '1 (0)', '∞', '∞', '∞', '∞', 'arcs 0→1, 0→2, 0→3'],
          ['2', '1', '1*', '1 (0)', '1 (0)', '3 (1)', '∞', '∞', '∞', 'arc 1→4: 1 + 2 = 3'],
          ['3', '2', '1*', '1*', '1 (0)', '3 (1)', '∞', '5 (2)', '∞', '2→4 rejected (4 ≥ 3); 2→6: 5'],
          ['4', '3', '1*', '1*', '1*', '3 (1)', '∞', '3 (3)', '∞', 'arc 3→6 improves 5 → 3'],
          ['5', '4', '1*', '1*', '1*', '3*', '9 (4)', '3 (3)', '11 (4)', 'arcs 4→5: 9 and 4→7: 11'],
          ['6', '6', '1*', '1*', '1*', '3*', '9 (4)', '3*', '11 (4)', 'arc 6→7 rejected (12 ≥ 11)'],
          ['7', '5', '1*', '1*', '1*', '3*', '9*', '3*', '11 (4)', 'arc 5→6 rejected (16 ≥ 3)'],
          ['8', '7', '1*', '1*', '1*', '3*', '9*', '3*', '11*', 'target 7 settled — stop'],
        ],
      },
      {
        type: 'callout',
        label: 'Exam Strategy',
        items: [
          'Keep the predecessor in brackets while you fill the λ table. The path is worth as much as the number, and the brackets are what let you rebuild it at the end.',
          'Once a vertex is ACTUAL its λ never changes — that is the whole point of settling in increasing λ order. Improving λ(6) had to happen while 6 was still open (step 4).',
          'Negative weights break Dijkstra. This graph is also a DAG, so topological-order relaxation would work too and needs no settled set.',
        ],
      },
    ],
  },
  {
    id: 'tp-21',
    number: 21,
    title: 'Turing Machine Protocol: Prepending a “0” to a Word',
    category: 'automata',
    relatedTickets: [5],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 5 (worked answer)',
    prompt:
      'Alphabet = { B, 0, 1 }, controls = { Neutral, Left, Right }, start state S1, stop state S0. Quintuples: (S1, B, S0, 0, N), (S1, 0, S1, 0, L), (S1, 1, S1, 1, L). Write the protocol of the machine on the tape B B 1 0 1 B with the head on the leftmost 1, and state the word produced.',
    labLink: 'tm',
    finalAnswerSummary: 'Three configurations: the machine halts in S0 with tape B 0 1 0 1 B, i.e. the word 101 becomes 0101.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Reading the Quintuples, Then the Run',
        problem: 'A quintuple is (current state, read symbol, next state, write symbol, move).',
        steps: [
          {
            label: 'Step 1 (Set up)',
            detail:
              'The head starts on the first symbol of the word, cell 3 of the tape B B 1 0 1 B (counting from 1). The two B cells to the left are the blank margin the machine will write into.',
          },
          {
            label: 'Step 2 (Line 1 — read a 1)',
            detail: 'In S1 reading 1 the rule (S1, 1, S1, 1, L) applies: rewrite the same 1 and move one cell left. Configuration: S1, B [B] 1 0 1 B.',
          },
          {
            label: 'Step 3 (Line 2 — read a blank)',
            detail:
              'In S1 reading B the rule (S1, B, S0, 0, N) applies: write 0 over the blank, do not move, enter the stop state S0. Configuration: S0, B [0] 1 0 1 B.',
          },
          {
            label: 'Step 4 (Halt and read the answer)',
            detail:
              'S0 is the stop state, so the run ends after two transitions. The used part of the tape is 0 1 0 1 — the original word 101 with a 0 prepended.',
          },
        ],
        finalAnswer:
          'Protocol: S1, B B 1 0 1 B → S1, B B 1 0 1 B (head left) → S0, B 0 1 0 1 B → stop. Output word: 0101.',
      },
      {
        type: 'table',
        caption: 'Protocol Table (head cell shown in brackets, as the sheet underlines it)',
        headers: ['Line', 'State', 'Tape', 'Symbol read', 'Written', 'Move', 'Rule used'],
        highlightLastRow: true,
        rows: [
          ['0', 'S1', 'B B [1] 0 1 B', '1', '—', '—', 'initial configuration'],
          ['1', 'S1', 'B [B] 1 0 1 B', 'B', '1 (unchanged)', 'L', '(S1, 1, S1, 1, L)'],
          ['2', 'S0', 'B [0] 1 0 1 B', '—', '0', 'N', '(S1, B, S0, 0, N) — stop state entered'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'The machine only works because the head is parked on the leftmost symbol at the start. Begin one cell too far right and the 0 lands inside the word.',
          'Move “N” (Neutral) still changes the state — here it is what makes S0 reachable, so the run must not be continued past it.',
          'Writing the symbol back unchanged (1 → 1) is normal: the rule exists to move the head, not to change the tape.',
        ],
      },
    ],
  },
  {
    id: 'tp-22',
    number: 22,
    title: 'Mealy Machine that Prints 1 Only on “111”',
    category: 'automata',
    relatedTickets: [6],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 6 (finite-state machine with output)',
    prompt:
      'Given the transducer with states S0, S1, S2 and arcs S0→S0|0,0, S0→S1|1,0, S1→S0|0,0, S1→S2|1,0, S2→S0|0,0, S2→S2|1,1 (label = input,output), compute the output string for the input word 10111 and write the protocol. Explain what each state remembers.',
    labLink: 'dfa',
    diagramId: 'sup-ticket6-output-111',
    finalAnswerSummary: 'Input 10111 → output 00001. Sₖ remembers “the current suffix is a run of k ones”; only S2 prints 1.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Stepping Through the Word',
        problem: 'A Mealy machine emits one output symbol per transition, so the output has the same length as the input.',
        steps: [
          {
            label: 'Step 1 (Read the 1)',
            detail: '(S0, 1) → S1 printing 0. Output so far: 0.',
          },
          {
            label: 'Step 2 (Read the 0)',
            detail: '(S1, 0) → S0 printing 0. The run of ones is broken, so the memory resets. Output: 00.',
          },
          {
            label: 'Step 3 (Read the 1)',
            detail: '(S0, 1) → S1 printing 0. Output: 000.',
          },
          {
            label: 'Step 4 (Read the 1)',
            detail: '(S1, 1) → S2 printing 0 — two consecutive ones are not enough. Output: 0000.',
          },
          {
            label: 'Step 5 (Read the last 1)',
            detail: '(S2, 1) → S2 printing 1. The third consecutive 1 triggers the only output-1 arc. Final string: 00001.',
          },
        ],
        finalAnswer: 'Protocol S0 →1,0→ S1 →0,0→ S0 →1,0→ S1 →1,0→ S2 →1,1→ S2, output string = 00001.',
      },
      {
        type: 'table',
        caption: 'Transition Table of the Transducer',
        headers: ['State', 'Meaning (length of the current 1-run)', 'On 0 → next, out', 'On 1 → next, out'],
        rows: [
          ['S0', 'no trailing 1s', 'S0, 0', 'S1, 0'],
          ['S1', 'one trailing 1', 'S0, 0', 'S2, 0'],
          ['S2', 'two trailing 1s', 'S0, 0', 'S2, 1'],
        ],
      },
      {
        type: 'table',
        caption: 'Extra Words Worth Rehearsing',
        headers: ['Input word', 'Output string', 'Why'],
        rows: [
          ['111', '001', 'the third 1 is the first to print 1'],
          ['1111', '0011', 'S2 loops, so each further 1 prints 1 — runs overlap'],
          ['00111', '00001', 'the leading 0s keep the machine in S0'],
          ['1010', '0000', 'no three consecutive 1s ever appear'],
        ],
      },
      {
        type: 'callout',
        label: 'Exam Strategy',
        items: [
          'Write the protocol as a chain of states with “input,output” on each arrow — the sheet does exactly that, and it is what earns the marks even when the final string is right.',
          'A Moore machine would need the output attached to the state instead; here S2 must print 1 only on the transition, so the course example is genuinely Mealy.',
          'Because S2 loops on 1, the word 1111 prints two 1s. If your answer prints only one, you forgot the self-loop.',
        ],
      },
    ],
  },
  {
    id: 'tp-23',
    number: 23,
    title: 'Finite State Machine without Output Accepting L = {1ⁿ}',
    category: 'automata',
    relatedTickets: [6],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 6 (FSM with no output)',
    prompt:
      'Construct a finite-state machine recognising L(M) = {1ⁿ | n = 0, 1, 2, …} over the alphabet {0, 1}, then classify the words λ, 1, 11, 111, 0, 10, 110, 01 as accepted or rejected.',
    labLink: 'dfa',
    diagramId: 'sup-ticket6-acceptor-1n',
    finalAnswerSummary: 'Two states: s0 (initial, accepting, loop on 1) and s1 (trap, loop on 0 and 1). λ, 1, 11, 111 accepted; 0, 10, 110, 01 rejected.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Two States Are Enough',
        problem: 'Accept exactly the words made only of 1s, including the empty word.',
        steps: [
          {
            label: 'Step 1 (Start in an accepting state)',
            detail: 'n = 0 is allowed, so the initial state s0 must itself be final — that is what accepts λ with no transitions taken.',
          },
          {
            label: 'Step 2 (Loop on the good symbol)',
            detail: 'Every 1 keeps the machine in s0, so 1, 11, 111, … all end in a final state and are accepted.',
          },
          {
            label: 'Step 3 (Add a trap state)',
            detail: 'The first 0 can never be undone, so send it to s1 and let s1 loop on both 0 and 1. s1 is not final, so any word containing a 0 is rejected.',
          },
          {
            label: 'Step 4 (Run the test words)',
            detail:
              'λ → s0 accepted; 1 → s0 accepted; 11 → s0 accepted; 111 → s0 accepted; 0 → s1 rejected; 10 → s1 rejected; 110 → s1 rejected; 01 → s1 rejected.',
          },
        ],
        finalAnswer: 'M = ({s0, s1}, {0, 1}, f, s0, {s0}) with f(s0,1)=s0, f(s0,0)=s1, f(s1,0)=f(s1,1)=s1.',
      },
      {
        type: 'table',
        caption: 'Transition Table and Word Classification',
        headers: ['State', 'On 0', 'On 1', 'Final?', 'Words that end here'],
        rows: [
          ['s0', 's1', 's0', 'yes (double circle)', 'λ, 1, 11, 111, …'],
          ['s1', 's1', 's1', 'no (trap state)', '0, 10, 110, 01, …'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'Forgetting that s0 must be final makes λ rejected, which contradicts n = 0 in the language definition.',
          'A missing arc is not “stay where you are” in a DFA — the transition function must be total, which is why the trap state needs both loops.',
          'This machine has no output column. If you start printing symbols you are answering the Ticket 6 transducer instead of the acceptor.',
        ],
      },
    ],
  },
  {
    id: 'tp-24',
    number: 24,
    title: 'Truth Table of F(x,y,z) = (z ∨ x) → (x ∧ (x → y))',
    category: 'logic',
    relatedTickets: [7],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 7 (worked answer)',
    prompt:
      'Compute the full truth table of F(x,y,z) = (z ∨ x) → (x ∧ (x → y)) with x as the most significant variable, count the rows where F = 1, and simplify F.',
    labLink: 'boolean',
    finalAnswerSummary: 'F = 1 on exactly 4 of the 8 rows (000, 010, 110, 111), and F ≡ (¬x ∧ ¬z) ∨ (x ∧ y).',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Column by Column',
        problem: 'Evaluate the sub-formulas first, then the implication.',
        steps: [
          {
            label: 'Step 1 (Replace the implication)',
            detail: 'A → B is ¬A ∨ B, so F = ¬(z ∨ x) ∨ (x ∧ (x → y)) and the outer column is 1 whenever z ∨ x is 0.',
          },
          {
            label: 'Step 2 (Left side)',
            detail: 'z ∨ x = 0 only in rows 000 and 010, so F = 1 there regardless of the right side.',
          },
          {
            label: 'Step 3 (Inner implication)',
            detail: 'x → y = ¬x ∨ y = 0 only when x = 1 and y = 0, i.e. rows 100 and 101.',
          },
          {
            label: 'Step 4 (Right side)',
            detail: 'x ∧ (x → y) = 1 only when x = 1 and x → y = 1, i.e. rows 110 and 111.',
          },
          {
            label: 'Step 5 (Combine)',
            detail:
              'F = 1 in rows 000, 010 (left side false) and 110, 111 (right side true) — 4 rows out of 8. Rows 001, 011, 100, 101 give F = 0.',
          },
          {
            label: 'Step 6 (Simplify)',
            detail:
              'The four true minterms collapse to (¬x ∧ ¬z) ∨ (x ∧ y): ¬z covers 000 and 010 when x = 0, and x ∧ y covers 110 and 111. Check: 011 is excluded because x = 0, y = 1 gives ¬x ∧ ¬z = 0.',
          },
        ],
        finalAnswer: 'F = 1 on {000, 010, 110, 111}; F ≡ (¬x ∧ ¬z) ∨ (x ∧ y), a 2-term DNF needing only 4 literals.',
      },
      {
        type: 'table',
        caption: 'Complete Truth Table (x is the most significant column)',
        headers: ['x', 'y', 'z', 'z ∨ x', 'x → y', 'x ∧ (x → y)', 'F'],
        highlightLastRow: true,
        rows: [
          ['0', '0', '0', '0', '1', '0', '1'],
          ['0', '0', '1', '1', '1', '0', '0'],
          ['0', '1', '0', '0', '1', '0', '1'],
          ['0', '1', '1', '1', '1', '0', '0'],
          ['1', '0', '0', '1', '0', '0', '0'],
          ['1', '0', '1', '1', '0', '0', '0'],
          ['1', '1', '0', '1', '1', '1', '1'],
          ['1', '1', '1', '1', '1', '1', '1'],
          ['Ones', '', '', '5', '6', '2', '4 of 8'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'An implication with a false antecedent is true. Rows 000 and 010 have z ∨ x = 0, so F = 1 there even though the consequent is 0.',
          'Keep the variable order fixed down the whole table (x changes slowest, z fastest). Reordering rows is the usual way a 4-row answer becomes an 8-row mess.',
          'The perfect DNF from the four true rows is (¬x∧¬y∧¬z) ∨ (¬x∧y∧¬z) ∨ (x∧y∧¬z) ∨ (x∧y∧z) — always reduce it afterwards; the sheet expects the compact (¬x ∧ ¬z) ∨ (x ∧ y).',
        ],
      },
    ],
  },
  {
    id: 'tp-25',
    number: 25,
    title: 'Output of the Ticket 8 Logical Network (p ∧ ¬q) ∨ ¬r',
    category: 'logic',
    relatedTickets: [8],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 8 (worked answer)',
    prompt:
      'The network feeds p and ¬q into an AND gate, then feeds that result and ¬r into an OR gate. Name every gate, write the output expression, and compute its truth table for all eight input combinations.',
    labLink: 'circuit',
    diagramId: 'sup-ticket8-network',
    finalAnswerSummary: 'Output (p ∧ ¬q) ∨ ¬r is 1 on 5 of the 8 rows: 000, 010, 100, 101, 110. The network uses 2 inverters, 1 AND gate and 1 OR gate.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Trace the Signals',
        problem: 'Each gate output becomes a named intermediate signal; evaluate them in dependency order.',
        steps: [
          {
            label: 'Step 1 (Identify the primitives)',
            detail:
              'The course legend defines three blocks: the inverter (triangle with a bubble) outputs ¬q from q and ¬r from r; the curved OR gate outputs p ∨ q; the flat-sided AND gate outputs p ∧ q.',
          },
          {
            label: 'Step 2 (First level)',
            detail: 'The AND gate receives p directly and ¬q from the inverter, so its output is s₁ = p ∧ ¬q.',
          },
          {
            label: 'Step 3 (Second level)',
            detail: 'The OR gate receives s₁ and ¬r, so the network output is F = (p ∧ ¬q) ∨ ¬r.',
          },
          {
            label: 'Step 4 (Rows where F = 1 for free)',
            detail: 'Whenever r = 0, ¬r = 1 and F = 1 regardless of p and q: rows 000, 010, 100, 110.',
          },
          {
            label: 'Step 5 (Rows with r = 1)',
            detail: 'With r = 1 the output equals p ∧ ¬q: only 101 gives 1; 001, 011 and 111 give 0.',
          },
        ],
        finalAnswer: 'F = (p ∧ ¬q) ∨ ¬r, true on rows 000, 010, 100, 101, 110 — 5 of 8. Gate count: 2 inverters + 1 AND + 1 OR = 4 gates.',
      },
      {
        type: 'table',
        caption: 'Signal Table for the Network',
        headers: ['p', 'q', 'r', '¬q', '¬r', 'p ∧ ¬q', 'F = (p ∧ ¬q) ∨ ¬r'],
        highlightLastRow: true,
        rows: [
          ['0', '0', '0', '1', '1', '0', '1'],
          ['0', '0', '1', '1', '0', '0', '0'],
          ['0', '1', '0', '0', '1', '0', '1'],
          ['0', '1', '1', '0', '0', '0', '0'],
          ['1', '0', '0', '1', '1', '1', '1'],
          ['1', '0', '1', '1', '0', '1', '1'],
          ['1', '1', '0', '0', '1', '0', '1'],
          ['1', '1', '1', '0', '0', '0', '0'],
          ['Ones', '', '', '4', '4', '3', '5 of 8'],
        ],
      },
      {
        type: 'callout',
        label: 'Exam Strategy',
        items: [
          'Label the intermediate wire (s₁ = p ∧ ¬q) on the diagram itself. If a later gate is misread, the marker can still see the correct first stage.',
          'The bubble on the inverter is the negation — a triangle alone is a buffer. Two bubbles in series cancel, which is why ¬(¬x) = x shows up in De Morgan proofs.',
          'Read the expression off the gates before you build the table; the table is then a check, not the discovery.',
        ],
      },
    ],
  },
  {
    id: 'tp-26',
    number: 26,
    title: 'Turing Machine Protocol: Copying a Word',
    category: 'automata',
    relatedTickets: [10],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 10 (worked answer)',
    prompt:
      'For the copying machine with quintuple table rows S1: (S6, B, L) on B and (S2, B, R) on a; S2: (S3, B, R) / (S2, a, R); S3: (S4, a, L) / (S3, a, R); S4: (S5, B, L) / (S4, a, L); S5: (S1, a, R) / (S5, a, L); S6: (S0, B, R) / (S6, a, L), start in S1 on the tape B a a B B B B and write the full protocol.',
    labLink: 'tm',
    finalAnswerSummary: '18 transitions end in S0 with tape B a a B a a B — the word “aa” now appears twice, separated by one blank.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'What Each State Is For',
        problem: 'The machine erases one symbol of the source word, appends it, then restores the erased symbol.',
        steps: [
          {
            label: 'S1 — pick the next source symbol',
            detail: 'On a: erase it (write B) and go right into S2. On B: the source word is gone, so go left into S6 to finish.',
          },
          {
            label: 'S2 / S3 — walk to the write position',
            detail: 'S2 skips the rest of the source word, S3 skips the blank gap. The first blank after the word is where the copy grows.',
          },
          {
            label: 'S4 / S5 — return and restore',
            detail: 'S4 walks left back over the word, S5 keeps walking left and, on the first blank, writes the erased symbol back and returns to S1.',
          },
          {
            label: 'S6 — back up to the copy',
            detail: 'S6 moves left over the copied symbols until it meets a blank, then steps right into the stop state S0 so the head parks on the first symbol.',
          },
        ],
        finalAnswer: 'Final tape B a a B a a B: original word, one blank separator, and the copy.',
      },
      {
        type: 'table',
        caption: 'Full Protocol (head cell in brackets; the sheet underlines it instead)',
        headers: ['#', 'State', 'Tape configuration', 'Rule applied to reach this line'],
        highlightLastRow: true,
        rows: [
          ['0', 'S1', 'B [a] a B B B B', 'initial configuration'],
          ['1', 'S2', 'B B [a] B B B B', '(S1, a) → S2, B, R — erase the first a'],
          ['2', 'S2', 'B B a [B] B B B', '(S2, a) → S2, a, R'],
          ['3', 'S3', 'B B a B [B] B B', '(S2, B) → S3, B, R'],
          ['4', 'S4', 'B B a [B] a B B', '(S3, B) → S4, a, L — write copy symbol 1'],
          ['5', 'S5', 'B B [a] B a B B', '(S4, B) → S5, B, L'],
          ['6', 'S5', 'B [B] a B a B B', '(S5, a) → S5, a, L'],
          ['7', 'S1', 'B a [a] B a B B', '(S5, B) → S1, a, R — restore symbol 1'],
          ['8', 'S2', 'B a [B] B a B B', '(S1, a) → S2, B, R — erase the second a'],
          ['9', 'S3', 'B a B B [a] B B', '(S2, B) → S3, B, R'],
          ['10', 'S3', 'B a B B a [B] B', '(S3, a) → S3, a, R'],
          ['11', 'S4', 'B a B B [a] a B', '(S3, B) → S4, a, L — write copy symbol 2'],
          ['12', 'S4', 'B a B [B] a a B', '(S4, a) → S4, a, L'],
          ['13', 'S5', 'B a [B] B a a B', '(S4, B) → S5, B, L'],
          ['14', 'S1', 'B a a [B] a a B', '(S5, B) → S1, a, R — restore symbol 2'],
          ['15', 'S6', 'B a [a] B a a B', '(S1, B) → S6, B, L — source word exhausted'],
          ['16', 'S6', 'B [a] a B a a B', '(S6, a) → S6, a, L'],
          ['17', 'S6', '[B] a a B a a B', '(S6, a) → S6, a, L'],
          ['18', 'S0', 'B [a] a B a a B', '(S6, B) → S0, B, R — stop state entered'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'The erased source symbol is written back at line 7 and 15 — the machine restores the word instead of destroying it. Omit the restore and the answer tape is wrong.',
          'The table is indexed by (state, symbol), so “on B” and “on a” are different columns. Reading the wrong column is the most common protocol error.',
          'Count your lines: the sheet lists the configuration before each move, so n transitions produce n + 1 protocol lines plus the word “stop”.',
        ],
      },
    ],
  },
  {
    id: 'tp-27',
    number: 27,
    title: 'Turing Machine Computing Unary Addition F(n, m) = n + m',
    category: 'automata',
    relatedTickets: [11],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 11 (worked answer)',
    prompt:
      'Alphabet = { B, 1, * }, start state S0, stop state S3, quintuples (S0,1,S1,B,R), (S1,*,S3,B,R), (S1,1,S2,B,R), (S2,1,S2,1,R), (S2,*,S3,1,N). The course writes each number n as n+1 symbols “1”. Run the machine on B 1 1 * 1 1 1 B (head on the first 1) and state the result.',
    labLink: 'tm',
    finalAnswerSummary: 'Halts in S3 with tape B B B 1 1 1 1 B, i.e. 1111. Under the course convention 1ⁿ⁺¹ = n, that is 1₁₀ + 2₁₀ = 3₁₀.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Four Transitions',
        problem: 'Delete one 1 of the left operand, delete the separator, then stop on the block of 1s.',
        steps: [
          {
            label: 'Step 1 (S0 → S1)',
            detail: 'Reading the first 1, write B and move right: S1, B B [1] * 1 1 1 B. This is the “one 1 is for zero” bookkeeping.',
          },
          {
            label: 'Step 2 (S1 → S2)',
            detail: 'Reading the second 1, write B and move right: S2, B B B [*] 1 1 1 B. The left operand has been erased.',
          },
          {
            label: 'Step 3 (S2 → S3)',
            detail: 'Reading *, write 1 and do not move: S3, B B B [1] 1 1 1 B. The separator becomes the joining 1.',
          },
          {
            label: 'Step 4 (Halt)',
            detail: 'S3 is the stop state, so the run ends with four consecutive 1s.',
          },
          {
            label: 'Step 5 (Interpret the tape)',
            detail:
              'The course encodes n as n + 1 ones, so the input 11 and 111 are 1₁₀ and 2₁₀, and the output 1111 is 3₁₀ — exactly 1 + 2 = 3.',
          },
        ],
        finalAnswer: 'Protocol S0 → S1 → S2 → S3, stop; final tape B B B 1 1 1 1 B, which is 3 in the course unary system.',
      },
      {
        type: 'table',
        caption: 'Protocol Table',
        headers: ['Line', 'State', 'Tape', 'Read', 'Write', 'Move', 'Rule'],
        highlightLastRow: true,
        rows: [
          ['0', 'S0', 'B [1] 1 * 1 1 1 B', '1', '—', '—', 'initial configuration'],
          ['1', 'S1', 'B B [1] * 1 1 1 B', '1', 'B', 'R', '(S0, 1, S1, B, R)'],
          ['2', 'S2', 'B B B [*] 1 1 1 B', '*', 'B', 'R', '(S1, 1, S2, B, R)'],
          ['3', 'S3', 'B B B [1] 1 1 1 B', '1', '1', 'N', '(S2, *, S3, 1, N) — stop'],
        ],
      },
      {
        type: 'table',
        caption: 'Edge Case Worth Knowing: Adding Zero',
        headers: ['Input (n + m)', 'Run', 'Result tape', 'Value'],
        rows: [
          ['0 + 2 → B [1] * 1 1 1 B', 'S0 erases the single 1, S1 sees * immediately', 'B B B [1] 1 1 B → 3 ones', '2 ✓'],
          ['1 + 2 → B [1] 1 * 1 1 1 B', 'as in the worked protocol above', 'B B B [1] 1 1 1 B → 4 ones', '3 ✓'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'Do not read the tape as ordinary tally marks. Here “1” = 0 and “11” = 1, so four 1s mean 3, not 4 — the sheet’s own line says 1₁₀ + 2₁₀ = 3₁₀ = “1111”.',
          'The rule (S1, *, S3, B, R) is what handles a zero left operand; without it the machine would run off the separator.',
          '“N” (Neutral) still writes and still changes state — the final 1 is written by that no-move step.',
        ],
      },
    ],
  },
  {
    id: 'tp-28',
    number: 28,
    title: 'Predicate Truth Values with ∀ and ∃ (Ticket 12 Table)',
    category: 'logic',
    relatedTickets: [12],
    sourceNote: 'Test-Problems Sheet · Section B, Ticket 12 (“Fill the Table”)',
    prompt:
      'Decide the truth value of each of the ten statements in the Ticket 12 table — five with ∀x P(x) and five with ∃x P(x) — and justify every answer with a witness or a counterexample.',
    finalAnswerSummary:
      'True: x² + 2 ≥ 0 (∀) and all five ∃ rows except x/7 = 0.2 with x integer. False: x + 5 = 18 (∀), x⁴ ≤ x³ (∀), “x is prime” (∀), and the integer row (∃).',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'One Witness Is Enough for ∃, One Counterexample Kills ∀',
        problem: '∀x P(x) needs every element of the domain to satisfy P; ∃x P(x) needs a single one.',
        steps: [
          {
            label: 'Step 1 (Set the domain)',
            detail:
              'Unless the row says otherwise the domain is ℝ (row 8 restricts it to integers and row 10 to x > 0 where ln x is defined). Always write the domain you assumed.',
          },
          {
            label: 'Step 2 (Universal rows)',
            detail:
              'x + 5 = 18 holds only for x = 13 → ∀ is false. x² + 2 ≥ 2 for every real x → ∀ is true. x⁴ ≤ x³ fails at x = 2 (16 ≤ 8) → false. “x is prime” fails at x = 1 and x = 4 → false.',
          },
          {
            label: 'Step 3 (Existential rows 5–7)',
            detail:
              'x ≠ 6 is satisfied by x = 0. |x − 8| ≤ 1 is satisfied by x = 8. x² − 6x + 8 = 0 factors as (x − 2)(x − 4), so x = 2 works. All three are true.',
          },
          {
            label: 'Step 4 (Existential rows 8–10)',
            detail:
              'x/7 = 0.2 forces x = 1.4, which is not an integer → false. For “x² or −x³ is negative”, x² ≥ 0 always but −x³ = −1 < 0 at x = 1 → true. ln x = 1 has the witness x = e → true.',
          },
        ],
        finalAnswer: 'Truth values, in sheet order: F, T, F, F, T, T, T, F, T, T.',
      },
      {
        type: 'table',
        caption: 'Filled Ticket 12 Table',
        headers: ['Statement', 'P(x)', 'Domain', 'True', 'False', 'Witness or counterexample'],
        rows: [
          ['∀x P(x)', 'x + 5 = 18', 'ℝ', '', '✔', 'x = 0 gives 5 ≠ 18'],
          ['∀x P(x)', 'x² + 2 ≥ 0', 'ℝ', '✔', '', 'x² ≥ 0, so x² + 2 ≥ 2'],
          ['∀x P(x)', 'x⁴ ≤ x³', 'ℝ', '', '✔', 'x = 2: 16 ≤ 8 is false'],
          ['∀x P(x)', 'x is prime', 'ℤ', '', '✔', 'x = 1 and x = 4 are not prime'],
          ['∃x P(x)', 'x ≠ 6', 'ℝ', '✔', '', 'x = 0'],
          ['∃x P(x)', '|x − 8| ≤ 1', 'ℝ', '✔', '', 'x = 8'],
          ['∃x P(x)', 'x² − 6x + 8 = 0', 'ℝ', '✔', '', 'x = 2 (also x = 4)'],
          ['∃x P(x)', 'x/7 = 0.2 and x is an integer', 'ℤ', '', '✔', 'x = 1.4 is not an integer'],
          ['∃x P(x)', 'x² or −x³ is negative', 'ℝ', '✔', '', 'x = 1 gives −x³ = −1'],
          ['∃x P(x)', 'ln x = 1', 'x > 0', '✔', '', 'x = e'],
        ],
      },
      {
        type: 'callout',
        label: 'Exam Strategy',
        items: [
          'The printed sheet pre-fills “yes” in the True column for the first and fourth rows. Over any normal domain ∀x(x + 5 = 18) and ∀x(x is prime) are false — they would be true only with ∃x. Answer the quantifier that is actually written and note the mismatch in one line.',
          'Negation is the check to run: ¬∀x P(x) ≡ ∃x ¬P(x). To refute a universal, produce one named counterexample; never write “it is obvious”.',
          'For a conjunction under ∃ (row 8), both parts must hold for the same x. Solving the equation first and then testing integrality is the fast route.',
        ],
      },
    ],
  },
  {
    id: 'tp-29',
    number: 29,
    title: 'Acceptance Runs on the FSM-with-no-output Table (Trailing 1-Runs mod 3)',
    category: 'automata',
    relatedTickets: [6],
    sourceNote: 'FSM-with-NO-output lecture · TABLE 1 transition table',
    prompt:
      'The machine has states s0, s1, s2, s3, input alphabet {0, 1}, start state s0 and final set F = {s0}, with f: s0—0→s0, s0—1→s1, s1—0→s0, s1—1→s2, s2—0→s0, s2—1→s0, s3—0→s2, s3—1→s1. Decide which of 000, 111, 1111, 11111, 111111, 0110, 110111, 0011 are accepted and describe the language.',
    labLink: 'dfa',
    diagramId: 'sup-table1-acceptor',
    finalAnswerSummary:
      'Accepted: 000, 111, 111111, 0110, 110111. Rejected: 1111, 11111, 0011. L = { w : the trailing run of 1s has length divisible by 3 }.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Run the Table, Then Read the Pattern',
        problem: 'Only the state reached after the last symbol matters, because acceptance is decided by F = {s0}.',
        steps: [
          {
            label: 'Step 1 (Trace the words)',
            detail:
              '000: s0→s0→s0→s0 accepted. 111: s0→s1→s2→s0 accepted. 1111: ends in s1 rejected. 11111: ends in s2 rejected. 111111: s0→s1→s2→s0→s1→s2→s0 accepted.',
          },
          {
            label: 'Step 2 (Words with zeros inside)',
            detail: '0110: s0→s0→s1→s2→s0 accepted. 110111: s0→s1→s2→s0→s1→s2→s0 accepted. 0011: s0→s0→s0→s1→s2 rejected.',
          },
          {
            label: 'Step 3 (Spot the invariant)',
            detail:
              'Every 0 resets the machine to s0, and each 1 advances s0 → s1 → s2 → s0. So the state after w records the length of the final run of 1s modulo 3, and s0 means “that length is 0 mod 3”.',
          },
          {
            label: 'Step 4 (Verify the claim)',
            detail:
              'Checking all 64 words of length ≤ 6 against the rule “trailing 1-run ≡ 0 (mod 3)” gives no mismatch, so the description is exact.',
          },
          {
            label: 'Step 5 (Notice the dead column)',
            detail:
              'No arc leads to s3 from s0, s1 or s2, so s3 is unreachable and its row never affects any run from the start state.',
          },
        ],
        finalAnswer:
          'L(M) = { w ∈ {0,1}* : the last block of consecutive 1s in w has length 0, 3, 6, … } — equivalently ((0 ∪ 1)* 0 ∪ ε)(111)*.',
      },
      {
        type: 'table',
        caption: 'Transition Table of TABLE 1 (rows = state, columns = input)',
        headers: ['State', 'f(·, 0)', 'f(·, 1)', 'Reached after a 1-run of length', 'Final?'],
        rows: [
          ['s0', 's0', 's1', '0, 3, 6, …', 'yes — the only accepting state'],
          ['s1', 's0', 's2', '1, 4, 7, …', 'no'],
          ['s2', 's0', 's0', '2, 5, 8, …', 'no'],
          ['s3', 's2', 's1', 'never (unreachable)', 'no'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'The s2—1→s0 arc is what makes this a mod-3 counter. Reading it as s2—1→s2 would accept 1111 instead of rejecting it.',
          'An unreachable state is not an error in the table — exam questions include it to see whether you check reachability. Say so explicitly.',
          'Acceptance depends only on the final state here; this machine produces no output string, unlike the Ticket 6 transducer.',
        ],
      },
    ],
  },
  {
    id: 'tp-30',
    number: 30,
    title: 'Dijkstra on the Supplement Example 3 Graph from A to Z',
    category: 'graphs',
    relatedTickets: [2],
    sourceNote: 'Dijkstra algorithm supplement · Example 3',
    prompt:
      'Apply Dijkstra’s algorithm to the undirected weighted graph with edges AB=2, AC=3, BD=5, BE=2, CE=5, DE=1, DZ=2, EZ=4 to find the shortest route from A to Z, recording every λ(v) and its predecessor.',
    labLink: 'dijkstra',
    diagramId: 'sup-dijkstra-ex3',
    finalAnswerSummary: 'λ = A 0, B 2, C 3, E 4, D 5, Z 7; the shortest path is A → B → E → D → Z with length 2 + 2 + 1 + 2 = 7.',
    solutionBlocks: [
      {
        type: 'solution',
        title: 'Settling the Six Vertices',
        problem: 'Undirected graph, source A: relax both endpoints of every settled vertex.',
        steps: [
          {
            label: 'Step 1 (ACTUAL A)',
            detail: 'λ(A) = 0. Relax AB and AC: λ(B) = 2 (A), λ(C) = 3 (A).',
          },
          {
            label: 'Step 2 (ACTUAL B)',
            detail: 'λ(B) = 2 is the smallest open label. Relax BD: λ(D) = 7 (B). Relax BE: λ(E) = 4 (B).',
          },
          {
            label: 'Step 3 (ACTUAL C)',
            detail: 'λ(C) = 3. Only new arc CE (5): 3 + 5 = 8 ≥ 4, so λ(E) keeps predecessor B.',
          },
          {
            label: 'Step 4 (ACTUAL E)',
            detail: 'λ(E) = 4. Relax ED (1): λ(D) = 5 (E), improving 7. Relax EZ (4): λ(Z) = 8 (E).',
          },
          {
            label: 'Step 5 (ACTUAL D)',
            detail: 'λ(D) = 5. Relax DZ (2): 5 + 2 = 7 < 8, so λ(Z) = 7 with predecessor D.',
          },
          {
            label: 'Step 6 (ACTUAL Z and backtrack)',
            detail: 'λ(Z) = 7. Predecessors: p(Z) = D, p(D) = E, p(E) = B, p(B) = A → A → B → E → D → Z.',
          },
        ],
        finalAnswer: 'Shortest path A → B → E → D → Z = 7 (verified against an exhaustive search over all simple A–Z paths).',
      },
      {
        type: 'table',
        caption: 'λ-Label Trace (predecessor in brackets, * = ACTUAL)',
        headers: ['Step', 'ACTUAL', 'λ(A)', 'λ(B)', 'λ(C)', 'λ(D)', 'λ(E)', 'λ(Z)', 'Relaxations performed'],
        highlightLastRow: true,
        rows: [
          ['Init', '—', '0', '∞', '∞', '∞', '∞', '∞', 'λ(A) = 0'],
          ['1', 'A', '0*', '2 (A)', '3 (A)', '∞', '∞', '∞', 'edges AB = 2, AC = 3'],
          ['2', 'B', '0*', '2*', '3 (A)', '7 (B)', '4 (B)', '∞', 'BD = 7, BE = 4'],
          ['3', 'C', '0*', '2*', '3*', '7 (B)', '4 (B)', '∞', 'CE rejected (8 ≥ 4)'],
          ['4', 'E', '0*', '2*', '3*', '5 (E)', '4*', '8 (E)', 'ED improves 7 → 5; EZ = 8'],
          ['5', 'D', '0*', '2*', '3*', '5*', '4*', '7 (D)', 'DZ improves 8 → 7'],
          ['6', 'Z', '0*', '2*', '3*', '5*', '4*', '7*', 'target reached — path A→B→E→D→Z'],
        ],
      },
      {
        type: 'callout',
        label: 'Exam Strategy',
        items: [
          'The trap in this example is D: its provisional label 7 via B looks final, but settling E first improves it to 5. Always continue until the target itself is ACTUAL.',
          'Compare the finished route with the direct-looking alternatives: A→B→E→Z = 8 and A→C→E→D→Z = 11.',
          'Because the graph is undirected, every edge is relaxed from both ends — write λ(v) = λ(u) + w(u,v) with the settled endpoint as u.',
        ],
      },
    ],
  },
];
