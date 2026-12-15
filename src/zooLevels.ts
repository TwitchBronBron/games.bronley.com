export type ZooAnimalId =
  | 'monkey'
  | 'parrot'
  | 'lion'
  | 'elephant'
  | 'penguin'
  | 'giraffe'
  | 'zebra'
  | 'hippo'
  | 'polarbear'
  | 'seal'
  | 'panda'
  | 'tiger'
  | 'flamingo';

export type ZooSceneryKind =
  | 'city_path'
  | 'city_plaza'
  | 'city_pond'
  | 'safari_savanna'
  | 'safari_waterhole'
  | 'arctic_glacier'
  | 'arctic_village'
  | 'rainforest_canopy'
  | 'rainforest_bamboo';

export type ZooPropKind =
  | 'bush'
  | 'tree'
  | 'bench'
  | 'rock'
  | 'cart'
  | 'barrel'
  | 'iceberg'
  | 'snowbank'
  | 'bamboo_clump'
  | 'fern';

export interface ZooPenSpec {
  species: ZooAnimalId;
  label: string;
  x: number;
  y: number;
}

export interface ZooHiddenAnimal {
  uid: string;
  species: ZooAnimalId;
  prop: ZooPropKind;
  propX: number;
  propY: number;
  peekDir: 'top' | 'left' | 'right';
}

export interface ZooWorld {
  id: number;
  title: string;
  subtitle: string;
  icon: string;
  gradient: [string, string];
}

export interface ZooLevel {
  id: number;
  worldId: number;
  levelInWorld: number;
  title: string;
  scenery: ZooSceneryKind;
  pens: ZooPenSpec[];
  animals: ZooHiddenAnimal[];
}

export const ZOO_ANIMAL_LABELS: Record<ZooAnimalId, string> = {
  monkey: 'Monkey',
  parrot: 'Parrot',
  lion: 'Lion',
  elephant: 'Elephant',
  penguin: 'Penguin',
  giraffe: 'Giraffe',
  zebra: 'Zebra',
  hippo: 'Hippo',
  polarbear: 'Polar Bear',
  seal: 'Seal',
  panda: 'Panda',
  tiger: 'Tiger',
  flamingo: 'Flamingo',
};

export const ZOO_PEN_NAMES: Record<ZooAnimalId, string> = {
  monkey: 'Monkey Jungle',
  parrot: 'Bird Aviary',
  lion: 'Lion Den',
  elephant: 'Elephant Yard',
  penguin: 'Penguin Ice Pool',
  giraffe: 'Giraffe Savanna',
  zebra: 'Zebra Paddock',
  hippo: 'Hippo Mud Pool',
  polarbear: 'Polar Glacier',
  seal: 'Seal Cove',
  panda: 'Bamboo Grove',
  tiger: 'Tiger Temple',
  flamingo: 'Flamingo Lagoon',
};

export const ZOO_WORLDS: ZooWorld[] = [
  {
    id: 1,
    title: 'Sunny City Zoo',
    subtitle: 'Monkeys, birds & park paths',
    icon: '🦁',
    gradient: ['#22c55e', '#15803d'],
  },
  {
    id: 2,
    title: 'Safari Wilds',
    subtitle: 'Giraffes, zebras & watering holes',
    icon: '🦒',
    gradient: ['#f59e0b', '#b45309'],
  },
  {
    id: 3,
    title: 'Arctic Frost Zoo',
    subtitle: 'Penguins, polar bears & icebergs',
    icon: '🐧',
    gradient: ['#38bdf8', '#0369a1'],
  },
  {
    id: 4,
    title: 'Rainforest Zoo',
    subtitle: 'Pandas, tigers & bamboo groves',
    icon: '🐼',
    gradient: ['#10b981', '#065f46'],
  },
];

// Clean non-overlapping hiding spots in the lower/middle park area (y: 52..85)
const HIDING_SPOTS: Array<{ x: number; y: number; peek: 'top' | 'left' | 'right' }> = [
  { x: 18, y: 54, peek: 'right' },
  { x: 50, y: 52, peek: 'top' },
  { x: 82, y: 54, peek: 'left' },
  { x: 22, y: 71, peek: 'top' },
  { x: 52, y: 69, peek: 'left' },
  { x: 80, y: 71, peek: 'right' },
  { x: 34, y: 84, peek: 'top' },
  { x: 68, y: 84, peek: 'top' },
];

interface ZooTemplate {
  title: string;
  scenery: ZooSceneryKind;
  speciesList: ZooAnimalId[];
  counts: number[];
  props: ZooPropKind[];
}

