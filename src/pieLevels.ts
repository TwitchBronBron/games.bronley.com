export type PieIngredientId =
  | 'apple'
  | 'cherry'
  | 'blueberry'
  | 'peach'
  | 'pumpkin'
  | 'pecan'
  | 'lime'
  | 'coconut'
  | 'mango'
  | 'banana'
  | 'chocolate'
  | 'peppermint'
  | 'sugar'
  | 'butter'
  | 'flour'
  | 'cinnamon'
  | 'cream'
  | 'crust'
  | 'garlic'
  | 'onion';

export type PieKitchenTheme = 'cozy' | 'autumn' | 'beach' | 'northpole';
export type ForkStyle = 'silver' | 'wooden' | 'spooky' | 'tiki' | 'candycane' | 'gold';

export interface PieWorld {
  id: number;
  name: string;
  subtitle: string;
  emoji: string;
  kitchen: PieKitchenTheme;
  bgGradient: [string, string];
  requiredStars: number;
}

export interface PieBossAttacker {
  emoji: string;
  name: string;
  fork: ForkStyle;
}

export interface PieLevel {
  id: number;
  worldId: number;
  levelNumber: number;
  title: string;
  pieName: string;
  fillingColor: string;
  crustColor: string;
  toppingLabel: string;
  kitchen: PieKitchenTheme;
  bgGradient: [string, string];
  ingredients: PieIngredientId[];
  decoys: PieIngredientId[];
  stirRequired: number;
  isBoss?: boolean;
  bossSeconds?: number;
  bossAttackers?: PieBossAttacker[];
}

export interface PieLevelProgress {
  stars: number;
  bestMisses: number | null;
}

const STORAGE_KEY = 'bronleyGames_pieProgress_v1';

export const PIE_INGREDIENT_LABELS: Record<PieIngredientId, string> = {
  apple: 'Apples',
  cherry: 'Cherries',
  blueberry: 'Blueberries',
  peach: 'Peaches',
  pumpkin: 'Pumpkin',
  pecan: 'Pecans',
  lime: 'Key Limes',
  coconut: 'Coconut',
  mango: 'Mango',
  banana: 'Bananas',
  chocolate: 'Chocolate',
  peppermint: 'Peppermint',
  sugar: 'Sugar',
  butter: 'Butter',
  flour: 'Flour',
  cinnamon: 'Cinnamon',
  cream: 'Whipped Cream',
  crust: 'Pie Crust',
  garlic: 'Garlic',
  onion: 'Onion',
};

export const PIE_WORLDS: PieWorld[] = [
  {
    id: 1,
    name: "Grandma's Kitchen",
    subtitle: '20 levels · Apple, Cherry, Berry & Peach!',
    emoji: '🍎',
    kitchen: 'cozy',
    bgGradient: ['#b45309', '#78350f'],
    requiredStars: 0,
  },
  {
    id: 2,
    name: 'Autumn Bakery',
    subtitle: '20 levels · Pumpkin, Pecan & Maple!',
    emoji: '🎃',
    kitchen: 'autumn',
    bgGradient: ['#c2410c', '#451a03'],
    requiredStars: 15,
  },
  {
    id: 3,
    name: 'Beach Pie Cafe',
    subtitle: '20 levels · Key Lime, Coconut & Mango!',
    emoji: '🥥',
    kitchen: 'beach',
    bgGradient: ['#0284c7', '#0f766e'],
    requiredStars: 35,
  },
  {
    id: 4,
    name: 'North Pole Bakery',
    subtitle: '20 levels · Chocolate, Peppermint & Cocoa!',
    emoji: '🍫',
    kitchen: 'northpole',
    bgGradient: ['#991b1b', '#1e3a8a'],
    requiredStars: 55,
  },
];

interface PieChapterSpec {
  pieName: string;
  fillingColor: string;
  crustColor: string;
  toppingLabel: string;
  mainIngredients: PieIngredientId[];
  decoys: PieIngredientId[];
  bossTitle: string;
  bossAttackers: PieBossAttacker[];
}

