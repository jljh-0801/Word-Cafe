import { CafeCatalogItem, CafeThemeId, KitchenUpgrade, PlacedCafeItem } from '../types/game';

export interface ThemePalette {
  id: CafeThemeId;
  name: string;
  tagline: string;
  wallTop: string;
  wallBottom: string;
  wainscot: string;
  floorLight: string;
  floorDark: string;
  windowFrame: string;
  windowGlow: string;
  trim: string;
}

export const CAFE_THEMES: Record<CafeThemeId, ThemePalette> = {
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist Café',
    tagline: 'Sunlit oat plaster, pale oak planks, and tranquil clean lines.',
    wallTop: '#FAF6EE',
    wallBottom: '#F1E8D9',
    wainscot: '#E4D6C1',
    floorLight: '#DEC8AB',
    floorDark: '#D2B998',
    windowFrame: '#8E7158',
    windowGlow: '#FFFDF7',
    trim: '#B89B7D',
  },
  garden: {
    id: 'garden',
    name: 'Garden Café',
    tagline: 'Botanical sage walls, sunlit conservatory glass, and warm terracotta.',
    wallTop: '#EEF4EC',
    wallBottom: '#DCE7DA',
    wainscot: '#B9CBB6',
    floorLight: '#D8C2A4',
    floorDark: '#C9B08E',
    windowFrame: '#5C775E',
    windowGlow: '#F3FAEF',
    trim: '#6E8B74',
  },
  vintage: {
    id: 'vintage',
    name: 'Vintage Café',
    tagline: 'Warm sepia panelling, antique brass accents, and heritage tilework.',
    wallTop: '#F3E8D7',
    wallBottom: '#E3D0B5',
    wainscot: '#9B7555',
    floorLight: '#B68A65',
    floorDark: '#9D714D',
    windowFrame: '#5C3F2B',
    windowGlow: '#FFF3DF',
    trim: '#7D573B',
  },
  book: {
    id: 'book',
    name: 'Book Café',
    tagline: 'Scholarly walnut wainscoting, parchment walls, and warm reading lamps.',
    wallTop: '#F6EFE3',
    wallBottom: '#E8DAC6',
    wainscot: '#7C5A40',
    floorLight: '#C5A27C',
    floorDark: '#B38D66',
    windowFrame: '#4E3626',
    windowGlow: '#FFF7E8',
    trim: '#694932',
  },
  pastel: {
    id: 'pastel',
    name: 'Pastel Café',
    tagline: 'Blush latte walls, soft pistachio trim, and creamy terrazzo warmth.',
    wallTop: '#FBF1EC',
    wallBottom: '#F3E1DA',
    wainscot: '#D6DFD2',
    floorLight: '#E8D9CD',
    floorDark: '#DECBC0',
    windowFrame: '#9A7D73',
    windowGlow: '#FFF9F6',
    trim: '#C79F92',
  },
};

