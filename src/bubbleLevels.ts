export type BubbleModifier =
  | 'normal'
  | 'giant'
  | 'tiny'
  | 'pulse'
  | 'wrap'
  | 'peekaboo'
  | 'obstacles'
  | 'turbo'
  | 'colormatch';

export interface BubbleLevel {
  id: number;
  worldId: number;
  levelNumber: number;
  title: string;
  bubbleCount: number;
  /** Movement speed in px/sec (0 = stationary float) */
  moveSpeed: number;
  /** Bubble size multiplier (1.0 = normal, 0.72 = smaller/harder) */
  sizeScale: number;
  /** Gameplay modifier for variety */
  modifier: BubbleModifier;
  /** Themed color palette for bubbles in this round */
  colors: number[];
  /** When modifier === 'colormatch', only bubbles of this tint should be popped */
  targetColor?: number;
  /** [max misses for 3 stars, max misses for 2 stars] */
  starMaxMisses: [number, number];
}

export interface BubbleWorld {
  id: number;
  name: string;
  emoji: string;
  themeClass: string;
  requiredStars: number;
}

export interface BubbleLevelProgress {
  stars: number;
  bestMisses: number;
}

export const BUBBLE_WORLDS: BubbleWorld[] = [
  { id: 1, name: 'Gentle Breeze', emoji: '🫧', themeClass: 'world-sky', requiredStars: 0 },
  { id: 2, name: 'Ocean Drift', emoji: '🌊', themeClass: 'world-meadow', requiredStars: 15 },
  { id: 3, name: 'Whirlwind', emoji: '🌪', themeClass: 'world-volcano', requiredStars: 35 },
  { id: 4, name: 'Hyper Pop', emoji: '⚡', themeClass: 'world-galaxy', requiredStars: 60 },
];

const BUBBLE_ROUND_NAMES: Record<number, string[]> = {
  1: [
    'First Pop', 'Soap Suds', 'Bubble Bath', 'Soft Float', 'Morning Dew',
    'Sunny Pop', 'Fizzle', 'Sparkle', 'Popcorn', 'Cloud Nine',
    'Feather', 'Giggle', 'Rainbow', 'Buttercup', 'Shimmer',
    'Jellybean', 'Starlight', 'Carousel', 'Daydream', 'Breeze Boss',
  ],
  2: [
    'Slow Tide', 'Ripples', 'Current', 'Sailboat', 'Seafoam',
    'Dolphin', 'Coral Reef', 'Lagoon', 'Wavelet', 'Surfside',
    'Tidepool', 'Pelican', 'Seashell', 'Undertow', 'Riptide',
    'Whale Song', 'Deep Blue', 'Tsunami', 'Maelstrom', 'Ocean King',
  ],
  3: [
    'Gusty', 'Spin Cycle', 'Twister', 'Cyclone', 'Vortex',
    'Zephyr', 'Gale Force', 'Tempest', 'Squall', 'Dust Devil',
    'Hurricane', 'Typhoon', 'Jetstream', 'Updraft', 'Crosswind',
    'Tornado', 'Monsoon', 'Blizzard', 'Stormfront', 'Wind Master',
  ],
  4: [
    'Zap', 'Turbo', 'Nitro', 'Overdrive', 'Flash',
    'Sonic', 'Laser', 'Photon', 'Warp', 'Meteor',
    'Comet', 'Quasar', 'Plasma', 'Bolt', 'Shockwave',
    'Lightspeed', 'Supernova', 'Hyperdrive', 'Infinity', 'Pop Legend',
  ],
};

