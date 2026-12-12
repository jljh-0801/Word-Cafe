import { useCallback, useEffect, useState } from 'react';
import {
  CATALOG_MAP,
  DEFAULT_OWNED_ITEMS,
  DEFAULT_PLACED_ITEMS,
  getCafeAmbianceBonus,
  UPGRADE_MAP,
} from '../data/cafeCatalog';
import { BADGE_DEFINITIONS, DAILY_CHALLENGES, getLevelInfo } from '../data/progression';
import { VOCAB_MAP } from '../data/vocabBank';
import {
  CafeThemeId,
  CefrPreference,
  GameQuestion,
  KitchenOrder,
  PlacedCafeItem,
  PlayerState,
} from '../types/game';

const STORAGE_KEY = 'word_cafe_player_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createInitialState(): PlayerState {
  const today = getTodayKey();
  return {
    nickname: 'WarmBarista',
    avatarId: 'mascot',
    cefrPreference: 'adaptive',
    soundEnabled: true,
    coins: 160,
    totalCoinsEarned: 160,
    xp: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    ordersServed: 0,
    rushBestScore: 0,
    bestConsecutiveStreak: 0,
    currentConsecutiveStreak: 0,
    streakDays: 1,
    lastActiveDate: today,
    lastDailyRewardDate: '',
    streakCalendar: [today],
    discoveredVocabIds: ['subtle', 'citrus', 'undertone', 'excessively'],
    masteredVocabIds: [],
    bookmarkedVocabIds: ['subtle'],
    mistakeCounts: {},
    vocabMasteryStreaks: {},
    dailyDate: today,
    dailyProgress: {
      orders: 0,
      questions: 0,
      c1_words: 0,
      streak: 0,
      mistakes_reviewed: 0,
    },
    claimedDailyChallengeIds: [],
    totalDailyChallengesCompleted: 0,
    unlockedBadgeIds: [],
    ownedItemIds: [...DEFAULT_OWNED_ITEMS],
    ownedUpgradeIds: [],
    activeTheme: 'minimalist',
    placedItems: [...DEFAULT_PLACED_ITEMS],
  };
}

function hydrateState(): PlayerState {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const fallback = createInitialState();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const merged: PlayerState = {
      ...fallback,
      ...parsed,
      dailyProgress: {
        ...fallback.dailyProgress,
        ...(parsed.dailyProgress || {}),
      },
      mistakeCounts: parsed.mistakeCounts || {},
      vocabMasteryStreaks: parsed.vocabMasteryStreaks || {},
      streakCalendar: Array.isArray(parsed.streakCalendar) ? parsed.streakCalendar : [today],
      discoveredVocabIds: Array.isArray(parsed.discoveredVocabIds)
        ? parsed.discoveredVocabIds
        : fallback.discoveredVocabIds,
      masteredVocabIds: Array.isArray(parsed.masteredVocabIds) ? parsed.masteredVocabIds : [],
      bookmarkedVocabIds: Array.isArray(parsed.bookmarkedVocabIds)
        ? parsed.bookmarkedVocabIds
        : [],
      claimedDailyChallengeIds: Array.isArray(parsed.claimedDailyChallengeIds)
        ? parsed.claimedDailyChallengeIds
        : [],
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds : [],
      ownedItemIds: Array.isArray(parsed.ownedItemIds)
        ? parsed.ownedItemIds
        : [...DEFAULT_OWNED_ITEMS],
      ownedUpgradeIds: Array.isArray(parsed.ownedUpgradeIds) ? parsed.ownedUpgradeIds : [],
      placedItems: Array.isArray(parsed.placedItems)
        ? parsed.placedItems
        : [...DEFAULT_PLACED_ITEMS],
    };

    // Reset daily challenges if day changed
    if (merged.dailyDate !== today) {
      merged.dailyDate = today;
      merged.dailyProgress = {
        orders: 0,
        questions: 0,
        c1_words: 0,
        streak: 0,
        mistakes_reviewed: 0,
      };
      merged.claimedDailyChallengeIds = [];
    }

    // Update daily login streak
    if (merged.lastActiveDate !== today) {
      if (merged.lastActiveDate === yesterday) {
        merged.streakDays = (merged.streakDays || 0) + 1;
      } else {
        merged.streakDays = 1;
      }
      merged.lastActiveDate = today;
      if (!merged.streakCalendar.includes(today)) {
        merged.streakCalendar = [...merged.streakCalendar.slice(-29), today];
      }
    }

    return merged;
  } catch {
    return fallback;
  }
}