const WORLD_TEMPLATES: Record<number, ZooTemplate[]> = {
  1: [
    { title: 'Monkey Mischief', scenery: 'city_path', speciesList: ['monkey'], counts: [2], props: ['bush', 'bench'] },
    { title: 'Bird Escape!', scenery: 'city_plaza', speciesList: ['parrot'], counts: [3], props: ['tree', 'cart', 'bush'] },
    { title: 'Roaring Loose', scenery: 'city_path', speciesList: ['lion'], counts: [3], props: ['rock', 'bush', 'barrel'] },
    { title: 'Pond Pals', scenery: 'city_pond', speciesList: ['monkey', 'parrot'], counts: [2, 2], props: ['bush', 'tree', 'bench', 'cart'] },
    { title: 'Elephant Stomp', scenery: 'city_plaza', speciesList: ['elephant'], counts: [3], props: ['tree', 'cart', 'rock'] },
    { title: 'Plaza Mix-Up', scenery: 'city_plaza', speciesList: ['lion', 'monkey'], counts: [2, 2], props: ['cart', 'bush', 'bench', 'barrel'] },
    { title: 'Flamingo Flock', scenery: 'city_pond', speciesList: ['flamingo', 'parrot'], counts: [2, 2], props: ['bush', 'rock', 'tree', 'bench'] },
    { title: 'Chilly Visitors', scenery: 'city_pond', speciesList: ['penguin', 'elephant'], counts: [2, 2], props: ['rock', 'barrel', 'bush', 'cart'] },
    { title: 'Zoo Rush', scenery: 'city_path', speciesList: ['monkey', 'lion', 'parrot'], counts: [2, 2, 1], props: ['bush', 'tree', 'rock', 'bench', 'cart'] },
    { title: 'Pond Scramble', scenery: 'city_pond', speciesList: ['elephant', 'flamingo'], counts: [2, 3], props: ['tree', 'rock', 'bush', 'barrel', 'bench'] },
    { title: 'Park Roundup', scenery: 'city_plaza', speciesList: ['monkey', 'elephant', 'lion'], counts: [2, 2, 2], props: ['cart', 'bush', 'tree', 'bench', 'rock', 'barrel'] },
    { title: 'Grand Zoo Escape!', scenery: 'city_path', speciesList: ['monkey', 'parrot', 'lion'], counts: [2, 2, 2], props: ['bush', 'tree', 'rock', 'cart', 'bench', 'barrel'] },
  ],
  2: [
    { title: 'Tall Neck Sighting', scenery: 'safari_savanna', speciesList: ['giraffe'], counts: [2], props: ['tree', 'rock'] },
    { title: 'Striped Dash', scenery: 'safari_savanna', speciesList: ['zebra'], counts: [3], props: ['bush', 'rock', 'tree'] },
    { title: 'Hippo Splash', scenery: 'safari_waterhole', speciesList: ['hippo'], counts: [3], props: ['rock', 'bush', 'barrel'] },
    { title: 'Savanna Duo', scenery: 'safari_savanna', speciesList: ['giraffe', 'zebra'], counts: [2, 2], props: ['tree', 'rock', 'bush', 'cart'] },
    { title: 'Waterhole Chaos', scenery: 'safari_waterhole', speciesList: ['hippo', 'flamingo'], counts: [2, 2], props: ['rock', 'bush', 'tree', 'barrel'] },
    { title: 'Lion Pride', scenery: 'safari_savanna', speciesList: ['lion', 'zebra'], counts: [2, 3], props: ['rock', 'bush', 'tree', 'barrel', 'cart'] },
    { title: 'Muddy Herd', scenery: 'safari_waterhole', speciesList: ['elephant', 'hippo'], counts: [2, 3], props: ['rock', 'tree', 'bush', 'barrel', 'cart'] },
    { title: 'Pink & Tall', scenery: 'safari_waterhole', speciesList: ['flamingo', 'giraffe'], counts: [3, 2], props: ['bush', 'tree', 'rock', 'barrel', 'bench'] },
    { title: 'Safari Stampede', scenery: 'safari_savanna', speciesList: ['zebra', 'giraffe', 'lion'], counts: [2, 2, 2], props: ['tree', 'rock', 'bush', 'cart', 'barrel', 'bench'] },
    { title: 'Oasis Roundup', scenery: 'safari_waterhole', speciesList: ['hippo', 'elephant', 'flamingo'], counts: [2, 2, 2], props: ['rock', 'bush', 'tree', 'barrel', 'cart', 'bench'] },
    { title: 'Canyon Search', scenery: 'safari_savanna', speciesList: ['giraffe', 'lion', 'elephant'], counts: [2, 2, 2], props: ['rock', 'tree', 'bush', 'barrel', 'cart', 'bench'] },
    { title: 'Grand Safari!', scenery: 'safari_waterhole', speciesList: ['zebra', 'hippo', 'giraffe'], counts: [3, 2, 2], props: ['tree', 'rock', 'bush', 'barrel', 'cart', 'bench', 'rock'] },
  ],
  3: [
    { title: 'Waddle Out!', scenery: 'arctic_glacier', speciesList: ['penguin'], counts: [3], props: ['iceberg', 'snowbank', 'rock'] },
    { title: 'Polar Peekaboo', scenery: 'arctic_village', speciesList: ['polarbear'], counts: [2], props: ['snowbank', 'iceberg'] },
    { title: 'Slippery Seals', scenery: 'arctic_glacier', speciesList: ['seal'], counts: [3], props: ['iceberg', 'rock', 'snowbank'] },
    { title: 'Iceberg Mix', scenery: 'arctic_glacier', speciesList: ['penguin', 'seal'], counts: [2, 2], props: ['iceberg', 'snowbank', 'rock', 'barrel'] },
    { title: 'Snowy Bears', scenery: 'arctic_village', speciesList: ['polarbear', 'penguin'], counts: [2, 2], props: ['snowbank', 'iceberg', 'barrel', 'rock'] },
    { title: 'Frosty Cove', scenery: 'arctic_glacier', speciesList: ['seal', 'polarbear'], counts: [3, 2], props: ['iceberg', 'snowbank', 'rock', 'barrel', 'iceberg'] },
    { title: 'Penguin Parade', scenery: 'arctic_village', speciesList: ['penguin', 'seal'], counts: [3, 2], props: ['snowbank', 'iceberg', 'barrel', 'rock', 'snowbank'] },
    { title: 'Glacier Patrol', scenery: 'arctic_glacier', speciesList: ['penguin', 'polarbear', 'seal'], counts: [2, 2, 2], props: ['iceberg', 'snowbank', 'rock', 'barrel', 'iceberg', 'snowbank'] },
    { title: 'Blizzard Hideout', scenery: 'arctic_village', speciesList: ['polarbear', 'penguin', 'seal'], counts: [2, 3, 1], props: ['snowbank', 'iceberg', 'rock', 'barrel', 'snowbank', 'iceberg'] },
    { title: 'Frozen Harbor', scenery: 'arctic_glacier', speciesList: ['seal', 'penguin', 'polarbear'], counts: [3, 2, 2], props: ['iceberg', 'snowbank', 'rock', 'barrel', 'iceberg', 'snowbank', 'rock'] },
    { title: 'Ice Drift Dash', scenery: 'arctic_village', speciesList: ['penguin', 'polarbear', 'seal'], counts: [3, 2, 2], props: ['snowbank', 'iceberg', 'barrel', 'rock', 'snowbank', 'iceberg', 'barrel'] },
    { title: 'Grand Arctic!', scenery: 'arctic_glacier', speciesList: ['penguin', 'polarbear', 'seal'], counts: [3, 3, 2], props: ['iceberg', 'snowbank', 'rock', 'barrel', 'iceberg', 'snowbank', 'rock', 'barrel'] },
  ],
  4: [
    { title: 'Bamboo Bandits', scenery: 'rainforest_bamboo', speciesList: ['panda'], counts: [2], props: ['bamboo_clump', 'fern'] },
    { title: 'Tiger Prowl', scenery: 'rainforest_canopy', speciesList: ['tiger'], counts: [3], props: ['fern', 'tree', 'rock'] },
    { title: 'Canopy Squawk', scenery: 'rainforest_canopy', speciesList: ['parrot', 'monkey'], counts: [2, 2], props: ['tree', 'fern', 'bamboo_clump', 'rock'] },
    { title: 'Panda & Tiger', scenery: 'rainforest_bamboo', speciesList: ['panda', 'tiger'], counts: [2, 2], props: ['bamboo_clump', 'fern', 'rock', 'tree'] },
    { title: 'Lagoon Birds', scenery: 'rainforest_canopy', speciesList: ['flamingo', 'parrot'], counts: [3, 2], props: ['fern', 'tree', 'bamboo_clump', 'rock', 'bush'] },
    { title: 'Jungle Swingers', scenery: 'rainforest_canopy', speciesList: ['monkey', 'tiger'], counts: [3, 2], props: ['tree', 'fern', 'rock', 'bamboo_clump', 'bush'] },
    { title: 'Bamboo Maze', scenery: 'rainforest_bamboo', speciesList: ['panda', 'monkey', 'parrot'], counts: [2, 2, 2], props: ['bamboo_clump', 'fern', 'tree', 'rock', 'bush', 'barrel'] },
    { title: 'Temple Escape', scenery: 'rainforest_canopy', speciesList: ['tiger', 'flamingo', 'parrot'], counts: [2, 2, 2], props: ['rock', 'fern', 'tree', 'bamboo_clump', 'bush', 'barrel'] },
    { title: 'Misty Grove', scenery: 'rainforest_bamboo', speciesList: ['panda', 'tiger', 'monkey'], counts: [2, 2, 2], props: ['bamboo_clump', 'fern', 'rock', 'tree', 'bush', 'barrel'] },
    { title: 'Canopy Chaos', scenery: 'rainforest_canopy', speciesList: ['monkey', 'parrot', 'flamingo'], counts: [3, 2, 2], props: ['tree', 'fern', 'bamboo_clump', 'rock', 'bush', 'barrel', 'tree'] },
    { title: 'Rainforest Rush', scenery: 'rainforest_bamboo', speciesList: ['panda', 'tiger', 'parrot'], counts: [3, 2, 2], props: ['bamboo_clump', 'fern', 'tree', 'rock', 'bush', 'barrel', 'fern'] },
    { title: 'Grand Rainforest!', scenery: 'rainforest_canopy', speciesList: ['panda', 'tiger', 'monkey'], counts: [3, 3, 2], props: ['bamboo_clump', 'fern', 'tree', 'rock', 'bush', 'barrel', 'tree', 'fern'] },
  ],
};