function getBubbleThemeColors(title: string, worldId: number): number[] {
  const t = title.toLowerCase();
  if (t.includes('soap') || t.includes('cloud') || t.includes('feather') || t.includes('daydream')) {
    return [0xffffff, 0xcaf0f8, 0x90e0ef];
  }
  if (t.includes('bubble bath') || t.includes('giggle') || t.includes('jellybean')) {
    return [0xff85c0, 0xffd166, 0x72efdd, 0xb8b8ff];
  }
  if (t.includes('sunny') || t.includes('buttercup') || t.includes('popcorn')) {
    return [0xffe119, 0xff9f1c, 0xffffff];
  }
  if (t.includes('rainbow')) {
    return [0xe6194b, 0xf58231, 0xffe119, 0x3cb44b, 0x4363d8, 0x911eb4];
  }
  if (t.includes('coral') || t.includes('lagoon') || t.includes('seafoam') || t.includes('tide')) {
    return [0x00f5d4, 0x48cae4, 0xff6b6b, 0x90e0ef];
  }
  if (t.includes('deep blue') || t.includes('whale') || t.includes('tsunami')) {
    return [0x023e8a, 0x0077b6, 0x00b4d8, 0x90e0ef];
  }
  if (t.includes('hurricane') || t.includes('typhoon') || t.includes('storm') || t.includes('blizzard')) {
    return [0x4a5759, 0xadb5bd, 0x4cc9f0, 0xffffff];
  }
  if (t.includes('laser') || t.includes('plasma') || t.includes('supernova') || t.includes('hyper')) {
    return [0xf72585, 0x7209b7, 0x4cc9f0, 0x00f5d4];
  }
  if (t.includes('solar') || t.includes('flash') || t.includes('bolt') || t.includes('photon')) {
    return [0xffe119, 0xff5400, 0x4cc9f0];
  }

  if (worldId === 1) return [0x4cc9f0, 0xff85c0, 0xffe119, 0x80ed99];
  if (worldId === 2) return [0x00b4d8, 0x48cae4, 0x52b788, 0x90e0ef];
  if (worldId === 3) return [0xff6b6b, 0xf58231, 0xffe119, 0x9b5de5];
  return [0xf72585, 0x00f5d4, 0xffe119, 0x7209b7];
}

const WORLD_MODIFIERS: Record<number, BubbleModifier[]> = {
  1: [
    'normal', 'giant', 'colormatch', 'pulse', 'tiny',
    'normal', 'peekaboo', 'colormatch', 'wrap', 'obstacles',
    'tiny', 'pulse', 'colormatch', 'peekaboo', 'giant',
    'wrap', 'obstacles', 'colormatch', 'tiny', 'obstacles',
  ],
  2: [
    'wrap', 'colormatch', 'pulse', 'obstacles', 'tiny',
    'peekaboo', 'wrap', 'colormatch', 'obstacles', 'turbo',
    'tiny', 'peekaboo', 'colormatch', 'wrap', 'obstacles',
    'pulse', 'tiny', 'colormatch', 'turbo', 'obstacles',
  ],
  3: [
    'pulse', 'tiny', 'colormatch', 'obstacles', 'turbo',
    'peekaboo', 'giant', 'colormatch', 'wrap', 'obstacles',
    'turbo', 'peekaboo', 'colormatch', 'tiny', 'wrap',
    'obstacles', 'turbo', 'colormatch', 'tiny', 'turbo',
  ],
  4: [
    'turbo', 'colormatch', 'tiny', 'peekaboo', 'wrap',
    'obstacles', 'colormatch', 'tiny', 'peekaboo', 'pulse',
    'wrap', 'colormatch', 'turbo', 'tiny', 'peekaboo',
    'pulse', 'colormatch', 'obstacles', 'turbo', 'turbo',
  ],
};

