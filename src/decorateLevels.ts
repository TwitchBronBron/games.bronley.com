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
  | 'broken_ball'
  | 'santa_ornament'
  | 'wreath'
  | 'blanket'
  | 'pillow'
  | 'santa_picture'
  | 'mistletoe'
  | 'stocking'
  | 'garland'
  | 'cookie_plate'
  | 'mug';

export type DecorateStageKind =
  | 'tree'
  | 'house'
  | 'kitchen'
  | 'living_room'
  | 'staircase'
  | 'mantle'
  | 'pet_dog'
  | 'pet_cat'
  | 'pet_bunny'
  | 'pet_reindeer';

export type DecorateBossKind = 'santa_walk' | 'santa_roof' | 'pet_shake';

export interface DecorateWorld {
  id: number;
  name: string;
  subtitle: string;
  emoji: string;
  bgGradient: [string, string];
  requiredStars: number;
}

export interface TreeSlot {
  id: string;
  shape: TreeSlotShape;
  label: string;
  /** % position inside the stage container */
  x: number;
  y: number;
}

export interface DecorateLevel {
  id: number;
  worldId: number;
  levelNumber: number;
  title: string;
  storyText: string;
  storyEmoji: string;
  stageKind: DecorateStageKind;
  bgGradient: [string, string];
  slots: TreeSlot[];
  /** Every 5th level is a mini-boss where items shake loose & fall slowly */
  isChopBonus?: boolean;
  bossKind?: DecorateBossKind;
  chopCount?: number;
}

export interface DecorateLevelProgress {
  stars: number;
  bestMisses: number | null;
}

const STORAGE_KEY = 'bronleyGames_decorateProgress_v2';

export const DECORATE_WORLDS: DecorateWorld[] = [
  {
    id: 1,
    name: 'Christmas Tree',
    subtitle: '20 levels · Lights, ornaments & Santa bumps!',
    emoji: '🎄',
    bgGradient: ['#1e3a8a', '#0f172a'],
    requiredStars: 0,
  },
  {
    id: 2,
    name: 'Holiday House',
    subtitle: '20 levels · Roof lights & Reindeer landings!',
    emoji: '🏠',
    bgGradient: ['#0369a1', '#1e293b'],
    requiredStars: 15,
  },
  {
    id: 3,
    name: 'Cozy Rooms',
    subtitle: '20 levels · Kitchen, Living Room, Stairs & Mantle!',
    emoji: '🛋️',
    bgGradient: ['#991b1b', '#451a03'],
    requiredStars: 35,
  },
  {
    id: 4,
    name: 'Festive Pets',
    subtitle: '20 levels · Dress up Puppy, Kitty, Bunny & Rudolph!',
    emoji: '🐶',
    bgGradient: ['#15803d', '#064e3b'],
    requiredStars: 55,
  },
];

// Non-overlapping slot bands for the 4 decorating phases before each 5th-level boss
const TREE_PHASE_SLOTS: TreeSlot[][] = [
  [
    { id: 'p1a', shape: 'light_gold', label: 'Gold Light', x: 50, y: 26 },
    { id: 'p1b', shape: 'light_red', label: 'Red Light', x: 37, y: 46 },
    { id: 'p1c', shape: 'light_blue', label: 'Blue Light', x: 63, y: 46 },
    { id: 'p1d', shape: 'light_gold', label: 'Gold Light', x: 50, y: 67 },
  ],
  [
    { id: 'p2a', shape: 'ball_red', label: 'Red Ball', x: 42, y: 37 },
    { id: 'p2b', shape: 'ball_gold', label: 'Gold Ball', x: 58, y: 37 },
    { id: 'p2c', shape: 'ball_blue', label: 'Blue Ball', x: 32, y: 64 },
    { id: 'p2d', shape: 'ball_red', label: 'Red Ball', x: 68, y: 64 },
  ],
  [
    { id: 'p3a', shape: 'star', label: 'Tree Star', x: 50, y: 10 },
    { id: 'p3b', shape: 'candy_cane', label: 'Candy Cane', x: 29, y: 52 },
    { id: 'p3c', shape: 'candy_cane', label: 'Candy Cane', x: 71, y: 52 },
    { id: 'p3d', shape: 'ball_gold', label: 'Gold Ball', x: 24, y: 74 },
    { id: 'p3e', shape: 'ball_blue', label: 'Blue Ball', x: 76, y: 74 },
  ],
  [
    { id: 'p4a', shape: 'bow', label: 'Red Bow', x: 50, y: 39 },
    { id: 'p4b', shape: 'bell', label: 'Gold Bell', x: 38, y: 58 },
    { id: 'p4c', shape: 'gingerbread', label: 'Gingerbread', x: 62, y: 58 },
    { id: 'p4d', shape: 'santa_ornament', label: 'Santa Ornament', x: 50, y: 77 },
  ],
];

