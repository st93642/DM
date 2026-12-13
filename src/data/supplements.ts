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
      'Find the in-degree d⁻(v) and out-degree d⁺(v) of every vertex {a, b, c, d, e} in the directed graph (with loops at a and d and parallel arrows), and check the degree-sum rule.',
    finalAnswerSummary: 'Every self-loop adds +1 to BOTH d⁻(v) and d⁺(v); ∑ d⁻(v) = ∑ d⁺(v) = |E| = 13.',
    solutionBlocks: [
      {
        type: 'table',
        caption: 'Degree Table for the 13-Edge Directed Graph {a, b, c, d, e}',
        headers: ['Vertex', 'Incoming Edges', 'd⁻(v)', 'Outgoing Edges', 'd⁺(v)'],
        highlightLastRow: true,
        rows: [
          ['a', '(a,a), (d,a)', '2', '(a,a), (a,b)₁, (a,b)₂, (a,c), (a,e)', '5'],
          ['b', '(a,b)₁, (a,b)₂, (c,b), (e,b)', '4', '(b,e)', '1'],
          ['c', '(a,c), (e,c)', '2', '(c,b), (c,d)', '2'],
          ['d', '(d,d), (c,d)', '2', '(d,d), (d,a), (d,e)', '3'],
          ['e', '(a,e), (b,e), (d,e)', '3', '(e,b), (e,c)', '2'],
          ['Sum', 'Directed Handshaking Check', '13', 'Matches |E| = 13', '13'],
        ],
      },
      {
        type: 'callout',
        label: 'Common Pitfall',
        items: [
          'In an undirected graph a self-loop adds +2 to d(v). In a directed graph a self-loop (v, v) adds +1 to d⁻(v) and +1 to d⁺(v) (still +2 in total).',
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
];
