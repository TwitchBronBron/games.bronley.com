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

function buildBubbleLevels(): BubbleLevel[] {
  const levels: BubbleLevel[] = [];
  let id = 1;

  for (let worldId = 1; worldId <= 4; worldId++) {
    const names = BUBBLE_ROUND_NAMES[worldId];
    for (let r = 1; r <= 20; r++) {
      const t = (r - 1) / 19;
      let bubbleCount: number;
      let moveSpeed: number;
      let sizeScale: number;
      let starMaxMisses: [number, number];

      if (worldId === 1) {
        bubbleCount = Math.round(15 + t * 20); // 15..35
        moveSpeed = r <= 10 ? 0 : Math.round(25 + (r - 10) * 4); // calm -> very gentle drift
        sizeScale = 1.0;
        starMaxMisses = [1, 4];
      } else if (worldId === 2) {
        bubbleCount = Math.round(25 + t * 20); // 25..45
        moveSpeed = Math.round(65 + t * 85); // 65..150 px/s
        sizeScale = Number((1.0 - t * 0.08).toFixed(2));
        starMaxMisses = [2, 5];
      } else if (worldId === 3) {
        bubbleCount = Math.round(30 + t * 25); // 30..55
        moveSpeed = Math.round(155 + t * 105); // 155..260 px/s
        sizeScale = Number((0.92 - t * 0.1).toFixed(2));
        starMaxMisses = [2, 6];
      } else {
        bubbleCount = Math.round(35 + t * 25); // 35..60
        moveSpeed = Math.round(265 + t * 125); // 265..390 px/s
        sizeScale = Number((0.84 - t * 0.12).toFixed(2)); // 0.84..0.72
        starMaxMisses = [3, 7];
      }

      levels.push({
        id: id++,
        worldId,
        levelNumber: r,
        title: names[r - 1],
        bubbleCount,
        moveSpeed,
        sizeScale,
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
