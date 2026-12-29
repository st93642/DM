// One drawing palette for the diagrams, the labs and the 3D scene.

export const LIGHT_FIGURE = {
  primary: '#5a43d9',
  primarySoft: '#efecff',
  primaryMid: '#d3cbff',
  teal: '#087661',
  tealSoft: '#e8f0ee',
  tealMid: '#b9ddd5',
  amber: '#98570c',
  amberSoft: '#f6efe3',
  amberMid: '#ecd3ae',
  red: '#C53030',
  redSoft: '#f9e8e8',
  redMid: '#efc4c4',
  blue: '#2874e6',
  blueSoft: '#e7f0fc',
  blueMid: '#c3d8f8',
  pink: '#c23a84',
  pinkSoft: '#f8e9f1',
  pinkMid: '#eec6dc',
  orange: '#c25e0a',
  orangeSoft: '#f8ede4',
  orangeMid: '#f0cfb3',
  cyan: '#0e7490',
  cyanSoft: '#e5f1f4',
  cyanMid: '#b8dbe4',
  ink: '#181c35',
  muted: '#59627a',
  faint: '#9aa0b8',
  hairline: '#e4e6f0',
  subtle: '#eceef6',
  surface: '#FFFFFF',
  canvas: '#f8f9fd',
  onAccent: '#FFFFFF',
};

export type FigurePalette = typeof LIGHT_FIGURE;

export const DARK_FIGURE: FigurePalette = {
  primary: '#b4a7ff',
  primarySoft: '#312d53',
  primaryMid: '#463e7a',
  teal: '#5EEAD4',
  tealSoft: '#233947',
  tealMid: '#2a5a5c',
  amber: '#F6AD55',
  amberSoft: '#383035',
  amberMid: '#5c4636',
  red: '#FC8181',
  redSoft: '#392a3b',
  redMid: '#5e3646',
  blue: '#8fb8f5',
  blueSoft: '#26344f',
  blueMid: '#344d78',
  pink: '#f09ac8',
  pinkSoft: '#3a2a45',
  pinkMid: '#5a3a5e',
  orange: '#fba36a',
  orangeSoft: '#3a2f36',
  orangeMid: '#5e4036',
  cyan: '#67d4e8',
  cyanSoft: '#22384a',
  cyanMid: '#2d5670',
  ink: '#E6ECF2',
  muted: '#b1b8cf',
  faint: '#6b7194',
  hairline: '#343854',
  subtle: '#252941',
  surface: '#191c30',
  canvas: '#10111e',
  onAccent: '#1d143c',
};

export function figurePalette(isDark: boolean): FigurePalette {
  return isDark ? DARK_FIGURE : LIGHT_FIGURE;
}

// CSS variables that follow the current theme, for SVG fill and stroke.
export const fig: FigurePalette = {
  primary: 'var(--fig-primary)',
  primarySoft: 'var(--fig-primary-soft)',
  primaryMid: 'var(--fig-primary-mid)',
  teal: 'var(--fig-teal)',
  tealSoft: 'var(--fig-teal-soft)',
  tealMid: 'var(--fig-teal-mid)',
  amber: 'var(--fig-amber)',
  amberSoft: 'var(--fig-amber-soft)',
  amberMid: 'var(--fig-amber-mid)',
  red: 'var(--fig-red)',
  redSoft: 'var(--fig-red-soft)',
  redMid: 'var(--fig-red-mid)',
  blue: 'var(--fig-blue)',
  blueSoft: 'var(--fig-blue-soft)',
  blueMid: 'var(--fig-blue-mid)',
  pink: 'var(--fig-pink)',
  pinkSoft: 'var(--fig-pink-soft)',
  pinkMid: 'var(--fig-pink-mid)',
  orange: 'var(--fig-orange)',
  orangeSoft: 'var(--fig-orange-soft)',
  orangeMid: 'var(--fig-orange-mid)',
  cyan: 'var(--fig-cyan)',
  cyanSoft: 'var(--fig-cyan-soft)',
  cyanMid: 'var(--fig-cyan-mid)',
  ink: 'var(--fig-ink)',
  muted: 'var(--fig-muted)',
  faint: 'var(--fig-faint)',
  hairline: 'var(--fig-hairline)',
  subtle: 'var(--fig-subtle)',
  surface: 'var(--fig-surface)',
  canvas: 'var(--fig-canvas)',
  onAccent: 'var(--fig-on-accent)',
};

type Point = { x: number; y: number };

// Picks the spot around a vertex that the fewest edges cross.
export function labelSpot(
  id: string,
  coords: Record<string, Point>,
  edges: Array<{ u: string; v: string }>,
  r: number,
  width: number,
  plate: { w: number; h: number }
): Point {
  const p = coords[id];
  const side = r + 6 + width / 2;
  const spots = [
    { x: p.x, y: p.y + r + 9 },
    { x: p.x, y: p.y - r - 9 },
    { x: p.x + side, y: p.y },
    { x: p.x - side, y: p.y },
    { x: p.x + side * 0.7, y: p.y + r + 4 },
    { x: p.x - side * 0.7, y: p.y + r + 4 },
    { x: p.x + side * 0.7, y: p.y - r - 4 },
    { x: p.x - side * 0.7, y: p.y - r - 4 },
  ];
  const inside = (s: Point, q: Point) => Math.abs(q.x - s.x) < width / 2 + 3 && Math.abs(q.y - s.y) < 10;
  let best = spots[0];
  let bestCost = Infinity;
  spots.forEach((s, i) => {
    let cost = i * 0.1;
    if (s.x - width / 2 < 2 || s.x + width / 2 > plate.w - 2 || s.y < 8 || s.y > plate.h - 8) cost += 100;
    for (const e of edges) {
      const a = coords[e.u];
      const b = coords[e.v];
      if (!a || !b || e.u === e.v) continue;
      for (let t = 0.05; t < 1; t += 0.05) {
        if (inside(s, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })) {
          cost += 10;
          break;
        }
      }
    }
    for (const other of Object.values(coords)) {
      if (other === p) continue;
      if (Math.abs(other.x - s.x) < width / 2 + r && Math.abs(other.y - s.y) < r + 8) cost += 20;
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = s;
    }
  });
  // Return the text baseline.
  return { x: best.x, y: best.y + 4 };
}

export const FIG_MONO = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';

function cssVars(palette: FigurePalette): string {
  return Object.entries(palette)
    .map(([key, value]) => `--fig-${key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}: ${value};`)
    .join(' ');
}

// Light values by default, dark values under darkSelector, light again on paper.
export function figureCss(darkSelector: string): string {
  return [
    `:root { ${cssVars(LIGHT_FIGURE)} }`,
    `${darkSelector} { ${cssVars(DARK_FIGURE)} }`,
    `@media print { :root, ${darkSelector} { ${cssVars(LIGHT_FIGURE)} } }`,
  ].join('\n');
}