const HOUSE_PHASE_SLOTS: TreeSlot[][] = [
  [
    { id: 'h1a', shape: 'light_gold', label: 'Roof Light', x: 22, y: 39 },
    { id: 'h1b', shape: 'light_red', label: 'Roof Light', x: 38, y: 28 },
    { id: 'h1c', shape: 'light_blue', label: 'Roof Light', x: 62, y: 28 },
    { id: 'h1d', shape: 'light_gold', label: 'Roof Light', x: 78, y: 39 },
  ],
  [
    { id: 'h2a', shape: 'star', label: 'Roof Star', x: 50, y: 11 },
    { id: 'h2b', shape: 'wreath', label: 'Door Wreath', x: 50, y: 70 },
    { id: 'h2c', shape: 'snowflake', label: 'Window Flake', x: 27, y: 58 },
    { id: 'h2d', shape: 'snowflake', label: 'Window Flake', x: 73, y: 58 },
  ],
  [
    { id: 'h3a', shape: 'candy_cane', label: 'Porch Cane', x: 38, y: 78 },
    { id: 'h3b', shape: 'candy_cane', label: 'Porch Cane', x: 62, y: 78 },
    { id: 'h3c', shape: 'bell', label: 'Window Bell', x: 27, y: 48 },
    { id: 'h3d', shape: 'bell', label: 'Window Bell', x: 73, y: 48 },
  ],
  [
    { id: 'h4a', shape: 'wreath', label: 'Roof Wreath', x: 37, y: 38 },
    { id: 'h4b', shape: 'wreath', label: 'Roof Wreath', x: 63, y: 38 },
    { id: 'h4c', shape: 'gingerbread', label: 'Porch Cookie', x: 24, y: 80 },
    { id: 'h4d', shape: 'gingerbread', label: 'Porch Cookie', x: 76, y: 80 },
  ],
];

