import React from 'react';
import { Volume2, Bookmark, CheckCircle2, X } from 'lucide-react';
import { VocabEntry } from '../types/game';
import { speakWord } from '../utils/sound';

interface VocabCardProps {
  entry: VocabEntry;
  isBookmarked: boolean;
  isMastered: boolean;
  mistakeCount?: number;
  onToggleBookmark: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onClose?: () => void;
}

export const VocabEntryCard: React.FC<VocabCardProps> = ({
  entry,
  isBookmarked,
  isMastered,
  mistakeCount = 0,
  onToggleBookmark,
  onToggleMastered,
  onClose,
}) => {
  return (
    <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-5 sm:p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-[#EFE6D8] pb-4">
        <div>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h3 className="font-display text-2xl font-semibold text-[#3D2C20]">
              {entry.word}
            </h3>
            <span className="font-mono-num text-sm text-[#6F5643]">{entry.ipa}</span>
            <button
              type="button"
              onClick={() => speakWord(entry.word)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#5A7A60] hover:text-[#445F49] bg-[#F2ECE1] rounded-md transition-colors cursor-pointer"
              aria-label={`Pronounce ${entry.word}`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Listen</span>
            </button>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#7C5C46]">
            <span>{entry.partOfSpeech}</span>
            <span aria-hidden="true">·</span>
            <span>CEFR {entry.cefr}</span>
            <span aria-hidden="true">·</span>
            <span>{entry.chinese}</span>
            {mistakeCount > 0 && !isMastered && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#A9533B]">
                  Needs revision ({mistakeCount} missed)
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleBookmark(entry.id)}
            className={`p-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              isBookmarked
                ? 'bg-[#F5E9D6] border-[#D8B98E] text-[#8A5A2B]'
                : 'bg-[#FAF7F2] border-[#E5D8C5] text-[#6F5643] hover:text-[#3D2C20]'
            }`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark word'}
            title={isBookmarked ? 'Bookmarked' : 'Bookmark word'}
          >
            <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            onClick={() => onToggleMastered(entry.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isMastered
                ? 'bg-[#5A7A60] text-white border-[#5A7A60]'
                : 'bg-[#FAF7F2] text-[#3D2C20] border-[#DFD0BA] hover:bg-[#F2ECE1]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isMastered ? 'Mastered' : 'Mark Mastered'}</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-[#E5D8C5] text-[#6F5643] hover:text-[#3D2C20] hover:bg-[#F2ECE1] cursor-pointer"
              aria-label="Close word details"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-3.5 text-sm leading-relaxed">
        <div>
          <span className="block text-xs font-semibold text-[#7C5C46] mb-0.5">
            English Definition
          </span>
          <p className="text-[#3D2C20]">{entry.definition}</p>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#7C5C46] mb-0.5">
            Example in Context
          </span>
          <p className="text-[#4F3B2B] italic">“{entry.example}”</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#EFE6D8]">
          <div>
            <span className="block text-xs font-semibold text-[#7C5C46] mb-1">
              Synonyms
            </span>
            <p className="text-[#3D2C20]">{entry.synonyms.join(', ')}</p>
          </div>
          <div>
            <span className="block text-xs font-semibold text-[#7C5C46] mb-1">
              Antonyms
            </span>
            <p className="text-[#3D2C20]">{entry.antonyms.join(', ')}</p>
          </div>
          <div>
            <span className="block text-xs font-semibold text-[#7C5C46] mb-1">
              Word Family
            </span>
            <p className="text-[#3D2C20]">{entry.wordFamily.join(' · ')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
