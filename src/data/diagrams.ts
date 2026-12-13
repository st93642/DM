import type { DiagramAsset } from './types';

export const DIAGRAMS: Record<string, DiagramAsset> = {
  't1-digraph': {
    id: 't1-digraph',
    figureNumber: 'Figure 1.1',
    title: 'Directed Graph with Source, Sink, Antiparallel Arcs, and Self-Loop',
    caption:
      'Digraph G = (V, E) with |V| = 5, |E| = 9, source v₁ (d⁻ = 0), sink v₅ (d⁺ = 0), two-way arcs between v₂ and v₄, and self-loop (v₄, v₄).',
    svg: `<svg viewBox="0 0 640 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Directed graph G with 5 vertices and 9 arcs">
      <defs><marker id="arr-blue-1" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#1d4ed8"/></marker>
      <marker id="arr-teal-1" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#0f766e"/></marker></defs>
      <rect width="640" height="230" rx="10" fill="#ffffff"/>
      <line x1="94" y1="106" x2="220" y2="58" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-blue-1)"/>
      <line x1="94" y1="128" x2="220" y2="176" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-blue-1)"/>
      <line x1="244" y1="74" x2="244" y2="158" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-blue-1)"/>
      <path d="M265 46 Q340 20 406 46" fill="none" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-blue-1)"/>
      <path d="M406 60 Q340 84 265 60" fill="none" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-blue-1)"/>
      <line x1="266" y1="180" x2="404" y2="70" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-blue-1)"/>
      <line x1="446" y1="64" x2="540" y2="108" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-blue-1)"/>
      <line x1="268" y1="186" x2="538" y2="128" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-blue-1)"/>
      <path d="M416 32 C398 -2,458 -2,438 32" fill="none" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-teal-1)"/>
      <text x="428" y="14" font-family="ui-monospace, monospace" font-size="11" fill="#0f766e" font-weight="600" text-anchor="middle">loop (v₄,v₄)</text>
      <g font-family="system-ui, sans-serif" font-weight="700" font-size="14" text-anchor="middle">
        <circle cx="72" cy="118" r="22" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="72" y="123" fill="#0f172a">v₁</text>
        <text x="72" y="156" font-size="11" fill="#0f766e">Source (0, 2)</text>
        <circle cx="244" cy="52" r="22" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="244" y="57" fill="#0f172a">v₂</text>
        <text x="244" y="22" font-size="11" fill="#475569">(2, 2)</text>
        <circle cx="244" cy="184" r="22" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="244" y="189" fill="#0f172a">v₃</text>
        <text x="244" y="218" font-size="11" fill="#475569">(2, 2)</text>
        <circle cx="428" cy="52" r="22" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="428" y="57" fill="#0f172a">v₄</text>
        <text x="478" y="42" font-size="11" fill="#475569">(3, 3)</text>
        <circle cx="562" cy="118" r="22" fill="#fef3c7" stroke="#b45309" stroke-width="2.2"/><text x="562" y="123" fill="#0f172a">v₅</text>
        <text x="562" y="156" font-size="11" fill="#b45309">Sink (2, 0)</text>
      </g>
    </svg>`,
  },
  't1-fsm': {
    id: 't1-fsm',
    figureNumber: 'Figure 1.2',
    title: 'Subway Turnstile Finite-State Machine (Mealy Transducer)',
    caption:
      'Two-state sequential controller M = (S, I, O, f, g, s₀) where each arc label denotes Input / Output.',
    svg: `<svg viewBox="0 0 600 185" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Turnstile finite-state machine diagram">
      <defs><marker id="arr-ink-1" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#0f172a"/></marker></defs>
      <rect width="600" height="185" rx="10" fill="#ffffff"/>
      <line x1="32" y1="98" x2="112" y2="98" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr-ink-1)"/>
      <text x="64" y="86" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#475569" text-anchor="middle">Start (s₀)</text>
      <path d="M144 56 C120 8,200 8,176 56" fill="none" stroke="#b45309" stroke-width="2" marker-end="url(#arr-ink-1)"/>
      <text x="160" y="19" font-family="ui-monospace, monospace" font-size="11.5" text-anchor="middle" fill="#b45309" font-weight="600">Push / Alarm</text>
      <path d="M204 82 Q302 38 398 82" fill="none" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-ink-1)"/>
      <text x="302" y="52" font-family="ui-monospace, monospace" font-size="12" text-anchor="middle" fill="#0f766e" font-weight="600">Coin / Unlock</text>
      <path d="M398 114 Q302 158 204 114" fill="none" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-ink-1)"/>
      <text x="302" y="160" font-family="ui-monospace, monospace" font-size="12" text-anchor="middle" fill="#1d4ed8" font-weight="600">Push / Pass &amp; Lock</text>
      <path d="M428 56 C404 8,484 8,460 56" fill="none" stroke="#475569" stroke-width="2" marker-end="url(#arr-ink-1)"/>
      <text x="444" y="19" font-family="ui-monospace, monospace" font-size="11.5" text-anchor="middle" fill="#475569" font-weight="600">Coin / Refund</text>
      <circle cx="160" cy="98" r="42" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/>
      <text x="160" y="103" font-family="system-ui, sans-serif" font-weight="700" font-size="13.5" text-anchor="middle" fill="#0f172a">Locked</text>
      <circle cx="444" cy="98" r="42" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.4"/>
      <text x="444" y="103" font-family="system-ui, sans-serif" font-weight="700" font-size="13.5" text-anchor="middle" fill="#0f172a">Unlocked</text>
    </svg>`,
  },
  't2-flow': {
    id: 't2-flow',
    figureNumber: 'Figure 2.1',
    title: 'Flow Network with Optimal Max-Flow |f| = 19 and Saturated Min-Cut',
    caption:
      'Arc labels display flow / capacity. The dashed red cut S = {s, b}, T = {a, c, d, t} has capacity c(S, T) = c(s, a) + c(b, d) = 10 + 9 = 19, proving optimality.',
    svg: `<svg viewBox="0 0 640 240" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Flow network with max flow 19 and min cut">
      <defs>
        <marker id="arr-fn-2" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#1e3a8a"/></marker>
        <marker id="arr-sat-2" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#dc2626"/></marker>
      </defs>
      <rect width="640" height="240" rx="10" fill="#ffffff"/>
      <path d="M130 22 C160 112,298 100,298 228" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="7,5"/>
      <text x="330" y="22" fill="#dc2626" font-family="ui-monospace, monospace" font-size="11.5" font-weight="600" text-anchor="middle">Min-Cut S={s,b} | T={a,c,d,t} (Cap = 10 + 9 = 19)</text>
      <line x1="88" y1="112" x2="204" y2="62" stroke="#dc2626" stroke-width="2.8" marker-end="url(#arr-sat-2)"/><text x="130" y="74" fill="#dc2626" font-family="ui-monospace, monospace" font-weight="700" font-size="12">10/10</text>
      <line x1="88" y1="134" x2="204" y2="184" stroke="#1e3a8a" stroke-width="2.2" marker-end="url(#arr-fn-2)"/><text x="128" y="180" fill="#1e3a8a" font-family="ui-monospace, monospace" font-weight="600" font-size="12">9/10</text>
      <line x1="226" y1="74" x2="226" y2="168" stroke="#64748b" stroke-width="1.8" marker-end="url(#arr-fn-2)"/><text x="200" y="126" fill="#64748b" font-family="ui-monospace, monospace" font-size="11.5">0/2</text>
      <line x1="248" y1="52" x2="394" y2="52" stroke="#1e3a8a" stroke-width="2.2" marker-end="url(#arr-fn-2)"/><text x="321" y="44" fill="#1e3a8a" font-family="ui-monospace, monospace" font-weight="600" font-size="12" text-anchor="middle">4/4</text>
      <line x1="244" y1="64" x2="398" y2="178" stroke="#1e3a8a" stroke-width="2.2" marker-end="url(#arr-fn-2)"/><text x="340" y="114" fill="#1e3a8a" font-family="ui-monospace, monospace" font-weight="600" font-size="12">6/8</text>
      <line x1="248" y1="192" x2="394" y2="192" stroke="#dc2626" stroke-width="2.8" marker-end="url(#arr-sat-2)"/><text x="324" y="212" fill="#dc2626" font-family="ui-monospace, monospace" font-weight="700" font-size="12" text-anchor="middle">9/9</text>
      <line x1="418" y1="170" x2="418" y2="76" stroke="#1e3a8a" stroke-width="2.2" marker-end="url(#arr-fn-2)"/><text x="444" y="126" fill="#1e3a8a" font-family="ui-monospace, monospace" font-weight="600" font-size="12">5/6</text>
      <line x1="438" y1="62" x2="546" y2="112" stroke="#1e3a8a" stroke-width="2.2" marker-end="url(#arr-fn-2)"/><text x="504" y="76" fill="#1e3a8a" font-family="ui-monospace, monospace" font-weight="600" font-size="12">9/10</text>
      <line x1="438" y1="182" x2="546" y2="134" stroke="#1e3a8a" stroke-width="2.2" marker-end="url(#arr-fn-2)"/><text x="504" y="178" fill="#1e3a8a" font-family="ui-monospace, monospace" font-weight="600" font-size="12">10/10</text>
      <g font-family="system-ui, sans-serif" font-weight="700" font-size="13.5" text-anchor="middle">
        <circle cx="68" cy="123" r="20" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.2"/><text x="68" y="128">s</text>
        <circle cx="226" cy="52" r="20" fill="#ffffff" stroke="#1e3a8a" stroke-width="2"/><text x="226" y="57">a</text>
        <circle cx="226" cy="192" r="20" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="226" y="197">b</text>
        <circle cx="418" cy="52" r="20" fill="#ffffff" stroke="#1e3a8a" stroke-width="2"/><text x="418" y="57">c</text>
        <circle cx="418" cy="192" r="20" fill="#ffffff" stroke="#1e3a8a" stroke-width="2"/><text x="418" y="197">d</text>
        <circle cx="568" cy="123" r="20" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.2"/><text x="568" y="128">t</text>
      </g>
    </svg>`,
  },
  't2-dijkstra': {
    id: 't2-dijkstra',
    figureNumber: 'Figure 2.2',
    title: 'Weighted Graph and Shortest-Path Tree from Source A',
    caption:
      'Green bold edges highlight the shortest-path tree computed by Dijkstra’s algorithm: A → C → B → D → E → F with total weight 2 + 1 + 5 + 2 + 3 = 13.',
    svg: `<svg viewBox="0 0 600 205" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dijkstra shortest path tree graph">
      <rect width="600" height="205" rx="10" fill="#ffffff"/>
      <line x1="74" y1="102" x2="214" y2="44" stroke="#cbd5e1" stroke-width="2"/><text x="132" y="60" font-family="ui-monospace, monospace" font-size="13" fill="#64748b" font-weight="600">4</text>
      <line x1="214" y1="160" x2="374" y2="44" stroke="#cbd5e1" stroke-width="2"/><text x="278" y="96" font-family="ui-monospace, monospace" font-size="13" fill="#64748b" font-weight="600">8</text>
      <line x1="214" y1="160" x2="374" y2="160" stroke="#cbd5e1" stroke-width="2"/><text x="294" y="180" font-family="ui-monospace, monospace" font-size="13" fill="#64748b" font-weight="600">10</text>
      <line x1="374" y1="44" x2="524" y2="102" stroke="#cbd5e1" stroke-width="2"/><text x="456" y="62" font-family="ui-monospace, monospace" font-size="13" fill="#64748b" font-weight="600">6</text>
      <g stroke="#059669" stroke-width="3.8">
        <line x1="74" y1="102" x2="214" y2="160"/><line x1="214" y1="160" x2="214" y2="44"/>
        <line x1="214" y1="44" x2="374" y2="44"/><line x1="374" y1="44" x2="374" y2="160"/><line x1="374" y1="160" x2="524" y2="102"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="13" fill="#047857" font-weight="700">
        <text x="132" y="150">2</text><text x="195" y="106">1</text><text x="294" y="34">5</text><text x="386" y="106">2</text><text x="458" y="148">3</text>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="12.5" text-anchor="middle">
        <circle cx="74" cy="102" r="23" fill="#ecfdf5" stroke="#059669" stroke-width="2.4"/><text x="74" y="106">A:0</text>
        <circle cx="214" cy="44" r="23" fill="#ecfdf5" stroke="#059669" stroke-width="2.4"/><text x="214" y="48">B:3</text>
        <circle cx="214" cy="160" r="23" fill="#ecfdf5" stroke="#059669" stroke-width="2.4"/><text x="214" y="164">C:2</text>
        <circle cx="374" cy="44" r="23" fill="#ecfdf5" stroke="#059669" stroke-width="2.4"/><text x="374" y="48">D:8</text>
        <circle cx="374" cy="160" r="23" fill="#ecfdf5" stroke="#059669" stroke-width="2.4"/><text x="374" y="164">E:10</text>
        <circle cx="524" cy="102" r="23" fill="#ecfdf5" stroke="#059669" stroke-width="2.4"/><text x="524" y="106">F:13</text>
      </g>
    </svg>`,
  },
  't2-venn': {
    id: 't2-venn',
    figureNumber: 'Figure 2.3',
    title: 'Venn Diagrams of Fundamental Set Operations',
    caption:
      'Shaded regions illustrate Union (A ∪ B), Intersection (A ∩ B), Difference (A \\ B), and Symmetric Difference (A △ B).',
    svg: `<svg viewBox="0 0 640 135" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Venn diagrams for union, intersection, difference, and symmetric difference">
      <defs><clipPath id="clip-inter"><circle cx="222" cy="54" r="28"/></clipPath><clipPath id="clip-sym"><circle cx="542" cy="54" r="28"/></clipPath></defs>
      <rect width="640" height="135" rx="10" fill="#ffffff"/>
      <rect x="8" y="10" width="144" height="90" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
      <circle cx="62" cy="54" r="28" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.8"/><circle cx="98" cy="54" r="28" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.8"/><circle cx="62" cy="54" r="28" fill="none" stroke="#1d4ed8" stroke-width="1.8"/>
      <text x="80" y="122" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle" fill="#0f172a">Union A ∪ B</text>
      <rect x="168" y="10" width="144" height="90" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
      <circle cx="258" cy="54" r="28" fill="#a7f3d0" clip-path="url(#clip-inter)"/><circle cx="222" cy="54" r="28" fill="none" stroke="#0f766e" stroke-width="1.8"/><circle cx="258" cy="54" r="28" fill="none" stroke="#0f766e" stroke-width="1.8"/>
      <text x="240" y="122" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle" fill="#0f172a">Intersection A ∩ B</text>
      <rect x="328" y="10" width="144" height="90" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
      <circle cx="382" cy="54" r="28" fill="#fde68a"/><circle cx="418" cy="54" r="28" fill="#f8fafc"/><circle cx="382" cy="54" r="28" fill="none" stroke="#b45309" stroke-width="1.8"/><circle cx="418" cy="54" r="28" fill="none" stroke="#b45309" stroke-width="1.8"/>
      <text x="400" y="122" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle" fill="#0f172a">Difference A \ B</text>
      <rect x="488" y="10" width="144" height="90" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
      <circle cx="542" cy="54" r="28" fill="#ddd6fe"/><circle cx="578" cy="54" r="28" fill="#ddd6fe"/><circle cx="578" cy="54" r="28" fill="#f8fafc" clip-path="url(#clip-sym)"/><circle cx="542" cy="54" r="28" fill="none" stroke="#6d28d9" stroke-width="1.8"/><circle cx="578" cy="54" r="28" fill="none" stroke="#6d28d9" stroke-width="1.8"/>
      <text x="560" y="122" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle" fill="#0f172a">Symm. Diff. A △ B</text>
    </svg>`,
  },
  't3-euler-color': {
    id: 't3-euler-color',
    figureNumber: 'Figure 3.1',
    title: 'Königsberg Multigraph (Non-Eulerian) & Proper 4-Coloring of Wheel W₅',
    caption:
      'Left: All 4 landmasses have odd degree (5, 3, 3, 3), proving no Eulerian trail or circuit exists. Right: Wheel graph W₅ has an odd outer 5-cycle plus a universal hub, forcing χ(W₅) = 4.',
    svg: `<svg viewBox="0 0 640 195" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Konigsberg bridges multigraph and 4-colored wheel graph W5">
      <rect width="640" height="195" rx="10" fill="#ffffff"/>
      <text x="155" y="22" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#0f172a">Königsberg Bridges (Odd d(v): 5, 3, 3, 3)</text>
      <path d="M68 96 Q118 39 168 44" fill="none" stroke="#475569" stroke-width="2.2"/><path d="M78 96 Q133 72 168 52" fill="none" stroke="#475569" stroke-width="2.2"/>
      <path d="M68 106 Q118 162 168 158" fill="none" stroke="#475569" stroke-width="2.2"/><path d="M78 106 Q133 132 168 150" fill="none" stroke="#475569" stroke-width="2.2"/>
      <line x1="88" y1="101" x2="238" y2="101" stroke="#475569" stroke-width="2.2"/><line x1="178" y1="49" x2="245" y2="96" stroke="#475569" stroke-width="2.2"/><line x1="178" y1="154" x2="245" y2="106" stroke="#475569" stroke-width="2.2"/>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="11.5" text-anchor="middle">
        <circle cx="72" cy="101" r="20" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="72" y="105" fill="#991b1b">A(5)</text>
        <circle cx="174" cy="49" r="20" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="174" y="53" fill="#991b1b">B(3)</text>
        <circle cx="174" cy="154" r="20" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="174" y="158" fill="#991b1b">C(3)</text>
        <circle cx="252" cy="101" r="20" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="252" y="105" fill="#991b1b">D(3)</text>
      </g>
      <line x1="318" y1="18" x2="318" y2="182" stroke="#e2e8f0" stroke-dasharray="5,4"/>
      <text x="480" y="22" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#0f172a">Proper 4-Coloring of Wheel W₅ (χ = 4)</text>
      <g stroke="#475569" stroke-width="2">
        <polygon points="480,42 550,88 524,162 436,162 410,88" fill="none"/>
        <line x1="480" y1="108" x2="480" y2="42"/><line x1="480" y1="108" x2="550" y2="88"/><line x1="480" y1="108" x2="524" y2="162"/><line x1="480" y1="108" x2="436" y2="162"/><line x1="480" y1="108" x2="410" y2="88"/>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="11.5" text-anchor="middle">
        <circle cx="480" cy="42" r="16" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="480" y="46">C1</text>
        <circle cx="550" cy="88" r="16" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="550" y="92">C2</text>
        <circle cx="524" cy="162" r="16" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="524" y="166">C1</text>
        <circle cx="436" cy="162" r="16" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="436" y="166">C2</text>
        <circle cx="410" cy="88" r="16" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="410" y="92">C3</text>
        <circle cx="480" cy="108" r="16" fill="#fce7f3" stroke="#be185d" stroke-width="2"/><text x="480" y="112">C4</text>
      </g>
    </svg>`,
  },
  't3-incidence': {
    id: 't3-incidence',
    figureNumber: 'Figure 3.2',
    title: 'Undirected Graph G₁ and Oriented Digraph G₂ for Incidence Matrices',
    caption:
      'Both graphs share 4 vertices and 5 labeled edges e₁…e₅, demonstrating the unsigned {0, 1} vs. signed {−1, 0, +1} incidence conventions.',
    svg: `<svg viewBox="0 0 600 165" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Undirected graph G1 and directed graph G2 for incidence matrices">
      <defs><marker id="arr-inc-3" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#0f766e"/></marker></defs>
      <rect width="600" height="165" rx="10" fill="#ffffff"/>
      <text x="140" y="20" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#0f172a">Undirected G₁</text>
      <g stroke="#1d4ed8" stroke-width="2"><line x1="65" y1="50" x2="215" y2="50"/><line x1="65" y1="50" x2="65" y2="132"/><line x1="65" y1="132" x2="215" y2="50"/><line x1="215" y1="50" x2="215" y2="132"/><line x1="65" y1="132" x2="215" y2="132"/></g>
      <g font-family="ui-monospace, monospace" font-size="11.5" fill="#1d4ed8" font-weight="600"><text x="140" y="42" text-anchor="middle">e₁</text><text x="44" y="94">e₂</text><text x="132" y="86">e₃</text><text x="225" y="94">e₄</text><text x="140" y="150" text-anchor="middle">e₅</text></g>
      <g font-family="system-ui, sans-serif" font-weight="700" font-size="12" text-anchor="middle">
        <circle cx="65" cy="50" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="65" y="54">v₁</text>
        <circle cx="215" cy="50" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="215" y="54">v₂</text>
        <circle cx="65" cy="132" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="65" y="136">v₃</text>
        <circle cx="215" cy="132" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="215" y="136">v₄</text>
      </g>
      <line x1="300" y1="16" x2="300" y2="152" stroke="#e2e8f0" stroke-dasharray="5,4"/>
      <text x="450" y="20" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#0f172a">Directed G₂</text>
      <g stroke="#0f766e" stroke-width="2">
        <line x1="391" y1="50" x2="507" y2="50" marker-end="url(#arr-inc-3)"/><line x1="375" y1="66" x2="375" y2="114" marker-end="url(#arr-inc-3)"/>
        <line x1="389" y1="124" x2="510" y2="58" marker-end="url(#arr-inc-3)"/><line x1="525" y1="66" x2="525" y2="114" marker-end="url(#arr-inc-3)"/><line x1="509" y1="132" x2="393" y2="132" marker-end="url(#arr-inc-3)"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="11.5" fill="#0f766e" font-weight="600"><text x="450" y="42" text-anchor="middle">e₁</text><text x="354" y="94">e₂</text><text x="442" y="86">e₃</text><text x="535" y="94">e₄</text><text x="450" y="150" text-anchor="middle">e₅</text></g>
      <g font-family="system-ui, sans-serif" font-weight="700" font-size="12" text-anchor="middle">
        <circle cx="375" cy="50" r="16" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="375" y="54">v₁</text>
        <circle cx="525" cy="50" r="16" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="525" y="54">v₂</text>
        <circle cx="375" cy="132" r="16" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="375" y="136">v₃</text>
        <circle cx="525" cy="132" r="16" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="525" y="136">v₄</text>
      </g>
    </svg>`,
  },
  't4-families': {
    id: 't4-families',
    figureNumber: 'Figure 4.1',
    title: 'Common Undirected Graph Types: Simple Graph, Complete K₅, and Bipartite K₃,₂',
    caption:
      'Comparison of edge density: simple graph (4 vertices, 5 edges), complete K₅ with 5·4/2 = 10 edges, and complete bipartite K₃,₂ with 3·2 = 6 edges.',
    svg: `<svg viewBox="0 0 640 155" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Simple graph, complete graph K5, and bipartite graph K3,2">
      <rect width="640" height="155" rx="10" fill="#ffffff"/>
      <text x="100" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">Simple Graph (m = 5)</text>
      <g stroke="#1d4ed8" stroke-width="2"><line x1="50" y1="46" x2="150" y2="46"/><line x1="50" y1="46" x2="50" y2="124"/><line x1="50" y1="124" x2="150" y2="124"/><line x1="150" y1="46" x2="150" y2="124"/><line x1="50" y1="46" x2="150" y2="124"/></g>
      <g fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"><circle cx="50" cy="46" r="10"/><circle cx="150" cy="46" r="10"/><circle cx="50" cy="124" r="10"/><circle cx="150" cy="124" r="10"/></g>
      <text x="320" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">Complete K₅ (m = 10)</text>
      <g stroke="#6d28d9" stroke-width="1.8"><polygon points="320,38 370,76 350,134 290,134 270,76" fill="none"/><line x1="320" y1="38" x2="350" y2="134"/><line x1="320" y1="38" x2="290" y2="134"/><line x1="370" y1="76" x2="290" y2="134"/><line x1="370" y1="76" x2="270" y2="76"/><line x1="350" y1="134" x2="270" y2="76"/></g>
      <g fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"><circle cx="320" cy="38" r="8"/><circle cx="370" cy="76" r="8"/><circle cx="350" cy="134" r="8"/><circle cx="290" cy="134" r="8"/><circle cx="270" cy="76" r="8"/></g>
      <text x="530" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">Bipartite K₃,₂ (m = 6)</text>
      <g stroke="#0f766e" stroke-width="1.8"><line x1="475" y1="46" x2="580" y2="64"/><line x1="475" y1="46" x2="580" y2="114"/><line x1="475" y1="86" x2="580" y2="64"/><line x1="475" y1="86" x2="580" y2="114"/><line x1="475" y1="126" x2="580" y2="64"/><line x1="475" y1="126" x2="580" y2="114"/></g>
      <g fill="#ecfdf5" stroke="#0f766e" stroke-width="2"><circle cx="475" cy="46" r="8"/><circle cx="475" cy="86" r="8"/><circle cx="475" cy="126" r="8"/></g>
      <g fill="#fef3c7" stroke="#b45309" stroke-width="2"><circle cx="580" cy="64" r="8"/><circle cx="580" cy="114" r="8"/></g>
    </svg>`,
  },
  't4-degrees': {
    id: 't4-degrees',
    figureNumber: 'Figure 4.2',
    title: 'Pseudograph with Self-Loop, Parallel Edges, Pendant Leaf, and Isolated Vertex',
    caption:
      'Degree check: d(v₁)=4 (loop adds +2), d(v₂)=4 (parallel edges), d(v₃)=2, d(v₄)=3, d(v₅)=1 (leaf), d(v₆)=0 (isolated). Sum = 14 = 2|E|.',
    svg: `<svg viewBox="0 0 600 175" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pseudograph for vertex degree computation">
      <rect width="600" height="175" rx="10" fill="#ffffff"/>
      <path d="M68 72 C36 18,116 18,88 72" fill="none" stroke="#dc2626" stroke-width="2.2"/>
      <text x="78" y="22" font-family="ui-monospace, monospace" font-size="11" fill="#dc2626" font-weight="600" text-anchor="middle">loop (+2)</text>
      <line x1="78" y1="90" x2="210" y2="52" stroke="#1d4ed8" stroke-width="2.2"/><line x1="78" y1="90" x2="210" y2="138" stroke="#1d4ed8" stroke-width="2.2"/><line x1="210" y1="52" x2="210" y2="138" stroke="#1d4ed8" stroke-width="2.2"/>
      <path d="M228 46 Q296 22 364 46" fill="none" stroke="#0f766e" stroke-width="2.2"/><path d="M228 58 Q296 80 364 58" fill="none" stroke="#0f766e" stroke-width="2.2"/>
      <text x="296" y="24" font-family="ui-monospace, monospace" font-size="11" fill="#0f766e" font-weight="600" text-anchor="middle">parallel edges</text>
      <line x1="382" y1="52" x2="472" y2="130" stroke="#1d4ed8" stroke-width="2.2"/>
      <g font-family="system-ui, sans-serif" font-weight="700" font-size="12.5" text-anchor="middle">
        <circle cx="78" cy="90" r="19" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="78" y="94">v₁</text>
        <circle cx="210" cy="52" r="19" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="210" y="56">v₂</text>
        <circle cx="210" cy="138" r="19" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="210" y="142">v₃</text>
        <circle cx="382" cy="52" r="19" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="382" y="56">v₄</text>
        <circle cx="472" cy="130" r="19" fill="#fef3c7" stroke="#b45309" stroke-width="2.2"/><text x="472" y="134">v₅</text>
        <text x="472" y="164" font-size="11" fill="#b45309">Leaf (d = 1)</text>
        <circle cx="545" cy="62" r="19" fill="#f1f5f9" stroke="#64748b" stroke-width="2.2"/><text x="545" y="66">v₆</text>
        <text x="545" y="96" font-size="11" fill="#64748b">Isolated (0)</text>
      </g>
    </svg>`,
  },
  't5-tm': {
    id: 't5-tm',
    figureNumber: 'Figure 5.1',
    title: 'Single-Tape Deterministic Turing Machine Architecture',
    caption:
      'Infinite tape split into cells with symbols from {B, 0, 1}, a read/write head moving L, R, or N, and a control unit following Turing quintuples (S, Read, Next S, Write, Move).',
    svg: `<svg viewBox="0 0 620 165" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Turing machine tape and finite-state control diagram">
      <rect width="620" height="165" rx="10" fill="#ffffff"/>
      <g stroke="#334155" stroke-width="1.8" fill="#f8fafc">
        <rect x="46" y="20" width="58" height="42"/><rect x="104" y="20" width="58" height="42"/><rect x="162" y="20" width="58" height="42"/><rect x="220" y="20" width="58" height="42"/>
        <rect x="278" y="20" width="58" height="42" fill="#fef3c7" stroke="#b45309" stroke-width="2.6"/>
        <rect x="336" y="20" width="58" height="42"/><rect x="394" y="20" width="58" height="42"/><rect x="452" y="20" width="58" height="42"/><rect x="510" y="20" width="58" height="42"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="17" font-weight="700" text-anchor="middle" fill="#0f172a">
        <text x="75" y="47">…</text><text x="133" y="47">B</text><text x="191" y="47">1</text><text x="249" y="47">0</text>
        <text x="307" y="47" fill="#b45309">1</text><text x="365" y="47">1</text><text x="423" y="47">B</text><text x="481" y="47">B</text><text x="539" y="47">…</text>
      </g>
      <polygon points="307,66 297,84 317,84" fill="#b45309"/><line x1="307" y1="84" x2="307" y2="104" stroke="#b45309" stroke-width="3"/>
      <rect x="195" y="104" width="224" height="46" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/>
      <text x="307" y="124" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#1e3a8a">Control Unit (State S1)</text>
      <text x="307" y="141" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle" fill="#1d4ed8">Quintuple: S Read S′ Write (L/R/N)</text>
    </svg>`,
  },
  't6-dfa-01': {
    id: 't6-dfa-01',
    figureNumber: 'Figure 6.1',
    title: 'Minimal 3-State DFA Recognizing L = {w ∈ {0,1}* | w ends in "01"}',
    caption:
      'State s₀ is the start/reset state, s₁ remembers the last bit was "0", and accepting state s₂ (double circle) means the word ends in "01".',
    svg: `<svg viewBox="0 0 580 175" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minimal 3-state DFA accepting strings ending in 01">
      <defs><marker id="arr-d6" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#0f172a"/></marker></defs>
      <rect width="580" height="175" rx="10" fill="#ffffff"/>
      <line x1="28" y1="86" x2="88" y2="86" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr-d6)"/>
      <path d="M104 58 C88 14,148 14,132 58" fill="none" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d6)"/><text x="118" y="20" font-family="ui-monospace, monospace" font-size="12.5" font-weight="700" text-anchor="middle">1</text>
      <line x1="146" y1="86" x2="256" y2="86" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr-d6)"/><text x="201" y="76" font-family="ui-monospace, monospace" font-size="12.5" font-weight="700" text-anchor="middle">0</text>
      <path d="M272 58 C256 14,316 14,300 58" fill="none" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d6)"/><text x="286" y="20" font-family="ui-monospace, monospace" font-size="12.5" font-weight="700" text-anchor="middle">0</text>
      <line x1="314" y1="86" x2="424" y2="86" stroke="#0f766e" stroke-width="2.4" marker-end="url(#arr-d6)"/><text x="369" y="76" font-family="ui-monospace, monospace" font-size="12.5" font-weight="700" text-anchor="middle" fill="#0f766e">1</text>
      <path d="M434 110 Q368 144 306 110" fill="none" stroke="#b45309" stroke-width="2" marker-end="url(#arr-d6)"/><text x="369" y="142" font-family="ui-monospace, monospace" font-size="12.5" font-weight="700" text-anchor="middle" fill="#b45309">0</text>
      <path d="M452 114 C398 168,172 168,124 114" fill="none" stroke="#dc2626" stroke-width="2" marker-end="url(#arr-d6)"/><text x="286" y="164" font-family="ui-monospace, monospace" font-size="12.5" font-weight="700" text-anchor="middle" fill="#dc2626">1</text>
      <circle cx="118" cy="86" r="28" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="118" y="91" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₀</text>
      <circle cx="286" cy="86" r="28" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="286" y="91" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₁</text>
      <circle cx="456" cy="86" r="28" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.4"/><circle cx="456" cy="86" r="21" fill="none" stroke="#0f766e" stroke-width="1.8"/><text x="456" y="91" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₂</text>
    </svg>`,
  },
  't6-iso': {
    id: 't6-iso',
    figureNumber: 'Figure 6.2',
    title: 'Graph Isomorphism (Pentagon ≅ Pentagram) vs. Non-Isomorphism (C₆ ≇ C₃ ∪ C₃)',
    caption:
      'Left: Explicit adjacency-preserving bijection φ proves C₅ ≅ Pentagram. Right: Both graphs are 2-regular on 6 vertices with 6 edges, yet differ in connected components (1 vs. 2) and girth (6 vs. 3).',
    svg: `<svg viewBox="0 0 640 175" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Isomorphic pentagon and pentagram versus non-isomorphic 6-cycle and two triangles">
      <rect width="640" height="175" rx="10" fill="#ffffff"/>
      <text x="160" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f766e">Isomorphic: φ(1,2,3,4,5) = (a,c,e,b,d)</text>
      <polygon points="75,44 120,78 102,132 48,132 30,78" fill="none" stroke="#0f766e" stroke-width="2.2"/>
      <g font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle">
        <circle cx="75" cy="44" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="75" y="48">1</text>
        <circle cx="120" cy="78" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="120" y="82">2</text>
        <circle cx="102" cy="132" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="102" y="136">3</text>
        <circle cx="48" cy="132" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="48" y="136">4</text>
        <circle cx="30" cy="78" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="30" y="82">5</text>
      </g>
      <text x="155" y="98" font-size="22" font-weight="700" fill="#0f766e" text-anchor="middle">≅</text>
      <polygon points="235,44 253,132 190,78 280,78 217,132" fill="none" stroke="#0f766e" stroke-width="2.2"/>
      <g font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle">
        <circle cx="235" cy="44" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="235" y="48">a</text>
        <circle cx="280" cy="78" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="280" y="82">b</text>
        <circle cx="253" cy="132" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="253" y="136">c</text>
        <circle cx="217" cy="132" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="217" y="136">d</text>
        <circle cx="190" cy="78" r="12" fill="#ecfdf5" stroke="#0f766e"/><text x="190" y="82">e</text>
      </g>
      <line x1="322" y1="16" x2="322" y2="162" stroke="#e2e8f0" stroke-dasharray="5,4"/>
      <text x="484" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#dc2626">Non-Isomorphic: C₆ ≇ C₃ ∪ C₃</text>
      <polygon points="402,48 436,70 436,114 402,136 368,114 368,70" fill="none" stroke="#dc2626" stroke-width="2.2"/>
      <text x="468" y="98" font-size="22" font-weight="700" fill="#dc2626" text-anchor="middle">≇</text>
      <polygon points="528,48 555,94 501,94" fill="none" stroke="#dc2626" stroke-width="2.2"/>
      <polygon points="594,90 621,136 567,136" fill="none" stroke="#dc2626" stroke-width="2.2"/>
    </svg>`,
  },
  't7-trees': {
    id: 't7-trees',
    figureNumber: 'Figure 7.1',
    title: 'Free Tree (n = 7, m = 6) vs. Rooted Expression Tree for (a + b) × c',
    caption:
      'Every tree on n vertices has exactly n − 1 edges and at least two leaves (d = 1). Rooted trees give parent/child levels and traversal orders (preorder, inorder, postorder).',
    svg: `<svg viewBox="0 0 620 175" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Free tree and rooted expression tree">
      <rect width="620" height="175" rx="10" fill="#ffffff"/>
      <text x="145" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">Free Tree (n=7, |E|=6, 5 Leaves)</text>
      <g stroke="#1d4ed8" stroke-width="2.2"><line x1="60" y1="60" x2="128" y2="94"/><line x1="60" y1="132" x2="128" y2="94"/><line x1="128" y1="94" x2="204" y2="94"/><line x1="204" y1="94" x2="256" y2="54"/><line x1="204" y1="94" x2="256" y2="94"/><line x1="204" y1="94" x2="256" y2="136"/></g>
      <g fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"><circle cx="128" cy="94" r="11"/><circle cx="204" cy="94" r="11"/></g>
      <g fill="#ecfdf5" stroke="#059669" stroke-width="2"><circle cx="60" cy="60" r="11"/><circle cx="60" cy="132" r="11"/><circle cx="256" cy="54" r="11"/><circle cx="256" cy="94" r="11"/><circle cx="256" cy="136" r="11"/></g>
      <line x1="312" y1="16" x2="312" y2="162" stroke="#e2e8f0" stroke-dasharray="5,4"/>
      <text x="466" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">Rooted Syntax Tree: (a + b) × c</text>
      <g stroke="#6d28d9" stroke-width="2.2"><line x1="466" y1="48" x2="406" y2="96"/><line x1="466" y1="48" x2="526" y2="96"/><line x1="406" y1="96" x2="366" y2="144"/><line x1="406" y1="96" x2="446" y2="144"/></g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="13" text-anchor="middle">
        <circle cx="466" cy="48" r="16" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="466" y="53">×</text>
        <circle cx="406" cy="96" r="16" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="406" y="101">+</text>
        <circle cx="526" cy="96" r="16" fill="#ecfdf5" stroke="#059669" stroke-width="2"/><text x="526" y="101">c</text>
        <circle cx="366" cy="144" r="16" fill="#ecfdf5" stroke="#059669" stroke-width="2"/><text x="366" y="149">a</text>
        <circle cx="446" cy="144" r="16" fill="#ecfdf5" stroke="#059669" stroke-width="2"/><text x="446" y="149">b</text>
      </g>
    </svg>`,
  },
  't8-gates-catalog': {
    id: 't8-gates-catalog',
    figureNumber: 'Figure 8.0',
    title: 'Complete Catalog of the 7 Standard IEEE/ANSI Logic Gates',
    caption:
      'Standard combinational logic symbols and algebraic definitions: Inverter (NOT), basic primitives (AND, OR), universal gates (NAND ↑, NOR ↓), and parity/equivalence gates (XOR ⊕, XNOR ↔).',
    svg: `<svg viewBox="0 0 640 248" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Catalog of all 7 standard logic gates: NOT, AND, OR, NAND, NOR, XOR, XNOR">
      <rect width="640" height="248" rx="10" fill="#ffffff"/>
      <text x="320" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">IEEE/ANSI Standard Logic Gate Reference</text>

      <!-- Row 1: NOT, AND, OR, NAND -->
      <!-- 1. NOT -->
      <rect x="14" y="32" width="144" height="94" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <text x="86" y="48" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#b45309">NOT (Inverter)</text>
      <g stroke="#334155" stroke-width="1.8" fill="none">
        <line x1="34" y1="78" x2="62" y2="78"/><line x1="108" y1="78" x2="136" y2="78"/>
      </g>
      <polygon points="62,62 98,78 62,94" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
      <circle cx="103" cy="78" r="4.5" fill="#ffffff" stroke="#b45309" stroke-width="2"/>
      <text x="86" y="116" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#0f172a">¬x  (x̄)</text>

      <!-- 2. AND -->
      <rect x="170" y="32" width="144" height="94" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <text x="242" y="48" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#1d4ed8">AND</text>
      <g stroke="#334155" stroke-width="1.8" fill="none">
        <line x1="190" y1="68" x2="216" y2="68"/><line x1="190" y1="88" x2="216" y2="88"/><line x1="268" y1="78" x2="294" y2="78"/>
      </g>
      <path d="M216 60 L248 60 A18 18 0 0 1 248 96 L216 96 Z" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/>
      <text x="242" y="116" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#0f172a">x ∧ y  (x·y)</text>

      <!-- 3. OR -->
      <rect x="326" y="32" width="144" height="94" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <text x="398" y="48" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#0f766e">OR</text>
      <g stroke="#334155" stroke-width="1.8" fill="none">
        <line x1="346" y1="68" x2="376" y2="68"/><line x1="346" y1="88" x2="376" y2="88"/><line x1="428" y1="78" x2="452" y2="78"/>
      </g>
      <path d="M370 60 Q382 78 370 96 Q408 96 428 78 Q408 60 370 60 Z" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/>
      <text x="398" y="116" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#0f172a">x ∨ y</text>

      <!-- 4. NAND -->
      <rect x="482" y="32" width="144" height="94" rx="8" fill="#fef2f2" stroke="#fecaca" stroke-width="1.4"/>
      <text x="554" y="48" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#dc2626">NAND ★ Universal</text>
      <g stroke="#334155" stroke-width="1.8" fill="none">
        <line x1="500" y1="68" x2="524" y2="68"/><line x1="500" y1="88" x2="524" y2="88"/><line x1="584" y1="78" x2="608" y2="78"/>
      </g>
      <path d="M524 60 L554 60 A18 18 0 0 1 554 96 L524 96 Z" fill="#ffffff" stroke="#dc2626" stroke-width="2"/>
      <circle cx="577" cy="78" r="4.5" fill="#ffffff" stroke="#dc2626" stroke-width="2"/>
      <text x="554" y="116" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#991b1b">x ↑ y = ¬(x∧y)</text>

      <!-- Row 2: NOR, XOR, XNOR (centered 3 cards) -->
      <!-- 5. NOR -->
      <rect x="52" y="138" width="166" height="96" rx="8" fill="#fff7ed" stroke="#fed7aa" stroke-width="1.4"/>
      <text x="135" y="155" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#c2410c">NOR ★ Universal</text>
      <g stroke="#334155" stroke-width="1.8" fill="none">
        <line x1="74" y1="175" x2="106" y2="175"/><line x1="74" y1="195" x2="106" y2="195"/><line x1="166" y1="185" x2="194" y2="185"/>
      </g>
      <path d="M100 167 Q112 185 100 203 Q138 203 158 185 Q138 167 100 167 Z" fill="#ffffff" stroke="#c2410c" stroke-width="2"/>
      <circle cx="163" cy="185" r="4.5" fill="#ffffff" stroke="#c2410c" stroke-width="2"/>
      <text x="135" y="223" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#9a3412">x ↓ y = ¬(x∨y)</text>

      <!-- 6. XOR -->
      <rect x="237" y="138" width="166" height="96" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <text x="320" y="155" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#6d28d9">XOR (Odd Parity)</text>
      <g stroke="#334155" stroke-width="1.8" fill="none">
        <line x1="258" y1="175" x2="290" y2="175"/><line x1="258" y1="195" x2="290" y2="195"/><line x1="348" y1="185" x2="378" y2="185"/>
      </g>
      <path d="M282 167 Q294 185 282 203" fill="none" stroke="#6d28d9" stroke-width="2"/>
      <path d="M290 167 Q302 185 290 203 Q328 203 348 185 Q328 167 290 167 Z" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/>
      <text x="320" y="223" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#0f172a">x ⊕ y (mod 2 sum)</text>

      <!-- 7. XNOR -->
      <rect x="422" y="138" width="166" height="96" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <text x="505" y="155" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#0369a1">XNOR (Equivalence)</text>
      <g stroke="#334155" stroke-width="1.8" fill="none">
        <line x1="440" y1="175" x2="472" y2="175"/><line x1="440" y1="195" x2="472" y2="195"/><line x1="538" y1="185" x2="566" y2="185"/>
      </g>
      <path d="M464 167 Q476 185 464 203" fill="none" stroke="#0369a1" stroke-width="2"/>
      <path d="M472 167 Q484 185 472 203 Q510 203 530 185 Q510 167 472 167 Z" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/>
      <circle cx="535" cy="185" r="4.5" fill="#ffffff" stroke="#0369a1" stroke-width="2"/>
      <text x="505" y="223" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#0f172a">x ↔ y = ¬(x⊕y)</text>
    </svg>`,
  },
  't8-half-adder': {
    id: 't8-half-adder',
    figureNumber: 'Figure 8.1',
    title: 'Combinational Half-Adder & Full-Adder Building Block',
    caption:
      'A half-adder computes 1-bit binary addition with Sum S = x ⊕ y and Carry C = x ∧ y. Cascading two half-adders plus an OR gate forms a Full-Adder.',
    svg: `<svg viewBox="0 0 540 150" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Half adder logic circuit with XOR and AND gates">
      <rect width="540" height="150" rx="10" fill="#ffffff"/>
      <g stroke="#1e293b" stroke-width="2" fill="none">
        <line x1="60" y1="42" x2="220" y2="42"/><line x1="120" y1="42" x2="120" y2="100"/><line x1="120" y1="100" x2="225" y2="100"/>
        <line x1="60" y1="72" x2="220" y2="72"/><line x1="160" y1="72" x2="160" y2="122"/><line x1="160" y1="122" x2="225" y2="122"/>
        <line x1="291" y1="57" x2="385" y2="57"/><line x1="287" y1="111" x2="385" y2="111"/>
      </g>
      <circle cx="120" cy="42" r="3.5" fill="#1e293b"/><circle cx="160" cy="72" r="3.5" fill="#1e293b"/>
      <path d="M213 32 Q227 57 213 82" fill="none" stroke="#1d4ed8" stroke-width="2.2"/>
      <path d="M223 32 Q237 57 223 82 Q267 82 291 57 Q267 32 223 32 Z" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/>
      <text x="251" y="61" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">XOR</text>
      <path d="M225 90 L257 90 A21 21 0 0 1 257 132 L225 132 Z" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.2"/>
      <text x="251" y="115" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">AND</text>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="13"><text x="38" y="47">x</text><text x="38" y="77">y</text><text x="396" y="61" fill="#1d4ed8">S = x ⊕ y</text><text x="396" y="116" fill="#0f766e">C = x ∧ y</text></g>
    </svg>`,
  },
  't8-circuit': {
    id: 't8-circuit',
    figureNumber: 'Figure 8.2',
    title: 'Multi-Level 6-Gate Combinational Logic Network',
    caption:
      'Computes Y(A, B, C) = ((A ∧ ¬B) ∨ (B ⊕ C)) ∧ ¬(A ∧ C) across 4 logic depth levels (NOT → AND/XOR/NAND → OR → Final AND).',
    svg: `<svg viewBox="0 0 640 225" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="6-gate combinational logic circuit">
      <rect width="640" height="225" rx="10" fill="#ffffff"/>
      <g stroke="#334155" stroke-width="2" fill="none">
        <line x1="45" y1="42" x2="215" y2="42"/><line x1="80" y1="42" x2="80" y2="170"/><line x1="80" y1="170" x2="215" y2="170"/>
        <line x1="45" y1="94" x2="115" y2="94"/><line x1="98" y1="94" x2="98" y2="116"/><line x1="98" y1="116" x2="212" y2="116"/>
        <line x1="162" y1="94" x2="185" y2="94"/><line x1="185" y1="94" x2="185" y2="62"/><line x1="185" y1="62" x2="215" y2="62"/>
        <line x1="45" y1="142" x2="212" y2="142"/><line x1="64" y1="142" x2="64" y2="194"/><line x1="64" y1="194" x2="215" y2="194"/>
        <line x1="275" y1="52" x2="345" y2="52"/><line x1="345" y1="52" x2="345" y2="82"/><line x1="345" y1="82" x2="375" y2="82"/>
        <line x1="280" y1="129" x2="345" y2="129"/><line x1="345" y1="129" x2="345" y2="104"/><line x1="345" y1="104" x2="375" y2="104"/>
        <line x1="440" y1="93" x2="475" y2="93"/><line x1="475" y1="93" x2="475" y2="124"/><line x1="475" y1="124" x2="500" y2="124"/>
        <line x1="285" y1="182" x2="475" y2="182"/><line x1="475" y1="182" x2="475" y2="148"/><line x1="475" y1="148" x2="500" y2="148"/>
        <line x1="560" y1="136" x2="605" y2="136"/>
      </g>
      <circle cx="80" cy="42" r="3" fill="#334155"/><circle cx="98" cy="94" r="3" fill="#334155"/><circle cx="64" cy="142" r="3" fill="#334155"/>
      <polygon points="115,80 152,94 115,108" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><circle cx="157" cy="94" r="5" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="128" y="98" font-family="ui-monospace, monospace" font-size="9" font-weight="700">NOT</text>
      <path d="M215 32 L250 32 A20 20 0 0 1 250 72 L215 72 Z" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="242" y="56" font-family="ui-monospace, monospace" font-size="10" font-weight="700" text-anchor="middle">AND₁</text>
      <path d="M206 107 Q218 129 206 151" fill="none" stroke="#6d28d9" stroke-width="2"/><path d="M214 107 Q226 129 214 151 Q256 151 280 129 Q256 107 214 107 Z" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="242" y="133" font-family="ui-monospace, monospace" font-size="10" font-weight="700" text-anchor="middle">XOR</text>
      <path d="M215 162 L250 162 A20 20 0 0 1 250 202 L215 202 Z" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><circle cx="276" cy="182" r="5" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="242" y="186" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700" text-anchor="middle">NAND</text>
      <path d="M372 72 Q385 93 372 114 Q414 114 440 93 Q414 72 372 72 Z" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="403" y="97" font-family="ui-monospace, monospace" font-size="10" font-weight="700" text-anchor="middle">OR</text>
      <path d="M500 116 L535 116 A20 20 0 0 1 535 156 L500 156 Z" fill="#dcfce7" stroke="#15803d" stroke-width="2.2"/><text x="526" y="140" font-family="ui-monospace, monospace" font-size="10" font-weight="700" text-anchor="middle">AND₂</text>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="12.5"><text x="22" y="46">A</text><text x="22" y="98">B</text><text x="22" y="146">C</text><text x="614" y="141" font-size="14" fill="#15803d">Y</text></g>
    </svg>`,
  },
  't8-acceptor': {
    id: 't8-acceptor',
    figureNumber: 'Figure 8.3',
    title: 'Deterministic FSA Acceptor with Explicit Trap (Sink) State',
    caption:
      'Recognizes variable names matching [a-z][a-z0-9]*. Starting with a digit sends the machine permanently to trap state s₂.',
    svg: `<svg viewBox="0 0 580 150" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="FSA acceptor with accepting state s1 and trap state s2">
      <defs><marker id="arr-ac8" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#0f172a"/></marker></defs>
      <rect width="580" height="150" rx="10" fill="#ffffff"/>
      <line x1="25" y1="78" x2="84" y2="78" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr-ac8)"/>
      <line x1="140" y1="78" x2="252" y2="78" stroke="#0f766e" stroke-width="2.3" marker-end="url(#arr-ac8)"/><text x="196" y="68" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f766e">Letter</text>
      <path d="M268 50 C250 10,316 10,298 50" fill="none" stroke="#0f766e" stroke-width="2" marker-end="url(#arr-ac8)"/><text x="283" y="18" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f766e">Letter | Digit</text>
      <path d="M134 98 Q284 146 432 98" fill="none" stroke="#dc2626" stroke-width="2" marker-end="url(#arr-ac8)"/><text x="284" y="138" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#dc2626">Digit (Reject)</text>
      <path d="M446 50 C428 10,494 10,476 50" fill="none" stroke="#dc2626" stroke-width="2" marker-end="url(#arr-ac8)"/><text x="461" y="18" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#dc2626">Letter | Digit</text>
      <circle cx="112" cy="78" r="27" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="112" y="83" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₀</text>
      <circle cx="283" cy="78" r="27" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.4"/><circle cx="283" cy="78" r="21" fill="none" stroke="#0f766e" stroke-width="1.8"/><text x="283" y="83" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₁</text>
      <circle cx="461" cy="78" r="27" fill="#fef2f2" stroke="#dc2626" stroke-width="2.2"/><text x="461" y="83" font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle" fill="#991b1b">s₂</text>
    </svg>`,
  },
  't9-div3': {
    id: 't9-div3',
    figureNumber: 'Figure 9.1',
    title: 'DFA Recognizing Binary Numbers Divisible by 3 (Remainder Automaton)',
    caption:
      'State s_r remembers the current remainder mod 3. Reading bit b updates the remainder by r′ = (2r + b) mod 3. Language L(M) = {w ∈ {0,1}* | value(w) is divisible by 3}.',
    svg: `<svg viewBox="0 0 600 185" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="3-state DFA recognizing binary integers divisible by 3">
      <defs><marker id="arr-d9" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#0f172a"/></marker></defs>
      <rect width="600" height="185" rx="10" fill="#ffffff"/>
      <line x1="28" y1="98" x2="88" y2="98" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr-d9)"/>
      <path d="M104 68 C88 22,148 22,132 68" fill="none" stroke="#0f766e" stroke-width="2" marker-end="url(#arr-d9)"/><text x="118" y="24" font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle" fill="#0f766e">0</text>
      <path d="M144 84 Q212 50 278 84" fill="none" stroke="#1d4ed8" stroke-width="2.2" marker-end="url(#arr-d9)"/><text x="212" y="58" font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">1</text>
      <path d="M278 112 Q212 146 144 112" fill="none" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-d9)"/><text x="212" y="146" font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle" fill="#0f766e">1</text>
      <path d="M332 84 Q400 50 466 84" fill="none" stroke="#b45309" stroke-width="2.2" marker-end="url(#arr-d9)"/><text x="400" y="58" font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle" fill="#b45309">0</text>
      <path d="M466 112 Q400 146 332 112" fill="none" stroke="#6d28d9" stroke-width="2.2" marker-end="url(#arr-d9)"/><text x="400" y="146" font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle" fill="#6d28d9">0</text>
      <path d="M478 68 C462 22,522 22,506 68" fill="none" stroke="#475569" stroke-width="2" marker-end="url(#arr-d9)"/><text x="492" y="24" font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle" fill="#475569">1</text>
      <circle cx="118" cy="98" r="28" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.4"/><circle cx="118" cy="98" r="21" fill="none" stroke="#0f766e" stroke-width="1.8"/><text x="118" y="102" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₀</text>
      <text x="118" y="144" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle" fill="#0f766e">rem 0 (Accept)</text>
      <circle cx="305" cy="98" r="28" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="305" y="102" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₁</text>
      <text x="305" y="144" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle" fill="#475569">rem 1</text>
      <circle cx="492" cy="98" r="28" fill="#fef3c7" stroke="#b45309" stroke-width="2.2"/><text x="492" y="102" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₂</text>
      <text x="492" y="144" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle" fill="#475569">rem 2</text>
    </svg>`,
  },
  't9-mixed-degrees': {
    id: 't9-mixed-degrees',
    figureNumber: 'Figure 9.2',
    title: 'Weighted / Directed Graph for In-Degree, Out-Degree, and Total Degree Analysis',
    caption:
      'Digraph H with 6 vertices and 10 arcs showing ∑ d⁻(v) = ∑ d⁺(v) = |E| = 10 alongside balanced vertices (d⁻ = d⁺).',
    svg: `<svg viewBox="0 0 620 205" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="6-vertex digraph for degree analysis">
      <defs><marker id="arr-d9g" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#1d4ed8"/></marker></defs>
      <rect width="620" height="205" rx="10" fill="#ffffff"/>
      <line x1="92" y1="102" x2="210" y2="52" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <line x1="92" y1="108" x2="210" y2="154" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <line x1="230" y1="64" x2="230" y2="140" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <line x1="250" y1="44" x2="386" y2="44" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <line x1="248" y1="156" x2="388" y2="56" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <line x1="250" y1="162" x2="386" y2="162" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <line x1="406" y1="142" x2="406" y2="66" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <line x1="426" y1="54" x2="524" y2="96" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <line x1="524" y1="112" x2="426" y2="154" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <path d="M540 82 C522 38,578 38,560 82" fill="none" stroke="#0f766e" stroke-width="2" marker-end="url(#arr-d9g)"/>
      <g font-family="system-ui, sans-serif" font-weight="700" font-size="13" text-anchor="middle">
        <circle cx="72" cy="105" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="72" y="110">u₁</text>
        <circle cx="230" cy="44" r="20" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="230" y="49">u₂</text>
        <circle cx="230" cy="162" r="20" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="230" y="167">u₃</text>
        <circle cx="406" cy="44" r="20" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="406" y="49">u₄</text>
        <circle cx="406" cy="162" r="20" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="406" y="167">u₅</text>
        <circle cx="546" cy="105" r="20" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.2"/><text x="546" y="110">u₆</text>
      </g>
    </svg>`,
  },
  't10-mealy-moore': {
    id: 't10-mealy-moore',
    figureNumber: 'Figure 10.1',
    title: 'Mealy Machine vs. Equivalent Moore Machine for Edge-Detector (Sequence "01")',
    caption:
      'Left (Mealy, 2 states): Output 1 is printed on the arrow s₁ —1,1→ s₀ right away. Right (Moore, 3 states): Output sits inside states (S2 / 1), needing one extra state.',
    svg: `<svg viewBox="0 0 640 190" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Comparison of Mealy machine and equivalent Moore machine">
      <defs><marker id="arr-m10" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#0f172a"/></marker></defs>
      <rect width="640" height="190" rx="10" fill="#ffffff"/>
      <text x="150" y="20" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">Mealy Machine (2 States)</text>
      <line x1="22" y1="102" x2="62" y2="102" stroke="#0f172a" stroke-width="2" marker-end="url(#arr-m10)"/>
      <path d="M78 74 C64 32,116 32,102 74" fill="none" stroke="#475569" stroke-width="1.8" marker-end="url(#arr-m10)"/><text x="90" y="36" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle">1,0</text>
      <path d="M116 88 Q156 60 196 88" fill="none" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-m10)"/><text x="156" y="68" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">0,0</text>
      <path d="M196 116 Q156 144 116 116" fill="none" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-m10)"/><text x="156" y="148" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f766e">1,1</text>
      <path d="M210 74 C196 32,248 32,234 74" fill="none" stroke="#475569" stroke-width="1.8" marker-end="url(#arr-m10)"/><text x="222" y="36" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle">0,0</text>
      <circle cx="90" cy="102" r="25" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="90" y="106" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₀</text>
      <circle cx="222" cy="102" r="25" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="222" y="106" font-family="ui-monospace, monospace" font-weight="700" text-anchor="middle">s₁</text>
      <line x1="292" y1="16" x2="292" y2="176" stroke="#e2e8f0" stroke-dasharray="5,4"/>
      <text x="468" y="20" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#0f766e">Moore Machine (3 States)</text>
      <line x1="306" y1="102" x2="338" y2="102" stroke="#0f172a" stroke-width="2" marker-end="url(#arr-m10)"/>
      <path d="M354 79 C340 37,392 37,378 79" fill="none" stroke="#475569" stroke-width="1.8" marker-end="url(#arr-m10)"/><text x="366" y="42" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle">1</text>
      <path d="M462 79 C448 37,500 37,486 79" fill="none" stroke="#475569" stroke-width="1.8" marker-end="url(#arr-m10)"/><text x="474" y="42" font-family="ui-monospace, monospace" font-size="11" text-anchor="middle">0</text>
      <line x1="392" y1="102" x2="444" y2="102" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-m10)"/><text x="418" y="94" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">0</text>
      <line x1="502" y1="102" x2="554" y2="102" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-m10)"/><text x="528" y="94" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#0f766e">1</text>
      <path d="M572 128 Q528 156 488 128" fill="none" stroke="#b45309" stroke-width="1.8" marker-end="url(#arr-m10)"/><text x="528" y="154" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#b45309">0</text>
      <path d="M582 130 C535 182,405 182,366 130" fill="none" stroke="#dc2626" stroke-width="1.8" marker-end="url(#arr-m10)"/><text x="472" y="176" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#dc2626">1</text>
      <circle cx="366" cy="102" r="25" fill="#f8fafc" stroke="#475569" stroke-width="2"/><text x="366" y="99" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">S0</text><line x1="348" y1="105" x2="384" y2="105" stroke="#cbd5e1"/><text x="366" y="118" font-family="ui-monospace, monospace" font-size="10.5" text-anchor="middle" fill="#475569">0</text>
      <circle cx="474" cy="102" r="25" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="474" y="99" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">S1</text><line x1="456" y1="105" x2="492" y2="105" stroke="#cbd5e1"/><text x="474" y="118" font-family="ui-monospace, monospace" font-size="10.5" text-anchor="middle" fill="#1d4ed8">0</text>
      <circle cx="582" cy="102" r="25" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.4"/><text x="582" y="99" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">S2</text><line x1="564" y1="105" x2="600" y2="105" stroke="#cbd5e1"/><text x="582" y="118" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f766e">1</text>
    </svg>`,
  },
  't10-repr': {
    id: 't10-repr',
    figureNumber: 'Figure 10.2',
    title: 'Adjacency List Representation Linked Structure for a 4-Vertex Digraph',
    caption:
      'Adjacency lists store only existing outgoing edges in O(|V| + |E|) memory, ideal for sparse graphs where |E| ≪ |V|².',
    svg: `<svg viewBox="0 0 620 185" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Adjacency list pointer diagram for a 4-vertex graph">
      <defs><marker id="arr-rep" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="#1d4ed8"/></marker></defs>
      <rect width="620" height="185" rx="10" fill="#ffffff"/>
      <text x="80" y="24" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">Vertex Array</text>
      <text x="370" y="24" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">Linked Adjacency Lists</text>
      <g font-family="ui-monospace, monospace" font-size="12" font-weight="600">
        <rect x="40" y="38" width="80" height="28" rx="4" fill="#eff6ff" stroke="#1d4ed8"/><text x="80" y="57" text-anchor="middle">Adj[v₁]</text>
        <line x1="120" y1="52" x2="178" y2="52" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-rep)"/>
        <rect x="182" y="38" width="70" height="28" rx="4" fill="#ffffff" stroke="#94a3b8"/><text x="217" y="57" text-anchor="middle">v₂ (w=4)</text>
        <line x1="252" y1="52" x2="302" y2="52" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-rep)"/>
        <rect x="306" y="38" width="70" height="28" rx="4" fill="#ffffff" stroke="#94a3b8"/><text x="341" y="57" text-anchor="middle">v₃ (w=2)</text>
        <line x1="376" y1="52" x2="424" y2="52" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-rep)"/>
        <text x="446" y="57" fill="#64748b">NULL</text>

        <rect x="40" y="74" width="80" height="28" rx="4" fill="#eff6ff" stroke="#1d4ed8"/><text x="80" y="93" text-anchor="middle">Adj[v₂]</text>
        <line x1="120" y1="88" x2="178" y2="88" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-rep)"/>
        <rect x="182" y="74" width="70" height="28" rx="4" fill="#ffffff" stroke="#94a3b8"/><text x="217" y="93" text-anchor="middle">v₄ (w=5)</text>
        <line x1="252" y1="88" x2="302" y2="88" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-rep)"/>
        <text x="324" y="93" fill="#64748b">NULL</text>

        <rect x="40" y="110" width="80" height="28" rx="4" fill="#eff6ff" stroke="#1d4ed8"/><text x="80" y="129" text-anchor="middle">Adj[v₃]</text>
        <line x1="120" y1="124" x2="178" y2="124" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-rep)"/>
        <rect x="182" y="110" width="70" height="28" rx="4" fill="#ffffff" stroke="#94a3b8"/><text x="217" y="129" text-anchor="middle">v₂ (w=1)</text>
        <line x1="252" y1="124" x2="302" y2="124" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-rep)"/>
        <rect x="306" y="110" width="70" height="28" rx="4" fill="#ffffff" stroke="#94a3b8"/><text x="341" y="129" text-anchor="middle">v₄ (w=8)</text>
        <line x1="376" y1="124" x2="424" y2="124" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-rep)"/>
        <text x="446" y="129" fill="#64748b">NULL</text>

        <rect x="40" y="146" width="80" height="28" rx="4" fill="#eff6ff" stroke="#1d4ed8"/><text x="80" y="165" text-anchor="middle">Adj[v₄]</text>
        <line x1="120" y1="160" x2="178" y2="160" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-rep)"/>
        <text x="200" y="165" fill="#64748b">NULL (Sink)</text>
      </g>
    </svg>`,
  },
  't11-tm-add': {
    id: 't11-tm-add',
    figureNumber: 'Figure 11.1',
    title: 'State Diagram of Unary Addition Turing Machine f(x, y) = x + y',
    caption:
      'Input 1ˣ01ʸ is transformed to 1ˣ⁺ʸ by replacing separator 0 with 1, scanning to the rightmost 1, erasing it to Blank (B), and rewinding to the leftmost 1.',
    svg: `<svg viewBox="0 0 640 165" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="State transition diagram of unary addition Turing machine">
      <defs><marker id="arr-tm11" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#0f172a"/></marker></defs>
      <rect width="640" height="165" rx="10" fill="#ffffff"/>
      <line x1="18" y1="92" x2="62" y2="92" stroke="#0f172a" stroke-width="2" marker-end="url(#arr-tm11)"/>
      <path d="M74 66 C58 24,116 24,100 66" fill="none" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-tm11)"/><text x="87" y="28" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600" text-anchor="middle">1 → 1, R</text>
      <line x1="114" y1="92" x2="196" y2="92" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-tm11)"/><text x="155" y="82" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f766e">0 → 1, R</text>
      <path d="M210 66 C194 24,252 24,236 66" fill="none" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-tm11)"/><text x="223" y="28" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600" text-anchor="middle">1 → 1, R</text>
      <line x1="250" y1="92" x2="334" y2="92" stroke="#b45309" stroke-width="2.2" marker-end="url(#arr-tm11)"/><text x="292" y="82" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle" fill="#b45309">B → B, L</text>
      <line x1="388" y1="92" x2="472" y2="92" stroke="#dc2626" stroke-width="2.2" marker-end="url(#arr-tm11)"/><text x="430" y="82" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle" fill="#dc2626">1 → B, L</text>
      <path d="M486 66 C470 24,528 24,512 66" fill="none" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-tm11)"/><text x="499" y="28" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600" text-anchor="middle">1 → 1, L</text>
      <line x1="526" y1="92" x2="574" y2="92" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-tm11)"/><text x="550" y="82" font-family="ui-monospace, monospace" font-size="10" font-weight="700" text-anchor="middle" fill="#0f766e">B→B,R</text>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="12" text-anchor="middle">
        <circle cx="88" cy="92" r="24" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="88" y="96">S1</text>
        <circle cx="223" cy="92" r="24" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="223" y="96">S2</text>
        <circle cx="361" cy="92" r="24" fill="#fef3c7" stroke="#b45309" stroke-width="2.2"/><text x="361" y="96">S3</text>
        <circle cx="499" cy="92" r="24" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.2"/><text x="499" y="96">S4</text>
        <circle cx="600" cy="92" r="24" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.4"/><circle cx="600" cy="92" r="18" fill="none" stroke="#0f766e" stroke-width="1.6"/><text x="600" y="96">S0</text>
      </g>
    </svg>`,
  },
  't12-metric': {
    id: 't12-metric',
    figureNumber: 'Figure 12.1',
    title: 'Graph Distances (Eccentricity, Radius, Diameter, Center) & Hamiltonian Cycle',
    caption:
      'Left: 7-vertex tree where every route between the far ends runs through v₃, so e(v₃) = 2 = rad(G) with Center = {v₃}, while the path ends v₁ and v₅ are peripheral (e = 4 = diam(G)) and the remaining vertices have e = 3. Right: the cube Q₃ (8 vertices, 12 edges) with a Hamiltonian cycle traced in green — A–B–C–c–b–a–d–D–A.',
    svg: `<svg viewBox="0 0 640 190" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graph radius, diameter, center, and Hamiltonian cycle">
      <rect width="640" height="190" rx="10" fill="#ffffff"/>
      <text x="165" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">Radius = 2, Diameter = 4, Center = {v₃}</text>
      <g stroke="#475569" stroke-width="2.2">
        <line x1="48" y1="102" x2="112" y2="102"/><line x1="112" y1="102" x2="176" y2="102"/><line x1="176" y1="102" x2="240" y2="102"/><line x1="240" y1="102" x2="304" y2="102"/>
        <line x1="176" y1="102" x2="176" y2="48"/><line x1="176" y1="102" x2="176" y2="156"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <circle cx="48" cy="102" r="17" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="48" y="106">v₁</text><text x="48" y="134" font-size="10" fill="#b45309">e=4</text>
        <circle cx="112" cy="102" r="17" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="112" y="106">v₂</text><text x="112" y="134" font-size="10" fill="#475569">e=3</text>
        <circle cx="176" cy="102" r="19" fill="#ecfdf5" stroke="#059669" stroke-width="2.6"/><text x="176" y="106">v₃</text><text x="206" y="88" font-size="10" fill="#059669">e=2 (Ctr)</text>
        <circle cx="240" cy="102" r="17" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="240" y="106">v₄</text><text x="240" y="134" font-size="10" fill="#475569">e=3</text>
        <circle cx="304" cy="102" r="17" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="304" y="106">v₅</text><text x="304" y="134" font-size="10" fill="#b45309">e=4</text>
        <circle cx="176" cy="48" r="15" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="176" y="52">v₆</text><text x="210" y="52" font-size="10" fill="#475569">e=3</text>
        <circle cx="176" cy="156" r="15" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="176" y="160">v₇</text><text x="210" y="160" font-size="10" fill="#475569">e=3</text>
      </g>
      <line x1="344" y1="16" x2="344" y2="176" stroke="#e2e8f0" stroke-dasharray="5,4"/>
      <text x="492" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">Hamiltonian Cycle on Cube Q₃ (8 Vertices)</text>
      <g stroke="#cbd5e1" stroke-width="1.8" fill="none">
        <rect x="412" y="42" width="160" height="120"/><rect x="452" y="72" width="80" height="60"/>
        <line x1="412" y1="42" x2="452" y2="72"/><line x1="572" y1="42" x2="532" y2="72"/><line x1="412" y1="162" x2="452" y2="132"/><line x1="572" y1="162" x2="532" y2="132"/>
      </g>
      <polyline points="412,42 572,42 572,162 532,132 532,72 452,72 452,132 412,162 412,42" fill="none" stroke="#059669" stroke-width="3.2"/>
      <g fill="#ecfdf5" stroke="#059669" stroke-width="2">
        <circle cx="412" cy="42" r="7"/><circle cx="572" cy="42" r="7"/><circle cx="572" cy="162" r="7"/><circle cx="412" cy="162" r="7"/>
        <circle cx="452" cy="72" r="7"/><circle cx="532" cy="72" r="7"/><circle cx="532" cy="132" r="7"/><circle cx="452" cy="132" r="7"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#065f46" text-anchor="middle">
        <text x="396" y="45">A</text><text x="588" y="45">B</text>
        <text x="588" y="167">C</text><text x="396" y="167">D</text>
        <text x="452" y="61">a</text><text x="532" y="61">b</text>
        <text x="532" y="150">c</text><text x="452" y="150">d</text>
      </g>
    </svg>`,
  },
  'sup-t2-dag': {
    id: 'sup-t2-dag',
    figureNumber: 'Figure S2.1',
    title: 'Official Course Ticket 2 Weighted Digraph (0 → 7) with Dijkstra λ(v) Labels',
    caption:
      'From official exam supplement: 8-vertex weighted DAG where shortest path from vertex 0 to vertex 7 is 0 → 1 → 4 → 7 with total length λ(7) = 1 + 2 + 8 = 11 (beating 0 → 3 → 6 → 7 = 12).',
    svg: `<svg viewBox="0 0 640 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="8-vertex weighted directed graph for Ticket 2 Dijkstra algorithm">
      <defs>
        <marker id="arr-s2g" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#64748b"/></marker>
        <marker id="arr-s2p" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#1d4ed8"/></marker>
      </defs>
      <rect width="640" height="230" rx="10" fill="#ffffff"/>
      <!-- Non-shortest edges -->
      <line x1="88" y1="120" x2="180" y2="120" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-s2g)"/>
      <line x1="84" y1="132" x2="182" y2="184" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-s2g)"/>
      <line x1="222" y1="108" x2="342" y2="56" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-s2g)"/>
      <line x1="222" y1="132" x2="342" y2="184" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-s2g)"/>
      <line x1="224" y1="192" x2="338" y2="192" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-s2g)"/>
      <line x1="362" y1="68" x2="362" y2="100" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-s2g)"/>
      <line x1="362" y1="142" x2="362" y2="170" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-s2g)"/>
      <line x1="382" y1="184" x2="528" y2="128" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-s2g)"/>
      <!-- Optimal path 0 -> 1 -> 4 -> 7 -->
      <line x1="84" y1="108" x2="184" y2="56" stroke="#1d4ed8" stroke-width="3.2" marker-end="url(#arr-s2p)"/>
      <line x1="224" y1="46" x2="338" y2="46" stroke="#1d4ed8" stroke-width="3.2" marker-end="url(#arr-s2p)"/>
      <line x1="382" y1="54" x2="528" y2="110" stroke="#1d4ed8" stroke-width="3.2" marker-end="url(#arr-s2p)"/>
      <!-- Edge weight labels -->
      <g font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle">
        <text x="128" y="72" fill="#1d4ed8">1</text>
        <text x="134" y="113" fill="#475569">1</text>
        <text x="126" y="170" fill="#475569">1</text>
        <text x="280" y="38" fill="#1d4ed8">2</text>
        <text x="284" y="92" fill="#475569">3</text>
        <text x="284" y="152" fill="#475569">4</text>
        <text x="280" y="208" fill="#475569">2</text>
        <text x="376" y="88" fill="#475569">6</text>
        <text x="376" y="160" fill="#475569">7</text>
        <text x="462" y="74" fill="#1d4ed8">8</text>
        <text x="462" y="168" fill="#475569">9</text>
      </g>
      <!-- Nodes -->
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="13" text-anchor="middle">
        <circle cx="66" cy="120" r="21" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="66" y="125" fill="#1d4ed8">0</text><text x="66" y="156" font-size="10.5" fill="#0f766e">λ=0</text>
        <circle cx="204" cy="46" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="204" y="51" fill="#1d4ed8">1</text><text x="204" y="18" font-size="10.5" fill="#0f766e">λ=1</text>
        <circle cx="204" cy="120" r="20" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="204" y="125">2</text><text x="204" y="154" font-size="10.5" fill="#475569">λ=1</text>
        <circle cx="204" cy="192" r="20" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="204" y="197">3</text><text x="204" y="224" font-size="10.5" fill="#475569">λ=1</text>
        <circle cx="362" cy="46" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="362" y="51" fill="#1d4ed8">4</text><text x="362" y="18" font-size="10.5" fill="#0f766e">λ=3</text>
        <circle cx="362" cy="120" r="20" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="362" y="125">5</text><text x="400" y="124" font-size="10.5" fill="#475569">λ=9</text>
        <circle cx="362" cy="192" r="20" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="362" y="197">6</text><text x="362" y="224" font-size="10.5" fill="#475569">λ=3</text>
        <circle cx="550" cy="120" r="22" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.6"/><text x="550" y="125" fill="#0f766e">7</text><text x="550" y="158" font-size="11" fill="#0f766e">λ=11</text>
      </g>
    </svg>`,
  },
  'sup-planar-kuratowski': {
    id: 'sup-planar-kuratowski',
    figureNumber: 'Figure S3.1',
    title: 'Planar Embedding of K₄ (Euler’s Formula r = e − v + 2) vs. Non-Planar K₃,₃',
    caption:
      'Left: K₄ redrawn with zero crossings splits the plane into r = 6 − 4 + 2 = 4 regions (R₁–R₃ bounded, R₄ unbounded). Right: Complete bipartite K₃,₃ (Three Houses & Three Utilities) cannot be drawn without at least one edge crossing (Kuratowski’s Theorem).',
    svg: `<svg viewBox="0 0 640 215" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Planar embedding of K4 and non-planar K3,3 utilities graph">
      <rect width="640" height="215" rx="10" fill="#ffffff"/>
      <text x="155" y="22" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#0f766e">Planar K₄ (v=4, e=6 ⇒ r=4)</text>
      <!-- Planar K4 -->
      <polygon points="155,44 65,176 245,176" fill="#f0fdfa" stroke="#0f766e" stroke-width="2.2"/>
      <line x1="155" y1="44" x2="155" y2="128" stroke="#0f766e" stroke-width="2.2"/>
      <line x1="65" y1="176" x2="155" y2="128" stroke="#0f766e" stroke-width="2.2"/>
      <line x1="245" y1="176" x2="155" y2="128" stroke="#0f766e" stroke-width="2.2"/>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#0f766e" text-anchor="middle">
        <text x="128" y="114">R₁</text><text x="182" y="114">R₂</text><text x="155" y="162">R₃</text><text x="235" y="64" fill="#475569">R₄ (outer)</text>
      </g>
      <g fill="#ffffff" stroke="#0f766e" stroke-width="2.2" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <circle cx="155" cy="44" r="14"/><text x="155" y="48" fill="#0f172a" stroke="none">a</text>
        <circle cx="65" cy="176" r="14"/><text x="65" y="180" fill="#0f172a" stroke="none">b</text>
        <circle cx="245" cy="176" r="14"/><text x="245" y="180" fill="#0f172a" stroke="none">c</text>
        <circle cx="155" cy="128" r="14"/><text x="155" y="132" fill="#0f172a" stroke="none">d</text>
      </g>
      <line x1="315" y1="16" x2="315" y2="200" stroke="#e2e8f0" stroke-dasharray="5,4"/>
      <text x="480" y="22" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#dc2626">Non-Planar K₃,₃ (v=6, e=9)</text>
      <!-- K3,3 -->
      <g stroke="#94a3b8" stroke-width="1.8">
        <line x1="385" y1="60" x2="385" y2="165"/><line x1="385" y1="60" x2="480" y2="165"/><line x1="385" y1="60" x2="575" y2="165"/>
        <line x1="480" y1="60" x2="385" y2="165"/><line x1="480" y1="60" x2="480" y2="165"/><line x1="480" y1="60" x2="575" y2="165"/>
        <line x1="575" y1="60" x2="385" y2="165"/><line x1="575" y1="60" x2="480" y2="165"/><line x1="575" y1="60" x2="575" y2="165"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <circle cx="385" cy="60" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="385" y="64" fill="#1d4ed8">H₁</text>
        <circle cx="480" cy="60" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="480" y="64" fill="#1d4ed8">H₂</text>
        <circle cx="575" cy="60" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="575" y="64" fill="#1d4ed8">H₃</text>
        <circle cx="385" cy="165" r="16" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="385" y="169" fill="#991b1b">W</text>
        <circle cx="480" cy="165" r="16" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="480" y="169" fill="#991b1b">G</text>
        <circle cx="575" cy="165" r="16" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="575" y="169" fill="#991b1b">E</text>
      </g>
      <text x="480" y="202" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle" fill="#64748b">Bipartite (no C₃) ⇒ planar requires e ≤ 2v − 4 = 8, but e = 9</text>
    </svg>`,
  },
  'sup-mst-kruskal': {
    id: 'sup-mst-kruskal',
    figureNumber: 'Figure S7.1',
    title: 'Minimum Spanning Tree (Kruskal & Reverse-Delete) on 6-Vertex Course Graph',
    caption:
      'From Extremal Problems in Graphs supplement: Selecting n−1 = 5 cheapest acyclic edges yields total minimum weight 3 + 4 + 4 + 6 + 7 = 24. Because edges (D,E) and (C,E) tie at weight 4, two distinct optimal MSTs exist.',
    svg: `<svg viewBox="0 0 640 215" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="6-vertex weighted graph illustrating Kruskal minimum spanning tree of weight 24">
      <rect width="640" height="215" rx="10" fill="#ffffff"/>
      <!-- Non-MST edges (dashed) -->
      <line x1="90" y1="108" x2="245" y2="170" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6,4"/>
      <line x1="245" y1="46" x2="245" y2="170" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6,4"/>
      <line x1="245" y1="46" x2="415" y2="170" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6,4"/>
      <line x1="415" y1="46" x2="555" y2="108" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6,4"/>
      <line x1="415" y1="46" x2="415" y2="170" stroke="#0f766e" stroke-width="2.2" stroke-dasharray="5,3"/>
      <!-- MST Variant 1 edges (solid blue): AB(3), BC(6), CD(4), CE(4), EF(7) -->
      <line x1="90" y1="108" x2="245" y2="46" stroke="#1d4ed8" stroke-width="3.4"/>
      <line x1="245" y1="46" x2="415" y2="46" stroke="#1d4ed8" stroke-width="3.4"/>
      <line x1="415" y1="46" x2="245" y2="170" stroke="#1d4ed8" stroke-width="3.4"/>
      <line x1="245" y1="170" x2="415" y2="170" stroke="#1d4ed8" stroke-width="3.4"/>
      <line x1="415" y1="170" x2="555" y2="108" stroke="#1d4ed8" stroke-width="3.4"/>
      <!-- Weight badges -->
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <rect x="154" y="58" width="22" height="18" rx="4" fill="#eff6ff" stroke="#1d4ed8"/><text x="165" y="71" fill="#1d4ed8">3</text>
        <rect x="154" y="138" width="22" height="18" rx="4" fill="#ffffff" stroke="#cbd5e1"/><text x="165" y="151" fill="#64748b">8</text>
        <rect x="234" y="99" width="22" height="18" rx="4" fill="#ffffff" stroke="#cbd5e1"/><text x="245" y="112" fill="#64748b">9</text>
        <rect x="319" y="36" width="22" height="18" rx="4" fill="#eff6ff" stroke="#1d4ed8"/><text x="330" y="49" fill="#1d4ed8">6</text>
        <rect x="305" y="88" width="22" height="18" rx="4" fill="#eff6ff" stroke="#1d4ed8"/><text x="316" y="101" fill="#1d4ed8">4</text>
        <rect x="352" y="118" width="22" height="18" rx="4" fill="#ffffff" stroke="#cbd5e1"/><text x="363" y="131" fill="#64748b">10</text>
        <rect x="319" y="161" width="22" height="18" rx="4" fill="#eff6ff" stroke="#1d4ed8"/><text x="330" y="174" fill="#1d4ed8">4</text>
        <rect x="421" y="99" width="22" height="18" rx="4" fill="#ecfdf5" stroke="#0f766e"/><text x="432" y="112" fill="#0f766e">4*</text>
        <rect x="478" y="60" width="22" height="18" rx="4" fill="#ffffff" stroke="#cbd5e1"/><text x="489" y="73" fill="#64748b">9</text>
        <rect x="478" y="136" width="22" height="18" rx="4" fill="#eff6ff" stroke="#1d4ed8"/><text x="489" y="149" fill="#1d4ed8">7</text>
      </g>
      <g font-family="system-ui, sans-serif" font-weight="700" font-size="13" text-anchor="middle">
        <circle cx="90" cy="108" r="19" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.3"/><text x="90" y="113">A</text>
        <circle cx="245" cy="46" r="19" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.3"/><text x="245" y="51">B</text>
        <circle cx="415" cy="46" r="19" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.3"/><text x="415" y="51">C</text>
        <circle cx="245" cy="170" r="19" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.3"/><text x="245" y="175">D</text>
        <circle cx="415" cy="170" r="19" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.3"/><text x="415" y="175">E</text>
        <circle cx="555" cy="108" r="19" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.3"/><text x="555" y="113">F</text>
      </g>
      <text x="320" y="206" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle" fill="#475569">Solid Blue = MST #1 (Total = 24) · Dashed Teal (4*) swaps with DE(4) for MST #2 (Total = 24)</text>
    </svg>`,
  },
  'sup-fsa-minimization': {
    id: 'sup-fsa-minimization',
    figureNumber: 'Figure S9.1',
    title: 'FSA State Minimization by Merging Equivalent States (5 States → 3 States)',
    caption:
      'From FSM-with-NO-output lecture: States S₁ and S₄ share identical accepting behavior and transitions; S₀ and S₂ both transition on 0 to self/S₂ and on 1 to an accepting state. Merging {S₀, S₂} and {S₁, S₄} yields the minimal 3-state DFA for L = {0ⁿ1 | n ≥ 0}.',
    svg: `<svg viewBox="0 0 640 190" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Finite state automaton minimization from 5 states to 3 equivalent states">
      <defs><marker id="arr-min" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#0f172a"/></marker></defs>
      <rect width="640" height="190" rx="10" fill="#ffffff"/>
      <text x="155" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#475569">Original Redundant DFA (5 States)</text>
      <!-- Left 5-state diagram -->
      <line x1="16" y1="68" x2="44" y2="68" stroke="#0f172a" stroke-width="2" marker-end="url(#arr-min)"/>
      <line x1="88" y1="68" x2="140" y2="68" stroke="#0f766e" stroke-width="1.8" marker-end="url(#arr-min)"/><text x="114" y="60" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">1</text>
      <line x1="66" y1="90" x2="66" y2="124" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-min)"/><text x="56" y="110" font-family="ui-monospace, monospace" font-size="11" font-weight="700">0</text>
      <line x1="88" y1="146" x2="140" y2="146" stroke="#0f766e" stroke-width="1.8" marker-end="url(#arr-min)"/><text x="114" y="138" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">1</text>
      <path d="M52 163 C42 178,90 178,80 163" fill="none" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#arr-min)"/><text x="66" y="185" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#1d4ed8">0</text>
      <line x1="184" y1="76" x2="244" y2="98" stroke="#dc2626" stroke-width="1.6" marker-end="url(#arr-min)"/><text x="218" y="80" font-family="ui-monospace, monospace" font-size="10.5" fill="#dc2626">0,1</text>
      <line x1="184" y1="138" x2="244" y2="116" stroke="#dc2626" stroke-width="1.6" marker-end="url(#arr-min)"/><text x="218" y="142" font-family="ui-monospace, monospace" font-size="10.5" fill="#dc2626">0,1</text>
      <path d="M256 85 C242 48,290 48,276 85" fill="none" stroke="#dc2626" stroke-width="1.6" marker-end="url(#arr-min)"/><text x="266" y="52" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle" fill="#dc2626">0,1</text>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <circle cx="66" cy="68" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="66" y="72">S₀</text>
        <circle cx="66" cy="146" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="66" y="150">S₂</text>
        <circle cx="164" cy="68" r="20" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><circle cx="164" cy="68" r="15" fill="none" stroke="#0f766e" stroke-width="1.4"/><text x="164" y="72">S₁</text>
        <circle cx="164" cy="146" r="20" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><circle cx="164" cy="146" r="15" fill="none" stroke="#0f766e" stroke-width="1.4"/><text x="164" y="150">S₄</text>
        <circle cx="266" cy="107" r="20" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="266" y="111" fill="#991b1b">S₃</text>
      </g>
      <!-- Center Merge Arrow -->
      <line x1="305" y1="107" x2="345" y2="107" stroke="#1d4ed8" stroke-width="2.6" marker-end="url(#arr-min)"/>
      <text x="325" y="96" font-family="system-ui, sans-serif" font-size="10" font-weight="700" text-anchor="middle" fill="#1d4ed8">Merge</text>
      <!-- Right Minimal 3-State DFA -->
      <text x="495" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f766e">Minimal Equivalent DFA (3 States)</text>
      <path d="M385 80 C368 38,422 38,405 80" fill="none" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-min)"/><text x="395" y="42" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">0</text>
      <line x1="421" y1="107" x2="471" y2="107" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-min)"/><text x="446" y="98" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f766e">1</text>
      <line x1="523" y1="107" x2="573" y2="107" stroke="#dc2626" stroke-width="2" marker-end="url(#arr-min)"/><text x="548" y="98" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#dc2626">0,1</text>
      <path d="M589 80 C572 38,626 38,609 80" fill="none" stroke="#dc2626" stroke-width="1.8" marker-end="url(#arr-min)"/><text x="599" y="42" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#dc2626">0,1</text>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <circle cx="395" cy="107" r="24" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="395" y="111">{S₀,S₂}</text>
        <circle cx="497" cy="107" r="24" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.4"/><circle cx="497" cy="107" r="18" fill="none" stroke="#0f766e" stroke-width="1.6"/><text x="497" y="111">{S₁,S₄}</text>
        <circle cx="599" cy="107" r="22" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="599" y="111" fill="#991b1b">S₃</text>
      </g>
    </svg>`,
  },
  'sup-binary-adder': {
    id: 'sup-binary-adder',
    figureNumber: 'Figure S10.1',
    title: 'Serial Binary Adder Mealy Machine (LSB-First Addition with Carry State)',
    caption:
      'From FSM-with-output supplement: Input bit-pairs (xᵢ, yᵢ) are read least-significant-bit first. State n represents carry = 0; state c represents carry = 1. Reading blank b emits remaining carry and halts in state s.',
    svg: `<svg viewBox="0 0 640 195" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Serial binary adder Mealy finite state machine with no-carry and carry states">
      <defs><marker id="arr-add" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#0f172a"/></marker></defs>
      <rect width="640" height="195" rx="10" fill="#ffffff"/>
      <line x1="24" y1="102" x2="90" y2="102" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr-add)"/>
      <!-- Loop on n -->
      <path d="M110 72 C84 22,162 22,136 72" fill="none" stroke="#1d4ed8" stroke-width="2" marker-end="url(#arr-add)"/>
      <text x="123" y="24" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#1d4ed8">00/0, 01/1, 10/1</text>
      <!-- n -> c on 11/0 -->
      <path d="M152 88 Q232 54 310 88" fill="none" stroke="#b45309" stroke-width="2.4" marker-end="url(#arr-add)"/>
      <text x="232" y="62" font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle" fill="#b45309">11 / 0 (Carry!)</text>
      <!-- c -> n on 00/1 -->
      <path d="M310 116 Q232 150 152 116" fill="none" stroke="#0f766e" stroke-width="2.4" marker-end="url(#arr-add)"/>
      <text x="232" y="152" font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle" fill="#0f766e">00 / 1 (Clear)</text>
      <!-- Loop on c -->
      <path d="M326 72 C300 22,378 22,352 72" fill="none" stroke="#b45309" stroke-width="2" marker-end="url(#arr-add)"/>
      <text x="339" y="24" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#b45309">01/0, 10/0, 11/1</text>
      <!-- Transitions to stop state s -->
      <path d="M144 124 Q330 192 520 124" fill="none" stroke="#475569" stroke-width="1.8" marker-end="url(#arr-add)"/>
      <text x="332" y="182" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#475569">b / 0</text>
      <line x1="369" y1="102" x2="512" y2="102" stroke="#475569" stroke-width="2" marker-end="url(#arr-add)"/>
      <text x="440" y="92" font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle" fill="#475569">b / 1 (Final Carry)</text>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="13" text-anchor="middle">
        <circle cx="123" cy="102" r="28" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="123" y="100" fill="#1d4ed8">n</text><text x="123" y="116" font-size="9.5" fill="#475569">carry=0</text>
        <circle cx="339" cy="102" r="28" fill="#fef3c7" stroke="#b45309" stroke-width="2.4"/><text x="339" y="100" fill="#92400e">c</text><text x="339" y="116" font-size="9.5" fill="#92400e">carry=1</text>
        <circle cx="542" cy="102" r="26" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.4"/><circle cx="542" cy="102" r="20" fill="none" stroke="#0f766e" stroke-width="1.5"/><text x="542" y="107" fill="#0f766e">s</text>
      </g>
    </svg>`,
  },
  'sup-center-9node': {
    id: 'sup-center-9node',
    figureNumber: 'Figure S12.1',
    title: 'Professor’s 9-Vertex Metric Graph with 3-Vertex Center {C, E, F}',
    caption:
      'From Lecture-Paths-in-Graphs supplement: Eccentricities are e(C)=e(E)=e(F)=3 (Center, rad(G)=3), e(A)=e(D)=e(G)=e(H)=4, and e(B)=e(I)=5 (Peripheral vertices, diam(G)=5).',
    svg: `<svg viewBox="0 0 640 205" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="9-vertex graph with radius 3, diameter 5, and center C, E, F">
      <rect width="640" height="205" rx="10" fill="#ffffff"/>
      <g stroke="#475569" stroke-width="2.2">
        <line x1="65" y1="102" x2="155" y2="55"/><line x1="65" y1="102" x2="155" y2="150"/>
        <line x1="155" y1="55" x2="265" y2="102"/><line x1="155" y1="150" x2="265" y2="102"/>
        <line x1="265" y1="102" x2="365" y2="55"/><line x1="265" y1="102" x2="365" y2="150"/>
        <line x1="365" y1="55" x2="365" y2="150"/>
        <line x1="365" y1="55" x2="475" y2="55"/><line x1="365" y1="150" x2="475" y2="150"/>
        <line x1="475" y1="55" x2="575" y2="102"/><line x1="475" y1="150" x2="575" y2="102"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="11.5" font-weight="700" text-anchor="middle">
        <circle cx="65" cy="102" r="19" fill="#fef3c7" stroke="#b45309" stroke-width="2.2"/><text x="65" y="106">B</text><text x="65" y="136" font-size="10" fill="#b45309">e=5</text>
        <circle cx="155" cy="55" r="18" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="155" y="59">A</text><text x="155" y="28" font-size="10" fill="#475569">e=4</text>
        <circle cx="155" cy="150" r="18" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="155" y="154">D</text><text x="155" y="182" font-size="10" fill="#475569">e=4</text>
        <circle cx="265" cy="102" r="20" fill="#ecfdf5" stroke="#059669" stroke-width="2.6"/><text x="265" y="106" fill="#065f46">C</text><text x="265" y="137" font-size="10" fill="#059669">e=3 (Ctr)</text>
        <circle cx="365" cy="55" r="20" fill="#ecfdf5" stroke="#059669" stroke-width="2.6"/><text x="365" y="59" fill="#065f46">E</text><text x="365" y="28" font-size="10" fill="#059669">e=3 (Ctr)</text>
        <circle cx="365" cy="150" r="20" fill="#ecfdf5" stroke="#059669" stroke-width="2.6"/><text x="365" y="154" fill="#065f46">F</text><text x="365" y="185" font-size="10" fill="#059669">e=3 (Ctr)</text>
        <circle cx="475" cy="55" r="18" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="475" y="59">G</text><text x="475" y="28" font-size="10" fill="#475569">e=4</text>
        <circle cx="475" cy="150" r="18" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="475" y="154">H</text><text x="475" y="182" font-size="10" fill="#475569">e=4</text>
        <circle cx="575" cy="102" r="19" fill="#fef3c7" stroke="#b45309" stroke-width="2.2"/><text x="575" y="106">I</text><text x="575" y="136" font-size="10" fill="#b45309">e=5</text>
      </g>
    </svg>`,
  },
  'sup-test3-4-circuits': {
    id: 'sup-test3-4-circuits',
    figureNumber: 'Figure P3.1',
    title: 'Combinational Logic Networks: Test Problem #3 and Official Ticket 8 Exam Circuit',
    caption:
      'Left: Test Problem #3 computes (p ∨ ¬r) ∧ (¬p ∨ (q ∨ ¬r)) ≡ ¬r ∨ (p ∧ q). Right: Official Ticket 8 Exam sample computes (p ∧ ¬q) ∨ ¬r.',
    svg: `<svg viewBox="0 0 640 190" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Combinational logic gate schematics for Test Problem 3 and Ticket 8">
      <rect width="640" height="190" rx="10" fill="#ffffff"/>
      <text x="165" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">Test #3: (p ∨ ¬r) ∧ (¬p ∨ (q ∨ ¬r))</text>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#0f172a">
        <text x="16" y="54">p</text><text x="16" y="122">q</text><text x="16" y="158">r</text>
      </g>
      <g stroke="#334155" stroke-width="1.8" fill="none">
        <line x1="28" y1="50" x2="112" y2="50"/><line x1="48" y1="50" x2="48" y2="98"/><line x1="48" y1="98" x2="72" y2="98"/><line x1="94" y1="98" x2="112" y2="98"/>
        <line x1="28" y1="118" x2="112" y2="118"/>
        <line x1="28" y1="154" x2="62" y2="154"/><line x1="84" y1="154" x2="103" y2="154"/>
        <line x1="103" y1="154" x2="103" y2="66"/><line x1="103" y1="66" x2="112" y2="66"/><line x1="103" y1="138" x2="112" y2="138"/>
        <line x1="156" y1="58" x2="210" y2="82"/>
        <line x1="156" y1="118" x2="210" y2="98"/>
        <line x1="258" y1="90" x2="296" y2="90"/>
      </g>
      <circle cx="48" cy="50" r="2.6" fill="#334155"/>
      <circle cx="103" cy="138" r="2.6" fill="#334155"/>
      <!-- Gates left -->
      <polygon points="72,90 88,98 72,106" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/><circle cx="91" cy="98" r="3" fill="#fff" stroke="#b45309"/>
      <polygon points="62,146 78,154 62,162" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/><circle cx="81" cy="154" r="3" fill="#fff" stroke="#b45309"/>
      <rect x="112" y="42" width="44" height="32" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.8"/><text x="134" y="62" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">OR</text>
      <rect x="112" y="90" width="44" height="56" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.8"/><text x="134" y="122" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">OR₃</text>
      <rect x="210" y="72" width="48" height="36" rx="8" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="234" y="94" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#0f766e">AND</text>
      <text x="278" y="114" font-family="ui-monospace, monospace" font-size="10" font-weight="700" text-anchor="middle" fill="#0f766e">¬r∨(p∧q)</text>

      <line x1="330" y1="16" x2="330" y2="176" stroke="#e2e8f0" stroke-dasharray="5,4"/>

      <text x="485" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f766e">Ticket 8 Exam: (p ∧ ¬q) ∨ ¬r</text>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#0f172a">
        <text x="350" y="58">p</text><text x="350" y="102">q</text><text x="350" y="150">r</text>
      </g>
      <g stroke="#334155" stroke-width="1.8" fill="none">
        <line x1="364" y1="54" x2="452" y2="54"/>
        <line x1="364" y1="98" x2="392" y2="98"/><line x1="418" y1="98" x2="452" y2="74"/>
        <line x1="364" y1="146" x2="392" y2="146"/><line x1="418" y1="146" x2="532" y2="112"/>
        <line x1="500" y1="64" x2="532" y2="94"/>
        <line x1="578" y1="103" x2="622" y2="103"/>
      </g>
      <polygon points="392,90 408,98 392,106" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/><circle cx="411" cy="98" r="3" fill="#fff" stroke="#b45309"/>
      <polygon points="392,138 408,146 392,154" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/><circle cx="411" cy="146" r="3" fill="#fff" stroke="#b45309"/>
      <rect x="452" y="46" width="48" height="36" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.8"/><text x="476" y="68" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#1d4ed8">AND</text>
      <rect x="532" y="85" width="46" height="36" rx="8" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="555" y="107" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#0f766e">OR</text>
      <text x="598" y="134" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f766e">(p∧¬q)∨¬r</text>
    </svg>`,
  },
  'sup-test4-circuits': {
    id: 'sup-test4-circuits',
    figureNumber: 'Figure P4.1',
    title: 'Official Test Problem #4 (Rosen #40): De Morgan NAND & NOR Equivalences',
    caption:
      'Left (4a): Inverters on p and q feeding an OR gate yields ¬p ∨ ¬q ≡ ¬(p ∧ q) = p ↑ q (NAND). Right (4b): p ∨ (¬p ∧ q) followed by an inverter simplifies by absorption to ¬(p ∨ q) ≡ ¬p ∧ ¬q = p ↓ q (NOR).',
    svg: `<svg viewBox="0 0 640 186" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Official Test Problem 4a and 4b combinational logic circuits">
      <rect width="640" height="186" rx="10" fill="#ffffff"/>
      <line x1="305" y1="16" x2="305" y2="174" stroke="#e2e8f0" stroke-dasharray="5,4"/>

      <!-- Left: Circuit (4a) -->
      <text x="150" y="21" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">Test #4(a): ¬p ∨ ¬q ≡ p ↑ q (NAND)</text>
      <g font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="#0f172a">
        <text x="20" y="66">p</text><text x="20" y="130">q</text>
      </g>
      <g stroke="#334155" stroke-width="2" fill="none">
        <line x1="36" y1="62" x2="70" y2="62"/><line x1="112" y1="62" x2="144" y2="62"/><line x1="144" y1="62" x2="144" y2="84"/><line x1="144" y1="84" x2="170" y2="84"/>
        <line x1="36" y1="126" x2="70" y2="126"/><line x1="112" y1="126" x2="144" y2="126"/><line x1="144" y1="126" x2="144" y2="104"/><line x1="144" y1="104" x2="170" y2="104"/>
        <line x1="224" y1="94" x2="278" y2="94"/>
      </g>
      <polygon points="70,48 102,62 70,76" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><circle cx="107" cy="62" r="4.5" fill="#ffffff" stroke="#b45309" stroke-width="2"/>
      <polygon points="70,112 102,126 70,140" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><circle cx="107" cy="126" r="4.5" fill="#ffffff" stroke="#b45309" stroke-width="2"/>
      <path d="M164 74 Q177 94 164 114 Q204 114 224 94 Q204 74 164 74 Z" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/>
      <text x="193" y="98" font-family="ui-monospace, monospace" font-size="10" font-weight="700" text-anchor="middle" fill="#0f766e">OR</text>
      <text x="128" y="54" font-family="ui-monospace, monospace" font-size="10" font-weight="700" fill="#b45309">¬p</text>
      <text x="128" y="144" font-family="ui-monospace, monospace" font-size="10" font-weight="700" fill="#b45309">¬q</text>
      <text x="256" y="84" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#dc2626">¬p∨¬q</text>
      <text x="150" y="166" font-family="system-ui, sans-serif" font-size="10.5" text-anchor="middle" fill="#475569">Bubble-pushing converts (¬,¬)+OR into 1 NAND gate</text>

      <!-- Right: Circuit (4b) -->
      <text x="472" y="21" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#c2410c">Test #4(b): ¬(p ∨ (¬p ∧ q)) ≡ p ↓ q (NOR)</text>
      <g font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="#0f172a">
        <text x="322" y="64">p</text><text x="322" y="132">q</text>
      </g>
      <g stroke="#334155" stroke-width="1.9" fill="none">
        <line x1="336" y1="60" x2="486" y2="60"/><line x1="486" y1="60" x2="486" y2="76"/>
        <line x1="354" y1="60" x2="354" y2="104"/><line x1="354" y1="104" x2="372" y2="104"/>
        <line x1="410" y1="104" x2="424" y2="104"/>
        <line x1="336" y1="128" x2="424" y2="128"/>
        <line x1="470" y1="116" x2="480" y2="116"/><line x1="480" y1="116" x2="480" y2="96"/><line x1="480" y1="96" x2="492" y2="96"/>
        <line x1="540" y1="86" x2="554" y2="86"/><line x1="594" y1="86" x2="622" y2="86"/>
      </g>
      <circle cx="354" cy="60" r="3" fill="#334155"/>
      <polygon points="372,92 400,104 372,116" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/><circle cx="405" cy="104" r="4" fill="#ffffff" stroke="#b45309" stroke-width="1.8"/>
      <path d="M424 98 L452 98 A18 18 0 0 1 452 134 L424 134 Z" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.8"/>
      <text x="444" y="120" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">AND</text>
      <path d="M486 68 Q498 86 486 104 Q522 104 540 86 Q522 68 486 68 Z" fill="#ecfdf5" stroke="#0f766e" stroke-width="1.8"/>
      <text x="513" y="90" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700" text-anchor="middle" fill="#0f766e">OR</text>
      <polygon points="554,74 584,86 554,98" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/><circle cx="589" cy="86" r="4" fill="#ffffff" stroke="#b45309" stroke-width="1.8"/>
      <text x="612" y="76" font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle" fill="#c2410c">p↓q</text>
      <text x="472" y="166" font-family="system-ui, sans-serif" font-size="10.5" text-anchor="middle" fill="#475569">4 gates reduce cleanly to a single NOR gate: ¬(p ∨ q)</text>
    </svg>`,
  },
  'sup-test15-iso': {
    id: 'sup-test15-iso',
    figureNumber: 'Figure P15.1',
    title: 'Test Problem #15: Isomorphic 6-Vertex Graphs G (u₁–u₆) and H (v₁–v₆)',
    caption:
      'Degree-3 hubs (u₂, u₄) in G correspond to (v₃, v₅) in H. Both graphs consist of two hubs joined by two length-2 paths and one length-3 path (u₂–u₆–u₅–u₄ ↦ v₃–v₂–v₁–v₅).',
    svg: `<svg viewBox="0 0 640 190" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two isomorphic 6-vertex graphs G and H">
      <rect width="640" height="190" rx="10" fill="#ffffff"/>
      <text x="155" y="20" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">Graph G</text>
      <g stroke="#334155" stroke-width="2.2" fill="none">
        <rect x="65" y="45" width="180" height="110"/>
        <polyline points="65,155 120,100 185,100 245,45" stroke="#0f766e" stroke-width="2.6"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <circle cx="65" cy="45" r="14" fill="#ffffff" stroke="#334155" stroke-width="2"/><text x="65" y="49">u₁</text>
        <circle cx="245" cy="45" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="245" y="49" fill="#1d4ed8">u₂</text>
        <circle cx="245" cy="155" r="14" fill="#ffffff" stroke="#334155" stroke-width="2"/><text x="245" y="159">u₃</text>
        <circle cx="65" cy="155" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="65" y="159" fill="#1d4ed8">u₄</text>
        <circle cx="120" cy="100" r="14" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="120" y="104">u₅</text>
        <circle cx="185" cy="100" r="14" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="185" y="104">u₆</text>
      </g>
      <text x="320" y="105" font-family="Georgia, serif" font-size="24" font-weight="700" text-anchor="middle" fill="#0f766e">≅</text>
      <text x="485" y="20" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">Graph H</text>
      <g stroke="#334155" stroke-width="2.2" fill="none">
        <polyline points="395,155 575,155 575,45"/>
        <polyline points="395,155 510,108 575,45"/>
        <polyline points="395,155 395,45 455,82 575,45" stroke="#0f766e" stroke-width="2.6"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <circle cx="395" cy="45" r="14" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="395" y="49">v₁</text>
        <circle cx="455" cy="82" r="14" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/><text x="455" y="86">v₂</text>
        <circle cx="575" cy="45" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="575" y="49" fill="#1d4ed8">v₃</text>
        <circle cx="575" cy="155" r="14" fill="#ffffff" stroke="#334155" stroke-width="2"/><text x="575" y="159">v₄</text>
        <circle cx="395" cy="155" r="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="395" y="159" fill="#1d4ed8">v₅</text>
        <circle cx="510" cy="108" r="14" fill="#ffffff" stroke="#334155" stroke-width="2"/><text x="510" y="112">v₆</text>
      </g>
    </svg>`,
  },
  'sup-test16-dijkstra': {
    id: 'sup-test16-dijkstra',
    figureNumber: 'Figure P16.1',
    title: 'Test Problem #16: Weighted 6-Vertex Graph for Dijkstra’s Shortest Path (a → z = 6)',
    caption:
      'Optimal route from a to z is a → d → e → z with weight 2 + 3 + 1 = 6, strictly shorter than a → b → e → z (8) and a → b → c → z (9).',
    svg: `<svg viewBox="0 0 600 205" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Test problem 16 Dijkstra weighted graph a to z">
      <rect width="600" height="205" rx="10" fill="#ffffff"/>
      <g stroke="#94a3b8" stroke-width="2.2">
        <line x1="80" y1="102" x2="210" y2="44"/><line x1="210" y1="44" x2="390" y2="44"/>
        <line x1="390" y1="44" x2="520" y2="102"/><line x1="210" y1="44" x2="390" y2="162"/>
      </g>
      <g stroke="#1d4ed8" stroke-width="3.6">
        <line x1="80" y1="102" x2="210" y2="162"/><line x1="210" y1="162" x2="390" y2="162"/><line x1="390" y1="162" x2="520" y2="102"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle">
        <text x="136" y="64" fill="#475569">4</text><text x="300" y="34" fill="#475569">3</text>
        <text x="462" y="64" fill="#475569">2</text><text x="314" y="98" fill="#475569">3</text>
        <text x="136" y="152" fill="#1d4ed8">2</text><text x="300" y="182" fill="#1d4ed8">3</text><text x="462" y="152" fill="#1d4ed8">1</text>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="13" text-anchor="middle">
        <circle cx="80" cy="102" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="80" y="107" fill="#1d4ed8">a</text>
        <circle cx="210" cy="44" r="19" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="210" y="49">b</text>
        <circle cx="390" cy="44" r="19" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="390" y="49">c</text>
        <circle cx="210" cy="162" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="210" y="167" fill="#1d4ed8">d</text>
        <circle cx="390" cy="162" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="390" y="167" fill="#1d4ed8">e</text>
        <circle cx="520" cy="102" r="21" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.6"/><text x="520" y="107" fill="#0f766e">z</text>
      </g>
    </svg>`,
  },
  'sup-ticket1-graphs': {
    id: 'sup-ticket1-graphs',
    figureNumber: 'Figure P17.1',
    title: 'Ticket 1 / 3 / 4 Course Pair: 5-Edge Undirected Graph and 5-Arc Digraph on {A, B, C, D}',
    caption:
      'Left: undirected G with e₁=AB, e₂=BC, e₃=CD, e₄=AC, e₅=BD (degrees 2, 3, 3, 2). Right: the directed variant with arcs B→A, B→C, C→A, C→D, A→D. Both feed the adjacency matrix, the incidence matrix and the degree tables of Tickets 1, 3 and 4.',
    svg: `<svg viewBox="0 0 660 250" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Undirected four-vertex graph with five labelled edges and a four-vertex directed graph with five arcs">
      <defs><marker id="arr-blue-17" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#1d4ed8"/></marker></defs>
      <rect width="660" height="250" rx="10" fill="#ffffff"/>
      <g stroke="#475569" stroke-width="2.2">
        <line x1="70" y1="78" x2="70" y2="182"/>
        <line x1="88" y1="200" x2="232" y2="200"/>
        <line x1="250" y1="182" x2="250" y2="78"/>
        <line x1="83" y1="73" x2="237" y2="187"/>
        <line x1="83" y1="187" x2="237" y2="73"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="#475569" text-anchor="middle">
        <text x="46" y="134">e₁</text><text x="160" y="222">e₂</text><text x="274" y="134">e₃</text>
        <text x="112" y="100">e₄</text><text x="208" y="100">e₅</text>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="14" text-anchor="middle">
        <circle cx="70" cy="60" r="17" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="70" y="65" fill="#1d4ed8">A</text>
        <circle cx="250" cy="60" r="17" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/><text x="250" y="65" fill="#1d4ed8">D</text>
        <circle cx="70" cy="200" r="17" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="70" y="205" fill="#0f172a">B</text>
        <circle cx="250" cy="200" r="17" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="250" y="205" fill="#0f172a">C</text>
      </g>
      <text x="160" y="243" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle" font-style="italic">(a) Undirected graph</text>
      <line x1="330" y1="30" x2="330" y2="220" stroke="#e2e8f0" stroke-width="1.5" stroke-dasharray="4 4"/>
      <g stroke="#1d4ed8" stroke-width="2.2" fill="none">
        <line x1="438" y1="60" x2="580" y2="60" marker-end="url(#arr-blue-17)"/>
        <line x1="420" y1="78" x2="420" y2="180" marker-end="url(#arr-blue-17)"/>
        <line x1="587" y1="73" x2="435" y2="185" marker-end="url(#arr-blue-17)"/>
        <line x1="600" y1="78" x2="600" y2="180" marker-end="url(#arr-blue-17)"/>
        <line x1="438" y1="200" x2="580" y2="200" marker-end="url(#arr-blue-17)"/>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="14" text-anchor="middle">
        <circle cx="420" cy="60" r="17" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="420" y="65" fill="#0f172a">B</text>
        <circle cx="600" cy="60" r="17" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="600" y="65" fill="#0f172a">C</text>
        <circle cx="420" cy="200" r="17" fill="#fef3c7" stroke="#b45309" stroke-width="2.2"/><text x="420" y="205" fill="#0f172a">A</text>
        <circle cx="600" cy="200" r="17" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.2"/><text x="600" y="205" fill="#0f766e">D</text>
      </g>
      <text x="510" y="243" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle" font-style="italic">(b) Directed graph — A is a source-free hub, D a sink</text>
    </svg>`,
  },
  'sup-ticket2-dijkstra-07': {
    id: 'sup-ticket2-dijkstra-07',
    figureNumber: 'Figure P20.1',
    title: 'Ticket 2 Course Weighted Digraph: Vertices 0–7 with the Shortest Path 0 → 1 → 4 → 7',
    caption:
      'Thirteen-unit answer: λ(7) = 1 + 2 + 8 = 11 along the bold blue route 0 → 1 → 4 → 7, beating 0 → 3 → 6 → 7 (12) and 0 → 2 → 4 → 7 (12). Final labels: λ = 0, 1, 1, 1, 3, 9, 3, 11.',
    svg: `<svg viewBox="0 0 660 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Weighted directed graph on eight vertices with the shortest path from 0 to 7 highlighted">
      <defs><marker id="arr-slate-20" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#94a3b8"/></marker>
      <marker id="arr-blue-20" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#1d4ed8"/></marker></defs>
      <rect width="660" height="300" rx="10" fill="#ffffff"/>
      <g stroke="#94a3b8" stroke-width="2.2" fill="none">
        <line x1="82" y1="160" x2="206" y2="160" marker-end="url(#arr-slate-20)"/>
        <line x1="79" y1="171" x2="194" y2="238" marker-end="url(#arr-slate-20)"/>
        <line x1="249" y1="149" x2="359" y2="82" marker-end="url(#arr-slate-20)"/>
        <line x1="249" y1="171" x2="369" y2="243" marker-end="url(#arr-slate-20)"/>
        <line x1="237" y1="251" x2="366" y2="254" marker-end="url(#arr-slate-20)"/>
        <line x1="382" y1="92" x2="388" y2="146" marker-end="url(#arr-slate-20)"/>
        <line x1="390" y1="192" x2="390" y2="231" marker-end="url(#arr-slate-20)"/>
        <line x1="410" y1="244" x2="538" y2="181" marker-end="url(#arr-slate-20)"/>
      </g>
      <g stroke="#1d4ed8" stroke-width="3.6" fill="none">
        <line x1="79" y1="148" x2="180" y2="83" marker-end="url(#arr-blue-20)"/>
        <line x1="222" y1="70" x2="356" y2="70" marker-end="url(#arr-blue-20)"/>
        <line x1="399" y1="81" x2="539" y2="158" marker-end="url(#arr-blue-20)"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="12" font-weight="700" text-anchor="middle">
        <text x="144" y="151" fill="#475569">1</text><text x="126" y="215" fill="#475569">1</text>
        <text x="312" y="103" fill="#475569">3</text><text x="318" y="212" fill="#475569">4</text>
        <text x="300" y="243" fill="#475569">2</text><text x="404" y="122" fill="#475569">6</text>
        <text x="404" y="215" fill="#475569">7</text><text x="483" y="224" fill="#475569">9</text>
        <text x="120" y="98" fill="#1d4ed8">1</text><text x="289" y="58" fill="#1d4ed8">2</text>
        <text x="478" y="106" fill="#1d4ed8">8</text>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="14" text-anchor="middle">
        <circle cx="60" cy="160" r="21" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.6"/><text x="60" y="165" fill="#1d4ed8">0</text>
        <circle cx="200" cy="70" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="200" y="75" fill="#1d4ed8">1</text>
        <circle cx="230" cy="160" r="20" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="230" y="165" fill="#0f172a">2</text>
        <circle cx="215" cy="250" r="20" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="215" y="255" fill="#0f172a">3</text>
        <circle cx="380" cy="70" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="380" y="75" fill="#1d4ed8">4</text>
        <circle cx="390" cy="170" r="20" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="390" y="175" fill="#0f172a">5</text>
        <circle cx="390" cy="255" r="20" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="390" y="260" fill="#0f172a">6</text>
        <circle cx="560" cy="170" r="21" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.6"/><text x="560" y="175" fill="#0f766e">7</text>
      </g>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <text x="60" y="200" fill="#0f766e">λ=0</text><text x="200" y="38" fill="#0f766e">λ=1</text>
        <text x="262" y="140" fill="#0f766e">λ=1</text><text x="180" y="284" fill="#0f766e">λ=1</text>
        <text x="380" y="38" fill="#0f766e">λ=3</text><text x="428" y="164" fill="#0f766e">λ=9</text>
        <text x="352" y="284" fill="#0f766e">λ=3</text><text x="600" y="150" fill="#0f766e">λ=11</text>
      </g>
    </svg>`,
  },
  'sup-ticket6-output-111': {
    id: 'sup-ticket6-output-111',
    figureNumber: 'Figure P22.1',
    title: 'Ticket 6 Course Transducer: Prints 1 Only on the Third Consecutive „111”',
    caption:
      'Machine M = (S, I, O, f, g, s₀) with arc labels written Input, Output exactly as in the lecture. S0 counts nothing, S1 one trailing 1, S2 two or more; only the S2 self-loop on 1 prints 1.',
    svg: `<svg viewBox="0 0 660 210" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three state Mealy machine that prints one only after three consecutive ones">
      <defs><marker id="arr-slate-22" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#334155"/></marker></defs>
      <rect width="660" height="210" rx="10" fill="#ffffff"/>
      <line x1="24" y1="100" x2="78" y2="100" stroke="#334155" stroke-width="2" marker-end="url(#arr-slate-22)"/>
      <text x="30" y="88" font-family="system-ui, sans-serif" font-size="11" fill="#64748b">Start</text>
      <g stroke="#334155" stroke-width="2.1" fill="none">
        <line x1="138" y1="92" x2="282" y2="92" marker-end="url(#arr-slate-22)"/>
        <line x1="282" y1="112" x2="138" y2="112" marker-end="url(#arr-slate-22)"/>
        <line x1="358" y1="92" x2="502" y2="92" marker-end="url(#arr-slate-22)"/>
        <path d="M525 118 Q400 200 165 122" marker-end="url(#arr-slate-22)"/>
        <path d="M548 74 C588 40 626 84 574 104" marker-end="url(#arr-slate-22)"/>
        <path d="M112 122 C84 168 148 172 140 126" marker-end="url(#arr-slate-22)"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="#0f172a" text-anchor="middle">
        <text x="210" y="84">1,0</text><text x="210" y="130">0,0</text><text x="430" y="84">1,0</text>
        <text x="345" y="188">0,0</text><text x="600" y="60">1,1</text><text x="108" y="166">0,0</text>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="14" text-anchor="middle">
        <circle cx="110" cy="100" r="30" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="110" y="105" fill="#1d4ed8">S0</text>
        <circle cx="320" cy="102" r="30" fill="#ffffff" stroke="#64748b" stroke-width="2.2"/><text x="320" y="107" fill="#0f172a">S1</text>
        <circle cx="540" cy="100" r="30" fill="#fff7ed" stroke="#b45309" stroke-width="2.4"/><text x="540" y="105" fill="#b45309">S2</text>
      </g>
      <text x="320" y="30" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">arc label = Input, Output (g = “printing” function)</text>
    </svg>`,
  },
  'sup-ticket6-acceptor-1n': {
    id: 'sup-ticket6-acceptor-1n',
    figureNumber: 'Figure P23.1',
    title: 'Ticket 6 Course Acceptor for L(M) = {1ⁿ | n = 0, 1, 2, …}',
    caption:
      'Two-state finite-state automaton M = (S, I, f, s₀, F) with F = {s₀}: the 1-loop keeps s₀ accepting, and a single 0 falls into the non-accepting trap s₁ that loops on both symbols.',
    svg: `<svg viewBox="0 0 540 190" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two state automaton accepting only strings of ones">
      <defs><marker id="arr-slate-23" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#334155"/></marker></defs>
      <rect width="540" height="190" rx="10" fill="#ffffff"/>
      <line x1="26" y1="100" x2="86" y2="100" stroke="#334155" stroke-width="2" marker-end="url(#arr-slate-23)"/>
      <text x="34" y="88" font-family="system-ui, sans-serif" font-size="11" fill="#64748b">Start</text>
      <g stroke="#334155" stroke-width="2.1" fill="none">
        <line x1="146" y1="100" x2="314" y2="100" marker-end="url(#arr-slate-23)"/>
        <path d="M112 74 C104 26 176 26 168 74" marker-end="url(#arr-slate-23)"/>
        <path d="M352 74 C344 26 416 26 408 74" marker-end="url(#arr-slate-23)"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="13" font-weight="700" fill="#0f172a" text-anchor="middle">
        <text x="230" y="92">0</text><text x="140" y="34">1</text><text x="380" y="34">0, 1</text>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="14" text-anchor="middle">
        <circle cx="116" cy="100" r="30" fill="none" stroke="#0f766e" stroke-width="2"/><circle cx="116" cy="100" r="26" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.2"/><text x="116" y="105" fill="#0f766e">s₀</text>
        <circle cx="350" cy="100" r="30" fill="#ffffff" stroke="#64748b" stroke-width="2.2"/><text x="350" y="105" fill="#0f172a">s₁</text>
      </g>
      <text x="116" y="152" font-family="system-ui, sans-serif" font-size="11" fill="#0f766e" text-anchor="middle">accepting (double circle)</text>
      <text x="350" y="152" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">trap: no word reaching s₁ is accepted</text>
    </svg>`,
  },
  'sup-table1-acceptor': {
    id: 'sup-table1-acceptor',
    figureNumber: 'Figure P30.1',
    title: 'Lecture Figure 1 / Table 1: Four-State Automaton with f : S × I → S',
    caption:
      'The course’s first acceptor. F = {s₀} only, so a word is recognized exactly when its trailing block of 1s has length divisible by 3: 000 accepted, 111 accepted, 11111 rejected. s₃ is unreachable from s₀.',
    svg: `<svg viewBox="0 0 580 270" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Four state automaton from the lecture table one">
      <defs><marker id="arr-slate-30" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0,10 3.5,0 7" fill="#334155"/></marker></defs>
      <rect width="580" height="270" rx="10" fill="#ffffff"/>
      <line x1="20" y1="160" x2="72" y2="160" stroke="#334155" stroke-width="2" marker-end="url(#arr-slate-30)"/>
      <text x="28" y="148" font-family="system-ui, sans-serif" font-size="11" fill="#64748b">Start</text>
      <g stroke="#334155" stroke-width="2.1" fill="none">
        <line x1="132" y1="142" x2="268" y2="80" marker-end="url(#arr-slate-30)"/>
        <line x1="272" y1="98" x2="136" y2="158" marker-end="url(#arr-slate-30)"/>
        <line x1="300" y1="82" x2="300" y2="198" marker-end="url(#arr-slate-30)"/>
        <line x1="282" y1="222" x2="140" y2="176" marker-end="url(#arr-slate-30)"/>
        <line x1="440" y1="128" x2="322" y2="212" marker-end="url(#arr-slate-30)"/>
        <line x1="440" y1="96" x2="322" y2="62" marker-end="url(#arr-slate-30)"/>
        <path d="M96 140 C70 96 130 88 134 138" marker-end="url(#arr-slate-30)"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="#0f172a" text-anchor="middle">
        <text x="205" y="98">1</text><text x="196" y="158">0</text><text x="316" y="142">1</text>
        <text x="205" y="212">0, 1</text><text x="388" y="182">0</text><text x="388" y="66">1</text>
        <text x="84" y="96">0</text>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="14" text-anchor="middle">
        <circle cx="108" cy="160" r="28" fill="none" stroke="#0f766e" stroke-width="2"/><circle cx="108" cy="160" r="24" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.2"/><text x="108" y="165" fill="#0f766e">s₀</text>
        <circle cx="292" cy="60" r="26" fill="#ffffff" stroke="#64748b" stroke-width="2.2"/><text x="292" y="65" fill="#0f172a">s₁</text>
        <circle cx="300" cy="220" r="26" fill="#ffffff" stroke="#64748b" stroke-width="2.2"/><text x="300" y="225" fill="#0f172a">s₂</text>
        <circle cx="462" cy="110" r="26" fill="#fff7ed" stroke="#b45309" stroke-width="2.2"/><text x="462" y="115" fill="#b45309">s₃</text>
      </g>
      <text x="462" y="156" font-family="system-ui, sans-serif" font-size="11" fill="#b45309" text-anchor="middle">unreachable from s₀</text>
    </svg>`,
  },
  'sup-ticket8-network': {
    id: 'sup-ticket8-network',
    figureNumber: 'Figure P25.1',
    title: 'Ticket 8 Course Logical Network: (p ∧ ¬q) ∨ ¬r with the Three Primitives',
    caption:
      'Two inverters produce ¬q and ¬r; the AND gate forms p ∧ ¬q; the OR gate combines it with ¬r. Bottom row is the lecture’s own symbol catalogue: Inverter, OR gate, AND gate.',
    svg: `<svg viewBox="0 0 680 250" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Logic network computing p and not q or not r with inverter or and gate symbols">
      <defs><marker id="arr-slate-25" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#334155"/></marker></defs>
      <rect width="680" height="250" rx="10" fill="#ffffff"/>
      <g stroke="#334155" stroke-width="2" fill="none">
        <path d="M32 40 H170 V56 H186"/>
        <path d="M32 80 H64"/>
        <path d="M94 80 H150 V72 H186"/>
        <path d="M32 130 H64"/>
        <path d="M94 130 H300 V138 H326"/>
        <path d="M234 64 H280 V118 H326"/>
        <path d="M384 124 H428" marker-end="url(#arr-slate-25)"/>
      </g>
      <polygon points="66,68 92,80 66,92" fill="#ffffff" stroke="#334155" stroke-width="2"/>
      <circle cx="96" cy="80" r="4" fill="#ffffff" stroke="#334155" stroke-width="2"/>
      <polygon points="66,118 92,130 66,142" fill="#ffffff" stroke="#334155" stroke-width="2"/>
      <circle cx="96" cy="130" r="4" fill="#ffffff" stroke="#334155" stroke-width="2"/>
      <path d="M188 42 H212 A22 22 0 0 1 212 86 H188 Z" fill="#f8fafc" stroke="#1d4ed8" stroke-width="2.2"/>
      <path d="M328 96 Q356 96 384 124 Q356 152 328 152 Q342 124 328 96 Z" fill="#f8fafc" stroke="#0f766e" stroke-width="2.2"/>
      <g font-family="ui-monospace, monospace" font-size="13" font-weight="700">
        <text x="16" y="45" fill="#1d4ed8">p</text><text x="16" y="85" fill="#1d4ed8">q</text><text x="16" y="135" fill="#1d4ed8">r</text>
        <text x="104" y="66" fill="#475569">¬q</text><text x="104" y="122" fill="#475569">¬r</text>
        <text x="240" y="52" fill="#1d4ed8">p ∧ ¬q</text>
        <text x="434" y="129" fill="#0f766e">(p ∧ ¬q) ∨ ¬r</text>
      </g>
      <line x1="20" y1="176" x2="660" y2="176" stroke="#e2e8f0" stroke-width="1.5" stroke-dasharray="4 4"/>
      <g stroke="#334155" stroke-width="2" fill="none">
        <path d="M36 214 H60"/>
        <path d="M94 214 H118" marker-end="url(#arr-slate-25)"/>
        <path d="M236 206 H262"/><path d="M236 222 H262"/>
        <path d="M312 214 H336" marker-end="url(#arr-slate-25)"/>
        <path d="M420 206 H446"/><path d="M420 222 H446"/>
        <path d="M488 214 H512" marker-end="url(#arr-slate-25)"/>
      </g>
      <polygon points="62,202 88,214 62,226" fill="#ffffff" stroke="#334155" stroke-width="2"/>
      <circle cx="92" cy="214" r="4" fill="#ffffff" stroke="#334155" stroke-width="2"/>
      <path d="M262 196 Q288 196 312 214 Q288 232 262 232 Q274 214 262 196 Z" fill="#f8fafc" stroke="#0f766e" stroke-width="2.2"/>
      <path d="M446 196 H470 A18 18 0 0 1 470 232 H446 Z" fill="#f8fafc" stroke="#1d4ed8" stroke-width="2.2"/>
      <g font-family="ui-monospace, monospace" font-size="12" font-weight="700">
        <text x="342" y="219" fill="#0f766e">p ∨ q</text><text x="518" y="219" fill="#1d4ed8">p ∧ q</text>
      </g>
      <g font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">
        <text x="77" y="246">Inverter</text><text x="287" y="246">OR gate</text><text x="467" y="246">AND gate</text>
      </g>
    </svg>`,
  },
  'sup-dijkstra-ex3': {
    id: 'sup-dijkstra-ex3',
    figureNumber: 'Figure P31.1',
    title: 'Dijkstra Supplement Example 3: Undirected Graph on {A, B, C, D, E, Z}',
    caption:
      'Eight edges, source A. The bold route A → B → E → D → Z costs 2 + 2 + 1 + 2 = 7, beating A → B → E → Z (8) and A → C → E → D → Z (11). Final labels: λ = 0, 2, 3, 5, 4, 7.',
    svg: `<svg viewBox="0 0 640 280" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Undirected weighted graph with six vertices and the shortest path from A to Z highlighted">
      <rect width="640" height="280" rx="10" fill="#ffffff"/>
      <g stroke="#94a3b8" stroke-width="2.2">
        <line x1="70" y1="150" x2="200" y2="230"/><line x1="200" y1="70" x2="400" y2="70"/>
        <line x1="200" y1="230" x2="400" y2="230"/><line x1="400" y1="230" x2="540" y2="150"/>
      </g>
      <g stroke="#1d4ed8" stroke-width="3.6">
        <line x1="70" y1="150" x2="200" y2="70"/><line x1="200" y1="70" x2="400" y2="230"/>
        <line x1="400" y1="70" x2="400" y2="230"/><line x1="400" y1="70" x2="540" y2="150"/>
      </g>
      <g font-family="ui-monospace, monospace" font-size="13" font-weight="700" text-anchor="middle">
        <text x="122" y="96" fill="#1d4ed8">2</text><text x="122" y="200" fill="#475569">3</text>
        <text x="300" y="52" fill="#475569">5</text><text x="316" y="140" fill="#1d4ed8">2</text>
        <text x="300" y="252" fill="#475569">5</text><text x="424" y="154" fill="#1d4ed8">1</text>
        <text x="482" y="96" fill="#1d4ed8">2</text><text x="482" y="200" fill="#475569">4</text>
      </g>
      <g font-family="ui-monospace, monospace" font-weight="700" font-size="15" text-anchor="middle">
        <circle cx="60" cy="150" r="21" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.6"/><text x="60" y="156" fill="#1d4ed8">A</text>
        <circle cx="200" cy="70" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="200" y="76" fill="#1d4ed8">B</text>
        <circle cx="200" cy="230" r="20" fill="#ffffff" stroke="#64748b" stroke-width="2"/><text x="200" y="236" fill="#0f172a">C</text>
        <circle cx="400" cy="70" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="400" y="76" fill="#1d4ed8">D</text>
        <circle cx="400" cy="230" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4"/><text x="400" y="236" fill="#1d4ed8">E</text>
        <circle cx="550" cy="150" r="21" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.6"/><text x="550" y="156" fill="#0f766e">Z</text>
      </g>
      <g font-family="ui-monospace, monospace" font-size="11" font-weight="700" text-anchor="middle">
        <text x="60" y="192" fill="#0f766e">λ=0</text><text x="164" y="46" fill="#0f766e">λ=2</text>
        <text x="164" y="256" fill="#0f766e">λ=3</text><text x="436" y="46" fill="#0f766e">λ=5</text>
        <text x="436" y="256" fill="#0f766e">λ=4</text><text x="590" y="154" fill="#0f766e">λ=7</text>
      </g>
    </svg>`,
  },
};

