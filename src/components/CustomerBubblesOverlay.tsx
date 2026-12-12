import React from 'react';
import { HelpCircle, Volume2 } from 'lucide-react';
import { VOCAB_MAP } from '../data/vocabBank';
import { KitchenLayout } from '../kitchen/layout';
import { ActiveCustomer } from '../kitchen/renderer';
import { speakWord } from '../utils/sound';

interface CustomerBubblesOverlayProps {
  customers: (ActiveCustomer | null)[];
  layout: KitchenLayout;
  isDragging: boolean;
  onAskHint: (slotIndex: 0 | 1 | 2) => void;
  onStudyVocab: (vocabId: string) => void;
}

export const CustomerBubblesOverlay: React.FC<CustomerBubblesOverlayProps> = ({
  customers,
  layout,
  isDragging,
  onAskHint,
  onStudyVocab,
}) => {
  const renderDialogueWithClues = (cust: ActiveCustomer) => {
    const text = cust.clarified ? cust.clarifyReply : cust.dialogue;
    const clues = cust.clues;
    if (!clues || clues.length === 0) return <span>{text}</span>;

    const escaped = clues.map((c) => c.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      const matched = clues.find((c) => c.phrase.toLowerCase() === part.toLowerCase());
      if (!matched) {
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      }
      return (
        <button
          key={idx}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            speakWord(matched.phrase);
            onStudyVocab(matched.vocabId);
          }}
          title="Click to pause & study this word (add to Notebook)"
          className="mx-0.5 px-1 py-0.2 rounded bg-[#EDF2EC] hover:bg-[#D8E7D6] text-[#2F4634] font-semibold underline decoration-[#5A7A60] decoration-dotted underline-offset-2 transition-colors cursor-pointer"
        >
          {part}
        </button>
      );
    });
  };

  return (
    <div className="absolute inset-0 z-10 pointer-events-none select-none overflow-hidden">
      {customers.map((cust, i) => {
        if (!cust || cust.leaving) return null;
        const slot = layout.customerSlots[i];
        const patiencePct = Math.max(
          0,
          Math.min(100, (cust.patience / cust.maxPatience) * 100)
        );
        const barColor =
          patiencePct > 55
            ? 'bg-emerald-500'
            : patiencePct > 25
              ? 'bg-amber-500'
              : 'bg-rose-500';

        const bubbleWidth = Math.min(slot.w + (layout.isCompact ? 6 : 18), 320);
        const bubbleLeft = Math.max(
          6,
          Math.min(layout.width - bubbleWidth - 6, slot.x + (slot.w - bubbleWidth) / 2)
        );
        const cardH = Math.min(118, Math.max(82, slot.h * 0.45));
        const portraitTopY = layout.tier1End - 10 - cardH;
        const bubbleBottom = Math.max(
          layout.height - (layout.tier1End - 22),
          layout.height - (portraitTopY - 8)
        );
        const needsBoth = cust.dishRequired && cust.drinkRequired;
        const hintStage = cust.clarified ? 2 : (cust.hintStage || 0);

        return (
          <div
            key={cust.uid}
            style={{
              left: `${bubbleLeft}px`,
              bottom: `${bubbleBottom}px`,
              width: `${bubbleWidth}px`,
              opacity: cust.arrivalX,
              transform: `translateY(${(1 - cust.arrivalX) * -8}px)`,
            }}
            className={`absolute transition-all duration-150 ${
              isDragging ? 'pointer-events-none opacity-80' : 'pointer-events-auto'
            }`}
          >
            <div className="relative bg-[#FFFDF9]/96 border-2 border-[#3A2619] rounded-xl px-2.5 py-1.5 shadow-[0_3px_0_#3A2619]">
              <div className="flex items-center justify-between gap-1 mb-0.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-display font-bold text-xs text-[#3D2C20] truncate">
                    {cust.customerName}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F3EDE2] text-[#7C5C46] shrink-0">
                    {cust.cefr}
                  </span>
                  {needsBoth && (
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-[#5C4636] shrink-0">
                      <span className={cust.dishServed ? 'text-emerald-700 font-bold' : 'opacity-65'}>
                        Dish{cust.dishServed ? '✓' : ''}
                      </span>
                      <span>·</span>
                      <span className={cust.drinkServed ? 'text-emerald-700 font-bold' : 'opacity-65'}>
                        Drink{cust.drinkServed ? '✓' : ''}
                      </span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakWord(cust.clarified ? cust.clarifyReply : cust.dialogue);
                    }}
                    title="Listen to order"
                    aria-label="Listen to order"
                    className="p-1 rounded-md bg-[#F3EDE2] hover:bg-[#E5D8C5] text-[#5C4636] cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                  </button>
                  {hintStage < 2 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAskHint(cust.slotIndex);
                      }}
                      title={
                        hintStage === 0
                          ? 'Show Chinese keyword clues first'
                          : 'Show exact dish & drink recipe'
                      }
                      className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${
                        hintStage === 0
                          ? 'bg-[#EDF2EC] hover:bg-[#D8E7D6] text-[#2F4634]'
                          : 'bg-[#E8A958] hover:bg-[#D89744] text-[#3A2619]'
                      }`}
                    >
                      <HelpCircle className="w-2.5 h-2.5" />
                      <span>{hintStage === 0 ? 'Clues' : 'Recipe'}</span>
                    </button>
                  )}
                </div>
              </div>

              {cust.reactionMessage ? (
                <p className="text-[11px] font-semibold text-[#B91C1C] leading-tight py-0.5">
                  {cust.reactionMessage}
                </p>
              ) : (
                <>
                  <p className="text-[11px] text-[#3D2C20] leading-tight">
                    {renderDialogueWithClues(cust)}
                  </p>
                  {hintStage === 1 && cust.clues.length > 0 && (
                    <div className="mt-1 px-1.5 py-1 rounded-lg bg-[#EDF2EC] border border-[#C6D6C8] text-[10px] text-[#2F4634] leading-snug">
                      {cust.clues
                        .map((c) => {
                          const entry = VOCAB_MAP[c.vocabId];
                          return entry ? `${c.phrase}: ${entry.chinese}` : c.phrase;
                        })
                        .join(' · ')}
                    </div>
                  )}
                </>
              )}

              {/* Patience Bar */}
              <div className="mt-1 h-1.5 w-full bg-[#EFE6D8] rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${barColor}`}
                  style={{ width: `${patiencePct}%` }}
                />
              </div>

              {/* Speech tail pointing down to customer */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#FFFDF9] border-r-2 border-b-2 border-[#3A2619] rotate-45" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
