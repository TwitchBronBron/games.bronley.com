export type BubbleModifier =
  | 'normal'
  | 'giant'
  | 'tiny'
  | 'pulse'
  | 'wrap'
  | 'peekaboo'
  | 'obstacles'
  | 'turbo'
  | 'colormatch'
  | 'gravity'
  | 'zigzag'
  | 'civilians';

export type BubbleFormation =
  | 'scatter'
  | 'circle'
  | 'spiral'
  | 'wave'
  | 'diamond'
  | 'rows';

export type BubbleStyle =
  | 'bubble'
  | 'sun'
  | 'star'
  | 'flower'
  | 'petal'
  | 'fireball'
  | 'pearl'
  | 'planet'
  | 'cannonball'
  | 'gem'
  | 'treasure'
  | 'raindrop'
  | 'leaf'
  | 'snowflake'
  | 'firefly'
  | 'dandelion'
  | 'pinwheel'
  | 'wave'
  | 'floatie';

export type CivilianStyle =
  | 'smiley'
  | 'bat'
  | 'bee'
  | 'butterfly'
  | 'ladybug'
  | 'bird'
  | 'dragonfly'
  | 'owl'
  | 'squirrel'
  | 'penguin'
  | 'seagull'
  | 'crab'
  | 'jellyfish'
  | 'ufo'
  | 'monster'
  | 'shark';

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
  /** Starting spatial formation */
  formation: BubbleFormation;
  /** Visual sprite style for bubbles */
  bubbleStyle: BubbleStyle;
  /** Visual sprite style for civilian decoys */
  civilianStyle: CivilianStyle;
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
  { id: 2, name: 'Pirate Seas', emoji: '🏴‍☠️', themeClass: 'world-meadow', requiredStars: 15 },
  { id: 3, name: 'Whirlwind', emoji: '🌪', themeClass: 'world-volcano', requiredStars: 35 },
  { id: 4, name: 'Hyper Pop', emoji: '⚡', themeClass: 'world-galaxy', requiredStars: 60 },
];