function buildPieWorld(
  worldId: number,
  startId: number,
  kitchen: PieKitchenTheme,
  bg: [string, string],
  chapters: PieChapterSpec[]
): PieLevel[] {
  const levels: PieLevel[] = [];
  for (let i = 0; i < 20; i++) {
    const levelNumber = i + 1;
    const chIdx = Math.floor(i / 5);
    const step = i % 5; // 0..3 bake, 4 boss
    const ch = chapters[chIdx];
    const isBoss = step === 4;
    const count = Math.min(ch.mainIngredients.length, 3 + step);

    levels.push({
      id: startId + i,
      worldId,
      levelNumber,
      title: isBoss
        ? ch.bossTitle
        : step === 0
          ? `${ch.pieName} Prep`
          : step === 1
            ? `Sweet ${ch.pieName}`
            : step === 2
              ? `Spiced ${ch.pieName}`
              : `Grand ${ch.pieName}`,
      pieName: ch.pieName,
      fillingColor: ch.fillingColor,
      crustColor: ch.crustColor,
      toppingLabel: ch.toppingLabel,
      kitchen,
      bgGradient: bg,
      ingredients: isBoss ? [] : ch.mainIngredients.slice(0, count),
      decoys: isBoss ? [] : ch.decoys,
      stirRequired: 100,
      isBoss,
      bossSeconds: isBoss ? 10 + chIdx * 1.5 : undefined,
      bossAttackers: isBoss ? ch.bossAttackers : undefined,
    });
  }
  return levels;
}

const WORLD1_PIE_LEVELS = buildPieWorld(1, 1, 'cozy', ['#b45309', '#78350f'], [
  {
    pieName: 'Apple Pie',
    fillingColor: '#f59e0b',
    crustColor: '#d97706',
    toppingLabel: 'Lattice Crust',
    mainIngredients: ['apple', 'sugar', 'cinnamon', 'butter', 'apple', 'flour'],
    decoys: ['garlic', 'onion'],
    bossTitle: 'Grandpa’s Fork!',
    bossAttackers: [{ emoji: '👴', name: 'Grandpa', fork: 'silver' }],
  },
  {
    pieName: 'Cherry Pie',
    fillingColor: '#dc2626',
    crustColor: '#d97706',
    toppingLabel: 'Golden Crust',
    mainIngredients: ['cherry', 'sugar', 'butter', 'cherry', 'flour', 'cinnamon'],
    decoys: ['onion', 'garlic'],
    bossTitle: 'Sneaky Cousins!',
    bossAttackers: [
      { emoji: '👧', name: 'Maya', fork: 'wooden' },
      { emoji: '👦', name: 'Leo', fork: 'silver' },
    ],
  },
  {
    pieName: 'Blueberry Pie',
    fillingColor: '#2563eb',
    crustColor: '#b45309',
    toppingLabel: 'Sugar Crust',
    mainIngredients: ['blueberry', 'sugar', 'butter', 'blueberry', 'flour', 'cinnamon'],
    decoys: ['garlic', 'onion'],
    bossTitle: 'Auntie’s Taste Test!',
    bossAttackers: [
      { emoji: '👩', name: 'Auntie', fork: 'silver' },
      { emoji: '🐶', name: 'Barnaby', fork: 'wooden' },
    ],
  },
  {
    pieName: 'Peach Cobbler',
    fillingColor: '#fb923c',
    crustColor: '#d97706',
    toppingLabel: 'Whipped Cream',
    mainIngredients: ['peach', 'sugar', 'cinnamon', 'butter', 'peach', 'cream'],
    decoys: ['onion', 'garlic'],
    bossTitle: 'Family Pie Feast!',
    bossAttackers: [
      { emoji: '👴', name: 'Grandpa', fork: 'gold' },
      { emoji: '👧', name: 'Maya', fork: 'silver' },
      { emoji: '👦', name: 'Leo', fork: 'wooden' },
    ],
  },
]);

