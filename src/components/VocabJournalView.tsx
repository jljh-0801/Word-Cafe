import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Search,
  Volume2,
} from 'lucide-react';
import { VOCAB_BANK, VOCAB_MAP } from '../data/vocabBank';
import { CefrLevel, PlayerState, VocabEntry } from '../types/game';
import { playCorrectChime, playWrongTone, speakWord } from '../utils/sound';
import { VocabEntryCard } from './VocabDetailModal';

interface VocabJournalViewProps {
  state: PlayerState;
  onToggleBookmark: (id: string) => void;
  onToggleMastered: (id: string, forceMaster?: boolean) => void;
  onLaunchMistakeDrill: () => void;
}

type StatusFilter = 'discovered' | 'all' | 'revise' | 'mistakes' | 'bookmarked' | 'mastered';

export const VocabJournalView: React.FC<VocabJournalViewProps> = ({
  state,
  onToggleBookmark,
  onToggleMastered,
  onLaunchMistakeDrill,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('discovered');
  const [cefrFilter, setCefrFilter] = useState<'all' | CefrLevel>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    state.discoveredVocabIds[0] || VOCAB_BANK[0].id
  );

  // Built-in Revision Quiz state
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizDeck, setQuizDeck] = useState<VocabEntry[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoices, setQuizChoices] = useState<VocabEntry[]>([]);
  const [quizChosenId, setQuizChosenId] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const discoveredSet = useMemo(
    () => new Set(state.discoveredVocabIds),
    [state.discoveredVocabIds]
  );
  const masteredSet = useMemo(
    () => new Set(state.masteredVocabIds),
    [state.masteredVocabIds]
  );
  const bookmarkedSet = useMemo(
    () => new Set(state.bookmarkedVocabIds),
    [state.bookmarkedVocabIds]
  );

  const discoveredCount = state.discoveredVocabIds.length;
  const masteredCount = state.masteredVocabIds.length;
  const toReviseCount = Math.max(0, discoveredCount - masteredCount);
  const mistakeIds = useMemo(
    () =>
      Object.entries(state.mistakeCounts)
        .filter(([id, cnt]) => cnt > 0 && !masteredSet.has(id))
        .sort((a, b) => b[1] - a[1])
        .map(([id]) => id),
    [state.mistakeCounts, masteredSet]
  );

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VOCAB_BANK.filter((entry) => {
      if (statusFilter === 'discovered' && !discoveredSet.has(entry.id)) return false;
      if (
        statusFilter === 'revise' &&
        (!discoveredSet.has(entry.id) || masteredSet.has(entry.id))
      ) {
        return false;
      }
      if (statusFilter === 'mistakes' && !mistakeIds.includes(entry.id)) return false;
      if (statusFilter === 'bookmarked' && !bookmarkedSet.has(entry.id)) return false;
      if (statusFilter === 'mastered' && !masteredSet.has(entry.id)) return false;
      if (cefrFilter !== 'all' && entry.cefr !== cefrFilter) return false;
      if (q) {
        const hay = `${entry.word} ${entry.definition} ${entry.chinese} ${entry.synonyms.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    statusFilter,
    cefrFilter,
    searchQuery,
    discoveredSet,
    masteredSet,
    bookmarkedSet,
    mistakeIds,
  ]);

  const activeEntry = VOCAB_MAP[selectedId] || filteredWords[0] || VOCAB_BANK[0];

  const prepareChoicesFor = (target: VocabEntry) => {
    const distractors = VOCAB_BANK.filter((v) => v.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [target, ...distractors].sort(() => Math.random() - 0.5);
  };

  const startRevisionQuiz = () => {
    // Prioritise mistakes & unmastered discovered words
    const priorityPool = [
      ...mistakeIds.map((id) => VOCAB_MAP[id]).filter(Boolean),
      ...state.discoveredVocabIds
        .filter((id) => !masteredSet.has(id) && !mistakeIds.includes(id))
        .map((id) => VOCAB_MAP[id])
        .filter(Boolean),
      ...VOCAB_BANK.filter((v) => discoveredSet.has(v.id)),
    ];
    const unique: VocabEntry[] = [];
    const seen = new Set<string>();
    for (const item of priorityPool) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        unique.push(item);
      }
      if (unique.length >= 6) break;
    }
    const deck = unique.length > 0 ? unique : VOCAB_BANK.slice(0, 6);
    setQuizDeck(deck);
    setQuizIndex(0);
    setQuizScore(0);
    setQuizChosenId(null);
    setQuizChoices(prepareChoicesFor(deck[0]));
    setQuizOpen(true);
  };

  const handleQuizAnswer = (choiceId: string) => {
    if (quizChosenId) return;
    const target = quizDeck[quizIndex];
    setQuizChosenId(choiceId);
    if (choiceId === target.id) {
      setQuizScore((s) => s + 1);
      onToggleMastered(target.id, true);
      playCorrectChime(state.soundEnabled);
    } else {
      playWrongTone(state.soundEnabled);
    }
  };

  const handleQuizNext = () => {
    if (quizIndex + 1 < quizDeck.length) {
      const next = quizIndex + 1;
      setQuizIndex(next);
      setQuizChosenId(null);
      setQuizChoices(prepareChoicesFor(quizDeck[next]));
    } else {
      setQuizOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Collection Tracker */}
      <section className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#7C5C46]">
            Personal MUET Notebook · B2 to C1 Lexicon
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#3D2C20]">
            My Vocabulary Collection
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-[#5C4636]">
            <span>
              Total words discovered:{' '}
              <strong className="font-mono-num text-[#3D2C20]">{discoveredCount}</strong> /{' '}
              <span className="font-mono-num">{VOCAB_BANK.length}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Words mastered:{' '}
              <strong className="font-mono-num text-[#445F49]">{masteredCount}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Words to revise:{' '}
              <strong className="font-mono-num text-[#9A4E37]">{toReviseCount}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={startRevisionQuiz}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Start Revision Quiz</span>
          </button>

          {mistakeIds.length > 0 && (
            <button
              type="button"
              onClick={onLaunchMistakeDrill}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FAF2EC] hover:bg-[#F4E6DB] text-[#9A4E37] border border-[#E7CFC3] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Practice {mistakeIds.length} Mistake Words</span>
            </button>
          )}
        </div>
      </section>

      {/* Inline Revision Quiz Drawer */}
      {quizOpen && quizDeck[quizIndex] && (
        <section className="bg-[#FFFDF9] border border-[#5A7A60] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EFE6D8]">
            <div>
              <p className="text-xs font-semibold text-[#5A7A60]">
                Journal Revision Quiz · Question {quizIndex + 1} of {quizDeck.length}
              </p>
              <h2 className="font-display text-xl font-semibold text-[#3D2C20] mt-1">
                Which word matches this meaning?
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono-num">
              <span className="text-[#5A7A60] font-semibold">Score: {quizScore}</span>
              <button
                type="button"
                onClick={() => setQuizOpen(false)}
                className="text-[#6F5643] hover:text-[#3D2C20] underline cursor-pointer"
              >
                Close Quiz
              </button>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-base text-[#3D2C20] font-medium">
              “{quizDeck[quizIndex].definition}”
            </p>
            <p className="text-xs text-[#7C5C46] mt-1">
              Part of speech: {quizDeck[quizIndex].partOfSpeech} · Chinese hint:{' '}
              {quizDeck[quizIndex].chinese}
            </p>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {quizChoices.map((choice) => {
                const isTarget = choice.id === quizDeck[quizIndex].id;
                const isSelected = quizChosenId === choice.id;
                let cls =
                  'bg-[#FAF7F2] border-[#E5D8C5] text-[#3D2C20] hover:bg-[#F2ECE1]';
                if (quizChosenId) {
                  if (isTarget) {
                    cls = 'bg-[#EDF2EC] border-[#5A7A60] text-[#2F4634] font-semibold';
                  } else if (isSelected) {
                    cls = 'bg-[#FAF0EC] border-[#B95A42] text-[#7D3523]';
                  } else {
                    cls = 'bg-[#FAF7F2] border-[#EFE6D8] opacity-60';
                  }
                }
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={Boolean(quizChosenId)}
                    onClick={() => handleQuizAnswer(choice.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="font-display text-base">{choice.word}</span>
                    <span className="ml-2 font-mono-num text-xs text-[#7C5C46]">
                      {choice.ipa}
                    </span>
                  </button>
                );
              })}
            </div>

            {quizChosenId && (
              <div className="mt-4 flex items-center justify-between gap-4 pt-3 border-t border-[#EFE6D8]">
                <p className="text-xs text-[#5C4636]">
                  {quizChosenId === quizDeck[quizIndex].id
                    ? `Correct! "${quizDeck[quizIndex].word}" has been marked as Mastered.`
                    : `The answer is "${quizDeck[quizIndex].word}" (${quizDeck[quizIndex].ipa}).`}
                </p>
                <button
                  type="button"
                  onClick={handleQuizNext}
                  className="px-4 py-2 rounded-lg bg-[#5A7A60] hover:bg-[#49664E] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {quizIndex + 1 < quizDeck.length ? 'Next Word' : 'Finish Revision'}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Filter Toolbar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#F3EDE2] rounded-xl">
          {(
            [
              { id: 'discovered', label: `Discovered (${discoveredCount})` },
              { id: 'revise', label: `To Revise (${toReviseCount})` },
              { id: 'mistakes', label: `Mistakes (${mistakeIds.length})` },
              { id: 'bookmarked', label: `Bookmarked (${state.bookmarkedVocabIds.length})` },
              { id: 'mastered', label: `Mastered (${masteredCount})` },
              { id: 'all', label: `Full Lexicon (${VOCAB_BANK.length})` },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#FFFDF9] text-[#3D2C20] shadow-sm font-semibold'
                  : 'text-[#6F5643] hover:text-[#3D2C20]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F3EDE2] rounded-xl">
            {(['all', 'B2', 'B2+', 'C1'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setCefrFilter(lvl)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  cefrFilter === lvl
                    ? 'bg-[#FFFDF9] text-[#3D2C20] shadow-sm font-semibold'
                    : 'text-[#6F5643] hover:text-[#3D2C20]'
                }`}
              >
                {lvl === 'all' ? 'All CEFR' : lvl}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#8D735D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search word or 中文..."
              className="pl-9 pr-3 py-2 text-sm bg-[#FFFDF9] border border-[#E5D8C5] rounded-xl text-[#3D2C20] placeholder-[#9C8570] focus:outline-none focus:border-[#5A7A60]"
            />
          </div>
        </div>
      </section>

      {/* Master-Detail Notebook Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#EFE6D8] flex items-center justify-between text-xs text-[#7C5C46]">
            <span>Showing {filteredWords.length} entries</span>
            <span>Click any word to inspect</span>
          </div>

          {filteredWords.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#7C5C46]">
              No vocabulary entries match this filter yet. Brew more shifts or broaden your
              filter!
            </div>
          ) : (
            <div className="divide-y divide-[#EFE6D8] max-h-[560px] overflow-y-auto">
              {filteredWords.map((entry) => {
                const isActive = activeEntry?.id === entry.id;
                const isMastered = masteredSet.has(entry.id);
                const isBookmarked = bookmarkedSet.has(entry.id);
                const mistakes = state.mistakeCounts[entry.id] || 0;

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSelectedId(entry.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      isActive ? 'bg-[#F3EDE2]' : 'hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display font-semibold text-base text-[#3D2C20]">
                          {entry.word}
                        </span>
                        <span className="font-mono-num text-[11px] text-[#7C5C46]">
                          {entry.cefr}
                        </span>
                        {mistakes > 0 && !isMastered && (
                          <span className="text-[11px] font-medium text-[#A9533B]">
                            · {mistakes} missed
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6F5643] truncate mt-0.5">
                        {entry.chinese} — {entry.definition}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 text-[#7C5C46]">
                      {isBookmarked && (
                        <Bookmark className="w-3.5 h-3.5 text-[#B6783A]" fill="currentColor" />
                      )}
                      {isMastered && (
                        <CheckCircle2 className="w-4 h-4 text-[#5A7A60]" />
                      )}
                      <Volume2
                        className="w-3.5 h-3.5 opacity-50 hover:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakWord(entry.word);
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {activeEntry && (
            <VocabEntryCard
              entry={activeEntry}
              isBookmarked={bookmarkedSet.has(activeEntry.id)}
              isMastered={masteredSet.has(activeEntry.id)}
              mistakeCount={state.mistakeCounts[activeEntry.id] || 0}
              onToggleBookmark={onToggleBookmark}
              onToggleMastered={(id) => onToggleMastered(id)}
            />
          )}
        </div>
      </section>
    </div>
  );
};
