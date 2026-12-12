import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, Lock, Trophy } from 'lucide-react';
import {
  BADGE_DEFINITIONS,
  SAMPLE_CLASS_LEADERBOARD,
  getAvatarImage,
  getLevelInfo,
} from '../data/progression';
import { LeaderboardEntry, PlayerState } from '../types/game';

interface LeaderboardViewProps {
  state: PlayerState;
}

type RankCategory = 'coinsEarned' | 'vocabCount' | 'accuracy' | 'challengesCompleted';

const CATEGORY_TABS: { id: RankCategory; label: string }[] = [
  { id: 'coinsEarned', label: 'Most Coins Earned' },
  { id: 'vocabCount', label: 'Most Vocabulary Learned' },
  { id: 'accuracy', label: 'Highest Accuracy' },
  { id: 'challengesCompleted', label: 'Most Challenges Completed' },
];

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ state }) => {
  const [category, setCategory] = useState<RankCategory>('coinsEarned');

  const userLevel = getLevelInfo(state.xp).level;
  const userAccuracy =
    state.totalAnswered > 0
      ? Math.round((state.totalCorrect / state.totalAnswered) * 100)
      : 100;

  const rankedEntries: LeaderboardEntry[] = useMemo(() => {
    const userRow: LeaderboardEntry = {
      id: 'current_user',
      nickname: state.nickname,
      avatarId: state.avatarId,
      coinsEarned: state.totalCoinsEarned,
      vocabCount: state.discoveredVocabIds.length,
      accuracy: userAccuracy,
      challengesCompleted: state.totalDailyChallengesCompleted,
      level: userLevel,
      streakDays: state.streakDays,
      weeklyHighlight: `${state.ordersServed} orders served`,
      badges: state.unlockedBadgeIds,
      isCurrentUser: true,
    };

    return [...SAMPLE_CLASS_LEADERBOARD, userRow].sort((a, b) => b[category] - a[category]);
  }, [
    state.nickname,
    state.avatarId,
    state.totalCoinsEarned,
    state.discoveredVocabIds.length,
    userAccuracy,
    state.totalDailyChallengesCompleted,
    userLevel,
    state.streakDays,
    state.ordersServed,
    state.unlockedBadgeIds,
    category,
  ]);

  const userRank = rankedEntries.findIndex((r) => r.isCurrentUser) + 1;

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7C5C46]">
            Local Demonstration Class Leaderboard · Privacy-Friendly Nicknames
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#3D2C20]">
            Class Café Rankings & Badges
          </h1>
          <p className="mt-2 text-sm text-[#5C4636] max-w-2xl">
            Compare your vocabulary progress against sample Malaysian pre-university classmates in
            this local demonstration leaderboard. Change your nickname anytime in Profile.
          </p>
        </div>

        <div className="px-5 py-3.5 rounded-2xl bg-[#EDF2EC] border border-[#C6D6C8] text-center shrink-0">
          <p className="text-xs font-medium text-[#445F49]">Your Current Rank</p>
          <p className="font-mono-num text-2xl font-bold text-[#2F4634]">
            #{userRank} / {rankedEntries.length}
          </p>
        </div>
      </section>

      {/* Category Switcher + Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#F3EDE2] rounded-xl w-fit">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                category === tab.id
                  ? 'bg-[#FFFDF9] text-[#3D2C20] shadow-sm font-semibold'
                  : 'text-[#6F5643] hover:text-[#3D2C20]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE6D8] bg-[#FAF7F2] text-xs font-semibold text-[#7C5C46]">
                  <th className="py-3.5 px-4">Rank</th>
                  <th className="py-3.5 px-4">Barista Nickname</th>
                  <th className="py-3.5 px-4 text-right">Coins</th>
                  <th className="py-3.5 px-4 text-right">Vocab</th>
                  <th className="py-3.5 px-4 text-right">Accuracy</th>
                  <th className="py-3.5 px-4 text-right">Challenges</th>
                  <th className="py-3.5 px-4 text-right">Streak</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Weekly Highlight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE6D8] text-sm">
                {rankedEntries.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={
                      row.isCurrentUser ? 'bg-[#EDF2EC]/70 font-semibold' : 'hover:bg-[#FAF7F2]'
                    }
                  >
                    <td className="py-3.5 px-4 font-mono-num text-xs text-[#6F5643]">
                      {idx === 0 ? (
                        <span className="inline-flex items-center gap-1 text-[#B6783A] font-bold">
                          <Trophy className="w-3.5 h-3.5" />
                          #1
                        </span>
                      ) : (
                        `#${idx + 1}`
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getAvatarImage(row.avatarId)}
                          alt={row.nickname}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover border border-[#E5D8C5]"
                        />
                        <div>
                          <span className="text-[#3D2C20]">
                            {row.nickname}
                            {row.isCurrentUser ? ' (You)' : ''}
                          </span>
                          <p className="text-[11px] font-normal text-[#7C5C46]">
                            Level {row.level} · {row.badges.length} badges
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-[#8A5A2B]">
                      {row.coinsEarned}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-[#3D2C20]">
                      {row.vocabCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-[#3D2C20]">
                      {row.accuracy}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-[#3D2C20]">
                      {row.challengesCompleted}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-[#5C4636]">
                      <span className="inline-flex items-center gap-1 justify-end">
                        <Flame className="w-3.5 h-3.5 text-[#C88A4B]" />
                        {row.streakDays}d
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-normal text-[#6F5643] hidden md:table-cell">
                      {row.weeklyHighlight}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Achievements & Badges Showcase */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#3D2C20]">
              Achievement Badges
            </h2>
            <p className="text-xs text-[#7C5C46] mt-0.5">
              Unlock milestone rewards automatically as you brew, revise, and maintain streaks
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-[#5A7A60]">
            {state.unlockedBadgeIds.length} / {BADGE_DEFINITIONS.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = state.unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl p-5 border flex flex-col justify-between ${
                  unlocked
                    ? 'bg-[#EDF2EC] border-[#B9CEBC]'
                    : 'bg-[#FFFDF9] border-[#E5D8C5]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Award
                      className={`w-5 h-5 ${unlocked ? 'text-[#445F49]' : 'text-[#A68E79]'}`}
                    />
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#445F49]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Unlocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#7C5C46]">
                        <Lock className="w-3 h-3" />
                        {badge.criteriaText}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-base font-semibold text-[#3D2C20]">
                    {badge.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#5C4636] leading-relaxed">
                    {badge.description}
                  </p>
                </div>

                <p className="mt-4 pt-3 border-t border-[#E5D8C5]/70 font-mono-num text-[11px] text-[#8A5A2B]">
                  Reward: +{badge.rewardCoins} Coins · +{badge.rewardXp} XP
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
