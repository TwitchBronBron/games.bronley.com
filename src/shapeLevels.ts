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
  requiredStars: number;
}

export interface LevelProgress {
  stars: number;
  bestTimeMs: number;
}

export const SHAPE_WORLDS: ShapeWorld[] = [
  { id: 1, name: 'Sunny Meadow', emoji: '🌟', themeClass: 'world-meadow', requiredStars: 0 },
  { id: 2, name: 'Sky High', emoji: '🚀', themeClass: 'world-sky', requiredStars: 15 },
  { id: 3, name: 'Volcano Peak', emoji: '🔥', themeClass: 'world-volcano', requiredStars: 35 },
  { id: 4, name: 'Neon Galaxy', emoji: '⚡', themeClass: 'world-galaxy', requiredStars: 60 },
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

function getThemePalette(title: string, worldId: number, fallback: number[]): number[] {
  const t = title.toLowerCase();
  // World 1: Sunny Meadow
  if (t.includes('bumblebee') || t.includes('honey')) return [0xffd400, 0x222222, 0xf59f00];
  if (t.includes('sunflower') || t.includes('sunbeam') || t.includes('sunny') || t.includes('buttercup')) return [0xffe119, 0xf58231, 0x3cb44b];
  if (t.includes('daisy')) return [0xffffff, 0xffe119, 0x74c69d];
  if (t.includes('clover') || t.includes('garden') || t.includes('meadow')) return [0x2eb82e, 0x80ed99, 0x52b788];
  if (t.includes('acorn')) return [0x8d5524, 0xc68642, 0x588157];
  if (t.includes('rainbow')) return [0xe6194b, 0xf58231, 0xffe119, 0x3cb44b, 0x4363d8, 0x911eb4];
  if (t.includes('dewdrop')) return [0x90e0ef, 0x48cae4, 0xffffff];
  if (t.includes('picnic')) return [0xe6194b, 0xffffff, 0x3cb44b, 0xffe119];

  // World 2: Sky High
  if (t.includes('cloud') || t.includes('cirrus') || t.includes('breeze') || t.includes('tailwind')) return [0xffffff, 0x90e0ef, 0x48cae4];
  if (t.includes('thunder')) return [0x3d405b, 0xffe119, 0x577590];
  if (t.includes('aurora')) return [0x00f5d4, 0x9b5de5, 0xf15bb5, 0x00bbf9];
  if (t.includes('comet') || t.includes('jet') || t.includes('sky')) return [0x4cc9f0, 0x4361ee, 0xf72585, 0xffe119];

  // World 3: Volcano Peak
  if (t.includes('lava') || t.includes('magma') || t.includes('molten') || t.includes('inferno') || t.includes('fire') || t.includes('eruption') || t.includes('scorch')) {
    return [0xe6194b, 0xf58231, 0xffd400, 0x9e1b24];
  }
  if (t.includes('ash') || t.includes('basalt') || t.includes('obsidian') || t.includes('crater')) {
    return [0x2b2d42, 0x6c757d, 0xf58231, 0x8d99ae];
  }
  if (t.includes('ember') || t.includes('spark') || t.includes('warm') || t.includes('heat')) {
    return [0xff5400, 0xffbd00, 0xff0054];
  }

  // World 4: Neon Galaxy (1-color levels pick index 0)
  if (t.includes('moon')) return [0xe0fbfc];
  if (t.includes('starlight') || t.includes('photon')) return [0xffe119];
  if (t.includes('nebula')) return [0xf032e6];
  if (t.includes('supernova')) return [0x00f5d4];
  if (t.includes('eclipse') || t.includes('void') || t.includes('dark')) return [0x7209b7];
  if (t.includes('ion') || t.includes('pulsar') || t.includes('warp')) return [0x4cc9f0];
  if (t.includes('orbit') || t.includes('gravity')) return [0x4363d8];

  if (worldId === 4) return [0xb5179e];
  return fallback;
}

function buildDeterministicPairs(
  seed: number,
  title: string,
  worldId: number,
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

  const fallbackColors = [...PALETTE];
  for (let i = fallbackColors.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [fallbackColors[i], fallbackColors[j]] = [fallbackColors[j], fallbackColors[i]];
  }
  const colors = getThemePalette(title, worldId, fallbackColors);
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

const WORLD_NAMES_BY_ROUND: Record<number, string[]> = {
  1: [
    'First Slices', 'Two Scoops', 'Sunny Pair', 'Three Friends', 'Daisy Chain',
    'Starry Pie', 'Clover Patch', 'Four Corners', 'Honeycomb', 'Meadow Hop',
    'Buttercup', 'Sunbeam', 'Picnic', 'Bumblebee', 'Acorn',
    'Sunflower', 'Garden Gate', 'Rainbow Drop', 'Dewdrop', 'Meadow Boss',
  ],
  2: [
    'Cloud Hop', 'Breeze', 'Windmill', 'Kite String', 'Jet Stream',
    'Soaring', 'Rainbow Ring', 'Thunderhead', 'Updraft', 'Stratosphere',
    'Balloon', 'glider'.replace('g', 'G'), 'Tailwind', 'Cirrus', 'Horizon',
    'Comet Trail', 'Skyline', 'Jetpack', 'Aurora', 'Sky Captain',
  ],
  3: [
    'Warm Up', 'Cinder', 'Lava Flow', 'Spark', 'Magma Mix',
    'Ash Cloud', 'Ember Rush', 'Crater', 'Basalt', 'Pyroclast',
    'Caldera', 'Obsidian', 'Geyser', 'Scorch', 'Heatwave',
    'Eruption', 'Inferno', 'Molten Core', 'Firestorm', 'Volcano King',
  ],
  4: [
    'Mono Moon', 'Pulse', 'Starlight', 'Nebula', 'Orbit Lock',
    'Quasar', 'Warp Gate', 'Supernova', 'Eclipse', 'Photon',
    'Ion Storm', 'Gravity', 'Pulsar', 'Hyperdrive', 'Cosmos',
    'Singularity', 'Dark Matter', 'Void', 'Infinity', 'Galaxy Master',
  ],
};

function buildAllLevelConfigs() {
  const configs: Array<{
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
  }> = [];

  const allPatterns: ShapePattern[] = ['circle', 'diamond', 'hexagon', 'pentagon', 'octagon', 'star', 'square'];
  let id = 1;

  for (let worldId = 1; worldId <= 4; worldId++) {
    const titles = WORLD_NAMES_BY_ROUND[worldId];
    for (let r = 1; r <= 20; r++) {
      const t = (r - 1) / 19; // 0 .. 1
      let pairCount: number;
      let cols: number;
      let rows: number;
      let snapFactor: number;
      let patterns: ShapePattern[];
      let singleColor = false;

      if (worldId === 1) {
        pairCount = Math.min(5, 2 + Math.floor(r / 5)); // 2..5
        cols = pairCount <= 2 ? 2 : pairCount <= 4 ? 2 : 3;
        rows = pairCount <= 2 ? 2 : pairCount === 3 ? 3 : 4;
        snapFactor = Number((0.2 - t * 0.04).toFixed(3));
        patterns = r <= 5 ? ['circle', 'diamond', 'square'] : ['circle', 'diamond', 'square', 'pentagon', 'star'];
      } else if (worldId === 2) {
        pairCount = Math.min(7, 4 + Math.floor(r / 6)); // 4..7
        cols = pairCount <= 4 ? 3 : pairCount <= 6 ? 3 : 4;
        rows = pairCount <= 4 ? 3 : 4;
        snapFactor = Number((0.16 - t * 0.03).toFixed(3));
        patterns = allPatterns;
      } else if (worldId === 3) {
        pairCount = Math.min(10, 6 + Math.floor(r / 5)); // 6..10
        cols = pairCount <= 6 ? 3 : 4;
        rows = pairCount <= 8 ? 4 : 5;
        snapFactor = Number((0.14 - t * 0.03).toFixed(3));
        patterns = allPatterns;
      } else {
        pairCount = Math.min(10, 5 + Math.floor(r / 4)); // 5..10
        cols = pairCount <= 6 ? 3 : 4;
        rows = pairCount <= 8 ? 4 : 5;
        snapFactor = Number((0.13 - t * 0.03).toFixed(3));
        patterns = allPatterns;
        singleColor = true;
      }

      const threeStar = Math.round(pairCount * (worldId === 4 ? 3.2 : 2.8));
      const twoStar = Math.round(threeStar * 1.55);

      configs.push({
        id: id++,
        worldId,
        levelNumber: r,
        title: titles[r - 1],
        cols,
        rows,
        pairCount,
        snapFactor,
        starTimes: [threeStar, twoStar],
        patterns,
        singleColor,
      });
    }
  }

  return configs;
}

const LEVEL_CONFIGS = buildAllLevelConfigs();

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
    cfg.title,
    cfg.worldId,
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