function buildZooLevels(): ZooLevel[] {
  const levels: ZooLevel[] = [];
  let id = 1;

  for (const world of ZOO_WORLDS) {
    const templates = WORLD_TEMPLATES[world.id];
    templates.forEach((tpl, idx) => {
      const penCount = tpl.speciesList.length;
      const pens: ZooPenSpec[] = tpl.speciesList.map((species, pIdx) => {
        const x =
          penCount === 1
            ? 50
            : penCount === 2
              ? pIdx === 0
                ? 28
                : 72
              : pIdx === 0
                ? 20
                : pIdx === 1
                  ? 50
                  : 80;
        return {
          species,
          label: ZOO_PEN_NAMES[species],
          x,
          y: 26,
        };
      });

      const animals: ZooHiddenAnimal[] = [];
      let spotIdx = 0;
      tpl.speciesList.forEach((species, sIdx) => {
        const count = tpl.counts[sIdx] ?? 2;
        for (let c = 0; c < count; c++) {
          const spot = HIDING_SPOTS[(spotIdx + idx) % HIDING_SPOTS.length];
          const prop = tpl.props[spotIdx % tpl.props.length];
          animals.push({
            uid: `zoo-${id}-${spotIdx}`,
            species,
            prop,
            propX: spot.x,
            propY: spot.y,
            peekDir: spot.peek,
          });
          spotIdx++;
        }
      });

      levels.push({
        id: id++,
        worldId: world.id,
        levelInWorld: idx + 1,
        title: tpl.title,
        scenery: tpl.scenery,
        pens,
        animals,
      });
    });
  }

  return levels;
}

