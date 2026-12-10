export type StinkyClothingKind = 'sock' | 'shirt' | 'shoes' | 'gloves';
export type WasherTier = 'old' | 'medium' | 'new';
export type BossMode = 'attack' | 'hide' | 'run';

export interface SockWorld {
  id: number;
  name: string;
  seasonLabel: string;
  clothingKind: StinkyClothingKind;
  emoji: string;
  bgGradient: [string, string];
  requiredStars: number;
}

export interface SockItemDef {
  id: string;
  label: string;
  stinky: boolean;
}

export interface SockLevel {
  id: number;
  worldId: number;
  levelNumber: number;
  title: string;
  themeLabel: string;
  clothingKind: StinkyClothingKind;
  bgGradient: [string, string];
  /** Non-boss levels: stinky items to stuff */
  targets: string[];
  /** Non-boss levels: fresh decoy items to avoid */
  decoys: string[];
  stinkWord: string;
  /** Dedicated starred Boss Battle against washing machine(s) */
  isBoss?: boolean;
  bossMode?: BossMode;
  washerTier?: WasherTier;
  washerCount?: number;
  chaseSeconds?: number;
}

export interface SockLevelProgress {
  stars: number;
  bestMisses: number | null;
}

const STORAGE_KEY = 'bronleyGames_sockProgress_v2';

export const SOCK_WORLDS: SockWorld[] = [
  {
    id: 1,
    name: 'Stinky Sock',
    seasonLabel: 'Springtime Stink',
    clothingKind: 'sock',
    emoji: '🧦',
    bgGradient: ['#65a30d', '#a3e635'],
    requiredStars: 0,
  },
  {
    id: 2,
    name: 'Stinky Shirt',
    seasonLabel: 'Summer Picnic Funk',
    clothingKind: 'shirt',
    emoji: '👕',
    bgGradient: ['#0d9488', '#fde047'],
    requiredStars: 12,
  },
  {
    id: 3,
    name: 'Stinky Shoes',
    seasonLabel: 'Fall Harvest Rot',
    clothingKind: 'shoes',
    emoji: '👟',
    bgGradient: ['#c2410c', '#f59e0b'],
    requiredStars: 26,
  },
  {
    id: 4,
    name: 'Stinky Gloves',
    seasonLabel: 'Swamp Lab',
    clothingKind: 'gloves',
    emoji: '🧤',
    bgGradient: ['#3f6212', '#22c55e'],
    requiredStars: 40,
  },
];

export const SOCK_ITEMS: Record<string, SockItemDef> = {
  // Springtime & general stinky foods
  onion: { id: 'onion', label: 'Onion', stinky: true },
  rotten_egg: { id: 'rotten_egg', label: 'Rotten Egg', stinky: true },
  garlic: { id: 'garlic', label: 'Garlic', stinky: true },
  mushy_banana: { id: 'mushy_banana', label: 'Mushy Banana', stinky: true },
  sour_apple: { id: 'sour_apple', label: 'Rotten Apple', stinky: true },
  rotten_strawberry: { id: 'rotten_strawberry', label: 'Moldy Berry', stinky: true },
  // Summer picnic stinky
  limburger: { id: 'limburger', label: 'Stinky Cheese', stinky: true },
  blue_cheese: { id: 'blue_cheese', label: 'Blue Cheese', stinky: true },
  sardines: { id: 'sardines', label: 'Sardines', stinky: true },
  tuna: { id: 'tuna', label: 'Tuna Can', stinky: true },
  pickle: { id: 'pickle', label: 'Sour Pickle', stinky: true },
  vinegar: { id: 'vinegar', label: 'Vinegar Bottle', stinky: true },
  cabbage: { id: 'cabbage', label: 'Boiled Cabbage', stinky: true },
  // Fall harvest rot
  rotten_pumpkin: { id: 'rotten_pumpkin', label: 'Rotten Pumpkin', stinky: true },
  rotting_leaves: { id: 'rotting_leaves', label: 'Rotting Leaves', stinky: true },
  muddy_acorn: { id: 'muddy_acorn', label: 'Muddy Acorn', stinky: true },
  mushroom: { id: 'mushroom', label: 'Moldy Shroom', stinky: true },
  // Swamp lab stinky
  durian: { id: 'durian', label: 'Durian', stinky: true },
  broccoli: { id: 'broccoli', label: 'Steamed Broccoli', stinky: true },
  swamp_sauce: { id: 'swamp_sauce', label: 'Swamp Sauce', stinky: true },
  skunk: { id: 'skunk', label: 'Skunk', stinky: true },

  // Fresh / clean decoys
  soap: { id: 'soap', label: 'Soap Bar', stinky: false },
  strawberry: { id: 'strawberry', label: 'Fresh Berry', stinky: false },
  mint: { id: 'mint', label: 'Mint Leaf', stinky: false },
  flower: { id: 'flower', label: 'Spring Flower', stinky: false },
  lemon: { id: 'lemon', label: 'Fresh Lemon', stinky: false },
  toothpaste: { id: 'toothpaste', label: 'Toothpaste', stinky: false },
};

