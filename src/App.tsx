import { useState } from 'react';
import { Award, X } from 'lucide-react';
import { CafeDesignerView } from './components/CafeDesignerView';
import { ChallengesView } from './components/ChallengesView';
import { KitchenPlayMode } from './components/KitchenPlayMode';
import { LeaderboardView } from './components/LeaderboardView';
import { PlayView } from './components/PlayView';
import { ProfileView } from './components/ProfileView';
import { ShopView } from './components/ShopView';
import { SidebarNav } from './components/SidebarNav';
import { VocabJournalView } from './components/VocabJournalView';
import { getTodayKey, useGameState } from './hooks/useGameState';
import { NavTab, PlayModeSelection } from './types/game';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('play');
  const [playLaunchMode, setPlayLaunchMode] = useState<PlayModeSelection>('mixed');
  const [autoStartKey, setAutoStartKey] = useState(0);
  const todayKey = getTodayKey();

  const {
    state,
    recentBadgeBanner,
    dismissBadgeBanner,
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
  } = useGameState();

  const handleStartDrill = (mode: PlayModeSelection) => {
    setPlayLaunchMode(mode);
    setAutoStartKey((k) => k + 1);
    setActiveTab('drills');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF7F2] text-[#3D2C20]">
      <SidebarNav
        activeTab={activeTab}
        onNavigate={handleNavigate}
        state={state}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Badge Unlocked Banner */}
        {recentBadgeBanner && (
          <div className="max-w-[1180px] w-full mx-auto px-4 sm:px-6 pt-4">
            <div className="bg-[#EDF2EC] border border-[#5A7A60] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#2F4634]">
                <Award className="w-4 h-4 text-[#445F49] shrink-0" />
                <span>
                  Achievement Unlocked: <strong>{recentBadgeBanner}</strong> — bonus Coins & XP
                  added!
                </span>
              </div>
              <button
                type="button"
                onClick={dismissBadgeBanner}
                className="p-1 text-[#445F49] hover:text-[#2F4634] cursor-pointer"
                aria-label="Dismiss achievement notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 max-w-[1180px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-7">
          {activeTab === 'play' && (
            <KitchenPlayMode
              state={state}
              onRecordKitchenServe={recordKitchenServe}
              onToggleBookmark={toggleBookmarkVocab}
              onToggleMastered={(id) => toggleMasteredVocab(id)}
              onOpenXpDrills={() => handleNavigate('drills')}
              onOpenDesignCafe={() => handleNavigate('cafe')}
            />
          )}

          {activeTab === 'drills' && (
            <PlayView
              state={state}
              initialMode={playLaunchMode}
              autoStartKey={autoStartKey}
              onRecordAnswer={recordAnswer}
              onRecordRushBest={recordRushBest}
              onToggleBookmark={toggleBookmarkVocab}
              onToggleMastered={(id) => toggleMasteredVocab(id)}
            />
          )}

          {activeTab === 'vocabulary' && (
            <VocabJournalView
              state={state}
              onToggleBookmark={toggleBookmarkVocab}
              onToggleMastered={toggleMasteredVocab}
              onLaunchMistakeDrill={() => handleStartDrill('mistakes')}
            />
          )}

          {activeTab === 'cafe' && (
            <CafeDesignerView
              state={state}
              onSetTheme={setActiveTheme}
              onUpdatePlacedItems={updatePlacedItems}
              onAddItemToCanvas={addItemToCanvas}
              onResetLayout={resetCafeLayout}
              onGoToShop={() => handleNavigate('shop')}
            />
          )}

          {activeTab === 'shop' && (
            <ShopView
              state={state}
              onPurchase={purchaseItem}
              onPurchaseUpgrade={purchaseUpgrade}
              onGoToDesigner={() => handleNavigate('cafe')}
            />
          )}

          {activeTab === 'challenges' && (
            <ChallengesView
              state={state}
              todayKey={todayKey}
              onClaimDailyLogin={claimDailyLoginReward}
              onClaimChallenge={claimDailyChallenge}
              onGoToKitchen={() => handleNavigate('play')}
            />
          )}

          {activeTab === 'leaderboard' && <LeaderboardView state={state} />}

          {activeTab === 'profile' && (
            <ProfileView
              state={state}
              todayKey={todayKey}
              onUpdateProfile={updateProfile}
              onClaimDailyLogin={claimDailyLoginReward}
              onImportProgress={importProgressJson}
              onResetAllProgress={resetAllProgress}
            />
          )}
        </main>
      </div>
    </div>
  );
}