const BUBBLE_ROUND_NAMES: Record<number, string[]> = {
  1: [
    // Spring (1-5) -> Summer (6-10) -> Autumn (11-15) -> Winter (16-20)
    'Spring Sunrise', 'Blossom Buds', 'Flower Petals', 'Dandelion Seeds', 'April Showers',
    'Summer Noon', 'Rainbow Yard', 'Sunset Glow', 'Dusk Bats', 'Fireflies',
    'Autumn Leaves', 'Breezy Woods', 'Harvest Sunset', 'Orchard Wind', 'Stormy Gale',
    'Frosty Morning', 'Snowfall', 'Winter Moon', 'Frozen Pond', 'Breeze Boss',
  ],
  2: [
    'Set Sail', 'Rolling Waves', 'Cannon Fire', 'Jewel Haul', 'Treasure Map',
    'Sea Monster', 'Coral Reef', 'Broadside', 'Shark Fin', 'Sunken Gold',
    'Riptide', 'Kraken Wake', 'Ruby Reef', 'Ghost Ship', 'Powder Keg',
    'Whirlpool', 'Plank Walk', 'Sea Serpent', 'Tidal Wave', 'Pirate King',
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
    return [0xffffff, 0xffd166, 0xff85c0];
  }
  if (t.includes('bubble bath') || t.includes('giggle') || t.includes('jellybean')) {
    return [0xff85c0, 0xffd166, 0x06d6a0, 0x9b5de5];
  }
  if (t.includes('firefly') || t.includes('fireflies')) {
    return [0xffe14d, 0xbef264, 0xffd166];
  }
  if (t.includes('starry') || t.includes('starlight') || t.includes('twilight') || t.includes('dusk')) {
    return [0xffe14d, 0xfff3bf, 0xcaf0f8, 0xd0bfff];
  }
  if (t.includes('bee') || t.includes('dandelion')) {
    return [0xffffff, 0xf8f9fa, 0xfff9db];
  }
  if (t.includes('petal')) {
    return [0xff85c0, 0xff6b9d, 0xffa6d1, 0xff4d8d];
  }
  if (t.includes('breeze boss') || t.includes('orchard wind')) {
    return [0x4ea8de, 0xffe14d, 0xff6b9d, 0x06d6a0];
  }
  if (t.includes('raindrop') || t.includes('thunder') || t.includes('shower') || t.includes('gale')) {
    return [0x4ea8de, 0x48cae4, 0x0096c7, 0x90e0ef];
  }
  if (t.includes('autumn') || t.includes('woods') || t.includes('leaf')) {
    return [0xe63946, 0xf77f00, 0xfcbf49, 0xd62828];
  }
  if (t.includes('snow') || t.includes('frost') || t.includes('winter')) {
    return [0xffffff, 0xe0fbfc, 0xcaf0f8];
  }
  if (t.includes('frozen pond')) {
    return [0xcaf0f8, 0x90e0ef, 0xffffff, 0xd0bfff];
  }
  if (t.includes('sunrise') || t.includes('sunset')) {
    return [0xffe066, 0xff8fab, 0xff9f1c, 0xfff3bf];
  }
  if (t.includes('sunny') || t.includes('morning') || t.includes('buttercup') || t.includes('popcorn')) {
    return [0xffe119, 0xff9f1c, 0xff5964, 0xffffff];
  }
  if (t.includes('rainbow')) {
    return [0xe6194b, 0xf58231, 0xffe119, 0x06d6a0, 0x1d3557, 0x911eb4];
  }
  if (t.includes('treasure') || t.includes('gold') || t.includes('pirate king')) {
    return [0xffd43b, 0x2b2d42];
  }
  if (t.includes('jewel') || t.includes('ruby')) {
    return [0xff2e63, 0x06d6a0, 0xffe119, 0x9b5de5];
  }
  if (t.includes('rolling waves')) {
    return [0x0077b6, 0x00b4d8, 0x48cae4, 0x90e0ef];
  }
  if (t.includes('shark')) {
    return [0xff5964, 0xffe14d, 0x06d6a0, 0xff85c0];
  }
  if (t.includes('coral') || t.includes('lagoon') || t.includes('seafoam') || t.includes('tide')) {
    return [0x06d6a0, 0xff5964, 0xffd166, 0x1d3557];
  }
  if (t.includes('set sail') || t.includes('pearl') || t.includes('monster') || t.includes('kraken') || t.includes('serpent') || t.includes('ghost ship')) {
    return [0xffffff, 0xfff3bf, 0xffd6e0, 0xe0fbfc];
  }
  if (t.includes('deep blue') || t.includes('whale') || t.includes('tsunami')) {
    return [0x0b1d51, 0x1d3557, 0x06d6a0, 0xffffff];
  }
  if (t.includes('hurricane') || t.includes('typhoon') || t.includes('storm') || t.includes('blizzard')) {
    return [0x2b2d42, 0xffe119, 0xff5964, 0xffffff];
  }
  if (t.includes('laser') || t.includes('plasma') || t.includes('supernova') || t.includes('hyper')) {
    return [0xf72585, 0x7209b7, 0x06d6a0, 0xffe119];
  }
  if (t.includes('solar') || t.includes('flash') || t.includes('bolt') || t.includes('photon')) {
    return [0xffe119, 0xff5400, 0xf72585];
  }

  if (worldId === 1) return [0xff5964, 0xff85c0, 0xffe119, 0x06d6a0];
  if (worldId === 2) return [0x1d3557, 0x06d6a0, 0xff9f1c, 0xffffff];
  if (worldId === 3) return [0xff5964, 0xf58231, 0xffe119, 0x8338ec];
  return [0xf72585, 0x06d6a0, 0xffe119, 0x7209b7];
}

