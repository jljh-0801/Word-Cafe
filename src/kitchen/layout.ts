import { BistroDrinkId, ColdIngredientId, CookableId } from '../data/bistroOrders';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface KitchenLayout {
  width: number;
  height: number;
  isCompact: boolean;
  hudHeight: number;
  tier1End: number;
  tier2End: number;
  customerSlots: Rect[];
  coldBins: { id: ColdIngredientId; label: string; rect: Rect }[];
  plateSlots: Rect[];
  drinkSlots: { id: BistroDrinkId; label: string; rect: Rect }[];
  rawBins: { id: CookableId; label: string; rect: Rect }[];
  grillArea: Rect;
  grillSlots: Rect[];
  pressArea: Rect;
  pressSlots: Rect[];
  trashRect: Rect;
}

export function computeKitchenLayout(width: number, height: number): KitchenLayout {
  const W = Math.max(360, width);
  const H = Math.max(460, height);
  const isCompact = W < 620;

  const hudHeight = 8;
  const tier1End = Math.round(H * 0.42);
  const tier2End = Math.round(H * 0.71);

  // Tier 1: 2 roomy customer slots on mobile (<620px), 3 evenly spaced slots on tablet/desktop
  const visibleCols = isCompact ? 2 : 3;
  const custGap = isCompact ? 10 : 8;
  const custSlotW = Math.min(310, (W - 24 - custGap * (visibleCols - 1)) / visibleCols);
  const custTotalW = custSlotW * visibleCols + custGap * (visibleCols - 1);
  const custStartX = (W - custTotalW) / 2;
  const customerSlots: Rect[] = [0, 1, 2].map((i) => {
    const col = isCompact && i === 2 ? 1 : i;
    return {
      x: custStartX + col * (custSlotW + custGap),
      y: hudHeight + 4,
      w: custSlotW,
      h: tier1End - hudHeight - 10,
    };
  });

  // Tier 2: Prep & Plating Counter (Left: 6 Cold Bins, Center: 3 Plates, Right: 3 Drink Bays)
  const padX = Math.max(12, Math.round(W * 0.02));
  const t2Y = tier1End + 10;
  const t2H = tier2End - tier1End - 20;
  const usableW = W - padX * 2;

  const coldW = Math.round(usableW * 0.30);
  const plateAreaW = Math.round(usableW * 0.40);
  const drinkW = usableW - coldW - plateAreaW - 24;

  // Cold Prep Bins (3 cols x 2 rows)
  const coldItems: { id: ColdIngredientId; label: string }[] = [
    { id: 'lettuce', label: 'Greens' },
    { id: 'tomato', label: 'Tomato' },
    { id: 'cheese', label: 'Cheddar' },
    { id: 'matcha_cream', label: 'Matcha' },
    { id: 'berry_compote', label: 'Berries' },
    { id: 'fries', label: 'Fries' },
  ];
  const binGap = 6;
  const cBinW = (coldW - binGap * 2) / 3;
  const cBinH = (t2H - binGap) / 2;
  const coldBins = coldItems.map((item, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    return {
      ...item,
      rect: {
        x: padX + col * (cBinW + binGap),
        y: t2Y + row * (cBinH + binGap),
        w: cBinW,
        h: cBinH,
      },
    };
  });

  // 3 Serving Plates
  const plateStartX = padX + coldW + 12;
  const plateGap = 10;
  const pSlotW = (plateAreaW - plateGap * 2) / 3;
  const plateSlots: Rect[] = [0, 1, 2].map((i) => ({
    x: plateStartX + i * (pSlotW + plateGap),
    y: t2Y + 4,
    w: pSlotW,
    h: t2H - 8,
  }));

  // 3 Beverage Bays
  const drinkStartX = plateStartX + plateAreaW + 12;
  const drinkGap = 6;
  const dSlotW = (drinkW - drinkGap * 2) / 3;
  const drinkItems: { id: BistroDrinkId; label: string }[] = [
    { id: 'lemon_tea', label: 'Lemon Tea' },
    { id: 'matcha_latte', label: 'Matcha' },
    { id: 'espresso', label: 'Espresso' },
  ];
  const drinkSlots = drinkItems.map((d, idx) => ({
    ...d,
    rect: {
      x: drinkStartX + idx * (dSlotW + drinkGap),
      y: t2Y,
      w: dSlotW,
      h: t2H,
    },
  }));

  // Tier 3: Hot Cooking Station (Left: 4 Raw Bins, Center-Left: 3-Slot Grill, Center-Right: 2-Slot Press, Right: Trash)
  const t3Y = tier2End + 10;
  const t3H = H - tier2End - 20;

  const rawW = Math.round(usableW * 0.24);
  const grillW = Math.round(usableW * 0.37);
  const trashW = Math.min(92, Math.max(66, Math.round(usableW * 0.095)));
  const pressW = usableW - rawW - grillW - trashW - 36;

  // 4 Raw Bins (2x2)
  const rawItems: { id: CookableId; label: string }[] = [
    { id: 'raw_beef', label: 'Raw Beef' },
    { id: 'raw_chicken', label: 'Raw Chkn' },
    { id: 'raw_bun', label: 'Brioche' },
    { id: 'raw_donut', label: 'Donut' },
  ];
  const rBinW = (rawW - 6) / 2;
  const rBinH = (t3H - 6) / 2;
  const rawBins = rawItems.map((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    return {
      ...item,
      rect: {
        x: padX + col * (rBinW + 6),
        y: t3Y + row * (rBinH + 6),
        w: rBinW,
        h: rBinH,
      },
    };
  });

  // Cast-Iron Grill (3 slots)
  const grillArea: Rect = {
    x: padX + rawW + 12,
    y: t3Y,
    w: grillW,
    h: t3H,
  };
  const gPad = 12;
  const gSlotGap = 8;
  const gSlotW = (grillArea.w - gPad * 2 - gSlotGap * 2) / 3;
  const grillSlots: Rect[] = [0, 1, 2].map((i) => ({
    x: grillArea.x + gPad + i * (gSlotW + gSlotGap),
    y: grillArea.y + 18,
    w: gSlotW,
    h: grillArea.h - 28,
  }));

  // Panini & Donut Press (2 slots)
  const pressArea: Rect = {
    x: grillArea.x + grillArea.w + 12,
    y: t3Y,
    w: pressW,
    h: t3H,
  };
  const prSlotW = (pressArea.w - gPad * 2 - gSlotGap) / 2;
  const pressSlots: Rect[] = [0, 1].map((i) => ({
    x: pressArea.x + gPad + i * (prSlotW + gSlotGap),
    y: pressArea.y + 18,
    w: prSlotW,
    h: pressArea.h - 28,
  }));

  // Hinged Trash Bin
  const trashRect: Rect = {
    x: pressArea.x + pressArea.w + 12,
    y: t3Y + 8,
    w: trashW,
    h: t3H - 16,
  };

  return {
    width: W,
    height: H,
    isCompact,
    hudHeight,
    tier1End,
    tier2End,
    customerSlots,
    coldBins,
    plateSlots,
    drinkSlots,
    rawBins,
    grillArea,
    grillSlots,
    pressArea,
    pressSlots,
    trashRect,
  };
}

export function pointInRect(x: number, y: number, r: Rect, pad = 0): boolean {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

export function rectCenter(r: Rect): { x: number; y: number } {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}
