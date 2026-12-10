export interface SockItemDef {
  id: string;
  label: string;
  stinky: boolean;
}

export interface SockLevel {
  id: number;
  levelNumber: number;
  title: string;
  themeLabel: string;
  bgGradient: [string, string];
  /** Ordered or required stinky items to stuff into the sock */
  targets: string[];
  /** Fresh / clean decoy items to avoid */
  decoys: string[];
  stinkWord: string;
  /** Whether the player must throw the sock in the washing machine after stuffing */
  washAfter?: boolean;
}

export interface SockLevelProgress {
  stars: number;
  bestMisses: number | null;
}

const STORAGE_KEY = 'bronleyGames_sockProgress_v1';

export const SOCK_ITEMS: Record<string, SockItemDef> = {
  // Stinky foods
  onion: { id: 'onion', label: 'Onion', stinky: true },
  rotten_egg: { id: 'rotten_egg', label: 'Rotten Egg', stinky: true },
  garlic: { id: 'garlic', label: 'Garlic', stinky: true },
  limburger: { id: 'limburger', label: 'Stinky Cheese', stinky: true },
  sardines: { id: 'sardines', label: 'Sardines', stinky: true },
  durian: { id: 'durian', label: 'Durian', stinky: true },
  broccoli: { id: 'broccoli', label: 'Broccoli', stinky: true },
  cabbage: { id: 'cabbage', label: 'Cabbage', stinky: true },
  pickle: { id: 'pickle', label: 'Sour Pickle', stinky: true },
  tuna: { id: 'tuna', label: 'Tuna Can', stinky: true },
  mushroom: { id: 'mushroom', label: 'Moldy Shroom', stinky: true },
  swamp_sauce: { id: 'swamp_sauce', label: 'Swamp Sauce', stinky: true },

  // Fresh / clean decoys
  soap: { id: 'soap', label: 'Soap Bar', stinky: false },
  strawberry: { id: 'strawberry', label: 'Strawberry', stinky: false },
  mint: { id: 'mint', label: 'Mint Leaf', stinky: false },
  flower: { id: 'flower', label: 'Flower', stinky: false },
  lemon: { id: 'lemon', label: 'Fresh Lemon', stinky: false },
  toothpaste: { id: 'toothpaste', label: 'Toothpaste', stinky: false },
};