const ROOM_CHAPTER_SLOTS: TreeSlot[][][] = [
  // Chapter 0: Kitchen (cabinets y~11-39, window x~37-63 y~14-38, counter y~56-88)
  [
    [
      { id: 'k1a', shape: 'light_red', label: 'Cabinet Light', x: 20, y: 18 },
      { id: 'k1b', shape: 'light_gold', label: 'Window Light', x: 50, y: 16 },
      { id: 'k1c', shape: 'light_blue', label: 'Cabinet Light', x: 80, y: 18 },
    ],
    [
      { id: 'k2a', shape: 'mistletoe', label: 'Mistletoe', x: 50, y: 26 },
      { id: 'k2b', shape: 'bow', label: 'Cabinet Bow', x: 20, y: 34 },
      { id: 'k2c', shape: 'bow', label: 'Cabinet Bow', x: 80, y: 34 },
    ],
    [
      { id: 'k3a', shape: 'cookie_plate', label: 'Cookie Plate', x: 30, y: 54 },
      { id: 'k3b', shape: 'mug', label: 'Cocoa Mug', x: 70, y: 54 },
      { id: 'k3c', shape: 'gingerbread', label: 'Gingerbread', x: 50, y: 54 },
    ],
    [
      { id: 'k4a', shape: 'snowflake', label: 'Window Flake', x: 50, y: 36 },
      { id: 'k4b', shape: 'wreath', label: 'Kitchen Wreath', x: 20, y: 74 },
      { id: 'k4c', shape: 'santa_picture', label: 'Santa Picture', x: 80, y: 74 },
    ],
  ],
  // Chapter 1: Living Room (wall picture x~50 y~22, sofa y~50-78)
  [
    [
      { id: 'l1a', shape: 'blanket', label: 'Cozy Blanket', x: 50, y: 66 },
      { id: 'l1b', shape: 'pillow', label: 'Holiday Pillow', x: 28, y: 62 },
      { id: 'l1c', shape: 'pillow', label: 'Holiday Pillow', x: 72, y: 62 },
    ],
    [
      { id: 'l2a', shape: 'santa_picture', label: 'Santa Picture', x: 50, y: 22 },
      { id: 'l2b', shape: 'wreath', label: 'Wall Wreath', x: 24, y: 26 },
      { id: 'l2c', shape: 'wreath', label: 'Wall Wreath', x: 76, y: 26 },
    ],
    [
      { id: 'l3a', shape: 'mistletoe', label: 'Arch Mistletoe', x: 50, y: 40 },
      { id: 'l3b', shape: 'light_gold', label: 'Wall Light', x: 24, y: 42 },
      { id: 'l3c', shape: 'light_red', label: 'Wall Light', x: 76, y: 42 },
    ],
    [
      { id: 'l4a', shape: 'mug', label: 'Cocoa Mug', x: 38, y: 84 },
      { id: 'l4b', shape: 'cookie_plate', label: 'Cookie Plate', x: 62, y: 84 },
      { id: 'l4c', shape: 'stocking', label: 'Sofa Stocking', x: 16, y: 72 },
    ],
  ],
  // Chapter 2: Staircase (diagonal banister from (16,58) up to (84,18))
  [
    [
      { id: 's1a', shape: 'garland', label: 'Rail Garland', x: 28, y: 50 },
      { id: 's1b', shape: 'garland', label: 'Rail Garland', x: 52, y: 36 },
      { id: 's1c', shape: 'garland', label: 'Rail Garland', x: 76, y: 22 },
    ],
    [
      { id: 's2a', shape: 'light_red', label: 'Rail Light', x: 22, y: 56 },
      { id: 's2b', shape: 'light_gold', label: 'Rail Light', x: 46, y: 42 },
      { id: 's2c', shape: 'light_blue', label: 'Rail Light', x: 70, y: 28 },
    ],
    [
      { id: 's3a', shape: 'bow', label: 'Post Bow', x: 18, y: 66 },
      { id: 's3b', shape: 'bell', label: 'Stair Bell', x: 42, y: 54 },
      { id: 's3c', shape: 'mistletoe', label: 'Stair Mistletoe', x: 66, y: 40 },
    ],
    [
      { id: 's4a', shape: 'stocking', label: 'Step Stocking', x: 32, y: 74 },
      { id: 's4b', shape: 'santa_picture', label: 'Wall Picture', x: 30, y: 22 },
      { id: 's4c', shape: 'wreath', label: 'Stair Wreath', x: 82, y: 58 },
    ],
  ],
  // Chapter 3: Fireplace Mantle (shelf y~40, wall above y~22, firebox below y~56-84)
  [
    [
      { id: 'm1a', shape: 'stocking', label: 'Mantle Stocking', x: 30, y: 54 },
      { id: 'm1b', shape: 'stocking', label: 'Mantle Stocking', x: 50, y: 54 },
      { id: 'm1c', shape: 'stocking', label: 'Mantle Stocking', x: 70, y: 54 },
    ],
    [
      { id: 'm2a', shape: 'garland', label: 'Mantle Garland', x: 30, y: 40 },
      { id: 'm2b', shape: 'garland', label: 'Mantle Garland', x: 70, y: 40 },
      { id: 'm2c', shape: 'light_gold', label: 'Mantle Light', x: 50, y: 40 },
    ],
    [
      { id: 'm3a', shape: 'santa_picture', label: 'Santa Portrait', x: 50, y: 22 },
      { id: 'm3b', shape: 'wreath', label: 'Mantle Wreath', x: 24, y: 24 },
      { id: 'm3c', shape: 'wreath', label: 'Mantle Wreath', x: 76, y: 24 },
    ],
    [
      { id: 'm4a', shape: 'cookie_plate', label: 'Santa Cookies', x: 24, y: 82 },
      { id: 'm4b', shape: 'mug', label: 'Cocoa Mug', x: 76, y: 82 },
      { id: 'm4c', shape: 'mistletoe', label: 'Hearth Mistletoe', x: 50, y: 12 },
    ],
  ],
];