const WORLD2_PIE_LEVELS = buildPieWorld(2, 21, 'autumn', ['#c2410c', '#451a03'], [
  {
    pieName: 'Pumpkin Pie',
    fillingColor: '#ea580c',
    crustColor: '#b45309',
    toppingLabel: 'Whipped Cream',
    mainIngredients: ['pumpkin', 'sugar', 'cinnamon', 'butter', 'cream', 'flour'],
    decoys: ['garlic', 'onion'],
    bossTitle: 'Hungry Goblin!',
    bossAttackers: [{ emoji: '👺', name: 'Goblin', fork: 'spooky' }],
  },
  {
    pieName: 'Pecan Pie',
    fillingColor: '#78350f',
    crustColor: '#d97706',
    toppingLabel: 'Caramel Glaze',
    mainIngredients: ['pecan', 'sugar', 'butter', 'pecan', 'flour', 'cinnamon'],
    decoys: ['onion', 'garlic'],
    bossTitle: 'Trick-or-Treaters!',
    bossAttackers: [
      { emoji: '👻', name: 'Ghost', fork: 'spooky' },
      { emoji: '🧙', name: 'Witch', fork: 'wooden' },
    ],
  },
  {
    pieName: 'Spiced Apple',
    fillingColor: '#d97706',
    crustColor: '#92400e',
    toppingLabel: 'Crumble Top',
    mainIngredients: ['apple', 'cinnamon', 'pecan', 'sugar', 'butter', 'flour'],
    decoys: ['garlic', 'onion'],
    bossTitle: 'Scarecrow Raid!',
    bossAttackers: [
      { emoji: '🎃', name: 'Jack', fork: 'spooky' },
      { emoji: '🦝', name: 'Bandit', fork: 'wooden' },
    ],
  },
  {
    pieName: 'Harvest Pie',
    fillingColor: '#c2410c',
    crustColor: '#b45309',
    toppingLabel: 'Cream Swirl',
    mainIngredients: ['pumpkin', 'pecan', 'cinnamon', 'sugar', 'butter', 'cream'],
    decoys: ['onion', 'garlic'],
    bossTitle: 'Spooky Pie Mob!',
    bossAttackers: [
      { emoji: '🎃', name: 'Jack', fork: 'spooky' },
      { emoji: '👻', name: 'Ghost', fork: 'silver' },
      { emoji: '🧙', name: 'Witch', fork: 'gold' },
    ],
  },
]);

const WORLD3_PIE_LEVELS = buildPieWorld(3, 41, 'beach', ['#0284c7', '#0f766e'], [
  {
    pieName: 'Key Lime Pie',
    fillingColor: '#84cc16',
    crustColor: '#eab308',
    toppingLabel: 'Whipped Cream',
    mainIngredients: ['lime', 'sugar', 'cream', 'butter', 'lime', 'flour'],
    decoys: ['garlic', 'onion'],
    bossTitle: 'Beach Seagulls!',
    bossAttackers: [{ emoji: '🦀', name: 'Pinchy', fork: 'tiki' }],
  },
  {
    pieName: 'Coconut Cream',
    fillingColor: '#fef3c7',
    crustColor: '#ca8a04',
    toppingLabel: 'Toasted Coconut',
    mainIngredients: ['coconut', 'cream', 'sugar', 'butter', 'coconut', 'flour'],
    decoys: ['onion', 'garlic'],
    bossTitle: 'Surfer Crew!',
    bossAttackers: [
      { emoji: '🏄', name: 'Kai', fork: 'tiki' },
      { emoji: '🐒', name: 'Coco', fork: 'wooden' },
    ],
  },
  {
    pieName: 'Mango Tart',
    fillingColor: '#fbbf24',
    crustColor: '#d97706',
    toppingLabel: 'Mango Glaze',
    mainIngredients: ['mango', 'sugar', 'lime', 'butter', 'mango', 'cream'],
    decoys: ['garlic', 'onion'],
    bossTitle: 'Pirate Captain!',
    bossAttackers: [
      { emoji: '🏴‍☠️', name: 'Captain', fork: 'gold' },
      { emoji: '🦜', name: 'Polly', fork: 'tiki' },
    ],
  },
  {
    pieName: 'Banana Cream',
    fillingColor: '#fde047',
    crustColor: '#b45309',
    toppingLabel: 'Cream & Coconut',
    mainIngredients: ['banana', 'cream', 'coconut', 'sugar', 'butter', 'banana'],
    decoys: ['onion', 'garlic'],
    bossTitle: 'Luau Pie Feast!',
    bossAttackers: [
      { emoji: '🏴‍☠️', name: 'Captain', fork: 'gold' },
      { emoji: '🏄', name: 'Kai', fork: 'tiki' },
      { emoji: '🐒', name: 'Coco', fork: 'wooden' },
    ],
  },
]);