function getStylesForLevel(title: string, worldId: number): { bubbleStyle: BubbleStyle; civilianStyle: CivilianStyle } {
  const t = title.toLowerCase();
  if (t.includes('firefly') || t.includes('fireflies')) {
    return { bubbleStyle: 'firefly', civilianStyle: 'smiley' };
  }
  if (t.includes('bee') || t.includes('dandelion')) {
    return { bubbleStyle: 'dandelion', civilianStyle: 'bee' };
  }
  if (t.includes('petal')) {
    return { bubbleStyle: 'petal', civilianStyle: 'butterfly' };
  }
  if (t.includes('breeze boss') || t.includes('orchard wind')) {
    return { bubbleStyle: 'pinwheel', civilianStyle: 'bird' };
  }
  if (t.includes('blizzard') || t.includes('snow') || t.includes('frost') || t.includes('winter') || t.includes('frozen pond')) {
    return { bubbleStyle: 'snowflake', civilianStyle: 'penguin' };
  }
  if (t.includes('raindrop') || t.includes('thunder') || t.includes('shower') || t.includes('gale')) {
    return { bubbleStyle: 'raindrop', civilianStyle: 'seagull' };
  }
  if (t.includes('bud')) {
    return { bubbleStyle: 'flower', civilianStyle: 'ladybug' };
  }
  if (t.includes('woods')) {
    return { bubbleStyle: 'leaf', civilianStyle: 'owl' };
  }
  if (t.includes('autumn') || t.includes('leaf')) {
    return { bubbleStyle: 'leaf', civilianStyle: 'squirrel' };
  }
  if (t.includes('cannon') || t.includes('broadside') || t.includes('powder')) {
    return { bubbleStyle: 'cannonball', civilianStyle: 'seagull' };
  }
  if (t.includes('jewel') || t.includes('ruby')) {
    return { bubbleStyle: 'gem', civilianStyle: 'shark' };
  }
  if (t.includes('treasure') || t.includes('gold') || t.includes('pirate king')) {
    return { bubbleStyle: 'treasure', civilianStyle: 'crab' };
  }
  if (t.includes('monster') || t.includes('kraken') || t.includes('serpent')) {
    return { bubbleStyle: t.includes('sea monster') ? 'gem' : 'pearl', civilianStyle: 'monster' };
  }
  if (t.includes('shark')) {
    return { bubbleStyle: 'floatie', civilianStyle: 'shark' };
  }
  if (t.includes('ghost ship')) {
    return { bubbleStyle: 'pearl', civilianStyle: 'monster' };
  }
  if (t.includes('sun') || t.includes('morning') || t.includes('popcorn')) {
    return { bubbleStyle: 'sun', civilianStyle: 'bee' };
  }
  if (t.includes('daydream') || t.includes('shimmer') || t.includes('twilight') || t.includes('eclipse') || t.includes('dusk')) {
    return { bubbleStyle: 'star', civilianStyle: 'bat' };
  }
  if (t.includes('star') || t.includes('sparkle') || t.includes('comet') || t.includes('photon')) {
    return { bubbleStyle: 'star', civilianStyle: 'ufo' };
  }
  if (t.includes('buttercup') || t.includes('feather') || t.includes('rainbow') || t.includes('giggle') || t.includes('flower') || t.includes('spring') || t.includes('zephyr')) {
    return { bubbleStyle: 'flower', civilianStyle: 'butterfly' };
  }
  if (t.includes('rolling waves')) {
    return { bubbleStyle: 'bubble', civilianStyle: 'seagull' };
  }
  if (t.includes('coral') || t.includes('lagoon') || t.includes('seafoam')) {
    return { bubbleStyle: t.includes('coral') ? 'bubble' : 'pearl', civilianStyle: 'jellyfish' };
  }
  if (t.includes('pearl') || t.includes('shell') || t.includes('deep blue') || t.includes('whale') || t.includes('tide')) {
    return { bubbleStyle: 'pearl', civilianStyle: 'crab' };
  }
  if (t.includes('monsoon')) {
    return { bubbleStyle: 'raindrop', civilianStyle: 'dragonfly' };
  }
  if (t.includes('cyclone') || t.includes('typhoon') || t.includes('squall') || t.includes('hurricane')) {
    return { bubbleStyle: 'raindrop', civilianStyle: 'seagull' };
  }
  if (t.includes('tempest')) {
    return { bubbleStyle: 'raindrop', civilianStyle: 'bat' };
  }
  if (t.includes('storm') || t.includes('tornado')) {
    return { bubbleStyle: 'raindrop', civilianStyle: 'owl' };
  }
  if (t.includes('spin') || t.includes('updraft') || t.includes('dust') || t.includes('wind master')) {
    return { bubbleStyle: 'pinwheel', civilianStyle: 'bird' };
  }
  if (t.includes('flash') || t.includes('laser') || t.includes('plasma') || t.includes('bolt') || t.includes('overdrive')) {
    return { bubbleStyle: 'fireball', civilianStyle: 'ufo' };
  }
  if (t.includes('planet') || t.includes('meteor') || t.includes('quasar') || t.includes('supernova') || t.includes('cosmos') || t.includes('warp')) {
    return { bubbleStyle: 'planet', civilianStyle: 'ufo' };
  }

  if (worldId === 2) return { bubbleStyle: 'pearl', civilianStyle: 'crab' };
  if (worldId === 3) return { bubbleStyle: 'bubble', civilianStyle: 'bat' };
  if (worldId === 4) return { bubbleStyle: 'star', civilianStyle: 'ufo' };
  return { bubbleStyle: 'bubble', civilianStyle: 'smiley' };
}

