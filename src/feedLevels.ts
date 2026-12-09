export interface FeedFoodDef {
  id: string;
  label: string;
}

export type FeedTrayStyle = 'picnic' | 'basket' | 'log' | 'ice' | 'rock' | 'crate';

export type FeedHabitatKind =
  | 'jungle'
  | 'river'
  | 'garden'
  | 'forest'
  | 'iceberg'
  | 'meadow'
  | 'barn'
  | 'bamboo'
  | 'pond'
  | 'backyard'
  | 'livingroom'
  | 'savanna'
  | 'coast'
  | 'volcano';

export interface FeedLevel {
  id: number;
  levelNumber: number;
  animalId: string;
  animalName: string;
  habitat: string;
  habitatKind: FeedHabitatKind;
  trayStyle: FeedTrayStyle;
  bgGradient: [string, string];
  /** Ordered sequence of desired foods (one per bite) */
  cravings: string[];
  /** Wrong / silly foods mixed into the tray */
  decoys: string[];
  chompWord: string;
}

export interface FeedLevelProgress {
  stars: number;
  bestMisses: number | null;
}

const STORAGE_KEY = 'bronleyGames_feedProgress_v1';

export const FEED_FOODS: Record<string, FeedFoodDef> = {
  banana: { id: 'banana', label: 'Banana' },
  watermelon: { id: 'watermelon', label: 'Watermelon' },
  carrot: { id: 'carrot', label: 'Carrot' },
  honey: { id: 'honey', label: 'Honey' },
  fish: { id: 'fish', label: 'Fish' },
  hay: { id: 'hay', label: 'Hay' },
  cheese: { id: 'cheese', label: 'Cheese' },
  bamboo: { id: 'bamboo', label: 'Bamboo' },
  fly: { id: 'fly', label: 'Bug' },
  bone: { id: 'bone', label: 'Bone' },
  milk: { id: 'milk', label: 'Milk' },
  acorn: { id: 'acorn', label: 'Acorn' },
  peanut: { id: 'peanut', label: 'Peanut' },
  apple: { id: 'apple', label: 'Apple' },
  eucalyptus: { id: 'eucalyptus', label: 'Leaves' },
  crab: { id: 'crab', label: 'Crab' },
  bread: { id: 'bread', label: 'Bread' },
  corn: { id: 'corn', label: 'Corn' },
  steak: { id: 'steak', label: 'Steak' },
  drumstick: { id: 'drumstick', label: 'Drumstick' },
  berries: { id: 'berries', label: 'Berries' },
  chili: { id: 'chili', label: 'Chili Pepper' },
  marshmallow: { id: 'marshmallow', label: 'Marshmallow' },
  // Decoys
  boot: { id: 'boot', label: 'Old Boot' },
  rock: { id: 'rock', label: 'Rock' },
  soap: { id: 'soap', label: 'Soap' },
  icecube: { id: 'icecube', label: 'Ice Cube' },
  sock: { id: 'sock', label: 'Sock' },
  pencil: { id: 'pencil', label: 'Pencil' },
};

