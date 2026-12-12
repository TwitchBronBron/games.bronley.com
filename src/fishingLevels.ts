export type BaitId =
  | 'worm'
  | 'spinner'
  | 'corn'
  | 'shrimp'
  | 'minnow'
  | 'feather'
  | 'squid'
  | 'cheese';

export type FishId =
  | 'bluegill'
  | 'goldfish'
  | 'bass'
  | 'catfish'
  | 'gar'
  | 'crawfish'
  | 'piranha_fish'
  | 'angelfish'
  | 'tetra'
  | 'clownfish'
  | 'puffer'
  | 'tuna'
  | 'eel'
  | 'carp'
  | 'shark'
  | 'alligator'
  | 'crocodile';

export type PredatorKind = 'bird' | 'alligator' | 'crocodile' | 'piranha' | 'shark';

export type FishingBackdropTheme = 'pond' | 'swamp' | 'jungle' | 'ocean';

export interface FishingWorld {
  id: number;
  title: string;
  subtitle: string;
  icon: string;
  theme: FishingBackdropTheme;
  waterTop: string;
  waterBottom: string;
}

export interface FishingLevel {
  id: number;
  worldId: number;
  levelInWorld: number;
  title: string;
  targetFish: FishId;
  targetCount: number;
  goodBaits: BaitId[];
  trayBaits: BaitId[];
  isBoss?: boolean;
  bossSeconds?: number;
  predators?: PredatorKind[];
}

export const BAIT_LABELS: Record<BaitId, string> = {
  worm: 'Worm',
  spinner: 'Spinner',
  corn: 'Sweet Corn',
  shrimp: 'Shrimp',
  minnow: 'Minnow',
  feather: 'Feather Jig',
  squid: 'Glow Squid',
  cheese: 'Stinky Cheese',
};

export const FISH_LABELS: Record<FishId, string> = {
  bluegill: 'Bluegill',
  goldfish: 'Goldfish',
  bass: 'Largemouth Bass',
  catfish: 'Whisker Catfish',
  gar: 'Swamp Gar',
  crawfish: 'Bayou Snapper',
  piranha_fish: 'River Piranha',
  angelfish: 'Angelfish',
  tetra: 'Neon Tetra',
  clownfish: 'Clownfish',
  puffer: 'Pufferfish',
  tuna: 'Bluefin Tuna',
  eel: 'Slimy Eel',
  carp: 'Muddy Carp',
  shark: 'Great Shark',
  alligator: 'Bayou Alligator',
  crocodile: 'River Crocodile',
};

export const PREDATOR_LABELS: Record<PredatorKind, string> = {
  bird: 'Hungry Pelican',
  alligator: 'Bayou Alligator',
  crocodile: 'Snap Crocodile',
  piranha: 'Chompy Piranha',
  shark: 'Great Shark',
};

export const FISHING_WORLDS: FishingWorld[] = [
  {
    id: 1,
    title: 'Sunny Pond',
    subtitle: 'Worms, bobbers & big birds',
    icon: '🏞️',
    theme: 'pond',
    waterTop: '#38bdf8',
    waterBottom: '#0369a1',
  },
  {
    id: 2,
    title: 'Swamp Bayou',
    subtitle: 'Catfish, murky logs & gators',
    icon: '🐊',
    theme: 'swamp',
    waterTop: '#4d7c0f',
    waterBottom: '#1a2e05',
  },
  {
    id: 3,
    title: 'Jungle River',
    subtitle: 'Tropical fish & river crocs',
    icon: '🌴',
    theme: 'jungle',
    waterTop: '#0d9488',
    waterBottom: '#134e4a',
  },
  {
    id: 4,
    title: 'Deep Ocean',
    subtitle: 'Reef fish & hungry sharks',
    icon: '🦈',
    theme: 'ocean',
    waterTop: '#0284c7',
    waterBottom: '#0f172a',
  },
];

interface WorldFishSpec {
  fish: FishId;
  goodBaits: BaitId[];
  decoys: BaitId[];
}

const WORLD_FISH_SPECS: Record<number, WorldFishSpec[]> = {
  1: [
    { fish: 'bluegill', goodBaits: ['worm', 'corn'], decoys: ['cheese', 'squid'] },
    { fish: 'goldfish', goodBaits: ['corn', 'worm'], decoys: ['spinner', 'shrimp'] },
    { fish: 'bass', goodBaits: ['spinner', 'minnow'], decoys: ['corn', 'cheese'] },
  ],
  2: [
    { fish: 'catfish', goodBaits: ['cheese', 'worm'], decoys: ['feather', 'corn'] },
    { fish: 'gar', goodBaits: ['minnow', 'spinner'], decoys: ['cheese', 'corn'] },
    { fish: 'crawfish', goodBaits: ['shrimp', 'worm'], decoys: ['feather', 'squid'] },
  ],
  3: [
    { fish: 'tetra', goodBaits: ['feather', 'worm'], decoys: ['cheese', 'squid'] },
    { fish: 'angelfish', goodBaits: ['shrimp', 'feather'], decoys: ['cheese', 'minnow'] },
    { fish: 'piranha_fish', goodBaits: ['minnow', 'shrimp'], decoys: ['corn', 'feather'] },
  ],
  4: [
    { fish: 'clownfish', goodBaits: ['shrimp', 'feather'], decoys: ['cheese', 'corn'] },
    { fish: 'puffer', goodBaits: ['squid', 'shrimp'], decoys: ['corn', 'worm'] },
    { fish: 'tuna', goodBaits: ['minnow', 'squid', 'spinner'], decoys: ['cheese', 'corn'] },
  ],
};

