import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Coffee,
  Flame,
  Headphones,
  Keyboard,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import { CUSTOMER_MAP, QUESTIONS_BANK } from '../data/questionsBank';
import { getLevelInfo } from '../data/progression';
import { VOCAB_BANK, VOCAB_MAP } from '../data/vocabBank';
import {
  CefrLevel,
  GameQuestion,
  PlayerState,
  PlayModeSelection,
  VocabEntry,
} from '../types/game';
import {
  playBellChime,
  playCelebrationChime,
  playCorrectChime,
  playWrongTone,
  speakWord,
} from '../utils/sound';
import { MenuDrinkSvg } from './CafeArtwork';
import { VocabEntryCard } from './VocabDetailModal';

interface PlayViewProps {
  state: PlayerState;
  initialMode: PlayModeSelection;
  autoStartKey: number;
  onRecordAnswer: (
    question: GameQuestion,
    isCorrect: boolean,
    isRetry: boolean,
    isRush?: boolean
  ) => {
    coinsAwarded: number;
    xpAwarded: number;
    streakBonus: number;
    unlockedBadges: string[];
  };
  onRecordRushBest: (score: number) => void;
  onToggleBookmark: (id: string) => void;
  onToggleMastered: (id: string) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractorEntries(target: VocabEntry, count: number): VocabEntry[] {
  const synSet = new Set(target.synonyms.map((s) => s.toLowerCase()));
  const samePos = VOCAB_BANK.filter(
    (v) =>
      v.id !== target.id &&
      !synSet.has(v.word.toLowerCase()) &&
      v.partOfSpeech === target.partOfSpeech
  );
  const fallback = VOCAB_BANK.filter(
    (v) => v.id !== target.id && !synSet.has(v.word.toLowerCase())
  );
  const source = samePos.length >= count ? samePos : fallback;
  return shuffleArray(source).slice(0, count);
}

function buildDynamicVocabQuestions(): GameQuestion[] {
  const dynamic: GameQuestion[] = [];

  for (const entry of VOCAB_BANK) {
    const distractors = pickDistractorEntries(entry, 3);
    if (distractors.length < 3) continue;

    // 1. Dynamic Meaning MCQ (alternate between Word->Definition and Definition->Word)
    const askWordFromDef = Math.random() < 0.45;
    if (askWordFromDef) {
      const optionEntries = shuffleArray([entry, ...distractors]);
      const correctIndex = optionEntries.findIndex((o) => o.id === entry.id);
      dynamic.push({
        id: `dyn_def2word_${entry.id}`,
        mode: 'meaning',
        cefr: entry.cefr,
        prompt: `Which MUET word best matches this meaning: “${entry.definition}”?`,
        options: optionEntries.map((o) => ({ label: o.word })),
        correctIndex,
        explanation: `${entry.word} (${entry.partOfSpeech}, ${entry.chinese}): ${entry.definition}.`,
        vocabIds: [entry.id],
        highlightWords: [],
      });
    } else {
      const optionEntries = shuffleArray([entry, ...distractors]);
      const correctIndex = optionEntries.findIndex((o) => o.id === entry.id);
      dynamic.push({
        id: `dyn_meaning_${entry.id}`,
        mode: 'meaning',
        cefr: entry.cefr,
        targetWordId: entry.id,
        prompt: `What is the closest meaning of “${entry.word}” (${entry.partOfSpeech})?`,
        options: optionEntries.map((o) => ({ label: o.definition })),
        correctIndex,
        explanation: `${entry.word} (${entry.chinese}) means: ${entry.definition}. Example: “${entry.example}”`,
        vocabIds: [entry.id],
        highlightWords: [entry.word],
      });
    }

    // 2. Dynamic Context Cloze MCQ from entry.example
    const escapedWord = entry.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const clozeRegex = new RegExp(`\\b${escapedWord}\\b`, 'i');
    if (clozeRegex.test(entry.example)) {
      const blanked = entry.example.replace(clozeRegex, '________');
      const optionEntries = shuffleArray([entry, ...distractors]);
      const correctIndex = optionEntries.findIndex((o) => o.id === entry.id);
      dynamic.push({
        id: `dyn_cloze_${entry.id}`,
        mode: 'complete',
        cefr: entry.cefr,
        prompt: `Complete the sentence with the most accurate MUET word: “${blanked}”`,
        options: optionEntries.map((o) => ({ label: o.word.toLowerCase() })),
        correctIndex,
        explanation: `“${entry.word}” (${entry.chinese}) fits best: ${entry.definition}.`,
        vocabIds: [entry.id],
        highlightWords: [],
      });
    }
  }

  return dynamic;
}

function buildSpellingQuestions(): GameQuestion[] {
  return VOCAB_BANK.map((entry) => {
    const escapedWord = entry.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const clozeRegex = new RegExp(`\\b${escapedWord}\\b`, 'i');
    const blankedExample = clozeRegex.test(entry.example)
      ? ` Example: “${entry.example.replace(clozeRegex, '________')}”`
      : '';
    return {
      id: `dyn_spell_${entry.id}`,
      mode: 'complete',
      cefr: entry.cefr,
      targetWordId: entry.id,
      prompt: `${entry.chinese} (${entry.partOfSpeech}) — ${entry.definition}.${blankedExample}`,
      options: [{ label: entry.word }],
      correctIndex: 0,
      explanation: `${entry.word} (${entry.ipa}, ${entry.chinese}): ${entry.definition}.`,
      vocabIds: [entry.id],
      highlightWords: [],
    };
  });
}

function buildListeningQuestions(): GameQuestion[] {
  const list: GameQuestion[] = [];
  for (const entry of VOCAB_BANK) {
    const distractors = pickDistractorEntries(entry, 3);
    if (distractors.length < 3) continue;
    const optionEntries = shuffleArray([entry, ...distractors]);
    const correctIndex = optionEntries.findIndex((o) => o.id === entry.id);
    list.push({
      id: `dyn_listen_${entry.id}`,
      mode: 'meaning',
      cefr: entry.cefr,
      targetWordId: entry.id,
      prompt: 'Listen carefully to the spoken MUET word and choose the most accurate meaning:',
      options: optionEntries.map((o) => ({ label: o.definition })),
      correctIndex,
      explanation: `Spoken word: “${entry.word}” (${entry.ipa}, ${entry.chinese}) — ${entry.definition}.`,
      vocabIds: [entry.id],
      highlightWords: [],
    });
  }
  return list;
}

function buildQuestionDeck(
  modeSelection: PlayModeSelection,
  state: PlayerState,
  count: number
): GameQuestion[] {
  let pool: GameQuestion[];

  if (modeSelection === 'spelling') {
    pool = buildSpellingQuestions();
  } else if (modeSelection === 'listening') {
    pool = buildListeningQuestions();
  } else {
    pool = [...QUESTIONS_BANK, ...buildDynamicVocabQuestions()];

    // Filter by mode
    if (modeSelection === 'serve' || modeSelection === 'meaning' || modeSelection === 'complete') {
      pool = pool.filter((q) => q.mode === modeSelection);
    } else if (modeSelection === 'mistakes') {
      const mistakeIds = new Set(
        Object.entries(state.mistakeCounts)
          .filter(([id, cnt]) => cnt > 0 && !state.masteredVocabIds.includes(id))
          .map(([id]) => id)
      );
      const mistakePool = pool.filter((q) => q.vocabIds.some((id) => mistakeIds.has(id)));
      if (mistakePool.length > 0) {
        pool = mistakePool;
      }
    }
  }

  // Weight by CEFR preference + personalized mistakes + unencountered variety
  const userLevel = getLevelInfo(state.xp).level;
  const preferredCefr: CefrLevel =
    state.cefrPreference !== 'adaptive'
      ? state.cefrPreference
      : userLevel === 1
        ? 'B2'
        : userLevel === 2
          ? 'B2+'
          : 'C1';

  const discoveredSet = new Set(state.discoveredVocabIds);
  const scored = pool.map((q) => {
    let weight = Math.random() * 14;
    if (q.cefr === preferredCefr) {
      weight += 5;
    }
    // Slight preference for words already encountered or mistakes, while random factor keeps full bank fresh
    if (q.vocabIds.some((id) => discoveredSet.has(id))) {
      weight += 2;
    }
    const mistakeBoost = q.vocabIds.reduce((sum, id) => {
      if (state.masteredVocabIds.includes(id)) return sum;
      return sum + (state.mistakeCounts[id] || 0) * 5;
    }, 0);
    weight += mistakeBoost;
    return { q, weight };
  });

  scored.sort((a, b) => b.weight - a.weight);

  // Avoid duplicate target vocab IDs in the same short shift whenever enough variety exists
  const chosen: GameQuestion[] = [];
  const usedTargetIds = new Set<string>();
  for (const item of scored) {
    if (chosen.length >= count) break;
    const primaryId = item.q.vocabIds[0];
    if (primaryId && usedTargetIds.has(primaryId)) continue;
    if (primaryId) usedTargetIds.add(primaryId);
    chosen.push(item.q);
  }
  if (chosen.length < count) {
    for (const item of scored) {
      if (chosen.length >= count) break;
      if (!chosen.includes(item.q)) chosen.push(item.q);
    }
  }

  return shuffleArray(chosen);
}

function renderHighlightedPrompt(
  prompt: string,
  highlightWords: string[],
  onClickWord?: (wordLower: string) => void
) {
  if (!highlightWords.length) return prompt;
  const escaped = highlightWords.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
  const parts = prompt.split(regex);

  return parts.map((part, idx) => {
    const isMatch = highlightWords.some((w) => w.toLowerCase() === part.toLowerCase());
    if (!isMatch) return <React.Fragment key={idx}>{part}</React.Fragment>;
    return (
      <button
        key={idx}
        type="button"
        onClick={() => onClickWord?.(part.toLowerCase())}
        className="mx-0.5 px-1.5 py-0.5 rounded bg-[#EDF2EC] text-[#3B5941] font-semibold underline decoration-[#8AA68F] decoration-dotted underline-offset-4 hover:bg-[#DFE9DD] transition-colors cursor-pointer"
      >
        {part}
      </button>
    );
  });
}

export const PlayView: React.FC<PlayViewProps> = ({
  state,
  initialMode,
  autoStartKey,
  onRecordAnswer,
  onRecordRushBest,
  onToggleBookmark,
  onToggleMastered,
}) => {
  const [selectedMode, setSelectedMode] = useState<PlayModeSelection>(initialMode);
  const [phase, setPhase] = useState<'menu' | 'playing' | 'summary'>('menu');
  const lastAutoStartRef = useRef(0);
  const [deck, setDeck] = useState<GameQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'wrong_retry' | 'resolved'>('idle');
  const [hasRetriedCurrent, setHasRetriedCurrent] = useState(false);
  const [lastReward, setLastReward] = useState<{
    coins: number;
    xp: number;
    streakBonus: number;
  } | null>(null);
  const [inspectVocabId, setInspectVocabId] = useState<string | null>(null);
  const [spellingInput, setSpellingInput] = useState('');
  const [spellingHintShown, setSpellingHintShown] = useState(false);

  // Shift session stats
  const [sessionCoins, setSessionCoins] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [sessionDiscoveredIds, setSessionDiscoveredIds] = useState<string[]>([]);

  // Vocabulary Rush timer
  const [rushSecondsLeft, setRushSecondsLeft] = useState(90);
  const isRushMode = selectedMode === 'rush';
  const isSpellingMode = selectedMode === 'spelling';
  const isListeningMode = selectedMode === 'listening';

  const startShift = useCallback(
    (mode: PlayModeSelection) => {
      setSelectedMode(mode);
      const count = mode === 'rush' ? 30 : 8;
      const newDeck = buildQuestionDeck(mode, state, count);
      setDeck(newDeck);
      setCurrentIndex(0);
      setSelectedOption(null);
      setSpellingInput('');
      setSpellingHintShown(false);
      setStatus('idle');
      setHasRetriedCurrent(false);
      setLastReward(null);
      setInspectVocabId(null);
      setSessionCoins(0);
      setSessionXp(0);
      setSessionCorrect(0);
      setSessionTotal(0);
      setSessionDiscoveredIds([]);
      setRushSecondsLeft(90);
      setPhase('playing');
      playBellChime(state.soundEnabled);
    },
    [state]
  );

  // Auto-launch shift when launched via Start Brewing / Rush / Mistake Drill buttons
  useEffect(() => {
    setSelectedMode(initialMode);
    if (autoStartKey > 0 && autoStartKey !== lastAutoStartRef.current) {
      lastAutoStartRef.current = autoStartKey;
      startShift(initialMode);
    }
  }, [initialMode, autoStartKey, startShift]);

  // Countdown for Vocabulary Rush
  useEffect(() => {
    if (phase !== 'playing' || !isRushMode) return;
    if (rushSecondsLeft <= 0) {
      onRecordRushBest(sessionCorrect);
      playCelebrationChime(state.soundEnabled);
      setPhase('summary');
      return;
    }
    const timer = window.setInterval(() => {
      setRushSecondsLeft((s) => s - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, isRushMode, rushSecondsLeft, sessionCorrect, onRecordRushBest, state.soundEnabled]);

  const currentQuestion = deck[currentIndex];
  const customer = currentQuestion?.customerId
    ? CUSTOMER_MAP[currentQuestion.customerId]
    : undefined;

  const mistakeCountAvailable = useMemo(
    () =>
      Object.entries(state.mistakeCounts).filter(
        ([id, cnt]) => cnt > 0 && !state.masteredVocabIds.includes(id)
      ).length,
    [state.mistakeCounts, state.masteredVocabIds]
  );

  const handleSelectOption = (optionIdx: number) => {
    if (!currentQuestion || status === 'resolved') return;

    setSelectedOption(optionIdx);
    const isCorrect = optionIdx === currentQuestion.correctIndex;

    if (isCorrect) {
      const reward = onRecordAnswer(currentQuestion, true, hasRetriedCurrent, isRushMode);
      setLastReward({
        coins: reward.coinsAwarded,
        xp: reward.xpAwarded,
        streakBonus: reward.streakBonus,
      });
      setSessionCoins((c) => c + reward.coinsAwarded);
      setSessionXp((x) => x + reward.xpAwarded);
      if (!hasRetriedCurrent) {
        setSessionCorrect((n) => n + 1);
        setSessionTotal((t) => t + 1);
      }
      setSessionDiscoveredIds((prev) =>
        Array.from(new Set([...prev, ...currentQuestion.vocabIds]))
      );
      setStatus('resolved');
      playCorrectChime(state.soundEnabled);

      // In Vocabulary Rush, auto-advance smoothly after a brief beat
      if (isRushMode) {
        window.setTimeout(() => {
          if (currentIndex + 1 < deck.length) {
            setCurrentIndex((i) => i + 1);
            setSelectedOption(null);
            setStatus('idle');
            setHasRetriedCurrent(false);
            setLastReward(null);
          } else {
            onRecordRushBest(sessionCorrect + (!hasRetriedCurrent ? 1 : 0));
            setPhase('summary');
          }
        }, 650);
      }
    } else {
      if (!hasRetriedCurrent) {
        onRecordAnswer(currentQuestion, false, false, isRushMode);
        setSessionTotal((t) => t + 1);
      }
      playWrongTone(state.soundEnabled);
      if (isRushMode) {
        // In Rush mode show brief feedback and let them try or skip
        setStatus('wrong_retry');
      } else {
        setStatus('wrong_retry');
      }
    }
  };

  const handleRetry = () => {
    setSelectedOption(null);
    setSpellingInput('');
    setStatus('idle');
    setHasRetriedCurrent(true);
  };

  const handleSubmitSpelling = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentQuestion || !currentQuestion.targetWordId || status === 'resolved') return;
    const targetEntry = VOCAB_MAP[currentQuestion.targetWordId];
    if (!targetEntry) return;

    const clean = (s: string) => s.trim().toLowerCase().replace(/[\s-]+/g, '');
    const isCorrect = clean(spellingInput) === clean(targetEntry.word);

    if (isCorrect) {
      const reward = onRecordAnswer(currentQuestion, true, hasRetriedCurrent, false);
      setLastReward({
        coins: reward.coinsAwarded,
        xp: reward.xpAwarded,
        streakBonus: reward.streakBonus,
      });
      setSessionCoins((c) => c + reward.coinsAwarded);
      setSessionXp((x) => x + reward.xpAwarded);
      if (!hasRetriedCurrent) {
        setSessionCorrect((n) => n + 1);
        setSessionTotal((t) => t + 1);
      }
      setSessionDiscoveredIds((prev) =>
        Array.from(new Set([...prev, ...currentQuestion.vocabIds]))
      );
      setStatus('resolved');
      playCorrectChime(state.soundEnabled);
      speakWord(targetEntry.word);
    } else {
      if (!hasRetriedCurrent) {
        onRecordAnswer(currentQuestion, false, false, false);
        setSessionTotal((t) => t + 1);
      }
      playWrongTone(state.soundEnabled);
      setStatus('wrong_retry');
    }
  };

  const handleRevealAndSkip = () => {
    if (!currentQuestion) return;
    if (isSpellingMode && currentQuestion.targetWordId && VOCAB_MAP[currentQuestion.targetWordId]) {
      setSpellingInput(VOCAB_MAP[currentQuestion.targetWordId].word);
    }
    setSelectedOption(currentQuestion.correctIndex);
    setStatus('resolved');
    setLastReward({ coins: 0, xp: 0, streakBonus: 0 });
    setSessionDiscoveredIds((prev) =>
      Array.from(new Set([...prev, ...currentQuestion.vocabIds]))
    );
  };

  const handleNextQuestion = () => {
    setInspectVocabId(null);
    if (currentIndex + 1 < deck.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setSpellingInput('');
      setSpellingHintShown(false);
      setStatus('idle');
      setHasRetriedCurrent(false);
      setLastReward(null);
      playBellChime(state.soundEnabled);
    } else {
      if (isRushMode) {
        onRecordRushBest(sessionCorrect);
      }
      playCelebrationChime(state.soundEnabled);
      setPhase('summary');
    }
  };

  useEffect(() => {
    if (
      phase === 'playing' &&
      isListeningMode &&
      status === 'idle' &&
      state.soundEnabled &&
      currentQuestion?.targetWordId &&
      VOCAB_MAP[currentQuestion.targetWordId]
    ) {
      const tid = window.setTimeout(() => {
        speakWord(VOCAB_MAP[currentQuestion.targetWordId!].word);
      }, 220);
      return () => window.clearTimeout(tid);
    }
  }, [phase, isListeningMode, status, currentIndex, currentQuestion, state.soundEnabled]);

  const handleHighlightClick = (wordLower: string) => {
    const matched = currentQuestion?.vocabIds.find(
      (id) =>
        id.toLowerCase() === wordLower ||
        VOCAB_MAP[id]?.word.toLowerCase() === wordLower ||
        wordLower.startsWith(id.toLowerCase())
    );
    if (matched) {
      setInspectVocabId(matched);
    }
  };

  // ========================
  // PHASE 1: XP QUIZ LAUNCHER
  // ========================
  if (phase === 'menu') {
    const levelInfo = getLevelInfo(state.xp);
    return (
      <div className="space-y-6">
        <section className="space-y-5">
          <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5A7A60]">
                <span>Vocabulary Consolidation</span>
                <span aria-hidden="true">·</span>
                <span>Level {levelInfo.level}: {levelInfo.title}</span>
                <span aria-hidden="true">·</span>
                <span>{state.discoveredVocabIds.length} Words Discovered</span>
              </div>
              <h1 className="mt-1.5 font-display text-3xl font-bold text-[#3D2C20]">
                Word Mastery & Bonus XP Quizzes
              </h1>
              <p className="mt-1.5 text-sm text-[#5C4636] leading-relaxed">
                Test and reinforce the B2–C1 words you discovered while cooking in your Café
                Counter. Earn extra Barista XP to level up and clear your mistake queue!
              </p>
            </div>
            <button
              type="button"
              onClick={() => startShift('mixed')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-sm font-semibold whitespace-nowrap cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <Shuffle className="w-4 h-4" />
              <span>Start Random Mixed Quiz</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => startShift('serve')}
              className="text-left bg-[#FFFDF9] hover:bg-[#F8F3EA] border border-[#E5D8C5] rounded-2xl p-5 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#5A7A60]">Express Counter</span>
                  <Coffee className="w-4 h-4 text-[#7C5C46]" />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#3D2C20]">
                  Quick Order Match
                </h3>
                <p className="mt-1.5 text-xs text-[#5C4636] leading-relaxed">
                  Match descriptive customer requests to the right menu item in 4 choices.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#5A7A60]">
                <span>Practise 8 prompts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => startShift('meaning')}
              className="text-left bg-[#FFFDF9] hover:bg-[#F8F3EA] border border-[#E5D8C5] rounded-2xl p-5 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#7C5C46]">Word Review</span>
                  <Sparkles className="w-4 h-4 text-[#5A7A60]" />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#3D2C20]">
                  What’s the Meaning?
                </h3>
                <p className="mt-1.5 text-xs text-[#5C4636] leading-relaxed">
                  Test your recall of encountered B2–C1 vocabulary definitions in context.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#5A7A60]">
                <span>Practise 8 prompts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => startShift('complete')}
              className="text-left bg-[#FFFDF9] hover:bg-[#F8F3EA] border border-[#E5D8C5] rounded-2xl p-5 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#7C5C46]">Collocation</span>
                  <Coffee className="w-4 h-4 text-[#5A7A60]" />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#3D2C20]">
                  Perfect the Order
                </h3>
                <p className="mt-1.5 text-xs text-[#5C4636] leading-relaxed">
                  Fill in the most precise vocabulary word inside unfinished café notes.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#5A7A60]">
                <span>Practise 8 prompts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => startShift('spelling')}
              className="text-left bg-[#FFFDF9] hover:bg-[#F8F3EA] border border-[#E5D8C5] rounded-2xl p-5 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#5A7A60]">Active Recall</span>
                  <Keyboard className="w-4 h-4 text-[#5A7A60]" />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#3D2C20]">
                  Spelling Recall
                </h3>
                <p className="mt-1.5 text-xs text-[#5C4636] leading-relaxed">
                  Read the Chinese & English meaning, then type the exact B2–C1 word from memory.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#5A7A60]">
                <span>Spell 8 words</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => startShift('listening')}
              className="text-left bg-[#FFFDF9] hover:bg-[#F8F3EA] border border-[#E5D8C5] rounded-2xl p-5 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#7C5C46]">Audio Ear Training</span>
                  <Headphones className="w-4 h-4 text-[#7C5C46]" />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#3D2C20]">
                  Listen & Match
                </h3>
                <p className="mt-1.5 text-xs text-[#5C4636] leading-relaxed">
                  Hear a spoken MUET vocabulary word and match it to its accurate definition.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#5A7A60]">
                <span>Practise 8 prompts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => startShift('rush')}
              className="text-left bg-[#FFFDF9] hover:bg-[#F8F3EA] border border-[#E5D8C5] rounded-2xl p-5 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#B6783A]">90s XP Sprint</span>
                  <Zap className="w-4 h-4 text-[#C88A4B]" />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#3D2C20]">
                  Vocabulary Rush
                </h3>
                <p className="mt-1.5 text-xs text-[#5C4636] leading-relaxed">
                  Rapid-fire word review against a 90s clock. Best score: {state.rushBestScore}.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#B6783A]">
                <span>Start 90s Word Rush</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => startShift('mistakes')}
              className="text-left bg-[#FAF2EC] hover:bg-[#F4E6DB] border border-[#E7CFC3] rounded-2xl p-5 transition-colors flex flex-col justify-between cursor-pointer md:col-span-2 lg:col-span-3"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#9A4E37]">
                    Personalized Mistake Builder
                  </span>
                  <RotateCcw className="w-4 h-4 text-[#9A4E37]" />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#3D2C20]">
                  Targeted Weak-Word Review ({mistakeCountAvailable} words queued · 3× streak
                  auto-masters)
                </h3>
                <p className="mt-1.5 text-xs text-[#6B4235] leading-relaxed">
                  Revisit words you missed in the kitchen or quizzes. Answer a word right 3 times on
                  the first try to promote it automatically to Mastered!
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#9A4E37]">
                <span>Start Mistake Drill</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ========================
  // PHASE 3: SHIFT SUMMARY
  // ========================
  if (phase === 'summary' || !currentQuestion) {
    const accuracy =
      sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 100;
    return (
      <div className="max-w-3xl mx-auto bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-4 border-b border-[#EFE6D8] pb-5">
          <img
            src="/src/assets/images/barista_latte_mascot_1797062032925.jpg"
            alt="Word Café Latte Emblem"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover border border-[#E5D8C5]"
          />
          <div>
            <p className="text-xs font-semibold text-[#5A7A60]">
              {isRushMode ? '90-Second Vocabulary Rush Complete' : 'Café Shift Complete'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3D2C20]">
              Wonderful Brewing, {state.nickname}!
            </h1>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 rounded-xl bg-[#FAF7F2]">
            <p className="font-mono-num text-2xl font-semibold text-[#3D2C20]">
              {sessionCorrect}/{sessionTotal}
            </p>
            <p className="text-xs text-[#7C5C46] mt-1">First-Try Score</p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF7F2]">
            <p className="font-mono-num text-2xl font-semibold text-[#3D2C20]">{accuracy}%</p>
            <p className="text-xs text-[#7C5C46] mt-1">Shift Accuracy</p>
          </div>
          <div className="p-4 rounded-xl bg-[#FDF5E9]">
            <p className="font-mono-num text-2xl font-semibold text-[#8A5A2B]">
              +{sessionCoins}
            </p>
            <p className="text-xs text-[#8A5A2B] mt-1">Coins Earned</p>
          </div>
          <div className="p-4 rounded-xl bg-[#EDF2EC]">
            <p className="font-mono-num text-2xl font-semibold text-[#445F49]">
              +{sessionXp}
            </p>
            <p className="text-xs text-[#445F49] mt-1">Barista XP</p>
          </div>
        </div>

        {sessionDiscoveredIds.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#EFE6D8]">
            <p className="text-xs font-semibold text-[#7C5C46] mb-3">
              Words Logged to Your Vocabulary Journal ({sessionDiscoveredIds.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {sessionDiscoveredIds.map((id) => {
                const entry = VOCAB_MAP[id];
                if (!entry) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setInspectVocabId(id)}
                    className="px-3 py-1.5 rounded-lg bg-[#F3EDE2] hover:bg-[#EAE0D0] text-xs font-medium text-[#3D2C20] transition-colors cursor-pointer"
                  >
                    {entry.word} · {entry.cefr}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {inspectVocabId && VOCAB_MAP[inspectVocabId] && (
          <div className="mt-5">
            <VocabEntryCard
              entry={VOCAB_MAP[inspectVocabId]}
              isBookmarked={state.bookmarkedVocabIds.includes(inspectVocabId)}
              isMastered={state.masteredVocabIds.includes(inspectVocabId)}
              mistakeCount={state.mistakeCounts[inspectVocabId] || 0}
              onToggleBookmark={onToggleBookmark}
              onToggleMastered={onToggleMastered}
              onClose={() => setInspectVocabId(null)}
            />
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => startShift(selectedMode)}
            className="px-5 py-3 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Play Again
          </button>
          <button
            type="button"
            onClick={() => setPhase('menu')}
            className="px-5 py-3 rounded-xl bg-[#F3EDE2] hover:bg-[#EAE0D0] text-[#3D2C20] text-sm font-medium border border-[#DFD0BA] transition-colors cursor-pointer"
          >
            Switch Mode
          </button>
        </div>
      </div>
    );
  }

  // ========================
  // PHASE 2: ACTIVE GAMEPLAY
  // ========================
  const modeDisplayLabel = isSpellingMode
    ? 'Spelling Recall'
    : isListeningMode
      ? 'Listen & Match'
      : currentQuestion.mode === 'serve'
        ? 'Serve Your Customer'
        : currentQuestion.mode === 'meaning'
          ? 'What’s the Meaning?'
          : 'Perfect the Order';

  const progressPct = Math.round(((currentIndex + (status === 'resolved' ? 1 : 0)) / deck.length) * 100);
  const spellingTarget =
    isSpellingMode && currentQuestion.targetWordId
      ? VOCAB_MAP[currentQuestion.targetWordId]
      : undefined;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Shift Bar */}
      <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPhase('menu')}
            className="text-xs font-medium text-[#6F5643] hover:text-[#3D2C20] underline underline-offset-2 cursor-pointer"
          >
            End Shift
          </button>
          <span aria-hidden="true" className="text-[#C8B296]">|</span>
          <span className="text-xs font-semibold text-[#3D2C20]">{modeDisplayLabel}</span>
          <span aria-hidden="true" className="text-[#C8B296]">·</span>
          <span className="font-mono-num text-xs text-[#6F5643]">
            CEFR {currentQuestion.cefr}
          </span>
        </div>

        <div className="flex items-center gap-4 font-mono-num text-xs">
          {isRushMode ? (
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                rushSecondsLeft <= 10 ? 'text-[#B24737]' : 'text-[#3D2C20]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{rushSecondsLeft}s left</span>
            </span>
          ) : (
            <span className="text-[#6F5643]">
              Question {currentIndex + 1} / {deck.length}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[#8A5A2B] font-semibold">
            <Flame className="w-3.5 h-3.5" />
            <span>{state.currentConsecutiveStreak} streak</span>
          </span>
          <span className="text-[#3D2C20] font-semibold">{state.coins} Coins</span>
        </div>
      </div>

      {!isRushMode && (
        <div className="h-1.5 w-full bg-[#EFE6D8] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#5A7A60] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Main Question Stage */}
      <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Customer Header for Serve/Complete modes */}
        {customer && (
          <div className="flex items-center gap-3.5 pb-4 mb-5 border-b border-[#EFE6D8]">
            {customer.portrait ? (
              <img
                src={customer.portrait}
                alt={customer.name}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover border border-[#DFD0BA]"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[#F3EDE2] border border-[#DFD0BA] flex items-center justify-center font-display text-lg font-bold text-[#5A7A60]">
                {customer.name[0]}
              </div>
            )}
            <div>
              <p className="font-display text-lg font-semibold text-[#3D2C20]">
                {customer.name}
              </p>
              <p className="text-xs text-[#7C5C46]">
                {customer.role} · {customer.personality}
              </p>
            </div>
          </div>
        )}

        {/* Prompt */}
        <div>
          {currentQuestion.mode === 'serve' ? (
            <p className="font-display text-xl sm:text-2xl text-[#3D2C20] leading-snug">
              “
              {renderHighlightedPrompt(
                currentQuestion.prompt,
                currentQuestion.highlightWords,
                status === 'resolved' ? handleHighlightClick : undefined
              )}
              ”
            </p>
          ) : isListeningMode && currentQuestion.targetWordId && VOCAB_MAP[currentQuestion.targetWordId] ? (
            <div className="space-y-4">
              <p className="font-display text-lg sm:text-xl text-[#3D2C20]">
                {currentQuestion.prompt}
              </p>
              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#DFD0BA] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakWord(VOCAB_MAP[currentQuestion.targetWordId!].word)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-sm font-semibold cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Play Spoken Word</span>
                  </button>
                  <span className="font-mono-num text-xs text-[#7C5C46]">
                    {status === 'resolved'
                      ? `${VOCAB_MAP[currentQuestion.targetWordId].word} · ${VOCAB_MAP[currentQuestion.targetWordId].ipa}`
                      : 'Word hidden — listen & match meaning'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {currentQuestion.targetWordId &&
                VOCAB_MAP[currentQuestion.targetWordId] &&
                !isSpellingMode && (
                  <div className="flex items-center gap-2 text-xs text-[#7C5C46]">
                    <span className="font-mono-num">
                      {VOCAB_MAP[currentQuestion.targetWordId].ipa}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakWord(VOCAB_MAP[currentQuestion.targetWordId!].word)}
                      className="inline-flex items-center gap-1 text-[#5A7A60] hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Pronounce</span>
                    </button>
                  </div>
                )}
              {isSpellingMode && spellingTarget && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#7C5C46]">
                  <span className="font-mono-num">{spellingTarget.ipa}</span>
                  <button
                    type="button"
                    onClick={() => speakWord(spellingTarget.word)}
                    className="inline-flex items-center gap-1 text-[#5A7A60] hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Hear Audio Clue</span>
                  </button>
                </div>
              )}
              <p className="font-display text-xl sm:text-2xl text-[#3D2C20] leading-snug">
                {renderHighlightedPrompt(
                  currentQuestion.prompt,
                  currentQuestion.highlightWords,
                  status === 'resolved' ? handleHighlightClick : undefined
                )}
              </p>
            </div>
          )}

          {status === 'resolved' && (
            <p className="mt-2 text-xs text-[#7C5C46]">
              Tip: Click any highlighted word above or inspect the full vocabulary cards below.
            </p>
          )}
        </div>

        {/* Spelling Active Recall Input OR 4 Answer Choices */}
        {isSpellingMode && spellingTarget ? (
          <form onSubmit={handleSubmitSpelling} className="mt-6 space-y-4">
            <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5D8C5] flex flex-wrap items-center justify-between gap-3">
              <div className="font-mono-num text-sm tracking-widest text-[#5C4636]">
                {spellingTarget.word
                  .split('')
                  .map((ch, idx, arr) => {
                    if (ch === '-' || ch === ' ') return ch;
                    if (status === 'resolved') return ch;
                    if (spellingHintShown && (idx === 0 || idx === arr.length - 1)) return ch;
                    return '_';
                  })
                  .join(' ')}{' '}
                <span className="text-xs tracking-normal text-[#7C5C46] ml-2">
                  ({spellingTarget.word.length} letters)
                </span>
              </div>

              {status !== 'resolved' && !spellingHintShown && (
                <button
                  type="button"
                  onClick={() => setSpellingHintShown(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#DFD0BA] text-xs font-semibold text-[#7C5C46] hover:text-[#3D2C20] cursor-pointer"
                >
                  Reveal First & Last Letter
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                autoFocus
                disabled={status === 'resolved' || status === 'wrong_retry'}
                value={spellingInput}
                onChange={(e) => setSpellingInput(e.target.value)}
                placeholder="Type the English MUET word..."
                className="flex-1 px-4 py-3 rounded-xl bg-[#FAF7F2] border-2 border-[#DFD0BA] focus:border-[#5A7A60] focus:outline-none text-base font-medium text-[#3D2C20] disabled:opacity-75"
              />
              {status === 'idle' && (
                <button
                  type="submit"
                  disabled={!spellingInput.trim()}
                  className="px-6 py-3 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] disabled:bg-[#C6D1C8] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Check Spelling
                </button>
              )}
            </div>
          </form>
        ) : (
          <div
            className={`mt-6 grid gap-3 ${
              currentQuestion.mode === 'serve'
                ? 'grid-cols-1 sm:grid-cols-2'
                : 'grid-cols-1'
            }`}
          >
            {currentQuestion.options.map((opt, idx) => {
              const letter = ['A', 'B', 'C', 'D'][idx];
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctIndex;

              let cardClasses =
                'bg-[#FAF7F2] border-[#E5D8C5] text-[#3D2C20] hover:bg-[#F2ECE1] hover:border-[#CBB69A]';

              if (status === 'resolved') {
                if (isCorrect) {
                  cardClasses = 'bg-[#EDF2EC] border-[#5A7A60] text-[#2F4634] font-semibold';
                } else if (isSelected && !isCorrect) {
                  cardClasses = 'bg-[#FAF0EC] border-[#B95A42] text-[#7D3523]';
                } else {
                  cardClasses = 'bg-[#FAF7F2] border-[#EFE6D8] text-[#8D735D] opacity-70';
                }
              } else if (status === 'wrong_retry' && isSelected) {
                cardClasses = 'bg-[#FAF0EC] border-[#B95A42] text-[#7D3523]';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={status === 'resolved' || status === 'wrong_retry'}
                  onClick={() => handleSelectOption(idx)}
                  className={`p-4 rounded-xl border text-left flex items-center gap-3.5 transition-all duration-150 cursor-pointer disabled:cursor-default ${cardClasses}`}
                >
                  {opt.visual ? (
                    <div className="w-12 h-12 rounded-xl bg-[#FFFDF9] border border-[#E5D8C5] flex items-center justify-center shrink-0">
                      <MenuDrinkSvg visual={opt.visual} className="w-10 h-10" />
                    </div>
                  ) : (
                    <span className="w-8 h-8 rounded-lg bg-[#FFFDF9] border border-[#DFD0BA] flex items-center justify-center font-mono-num text-xs font-semibold shrink-0">
                      {letter}
                    </span>
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-mono-num text-[#7C5C46] mr-1.5">
                      {opt.visual ? `${letter}.` : ''}
                    </span>
                    <span className="text-sm sm:text-base">{opt.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Wrong Answer Feedback + Retry Option */}
        {status === 'wrong_retry' && (
          <div className="mt-6 p-4 sm:p-5 rounded-xl bg-[#FAF0EC] border border-[#E6C4BA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#8A3B28]">
                Not quite the right match — give it another look!
              </p>
              <p className="text-xs text-[#6B4235] mt-1">
                Notice the key vocabulary clues in the request. Missed words are logged to your
                Personalized Vocabulary Builder for future practice.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#9A4E37] hover:bg-[#823F2B] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
              <button
                type="button"
                onClick={handleRevealAndSkip}
                className="px-3.5 py-2 rounded-lg bg-[#FFFDF9] border border-[#DFD0BA] text-xs font-medium text-[#5C4636] hover:text-[#3D2C20] transition-colors cursor-pointer whitespace-nowrap"
              >
                Show Answer
              </button>
            </div>
          </div>
        )}

        {/* Correct / Resolved Explanation + Vocabulary Breakdown */}
        {status === 'resolved' && !isRushMode && (
          <div className="mt-6 space-y-5 pt-5 border-t border-[#EFE6D8]">
            <div className="p-4 sm:p-5 rounded-xl bg-[#EDF2EC] border border-[#C6D6C8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#3B5941]">
                  <span>
                    {lastReward && lastReward.coins > 0
                      ? 'Order Served Correctly!'
                      : 'Answer Revealed'}
                  </span>
                  {lastReward && lastReward.coins > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">
                        +{lastReward.coins} Coins · +{lastReward.xp} XP
                        {lastReward.streakBonus > 0
                          ? ` (incl. +${lastReward.streakBonus} streak bonus)`
                          : ''}
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-[#2F4634] leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {currentIndex + 1 < deck.length ? 'Next Customer' : 'Finish Shift'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Vocabulary Breakdown */}
            <div>
              <h3 className="text-xs font-semibold text-[#7C5C46] mb-3">
                Vocabulary Used in This Request (Saved to My Vocabulary)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentQuestion.vocabIds.map((id) => {
                  const entry = VOCAB_MAP[id];
                  if (!entry) return null;
                  return (
                    <div
                      key={id}
                      onClick={() => setInspectVocabId(id)}
                      className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5D8C5] hover:border-[#C8B296] transition-colors cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display font-semibold text-base text-[#3D2C20]">
                          {entry.word}
                        </span>
                        <span className="font-mono-num text-xs text-[#7C5C46]">
                          {entry.ipa} · {entry.cefr}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A7A60] mt-0.5">{entry.chinese}</p>
                      <p className="text-xs text-[#5C4636] mt-1.5 leading-relaxed">
                        {entry.definition}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {inspectVocabId && VOCAB_MAP[inspectVocabId] && (
              <VocabEntryCard
                entry={VOCAB_MAP[inspectVocabId]}
                isBookmarked={state.bookmarkedVocabIds.includes(inspectVocabId)}
                isMastered={state.masteredVocabIds.includes(inspectVocabId)}
                mistakeCount={state.mistakeCounts[inspectVocabId] || 0}
                onToggleBookmark={onToggleBookmark}
                onToggleMastered={onToggleMastered}
                onClose={() => setInspectVocabId(null)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