const PET_PHASE_SLOTS: TreeSlot[][] = [
  [
    { id: 't1a', shape: 'star', label: 'Head Star', x: 50, y: 22 },
    { id: 't1b', shape: 'bell', label: 'Collar Bell', x: 50, y: 52 },
    { id: 't1c', shape: 'bow', label: 'Ear Bow', x: 34, y: 30 },
  ],
  [
    { id: 't2a', shape: 'light_red', label: 'Glowing Light', x: 34, y: 56 },
    { id: 't2b', shape: 'light_gold', label: 'Glowing Light', x: 66, y: 56 },
    { id: 't2c', shape: 'snowflake', label: 'Fur Flake', x: 50, y: 68 },
    { id: 't2d', shape: 'bow', label: 'Tail Bow', x: 74, y: 44 },
  ],
  [
    { id: 't3a', shape: 'candy_cane', label: 'Treat Cane', x: 26, y: 70 },
    { id: 't3b', shape: 'gingerbread', label: 'Pet Cookie', x: 74, y: 70 },
    { id: 't3c', shape: 'ball_gold', label: 'Shiny Charm', x: 40, y: 44 },
    { id: 't3d', shape: 'ball_blue', label: 'Shiny Charm', x: 60, y: 44 },
  ],
  [
    { id: 't4a', shape: 'light_blue', label: 'Party Light', x: 26, y: 42 },
    { id: 't4b', shape: 'ball_red', label: 'Red Charm', x: 66, y: 30 },
    { id: 't4c', shape: 'bell', label: 'Paw Bell', x: 37, y: 81 },
    { id: 't4d', shape: 'snowflake', label: 'Paw Flake', x: 63, y: 81 },
  ],
];

function slotShapeFamily(shape: TreeSlotShape): string {
  if (shape.startsWith('light_')) return 'light';
  if (shape.startsWith('ball_')) return 'ball';
  return shape;
}

const DIVERSE_ACCENTS: Array<{ shape: TreeSlotShape; label: string }> = [
  { shape: 'bell', label: 'Gold Bell' },
  { shape: 'bow', label: 'Red Bow' },
  { shape: 'snowflake', label: 'Snowflake' },
  { shape: 'candy_cane', label: 'Candy Cane' },
  { shape: 'gingerbread', label: 'Gingerbread' },
  { shape: 'star', label: 'Star' },
];

function tweakSlotsForChapter(slots: TreeSlot[], chapter: number, allowUniform: boolean): TreeSlot[] {
  const families = new Set(slots.map((s) => slotShapeFamily(s.shape)));
  const needsVariety = !allowUniform && families.size <= 1 && slots.length >= 2;
  const accent = DIVERSE_ACCENTS[(chapter + (slots[0]?.shape.startsWith('ball_') ? 2 : 0)) % DIVERSE_ACCENTS.length];

  return slots.map((s, idx) => {
    let shape = s.shape;
    let label = s.label;
    if (needsVariety && idx === 1) {
      shape = accent.shape;
      label = accent.label;
    }
    return {
      ...s,
      shape,
      label,
    };
  });
}