function getFormationForTitle(title: string, modifier: BubbleModifier): BubbleFormation {
  const t = title.toLowerCase();
  if (t.includes('rainbow') || t.includes('carousel') || t.includes('lagoon') || t.includes('orbit')) {
    return 'circle';
  }
  if (t.includes('wave') || t.includes('ripple') || t.includes('surf') || t.includes('tsunami') || t.includes('tide') || t.includes('current') || t.includes('sail') || t.includes('serpent') || t.includes('broadside')) {
    return 'wave';
  }
  if (t.includes('spin') || t.includes('twister') || t.includes('cyclone') || t.includes('vortex') || t.includes('maelstrom') || t.includes('tornado') || t.includes('typhoon') || t.includes('whirlpool') || t.includes('petal') || t.includes('thunderhead') || t.includes('gale')) {
    return 'spiral';
  }
  if (t.includes('starlight') || t.includes('starry')) {
    return 'scatter';
  }
  if (t.includes('star') || t.includes('sparkle') || t.includes('comet') || t.includes('photon') || t.includes('flash')) {
    return 'diamond';
  }
  if (t.includes('bath') || t.includes('soap') || t.includes('coral') || t.includes('jellybean')) {
    return 'rows';
  }
  if (modifier === 'giant') return 'circle';
  return 'scatter';
}

