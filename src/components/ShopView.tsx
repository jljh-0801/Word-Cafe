import React, { useState } from 'react';
import { Check, Eye, Lock, ShoppingBag, Sparkles, Zap } from 'lucide-react';
import {
  CAFE_CATALOG,
  CAFE_THEMES,
  getCafeAmbianceBonus,
  KITCHEN_UPGRADES,
} from '../data/cafeCatalog';
import { getLevelInfo } from '../data/progression';
import { CafeCatalogItem, CafeItemCategory, KitchenUpgrade, PlayerState } from '../types/game';
import { CafeItemSvg, CafeRoomBackdrop } from './CafeArtwork';

interface ShopViewProps {
  state: PlayerState;
  onPurchase: (itemId: string) => { ok: boolean; reason?: string };
  onPurchaseUpgrade: (upgradeId: string) => { ok: boolean; reason?: string };
  onGoToDesigner: () => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  state,
  onPurchase,
  onPurchaseUpgrade,
  onGoToDesigner,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | CafeItemCategory>('all');
  const [previewItem, setPreviewItem] = useState<CafeCatalogItem>(CAFE_CATALOG[1]);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const playerLevel = getLevelInfo(state.xp).level;
  const ambiance = getCafeAmbianceBonus(state.placedItems, state.activeTheme);
  const filteredItems = CAFE_CATALOG.filter((item) =>
    categoryFilter === 'all' ? true : item.category === categoryFilter
  );

  const handleBuyUpgrade = (upg: KitchenUpgrade) => {
    const res = onPurchaseUpgrade(upg.id);
    if (res.ok) {
      setFeedbackMsg(`Equipped "${upg.name}" (${upg.effectLabel}) in your Café Counter!`);
    } else if (res.reason) {
      setFeedbackMsg(res.reason);
    }
    window.setTimeout(() => setFeedbackMsg(null), 3200);
  };

  const handleBuy = (item: CafeCatalogItem) => {
    const res = onPurchase(item.id);
    if (res.ok) {
      setFeedbackMsg(`Purchased "${item.name}"! It is now ready in My Café.`);
    } else if (res.reason) {
      setFeedbackMsg(res.reason);
    }
    window.setTimeout(() => setFeedbackMsg(null), 3200);
  };

