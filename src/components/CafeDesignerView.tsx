import React, { useRef, useState } from 'react';
import {
  Check,
  FlipHorizontal2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { CAFE_CATALOG, CAFE_THEMES, CATALOG_MAP, getCafeAmbianceBonus } from '../data/cafeCatalog';
import { CafeThemeId, PlacedCafeItem, PlayerState } from '../types/game';
import { CafeItemSvg, CafeRoomBackdrop } from './CafeArtwork';

interface CafeDesignerViewProps {
  state: PlayerState;
  onSetTheme: (themeId: CafeThemeId) => void;
  onUpdatePlacedItems: (items: PlacedCafeItem[]) => void;
  onAddItemToCanvas: (itemId: string) => void;
  onResetLayout: () => void;
  onGoToShop: () => void;
}

export const CafeDesignerView: React.FC<CafeDesignerViewProps> = ({
  state,
  onSetTheme,
  onUpdatePlacedItems,
  onAddItemToCanvas,
  onResetLayout,
  onGoToShop,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(
    state.placedItems[0]?.instanceId || null
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const ownedThemes = CAFE_CATALOG.filter(
    (item) => item.category === 'theme' && state.ownedItemIds.includes(item.id)
  );
  const ownedDecorAndFurniture = CAFE_CATALOG.filter(
    (item) => item.category !== 'theme' && state.ownedItemIds.includes(item.id)
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const clampedX = Math.max(8, Math.min(92, Math.round(rawX)));
    const clampedY = Math.max(16, Math.min(88, Math.round(rawY)));

    onUpdatePlacedItems(
      state.placedItems.map((p) =>
        p.instanceId === draggingId ? { ...p, x: clampedX, y: clampedY } : p
      )
    );
  };

  const handleFlipSelected = () => {
    if (!selectedInstanceId) return;
    onUpdatePlacedItems(
      state.placedItems.map((p) =>
        p.instanceId === selectedInstanceId ? { ...p, flipped: !p.flipped } : p
      )
    );
  };

  const handleRemoveSelected = () => {
    if (!selectedInstanceId) return;
    onUpdatePlacedItems(
      state.placedItems.filter((p) => p.instanceId !== selectedInstanceId)
    );
    setSelectedInstanceId(null);
  };

  const handleNudge = (dx: number, dy: number) => {
    if (!selectedInstanceId) return;
    onUpdatePlacedItems(
      state.placedItems.map((p) =>
        p.instanceId === selectedInstanceId
          ? {
              ...p,
              x: Math.max(8, Math.min(92, p.x + dx)),
              y: Math.max(16, Math.min(88, p.y + dy)),
            }
          : p
      )
    );
  };

  const handleSaveConfirmation = () => {
    onUpdatePlacedItems([...state.placedItems]);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const sortedPlaced = [...state.placedItems].sort((a, b) => {
    const layerOrder = { floor: 0, wall: 1, furniture: 2, decor: 3 };
    const layerA = layerOrder[CATALOG_MAP[a.itemId]?.layer || 'furniture'];
    const layerB = layerOrder[CATALOG_MAP[b.itemId]?.layer || 'furniture'];
    if (layerA !== layerB) return layerA - layerB;
    return a.y - b.y;
  });

  const selectedItemInfo = selectedInstanceId
    ? state.placedItems.find((p) => p.instanceId === selectedInstanceId)
    : undefined;
  const selectedCatalog = selectedItemInfo ? CATALOG_MAP[selectedItemInfo.itemId] : undefined;

  const ambiance = getCafeAmbianceBonus(state.placedItems, state.activeTheme);

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7C5C46]">
            Interactive Café Interior · Drag items anywhere · Live inside Café Counter
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#3D2C20]">
            Design {state.nickname}’s Café
          </h1>
          <p className="mt-1.5 text-xs font-semibold text-[#5A7A60]">
            Cozy Ambiance Bonus ({ambiance.uniqueDecorCount} unique pieces): +{ambiance.tipPercent}%
            Order Tips · +{ambiance.extraPatienceSec}s Customer Patience
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveConfirmation}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedNotice ? 'Layout Saved' : 'Save Layout'}</span>
          </button>
          <button
            type="button"
            onClick={onResetLayout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F3EDE2] hover:bg-[#EAE0D0] text-[#3D2C20] border border-[#DFD0BA] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={onGoToShop}
            className="px-4 py-2.5 rounded-xl border border-[#DFD0BA] hover:bg-[#F3EDE2] text-[#3D2C20] text-xs font-semibold transition-colors cursor-pointer"
          >
            Browse Shop ({state.coins} Coins)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Café Canvas */}
        <div className="lg:col-span-8 space-y-3">
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingId(null)}
            onPointerLeave={() => setDraggingId(null)}
            className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-[#DFD0BA] shadow-sm select-none touch-none bg-[#FAF6EE]"
          >
            <CafeRoomBackdrop themeId={state.activeTheme} />

            {/* Subtle Theme Signature Label */}
            <div className="absolute top-3 left-4 z-10 px-3 py-1 rounded-lg bg-[#FFFDF9]/85 backdrop-blur-sm border border-[#E5D8C5] text-xs font-medium text-[#3D2C20]">
              {CAFE_THEMES[state.activeTheme].name}
            </div>

            {sortedPlaced.map((placed) => {
              const meta = CATALOG_MAP[placed.itemId];
              if (!meta) return null;
              const isSelected = selectedInstanceId === placed.instanceId;
              const sizeClass =
                meta.subcategory === 'counter'
                  ? 'w-28 sm:w-36 h-20 sm:h-24'
                  : meta.subcategory === 'rug'
                    ? 'w-32 sm:w-44 h-14 sm:h-20'
                    : meta.subcategory === 'sofa'
                      ? 'w-24 sm:w-32 h-16 sm:h-22'
                      : meta.subcategory === 'table' || meta.subcategory === 'wall'
                        ? 'w-20 sm:w-28 h-16 sm:h-22'
                        : 'w-14 sm:w-20 h-14 sm:h-20';

              return (
                <div
                  key={placed.instanceId}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelectedInstanceId(placed.instanceId);
                    setDraggingId(placed.instanceId);
                  }}
                  style={{
                    left: `${placed.x}%`,
                    top: `${placed.y}%`,
                    transform: `translate(-50%, -50%) scaleX(${placed.flipped ? -1 : 1})`,
                  }}
                  className={`absolute cursor-grab active:cursor-grabbing transition-shadow rounded-xl p-1 drop-shadow-[0_4px_5px_rgba(70,46,31,0.22)] ${
                    isSelected
                      ? 'ring-2 ring-[#5A7A60] bg-[#FFFDF9]/30 z-20'
                      : 'hover:ring-1 hover:ring-[#8D735D]/50 z-10'
                  }`}
                  title={`${meta.name} (drag to move)`}
                >
                  <CafeItemSvg itemId={placed.itemId} className={sizeClass} />
                </div>
              );
            })}
          </div>

          {/* Selected Item Controls */}
          <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            {selectedCatalog ? (
              <>
                <div className="text-xs text-[#5C4636]">
                  Selected:{' '}
                  <strong className="text-[#3D2C20]">{selectedCatalog.name}</strong> · Drag on
                  canvas or use nudge controls
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleNudge(-3, 0)}
                    className="px-2.5 py-1 rounded border border-[#E5D8C5] text-xs hover:bg-[#F3EDE2] cursor-pointer"
                  >
                    Left
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudge(3, 0)}
                    className="px-2.5 py-1 rounded border border-[#E5D8C5] text-xs hover:bg-[#F3EDE2] cursor-pointer"
                  >
                    Right
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudge(0, -3)}
                    className="px-2.5 py-1 rounded border border-[#E5D8C5] text-xs hover:bg-[#F3EDE2] cursor-pointer"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudge(0, 3)}
                    className="px-2.5 py-1 rounded border border-[#E5D8C5] text-xs hover:bg-[#F3EDE2] cursor-pointer"
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    onClick={handleFlipSelected}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#E5D8C5] text-xs hover:bg-[#F3EDE2] cursor-pointer"
                  >
                    <FlipHorizontal2 className="w-3.5 h-3.5" />
                    <span>Flip</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveSelected}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#E7CFC3] text-[#9A4E37] text-xs hover:bg-[#FAF2EC] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Store Away</span>
                  </button>
                </div>
              </>
            ) : (
              <p className="text-xs text-[#7C5C46]">
                Click any furniture piece or decoration in the café above to move, flip, or
                remove it.
              </p>
            )}
          </div>
        </div>

        {/* Right Side Panel: Owned Themes + Inventory Tray */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#3D2C20]">
              Unlocked Café Themes
            </h2>
            <div className="mt-3 space-y-2">
              {ownedThemes.map((t) => {
                const isActive = t.themeId === state.activeTheme;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => t.themeId && onSetTheme(t.themeId)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-[#EDF2EC] border-[#5A7A60] text-[#2F4634] font-semibold'
                        : 'bg-[#FAF7F2] border-[#E5D8C5] text-[#3D2C20] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <span className="text-sm">{t.name}</span>
                    {isActive && <Check className="w-4 h-4 text-[#5A7A60]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#3D2C20]">
                Owned Furniture & Decor
              </h2>
              <span className="text-xs font-mono-num text-[#7C5C46]">
                {ownedDecorAndFurniture.length} items
              </span>
            </div>

            <div className="mt-3 space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {ownedDecorAndFurniture.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5D8C5] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-11 h-11 rounded-lg bg-[#FFFDF9] border border-[#EFE6D8] flex items-center justify-center shrink-0">
                      <CafeItemSvg itemId={item.id} className="w-9 h-9" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3D2C20] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#7C5C46] capitalize">
                        {item.subcategory}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddItemToCanvas(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F3EDE2] hover:bg-[#EAE0D0] text-[#3D2C20] text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Place</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
