export type OrderCategory =
  | 'fruit'
  | 'veggie'
  | 'pizza'
  | 'pasta'
  | 'cheese'
  | 'domino'
  | 'clothing'
  | 'breakfast'
  | 'bakery'
  | 'fastfood';

export interface OrderItemDef {
  id: string;
  label: string;
  category: OrderCategory;
  /** Optional domino pips [top, bottom] */
  pips?: [number, number];
  /** Optional accent color for clothing/items */
  accent?: string;
}

export interface OrderLevel {
  id: number;
  levelNumber: number;
  title: string;
  categoryLabel: string;
  bgGradient: [string, string];
  sequence: string[];
  decoys: string[];
  /** Milliseconds to memorize the sequence */
  memorizeMs: number;
}

export interface OrderLevelProgress {
  stars: number;
  bestMisses: number | null;
}

const STORAGE_KEY = 'bronleyGames_orderProgress_v1';

export const ORDER_ITEMS: Record<string, OrderItemDef> = {
  // Fruit
  apple: { id: 'apple', label: 'Apple', category: 'fruit' },
  banana: { id: 'banana', label: 'Banana', category: 'fruit' },
  strawberry: { id: 'strawberry', label: 'Strawberry', category: 'fruit' },
  grapes: { id: 'grapes', label: 'Grapes', category: 'fruit' },
  orange: { id: 'orange', label: 'Orange', category: 'fruit' },
  lemon: { id: 'lemon', label: 'Lemon', category: 'fruit' },
  pineapple: { id: 'pineapple', label: 'Pineapple', category: 'fruit' },
  watermelon: { id: 'watermelon', label: 'Watermelon', category: 'fruit' },
  blueberry: { id: 'blueberry', label: 'Blueberry', category: 'fruit' },
  cherry: { id: 'cherry', label: 'Cherry', category: 'fruit' },
  mango: { id: 'mango', label: 'Mango', category: 'fruit' },
  kiwi: { id: 'kiwi', label: 'Kiwi', category: 'fruit' },

  // Vegetables
  carrot: { id: 'carrot', label: 'Carrot', category: 'veggie' },
  broccoli: { id: 'broccoli', label: 'Broccoli', category: 'veggie' },
  corn: { id: 'corn', label: 'Corn', category: 'veggie' },
  tomato: { id: 'tomato', label: 'Tomato', category: 'veggie' },
  peapod: { id: 'peapod', label: 'Pea Pod', category: 'veggie' },
  lettuce: { id: 'lettuce', label: 'Lettuce', category: 'veggie' },
  cucumber: { id: 'cucumber', label: 'Cucumber', category: 'veggie' },
  pepper: { id: 'pepper', label: 'Bell Pepper', category: 'veggie' },
  radish: { id: 'radish', label: 'Radish', category: 'veggie' },
  potato: { id: 'potato', label: 'Potato', category: 'veggie' },
  onion: { id: 'onion', label: 'Onion', category: 'veggie' },
  eggplant: { id: 'eggplant', label: 'Eggplant', category: 'veggie' },

  // Pizza
  pizza_cheese: { id: 'pizza_cheese', label: 'Cheese Slice', category: 'pizza' },
  pizza_pepperoni: { id: 'pizza_pepperoni', label: 'Pepperoni', category: 'pizza' },
  pizza_mushroom: { id: 'pizza_mushroom', label: 'Mushroom', category: 'pizza' },
  pizza_olive: { id: 'pizza_olive', label: 'Olive Slice', category: 'pizza' },
  pizza_veggie: { id: 'pizza_veggie', label: 'Veggie Slice', category: 'pizza' },

  // Pasta & Italian
  macaroni: { id: 'macaroni', label: 'Macaroni', category: 'pasta' },
  spaghetti: { id: 'spaghetti', label: 'Spaghetti', category: 'pasta' },
  ravioli: { id: 'ravioli', label: 'Ravioli', category: 'pasta' },
  bowtie: { id: 'bowtie', label: 'Bowtie Pasta', category: 'pasta' },
  meatball: { id: 'meatball', label: 'Meatball', category: 'pasta' },
  garlic_bread: { id: 'garlic_bread', label: 'Garlic Bread', category: 'pasta' },

  // Cheese & Dairy
  cheddar: { id: 'cheddar', label: 'Cheddar', category: 'cheese' },
  swiss: { id: 'swiss', label: 'Swiss Cheese', category: 'cheese' },
  brie: { id: 'brie', label: 'Brie Wheel', category: 'cheese' },
  mozzarella: { id: 'mozzarella', label: 'Mozzarella', category: 'cheese' },
  butter: { id: 'butter', label: 'Butter Pat', category: 'cheese' },
  cracker: { id: 'cracker', label: 'Cracker', category: 'cheese' },
  blue_cheese: { id: 'blue_cheese', label: 'Blue Cheese', category: 'cheese' },

  // Dominos
  dom_1_2: { id: 'dom_1_2', label: '1 - 2', category: 'domino', pips: [1, 2] },
  dom_3_4: { id: 'dom_3_4', label: '3 - 4', category: 'domino', pips: [3, 4] },
  dom_5_6: { id: 'dom_5_6', label: '5 - 6', category: 'domino', pips: [5, 6] },
  dom_2_5: { id: 'dom_2_5', label: '2 - 5', category: 'domino', pips: [2, 5] },
  dom_1_6: { id: 'dom_1_6', label: '1 - 6', category: 'domino', pips: [1, 6] },
  dom_1_1: { id: 'dom_1_1', label: '1 - 1', category: 'domino', pips: [1, 1] },
  dom_2_2: { id: 'dom_2_2', label: '2 - 2', category: 'domino', pips: [2, 2] },
  dom_3_3: { id: 'dom_3_3', label: '3 - 3', category: 'domino', pips: [3, 3] },
  dom_4_4: { id: 'dom_4_4', label: '4 - 4', category: 'domino', pips: [4, 4] },
  dom_5_5: { id: 'dom_5_5', label: '5 - 5', category: 'domino', pips: [5, 5] },
  dom_6_6: { id: 'dom_6_6', label: '6 - 6', category: 'domino', pips: [6, 6] },
  dom_0_0: { id: 'dom_0_0', label: '0 - 0', category: 'domino', pips: [0, 0] },
  dom_1_4: { id: 'dom_1_4', label: '1 - 4', category: 'domino', pips: [1, 4] },
  dom_2_6: { id: 'dom_2_6', label: '2 - 6', category: 'domino', pips: [2, 6] },
  dom_3_5: { id: 'dom_3_5', label: '3 - 5', category: 'domino', pips: [3, 5] },
  dom_0_5: { id: 'dom_0_5', label: '0 - 5', category: 'domino', pips: [0, 5] },
  dom_4_6: { id: 'dom_4_6', label: '4 - 6', category: 'domino', pips: [4, 6] },
  dom_1_3: { id: 'dom_1_3', label: '1 - 3', category: 'domino', pips: [1, 3] },

  // Clothing
  tshirt: { id: 'tshirt', label: 'T-Shirt', category: 'clothing' },
  jeans: { id: 'jeans', label: 'Jeans', category: 'clothing' },
  socks: { id: 'socks', label: 'Socks', category: 'clothing' },
  sneakers: { id: 'sneakers', label: 'Sneakers', category: 'clothing' },
  cap: { id: 'cap', label: 'Cap', category: 'clothing' },
  jacket: { id: 'jacket', label: 'Jacket', category: 'clothing' },
  beanie: { id: 'beanie', label: 'Beanie', category: 'clothing' },
  scarf: { id: 'scarf', label: 'Scarf', category: 'clothing' },
  mittens: { id: 'mittens', label: 'Mittens', category: 'clothing' },
  boots: { id: 'boots', label: 'Boots', category: 'clothing' },
  sweater: { id: 'sweater', label: 'Sweater', category: 'clothing' },
  sunglasses: { id: 'sunglasses', label: 'Sunglasses', category: 'clothing' },
  sunhat: { id: 'sunhat', label: 'Sun Hat', category: 'clothing' },
  flipflops: { id: 'flipflops', label: 'Flip-Flops', category: 'clothing' },
  shorts: { id: 'shorts', label: 'Shorts', category: 'clothing' },
  swimsuit: { id: 'swimsuit', label: 'Swimsuit', category: 'clothing' },

  // Breakfast
  pancake: { id: 'pancake', label: 'Pancakes', category: 'breakfast' },
  egg: { id: 'egg', label: 'Fried Egg', category: 'breakfast' },
  bacon: { id: 'bacon', label: 'Bacon', category: 'breakfast' },
  toast: { id: 'toast', label: 'Toast', category: 'breakfast' },
  waffle: { id: 'waffle', label: 'Waffle', category: 'breakfast' },
  juice: { id: 'juice', label: 'Orange Juice', category: 'breakfast' },

  // Bakery
  cupcake: { id: 'cupcake', label: 'Cupcake', category: 'bakery' },
  donut: { id: 'donut', label: 'Donut', category: 'bakery' },
  cookie: { id: 'cookie', label: 'Cookie', category: 'bakery' },
  croissant: { id: 'croissant', label: 'Croissant', category: 'bakery' },
  pie: { id: 'pie', label: 'Pie Slice', category: 'bakery' },
  muffin: { id: 'muffin', label: 'Muffin', category: 'bakery' },
  pretzel: { id: 'pretzel', label: 'Pretzel', category: 'bakery' },

  // Fast food / Diner
  burger: { id: 'burger', label: 'Burger', category: 'fastfood' },
  fries: { id: 'fries', label: 'Fries', category: 'fastfood' },
  hotdog: { id: 'hotdog', label: 'Hot Dog', category: 'fastfood' },
  soda: { id: 'soda', label: 'Soda Cup', category: 'fastfood' },
  milkshake: { id: 'milkshake', label: 'Milkshake', category: 'fastfood' },
  nugget: { id: 'nugget', label: 'Nuggets', category: 'fastfood' },
  taco: { id: 'taco', label: 'Taco', category: 'fastfood' },
  popcorn: { id: 'popcorn', label: 'Popcorn', category: 'fastfood' },
};

