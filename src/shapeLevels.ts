export type ShapePattern =
  | 'circle'
  | 'diamond'
  | 'hexagon'
  | 'pentagon'
  | 'octagon'
  | 'star'
  | 'square';

export interface HardcodedShapePair {
  pattern: ShapePattern;
  color: number;
  /** Quadrant indices in row-major order (0 .. cols*rows - 1) */
  q1: number;
  q2: number;
  rotationDeg: number;
  cutDegree?: number;
  startOffset?: number;
}

export interface ShapeLevel {
  id: number;
  worldId: number;
  levelNumber: number;
  title: string;
  cols: number;
  rows: number;
  snapFactor: number;
  /** [3-star max seconds, 2-star max seconds] */
  starTimes: [number, number];
  pairs: HardcodedShapePair[];
}

export interface ShapeWorld {
  id: number;
  name: string;
  emoji: string;
  themeClass: string;
}

export interface LevelProgress {
  stars: number;
  bestTimeMs: number;
}

export const SHAPE_WORLDS: ShapeWorld[] = [
  { id: 1, name: 'Sunny Meadow', emoji: '🌟', themeClass: 'world-meadow' },
  { id: 2, name: 'Sky High', emoji: '🚀', themeClass: 'world-sky' },
  { id: 3, name: 'Volcano Peak', emoji: '🔥', themeClass: 'world-volcano' },
  { id: 4, name: 'Neon Galaxy', emoji: '⚡', themeClass: 'world-galaxy' },
];

const PALETTE = [
  0xe6194b, // red
  0x3cb44b, // green
  0xffe119, // yellow
  0x4363d8, // blue
  0xf58231, // orange
  0x911eb4, // purple
  0x42d4f4, // cyan
  0xf032e6, // magenta
  0xbfef45, // lime
  0x469990, // teal
];

/**
 * Deterministic PRNG (Mulberry32) so every level layout is 100% identical every time.
 */
function createSeededRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDeterministicPairs(
  seed: number,
  cols: number,
  rows: number,
  pairCount: number,
  patterns: ShapePattern[],
  singleColor: boolean
): HardcodedShapePair[] {
  const rng = createSeededRng(seed * 9973 + 1337);
  const totalSlots = cols * rows;
  const slots = Array.from({ length: totalSlots }, (_, i) => i);

  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }

  const colors = [...PALETTE];
  for (let i = colors.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [colors[i], colors[j]] = [colors[j], colors[i]];
  }
  const fixedColor = colors[0];

  const circlePresets = [
    { cutDegree: 35, startOffset: 0 },
    { cutDegree: 70, startOffset: 80 },
    { cutDegree: 110, startOffset: 170 },
    { cutDegree: 150, startOffset: 250 },
  ];

  const pairs: HardcodedShapePair[] = [];
  for (let i = 0; i < pairCount; i++) {
    const q1 = slots[i * 2];
    const q2 = slots[i * 2 + 1];
    const pattern = singleColor
      ? (i < 6
          ? (['diamond', 'square', 'hexagon', 'pentagon', 'octagon', 'star'] as ShapePattern[])[i]
          : 'circle')
      : patterns[i % patterns.length];

    const circleSpec =
      pattern === 'circle'
        ? circlePresets[i % circlePresets.length]
        : undefined;

    pairs.push({
      pattern,
      color: singleColor ? fixedColor : colors[i % colors.length],
      q1,
      q2,
      rotationDeg: Math.floor(rng() * 360),
      cutDegree: circleSpec?.cutDegree,
      startOffset: circleSpec?.startOffset,
    });
  }

  return pairs;
}