const WORLD4_PIE_LEVELS = buildPieWorld(4, 61, 'northpole', ['#991b1b', '#1e3a8a'], [
  {
    pieName: 'Chocolate Silk',
    fillingColor: '#451a03',
    crustColor: '#78350f',
    toppingLabel: 'Whipped Cream',
    mainIngredients: ['chocolate', 'cream', 'sugar', 'butter', 'chocolate', 'flour'],
    decoys: ['garlic', 'onion'],
    bossTitle: 'Cheeky Elf!',
    bossAttackers: [{ emoji: '🧝', name: 'Jingle', fork: 'candycane' }],
  },
  {
    pieName: 'Peppermint Pie',
    fillingColor: '#f43f5e',
    crustColor: '#451a03',
    toppingLabel: 'Candy Swirl',
    mainIngredients: ['peppermint', 'chocolate', 'cream', 'sugar', 'butter', 'peppermint'],
    decoys: ['onion', 'garlic'],
    bossTitle: 'Hungry Snowmen!',
    bossAttackers: [
      { emoji: '⛄', name: 'Frosty', fork: 'candycane' },
      { emoji: '🐧', name: 'Puddles', fork: 'silver' },
    ],
  },
  {
    pieName: 'Cocoa Cherry',
    fillingColor: '#7f1d1d',
    crustColor: '#78350f',
    toppingLabel: 'Chocolate Cream',
    mainIngredients: ['chocolate', 'cherry', 'sugar', 'cream', 'butter', 'cinnamon'],
    decoys: ['garlic', 'onion'],
    bossTitle: 'Reindeer Snack!',
    bossAttackers: [
      { emoji: '🦌', name: 'Rudolph', fork: 'gold' },
      { emoji: '🧝', name: 'Jingle', fork: 'candycane' },
    ],
  },
  {
    pieName: 'North Pole Pie',
    fillingColor: '#be123c',
    crustColor: '#92400e',
    toppingLabel: 'Peppermint Cream',
    mainIngredients: ['chocolate', 'peppermint', 'cream', 'cinnamon', 'sugar', 'butter'],
    decoys: ['onion', 'garlic'],
    bossTitle: 'Santa Wants Pie!',
    bossAttackers: [
      { emoji: '🎅', name: 'Santa', fork: 'gold' },
      { emoji: '🧝', name: 'Jingle', fork: 'candycane' },
      { emoji: '⛄', name: 'Frosty', fork: 'silver' },
    ],
  },
]);

export const PIE_LEVELS: PieLevel[] = [
  ...WORLD1_PIE_LEVELS,
  ...WORLD2_PIE_LEVELS,
  ...WORLD3_PIE_LEVELS,
  ...WORLD4_PIE_LEVELS,
];

export function getPieLevel(id: number): PieLevel {
  return PIE_LEVELS.find((l) => l.id === id) ?? PIE_LEVELS[0];
}

export function getPieWorldLevels(worldId: number): PieLevel[] {
  return PIE_LEVELS.filter((l) => l.worldId === worldId);
}

export function getPieWorldStars(
  worldId: number,
  progress: Record<number, PieLevelProgress>
): number {
  return getPieWorldLevels(worldId).reduce(
    (sum, lvl) => sum + (progress[lvl.id]?.stars ?? 0),
    0
  );
}

export function getTotalPieStars(progress: Record<number, PieLevelProgress>): number {
  return Object.values(progress).reduce((sum, p) => sum + (p?.stars ?? 0), 0);
}

export function calculatePieStars(misses: number): number {
  if (misses === 0) return 3;
  if (misses <= 2) return 2;
  return 1;
}

export function loadPieProgress(): Record<number, PieLevelProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function savePieLevelResult(
  levelId: number,
  stars: number,
  misses: number
): { progress: Record<number, PieLevelProgress>; isNewBest: boolean } {
  const progress = loadPieProgress();
  if (stars <= 0) {
    return { progress, isNewBest: false };
  }
  const prev = progress[levelId];
  const prevStars = prev?.stars ?? 0;
  const isNewBest = stars > prevStars || (stars === prevStars && (prev?.bestMisses ?? 999) > misses);

  progress[levelId] = {
    stars: Math.max(prevStars, stars),
    bestMisses: prev?.bestMisses != null ? Math.min(prev.bestMisses, misses) : misses,
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }

  return { progress, isNewBest };
}