export const ORDER_LEVELS: OrderLevel[] = [
  {
    id: 1,
    levelNumber: 1,
    title: 'Fruit Basket',
    categoryLabel: 'Fresh Fruit',
    bgGradient: ['#ff8a65', '#ffd54f'],
    sequence: ['apple', 'banana', 'strawberry'],
    decoys: ['grapes'],
    memorizeMs: 4200,
  },
  {
    id: 2,
    levelNumber: 2,
    title: 'Veggie Garden',
    categoryLabel: 'Garden Veggies',
    bgGradient: ['#43a047', '#aed581'],
    sequence: ['carrot', 'broccoli', 'corn'],
    decoys: ['tomato', 'peapod'],
    memorizeMs: 4200,
  },
  {
    id: 3,
    levelNumber: 3,
    title: 'Pizza Party',
    categoryLabel: 'Pizza Slices',
    bgGradient: ['#e53935', '#ffb74d'],
    sequence: ['pizza_cheese', 'pizza_pepperoni', 'pizza_mushroom'],
    decoys: ['pizza_olive', 'pizza_veggie'],
    memorizeMs: 4200,
  },
  {
    id: 4,
    levelNumber: 4,
    title: 'Mac & Cheese',
    categoryLabel: 'Cheesy Pasta',
    bgGradient: ['#f59e0b', '#fde047'],
    sequence: ['macaroni', 'cheddar', 'butter'],
    decoys: ['swiss', 'bowtie'],
    memorizeMs: 4200,
  },
  {
    id: 5,
    levelNumber: 5,
    title: 'Domino Dash',
    categoryLabel: 'Dominoes',
    bgGradient: ['#3b82f6', '#60a5fa'],
    sequence: ['dom_1_2', 'dom_3_4', 'dom_5_6'],
    decoys: ['dom_2_5', 'dom_1_6'],
    memorizeMs: 4200,
  },
  {
    id: 6,
    levelNumber: 6,
    title: 'Cozy Closet',
    categoryLabel: 'Everyday Clothes',
    bgGradient: ['#8b5cf6', '#c084fc'],
    sequence: ['tshirt', 'jeans', 'socks', 'sneakers'],
    decoys: ['cap', 'jacket'],
    memorizeMs: 4800,
  },
  {
    id: 7,
    levelNumber: 7,
    title: 'Breakfast Table',
    categoryLabel: 'Morning Meal',
    bgGradient: ['#f97316', '#fcd34d'],
    sequence: ['pancake', 'egg', 'bacon', 'toast'],
    decoys: ['waffle', 'juice'],
    memorizeMs: 4800,
  },
  {
    id: 8,
    levelNumber: 8,
    title: 'Salad Bowl',
    categoryLabel: 'Crisp Veggies',
    bgGradient: ['#16a34a', '#86efac'],
    sequence: ['lettuce', 'tomato', 'cucumber', 'carrot'],
    decoys: ['pepper', 'radish'],
    memorizeMs: 4800,
  },
  {
    id: 9,
    levelNumber: 9,
    title: 'Berry & Melon',
    categoryLabel: 'Sweet Fruit',
    bgGradient: ['#ec4899', '#fb7185'],
    sequence: ['strawberry', 'blueberry', 'cherry', 'watermelon'],
    decoys: ['grapes', 'apple'],
    memorizeMs: 4600,
  },
  {
    id: 10,
    levelNumber: 10,
    title: 'Pasta Night',
    categoryLabel: 'Italian Kitchen',
    bgGradient: ['#dc2626', '#fb923c'],
    sequence: ['macaroni', 'spaghetti', 'ravioli', 'meatball'],
    decoys: ['garlic_bread', 'bowtie'],
    memorizeMs: 4600,
  },
  {
    id: 11,
    levelNumber: 11,
    title: 'Cheese Board',
    categoryLabel: 'Cheese & Crackers',
    bgGradient: ['#eab308', '#fef08a'],
    sequence: ['cheddar', 'swiss', 'brie', 'mozzarella'],
    decoys: ['cracker', 'blue_cheese', 'butter'],
    memorizeMs: 4600,
  },
  {
    id: 12,
    levelNumber: 12,
    title: 'Winter Gear',
    categoryLabel: 'Cold Weather Wear',
    bgGradient: ['#0284c7', '#7dd3fc'],
    sequence: ['beanie', 'scarf', 'mittens', 'boots'],
    decoys: ['jacket', 'sweater', 'socks'],
    memorizeMs: 4600,
  },
  {
    id: 13,
    levelNumber: 13,
    title: 'Double Dominoes',
    categoryLabel: 'Matching Pips',
    bgGradient: ['#4f46e5', '#818cf8'],
    sequence: ['dom_1_1', 'dom_2_2', 'dom_3_3', 'dom_4_4'],
    decoys: ['dom_5_5', 'dom_6_6', 'dom_0_0'],
    memorizeMs: 4500,
  },
  {
    id: 14,
    levelNumber: 14,
    title: 'Sweet Bakery',
    categoryLabel: 'Baked Treats',
    bgGradient: ['#db2777', '#f9a8d4'],
    sequence: ['cupcake', 'donut', 'cookie', 'croissant', 'pie'],
    decoys: ['muffin', 'pretzel'],
    memorizeMs: 5200,
  },
  {
    id: 15,
    levelNumber: 15,
    title: 'Tropical Fruit',
    categoryLabel: 'Juicy Fruit',
    bgGradient: ['#f59e0b', '#34d399'],
    sequence: ['orange', 'lemon', 'pineapple', 'mango', 'watermelon'],
    decoys: ['kiwi', 'banana'],
    memorizeMs: 5200,
  },
  {
    id: 16,
    levelNumber: 16,
    title: 'Harvest Veggies',
    categoryLabel: 'Farm Veggies',
    bgGradient: ['#15803d', '#a3e635'],
    sequence: ['carrot', 'potato', 'onion', 'radish', 'eggplant'],
    decoys: ['broccoli', 'corn', 'pepper'],
    memorizeMs: 5200,
  },
  {
    id: 17,
    levelNumber: 17,
    title: 'Diner Combo',
    categoryLabel: 'Burger Joint',
    bgGradient: ['#ef4444', '#facc15'],
    sequence: ['burger', 'fries', 'hotdog', 'soda', 'milkshake'],
    decoys: ['nugget', 'taco', 'popcorn'],
    memorizeMs: 5000,
  },
  {
    id: 18,
    levelNumber: 18,
    title: 'Beach Outfit',
    categoryLabel: 'Sunny Clothes',
    bgGradient: ['#06b6d4', '#fde047'],
    sequence: ['sunhat', 'sunglasses', 'swimsuit', 'flipflops', 'shorts'],
    decoys: ['cap', 'tshirt', 'sneakers'],
    memorizeMs: 5000,
  },
  {
    id: 19,
    levelNumber: 19,
    title: 'Domino Master',
    categoryLabel: 'Domino Challenge',
    bgGradient: ['#1d4ed8', '#38bdf8'],
    sequence: ['dom_1_4', 'dom_2_6', 'dom_3_5', 'dom_0_5', 'dom_4_6'],
    decoys: ['dom_1_3', 'dom_2_5', 'dom_5_6'],
    memorizeMs: 5000,
  },
  {
    id: 20,
    levelNumber: 20,
    title: 'Italian Feast',
    categoryLabel: 'Pizza & Pasta',
    bgGradient: ['#b91c1c', '#f59e0b'],
    sequence: ['pizza_cheese', 'pizza_pepperoni', 'macaroni', 'spaghetti', 'garlic_bread', 'meatball'],
    decoys: ['pizza_mushroom', 'ravioli', 'cheddar'],
    memorizeMs: 5600,
  },
];

export function getOrderLevel(id: number): OrderLevel {
  return ORDER_LEVELS.find((l) => l.id === id) ?? ORDER_LEVELS[0];
}

export function calculateOrderStars(misses: number): number {
  if (misses === 0) return 3;
  if (misses <= 2) return 2;
  return 1;
}

export function loadOrderProgress(): Record<number, OrderLevelProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, OrderLevelProgress>;
  } catch {
    return {};
  }
}

export function saveOrderLevelResult(
  levelId: number,
  stars: number,
  misses: number
): { progress: Record<number, OrderLevelProgress>; isNewBest: boolean } {
  const progress = loadOrderProgress();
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