function buildWorldLevels(
  worldId: number,
  startId: number,
  stageKinds: DecorateStageKind[],
  phaseSlots: TreeSlot[][] | TreeSlot[][][],
  chapterThemes: Array<{ titles: [string, string, string, string, string]; stories: [string, string, string, string, string]; emojis: [string, string, string, string, string]; bg: [string, string] }>,
  bossKind: DecorateBossKind
): DecorateLevel[] {
  const out: DecorateLevel[] = [];
  const isPerChapter = Array.isArray(phaseSlots[0]?.[0]);
  for (let i = 0; i < 20; i++) {
    const levelNumber = i + 1;
    const chapter = Math.floor(i / 5); // 0..3
    const step = i % 5; // 0..3 decorate, 4 boss
    const isBoss = step === 4;
    const theme = chapterThemes[chapter];
    const stageKind = stageKinds[chapter % stageKinds.length];
    const rawSlots = isPerChapter
      ? (phaseSlots as TreeSlot[][][])[chapter][step]
      : (phaseSlots as TreeSlot[][])[step];

    const levelId = startId + i;
    out.push({
      id: levelId,
      worldId,
      levelNumber,
      title: theme.titles[step],
      storyText: theme.stories[step],
      storyEmoji: theme.emojis[step],
      stageKind,
      bgGradient: theme.bg,
      slots: isBoss ? [] : tweakSlotsForChapter(rawSlots, chapter, levelId <= 4),
      isChopBonus: isBoss,
      bossKind: isBoss ? bossKind : undefined,
      chopCount: isBoss ? 14 : undefined,
    });
  }
  return out;
}

const WORLD1_LEVELS = buildWorldLevels(
  1,
  1,
  ['tree', 'tree', 'tree', 'tree'],
  TREE_PHASE_SLOTS,
  [
    {
      titles: ['String the Lights', 'Simple Ornaments', 'Canes & Star', 'Bows & Bells', 'Santa Bumped!'],
      stories: [
        'Place the lights!',
        'Hang the ornaments!',
        'Add canes & star!',
        'Add bows & bells!',
        'Catch falling ornaments!',
      ],
      emojis: ['💡', '🔴', '⭐', '🎀', '🎅'],
      bg: ['#1e3a8a', '#0f172a'],
    },
    {
      titles: ['Cat Wrecked It!', 'Parlor Ornaments', 'Snowy Canes', 'Parlor Bells', 'Santa Tripped!'],
      stories: [
        'Re-string the lights!',
        'Hang bright balls!',
        'Add canes & star!',
        'Add bows & cookies!',
        'Catch falling ornaments!',
      ],
      emojis: ['🐱', '🟡', '🍬', '🔔', '🎅'],
      bg: ['#0f766e', '#1e293b'],
    },
    {
      titles: ['Dog Knocked It!', 'Cracked Ornaments', 'Cabin Canes', 'Gingerbread Tree', 'Santa Rush!'],
      stories: [
        'Put the lights back!',
        'Hang every ornament!',
        'Add the shining star!',
        'Add bells & cookies!',
        'Catch every piece!',
      ],
      emojis: ['🐶', '💔', '🎄', '🍪', '🎅'],
      bg: ['#7c2d12', '#451a03'],
    },
    {
      titles: ['Finale Lights', 'Shiny Baubles', 'Star & Canes', 'Grand Tree!', 'Santa Parade!'],
      stories: [
        'String bright lights!',
        'Hang colorful baubles!',
        'Add star & canes!',
        'Finish the tree!',
        'Catch all ornaments!',
      ],
      emojis: ['✨', '🔵', '⭐', '🎄', '🎅'],
      bg: ['#991b1b', '#14532d'],
    },
  ],
  'santa_walk'
);