export const CAFE_CATALOG: CafeCatalogItem[] = [
  // THEMES
  {
    id: 'theme_minimalist',
    name: 'Minimalist Café',
    category: 'theme',
    subcategory: 'theme',
    price: 0,
    requiredLevel: 1,
    description: 'Included starter theme with warm oat walls and light oak floorboards.',
    themeId: 'minimalist',
  },
  {
    id: 'theme_garden',
    name: 'Garden Café',
    category: 'theme',
    subcategory: 'theme',
    price: 180,
    requiredLevel: 1,
    description: 'Breezy sage conservatory walls filled with serene botanical warmth.',
    themeId: 'garden',
  },
  {
    id: 'theme_pastel',
    name: 'Pastel Café',
    category: 'theme',
    subcategory: 'theme',
    price: 240,
    requiredLevel: 2,
    description: 'Soft rose-cream walls paired with pistachio wainscoting.',
    themeId: 'pastel',
  },
  {
    id: 'theme_vintage',
    name: 'Vintage Café',
    category: 'theme',
    subcategory: 'theme',
    price: 320,
    requiredLevel: 3,
    description: 'Heritage walnut panelling and warm amber twilight mood.',
    themeId: 'vintage',
  },
  {
    id: 'theme_book',
    name: 'Book Café',
    category: 'theme',
    subcategory: 'theme',
    price: 420,
    requiredLevel: 4,
    description: 'Exclusive Master Barista study salon in rich parchment and walnut.',
    themeId: 'book',
  },

  // FURNITURE: Counters, Tables, Chairs, Sofas, Shelves
  {
    id: 'counter_oak',
    name: 'Artisan Espresso Counter',
    category: 'furniture',
    subcategory: 'counter',
    price: 0,
    requiredLevel: 1,
    description: 'Your trusty oak espresso counter with brass pour-over kettle.',
    defaultX: 28,
    defaultY: 64,
    layer: 'furniture',
  },
  {
    id: 'counter_sage_bar',
    name: 'Sage Heritage Coffee Bar',
    category: 'furniture',
    subcategory: 'counter',
    price: 260,
    requiredLevel: 2,
    description: 'Fluted sage-green bar with dual-group espresso machine and pastry dome.',
    defaultX: 28,
    defaultY: 64,
    layer: 'furniture',
  },
  {
    id: 'table_bistro',
    name: 'Round Oak Bistro Table',
    category: 'furniture',
    subcategory: 'table',
    price: 0,
    requiredLevel: 1,
    description: 'Cozy two-person café table for quiet essay drafting.',
    defaultX: 66,
    defaultY: 74,
    layer: 'furniture',
  },
  {
    id: 'table_study_long',
    name: 'Scholar Walnut Table',
    category: 'furniture',
    subcategory: 'table',
    price: 160,
    requiredLevel: 2,
    description: 'Spacious wooden table suited for MUET study groups and notebooks.',
    defaultX: 74,
    defaultY: 76,
    layer: 'furniture',
  },
  {
    id: 'chair_bentwood',
    name: 'Bentwood Café Chair',
    category: 'furniture',
    subcategory: 'chair',
    price: 70,
    requiredLevel: 1,
    description: 'Lightweight curved timber chair with woven cane seat.',
    defaultX: 55,
    defaultY: 76,
    layer: 'furniture',
  },
  {
    id: 'chair_sage_armchair',
    name: 'Sage Bouclé Armchair',
    category: 'furniture',
    subcategory: 'chair',
    price: 145,
    requiredLevel: 2,
    description: 'Plush reading chair upholstered in soft sage cotton.',
    defaultX: 83,
    defaultY: 71,
    layer: 'furniture',
  },
  {
    id: 'sofa_linen',
    name: 'Cream Linen Lounge Sofa',
    category: 'furniture',
    subcategory: 'sofa',
    price: 220,
    requiredLevel: 2,
    description: 'Inviting cushioned sofa with caramel throw pillows.',
    defaultX: 78,
    defaultY: 63,
    layer: 'furniture',
  },
  {
    id: 'sofa_velvet',
    name: 'Sage Chesterfield Sofa',
    category: 'furniture',
    subcategory: 'sofa',
    price: 360,
    requiredLevel: 3,
    description: 'Café Specialist exclusive tufted sofa for literary regulars.',
    defaultX: 76,
    defaultY: 64,
    layer: 'furniture',
  },
  {
    id: 'shelf_mug',
    name: 'Ceramic Mug Wall Shelf',
    category: 'furniture',
    subcategory: 'shelf',
    price: 95,
    requiredLevel: 1,
    description: 'Floating pine shelf displaying hand-thrown latte mugs and tea tins.',
    defaultX: 30,
    defaultY: 31,
    layer: 'wall',
  },
  {
    id: 'shelf_bookcase',
    name: 'Tall Walnut Bookcase',
    category: 'furniture',
    subcategory: 'shelf',
    price: 280,
    requiredLevel: 3,
    description: 'Curated shelves packed with dictionaries, novels, and coffee beans.',
    defaultX: 86,
    defaultY: 51,
    layer: 'furniture',
  },

  // DECORATIONS: Plants, Flowers, Wall decorations, Lamps, Paintings, Rugs
  {
    id: 'plant_monstera',
    name: 'Potted Monstera',
    category: 'decoration',
    subcategory: 'plant',
    price: 85,
    requiredLevel: 1,
    description: 'Lush indoor botanical plant in a warm terracotta pot.',
    defaultX: 11,
    defaultY: 69,
    layer: 'decor',
  },
  {
    id: 'plant_hanging',
    name: 'Hanging Pothos Basket',
    category: 'decoration',
    subcategory: 'plant',
    price: 110,
    requiredLevel: 1,
    description: 'Trailing sage vines suspended softly by the café window.',
    defaultX: 16,
    defaultY: 22,
    layer: 'wall',
  },
  {
    id: 'flower_vase',
    name: 'Sunlit Daisy Pitcher',
    category: 'decoration',
    subcategory: 'flower',
    price: 75,
    requiredLevel: 1,
    description: 'Fresh chamomile and baby’s breath arranged in a cream ceramic jug.',
    defaultX: 66,
    defaultY: 63,
    layer: 'decor',
  },
  {
    id: 'wall_chalkboard',
    name: 'Word of the Day Chalkboard',
    category: 'decoration',
    subcategory: 'wall',
    price: 120,
    requiredLevel: 1,
    description: 'Hand-lettered menu chalkboard highlighting daily vocabulary.',
    defaultX: 48,
    defaultY: 30,
    layer: 'wall',
  },
  {
    id: 'wall_garland',
    name: 'Warm Bistro String Lights',
    category: 'decoration',
    subcategory: 'wall',
    price: 150,
    requiredLevel: 2,
    description: 'Gentle amber bulbs draped across the upper café wall.',
    defaultX: 65,
    defaultY: 18,
    layer: 'wall',
  },
  {
    id: 'lamp_pendant',
    name: 'Pleated Cream Pendant Lamp',
    category: 'decoration',
    subcategory: 'lamp',
    price: 130,
    requiredLevel: 2,
    description: 'Soft linen pendant lamp casting a warm study pool below.',
    defaultX: 30,
    defaultY: 16,
    layer: 'wall',
  },
  {
    id: 'lamp_brass_floor',
    name: 'Antique Brass Reading Lamp',
    category: 'decoration',
    subcategory: 'lamp',
    price: 250,
    requiredLevel: 3,
    description: 'Warm arched reading lamp prized by late-evening scholars.',
    defaultX: 91,
    defaultY: 60,
    layer: 'decor',
  },
  {
    id: 'painting_botanical',
    name: 'Framed Botanical Print',
    category: 'decoration',
    subcategory: 'painting',
    price: 115,
    requiredLevel: 1,
    description: 'Pressed sage leaf study in a slim walnut gallery frame.',
    defaultX: 67,
    defaultY: 32,
    layer: 'wall',
  },
  {
    id: 'painting_espresso_art',
    name: 'Master Barista Gallery Triptych',
    category: 'decoration',
    subcategory: 'painting',
    price: 390,
    requiredLevel: 4,
    description: 'Exclusive Level 4 collector’s artwork celebrating coffee heritage.',
    defaultX: 62,
    defaultY: 31,
    layer: 'wall',
  },
  {
    id: 'rug_woven',
    name: 'Woven Oatmeal Kilim Rug',
    category: 'decoration',
    subcategory: 'rug',
    price: 140,
    requiredLevel: 1,
    description: 'Soft geometric woven rug anchoring the central seating corner.',
    defaultX: 70,
    defaultY: 82,
    layer: 'floor',
  },
  {
    id: 'rug_sage_medallion',
    name: 'Sage Heirloom Medallion Rug',
    category: 'decoration',
    subcategory: 'rug',
    price: 290,
    requiredLevel: 3,
    description: 'Plush sage and cream medallion carpet for Café Specialists.',
    defaultX: 68,
    defaultY: 82,
    layer: 'floor',
  },
];

