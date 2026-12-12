import { BadgeDefinition, DailyChallenge, LeaderboardEntry, PlayerState } from '../types/game';
import { VOCAB_MAP } from './vocabBank';

export interface BaristaLevelInfo {
  level: number;
  title: string;
  tierLabel: string;
  minXp: number;
  nextXp: number | null;
  description: string;
}

export const BARISTA_LEVELS: BaristaLevelInfo[] = [
  {
    level: 1,
    title: 'Beginner Barista',
    tierLabel: 'MUET B2 Foundation',
    minXp: 0,
    nextXp: 250,
    description: 'Warm up with B2 descriptive café orders and everyday academic expressions.',
  },
  {
    level: 2,
    title: 'Skilled Barista',
    tierLabel: 'MUET B2+ Intermediate',
    minXp: 250,
    nextXp: 700,
    description: 'Handle nuanced customer preferences, collocations, and B2+ vocabulary.',
  },
  {
    level: 3,
    title: 'Café Specialist',
    tierLabel: 'MUET C1 Proficient',
    minXp: 700,
    nextXp: 1400,
    description: 'Interpret C1 rhetoric, subtle undertones, and sophisticated idioms.',
  },
  {
    level: 4,
    title: 'Master Barista',
    tierLabel: 'MUET C1+ Academic Mastery',
    minXp: 1400,
    nextXp: null,
    description: 'Command advanced academic prose and unlock exclusive café collector pieces.',
  },
];

export function getLevelInfo(xp: number): BaristaLevelInfo {
  for (let i = BARISTA_LEVELS.length - 1; i >= 0; i--) {
    if (xp >= BARISTA_LEVELS[i].minXp) {
      return BARISTA_LEVELS[i];
    }
  }
  return BARISTA_LEVELS[0];
}

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'dc_orders_3',
    title: 'Serve 3 Café Customers',
    description: 'Complete 3 customer beverage or pastry requests accurately.',
    target: 3,
    type: 'orders',
    rewardCoins: 45,
    rewardXp: 40,
  },
  {
    id: 'dc_questions_10',
    title: 'Answer 10 Vocabulary Prompts',
    description: 'Practise across any combination of brewing quiz modes.',
    target: 10,
    type: 'questions',
    rewardCoins: 60,
    rewardXp: 55,
  },
  {
    id: 'dc_c1_words_5',
    title: 'Discover or Practise 5 C1 Words',
    description: 'Tackle C1-level academic vocabulary during your shift.',
    target: 5,
    type: 'c1_words',
    rewardCoins: 75,
    rewardXp: 70,
  },
  {
    id: 'dc_streak_5',
    title: 'Achieve 5 Consecutive Correct Answers',
    description: 'Maintain an unbroken accuracy streak during brewing.',
    target: 5,
    type: 'streak',
    rewardCoins: 65,
    rewardXp: 50,
  },
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'vocab_master',
    name: 'Vocabulary Master',
    description: 'Master 25 advanced B2–C1 words in your journal.',
    criteriaText: '25 words mastered',
    rewardCoins: 120,
    rewardXp: 100,
    check: (s) => s.masteredVocabIds.length >= 25,
  },
  {
    id: 'perfect_barista',
    name: 'Perfect Barista',
    description: 'Serve 15 customer orders and achieve an 8-answer streak.',
    criteriaText: '15 orders · 8 streak',
    rewardCoins: 100,
    rewardXp: 80,
    check: (s) => s.ordersServed >= 15 && s.bestConsecutiveStreak >= 8,
  },
  {
    id: 'consistent_learner',
    name: 'Consistent Learner',
    description: 'Keep up a 7-day learning streak at Word Café.',
    criteriaText: '7-day streak',
    rewardCoins: 110,
    rewardXp: 90,
    check: (s) => s.streakDays >= 7,
  },
  {
    id: 'c1_explorer',
    name: 'C1 Explorer',
    description: 'Discover at least 12 C1-level vocabulary entries.',
    criteriaText: '12 C1 words discovered',
    rewardCoins: 95,
    rewardXp: 85,
    check: (s) =>
      s.discoveredVocabIds.filter((id) => VOCAB_MAP[id]?.cefr === 'C1').length >= 12,
  },
  {
    id: 'speedy_server',
    name: 'Speedy Server',
    description: 'Score 6 or higher in a single Vocabulary Rush 60s sprint.',
    criteriaText: '6+ in Vocabulary Rush',
    rewardCoins: 90,
    rewardXp: 75,
    check: (s) => s.rushBestScore >= 6,
  },
  {
    id: 'thirty_day_brew',
    name: '30-Day Brew Streak',
    description: 'Log in and practise consistently across 30 days.',
    criteriaText: '30-day streak',
    rewardCoins: 350,
    rewardXp: 300,
    check: (s) => s.streakDays >= 30,
  },
  {
    id: 'cafe_architect',
    name: 'Café Architect',
    description: 'Unlock 6 or more café items or themes to personalise your space.',
    criteriaText: '6+ owned café items',
    rewardCoins: 80,
    rewardXp: 65,
    check: (s) => s.ownedItemIds.length >= 6,
  },
  {
    id: 'mistake_conqueror',
    name: 'Mistake Conqueror',
    description: 'Clear and master words after revisiting them in revision drills.',
    criteriaText: '10+ words mastered',
    rewardCoins: 85,
    rewardXp: 70,
    check: (s) => s.masteredVocabIds.length >= 10,
  },
];