const WORLD2_LEVELS = buildWorldLevels(
  2,
  21,
  ['house', 'house', 'house', 'house'],
  HOUSE_PHASE_SLOTS,
  [
    {
      titles: ['Roofline Lights', 'Wreaths & Stars', 'Porch Canes', 'Garland & Cookies', 'Reindeer Landing!'],
      stories: [
        'String roof lights!',
        'Hang star & bows!',
        'Add canes & bells!',
        'Add garland & cookies!',
        'Catch falling lights!',
      ],
      emojis: ['💡', '🎀', '🍬', '🔔', '🦌'],
      bg: ['#0369a1', '#0f172a'],
    },
    {
      titles: ['Icicle Glow', 'Window Frost', 'Doorway Bells', 'Snowman Porch', 'Reindeer Climb!'],
      stories: [
        'Re-hang roof lights!',
        'Add snowflakes & bow!',
        'Add bells by door!',
        'Finish the house!',
        'Catch falling ornaments!',
      ],
      emojis: ['❄️', '⭐', '🔔', '🍪', '🦌'],
      bg: ['#1d4ed8', '#1e293b'],
    },
    {
      titles: ['Chimney Lights', 'Cracked Balls', 'Front Steps', 'Holiday Mansion', 'Rooftop Bump!'],
      stories: [
        'Light the chimney!',
        'Hang cracked balls!',
        'Decorate the steps!',
        'Finish the mansion!',
        'Catch falling pieces!',
      ],
      emojis: ['🏠', '💔', '🍬', '🎀', '🎅'],
      bg: ['#0f766e', '#1e293b'],
    },
    {
      titles: ['North Pole Lights', 'Starry Roof', 'Jingle Porch', 'Brightest House!', 'Sleigh Takeoff!'],
      stories: [
        'String bright lights!',
        'Add roof star & bows!',
        'Hang porch bells!',
        'Finish the house!',
        'Catch shaken lights!',
      ],
      emojis: ['🌟', '🏠', '🔔', '✨', '🦌'],
      bg: ['#7c2d12', '#0f172a'],
    },
  ],
  'santa_roof'
);

const WORLD3_LEVELS = buildWorldLevels(
  3,
  41,
  ['kitchen', 'living_room', 'staircase', 'mantle'],
  ROOM_CHAPTER_SLOTS,
  [
    {
      titles: ['Kitchen Lights', 'Mistletoe & Bows', 'Cookies & Cocoa', 'Sweet Kitchen!', 'Dog Kitchen Dash!'],
      stories: [
        'Hang kitchen lights!',
        'Add mistletoe & bows!',
        'Set out cookies & cocoa!',
        'Finish the kitchen!',
        'Dog dashed through! Catch it!',
      ],
      emojis: ['🍳', '🎀', '🍪', '✨', '🐕'],
      bg: ['#b45309', '#451a03'],
    },
    {
      titles: ['Blanket & Pillows', 'Santa Portrait', 'Wall Mistletoe', 'Cozy Living Room!', 'Couch Zoomies!'],
      stories: [
        'Cozy up the couch!',
        'Hang Santa & wreaths!',
        'Add mistletoe & lights!',
        'Finish the living room!',
        'Dog zoomed over the couch!',
      ],
      emojis: ['🛋️', '🖼️', '🌿', '☕', '🐕'],
      bg: ['#991b1b', '#1e293b'],
    },
    {
      titles: ['Banister Garland', 'Railing Lights', 'Bells & Mistletoe', 'Grand Staircase!', 'Staircase Stampede!'],
      stories: [
        'Wrap the railing!',
        'String stair lights!',
        'Hang bells & mistletoe!',
        'Finish the staircase!',
        'Dog bounded down the stairs!',
      ],
      emojis: ['🪜', '💡', '🔔', '🧦', '🐕'],
      bg: ['#0f766e', '#0f172a'],
    },
    {
      titles: ['Hang Stockings', 'Mantle Garland', 'Portrait & Wreaths', 'Cozy Mantle!', 'Hearth Zoomies!'],
      stories: [
        'Hang the stockings!',
        'Drape garland & lights!',
        'Hang Santa & wreaths!',
        'Leave cookies & cocoa!',
        'Dog crashed past the hearth!',
      ],
      emojis: ['🧦', '🎄', '🖼️', '🍪', '🐕'],
      bg: ['#7c2d12', '#1c1917'],
    },
  ],
  'pet_shake'
);

