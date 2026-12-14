import type { ExamTicket } from './types';

export const TICKETS_9_TO_12: ExamTicket[] = [
  {
    id: 9,
    code: 'Ticket 09',
    shortTitle: 'Languages of FSA, Vertex Degrees & Post Completeness',
    domainTags: ['Regular Languages', 'Degree Analysis', 'Boolean Completeness'],
    questions: [
      {
        id: 't9-q1',
        number: 1,
        title: 'Language of a finite-state automaton. Examples.',
        kind: 'theory',
        estimatedPages: 1.9,
        summary:
          'What the language L(M) of a finite-state automaton is, regular expressions (Kleene’s rule), the Pumping Lemma to show {0ⁿ1ⁿ} is not regular, minimizing states, and a binary-divisible-by-3 example.',
        labLink: 'dfa',
        sections: [
          {
            type: 'definition',
            title: 'Formal Languages & Language Recognized by an FSA',
            body: 'Given an input alphabet I, I* means all possible finite strings made from symbols of I (including the empty string λ). The language of a finite automaton M = (S, I, f, s₀, F) is the set of all words that finish in an accepting state:',
            formula: 'L(M) = { w ∈ I*  |  f(s₀, w) ∈ F }',
            bullets: [
              'Regular Language: Any set of words L that can be recognized by some DFA (or NFA).',
              'Kleene’s Theorem: A language is accepted by a finite-state automaton IF AND ONLY IF it can be written as a regular expression using union (+), concatenation (·), and repetition (*).',
              'Closure Rules: If L₁ and L₂ are regular, then L₁ ∪ L₂, L₁ ∩ L₂, complement I* \\ L₁, concatenation L₁L₂, and L₁* are all regular too.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't9-div3',
          },
          {
            type: 'example',
            title: 'Worked Example 1 — Binary Numbers Divisible by 3 (Figure 9.1)',
            setup:
              'Find L(M) for the 3-state DFA in Figure 9.1 with S = {s₀, s₁, s₂}, I = {0, 1}, F = {s₀}, and rule f(s_r, b) = s_{(2r + b) mod 3}.',
            steps: [
              'Adding bit b to the right of a binary number n changes its value to 2n + b, so the new remainder mod 3 is (2r + b) mod 3.',
              'Check transitions: s₀ (rem 0) on 0→s₀, on 1→s₁; s₁ (rem 1) on 0→s₂, on 1→s₀; s₂ (rem 2) on 0→s₁, on 1→s₂.',
              'Trace w = 110₂ (6₁₀): s₀ —1→ s₁ —1→ s₀ —0→ s₀ ∈ F ⇒ ACCEPTED ✓.',
              'Trace w = 101₂ (5₁₀): s₀ —1→ s₁ —0→ s₂ —1→ s₂ ∉ F ⇒ REJECTED ✓ (remainder 2).',
              'Equivalent regular expression: R = (0 + 1(01*0)*1)*.',
            ],
            conclusion:
              'L(M) = {w ∈ {0, 1}* | binary value of w is divisible by 3} (with λ counting as 0).',
          },
          {
            type: 'theorem',
            title: 'Pumping Lemma & Why L = {0ⁿ1ⁿ} Is NOT Regular',
            statement:
              'If L is regular, there is a number p ≥ 1 (the number of DFA states) such that any word s ∈ L of length ≥ p can be split into s = xyz with |xy| ≤ p, |y| ≥ 1, and xyⁱz ∈ L for every i = 0, 1, 2, …',
            proof: [
              'Why it holds: A DFA with p states reading p symbols visits p + 1 states, so at least one state repeats — forming a loop y that can be skipped (i=0) or repeated (i=2, 3, …) while still landing in F.',
              'Proof that L = {0ⁿ1ⁿ | n ≥ 0} is NOT regular: Suppose L were regular with pumping length p, and pick s = 0ᵖ1ᵖ ∈ L.',
              'Because |xy| ≤ p, the loop piece y lies completely inside the first p zeros, so y = 0ᵏ for some k ≥ 1.',
              'Repeating y once more (i = 2) gives xy²z = 0^{p+k}1ᵖ, which has more 0s than 1s and is NOT in L — contradiction! So no finite automaton can recognize {0ⁿ1ⁿ}.',
            ],
          },
          {
            type: 'definition',
            title: 'Minimizing a DFA by Merging Equivalent States (Course Lecture Supplement)',
            body: 'Two states sᵢ and sⱼ are equivalent if starting from either one accepts the exact same remaining words. Merging equivalent states into one state gives the smallest possible DFA for L(M).',
            bullets: [
              'Course Example (Figure S9.1): In the 5-state DFA for L = {0ⁿ1 | n ≥ 0}, accepting states {S1, S4} behave identically (both go to trap S3 on any symbol), and {S0, S2} behave identically (0 loops inside, 1 goes to accept). Merging them shrinks 5 states to 3!',
              'Five Common Bit-String DFAs for Exams: (a) starts with "00" (4 states), (b) contains "00" (3 states), (c) does NOT contain "00" (just flip F of (b)!), (d) ends with "00" (3 states), (e) contains at least two 0s (3 states).',
            ],
          },
          {
            type: 'diagram',
            diagramId: 'sup-fsa-minimization',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Myhill–Nerode Proof That "Ends in 01" Needs At Least 3 States',
            setup:
              'Prove no 2-state DFA can recognize L = {w ∈ {0, 1}* | w ends in "01"} by exhibiting 3 pairwise distinguishable prefixes.',
            steps: [
              'Pick three prefixes: x₁ = λ, x₂ = 0, x₃ = 01.',
              'Distinguish x₁ (λ) vs. x₂ (0) with suffix z = 1: λ·1 = 1 ∉ L, whereas 0·1 = 01 ∈ L!',
              'Distinguish x₁ (λ) vs. x₃ (01) with suffix z = λ: λ ∉ L, whereas 01 ∈ L!',
              'Distinguish x₂ (0) vs. x₃ (01) with suffix z = λ: 0 ∉ L, whereas 01 ∈ L!',
            ],
            conclusion:
              'Because no two of {λ, 0, 01} can share a DFA state without misclassifying a suffix, EVERY DFA for L must have ≥ 3 states (proving our 3-state DFA in Ticket 6 is uniquely minimal!).',
          },
          {
            type: 'example',
            title: 'Worked Example 3 — Course Lecture Recognition Languages (M₁, M₂, M₃) & Partition Minimization',
            setup:
              'Determine L(M) for the three benchmark automata in the FSM-with-NO-output lecture, and verify state-equivalence minimization on the 5-state DFA for L = {0ⁿ1 | n ≥ 0}.',
            steps: [
              'M₁ (2 states, F = {s₀}): f(s₀, 1)=s₀, f(s₀, 0)=s₁ (trap). Accepts only zero or more 1s ⇒ L(M₁) = {1ⁿ | n = 0, 1, 2, …} = 1*.',
              'M₂ (4 states, F = {s₂}): s₀ —0→ s₁ —1→ s₂ and s₀ —1→ s₂; any further symbol goes to trap s₃. Accepts exactly two finite words ⇒ L(M₂) = {1, 01}.',
              'M₃ (4 states, F = {s₀, s₃}): s₀ loops on 0; s₀ —1→ s₁; s₁ —0→ s₃ (accepting sink looping on 0,1), whereas s₁ —1→ s₂ (rejecting trap). Hence L(M₃) = {0ⁿ, 0ⁿ10x | n ≥ 0, x ∈ {0,1}*}.',
              'Hopcroft Partition Minimization of Figure S9.1 (5 states {S0..S4}, F = {S1, S4}): Start with P₀ = { {S1, S4}, {S0, S2, S3} }. Split {S0, S2, S3} on input 1: S0 and S2 transition into {S1, S4} whereas trap S3 stays in {S0, S2, S3} ⇒ P₁ = { {S1, S4}, {S0, S2}, {S3} }. No further split occurs, so merging S0≡S2 and S1≡S4 yields the unique minimal 3-state DFA!',
            ],
            conclusion:
              'Partition refinement starts by separating accepting states F from non-accepting states S \\ F, then splits any group whose states transition into different groups on some input symbol.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Kleene’s theorem has TWO directions and the question usually names one. “Expression → automaton” is mechanical: one two-state fragment per operator, joined by ε-moves (Thompson). “Automaton → expression” is state elimination. Say which you are doing before you draw anything.',
              'L(M) = { w ∈ I* | f(s₀, w) ∈ F } is the whole definition — to state the language of a given machine, describe where F is and what the loops remember, then give two example words, one accepted and one rejected.',
              'For Figure 9.1 write the rule f(s_r, b) = s_{(2r + b) mod 3}: appending bit b turns n into 2n + b, so the states ARE the remainders. Then R = (0 + 1(01*0)*1)* is just “any number of blocks that each leave remainder 0”, and λ counts as 0 ⇒ accepted.',
              'Do not drop the outer star. The inner 0 + 1(01*0)*1 accepts 0 and 1001 but rejects 00, 000, 011 and 110 — every multiple of 3 that needs more than one block. Verified word by word, not by eye.',
              'Star binds to the single symbol or group before it: 01* is “a 0 then any number of 1s” (it takes 011 and refuses 0101), while (01)* is “repeat 01”. Writing the parentheses you did not mean is the most common slip in this question.',
              'Labs → “DFA & Mealy FSM Lab” → NFA → DFA Construction has a regular-expression box: type R and the bench builds the ε-NFA, prints the parse so a precedence slip is visible, determinises it and re-runs Myhill–Nerode. For (0 + 1(01*0)*1)* it lands on 20 NFA states → 7 subsets → 3 DFA states, which is Figure 9.1 recovered from the expression alone. The same tab ends with the reverse half: tap the order in which states are eliminated, watch each arrow fold into R(p,q) + R(p,m)·R(m,m)*·R(m,q) until only S → E is left, and the printed R is checked against the machine on all 127 words up to length 6. Eliminating Figure 9.1 from s₂ back to s₀ returns exactly the course’s (0 + 1(01*0)*1)*.',
              'The Pumping Lemma answer is written, not built: assume L regular with p states, take s = 0ᵖ1ᵖ, then |xy| ≤ p forces y = 0ᵏ inside the zeros, so xy²z = 0^{p+k}1ᵖ ∉ L. Finish with “therefore no DFA recognises L”, and say why the same argument fails on a regular language such as 0*1* (there the loop may sit in the middle).',
            ],
          },
        ],
      },
      {
        id: 't9-q2',
        number: 2,
        title: 'Compute degrees of vertices of a given graph.',
        kind: 'practical',
        estimatedPages: 1.7,
        summary:
          'Step-by-step directed degree table (d⁻, d⁺, total d, balanced vertices, and self-loop rule) on 6-vertex digraph H (Figure 9.2), checking ∑d⁻ = ∑d⁺ = |E| = 10, plus a quick vertex-count problem.',
        labLink: 'graphProps',
        sections: [
          {
            type: 'diagram',
            diagramId: 't9-mixed-degrees',
          },
          {
            type: 'solution',
            title: 'Worked Problem 1 — Complete Directed Degree Computation on Figure 9.2',
            problem:
              'Given the 6-vertex digraph H = (V, E) in Figure 9.2 with arcs E = {(u₁,u₂), (u₁,u₃), (u₂,u₃), (u₂,u₄), (u₃,u₄), (u₃,u₅), (u₅,u₄), (u₄,u₆), (u₆,u₅), (u₆,u₆)}: (a) Find d⁻(u_i), d⁺(u_i), and total degree d(u_i) for every vertex. (b) Check the Degree-Sum Rule. (c) List all sources, sinks, and balanced vertices.',
            steps: [
              {
                label: 'Step 1 — Count total arcs (including self-loop at u₆)',
                detail: '9 regular arcs + 1 self-loop (u₆, u₆) ⇒ |E| = 10.',
              },
              {
                label: 'Step 2 — Count incoming and outgoing arcs for each vertex',
                detail:
                  'u₁: d⁻=0, d⁺=2 (to u₂, u₃) → Source. u₂: d⁻=1 (from u₁), d⁺=2 (to u₃, u₄). u₃: d⁻=2 (from u₁, u₂), d⁺=2 (to u₄, u₅) → Balanced. u₄: d⁻=3 (from u₂, u₃, u₅), d⁺=1 (to u₆). u₅: d⁻=2 (from u₃, u₆), d⁺=1 (to u₄). u₆: d⁻=2 (from u₄ + loop), d⁺=2 (to u₅ + loop) → Balanced.',
              },
              {
                label: 'Step 3 — Check both sums',
                detail:
                  '∑d⁻ = 0 + 1 + 2 + 3 + 2 + 2 = 10 = |E| ✓. ∑d⁺ = 2 + 2 + 2 + 1 + 1 + 2 = 10 = |E| ✓. ∑d(v) = 2 + 3 + 4 + 4 + 3 + 4 = 20 = 2|E| ✓.',
              },
            ],
            finalAnswer:
              'Sums match |E| = 10; u₁ is the only source; there are NO sinks (u₆ exits to u₅ and loops to itself); u₃ and u₆ are balanced (d⁻ = d⁺).',
          },
          {
            type: 'table',
            caption: 'Directed Degree Table for Digraph H (Figure 9.2)',
            highlightLastRow: true,
            headers: ['Vertex', 'Incoming Arcs', 'd⁻', 'Outgoing Arcs', 'd⁺', 'Total d', 'Status'],
            rows: [
              ['u₁', '∅', '0', '(u₁,u₂), (u₁,u₃)', '2', '2', 'Source'],
              ['u₂', '(u₁,u₂)', '1', '(u₂,u₃), (u₂,u₄)', '2', '3', 'More out (+1)'],
              ['u₃', '(u₁,u₃), (u₂,u₃)', '2', '(u₃,u₄), (u₃,u₅)', '2', '4', 'Balanced'],
              ['u₄', '(u₂,u₄), (u₃,u₄), (u₅,u₄)', '3', '(u₄,u₆)', '1', '4', 'More in (−2)'],
              ['u₅', '(u₃,u₅), (u₆,u₅)', '2', '(u₅,u₄)', '1', '3', 'More in (−1)'],
              ['u₆', '(u₄,u₆), (u₆,u₆)*', '2', '(u₆,u₅), (u₆,u₆)*', '2', '4', 'Balanced (Self-Loop)'],
              ['Sum', '10 arcs total', '10', '10 arcs total', '10', '20 = 2|E|', 'Verified ✓'],
            ],
          },
          {
            type: 'solution',
            title: 'Worked Problem 2 — Finding the Number of Vertices from Degrees',
            problem:
              'An undirected simple graph G has 21 edges, 3 vertices of degree 4, and all other vertices have degree 3. How many vertices does G have?',
            steps: [
              { label: 'Step 1 — Set up the equation', detail: 'Let k be the number of degree-3 vertices. Total vertices n = 3 + k.' },
              { label: 'Step 2 — Apply ∑d(v) = 2|E|', detail: '3(4) + k(3) = 2(21) ⇒ 12 + 3k = 42 ⇒ 3k = 30 ⇒ k = 10.', math: 'n = 3 + 10 = 13 vertices' },
            ],
            finalAnswer: 'G has 13 vertices in total (3 of degree 4 and 10 of degree 3).',
          },
          {
            type: 'solution',
            title: 'Worked Problem 3 — k-Regular Graph Feasibility (k · n = 2|E|)',
            problem:
              '(a) Can a 3-regular simple graph have 7 vertices? (b) How many edges does a 3-regular graph on 8 vertices (such as the cube Q₃) have?',
            steps: [
              { label: 'Part (a) — Apply Handshaking Lemma to k = 3, n = 7', detail: '∑ d(v) = 3 × 7 = 21 = 2|E|. Since 21 is odd, |E| = 10.5 is NOT an integer — impossible!' },
              { label: 'Part (b) — Apply Handshaking Lemma to k = 3, n = 8', detail: '∑ d(v) = 3 × 8 = 24 = 2|E| ⇒ |E| = 12 edges (matched exactly by cube Q₃).' },
            ],
            finalAnswer: '(a) Impossible whenever both k and n are odd; (b) 12 edges.',
          },
          {
            type: 'solution',
            title: 'Worked Problem 4 — Undirected Degrees with a Self-Loop and a Leaf',
            problem:
              'For G with V = {a, b, c, d, e} and E = {{a,b}, {b,c}, {c,a}, {c,d}, (e,e)}: compute every degree, classify the special vertices, write the degree sequence, and check both corollaries of the Handshaking Lemma.',
            steps: [
              {
                label: 'Step 1 — Count incidences, loop counted TWICE',
                detail:
                  'a: {a,b}, {c,a} ⇒ 2. b: {a,b}, {b,c} ⇒ 2. c: {b,c}, {c,a}, {c,d} ⇒ 3. d: {c,d} ⇒ 1. e: the loop (e,e) touches e twice ⇒ 2.',
              },
              {
                label: 'Step 2 — Check ∑d(v) = 2|E|',
                detail: '2 + 2 + 3 + 1 + 2 = 10 = 2 × 5 ✓ (five edges, one of them a loop).',
                math: 'δ(G) = 1 (leaf d), Δ(G) = 3 (vertex c)',
              },
              {
                label: 'Step 3 — Count the ODD-degree vertices',
                detail:
                  'Odd set = {c (3), d (1)} — exactly 2 vertices, an EVEN count ✓. This is the parity corollary, and it is what forces an Euler trail (Ticket 3) to have either 0 or 2 odd vertices, never 1 or 3.',
              },
              {
                label: 'Step 4 — Classify',
                detail:
                  'd is a pendant/leaf vertex (d = 1). There is NO isolated vertex here — e is looped, so d(e) = 2, not 0. c is the only internal branching vertex (d ≥ 3).',
              },
            ],
            finalAnswer:
              'd(c)=3, d(a)=d(b)=d(e)=2, d(d)=1 ⇒ degree sequence (3, 2, 2, 2, 1); |E| = 5, ∑d = 10 ✓, odd vertices = 2 ✓.',
          },
          {
            type: 'solution',
            title: 'Worked Problem 5 — Is the Sequence Graphical? (Havel–Hakimi)',
            problem:
              'Decide whether (5, 5, 4, 4, 3, 3, 2, 2) and (4, 4, 4, 4, 2) are degree sequences of simple graphs.',
            steps: [
              {
                label: 'Step 1 — Cheap necessary tests first',
                detail:
                  'Both sums are even (28 and 14) and max degree ≤ n − 1, so neither can be rejected by Handshaking alone — run the reduction.',
              },
              {
                label: 'Step 2 — Reduce (5,5,4,4,3,3,2,2) row by row',
                detail:
                  'Delete the leading 5 and subtract 1 from the next 5 entries, re-sorting descending each time. The chain ends in all zeros, so the sequence IS graphical, with |E| = 28/2 = 14 edges on 8 vertices.',
                math: '(5,5,4,4,3,3,2,2) → (4,3,3,2,2,2,2) → (2,2,2,2,1,1) → (2,1,1,1,1) → (1,1,0,0) → (0,0,0)',
              },
              {
                label: 'Step 3 — Reduce (4,4,4,4,2) and watch it fail',
                detail:
                  'The first reduction lands exactly on (3,3,3,1); that one reduces to (2,2,0), and taking 2 more neighbors from (2,2,0) drives a degree negative. A negative degree is a proof that NO simple graph realises the sequence.',
                math: '(4,4,4,4,2) → (3,3,3,1) → (2,2,0) → (1,−1) ✗',
              },
            ],
            finalAnswer:
              '(5,5,4,4,3,3,2,2) is graphical (8 vertices, 14 edges); (4,4,4,4,2) is NOT — the reduction reaches a negative degree at Step 3. Reproduce both traces in the Graph Metrics, Digraphs, Plane Maps & Hamilton Walks lab.',
          },
          {
            type: 'callout',
            label: 'Common Pitfall',
            items: [
              'A self-loop adds 2 to the degree, not 1 — and in a digraph it adds 1 to d⁻ AND 1 to d⁺, which is why a looped vertex can be balanced.',
              'Do not confuse the two sums: ∑d(v) = 2|E| for undirected graphs, but ∑d⁻ = ∑d⁺ = |E| for digraphs. Forgetting the factor 2 breaks every follow-up count.',
              'An even degree sum is necessary but NOT sufficient: (4,4,4,4,2) sums to 14 = 2·7 and is still impossible. Only the Havel–Hakimi reduction decides.',
              'd⁻ and d⁺ exist only for digraphs. On an undirected graph there is no in/out split, so a label like d⁺(v) has no meaning — the course writes plain d(v).',
              'A looped vertex is not isolated: d(e) = 2 with a single loop. Isolated means d = 0 and no loop at all.',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Split the count into two columns before you total anything: for every vertex list the arcs that ARRIVE and the arcs that DEPART, then read d⁻, d⁺ and d = d⁻ + d⁺ off those lists. The table is the answer here — six rows plus the Σ row where ∑d⁻ = ∑d⁺ = |E| = 10 and ∑d(v) = 20 = 2|E|. Labs → “Graph Metrics Lab” → the Digraphs tab builds exactly this table: the Σ row reads “✓ ∑d⁻ = ∑d⁺ = 10 = |E| — the handshaking count for digraphs closes” once the ten arcs are on the plate, and each corner carries its own (d⁻, d⁺) pair under it.',
              'Classify from the columns, not from the drawing: d⁻ = 0 is a source, d⁺ = 0 is a sink, d⁻ = d⁺ is balanced, and the tab tags each corner source / sink / balanced / uneven / idle for you. Figure 9.2 has exactly one source (u₁) and NO sink, because u₆ still exits to u₅ — “there are no sinks” is a real answer, not a missed count.',
              'A self-loop is two incidences and the same decision in both directions: +1 to d⁻ AND +1 to d⁺, which is why u₆ reads (2, 2) and stays balanced. The Self-loop tool on that tab says it in the status line — “it contributes +1 to d⁻ AND +1 to d⁺, so its total degree grows by 2” — and the incidence matrix prints an all-zero column for that arc, since −1 and +1 land in the same row. A corner with d = 0 (idle, no loop) is the opposite case; do not merge the two.',
              'Use the matrix as the audit: rows are d⁺ and columns are d⁻, so row u₃ answers “where can I get to from u₃?” and column u₃ answers “who can arrive here?”. Then tap “Flip every arrow” to rebuild the converse — the two columns swap and the source becomes the sink while the components and the corners on a cycle stay put. If your own table does not flip that way, one count came off the wrong end of an arc.',
              'For the counting parts, write the identity before the arithmetic: 3·4 + 3k = 2·21 gives k = 10 and n = 13; k·n must be even and realisable, so 3-regular on 7 corners is impossible while Q₃ has 24 / 2 = 12 edges. Reproduce the reduction on the “Havel–Hakimi Degree Tester” tab — paste (4,4,4,4,2) and the verdict is “NOT graphical — Havel–Hakimi produced a negative degree at Step 3.” with the trace (4,4,4,4,2) → (3,3,3,1) → (2,2,0) → (1,−1); paste (5,5,4,4,3,3,2,2) for the 5-step chain ending “GRAPHICAL — Reduces cleanly to all zeros in 5 steps (realizable as a simple 8-vertex, 14-edge graph)”. The Odd Sum chip is the parity case in one tap: “sum of degrees ∑ d(v) = 21 is ODD, violating the Handshaking Lemma”.',
            ],
          },
        ],
      },
      {
        id: 't9-q3',
        number: 3,
        title: 'Boolean functions.',
        kind: 'theory',
        estimatedPages: 1.7,
        summary:
          'Functional completeness and Emil Post’s Theorem (1941): exact definitions of the 5 maximal Post closed classes (T₀, T₁, S, M, L), Post criterion proof sketch, worked Post-table completeness verification for {→, 0} and {⊕, ∧, 1}, and incompleteness example.',
        labLink: 'boolean',
        sections: [
          {
            type: 'definition',
            title: 'Functional Completeness & Post’s Five Pre-Complete Classes',
            body: 'A set of Boolean functions F is functionally complete (a universal basis) if EVERY n-variable Boolean function can be realized by finite composition (superposition) of functions from F. Emil Post (1941) proved there are exactly FIVE maximal closed proper classes:',
            bullets: [
              'T₀ (Zero-Preserving): f(0, 0, …, 0) = 0. Examples: ∧, ∨, ⊕, 0.',
              'T₁ (One-Preserving): f(1, 1, …, 1) = 1. Examples: ∧, ∨, →, ↔, 1.',
              'S (Self-Dual): f(¬x₁, …, ¬x_n) = ¬f(x₁, …, x_n) (truth vector’s second half is the bitwise negation of its reversed first half). Examples: ¬x, x, Maj(x,y,z).',
              'M (Monotone): x̃ ≤ ỹ (componentwise) ⇒ f(x̃) ≤ f(ỹ) (never drops from 1 to 0 when flipping a 0 input to 1). Examples: 0, 1, ∧, ∨.',
              'L (Linear / Affine): Zhegalkin polynomial has degree ≤ 1, i.e., f = c₀ ⊕ c₁x₁ ⊕ … ⊕ c_nx_n (no AND products like xy). Examples: 0, 1, ¬, ⊕, ↔.',
            ],
          },
          {
            type: 'theorem',
            title: 'Post’s Functional Completeness Criterion (1941)',
            statement:
              'A system of Boolean functions F is functionally complete IF AND ONLY IF F is NOT wholly contained in ANY of the five Post classes T₀, T₁, S, M, L (i.e., for each class C ∈ {T₀, T₁, S, M, L}, there exists at least one function f ∈ F with f ∉ C).',
            proof: [
              'Necessity (⇒): Each of T₀, T₁, S, M, L is closed under composition and strictly smaller than the set of all Boolean functions. Therefore, if F ⊆ C for any single class C, every formula built from F remains trapped inside C and can never represent functions outside C.',
              'Sufficiency (⇐): Suppose F escapes all five classes (contains f₀∉T₀, f₁∉T₁, f_S∉S, f_M∉M, f_L∉L). Substituting constants/identifying variables in f₀ and f₁ constructs constants 0 and 1 (or negation ¬). From f_M∉M one derives ¬x; from f_L∉L (which contains a nonlinear product term in its Zhegalkin polynomial) combined with 0, 1, ¬ one extracts x ∧ y. Since {¬, ∧} is complete by De Morgan + Shannon expansion, F is complete! Q.E.D.',
            ],
          },
          {
            type: 'table',
            caption: 'Post Class Membership Table for Standard Connectives ("+" = belongs to class, "−" = escapes class)',
            headers: ['Function', 'T₀ (f(0)=0)', 'T₁ (f(1)=1)', 'S (Self-Dual)', 'M (Monotone)', 'L (Linear)'],
            rows: [
              ['Constant 0', '+', '−', '−', '+', '+'],
              ['Constant 1', '−', '+', '−', '+', '+'],
              ['NOT (¬x)', '−', '−', '+', '−', '+'],
              ['AND (x ∧ y)', '+', '+', '−', '+', '−'],
              ['OR (x ∨ y)', '+', '+', '−', '+', '−'],
              ['XOR (x ⊕ y)', '+', '−', '−', '−', '+'],
              ['Implication (x → y)', '−', '+', '−', '−', '−'],
              ['NAND (x ↑ y)', '−', '−', '−', '−', '−'],
              ['NOR (x ↓ y)', '−', '−', '−', '−', '−'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Post Completeness Audit: {→, 0} vs. {⊕, 1, ¬}',
            setup:
              'Test functional completeness of Basis A = {x → y, 0} and Basis B = {x ⊕ y, 1, ¬x} using the Post table above.',
            steps: [
              'Basis A = {→, 0}: Escapes T₀ (→∉T₀), escapes T₁ (0∉T₁), escapes S (both ∉S), escapes M (→∉M), escapes L (→∉L). Every column has a "−" ⇒ COMPLETE! (Indeed ¬x = x→0, x∨y = (x→0)→y.)',
              'Basis B = {⊕, 1, ¬}: Check column L — ALL three functions belong to L (+, +, +)! Thus Basis B is trapped inside Linear functions and can NEVER express x ∧ y ⇒ INCOMPLETE.',
            ],
            conclusion:
              'Notice NAND and NOR each have "−" in ALL FIVE columns — proving why either single gate forms a 1-element universal basis!',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Proving the Zhegalkin Basis {x ⊕ y, x ∧ y, 1} Is Complete',
            setup:
              'Verify via Post’s Theorem why every Boolean function has a Zhegalkin Polynomial (ANF) over {⊕, ∧, 1}.',
            steps: [
              'Escapes T₀: constant 1 has f(0) = 1 ≠ 0 ⇒ 1 ∉ T₀.',
              'Escapes T₁: x ⊕ y has 1 ⊕ 1 = 0 ≠ 1 ⇒ ⊕ ∉ T₁.',
              'Escapes S: x ∧ y has (0∧0)=0 and (1∧1)=1 (not opposite!) ⇒ ∧ ∉ S (in fact none of the three is self-dual).',
              'Escapes M: x ⊕ y drops from 1 at (0,1) to 0 at (1,1) ⇒ ⊕ ∉ M.',
              'Escapes L: x ∧ y is quadratic (degree 2) ⇒ ∧ ∉ L.',
            ],
            conclusion:
              'All five Post classes are escaped ⇒ {⊕, ∧, 1} is functionally complete! Test any custom basis live in the Boolean ANF & Post Lab.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Post’s criterion is a column test, not a feeling: lay the five classes out as columns T₀, T₁, S, M, L, put your functions in the rows, and demand at least one “−” in every column. A column that is all “+” means the whole basis is trapped inside a closed class, so the answer is INCOMPLETE with that class named — and a “−” only ever serves the column it sits in, which is how a four-function basis still dies on one.',
              'Rehearse it rather than redrawing the table: Labs → “Boolean / Post Lab” ends with the “Post Completeness Basis Checker (Ticket 9 Q3)”. Tap a function chip and the verdict line is the sentence to copy — “COMPLETE BASIS — Escapes all five Post classes (T₀, T₁, S, M, L), so {0, x → y} can build every Boolean function.” for {→, 0}, and “INCOMPLETE — Wholly trapped inside Post class L.” for {⊕, 1, ¬}. The four chips above it are the four systems this ticket discusses — {→, 0}, {⊕, ∧, 1}, {⊕, 1, ¬} and {↑} — so the trap class is read off the screen instead of inferred from memory.',
              'Expect more than one trap and name all of them: {∧, ∨} is caught three times over (“INCOMPLETE — Wholly trapped inside Post classes T₀, T₁, M”), while {→} alone is trapped only in T₁ — one constant is exactly what it was missing, which is why {→, 0} works and {→} does not. NAND and NOR each carry “−” in all five columns; that single row is the whole proof that one gate can be a universal basis, and it is the fastest line to open the answer with.',
              'Each column has a one-line test you can run on a function you invent, and the lab applies all five to the current truth vector: T₀ is α[0] = 0, T₁ is α[7] = 1, S is “dual equals itself”, M is no output dropping from 1 to 0 when an input 0 becomes 1, and L is the ANF degree. Load “Majority Maj(x,y,z)” and the vector (00010111) equals its own dual with T₀ +, T₁ +, S +, M +, L −; load “Linear Parity x ⊕ y ⊕ z” and (01101001) is also self-dual but reads M − and L +. Self-duality alone separates nothing — the M and L columns are what split those two examples.',
              'Anchor the L escape in the Zhegalkin card, because that is a witness an examiner can check: parity prints z ⊕ y ⊕ x at Degree 1, so it is in L, while Maj prints yz ⊕ xz ⊕ xy at Degree 2 — a quadratic term is precisely the proof that f ∉ L, which is the step that makes {⊕, ∧, 1} complete. Then close with the two constructions the sufficiency sketch promises: ¬x derived from a function outside M, and x ∧ y extracted from the nonlinear function outside L once 0, 1 and ¬ are available. Tap “+ Current f(x,y,z)” to drop the function you edited into the basis and watch the verdict rebuild.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 10,
    code: 'Ticket 10',
    shortTitle: 'FSMs with Output (Mealy/Moore), Simple TM & Graph Representations',
    domainTags: ['Mealy & Moore', 'Turing Design', 'Graph Data Structures'],
    questions: [
      {
        id: 't10-q1',
        number: 1,
        title: 'Finite-State Machines with Output.',
        kind: 'theory',
        estimatedPages: 1.8,
        summary:
          'Formal comparison of Mealy (g: S×I→O) and Moore (g: S→O) transducers, exact equivalence theorem & state-splitting conversion algorithm, worked "01" edge-detector conversion (Figure 10.1), and Serial Binary Adder Mealy machine.',
        labLink: 'dfa',
        sections: [
          {
            type: 'definition',
            title: 'Mealy Machines vs. Moore Machines',
            body: 'Finite-State Machines with Output (Finite Transducers) transform an input stream x₁x₂…x_n ∈ I* into an output stream over O*. Two canonical models exist:',
            formula: 'Mealy:  g : S × I → O  ⇒  |out(w)| = n        Moore:  g : S → O  ⇒  |out(w)| = n + 1',
            bullets: [
              'Mealy Machine (1955): M = (S, I, O, f, g, s₀) with output on TRANSITIONS g : S × I → O. An input of length n yields an output string of length n.',
              'Moore Machine (1956): M = (S, I, O, f, g, s₀) with output attached to STATES g : S → O. Starting in s₀ already emits g(s₀), so an input of length n yields an output string of length n + 1.',
              'Equivalence Theorem: Every Moore machine has an equivalent Mealy machine with the SAME number of states |S| (simply set g_Mealy(s, a) = g_Moore(f(s, a))). Conversely, every Mealy machine has an equivalent Moore machine (up to the initial symbol g(s₀)) with at most |S| · |O| states, constructed by splitting each state s into copies (s, y) for each distinct output y entering s.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't10-mealy-moore',
          },
          {
            type: 'table',
            caption: 'Head-to-Head Engineering Comparison: Mealy vs. Moore Transducers',
            headers: ['Property', 'Mealy Machine', 'Moore Machine'],
            rows: [
              ['Output function signature', 'g(state, input) — on arcs', 'g(state) — inside state nodes'],
              ['Output string length (for |w|=n)', 'n symbols', 'n + 1 symbols (includes initial g(s₀))'],
              ['State count', 'Minimal (often fewer states)', 'Equal or larger (up to |S|·|O|)'],
              ['Hardware response latency', 'Immediate (same clock cycle)', 'Delayed by 1 clock cycle (registered)'],
              ['Glitch immunity in circuits', 'Vulnerable to input noise spikes', 'Glitch-free (synchronous with flip-flops)'],
            ],
          },
          {
            type: 'theorem',
            title: 'Mealy ⇄ Moore Equivalence Theorem',
            statement:
              'Every Moore machine has an equivalent Mealy machine on the SAME state set |S| (set g_Mealy(s, a) = g_Moore(f(s, a))), and every Mealy machine has an equivalent Moore machine on at most |S| · |O| states whose output stream is the Mealy stream with g(s₀) glued in front.',
            proof: [
              'Moore → Mealy: let each arrow print the symbol of the state it arrives at, i.e. g_Mealy(s, a) = g_Moore(f(s, a)). No state is created, so |S| is unchanged, and the Mealy stream is the Moore stream with its leading g_Moore(s₀) removed.',
              'Mealy → Moore: for every state s and every distinct output y written on an arrow ENTERING s, create a copy (s, y) whose Moore output is y. The copies of s are bounded by |O|, hence the |S| · |O| bound.',
              'Copy the outgoing transitions of s onto each of its copies, then re-point each incoming arrow at the copy carrying the symbol that arrow used to write. The start state is the copy of s₀ matching the initial output — which is where the extra leading symbol, and so the n + 1 length, comes from.',
              'A state entered with only one distinct output does not split: in the course “01” edge detector s₁ is entered only with 0, so only s₀ splits and the 2-state Mealy machine becomes a 3-state Moore machine ({s_{0,0}/0, s₁/0, s_{0,1}/1}), not a 4-state one.',
              'On w = 01101 the lecture prints Mealy 01001 against Moore 001001 — the same five symbols plus the symbol the machine writes before it has read anything. State that as the theorem rather than treating the extra digit as an error.',
              'The conversion is mechanical, so the Moore machine it produces is correct but not necessarily minimal; the marks are in naming the states that do not split.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example — Serial Binary Adder Mealy Machine (LSB-First)',
            setup:
              'Design a 2-state Mealy machine adding two arbitrary-length binary numbers fed least-significant-bit first as pairs (a_i, b_i) ∈ {00, 01, 10, 11}.',
            steps: [
              'States encode the single bit of Carry memory: S = {C₀ (Carry=0, start), C₁ (Carry=1)}.',
              'In state C₀: (0,0)→(C₀, out 0); (0,1)→(C₀, out 1); (1,0)→(C₀, out 1); (1,1)→(C₁, out 0).',
              'In state C₁: (0,0)→(C₀, out 1); (0,1)→(C₁, out 0); (1,0)→(C₁, out 0); (1,1)→(C₁, out 1).',
              'Trace 5 (101) + 3 (011) fed LSB-first as (1,1), (0,1), (1,0), (0,0): C₀ —(1,1)/0→ C₁ —(0,1)/0→ C₁ —(1,0)/0→ C₁ —(0,0)/1→ C₀. Output reversed = 1000₂ = 8₁₀ ✓!',
            ],
            conclusion:
              'Arbitrary-precision binary addition needs only 2 states (1 flip-flop of carry memory) in a Mealy machine.',
          },
          {
            type: 'diagram',
            diagramId: 'sup-binary-adder',
          },
          {
            type: 'prose',
            heading: 'Additional Course Supplement Transducers (Unit-Delay & 30-Cent Vending Machine)',
            paragraphs: [
              'Unit-Delay Machine (3 states S₀, S₁, S₂): Shifts every input bit right by one clock tick, prepending 0 (x₁x₂…x_k ↦ 0x₁x₂…x_{k−1}). S₁ remembers "previous bit was 1" and S₂ remembers "previous bit was 0"; e.g., 1101 ↦ 0110 and 1111 ↦ 0111.',
              'Serial Binary Adder Course Example (Figure S10.1): Adding 53₁₀ (110101₂) + 22₁₀ (010110₂) LSB-first with pairs (10, 01, 11, 00, 11, 10, b) traverses n→n→n→c→n→c→c→s, outputting 1101001 reversed = 1001011₂ = 75₁₀!',
              '30-Cent Juice Vending Machine (7 states s₀..s₆): Tracks cumulative cents inserted {0, 5, 10, 15, 20, 25, ≥30} over input alphabet {5¢, 10¢, 25¢, Orange, Apple}, immediately returning excess change once ≥ 30¢ is reached and dispensing OJ or AJ upon button press.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Conversion — State-Splitting from 2-State Mealy to 3-State Moore Machine',
            setup:
              'Convert the 2-state Mealy "01" detector (S = {s₀, s₁}: f(s₀,0)=s₁/0, f(s₀,1)=s₀/0, f(s₁,0)=s₁/0, f(s₁,1)=s₀/1) into an equivalent Moore machine.',
            steps: [
              'Inspect incoming outputs to each Mealy state: s₁ ONLY receives output 0 (keep as single state s₁/0). State s₀ receives BOTH output 0 (from s₀ on 1) and output 1 (from s₁ on 1) ⇒ split s₀ into two Moore states: s_{0,0} (output 0, start) and s_{0,1} (output 1)!',
              'Copy transitions of s₀ onto both copies: from s_{0,0} and s_{0,1}, input 0 → s₁/0 and input 1 → s_{0,0}.',
              'Redirect incoming arcs of s₀ according to their original Mealy output: from s₁/0, input 0 → s₁/0 and input 1 → s_{0,1} (emitting 1!).',
            ],
            conclusion:
              'Resulting 3-state Moore machine {s_{0,0}/0, s₁/0, s_{0,1}/1} produces the exact same output stream (shifted by initial g(s_{0,0})=0) without needing input-dependent combinational output logic.',
          },
          {
            type: 'table',
            caption: 'Unit-Delay Mealy Machine State Table (FSM-with-output Lecture Fig 4: X₁…X_k ↦ 0 X₁…X_{k−1})',
            headers: ['State s', 'f(s, 0)', 'f(s, 1)', 'g(s, 0)', 'g(s, 1)', 'Meaning'],
            rows: [
              ['s₀ (Start)', 's₂', 's₁', '0', '0', 'Initial state (emits leading 0)'],
              ['s₁', 's₂', 's₁', '1', '1', 'Previous input bit was 1'],
              ['s₂', 's₂', 's₁', '0', '0', 'Previous input bit was 0'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Example 2 — 30-Cent Juice Vending Machine Protocol (FSM-with-output Lecture)',
            setup:
              'In the 7-state vending machine S = {s₀(0¢), s₁(5¢), s₂(10¢), s₃(15¢), s₄(20¢), s₅(25¢), s₆(≥30¢)} over I = {5, 10, 25, O (Orange), R (Apple)} and O_out = {n (none), 5, 10, 15, 20, 25, OJ, AJ}, trace two customer transactions.',
            steps: [
              'Transaction 1 — Insert 5¢, 10¢, 25¢, then press Orange (O): s₀ —(5 / n)→ s₁ —(10 / n)→ s₃ —(25 / 10¢ change)→ s₆ —(O / OJ)→ s₀. (Total inserted 40¢ = 30¢ juice + 10¢ returned!)',
              'Transaction 2 — Insert 25¢, 25¢, then press Red/Apple (R): s₀ —(25 / n)→ s₅ —(25 / 20¢ change)→ s₆ —(R / AJ)→ s₀. (Total inserted 50¢ = 30¢ juice + 20¢ returned!)',
              'Button Pressed Too Early: Pressing O or R in any state s₀…s₅ emits "n" (nothing) and stays in the same credit state without losing coins.',
            ],
            conclusion:
              'Every state s_k stores the exact bounded credit balance (0¢ to 30¢), and immediate change-refund transitions make the machine a textbook Mealy transducer.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'The conversion is one rule applied state by state: a Mealy state becomes as many Moore states as there are DISTINCT OUTPUTS ON THE ARROWS ENTERING IT. Copy its outgoing transitions onto every copy, then re-point each incoming arrow at the copy matching the symbol it used to write. Say which states do NOT split (in the edge detector s₁ is entered only with 0, so it stays one state) — that is where the “your answer is mechanical, not minimal” marks are won.',
              'The Moore stream is the Mealy stream with one symbol glued to the front: g(s₀) first, then the Mealy output. On w = 01101 the lecture prints Mealy 01001 and Moore 001001 — the same five symbols plus the 0 the machine writes before it has read anything. State that as the theorem instead of treating the extra digit as an error.',
              'Going the other way costs nothing: for a Moore machine an arrow simply prints the symbol of the state it arrives at, so g_Mealy(s, a) = g_Moore(f(s, a)) keeps |S| unchanged. That asymmetry is the whole |S| versus |S|·|O| bound in the equivalence theorem.',
              'Labs → “DFA & Mealy FSM Lab” → Mealy FSM (With Output) ends with a Mealy → Moore bench holding the three course machines (the “01” edge detector, the three-consecutive-1s detector, the unit delay). Tap a state to see the arrows entering it and the copies that replace it, type any word, and read the two output streams under each other with the extra leading symbol highlighted; the banner re-checks each conversion on all 127 words over {0, 1} up to length 6, so you can watch the split being correct rather than trusting it.',
            ],
          },
        ],
      },
      {
        id: 't10-q2',
        number: 2,
        title: 'Define simple Turing machine.',
        kind: 'practical',
        estimatedPages: 1.8,
        summary:
          'How to define a simple Turing Machine using states S0, S1, S2…, Alphabet, Controls {L, R, N}, and Turing quintuples: (1) Even-Parity Checker, (2) Bit Flipper, and (3) Official Ticket 10 Word Copier.',
        labLink: 'tm',
        sections: [
          {
            type: 'definition',
            title: 'Defining a Simple Turing Machine',
            body:
              'A Turing Machine is a set of quintuples (state, symbol read, new state, symbol written, control ∈ {L, R, N}) written as a grid — one row per state, one column per symbol read — plus a start state and the stop states. Fix that contract before the first quintuple: the alphabet, where the head stands at step 0, and what the answer is carried by. Cost is counted in TRANSITIONS, not configuration rows, because the halt line is not a quintuple.',
            formula:
              'Even-parity decider (S1 even, S2 odd, S0 accept, S3 reject): halts in |w| + 1 transitions → 5 on 1010 · 4 on 111 · 1 on the empty word',
            bullets: [
              'Leave the blank column visible and define every pair your own trace reaches — the Turing Machine Tape lab prints an undefined pair as NO RULE (STOP).',
              'Declare the convention in the first line (accept/reject in a stop state versus a cleaned value on the tape) and let the final configuration prove it.',
            ],
          },
          {
            type: 'solution',
            title: 'Worked Design 1 — Simple Turing Machine Checking Even Number of 1s',
            problem:
              'Define a Turing Machine over Alphabet = {B, 0, 1} with start state S1 that halts in S0 (ACCEPT) if the word has an EVEN number of 1s, and in S3 (REJECT) if odd. Write the quintuple table and trace 1010 and 111.',
            steps: [
              {
                label: 'Step 1 — List states, alphabet, and controls',
                detail:
                  'States = {S1 (even so far — start), S2 (odd so far), S0 (stop: accept), S3 (stop: reject)}; Alphabet = {B, 0, 1}; Controls = {L, R, N}.',
              },
              {
                label: 'Step 2 — Write the Turing quintuples',
                detail:
                  'From S1 (even): (S1, 0, S1, 0, R), (S1, 1, S2, 1, R), (S1, B, S0, B, N). From S2 (odd): (S2, 0, S2, 0, R), (S2, 1, S1, 1, R), (S2, B, S3, B, N).',
              },
              {
                label: 'Step 3 — Protocol on 1010 (two 1s — even)',
                detail: 'S1, B [1] 0 1 0 B → S2, B 1 [0] 1 0 B → S2, B 1 0 [1] 0 B → S1, B 1 0 1 [0] B → S1, B 1 0 1 0 [B] → S0, B 1 0 1 0 [B] (STOP: ACCEPT ✓).',
              },
              {
                label: 'Step 4 — Protocol on 111 (three 1s — odd)',
                detail: 'S1, B [1] 1 1 B → S2, B 1 [1] 1 B → S1, B 1 1 [1] B → S2, B 1 1 1 [B] → S3, B 1 1 1 [B] (STOP: REJECT ✓).',
              },
            ],
            finalAnswer:
              'Checks even parity in |w| + 1 steps using 2 working states (S1, S2) and 2 stop states (S0, S3).',
          },
          {
            type: 'table',
            caption: 'Turing Quintuple Table for Even-Parity Checker (Start: S1, Accept: S0, Reject: S3)',
            headers: ['State', 'Read 0', 'Read 1', 'Read B (Blank)'],
            rows: [
              ['S1 (Start, Even)', 'S1  0  R', 'S2  1  R', 'S0  B  N'],
              ['S2 (Odd)', 'S2  0  R', 'S1  1  R', 'S3  B  N'],
              ['S0 (Stop: Accept)', '—', '—', '—'],
              ['S3 (Stop: Reject)', '—', '—', '—'],
            ],
          },
          {
            type: 'solution',
            title: 'Worked Design 2 — Bit Flipper (0 ↔ 1) Turing Machine',
            problem:
              'Define a 3-state TM (Start S1, Rewind S2, Stop S0) that flips every 0 to 1 and every 1 to 0, then moves the head back to the start of the word.',
            steps: [
              { label: 'Step 1 — Flip left to right (S1)', detail: '(S1, 0, S1, 1, R); (S1, 1, S1, 0, R); (S1, B, S2, B, L).' },
              { label: 'Step 2 — Walk back to start (S2)', detail: '(S2, 0, S2, 0, L); (S2, 1, S2, 1, L); (S2, B, S0, B, R).' },
              { label: 'Step 3 — Protocol on 101', detail: 'S1, B [1] 0 1 B → S1, B 0 [0] 1 B → S1, B 0 1 [1] B → S1, B 0 1 0 [B] → S2, B 0 1 [0] B → S2, B 0 [1] 0 B → S2, B [0] 1 0 B → S2, [B] 0 1 0 B → S0, B [0] 1 0 B (STOP ✓).' },
            ],
            finalAnswer: 'Flips 101 into 010 in 8 steps and returns the head to the first symbol.',
          },
          {
            type: 'solution',
            title: 'Official Course Exam Variant (Ticket 10) — Copying a Word (B a a B → B a a B a a B)',
            problem:
              'From the Official Exam Supplement: Define the 6-state Turing Machine (S1..S6 + stop S0) over Alphabet = {B, a} that copies a word of "a"s with one blank in between (e.g., B a a B B B B ↦ B a a B a a B).',
            steps: [
              { label: 'Quintuples (S1–S3: pick up one "a" and carry it right)', detail: 'S1: a→(S2,B,R), B→(S6,B,L). S2: a→(S2,a,R), B→(S3,B,R) [cross divider blank]. S3: a→(S3,a,R), B→(S4,a,L) [write copy "a"].' },
              { label: 'Quintuples (S4–S6: walk back and restore original "a")', detail: 'S4: a→(S4,a,L), B→(S5,B,L) [cross divider back]. S5: a→(S5,a,L), B→(S1,a,R) [restore erased "a" and move to next]. S6: a→(S6,a,L), B→(S0,B,R) [return to start & STOP].' },
              { label: 'Protocol summary on "aa"', detail: 'Runs 18 transitions (19 configuration rows, the last being the halt in S0): S1, B a̲ a B → … → S1, B a a B̲ a a → S6, B a a̲ B a a → … → S0, B a̲ a B a a (STOP). The Turing Machine Tape lab reports this as `"aa" → "aaBaa" (18 steps)`.' },
            ],
            finalAnswer: 'Copies any word aⁿ cleanly using Alphabet = {B, a}, start S1, and stop S0.',
          },
          {
            type: 'solution',
            title: 'Worked Design 3 — Turing Machine Deciding Non-Regular L = {0ⁿ1ⁿ | n ≥ 1}',
            problem:
              'Outline a 5-state TM over Alphabet = {B, 0, 1, X, Y} that decides L = {0ⁿ1ⁿ | n ≥ 1} (a language no DFA can recognize by the Pumping Lemma).',
            steps: [
              { label: 'S1 (Mark leftmost 0 → X)', detail: 'Read 0 → write X, move R to S2. If reading Y (all 0s matched) → switch to S4 to check no stray 1s remain.' },
              { label: 'S2 (Find matching leftmost 1 → Y)', detail: 'Skip 0s and Ys moving R; upon reading first 1 → write Y, move L to S3. (If hitting B before a 1 → REJECT.)' },
              { label: 'S3 (Rewind to X)', detail: 'Skip Ys and 0s moving L until hitting X → move R back into S1 for the next pair.' },
              { label: 'S4 (Verify clean finish)', detail: 'Skip remaining Ys moving R; if hitting B → STOP & ACCEPT in S0! If any 0 or 1 appears → REJECT.' },
            ],
            finalAnswer: 'On "0011": 0011 → X0Y1 → XXYY → S0 (ACCEPT). On "001": 001 → X0Y → hits B in S2 (REJECT).',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Fix the contract before the first quintuple: the alphabet, the start state, which states are stop states, where the head stands at step 0, and what the answer is carried by. Then write the program as a grid — one row per state, one column per symbol read — and leave the blank column visible, because a design dies at a pair it actually reaches but never defines.',
              'Design 1 of this ticket is a shipped program, so the trace can be copied instead of trusted: Labs → “Turing Machine Tape” → “Even Parity Decider (Even # of 1s) — Ticket 10”, then tap the sample buttons 1010 and 111. They stop after 5 and 4 transitions with “ACCEPTED — Even # of 1s (stopped in S0)” and “REJECTED — Odd # of 1s (stopped in S3)”, and the tape comes out identical to the input — this machine only moves, so the two rows of the table really are the whole design.',
              'Count transitions, not rows. The header reads “Step 5 / 5” while the table shows 6 lines because the last one is the STOP configuration rather than a quintuple. Parity costs |w| + 1, the incrementer needs 10 steps on 1011 and 8 on 111, and the copier on “Unary Word Copier (aⁿ → aⁿ B aⁿ) — Ticket 10 Exam” costs 8 for a, 18 for aa and 32 for aaa. A cost answer that says “n + 1” without saying what n counts is the mark people lose here.',
              'Copy the lab’s configuration format, since it is the format a marker can follow: S1, B [1] 0 1 0 B — state, comma, the tape with the head cell bracketed, unused blanks trimmed but one B kept on each side. Tap any trace row (or use Prev / Next / Animate) to see the exact quintuple used at that step; the Quintuple slot prints NO RULE (STOP) when no rule covers the pair, which is the failure you have to be able to spot in your own machine. Two boundary checks worth writing: an empty input on the parity program is legal and ACCEPTS in 1 step, and typing 2 is refused with “Enter up to 14 binary digits (0 and 1 only)”. An undefined (state, symbol) pair or an off-alphabet symbol is a fact to state, never to imagine.',
              'For the designs the bench does not ship — the 0ⁿ1ⁿ decider above, or your own copy machine — hold yourself to the same audit on paper: draw the state × symbol grid, mark every pair your written trace visits, and show each one has a rule; then check the tape you promise at the halt, because a decider that stops with X and Y markers still has a readable tape but no answer in the agreed form. Say which of the two conventions you are using (accept/reject in the stop state versus a cleaned value on the tape) in the first line, and the last configuration line proves it.',
            ],
          },
        ],
      },
      {
        id: 't10-q3',
        number: 3,
        title: 'Graphs representations.',
        kind: 'theory',
        estimatedPages: 1.7,
        summary:
          'Side-by-side comparison of the five ways to store a graph (Adjacency Matrix, Adjacency Lists, Incidence Matrix, Edge List, and CSR), memory and speed table, diagram, and worked example.',
        labLink: 'graphProps',
        sections: [
          {
            type: 'prose',
            heading: 'Five Ways to Store a Graph G = (V, E) (n vertices, m edges)',
            paragraphs: [
              'How you store a graph decides how much memory it uses and how fast algorithms run. Most real networks (roads, friends, links) are sparse (few edges compared to n²), while small dense networks have many edges.',
            ],
            bullets: [
              '1. Adjacency Matrix A (n × n): Entry a_ij = 1 (or edge weight) if (v_i, v_j) is an edge. Instant O(1) edge check and great for small dense graphs, but uses Θ(n²) memory.',
              '2. Adjacency Lists Adj[v]: One short list per vertex holding only its neighbors. Uses Θ(n + m) memory and checks all neighbors of v in Θ(d⁺(v)) time — best for BFS, DFS, and Dijkstra.',
              '3. Incidence Matrix B (n × m): Rows are vertices, columns are edges. Handles parallel edges cleanly and is great for circuit/flow checks, using Θ(nm) memory.',
              '4. Edge List: Simple list of all m edges (u, v, weight). Smallest Θ(m) storage; ideal for Kruskal’s MST and Bellman-Ford.',
              '5. Compressed Sparse Row (CSR): Packs all adjacency lists into two flat arrays for fast scanning on huge graphs.',
            ],
          },
          {
            type: 'definition',
            title: 'Memory Cost of the Graph Encodings (n vertices, m edges)',
            body:
              'Storage follows from how many cells an encoding writes down: an n × n matrix has n² entries whether the edges exist or not, an incidence matrix has one column per edge, an edge list has one record per edge, and adjacency lists pay for n headers plus their entries. The course names five encodings — Adjacency Matrix A, Adjacency Lists Adj, Incidence Matrix B, Edge List, and Compressed Sparse Row.',
            formula: 'A: Θ(n²)   ·   Adj: Θ(n + m)   ·   B: Θ(n · m)   ·   Edge list: Θ(m)',
            bullets: [
              'Sparse graphs are where the gap bites: wheel W₅ stores 20 ones in 36 cells, and the 10,000-vertex road network is 400 MB as a matrix against 200 KB as lists.',
              'Answering “is (u, v) an edge?” costs O(1) in A, O(d(u)) in the lists and O(m) in B or the edge list — the row of the comparison table that decides which encoding an algorithm wants.',
              'For digraphs state the incidence convention first: one column per arc, −1 at the tail and +1 at the head, so every column sums to 0 and a row sums to d⁻ − d⁺.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't10-repr',
          },
          {
            type: 'table',
            caption: 'Space & Time Complexity Comparison of Graph Representations',
            headers: ['Operation / Metric', 'Adjacency Matrix', 'Adjacency Lists', 'Incidence Matrix', 'Edge List'],
            rows: [
              ['Memory Space', 'Θ(n²)', 'Θ(n + m)', 'Θ(n · m)', 'Θ(m)'],
              ['Check edge (u, v)?', 'O(1)', 'O(d(u))', 'O(m)', 'O(m)'],
              ['List neighbors of u', 'Θ(n)', 'Θ(d(u))', 'Θ(m)', 'Θ(m)'],
              ['Insert edge', 'O(1)', 'O(1)', 'O(n) resize', 'O(1)'],
              ['Best Algorithms', 'Floyd-Warshall, A^k', 'BFS, DFS, Dijkstra', 'Flow / Circuits', 'Kruskal, Bellman-Ford'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Conversion — All 4 Representations of the Same 4-Vertex Weighted Digraph',
            setup:
              'Convert the graph in Figure 10.2 with edges (v₁,v₂,4), (v₁,v₃,2), (v₂,v₄,5), (v₃,v₂,1), (v₃,v₄,8) across representations.',
            steps: [
              'Edge List: [(v₁,v₂,4), (v₁,v₃,2), (v₂,v₄,5), (v₃,v₂,1), (v₃,v₄,8)] (5 records).',
              'Adjacency Lists: Adj[v₁]=[(v₂,4),(v₃,2)], Adj[v₂]=[(v₄,5)], Adj[v₃]=[(v₂,1),(v₄,8)], Adj[v₄]=[].',
              'Adjacency Matrix (weighted, ∞ = no edge): Row 1=[0,4,2,∞], Row 2=[∞,0,∞,5], Row 3=[∞,1,0,8], Row 4=[∞,∞,∞,0].',
              'CSR Arrays: offsets=[0, 2, 3, 5, 5], targets=[v₂, v₃, v₄, v₂, v₄], weights=[4, 2, 5, 1, 8].',
            ],
            conclusion:
              'All four encodings represent the exact same mathematical structure while optimizing completely different access patterns.',
          },
          {
            type: 'example',
            title: 'Worked Memory Sizing — Sparse Road Network (n = 10,000, Average Degree d = 4)',
            setup:
              'Calculate the exact storage required for a city road graph with n = 10,000 intersections and m = (n·d)/2 = 20,000 undirected road segments (4 bytes per integer entry).',
            steps: [
              'Adjacency Matrix (n × n): 10,000 × 10,000 = 10⁸ entries × 4 B = 400 MB (over 99.96% zeros!).',
              'Incidence Matrix (n × m): 10,000 × 20,000 = 2 × 10⁸ entries × 4 B = 800 MB.',
              'Adjacency Lists (n headers + 2m neighbor entries): (10,000 + 40,000) × 4 B = 200 KB!',
            ],
            conclusion:
              'On sparse graphs where m = O(n), Adjacency Lists / CSR use ~2,000× less RAM than an Adjacency Matrix and make BFS/Dijkstra vastly faster.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Name n, m and the encoding in the first sentence, then let the sizes follow: an adjacency matrix is n × n = n² cells whether the edges exist or not, an incidence matrix is n × m with two marks per column, an edge list is m records, and adjacency lists are n headers plus 2m entries. Four encodings of one graph — the answer is graded on being able to write all four for the same five edges, not on defining them.',
              'Measure the claim on a real graph before quoting it. In Labs → “Graph Metrics Lab”, wheel W₅ has |V| = 6 and |E| = 10, so A is 36 cells holding only 2m = 20 ones and B is a 6 × 10 grid with the same 20 marks; the 7-vertex tree preset is 49 cells for 12 ones, about a quarter filled. Then scale to the road network here: 10⁸ cells = 400 MB against 200 KB for the lists. The fill percentage is the argument, not the two big numbers.',
              'Cross-check the encodings against each other — that is how a dropped edge gets caught before the paper is handed in: the 1-positions in row v of A must be exactly the neighbours in Adj[v], the column sums of A must equal the degree sequence printed beside the tabs, and every column of B must have its two marks in the rows of its two ends. The four tabs — “Distance d(u,v) & e(v)”, “Adjacency A”, “2-Step Walks A²”, “Incidence B” — are all rebuilt from one edge list, which is the point of the last row of the comparison table.',
              'Justify “best for” instead of asserting it. A answers “is (u,v) an edge?” in O(1), and A² counts 2-step walks: the entry (u, v) of A² is the number of common neighbours of u and v, which is the same reading used for isomorphism invariants in Ticket 6 — so matrix storage is what makes walk and closure arithmetic cheap. Lists touch only the edges that exist, so BFS, DFS and Dijkstra run in Θ(n + m) there, and Kruskal or Bellman-Ford want the raw edge list because they sort or relax edges, not vertices.',
              'For the directed case, state the incidence convention before writing B: one column per arc, −1 at the tail and +1 at the head, so B is n × m rather than square, each column sums to 0, and a row sums to d⁻ − d⁺. The Digraphs tab prints all of that, including the all-zero column a self-loop produces (−1 and +1 cancel inside one row) where the undirected rule would have written a 2. Close the conversion with CSR built from your own lists — offsets are cumulative out-degrees, so Figure 10.2 gives [0, 2, 3, 5, 5] with targets and weights running parallel, and the final offset must equal m.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 11,
    code: 'Ticket 11',
    shortTitle: 'Turing Machine Architecture, Function Computation & Logic Laws',
    domainTags: ['Turing Machines', 'Computable Functions', 'Boolean Algebra'],
    questions: [
      {
        id: 't11-q1',
        number: 1,
        title: 'Turing machine. Description. Examples.',
        kind: 'theory',
        estimatedPages: 1.8,
        summary:
          'Complete anatomical description of TMs (tape, head, finite control, halting semantics), TM variants (multi-tape, nondeterministic, semi-infinite) and their polynomial-time equivalence to single-tape TMs, Universal Turing Machine (stored-program computer), and worked palindrome recognizer.',
        labLink: 'tm',
        sections: [
          {
            type: 'definition',
            title: 'Parts of a Turing Machine & the Universal Turing Machine',
            body: 'A Turing Machine has an infinite tape of cells (filled with blank B outside the input), a read/write head moving Left (L), Right (R), or Neutral (N), and states {S0, S1, S2, …} guided by Turing quintuples. Unlike a finite automaton (read-only, right-only), a TM can move both ways and rewrite cells as often as needed.',
            bullets: [
              'Three Possible Outcomes on Input w: (1) Stop & Accept (reach accept stop state S0); (2) Stop & Reject (reach reject state or no matching rule); (3) Loop Forever (never stop).',
              'Multi-Tape & Other Variants: Giving a TM 2 or more tapes (or a 2D grid) makes it faster, NOT more powerful — a single-tape TM can simulate any k-tape TM.',
              'Universal Turing Machine U: Reads the rules of ANY other Turing Machine M plus an input w from the tape, and runs M on w. This is the core idea behind modern programmable computers.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example — Palindrome Checker TM over {a, b}',
            setup:
              'How a single-tape TM checks if a word reads the same forwards and backwards (like "abba").',
            steps: [
              'Step 1: Read the leftmost letter. If it is Blank B → STOP & ACCEPT. If it is "a", erase it to B and remember "a" in state S2; if "b", erase it to B and remember "b" in state S3.',
              'Step 2: Walk right across the remaining letters until hitting Blank B, then step 1 cell Left to check the rightmost letter.',
              'Step 3: If the rightmost letter is Blank → ACCEPT (single middle letter left). If it matches the remembered letter, erase it to B, walk back left to the first letter, and repeat. Otherwise → REJECT.',
              'Trace on "abba": erase left a → match & erase right a (leaves "bb") → rewind → erase left b → match & erase right b (all blank) → ACCEPT!',
            ],
            conclusion:
              'Walking back and forth to match opposite ends is easy for a Turing Machine, even though no finite automaton can do it.',
          },
          {
            type: 'theorem',
            title: 'Multi-Tape Turing Machines Have the Same Power as 1-Tape TMs',
            statement:
              'Any problem a k-tape Turing Machine solves in T(n) steps can also be solved by a standard 1-tape Turing Machine in O(T(n)²) steps.',
            proof: [
              'Place all k tapes side by side on one long tape separated by a # marker, and put a dot on the symbol where each simulated head sits.',
              'To copy one move of the k-tape machine, scan once from left to right to see all k dotted symbols.',
              'Then scan back right to left to update each dotted cell, shift each dot left or right, and slide symbols over if one tape needs more space.',
              'Each step takes at most O(T(n)) single-tape moves, so T(n) steps take O(T(n)²) time and compute the exact same result.',
            ],
          },
          {
            type: 'table',
            caption: 'Automata Capability Comparison (From Simplest to Most Powerful)',
            headers: ['Model', 'Memory', 'Language Class', 'Classic Example'],
            rows: [
              ['DFA / NFA', 'Fixed states only', 'Regular (Type 3)', 'Ends in "01"'],
              ['Pushdown Automaton (PDA)', 'One LIFO stack', 'Context-Free (Type 2)', '{aⁿbⁿ | n ≥ 0}'],
              ['Linear Bounded Automaton', 'Tape size = O(n)', 'Context-Sensitive (Type 1)', '{aⁿbⁿcⁿ | n ≥ 1}'],
              ['Turing Machine (TM)', 'Unlimited read/write tape', 'Recursively Enumerable (Type 0)', 'Any computable function'],
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Always list the Alphabet (including blank B), Start state (e.g. S1 or S0), Stop state, Controls {L, R, N}, and the Turing quintuple table before tracing an example.',
              'Know the difference between a Decider (always stops) and a Recognizer (might loop forever on rejected words).',
              'Complexity Bridge (P vs. NP): Problems decidable by a deterministic TM in polynomial time O(nᵏ) form class P (e.g., Dijkstra Shortest Path, Eulerian Circuit, Kruskal MST). Problems whose candidate solutions can be VERIFIED in polynomial time form NP (e.g., Hamiltonian Cycle, Graph k-Coloring for k ≥ 3 — both classic NP-Complete problems!).',
            ],
          },
        ],
      },
      {
        id: 't11-q2',
        number: 2,
        title: 'Computation of functions on Turing machine.',
        kind: 'practical',
        estimatedPages: 2.0,
        summary:
          'How a Turing Machine computes functions using unary numbers, step-by-step Unary Addition f(x, y) = x + y (110111 → 11111), Unary Doubling f(x) = 2x, and the official Ticket 11 exam problem (11*111 → 1111).',
        labLink: 'tm',
        sections: [
          {
            type: 'definition',
            title: 'Computing Functions on a Turing Machine (Unary System)',
            body: 'A Turing Machine T computes a function f when starting with input x on the tape makes T stop with output y = f(x) left cleanly on the tape. If T never stops on x, then f(x) is undefined.',
            formula: 'Unary: n = 1ⁿ (or 1^{n+1} so 0 = "1");   pair (x, y) = 1ˣ 0 1ʸ  or  1^{x+1} * 1^{y+1}',
            bullets: [
              'In the unary system we only use the symbol "1". Adding two numbers is just joining two blocks of 1s together and trimming the extra separator!',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't11-tm-add',
          },
          {
            type: 'solution',
            title: 'Worked Function 1 — Unary Addition TM Computing f(x, y) = x + y',
            problem:
              'Design a Turing Machine (Start S1, Stop S0) that takes 1ˣ01ʸ (x, y ≥ 1) and stops with 1ˣ⁺ʸ on the tape. Write the quintuple table and trace f(2, 3) = 5 on input 110111.',
            steps: [
              {
                label: 'Step 1 — Simple Plan (Bridge & Trim)',
                detail:
                  'Change the middle 0 into a 1 so the two groups join into 1^{x+y+1} (one extra 1). Then walk to the very last 1, erase it to B, and walk back to the start.',
              },
              {
                label: 'Step 2 — Turing Quintuples (5 states S1..S4, S0, Figure 11.1)',
                detail:
                  'S1: (S1,1,S1,1,R), (S1,0,S2,1,R).  S2: (S2,1,S2,1,R), (S2,B,S3,B,L).  S3: (S3,1,S4,B,L).  S4: (S4,1,S4,1,L), (S4,B,S0,B,R).',
              },
              {
                label: 'Step 3 — Complete Protocol on 110111 (2 + 3 = 5)',
                detail:
                  'S1, B [1] 1 0 1 1 1 B → … → S1, B 1 1 [0] 1 1 1 B → S2, B 1 1 1 [1] 1 1 B → … → S2, B 1 1 1 1 1 1 [B] → S3, B 1 1 1 1 1 [1] B → S4, B 1 1 1 1 [1] B B → … → S4, [B] 1 1 1 1 1 B → S0, B [1] 1 1 1 1 B (STOP).',
                math: 'Input 110111 (2, 3)  ⟹  Output 11111 (5) in 14 steps ✓',
              },
            ],
            finalAnswer:
              'Stops in 2(x + y) + 4 steps leaving exactly 1ˣ⁺ʸ on the tape with the head on the first 1.',
          },
          {
            type: 'table',
            caption: 'Turing Quintuple Table for Unary Addition f(x, y) = x + y (Start: S1, Stop: S0)',
            headers: ['State', 'Read 1', 'Read 0', 'Read B (Blank)', 'Role'],
            rows: [
              ['S1 (Start)', 'S1  1  R', 'S2  1  R', '—', 'Walk across 1ˣ; change 0 → 1'],
              ['S2 (Find End)', 'S2  1  R', '—', 'S3  B  L', 'Walk across 1ʸ to blank B'],
              ['S3 (Trim)', 'S4  B  L', '—', '—', 'Erase the one extra 1 → B'],
              ['S4 (Rewind)', 'S4  1  L', '—', 'S0  B  R', 'Walk back to leftmost 1'],
              ['S0 (Stop)', '—', '—', '—', 'Done: 1ˣ⁺ʸ on tape'],
            ],
          },
          {
            type: 'solution',
            title: 'Worked Function 2 — Unary Doubling TM Computing f(x) = 2x',
            problem:
              'Explain how a TM doubles a unary number 1ˣ → 1²ˣ (for example, 111 → 111111).',
            steps: [
              { label: 'Step 1 — Mark one 1 at a time', detail: 'Find the first unmarked 1 and overwrite it with X.' },
              { label: 'Step 2 — Add a copy at the right end', detail: 'Walk right to the first blank B, write Y, then walk left to find the next unmarked 1.' },
              { label: 'Step 3 — Clean up markers', detail: 'When all 1s have been marked, turn every X and Y back into 1, walk back to the start, and stop in S0!' },
            ],
            finalAnswer: 'For x = 2: 11 → X1Y → XXYY → 1111 (4).',
          },
          {
            type: 'solution',
            title: 'Official Course Exam Variant (Ticket 11) — Unary Addition F(n, m) = n + m with "*" Separator',
            problem:
              'From the Official Exam Supplement: Represent each number n ≥ 0 by n + 1 ones (so 0 = "1", 1 = "11", 2 = "111") separated by "*". Compute F(1, 2) = 3 on input B 1 1 * 1 1 1 B using Start state S0 and Stop state S3.',
            steps: [
              { label: 'Turing Quintuples (5 rules)', detail: '(S0, 1, S1, B, R), (S1, *, S3, B, R), (S1, 1, S2, B, R), (S2, 1, S2, 1, R), (S2, *, S3, 1, N).' },
              { label: 'Why it works', detail: 'Input has (n+1) + (m+1) = n + m + 2 ones plus "*". Erasing the first two 1s and changing "*" into 1 leaves (n + m + 2) − 2 + 1 = n + m + 1 ones — the exact unary code for n + m!' },
              { label: 'Exact 3-Transition (4-Line) Protocol on 11*111 (1 + 2)', detail: 'S0, B 1̲ 1 * 1 1 1 B → S1, B B 1̲ * 1 1 1 B → S2, B B B *̲ 1 1 1 B → S3, B B B 1̲ 1 1 1 B (STOP = "1111" = 3₁₀ ✓).' },
            ],
            finalAnswer: 'Also handles n = 0 cleanly via (S1, *, S3, B, R): input 1*111 (0 + 2) erases "1*" leaving "111" = 2₁₀!',
          },
          {
            type: 'solution',
            title: 'Worked Function 3 — Proper Unary Subtraction (Monus) f(x, y) = max(0, x − y)',
            problem:
              'Explain how a Turing Machine computes proper subtraction on 1ˣ 0 1ʸ (leaving 1^{x−y} if x ≥ y, or empty tape B if x ≤ y) and trace 111011 (3 − 2 = 1).',
            steps: [
              { label: 'Loop — Cancel one 1 from the right end of 1ʸ against one 1 from the left end of 1ˣ', detail: 'Scan right to the last 1 of 1ʸ and erase it to B. Rewind left past the separator 0 to the first 1 of 1ˣ and erase it to B.' },
              { label: 'Termination', detail: 'If 1ʸ runs out first (only 0 remains on the right), erase 0 → B and STOP (the remaining 1s equal x − y). If 1ˣ runs out first, erase 0 and all remaining 1s of 1ʸ and STOP (leaving 0).' },
              { label: 'Trace on 111011 (3 − 2)', detail: '111011 → B1101B → BB10BB → erase separator 0 → BBB1BB (= 1₁₀ ✓).' },
            ],
            finalAnswer: 'Together, unary addition, doubling, and proper subtraction show how all primitive arithmetic builds from elementary Turing quintuples.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Commit to an encoding first, because the two conventions cost completely different runs for the same sum. The 1ˣ01ʸ machine must reach the far end of the block and erase one 1, so it spends 2(x + y) + 4 transitions — 8 on 101, 14 on 110111, 28 on 1111011111111. The official 1^{n+1}*1^{m+1} variant only deletes the first two marks and rewrites the star, so it never walks over the right operand: n + 2 transitions, and 11111111*11111111 costs the same 9 as 11111111*1. Quote the formula, then one measured run beside it.',
              'Both designs are shipped programs, so copy the trace rather than reconstructing it: Labs → “Turing Machine Tape” → “Unary Addition f(x,y) = x + y (1ˣ01ʸ) — Ticket 11” with the sample chip 110111 verdicts 2 + 3 = 5 (tape: 11111), and “Unary Addition (1^(n+1)*1^(m+1)) — Ticket 11 Exam” with 11*111 verdicts 1₁₀ + 2₁₀ = 3₁₀ (unary 1^{4} = "1111"). Tap a row of the trace table to freeze the configuration line you want, and remember the table has one more row than the step count — 15 lines for those 14 transitions — because the last line is the STOP configuration and not a quintuple.',
              'Do not “correct” the ticket’s state letters. The official variant starts in S0 and stops in S3, and the program loaded in the bench does exactly that: its step-0 line for 1*1 reads S0, B [1] * 1 B. Write the start/stop pair in your own first line, because a marker cannot tell S3-is-the-halt from S3-is-a-reject unless you say which.',
              'Prove the zero case; it is the reason the n + 1 code exists. Under 1^{n+1}*1^{m+1}, 0 + 0 is 1*1 and finishes on a tape holding a single 1 in 2 steps, and 0 + 2 is 1*111 → 111 — both fired by the single rule (S1, *, S3, B, R) that applies when the left block has only one 1. Now try to type 0 into the 1ˣ01ʸ program: it refuses with “Enter unary pair 1ˣ01ʸ (e.g., 110111 for 2 + 3, max 8 ones per side).”, because that encoding cannot write zero at all. One sentence contrasting those two behaviours answers the “why this encoding” part.',
              'Doubling and monus are not in the bench, so they are graded on paper — hold yourself to the two checks the runnable ones make easy. First, the audit of pairs: every (state, symbol) combination your written trace reaches must have a rule, and a configuration triple (state, tape, head) that repeats verbatim is a proof of non-termination, i.e. f(x) undefined. Second, the tape is the answer here, unlike the Ticket 10 decider whose stop state is: the doubling machine must turn every X and Y back into 1 and park the head on the first symbol before it halts, so 11 really ends as 1111 and not as XXYY.',
            ],
          },
        ],
      },
      {
        id: 't11-q3',
        number: 3,
        title: 'Logical expressions.',
        kind: 'theory',
        estimatedPages: 1.7,
        summary:
          'Syntax of well-formed formulas (WFFs), connective precedence and parse trees, complete master table of Boolean algebraic equivalence laws, the principle of duality, step-by-step algebraic simplification proof without truth tables, and systematic CNF/DNF conversion algorithm.',
        labLink: 'boolean',
        sections: [
          {
            type: 'definition',
            title: 'Well-Formed Logical Expressions (WFFs) & Algebraic Equivalence',
            body: 'A propositional logical expression (WFF) is defined inductively: (1) Every variable p, q, r and constant 0, 1 is a WFF; (2) If A and B are WFFs, then (¬A), (A ∧ B), (A ∨ B), (A → B), (A ↔ B) are WFFs. Two expressions A and B are algebraically equivalent (A ≡ B) if one transforms into the other by a finite chain of equivalence laws.',
          },
          {
            type: 'table',
            caption: 'Master Table of Propositional / Boolean Algebra Laws',
            headers: ['Law Name', 'Conjunctive Form', 'Disjunctive Form'],
            rows: [
              ['Identity', 'p ∧ 1 ≡ p', 'p ∨ 0 ≡ p'],
              ['Domination (Annihilation)', 'p ∧ 0 ≡ 0', 'p ∨ 1 ≡ 1'],
              ['Idempotence', 'p ∧ p ≡ p', 'p ∨ p ≡ p'],
              ['Complement', 'p ∧ ¬p ≡ 0', 'p ∨ ¬p ≡ 1'],
              ['Double Negation', '¬(¬p) ≡ p', '—'],
              ['Commutativity', 'p ∧ q ≡ q ∧ p', 'p ∨ q ≡ q ∨ p'],
              ['Associativity', '(p∧q)∧r ≡ p∧(q∧r)', '(p∨q)∨r ≡ p∨(q∨r)'],
              ['Distributivity', 'p∧(q∨r) ≡ (p∧q)∨(p∧r)', 'p∨(q∧r) ≡ (p∨q)∧(p∨r)'],
              ['Absorption', 'p ∧ (p ∨ q) ≡ p', 'p ∨ (p ∧ q) ≡ p'],
              ['De Morgan’s Laws', '¬(p ∧ q) ≡ ¬p ∨ ¬q', '¬(p ∨ q) ≡ ¬p ∧ ¬q'],
              ['Implication & Exportation', 'p → q ≡ ¬p ∨ q', '(p∧q)→r ≡ p→(q→r)'],
            ],
          },
          {
            type: 'solution',
            title: 'Worked Algebraic Proof — Converting a Complex Formula to Minimal CNF & DNF',
            problem:
              'Simplify E = ¬((p → q) ∧ ¬(p ∧ r)) into both minimal Disjunctive Normal Form (DNF) and Conjunctive Normal Form (CNF) purely by algebraic laws.',
            steps: [
              { label: 'Step 1 — Eliminate implication (p → q ≡ ¬p ∨ q)', detail: 'E ≡ ¬((¬p ∨ q) ∧ ¬(p ∧ r)).' },
              { label: 'Step 2 — Push outer negation inward via De Morgan + Double Negation', detail: 'E ≡ ¬(¬p ∨ q) ∨ ¬¬(p ∧ r) ≡ (p ∧ ¬q) ∨ (p ∧ r).  ← This is ALREADY minimal DNF!' },
              { label: 'Step 3 — Factor common literal p via Distributivity to obtain minimal CNF', detail: '(p ∧ ¬q) ∨ (p ∧ r) ≡ p ∧ (¬q ∨ r).  ← Minimal CNF (2 clauses)!' },
            ],
            finalAnswer: 'Minimal DNF = (p ∧ ¬q) ∨ (p ∧ r);  Minimal CNF = p ∧ (¬q ∨ r) ≡ p ∧ (q → r).',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Propositional Resolution Refutation (Basis of Modern SAT Solvers)',
            setup:
              'Using the Resolution Rule ((A ∨ p) ∧ (B ∨ ¬p) ⊨ A ∨ B), prove that the CNF clause set {(p ∨ q), (¬p ∨ r), (¬q), (¬r)} is unsatisfiable (a contradiction).',
            steps: [
              'Resolve Clause 1 (p ∨ q) with Clause 3 (¬q) eliminating q ⇒ derives unit clause (p).',
              'Resolve Clause 2 (¬p ∨ r) with Clause 4 (¬r) eliminating r ⇒ derives unit clause (¬p).',
              'Resolve (p) with (¬p) ⇒ derives the empty clause □ (Contradiction / False)!',
            ],
            conclusion:
              'Every automated theorem prover and SAT solver converts logical expressions to CNF first so Resolution can mechanically test satisfiability.',
          },
          {
            type: 'definition',
            title: 'Connective Precedence — How an Expression Is Parsed',
            body:
              'To avoid parentheses on every pair, the connectives bind in a fixed order. The formula below is the one students most often mis-parse, and the two readings really differ (they disagree at p=1,q=0,r=0 and at p=1,q=1,r=0).',
            formula: '¬ binds hardest, then ∧, then ∨, then →, then ↔  ⇒  p ∨ q ∧ r ≡ p ∨ (q ∧ r) ≠ (p ∨ q) ∧ r',
            bullets: [
              'Binding strength: ¬(A) is an atom-level operation; ∧ before ∨ before → before ↔, so A → B ∧ C means A → (B ∧ C) and A ↔ B → C means A ↔ (B → C).',
              'Repeated same-precedence connectives group left to right for ∧, ∨ and ↔ (they are associative, so it does not matter) but NOT for →, which is not associative: (p → q) → r ≢ p → (q → r).',
              'Read any expression as a parse tree: leaves are variables/constants, each internal node is one connective, the root is the LAST operation evaluated. Two expressions are equal only if their trees agree after relabelling.',
              'When in doubt, restore the parentheses. A fully parenthesized WFF has exactly one reading, so the exam answer cannot be marked wrong for grouping.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example 3 — The Principle of Duality',
            setup:
              'The DUAL A* of a valid equivalence is obtained by swapping ∧↔∨, 0↔1 and leaving the negations untouched. Every law therefore comes in pairs — prove one half, and the other half is free.',
            steps: [
              'De Morgan pair: ¬(p ∧ q) ≡ ¬p ∨ ¬q is a tautology (all 8 rows of p,q,r agree). Dualising gives ¬(p ∨ q) ≡ ¬p ∧ ¬q — verified as a tautology too, no second proof needed.',
              'Absorption pair: p ∧ (p ∨ q) ≡ p has dual p ∨ (p ∧ q) ≡ p. Check p = 0: both sides 0 ✓. p = 1: both sides 1 ✓ regardless of q.',
              'The dual of a TAUTOLOGY is a tautology, and the dual of a contradiction is a contradiction — but be careful: duality does not preserve implication, so rewrite p → q as ¬p ∨ q first, then dualise.',
            ],
            conclusion:
              'Duality halves the memorising work on this question: the 11-law master table above is really 6 independent facts plus their duals.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Ticket 11 Q3 is a theory question — the grader expects the inductive WFF definition, the precedence order, the law table, and one worked simplification. Write the definition BEFORE the example.',
              'Two acceptable proofs of equivalence: an algebraic chain (each step annotated with the law used) or a 2ⁿ-row truth table comparing final columns. The algebraic chain is shorter to write and easier to partial-mark.',
              'Always eliminate → and ↔ first (p → q ≡ ¬p ∨ q, p ↔ q ≡ (¬p ∨ q) ∧ (p ∨ ¬q)); every law in the table then applies mechanically.',
              'If asked for a normal form, say which one: DNF = OR of AND-terms, CNF = AND of OR-terms, and the minimal result may differ in size from the canonical PDNF/PCNF extracted from the truth table (Ticket 5 Q3).',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 12,
    code: 'Ticket 12',
    shortTitle: 'Metric Graph Theory & Hamilton Graphs, ∃ Logic & TM Input/Output',
    domainTags: ['Metric & Hamilton Graphs', 'Existential Logic', 'TM I/O'],
    questions: [
      {
        id: 't12-q1',
        number: 1,
        title: 'Paths in a graph. Radius, diameter and center of a graph. Hamilton graphs.',
        kind: 'theory',
        estimatedPages: 2.0,
        summary:
          'Walks, trails, paths, cycles, distance d(u,v), eccentricity e(v), radius, diameter, center (plus proof of rad ≤ diam ≤ 2·rad), Hamiltonian cycles, Dirac’s & Ore’s tests, and Euler vs. Hamilton.',
        labLink: 'spatial3d',
        sections: [
          {
            type: 'definition',
            title: 'Walks, Paths, Distance, Eccentricity, Radius, Diameter & Center',
            body: 'In a connected graph G = (V, E), a walk moves from vertex to vertex along edges; a trail repeats no edges; a simple path repeats no vertices; a cycle closes back to its start. The distance d(u, v) is the fewest edges needed to get from u to v.',
            formula:
              'e(v) = max_{u∈V} d(v, u),   rad(G) = min_{v∈V} e(v),   diam(G) = max_{v∈V} e(v),   Center(G) = {v ∈ V | e(v) = rad(G)}',
            bullets: [
              'Eccentricity e(v): Distance from v to the farthest vertex in the graph.',
              'Radius rad(G): Smallest eccentricity in the graph (best spot to place a central hub or hospital).',
              'Diameter diam(G): Largest distance between any two vertices in the graph.',
              'Periphery P(G): Vertices whose eccentricity equals the diameter.',
              'Jordan’s Rule for Trees: Every tree has a center of either 1 single vertex or 2 adjacent vertices (found by peeling off all leaves round by round).',
            ],
          },
          {
            type: 'theorem',
            title: 'Radius–Diameter Rule: rad(G) ≤ diam(G) ≤ 2 · rad(G)',
            statement:
              'In every connected graph G, the diameter is always at least the radius and at most twice the radius: rad(G) ≤ diam(G) ≤ 2 · rad(G).',
            proof: [
              'Left side: Since rad(G) is the smallest eccentricity and diam(G) is the largest, rad(G) ≤ diam(G) is immediate.',
              'Right side: Pick two farthest vertices x and y so d(x, y) = diam(G), and pick any center vertex c with e(c) = rad(G).',
              'Because c is at distance ≤ rad(G) from every vertex, d(x, c) ≤ rad(G) and d(c, y) ≤ rad(G).',
              'Going from x to c to y is a valid walk of length ≤ 2·rad(G), so the shortest path satisfies diam(G) = d(x, y) ≤ d(x, c) + d(c, y) ≤ 2·rad(G).',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't12-metric',
          },
          {
            type: 'definition',
            title: 'Hamiltonian Graphs — Dirac’s & Ore’s Tests vs. Eulerian Graphs',
            body: 'A Hamiltonian path visits every VERTEX once; a Hamiltonian cycle visits every vertex once and returns to the start. Unlike Eulerian graphs (easy to check by even degrees), there is no fast formula for all Hamiltonian graphs!',
            bullets: [
              'Dirac’s Test (Sufficient): If a simple graph has n ≥ 3 vertices and EVERY vertex has d(v) ≥ n / 2, then G is guaranteed to be Hamiltonian.',
              'Ore’s Test (Stronger): If n ≥ 3 and every pair of NON-ADJACENT vertices u, v has d(u) + d(v) ≥ n, then G is Hamiltonian.',
              'Quick Disproof Test: If removing k vertices splits G into MORE than k pieces, G CANNOT be Hamiltonian (so any graph with a cut-vertex or unbalanced bipartite K_{r,s} with r ≠ s is not Hamiltonian).',
              'Exam Cheat Sheet: Eulerian = every EDGE once (even degrees); Hamiltonian = every VERTEX once (no simple degree rule).',
            ],
          },
          {
            type: 'example',
            title: 'Worked Metric Calculation on Figure 12.1 (7-Vertex Graph)',
            setup:
              'Graph has main spine v₁–v₂–v₃–v₄–v₅ plus two branches v₃–v₆ and v₃–v₇.',
            steps: [
              'Compute eccentricities: e(v₃) = max(2,1,0,1,2,1,1) = 2. e(v₂) = d(v₂,v₅) = 3; e(v₄) = d(v₄,v₁) = 3; e(v₆) = d(v₆,v₁) = 3; e(v₇) = d(v₇,v₁) = 3. e(v₁) = d(v₁,v₅) = 4; e(v₅) = 4.',
              'Extract invariants: rad(G) = 2, diam(G) = 4 (achieving the sharp upper bound 2·rad(G)!), Center(G) = {v₃}, Periphery(G) = {v₁, v₅}.',
            ],
            conclusion:
              'Placing a server at v₃ minimizes maximum hop latency to 2 hops across the entire network.',
          },
          {
            type: 'diagram',
            diagramId: 'sup-center-9node',
          },
          {
            type: 'prose',
            heading: 'Course Supplement Highlight — 3-Vertex Center & Hamilton’s Icosian Puzzle',
            paragraphs: [
              'Unlike trees (whose center has at most 2 adjacent vertices by Jordan’s Theorem), general graphs with cycles can have centers of arbitrary size. In the professor’s 9-vertex graph {A..I} (Figure S12.1), e(C)=e(E)=e(F)=3 while e(A)=e(D)=e(G)=e(H)=4 and e(B)=e(I)=5, proving rad(G)=3, diam(G)=5, and a 3-vertex Center = {C, E, F}.',
              'Historical Note: Sir William Rowan Hamilton invented the Icosian Game (1857) on the 20-vertex dodecahedron graph, challenging players to visit 20 world cities once each and return home — giving Hamiltonian cycles their name.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Why Dirac’s & Ore’s Tests Are Sufficient, NOT Necessary',
            setup:
              'Test Dirac’s condition (∀v, d(v) ≥ n/2) and Ore’s condition (∀ non-adjacent u,v: d(u)+d(v) ≥ n) on (a) K₄, (b) Cycle C₅, and (c) 3-Cube Q₃.',
            steps: [
              'K₄ (n = 4): Every vertex has d(v) = 3 ≥ 4/2 = 2 ⇒ Dirac PASSES ⇒ guaranteed Hamiltonian.',
              'C₅ (n = 5): Every vertex has d(v) = 2 < 5/2 = 2.5, and non-adjacent pairs sum to 2 + 2 = 4 < 5 ⇒ BOTH Dirac and Ore FAIL, yet C₅ itself IS a 5-vertex Hamiltonian cycle!',
              'Cube Q₃ (n = 8): Every vertex has d(v) = 3 < 8/2 = 4, and non-adjacent pairs sum to 3 + 3 = 6 < 8 ⇒ BOTH Dirac and Ore FAIL, yet Q₃ IS Hamiltonian via A–B–C–c–b–a–d–D–A (Figure 12.1 and the 3D Polyhedra & Graphs lab)!',
            ],
            conclusion:
              'Never conclude a graph is non-Hamiltonian just because Dirac’s or Ore’s test fails! To disprove Hamiltonicity, use cut-vertices, degree-1 leaves, or unbalanced bipartition (r ≠ s).',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Run both tests out loud, then state which way they point: Dirac (every d(v) ≥ n / 2) and Ore (every non-adjacent pair sums to at least n) are SUFFICIENT conditions only — a failed test proves nothing.',
              'To DISPROVE Hamiltonicity, cite structure instead: a cut vertex, a vertex with d(v) = 1, or k removed vertices leaving more than k components (which is why K_{r,s} with r ≠ s has no Hamiltonian cycle).',
              'Labs → “Graph Metrics, Digraphs, Plane Maps & Hamilton Walks” → Hamilton Walk & Dirac–Ore: the 20-vertex dodecahedron fails both tests yet carries a cycle you can click round, while the Petersen graph fails both tests AND has no cycle — the bench shows its exhaustive search of 190 partial walks, which is the proof.',
              'The bench grades your clicked sequence and names the first illegal or repeated vertex, and “Trace a witness cycle” reveals a verified cycle whenever one exists, so you can study the shape of a working route.',
              'For Q₃ the expected answer is short: 8 vertices, 3-regular, n / 2 = 4 so Dirac fails, non-adjacent pairs sum to 6 so Ore fails, yet A–B–C–c–b–a–d–D–A is a Hamiltonian cycle (Figure 12.1). Write the cycle, not just the tests.',
            ],
          },
        ],
      },
      {
        id: 't12-q2',
        number: 2,
        title: 'Using predicates and existential quantifier.',
        kind: 'practical',
        estimatedPages: 1.7,
        summary:
          'Constructive vs. non-constructive existence proofs, domain sensitivity of ∃x P(x), formalizing "at least one", "at least two", "exactly one (∃!)", and step-by-step worked formalization + truth verification + negation problems.',
        labLink: 'boolean',
        sections: [
          {
            type: 'definition',
            title: 'Existential Quantifier Proof Rules & Cardinality Patterns',
            body: 'To PROVE ∃x P(x) over domain D, exhibit a single concrete witness a ∈ D and verify P(a) = True (Existential Generalization). To DISPROVE ∃x P(x), you MUST prove ∀x ¬P(x) — showing that NO element of D can satisfy P(x).',
            bullets: [
              'At least one: ∃x P(x).',
              'At least two distinct: ∃x ∃y (x ≠ y ∧ P(x) ∧ P(y)).',
              'At most one: ∀x ∀y ((P(x) ∧ P(y)) → x = y).',
              'Exactly one (Uniqueness ∃!x P(x)): ∃x (P(x) ∧ ∀y (P(y) → y = x)).',
            ],
          },
          {
            type: 'solution',
            title: 'Worked Practical Problem 1 — Evaluating & Translating Existential Formulas Across Domains',
            problem:
              'Evaluate the truth value of three existential statements over domains D₁ = ℕ = {1, 2, 3, …}, D₂ = ℤ, and D₃ = ℝ, supplying an explicit witness (if True) or universal refutation (if False): (a) ∃x (x² = 2); (b) ∃x (x + 5 = 2); (c) ∃x ∀y (x · y = y).',
            steps: [
              {
                label: 'Formula (a): ∃x (x² = 2)',
                detail:
                  'Over ℕ and ℤ: FALSE, because 0² = 0, (±1)² = 1 < 2 < 4 = (±2)², and integer squares grow strictly for |x| ≥ 1 (so ∀x∈ℤ, x² ≠ 2). Over ℝ: TRUE, with explicit witness x = √2 ∈ ℝ.',
              },
              {
                label: 'Formula (b): ∃x (x + 5 = 2)',
                detail:
                  'Over ℕ: FALSE, since x ≥ 1 ⇒ x + 5 ≥ 6 ≠ 2. Over ℤ and ℝ: TRUE, with unique witness x = −3.',
              },
              {
                label: 'Formula (c): ∃x ∀y (x · y = y)',
                detail:
                  'TRUE over ALL THREE domains ℕ, ℤ, ℝ! Witness: multiplicative identity x = 1, since 1 · y = y holds universally for every y.',
              },
            ],
            finalAnswer:
              'Domain choice completely determines truth: (a) F/F/T; (b) F/T/T; (c) T/T/T.',
          },
          {
            type: 'solution',
            title: 'Worked Practical Problem 2 — Formalizing English Statements & Negating with ∃',
            problem:
              'Let S(x) = "x is a student", C(y) = "y is a course", and E(x, y) = "x is enrolled in y". Formalize: (1) "There is a student enrolled in Discrete Math (DM) and Algorithms (Alg)." (2) "There exists a course that NO student is enrolled in." (3) Negate Statement (2) and write its natural English equivalent.',
            steps: [
              { label: 'Statement (1)', detail: '∃x (S(x) ∧ E(x, DM) ∧ E(x, Alg)). (Uses ∧, NOT →!)' },
              { label: 'Statement (2)', detail: '∃y (C(y) ∧ ∀x (S(x) → ¬E(x, y))).' },
              { label: 'Negation of (2)', detail: '¬∃y (C(y) ∧ ∀x (S(x) → ¬E(x, y))) ≡ ∀y (C(y) → ∃x (S(x) ∧ E(x, y))). English: "Every course has at least one enrolled student."' },
            ],
            finalAnswer:
              'All three predicate formulas are verified with proper restricted-quantifier connectives (∧ inside ∃, → inside ∀).',
          },
          {
            type: 'example',
            title: 'Classic Non-Constructive Existence Proof (Irrational^Irrational = Rational)',
            setup:
              'Prove ∃a ∃b (Irrational(a) ∧ Irrational(b) ∧ Rational(aᵇ)).',
            steps: [
              'Consider the number q = (√2)^{√2}. By Law of Excluded Middle, q is either rational or irrational.',
              'Case 1 (q is rational): Pick a = √2 and b = √2. Both are irrational and aᵇ = q is rational ✓.',
              'Case 2 (q is irrational): Pick a = q = (√2)^{√2} and b = √2. Both are irrational, and aᵇ = ((√2)^{√2})^{√2} = (√2)² = 2, which is rational ✓!',
            ],
            conclusion:
              'Existence is rigorously proven even without determining which of the two cases holds!',
          },
          {
            type: 'table',
            caption: 'Official Course Exam Variant (Ticket 12): Verified 10-Row Quantifier Truth Table (Domain ℝ unless specified)',
            headers: ['Quantifier', 'Predicate P(x)', 'Verified Truth', 'Witness / Counterexample'],
            rows: [
              ['∀x', 'x + 5 = 18', 'False', 'Counterexample x = 0 (5 ≠ 18); only x = 13 satisfies'],
              ['∀x', 'x² + 2 ≥ 0', 'True', 'For all x ∈ ℝ, x² ≥ 0 ⇒ x² + 2 ≥ 2 > 0'],
              ['∀x', 'x⁴ ≤ x³', 'False', 'Counterexample x = 2 (16 ≰ 8) or x = −1 (1 ≰ −1)'],
              ['∀x', 'x is a prime number', 'False', 'Counterexample x = 4 (composite)'],
              ['∃x', 'x! = 6', 'True', 'Witness x = 3 ∈ ℕ since 3! = 6'],
              ['∃x', '|x − 8| ≤ 1', 'True', 'Witness x = 8 (or any x ∈ [7, 9])'],
              ['∃x', 'x² − 6x + 8 = 0', 'True', 'Witness x = 2 or x = 4 since (x−2)(x−4) = 0'],
              ['∃x', '(x / 7 = 0.2) ∧ (x ∈ ℤ)', 'False', 'x = 7 × 0.2 = 1.4 ∉ ℤ, so no integer exists'],
              ['∃x', 'x² < 0 ∨ −x³ < 0', 'True', 'Witness x = 1 gives −1³ = −1 < 0 (disjunction true)'],
              ['∃x', 'ln(x) = 1', 'True', 'Witness x = e ≈ 2.71828 ∈ ℝ⁺'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Converting a Predicate Formula to Prenex Normal Form (PNF)',
            setup:
              'Rewrite (∀x P(x)) → (∃x Q(x)) with all quantifiers moved to the front (Prenex Normal Form).',
            steps: [
              'Step 1 — Rename bound variables so no quantifier name collides: (∀x P(x)) → (∃y Q(y)).',
              'Step 2 — Eliminate implication (A → B ≡ ¬A ∨ B): ¬(∀x P(x)) ∨ (∃y Q(y)).',
              'Step 3 — Push negation inside ∀x: (∃x ¬P(x)) ∨ (∃y Q(y)).',
              'Step 4 — Pull both quantifiers outside (since x is not free in Q(y) and y is not free in P(x)): ∃x ∃y (¬P(x) ∨ Q(y)) ≡ ∃x ∃y (P(x) → Q(y)).',
            ],
            conclusion:
              'Notice the quantifier on P(x) flipped from ∀x to ∃x because it sat inside the premise (antecedent) of an implication!',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'An ∃ claim is answered with a NAME. Over D = {2, 3, 4, 5, 6} the sentence ∃x (P(x) ∧ Q(x)) is literally a five-term disjunction: P(2)∧Q(2) ∨ … ∨ P(6)∧Q(6), and the witness is whichever term came out ✓. A constructive existence proof is that line written by hand; a counting argument such as pigeonhole proves ∃ without naming anything, so label it non-constructive instead of inventing a witness the marker cannot verify.',
              '“At least two” and “exactly one” are built from ≠, not from new symbols: at least two is ∃x ∃y (P(x) ∧ P(y) ∧ x ≠ y), exactly one is ∃x (P(x) ∧ ∀y (P(y) → y = x)). The second one is two obligations — something has P, and nothing else does — which is why writing only the first conjunct loses the mark.',
              'Domain sensitivity is the real risk here. ∃y ∀x is the stronger claim — it needs ONE y that serves everything — yet on Divisibility over {1, 2, 3, 4, 6, 12} both ∀x ∃y Dvd(x, y) and ∃y ∀x Dvd(x, y) come out true, because 12 is a multiple of every element present. On Numbers 2–6 with P(x) = “x is prime” the pair ∀x P(x) and ∃x P(x) splits instead: false and true, since 4 and 6 break the first while 2, 3 and 5 carry the second. Write the domain beside the truth value, and negate with ¬∃x ≡ ∀x¬ and ¬∀x ≡ ∃x¬ rather than dropping ¬ onto the predicate.',
              'The Interactive Lab linked from this ticket (the “Boolean ANF & Post” tab) ends with a predicates bench over three countable domains: it unrolls every ∀ and ∃ into the cases it really is, prints the witness or the counterexample, and takes typed input in plain ASCII (forall x (P(x) -> Q(x)), with != for ≠) when your keyboard lacks the glyphs. Commit to true or false before it reveals the verdict.',
            ],
          },
        ],
      },
      {
        id: 't12-q3',
        number: 3,
        title: 'Turing machine. Input and output. Examples.',
        kind: 'theory',
        estimatedPages: 1.7,
        summary:
          'Standardized input/output tape conventions for Turing Machines (language deciders, unary arithmetic transducers, binary arithmetic transducers, multi-argument separators), head-positioning contracts, and 3 concrete worked I/O examples.',
        labLink: 'tm',
        sections: [
          {
            type: 'definition',
            title: 'How Input & Output Work on a Turing Machine',
            body: 'A Turing Machine reads its input from the tape before step 0 and leaves its answer on the tape (or in its stop state) when it finishes. Clear formatting rules make the input and output easy to read:',
            bullets: [
              'Input Format: Write the input word in neighboring cells with blank B everywhere else on both sides. Start in the start state (e.g. S1 or S0) with the head on the first symbol of the word.',
              'Multiple Inputs: Put a separator symbol between arguments (such as * for 1^{n+1} * 1^{m+1}, or 0 for 1ˣ 0 1ʸ).',
              'Yes/No Answer (Decider): The stop state itself is the answer — e.g. stopping in S0 means ACCEPT (YES), stopping in S3 means REJECT (NO).',
              'Value Answer (Function Computer): When the machine reaches the stop state (S0 or S3), erase any helper marks so ONLY the clean answer stays on the tape, with the head on the first symbol.',
            ],
          },
          {
            type: 'table',
            caption: 'Four Common Turing Machine Input/Output Styles',
            headers: ['Task Type', 'Input on Tape (at Start)', 'Output at Stop State', 'Example'],
            rows: [
              ['Yes/No Checker', 'Word surrounded by Bs', 'Stop in S0 (Yes) or S3 (No)', '"1010" ↦ S0; "111" ↦ S3'],
              ['Unary Calculator', '1^{n+1}*1^{m+1} or 1ˣ01ʸ', 'Unary answer surrounded by Bs', '11*111 (1+2) ↦ 1111 (3)'],
              ['Binary Calculator', 'Binary bits (MSB on left)', 'Binary answer (MSB on left)', '1011 (11) ↦ 1100 (12)'],
              ['Word Copier', 'B a a B B B B', 'B a a B a a B', 'aa ↦ aaBaa'],
            ],
          },
          {
            type: 'example',
            title: 'Worked I/O Example — Subtract 1 (Predecessor) f(x) = max(0, x − 1)',
            setup:
              'Represent x ≥ 0 as 1^{x+1} (so 0 = "1", 1 = "11", 3 = "1111") so zero is clearly different from an empty blank tape.',
            steps: [
              'Input x = 3 → tape holds B 1̲ 1 1 1 B in start state S1.',
              'Quintuple (S1, 1, S2, B, R) erases the first 1 and steps right to check the next cell.',
              'If the next cell is 1 (so x ≥ 1): (S2, 1, S0, 1, N) stops in S0 leaving "111" (= 2) ✓!',
              'If the next cell is B (meaning input was x = 0, a single "1"): (S2, B, S0, 1, N) writes back a single "1" (= 0) and stops in S0, giving max(0, 0 − 1) = 0 ✓!',
            ],
            conclusion:
              'Using n + 1 ones for n keeps the number 0 clearly visible on the tape instead of looking like an empty blank tape.',
          },
          {
            type: 'example',
            title: 'Worked I/O Example 2 — Testing the Zero Boundary Case (0 + 0) Under Both Unary Conventions',
            setup:
              'Compare how the Official Ticket 11 TM (1^{n+1}*1^{m+1} convention) handles 0 + 0 versus the 1ˣ01ʸ convention.',
            steps: [
              'In the 1^{n+1}*1^{m+1} convention, 0 is encoded as "1", so input 0 + 0 is written B 1̲ * 1 B.',
              'Trace the Ticket 11 Exam quintuples: S0, B 1̲ * 1 B →(S0,1,S1,B,R) S1, B B *̲ 1 B →(S1,*,S3,B,R) S3, B B B 1̲ B (STOP)!',
              'Remaining output is "1" = 1^{0+1} = 0₁₀ ✓ — zero is unambiguous and never confused with a blank tape.',
              'In contrast, under 1ˣ01ʸ (where 0 would be zero 1s), 0 + 0 becomes just "0", requiring an extra edge-case rule when S1 immediately reads 0.',
            ],
            conclusion:
              'Choosing the 1^{n+1} unary encoding eliminates empty-block ambiguity and keeps Turing quintuple tables compact.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Open with the encoding decision, because the rest of the answer is graded against it: 1^{x+1} for one number, 1^{n+1}*1^{m+1} or 1ˣ01ʸ for a pair, plain binary with the most significant bit on the left for arithmetic, and a separator that is not part of the data alphabet. Then state the head contract — step 0 has the head on the first symbol of the word with B everywhere else — since every later configuration line is read relative to it.',
              'The bench ships both unary conventions for the same sum, so compare them instead of describing them. Labs → “Turing Machine Tape” → “Unary Addition f(x,y) = x + y (1ˣ01ʸ) — Ticket 11” on 110111 reports “2 + 3 = 5 (tape: 11111)”, halts in S0 and spends 14 transitions; “Unary Addition (1^(n+1)*1^(m+1)) — Ticket 11 Exam” on 11*111 reports “1₁₀ + 2₁₀ = 3₁₀ (unary 1^{4} = "1111")” and halts in S3 after 3. That second machine simply deletes the first two marks of the left block and rewrites the star as one 1 — for n = 0 the second delete lands on the star itself.',
              'Prove the zero boundary; it is the whole payoff of the convention. Under 1^{n+1}*1^{m+1}, 0 + 0 is written 1*1 and the run ends at S3, B [1] B — a single 1 on the tape, unmistakably the value 0. Feed the 1ˣ01ʸ program something without two non-empty blocks and it refuses outright: “Enter unary pair 1ˣ01ʸ (e.g., 110111 for 2 + 3, max 8 ones per side).” That encoding cannot write zero, and one sentence about it is the strongest justification you can give for choosing 1^{n+1}.',
              'Say what carries the answer before you write a single rule. For a decider the stop state is the verdict — parity on 111 halts in S3 = REJECT while 1010 halts in S0 = ACCEPT — and for a function computer the tape is the answer, so the helper marks have to be erased and the head brought back to the first symbol. Note that the letters mean nothing on their own: S3 is a REJECT in the parity decider and the ordinary halt state of the Ticket 11 exam adder. The lab prints both halves of the contract for a calculator (“Stopped in S… · Tape = …” plus the decoded value) and only the verdict for a decider, which is the split your answer should mirror.',
              'Rehearse each style at its cheapest and copy the last row of the trace as your output line: the incrementer turns 1011 into 1100 in 10 steps with the head home on the first symbol, “Unary Word Copier (aⁿ → aⁿ B aⁿ) — Ticket 10 Exam” leaves aaBaa after 18, and “Prepend "0" to Word — Ticket 5 Exam Supplement” on 101 gives 0101 in 2 steps — the cheapest output-longer-than-input case there is, since S1 walks left off the word and the blank column writes the 0. Tap through those STOP rows once and the input/output table in this question writes itself.',
            ],
          },
        ],
      },
    ],
  },
];
