import React, { useState } from 'react';
import {
  BookOpen,
  ChefHat,
  Flame,
  Menu,
  Palette,
  ShoppingBag,
  Sparkles,
  Target,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { getAvatarImage, getLevelInfo } from '../data/progression';
import { NavTab, PlayerState } from '../types/game';

interface SidebarNavProps {
  activeTab: NavTab;
  onNavigate: (tab: NavTab) => void;
  state: PlayerState;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ReactNode; sub?: string }[] = [
  { id: 'play', label: 'Café Counter', icon: <ChefHat className="w-4 h-4" />, sub: 'Cook & Serve' },
  { id: 'drills', label: 'XP Quizzes', icon: <Sparkles className="w-4 h-4" />, sub: 'Bonus XP' },
  { id: 'vocabulary', label: 'Notebook', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'cafe', label: 'Design Café', icon: <Palette className="w-4 h-4" /> },
  { id: 'shop', label: 'Shop', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'challenges', label: 'Challenges', icon: <Target className="w-4 h-4" /> },
  { id: 'leaderboard', label: 'Leaderboard', icon: <Trophy className="w-4 h-4" /> },
  { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  onNavigate,
  state,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const levelInfo = getLevelInfo(state.xp);
  const xpInto = state.xp - levelInfo.minXp;
  const xpSpan = levelInfo.nextXp ? levelInfo.nextXp - levelInfo.minXp : 1;
  const xpPct = levelInfo.nextXp ? Math.min(100, Math.round((xpInto / xpSpan) * 100)) : 100;

  const handleSelect = (tab: NavTab) => {
    onNavigate(tab);
    setMobileOpen(false);
  };

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-5">
        {/* Brand */}
        <div className="px-2 pt-1">
          <button
            type="button"
            onClick={() => handleSelect('play')}
            className="font-display text-2xl font-bold tracking-tight text-[#3D2C20] hover:text-[#5A7A60] transition-colors cursor-pointer text-left"
          >
            WORD CAFÉ
          </button>
          <p className="text-[11px] text-[#7C5C46] mt-0.5">
            Brew Your Words, Build Your Vocabulary.
          </p>
        </div>

        {/* Compact Player Status Card */}
        <button
          type="button"
          onClick={() => handleSelect('profile')}
          className="w-full text-left p-3 rounded-2xl bg-[#FFFDF9] border border-[#E5D8C5] hover:border-[#C8B296] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <img
              src={getAvatarImage(state.avatarId)}
              alt={state.nickname}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-[#DFD0BA] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#3D2C20] truncate">
                {state.nickname}
              </p>
              <p className="text-[11px] text-[#7C5C46] truncate">
                Lv.{levelInfo.level} {levelInfo.title}
              </p>
            </div>
          </div>

          <div className="mt-2.5 h-1.5 w-full bg-[#EFE6D8] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#5A7A60] rounded-full transition-all duration-300"
              style={{ width: `${xpPct}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between font-mono-num text-xs">
            <span className="font-semibold text-[#8A5A2B]">{state.coins} Coins</span>
            <span className="inline-flex items-center gap-1 text-[#6F5643]">
              <Flame className="w-3.5 h-3.5 text-[#C88A4B]" />
              {state.streakDays}d
            </span>
          </div>
        </button>

        {/* Navigation Links */}
        <nav aria-label="Game menu" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full px-3 py-2.5 rounded-xl text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#5A7A60] text-white font-semibold shadow-sm'
                    : 'text-[#4F3B2B] hover:bg-[#EAE0D0]/70 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.sub && (
                  <span
                    className={`text-[10px] ${
                      active ? 'text-[#DCE8DD]' : 'text-[#8D735D]'
                    }`}
                  >
                    {item.sub}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Notebook Quick Count Footer */}
      <div className="pt-4 border-t border-[#E5D8C5] px-2 text-xs text-[#7C5C46] space-y-1">
        <div className="flex items-center justify-between">
          <span>Notebook Words</span>
          <span className="font-mono-num font-semibold text-[#3D2C20]">
            {state.bookmarkedVocabIds.length} saved
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Discovered</span>
          <span className="font-mono-num font-semibold text-[#3D2C20]">
            {state.discoveredVocabIds.length} words
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#F3EDE2] border-r border-[#E5D8C5] sticky top-0 h-screen overflow-y-auto">
        {renderSidebarBody()}
      </aside>

      {/* Mobile / Tablet Compact Top Bar (<15% viewport height) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#F3EDE2]/95 backdrop-blur-sm border-b border-[#E5D8C5] px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg text-[#3D2C20] hover:bg-[#EAE0D0] cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleSelect('play')}
            className="font-display text-lg font-bold text-[#3D2C20] whitespace-nowrap cursor-pointer"
          >
            WORD CAFÉ
          </button>
        </div>

        <div className="flex items-center gap-3 font-mono-num text-xs shrink-0">
          <span className="font-semibold text-[#8A5A2B]">{state.coins} Coins</span>
          <span className="inline-flex items-center gap-1 text-[#5C4636]">
            <Flame className="w-3.5 h-3.5 text-[#C88A4B]" />
            {state.streakDays}d
          </span>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#2A1D14]/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#F3EDE2] h-full border-r border-[#E5D8C5] overflow-y-auto z-10">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 p-2 rounded-lg text-[#5C4636] hover:bg-[#EAE0D0] cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebarBody()}
          </aside>
        </div>
      )}
    </>
  );
};