export const ZOO_LEVELS: ZooLevel[] = buildZooLevels();

export function getZooLevel(id: number): ZooLevel {
  return ZOO_LEVELS.find((l) => l.id === id) ?? ZOO_LEVELS[0];
}

export function getZooWorldLevels(worldId: number): ZooLevel[] {
  return ZOO_LEVELS.filter((l) => l.worldId === worldId);
}

export function calculateZooStars(mistakes: number): number {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

export interface ZooLevelProgress {
  stars: number;
  bestMistakes: number;
}

const STORAGE_KEY = 'games.bronley.zoo.v1';

export function loadZooProgress(): Record<number, ZooLevelProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getZooWorldStars(
  progress: Record<number, ZooLevelProgress>,
  worldId: number
): number {
  return getZooWorldLevels(worldId).reduce((sum, lvl) => sum + (progress[lvl.id]?.stars ?? 0), 0);
}

export function getTotalZooStars(progress: Record<number, ZooLevelProgress>): number {
  return Object.values(progress).reduce((sum, p) => sum + (p?.stars ?? 0), 0);
}

export function saveZooLevelResult(
  levelId: number,
  stars: number,
  mistakes: number
): { progress: Record<number, ZooLevelProgress>; isNewBest: boolean } {
  const progress = loadZooProgress();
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