function buildBubbleLevels(): BubbleLevel[] {
  const levels: BubbleLevel[] = [];
  let id = 1;

  for (let worldId = 1; worldId <= 4; worldId++) {
    const names = BUBBLE_ROUND_NAMES[worldId];
    const mods = WORLD_MODIFIERS[worldId];
    for (let r = 1; r <= 20; r++) {
      const t = (r - 1) / 19;
      const modifier = mods[r - 1];
      let bubbleCount: number;
      let moveSpeed: number;
      let sizeScale: number;
      let starMaxMisses: [number, number];

      if (worldId === 1) {
        bubbleCount = Math.round(15 + t * 20); // 15..35
        moveSpeed = Math.round(25 + t * 45); // 25..70 px/s gentle drift
        sizeScale = 1.0;
        starMaxMisses = [1, 4];
      } else if (worldId === 2) {
        bubbleCount = Math.round(25 + t * 20); // 25..45
        moveSpeed = Math.round(70 + t * 85); // 70..155 px/s
        sizeScale = Number((1.0 - t * 0.08).toFixed(2));
        starMaxMisses = [2, 5];
      } else if (worldId === 3) {
        bubbleCount = Math.round(30 + t * 25); // 30..55
        moveSpeed = Math.round(160 + t * 100); // 160..260 px/s
        sizeScale = Number((0.92 - t * 0.1).toFixed(2));
        starMaxMisses = [2, 6];
      } else {
        bubbleCount = Math.round(35 + t * 25); // 35..60
        moveSpeed = Math.round(265 + t * 125); // 265..390 px/s
        sizeScale = Number((0.86 - t * 0.12).toFixed(2));
        starMaxMisses = [3, 7];
      }

      if (modifier === 'giant') {
        sizeScale = Number((sizeScale * 1.35).toFixed(2));
        bubbleCount = Math.max(10, Math.round(bubbleCount * 0.75));
      } else if (modifier === 'tiny') {
        sizeScale = Number((sizeScale * 0.65).toFixed(2));
      } else if (modifier === 'turbo') {
        moveSpeed = Math.round(moveSpeed * 1.45);
      }

      const colors = getBubbleThemeColors(names[r - 1], worldId);
      const targetColor =
        modifier === 'colormatch'
          ? colors[r % colors.length]
          : undefined;
      if (modifier === 'colormatch') {
        bubbleCount = Math.max(8, Math.round(bubbleCount * 0.5));
      }

      levels.push({
        id: id++,
        worldId,
        levelNumber: r,
        title: names[r - 1],
        bubbleCount,
        moveSpeed,
        sizeScale,
        modifier,
        colors,
        targetColor,
        starMaxMisses,
      });
    }
  }

  return levels;
}

export const BUBBLE_LEVELS: BubbleLevel[] = buildBubbleLevels();

export function getBubbleLevel(id: number): BubbleLevel {
  return BUBBLE_LEVELS.find((l) => l.id === id) ?? BUBBLE_LEVELS[0];
}

export function getBubbleWorldLevels(worldId: number): BubbleLevel[] {
  return BUBBLE_LEVELS.filter((l) => l.worldId === worldId);
}

export function calculateBubbleStars(level: BubbleLevel, misses: number): number {
  if (misses <= level.starMaxMisses[0]) return 3;
  if (misses <= level.starMaxMisses[1]) return 2;
  return 1;
}

const BUBBLE_PROGRESS_KEY = 'bubblePop_progress_v1';

export function loadBubbleProgress(): Record<number, BubbleLevelProgress> {
  try {
    const raw = localStorage.getItem(BUBBLE_PROGRESS_KEY);
    if (raw) {
      return JSON.parse(raw) as Record<number, BubbleLevelProgress>;
    }
  } catch {
    // Ignore storage errors
  }
  return {};
}

export function saveBubbleLevelResult(
  levelId: number,
  stars: number,
  misses: number
): { progress: Record<number, BubbleLevelProgress>; isNewBest: boolean } {
  const progress = loadBubbleProgress();
  const prev = progress[levelId];
  const isNewBest = !prev || misses < prev.bestMisses;
  progress[levelId] = {
    stars: Math.max(prev?.stars ?? 0, stars),
    bestMisses: prev ? Math.min(prev.bestMisses, misses) : misses,
  };
  try {
    localStorage.setItem(BUBBLE_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
  return { progress, isNewBest };
}