  const previewTheme = previewItem.themeId || state.activeTheme;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7C5C46]">
            Café Boutique · Level {playerLevel} Barista
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#3D2C20]">
            Furniture, Themes & Decorations
          </h1>
          <p className="text-sm text-[#5C4636] mt-1">
            Preview any piece inside your live café before purchasing with your earned Coins.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-[#FDF5E9] border border-[#EAD4B2] text-right">
            <p className="text-[11px] font-medium text-[#8A5A2B]">Available Balance</p>
            <p className="font-mono-num text-xl font-bold text-[#3D2C20]">
              {state.coins} Coins
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToDesigner}
            className="px-4 py-3 rounded-xl bg-[#F3EDE2] hover:bg-[#EAE0D0] text-[#3D2C20] border border-[#DFD0BA] text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Open My Café
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="px-4 py-3 rounded-xl bg-[#EDF2EC] border border-[#B9CEBC] text-sm font-medium text-[#2F4634]">
          {feedbackMsg}
        </div>
      )}

      {/* Kitchen Equipment Upgrades + Cozy Bonus Banner */}
      <section className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE6D8] pb-3.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A7A60]">
              <Zap className="w-3.5 h-3.5" />
              <span>Kitchen Station Upgrades</span>
            </div>
            <h2 className="font-display text-xl font-bold text-[#3D2C20] mt-0.5">
              Boost Cooking Speed & Order Tips
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EDF2EC] border border-[#C6D6C8] text-xs font-semibold text-[#2F4634] shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-[#5A7A60]" />
            <span>
              Current Decor Bonus: +{ambiance.tipPercent}% Tips · +{ambiance.extraPatienceSec}s
              Patience
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {KITCHEN_UPGRADES.map((upg) => {
            const owned = (state.ownedUpgradeIds || []).includes(upg.id);
            const locked = playerLevel < upg.requiredLevel;
            return (
              <div
                key={upg.id}
                className={`p-4 rounded-xl border flex flex-col justify-between ${
                  owned
                    ? 'bg-[#EDF2EC]/70 border-[#B9CEBC]'
                    : 'bg-[#FAF7F2] border-[#E5D8C5]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded bg-[#FFFDF9] border border-[#DFD0BA] text-[#7C5C46] uppercase">
                      {upg.station}
                    </span>
                    <span className="font-mono-num text-[#8A5A2B]">
                      {owned ? 'Equipped' : `${upg.price} Coins`}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-[#3D2C20]">
                    {upg.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#5A7A60]">{upg.effectLabel}</p>
                  <p className="mt-1 text-xs text-[#6F5643] leading-relaxed">{upg.description}</p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#E5D8C5]">
                  {owned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#445F49]">
                      <Check className="w-3.5 h-3.5" />
                      <span>Active in Kitchen</span>
                    </span>
                  ) : locked ? (
                    <span className="inline-flex items-center gap-1 text-xs text-[#7C5C46]">
                      <Lock className="w-3 h-3" />
                      <span>Level {upg.requiredLevel} Required</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={state.coins < upg.price}
                      onClick={() => handleBuyUpgrade(upg)}
                      className="w-full py-2 rounded-lg bg-[#5A7A60] hover:bg-[#49664E] disabled:bg-[#D4DDD6] text-white text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      {state.coins < upg.price ? 'Need More Coins' : `Equip (${upg.price} Coins)`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Preview Stage + Details */}
      <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 relative aspect-[16/9] rounded-xl overflow-hidden border border-[#DFD0BA]">
          <CafeRoomBackdrop themeId={previewTheme} />
          {state.placedItems.map((placed) => (
            <div
              key={placed.instanceId}
              style={{
                left: `${placed.x}%`,
                top: `${placed.y}%`,
                transform: `translate(-50%, -50%) scaleX(${placed.flipped ? -1 : 1})`,
              }}
              className="absolute opacity-75 pointer-events-none"
            >
              <CafeItemSvg itemId={placed.itemId} className="w-14 h-14 sm:w-20 sm:h-20" />
            </div>
          ))}
          {previewItem.category !== 'theme' && (
            <div
              style={{
                left: `${previewItem.defaultX ?? 50}%`,
                top: `${previewItem.defaultY ?? 60}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute z-20 p-2 rounded-2xl bg-[#FFFDF9]/85 border-2 border-[#5A7A60] shadow-md animate-gentle-float"
            >
              <CafeItemSvg itemId={previewItem.id} className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
          )}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#FFFDF9]/90 text-xs font-semibold text-[#3D2C20]">
            Preview: {previewItem.name}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div>
            <p className="text-xs font-medium text-[#7C5C46] capitalize">
              {previewItem.category} · {previewItem.subcategory} · Requires Level{' '}
              {previewItem.requiredLevel}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#3D2C20]">
              {previewItem.name}
            </h2>
            <p className="mt-2 text-sm text-[#5C4636] leading-relaxed">
              {previewItem.description}
            </p>
            {previewItem.themeId && (
              <p className="mt-1.5 text-xs text-[#7C5C46]">
                Palette: {CAFE_THEMES[previewItem.themeId].tagline}
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-[#EFE6D8] flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#7C5C46]">Price</p>
              <p className="font-mono-num text-xl font-bold text-[#8A5A2B]">
                {previewItem.price === 0 ? 'Free Starter' : `${previewItem.price} Coins`}
              </p>
            </div>

            {state.ownedItemIds.includes(previewItem.id) ? (
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EDF2EC] text-[#445F49] text-sm font-semibold">
                <Check className="w-4 h-4" />
                <span>Owned</span>
              </span>
            ) : playerLevel < previewItem.requiredLevel ? (
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F3EDE2] text-[#7C5C46] text-xs font-semibold">
                <Lock className="w-3.5 h-3.5" />
                <span>Unlocks at Level {previewItem.requiredLevel}</span>
              </span>
            ) : (
              <button
                type="button"
                disabled={state.coins < previewItem.price}
                onClick={() => handleBuy(previewItem)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] disabled:bg-[#C6D1C8] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {state.coins < previewItem.price ? 'Need More Coins' : 'Buy & Place'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-[#F3EDE2] rounded-xl w-fit">
        {(
          [
            { id: 'all', label: `All Items (${CAFE_CATALOG.length})` },
            { id: 'theme', label: 'Café Themes' },
            { id: 'furniture', label: 'Furniture' },
            { id: 'decoration', label: 'Decorations' },
          ] as { id: 'all' | CafeItemCategory; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategoryFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              categoryFilter === tab.id
                ? 'bg-[#FFFDF9] text-[#3D2C20] shadow-sm font-semibold'
                : 'text-[#6F5643] hover:text-[#3D2C20]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const owned = state.ownedItemIds.includes(item.id);
          const locked = playerLevel < item.requiredLevel;
          const isPreviewing = previewItem.id === item.id;

          return (
            <div
              key={item.id}
              className={`bg-[#FFFDF9] border rounded-2xl p-5 flex flex-col justify-between transition-colors ${
                isPreviewing ? 'border-[#5A7A60]' : 'border-[#E5D8C5]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-16 h-16 rounded-xl bg-[#FAF7F2] border border-[#EFE6D8] flex items-center justify-center shrink-0 overflow-hidden">
                    {item.themeId ? (
                      <div className="w-full h-full grid grid-cols-2">
                        <div style={{ backgroundColor: CAFE_THEMES[item.themeId].wallBottom }} />
                        <div style={{ backgroundColor: CAFE_THEMES[item.themeId].wainscot }} />
                      </div>
                    ) : (
                      <CafeItemSvg itemId={item.id} className="w-13 h-13" />
                    )}
                  </div>

                  <div className="text-right">
                    <span className="font-mono-num text-sm font-semibold text-[#8A5A2B]">
                      {item.price === 0 ? 'Starter' : `${item.price} Coins`}
                    </span>
                    <p className="text-[11px] text-[#7C5C46] mt-0.5">
                      Level {item.requiredLevel}+
                    </p>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-lg font-semibold text-[#3D2C20]">
                  {item.name}
                </h3>
                <p className="text-xs text-[#6F5643] mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EFE6D8] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C4636] hover:text-[#3D2C20] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>

                {owned ? (
                  <span className="text-xs font-semibold text-[#5A7A60]">Owned</span>
                ) : locked ? (
                  <span className="inline-flex items-center gap-1 text-xs text-[#7C5C46]">
                    <Lock className="w-3 h-3" />
                    <span>Lv {item.requiredLevel} Required</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={state.coins < item.price}
                    onClick={() => handleBuy(item)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#5A7A60] hover:bg-[#49664E] disabled:bg-[#D4DDD6] text-white text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    Buy
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
