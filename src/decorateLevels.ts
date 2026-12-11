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
  | 'santa_ornament';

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
    { id: 'h1a', shape: 'light_gold', label: 'Roof Light', x: 30, y: 34 },
    { id: 'h1b', shape: 'light_red', label: 'Roof Light', x: 50, y: 22 },
    { id: 'h1c', shape: 'light_blue', label: 'Roof Light', x: 70, y: 34 },
    { id: 'h1d', shape: 'light_gold', label: 'Porch Light', x: 50, y: 46 },
  ],
  [
    { id: 'h2a', shape: 'star', label: 'Roof Star', x: 50, y: 10 },
    { id: 'h2b', shape: 'bow', label: 'Door Bow', x: 50, y: 64 },
    { id: 'h2c', shape: 'snowflake', label: 'Window Flake', x: 27, y: 58 },
    { id: 'h2d', shape: 'snowflake', label: 'Window Flake', x: 73, y: 58 },
  ],
  [
    { id: 'h3a', shape: 'candy_cane', label: 'Porch Cane', x: 36, y: 76 },
    { id: 'h3b', shape: 'candy_cane', label: 'Porch Cane', x: 64, y: 76 },
    { id: 'h3c', shape: 'bell', label: 'Door Bell', x: 40, y: 56 },
    { id: 'h3d', shape: 'bell', label: 'Door Bell', x: 60, y: 56 },
  ],
  [
    { id: 'h4a', shape: 'ball_red', label: 'Garland Ball', x: 22, y: 44 },
    { id: 'h4b', shape: 'ball_gold', label: 'Garland Ball', x: 78, y: 44 },
    { id: 'h4c', shape: 'gingerbread', label: 'Porch Cookie', x: 24, y: 76 },
    { id: 'h4d', shape: 'gingerbread', label: 'Porch Cookie', x: 76, y: 76 },
  ],
];

