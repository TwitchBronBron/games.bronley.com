export type TreeSlotShape =
  | 'star'
  | 'light_red'
  | 'light_gold'
  | 'light_blue'
  | 'ball_red'
  | 'ball_gold'
  | 'ball_blue'
  | 'candy_cane'
  | 'bell'
  | 'bow'
  | 'snowflake'
  | 'gingerbread'
  | 'broken_ball';

export interface TreeSlot {
  id: string;
  shape: TreeSlotShape;
  label: string;
  /** % position inside the tree container */
  x: number;
  y: number;
}

export interface DecorateLevel {
  id: number;
  levelNumber: number;
  title: string;
  storyText: string;
  storyEmoji: string;
  bgGradient: [string, string];
  slots: TreeSlot[];
  /** Bonus level 4: chop the fallen tree slowly! */
  isChopBonus?: boolean;
  chopCount?: number;
}

export interface DecorateLevelProgress {
  stars: number;
  bestMisses: number | null;
}

const STORAGE_KEY = 'bronleyGames_decorateProgress_v1';

export const DECORATE_LEVELS: DecorateLevel[] = [
  {
    id: 1,
    levelNumber: 1,
    title: 'String the Lights',
    storyText: 'Put each glowing light in its spot!',
    storyEmoji: '💡',
    bgGradient: ['#0f766e', '#14b8a6'],
    slots: [
      { id: 's1', shape: 'light_gold', label: 'Gold Light', x: 50, y: 28 },
      { id: 's2', shape: 'light_red', label: 'Red Light', x: 38, y: 48 },
      { id: 's3', shape: 'light_blue', label: 'Blue Light', x: 62, y: 48 },
      { id: 's4', shape: 'light_gold', label: 'Gold Light', x: 46, y: 68 },
    ],
  },
  {
    id: 2,
    levelNumber: 2,
    title: 'Simple Ornaments',
    storyText: 'Hang the round ornaments on the tree!',
    storyEmoji: '🔴',
    bgGradient: ['#0369a1', '#38bdf8'],
    slots: [
      { id: 's1', shape: 'ball_red', label: 'Red Ball', x: 42, y: 38 },
      { id: 's2', shape: 'ball_gold', label: 'Gold Ball', x: 58, y: 42 },
      { id: 's3', shape: 'ball_blue', label: 'Blue Ball', x: 34, y: 64 },
      { id: 's4', shape: 'ball_red', label: 'Red Ball', x: 64, y: 66 },
    ],
  },
  {
    id: 3,
    levelNumber: 3,
    title: 'Canes & Star',
    storyText: 'Add candy canes and crown the tree!',
    storyEmoji: '⭐',
    bgGradient: ['#1d4ed8', '#60a5fa'],
    slots: [
      { id: 's1', shape: 'star', label: 'Tree Star', x: 50, y: 11 },
      { id: 's2', shape: 'candy_cane', label: 'Candy Cane', x: 31, y: 52 },
      { id: 's3', shape: 'candy_cane', label: 'Candy Cane', x: 69, y: 54 },
      { id: 's4', shape: 'ball_gold', label: 'Gold Ball', x: 24, y: 72 },
      { id: 's5', shape: 'ball_blue', label: 'Blue Ball', x: 76, y: 72 },
    ],
  },
  {
    id: 4,
    levelNumber: 4,
    title: 'Santa Shook the Tree!',
    storyText: 'Ho-ho-WHOA! Catch the ornaments before they hit the ground!',
    storyEmoji: '🎅',
    bgGradient: ['#b45309', '#f59e0b'],
    slots: [],
    isChopBonus: true,
    chopCount: 13,
  },
  {
    id: 5,
    levelNumber: 5,
    title: 'Cat Wrecked It!',
    storyText: 'Meow! The cat jumped in! Re-decorate!',
    storyEmoji: '🐱',
    bgGradient: ['#be185d', '#f472b6'],
    slots: [
      { id: 's1', shape: 'star', label: 'Tree Star', x: 50, y: 12 },
      { id: 's2', shape: 'light_red', label: 'Red Light', x: 42, y: 34 },
      { id: 's3', shape: 'ball_gold', label: 'Gold Ball', x: 58, y: 38 },
      { id: 's4', shape: 'bow', label: 'Red Bow', x: 36, y: 58 },
      { id: 's5', shape: 'bell', label: 'Gold Bell', x: 62, y: 62 },
    ],
  },
  {
    id: 6,
    levelNumber: 6,
    title: 'Dog Knocked It Over!',
    storyText: 'Woof! Wagging tail! Fix the tree!',
    storyEmoji: '🐶',
    bgGradient: ['#c2410c', '#fb923c'],
    slots: [
      { id: 's1', shape: 'star', label: 'Tree Star', x: 50, y: 12 },
      { id: 's2', shape: 'bell', label: 'Gold Bell', x: 42, y: 34 },
      { id: 's3', shape: 'candy_cane', label: 'Candy Cane', x: 59, y: 38 },
      { id: 's4', shape: 'ball_blue', label: 'Blue Ball', x: 34, y: 58 },
      { id: 's5', shape: 'light_gold', label: 'Gold Light', x: 52, y: 58 },
      { id: 's6', shape: 'bow', label: 'Red Bow', x: 66, y: 68 },
    ],
  },
  {
    id: 7,
    levelNumber: 7,
    title: 'Santa Tripped!',
    storyText: 'Ho-ho-WHOA! Hang the cracked ornaments too!',
    storyEmoji: '🎅',
    bgGradient: ['#dc2626', '#ef4444'],
    slots: [
      { id: 's1', shape: 'star', label: 'Tree Star', x: 50, y: 12 },
      { id: 's2', shape: 'broken_ball', label: 'Cracked Ball', x: 40, y: 36 },
      { id: 's3', shape: 'gingerbread', label: 'Gingerbread', x: 60, y: 38 },
      { id: 's4', shape: 'candy_cane', label: 'Candy Cane', x: 34, y: 58 },
      { id: 's5', shape: 'broken_ball', label: 'Cracked Ball', x: 54, y: 60 },
      { id: 's6', shape: 'bell', label: 'Gold Bell', x: 67, y: 68 },
    ],
  },
  {
    id: 8,
    levelNumber: 8,
    title: 'Grinch Stole the Tree!',
    storyText: 'The Grinch swiped everything! Put it back!',
    storyEmoji: '💚',
    bgGradient: ['#15803d', '#4ade80'],
    slots: [
      { id: 's1', shape: 'star', label: 'Tree Star', x: 50, y: 12 },
      { id: 's2', shape: 'snowflake', label: 'Snowflake', x: 41, y: 34 },
      { id: 's3', shape: 'light_blue', label: 'Blue Light', x: 59, y: 36 },
      { id: 's4', shape: 'gingerbread', label: 'Gingerbread', x: 34, y: 56 },
      { id: 's5', shape: 'ball_red', label: 'Red Ball', x: 52, y: 58 },
      { id: 's6', shape: 'snowflake', label: 'Snowflake', x: 67, y: 68 },
    ],
  },
  {
    id: 9,
    levelNumber: 9,
    title: 'Snowball Fight!',
    storyText: 'A snowball smashed the tree! Patch it up!',
    storyEmoji: '❄️',
    bgGradient: ['#0284c7', '#7dd3fc'],
    slots: [
      { id: 's1', shape: 'star', label: 'Tree Star', x: 50, y: 12 },
      { id: 's2', shape: 'snowflake', label: 'Snowflake', x: 40, y: 32 },
      { id: 's3', shape: 'broken_ball', label: 'Cracked Ball', x: 60, y: 34 },
      { id: 's4', shape: 'light_gold', label: 'Gold Light', x: 33, y: 54 },
      { id: 's5', shape: 'bow', label: 'Red Bow', x: 50, y: 56 },
      { id: 's6', shape: 'broken_ball', label: 'Cracked Ball', x: 67, y: 62 },
      { id: 's7', shape: 'bell', label: 'Gold Bell', x: 42, y: 72 },
    ],
  },
  {
    id: 10,
    levelNumber: 10,
    title: 'Reindeer Zoomies!',
    storyText: 'Rudolph dashed by! Match every shape!',
    storyEmoji: '🦌',
    bgGradient: ['#7c2d12', '#f59e0b'],
    slots: [
      { id: 's1', shape: 'star', label: 'Tree Star', x: 50, y: 12 },
      { id: 's2', shape: 'bell', label: 'Gold Bell', x: 40, y: 32 },
      { id: 's3', shape: 'candy_cane', label: 'Candy Cane', x: 60, y: 34 },
      { id: 's4', shape: 'gingerbread', label: 'Gingerbread', x: 33, y: 54 },
      { id: 's5', shape: 'ball_gold', label: 'Gold Ball', x: 51, y: 54 },
      { id: 's6', shape: 'light_red', label: 'Red Light', x: 67, y: 58 },
      { id: 's7', shape: 'bow', label: 'Red Bow', x: 42, y: 72 },
    ],
  },
  {
    id: 11,
    levelNumber: 11,
    title: 'Elf Prank!',
    storyText: 'Cheeky elves! Decorate it better than ever!',
    storyEmoji: '🧝',
    bgGradient: ['#166534', '#22c55e'],
    slots: [
      { id: 's1', shape: 'star', label: 'Tree Star', x: 50, y: 12 },
      { id: 's2', shape: 'broken_ball', label: 'Cracked Ball', x: 40, y: 32 },
      { id: 's3', shape: 'snowflake', label: 'Snowflake', x: 60, y: 34 },
      { id: 's4', shape: 'gingerbread', label: 'Gingerbread', x: 32, y: 52 },
      { id: 's5', shape: 'bow', label: 'Red Bow', x: 50, y: 54 },
      { id: 's6', shape: 'candy_cane', label: 'Candy Cane', x: 68, y: 56 },
      { id: 's7', shape: 'light_blue', label: 'Blue Light', x: 38, y: 72 },
      { id: 's8', shape: 'bell', label: 'Gold Bell', x: 62, y: 72 },
    ],
  },
  {
    id: 12,
    levelNumber: 12,
    title: 'Grand Christmas Tree!',
    storyText: 'Final Masterpiece! Make it shine bright!',
    storyEmoji: '🎄',
    bgGradient: ['#991b1b', '#15803d'],
    slots: [
      { id: 's1', shape: 'star', label: 'Tree Star', x: 50, y: 12 },
      { id: 's2', shape: 'light_gold', label: 'Gold Light', x: 41, y: 31 },
      { id: 's3', shape: 'snowflake', label: 'Snowflake', x: 59, y: 32 },
      { id: 's4', shape: 'bell', label: 'Gold Bell', x: 32, y: 50 },
      { id: 's5', shape: 'gingerbread', label: 'Gingerbread', x: 50, y: 50 },
      { id: 's6', shape: 'candy_cane', label: 'Candy Cane', x: 68, y: 52 },
      { id: 's7', shape: 'bow', label: 'Red Bow', x: 34, y: 70 },
      { id: 's8', shape: 'ball_red', label: 'Red Ball', x: 50, y: 71 },
      { id: 's9', shape: 'light_blue', label: 'Blue Light', x: 66, y: 70 },
    ],
  },
];

export function getDecorateLevel(id: number): DecorateLevel {
  return DECORATE_LEVELS.find((l) => l.id === id) ?? DECORATE_LEVELS[0];
}

export function calculateDecorateStars(misses: number): number {
  if (misses === 0) return 3;
  if (misses <= 2) return 2;
  return 1;
}

export function loadDecorateProgress(): Record<number, DecorateLevelProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, DecorateLevelProgress>;
  } catch {
    return {};
  }
}

export function saveDecorateLevelResult(
  levelId: number,
  stars: number,
  misses: number
): { progress: Record<number, DecorateLevelProgress>; isNewBest: boolean } {
  const progress = loadDecorateProgress();
  const prev = progress[levelId];
  const isNewBest = !prev || prev.bestMisses === null || misses < prev.bestMisses;
  progress[levelId] = {
    stars: Math.max(prev?.stars ?? 0, stars),
    bestMisses: prev?.bestMisses != null ? Math.min(prev.bestMisses, misses) : misses,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
  return { progress, isNewBest };
}