export const SOCK_LEVELS: SockLevel[] = [
  // WORLD 1: STINKY SOCK (Springtime Stink)
  {
    id: 1, worldId: 1, levelNumber: 1, title: 'Onion Opener', themeLabel: 'Spring Garden',
    clothingKind: 'sock', bgGradient: ['#65a30d', '#a3e635'],
    targets: ['onion', 'onion', 'onion'], decoys: ['soap', 'flower'],
    stinkWord: 'PHEW! Eye-watering!',
  },
  {
    id: 2, worldId: 1, levelNumber: 2, title: 'Mushy Fruit', themeLabel: 'Rotting Spring Fruit',
    clothingKind: 'sock', bgGradient: ['#84cc16', '#fde047'],
    targets: ['mushy_banana', 'rotten_strawberry', 'sour_apple'], decoys: ['strawberry', 'lemon'],
    stinkWord: 'Squishy & stinky!',
  },
  {
    id: 3, worldId: 1, levelNumber: 3, title: 'Old Rusty Washer', themeLabel: 'BOSS FIGHT',
    clothingKind: 'sock', bgGradient: ['#b45309', '#84cc16'],
    targets: [], decoys: [], stinkWord: 'ESCAPED!',
    isBoss: true, bossMode: 'attack', washerTier: 'old', washerCount: 1, chaseSeconds: 6,
  },
  {
    id: 4, worldId: 1, levelNumber: 4, title: 'Rotten Easter', themeLabel: 'Eggy Fumes',
    clothingKind: 'sock', bgGradient: ['#4d7c0f', '#bef264'],
    targets: ['rotten_egg', 'pickle', 'onion', 'rotten_egg'], decoys: ['flower', 'soap', 'mint'],
    stinkWord: 'PU! Rotten egg!',
  },
  {
    id: 5, worldId: 1, levelNumber: 5, title: 'Garlic Sprout', themeLabel: 'Spring Stench',
    clothingKind: 'sock', bgGradient: ['#16a34a', '#86efac'],
    targets: ['garlic', 'pickle', 'vinegar', 'onion'], decoys: ['mint', 'flower', 'lemon'],
    stinkWord: 'Garlicky!',
  },
  {
    id: 6, worldId: 1, levelNumber: 6, title: 'Rusty Spin Cycle', themeLabel: 'BOSS FIGHT',
    clothingKind: 'sock', bgGradient: ['#92400e', '#a3e635'],
    targets: [], decoys: [], stinkWord: 'ESCAPED!',
    isBoss: true, bossMode: 'hide', washerTier: 'old', washerCount: 1, chaseSeconds: 7,
  },
  {
    id: 7, worldId: 1, levelNumber: 7, title: 'Berry Rot', themeLabel: 'Overripe Fruit',
    clothingKind: 'sock', bgGradient: ['#65a30d', '#fbbf24'],
    targets: ['rotten_strawberry', 'mushy_banana', 'rotten_egg', 'sour_apple'], decoys: ['strawberry', 'toothpaste', 'soap'],
    stinkWord: 'Fruity funk!',
  },
  {
    id: 8, worldId: 1, levelNumber: 8, title: 'Garden Compost', themeLabel: 'Spring Compost',
    clothingKind: 'sock', bgGradient: ['#15803d', '#a3e635'],
    targets: ['onion', 'pickle', 'blue_cheese', 'rotten_egg', 'skunk'], decoys: ['flower', 'mint', 'soap'],
    stinkWord: 'Compost king!',
  },
  {
    id: 9, worldId: 1, levelNumber: 9, title: 'Springtime Soup', themeLabel: 'Gross Mix',
    clothingKind: 'sock', bgGradient: ['#3f6212', '#fde047'],
    targets: ['rotten_egg', 'sour_apple', 'garlic', 'rotten_strawberry', 'onion'], decoys: ['lemon', 'strawberry', 'toothpaste'],
    stinkWord: 'Mega spring stink!',
  },
  {
    id: 10, worldId: 1, levelNumber: 10, title: 'Twin Old Washers', themeLabel: 'WORLD BOSS',
    clothingKind: 'sock', bgGradient: ['#78350f', '#65a30d'],
    targets: [], decoys: [], stinkWord: 'STINKY FOREVER!',
    isBoss: true, bossMode: 'run', washerTier: 'old', washerCount: 2, chaseSeconds: 7,
  },

  // WORLD 2: STINKY SHIRT (Summer Picnic Funk)
  {
    id: 11, worldId: 2, levelNumber: 1, title: 'Cheesy Stain', themeLabel: 'Picnic Funk',
    clothingKind: 'shirt', bgGradient: ['#0d9488', '#a3e635'],
    targets: ['limburger', 'blue_cheese', 'onion'], decoys: ['soap', 'lemon'],
    stinkWord: 'Cheesy & funky!',
  },
  {
    id: 12, worldId: 2, levelNumber: 2, title: 'Fishy Tee', themeLabel: 'Dockside Lunch',
    clothingKind: 'shirt', bgGradient: ['#0284c7', '#84cc16'],
    targets: ['sardines', 'tuna', 'sardines', 'pickle'], decoys: ['mint', 'lemon', 'soap'],
    stinkWord: 'So fishy!',
  },
  {
    id: 13, worldId: 2, levelNumber: 3, title: 'Medium Washer', themeLabel: 'BOSS FIGHT',
    clothingKind: 'shirt', bgGradient: ['#0369a1', '#22c55e'],
    targets: [], decoys: [], stinkWord: 'ESCAPED!',
    isBoss: true, bossMode: 'attack', washerTier: 'medium', washerCount: 1, chaseSeconds: 7,
  },
  {
    id: 14, worldId: 2, levelNumber: 4, title: 'Pickle Juice', themeLabel: 'Briny Shirt',
    clothingKind: 'shirt', bgGradient: ['#16a34a', '#fde047'],
    targets: ['pickle', 'vinegar', 'cabbage', 'skunk'], decoys: ['toothpaste', 'strawberry', 'mint'],
    stinkWord: 'Vinegar blast!',
  },
  {
    id: 15, worldId: 2, levelNumber: 5, title: 'Tuna Meltdown', themeLabel: 'Fish & Cheese',
    clothingKind: 'shirt', bgGradient: ['#0f766e', '#fbbf24'],
    targets: ['tuna', 'limburger', 'rotten_egg', 'tuna'], decoys: ['soap', 'lemon', 'flower'],
    stinkWord: 'Double funk!',
  },
  {
    id: 16, worldId: 2, levelNumber: 6, title: 'Medium Spin Duo', themeLabel: 'BOSS FIGHT',
    clothingKind: 'shirt', bgGradient: ['#0284c7', '#65a30d'],
    targets: [], decoys: [], stinkWord: 'ESCAPED!',
    isBoss: true, bossMode: 'hide', washerTier: 'medium', washerCount: 2, chaseSeconds: 7,
  },
  {
    id: 17, worldId: 2, levelNumber: 7, title: 'Sardine Salad', themeLabel: 'Hot Sun Stink',
    clothingKind: 'shirt', bgGradient: ['#15803d', '#fde047'],
    targets: ['sardines', 'cabbage', 'pickle', 'onion', 'limburger'], decoys: ['mint', 'strawberry', 'soap'],
    stinkWord: 'Pee-yew!',
  },
  {
    id: 18, worldId: 2, levelNumber: 8, title: 'Sweaty Picnic', themeLabel: 'Spoiled Basket',
    clothingKind: 'shirt', bgGradient: ['#ca8a04', '#84cc16'],
    targets: ['rotten_egg', 'limburger', 'tuna', 'pickle', 'cabbage'], decoys: ['lemon', 'toothpaste', 'flower'],
    stinkWord: 'Sun-baked stink!',
  },
  {
    id: 19, worldId: 2, levelNumber: 9, title: 'BBQ Disaster', themeLabel: 'Leftover Funk',
    clothingKind: 'shirt', bgGradient: ['#0d9488', '#facc15'],
    targets: ['sardines', 'onion', 'limburger', 'rotten_egg', 'tuna'], decoys: ['soap', 'mint', 'strawberry'],
    stinkWord: 'Clear the park!',
  },
  {
    id: 20, worldId: 2, levelNumber: 10, title: 'Twin Spin Attack', themeLabel: 'WORLD BOSS',
    clothingKind: 'shirt', bgGradient: ['#1d4ed8', '#84cc16'],
    targets: [], decoys: [], stinkWord: 'STINKY FOREVER!',
    isBoss: true, bossMode: 'attack', washerTier: 'medium', washerCount: 2, chaseSeconds: 8,
  },

  // WORLD 3: STINKY SHOES (Fall Harvest Rot)
  {
    id: 21, worldId: 3, levelNumber: 1, title: 'Pumpkin Stomp', themeLabel: 'Fall Rot',
    clothingKind: 'shoes', bgGradient: ['#c2410c', '#f59e0b'],
    targets: ['rotten_pumpkin', 'rotten_pumpkin', 'rotting_leaves'], decoys: ['flower', 'soap'],
    stinkWord: 'Mushy pumpkin!',
  },
  {
    id: 22, worldId: 3, levelNumber: 2, title: 'Soggy Leaf Pile', themeLabel: 'Muddy Sneakers',
    clothingKind: 'shoes', bgGradient: ['#b45309', '#84cc16'],
    targets: ['rotting_leaves', 'muddy_acorn', 'rotting_leaves', 'mushroom'], decoys: ['mint', 'soap', 'lemon'],
    stinkWord: 'Soggy & stinky!',
  },
  {
    id: 23, worldId: 3, levelNumber: 3, title: 'New Turbo Washer', themeLabel: 'BOSS FIGHT',
    clothingKind: 'shoes', bgGradient: ['#dc2626', '#f59e0b'],
    targets: [], decoys: [], stinkWord: 'ESCAPED!',
    isBoss: true, bossMode: 'run', washerTier: 'new', washerCount: 1, chaseSeconds: 7,
  },
  {
    id: 24, worldId: 3, levelNumber: 4, title: 'Moldy Orchard', themeLabel: 'Fallen Apples',
    clothingKind: 'shoes', bgGradient: ['#9a3412', '#fde047'],
    targets: ['sour_apple', 'rotten_pumpkin', 'muddy_acorn', 'mushroom'], decoys: ['strawberry', 'toothpaste', 'flower'],
    stinkWord: 'Orchard rot!',
  },
  {
    id: 25, worldId: 3, levelNumber: 5, title: 'Forest Floor', themeLabel: 'Muddy Trail',
    clothingKind: 'shoes', bgGradient: ['#78350f', '#a3e635'],
    targets: ['mushroom', 'rotting_leaves', 'onion', 'muddy_acorn'], decoys: ['soap', 'mint', 'lemon'],
    stinkWord: 'Earthy funk!',
  },
  {
    id: 26, worldId: 3, levelNumber: 6, title: 'Turbo Twin Washers', themeLabel: 'BOSS FIGHT',
    clothingKind: 'shoes', bgGradient: ['#b91c1c', '#facc15'],
    targets: [], decoys: [], stinkWord: 'ESCAPED!',
    isBoss: true, bossMode: 'attack', washerTier: 'new', washerCount: 2, chaseSeconds: 7.5,
  },
  {
    id: 27, worldId: 3, levelNumber: 7, title: 'Smashed Jack-o', themeLabel: 'November Rot',
    clothingKind: 'shoes', bgGradient: ['#ea580c', '#84cc16'],
    targets: ['rotten_pumpkin', 'rotten_egg', 'rotting_leaves', 'sour_apple', 'rotten_pumpkin'], decoys: ['flower', 'soap', 'strawberry'],
    stinkWord: 'Rotten harvest!',
  },
  {
    id: 28, worldId: 3, levelNumber: 8, title: 'Toadstool Stomp', themeLabel: 'Moldy Woods',
    clothingKind: 'shoes', bgGradient: ['#92400e', '#4ade80'],
    targets: ['mushroom', 'muddy_acorn', 'rotten_pumpkin', 'cabbage', 'mushroom'], decoys: ['toothpaste', 'mint', 'lemon'],
    stinkWord: 'Squishy shrooms!',
  },
  {
    id: 29, worldId: 3, levelNumber: 9, title: 'Autumn Compost', themeLabel: 'Peak Fall Funk',
    clothingKind: 'shoes', bgGradient: ['#b45309', '#65a30d'],
    targets: ['rotting_leaves', 'rotten_pumpkin', 'sour_apple', 'mushroom', 'onion'], decoys: ['soap', 'flower', 'strawberry'],
    stinkWord: 'Ultimate fall rot!',
  },
  {
    id: 30, worldId: 3, levelNumber: 10, title: 'Chrome Washer Duo', themeLabel: 'WORLD BOSS',
    clothingKind: 'shoes', bgGradient: ['#7c2d12', '#eab308'],
    targets: [], decoys: [], stinkWord: 'STINKY FOREVER!',
    isBoss: true, bossMode: 'hide', washerTier: 'new', washerCount: 2, chaseSeconds: 8,
  },

  // WORLD 4: STINKY GLOVES (Swamp Lab)
  {
    id: 31, worldId: 4, levelNumber: 1, title: 'Durian Dip', themeLabel: 'Swamp Lab',
    clothingKind: 'gloves', bgGradient: ['#3f6212', '#84cc16'],
    targets: ['durian', 'swamp_sauce', 'durian', 'broccoli'], decoys: ['soap', 'mint', 'flower'],
    stinkWord: 'King of Stink!',
  },
  {
    id: 32, worldId: 4, levelNumber: 2, title: 'Broccoli Brew', themeLabel: 'Bubbling Vat',
    clothingKind: 'gloves', bgGradient: ['#15803d', '#a3e635'],
    targets: ['broccoli', 'cabbage', 'swamp_sauce', 'garlic'], decoys: ['strawberry', 'lemon', 'toothpaste'],
    stinkWord: 'Toxic greens!',
  },
  {
    id: 33, worldId: 4, levelNumber: 3, title: 'Mixed Washer Squad', themeLabel: 'BOSS FIGHT',
    clothingKind: 'gloves', bgGradient: ['#166534', '#fde047'],
    targets: [], decoys: [], stinkWord: 'ESCAPED!',
    isBoss: true, bossMode: 'attack', washerTier: 'new', washerCount: 2, chaseSeconds: 8,
  },
  {
    id: 34, worldId: 4, levelNumber: 4, title: 'Swamp Monster', themeLabel: 'Boggy Gloves',
    clothingKind: 'gloves', bgGradient: ['#365314', '#4ade80'],
    targets: ['swamp_sauce', 'rotten_egg', 'mushroom', 'sardines', 'durian'], decoys: ['soap', 'flower', 'mint'],
    stinkWord: 'Swamp-tastic!',
  },
  {
    id: 35, worldId: 4, levelNumber: 5, title: 'Biohazard Cheese', themeLabel: 'Extra Ripe',
    clothingKind: 'gloves', bgGradient: ['#4d7c0f', '#facc15'],
    targets: ['limburger', 'durian', 'garlic', 'rotten_egg', 'limburger'], decoys: ['toothpaste', 'lemon', 'strawberry'],
    stinkWord: 'Hazmat stink!',
  },
  {
    id: 36, worldId: 4, levelNumber: 6, title: 'Triple Washer Chase', themeLabel: 'BOSS FIGHT',
    clothingKind: 'gloves', bgGradient: ['#14532d', '#84cc16'],
    targets: [], decoys: [], stinkWord: 'ESCAPED!',
    isBoss: true, bossMode: 'run', washerTier: 'new', washerCount: 3, chaseSeconds: 7.5,
  },
  {
    id: 37, worldId: 4, levelNumber: 7, title: 'Rotten Smoothie', themeLabel: 'Lab Experiment',
    clothingKind: 'gloves', bgGradient: ['#3f6212', '#fbbf24'],
    targets: ['durian', 'rotten_pumpkin', 'tuna', 'swamp_sauce', 'broccoli'], decoys: ['strawberry', 'soap', 'mint'],
    stinkWord: 'Blended stink!',
  },
  {
    id: 38, worldId: 4, levelNumber: 8, title: 'Toxic Laundry', themeLabel: 'Maximum Funk',
    clothingKind: 'gloves', bgGradient: ['#166534', '#bef264'],
    targets: ['swamp_sauce', 'sardines', 'rotten_egg', 'limburger', 'durian', 'onion'], decoys: ['flower', 'lemon', 'toothpaste'],
    stinkWord: 'Toxic fumes!',
  },
  {
    id: 39, worldId: 4, levelNumber: 9, title: 'Ultimate Stench', themeLabel: 'Final Brew',
    clothingKind: 'gloves', bgGradient: ['#14532d', '#a3e635'],
    targets: ['rotten_egg', 'durian', 'limburger', 'sardines', 'rotten_pumpkin', 'swamp_sauce'], decoys: ['soap', 'mint', 'strawberry', 'toothpaste'],
    stinkWord: 'UNWASHABLE!',
  },
  {
    id: 40, worldId: 4, levelNumber: 10, title: 'Grand Washer Gauntlet', themeLabel: 'FINAL BOSS',
    clothingKind: 'gloves', bgGradient: ['#064e3b', '#84cc16'],
    targets: [], decoys: [], stinkWord: 'STINKY LEGEND!',
    isBoss: true, bossMode: 'attack', washerTier: 'new', washerCount: 3, chaseSeconds: 8.5,
  },
];

export function getSockLevel(id: number): SockLevel {
  return SOCK_LEVELS.find((l) => l.id === id) ?? SOCK_LEVELS[0];
}

export function getSockWorldLevels(worldId: number): SockLevel[] {
  return SOCK_LEVELS.filter((l) => l.worldId === worldId);
}

export function getTotalSockStars(progress: Record<number, SockLevelProgress>): number {
  return Object.values(progress).reduce((sum, p) => sum + (p?.stars ?? 0), 0);
}

export function getSockWorldStars(progress: Record<number, SockLevelProgress>, worldId: number): number {
  return getSockWorldLevels(worldId).reduce((sum, l) => sum + (progress[l.id]?.stars ?? 0), 0);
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