const ROOM_PHASE_SLOTS: TreeSlot[][] = [
  [
    { id: 'r1a', shape: 'light_red', label: 'Red Light', x: 24, y: 26 },
    { id: 'r1b', shape: 'light_gold', label: 'Gold Light', x: 50, y: 22 },
    { id: 'r1c', shape: 'light_blue', label: 'Blue Light', x: 76, y: 26 },
    { id: 'r1d', shape: 'star', label: 'Center Star', x: 50, y: 38 },
  ],
  [
    { id: 'r2a', shape: 'bow', label: 'Holiday Bow', x: 34, y: 48 },
    { id: 'r2b', shape: 'bow', label: 'Holiday Bow', x: 66, y: 48 },
    { id: 'r2c', shape: 'bell', label: 'Jingle Bell', x: 26, y: 66 },
    { id: 'r2d', shape: 'bell', label: 'Jingle Bell', x: 74, y: 66 },
  ],
  [
    { id: 'r3a', shape: 'candy_cane', label: 'Candy Cane', x: 36, y: 64 },
    { id: 'r3b', shape: 'gingerbread', label: 'Gingerbread', x: 50, y: 54 },
    { id: 'r3c', shape: 'candy_cane', label: 'Candy Cane', x: 64, y: 64 },
    { id: 'r3d', shape: 'snowflake', label: 'Snowflake', x: 50, y: 34 },
  ],
  [
    { id: 'r4a', shape: 'ball_red', label: 'Red Ball', x: 30, y: 34 },
    { id: 'r4b', shape: 'ball_gold', label: 'Gold Ball', x: 70, y: 34 },
    { id: 'r4c', shape: 'ball_blue', label: 'Blue Ball', x: 42, y: 74 },
    { id: 'r4d', shape: 'ball_red', label: 'Red Ball', x: 58, y: 74 },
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
  phaseSlots: TreeSlot[][],
  chapterThemes: Array<{ titles: [string, string, string, string, string]; stories: [string, string, string, string, string]; emojis: [string, string, string, string, string]; bg: [string, string] }>,
  bossKind: DecorateBossKind
): DecorateLevel[] {
  const out: DecorateLevel[] = [];
  for (let i = 0; i < 20; i++) {
    const levelNumber = i + 1;
    const chapter = Math.floor(i / 5); // 0..3
    const step = i % 5; // 0..3 decorate, 4 boss
    const isBoss = step === 4;
    const theme = chapterThemes[chapter];
    const stageKind = stageKinds[chapter % stageKinds.length];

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
      slots: isBoss ? [] : tweakSlotsForChapter(phaseSlots[step], chapter, levelId <= 4),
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
      titles: ['String the Lights', 'Simple Ornaments', 'Canes & Star', 'Bows & Bells', 'Santa Bumped the Tree!'],
      stories: [
        'Put each glowing light in its spot!',
        'Hang the round ornaments on the tree!',
        'Add candy canes and crown the tree!',
        'Add bows, bells & gingerbread!',
        'Santa walked past carrying gifts! Catch the falling ornaments!',
      ],
      emojis: ['💡', '🔴', '⭐', '🎀', '🎅'],
      bg: ['#1e3a8a', '#0f172a'],
    },
    {
      titles: ['Cat Wrecked It!', 'Parlor Ornaments', 'Snowy Canes', 'Parlor Bells', 'Santa Tripped Again!'],
      stories: [
        'Meow! The cat jumped in! Re-string the lights!',
        'Hang bright balls in the snowy parlor!',
        'Add candy canes and the top star!',
        'Finish the parlor tree with bows & cookies!',
        'Watch out! Santa is carrying giant presents past the tree!',
      ],
      emojis: ['🐱', '🟡', '🍬', '🔔', '🎅'],
      bg: ['#0f766e', '#1e293b'],
    },
    {
      titles: ['Dog Knocked It Over!', 'Cracked Ornaments', 'Cabin Candy Canes', 'Gingerbread Galore', 'Grinch & Santa Rush!'],
      stories: [
        'Woof! Wagging tail! Put the cabin lights back!',
        'Hang the ornaments—even the cracked ones!',
        'Crown the cabin tree with a shining star!',
        'Add snowflakes, bells & gingerbread!',
        'Santa bumped the cabin tree! Catch every falling piece!',
      ],
      emojis: ['🐶', '💔', '🎄', '🍪', '🎅'],
      bg: ['#7c2d12', '#451a03'],
    },
    {
      titles: ['Grand Finale Lights', 'Shiny Baubles', 'Golden Star & Canes', 'Grand Christmas Tree!', 'Final Santa Parade!'],
      stories: [
        'One last grand tree! String the brightest lights!',
        'Fill every branch with colorful baubles!',
        'Add the golden star and candy canes!',
        'Complete the Grand Christmas Tree!',
        'One final walk past from Santa! Catch all the ornaments!',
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
      titles: ['Roofline Lights', 'Wreaths & Stars', 'Porch Candy Canes', 'Garland & Cookies', 'Reindeer Roof Landing!'],
      stories: [
        'String glowing holiday lights along the roof!',
        'Hang the roof star, bows & window snowflakes!',
        'Line the front porch with candy canes & bells!',
        'Add festive garland balls and porch cookies!',
        'Santa & his reindeer landed on the roof! Catch the falling lights!',
      ],
      emojis: ['💡', '🎀', '🍬', '🔔', '🦌'],
      bg: ['#0369a1', '#0f172a'],
    },
    {
      titles: ['Icicle Glow', 'Window Frost', 'Doorway Bells', 'Snowman Porch', 'Clumsy Reindeer Climb!'],
      stories: [
        'Blizzard blew the roof lights off! Re-hang them!',
        'Add frosty snowflakes and a big red bow!',
        'Put bells and candy canes by the door!',
        'Finish the winter house exterior!',
        'Rudolph & Santa are climbing on the roof! Catch the ornaments!',
      ],
      emojis: ['❄️', '⭐', '🔔', '🍪', '🦌'],
      bg: ['#1d4ed8', '#1e293b'],
    },
    {
      titles: ['Chimney Lights', 'Cracked Roof Balls', 'Front Steps', 'Holiday Mansion', 'Sleigh Rooftop Bump!'],
      stories: [
        'Light up the chimney and eaves!',
        'Even cracked ornaments look cool on the eaves!',
        'Decorate the front steps with canes & bells!',
        'Dress up the whole Holiday Mansion!',
        'Santa’s sleigh bumped the roof! Catch everything falling!',
      ],
      emojis: ['🏠', '💔', '🍬', '🎀', '🎅'],
      bg: ['#0f766e', '#1e293b'],
    },
    {
      titles: ['North Pole Lights', 'Starry Roof', 'Jingle Porch', 'Brightest House!', 'Grand Sleigh Takeoff!'],
      stories: [
        'String lights so Santa spots the house from space!',
        'Add the brightest roof star & bows!',
        'Hang jingle bells on the porch!',
        'Finish the brightest holiday house on the block!',
        'Santa & reindeer are taking off! Catch the shaken lights!',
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
  ROOM_PHASE_SLOTS,
  [
    {
      titles: ['Kitchen String Lights', 'Cabinet Bows', 'Cookie Counter', 'Sweet Kitchen!', 'Cookie Jar Raid!'],
      stories: [
        'Hang twinkling lights across the kitchen!',
        'Add red bows & bells to the cabinets!',
        'Decorate with gingerbread & candy canes!',
        'Finish the festive holiday kitchen!',
        'Santa reached for cookies and knocked the kitchen decor loose! Catch it!',
      ],
      emojis: ['🍳', '🎀', '🍪', '✨', '🎅'],
      bg: ['#b45309', '#451a03'],
    },
    {
      titles: ['Living Room Lights', 'Sofa Bows & Bells', 'Cozy Snowflakes', 'Festive Living Room!', 'Overflowing Gift Sack!'],
      stories: [
        'String warm lights around the living room!',
        'Hang bows and bells over the cozy parlor!',
        'Add snowflakes and gingerbread treats!',
        'Complete the cozy living room!',
        'Santa’s giant gift sack brushed the decor loose! Catch it!',
      ],
      emojis: ['🛋️', '🔔', '❄️', '🍪', '🎅'],
      bg: ['#991b1b', '#1e293b'],
    },
    {
      titles: ['Staircase Lights', 'Railing Bows', 'Banister Canes', 'Grand Staircase!', 'Banister Slip!'],
      stories: [
        'Wrap glowing lights up the staircase!',
        'Tie bright bows and bells on the railing!',
        'Hang candy canes along the banister!',
        'Finish decorating the grand staircase!',
        'Santa slipped on the stairs and sent ornaments flying! Catch them!',
      ],
      emojis: ['🪜', '🎀', '🍬', '🔔', '🎅'],
      bg: ['#0f766e', '#0f172a'],
    },
    {
      titles: ['Mantle Lights', 'Stocking Bows', 'Hearth Cookies', 'Cozy Mantlepiece!', 'Chimney Sneeze!'],
      stories: [
        'Drape lights over the fireplace mantle!',
        'Add bows and bells above the stockings!',
        'Set gingerbread & canes on the hearth!',
        'Finish the cozy fireplace mantle!',
        'Santa sneezed down the chimney, blowing decor off the mantle! Catch it!',
      ],
      emojis: ['🔥', '🧦', '🍪', '⭐', '🎅'],
      bg: ['#7c2d12', '#1c1917'],
    },
  ],
  'santa_walk'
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