export const FEED_LEVELS: FeedLevel[] = [
  {
    id: 1,
    levelNumber: 1,
    animalId: 'monkey',
    animalName: 'Monkey',
    habitat: 'Jungle',
    habitatKind: 'jungle',
    trayStyle: 'basket',
    bgGradient: ['#16a34a', '#84cc16'],
    cravings: ['banana', 'banana', 'banana'],
    decoys: ['boot', 'rock'],
    chompWord: 'Ooh-ooh! Yummy!',
  },
  {
    id: 2,
    levelNumber: 2,
    animalId: 'hippo',
    animalName: 'Hippo',
    habitat: 'Riverbank',
    habitatKind: 'river',
    trayStyle: 'rock',
    bgGradient: ['#0284c7', '#38bdf8'],
    cravings: ['watermelon', 'watermelon', 'watermelon'],
    decoys: ['rock', 'boot'],
    chompWord: 'CRUNCH!',
  },
  {
    id: 3,
    levelNumber: 3,
    animalId: 'rabbit',
    animalName: 'Rabbit',
    habitat: 'Garden',
    habitatKind: 'garden',
    trayStyle: 'picnic',
    bgGradient: ['#22c55e', '#bef264'],
    cravings: ['carrot', 'carrot', 'carrot'],
    decoys: ['soap', 'sock'],
    chompWord: 'Nibble nibble!',
  },
  {
    id: 4,
    levelNumber: 4,
    animalId: 'bear',
    animalName: 'Bear',
    habitat: 'Pine Forest',
    habitatKind: 'forest',
    trayStyle: 'log',
    bgGradient: ['#b45309', '#f59e0b'],
    cravings: ['honey', 'honey', 'honey'],
    decoys: ['rock', 'pencil'],
    chompWord: 'Sweet!',
  },
  {
    id: 5,
    levelNumber: 5,
    animalId: 'penguin',
    animalName: 'Penguin',
    habitat: 'Iceberg',
    habitatKind: 'iceberg',
    trayStyle: 'ice',
    bgGradient: ['#0ea5e9', '#bae6fd'],
    cravings: ['fish', 'fish', 'fish'],
    decoys: ['icecube', 'boot'],
    chompWord: 'Splashy snack!',
  },
  {
    id: 6,
    levelNumber: 6,
    animalId: 'cow',
    animalName: 'Cow',
    habitat: 'Meadow',
    habitatKind: 'meadow',
    trayStyle: 'crate',
    bgGradient: ['#15803d', '#86efac'],
    cravings: ['hay', 'hay', 'hay', 'hay'],
    decoys: ['soap', 'rock', 'sock'],
    chompWord: 'Mooo-licious!',
  },
  {
    id: 7,
    levelNumber: 7,
    animalId: 'mouse',
    animalName: 'Mouse',
    habitat: 'Cozy Barn',
    habitatKind: 'barn',
    trayStyle: 'crate',
    bgGradient: ['#eab308', '#fef08a'],
    cravings: ['cheese', 'cheese', 'bread', 'cheese'],
    decoys: ['soap', 'pencil', 'rock'],
    chompWord: 'Squeak! Tasty!',
  },
  {
    id: 8,
    levelNumber: 8,
    animalId: 'panda',
    animalName: 'Panda',
    habitat: 'Bamboo Grove',
    habitatKind: 'bamboo',
    trayStyle: 'basket',
    bgGradient: ['#059669', '#6ee7b7'],
    cravings: ['bamboo', 'apple', 'bamboo', 'bamboo'],
    decoys: ['boot', 'rock', 'soap'],
    chompWord: 'Chomp chomp!',
  },
  {
    id: 9,
    levelNumber: 9,
    animalId: 'frog',
    animalName: 'Frog',
    habitat: 'Lily Pond',
    habitatKind: 'pond',
    trayStyle: 'rock',
    bgGradient: ['#10b981', '#a7f3d0'],
    cravings: ['fly', 'fly', 'fly', 'fly'],
    decoys: ['rock', 'icecube', 'sock'],
    chompWord: 'Ribbit! Gulp!',
  },
  {
    id: 10,
    levelNumber: 10,
    animalId: 'dog',
    animalName: 'Puppy',
    habitat: 'Backyard',
    habitatKind: 'backyard',
    trayStyle: 'picnic',
    bgGradient: ['#f97316', '#fcd34d'],
    cravings: ['bone', 'drumstick', 'bone', 'bone'],
    decoys: ['sock', 'boot', 'soap'],
    chompWord: 'Woof! Good treat!',
  },
  {
    id: 11,
    levelNumber: 11,
    animalId: 'cat',
    animalName: 'Kitty',
    habitat: 'Living Room',
    habitatKind: 'livingroom',
    trayStyle: 'basket',
    bgGradient: ['#ec4899', '#fbcfe8'],
    cravings: ['fish', 'milk', 'fish', 'milk'],
    decoys: ['soap', 'pencil', 'boot'],
    chompWord: 'Purrrrr!',
  },
  {
    id: 12,
    levelNumber: 12,
    animalId: 'squirrel',
    animalName: 'Squirrel',
    habitat: 'Oak Tree',
    habitatKind: 'forest',
    trayStyle: 'log',
    bgGradient: ['#d97706', '#fde68a'],
    cravings: ['acorn', 'peanut', 'acorn', 'peanut'],
    decoys: ['rock', 'pencil', 'icecube'],
    chompWord: 'Nutty & nice!',
  },
  {
    id: 13,
    levelNumber: 13,
    animalId: 'elephant',
    animalName: 'Elephant',
    habitat: 'Savanna',
    habitatKind: 'savanna',
    trayStyle: 'basket',
    bgGradient: ['#f59e0b', '#fef08a'],
    cravings: ['peanut', 'apple', 'watermelon', 'peanut'],
    decoys: ['boot', 'rock', 'soap'],
    chompWord: 'TRUMPET! Yum!',
  },
  {
    id: 14,
    levelNumber: 14,
    animalId: 'koala',
    animalName: 'Koala',
    habitat: 'Gum Tree',
    habitatKind: 'jungle',
    trayStyle: 'log',
    bgGradient: ['#0d9488', '#99f6e4'],
    cravings: ['eucalyptus', 'eucalyptus', 'apple', 'eucalyptus', 'eucalyptus'],
    decoys: ['sock', 'rock', 'pencil'],
    chompWord: 'Leafy fresh!',
  },
  {
    id: 15,
    levelNumber: 15,
    animalId: 'seal',
    animalName: 'Seal',
    habitat: 'Rocky Coast',
    habitatKind: 'coast',
    trayStyle: 'rock',
    bgGradient: ['#2563eb', '#93c5fd'],
    cravings: ['fish', 'crab', 'fish', 'crab', 'fish'],
    decoys: ['icecube', 'boot', 'rock'],
    chompWord: 'Arf arf! Delish!',
  },
  {
    id: 16,
    levelNumber: 16,
    animalId: 'giraffe',
    animalName: 'Giraffe',
    habitat: 'Acacia Plains',
    habitatKind: 'savanna',
    trayStyle: 'basket',
    bgGradient: ['#ca8a04', '#fde047'],
    cravings: ['eucalyptus', 'apple', 'carrot', 'eucalyptus', 'apple'],
    decoys: ['boot', 'sock', 'soap'],
    chompWord: 'Tallest snack!',
  },
  {
    id: 17,
    levelNumber: 17,
    animalId: 'duck',
    animalName: 'Duck',
    habitat: 'Duck Pond',
    habitatKind: 'pond',
    trayStyle: 'picnic',
    bgGradient: ['#0284c7', '#7dd3fc'],
    cravings: ['bread', 'corn', 'bread', 'corn', 'berries'],
    decoys: ['rock', 'soap', 'pencil'],
    chompWord: 'Quack quack!',
  },
  {
    id: 18,
    levelNumber: 18,
    animalId: 'lion',
    animalName: 'Lion',
    habitat: 'Pride Rock',
    habitatKind: 'savanna',
    trayStyle: 'rock',
    bgGradient: ['#ea580c', '#fdba74'],
    cravings: ['steak', 'drumstick', 'steak', 'drumstick', 'steak'],
    decoys: ['hay', 'carrot', 'boot'],
    chompWord: 'ROAR! Meaty!',
  },
  {
    id: 19,
    levelNumber: 19,
    animalId: 'fox',
    animalName: 'Fox',
    habitat: 'Autumn Woods',
    habitatKind: 'forest',
    trayStyle: 'log',
    bgGradient: ['#dc2626', '#fb923c'],
    cravings: ['berries', 'drumstick', 'apple', 'berries', 'fish'],
    decoys: ['sock', 'rock', 'pencil'],
    chompWord: 'Yip! So good!',
  },
  {
    id: 20,
    levelNumber: 20,
    animalId: 'dragon',
    animalName: 'Dragon',
    habitat: 'Volcano Cave',
    habitatKind: 'volcano',
    trayStyle: 'rock',
    bgGradient: ['#7c3aed', '#f43f5e'],
    cravings: ['chili', 'marshmallow', 'chili', 'marshmallow', 'steak', 'chili'],
    decoys: ['icecube', 'soap', 'boot'],
    chompWord: 'ROASTY TOASTY!',
  },
];

export function getFeedLevel(id: number): FeedLevel {
  return FEED_LEVELS.find((l) => l.id === id) ?? FEED_LEVELS[0];
}

export function calculateFeedStars(misses: number): number {
  if (misses === 0) return 3;
  if (misses <= 2) return 2;
  return 1;
}

export function loadFeedProgress(): Record<number, FeedLevelProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, FeedLevelProgress>;
  } catch {
    return {};
  }
}

export function saveFeedLevelResult(
  levelId: number,
  stars: number,
  misses: number
): { progress: Record<number, FeedLevelProgress>; isNewBest: boolean } {
  const progress = loadFeedProgress();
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
