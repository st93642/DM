import type { ExamTicket } from './types';

export const TICKETS_5_TO_8: ExamTicket[] = [
  {
    id: 5,
    code: 'Ticket 05',
    shortTitle: 'Algorithms & Turing Machines, TM Protocol & Truth Tables',
    domainTags: ['Computability', 'Turing Protocols', 'Propositional Logic'],
    questions: [
      {
        id: 't5-q1',
        number: 1,
        title: 'Algorithms. Turing machine.',
        kind: 'theory',
        estimatedPages: 1.8,
        summary:
          'Five classical properties of algorithms, formal 7-tuple definition of a deterministic Turing Machine, configurations and computation steps, Church-Turing Thesis, decidability vs. semi-decidability, and full proof of the Halting Problem.',
        labLink: 'tm',
        sections: [
          {
            type: 'definition',
            title: 'Classical Characterization of an Algorithm (Knuth / Markov)',
            body: 'An algorithm is a finite, unambiguous, step-by-step computational procedure that transforms valid inputs into outputs in a finite number of elementary steps. Five defining properties characterize every algorithm:',
            bullets: [
              'Finiteness: Terminates after a finite number of steps for every valid input.',
              'Definiteness (Determinism): Every instruction is precisely specified with no ambiguity.',
              'Input & Output: Takes zero or more well-typed inputs and produces at least one output.',
              'Effectiveness: Each basic operation is sufficiently elementary to be carried out mechanically in finite time.',
              'Massiveness (Generality): Solves an entire class of problem instances, not just one fixed input.',
            ],
          },
          {
            type: 'definition',
            title: 'What Is a Turing Machine? (Course Notation)',
            body: 'A Turing Machine is a simple abstract computer made of an infinite tape divided into cells, a read/write head that moves one cell at a time, and a finite table of rules called Turing quintuples.',
            formula: 'Turing Quintuple:  (Current State, Read, Next State, Write, Move ∈ {L, R, N})',
            bullets: [
              'States S = {S0, S1, S2, …}: One state is the start state (usually S1 or S0) and one is the stop state (S0 or S3).',
              'Tape Alphabet: The input symbols plus the blank symbol B (for example, Alphabet = {B, 0, 1} or {B, 1, *}).',
              'Controls: {Left (L), Right (R), Neutral (N)} — move the head one cell left, one cell right, or stay in place.',
              'One Step: In state S reading symbol X, find the matching quintuple (S, X, S′, Y, Move) → write Y in the cell, switch to state S′, and move L, R, or N.',
              'Protocol Line: Written as  S1, B B 1̲ 0 1 B  (or  S1, B B [1] 0 1 B), showing the current state and underlining/bracketing the cell under the head.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't5-tm',
          },
          {
            type: 'theorem',
            title: 'Church–Turing Thesis & Why the Halting Problem Cannot Be Solved',
            statement:
              '(Thesis) Any step-by-step calculation a computer can do can be done by a Turing Machine. (Halting Problem) No Turing Machine H can take any program M and input w and always tell correctly whether M stops or loops forever.',
            proof: [
              'Suppose such a checker H(M, w) existed: it says YES if M stops on w, and NO if M loops forever.',
              'Build a trick machine D that takes any machine M as input and asks H(M, M). If H says YES (stops), D loops forever on purpose. If H says NO (loops), D stops right away.',
              'Now run D on itself: D(D). Ask: does D stop on D?',
              'Case 1: If D stops on D, then H(D, D) says YES, which forces D to loop forever — contradiction!',
              'Case 2: If D loops forever on D, then H(D, D) says NO, which forces D to stop right away — contradiction!',
              'Both cases are impossible, so no universal halting checker H can exist.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example — Decidable vs. Semi-Decidable vs. Undecidable Problems',
            setup:
              'Classify three decision problems over Turing Machines and integers: (1) L₁ = {n | n is prime}, (2) L₂ = {⟨M, w⟩ | TM M halts on w}, (3) L₃ = {⟨M⟩ | L(M) is empty}.',
            steps: [
              'L₁ (Primality) is DECIDABLE: a TM can test divisors up to √n and ALWAYS halt with ACCEPT (S0) or REJECT (S3).',
              'L₂ (Halting Problem) is SEMI-DECIDABLE (Recursively Enumerable) but NOT decidable: a Universal TM simulates M on w and accepts if M halts, but loops forever if M diverges.',
              'L₃ (Emptiness / Non-trivial semantic properties of L(M)): Undecidable by Rice’s Theorem — EVERY non-trivial property of the language L(M) recognized by a Turing Machine is undecidable!',
            ],
            conclusion:
              'Decidable ⊂ Semi-Decidable ⊂ All Languages; most semantic questions about arbitrary programs (halting, equivalence, crash-freedom) are provably unsolvable.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Know the difference: a Decider ALWAYS stops on every input (either Yes or No), while a Recognizer stops on valid inputs but might loop forever on invalid ones.',
              'Remember the machine ladder from simplest to most powerful: Finite Automaton (fixed memory) → Pushdown Automaton (1 stack) → Turing Machine (unlimited read/write tape).',
            ],
          },
        ],
      },
      {
        id: 't5-q2',
        number: 2,
        title: 'Write protocol for a given Turing machine.',
        kind: 'practical',
        estimatedPages: 1.9,
        summary:
          'Complete Turing quintuple table and step-by-step protocol for the Binary Incrementer (+1) on inputs 1011 → 1100 and 111 → 1000, plus the official Ticket 5 exam problem (prepending 0 to 101).',
        labLink: 'tm',
        sections: [
          {
            type: 'definition',
            title: 'How to Write a Turing Machine Protocol',
            body: 'A protocol is simply the step-by-step log of a Turing Machine run. Each line shows the current state, the tape symbols, and which cell the head is currently pointing to (underlined or in brackets).',
            formula: 'S1, B B 1̲ 0 1 B   →   S1, B B̲ 1 0 1 B   →   S0, B 0̲ 1 0 1 B   (STOP)',
            bullets: [
              'Start with the start state and the head on the first symbol of the word.',
              'At every line, look up (Current State, Symbol Under Head) in the quintuple table, overwrite that cell, change state, and move the head L, R, or N.',
              'Stop as soon as you enter the stop state (S0).',
            ],
          },
          {
            type: 'table',
            caption: 'Turing Quintuple Table for Binary Incrementer (+1) — Start: S1, Stop: S0, Alphabet = {B, 0, 1}',
            headers: ['State', 'Read 0', 'Read 1', 'Read B (Blank)', 'What This State Does'],
            rows: [
              ['S1 (Start)', 'S1  0  R', 'S1  1  R', 'S2  B  L', 'Walk right to the last bit'],
              ['S2 (Carry)', 'S3  1  L', 'S2  0  L', 'S0  1  N', 'Add 1; carry left through 1s'],
              ['S3 (Rewind)', 'S3  0  L', 'S3  1  L', 'S0  B  R', 'Walk back to the first bit'],
              ['S0 (Stop)', '—', '—', '—', 'Stop state (answer is ready)'],
            ],
          },
          {
            type: 'solution',
            title: 'Worked Protocol 1 — Binary Input 1011 (11₁₀ + 1 = 12₁₀ = 1100₂)',
            problem:
              'Run the Binary Incrementer TM on tape B 1̲ 0 1 1 B starting in state S1 and write the full protocol.',
            steps: [
              { label: 'Steps 0 → 3 (Walk across 1, 0, 1, 1)', detail: 'S1 moves right past 1, 0, 1, 1 without changing them until arriving at trailing blank B at Step 4.', math: 'S1, B [1] 0 1 1 B → … → S1, B 1 0 1 1 [B]' },
              { label: 'Step 4 (Step back onto last bit)', detail: 'Quintuple (S1, B, S2, B, L) moves Left onto the rightmost 1 and switches to carry state S2.', math: 'S1, B 1 0 1 1 [B] → S2, B 1 0 1 [1] B' },
              { label: 'Step 5 (Carry on rightmost 1)', detail: 'Quintuple (S2, 1, S2, 0, L) changes 1 to 0 and carries left.', math: 'S2, B 1 0 1 [1] B → S2, B 1 0 [1] 0 B' },
              { label: 'Step 6 (Carry passes through next 1)', detail: 'Quintuple (S2, 1, S2, 0, L) changes 1 to 0 and carries left.', math: 'S2, B 1 0 [1] 0 B → S2, B 1 [0] 0 0 B' },
              { label: 'Step 7 (0 absorbs the carry)', detail: 'Quintuple (S2, 0, S3, 1, L) changes 0 to 1 and enters rewind state S3.', math: 'S2, B 1 [0] 0 0 B → S3, B [1] 1 0 0 B' },
              { label: 'Steps 8 → 10 (Rewind & Stop)', detail: 'At Step 8, (S3, 1, S3, 1, L) hits leading B; at Step 9, (S3, B, S0, B, R) steps right onto the first bit and halts at Step 10 in S0.', math: 'S3, B [1] 1 0 0 B → S3, [B] 1 1 0 0 B → S0, B [1] 1 0 0 B (STOP)' },
            ],
            finalAnswer:
              'Stops in 10 steps at S0, B [1] 1 0 0 B. Output: 1100₂ = 12₁₀ ✓.',
          },
          {
            type: 'table',
            caption: 'Full Step-by-Step Protocol Table for Input 1011',
            headers: ['Step', 'Protocol Line', 'Reads', 'Quintuple Used', 'Action'],
            rows: [
              ['0', 'S1, B [1] 0 1 1 B', '1', 'S1  1  S1  1  R', 'Keep 1, move R'],
              ['1', 'S1, B 1 [0] 1 1 B', '0', 'S1  0  S1  0  R', 'Keep 0, move R'],
              ['2', 'S1, B 1 0 [1] 1 B', '1', 'S1  1  S1  1  R', 'Keep 1, move R'],
              ['3', 'S1, B 1 0 1 [1] B', '1', 'S1  1  S1  1  R', 'Keep 1, move R'],
              ['4', 'S1, B 1 0 1 1 [B]', 'B', 'S1  B  S2  B  L', 'Hit blank, step L into carry S2'],
              ['5', 'S2, B 1 0 1 [1] B', '1', 'S2  1  S2  0  L', 'Write 0, carry left'],
              ['6', 'S2, B 1 0 [1] 0 B', '1', 'S2  1  S2  0  L', 'Write 0, carry left'],
              ['7', 'S2, B 1 [0] 0 0 B', '0', 'S2  0  S3  1  L', 'Write 1, switch to rewind S3'],
              ['8', 'S3, B [1] 1 0 0 B', '1', 'S3  1  S3  1  L', 'Move left toward blank'],
              ['9', 'S3, [B] 1 1 0 0 B', 'B', 'S3  B  S0  B  R', 'Step right onto first bit & STOP'],
              ['10', 'S0, B [1] 1 0 0 B', '1', 'STOP', 'Done: 1100₂ = 12₁₀'],
            ],
          },
          {
            type: 'solution',
            title: 'Worked Protocol 2 — Overflow Case 111 (7₁₀ + 1 = 8₁₀ = 1000₂)',
            problem:
              'Check how the same TM adds 1 to 111 when an extra digit is needed.',
            steps: [
              { label: 'Scan right to blank', detail: 'S1, B [1] 1 1 B → S1, B 1 [1] 1 B → S1, B 1 1 [1] B → S1, B 1 1 1 [B] → S2, B 1 1 [1] B.' },
              { label: 'Carry flips all three 1s to 0s', detail: 'S2, B 1 1 [1] B → S2, B 1 [1] 0 B → S2, B [1] 0 0 B → S2, [B] 0 0 0 B.' },
              { label: 'Leading blank turns into new "1"', detail: 'Quintuple (S2, B, S0, 1, N) writes 1 in the blank cell, stays put, and stops in S0!', math: 'S2, [B] 0 0 0 B → S0, [1] 0 0 0 B (STOP)' },
            ],
            finalAnswer:
              'Stops in 8 steps with 1000₂ (8₁₀) — the new leading digit is added automatically.',
          },
          {
            type: 'solution',
            title: 'Official Course Exam Variant (Ticket 5) — Adding "0" at the Beginning of a Word',
            problem:
              'From the Official Exam Supplement: Given tape B B 1̲ 0 1 B (head on leading 1), start state S1, stop state S0, Alphabet = {B, 0, 1}, and quintuples (S1, B, S0, 0, N), (S1, 0, S1, 0, L), (S1, 1, S1, 1, L), write the protocol.',
            steps: [
              { label: 'Step 0 → 1', detail: 'In S1 reading 1: use (S1, 1, S1, 1, L) — keep 1 and move Left onto blank B.', math: 'S1, B B 1̲ 0 1 B  →  S1, B B̲ 1 0 1 B' },
              { label: 'Step 1 → 2', detail: 'In S1 reading B: use (S1, B, S0, 0, N) — write 0 in the blank cell, stay Neutral, and stop in S0.', math: 'S1, B B̲ 1 0 1 B  →  S0, B 0̲ 1 0 1 B (STOP)' },
            ],
            finalAnswer: 'Done in 2 steps: 101 becomes 0101 (try this exact program in the Turing Machine Tape lab!).',
          },
          {
            type: 'solution',
            title: 'Worked Protocol 3 — Word Eraser TM (Replaces Any Binary Word with Blanks B)',
            problem:
              'Write the protocol of the 2-state eraser TM with Start S1, Stop S0, and quintuples (S1, 0, S1, B, R), (S1, 1, S1, B, R), (S1, B, S0, B, N) on input 101.',
            steps: [
              { label: 'Step 0 → 1', detail: 'In S1 reading 1: overwrite with B and move Right.', math: 'S1, B [1] 0 1 B → S1, B B [0] 1 B' },
              { label: 'Step 1 → 2', detail: 'In S1 reading 0: overwrite with B and move Right.', math: 'S1, B B [0] 1 B → S1, B B B [1] B' },
              { label: 'Step 2 → 3 → 4', detail: 'Erase final 1 and move onto B, then (S1, B, S0, B, N) stops in S0.', math: 'S1, B B B [1] B → S1, B B B B [B] → S0, B B B B [B] (STOP)' },
            ],
            finalAnswer: 'Clears any n-bit word in n + 1 transitions using only 1 working state S1 and 1 stop state S0.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Write three columns, not one: the step number, the configuration with the head cell bracketed, and the exact quintuple you looked up. The tape alone proves nothing — the rule is the evidence that you read (state, symbol) instead of guessing the answer. Labs → “Turing Machine Tape” prints those same three columns, and every row is clickable, so you can jump back to the line you want to copy.',
              'Follow the head, not the number. Mark which cell is under it on every line and check it moves exactly one cell (or zero for N). The incrementer spends its first four lines doing nothing but walking right over 1, 0, 1, 1 — students who can already see the carry coming skip the scan phase and lose those marks.',
              'Predict the shape before you run it: +1 only turns a suffix of trailing 1s into 0s and the first 0 (or blank) to their left into a 1, so 1011 becomes 1100 in 10 steps and 111 becomes 1000 in 8 — the leading blank supplies the extra digit. If your tape still holds a 1 to the right of a digit you changed, you applied one quintuple twice.',
              'Then verify it: load “Binary Incrementer (n → n + 1) — Ticket 5”, type 1011 and step with Prev / Next or Animate — the header names the quintuple used and the verdict line reads 1011₂ (11) → 1100₂ (12). Swap to “Prepend “0” to Word — Ticket 5 Exam Supplement” with 101 for the two-line official variant. Note the tape is drawn, not clickable: the input box is the only thing you edit. Type 1021 or leave it empty and the lab refuses with “Enter a binary number of 1–12 bits (0 and 1 only)” rather than inventing a run — the same discipline the protocol demands, since an undefined (state, symbol) pair is a fact to check, not to paper over.',
            ],
          },
        ],
      },
      {
        id: 't5-q3',
        number: 3,
        title: 'Truth tables and logical expressions.',
        kind: 'practical',
        estimatedPages: 1.6,
        summary:
          'Semantic classification of propositional formulas (tautology, contradiction, contingency), logical equivalence (≡) and entailment (⊨), full 8-row Hypothetical Syllogism proof, Modus Tollens / Distributivity verification, and the 3-variable minterm–maxterm index map behind PDNF/PCNF extraction.',
        labLink: 'boolean',
        sections: [
          {
            type: 'definition',
            title: 'Semantic Classification of Propositional Formulas',
            body: 'A compound formula φ(p₁, …, p_n) evaluates across 2ⁿ distinct truth assignments (rows of its truth table):',
            bullets: [
              'Tautology (Valid): Evaluates to 1 on ALL 2ⁿ rows (e.g., Law of Excluded Middle p ∨ ¬p, Modus Ponens ((p→q)∧p)→q).',
              'Contradiction (Unsatisfiable): Evaluates to 0 on ALL 2ⁿ rows (e.g., p ∧ ¬p).',
              'Contingency (Satisfiable & Falsifiable): Evaluates to 1 on at least one row and 0 on at least one row.',
              'Logical Equivalence (φ ≡ ψ): φ and ψ have identical final columns, equivalently φ ↔ ψ is a tautology.',
              'Logical Entailment (φ ⊨ ψ): Every row making φ = 1 also makes ψ = 1, equivalently φ → ψ is a tautology.',
            ],
          },
          {
            type: 'solution',
            title: 'Worked Truth-Table Proof — Hypothetical Syllogism (Transitivity of →)',
            problem:
              'Classify the formula Φ = ((p → q) ∧ (q → r)) → (p → r) by constructing its complete 2³ = 8-row truth table with every sub-expression column.',
            steps: [
              { label: 'Step 1 — List all 8 assignments in binary order 000 to 111', detail: 'This guarantees no input triple is omitted.' },
              { label: 'Step 2 — Evaluate sub-formulas left to right', detail: 'Compute A = (p→q), B = (q→r), C = A ∧ B, D = (p→r), and finally Φ = C → D.' },
              { label: 'Step 3 — Inspect final column', detail: 'Whenever C = 1 (rows 000, 001, 011, 111), we also have D = 1, so Φ = 1. Whenever C = 0, an implication with false premise is vacuously 1.' },
            ],
            finalAnswer:
              'All 8 rows evaluate to 1; therefore Hypothetical Syllogism is a proven Tautology.',
          },
          {
            type: 'table',
            caption: 'Complete 8-Row Truth Table for Φ = ((p → q) ∧ (q → r)) → (p → r)',
            headers: ['p', 'q', 'r', 'p → q', 'q → r', '(p→q) ∧ (q→r)', 'p → r', 'Final Φ'],
            rows: [
              ['0', '0', '0', '1', '1', '1', '1', '1'],
              ['0', '0', '1', '1', '1', '1', '1', '1'],
              ['0', '1', '0', '1', '0', '0', '1', '1'],
              ['0', '1', '1', '1', '1', '1', '1', '1'],
              ['1', '0', '0', '0', '1', '0', '0', '1'],
              ['1', '0', '1', '0', '1', '0', '1', '1'],
              ['1', '1', '0', '1', '0', '0', '0', '1'],
              ['1', '1', '1', '1', '1', '1', '1', '1'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Proving Non-Equivalence via Counterexample Row',
            setup:
              'Test whether (p → q) → r is logically equivalent to p → (q → r) (does implication associate?).',
            steps: [
              'Test row (p=0, q=0, r=0):',
              'Left-hand side: (0 → 0) → 0 = 1 → 0 = 0.',
              'Right-hand side: 0 → (0 → 0) = 0 → 1 = 1.',
            ],
            conclusion:
              'Because the formulas disagree at (0,0,0), implication is NOT associative! Parentheses are mandatory.',
          },
          {
            type: 'example',
            title: 'Worked Example 3 — Verifying Modus Tollens & Extracting PDNF from a Truth Table',
            setup:
              'Show that ((p → q) ∧ ¬q) → ¬p is a tautology, and extract the PDNF of ψ(p, q) = ¬(p → q) ∨ (p ∧ q).',
            steps: [
              'Modus Tollens check across (00, 01, 10, 11): premise (p→q)∧¬q is 1 ONLY on row (0,0) (since ¬q=1 forces q=0, and p→0=1 forces p=0). On row (0,0), conclusion ¬p = 1 ⇒ implication is 1 on all 4 rows (Tautology ✓).',
              'For ψ(p, q) = (p ∧ ¬q) ∨ (p ∧ q): truth vector over (00, 01, 10, 11) is (0, 0, 1, 1).',
              'Collect 1-rows (10 and 11) into minterms: PDNF(ψ) = (p ∧ ¬q) ∨ (p ∧ q) ≡ p ∧ (¬q ∨ q) ≡ p.',
            ],
            conclusion:
              'Truth tables both certify valid inference rules (tautologies) and yield exact canonical formulas (PDNF/PCNF) mechanically.',
          },
          {
            type: 'table',
            caption:
              'Minterm / Maxterm Index Map for 3 Variables — mᵢ is 1 on row i ONLY, Mᵢ is 0 on row i ONLY',
            headers: ['Row i', 'p q r', 'Minterm mᵢ (conjunction)', 'Maxterm Mᵢ (disjunction)'],
            rows: [
              ['0', '0 0 0', '¬p ∧ ¬q ∧ ¬r', 'p ∨ q ∨ r'],
              ['1', '0 0 1', '¬p ∧ ¬q ∧ r', 'p ∨ q ∨ ¬r'],
              ['2', '0 1 0', '¬p ∧ q ∧ ¬r', 'p ∨ ¬q ∨ r'],
              ['3', '0 1 1', '¬p ∧ q ∧ r', 'p ∨ ¬q ∨ ¬r'],
              ['4', '1 0 0', 'p ∧ ¬q ∧ ¬r', '¬p ∨ q ∨ r'],
              ['5', '1 0 1', 'p ∧ ¬q ∧ r', '¬p ∨ q ∨ ¬r'],
              ['6', '1 1 0', 'p ∧ q ∧ ¬r', '¬p ∨ ¬q ∨ r'],
              ['7', '1 1 1', 'p ∧ q ∧ r', '¬p ∨ ¬q ∨ ¬r'],
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'A formula with n variables needs 2ⁿ rows — 2, 4, 8, 16 for n = 1, 2, 3, 4. Write the assignments in binary order 00…0 to 11…1 so a missed row is impossible.',
              'PDNF = OR of the minterms of the 1-rows. PCNF = AND of the maxterms of the 0-rows. Both come straight off the same table, and |1-rows| + |0-rows| = 2ⁿ is your completeness check.',
              'Read the index map above to avoid the classic sign slip: in a MINTERM a 0-bit becomes a negated letter, but in a MAXTERM a 1-bit becomes the negated letter. Row 2 = 010 gives m₂ = ¬p ∧ q ∧ ¬r yet M₂ = p ∨ ¬q ∨ r.',
              'A variable is dummy (inessential) when the truth vector repeats in pairs along that variable; dropping it does not change the function.',
              'Counting question variant: there are 2^(2ⁿ) distinct Boolean functions of n variables — 2 for n = 1, 16 for n = 2, 256 for n = 3.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 6,
    code: 'Ticket 06',
    shortTitle: 'Finite-State Automata, Build DFA & Graph Equivalence',
    domainTags: ['Finite Automata', 'DFA Construction', 'Graph Isomorphism'],
    questions: [
      {
        id: 't6-q1',
        number: 1,
        title: 'Finite-state automata. Description.',
        kind: 'theory',
        estimatedPages: 1.7,
        labLink: 'dfa',
        summary:
          '5-tuple definition of a Finite-State Automaton M = (S, I, f, s₀, F), deterministic vs. nondeterministic automata, converting NFA to DFA, and comparison table.',
        sections: [
          {
            type: 'definition',
            title: 'Finite-State Automaton (No Output): Deterministic (DFA) vs. Nondeterministic (NFA)',
            body: 'A Deterministic Finite-State Automaton (DFA) is a 5-tuple M = (S, I, f, s₀, F) that reads a word symbol by symbol and ends with a simple YES (accept) or NO (reject).',
            formula: 'DFA: M = (S, I, f, s₀, F),  f : S × I → S    |    NFA: f : S × I → 𝒫(S)',
            bullets: [
              'S: finite set of states (s₀, s₁, s₂, …); I: finite input alphabet; s₀ ∈ S: start state; F ⊆ S: set of accepting (final) states (drawn as double circles).',
              'Extended transition for words: f(s, λ) = s for the empty string λ, and f(s, wa) = f(f(s, w), a). A word w ∈ I* is accepted if and only if f(s₀, w) ∈ F.',
              'In an NFA, from a state on symbol x there may be 0, 1, or multiple outgoing arrows. An NFA accepts w if AT LEAST ONE path reaches a state in F.',
            ],
          },
          {
            type: 'theorem',
            title: 'Subset Construction: Every NFA Has an Equivalent DFA',
            statement:
              'Every Nondeterministic Finite Automaton N = (S_N, I, f_N, s₀, F_N) can be converted into a Deterministic Finite Automaton D = (S_D, I, f_D, s_{0,D}, F_D) that accepts the exact same language L(D) = L(N).',
            proof: [
              'Let each state of D represent a SET of states that N could be in at the same time (a subset of S_N).',
              'Start state of D is {s₀}. From any subset A on input x, follow all x-arrows out of every state in A and collect the destinations into one new subset f_D(A, x).',
              'Mark a subset A as accepting in D whenever A contains at least one accepting state from F_N.',
              'After reading any word w, D lands in the exact set of states N could reach on w — so D accepts w if and only if N accepts w.',
            ],
          },
          {
            type: 'table',
            caption: 'Quick Comparison: DFA vs. NFA vs. λ-NFA',
            headers: ['Property', 'DFA', 'NFA', 'λ-NFA'],
            rows: [
              ['Next state on each symbol', 'Exactly 1 state', '0, 1, or many states', 'Subset + empty λ-jumps'],
              ['Speed on word of length n', 'O(n) — one pass', 'Track active set', 'Track active set + λ-jumps'],
              ['Languages recognized', 'Regular Languages', 'Same (Regular)', 'Same (Regular)'],
              ['Size', 'Can have up to 2^k states', 'Often much smaller', 'Easiest to draw first'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Example — Step-by-Step NFA-to-DFA Subset Construction',
            setup:
              'Convert the 3-state NFA N = ({s₀, s₁, s₂}, {0, 1}, f_N, s₀, {s₂}) that accepts binary strings whose 2nd-to-last symbol is 1 (f_N(s₀,0)={s₀}, f_N(s₀,1)={s₀,s₁}, f_N(s₁,0)=f_N(s₁,1)={s₂}, f_N(s₂,0)=f_N(s₂,1)=∅) into an equivalent DFA.',
            steps: [
              'Start subset: A = {s₀}. Compute transitions: f_D(A, 0) = {s₀} = A; f_D(A, 1) = {s₀, s₁} = B.',
              'From B = {s₀, s₁}: f_D(B, 0) = f_N(s₀,0) ∪ f_N(s₁,0) = {s₀, s₂} = C; f_D(B, 1) = {s₀, s₁, s₂} = D.',
              'From C = {s₀, s₂}: f_D(C, 0) = {s₀} = A; f_D(C, 1) = {s₀, s₁} = B.',
              'From D = {s₀, s₁, s₂}: f_D(D, 0) = {s₀, s₂} = C; f_D(D, 1) = {s₀, s₁, s₂} = D.',
              'Accepting sets (those containing s₂ ∈ F_N): F_D = {C, D}.',
            ],
            conclusion:
              'The 3-state NFA determinizes into a minimal 4-state DFA {A, B, C, D} remembering the last 2 bits (00, 01, 10, 11). In general, checking the k-th bit from the right takes k+1 NFA states but 2ᵏ DFA states!',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Answer in this order: the 5-tuple M = (S, I, f, s₀, F), the one-line contrast f : S × I → S versus f : S × I → 𝒫(S), then the subset table. The construction is graded on NAMED subsets with every arrow filled in — a drawing of the NFA on its own is not a conversion.',
              'Learn the table as shapes, not as letters: A = {s₀}, B = {s₀, s₁}, C = {s₀, s₂}, D = {s₀, s₁, s₂}, so 0 runs A→A, B→C, C→A, D→C while 1 runs A→B, B→D, C→B, D→D, and F_D = {C, D} because those are the sets holding s₂.',
              'The word "minimal" in the model answer is a claim you can prove in one line. λ separates the final pair {C, D} from the non-final pair {A, B}; "1" separates A (lands on B, non-final) from B (lands on D, final); "0" separates C (lands on A) from D (lands on C). Six pairs, all distinguishable, so no fewer than 4 states will do.',
              'Labs → "DFA & Mealy FSM Lab" → NFA → DFA Construction: the ticket\'s own 3-state machine is loaded there, so you can watch the active SET update after every bit (tap 1011) and the accepting branch is spelled out state by state.',
              'Toggle any arrow in the editable table and the A/B/C/D construction re-derives itself live, then the Myhill–Nerode pass re-checks the size — that is how you rehearse variants of this question instead of memorising one answer.',
              'The other two presets cover what the written answer skips: "beginning with 11" lands in the empty set ∅ on a leading 0 (draw ∅ as a real row, or state plainly that the DFA is partial), and the ε-NFA for "contains 00 OR begins 11" makes 2 ε-jumps before it reads its first bit — close over ε-moves first, every time.',
            ],
          },
        ],
      },
      {
        id: 't6-q2',
        number: 2,
        title: 'Construct simple finite-state automaton.',
        kind: 'practical',
        estimatedPages: 1.8,
        summary:
          'How to design a DFA step by step: Construction 1 (binary strings ending in "01"), Construction 2 (even 0s and odd 1s), plus the official Ticket 6 Mealy "111" detector and L = {1ⁿ} DFA.',
        labLink: 'dfa',
        sections: [
          {
            type: 'solution',
            title: 'Worked Construction 1 — Minimal DFA for L₁ = {w ∈ {0,1}* | w ends in "01"}',
            problem:
              'Construct a complete deterministic finite automaton M = (S, {0,1}, f, s₀, F) accepting all binary words ending in "01", and trace w₁ = 1001 and w₂ = 0110.',
            steps: [
              {
                label: 'Step 1 — Decide what the machine needs to remember',
                detail:
                  'To check if a word ends in "01", the machine only needs 3 states: s₀ (nothing matched yet), s₁ (last symbol was "0"), and s₂ (last two symbols were "01").',
              },
              {
                label: 'Step 2 — Write down S, s₀, and F',
                detail: 'S = {s₀, s₁, s₂}, start state s₀, accepting set F = {s₂}.',
              },
              {
                label: 'Step 3 — Fill all 3 × 2 = 6 arrows',
                detail:
                  'From s₀: on 0 go to s₁; on 1 stay in s₀. From s₁ (ends in "0"): on 0 stay in s₁; on 1 go to s₂ (we got "01"!). From s₂ (ends in "01"): on 0 go back to s₁; on 1 reset to s₀.',
              },
              {
                label: 'Step 4 — Trace test words',
                detail:
                  'w₁ = 1001: s₀ —1→ s₀ —0→ s₁ —0→ s₁ —1→ s₂ ∈ F ⇒ ACCEPTED ✓.  w₂ = 0110: s₀ —0→ s₁ —1→ s₂ —1→ s₀ —0→ s₁ ∉ F ⇒ REJECTED ✓.',
              },
            ],
            finalAnswer:
              'Minimal 3-state DFA M = ({s₀, s₁, s₂}, {0,1}, f, s₀, {s₂}) shown below — 3 states is the smallest possible because λ, 0, and 01 behave differently on future bits.',
          },
          {
            type: 'diagram',
            diagramId: 't6-dfa-01',
          },
          {
            type: 'table',
            caption: 'Complete Transition Table f(s, x) for the "Ends in 01" DFA',
            headers: ['State', 'What It Remembers', 'Input 0', 'Input 1', 'Accepting?'],
            rows: [
              ['→ s₀', 'Start / ends in 1 (not 01)', 's₁', 's₀', 'No'],
              ['s₁', 'Last symbol read was "0"', 's₁', 's₂', 'No'],
              ['* s₂', 'Last two symbols were "01"', 's₁', 's₀', 'Yes (Accept)'],
            ],
          },
          {
            type: 'solution',
            title: 'Worked Construction 2 — 4-State DFA for Even 0s AND Odd 1s',
            problem:
              'Design a 4-state DFA that accepts binary words with an even number of 0s and an odd number of 1s.',
            steps: [
              { label: 'Step 1 — Label states by (0s parity, 1s parity)', detail: 'S = {EE, EO, OE, OO} where E=Even, O=Odd. Start s₀ = EE (zero 0s, zero 1s). Accept F = {EO}.' },
              { label: 'Step 2 — Flip one letter on each input', detail: 'On 0: EE↔OE and EO↔OO. On 1: EE↔EO and OE↔OO.' },
              { label: 'Step 3 — Trace w = 10110', detail: 'EE —1→ EO —0→ OO —1→ OE —1→ OO —0→ EO ∈ F ⇒ ACCEPTED (two 0s, three 1s ✓).' },
            ],
            finalAnswer:
              'This 4-state grid cleanly tracks two independent even/odd counters at the same time.',
          },
          {
            type: 'solution',
            title: 'Official Course Exam Variants (Ticket 6) — Mealy "111" Detector & DFA for L = {1ⁿ | n ≥ 0}',
            problem:
              'From the Official Exam Supplement: (a) Construct a Finite-State Machine with output that prints 1 only when three 1s appear in a row ("111") and trace input 10111. (b) Construct a DFA (without output) with language L(M) = {1ⁿ | n = 0, 1, 2, …}.',
            steps: [
              {
                label: 'Part (a) — 3-State Mealy Machine (S0, S1, S2)',
                detail:
                  'S0 = 0 trailing 1s; S1 = one 1 seen; S2 = two or more 1s seen. Arrows (input,output): S0 —1,0→ S1, S0 —0,0→ S0; S1 —1,0→ S2, S1 —0,0→ S0; S2 —1,1→ S2, S2 —0,0→ S0.',
                math: 'Protocol for 10111: S0 —1,0→ S1 —0,0→ S0 —1,0→ S1 —1,0→ S2 —1,1→ S2  ⇒  Output = 00001',
              },
              {
                label: 'Part (b) — 2-State DFA for L(M) = {1ⁿ | n ≥ 0}',
                detail:
                  'S = {s₀, s₁}, start s₀, accepting F = {s₀} (so empty word λ = 1⁰ is accepted!). Transitions: f(s₀, 1) = s₀; f(s₀, 0) = s₁ (trap state); f(s₁, 0) = f(s₁, 1) = s₁.',
              },
            ],
            finalAnswer: 'Both official Ticket 6 machines are ready to test interactively in the DFA & Mealy FSM lab.',
          },
          {
            type: 'example',
            title: 'Worked Construction 3 — Five Classic Bit-String DFAs & the Complement Trick (Course Supplement)',
            setup:
              'From the FSM-with-NO-output lecture, compare how 5 closely related bit-string specifications over I = {0, 1} map to minimal 3- or 4-state DFAs:',
            steps: [
              '(a) Begins with "00" (4 states): s₀ —0→ s₁ —0→ s₂ (accept, self-loop 0,1); any "1" from s₀ or s₁ sends the machine to dead trap s₃ (self-loop 0,1).',
              '(b) Contains "00" (3 states): s₀ —0→ s₁ —0→ s₂ (accept, self-loop 0,1), with "1" resetting s₀ and s₁ back to s₀.',
              '(c) Does NOT contain "00" (Complement Trick!): Keep the EXACT same 3 states and transitions as (b), and simply flip accepting states F = {s₂} to its complement S \\ F = {s₀, s₁}!',
              '(d) Ends with "00" (3 states): s₀ —0→ s₁ —0→ s₂ (accept, 0-loop on s₂); reading "1" from ANY state resets back to s₀.',
              '(e) Contains at least two 0s (3 states): s₀ —0→ s₁ —0→ s₂ (accept, self-loop 0,1), with "1" looping on s₀ and s₁. Trace w = 10101: s₀ —1→ s₀ —0→ s₁ —1→ s₁ —0→ s₂ —1→ s₂ ∈ F ⇒ ACCEPTED ✓.',
            ],
            conclusion:
              'For ANY complete DFA M = (S, I, f, s₀, F), swapping F with S \\ F immediately yields a DFA for the complement language I* \\ L(M)!',
          },
          {
            type: 'theorem',
            title: 'Myhill–Nerode Minimisation: When a DFA Is Already the Smallest',
            statement:
              'Call two reachable states EQUIVALENT if every suffix z ∈ I* either accepts from both or rejects from both, and DISTINGUISHABLE if some z sends exactly one of them into F. Splitting the reachable states into blocks of equivalent states yields a DFA with exactly one state per block, and no DFA for the same language can use fewer states — so the block count IS the minimum, and a machine that already sits at that count has nothing left to reduce.',
            proof: [
              'Seed the split with two blocks: F and S \\ F. The empty suffix already separates them, so an accepting state can never merge with a rejecting one.',
              'Refine: inside any block, take two states and look at where a single symbol a sends them. If those successors sit in DIFFERENT blocks, split them apart. The split is never cosmetic — a suffix z that separates the two successors makes the word az separate the original pair.',
              'Repeat the pass until a whole sweep splits nothing. Every block left holds states with identical accepted-continuation sets, and two states in different blocks differ on some suffix by construction.',
              'Read the same pass backwards to reduce: make one state per block, point its arrows at the blocks the old arrows landed in, and mark a block accepting when it lies inside F. Nothing about L(M) changes — you only deleted distinctions the language never used.',
              'Now count on the ticket machine for L₁ = {w ends in "01"}: λ, 0 and 01 reach s₀, s₁, s₂, and they are pairwise distinguishable — appending "1" turns 0 into the accepted word 01 while λ becomes 1, which is rejected, and the empty suffix accepts 01 but rejects both λ and 0. Three mutually separable words force three states, so the 3-state construction above is minimal and no shrinking pass exists to run.',
              'Two habits keep the count honest: delete states no word reaches from s₀ first (they never change L(M) but an examiner counts them), and re-run the split pass on your own table — the DFA tab of the FSM lab performs both on an editable transition table and reports the equivalence rounds live, so toggling one arrow re-checks the size instead of trusting the memo.',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Finish the table before you draw anything: a DFA needs f(state, symbol) defined for EVERY state and EVERY symbol. A blank cell means the machine is incomplete, not deterministic.',
              'Self-check by enumeration: list all words over I up to length 3–4, mark which ones belong to L by hand, then run each word through your table. One disagreement is a broken construction — this catches most exam mistakes in under a minute.',
              'Prove minimality (the Myhill–Nerode argument): first split F from S \\ F, then repeatedly split any block whose members leave on the same symbol into DIFFERENT blocks. When no block splits further, every reachable state is distinguishable and your DFA already uses the fewest possible states.',
              'A state no word reaches from s₀ is dead weight — it never changes L(M) but an examiner counts it against you. Check reachability by walking the arrows outward from the start state.',
              'The DFA tab of the FSM lab runs all three checks live: the transition table is editable, so you can enter your own construction and it reports disagreements with L, unreachable states, and the equivalence rounds.',
            ],
          },
        ],
      },
      {
        id: 't6-q3',
        number: 3,
        title: 'Graph equivalence.',
        kind: 'theory',
        estimatedPages: 1.7,
        summary:
          'Formal definition of graph isomorphism (G₁ ≅ G₂), matrix permutation equivalence A₂ = P·A₁·Pᵀ, full hierarchy of graph invariants to disprove isomorphism, worked proof of Pentagon ≅ Pentagram, and worked disproof of C₆ ≇ C₃ ∪ C₃.',
        labLink: 'graphProps',
        sections: [
          {
            type: 'definition',
            title: 'Graph Isomorphism (Structural Equivalence)',
            body: 'Two simple graphs G₁ = (V₁, E₁) and G₂ = (V₂, E₂) are isomorphic (written G₁ ≅ G₂) if there exists a bijection (one-to-one and onto mapping) φ : V₁ → V₂ that preserves adjacency and non-adjacency simultaneously:',
            formula: '{u, v} ∈ E₁   ⟺   {φ(u), φ(v)} ∈ E₂    ∀u, v ∈ V₁',
            bullets: [
              'Equivalently, in matrix form, G₁ ≅ G₂ iff there exists a permutation matrix P such that A(G₂) = P · A(G₁) · Pᵀ.',
              'Isomorphism is an equivalence relation on the set of all graphs: reflexive (identity map), symmetric (inverse bijection φ⁻¹), and transitive (composition ψ ∘ φ).',
              'An isomorphism from G onto itself is called an automorphism; the set Aut(G) forms a group under composition capturing the symmetries of G.',
            ],
          },
          {
            type: 'prose',
            heading: 'Checklist of Graph Invariants (Necessary Conditions)',
            paragraphs: [
              'To PROVE two graphs are isomorphic, you MUST exhibit an explicit bijection φ and verify every edge. To DISPROVE isomorphism, you only need to find ONE graph invariant (structural property preserved by every bijection) where G₁ and G₂ disagree:',
            ],
            bullets: [
              '1. Order |V| and Size |E|.',
              '2. Degree Sequence (sorted list of vertex degrees).',
              '3. Number of connected components (and sizes of components).',
              '4. Cycle spectrum: girth (shortest cycle length), number of triangles (C₃) or 4-cycles (C₄).',
              '5. Neighbor degree multisets (for every vertex v of degree k, what are the degrees of its neighbors?).',
              '6. Chromatic number χ(G), planarity, radius/diameter, and adjacency eigenvalues (spectrum).',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't6-iso',
          },
          {
            type: 'example',
            title: 'Worked Proof — Pentagon C₅ ≅ Five-Pointed Star (Pentagram)',
            setup:
              'Let G₁ have edges {1,2}, {2,3}, {3,4}, {4,5}, {5,1} and G₂ (pentagram) have star chords {a,c}, {c,e}, {e,b}, {b,d}, {d,a}.',
            steps: [
              'Define bijection φ: 1 ↦ a, 2 ↦ c, 3 ↦ e, 4 ↦ b, 5 ↦ d.',
              'Check all 5 edges of G₁ under φ: {1,2}↦{a,c}∈E₂; {2,3}↦{c,e}∈E₂; {3,4}↦{e,b}∈E₂; {4,5}↦{b,d}∈E₂; {5,1}↦{d,a}∈E₂.',
              'Since |E₁| = |E₂| = 5 and φ is a bijection mapping all 5 edges into E₂, all 5 non-edges also map to non-edges.',
            ],
            conclusion: 'G₁ ≅ G₂ is rigorously proven.',
          },
          {
            type: 'example',
            title: 'Worked Disproof — Why Matching Degree Sequences Are Insufficient',
            setup:
              'Compare G₁ = C₆ (single 6-cycle) and G₂ = C₃ ∪ C₃ (two disjoint triangles).',
            steps: [
              'Check basic invariants: |V₁| = |V₂| = 6 ✓; |E₁| = |E₂| = 6 ✓; both have degree sequence (2,2,2,2,2,2) ✓.',
              'Check stronger invariants: G₁ has 1 connected component and 0 triangles (girth = 6, bipartite χ = 2). G₂ has 2 connected components and 2 triangles (girth = 3, non-bipartite χ = 3).',
            ],
            conclusion: 'Because connectivity and triangle counts are graph invariants, C₆ ≇ C₃ ∪ C₃.',
          },
          {
            type: 'example',
            title: 'Worked Disproof 2 — Two Connected 3-Regular Graphs on 6 Vertices (Prism vs. K₃,₃)',
            setup:
              'Compare G₁ = Triangular Prism (two triangles {1,2,3} and {4,5,6} joined by {1,4}, {2,5}, {3,6}) and G₂ = K₃,₃ (complete bipartite graph with parts {a,b,c} and {x,y,z}).',
            steps: [
              'Check basic invariants: Both have |V| = 6, |E| = 9, 1 connected component, and identical degree sequence (3, 3, 3, 3, 3, 3)!',
              'Check girth (shortest cycle) and chromatic number: G₁ contains two triangles (girth = 3, χ(G₁) = 3, planar!). G₂ is bipartite, so it has ZERO odd cycles (girth = 4, χ(G₂) = 2, non-planar!).',
            ],
            conclusion:
              'Even when two graphs are connected and share the exact same order, size, and k-regular degree sequence, cycle length (girth) and planarity separate them: Prism ≇ K₃,₃.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Decide which direction you are proving before you write a line. To show G₁ ≅ G₂ you must exhibit φ as explicit pairs and check every edge of G₁ lands on an edge of G₂ — and because |E₁| = |E₂|, that also settles all the non-edges, so say that in one sentence rather than leaving the marker to infer it. To show G₁ ≇ G₂ you need exactly one invariant where they disagree; hunting for a bijection that fails proves nothing.',
              'Spend the invariants cheapest first: |V|, |E|, degree sequence, number of components, then girth and triangle counts, then χ, radius/diameter and planarity. Both disproofs on this page survive the first three checks — C₆ and C₃ ∪ C₃ are each 2-regular on 6 vertices with 6 edges, and the prism and K₃,₃ are each 3-regular on 6 vertices with 9 edges — so an answer that stops at “same degree sequence” is exactly where the mark is lost.',
              'Use the matrix form as a check on yourself: A₂ = P · A₁ · Pᵀ says nothing more than “G₂ is G₁ with the rows and columns renamed”. Labs → “Graph Metrics” prints those renamed readings for whichever course graph is loaded — |V|, |E|, ∑d(v) = 2|E|, δ, Δ, rad, diam, Center, Periphery, χ and the degree sequence on the Metrics cards, the pair-by-pair common-neighbour counts on the 2-Step Walks A² tab — so any two graphs that differ anywhere must differ on a reading too.',
              'Then draw both pictures on the Build Your Own plate (Graph Metrics → “Build Your Own Graph”, up to v₁₄). With Connect two, ring five corners 1-2-3-4-5-1 and read v, e / Σd(v) = 2e / components / radius / diameter / centre / cut vertices; then add the chords 1-3, 3-5, 5-2, 2-4, 4-1 and tap the rim pairs again to delete them. Every reading is unchanged while the red × crossings stay — crossings belong to your drawing, the readings belong to the graph, and that is the pentagon ≅ pentagram proof. For the hard direction, Plane Maps loads “Complete bipartite K₃,₃” with nine crossings and the verdict that it has no triangles, so the bound to cite is e ≤ 2v − 4 = 8 while e = 9: a bound on the graph, which is what actually separates it from a planar prism.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 7,
    code: 'Ticket 07',
    shortTitle: 'Trees & Main Facts, Boolean Evaluation & Boolean Functions',
    domainTags: ['Trees', 'Truth Evaluation', 'Boolean Algebra'],
    questions: [
      {
        id: 't7-q1',
        number: 1,
        title: 'Trees. Examples. Main facts.',
        kind: 'theory',
        estimatedPages: 1.9,
        summary:
          'Formal definition of trees and forests, full proof of the 6 Equivalent Characterizations of a Tree, Leaf Existence Theorem, Cayley’s formula n^{n−2}, rooted/binary tree bounds, and Spanning Trees (Kruskal & Prim).',
        labLink: 'dijkstra',
        sections: [
          {
            type: 'definition',
            title: 'Trees, Forests, Leaves, and Rooted Trees',
            body: 'A tree is a connected, undirected, acyclic graph. A forest is an acyclic undirected graph (a disjoint union of k ≥ 1 trees). A vertex of degree 1 in a tree is called a leaf (pendant vertex); vertices of degree ≥ 2 are internal vertices.',
            bullets: [
              'Forest Edge Formula: A forest on n vertices with k connected components has exactly |E| = n − k edges.',
              'Rooted Tree: A tree with one distinguished root r. Every vertex v has a unique path from r defining its depth (level); height h is the maximum depth.',
              'Full m-ary Tree Formula: A full m-ary tree with i internal vertices has n = m·i + 1 total vertices and L = (m − 1)i + 1 leaves.',
              'Spanning Tree of connected G: A spanning subgraph T = (V, E_T) that is a tree (contains all n vertices and exactly n − 1 edges).',
            ],
          },
          {
            type: 'theorem',
            title: 'Six Equivalent Characterizations of a Tree on n Vertices',
            statement:
              'For an undirected simple graph T = (V, E) with n = |V| ≥ 1 vertices, the following six conditions are pairwise equivalent: (1) T is connected and acyclic; (2) T is connected and |E| = n − 1; (3) T is acyclic and |E| = n − 1; (4) There is a unique simple path between every pair of distinct vertices u, v; (5) T is minimally connected (removing ANY edge disconnects T); (6) T is maximally acyclic (adding ANY new edge creates a unique cycle).',
            proof: [
              'Proof of (1) ⇒ (2) by strong induction on n: Base case n = 1 has 0 = 1 − 1 edges. Suppose every tree on < n vertices has |V| − 1 edges. Take any tree T on n ≥ 2 vertices and delete an arbitrary edge e = {u, v}.',
              'Because T had no cycles, deleting e leaves no alternative path between u and v, splitting T into exactly two connected, acyclic components T₁ (n₁ vertices) and T₂ (n₂ vertices) with n₁ + n₂ = n and n₁, n₂ < n.',
              'By the inductive hypothesis, |E(T₁)| = n₁ − 1 and |E(T₂)| = n₂ − 1. Restoring edge e gives |E(T)| = (n₁ − 1) + (n₂ − 1) + 1 = n₁ + n₂ − 1 = n − 1.',
              'Why every tree with n ≥ 2 has at least 2 leaves: Take a longest simple path P = (v₀, v₁, …, v_k) in T. Every neighbor of v₀ must already be on P (otherwise we could make P longer), and v₀ cannot connect to any v_j (j ≥ 2) without making a cycle. So d(v₀) = 1, and similarly d(v_k) = 1 — giving at least two leaves.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't7-trees',
          },
          {
            type: 'example',
            title: 'Worked Example — Cayley’s Formula & Prüfer Code Bijection',
            setup:
              'Count all distinct labeled trees on n = 4 vertices {1, 2, 3, 4} and decode Prüfer sequence (2, 2).',
            steps: [
              'Cayley’s Theorem states there are exactly n^{n−2} labeled trees on n vertices. For n = 4: 4^{4−2} = 4² = 16 trees (12 labeled paths P₄ + 4 labeled stars K_{1,3}).',
              'Decoding Prüfer code (2, 2) over vertices {1, 2, 3, 4}: Smallest vertex absent from code is 1 → connect {1, 2}, remaining code (2), remaining pool {2, 3, 4}.',
              'Next smallest absent from (2) is 3 → connect {3, 2}, code empty, pool {2, 4} → connect final edge {2, 4}. Result: Star centered at vertex 2!',
            ],
            conclusion: 'Prüfer sequences establish a 1-to-1 bijection between labeled trees and {1..n}^{n−2}.',
          },
          {
            type: 'definition',
            title: 'Minimum Spanning Tree (MST): Kruskal’s Algorithm vs. Reverse-Delete (Course Supplement)',
            formula:
              'MST: T ⊆ E with |T| = n − 1, zero cycles, minimise Σ w(e)   ·   Kruskal: sort edges ASCENDING, O(|E| log |E|)   ·   Reverse-Delete: sort DESCENDING, drop the heaviest safe edge   ·   Figure S7.1 → 3 + 4 + 4 + 6 + 7 = 24',
            body: 'Given a connected weighted graph G = (V, E, w) with n vertices, a Minimum Spanning Tree is a spanning tree T ⊆ E (having exactly n − 1 edges and zero cycles) minimizing total edge weight ∑_{e∈T} w(e). Two classical greedy algorithms construct an MST:',
            bullets: [
              'Kruskal’s Algorithm (Bottom-Up): Sort edges in ASCENDING order of weight. Repeatedly add the cheapest edge that does NOT create a cycle until n − 1 edges are chosen.',
              'Reverse-Delete Algorithm (Top-Down): Sort edges in DESCENDING order of weight. Repeatedly DELETE the heaviest edge provided its removal does NOT disconnect the graph, until n − 1 edges remain.',
              'Non-Uniqueness When Edge Weights Tie: On the course’s 6-vertex graph {A,B,C,D,E,F} (Figure S7.1), both algorithms yield minimum total weight 3 + 4 + 4 + 6 + 7 = 24, with TWO distinct optimal MSTs depending on whether tied weight-4 edge (D,E) or (C,E) is selected.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 'sup-mst-kruskal',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Rooted Binary Tree Traversals & Prim’s vs. Kruskal’s MST',
            setup:
              'Consider a binary expression tree for (a + b) × c: root = ×, left child = + (with leaves a, b), right child = c.',
            steps: [
              'Preorder (Root → Left → Right): × + a b c (Polish Prefix notation — needs zero parentheses!).',
              'Inorder (Left → Root → Right): a + b × c (standard algebraic infix order when parenthesized).',
              'Postorder (Left → Right → Root): a b + c × (Reverse Polish Postfix notation — evaluated directly with a stack!).',
              'MST comparison on Figure S7.1: Kruskal’s sorts all edges globally (O(|E| log |E|), great for sparse graphs), whereas Prim’s grows a single connected tree from vertex A by adding the lightest frontier edge at each step (AB=3 → BC=6 → CD=4 → DE=4 → EF=7, total weight 24 ✓).',
            ],
            conclusion:
              'Try stepping through Kruskal’s and Reverse-Delete algorithms on this exact 6-vertex graph in the Dijkstra, MST & Max-Flow Lab!',
          },
          {
            type: 'example',
            title: 'Worked Example 3 — Trees as Scientific & Algorithmic Models (Alkane Isomers & Sorting Decision Tree)',
            setup:
              'Examine two classic applications from the course Trees lecture: (a) enumerating structural isomers of C₄H₁₀ (Butane vs. Isobutane) and (b) bounding comparisons for sorting 3 distinct elements (a, b, c).',
            steps: [
              'Chemical Isomers of C₄H₁₀ (14 atoms, 13 covalent bonds = 14 − 1): Every carbon atom has degree d(C) = 4 and every hydrogen leaf has degree d(H) = 1. Looking only at the 4-carbon tree skeleton, there are exactly TWO non-isomorphic trees on 4 vertices: Path P₄ (Butane, carbon degrees 2,2,1,1) and Star K_{1,3} (Isobutane, carbon degrees 3,1,1,1)!',
              'Sorting Decision Tree for 3 Distinct Elements {a, b, c}: Each internal vertex tests a comparison (e.g., "a < b?") with 2 outgoing branches (Yes / No), and each leaf outputs one of the 3! = 6 possible sorted permutations.',
              'Information-Theoretic Lower Bound: A binary tree of height h has at most 2ʰ leaves. To distinguish all 6 permutations we require 2ʰ ≥ 6 ⇒ h ≥ ⌈log₂ 6⌉ = 3 comparisons in the worst case (in general, sorting n items requires Ω(n log n) comparisons because log₂(n!) = Θ(n log n)).',
            ],
            conclusion:
              'Explore a 15-node radial 3D Binary Decision Tree (height 3, |V| = 15, |E| = 14) interactively in the 3D Polyhedra & Graphs lab!',
          },
          {
            type: 'callout',
            label: 'Engineering Application',
            items: [
              'Databases & Filesystems: B+ trees guarantee O(log n) disk lookups; UNIX/Windows directory hierarchies and HTML DOM are rooted trees; chemistry uses trees to enumerate alkane isomers (e.g., butane vs. isobutane).',
              'Data Compression & Sorting Bounds: Huffman coding builds an optimal prefix-free binary tree; comparison sorting of 3 distinct elements forms a 6-leaf decision tree.',
              'Networking & Utility Design: Kruskal’s MST minimizes fiber-optic / power-grid cabling cost; IEEE 802.1D Spanning Tree Protocol prevents Ethernet broadcast storms.',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Lead with the counts, not the picture: n vertices, n − 1 edges, connected, acyclic — any two of those force the third, and the six characterizations are that implication run in every direction. Name which one you are working from (“there is a unique simple path between every pair”) instead of drawing a tree and hoping it reads as one.',
              'Use the arithmetic as a self-check before you draw anything: a forest on n vertices with k components has n − k edges, a full m-ary tree with i internal vertices has n = m·i + 1 and L = (m − 1)i + 1, and every tree satisfies ∑d(v) = 2(n − 1). That is exactly the C₄H₁₀ argument — 14 atoms and 13 bonds is a tree, and looking only at carbon leaves just two degree patterns, (2, 2, 1, 1) for butane and (3, 1, 1, 1) for isobutane.',
              'Prove the leaves from a longest path, never from the picture: an endpoint of a longest simple path has degree 1, because any other neighbour would either extend the path or close a cycle. That one sentence is the Leaf Existence Theorem and it is what earns the “main facts” marks for “every tree with n ≥ 2 has at least two leaves”.',
              'Then run both greedy algorithms and explain why the answers differ. In Labs → “Dijkstra, MST & Max-Flow”, the MST section switches between Kruskal’s Algorithm (Add Cheapest Acyclic) and Reverse-Delete (Remove Heaviest Cycle Edge) and steps one edge at a time: Kruskal prints “Add (A, B) of weight 3 — connects two disjoint components (1/5 edges)” and “Skip (C, E) of weight 4 — would form a cycle!”, Reverse-Delete prints “Delete heaviest cycle edge (B, E) of weight 10 — graph remains connected”, and both stop at total 24 — but with different trees (AB, CD, DE, BC, EF against AB, DE, CE, BC, EF). Point at the weight-4 tie, because that is the non-uniqueness the question is testing.',
              'For the structural facts, use the plate: Labs → “Graph Metrics” → “Build Your Own Graph” prints components, radius / diameter, centre and cut vertices, so n corners joined by n − 1 edges that still report one component is a tree by inspection — and deleting any edge of it drops the plate to two components, which is characterization (5) made visible. The 3D lab’s “3D Full Binary Decision Tree (Height h = 3)” is the sorting picture: |V| = 15, |E| = 14, 8 leaves, so 2ʰ ≥ 6 forces h ≥ 3 comparisons.',
            ],
          },
        ],
      },
      {
        id: 't7-q2',
        number: 2,
        title: 'Compute values of given Boolean functions.',
        kind: 'practical',
        estimatedPages: 1.8,
        summary:
          'Complete 8-row evaluation of two 3-variable Boolean functions f₁ and f₂, truth-vector extraction, explicit PDNF and PCNF construction, and step-by-step Zhegalkin Polynomial (ANF) derivation via the Pascal XOR triangle.',
        labLink: 'boolean',
        sections: [
          {
            type: 'solution',
            title: 'Worked Problem — Evaluate f₁(x,y,z) and f₂(x,y,z) and Derive Canonical Forms',
            problem:
              'Given f₁(x,y,z) = ((x ∧ ¬y) ∨ (¬x ∧ z)) ⊕ (y ∧ z) and f₂(x,y,z) = (x → y) ∧ ¬(y ⊕ z): (a) Compute all 8 truth values with intermediate columns. (b) Extract truth vectors α(f₁) and α(f₂). (c) Write the PDNF and PCNF of f₂. (d) Derive the Zhegalkin Polynomial (ANF) of f₂.',
            steps: [
              {
                label: 'Step 1 — Compute f₁ sub-expressions row-by-row',
                detail:
                  'Let A = x ∧ ¬y (1 on rows 100, 101), B = ¬x ∧ z (1 on rows 001, 011), C = y ∧ z (1 on rows 011, 111). Then f₁ = (A ∨ B) ⊕ C.',
                math: 'α(f₁) = (0, 1, 0, 0, 1, 1, 0, 1)',
              },
              {
                label: 'Step 2 — Compute f₂ sub-expressions row-by-row',
                detail:
                  'x → y is 0 ONLY on rows 100 and 101. ¬(y ⊕ z) = (y ↔ z) is 1 when y = z (rows 000, 011, 100, 111). Taking AND yields 1 on rows 000, 011, 111.',
                math: 'α(f₂) = (1, 0, 0, 1, 0, 0, 0, 1)',
              },
              {
                label: 'Step 3 — Construct PDNF (from 1-rows) and PCNF (from 0-rows) of f₂',
                detail:
                  '1-rows of f₂ are 000 (x̄ȳz̄), 011 (x̄yz), 111 (xyz). Note x̄yz ∨ xyz simplifies directly to yz! So f₂ = x̄ȳz̄ ∨ yz.',
                math: 'PDNF(f₂) = x̄ȳz̄ ∨ x̄yz ∨ xyz',
              },
              {
                label: 'Step 4 — Construct Zhegalkin Polynomial (ANF) of f₂ using Pascal XOR Triangle',
                detail:
                  'Start with α(f₂) = [1, 0, 0, 1, 0, 0, 0, 1] and XOR adjacent elements repeatedly to read leftmost diagonal [c_000, c_001, c_010, c_011, c_100, c_101, c_110, c_111]:',
                math: 'Row0: 1,0,0,1,0,0,0,1 → Row1: 1,0,1,1,0,0,1 → Row2: 1,1,0,1,0,1 → Row3: 0,1,1,1,1 → Row4: 1,0,0,0 → Row5: 1,0,0 → Row6: 1,0 → Row7: 1',
              },
              {
                label: 'Step 5 — Read off surviving monomials from leftmost column [1, 1, 1, 0, 1, 1, 1, 1]',
                detail:
                  'Monomials corresponding to 1s: 1 (000), z (001), y (010), x (100), xz (101), xy (110), xyz (111). Verify at (0,1,1): 1 ⊕ 1 ⊕ 1 ⊕ 0 ⊕ 0 ⊕ 0 ⊕ 0 = 1 ✓; at (1,0,0): 1 ⊕ 0 ⊕ 0 ⊕ 1 = 0 ✓!',
                math: 'ANF(f₂) = 1 ⊕ z ⊕ y ⊕ x ⊕ xz ⊕ xy ⊕ xyz',
              },
            ],
            finalAnswer:
              'α(f₁) = (01001101), α(f₂) = (10010001); simplified f₂ = x̄ȳz̄ ∨ yz; ANF(f₂) = 1 ⊕ x ⊕ y ⊕ z ⊕ xy ⊕ xz ⊕ xyz.',
          },
          {
            type: 'table',
            caption: 'Complete Evaluation Table for f₁(x,y,z) and f₂(x,y,z)',
            headers: ['x', 'y', 'z', 'x∧ȳ', 'x̄∧z', 'y∧z', 'f₁', 'x→y', '¬(y⊕z)', 'f₂'],
            rows: [
              ['0', '0', '0', '0', '0', '0', '0', '1', '1', '1'],
              ['0', '0', '1', '0', '1', '0', '1', '1', '0', '0'],
              ['0', '1', '0', '0', '0', '0', '0', '1', '0', '0'],
              ['0', '1', '1', '0', '1', '1', '0', '1', '1', '1'],
              ['1', '0', '0', '1', '0', '0', '1', '0', '1', '0'],
              ['1', '0', '1', '1', '0', '0', '1', '0', '0', '0'],
              ['1', '1', '0', '0', '0', '0', '0', '1', '0', '0'],
              ['1', '1', '1', '0', '0', '1', '1', '1', '1', '1'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Verification — PCNF Construction & Fictitious Variable Test',
            setup:
              'Using the completed truth table for f₂(x,y,z) with truth vector α(f₂) = (1, 0, 0, 1, 0, 0, 0, 1), construct the Principal Conjunctive Normal Form (PCNF) from the five 0-rows and test whether any variable is fictitious.',
            steps: [
              'Identify all five rows where f₂(x,y,z) = 0: (0,0,1), (0,1,0), (1,0,0), (1,0,1), (1,1,0).',
              'Convert each 0-row to a maxterm (0 → unnegated variable, 1 → negated variable): (x∨y∨z̄), (x∨ȳ∨z), (x̄∨y∨z), (x̄∨y∨z̄), (x̄∨ȳ∨z).',
              'Multiply all five maxterms: PCNF(f₂) = (x∨y∨z̄)(x∨ȳ∨z)(x̄∨y∨z)(x̄∨y∨z̄)(x̄∨ȳ∨z).',
              'Check essential variables: f₂(0,0,0)=1 ≠ f₂(1,0,0)=0 ⇒ x is essential; f₂(0,0,0)=1 ≠ f₂(0,1,0)=0 ⇒ y is essential; f₂(0,0,0)=1 ≠ f₂(0,0,1)=0 ⇒ z is essential.',
            ],
            conclusion:
              'All three variables x, y, z are essential in f₂, and the 5-maxterm PCNF is logically equivalent to the simplified 2-term DNF x̄ȳz̄ ∨ yz.',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — 3-Variable Karnaugh Map (K-Map) Minimization of f₂',
            setup:
              'Place the truth values of f₂(x,y,z) (1-minterms at 000, 011, 111) into a 2 × 4 Gray-code Karnaugh Map (rows x ∈ {0, 1}, columns yz ∈ {00, 01, 11, 10}).',
            steps: [
              'Row x = 0 across columns (00, 01, 11, 10): [1, 0, 1, 0].',
              'Row x = 1 across columns (00, 01, 11, 10): [0, 0, 1, 0].',
              'Circle largest power-of-2 blocks of 1s: Column yz = 11 forms a 2-cell vertical pair covering (011, 111) — variable x cancels, leaving yz!',
              'The remaining lone 1 at (000) has no adjacent 1s (even with wrap-around), giving x̄ȳz̄.',
            ],
            conclusion:
              'K-Map immediately yields the minimal DNF f₂(x,y,z) = x̄ȳz̄ ∨ yz — verify any truth vector live in the Boolean ANF & Post Lab!',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Interactive workbench: Tickets 5, 7, 9 & 11 -> Boolean ANF & Post -> the Karnaugh Map plate uses this exact layout (x down the side, yz = 00 01 11 10 across), and tapping any 1-cell re-solves the map instantly.',
              'Every prime implicant is listed with its shape (single / pair / quad / octet) and the minterms it swallows; place your loops and the checker states whether the DNF equals f and whether it is minimal.',
              'Minimality is judged as fewest terms first, then fewest literals — a redundant third loop is reported as correct but not minimal, which is exactly where marks are lost.',
              'Use Force essentials to drop in only the loops that own a private 1-cell, then cover what is left. When the panel says 2 minimal covers exist, either one earns full credit.',
            ],
          },
          {
            type: 'table',
            caption: 'Official Course Exam Variant (Ticket 7): Complete Truth Table for F(x, y, z) = (z ∨ x) → (x ∧ (x → y))',
            headers: ['x', 'y', 'z', 'z ∨ x', 'x → y', 'x ∧ (x → y)', 'F(x, y, z)'],
            rows: [
              ['0', '0', '0', '0', '1', '0', '1'],
              ['0', '0', '1', '1', '1', '0', '0'],
              ['0', '1', '0', '0', '1', '0', '1'],
              ['0', '1', '1', '1', '1', '0', '0'],
              ['1', '0', '0', '1', '0', '0', '0'],
              ['1', '0', '1', '1', '0', '0', '0'],
              ['1', '1', '0', '1', '1', '1', '1'],
              ['1', '1', '1', '1', '1', '1', '1'],
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Notice that x ∧ (x → y) ≡ x ∧ (¬x ∨ y) ≡ x ∧ y! Therefore the official Ticket 7 function simplifies cleanly to F(x,y,z) = (z ∨ x) → (x ∧ y), with truth vector α(F) = (1, 0, 1, 0, 0, 0, 1, 1).',
              'Always list the 8 input rows in strict binary counting order (000 through 111) before computing intermediate columns so the truth vector α(f) and Pascal XOR triangle align automatically.',
            ],
          },
        ],
      },
      {
        id: 't7-q3',
        number: 3,
        title: 'Boolean functions.',
        kind: 'theory',
        estimatedPages: 1.5,
        summary:
          'What Boolean functions of n variables are, why there are 2^(2^n) of them, essential vs. dummy variables, Shannon Expansion, PDNF/PCNF/Zhegalkin forms, and dual functions.',
        labLink: 'boolean',
        sections: [
          {
            type: 'definition',
            title: 'Boolean Functions of n Variables & How Many Exist',
            body: 'An n-variable Boolean function takes n inputs of 0 or 1 and returns 0 or 1. Because a truth table has 2ⁿ rows and each row can independently output 0 or 1, the total number of functions grows very fast:',
            formula: '|B_n| = 2^(2ⁿ)   ⇒   n=0: 2,  n=1: 4,  n=2: 16,  n=3: 256,  n=4: 65,536',
            bullets: [
              'Essential vs. Fictitious Variable: Variable x_i is essential if there exists an assignment where flipping x_i flips f; otherwise x_i is fictitious (dummy) and can be eliminated without changing f.',
              'Dual Function f*(x₁, …, x_n): Defined by f*(x₁, …, x_n) = ¬f(¬x₁, …, ¬x_n). A function is self-dual if f* = f (e.g., majority function Maj(x,y,z) = xy ∨ yz ∨ xz).',
              'Canonical Representations: Every non-zero Boolean function has a unique PDNF (disjunction of minterms where f=1), every non-one function has a unique PCNF (conjunction of maxterms where f=0), and EVERY Boolean function has a unique Zhegalkin Polynomial (ANF) over {⊕, ∧, 1}.',
            ],
          },
          {
            type: 'theorem',
            title: 'Shannon’s Expansion Theorem',
            statement:
              'Every Boolean function f(x₁, x₂, …, x_n) decomposes identically around any variable x₁ as f(x₁, …, x_n) = (x₁ ∧ f(1, x₂, …, x_n)) ∨ (¬x₁ ∧ f(0, x₂, …, x_n)).',
            proof: [
              'Case x₁ = 1: Right-hand side reduces to (1 ∧ f(1, x₂, …, x_n)) ∨ (0 ∧ f(0, x₂, …, x_n)) = f(1, x₂, …, x_n).',
              'Case x₁ = 0: Right-hand side reduces to (0 ∧ f(1, x₂, …, x_n)) ∨ (1 ∧ f(0, x₂, …, x_n)) = f(0, x₂, …, x_n).',
              'Applying Shannon expansion recursively to all n variables constructively proves that EVERY Boolean function is expressible in PDNF using only {¬, ∧, ∨}, proving {¬, ∧, ∨} is functionally complete! Q.E.D.',
            ],
          },
          {
            type: 'table',
            caption: 'Summary of All 16 Binary Boolean Functions (n = 2)',
            headers: ['Vector (00,01,10,11)', 'Name / Formula', 'Vector (00,01,10,11)', 'Name / Formula'],
            rows: [
              ['0000', 'Constant 0 (False)', '1000', 'NOR (x ↓ y)'],
              ['0001', 'AND (x ∧ y)', '1001', 'XNOR / Equiv (x ↔ y)'],
              ['0010', 'Inhibition (x ∧ ȳ)', '1010', 'NOT y (ȳ)'],
              ['0011', 'Projection x', '1011', 'Converse Imp (y → x)'],
              ['0100', 'Inhibition (x̄ ∧ y)', '1100', 'NOT x (x̄)'],
              ['0101', 'Projection y', '1101', 'Implication (x → y)'],
              ['0110', 'XOR (x ⊕ y)', '1110', 'NAND (x ↑ y)'],
              ['0111', 'OR (x ∨ y)', '1111', 'Constant 1 (True)'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Example — Computing the Dual Function f* & Proving Majority Is Self-Dual',
            setup:
              'Compute the dual f* of (a) f(x, y) = x → y and (b) Maj(x, y, z) = (x ∧ y) ∨ (y ∧ z) ∨ (x ∧ z).',
            steps: [
              'Shortcut Rule (Duality Principle): Swap ∧ ↔ ∨ and 0 ↔ 1 everywhere inside a formula built from {¬, ∧, ∨, 0, 1}!',
              'Part (a): Write x → y ≡ ¬x ∨ y. Swapping ∨ to ∧ gives f*(x, y) = ¬x ∧ y (verify by definition: ¬(¬x → ¬y) = ¬(x ∨ ¬y) = ¬x ∧ y ✓). Since f* ≠ f, implication is NOT self-dual.',
              'Part (b): Swap ∧ ↔ ∨ in Maj: Maj*(x, y, z) = (x ∨ y) ∧ (y ∨ z) ∧ (x ∨ z). Expanding via distributivity gives (x ∧ y) ∨ (y ∧ z) ∨ (x ∧ z) = Maj(x, y, z)!',
              'Truth-vector check for Maj: α(Maj) = (0, 0, 0, 1, 0, 1, 1, 1). Notice opposite pairs sum to 1: α(000)+α(111)=0+1=1, α(001)+α(110)=0+1=1, α(010)+α(101)=0+1=1, α(011)+α(100)=1+0=1 ✓.',
            ],
            conclusion:
              'Maj(x, y, z) ∈ S (self-dual) and Maj ∈ M (monotone), making it a cornerstone example for Post’s Theorem in Ticket 9.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Give the count and the reason, not just the number: 2ⁿ rows and each row free to be 0 or 1, so there are 2^(2ⁿ) functions — 2, 4, 16, 256, 65,536 for n = 0…4. The same doubling is why n = 2 already fills the 16-row table above, and quoting the chain is what turns “256” into a supported answer.',
              'Settle essential versus dummy by pairing rows instead of reading the formula: x is essential exactly where some row differs from the row with x flipped, so on the vector α(f) you compare the two halves for x, stride-2 pairs for y, and neighbours for z. A variable that never changes the output is fictitious and disappears from every canonical form — and say which comparison you made, because that is the proof.',
              'Keep all three forms attached to one vector: PDNF is the disjunction of the minterms where f = 1 (no 1-rows means the constant 0), PCNF is the conjunction of the maxterms where f = 0 (no 0-rows means the constant 1), and the Zhegalkin polynomial comes from the Pascal XOR triangle whose left column is the coefficient list. Only the ANF needs no negation, so it is the form to reach for when a question bans ¬.',
              'For the dual, show the two definitions agreeing rather than picking one silently: f* = ¬f(¬x, ¬y, ¬z) is the vector read backwards and flipped, while the Duality Principle’s swap ∧ ↔ ∨ and 0 ↔ 1 is the same map seen from the formula. Self-dual means the two vectors are identical — which is precisely why Maj = (0, 0, 0, 1, 0, 1, 1, 1) passes, every opposite pair summing to 1, while x → y fails.',
              'Then rehearse it where the vector is the input: Labs → “Boolean ANF & Post” lets you click any bit of the 8-row truth table or load a preset such as “Majority Maj(x,y,z) = xy ∨ yz ∨ xz” and “Linear Parity x ⊕ y ⊕ z”, and the PDNF, PCNF, Pascal XOR triangle, dual vector, the Essential Variables card (each of x, y, z printed as Essential or Dummy) and the Post classes T₀, T₁, S, M, L all rebuild at once. Press “Load Dual f*”: a self-dual function is the one whose picture refuses to change, and implication visibly does change — the worked example above, checked in a single tap. Note L reads off the ANF degree (linear ⇔ degree ≤ 1), so parity is in L and Maj is not.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 8,
    code: 'Ticket 08',
    shortTitle: 'Logical Networks, Circuit Output Evaluation & FSA Acceptors',
    domainTags: ['Digital Circuits', 'Gate Evaluation', 'Automata Acceptors'],
    questions: [
      {
        id: 't8-q1',
        number: 1,
        title: 'Logical networks. Examples.',
        kind: 'theory',
        estimatedPages: 2.2,
        summary:
          'Formal DAG model of combinational logical networks, complete 7-gate IEEE/ANSI catalog (NOT, AND, OR, NAND, NOR, XOR, XNOR), complexity metrics (gate size, depth/delay, fan-in/fan-out), universal NAND/NOR synthesis, Half-Adder & Full-Adder truth table, 2-to-1 MUX, 2-to-4 Decoder, 3-Input Majority Voter, 2-Bit Equality Comparator, and combinational vs. NOR SR-Latch sequential networks.',
        labLink: 'circuit',
        sections: [
          {
            type: 'definition',
            title: 'Combinational Logical Network (Boolean Circuit)',
            body: 'A combinational logical network is a Directed Acyclic Graph (DAG) whose source nodes are primary inputs (x₁, …, x_n and constants 0, 1), whose internal nodes are logic gates from a basis Ω (such as {AND, OR, NOT}, {NAND}, or {NOR}), and whose designated output nodes compute target Boolean functions.',
            formula:
              'Size S(C) = #gates → silicon area & power   ·   Depth D(C) = longest input→output path → clock period',
            bullets: [
              'Acyclicity guarantees memoryless behavior: output depends strictly on present inputs after finite gate propagation delay.',
              'Circuit Size S(C): Total number of logic gates (determines silicon area and power consumption).',
              'Circuit Depth D(C): Length of the longest directed path from any primary input to any output (critical path determining maximum clock frequency).',
              'Fan-in & Fan-out: Fan-in is the number of inputs entering a single gate; fan-out is the number of downstream gate inputs driven by one wire.',
              'Sequential Networks add feedback loops and clocked storage elements (NOR/NAND SR-latches, D flip-flops), implementing Finite-State Machines in hardware.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't8-gates-catalog',
          },
          {
            type: 'table',
            caption: 'Complete Reference Table of All 7 Standard Logic Gates & Universal Syntheses',
            headers: ['Gate', 'Formula', 'Truth Vector (00,01,10,11)', 'Universal NAND (↑)', 'Universal NOR (↓)'],
            rows: [
              ['NOT', '¬x (x̄)', '(1, 0) on (0, 1)', 'x ↑ x (1 gate)', 'x ↓ x (1 gate)'],
              ['AND', 'x ∧ y', '(0, 0, 0, 1)', '(x ↑ y) ↑ (x ↑ y) (2)', '(x ↓ x) ↓ (y ↓ y) (3)'],
              ['OR', 'x ∨ y', '(0, 1, 1, 1)', '(x ↑ x) ↑ (y ↑ y) (3)', '(x ↓ y) ↓ (x ↓ y) (2)'],
              ['NAND ★', 'x ↑ y = ¬(x∧y)', '(1, 1, 1, 0)', 'x ↑ y (1 gate)', '((x↓x)↓(y↓y))↓((x↓x)↓(y↓y)) (4)'],
              ['NOR ★', 'x ↓ y = ¬(x∨y)', '(1, 0, 0, 0)', '((x↑x)↑(y↑y))↑((x↑x)↑(y↑y)) (4)', 'x ↓ y (1 gate)'],
              ['XOR', 'x ⊕ y', '(0, 1, 1, 0)', 't=x↑y; (x↑t)↑(y↑t) (4)', '((x↓x)↓(y↓y))↓(x↓y) (5)'],
              ['XNOR', 'x ↔ y', '(1, 0, 0, 1)', '((x↑x)↑(y↑y))↑(x↑y) (5)', 't=x↓y; (x↓t)↓(y↓t) (4)'],
            ],
          },
          {
            type: 'theorem',
            title: 'Universal Gate Synthesis (NAND & NOR Bases)',
            statement:
              'Either {↑} or {↓} alone builds every combinational network: ¬x = x ↑ x = x ↓ x (1 gate), x ∧ y = (x ↑ y) ↑ (x ↑ y) (2) = (x ↓ x) ↓ (y ↓ y) (3), and x ∨ y = (x ↑ x) ↑ (y ↑ y) (3) = (x ↓ y) ↓ (x ↓ y) (2) — a single-cell library is expressive enough, and only the gate count changes.',
            proof: [
              'Negation is free in both bases: a gate with its inputs tied together computes ¬(x ∧ x) = ¬x and ¬(x ∨ x) = ¬x.',
              'AND from NAND is a NOT placed on a NAND — (x ↑ y) ↑ (x ↑ y) = ¬¬(x ∧ y) = x ∧ y — so AND costs 2 gates.',
              'OR from NAND needs De Morgan first: x ∨ y = ¬(¬x ∧ ¬y) = (x ↑ x) ↑ (y ↑ y), i.e. 3 gates, one more than AND, because both inputs must be inverted before the NAND is allowed to act as an OR.',
              'NOR is the exact dual of the last two steps: x ∨ y = (x ↓ y) ↓ (x ↓ y) costs 2 gates while x ∧ y = (x ↓ x) ↓ (y ↓ y) costs 3, so whichever basis makes AND cheap makes OR expensive.',
              'XOR prices the uniformity: 4 NANDs (t = x ↑ y, then (x ↑ t) ↑ (y ↑ t)) and 5 NORs — expressibility is guaranteed, size and depth are not.',
              'That both bases are complete is Post’s Theorem (Ticket 11) read on the basis instead of on a function: a set that escapes all five Post classes T₀, T₁, S, M, L computes every f : {0,1}ⁿ → {0,1}, which is the verdict the Boolean / Post studio prints for its basis presets.',
              'Use it on an exam function rather than in the abstract: G(p, q, r) = (p ∧ ¬q) ∨ ¬r = ¬(¬(p ∧ ¬q) ∧ r), so w₁ = q ↑ q, w₂ = p ↑ w₁, G = w₂ ↑ r — 3 NANDs instead of 4 mixed gates.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't8-half-adder',
          },
          {
            type: 'example',
            title: 'Worked Examples — Full-Adder and 2-to-1 Multiplexer (MUX)',
            setup:
              'Beyond the Half-Adder (Figure 8.1), two universal building blocks power every CPU ALU and FPGA:',
            steps: [
              '1-Bit Full-Adder (inputs x, y, Carry-in c_in): Sum S = x ⊕ y ⊕ c_in; Carry-out C_out = (x ∧ y) ∨ (c_in ∧ (x ⊕ y)). Built by cascading 2 Half-Adders + 1 OR gate (5 gates total, depth 3). Notice 2·C_out + S = x + y + c_in for every row! Chaining 64 Full-Adders yields a 64-bit Ripple-Carry Adder.',
              '2-to-1 Multiplexer (data inputs d₀, d₁, selector bit s): Y = (¬s ∧ d₀) ∨ (s ∧ d₁) (4 gates: 1 NOT, 2 AND, 1 OR; depth 3). When s=0, Y routes d₀; when s=1, Y routes d₁. By Shannon’s Expansion Theorem, a tree of MUX gates can implement ANY Boolean function (this is how FPGA Look-Up Tables work!).',
            ],
            conclusion:
              'Explore both circuits live with glowing wires and clickable input pins in the Logic Gates & Circuits Lab.',
          },
          {
            type: 'table',
            caption: '1-Bit Full-Adder Truth Table (2·C_out + S = x + y + c_in)',
            headers: ['x', 'y', 'c_in', 'h₁ = x⊕y', 'c₁ = x∧y', 'c₂ = c_in∧h₁', 'Sum S = h₁⊕c_in', 'Carry C_out = c₁∨c₂'],
            rows: [
              ['0', '0', '0', '0', '0', '0', '0', '0'],
              ['0', '0', '1', '0', '0', '0', '1', '0'],
              ['0', '1', '0', '1', '0', '0', '1', '0'],
              ['0', '1', '1', '1', '0', '1', '0', '1'],
              ['1', '0', '0', '1', '0', '0', '1', '0'],
              ['1', '0', '1', '1', '0', '1', '0', '1'],
              ['1', '1', '0', '0', '1', '0', '0', '1'],
              ['1', '1', '1', '0', '1', '0', '1', '1'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Universal NAND-Only & NOR-Only Gate Synthesis',
            setup:
              'Because {↑} and {↓} are each functionally complete by Post’s Theorem (Ticket 11), every combinational network can be built using a single gate type:',
            steps: [
              'NAND-Only Ticket 8 Exam Function G(p, q, r) = (p ∧ ¬q) ∨ ¬r: Apply De Morgan’s Law: G = ¬(¬(p ∧ ¬q) ∧ r) = ¬(p ∧ ¬q) ↑ r. Compute w₁ = q ↑ q = ¬q, w₂ = p ↑ w₁ = ¬(p ∧ ¬q), and G = w₂ ↑ r. Total: 3 NAND gates (depth 3) instead of 4 mixed gates!',
              'NAND-Only XOR (4 gates, depth 3): Let t = x ↑ y. Then (x ↑ t) ↑ (y ↑ t) = ¬(¬(x∧¬(x∧y)) ∧ ¬(y∧¬(x∧y))) = (x ∧ ¬y) ∨ (¬x ∧ y) = x ⊕ y.',
              'NOR-Only Basic Primitives: ¬x = x ↓ x (1 NOR); x ∨ y = (x ↓ y) ↓ (x ↓ y) (2 NORs); x ∧ y = (x ↓ x) ↓ (y ↓ y) (3 NORs, directly from De Morgan’s Law ¬(¬x ∨ ¬y) = x ∧ y).',
            ],
            conclusion:
              'Uniform NAND or NOR cell arrays drastically simplify semiconductor fabrication while preserving full Boolean expressiveness.',
          },
          {
            type: 'example',
            title: 'Worked Example 3 — Decoder, Majority Voter, Comparator & Sequential SR-Latch Contrast',
            setup:
              'Four additional exam-ready circuits illustrate routing, fault tolerance, comparison, and why acyclicity matters:',
            steps: [
              '2-to-4 Line Decoder (inputs a₁, a₀; 4 one-hot outputs): y₀ = ¬a₁ ∧ ¬a₀, y₁ = ¬a₁ ∧ a₀, y₂ = a₁ ∧ ¬a₀, y₃ = a₁ ∧ a₀ (2 NOT + 4 AND gates). Exactly one output is 1, selecting one RAM word or instruction opcode.',
              '3-Input Majority Voter (Triple Modular Redundancy): Maj(x, y, z) = (x ∧ y) ∨ (x ∧ z) ∨ (y ∧ z) (3 AND + 2 OR = 5 gates). Outputs 1 iff at least 2 of 3 redundant sensors agree, masking any single hardware fault.',
              '2-Bit Equality Comparator (comparing A = a₁a₀ and B = b₁b₀): Eq(A, B) = (a₁ ↔ b₁) ∧ (a₀ ↔ b₀) (2 XNOR gates + 1 AND gate = 3 gates, depth 2). Outputs 1 iff both bit positions match.',
              'Combinational DAG vs. Cross-Coupled NOR SR-Latch (Feedback): Connecting Q = ¬(R ∨ Q̄) and Q̄ = ¬(S ∨ Q) creates a directed cycle! When S=0, R=0, the outputs (Q, Q̄) hold their previous state (1-bit memory) — proving why feedback breaks combinational memorylessness and transitions into sequential logic.',
            ],
            conclusion:
              'Together, Adders, MUXes, Decoders, Comparators, Majority Voters, and Latches form the complete foundation of digital computer architecture.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Open with the model, not the drawing: a combinational network is a DAG whose sources are the primary inputs, whose internal nodes are gates from a stated basis Ω, and whose sinks are the outputs. Say acyclic first, because memorylessness and the finite propagation delay both follow from it — and it is the sentence that separates this answer from the SR-latch contrast at the end.',
              'Report the two costs separately, because they are marked separately: size S(C) counts gates (silicon area, power) while depth D(C) is the longest input-to-output path (the critical path, hence the clock period). Then define fan-in (inputs entering one gate) and fan-out (downstream gate inputs driven by one wire) and keep them out of the depth argument — a wire can have fan-out 3 without adding a single gate of delay.',
              'Read the 7-gate catalogue as vectors plus one asymmetry. Every gate is its truth vector, and NAND (1, 1, 1, 0) is just the AND vector (0, 0, 0, 1) flipped while NOR (1, 0, 0, 0) is the OR vector (0, 1, 1, 1) flipped. The asymmetry is the cost of the two universal bases: ¬x costs 1 either way, x ∧ y costs 2 NANDs but 3 NORs, x ∨ y costs 3 NANDs but 2 NORs, and XOR is 4 NANDs against 5 NORs. Quote the count — “NAND-only” without a number is a claim, not a synthesis.',
              'For the standard blocks write the output equations before anything else: full-adder S = x ⊕ y ⊕ c_in and C_out = (x ∧ y) ∨ (c_in ∧ (x ⊕ y)), then check 2·C_out + S = x + y + c_in on every row; MUX Y = (¬s ∧ d₀) ∨ (s ∧ d₁), which is Shannon’s expansion around s and is why a MUX tree realizes any function; 2-to-4 decoder outputs are the four minterms of (a₁, a₀), so exactly one is 1; comparator Eq = (a₁ ↔ b₁) ∧ (a₀ ↔ b₀), 3 gates and depth 2.',
              'Then check yourself in Labs → “Logic Gates & Circuits”. The Simulator tab holds this ticket’s networks — Figure 8.2, the exam circuit, the 1-bit full-adder, the 2-to-1 MUX, the majority voter — with clickable input pins, a header that prints the gate count and depth, and a clickable truth table locked to the same inputs. The Explorer tab is the 7-gate catalogue with each vector and its NAND/NOR re-synthesis. The Builder tab lets you wire G₁ and G₂ from p, q, r, their negations or the constants and a third gate from those two, then prints the vector α(F), the formula F(p, q, r) and the active-gate count, so a claimed gate count is something you measured. Feedback is the one thing no tab shows, which is exactly the SR-latch point: cross-coupling two NORs creates a directed cycle and level-by-level evaluation stops being defined.',
            ],
          },
        ],
      },
      {
        id: 't8-q2',
        number: 2,
        title: 'Compute output of a given logical network.',
        kind: 'practical',
        estimatedPages: 2.1,
        summary:
          'Level-by-level topological gate analysis of the 6-gate circuit in Figure 8.2, symbolic formula derivation, full 8-row wire-by-wire trace table, algebraic simplification to 2 gates (Y = (A ∨ B) ⊕ C), Official Exam & Test #4 De Morgan bubble-pushing reductions, and interactive simulator link.',
        labLink: 'circuit',
        sections: [
          {
            type: 'diagram',
            diagramId: 't8-circuit',
          },
          {
            type: 'solution',
            title: 'Step-by-Step Wire-by-Wire Evaluation & Simplification of Figure 8.2',
            problem:
              'For the 6-gate combinational network in Figure 8.2 with inputs A, B, C: (a) Label every internal wire and derive the exact Boolean formula Y(A, B, C). (b) Compute all wire values across all 8 binary inputs 000..111. (c) Simplify Y algebraically to verify whether fewer gates suffice.',
            steps: [
              {
                label: 'Step 1 — Label wires in topological (left-to-right) order',
                detail:
                  'Level 1: w₁ = NOT(B) = B̄. Level 2: w₂ = AND₁(A, w₁) = A ∧ B̄; w₃ = XOR(B, C) = B ⊕ C; w₄ = NAND(A, C) = ¬(A ∧ C). Level 3: w₅ = OR(w₂, w₃) = (A ∧ B̄) ∨ (B ⊕ C). Level 4: Y = AND₂(w₅, w₄).',
                math: 'Y(A,B,C) = ((A ∧ B̄) ∨ (B ⊕ C)) ∧ ¬(A ∧ C)',
              },
              {
                label: 'Step 2 — Verify two spotlight input vectors explicitly',
                detail:
                  'At (A=1, B=1, C=0): w₁=0, w₂=1∧0=0, w₃=1⊕0=1, w₄=¬(1∧0)=1, w₅=0∨1=1, Y = 1∧1 = 1. At (A=1, B=0, C=1): w₁=1, w₂=1∧1=1, w₃=0⊕1=1, w₄=¬(1∧1)=0, w₅=1∨1=1, Y = 1∧0 = 0.',
              },
              {
                label: 'Step 3 — Algebraic simplification using Boolean laws',
                detail:
                  'Notice from the truth table that Y = 1 on minterms m₁ (001), m₂ (010), m₄ (100), m₆ (110). Group {m₂, m₆} = B∧C̄; group {m₄, m₆} = A∧C̄; plus m₁ = Ā∧B̄∧C. Even cleaner: whenever C = 1, ¬(A∧C) forces A = 0, and then w₃ = B⊕1 = B̄ gives ĀB̄C. Whenever C = 0, ¬(A∧0) = 1, leaving (A∧B̄) ∨ B = A ∨ B!',
                math: 'Y(A, B, C) = ((A ∨ B) ∧ C̄) ∨ (Ā ∧ B̄ ∧ C) = (A ∨ B) ⊕ C !',
              },
            ],
            finalAnswer:
              'Full output vector across 000..111 is (0, 1, 1, 0, 1, 0, 1, 0). Remarkably, the entire 6-gate circuit simplifies identically to Y = (A ∨ B) ⊕ C (only 2 gates: one OR + one XOR)!',
          },
          {
            type: 'table',
            caption: 'Complete Wire-by-Wire Truth Table for Figure 8.2 (Depth 4, 6 Gates)',
            headers: ['A', 'B', 'C', 'w₁ = B̄', 'w₂ = A∧B̄', 'w₃ = B⊕C', 'w₄ = ¬(A∧C)', 'w₅ = w₂∨w₃', 'Output Y', 'Check (A∨B)⊕C'],
            rows: [
              ['0', '0', '0', '1', '0', '0', '1', '0', '0', '0'],
              ['0', '0', '1', '1', '0', '1', '1', '1', '1', '1'],
              ['0', '1', '0', '0', '0', '1', '1', '1', '1', '1'],
              ['0', '1', '1', '0', '0', '0', '1', '0', '0', '0'],
              ['1', '0', '0', '1', '1', '0', '1', '1', '1', '1'],
              ['1', '0', '1', '1', '1', '1', '0', '1', '0', '0'],
              ['1', '1', '0', '0', '0', '1', '1', '1', '1', '1'],
              ['1', '1', '1', '0', '0', '0', '0', '0', '0', '0'],
            ],
          },
          {
            type: 'diagram',
            diagramId: 'sup-test3-4-circuits',
          },
          {
            type: 'solution',
            title: 'Official Course Exam Variant (Ticket 8) — Evaluating G(p, q, r) = (p ∧ ¬q) ∨ ¬r',
            problem:
              'From the Official Exam Supplement (Figure P3.1 right): Compute the output of the 4-gate logical network (two inverters on q and r, one AND gate on p and ¬q, and a final OR gate).',
            steps: [
              { label: 'Step 1 — Trace internal wires', detail: 'Inverter 1 outputs ¬q; Inverter 2 outputs ¬r; AND gate outputs p ∧ ¬q; final OR gate yields (p ∧ ¬q) ∨ ¬r.' },
              { label: 'Step 2 — Find all falsifying inputs', detail: 'An OR gate outputs 0 ONLY when both inputs are 0: ¬r = 0 (so r = 1) AND (p ∧ ¬q) = 0 (so either p = 0 or q = 1).', math: 'G(p, q, r) = 0  iff  (p, q, r) ∈ {(0,0,1), (0,1,1), (1,1,1)}' },
            ],
            finalAnswer: 'Truth vector across (000..111) is (1, 0, 1, 0, 1, 1, 1, 0) — interactive preset available in the Logic Gates & Circuits Lab.',
          },
          {
            type: 'diagram',
            diagramId: 'sup-test4-circuits',
          },
          {
            type: 'example',
            title: 'Worked Example — Bubble-Pushing (De Morgan Gate Transformation) on Test Problem #4',
            setup:
              'In digital design, "bubble-pushing" applies De Morgan’s Laws visually: pushing inversion bubbles through an OR gate turns it into an AND gate with an output bubble (NAND), and pushing a bubble backward through an OR gate produces an inverted-input AND (NOR):',
            steps: [
              'Test #4(a) (Figure P4.1 left): Inverters on p and q feed an OR gate: ¬p ∨ ¬q. By De Morgan’s Law, ¬p ∨ ¬q ≡ ¬(p ∧ q) = p ↑ q. Three gates (2 NOT + 1 OR, depth 2) collapse to a single NAND gate (1 gate, depth 1)!',
              'Test #4(b) (Figure P4.1 right): The upper branch feeds p and the lower branch feeds ¬p ∧ q into an OR gate followed by an inverter: ¬(p ∨ (¬p ∧ q)). By distributivity, p ∨ (¬p ∧ q) = (p ∨ ¬p) ∧ (p ∨ q) = 1 ∧ (p ∨ q) = p ∨ q. Negating yields ¬(p ∨ q) ≡ ¬p ∧ ¬q = p ↓ q. Four gates (depth 4) collapse to a single NOR gate (1 gate, depth 1)!',
            ],
            conclusion:
              'Test both #4(a) and #4(b) interactively in the Logic Gates & Circuits Lab and verify their equivalence directly in the Circuit Builder Sandbox.',
          },
          {
            type: 'theorem',
            title: 'Circuit Equivalence by Truth Vector',
            statement:
              'Two networks on the same n inputs compute the same Boolean function exactly when their output vectors agree bit for bit, so every De Morgan rewrite, bubble-push or NAND/NOR remodelling leaves α(f) unchanged — Figure 8.2 and (A ∨ B) ⊕ C both read (0, 1, 1, 0, 1, 0, 1, 0).',
            proof: [
              'Write α(f) = (f(0,0,0), …, f(1,1,1)) in the fixed m0…m7 row order. With n inputs there are exactly 2ⁿ rows, so the vector holds 2ⁿ bits and no two different functions can share one — it is a complete invariant, not a sample.',
              'Figure 8.2 evaluates to (0, 1, 1, 0, 1, 0, 1, 0) and (A ∨ B) ⊕ C to the same eight bits, so equivalence is settled by a column comparison rather than by opinion or by a derivation.',
              'Splitting on one variable shows the structure behind those bits: with C = 1 the NAND term forces A = 0 and leaves Ā ∧ B̄ ∧ C, with C = 0 that term is inert and (A ∧ B̄) ∨ B collapses to A ∨ B — the two halves of the split are the two halves of the vector.',
              'Every legal gate rewrite preserves it: ¬p ∨ ¬q ≡ p ↑ q turns 3 gates (depth 2) into 1 NAND (depth 1), and ¬(p ∨ (¬p ∧ q)) ≡ p ↓ q turns 4 gates into 1 NOR, because bubble-pushing is De Morgan applied to a gate instead of to a formula.',
              'The benches read the same invariant back: the Logic Gates lab prints α(F) = (01101010) with EQUIVALENT — Matches (p ∨ q) ⊕ r on all 8/8 rows, or NOT EQUIVALENT with the matching row count and the first disagreeing (p, q, r); the Boolean / Post studio turns the same eight bits into PDNF, PCNF, Zhegalkin coefficients and the five Post classes.',
              'Settle equivalence before counting anything: the vector says nothing about cost, so the audit still has to report size 6 gates → 2 and depth 4 → 2 with the critical path named.',
            ],
          },
          {
            type: 'example',
            title: 'Engineering Audit — Critical Path Depth & Silicon Area Savings on Figure 8.2',
            setup:
              'Compare the original 6-gate circuit in Figure 8.2 against its algebraically simplified equivalent Y = (A ∨ B) ⊕ C.',
            steps: [
              'Original circuit: Size S = 6 gates (1 NOT, 2 AND, 1 OR, 1 XOR, 1 NAND). Longest path from input B → NOT → AND₁ → OR → AND₂ traverses 4 gates ⇒ Depth D = 4 gate delays.',
              'Simplified circuit: Size S = 2 gates (1 OR + 1 XOR). Longest path A/B → OR → XOR traverses 2 gates ⇒ Depth D = 2 gate delays.',
            ],
            conclusion:
              'Boolean simplification cuts gate count by 67% (area & power) and doubles maximum clock speed by halving critical-path depth from 4 to 2!',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Label the wires in topological order before you compute a single bit. Level 1 holds the gates fed only by primary inputs (w₁ = B̄), level 2 the gates fed by those (w₂ = A ∧ B̄, w₃ = B ⊕ C, w₄ = ¬(A ∧ C)), level 3 gives w₅, level 4 gives Y. Every line may depend only on a name already written down — a wire computed from a same-level wire is the mistake that quietly corrupts the entire table.',
              'Fill the table one wire down all 8 rows rather than one row across. A column is one gate evaluated eight times, so a slip appears as a broken pattern (w₄ = ¬(A ∧ C) must be 1 on every row with A = 0, for instance) instead of as an unexplained row. Then hand-check the two spotlight vectors (1,1,0) and (1,0,1) straight off the diagram, which is where a misread gate type gets caught.',
              'Treat the output vector as the object you are simplifying, not the formula: Figure 8.2 reads (0, 1, 1, 0, 1, 0, 1, 0) and (A ∨ B) ⊕ C gives the same eight bits, so equivalence is a column comparison and not a matter of opinion. Splitting on C is the quickest route — with C = 1 the NAND term forces A = 0 and leaves Ā ∧ B̄ ∧ C, with C = 0 it is inert and (A ∧ B̄) ∨ B collapses to A ∨ B.',
              'Report the saving in both currencies, because the audit asks for both: size 6 gates → 2 and depth 4 → 2, with the critical path named (B → NOT → AND₁ → OR → AND₂) and each number tied to what it buys — area and power for size, clock period for depth. Fewer gates at the same depth is half an answer.',
              'Then let the lab grade the claim. In Labs → “Logic Gates & Circuits”, the Simulator tab loads Figure 8.2, the exam circuit and Test #3/#4 with clickable input pins, lit wires, a signal pill on every internal wire and a truth table locked to the same network. On the Builder tab set the target to “Ticket 8 Fig 8.2: (p ∨ q) ⊕ r”, then wire G₁ = p ∨ q and feed G₃ with G₁ and r: the bar prints α(F) = (01101010), the formula, and EQUIVALENT — Matches (p ∨ q) ⊕ r on all 8/8 rows. Wire it wrongly and the panel says NOT EQUIVALENT with how many rows match plus the first disagreeing (p, q, r), and the button beside it throws the switches onto exactly that row — the counterexample is handed to you rather than hunted for. The “NAND-Only Ticket 8” template does the same job for (p ∧ ¬q) ∨ ¬r = (p ↑ ¬q) ↑ r in three gates.',
            ],
          },
        ],
      },
      {
        id: 't8-q3',
        number: 3,
        title: 'Finite-state automata acceptors.',
        kind: 'theory',
        estimatedPages: 1.6,
        summary:
          'How FSA acceptors work, the transition table behind Figure 8.3, why complete DFAs use a trap (dead) state, how to read L(M) = Letter(Letter ∪ Digit)* off the graph, how to get the complement language by flipping F to S\\F, and worked variable-name checker and product-automaton traces.',
        labLink: 'dfa',
        sections: [
          {
            type: 'definition',
            title: 'FSA Acceptors & Trap (Dead) States',
            body: 'An FSA Acceptor M = (S, I, f, s₀, F) does not print an output string — it simply reads the whole input word w ∈ I* and answers ACCEPT (if it ends in F) or REJECT (otherwise).',
            formula: 'Accept(M, w) ⟺ f(s₀, w) ∈ F,     L(M) = {w ∈ I* | f(s₀, w) ∈ F}',
            bullets: [
              'In a complete DFA, every state must have an arrow for every input symbol in I. If an input starts badly and can never be accepted, send it to a trap (dead) state s₂ that loops back to itself on every symbol: f(s₂, x) = s₂.',
              'Complement Shortcut: For any complete DFA, swapping accepting and non-accepting states gives Mᶜ = (S, I, f, s₀, S \\ F), which accepts all words NOT in L(M). (Remember to add a trap state first if any arrows are missing!)',
              'Combining Two Acceptors: Pairing states (s, t) from M₁ and M₂ lets you build one DFA for L(M₁) ∩ L(M₂) (accept when BOTH accept) or L(M₁) ∪ L(M₂) (accept when EITHER accepts).',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't8-acceptor',
          },
          {
            type: 'table',
            caption: 'Transition Table for the Figure 8.3 Acceptor — 3 states × 2 symbol classes = 6 arrows',
            headers: ['State', 'What It Remembers', 'σ is a Letter', 'σ is a Digit', 'Accepting?'],
            rows: [
              ['s₀ (start)', 'nothing read yet — a name MUST begin with a letter', 's₁', 's₂', 'no'],
              ['s₁', 'a legal identifier so far', 's₁', 's₁', 'YES — s₁ ∈ F'],
              ['s₂ (trap)', 'already invalid; no suffix can repair it', 's₂', 's₂', 'no'],
            ],
          },
          {
            type: 'prose',
            heading: 'Describing L(M) and Its Complement',
            paragraphs: [
              'Every arrow of the table becomes a regular expression by asking what the surviving states remember. Here the only way to finish in s₁ is to take the Letter arrow out of s₀ first and then stay inside s₁, so L(M) = Letter (Letter ∪ Digit)* — exactly the identifier rule of Pascal/C/Java naming, minus the leading digit.',
              'Because the machine is complete (two arrows leave every state) the complement costs nothing but a set difference: with Fᶜ = S \\ F = {s₀, s₂} the SAME diagram accepts λ, "9var", "4x" and every word holding a character outside Letter ∪ Digit. Making the machine complete first is mandatory — a missing arrow is not a rejection, it is an undefined transition.',
            ],
            bullets: [
              's₀ ∈ Fᶜ is why the empty word λ is rejected by M but accepted by Mᶜ: the start state is never visited "after reading" anything.',
              'A trap state, once entered, is unavoidable: f(s₂, σ) = s₂ for every σ, so a single bad symbol anywhere in the word condemns it.',
              'To describe L(M) for an acceptor with several accepting states, union the path expressions of all accepting states reachable from s₀.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example — Variable Name Checker (Figure 8.3)',
            setup:
              'Trace the variable-name acceptor (starts with a letter, followed by letters or digits) on three inputs: "x42", "9var", and empty string λ.',
            steps: [
              'Input "x42": s₀ —Letter(x)→ s₁ —Digit(4)→ s₁ —Digit(2)→ s₁ ∈ F ⇒ ACCEPTED.',
              'Input "9var": s₀ —Digit(9)→ s₂ —Letter(v)→ s₂ —Letter(a)→ s₂ —Letter(r)→ s₂ ∉ F ⇒ REJECTED.',
              'Input λ: Starts and ends in s₀ ∉ F ⇒ REJECTED (a valid name needs at least one starting letter).',
            ],
            conclusion:
              'Trap state s₂ catches bad prefixes immediately and keeps the transition table 100% complete.',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Product Automaton Construction for L(M₁) ∩ L(M₂)',
            setup:
              'Build a single DFA accepting binary strings that BOTH have an even number of 0s (M₁ with states {E, O}, F₁ = {E}) AND end in "01" (M₂ with states {s₀, s₁, s₂}, F₂ = {s₂}).',
            steps: [
              'Cartesian product state set S = {E, O} × {s₀, s₁, s₂} has 2 × 3 = 6 states; start state is (E, s₀); accepting set is F = F₁ × F₂ = {(E, s₂)}.',
              'Componentwise transitions f((p, q), x) = (f₁(p, x), f₂(q, x)): e.g., on 0, (E, s₀) → (O, s₁) and (O, s₁) → (E, s₁); on 1, (E, s₁) → (E, s₂) ∈ F.',
              'Trace w = 001: (E, s₀) —0→ (O, s₁) —0→ (E, s₁) —1→ (E, s₂) ∈ F ⇒ ACCEPTED ✓ (two 0s and ends in 01).',
              'Trace w = 01: (E, s₀) —0→ (O, s₁) —1→ (O, s₂) ∉ F ⇒ REJECTED ✓ (only one 0).',
            ],
            conclusion:
              'Changing F to (F₁ × S₂) ∪ (S₁ × F₂) on the exact same transition diagram immediately builds the union L(M₁) ∪ L(M₂)!',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Name the five components and what each state remembers before you draw: M = (S, I, f, s₀, F), and one clause per state — “s₀ nothing read yet, a name must begin with a letter”, “s₁ a legal identifier so far”, “s₂ already invalid”. The table then follows from the meanings instead of from a picture, and the marker can see that s₂ was reasoned out rather than bolted on.',
              'Treat completeness as a separate claim from correctness. A missing arrow is an undefined transition, not a rejection, so a machine over two symbol classes needs two arrows out of every state: 3 × 2 = 6 cells for Figure 8.3. Once a trap exists, f(s₂, σ) = s₂ for every σ, which is exactly why “9var” is condemned by its first character and no suffix can repair it.',
              'Do the complement in the right order: make the machine complete first, then swap F for S \\ F on the same arrows. That single change turns the acceptor into its negation — and it is why s₀ ∈ Fᶜ makes λ accepted by Mᶜ while M rejects it, since the start state is never reached “after reading” anything. Flipping an incomplete table does not negate the language; it changes which words are even defined.',
              'For products, give the recipe and then two traces, one accepted and one rejected: |S₁| × |S₂| states, start (s₀, s₀), transitions componentwise f((p, q), x) = (f₁(p, x), f₂(q, x)), and F = F₁ × F₂ for the intersection. Then say that the identical diagram with F = (F₁ × S₂) ∪ (S₁ × F₂) is the union — the construction is what you are graded on, so showing w = 001 accepted and w = 01 rejected proves the two halves behave differently.',
              'Then run the real machine. In Labs → “DFA & Mealy FSM”, the acceptor tab loads “Program identifier lexer [a-zA-Z][a-zA-Z0-9]*”, which is Figure 8.3, and its columns are the symbol classes Letter and Digit rather than single bits — that is why the table has 6 cells. Type 9var and the trace prints f(s₀, Digit) = s₂, f(s₂, Letter) = s₂ … ending REJECTED; clear the field and the row says the empty string λ stayed in the start state s₀. Every cell is a dropdown of states, so you cannot leave an arrow missing while you rebuild a machine, and the panel underneath compares your table against the definition of L over all words up to the length it prints, naming each mismatching word. The State equivalence panel also lists any state unreachable from s₀ — the dead-weight check on the machine you just wrote.',
            ],
          },
        ],
      },
    ],
  },
];
