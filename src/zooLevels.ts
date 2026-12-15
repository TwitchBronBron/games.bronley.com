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
  | 'shrub_flower'
  | 'tree'
  | 'pine'
  | 'palm'
  | 'bench'
  | 'rock'
  | 'cart'
  | 'icecream_stand'
  | 'trashcan'
  | 'lamppost'
  | 'fountain'
  | 'puddle'
  | 'barrel'
  | 'iceberg'
  | 'snowbank'
  | 'snowman'
  | 'bamboo_clump'
  | 'fern'
  | 'signpost';

export interface ZooPenSpec {
  species: ZooAnimalId;
  label: string;
  x: number;
  y: number;
  angleDeg?: number;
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

export interface ZooDecorProp {
  kind: ZooPropKind;
  x: number;
  y: number;
  size?: number;
}

export type ZooPerspective = 'top' | 'sides' | 'left_side' | 'right_side';

export interface ZooLevel {
  id: number;
  worldId: number;
  levelInWorld: number;
  title: string;
  scenery: ZooSceneryKind;
  perspective: ZooPerspective;
  pens: ZooPenSpec[];
  animals: ZooHiddenAnimal[];
  decorProps: ZooDecorProp[];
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

const WORLD_DECOR_PALETTES: Record<number, ZooPropKind[]> = {
  1: ['tree', 'shrub_flower', 'bush', 'trashcan', 'cart', 'icecream_stand', 'bench', 'lamppost', 'puddle', 'fountain', 'signpost', 'rock'],
  2: ['palm', 'tree', 'rock', 'bush', 'puddle', 'barrel', 'cart', 'trashcan', 'signpost', 'shrub_flower', 'bench'],
  3: ['pine', 'iceberg', 'snowbank', 'snowman', 'puddle', 'rock', 'barrel', 'lamppost', 'signpost', 'bench'],
  4: ['bamboo_clump', 'fern', 'palm', 'tree', 'shrub_flower', 'puddle', 'rock', 'barrel', 'signpost', 'trashcan', 'bench'],
};

const DECOR_SPOTS: Array<{ x: number; y: number; size: number }> = [
  { x: 7, y: 42, size: 78 },
  { x: 93, y: 42, size: 80 },
  { x: 34, y: 44, size: 68 },
  { x: 66, y: 44, size: 68 },
  { x: 8, y: 60, size: 74 },
  { x: 92, y: 60, size: 76 },
  { x: 36, y: 59, size: 64 },
  { x: 64, y: 59, size: 66 },
  { x: 9, y: 77, size: 76 },
  { x: 91, y: 77, size: 78 },
  { x: 38, y: 75, size: 66 },
  { x: 62, y: 75, size: 66 },
  { x: 14, y: 90, size: 74 },
  { x: 48, y: 90, size: 70 },
  { x: 86, y: 90, size: 74 },
  { x: 26, y: 49, size: 58 },
  { x: 74, y: 49, size: 58 },
  { x: 24, y: 86, size: 62 },
];

function buildZooLevels(): ZooLevel[] {
  const levels: ZooLevel[] = [];
  let id = 1;

  for (const world of ZOO_WORLDS) {
    const templates = WORLD_TEMPLATES[world.id];
    templates.forEach((tpl, idx) => {
      const perspectives: ZooPerspective[] = ['top', 'sides', 'right_side', 'left_side'];
      const perspective: ZooPerspective = idx === 0 ? 'top' : perspectives[idx % perspectives.length];
      const penCount = tpl.speciesList.length;

      const pens: ZooPenSpec[] = tpl.speciesList.map((species, pIdx) => {
        let x = 50;
        let y = 24;
        let angleDeg = 0;

        if (perspective === 'top') {
          x = penCount === 1 ? 50 : penCount === 2 ? (pIdx === 0 ? 27 : 73) : pIdx === 0 ? 19 : pIdx === 1 ? 50 : 81;
          y = 24;
        } else if (perspective === 'sides') {
          if (penCount === 1) {
            x = 25;
            y = 32;
            angleDeg = -7;
          } else if (penCount === 2) {
            x = pIdx === 0 ? 21 : 79;
            y = 33;
            angleDeg = pIdx === 0 ? -8 : 8;
          } else {
            x = pIdx === 0 ? 19 : pIdx === 1 ? 81 : 50;
            y = pIdx === 2 ? 19 : 36;
            angleDeg = pIdx === 0 ? -8 : pIdx === 1 ? 8 : 0;
          }
        } else if (perspective === 'right_side') {
          x = penCount === 1 ? 76 : 78;
          y = penCount === 1 ? 30 : penCount === 2 ? (pIdx === 0 ? 22 : 48) : 18 + pIdx * 20;
          angleDeg = 7;
        } else {
          // left_side
          x = penCount === 1 ? 24 : 22;
          y = penCount === 1 ? 30 : penCount === 2 ? (pIdx === 0 ? 22 : 48) : 18 + pIdx * 20;
          angleDeg = -7;
        }

        return {
          species,
          label: ZOO_PEN_NAMES[species],
          x,
          y,
          angleDeg,
        };
      });

      const animals: ZooHiddenAnimal[] = [];
      let spotIdx = 0;
      tpl.speciesList.forEach((species, sIdx) => {
        const count = tpl.counts[sIdx] ?? 2;
        for (let c = 0; c < count; c++) {
          const spot = HIDING_SPOTS[(spotIdx + idx) % HIDING_SPOTS.length];
          const prop = tpl.props[spotIdx % tpl.props.length];
          // Shift hiding spots away from side pens when using left_side / right_side perspectives
          let px = spot.x;
          let py = spot.y;
          if (perspective === 'right_side' && px > 54 && py < 66) {
            px = Math.max(16, px - 36);
          } else if (perspective === 'left_side' && px < 46 && py < 66) {
            px = Math.min(84, px + 36);
          }
          animals.push({
            uid: `zoo-${id}-${spotIdx}`,
            species,
            prop,
            propX: px,
            propY: py,
            peekDir: spot.peek,
          });
          spotIdx++;
        }
      });

      const palette = WORLD_DECOR_PALETTES[world.id] ?? WORLD_DECOR_PALETTES[1];
      const decorProps: ZooDecorProp[] = DECOR_SPOTS.map((spot, dIdx) => ({
        kind: palette[(dIdx + idx * 3) % palette.length],
        x: Math.max(5, Math.min(95, spot.x + (((dIdx + idx) % 3) - 1) * 2)),
        y: Math.max(40, Math.min(92, spot.y + (((dIdx + world.id) % 3) - 1) * 2)),
        size: spot.size,
      }));

      levels.push({
        id: id++,
        worldId: world.id,
        levelInWorld: idx + 1,
        title: tpl.title,
        scenery: tpl.scenery,
        perspective,
        pens,
        animals,
        decorProps,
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