const WORLD_MODIFIERS: Record<number, BubbleModifier[]> = {
  // World 1: Spring (1-5) -> Summer (6-10) -> Autumn (11-15) -> Winter (16-20)
  1: [
    'giant', 'pulse', 'normal', 'civilians', 'gravity',
    'normal', 'obstacles', 'zigzag', 'civilians', 'zigzag',
    'gravity', 'zigzag', 'pulse', 'normal', 'zigzag',
    'gravity', 'zigzag', 'wrap', 'pulse', 'obstacles',
  ],
  // World 2: Pirate Seas — waves, cannonballs, swords, treasure, sea monsters & sharks
  2: [
    'normal', 'wrap', 'turbo', 'zigzag', 'colormatch',
    'civilians', 'normal', 'normal', 'civilians', 'colormatch',
    'wrap', 'obstacles', 'zigzag', 'peekaboo', 'pulse',
    'wrap', 'tiny', 'civilians', 'turbo', 'obstacles',
  ],
  // World 3: Scenic Obstacles & Friendly Civilians (don't pop!)
  3: [
    'obstacles', 'civilians', 'obstacles', 'civilians', 'obstacles',
    'civilians', 'obstacles', 'civilians', 'obstacles', 'civilians',
    'obstacles', 'civilians', 'obstacles', 'civilians', 'obstacles',
    'civilians', 'obstacles', 'civilians', 'obstacles', 'civilians',
  ],
  // World 4: Hyper Pop — master mix of fast challenges
  4: [
    'pulse', 'zigzag', 'gravity', 'colormatch', 'obstacles',
    'civilians', 'peekaboo', 'tiny', 'turbo', 'colormatch',
    'wrap', 'civilians', 'peekaboo', 'obstacles', 'tiny',
    'turbo', 'colormatch', 'civilians', 'turbo', 'turbo',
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
        bubbleCount = Math.round(10 + t * 8); // 10..18
        moveSpeed = Math.round(24 + t * 48); // 24..72 px/s
        sizeScale = r === 9 ? 1.32 : r === 20 ? 1.28 : 1.18;
        starMaxMisses = [0, 2];
      } else if (worldId === 2) {
        bubbleCount = Math.round(22 + t * 20); // 22..42
        moveSpeed = Math.round(70 + t * 75); // 70..145 px/s
        sizeScale = Number((1.0 - t * 0.08).toFixed(2));
        starMaxMisses = [2, 5];
      } else if (worldId === 3) {
        bubbleCount = Math.round(28 + t * 22); // 28..50
        moveSpeed = Math.round(150 + t * 95); // 150..245 px/s
        sizeScale = Number((0.92 - t * 0.1).toFixed(2));
        starMaxMisses = [2, 6];
      } else {
        bubbleCount = Math.round(32 + t * 24); // 32..56
        moveSpeed = Math.round(250 + t * 120); // 250..370 px/s
        sizeScale = Number((0.86 - t * 0.12).toFixed(2));
        starMaxMisses = [3, 7];
      }

      if (modifier === 'giant') {
        sizeScale = Number((sizeScale * 1.35).toFixed(2));
        bubbleCount = Math.max(10, Math.round(bubbleCount * 0.75));
      } else if (modifier === 'tiny') {
        sizeScale = Number((sizeScale * 0.68).toFixed(2));
      } else if (modifier === 'turbo') {
        moveSpeed = Math.round(moveSpeed * 1.35);
      }

      // Global 10% slowdown across all levels for smoother playability
      moveSpeed = Math.round(moveSpeed * 0.9);

      const styles = getStylesForLevel(names[r - 1], worldId);
      if (styles.bubbleStyle === 'raindrop') {
        sizeScale = Number((sizeScale * 1.15).toFixed(2));
      }
      if (worldId === 2 && r === 5) {
        bubbleCount = 16;
        sizeScale = Number((sizeScale * 1.12).toFixed(2));
      }
      if (worldId === 2 && r === 8) {
        bubbleCount = 16;
      }
      if (worldId === 2 && r === 9) {
        bubbleCount = 16;
        sizeScale = 1.28;
      }
      if (worldId === 3 && r === 12) {
        bubbleCount = 30;
        starMaxMisses = [5, 10];
      }
      const colors = getBubbleThemeColors(names[r - 1], worldId);
      const isCoinMatch = styles.bubbleStyle === 'treasure';
      const effectiveModifier: BubbleModifier = isCoinMatch ? 'colormatch' : modifier;
      const targetColor =
        effectiveModifier === 'colormatch'
          ? (isCoinMatch ? 0xffd43b : colors[r % colors.length])
          : undefined;
      if (effectiveModifier === 'colormatch') {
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
        modifier: effectiveModifier,
        formation: getFormationForTitle(names[r - 1], effectiveModifier),
        bubbleStyle: styles.bubbleStyle,
        civilianStyle: styles.civilianStyle,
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
