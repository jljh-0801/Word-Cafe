export type NavTab =
  | 'play'
  | 'drills'
  | 'vocabulary'
  | 'cafe'
  | 'shop'
  | 'challenges'
  | 'leaderboard'
  | 'profile';

export type CefrLevel = 'B2' | 'B2+' | 'C1';
export type CefrPreference = 'adaptive' | 'B2' | 'B2+' | 'C1';

export type GameMode = 'serve' | 'meaning' | 'complete' | 'rush';
export type PlayModeSelection =
  | 'kitchen'
  | 'kitchen_rush'
  | 'mixed'
  | 'serve'
  | 'meaning'
  | 'complete'
  | 'spelling'
  | 'listening'
  | 'rush'
  | 'mistakes';

export type DishCategory = 'drink' | 'burger' | 'donut' | 'pastry';

export type IngredientSlot = 'base' | 'core' | 'finish';

export interface KitchenIngredient {
  id: string;
  name: string;
  slot: IngredientSlot;
  color: string;
  accentColor: string;
  description: string;
}

export interface KitchenOrder {
  id: string;
  category: DishCategory;
  dishName: string;
  cefr: CefrLevel;
  customerId: string;
  prompt: string;
  requiredBase: string;
  requiredCore: string;
  requiredFinish: string;
  vocabIds: string[];
  highlightWords: string[];
  explanation: string;
}

export interface VocabEntry {
  id: string;
  word: string;
  cefr: CefrLevel;
  partOfSpeech: string;
  ipa: string;
  definition: string;
  chinese: string;
  synonyms: string[];
  antonyms: string[];
  wordFamily: string[];
  example: string;
}

export interface CustomerPersona {
  id: string;
  name: string;
  role: string;
  personality: string;
  preferredStyle: string;
  portrait?: string;
  accentColor: string;
}

export type MenuVisualKey =
  | 'lemon-iced-tea'
  | 'chocolate-milkshake'
  | 'hot-espresso'
  | 'vanilla-milkshake'
  | 'matcha-latte'
  | 'chamomile-tea'
  | 'caramel-macchiato'
  | 'cold-brew-tonic'
  | 'earl-grey-scone'
  | 'almond-croissant'
  | 'berry-tart'
  | 'hazelnut-cappuccino'
  | 'spiced-chai'
  | 'honey-oat-latte';

export interface OrderOption {
  label: string;
  visual?: MenuVisualKey;
}

export interface GameQuestion {
  id: string;
  mode: 'serve' | 'meaning' | 'complete';
  cefr: CefrLevel;
  customerId?: string;
  prompt: string;
  options: OrderOption[];
  correctIndex: number;
  explanation: string;
  vocabIds: string[];
  highlightWords: string[];
  targetWordId?: string;
}

export type CafeThemeId = 'minimalist' | 'garden' | 'vintage' | 'book' | 'pastel';

export type CafeItemCategory = 'theme' | 'furniture' | 'decoration';
export type CafeItemSubcategory =
  | 'theme'
  | 'table'
  | 'chair'
  | 'sofa'
  | 'counter'
  | 'shelf'
  | 'plant'
  | 'flower'
  | 'wall'
  | 'lamp'
  | 'painting'
  | 'rug';

export interface CafeCatalogItem {
  id: string;
  name: string;
  category: CafeItemCategory;
  subcategory: CafeItemSubcategory;
  price: number;
  requiredLevel: number;
  description: string;
  themeId?: CafeThemeId;
  defaultX?: number;
  defaultY?: number;
  layer?: 'floor' | 'furniture' | 'wall' | 'decor';
}

export interface PlacedCafeItem {
  instanceId: string;
  itemId: string;
  x: number; // percentage 8-92
  y: number; // percentage 18-88
  flipped?: boolean;
}

export interface KitchenUpgrade {
  id: string;
  name: string;
  station: 'grill' | 'press' | 'brewer' | 'counter';
  price: number;
  requiredLevel: number;
  description: string;
  effectLabel: string;
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  target: number;
  type: 'orders' | 'questions' | 'c1_words' | 'streak' | 'mistakes_reviewed';
  rewardCoins: number;
  rewardXp: number;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  criteriaText: string;
  rewardCoins: number;
  rewardXp: number;
  check: (state: PlayerState) => boolean;
}

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  avatarId: string;
  coinsEarned: number;
  vocabCount: number;
  accuracy: number;
  challengesCompleted: number;
  level: number;
  streakDays: number;
  weeklyHighlight: string;
  badges: string[];
  isCurrentUser?: boolean;
}

export interface PlayerState {
  nickname: string;
  avatarId: string;
  cefrPreference: CefrPreference;
  soundEnabled: boolean;
  coins: number;
  totalCoinsEarned: number;
  xp: number;
  totalAnswered: number;
  totalCorrect: number;
  ordersServed: number;
  rushBestScore: number;
  bestConsecutiveStreak: number;
  currentConsecutiveStreak: number;
  streakDays: number;
  lastActiveDate: string;
  lastDailyRewardDate: string;
  streakCalendar: string[]; // YYYY-MM-DD dates active
  discoveredVocabIds: string[];
  masteredVocabIds: string[];
  bookmarkedVocabIds: string[];
  mistakeCounts: Record<string, number>;
  vocabMasteryStreaks: Record<string, number>;
  dailyDate: string;
  dailyProgress: {
    orders: number;
    questions: number;
    c1_words: number;
    streak: number;
    mistakes_reviewed: number;
  };
  claimedDailyChallengeIds: string[];
  totalDailyChallengesCompleted: number;
  unlockedBadgeIds: string[];
  ownedItemIds: string[];
  ownedUpgradeIds: string[];
  activeTheme: CafeThemeId;
  placedItems: PlacedCafeItem[];
}