function evaluateNewBadges(state: PlayerState): {
  nextState: PlayerState;
  newlyUnlocked: string[];
} {
  let coinsBonus = 0;
  let xpBonus = 0;
  const newlyUnlocked: string[] = [];

  for (const badge of BADGE_DEFINITIONS) {
    if (!state.unlockedBadgeIds.includes(badge.id) && badge.check(state)) {
      newlyUnlocked.push(badge.id);
      coinsBonus += badge.rewardCoins;
      xpBonus += badge.rewardXp;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { nextState: state, newlyUnlocked: [] };
  }

  return {
    newlyUnlocked,
    nextState: {
      ...state,
      coins: state.coins + coinsBonus,
      totalCoinsEarned: state.totalCoinsEarned + coinsBonus,
      xp: state.xp + xpBonus,
      unlockedBadgeIds: [...state.unlockedBadgeIds, ...newlyUnlocked],
    },
  };
}

export function useGameState() {
  const [state, setState] = useState<PlayerState>(() => hydrateState());
  const [recentBadgeBanner, setRecentBadgeBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const recordAnswer = useCallback(
    (
      question: GameQuestion,
      isCorrect: boolean,
      isRetry: boolean,
      isRush = false
    ): {
      coinsAwarded: number;
      xpAwarded: number;
      streakBonus: number;
      unlockedBadges: string[];
    } => {
      let coinsAwarded = 0;
      let xpAwarded = 0;
      let streakBonus = 0;
      let unlockedBadges: string[] = [];

      setState((prev) => {
        const today = getTodayKey();
        const discoveredSet = new Set(prev.discoveredVocabIds);
        question.vocabIds.forEach((id) => discoveredSet.add(id));

        const nextMistakes = { ...prev.mistakeCounts };
        const nextVocabStreaks = { ...(prev.vocabMasteryStreaks || {}) };
        let nextMastered = [...prev.masteredVocabIds];

        if (!isCorrect && !isRetry) {
          question.vocabIds.forEach((id) => {
            nextMistakes[id] = (nextMistakes[id] || 0) + 1;
            nextVocabStreaks[id] = 0;
          });
          // Remove from mastered if missed on first try so user revises it
          nextMastered = nextMastered.filter((id) => !question.vocabIds.includes(id));
        } else if (isCorrect && !isRetry) {
          question.vocabIds.forEach((id) => {
            const updatedStreak = (nextVocabStreaks[id] || 0) + 1;
            nextVocabStreaks[id] = updatedStreak;
            if (updatedStreak >= 3 && !nextMastered.includes(id)) {
              nextMastered.push(id);
              delete nextMistakes[id];
            }
          });
        }

        let nextStreak = prev.currentConsecutiveStreak;
        let bestStreak = prev.bestConsecutiveStreak;

        if (isCorrect) {
          if (!isRetry) {
            nextStreak += 1;
            bestStreak = Math.max(bestStreak, nextStreak);
            const cefrMultiplier =
              question.cefr === 'C1' ? 1.4 : question.cefr === 'B2+' ? 1.2 : 1;
            const baseCoins = Math.round((isRush ? 18 : 22) * cefrMultiplier);
            streakBonus = nextStreak >= 3 ? Math.min(20, (nextStreak - 2) * 5) : 0;
            coinsAwarded = baseCoins + streakBonus;
            xpAwarded = Math.round((isRush ? 16 : 24) * cefrMultiplier);
          } else {
            // Reduced reward on retry so learning is still encouraged without farming
            coinsAwarded = 8;
            xpAwarded = 10;
          }
        } else if (!isRetry) {
          nextStreak = 0;
        }

        const c1CountInQuestion = question.vocabIds.filter(
          (id) => VOCAB_MAP[id]?.cefr === 'C1'
        ).length;

        const isNewDay = prev.dailyDate !== today;
        const baseDaily = isNewDay
          ? { orders: 0, questions: 0, c1_words: 0, streak: 0, mistakes_reviewed: 0 }
          : prev.dailyProgress;

        const updatedDaily = {
          orders:
            baseDaily.orders + (isCorrect && question.mode === 'serve' ? 1 : 0),
          questions: baseDaily.questions + (isCorrect ? 1 : 0),
          c1_words:
            baseDaily.c1_words +
            (isCorrect ? Math.max(c1CountInQuestion, question.cefr === 'C1' ? 1 : 0) : 0),
          streak: Math.max(baseDaily.streak, nextStreak),
          mistakes_reviewed:
            baseDaily.mistakes_reviewed +
            (isCorrect && question.vocabIds.some((id) => (prev.mistakeCounts[id] || 0) > 0)
              ? 1
              : 0),
        };

        const draft: PlayerState = {
          ...prev,
          coins: prev.coins + coinsAwarded,
          totalCoinsEarned: prev.totalCoinsEarned + coinsAwarded,
          xp: prev.xp + xpAwarded,
          totalAnswered: prev.totalAnswered + (isRetry ? 0 : 1),
          totalCorrect: prev.totalCorrect + (isCorrect && !isRetry ? 1 : 0),
          ordersServed:
            prev.ordersServed + (isCorrect && question.mode === 'serve' ? 1 : 0),
          currentConsecutiveStreak: nextStreak,
          bestConsecutiveStreak: bestStreak,
          discoveredVocabIds: Array.from(discoveredSet),
          masteredVocabIds: nextMastered,
          mistakeCounts: nextMistakes,
          vocabMasteryStreaks: nextVocabStreaks,
          dailyDate: today,
          dailyProgress: updatedDaily,
          claimedDailyChallengeIds: isNewDay ? [] : prev.claimedDailyChallengeIds,
        };

        const badgeEval = evaluateNewBadges(draft);
        unlockedBadges = badgeEval.newlyUnlocked;
        if (unlockedBadges.length > 0) {
          const firstBadge = BADGE_DEFINITIONS.find((b) => b.id === unlockedBadges[0]);
          if (firstBadge) {
            setRecentBadgeBanner(firstBadge.name);
          }
        }
        return badgeEval.nextState;
      });

      return { coinsAwarded, xpAwarded, streakBonus, unlockedBadges };
    },
    []
  );

  const recordRushBest = useCallback((score: number) => {
    setState((prev) => {
      if (score <= prev.rushBestScore) return prev;
      const draft: PlayerState = {
        ...prev,
        rushBestScore: score,
      };
      const badgeEval = evaluateNewBadges(draft);
      if (badgeEval.newlyUnlocked.length > 0) {
        const b = BADGE_DEFINITIONS.find((x) => x.id === badgeEval.newlyUnlocked[0]);
        if (b) setRecentBadgeBanner(b.name);
      }
      return badgeEval.nextState;
    });
  }, []);

  const claimDailyLoginReward = useCallback((): boolean => {
    const today = getTodayKey();
    let claimed = false;
    setState((prev) => {
      if (prev.lastDailyRewardDate === today) return prev;
      claimed = true;
      const streakMultiplier = Math.min(30, prev.streakDays);
      const coins = 40 + streakMultiplier * 2;
      const xp = 35;
      const draft: PlayerState = {
        ...prev,
        coins: prev.coins + coins,
        totalCoinsEarned: prev.totalCoinsEarned + coins,
        xp: prev.xp + xp,
        lastDailyRewardDate: today,
      };
      return evaluateNewBadges(draft).nextState;
    });
    return claimed;
  }, []);

  const claimDailyChallenge = useCallback((challengeId: string) => {
    const challenge = DAILY_CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) return;

    setState((prev) => {
      if (prev.claimedDailyChallengeIds.includes(challengeId)) return prev;
      const currentVal = prev.dailyProgress[challenge.type];
      if (currentVal < challenge.target) return prev;

      const draft: PlayerState = {
        ...prev,
        coins: prev.coins + challenge.rewardCoins,
        totalCoinsEarned: prev.totalCoinsEarned + challenge.rewardCoins,
        xp: prev.xp + challenge.rewardXp,
        claimedDailyChallengeIds: [...prev.claimedDailyChallengeIds, challengeId],
        totalDailyChallengesCompleted: prev.totalDailyChallengesCompleted + 1,
      };
      return evaluateNewBadges(draft).nextState;
    });
  }, []);

  const toggleBookmarkVocab = useCallback((vocabId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedVocabIds.includes(vocabId);
      const discovered = prev.discoveredVocabIds.includes(vocabId)
        ? prev.discoveredVocabIds
        : [...prev.discoveredVocabIds, vocabId];
      return {
        ...prev,
        discoveredVocabIds: discovered,
        bookmarkedVocabIds: exists
          ? prev.bookmarkedVocabIds.filter((id) => id !== vocabId)
          : [...prev.bookmarkedVocabIds, vocabId],
      };
    });
  }, []);

  const toggleMasteredVocab = useCallback((vocabId: string, forceMaster?: boolean) => {
    setState((prev) => {
      const isCurrentlyMastered = prev.masteredVocabIds.includes(vocabId);
      const shouldMaster = forceMaster !== undefined ? forceMaster : !isCurrentlyMastered;
      const discovered = prev.discoveredVocabIds.includes(vocabId)
        ? prev.discoveredVocabIds
        : [...prev.discoveredVocabIds, vocabId];
      const nextMastered = shouldMaster
        ? Array.from(new Set([...prev.masteredVocabIds, vocabId]))
        : prev.masteredVocabIds.filter((id) => id !== vocabId);

      const nextMistakes = { ...prev.mistakeCounts };
      if (shouldMaster) {
        delete nextMistakes[vocabId];
      }

      const draft: PlayerState = {
        ...prev,
        discoveredVocabIds: discovered,
        masteredVocabIds: nextMastered,
        mistakeCounts: nextMistakes,
      };
      const badgeEval = evaluateNewBadges(draft);
      if (badgeEval.newlyUnlocked.length > 0) {
        const b = BADGE_DEFINITIONS.find((x) => x.id === badgeEval.newlyUnlocked[0]);
        if (b) setRecentBadgeBanner(b.name);
      }
      return badgeEval.nextState;
    });
  }, []);

  const purchaseItem = useCallback(
    (itemId: string): { ok: boolean; reason?: string } => {
      const item = CATALOG_MAP[itemId];
      if (!item) return { ok: false, reason: 'Item not found.' };

      const currentLevel = getLevelInfo(state.xp).level;
      if (state.ownedItemIds.includes(itemId)) {
        return { ok: false, reason: 'You already own this item.' };
      }
      if (currentLevel < item.requiredLevel) {
        return {
          ok: false,
          reason: `Unlocks at Café Level ${item.requiredLevel}.`,
        };
      }
      if (state.coins < item.price) {
        return { ok: false, reason: 'Not enough Coins yet — brew more orders!' };
      }

      setState((prev) => {
        const nextOwned = [...prev.ownedItemIds, itemId];
        const nextPlaced = [...prev.placedItems];
        if (item.category !== 'theme') {
          nextPlaced.push({
            instanceId: `${itemId}_${Date.now()}`,
            itemId,
            x: item.defaultX ?? 50,
            y: item.defaultY ?? 65,
          });
        }
        const draft: PlayerState = {
          ...prev,
          coins: prev.coins - item.price,
          ownedItemIds: nextOwned,
          activeTheme: item.themeId ? item.themeId : prev.activeTheme,
          placedItems: nextPlaced,
        };
        const badgeEval = evaluateNewBadges(draft);
        if (badgeEval.newlyUnlocked.length > 0) {
          const b = BADGE_DEFINITIONS.find((x) => x.id === badgeEval.newlyUnlocked[0]);
          if (b) setRecentBadgeBanner(b.name);
        }
        return badgeEval.nextState;
      });
      return { ok: true };
    },
    [state.coins, state.ownedItemIds, state.xp]
  );

  const setActiveTheme = useCallback((themeId: CafeThemeId) => {
    setState((prev) => ({ ...prev, activeTheme: themeId }));
  }, []);

  const updatePlacedItems = useCallback((items: PlacedCafeItem[]) => {
    setState((prev) => ({ ...prev, placedItems: items }));
  }, []);

  const addItemToCanvas = useCallback((itemId: string) => {
    const item = CATALOG_MAP[itemId];
    if (!item || item.category === 'theme') return;
    setState((prev) => ({
      ...prev,
      placedItems: [
        ...prev.placedItems,
        {
          instanceId: `${itemId}_${Date.now()}`,
          itemId,
          x: Math.min(88, Math.max(12, (item.defaultX ?? 50) + (Math.random() * 8 - 4))),
          y: Math.min(86, Math.max(20, (item.defaultY ?? 65) + (Math.random() * 6 - 3))),
        },
      ],
    }));
  }, []);

  const resetCafeLayout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeTheme: 'minimalist',
      placedItems: [...DEFAULT_PLACED_ITEMS],
    }));
  }, []);

  const updateProfile = useCallback(
    (patch: {
      nickname?: string;
      avatarId?: string;
      cefrPreference?: CefrPreference;
      soundEnabled?: boolean;
    }) => {
      setState((prev) => ({
        ...prev,
        ...patch,
        nickname:
          patch.nickname !== undefined
            ? patch.nickname.trim().slice(0, 20) || prev.nickname
            : prev.nickname,
      }));
    },
    []
  );

  const recordKitchenServe = useCallback(
    (
      order: KitchenOrder,
      isCorrect: boolean,
      isRetry: boolean,
      isRush = false
    ): {
      coinsAwarded: number;
      xpAwarded: number;
      streakBonus: number;
    } => {
      let coinsAwarded = 0;
      let xpAwarded = 0;
      let streakBonus = 0;

      setState((prev) => {
        const today = getTodayKey();
        const discoveredSet = new Set(prev.discoveredVocabIds);
        order.vocabIds.forEach((id) => discoveredSet.add(id));

        const nextMistakes = { ...prev.mistakeCounts };
        const nextVocabStreaks = { ...(prev.vocabMasteryStreaks || {}) };
        let nextMastered = [...prev.masteredVocabIds];

        if (!isCorrect && !isRetry) {
          order.vocabIds.forEach((id) => {
            nextMistakes[id] = (nextMistakes[id] || 0) + 1;
            nextVocabStreaks[id] = 0;
          });
          nextMastered = nextMastered.filter((id) => !order.vocabIds.includes(id));
        } else if (isCorrect && !isRetry) {
          order.vocabIds.forEach((id) => {
            const updatedStreak = (nextVocabStreaks[id] || 0) + 1;
            nextVocabStreaks[id] = updatedStreak;
            if (updatedStreak >= 3 && !nextMastered.includes(id)) {
              nextMastered.push(id);
              delete nextMistakes[id];
            }
          });
        }

        let nextStreak = prev.currentConsecutiveStreak;
        let bestStreak = prev.bestConsecutiveStreak;

        if (isCorrect) {
          if (!isRetry) {
            nextStreak += 1;
            bestStreak = Math.max(bestStreak, nextStreak);
            const mult = order.cefr === 'C1' ? 1.4 : order.cefr === 'B2+' ? 1.2 : 1;
            const ambiance = getCafeAmbianceBonus(prev.placedItems, prev.activeTheme);
            const hasTipJar = (prev.ownedUpgradeIds || []).includes('upg_tip_jar');
            const tipMult = 1 + ambiance.tipPercent / 100 + (hasTipJar ? 0.2 : 0);
            const baseCoins = Math.round((isRush ? 28 : 34) * mult * tipMult);
            streakBonus = nextStreak >= 2 ? Math.min(25, (nextStreak - 1) * 5) : 0;
            coinsAwarded = baseCoins + streakBonus;
            xpAwarded = Math.round((isRush ? 22 : 28) * mult);
          } else {
            coinsAwarded = 15;
            xpAwarded = 14;
          }
        } else if (!isRetry) {
          nextStreak = 0;
        }

        const c1Count = order.vocabIds.filter((id) => VOCAB_MAP[id]?.cefr === 'C1').length;
        const isNewDay = prev.dailyDate !== today;
        const baseDaily = isNewDay
          ? { orders: 0, questions: 0, c1_words: 0, streak: 0, mistakes_reviewed: 0 }
          : prev.dailyProgress;

        const updatedDaily = {
          orders: baseDaily.orders + (isCorrect ? 1 : 0),
          questions: baseDaily.questions + (isCorrect ? 1 : 0),
          c1_words: baseDaily.c1_words + (isCorrect ? c1Count : 0),
          streak: Math.max(baseDaily.streak, nextStreak),
          mistakes_reviewed: baseDaily.mistakes_reviewed,
        };

        const draft: PlayerState = {
          ...prev,
          coins: prev.coins + coinsAwarded,
          totalCoinsEarned: prev.totalCoinsEarned + coinsAwarded,
          xp: prev.xp + xpAwarded,
          totalAnswered: prev.totalAnswered + (isRetry ? 0 : 1),
          totalCorrect: prev.totalCorrect + (isCorrect && !isRetry ? 1 : 0),
          ordersServed: prev.ordersServed + (isCorrect ? 1 : 0),
          currentConsecutiveStreak: nextStreak,
          bestConsecutiveStreak: bestStreak,
          discoveredVocabIds: Array.from(discoveredSet),
          masteredVocabIds: nextMastered,
          mistakeCounts: nextMistakes,
          vocabMasteryStreaks: nextVocabStreaks,
          dailyDate: today,
          dailyProgress: updatedDaily,
          claimedDailyChallengeIds: isNewDay ? [] : prev.claimedDailyChallengeIds,
        };

        const badgeEval = evaluateNewBadges(draft);
        if (badgeEval.newlyUnlocked.length > 0) {
          const b = BADGE_DEFINITIONS.find((x) => x.id === badgeEval.newlyUnlocked[0]);
          if (b) setRecentBadgeBanner(b.name);
        }
        return badgeEval.nextState;
      });

      return { coinsAwarded, xpAwarded, streakBonus };
    },
    []
  );

  const purchaseUpgrade = useCallback(
    (upgradeId: string): { ok: boolean; reason?: string } => {
      const upg = UPGRADE_MAP[upgradeId];
      if (!upg) return { ok: false, reason: 'Upgrade not found.' };
      const currentLevel = getLevelInfo(state.xp).level;
      if ((state.ownedUpgradeIds || []).includes(upgradeId)) {
        return { ok: false, reason: 'You already own this equipment upgrade.' };
      }
      if (currentLevel < upg.requiredLevel) {
        return { ok: false, reason: `Unlocks at Café Level ${upg.requiredLevel}.` };
      }
      if (state.coins < upg.price) {
        return { ok: false, reason: 'Not enough Coins yet — brew more orders!' };
      }
      setState((prev) => ({
        ...prev,
        coins: prev.coins - upg.price,
        ownedUpgradeIds: [...(prev.ownedUpgradeIds || []), upgradeId],
      }));
      return { ok: true };
    },
    [state.coins, state.ownedUpgradeIds, state.xp]
  );

  const importProgressJson = useCallback((raw: string): { ok: boolean; reason?: string } => {
    try {
      const parsed = JSON.parse(raw.trim()) as Partial<PlayerState>;
      if (!parsed || typeof parsed !== 'object' || typeof parsed.coins !== 'number') {
        return { ok: false, reason: 'Invalid backup code format.' };
      }
      const fallback = createInitialState();
      const restored: PlayerState = {
        ...fallback,
        ...parsed,
        dailyProgress: {
          ...fallback.dailyProgress,
          ...(parsed.dailyProgress || {}),
        },
        mistakeCounts: parsed.mistakeCounts || {},
        vocabMasteryStreaks: parsed.vocabMasteryStreaks || {},
        streakCalendar: Array.isArray(parsed.streakCalendar) ? parsed.streakCalendar : fallback.streakCalendar,
        discoveredVocabIds: Array.isArray(parsed.discoveredVocabIds) ? parsed.discoveredVocabIds : fallback.discoveredVocabIds,
        masteredVocabIds: Array.isArray(parsed.masteredVocabIds) ? parsed.masteredVocabIds : [],
        bookmarkedVocabIds: Array.isArray(parsed.bookmarkedVocabIds) ? parsed.bookmarkedVocabIds : [],
        claimedDailyChallengeIds: Array.isArray(parsed.claimedDailyChallengeIds) ? parsed.claimedDailyChallengeIds : [],
        unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds : [],
        ownedItemIds: Array.isArray(parsed.ownedItemIds) ? parsed.ownedItemIds : fallback.ownedItemIds,
        ownedUpgradeIds: Array.isArray(parsed.ownedUpgradeIds) ? parsed.ownedUpgradeIds : [],
        placedItems: Array.isArray(parsed.placedItems) ? parsed.placedItems : fallback.placedItems,
      };
      setState(restored);
      return { ok: true };
    } catch {
      return { ok: false, reason: 'Could not read backup code — check that nothing was cut off.' };
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  return {
    state,
    recentBadgeBanner,
    dismissBadgeBanner: () => setRecentBadgeBanner(null),
    recordAnswer,
    recordKitchenServe,
    recordRushBest,
    claimDailyLoginReward,
    claimDailyChallenge,
    toggleBookmarkVocab,
    toggleMasteredVocab,
    purchaseItem,
    purchaseUpgrade,
    setActiveTheme,
    updatePlacedItems,
    addItemToCanvas,
    resetCafeLayout,
    updateProfile,
    importProgressJson,
    resetAllProgress,
  };
}