export const CATALOG_MAP: Record<string, CafeCatalogItem> = Object.fromEntries(
  CAFE_CATALOG.map((item) => [item.id, item])
);

export const DEFAULT_OWNED_ITEMS = [
  'theme_minimalist',
  'counter_oak',
  'table_bistro',
];

export const DEFAULT_PLACED_ITEMS: PlacedCafeItem[] = [
  { instanceId: 'starter_counter', itemId: 'counter_oak', x: 26, y: 64 },
  { instanceId: 'starter_table', itemId: 'table_bistro', x: 68, y: 74 },
];

export const KITCHEN_UPGRADES: KitchenUpgrade[] = [
  {
    id: 'upg_speed_grill',
    name: 'Dual-Heat Induction Grill',
    station: 'grill',
    price: 180,
    requiredLevel: 1,
    description: 'Sears beef patties and chicken fillets 30% faster without losing juiciness.',
    effectLabel: '-30% Grill Cook Time',
  },
  {
    id: 'upg_nonstick_press',
    name: 'Timer-Guard Non-Stick Press',
    station: 'press',
    price: 220,
    requiredLevel: 2,
    description: 'Toasts brioche and donuts 25% faster and adds +5s burn protection on hot stations.',
    effectLabel: '-25% Press Time · +5s Burn Buffer',
  },
  {
    id: 'upg_turbo_brewer',
    name: 'Barista Dual-Nozzle Brewer',
    station: 'brewer',
    price: 260,
    requiredLevel: 2,
    description: 'Pours Iced Lemon Tea, Matcha Oat Latte, and Hot Espresso 35% faster.',
    effectLabel: '-35% Drink Pour Time',
  },
  {
    id: 'upg_tip_jar',
    name: 'Artisan Brass Tip Jar',
    station: 'counter',
    price: 320,
    requiredLevel: 3,
    description: 'Delights regulars with polished counter service for +20% Coins on exact orders.',
    effectLabel: '+20% Order Coin Tips',
  },
];

export const UPGRADE_MAP: Record<string, KitchenUpgrade> = Object.fromEntries(
  KITCHEN_UPGRADES.map((u) => [u.id, u])
);

export interface CafeAmbianceBonus {
  uniqueDecorCount: number;
  tipPercent: number; // 0..25
  extraPatienceSec: number; // 0..16
}

export function getCafeAmbianceBonus(
  placedItems: PlacedCafeItem[],
  activeTheme: CafeThemeId
): CafeAmbianceBonus {
  const uniqueIds = new Set(placedItems.map((p) => p.itemId));
  const extraPieces = Math.max(0, uniqueIds.size - 2);
  const themeBonus = activeTheme === 'minimalist' ? 0 : 2;
  const points = Math.min(12, extraPieces + themeBonus);
  const tipPercent = Math.min(25, points * 2 + (points >= 12 ? 1 : 0));
  const extraPatienceSec = Math.min(16, Math.round(points * 1.35));
  return {
    uniqueDecorCount: uniqueIds.size,
    tipPercent,
    extraPatienceSec,
  };
}