const WORLD_BOSSES: Record<number, Array<{ title: string; predators: PredatorKind[] }>> = {
  1: [
    { title: 'Pelican Swoop!', predators: ['bird'] },
    { title: 'Bird & Gator!', predators: ['bird', 'alligator'] },
    { title: 'Pond Ambush!', predators: ['bird', 'piranha'] },
    { title: 'Giant Pelican Boss!', predators: ['bird', 'alligator'] },
  ],
  2: [
    { title: 'Bayou Alligator!', predators: ['alligator'] },
    { title: 'Gator & Croc!', predators: ['alligator', 'crocodile'] },
    { title: 'Swamp Frenzy!', predators: ['alligator', 'bird'] },
    { title: 'King Gator Boss!', predators: ['alligator', 'crocodile'] },
  ],
  3: [
    { title: 'Piranha Pack!', predators: ['piranha'] },
    { title: 'River Crocodile!', predators: ['crocodile', 'piranha'] },
    { title: 'Jungle Raid!', predators: ['crocodile', 'bird'] },
    { title: 'Apex Croc Boss!', predators: ['crocodile', 'piranha'] },
  ],
  4: [
    { title: 'Reef Shark!', predators: ['shark'] },
    { title: 'Shark & Piranha!', predators: ['shark', 'piranha'] },
    { title: 'Deep Sea Siege!', predators: ['shark', 'crocodile'] },
    { title: 'Megalodon Boss!', predators: ['shark'] },
  ],
};

function buildFishingLevels(): FishingLevel[] {
  const levels: FishingLevel[] = [];
  let id = 1;
  for (const world of FISHING_WORLDS) {
    const specs = WORLD_FISH_SPECS[world.id];
    const bosses = WORLD_BOSSES[world.id];
    for (let lvl = 1; lvl <= 20; lvl++) {
      const isBoss = lvl % 5 === 0;
      if (isBoss) {
        const bossSpec = bosses[Math.floor(lvl / 5) - 1];
        levels.push({
          id: id++,
          worldId: world.id,
          levelInWorld: lvl,
          title: bossSpec.title,
          targetFish: specs[0].fish,
          targetCount: 6,
          goodBaits: specs[0].goodBaits,
          trayBaits: [...specs[0].goodBaits, ...specs[0].decoys],
          isBoss: true,
          bossSeconds: 10 + Math.floor(lvl / 5) + world.id,
          predators: bossSpec.predators,
        });
      } else {
        const spec = specs[(lvl - 1) % specs.length];
        const targetCount = Math.min(5, 2 + Math.floor((lvl - 1) / 5));
        levels.push({
          id: id++,
          worldId: world.id,
          levelInWorld: lvl,
          title: `Catch ${FISH_LABELS[spec.fish]}`,
          targetFish: spec.fish,
          targetCount,
          goodBaits: spec.goodBaits,
          trayBaits: [...spec.goodBaits, ...spec.decoys],
        });
      }
    }
  }
  return levels;
}

export const FISHING_LEVELS: FishingLevel[] = buildFishingLevels();

export function getFishingLevel(id: number): FishingLevel {
  return FISHING_LEVELS.find((l) => l.id === id) ?? FISHING_LEVELS[0];
}

export function getFishingWorldLevels(worldId: number): FishingLevel[] {
  return FISHING_LEVELS.filter((l) => l.worldId === worldId);
}

export function calculateFishingStars(mistakes: number, lost = false): number {
  if (lost) return 0;
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

export interface FishingLevelProgress {
  stars: number;
  bestMistakes: number;
}

const STORAGE_KEY = 'games.bronley.fishing.v1';

export function loadFishingProgress(): Record<number, FishingLevelProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getFishingWorldStars(
  progress: Record<number, FishingLevelProgress>,
  worldId: number
): number {
  return getFishingWorldLevels(worldId).reduce((sum, lvl) => sum + (progress[lvl.id]?.stars ?? 0), 0);
}

export function getTotalFishingStars(progress: Record<number, FishingLevelProgress>): number {
  return Object.values(progress).reduce((sum, p) => sum + (p?.stars ?? 0), 0);
}

export function saveFishingLevelResult(
  levelId: number,
  stars: number,
  mistakes: number
): { progress: Record<number, FishingLevelProgress>; isNewBest: boolean } {
  const progress = loadFishingProgress();
  if (stars <= 0) {
    return { progress, isNewBest: false };
  }
  const prev = progress[levelId];
  const prevStars = prev?.stars ?? 0;
  const isNewBest =
    stars > prevStars || (stars === prevStars && (prev?.bestMistakes ?? 999) > mistakes);

  progress[levelId] = {
    stars: Math.max(prevStars, stars),
    bestMistakes: prev?.bestMistakes != null ? Math.min(prev.bestMistakes, mistakes) : mistakes,
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }

  return { progress, isNewBest };
}
