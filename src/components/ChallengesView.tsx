import React, { useState } from 'react';
import { Check, Flame, Gift, Target } from 'lucide-react';
import { DAILY_CHALLENGES } from '../data/progression';
import { PlayerState } from '../types/game';

interface ChallengesViewProps {
  state: PlayerState;
  todayKey: string;
  onClaimDailyLogin: () => boolean;
  onClaimChallenge: (id: string) => void;
  onGoToKitchen: () => void;
}

export const ChallengesView: React.FC<ChallengesViewProps> = ({
  state,
  todayKey,
  onClaimDailyLogin,
  onClaimChallenge,
  onGoToKitchen,
}) => {
  const [claimedTodayMsg, setClaimedTodayMsg] = useState(false);
  const dailyBonusAvailable = state.lastDailyRewardDate !== todayKey;

  const streakSlots = Array.from({ length: 30 }, (_, idx) => {
    const dayNum = idx + 1;
    return { dayNum, completed: dayNum <= state.streakDays };
  });

  const handleClaimLogin = () => {
    if (onClaimDailyLogin()) {
      setClaimedTodayMsg(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Daily Reward Header */}
      <section className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7C5C46]">
            Daily Goals & Consistency Rewards
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#3D2C20]">
            Daily Challenges & Brew Streak
          </h1>
          <p className="mt-1 text-sm text-[#5C4636]">
            Serve customers in your Café Counter and complete daily milestones for bonus Coins
            and Barista XP.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {dailyBonusAvailable ? (
            <button
              type="button"
              onClick={handleClaimLogin}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C88A4B] hover:bg-[#B4783A] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Gift className="w-4 h-4" />
              <span>Claim Daily Login Bonus</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EDF2EC] text-[#445F49] text-xs font-semibold whitespace-nowrap">
              <Check className="w-4 h-4" />
              <span>{claimedTodayMsg ? 'Reward Claimed!' : 'Daily Bonus Claimed'}</span>
            </span>
          )}

          <button
            type="button"
            onClick={onGoToKitchen}
            className="px-4 py-3 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Back to Café
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Challenges */}
        <section className="lg:col-span-7 bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#EFE6D8]">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-[#5A7A60]" />
              <h2 className="font-display text-xl font-semibold text-[#3D2C20]">
                Today’s Café Quests
              </h2>
            </div>
            <span className="font-mono-num text-xs text-[#7C5C46]">
              {state.claimedDailyChallengeIds.length} / {DAILY_CHALLENGES.length} claimed
            </span>
          </div>

          <div className="divide-y divide-[#EFE6D8] mt-1">
            {DAILY_CHALLENGES.map((challenge) => {
              const current = Math.min(
                challenge.target,
                state.dailyProgress[challenge.type] || 0
              );
              const pct = Math.round((current / challenge.target) * 100);
              const isClaimed = state.claimedDailyChallengeIds.includes(challenge.id);
              const canClaim = current >= challenge.target && !isClaimed;

              return (
                <div
                  key={challenge.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#3D2C20]">
                        {challenge.title}
                      </p>
                      <span className="font-mono-num text-xs text-[#6F5643]">
                        {current}/{challenge.target}
                      </span>
                    </div>
                    <p className="text-xs text-[#7C5C46] mt-0.5">{challenge.description}</p>
                    <div className="mt-2 h-1.5 bg-[#EFE6D8] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#5A7A60] rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono-num text-xs text-[#8A5A2B]">
                      +{challenge.rewardCoins}c · +{challenge.rewardXp}xp
                    </span>
                    {isClaimed ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EDF2EC] text-[#445F49] text-xs font-semibold">
                        <Check className="w-3.5 h-3.5" />
                        Claimed
                      </span>
                    ) : canClaim ? (
                      <button
                        type="button"
                        onClick={() => onClaimChallenge(challenge.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#5A7A60] hover:bg-[#49664E] text-white text-xs font-semibold cursor-pointer"
                      >
                        Claim
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded-lg bg-[#F3EDE2] text-[#7C5C46] text-xs font-medium">
                        In Progress
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 30-Day Brew Streak */}
        <section className="lg:col-span-5 bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#3D2C20]">
                30-Day Brew Streak
              </h2>
              <p className="text-xs text-[#7C5C46] mt-0.5">
                Current streak: <strong className="text-[#3D2C20]">{state.streakDays}</strong> /
                30 days
              </p>
            </div>
            <Flame className="w-5 h-5 text-[#C88A4B]" />
          </div>

          <div className="mt-4 grid grid-cols-6 gap-2">
            {streakSlots.map((slot) => (
              <div
                key={slot.dayNum}
                className={`h-9 rounded-lg border flex items-center justify-center font-mono-num text-xs ${
                  slot.completed
                    ? 'bg-[#5A7A60] border-[#5A7A60] text-white font-semibold'
                    : 'bg-[#FAF7F2] border-[#E5D8C5] text-[#8D735D]'
                }`}
              >
                D{slot.dayNum}
              </div>
            ))}
          </div>

          <p className="mt-4 pt-4 border-t border-[#EFE6D8] text-xs text-[#5C4636] leading-relaxed">
            Log in and serve at least one order daily to maintain your streak and unlock the
            30-Day Brew Streak badge (+350 Coins).
          </p>
        </section>
      </div>
    </div>
  );
};