export const SOCK_LEVELS: SockLevel[] = [
  {
    id: 1,
    levelNumber: 1,
    title: 'Onion Opener',
    themeLabel: 'Starter Stink',
    bgGradient: ['#65a30d', '#a3e635'],
    targets: ['onion', 'onion', 'onion'],
    decoys: ['soap', 'strawberry'],
    stinkWord: 'PHEW! Eye-watering!',
  },
  {
    id: 2,
    levelNumber: 2,
    title: 'Rotten Breakfast',
    themeLabel: 'Eggy Fumes',
    bgGradient: ['#84cc16', '#fde047'],
    targets: ['rotten_egg', 'rotten_egg', 'rotten_egg'],
    decoys: ['soap', 'lemon'],
    stinkWord: 'PU! Rotten egg!',
    washAfter: true,
  },
  {
    id: 3,
    levelNumber: 3,
    title: 'Garlic Breath',
    themeLabel: 'Vampire Repellent',
    bgGradient: ['#16a34a', '#86efac'],
    targets: ['garlic', 'onion', 'garlic'],
    decoys: ['mint', 'flower'],
    stinkWord: 'Extra garlicky!',
  },
  {
    id: 4,
    levelNumber: 4,
    title: 'Cheesy Toes',
    themeLabel: 'Moldy Dairy',
    bgGradient: ['#ca8a04', '#a3e635'],
    targets: ['limburger', 'limburger', 'onion'],
    decoys: ['soap', 'strawberry'],
    stinkWord: 'Cheesy & funky!',
    washAfter: true,
  },
  {
    id: 5,
    levelNumber: 5,
    title: 'Fishy Business',
    themeLabel: 'Dockside Stink',
    bgGradient: ['#0d9488', '#84cc16'],
    targets: ['sardines', 'tuna', 'sardines'],
    decoys: ['lemon', 'soap'],
    stinkWord: 'So fishy!',
  },
  {
    id: 6,
    levelNumber: 6,
    title: 'Boiled Veggies',
    themeLabel: 'Kitchen Funk',
    bgGradient: ['#15803d', '#bef264'],
    targets: ['broccoli', 'cabbage', 'onion', 'broccoli'],
    decoys: ['mint', 'strawberry', 'soap'],
    stinkWord: 'Steamy stink!',
    washAfter: true,
  },
  {
    id: 7,
    levelNumber: 7,
    title: 'Durian Disaster',
    themeLabel: 'Spiky Stench',
    bgGradient: ['#4d7c0f', '#fde047'],
    targets: ['durian', 'durian', 'rotten_egg', 'durian'],
    decoys: ['strawberry', 'flower', 'lemon'],
    stinkWord: 'King of Stink!',
  },
  {
    id: 8,
    levelNumber: 8,
    title: 'Sour Pickle Jar',
    themeLabel: 'Briny Sock',
    bgGradient: ['#16a34a', '#4ade80'],
    targets: ['pickle', 'onion', 'pickle', 'garlic'],
    decoys: ['toothpaste', 'mint', 'soap'],
    stinkWord: 'Vinegar blast!',
    washAfter: true,
  },
  {
    id: 9,
    levelNumber: 9,
    title: 'Swamp Stew',
    themeLabel: 'Boggy Brew',
    bgGradient: ['#3f6212', '#84cc16'],
    targets: ['mushroom', 'swamp_sauce', 'rotten_egg', 'cabbage'],
    decoys: ['flower', 'soap', 'strawberry'],
    stinkWord: 'Swamp-tastic!',
  },
  {
    id: 10,
    levelNumber: 10,
    title: 'Tuna Meltdown',
    themeLabel: 'Fish & Cheese',
    bgGradient: ['#0f766e', '#a3e635'],
    targets: ['tuna', 'limburger', 'onion', 'tuna'],
    decoys: ['lemon', 'mint', 'toothpaste'],
    stinkWord: 'Double funk!',
    washAfter: true,
  },
  {
    id: 11,
    levelNumber: 11,
    title: 'Sulfur Bomb',
    themeLabel: 'Rotten Mix',
    bgGradient: ['#65a30d', '#facc15'],
    targets: ['rotten_egg', 'garlic', 'durian', 'rotten_egg'],
    decoys: ['soap', 'flower', 'mint'],
    stinkWord: 'Green cloud!',
  },
  {
    id: 12,
    levelNumber: 12,
    title: 'Mushroom Cave',
    themeLabel: 'Moldy Harvest',
    bgGradient: ['#4d7c0f', '#34d399'],
    targets: ['mushroom', 'onion', 'mushroom', 'swamp_sauce'],
    decoys: ['strawberry', 'toothpaste', 'soap'],
    stinkWord: 'Earthy & gross!',
    washAfter: true,
  },
  {
    id: 13,
    levelNumber: 13,
    title: 'Sardine Salad',
    themeLabel: 'Pungent Plate',
    bgGradient: ['#15803d', '#fde047'],
    targets: ['sardines', 'cabbage', 'pickle', 'onion'],
    decoys: ['lemon', 'flower', 'mint'],
    stinkWord: 'Pee-yew!',
  },
  {
    id: 14,
    levelNumber: 14,
    title: 'Gym Bag Special',
    themeLabel: 'Heavy Stink',
    bgGradient: ['#365314', '#84cc16'],
    targets: ['limburger', 'rotten_egg', 'garlic', 'sardines', 'onion'],
    decoys: ['soap', 'toothpaste', 'mint'],
    stinkWord: 'Clear the room!',
    washAfter: true,
  },
  {
    id: 15,
    levelNumber: 15,
    title: 'Spicy Swamp',
    themeLabel: 'Hot & Funky',
    bgGradient: ['#b45309', '#84cc16'],
    targets: ['swamp_sauce', 'onion', 'garlic', 'pickle', 'swamp_sauce'],
    decoys: ['strawberry', 'lemon', 'soap'],
    stinkWord: 'Spicy stink!',
  },
  {
    id: 16,
    levelNumber: 16,
    title: 'Triple Cheese',
    themeLabel: 'Foot Cheese',
    bgGradient: ['#eab308', '#65a30d'],
    targets: ['limburger', 'broccoli', 'limburger', 'garlic', 'limburger'],
    decoys: ['mint', 'flower', 'toothpaste'],
    stinkWord: 'Extra ripe!',
    washAfter: true,
  },
  {
    id: 17,
    levelNumber: 17,
    title: 'Rotten Smoothies',
    themeLabel: 'Yucky Blend',
    bgGradient: ['#4d7c0f', '#fbbf24'],
    targets: ['durian', 'rotten_egg', 'tuna', 'broccoli', 'durian'],
    decoys: ['strawberry', 'lemon', 'soap'],
    stinkWord: 'Blended stink!',
  },
  {
    id: 18,
    levelNumber: 18,
    title: 'Moldy Pantry',
    themeLabel: 'Expired Goods',
    bgGradient: ['#3f6212', '#4ade80'],
    targets: ['mushroom', 'cabbage', 'rotten_egg', 'limburger', 'sardines'],
    decoys: ['flower', 'mint', 'toothpaste'],
    stinkWord: 'Expired & funky!',
    washAfter: true,
  },
  {
    id: 19,
    levelNumber: 19,
    title: 'Toxic Laundry',
    themeLabel: 'Biohazard Sock',
    bgGradient: ['#166534', '#a3e635'],
    targets: ['swamp_sauce', 'durian', 'sardines', 'rotten_egg', 'garlic'],
    decoys: ['soap', 'lemon', 'strawberry'],
    stinkWord: 'Toxic fumes!',
  },
  {
    id: 20,
    levelNumber: 20,
    title: 'Mega-Stink Sock',
    themeLabel: 'Ultimate Stench',
    bgGradient: ['#14532d', '#84cc16'],
    targets: ['rotten_egg', 'onion', 'limburger', 'sardines', 'durian', 'swamp_sauce'],
    decoys: ['soap', 'mint', 'flower', 'toothpaste'],
    stinkWord: 'MAXIMUM STINK!',
    washAfter: true,
  },
];

export function getSockLevel(id: number): SockLevel {
  return SOCK_LEVELS.find((l) => l.id === id) ?? SOCK_LEVELS[0];
}

export function calculateSockStars(misses: number): number {
  if (misses === 0) return 3;
  if (misses <= 2) return 2;
  return 1;
}

export function loadSockProgress(): Record<number, SockLevelProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, SockLevelProgress>;
  } catch {
    return {};
  }
}

export function saveSockLevelResult(
  levelId: number,
  stars: number,
  misses: number
): { progress: Record<number, SockLevelProgress>; isNewBest: boolean } {
  const progress = loadSockProgress();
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
