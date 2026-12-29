import type { ExamTicket } from './types';

export const TICKETS_1_TO_4: ExamTicket[] = [
  {
    id: 1,
    code: 'Ticket 01',
    shortTitle: 'Directed Graphs, Adjacency Matrix & Finite-State Machines',
    domainTags: ['Graph Theory', 'Matrix Representation', 'Automata'],
    questions: [
      {
        id: 't1-q1',
        number: 1,
        title: 'Directed graphs. Examples.',
        kind: 'theory',
        estimatedPages: 1.8,
        summary:
          'What directed graphs (digraphs) are, arc directions, in-degree d⁻(v) and out-degree d⁺(v), the Degree-Sum rule, types of connectivity, acyclic graphs (DAGs), and everyday examples.',
        labLink: 'graphProps',
        sections: [
          {
            type: 'definition',
            title: 'What Is a Directed Graph (Digraph)?',
            body: 'A directed graph (digraph) is a pair G = (V, E) where V is a set of vertices (points/nodes) and E is a set of directed edges (arrows/arcs) connecting one vertex to another.',
            formula: 'G = (V, E),   each arc is an ordered pair (u, v) written u → v',
            bullets: [
              'For an arrow e = (u, v), u is the start vertex (tail) and v is the end vertex (head). Order matters: (u, v) and (v, u) point in opposite directions.',
              'If both u → v and v → u exist, they are a pair of opposite (two-way) arcs.',
              'An arrow from a vertex back to itself, (v, v), is a self-loop. A simple digraph has no self-loops and no repeated parallel arrows.',
              'If you erase all arrowheads and keep just the lines, you get the underlying undirected graph.',
            ],
          },
          {
            type: 'definition',
            title: 'In-Degree d⁻(v), Out-Degree d⁺(v), Sources, and Sinks',
            body: 'Every vertex v has two degree counts: how many arrows come IN, and how many arrows go OUT.',
            formula:
              'd⁻(v) = arrows entering v,    d⁺(v) = arrows leaving v,    d(v) = d⁻(v) + d⁺(v)',
            bullets: [
              'A self-loop (v, v) both leaves v and enters v, so it adds +1 to d⁻(v) AND +1 to d⁺(v) (+2 to total degree d(v)).',
              'Source: a vertex with d⁻(v) = 0 (only outgoing arrows). Sink: a vertex with d⁺(v) = 0 (only incoming arrows).',
              'Balanced vertex: d⁻(v) = d⁺(v). A connected digraph has an Eulerian circuit if and only if every vertex is balanced.',
              'Tournament: a complete graph where every pair of vertices is connected by a single one-way arrow (like a round-robin sports table).',
            ],
          },
          {
            type: 'theorem',
            title: 'Degree-Sum Rule (Handshaking Lemma for Digraphs)',
            statement:
              'In any directed graph G = (V, E) (even with self-loops and parallel arcs), the sum of all in-degrees equals the sum of all out-degrees, and both equal the total number of arcs |E|.',
            proof: [
              'Pick any single arrow e = (u, w). It has exactly one start vertex u and exactly one end vertex w.',
              'So each arrow adds +1 to d⁺(u) and +1 to d⁻(w) — and 0 to every other vertex.',
              'When we add up d⁺(v) across all vertices, every arrow is counted exactly once (at its start), giving ∑ d⁺(v) = |E|.',
              'When we add up d⁻(v) across all vertices, every arrow is counted exactly once (at its end), giving ∑ d⁻(v) = |E|. Therefore ∑ d⁻(v) = ∑ d⁺(v) = |E|.',
            ],
          },
          {
            type: 'prose',
            heading: 'Connectivity Levels & Directed Acyclic Graphs (DAGs)',
            paragraphs: [
              'Because arrows are one-way, you might be able to travel from u to v without being able to return from v to u. A directed path follows arrows without repeating vertices; a directed cycle starts and ends at the same vertex.',
              'Vertices that can reach each other in both directions form a Strongly Connected Component (SCC). If you shrink each SCC into one big node, no cycles are left — you get a cycle-free graph called a DAG.',
            ],
            bullets: [
              'Strongly Connected: Every vertex can reach every other vertex following arrow directions.',
              'Unilaterally Connected: For every pair {u, v}, you can get from u to v OR from v to u.',
              'Weakly Connected: Connected if you ignore the arrow directions.',
              'Directed Acyclic Graph (DAG): A digraph with NO directed cycles. A finite digraph is a DAG if and only if its vertices can be lined up so every arrow points forward (a topological order).',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't1-digraph',
          },
          {
            type: 'example',
            title: 'Worked Example 1 — Full Check of Figure 1.1',
            setup:
              'Examine G = (V, E) with V = {v₁, v₂, v₃, v₄, v₅} and E = {(v₁,v₂), (v₁,v₃), (v₂,v₃), (v₂,v₄), (v₃,v₄), (v₃,v₅), (v₄,v₂), (v₄,v₄), (v₄,v₅)}.',
            steps: [
              'Count degrees: v₁ has (d⁻=0, d⁺=2) → Source; v₂ has (2, 2); v₃ has (2, 2); v₄ has (3, 3) because self-loop (v₄, v₄) adds +1 to both; v₅ has (2, 0) → Sink.',
              'Check Degree-Sum Rule: ∑d⁻ = 0+2+2+3+2 = 9 = |E|; ∑d⁺ = 2+2+2+3+0 = 9 = |E|.',
              'Find SCCs: {v₂, v₃, v₄} can all reach one another around the cycle v₂ → v₃ → v₄ → v₂. Vertices {v₁} and {v₅} stand alone because v₁ has no incoming arcs and v₅ has no outgoing arcs.',
              'Connectivity: Not strongly connected (v₅ cannot reach v₁), but unilaterally and weakly connected because v₁ → v₂ → v₃ → v₄ → v₅ visits every vertex.',
            ],
            conclusion:
              'Shrinking each SCC gives a simple chain: {v₁} → {v₂, v₃, v₄} → {v₅}.',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Course Prerequisites (Topological Order)',
            setup:
              'Suppose 5 courses — Math101 (M), Discrete (D), Algo (A), Automata (T), Compilers (C) — have prerequisite arrows M→D, M→A, D→A, D→T, A→C, T→C.',
            steps: [
              'Count incoming prerequisites: d⁻(M)=0, d⁻(D)=1, d⁻(A)=2, d⁻(T)=1, d⁻(C)=2.',
              'Start with d⁻ = 0: take M first → [M]; cross out M’s arrows so D drops to 0 and A drops to 1.',
              'Next take D → [M, D]; now both A and T drop to 0.',
              'Take A and T → [M, D, A, T]; finally C drops to 0 → valid study order [M, D, A, T, C].',
            ],
            conclusion:
              'Every prerequisite comes before any course that needs it, confirming there are no circular loops (it is a DAG).',
          },
          {
            type: 'example',
            title: 'Worked Example 3 — Reachability Matrix R (Transitive Closure via Boolean Matrix Powers)',
            setup:
              'For a 4-vertex digraph with arcs v₁→v₂, v₂→v₃, v₃→v₄, v₃→v₂, determine every pair (v_i, v_j) where v_j is reachable from v_i along a directed path of length ≥ 1.',
            steps: [
              'Write adjacency matrix A: a₁₂ = 1, a₂₃ = 1, a₃₄ = 1, a₃₂ = 1 (all other entries 0).',
              'Compute Boolean powers (using ∨ for addition and ∧ for multiplication): A² has 1s at (1,3), (2,2), (2,4), (3,3).',
              'Compute A³: (1,2), (1,4), (2,3), (3,2), (3,4). Further powers add no new 1s.',
              'Take the entrywise Boolean OR R = A ∨ A² ∨ A³: v₁ reaches {v₂, v₃, v₄}; v₂ and v₃ reach {v₂, v₃, v₄} (forming SCC {v₂, v₃}); sink v₄ reaches ∅.',
            ],
            conclusion:
              'Warshall’s algorithm computes the exact same reachability matrix R in O(n³) time by iteratively checking whether paths can route through intermediate vertex v_k.',
          },
          {
            type: 'callout',
            label: 'Engineering Application',
            items: [
              'Web Search (PageRank): Billions of web pages form a digraph where outgoing hyperlinks transfer authority weights along arcs.',
              'Build & Package Systems: Git commit history, Bazel targets, npm/Cargo dependency graphs, and Excel formula sheets are DAGs validated against circular dependencies.',
              'Static Program Analysis: Control-Flow Graphs (CFGs) model basic blocks and branches; SCC detection identifies nested loops for compiler optimization.',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Two numbers per vertex, never one. Write d⁻(v) and d⁺(v) side by side for every vertex, and remember a self-loop adds +1 to BOTH columns rather than +2 to one: that is why Figure 1.1 reads v₄ = (3, 3) while v₁ is a source (0, 2) and v₅ a sink (2, 0). Close with the balance check ∑d⁻ = ∑d⁺ = |E| = 9 — one line that catches a miscount before the marker does.',
              'Name which connectivity you are claiming, because the three levels are not interchangeable: strong needs a directed path BOTH ways for every pair, unilateral needs one direction per pair, weak only asks that the graph stay connected once the arrowheads are erased. Figure 1.1 fails strong (v₅ cannot reach v₁) yet passes unilateral and weak because v₁ → v₂ → v₃ → v₄ → v₅ covers everyone — prove it with that path, not with the adjective.',
              'SCCs first, then the DAG: group the vertices that reach each other both ways ({v₂, v₃, v₄} around v₂ → v₃ → v₄ → v₂), keep the singletons that have no way back ({v₁} has no incoming arc, {v₅} no outgoing one), shrink each group to one node and check that nothing circular remains. Writing the resulting chain {v₁} → {v₂, v₃, v₄} → {v₅} is the cheapest proof that the definition was understood.',
              'A DAG claim is proved by an ORDER, not by reassurance: repeatedly take a vertex with d⁻ = 0 and delete its arcs. On the prerequisite digraph (M→D, M→A, D→A, D→T, A→C, T→C) that yields M, then D, then A and T, then C — [M, D, A, T, C]. If the process ever stalls while vertices remain, the survivors contain a directed cycle, which IS the answer to “is this schedule feasible?”',
              'Press this question’s lab button and pick the “Digraphs, SCCs & Topological Order” tab: it loads Figure 1.1, so the (d⁻, d⁺) table, the check ∑d⁻ = ∑d⁺ = |E| = 9, the asymmetric A, the closure R = A ∨ A² ∨ A³, the component {v₂, v₃, v₄} and Kahn stalling on v₂ → v₃ → v₄ → v₂ are all on screen at once. Tap “Flip every arrow” for the converse: the two degree columns swap and the old source becomes the sink, while the components and the corners on a cycle stay put — that single experiment is most of the vocabulary. The Adjacency A / 2-Step Walks A² / Incidence B tabs stay for the undirected case you must also recognise.',
            ],
          },
        ],
      },
      {
        id: 't1-q2',
        number: 2,
        title: 'Construct an adjacency matrix for a given graph.',
        kind: 'practical',
        estimatedPages: 1.8,
        summary:
          'How to build adjacency matrices for directed and undirected graphs, check row and column degree sums, and count 2-step walks using A².',
        labLink: 'graphProps',
        sections: [
          {
            type: 'definition',
            title: 'Adjacency Matrix Rules',
            body: 'For a graph G = (V, E) with vertices listed in order v₁, v₂, …, v_n, the adjacency matrix is an n × n grid A = [a_ij] showing which vertices are directly connected.',
            formula:
              'a_ij = number of edges from v_i to v_j   (1 if connected, 0 if not)',
            bullets: [
              'Directed graph: Write 1 at row v_i, column v_j if there is an arrow v_i → v_j. Row i sum = d⁺(v_i); Column j sum = d⁻(v_j).',
              'Undirected simple graph: Both a_ij = 1 and a_ji = 1 whenever {v_i, v_j} is an edge, so the matrix is symmetric (A = Aᵀ) with 0s along the main diagonal.',
              'Self-loops: In a digraph, a self-loop at v_i puts a_ii = 1 (adding +1 to row sum d⁺ and +1 to column sum d⁻). In an undirected graph, textbooks put either 1 (edge count) or 2 (to match d(v_i)); state your rule clearly on the exam.',
              'Walk-Counting Rule: Entry (i, j) of A^k gives the exact number of walks of length k from v_i to v_j.',
            ],
          },
          {
            type: 'solution',
            title: 'Practical Problem 1 — Adjacency Matrix A and 2-Step Walk Matrix A² for Figure 1.1',
            problem:
              'Given the 5-vertex digraph G in Figure 1.1 with V = {v₁, v₂, v₃, v₄, v₅} and E = {(v₁,v₂), (v₁,v₃), (v₂,v₃), (v₂,v₄), (v₃,v₄), (v₃,v₅), (v₄,v₂), (v₄,v₄), (v₄,v₅)}: (a) Build the 5×5 adjacency matrix A. (b) Check out-degrees, in-degrees, and total arcs. (c) Compute A² to count 2-step walks from v₁ to v₄ and v₅.',
            steps: [
              {
                label: 'Step 1 — List vertices in order and start with all 0s',
                detail:
                  'Order rows and columns as (v₁, v₂, v₃, v₄, v₅). Start with a 5×5 grid of zeros.',
              },
              {
                label: 'Step 2 — Fill each row using outgoing arrows',
                detail:
                  'Row 1 (v₁ → v₂, v₃): [0, 1, 1, 0, 0]. Row 2 (v₂ → v₃, v₄): [0, 0, 1, 1, 0]. Row 3 (v₃ → v₄, v₅): [0, 0, 0, 1, 1]. Row 4 (v₄ → v₂, v₄, v₅): [0, 1, 0, 1, 1]. Row 5 (sink): [0, 0, 0, 0, 0].',
                math: 'a₁₂=a₁₃=1, a₂₃=a₂₄=1, a₃₄=a₃₅=1, a₄₂=a₄₄=a₄₅=1',
              },
              {
                label: 'Step 3 — Check row sums, column sums, and diagonal',
                detail:
                  'Row sums d⁺ = [2, 2, 2, 3, 0] → total = 9. Column sums d⁻ = [0, 2, 2, 3, 2] → total = 9 = |E|. Diagonal sum = 1, matching the single self-loop at v₄.',
              },
              {
                label: 'Step 4 — Multiply A² = A · A for 2-step walks from v₁',
                detail:
                  'Since v₁ points only to v₂ and v₃, Row 1 of A² is simply Row 2 of A plus Row 3 of A:',
                math: 'Row 1 of A² = [0,0,1,1,0] + [0,0,0,1,1] = [0, 0, 1, 2, 1]',
              },
              {
                label: 'Step 5 — Read off the walk counts',
                detail:
                  '(A²)₁₄ = 2 counts the two 2-step walks v₁→v₂→v₄ and v₁→v₃→v₄. (A²)₁₅ = 1 counts v₁→v₃→v₅. (A²)₁₃ = 1 counts v₁→v₂→v₃.',
              },
            ],
            finalAnswer:
              'Matrix A is shown below; ∑Row = ∑Col = 9 = |E|; there are 2 walks of length 2 from v₁ to v₄ and 1 walk of length 2 from v₁ to v₅.',
          },
          {
            type: 'table',
            caption: 'Adjacency Matrix A of Digraph G (Figure 1.1) with Degree Check',
            variant: 'matrix',
            highlightLastRow: true,
            headers: ['A', 'v₁', 'v₂', 'v₃', 'v₄', 'v₅', 'Row ∑ = d⁺'],
            rows: [
              ['v₁', '0', '1', '1', '0', '0', '2'],
              ['v₂', '0', '0', '1', '1', '0', '2'],
              ['v₃', '0', '0', '0', '1', '1', '2'],
              ['v₄', '0', '1', '0', '1', '1', '3'],
              ['v₅', '0', '0', '0', '0', '0', '0'],
              ['Col ∑ = d⁻', '0', '2', '2', '3', '2', 'Total = 9'],
            ],
          },
          {
            type: 'table',
            caption: 'Matrix Power A² — Exact Counts of Directed Walks of Length 2',
            variant: 'matrix',
            headers: ['A²', 'v₁', 'v₂', 'v₃', 'v₄', 'v₅'],
            rows: [
              ['v₁', '0', '0', '1', '2', '1'],
              ['v₂', '0', '1', '0', '2', '2'],
              ['v₃', '0', '1', '0', '1', '1'],
              ['v₄', '0', '1', '1', '2', '1'],
              ['v₅', '0', '0', '0', '0', '0'],
            ],
          },
          {
            type: 'solution',
            title: 'Practical Problem 2 — Symmetric Adjacency Matrix for an Undirected Weighted Graph',
            problem:
              'Construct the weighted adjacency matrix W for an undirected 4-vertex network with edges {A,B}=4, {A,C}=2, {B,C}=1, {B,D}=5, {C,D}=8 (missing edges use ∞ for shortest-path algorithms or 0 for unweighted connectivity).',
            steps: [
              {
                label: 'Step 1 — Mirror every undirected edge across the main diagonal',
                detail:
                  'Because the graph is undirected, w_ij = w_ji for all pairs. Diagonal entries w_ii = 0 represent zero distance to self.',
              },
              {
                label: 'Step 2 — Verify symmetry W = Wᵀ',
                detail:
                  'Row A = [0, 4, 2, ∞], Row B = [4, 0, 1, 5], Row C = [2, 1, 0, 8], Row D = [∞, 5, 8, 0]. Notice every upper-triangular value equals its lower-triangular reflection.',
              },
            ],
            finalAnswer:
              'Weighted matrix W is symmetric with zero diagonal and directly initializes Floyd–Warshall all-pairs shortest paths.',
          },
          {
            type: 'callout',
            label: 'Common Pitfall',
            items: [
              'Do NOT transpose rows and columns: in a digraph, a_ij = 1 ALWAYS means arc goes FROM row vertex v_i TO column vertex v_j.',
              'Remember that A² counts ALL walks of length 2 (including backtracking or revisiting vertices via self-loops), not just simple paths.',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Fix the vertex order in ink before writing a single entry: A means nothing without “rows and columns in the order v₁ … vₙ”, and every check afterwards depends on it. Fill ROWS from outgoing arcs only — a_ij = 1 means v_i → v_j — so row i sums to d⁺(v_i) and column j to d⁻(v_j). Figure 1.1 gives rows [2, 2, 2, 3, 0] and columns [0, 2, 2, 3, 2], both totalling 9 = |E|, and the diagonal sums to 1, exactly the one self-loop at v₄.',
              'Check the shape your graph forces: an undirected simple graph gives A = Aᵀ with zeros down the diagonal, so an asymmetric matrix means either a misread arrow or a digraph. Say which case you are in, and state the loop convention you used — 1 for “one edge at v” or 2 for “two ends of it touch v” — because the texts differ and a marker cannot guess yours.',
              'Aᵏ counts WALKS of length k, not paths: (A²)ᵢⱼ counts i → ? → j routes with repeats allowed. Skip the full multiplication and use the row trick — row 1 of A² is the sum of the rows v₁ points to, so [0,0,1,1,0] + [0,0,0,1,1] = [0, 0, 1, 2, 1]: two 2-step walks to v₄ (via v₂ and via v₃) and one to v₅. A nonzero diagonal entry of A² is an out-and-back walk, not a self-loop.',
              'Keep the three matrices apart in your answer, because they use the same grid for different claims: A records adjacency, W records weights (missing edges ∞ for shortest-path work, or 0/1 for bare connectivity, with 0 on the diagonal), and B records incidence. This ticket’s lab button opens Graph Metrics: the Adjacency A, 2-Step Walks A² and Incidence B tabs run the undirected case where A is symmetric and a row sum is simply d(v), while the “Digraphs, SCCs & Topological Order” tab shows the directed case you are examined on here — the same grid with row sums read as d⁺, a d⁻ strip down the columns, and its A² row 1 printing [0, 0, 1, 2, 1] so you can check the row trick above without pencil work; the directed −1/+1 incidence convention with columns summing to 0 is ticket 3 Q2.',
            ],
          },
        ],
      },
      {
        id: 't1-q3',
        number: 3,
        title: 'Finite-state machine.',
        kind: 'theory',
        estimatedPages: 1.6,
        summary:
          'Formal 6-tuple definition of Finite-State Machines (transducers), extended transition/output functions over strings, Mealy vs. Moore distinction, state tables, state diagrams, worked turnstile trace, and computational limits.',
        labLink: 'dfa',
        sections: [
          {
            type: 'definition',
            title: 'Formal Definition of a Finite-State Machine (FSM)',
            body: 'A Finite-State Machine (with output, also called a finite transducer) is a deterministic mathematical model of sequential computation with bounded memory, defined as a 6-tuple M = (S, I, O, f, g, s₀).',
            formula: 'M = (S, I, O, f, g, s₀)',
            bullets: [
              'S: finite, non-empty set of internal states (representing the machine’s entire finite memory).',
              'I: finite input alphabet (set of allowed input events/symbols).',
              'O: finite output alphabet (set of emitted actions/symbols).',
              'f : S × I → S: next-state transition function mapping (current state, input) to next state.',
              'g: output function — either g : S × I → O (Mealy model, output depends on state AND input) or g : S → O (Moore model, output depends ONLY on state).',
              's₀ ∈ S: unique designated initial (start) state.',
            ],
          },
          {
            type: 'prose',
            heading: 'How an FSM Reads a Whole String & What It Cannot Do',
            paragraphs: [
              'An FSM works step by step. Starting in state s₀, as it reads an input word w = x₁x₂…x_n from I*, it moves from state to state using f(s, x) and prints an output symbol using g(s, x) at each step. For a whole word, we extend f by setting f(s, λ) = s (empty string λ changes nothing) and f(s, wa) = f(f(s, w), a).',
              'Because the set of states S is finite, an FSM only has a fixed amount of memory. That makes it very fast (one pass over the input), but it cannot count arbitrarily high — so it cannot check matching parentheses or languages like {0ⁿ1ⁿ | n ≥ 0}.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't1-fsm',
          },
          {
            type: 'table',
            caption: 'State Transition & Output Table for the Subway Turnstile FSM (Figure 1.2)',
            headers: [
              'Current State s',
              'Next State f(s, Coin)',
              'Output g(s, Coin)',
              'Next State f(s, Push)',
              'Output g(s, Push)',
            ],
            rows: [
              ['Locked (s₀)', 'Unlocked', 'Unlock', 'Locked', 'Alarm'],
              ['Unlocked (s₁)', 'Unlocked', 'Refund', 'Locked', 'Pass & Lock'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Execution Trace — Turnstile FSM on Input Sequence',
            setup:
              'Trace M starting from s₀ = Locked on input sequence w = (Push, Coin, Coin, Push, Push).',
            steps: [
              't = 1: In Locked, read Push → output "Alarm", stay in Locked.',
              't = 2: In Locked, read Coin → output "Unlock", transition to Unlocked.',
              't = 3: In Unlocked, read Coin → output "Refund", stay in Unlocked.',
              't = 4: In Unlocked, read Push → output "Pass & Lock", transition to Locked.',
              't = 5: In Locked, read Push → output "Alarm", stay in Locked.',
            ],
            conclusion:
              'Output sequence = (Alarm, Unlock, Refund, Pass & Lock, Alarm); final state = Locked.',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Mealy vs. Moore Model on a Binary Edge Detector',
            setup:
              'Compare a Mealy machine and a Moore machine that emit 1 whenever the input bit changes from 0 to 1 (rising edge) and 0 otherwise, for input w = 01101.',
            steps: [
              'Mealy model (2 states S = {s₀ (last=0), s₁ (last=1)}, output on arrows g: S × I → O): f(s₀, 0)=s₀ / 0, f(s₀, 1)=s₁ / 1, f(s₁, 0)=s₀ / 0, f(s₁, 1)=s₁ / 0.',
              'Trace Mealy on w = 01101 starting at s₀: reads 0→s₀(0), 1→s₁(1), 1→s₁(0), 0→s₀(0), 1→s₁(1) ⇒ output "01001" (length 5, immediate reaction).',
              'Moore model (3 states S = {s₀/0 (last=0), s₁/1 (just rose 0→1), s₂/0 (stayed 1)}, output on states g: S → O): must split s₁ into two states because staying at 1 emits 0 while arriving at 1 from 0 emits 1.',
              'Trace Moore on w = 01101: emits initial g(s₀)=0, then s₀→s₀(0)→s₁(1)→s₂(0)→s₀(0)→s₁(1) ⇒ output "001001" (length 6 = |w| + 1).',
            ],
            conclusion:
              'Mealy machines typically use fewer states and react in the same clock cycle; Moore machines output length |w|+1 and isolate outputs from input glitches.',
          },
          {
            type: 'callout',
            label: 'Engineering Application',
            items: [
              'Network Protocols: TCP connection lifecycle (CLOSED → SYN_SENT → ESTABLISHED → FIN_WAIT → TIME_WAIT) is specified formally as an FSM in RFC 9293.',
              'Digital Hardware & Embedded Control: CPU instruction control units, vending machines, elevator dispatchers, and traffic-light PLCs synthesize FSMs directly into flip-flops + combinational logic.',
              'Compilers & UI Architecture: Lexical analyzers (tokenizers) and deterministic UI workflow engines (XState) eliminate impossible states using FSMs.',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Start with the 6-tuple and its sizes: M = (S, I, O, f, g, s₀), and for the turnstile say |S| = 2, |I| = 2, |O| = 4 plus which output map you used — g : S × I → O is Mealy, g : S → O is Moore. f : S × I → S must cover EVERY pair, so the table needs |S| · |I| = 4 entries; a blank cell is an incomplete machine, not an implicit stay-put.',
              'Trace one symbol per line — state, symbol read, next state, output — and finish with the pair the question wants: the output sequence AND the final state. The ticket’s run on w = (Push, Coin, Coin, Push, Push) is (Alarm, Unlock, Refund, Pass & Lock, Alarm) ending in Locked. If it asks for the definition instead, extend f formally: f(s, λ) = s and f(s, wa) = f(f(s, w), a).',
              'Mealy versus Moore is one symbol of delay, and it shows in the output LENGTH: on w = 01101 the Mealy edge detector prints 5 symbols (01001) while Moore prints |w| + 1 = 6 (001001), because Moore also emits g at the initial state. Moore needs a third state for the same job exactly because arriving at 1 and staying at 1 must print different outputs — that split is the entire Mealy → Moore construction, so argue it in words rather than drawing a larger picture.',
              'Finite S means bounded memory, so state the limitation as “two different prefix counts would have to share a state” and stop there: matching parentheses and {0ⁿ1ⁿ | n ≥ 0} are not recognisable by ANY finite-state machine. Write “no finite S suffices”, never “this machine is too small” — the second one only proves you picked bad states.',
              'Practise on the lab this ticket links (DFA & Mealy FSM): the transition tables are editable and the minimiser runs Myhill–Nerode refinement, while the Mealy → Moore bench at the end of that tab shows which state divides, redirects the arrows and prints both output streams one symbol apart — the claim in the third line above, checkable rather than asserted.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    code: 'Ticket 02',
    shortTitle: 'Network Flows, Shortest Path (Dijkstra) & Set Operations',
    domainTags: ['Network Flows', 'Shortest Paths', 'Set Theory'],
    questions: [
      {
        id: 't2-q1',
        number: 1,
        title: 'Networks. Flows through networks.',
        kind: 'theory',
        estimatedPages: 1.8,
        summary:
          'Formal flow network axioms (capacity & conservation), residual graphs, augmenting paths, s-t cuts, full proof of Weak Duality and Max-Flow Min-Cut Theorem, and Ford-Fulkerson / Edmonds-Karp execution.',
        labLink: 'spatial3d',
        sections: [
          {
            type: 'definition',
            title: 'Flow Network and Feasible s-t Flow',
            body: 'A flow network is a 5-tuple N = (V, E, c, s, t) where (V, E) is a directed graph, c : E → ℝ_{≥0} assigns a non-negative capacity to each arc, s ∈ V is the source, and t ∈ V is the sink (s ≠ t). A feasible flow is a function f : E → ℝ_{≥0} satisfying two conservation axioms:',
            formula:
              '(1) 0 ≤ f(u,v) ≤ c(u,v)  ∀(u,v)∈E     (2) ∑_u f(u,v) = ∑_w f(v,w)  ∀v ∈ V \\ {s, t}',
            bullets: [
              'Capacity Constraint: Flow along any arc can never be negative and can never exceed its pipe capacity.',
              'Flow Conservation (Kirchhoff’s Current Law): Every internal vertex emits the exact total flow it receives—no fluid is created or destroyed internally.',
              'Value of Flow |f|: Net flow leaving the source s: |f| = ∑_v f(s, v) − ∑_u f(u, s) = ∑_u f(u, t) − ∑_v f(t, v).',
              'Residual Capacity & Residual Graph G_f: For an arc (u, v) ∈ E, the forward residual capacity is c_f(u, v) = c(u, v) − f(u, v) (unused headroom), and the backward residual edge (v, u) has capacity c_f(v, u) = f(u, v) (flow that may be pushed back/rerouted).',
            ],
          },
          {
            type: 'definition',
            title: 's-t Cuts and Cut Capacity',
            body: 'An s-t cut is a partition (S, T) of the vertex set V into two disjoint subsets such that s ∈ S, t ∈ T, S ∪ T = V, and S ∩ T = ∅.',
            formula:
              'c(S, T) = ∑_{u ∈ S, v ∈ T} c(u, v),    f(S, T) = ∑_{u ∈ S, v ∈ T} f(u, v) − ∑_{v ∈ T, u ∈ S} f(v, u)',
            bullets: [
              'Crucial subtlety: Cut capacity c(S, T) sums ONLY forward arcs going from S to T. Arcs going backward from T into S do NOT add to c(S, T).',
              'Flow-Cut Identity: For ANY feasible flow f and ANY s-t cut (S, T), the net flow crossing the cut equals the total flow value: |f| = f(S, T) ≤ c(S, T).',
            ],
          },
          {
            type: 'theorem',
            title: 'Max-Flow Min-Cut Theorem (Ford & Fulkerson, 1956)',
            statement:
              'For any flow network N = (V, E, c, s, t), the following three statements are equivalent: (1) f is a maximum flow; (2) the residual graph G_f contains no augmenting s-t path; (3) |f| = c(S, T) for some s-t cut (S, T). Hence max |f| = min c(S, T).',
            proof: [
              '(1) ⇒ (2): If G_f contained an augmenting path P from s to t with bottleneck Δ = min_{e∈P} c_f(e) > 0, augmenting flow along P increases |f| to |f| + Δ > |f|, contradicting maximality of f.',
              '(2) ⇒ (3): Suppose G_f has no s-t path. Let S be the set of all vertices reachable from s in G_f, and T = V \\ S. Clearly s ∈ S and t ∈ T, so (S, T) is a valid s-t cut.',
              'Consider any arc (u, v) ∈ E with u ∈ S and v ∈ T. Since v is NOT reachable from u in G_f, we must have c_f(u, v) = c(u, v) − f(u, v) = 0, meaning f(u, v) = c(u, v) (every forward arc across the cut is saturated).',
              'Consider any backward arc (v, u) ∈ E with v ∈ T and u ∈ S. If f(v, u) > 0, then the reverse residual arc (u, v) would exist in G_f with capacity f(v, u) > 0, making v reachable from s — contradiction! Thus f(v, u) = 0.',
              'Therefore |f| = f(S, T) = ∑_{u∈S,v∈T} f(u, v) − ∑_{v∈T,u∈S} f(v, u) = ∑_{u∈S,v∈T} c(u, v) − 0 = c(S, T).',
              '(3) ⇒ (1): By Weak Duality, every feasible flow f′ satisfies |f′| ≤ c(S, T) = |f|. Thus f is maximum and (S, T) is a minimum cut. Q.E.D.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't2-flow',
          },
          {
            type: 'example',
            title: 'Worked Augmenting-Path Trace on Figure 2.1 (Edmonds–Karp)',
            setup:
              'Capacities: c(s,a)=10, c(s,b)=10, c(a,b)=2, c(a,c)=4, c(a,d)=8, c(b,d)=9, c(d,c)=6, c(c,t)=10, c(d,t)=10. Start with f ≡ 0.',
            steps: [
              'Path 1 (BFS): s → a → c → t. Bottleneck Δ₁ = min(10, 4, 10) = 4. Total |f| = 4.',
              'Path 2 (BFS): s → a → d → t. Bottleneck Δ₂ = min(6, 8, 10) = 6. Total |f| = 10. Arc (s, a) is now saturated (10/10).',
              'Path 3 (BFS): s → b → d → t. Bottleneck Δ₃ = min(10, 9, 4) = 4. Total |f| = 14. Arc (d, t) is now saturated (10/10).',
              'Path 4 (BFS): s → b → d → c → t. Bottleneck Δ₄ = min(6, 5, 6, 6) = 5. Total |f| = 19. Arc (b, d) is now saturated (9/9).',
              'Reachability check in residual G_f from s: only {s, b} are reachable (s→b has residual 1; s→a has 0; b→d has 0). Hence S = {s, b}, T = {a, c, d, t}. Cut capacity c(S, T) = c(s, a) + c(b, d) = 10 + 9 = 19.',
            ],
            conclusion:
              'Since |f| = 19 = c(S, T), the flow is certified optimal by the Max-Flow Min-Cut Theorem. Complexity of Edmonds–Karp is O(|V| · |E|²).',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Why Backward Residual Edges Are Essential (4-Vertex Diamond)',
            setup:
              'Consider a 4-vertex network V = {s, x, y, t} with unit-capacity arcs c(s,x)=1, c(s,y)=1, c(x,y)=1, c(x,t)=1, c(y,t)=1.',
            steps: [
              'Suppose the first augmenting path chosen is the diagonal s → x → y → t (bottleneck Δ₁ = 1). Flow is now |f| = 1, with f(s,x)=1, f(x,y)=1, f(y,t)=1.',
              'Without backward residual edges, no forward path from s to t remains — we would be stuck at suboptimal flow 1!',
              'In the true residual graph G_f, the saturated arc (x, y) creates a backward residual arc (y, x) of capacity c_f(y, x) = f(x, y) = 1.',
              'Augment Δ₂ = 1 along s → y → x → t: this sends +1 along (s,y) and (x,t) while CANCELLING 1 unit on (x,y), giving f(s,x)=f(x,t)=1, f(s,y)=f(y,t)=1, f(x,y)=0.',
            ],
            conclusion:
              'Flow reaches |f| = 2 = c({s}, {x, y, t}). Backward residual arcs mathematically encode "changing your mind" to undo earlier greedy routing choices.',
          },
          {
            type: 'example',
            title: 'Worked Example 3 — Course Lecture Notation (ω(f), div(u) = 0) & Transportation LP on K₃,₃',
            setup:
              'In the course Extremal Problems lecture, arc labels are written m(n) meaning capacity m and current flow n, total flow value is ω(f) = ∑ f(s, v_i), and internal conservation is written div(u) = ∑ f_in − ∑ f_out = 0.',
            steps: [
              '7-Vertex Augmentation Demo (s, v₁..v₅, t) with capacities s→v₁ = 6, s→v₂ = 4, v₁→v₃ = 4, v₁→v₄ = 2, v₂→v₃ = 2, v₂→v₅ = 4, v₃→t = 6, v₄→v₅ = 4, v₅→t = 4: from the zero flow, scanning saturated vs. unsaturated arcs yields the augmenting paths s→v₁→v₃→t (Δ4, ω = 4), s→v₂→v₃→t (Δ2, ω = 6), s→v₂→v₅→t (Δ2, ω = 8) and s→v₁→v₄→v₅→t (Δ2, ω = 10); every internal vertex keeps div(vᵢ) = 0, and the cut {s→v₁, s→v₂} of capacity 6 + 4 = 10 proves ω(f) = 10 is maximal.',
              'Transportation Problem on Bipartite Graph K₃,₃: Connect 3 suppliers A₁, A₂, A₃ (supplies a₁, a₂, a₃) to 3 consumers B₁, B₂, B₃ (demands b₁, b₂, b₃) with 9 shipment variables X₁…X₉ and unit shipping costs p₁…p₉. The problem is feasible only when it is balanced, i.e. ∑aᵢ = ∑bⱼ (otherwise a dummy row or column is added).',
              'Linear Programming Objective & Constraints: Minimize total cost F(X₁…X₉) = ∑_{i=1}^{9} pᵢXᵢ subject to supply/demand equations (∑_{j} X_{ij} = aᵢ, ∑_{i} X_{ij} = bⱼ) and non-negativity Xᵢ ≥ 0.',
              '2-Variable LP Geometric Preview: Minimize f = 2x₁ + x₂ subject to 5x₁ + 2x₂ ≥ 10, 2x₁ + 5x₂ ≥ 10, x₁, x₂ ≥ 0 — the optimum always occurs at a corner (extreme point) of the feasible polygon!',
            ],
            conclusion:
              'Max-Flow and Minimum-Cost Transportation are special cases of Linear Programming where integer capacities guarantee integer optimal flows.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Order of attack: write the residual capacity c_f(u, v) = c(u, v) − f(u, v) on every arc, BFS for a shortest s→t path in G_f, push its bottleneck Δ, then stop the moment t becomes unreachable and read the cut off the reachable set S. Never guess the cut.',
              'Certify, do not merely compute: the answer is finished only when ω(f) = c(S, T) for a cut you state explicitly. If the two numbers differ, an arc across your cut still has spare headroom, so the flow is not maximum.',
              'Backward residual arcs are the whole trick: on the 4-vertex diamond the greedy first path s → x → y → t strands ω(f) = 1, and only s → y → x → t — cancelling 1 unit on (x, y) — reaches ω(f) = 2. Examiners set exactly this trap.',
              'Open the Dijkstra, MST & Max-Flow Lab → “Max-Flow & Min-Cut”. It re-runs Figure 2.1 augmentation by augmentation (Δ = 4, 6, 4, 5 → ω = 19, S = {s, b}, c(S, T) = 10 + 9), replays the diamond cancellation, and matches the lecture 7-vertex demo (Δ = 4, 2, 2, 2 → ω = 10 with the cut {s→v₁, s→v₂}).',
              'Then switch to “Grade my flow” and submit your own f on every arc: it checks 0 ≤ f ≤ c, div(u) = 0 at each internal vertex, and whether ω(f) truly reaches the maximum. “Build my cut” grades an S-side you pick yourself, counting forward arcs only.',
            ],
          },
          {
            type: 'callout',
            label: 'Engineering Application',
            items: [
              'Maximum Bipartite Matching: Add super-source s and super-sink t with unit capacities to match jobs to workers, organ donors, or airline crews.',
              'Network Reliability & MPLS Routing: Min-cut identifies the exact bottleneck links whose failure disconnects two data centers.',
              'Computer Vision (Graph Cuts): Foreground/background image segmentation minimizes an energy function by solving an s-t min-cut problem.',
            ],
          },
        ],
      },
      {
        id: 't2-q2',
        number: 2,
        title: 'Shortest path in a graph.',
        kind: 'practical',
        estimatedPages: 1.9,
        summary:
          'How shortest-path algorithms work (BFS, Dijkstra, Bellman-Ford, Floyd-Warshall), why Dijkstra’s greedy rule works for non-negative weights, full step-by-step λ(v) / ACTUAL / OUT trace tables, and when Dijkstra fails.',
        labLink: 'dijkstra',
        sections: [
          {
            type: 'definition',
            title: 'Shortest Path Problem & Distance Labels λ(v)',
            body: 'In a weighted graph G = (V, E, w), the length of a path is the sum of its edge weights. In Dijkstra’s algorithm, every vertex v gets a current best distance label λ(v), starting with λ(start) = 0 and λ(v) = +∞ for all other vertices.',
            formula: 'Update neighbor v from ACTUAL u:   λ(v) = min{ λ(v),  λ(u) + w(u, v) }',
            bullets: [
              'Subpath Rule: Every piece of a shortest path is itself a shortest path. That is why building shortest paths step by step works.',
              'ACTUAL & OUT: At each step, pick the active (unvisited) vertex u with the smallest label λ(u) — call it ACTUAL — update its active neighbors, and then mark u as OUT (permanently finished).',
              'Which algorithm to pick: Unweighted graph → BFS; Non-negative weights → Dijkstra; Negative weights allowed → Bellman-Ford; All pairs at once → Floyd-Warshall.',
            ],
          },
          {
            type: 'theorem',
            title: 'Why Dijkstra’s Algorithm Always Finds the Shortest Path (w ≥ 0)',
            statement:
              'When every edge weight is ≥ 0, the moment we pick an active vertex u with the smallest label λ(u) as ACTUAL, its label λ(u) is guaranteed to equal the true shortest distance from the start vertex s.',
            proof: [
              'Suppose for contradiction that u is the FIRST vertex marked OUT whose label λ(u) is larger than the true shortest distance to u.',
              'Follow a true shortest path from s to u. Since s is already OUT and u is still active, this path must cross from some OUT vertex x to some active vertex y via an edge (x, y).',
              'Because x was already marked OUT correctly, λ(x) was exact. When x was ACTUAL, we checked edge (x, y), so λ(y) ≤ λ(x) + w(x, y) = true distance to y.',
              'Since no edge has negative weight, the rest of the path from y to u adds ≥ 0, so (true distance to y) ≤ (true distance to u) < λ(u).',
              'That means λ(y) < λ(u) — impossible, because Dijkstra always picks the active vertex with the SMALLEST λ! So u’s label must already be exact.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't2-dijkstra',
          },
          {
            type: 'solution',
            title: 'Step-by-Step Worked Solution — Dijkstra’s Algorithm on Figure 2.2',
            problem:
              'Find the shortest path and distances λ(v) from start vertex A to every other vertex in the weighted graph with edges: {A,B}=4, {A,C}=2, {C,B}=1, {B,D}=5, {C,D}=8, {C,E}=10, {D,E}=2, {D,F}=6, {E,F}=3.',
            steps: [
              {
                label: 'Start (Initialization)',
                detail:
                  'Set λ(A) = 0 and λ(B) = λ(C) = λ(D) = λ(E) = λ(F) = +∞. All vertices start active.',
              },
              {
                label: 'Step 1 — Vertex A is ACTUAL (λ = 0)',
                detail:
                  'Neighbors of A: λ(B) = 0 + 4 = 4 (via A); λ(C) = 0 + 2 = 2 (via A). Mark A — OUT. Smallest active is C(2).',
              },
              {
                label: 'Step 2 — Vertex C is ACTUAL (λ = 2)',
                detail:
                  'Neighbors of C: λ(B) = min{4, 2+1} = 3 (improved via C!); λ(D) = 2+8 = 10 (via C); λ(E) = 2+10 = 12 (via C). Mark C — OUT. Smallest active is B(3).',
                math: 'λ(B): 4 → 3 via A → C → B',
              },
              {
                label: 'Step 3 — Vertex B is ACTUAL (λ = 3)',
                detail:
                  'Active neighbor D: λ(D) = min{10, 3+5} = 8 (improved via B!). Mark B — OUT. Smallest active is D(8).',
              },
              {
                label: 'Step 4 — Vertex D is ACTUAL (λ = 8)',
                detail:
                  'Active neighbors E, F: λ(E) = min{12, 8+2} = 10 (improved via D!); λ(F) = 8+6 = 14 (via D). Mark D — OUT. Smallest active is E(10).',
              },
              {
                label: 'Step 5 — E is ACTUAL (λ = 10) & Step 6 — F is ACTUAL (λ = 13)',
                detail:
                  'Active neighbor F: λ(F) = min{14, 10+3} = 13 (improved via E!). Mark E — OUT, then F — OUT.',
                math: 'Backtrack from F: F ← E ← D ← B ← C ← A',
              },
            ],
            finalAnswer:
              'Shortest distances from A: λ(A)=0, λ(C)=2, λ(B)=3, λ(D)=8, λ(E)=10, λ(F)=13. Shortest path: A → C → B → D → E → F (total 2+1+5+2+3 = 13).',
          },
          {
            type: 'table',
            caption: 'Complete Dijkstra Trace Table (Subscript = Previous Vertex, * = OUT)',
            headers: ['Step', 'ACTUAL', 'λ(A)', 'λ(B)', 'λ(C)', 'λ(D)', 'λ(E)', 'λ(F)', 'Updates Made'],
            rows: [
              ['0', '—', '0', '∞', '∞', '∞', '∞', '∞', 'Set start λ(A) = 0'],
              ['1', 'A(0)', '0*', '4_A', '2_A', '∞', '∞', '∞', 'B ← 4, C ← 2; A — OUT'],
              ['2', 'C(2)', '0*', '3_C', '2*', '10_C', '12_C', '∞', 'B improved 4→3; D ← 10; E ← 12; C — OUT'],
              ['3', 'B(3)', '0*', '3*', '2*', '8_B', '12_C', '∞', 'D improved 10→8; B — OUT'],
              ['4', 'D(8)', '0*', '3*', '2*', '8*', '10_D', '14_D', 'E improved 12→10; F ← 14; D — OUT'],
              ['5', 'E(10)', '0*', '3*', '2*', '8*', '10*', '13_E', 'F improved 14→13; E — OUT'],
              ['6', 'F(13)', '0*', '3*', '2*', '8*', '10*', '13*', 'All vertices OUT'],
            ],
          },
          {
            type: 'diagram',
            diagramId: 'sup-t2-dag',
          },
          {
            type: 'solution',
            title: 'Official Course Exam Variant — Weighted Digraph (0 → 7) Using Professor’s λ(v) / ACTUAL / OUT Notation',
            problem:
              'From the Official Exam Supplement (Ticket 2): Find the shortest path from vertex 0 to vertex 7 in the 8-vertex directed graph with edges 0→1(1), 0→2(1), 0→3(1), 1→4(2), 2→4(3), 2→6(4), 3→6(2), 4→5(6), 4→7(8), 5→6(7), 6→7(9).',
            steps: [
              {
                label: 'Init & Step 1 (0 is ACTUAL)',
                detail: 'Set λ(0) = 0 and λ(1)…λ(7) = +∞. Relax neighbors 1, 2, 3: λ(1)=1, λ(2)=1, λ(3)=1. Mark 0 — OUT.',
              },
              {
                label: 'Steps 2–4 (Vertices 1, 2, 3 ACTUAL in turn)',
                detail:
                  'Vertex 1 (λ=1): λ(4) = 1+2 = 3; 1 — OUT. Vertex 2 (λ=1): λ(4) = min{3, 1+3} = 3; λ(6) = 1+4 = 5; 2 — OUT. Vertex 3 (λ=1): λ(6) = min{5, 1+2} = 3; 3 — OUT.',
              },
              {
                label: 'Steps 5–7 (Vertices 4, 6, 5 ACTUAL)',
                detail:
                  'Vertex 4 (λ=3): λ(5) = 3+6 = 9; λ(7) = 3+8 = 11; 4 — OUT. Vertex 6 (λ=3): λ(7) = min{11, 3+9} = 11; 6 — OUT. Vertex 5 (λ=9): only neighbor 6 is already OUT.',
                math: 'Optimal distances: λ(1)=1, λ(2)=1, λ(3)=1, λ(4)=3, λ(5)=9, λ(6)=3, λ(7)=11',
              },
            ],
            finalAnswer: 'Shortest path from 0 to 7 is 0 → 1 → 4 → 7 with minimum length λ(7) = 11 (strictly beating 0 → 3 → 6 → 7 = 12).',
          },
          {
            type: 'example',
            title: 'Worked Example — Bellman–Ford Relaxation on a Graph with a Negative Edge',
            setup:
              'Directed graph V = {s, a, b, c} with edges s→a(4), s→b(5), b→a(−3), a→c(2), b→c(6). Find shortest distances λ(v) from s.',
            steps: [
              'Initialize: λ(s)=0, λ(a)=λ(b)=λ(c)=+∞. Since |V| = 4, Bellman–Ford relaxes ALL edges for |V| − 1 = 3 full passes.',
              'Pass 1: s→a gives λ(a)=4; s→b gives λ(b)=5; b→a gives λ(a)=min{4, 5+(−3)}=2; a→c gives λ(c)=2+2=4; b→c gives min{4, 5+6}=4.',
              'Pass 2 & Pass 3: Re-check all 5 edges — no label decreases further (early termination!).',
              'Negative-cycle check (Pass 4): If any edge (u, v) still satisfies λ(u) + w(u, v) < λ(v), a reachable negative-weight cycle exists (none here).',
            ],
            conclusion:
              'True shortest distances are λ(s)=0, λ(b)=5, λ(a)=2 (via s→b→a), λ(c)=4 (via s→b→a→c). Dijkstra would have permanently settled a at λ(a)=4 on Step 2 and returned the wrong answer λ(c)=6.',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Course Lecture 6-Vertex Undirected Graph (A..F) & 8-Vertex Directed Variant (A..H)',
            setup:
              'Verify two additional Dijkstra networks from the course Extremal Problems lecture: (a) Undirected {A..F} with {A,B}=7, {A,C}=9, {A,F}=14, {B,C}=10, {B,D}=15, {C,D}=11, {C,F}=2, {D,E}=6, {E,F}=9; (b) Directed {A..H} with A→B(1), A→C(1), A→D(1), B→E(2), C→E(3), C→G(4), D→G(2), E→F(6), E→H(8), F→G(7), G→H(4).',
            steps: [
              'Part (a) Undirected A..F: Step 1 (A ACTUAL): B=7, C=9, F=14. Step 2 (B ACTUAL, λ=7): D=7+15=22. Step 3 (C ACTUAL, λ=9): F improves 14→9+2=11; D improves 22→9+11=20! Step 4 (F ACTUAL, λ=11): E=11+9=20.',
              'Part (a) Result: λ(A)=0, λ(B)=7, λ(C)=9, λ(F)=11, λ(D)=20 (A→C→D), λ(E)=20 (A→C→F→E). Try stepping through this exact graph in the Dijkstra, MST & Max-Flow Lab!',
              'Part (b) Directed A..H: A→B(1), C(1), D(1); then B sets λ(E)=3, C sets λ(G)=5, D improves λ(G) from 5→3; E sets λ(F)=9 and λ(H)=11; finally G (λ=3) relaxes G→H(4) to improve λ(H) from 11 down to 3 + 4 = 7!',
            ],
            conclusion:
              'Notice the sensitivity to a single arc weight: changing the final arc weight from 9 (Ticket 2 Exam, λ=11 via 0→1→4→7) to 4 (Lecture A..H) flips the shortest path to A → D → G → H with total weight λ(H) = 7.',
          },
          {
            type: 'callout',
            label: 'Common Pitfall',
            items: [
              'Why Dijkstra fails on negative edges: If A→B has weight 5, A→C has weight 2, and B→C has weight −4, Dijkstra settles C at cost 2 permanently and misses the true shortest path A→B→C of cost 1. Use Bellman-Ford whenever any edge weight is negative.',
              'In Ford–Fulkerson Max-Flow (Q1), remember backward residual edges allow redistributing/cancelling flow along an earlier arc (e.g., increasing diamond flow from 1 to 2 by reversing edge x→y).',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Keep the ledger, not the answer: one column per vertex holding λ(v) and its state, with ACTUAL and OUT written in the row where each minimum is chosen. The step rows are what carry the marks — the Dijkstra, MST & Max-Flow lab replays exactly those rows (“Step n — ACTUAL / OUT vertex …”) over five course presets including this ticket’s own 0 → 7 network, and the source picker lets you re-run it from another corner to check your ordering against the λ table.',
              'Give the reason for the greedy rule in one line before the table starts: every weight is ≥ 0, so any other route to the chosen vertex must leave the settled set through an edge of cost at least λ, which cannot make it smaller — therefore that label is final. That sentence answers the “why does it work” half; the arithmetic alone does not.',
              'Make the failure case numeric instead of verbal: with A→B = 5, A→C = 2 and B→C = −4, the algorithm settles C at 2 and never returns to it, while the true cost is 1. Name the replacement in the same breath — Bellman–Ford relaxes every edge in n − 1 passes and reports a negative cycle if a further pass still improves a label, and Floyd–Warshall gives all pairs at once.',
              'Read the path back out of the predecessor column and check its shape: the chosen predecessors must form a tree rooted at the source — one entry per reached vertex, no cycle — and re-summing the weights along that path must reproduce λ. On an unweighted graph, say so and use BFS instead: Dijkstra with every weight equal to 1 is BFS with extra columns and wasted minutes.',
            ],
          },
        ],
      },
      {
        id: 't2-q3',
        number: 3,
        title: 'Operations with sets. Examples.',
        kind: 'theory',
        estimatedPages: 1.5,
        summary:
          'Fundamental set operations, Cartesian product and power sets, Boolean algebra of sets (De Morgan & Distributive laws with element-chasing proof), Inclusion-Exclusion Principle, and worked cardinality problems.',
        labLink: 'boolean',
        sections: [
          {
            type: 'definition',
            title: 'Set Operations over a Universal Set U',
            body: 'Let U be a universal set and A, B ⊆ U. Every set operation is defined formally via set-builder comprehension using propositional logic connectives:',
            bullets: [
              'Union: A ∪ B = {x ∈ U | x ∈ A ∨ x ∈ B}.',
              'Intersection: A ∩ B = {x ∈ U | x ∈ A ∧ x ∈ B}. Sets are disjoint if A ∩ B = ∅.',
              'Set Difference (Relative Complement): A \\ B = {x ∈ U | x ∈ A ∧ x ∉ B} = A ∩ B̄.',
              'Symmetric Difference: A △ B = (A \\ B) ∪ (B \\ A) = (A ∪ B) \\ (A ∩ B) = {x | x ∈ A ⊕ x ∈ B}.',
              'Complement: Ā = U \\ A = {x ∈ U | x ∉ A}.',
              'Power Set: 𝒫(A) = {S | S ⊆ A}, with cardinality |𝒫(A)| = 2^{|A|}.',
              'Cartesian Product: A × B = {(a, b) | a ∈ A ∧ b ∈ B}, with |A × B| = |A| · |B|.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't2-venn',
          },
          {
            type: 'theorem',
            title: 'De Morgan’s Laws & Inclusion-Exclusion Principle',
            statement:
              '(1) (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ and (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ.  (2) For finite sets: |A ∪ B| = |A| + |B| − |A ∩ B|, and |A ∪ B ∪ C| = |A| + |B| + |C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|.',
            proof: [
              'Proof of (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ by double inclusion (element chasing):',
              'x ∈ (A ∪ B)ᶜ ⇔ x ∉ (A ∪ B) ⇔ ¬(x ∈ A ∨ x ∈ B).',
              'By propositional De Morgan’s law, ¬(x ∈ A ∨ x ∈ B) ⇔ (x ∉ A) ∧ (x ∉ B) ⇔ (x ∈ Aᶜ) ∧ (x ∈ Bᶜ) ⇔ x ∈ Aᶜ ∩ Bᶜ.',
              'Since each step is a bidirectional logical equivalence (⇔), both inclusions hold simultaneously. Q.E.D.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example 1 — Concrete Computation over U = {1, 2, 3, 4, 5, 6, 7}',
            setup: 'Let A = {1, 2, 3, 4} and B = {3, 4, 5, 6}.',
            steps: [
              'A ∪ B = {1, 2, 3, 4, 5, 6}; A ∩ B = {3, 4}.',
              'A \\ B = {1, 2}; B \\ A = {5, 6}; A △ B = {1, 2, 5, 6}.',
              'Ā = {5, 6, 7}; B̄ = {1, 2, 7}; (A ∪ B)ᶜ = {7} = Ā ∩ B̄ ✓.',
              'Power set size |𝒫(A)| = 2⁴ = 16; Cartesian product size |A × {x, y}| = 4 × 2 = 8 ordered pairs.',
            ],
            conclusion:
              'Check Inclusion-Exclusion: |A ∪ B| = 4 + 4 − 2 = 6 ✓.',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Three-Set Inclusion-Exclusion Survey Problem',
            setup:
              'Among 100 CS students: 60 know Python (P), 50 know C++ (C), 40 know SQL (S); 25 know P∩C, 20 know P∩S, 15 know C∩S, and 8 know all three.',
            steps: [
              'Apply 3-set formula: |P ∪ C ∪ S| = 60 + 50 + 40 − 25 − 20 − 15 + 8 = 150 − 60 + 8 = 98.',
              'Students knowing NONE of the three languages: |U \\ (P ∪ C ∪ S)| = 100 − 98 = 2.',
              'Students knowing ONLY Python: |P| − |P∩C| − |P∩S| + |P∩C∩S| = 60 − 25 − 20 + 8 = 23.',
            ],
            conclusion: '98 students know at least one language, 2 know none, and 23 know Python exclusively.',
          },
          {
            type: 'example',
            title: 'Worked Example 3 — Power Set Identity Proof vs. Counterexample',
            setup:
              'Test whether (a) 𝒫(A ∩ B) = 𝒫(A) ∩ 𝒫(B) and (b) 𝒫(A ∪ B) = 𝒫(A) ∪ 𝒫(B) hold for arbitrary sets A and B.',
            steps: [
              'Part (a) — TRUE (Element-Chasing Proof): For any subset X, X ∈ 𝒫(A ∩ B) ⇔ X ⊆ A ∩ B ⇔ (X ⊆ A ∧ X ⊆ B) ⇔ (X ∈ 𝒫(A) ∧ X ∈ 𝒫(B)) ⇔ X ∈ 𝒫(A) ∩ 𝒫(B).',
              'Part (b) — FALSE (Counterexample): Let A = {1} and B = {2}. Then A ∪ B = {1, 2}, so 𝒫(A ∪ B) = {∅, {1}, {2}, {1, 2}} (size 4).',
              'Meanwhile 𝒫(A) ∪ 𝒫(B) = {∅, {1}} ∪ {∅, {2}} = {∅, {1}, {2}} (size 3). The mixed subset {1, 2} belongs to 𝒫(A ∪ B) but NOT to 𝒫(A) ∪ 𝒫(B).',
            ],
            conclusion:
              'In general 𝒫(A) ∪ 𝒫(B) ⊆ 𝒫(A ∪ B), with equality if and only if A ⊆ B or B ⊆ A.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Read every operation as three yes/no answers. An element of U is asked “in A?”, “in B?”, “in C?”, so three sets split U into 2³ = 8 regions and each operation is just a rule for those ✓/✗ triples. That is why “check the picture” can be a proof: a law holds for all sets iff it holds in all eight regions, and one region where the two columns disagree is already a counterexample universe.',
              'Never treat ∖ as a new connective — rewrite it first: A \\ B = A ∩ B̄, so the test for A ∖ B is just “in A AND NOT in B”, and A △ B = (A \\ B) ∪ (B \\ A) is “in A XOR in B”. Then De Morgan, distributivity and the complement-as-difference identity U ∖ A = Aᶜ follow from the propositional rules you already use. Worked Example 1 publishes A \\ B = {1, 2}, B \\ A = {5, 6}, Ā = {5, 6, 7}, (A ∪ B)ᶜ = {7} = Ā ∩ B̄ on U = {1…7}; reproduce those four lines before trusting a shortcut.',
              'Memorise the four traps by the region that kills them. A ∖ (B ∩ C) = (A ∖ B) ∩ (A ∖ C) fails in A ∩ B ∩ C̄ and in A ∩ B̄ ∩ C — ∖ only reaches through a connective by flipping it (∪ → ∩, ∩ → ∪). A ∖ B = B ∖ A fails wherever exactly one of A, B holds. (A ∪ B) ∖ (A ∪ C) throws away all of A while A ∪ (B ∖ C) keeps it. And (A ∩ B)ᶜ = Aᶜ ∩ Bᶜ is the swapped-connective version of De Morgan — same four regions, opposite claim.',
              'Count before you calculate: |A ∪ B| = |A| + |B| − |A ∩ B| and the three-set version must land on the union you can actually list, Worked Example 1’s 4 + 4 − 2 = 6. Likewise |𝒫(A)| = 2^{|A|} (so 𝒫({}) has exactly one member, the empty set) and |A × B| = |A| · |B| counts ORDERED pairs, so (1, 3) and (3, 1) are two different members — list them when the sets are small and the mistake cannot hide.',
              'The Interactive Lab linked from this ticket (the “Boolean ANF & Post” tab) ends with a sets bench: tap elements between A, B, C and watch the eight region counts, type an expression in ASCII (“A - (B + C)’” works) and read the ✓/✗ arithmetic per element, then tap any of the sixteen laws and traps to see the region table prove or refute it and hand you a counterexample U, A, B, C.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    code: 'Ticket 03',
    shortTitle: 'Connected/Euler Graphs, Coloring, Incidence Matrix & Logic Ops',
    domainTags: ['Eulerian & Coloring', 'Incidence Matrix', 'Propositional Logic'],
    questions: [
      {
        id: 't3-q1',
        number: 1,
        title: 'Connected graphs. Euler graphs. Graphs coloring.',
        kind: 'theory',
        estimatedPages: 2.0,
        summary:
          'Connectivity, bridges, articulation points, Euler’s 1736 Theorem with necessity & sufficiency proof sketch, Hierholzer’s linear algorithm, chromatic number χ(G), Brooks’ & Four Color Theorems, and worked greedy coloring.',
        labLink: 'spatial3d',
        sections: [
          {
            type: 'definition',
            title: 'Connected Graphs, Cut-Vertices & Bridges',
            body: 'An undirected graph G = (V, E) is connected if for every pair of vertices u, v ∈ V there exists a path from u to v. Otherwise G splits uniquely into k ≥ 2 maximal connected subgraphs called connected components.',
            bullets: [
              'Bridge (Cut-Edge): An edge e ∈ E whose removal strictly increases the number of connected components. Fact: e is a bridge iff e lies on NO cycle of G.',
              'Articulation Point (Cut-Vertex): A vertex v ∈ V whose removal (along with incident edges) disconnects G. A connected graph with ≥ 3 vertices and no cut-vertices is 2-connected (biconnected).',
              'Vertex Connectivity κ(G) and Edge Connectivity λ(G): Minimum vertices / edges to remove to disconnect G. Whitney’s Inequality: κ(G) ≤ λ(G) ≤ δ(G) (minimum vertex degree).',
            ],
          },
          {
            type: 'theorem',
            title: 'Euler’s Theorem (1736) — Eulerian Circuits and Trails',
            statement:
              'A connected multigraph G (with at least one edge) has an Eulerian circuit (closed trail visiting every edge exactly once) if and only if EVERY vertex has even degree. It has an open Eulerian trail (starting at u and ending at v ≠ u) if and only if EXACTLY TWO vertices have odd degree.',
            proof: [
              'Why even degrees are required (⇒): As you walk around an Eulerian circuit, every time you enter a vertex you must also leave it, using 2 edges each visit. At the start vertex you leave first (+1) and return last (+1), also adding 2. Since every edge is used once, every vertex must have an even degree d(v).',
              'How to build the circuit (⇐): If G is connected and every vertex has even degree, start anywhere and walk along unused edges until you cannot go further. Because degrees are even, you can only get stuck back at your starting vertex, forming a closed loop C₁.',
              'If edges remain unused, pick a vertex w on C₁ that still touches unused edges, walk another closed loop C₂ from w, and splice C₂ into C₁. Repeat until all edges are covered.',
            ],
          },
          {
            type: 'definition',
            title: 'Proper Graph Coloring & Chromatic Number χ(G)',
            body: 'A proper k-coloring of a loopless graph G = (V, E) is a mapping c : V → {1, 2, …, k} such that c(u) ≠ c(v) for every edge {u, v} ∈ E. The chromatic number χ(G) is the smallest integer k for which G admits a proper k-coloring.',
            formula: 'ω(G) ≤ χ(G) ≤ Δ(G) + 1',
            bullets: [
              'Clique lower bound: χ(G) ≥ ω(G) (size of largest complete subgraph). For complete graphs, χ(K_n) = n.',
              'Bipartite characterization: χ(G) = 2 (for G with ≥ 1 edge) ⇔ G is bipartite ⇔ G contains NO odd cycles.',
              'What "bipartite" really demands: V splits into two INDEPENDENT sets V₁ ⊎ V₂ with every edge crossing them. The choice is made per component — c edge-bearing components give 2^c bipartitions (each may swap sides) and every isolated vertex may go either way — and an edgeless graph is bipartite with χ = 1, which is exactly why the "χ(G) = 2" clause needs ≥ 1 edge.',
              'Cycles & Wheels: χ(C_{2k}) = 2, χ(C_{2k+1}) = 3; Wheel W_n = C_n + hub (which has n + 1 vertices total: n rim + 1 hub) satisfies χ(W_{2k}) = 3 and χ(W_{2k+1}) = 4.',
              'Brooks’ Theorem: For connected G other than K_n or an odd cycle, χ(G) ≤ Δ(G).',
              'Four Color Theorem (Appel & Haken, 1976): Every loopless planar graph satisfies χ(G) ≤ 4.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't3-euler-color',
          },
          {
            type: 'example',
            title: 'Worked Example — Computing χ(W₅) and Applying Greedy Welsh–Powell Coloring',
            setup:
              'Determine the exact chromatic number of Wheel W₅ (outer 5-cycle v₁–v₂–v₃–v₄–v₅–v₁ plus central hub h adjacent to all five rim vertices).',
            steps: [
              'Lower bound on rim: The outer cycle C₅ is an odd cycle, so it cannot be 2-colored (trying C1–C2–C1–C2 forces v₅ adjacent to both C1 and C2 → requires C3). Thus rim alone needs ≥ 3 colors.',
              'Hub constraint: Central hub h is adjacent to every rim vertex, so h cannot share any of the 3 rim colors → requires a 4th color C4. Hence χ(W₅) ≥ 4.',
              'Explicit valid 4-coloring (Figure 3.1): c(v₁)=C1, c(v₂)=C2, c(v₃)=C1, c(v₄)=C2, c(v₅)=C3, c(h)=C4. Verify zero conflicting edges → χ(W₅) ≤ 4.',
            ],
            conclusion: 'Combining lower and upper bounds proves χ(W₅) = 4.',
          },
          {
            type: 'definition',
            title: 'Planar Graphs, Euler’s Formula, Kuratowski’s Theorem & Planar Duals (Course Lecture Supplement)',
            body: 'A graph G is planar if it can be drawn in the Euclidean plane without any two edges crossing (except at shared endpoints). Planar embeddings partition the plane into r regions (faces), including the single unbounded exterior region.',
            formula: 'Euler’s Formula: r = e − v + 2   ⇒   e ≤ 3v − 6 (general planar)  &  e ≤ 2v − 4 (triangle-free planar)',
            bullets: [
              'Kuratowski’s Theorem (1930): A finite graph is NONPLANAR if and only if it contains a subgraph homeomorphic to K₅ (complete graph on 5 vertices) or K₃,₃ (Three Houses & Three Utilities bipartite graph) via elementary subdivisions.',
              'Proof K₃,₃ is Nonplanar: K₃,₃ has v = 6, e = 9 and is bipartite (contains no triangles C₃). Any triangle-free planar graph must satisfy e ≤ 2v − 4 = 8, contradicting e = 9. Similarly K₅ has v = 5, e = 10 > 3(5) − 6 = 9.',
              'Map Coloring ↔ Planar Dual Graph: Place one vertex inside every map region and connect two dual vertices whenever their regions share a border segment. Coloring the countries of any planar map is equivalent to proper vertex coloring of its planar dual (guaranteed ≤ 4 colors by the Four Color Theorem).',
              'Point contact is NOT adjacency: two regions that meet only at a single point (the classic Four Corners corner where Utah and New Mexico touch) get NO dual edge, because a dual edge needs a whole border segment. Adding the edge anyway can push χ from 3 to 4 and destroy planarity of the dual.',
              'Bridges turn duals into pseudographs: an edge that is a bridge borders the SAME region on both sides, so it contributes a SELF-LOOP in G*. The dual is a simple graph exactly when G is 2-connected — and the counts always swap as v* = r, e* = e, r* = v, so (G*)* ≅ G for a connected plane graph.',
              'Classical Eulerian Puzzle (Mohammed’s Scimitars): Every vertex has even degree (2 or 4), so the entire intertwined two-blade figure can be traced in one continuous closed stroke without lifting the pen.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 'sup-planar-kuratowski',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Hierholzer’s Algorithm Building an Eulerian Circuit by Splicing Loops',
            setup:
              'Construct an explicit Eulerian circuit in a 5-vertex bowtie-plus-triangle graph V = {a, b, c, d, e} with edges {a,b}, {b,c}, {c,a}, {c,d}, {d,e}, {e,c} (6 edges).',
            steps: [
              'Check degrees: d(a)=2, d(b)=2, d(c)=4, d(d)=2, d(e)=2. Connected and every d(v) is even ⇒ Eulerian circuit exists!',
              'Loop 1 from a: walk unused edges a → b → c → a. Unused edges remain at vertex c: {c,d}, {d,e}, {e,c}.',
              'Loop 2 from c: walk unused edges c → d → e → c.',
              'Splice Loop 2 into Loop 1 at vertex c: a → b → (c → d → e → c) → a.',
            ],
            conclusion:
              'Eulerian circuit a → b → c → d → e → c → a traverses all 6 edges exactly once in O(|E|) linear time.',
          },
          {
            type: 'example',
            title: 'Worked Example 3 — Checking Planarity of Cube Q₃ via Euler’s Formula',
            setup:
              'Verify that the 3-dimensional cube Q₃ (|V| = 8, |E| = 12) is planar and compute its face count r.',
            steps: [
              'Check triangle-free necessary condition: Q₃ is bipartite (all cycles have even length ≥ 4), so e ≤ 2v − 4 requires 12 ≤ 2(8) − 4 = 12 (tight equality!).',
              'Construct explicit crossing-free drawing (Schlegel projection, as in Figure 12.1 right): draw one square face nested inside the opposite square face and connect corresponding corners with 4 radial edges.',
              'Count regions by Euler’s Formula: r = e − v + 2 = 12 − 8 + 2 = 6 faces (matching the 6 square faces of a 3D cube — 5 bounded regions plus 1 unbounded exterior region!).',
            ],
            conclusion:
              'Every convex 3D polyhedron (tetrahedron K₄, cube Q₃, octahedron, dodecahedron, icosahedron) projects to a planar graph obeying v − e + r = 2. Explore these interactively in the 3D Polyhedra & Graphs lab!',
          },
          {
            type: 'example',
            title: 'Worked Example 4 — Petersen Graph Non-Planarity, Dual Polyhedra & Chromatic Jump (χ=3 → χ=4)',
            setup:
              'Analyze three flagship examples from the course Planar Graphs & Coloring lecture: (a) the 10-vertex Petersen Graph, (b) Dual Polyhedra (Cube Q₃ ↔ Octahedron), and (c) adding a single chord to raise χ from 3 to 4.',
            steps: [
              'Petersen Graph (|V| = 10, |E| = 15, 3-regular, girth 5): The triangle bound e ≤ 3v − 6 = 24 is satisfied, so it says nothing here. With girth g = 5 the applicable bound is e ≤ g/(g − 2) · (v − 2) = (5/3) · 8 = 13⅓, and 15 > 13⅓ already rules planarity out. Kuratowski’s Theorem names the structural obstruction: deleting one vertex and its 3 edges leaves a 9-vertex subgraph homeomorphic to K₃,₃ (via elementary subdivisions).',
              'Dual Polyhedron Rule (G*): Place one dual vertex at the center of each face of a planar polyhedron and join dual vertices whose faces share an edge. Cube Q₃ (v=8, e=12, r=6) has dual Octahedron (v*=6, e*=12, r*=8); Tetrahedron K₄ (v=4, e=6, r=4) is SELF-DUAL! Toggle "Show Dual G*" in the 3D Polyhedra & Graphs lab to inspect both live.',
              'Chromatic Sensitivity (Course Lecture G vs. H): G is the 7-vertex wheel — rim cycle a–b–c–d–e–f–a plus a hub g adjacent to all six rim vertices. The even rim 2-colors (a, c, e = 1; b, d, f = 2) and g takes colour 3, so χ(G) = 3. Add the single distance-2 rim chord {a, c}: the rim splits into a 3-cycle a–b–c–a and a 5-cycle a–c–d–e–f–a, so the rim needs 3 colours (a=1, b=2, c=3, d=1, e=2, f=3) and the hub g, adjacent to all six rim vertices, is pushed to a 4th — χ(H) = 4.',
              'Mohammed’s Scimitars (Course Eulerian Puzzle): All 11 vertices have even degrees — four of degree 2 (a, c, j, k) and seven of degree 4 (b, d, e, f, g, h, i), so ∑deg = 4·2 + 7·4 = 36 = 2 · 18 edges — giving the single closed stroke a→b→d→g→h→j→i→h→k→g→f→d→c→b→e→i→f→e→a.',
            ],
            conclusion:
              'Always remember: e ≤ 3v − 6 is NECESSARY for planarity, NOT sufficient — and when the graph has no short cycles the sharper girth bound e ≤ g/(g − 2) · (v − 2) is the one to cite. The Petersen graph passes e ≤ 3v − 6 but breaks the girth-5 bound (15 > 13⅓), and Kuratowski’s Theorem names the obstruction: a K₃,₃ subdivision.',
          },
          {
            type: 'callout',
            label: 'Engineering Application',
            items: [
              'Bioinformatics (DNA Genome Assembly): Short DNA sequencing reads become edges of a De Bruijn graph; reconstructing the genome reduces to finding an Eulerian trail.',
              'Printed Circuit Board (PCB) Layout: Single-layer copper traces must form a planar embedding without short-circuiting crossings; nonplanar K₅/K₃,₃ subcircuits force multi-layer PCBs with vias.',
              'Compiler Register Allocation (Chaitin’s Algorithm) & Exam Timetabling: Conflicting variables or exams form edges in an interference graph; k-coloring assigns CPU registers or time slots.',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Labs → “Graph Metrics, Digraphs, Plane Maps & Hamilton Walks” → Plane Map & Dual Workbench: drag any vertex and the boundary walks, region count r and the Euler check recompute on every move.',
              'Load Cube Q₃ and switch on the dual: 6 dual vertices (one per square face), 12 dual edges, and r* = 12 − 6 + 2 = 8 regions — the octahedron.',
              'Load K₅: the pentagram drawing shows 5 crossings. Dragging cannot clear them, and “this drawing is messy” is not the proof of non-planarity — the proof is Kuratowski (or the girth bound). A crossing-free drawing proves planarity; a crossing in one drawing proves nothing.',
              'Load Path P₄ for both degenerate rules at once: a tree has r = 1, so the face boundary walks each bridge twice (Σ d(face) = 6 = 2e), and every bridge becomes a self-loop on the single dual vertex.',
              'Labs → “Torus & Genus Bench”: K₃,₃ drawn on a sheet whose opposite edges are glued needs only 3 regions — v − e + r = 6 − 9 + 3 = 0. On a flat sheet the same formula must give 2, so the missing 2 is exactly one handle (χ = 2 − 2g with g = 1).',
              'The counting bound is about the surface, not the graph: a torus allows e ≤ 3v instead of e ≤ 3v − 6, which is why K₇ (e = 21 = 3·7, fourteen triangles) fits on a donut and K₈ (e = 28 > 24) cannot. Write “planar” only for the flat sheet — that is what the exam asks.',
            ],
          },
        ],
      },
      {
        id: 't3-q2',
        number: 2,
        title: 'Construct incidence matrix for a given graph.',
        kind: 'practical',
        estimatedPages: 1.7,
        summary:
          'Constructing |V|×|E| incidence matrices for both undirected and directed graphs, the self-loop column convention, column/row sum invariants, algebraic connection B·Bᵀ = D + A (undirected) and B·Bᵀ = L = D − A_undir (graph Laplacian for directed), the rank formulas n − c (oriented) and n − b (unoriented), and worked problems.',
        labLink: 'graphProps',
        sections: [
          {
            type: 'definition',
            title: 'Incidence Matrix Rules (Undirected vs. Directed)',
            body: 'For a graph G = (V, E) with n vertices and m edges, the incidence matrix B is an n × m table showing which vertices touch which edges.',
            bullets: [
              'Undirected Graph: Write 1 if vertex v_i touches edge e_j, 2 for a self-loop, and 0 otherwise. Quick check: EVERY column sums to 2, and Row i sums to d(v_i).',
              'Directed Graph (loopless): Write −1 for the start point (tail) of the arrow, +1 for the end point (head), and 0 otherwise. Quick check: EVERY column sums to 0 (−1 + 1 = 0); count of −1s in row i is d⁺(v_i), and count of +1s is d⁻(v_i).',
              'Bonus fact: For a simple loopless directed graph (no parallel/antiparallel arcs), multiplying B·Bᵀ produces the symmetric Graph Laplacian L = D − A_undir of the underlying undirected graph, regardless of arc orientation.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't3-incidence',
          },
          {
            type: 'solution',
            title: 'Step-by-Step Worked Construction — Undirected B(G₁) and Directed B(G₂)',
            problem:
              'Using Figure 3.2 with V = {v₁, v₂, v₃, v₄} and 5 edges e₁=(v₁,v₂), e₂=(v₁,v₃), e₃=(v₃,v₂), e₄=(v₂,v₄), e₅=(v₄,v₃), build (a) the 4×5 undirected incidence matrix B(G₁), (b) the 4×5 directed incidence matrix B(G₂), and (c) check the row and column sums.',
            steps: [
              {
                label: 'Step 1 — Fill columns of B(G₁) edge-by-edge',
                detail:
                  'e₁={v₁,v₂} → col [1,1,0,0]ᵀ; e₂={v₁,v₃} → [1,0,1,0]ᵀ; e₃={v₂,v₃} → [0,1,1,0]ᵀ; e₄={v₂,v₄} → [0,1,0,1]ᵀ; e₅={v₃,v₄} → [0,0,1,1]ᵀ.',
              },
              {
                label: 'Step 2 — Check column and row sums of B(G₁)',
                detail:
                  'Every column sums to 2. Row sums give d(v₁)=2, d(v₂)=3, d(v₃)=3, d(v₄)=2. Total sum = 10 = 2|E| ✓.',
              },
              {
                label: 'Step 3 — Fill columns of B(G₂) using start = −1, end = +1',
                detail:
                  'e₁: v₁→v₂ ⇒ [−1, +1, 0, 0]ᵀ; e₂: v₁→v₃ ⇒ [−1, 0, +1, 0]ᵀ; e₃: v₃→v₂ ⇒ [0, +1, −1, 0]ᵀ; e₄: v₂→v₄ ⇒ [0, −1, 0, +1]ᵀ; e₅: v₄→v₃ ⇒ [0, 0, +1, −1]ᵀ.',
              },
              {
                label: 'Step 4 — Check column sums and dot products',
                detail:
                  'Every column of B(G₂) sums to 0. Dot product of Row 2 with itself = (+1)² + (+1)² + (−1)² = 3 = d(v₂). Dot product of Row 1 and Row 2 = (−1)(+1) = −1 (showing edge e₁ links v₁ and v₂ in the underlying undirected graph).',
                math: 'B(G₂)·B(G₂)ᵀ = D − A_undir = L (Graph Laplacian)',
              },
            ],
            finalAnswer:
              'Both 4×5 incidence matrices are shown below with all column-sum and degree checks passing.',
          },
          {
            type: 'table',
            caption: 'Undirected Incidence Matrix B(G₁) — Every Column Sums to 2',
            variant: 'matrix',
            highlightLastRow: true,
            headers: ['B(G₁)', 'e₁', 'e₂', 'e₃', 'e₄', 'e₅', 'Row ∑ = d(v)'],
            rows: [
              ['v₁', '1', '1', '0', '0', '0', '2'],
              ['v₂', '1', '0', '1', '1', '0', '3'],
              ['v₃', '0', '1', '1', '0', '1', '3'],
              ['v₄', '0', '0', '0', '1', '1', '2'],
              ['Col ∑', '2', '2', '2', '2', '2', '10 = 2|E|'],
            ],
          },
          {
            type: 'table',
            caption: 'Directed Incidence Matrix B(G₂) — Every Column Sums to 0 (Start = −1, End = +1)',
            variant: 'matrix',
            highlightLastRow: true,
            headers: ['B(G₂)', 'e₁', 'e₂', 'e₃', 'e₄', 'e₅', 'd⁺ / d⁻'],
            rows: [
              ['v₁', '−1', '−1', '0', '0', '0', '2 / 0'],
              ['v₂', '+1', '0', '+1', '−1', '0', '1 / 2'],
              ['v₃', '0', '+1', '−1', '0', '+1', '1 / 2'],
              ['v₄', '0', '0', '0', '+1', '−1', '1 / 1'],
              ['Col ∑', '0', '0', '0', '0', '0', '5 / 5'],
            ],
          },
          {
            type: 'table',
            caption: 'Self-Loop Convention — G₃ has a loop e₁ = (v₁,v₁) plus edges {v₁,v₂}, {v₂,v₃}',
            variant: 'matrix',
            highlightLastRow: true,
            headers: ['B(G₃)', 'e₁ (loop)', 'e₂', 'e₃', 'Row ∑ = d(v)'],
            rows: [
              ['v₁', '2', '1', '0', '3'],
              ['v₂', '0', '1', '1', '2'],
              ['v₃', '0', '0', '1', '1'],
              ['Col ∑', '2', '2', '2', '6 = 2|E|'],
            ],
          },
          {
            type: 'theorem',
            title: 'Rank of an Incidence Matrix',
            statement:
              'For a graph on n vertices: the ORIENTED (−1/+1) incidence matrix has rank n − c, and the UNORIENTED (0/1) incidence matrix has rank n − b, where c = number of connected components and b = number of BIPARTITE components.',
            proof: [
              'Oriented case: each column holds one −1 and one +1, so the row sum is the zero vector and rank ≤ n − 1. On a spanning tree the tree columns are linearly independent, which lifts the bound to equality; each extra component costs one more row.',
              'Unoriented case: inside a bipartite component the rows carry exactly one dependence — add the rows on side X and subtract the rows on side Y, and every column (one endpoint per side) cancels. A component containing an ODD cycle has no such ±1 assignment, because the signs would have to alternate all the way around that cycle.',
              'Check on Figure 3.2: G₁ contains triangles, so b = 0 and rank B(G₁) = 4 − 0 = 4 (full row rank). The same vertex set oriented gives rank B(G₂) = 4 − 1 = 3 — one less, purely from the column-sum rule.',
              'Contrast pair: C₄ is bipartite and connected, so rank = 4 − 1 = 3, while K₃ has an odd cycle, so rank = 3 − 0 = 3. Same rank, opposite reasons.',
            ],
          },
          {
            type: 'callout',
            label: 'Common Pitfall',
            items: [
              'A self-loop is the one column that breaks the pattern: write 2 in the touched row for the unoriented matrix, but −1 AND +1 in the SAME row for the oriented one (so that column still sums to 0).',
              'Rows follow vertices, columns follow edges — the table is n × m. Writing m × n is the most common lost mark, because the "row sums equal degrees" check only works in the n × m layout.',
              'Renumbering vertices permutes rows and reordering edges permutes columns. Two correct incidence matrices for the same graph rarely look alike — verify the invariants, not the picture.',
              'B·Bᵀ = D + A only for the UNORIENTED matrix. The oriented product is the Laplacian D − A, and off-diagonal entries are −(number of edges joining the two vertices).',
              'Finish by adding down every column: 2s for an undirected loop-free graph, 0s for a directed one. A column summing to 1 means a missed endpoint.',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Say the size before you write a number: B is n × m — corners down the rows, arcs across the columns — so G₂ is 4 × 5 and not 5 × 4. The layout is what makes the checks work, and a transposed grid fails all three of them at once.',
              'Then read the invariants instead of re-checking entries: every column holds exactly one −1 (its tail) and one +1 (its head), every column sums to 0, and the row sums give d⁻ − d⁺. That last one is the Euler test wearing a different hat — every row summing to 0 means every corner is balanced.',
              'A self-loop is the column people get wrong: in the oriented matrix −1 and +1 land in the SAME row and cancel, so the column is all zeros, while the unoriented convention writes a 2 in that row. State which convention the answer uses, because both appear in the course texts.',
              'This question’s lab button opens Graph Metrics → “Digraphs, SCCs & Topological Order”. The Incidence B card there builds one column per arc from the plate, prints the −1/+1 pair, sums down every column and puts d⁻ − d⁺ beside each row — and tapping a corner with the Self-loop tool turns its column all zero, which is the pitfall above played out in front of you.',
            ],
          },
        ],
      },
      {
        id: 't3-q3',
        number: 3,
        title: 'Logical operations. Examples.',
        kind: 'theory',
        estimatedPages: 1.5,
        summary:
          'Complete propositional connectives (¬, ∧, ∨, ⊕, →, ↔, ↑, ↓), operator precedence, converse/inverse/contrapositive transformations, complete 8-connective truth table, and natural-language formalization examples.',
        labLink: 'boolean',
        sections: [
          {
            type: 'definition',
            title: 'Propositions and Logical Connectives',
            body: 'A proposition is a declarative sentence that is unambiguously either True (1) or False (0), never both. Compound formulas are constructed from atomic propositions p, q, r using logical operators (in standard precedence order: ¬ > ∧ > ∨ / ⊕ > → > ↔):',
            bullets: [
              'Negation (¬p): Reverses truth value.',
              'Conjunction (p ∧ q): True iff BOTH p and q are 1.',
              'Inclusive Disjunction (p ∨ q): True iff AT LEAST ONE of p, q is 1.',
              'Exclusive OR (p ⊕ q): True iff EXACTLY ONE of p, q is 1 (addition mod 2).',
              'Material Implication (p → q): "If p then q". False ONLY when premise p = 1 and conclusion q = 0! Equivalent to ¬p ∨ q.',
              'Biconditional (p ↔ q): "p if and only if q". True iff p and q share the same truth value. Equivalent to (p → q) ∧ (q → p) and ¬(p ⊕ q).',
              'Sheffer Stroke / NAND (p ↑ q = ¬(p ∧ q)) and Peirce Arrow / NOR (p ↓ q = ¬(p ∨ q)): Each is functionally complete on its own.',
            ],
          },
          {
            type: 'table',
            caption: 'Master Truth Table of All Eight Core Logical Connectives',
            headers: ['p', 'q', '¬p', 'p ∧ q', 'p ∨ q', 'p ⊕ q', 'p → q', 'p ↔ q', 'p ↑ q (NAND)', 'p ↓ q (NOR)'],
            rows: [
              ['0', '0', '1', '0', '0', '0', '1', '1', '1', '1'],
              ['0', '1', '1', '0', '1', '1', '1', '0', '1', '0'],
              ['1', '0', '0', '0', '1', '1', '0', '0', '1', '0'],
              ['1', '1', '0', '1', '1', '0', '1', '1', '0', '0'],
            ],
          },
          {
            type: 'prose',
            heading: 'Converse, Inverse, and Contrapositive of an Implication',
            paragraphs: [
              'Given a conditional statement p → q ("If it rains, the street is wet"), three related statements arise frequently in proofs and exam questions:',
            ],
            bullets: [
              'Contrapositive (¬q → ¬p): "If the street is not wet, it did not rain." ALWAYS logically equivalent to p → q.',
              'Converse (q → p): "If the street is wet, it rained." NOT equivalent to p → q (street could be washed by a truck).',
              'Inverse (¬p → ¬q): "If it does not rain, the street is not wet." Equivalent to the converse, NOT the original implication.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example — Expressing ¬, ∧, ∨ Purely via NAND (↑)',
            setup:
              'Demonstrate functional completeness of Sheffer’s stroke p ↑ q ≡ ¬(p ∧ q) by deriving NOT, AND, and OR.',
            steps: [
              'NOT: p ↑ p = ¬(p ∧ p) = ¬p.',
              'AND: (p ↑ q) ↑ (p ↑ q) = ¬(p ↑ q) = ¬(¬(p ∧ q)) = p ∧ q.',
              'OR: (p ↑ p) ↑ (q ↑ q) = (¬p) ↑ (¬q) = ¬(¬p ∧ ¬q) = p ∨ q (by De Morgan’s Law).',
            ],
            conclusion:
              'Because {¬, ∧, ∨} generates every Boolean function, {NAND} alone can build any digital computer.',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Formalizing English Rules & Checking Validity via Contrapositive',
            setup:
              'Let s = "The server is online", b = "Backup runs", a = "Alert is sent". Formalize: (1) "The server is online only if backup runs." (2) "Unless backup runs, an alert is sent." (3) Deduce what happens when no alert is sent.',
            steps: [
              '"p only if q" always translates to p → q (NOT q → p): (1) s → b.',
              '"Unless q, r" means "if not q, then r": (2) ¬b → a (equivalently b ∨ a).',
              'Assume ¬a ("no alert is sent"). By Modus Tollens on ¬b → a and ¬a, we deduce ¬(¬b) ≡ b ("backup runs").',
              'Warning: From s → b and b, we CANNOT conclude s (that would be the fallacy of affirming the consequent!).',
            ],
            conclusion:
              'We validly conclude b ("backup runs"), whereas the server status s remains undetermined.',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Fix the precedence ladder before you read the formula: ¬ binds tightest, then ∧, then ∨ and ⊕, then →, then ↔ — so p → q ∧ r means p → (q ∧ r) and ¬p ∧ q means (¬p) ∧ q. When a question mixes → and ↔ without brackets, add them yourself and state that you did; the parse is worth more marks than the last column.',
              'Build the table one subformula at a time and let the row count be forced: n variables give 2ⁿ rows, so three variables mean 8 rows and not 6. Keep the connective columns in the order ¬, ∧, ∨, ⊕, →, ↔, ↑, ↓, then use the two identities baked into the table above as free checks — ⊕ and ↔ are complements in every row, and p → q equals ¬p ∨ q in every row. One copied row breaks both, and that is the error you want caught before the marker finds it.',
              'For any implication write all four columns beside it: p → q, the converse q → p, the inverse ¬p → ¬q and the contrapositive ¬q → ¬p, then decide equivalence by comparing columns rather than asserting it. Only the contrapositive matches the original, while the converse and the inverse match each other — “the inverse is equivalent” is where a marker stops reading.',
              'Then make the connectives physical. Labs → “Boolean ANF & Post” is driven by the output vector of f(x, y, z): tap a bit of α(f) and the Zhegalkin polynomial, the Post-class membership (T₀, T₁, S, M, L) and the Karnaugh cover all recompute at once. Labs → “Logic Gates & Circuits” builds the same function out of NAND alone, gate by gate with the intermediate signal printed, which is the functional-completeness claim of ↑ you can point at — and the basis checker on the Boolean tab names the classes a set such as {∧, ∨} is trapped in, so “complete” becomes a test rather than a sentence.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 4,
    code: 'Ticket 04',
    shortTitle: 'Undirected Graphs, Vertex Degrees & Predicates/Quantifiers',
    domainTags: ['Undirected Graphs', 'Degree Sequences', 'First-Order Logic'],
    questions: [
      {
        id: 't4-q1',
        number: 1,
        title: 'Undirected graphs. Edges and vertices.',
        kind: 'theory',
        estimatedPages: 1.6,
        summary:
          'Formal taxonomy of undirected graphs (simple, multigraph, pseudograph), order/size bounds, canonical families (K_n, C_n, P_n, K_{r,s}, Q_n), subgraphs, complement graphs, and Pigeonhole equal-degree theorem.',
        labLink: 'spatial3d',
        sections: [
          {
            type: 'definition',
            title: 'Undirected Graph Taxonomy & Structural Parameters',
            body: 'An undirected simple graph is a pair G = (V, E) where V is a finite set of vertices (order n = |V|) and E ⊆ {{u, v} | u, v ∈ V, u ≠ v} is a set of 2-element unordered subsets called edges (size m = |E|).',
            formula: '0 ≤ |E| ≤ C(n, 2) = n(n − 1) / 2   (for any simple undirected graph)',
            bullets: [
              'Simple Graph: No self-loops and no parallel (multiple) edges.',
              'Multigraph: Allows multiple parallel edges between the same pair of vertices (modeled via an incidence function ψ : E → {{u, v}}).',
              'Pseudograph: Allows BOTH parallel edges AND self-loops {v, v}.',
              'Induced Subgraph G[S]: Keeps vertex subset S ⊆ V and ALL edges of G having both endpoints in S. Spanning Subgraph: Keeps all of V with a subset E′ ⊆ E.',
              'Complement Graph Ḡ: Same vertex set V, with {u, v} ∈ E(Ḡ) iff {u, v} ∉ E(G) (for u ≠ v). Note |E(G)| + |E(Ḡ)| = n(n − 1)/2.',
            ],
          },
          {
            type: 'table',
            caption: 'Canonical Undirected Graph Families and Their Exact Invariants',
            headers: ['Family', 'Notation', 'Order |V|', 'Size |E|', 'Degrees', 'Chromatic χ'],
            rows: [
              ['Complete Graph', 'K_n', 'n', 'n(n−1)/2', '(n−1)-regular', 'n'],
              ['Cycle Graph', 'C_n (n≥3)', 'n', 'n', '2-regular', '2 (even), 3 (odd)'],
              ['Path Graph', 'P_n', 'n', 'n−1', 'two 1s, rest 2 (n≥2)', '2 (n≥2)'],
              ['Complete Bipartite', 'K_{r,s}', 'r + s', 'r · s', 's (on r), r (on s)', '2 (r,s≥1)'],
              ['n-Hypercube', 'Q_n', '2ⁿ', 'n · 2^{n−1}', 'n-regular', '2 (bipartite)'],
              ['Wheel', 'W_n = C_n + hub', 'n + 1 (n≥3)', '2n', '3 (rim), n (hub)', '3 (n even), 4 (n odd)'],
            ],
          },
          {
            type: 'diagram',
            diagramId: 't4-families',
          },
          {
            type: 'theorem',
            title: 'Pigeonhole Degree Theorem for Simple Graphs',
            statement:
              'Every simple undirected graph G with n ≥ 2 vertices contains at least two vertices having the exact same degree.',
            proof: [
              'In a simple graph on n vertices, the possible degrees of any vertex lie in the set {0, 1, 2, …, n − 1} (which has n values).',
              'However, degrees 0 and n − 1 CANNOT coexist in the same graph! If some vertex u has degree n − 1, u is adjacent to every other vertex, so NO vertex can have degree 0.',
              'Thus all n vertex degrees must fall inside either {0, 1, …, n − 2} OR {1, 2, …, n − 1} — in both cases, at most n − 1 distinct values.',
              'By the Pigeonhole Principle, assigning n vertices to at most n − 1 possible degree values forces at least two vertices to share the same degree. Q.E.D.',
            ],
          },
          {
            type: 'example',
            title: 'Worked Example — Self-Complementary Path P₄ and Bipartite 2-Coloring Check',
            setup:
              'Let G = P₄ with vertices {1, 2, 3, 4} and edges {1,2}, {2,3}, {3,4}. Construct its complement Ḡ and verify whether G is bipartite.',
            steps: [
              'Total possible pairs in K₄: C(4, 2) = 6. Since |E(P₄)| = 3, the complement Ḡ has 6 − 3 = 3 edges: {1,3}, {1,4}, {2,4}.',
              'Trace Ḡ: 2 — 4 — 1 — 3 is ALSO a 4-vertex path! Thus P₄ ≅ P̄₄ (P₄ and C₅ are the smallest nontrivial self-complementary graphs).',
              'Bipartite check on P₄: color alternately V₁ = {1, 3} (Violet) and V₂ = {2, 4} (Red). Every edge connects a Violet vertex to a Red vertex ⇒ P₄ is bipartite (contains no odd cycles).',
            ],
            conclusion:
              'Complement degrees always satisfy d_Ḡ(v) = (n − 1) − d_G(v); here (2,2,1,1) maps to (1,1,2,2).',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Labs → “3D Polyhedra & Graphs” → Tesseract Q₄: drag the “4D spin” slider and the cube-inside-a-cube pulls apart into two side-by-side cubes — 16 corners and 32 edges in both pictures, so they are two shadows of one 4D object, not two different graphs.',
              'Read Q₄ straight off the family table above rather than redrawing it: |V| = 2⁴ = 16, |E| = 4·2³ = 32, every vertex has d(v) = 4, and χ = 2 because crossing to a neighbour always flips bit parity.',
              'Q₄ is the counter-example to “a cube graph is always planar”: 32 > 2·16 − 4 = 28 breaks the triangle-free bound, so no crossing-free plane drawing exists even though Q₃ has one.',
              'Count the cells, not just the corners: Q₄ bounds 24 square faces and 8 cubic cells, so v − e + f − c = 16 − 32 + 24 − 8 = 0 — the Euler characteristic of a 3-sphere. Writing “= 2” for a 4-dimensional solid is the mark-losing mistake.',
              'Both classic tours exist here: every degree is even, so Q₄ is Eulerian (the 32-edge circuit closes), and it is Hamiltonian too (a 16-vertex cycle). The lab’s “Eulerian Circuit” and “Hamiltonian” chips trace each one.',
              'One handle is enough, though: Q₄ ≅ C₄ □ C₄ is a 4×4 grid whose rows and columns wrap, and Labs → “Torus & Genus Bench” draws all 32 edges crossing-free with 16 square regions — v − e + r = 16 − 32 + 16 = 0. “Non-planar” only means “needs a roomier surface”, never “cannot be drawn”.',
            ],
          },
        ],
      },
      {
        id: 't4-q2',
        number: 2,
        title: 'Compute degrees of vertices of a given graph.',
        kind: 'practical',
        estimatedPages: 1.8,
        summary:
          'Exact degree rules including self-loops (+2), parallel edges, pendant leaves, isolated vertices, Handshaking Lemma + Odd-Vertex Parity Corollary, full worked pseudograph computation, and Havel-Hakimi graphicality test.',
        labLink: 'graphProps',
        sections: [
          {
            type: 'theorem',
            title: 'Handshaking Lemma & Even Number of Odd-Degree Vertices',
            statement:
              'In any undirected graph (including multigraphs and pseudographs), ∑ d(v) = 2|E|. Therefore, the number of vertices with an odd degree is ALWAYS EVEN.',
            proof: [
              'Every regular edge {u, v} touches two vertices, adding +1 to d(u) and +1 to d(v) (+2 total). Every self-loop at v adds +2 to d(v). Adding all edges gives ∑ d(v) = 2|E|.',
              'Split the vertices into even-degree vertices and odd-degree vertices. Since the total sum 2|E| is even and the even vertices add up to an even number, the odd-degree vertices must also add up to an even number.',
              'A sum of odd numbers is even only when there is an EVEN number of them. So there are always 0, 2, 4, … odd-degree vertices.',
            ],
          },
          {
            type: 'diagram',
            diagramId: 't4-degrees',
          },
          {
            type: 'solution',
            title: 'Worked Problem 1 — Full Degree Table & Classification for Figure 4.2',
            problem:
              'Compute the degree d(v) of every vertex in the pseudograph G shown in Figure 4.2, label special vertices (leaf / isolated), find min degree δ(G) and max degree Δ(G), write the degree sequence, and check the Handshaking Lemma.',
            steps: [
              {
                label: 'Step 1 — Count edges carefully',
                detail:
                  'Edges: e₁=(v₁,v₁) [self-loop], e₂={v₁,v₂}, e₃={v₁,v₃}, e₄={v₂,v₃}, e₅={v₂,v₄} [top parallel], e₆={v₂,v₄} [bottom parallel], e₇={v₄,v₅}. Total |E| = 7.',
              },
              {
                label: 'Step 2 — Find each vertex degree d(v)',
                detail:
                  'd(v₁) = 2 (loop e₁) + 1 (e₂) + 1 (e₃) = 4. d(v₂) = 1 (e₂) + 1 (e₄) + 2 (parallel e₅, e₆) = 4. d(v₃) = 1 (e₃) + 1 (e₄) = 2. d(v₄) = 2 (e₅, e₆) + 1 (e₇) = 3. d(v₅) = 1 (leaf). d(v₆) = 0 (isolated).',
              },
              {
                label: 'Step 3 — Check Handshaking Lemma & Odd-Vertex Rule',
                detail:
                  'Sum = 4 + 4 + 2 + 3 + 1 + 0 = 14 = 2 × 7 = 2|E| ✓. Odd-degree vertices are {v₄, v₅}, count = 2 (even ✓).',
              },
            ],
            finalAnswer:
              'Degree sequence (highest to lowest): (4, 4, 3, 2, 1, 0); δ(G) = 0, Δ(G) = 4; ∑d(v) = 14 = 2|E|.',
          },
          {
            type: 'table',
            caption: 'Vertex-by-Vertex Degree Breakdown for Pseudograph G (Figure 4.2)',
            highlightLastRow: true,
            headers: ['Vertex', 'Touching Edges', 'Loop Bonus', 'd(v)', 'Parity', 'Type'],
            rows: [
              ['v₁', 'e₁(loop), e₂, e₃', '+2', '4', 'Even', 'Max degree Δ(G)'],
              ['v₂', 'e₂, e₄, e₅, e₆', '0', '4', 'Even', 'Max degree Δ(G)'],
              ['v₃', 'e₃, e₄', '0', '2', 'Even', 'Internal'],
              ['v₄', 'e₅, e₆, e₇', '0', '3', 'Odd', 'Cut-vertex'],
              ['v₅', 'e₇', '0', '1', 'Odd', 'Leaf (d = 1)'],
              ['v₆', '∅', '0', '0', 'Even', 'Isolated, Min δ(G)'],
              ['Total', '|E| = 7 edges', '1 loop', '14 = 2|E|', '2 odd', 'Handshaking ✓'],
            ],
          },
          {
            type: 'solution',
            title: 'Worked Problem 2 — Havel–Hakimi Graphicality Test',
            problem:
              'Determine whether the degree sequence d = (4, 3, 3, 2, 2, 2) can be realized by a simple undirected graph.',
            steps: [
              {
                label: 'Step 1 — Check parity and max bound',
                detail:
                  'Sum = 4+3+3+2+2+2 = 16 (even ✓); max degree 4 ≤ n−1 = 5 ✓.',
              },
              {
                label: 'Step 2 — Remove first entry d₁ = 4 and subtract 1 from the next 4 entries',
                detail: '(3−1, 3−1, 2−1, 2−1, 2) = (2, 2, 1, 1, 2) → sort descending → (2, 2, 2, 1, 1).',
              },
              {
                label: 'Step 3 — Remove 2 and subtract 1 from next 2 entries',
                detail: '(2−1, 2−1, 1, 1) = (1, 1, 1, 1).',
              },
              {
                label: 'Step 4 — Remove 1 and subtract 1 from next 1 entry',
                detail: '(0, 1, 1) → sort → (1, 1, 0) → remove 1 → (0, 0). All zeros reached with no negative entries!',
              },
            ],
            finalAnswer:
              'YES — (4, 3, 3, 2, 2, 2) is graphical (realizable as a simple 6-vertex, 8-edge graph).',
          },
          {
            type: 'solution',
            title: 'Worked Problem 3 — Disproving a Non-Graphical Sequence via Havel–Hakimi',
            problem:
              'Determine whether d = (5, 5, 3, 2, 2, 1) can be the degree sequence of a simple undirected graph.',
            steps: [
              {
                label: 'Step 1 — Preliminary parity & bound check',
                detail: 'Sum = 5+5+3+2+2+1 = 18 (even ✓), max degree 5 ≤ 6−1 = 5 ✓. So Handshaking alone cannot reject it!',
              },
              {
                label: 'Step 2 — First Havel–Hakimi reduction (remove 5, subtract 1 from next 5 entries)',
                detail: '(5−1, 3−1, 2−1, 2−1, 1−1) = (4, 2, 1, 1, 0).',
              },
              {
                label: 'Step 3 — Second Havel–Hakimi reduction (remove 4, subtract 1 from next 4 entries)',
                detail: '(2−1, 1−1, 1−1, 0−1) = (1, 0, 0, −1) — NEGATIVE DEGREE REACHED!',
              },
            ],
            finalAnswer:
              'NO — (5, 5, 3, 2, 2, 1) is NOT graphical! Intuitively, two vertices of degree 5 in a 6-vertex simple graph must both connect to every other vertex, forcing every remaining vertex to have degree ≥ 2 (impossible since a vertex of degree 1 exists).',
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'State the contribution rule before you count anything: an ordinary edge gives 1 to each of its two ends, every parallel edge gives another 1 on its own, and a self-loop gives 2 to the single vertex it touches. Then close with ∑d(v) = 2|E| — Figure 4.2 has 7 edges and a total of 14, so an odd total or an odd number of odd degrees means an endpoint was missed.',
              'Name the convention you are using and keep the directed case separate: the course counts a loop as 2 in d(v), while the same physical mark on a digraph contributes +1 to d⁻ and +1 to d⁺. Labs → “Graph Metrics” → “Digraphs, SCCs & Topological Order” is the contrast pair — its Figure 1.1 corner v₄ reads (3, 3) with ∑d⁻ = ∑d⁺ = 6 because that loop lands in both columns, and the two degree columns swap but the totals do not when you flip every arc.',
              'Make the isolated and pendant claims numeric: d(v) = 0 exactly when no edge touches v (v₆ above) and d(v) = 1 marks a leaf (v₅), so write the value rather than the word. A graph whose degrees are all equal is regular — say which degree — and for a k-regular graph on n vertices the handshaking sum is nk = 2|E|, which is why (3, 3, 3, 3, 3, 3, 3) dies before any drawing is attempted: 7 · 3 = 21 is odd.',
              'Run graphicality as a reduction and show every line: sort descending, remove the largest d, subtract 1 from the next d entries, re-sort, repeat — a negative entry disproves the sequence and an all-zero list proves it. The Havel–Hakimi tab loads (4,3,3,2,2,2) and (5,5,3,2,2,1) for you and prints Before / Removed / After / Explanation for each step, so you can compare your chain with the machine’s; then build the realization you get on the Build Your Own plate (up to v₁₄) and watch d(v) per corner, ∑d(v) = 2e and the parity readout follow every tap.',
            ],
          },
        ],
      },
      {
        id: 't4-q3',
        number: 3,
        title: 'Predicates and Quantifiers. Examples.',
        kind: 'theory',
        estimatedPages: 1.6,
        labLink: 'boolean',
        summary:
          'First-order predicates, domain of discourse, free vs. bound variables, universal (∀) and existential (∃, ∃!) quantifiers, quantifier De Morgan negation laws, nested quantifier order non-commutativity, and formal translations.',
        sections: [
          {
            type: 'definition',
            title: 'Predicates, Domains, and Quantifiers',
            body: 'Propositional logic cannot inspect internal structure of statements like "Every even integer > 2 is a sum of two primes." First-Order Predicate Logic introduces n-ary predicates P(x₁, …, x_n) mapping tuples from a non-empty Domain of Discourse D to {True, False}.',
            bullets: [
              'Universal Quantifier ∀x P(x): True iff P(a) is True for EVERY a ∈ D. Over finite D = {a₁, …, a_k}, ∀x P(x) ≡ P(a₁) ∧ P(a₂) ∧ … ∧ P(a_k).',
              'Existential Quantifier ∃x P(x): True iff P(a) is True for AT LEAST ONE a ∈ D. Over finite D, ∃x P(x) ≡ P(a₁) ∨ P(a₂) ∨ … ∨ P(a_k).',
              'Uniqueness Quantifier ∃!x P(x): "There exists a unique x" ≡ ∃x (P(x) ∧ ∀y (P(y) → y = x)).',
              'Free vs. Bound Variables: An occurrence of x within the scope of ∀x or ∃x is bound; otherwise it is free. A formula with zero free variables is a closed sentence with a definite truth value.',
            ],
          },
          {
            type: 'theorem',
            title: 'Generalized De Morgan Laws & Distributivity Rules for Quantifiers',
            statement:
              '¬(∀x P(x)) ≡ ∃x ¬P(x),   and   ¬(∃x P(x)) ≡ ∀x ¬P(x).  Furthermore, ∀ distributes over ∧ (∀x(P(x)∧Q(x)) ≡ ∀xP(x) ∧ ∀xQ(x)) and ∃ distributes over ∨ (∃x(P(x)∨Q(x)) ≡ ∃xP(x) ∨ ∃xQ(x)).',
            proof: [
              'To prove ¬(∀x P(x)) ≡ ∃x ¬P(x): The statement ∀x P(x) is false iff it is NOT true that P(a) holds for all a ∈ D, which means there exists at least one counterexample a₀ ∈ D for which P(a₀) is false, i.e., ¬P(a₀) is true, which is precisely ∃x ¬P(x).',
              'Warning on non-distributivity: ∀x (P(x) ∨ Q(x)) is NOT equivalent to (∀x P(x)) ∨ (∀x Q(x))! Counterexample over ℤ: Every integer is even OR odd (True), yet NOT (all integers are even OR all integers are odd) (False).',
            ],
          },
          {
            type: 'table',
            caption: 'Nested Quantifier Order Matters — Truth Comparison over ℝ',
            headers: ['Formula', 'Meaning in English', 'Truth Value over ℝ', 'Witness / Counterexample'],
            rows: [
              ['∀x ∃y (x + y = 0)', 'Every real number has an additive inverse', 'True (1)', 'Given any x, pick y = −x'],
              ['∃y ∀x (x + y = 0)', 'One fixed y cancels every real x simultaneously', 'False (0)', 'For any y, pick x = 1 − y → sum = 1 ≠ 0'],
              ['∃x ∀y (x · y = 0)', 'A single zero annihilates all real y', 'True (1)', 'Pick x = 0; then 0 · y = 0 for all y'],
              ['∀x ∃y (x · y = 1)', 'Every real number has a multiplicative inverse', 'False (0)', 'Counterexample x = 0: no y satisfies 0·y = 1'],
            ],
          },
          {
            type: 'example',
            title: 'Worked Example — Formalizing & Negating the ε-δ Definition of a Limit',
            setup:
              'Write the formal predicate-logic statement for lim_{x→a} f(x) = L and compute its exact logical negation.',
            steps: [
              'Statement: ∀ε > 0 ∃δ > 0 ∀x (0 < |x − a| < δ → |f(x) − L| < ε).',
              'Apply negation step-by-step from left to right, flipping ∀ ↔ ∃ and using ¬(P → Q) ≡ P ∧ ¬Q:',
              '¬(∀ε > 0 …) ≡ ∃ε > 0 ∀δ > 0 ∃x ¬(0 < |x − a| < δ → |f(x) − L| < ε).',
              'Simplify inner implication negation: ∃ε > 0 ∀δ > 0 ∃x (0 < |x − a| < δ ∧ |f(x) − L| ≥ ε).',
            ],
            conclusion:
              'This clean mechanical negation directly provides the blueprint for disproving a limit in real analysis.',
          },
          {
            type: 'example',
            title: 'Worked Example 2 — Rules of Inference for Quantifiers (UI, UG, EI, EG)',
            setup:
              'Given premises (1) ∀x (CS(x) → StudiesDiscrete(x)) and (2) ∃x (CS(x) ∧ LovesGraphs(x)), formally deduce ∃x (StudiesDiscrete(x) ∧ LovesGraphs(x)).',
            steps: [
              '1. ∃x (CS(x) ∧ LovesGraphs(x)) — Premise (2).',
              '2. CS(c) ∧ LovesGraphs(c) — Existential Instantiation (EI) for some fresh witness c ∈ D.',
              '3. CS(c) and LovesGraphs(c) — Simplification from Line 2.',
              '4. CS(c) → StudiesDiscrete(c) — Universal Instantiation (UI) on Premise (1) with x = c.',
              '5. StudiesDiscrete(c) — Modus Ponens on Lines 3 and 4.',
              '6. StudiesDiscrete(c) ∧ LovesGraphs(c) — Conjunction of Lines 5 and 3.',
              '7. ∃x (StudiesDiscrete(x) ∧ LovesGraphs(x)) — Existential Generalization (EG).',
            ],
            conclusion:
              'Critical ordering rule: Always apply Existential Instantiation (EI) BEFORE Universal Instantiation (UI) so the witness c is fresh and unconstrained.',
          },
          {
            type: 'callout',
            label: 'Common Pitfall',
            items: [
              'Restricted Quantification Trap: "All CS students study logic" is ALWAYS translated with IMPLICATION: ∀x (CS(x) → Logic(x)), NEVER with ∧ (which would falsely assert everyone in the universe is a CS student!).',
              'Conversely, "Some CS student studies logic" is ALWAYS translated with CONJUNCTION: ∃x (CS(x) ∧ Logic(x)), NEVER with → (which becomes vacuously true if any non-CS person exists!).',
            ],
          },
          {
            type: 'callout',
            label: 'Exam Strategy',
            items: [
              'Write the expansion out. Over D = {2, 3, 4, 5, 6} the marker wants to SEE five terms: ∀x P(x) is P(2) ∧ P(3) ∧ P(4) ∧ P(5) ∧ P(6). A universal claim is then refuted by naming ONE element and an existential proved by naming ONE element — never by an adjective such as "because it is obvious".',
              'Push ¬ inward with exactly four rules — ¬∀x φ ⇒ ∃x ¬φ, ¬∃x φ ⇒ ∀x ¬φ, ¬(P → Q) ⇒ P ∧ ¬Q, ¬(P ∧ Q) ⇒ ¬P ∨ ¬Q — and stop when every ¬ sits directly on an atom. On this course’s domain the chain ∀x (P(x) → ∃y (Q(y) ∧ x ≠ y)) takes four rewrites to ∃x (P(x) ∧ ∀y (¬Q(y) ∨ ¬(x ≠ y))); write one complete formula per line, not four rules on one line.',
              'Quantifier ORDER is a claim about dependence, not about style. ∀x (P(x) ∨ Q(x)) is true on Numbers 2–6 while (∀x P(x)) ∨ (∀x Q(x)) is false on the same domain, yet on Divisibility over {1, 2, 3, 4, 6, 12} both ∀x ∃y Dvd(x, y) and ∃y ∀x Dvd(x, y) come out true — 12 is a multiple of every element present, so there one y really does serve all x. Name the domain before you claim an order is harmless.',
              'The Interactive Lab under this ticket (the “Boolean ANF & Post” tab) ends with a predicates bench for all three domains: it unrolls each quantifier into the cases it really is, names the witness or the counterexample, hides the verdict until you commit to true or false, and re-checks its own ¬-derivation against ¬φ on the domain.',
            ],
          },
        ],
      },
    ],
  },
];