const LEVEL_CONFIGS: Array<{
  id: number;
  worldId: number;
  levelNumber: number;
  title: string;
  cols: number;
  rows: number;
  pairCount: number;
  snapFactor: number;
  starTimes: [number, number];
  patterns: ShapePattern[];
  singleColor?: boolean;
}> = [
  // World 1: Sunny Meadow (Levels 1-5)
  { id: 1, worldId: 1, levelNumber: 1, title: 'First Slices', cols: 2, rows: 2, pairCount: 2, snapFactor: 0.2, starTimes: [6, 12], patterns: ['circle', 'diamond'] },
  { id: 2, worldId: 1, levelNumber: 2, title: 'Three Friends', cols: 2, rows: 3, pairCount: 3, snapFactor: 0.18, starTimes: [9, 16], patterns: ['circle', 'diamond', 'square'] },
  { id: 3, worldId: 1, levelNumber: 3, title: 'Starry Pie', cols: 2, rows: 3, pairCount: 3, snapFactor: 0.18, starTimes: [9, 16], patterns: ['star', 'circle', 'pentagon'] },
  { id: 4, worldId: 1, levelNumber: 4, title: 'Four Corners', cols: 2, rows: 4, pairCount: 4, snapFactor: 0.17, starTimes: [12, 20], patterns: ['diamond', 'square', 'circle', 'hexagon'] },
  { id: 5, worldId: 1, levelNumber: 5, title: 'Meadow Boss', cols: 3, rows: 3, pairCount: 4, snapFactor: 0.16, starTimes: [12, 20], patterns: ['star', 'hexagon', 'circle', 'diamond'] },

  // World 2: Sky High (Levels 6-10)
  { id: 6, worldId: 2, levelNumber: 1, title: 'Cloud Hop', cols: 3, rows: 4, pairCount: 5, snapFactor: 0.15, starTimes: [15, 25], patterns: ['circle', 'pentagon', 'star', 'square', 'diamond'] },
  { id: 7, worldId: 2, levelNumber: 2, title: 'Windmill', cols: 3, rows: 4, pairCount: 6, snapFactor: 0.15, starTimes: [18, 28], patterns: ['hexagon', 'diamond', 'circle', 'star', 'pentagon', 'square'] },
  { id: 8, worldId: 2, levelNumber: 3, title: 'Jet Stream', cols: 3, rows: 4, pairCount: 6, snapFactor: 0.14, starTimes: [17, 26], patterns: ['octagon', 'star', 'circle', 'diamond', 'hexagon', 'square'] },
  { id: 9, worldId: 2, levelNumber: 4, title: 'Rainbow Ring', cols: 3, rows: 4, pairCount: 6, snapFactor: 0.14, starTimes: [16, 25], patterns: ['circle', 'octagon', 'pentagon', 'star', 'diamond', 'hexagon'] },
  { id: 10, worldId: 2, levelNumber: 5, title: 'Sky Captain', cols: 4, rows: 4, pairCount: 7, snapFactor: 0.13, starTimes: [20, 32], patterns: ['star', 'circle', 'diamond', 'hexagon', 'octagon', 'square', 'pentagon'] },

  // World 3: Volcano Peak (Levels 11-15)
  { id: 11, worldId: 3, levelNumber: 1, title: 'Warm Up', cols: 4, rows: 4, pairCount: 7, snapFactor: 0.13, starTimes: [19, 30], patterns: ['diamond', 'hexagon', 'star', 'circle', 'square', 'pentagon', 'octagon'] },
  { id: 12, worldId: 3, levelNumber: 2, title: 'Lava Flow', cols: 4, rows: 4, pairCount: 8, snapFactor: 0.12, starTimes: [22, 34], patterns: ['circle', 'star', 'octagon', 'diamond', 'pentagon', 'square', 'hexagon', 'circle'] },
  { id: 13, worldId: 3, levelNumber: 3, title: 'Magma Mix', cols: 4, rows: 4, pairCount: 8, snapFactor: 0.12, starTimes: [21, 32], patterns: ['square', 'pentagon', 'circle', 'star', 'hexagon', 'octagon', 'diamond', 'star'] },
  { id: 14, worldId: 3, levelNumber: 4, title: 'Ember Rush', cols: 4, rows: 5, pairCount: 9, snapFactor: 0.11, starTimes: [25, 38], patterns: ['octagon', 'diamond', 'circle', 'pentagon', 'star', 'square', 'hexagon', 'circle', 'diamond'] },
  { id: 15, worldId: 3, levelNumber: 5, title: 'Volcano King', cols: 4, rows: 5, pairCount: 10, snapFactor: 0.11, starTimes: [28, 42], patterns: ['circle', 'diamond', 'hexagon', 'pentagon', 'octagon', 'star', 'square', 'circle', 'star', 'hexagon'] },

  // World 4: Neon Galaxy (Levels 16-20 — 1-color Xtreme puzzles!)
  { id: 16, worldId: 4, levelNumber: 1, title: 'Mono Moon', cols: 3, rows: 4, pairCount: 6, snapFactor: 0.12, starTimes: [20, 32], patterns: ['diamond', 'square', 'hexagon', 'pentagon', 'octagon', 'star'], singleColor: true },
  { id: 17, worldId: 4, levelNumber: 2, title: 'Starlight', cols: 4, rows: 4, pairCount: 8, snapFactor: 0.11, starTimes: [26, 40], patterns: ['diamond', 'square', 'hexagon', 'pentagon', 'octagon', 'star', 'circle'], singleColor: true },
  { id: 18, worldId: 4, levelNumber: 3, title: 'Orbit Lock', cols: 4, rows: 4, pairCount: 8, snapFactor: 0.11, starTimes: [24, 38], patterns: ['diamond', 'square', 'hexagon', 'pentagon', 'octagon', 'star', 'circle'], singleColor: true },
  { id: 19, worldId: 4, levelNumber: 4, title: 'Supernova', cols: 4, rows: 5, pairCount: 10, snapFactor: 0.1, starTimes: [32, 48], patterns: ['diamond', 'square', 'hexagon', 'pentagon', 'octagon', 'star', 'circle'], singleColor: true },
  { id: 20, worldId: 4, levelNumber: 5, title: 'Galaxy Master', cols: 4, rows: 5, pairCount: 10, snapFactor: 0.1, starTimes: [28, 44], patterns: ['diamond', 'square', 'hexagon', 'pentagon', 'octagon', 'star', 'circle'], singleColor: true },
];