export const SAMPLE_CLASS_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'demo_1',
    nickname: 'Aina_MUET5',
    avatarId: 'scholar',
    coinsEarned: 1480,
    vocabCount: 64,
    accuracy: 94,
    challengesCompleted: 18,
    level: 4,
    streakDays: 21,
    weeklyHighlight: '30-Question C1 Sprint',
    badges: ['vocab_master', 'c1_explorer', 'consistent_learner'],
  },
  {
    id: 'demo_2',
    nickname: 'WeiHan_Brew',
    avatarId: 'mascot',
    coinsEarned: 1290,
    vocabCount: 58,
    accuracy: 91,
    challengesCompleted: 15,
    level: 3,
    streakDays: 14,
    weeklyHighlight: '11-Order Flawless Streak',
    badges: ['perfect_barista', 'speedy_server'],
  },
  {
    id: 'demo_3',
    nickname: 'NurulLatte',
    avatarId: 'illustrator',
    coinsEarned: 1120,
    vocabCount: 53,
    accuracy: 89,
    challengesCompleted: 14,
    level: 3,
    streakDays: 12,
    weeklyHighlight: 'Book Café Designer',
    badges: ['cafe_architect', 'consistent_learner'],
  },
  {
    id: 'demo_4',
    nickname: 'Marcus_C1',
    avatarId: 'lecturer',
    coinsEarned: 960,
    vocabCount: 49,
    accuracy: 92,
    challengesCompleted: 11,
    level: 3,
    streakDays: 9,
    weeklyHighlight: 'Top Rush Score: 12',
    badges: ['speedy_server', 'c1_explorer'],
  },
  {
    id: 'demo_5',
    nickname: 'PriyaSage',
    avatarId: 'scholar',
    coinsEarned: 785,
    vocabCount: 41,
    accuracy: 88,
    challengesCompleted: 9,
    level: 2,
    streakDays: 8,
    weeklyHighlight: 'Mistake Queue Cleared',
    badges: ['mistake_conqueror', 'consistent_learner'],
  },
  {
    id: 'demo_6',
    nickname: 'JunKai_Reads',
    avatarId: 'mascot',
    coinsEarned: 620,
    vocabCount: 34,
    accuracy: 85,
    challengesCompleted: 7,
    level: 2,
    streakDays: 5,
    weeklyHighlight: 'Steady B2+ Climber',
    badges: ['perfect_barista'],
  },
  {
    id: 'demo_7',
    nickname: 'SitiEspresso',
    avatarId: 'illustrator',
    coinsEarned: 440,
    vocabCount: 25,
    accuracy: 83,
    challengesCompleted: 5,
    level: 2,
    streakDays: 4,
    weeklyHighlight: 'Garden Café Unlocked',
    badges: ['cafe_architect'],
  },
];

export const AVATAR_OPTIONS = [
  {
    id: 'mascot',
    label: 'Latte Crest',
    image: '/src/assets/images/barista_latte_mascot_1797062032925.jpg',
  },
  {
    id: 'scholar',
    label: 'Campus Scholar',
    image: '/src/assets/images/customer_scholar_portrait_1797062033367.jpg',
  },
  {
    id: 'lecturer',
    label: 'Literature Mentor',
    image: '/src/assets/images/customer_lecturer_portrait_1797062034873.jpg',
  },
  {
    id: 'illustrator',
    label: 'Café Sketcher',
    image: '/src/assets/images/customer_illustrator_portrait_1797062034487.jpg',
  },
];

export function getAvatarImage(avatarId: string): string {
  return AVATAR_OPTIONS.find((a) => a.id === avatarId)?.image || AVATAR_OPTIONS[0].image;
}