const WORLD4_LEVELS = buildWorldLevels(
  4,
  61,
  ['pet_dog', 'pet_cat', 'pet_bunny', 'pet_reindeer'],
  PET_PHASE_SLOTS,
  [
    {
      titles: ['Puppy’s Star & Bell', 'Glowing Pup', 'Puppy Treats', 'Festive Puppy!', 'Puppy Zoomies!'],
      stories: [
        'Give the puppy a star, bow, and jingle bell!',
        'Wrap twinkling lights & snowflakes on the pup!',
        'Add candy cane & gingerbread charms!',
        'Dress up the cutest holiday puppy!',
        'Oh no—puppy got the zoomies and shook! Catch the ornaments!',
      ],
      emojis: ['🐶', '💡', '🍬', '🎀', '💨'],
      bg: ['#15803d', '#064e3b'],
    },
    {
      titles: ['Kitty’s Crown', 'Sparkle Kitty', 'Catnip Canes', 'Fancy Holiday Cat!', 'Kitty Pounce Shake!'],
      stories: [
        'Put a shiny star and bow on the kitty!',
        'Add glowing lights and snowflakes!',
        'Hang cute charms & gingerbread on the kitty!',
        'Complete the fancy holiday cat!',
        'Kitty did a big shake! Catch the falling ornaments!',
      ],
      emojis: ['🐱', '✨', '🍪', '🔔', '💨'],
      bg: ['#be185d', '#312e81'],
    },
    {
      titles: ['Bunny’s Ear Bow', 'Snowy Bunny', 'Bunny Candy', 'Fluffy Holiday Bunny!', 'Bunny Hop Shake!'],
      stories: [
        'Put a star and bow on the fluffy bunny!',
        'Add glowing lights and winter snowflakes!',
        'Decorate with treats and shiny baubles!',
        'Finish the fluffy holiday bunny!',
        'Bunny hopped and shook everything loose! Catch them!',
      ],
      emojis: ['🐰', '❄️', '🍬', '⭐', '💨'],
      bg: ['#0284c7', '#1e293b'],
    },
    {
      titles: ['Rudolph’s Star', 'Glowing Antlers', 'North Pole Treats', 'Super Reindeer!', 'Reindeer Takeoff Shake!'],
      stories: [
        'Give Rudolph a golden star & jingle bell!',
        'Light up Rudolph with bright holiday bulbs!',
        'Add candy canes and shiny charms!',
        'Get Rudolph ready for Christmas Eve!',
        'Rudolph shook before takeoff! Catch every falling ornament!',
      ],
      emojis: ['🦌', '💡', '🔔', '✨', '💨'],
      bg: ['#991b1b', '#14532d'],
    },
  ],
  'pet_shake'
);

export const DECORATE_LEVELS: DecorateLevel[] = [
  ...WORLD1_LEVELS,
  ...WORLD2_LEVELS,
  ...WORLD3_LEVELS,
  ...WORLD4_LEVELS,
];

export function getDecorateLevel(id: number): DecorateLevel {
  return DECORATE_LEVELS.find((l) => l.id === id) ?? DECORATE_LEVELS[0];
}

export function getDecorateWorldLevels(worldId: number): DecorateLevel[] {
  return DECORATE_LEVELS.filter((l) => l.worldId === worldId);
}

export function getDecorateWorldStars(
  worldId: number,
  progress: Record<number, DecorateLevelProgress>
): number {
  return getDecorateWorldLevels(worldId).reduce(
    (sum, lvl) => sum + (progress[lvl.id]?.stars ?? 0),
    0
  );
}

export function getTotalDecorateStars(progress: Record<number, DecorateLevelProgress>): number {
  return Object.values(progress).reduce((sum, p) => sum + (p?.stars ?? 0), 0);
}

export type LivingRoomTheme = 'fireplace' | 'parlor' | 'cabin' | 'outdoor';

export function getDecorateRoom(levelId: number): LivingRoomTheme {
  const lvl = getDecorateLevel(levelId);
  if (lvl.worldId === 2) return 'outdoor';
  const chapter = Math.floor((lvl.levelNumber - 1) / 5);
  if (chapter === 0 || chapter === 3) return 'fireplace';
  if (chapter === 1) return 'parlor';
  return 'cabin';
}

export function calculateDecorateStars(misses: number): number {
  if (misses === 0) return 3;
  if (misses <= 2) return 2;
  return 1;
}

export function loadDecorateProgress(): Record<number, DecorateLevelProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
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