export const SHAPE_LEVELS: ShapeLevel[] = LEVEL_CONFIGS.map((cfg) => ({
  id: cfg.id,
  worldId: cfg.worldId,
  levelNumber: cfg.levelNumber,
  title: cfg.title,
  cols: cfg.cols,
  rows: cfg.rows,
  snapFactor: cfg.snapFactor,
  starTimes: cfg.starTimes,
  pairs: buildDeterministicPairs(
    cfg.id,
    cfg.cols,
    cfg.rows,
    cfg.pairCount,
    cfg.patterns,
    Boolean(cfg.singleColor)
  ),
}));

export function getShapeLevel(id: number): ShapeLevel {
  return SHAPE_LEVELS.find((l) => l.id === id) ?? SHAPE_LEVELS[0];
}

export function getWorldLevels(worldId: number): ShapeLevel[] {
  return SHAPE_LEVELS.filter((l) => l.worldId === worldId);
}

export function calculateStarsForTime(level: ShapeLevel, timeMs: number): number {
  const sec = timeMs / 1000;
  if (sec <= level.starTimes[0]) return 3;
  if (sec <= level.starTimes[1]) return 2;
  return 1;
}

const PROGRESS_STORAGE_KEY = 'shapeRepair_progress_v1';

export function loadAllProgress(): Record<number, LevelProgress> {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as Record<number, LevelProgress>;
    }
  } catch {
    // Ignore storage errors
  }
  return {};
}

export function saveLevelResult(
  levelId: number,
  stars: number,
  timeMs: number
): { progress: Record<number, LevelProgress>; isNewBest: boolean } {
  const progress = loadAllProgress();
  const prev = progress[levelId];
  const isNewBest = !prev || timeMs < prev.bestTimeMs;
  progress[levelId] = {
    stars: Math.max(prev?.stars ?? 0, stars),
    bestTimeMs: prev ? Math.min(prev.bestTimeMs, timeMs) : timeMs,
  };
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
  return { progress, isNewBest };
}
