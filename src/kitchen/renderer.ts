import {
  BistroDrinkId,
  ColdIngredientId,
  CookableId,
  DRINKS,
  identifyPlate,
  PlateIngredient,
} from '../data/bistroOrders';
import { CafeThemeId } from '../types/game';
import { KitchenLayout, Rect, rectCenter } from './layout';

export interface ActiveCustomer {
  slotIndex: 0 | 1 | 2;
  uid: string;
  scenarioId: string;
  customerId: string;
  customerName: string;
  cefr: string;
  dishRequired: boolean;
  drinkRequired: boolean;
  dialogue: string;
  clarifyReply: string;
  clues: { vocabId: string; phrase: string }[];
  arrivalX: number; // 0..1
  patience: number;
  maxPatience: number;
  mood: 'HAPPY' | 'THINKING' | 'IMPATIENT' | 'DISAPPOINTED' | 'ECSTATIC';
  dishServed: boolean;
  drinkServed: boolean;
  clarified: boolean;
  hintStage?: 0 | 1 | 2;
  reactionMessage: string | null;
  reactionTimer: number;
  leaving: boolean;
  leaveProgress: number;
  bobPhase: number;
  blinkTimer: number;
}

export type CookingStatus = 'EMPTY' | 'COOKING' | 'READY' | 'BURNING' | 'BURNT';

export interface GrillSlot {
  id: number;
  item: 'raw_beef' | 'raw_chicken' | null;
  elapsed: number;
  cookTime: number;
  burnTime: number;
  status: CookingStatus;
  popAnim: number;
}

export interface PressSlot {
  id: number;
  item: 'raw_bun' | 'raw_donut' | null;
  elapsed: number;
  cookTime: number;
  burnTime: number;
  status: CookingStatus;
  popAnim: number;
}

export interface PlateSlot {
  id: number;
  ingredients: PlateIngredient[];
  bounceAnim: number;
}

export interface DrinkSlot {
  id: BistroDrinkId;
  status: 'EMPTY' | 'POURING' | 'READY';
  progress: number;
  pourTime: number;
  bounceAnim: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'steam' | 'smoke' | 'star' | 'bubble' | 'crumb';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface DragPayload {
  sourceType: 'RAW_BIN' | 'GRILL' | 'PRESS' | 'COLD' | 'PLATE' | 'DRINK';
  sourceIndex: number;
  rawId?: CookableId;
  plateIngredient?: PlateIngredient;
  plateIngredients?: PlateIngredient[];
  drinkId?: BistroDrinkId;
  isBurnt?: boolean;
  x: number;
  y: number;
  startX: number;
  startY: number;
  hasMoved: boolean;
}

export interface RenderState {
  time: number;
  streak: number;
  themeId: CafeThemeId;
  ownedItemIds: string[];
  layout: KitchenLayout;
  customers: (ActiveCustomer | null)[];
  plates: PlateSlot[];
  grill: GrillSlot[];
  press: PressSlot[];
  drinks: DrinkSlot[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  drag: DragPayload | null;
  selectedSource?: DragPayload | null;
  shakeAmount: number;
  hoverPlateIdx: number | null;
  hoverCustomerIdx: number | null;
  hoverTrash: boolean;
  trashLidAngle: number;
}

const OUTLINE = '#462E1F';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillStrokeRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke = OUTLINE,
  lineWidth = 2
) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function renderKitchen(ctx: CanvasRenderingContext2D, state: RenderState) {
  const { width: W, height: H, tier1End } = state.layout;
  ctx.save();

  if (state.shakeAmount > 0.2) {
    const sx = (Math.random() - 0.5) * state.shakeAmount;
    const sy = (Math.random() - 0.5) * state.shakeAmount;
    ctx.translate(sx, sy);
  }

  // TIER 1: REAL SUNLIT CAFÉ INTERIOR & CUSTOMERS
  drawBistroBackground(ctx, state);
  const tapServing = Boolean(
    state.selectedSource &&
      (state.selectedSource.sourceType === 'PLATE' || state.selectedSource.sourceType === 'DRINK')
  );
  state.customers.forEach((cust, i) => {
    if (!cust) return;
    drawCustomer(
      ctx,
      cust,
      state.layout.customerSlots[i],
      tier1End,
      state.time,
      state.hoverCustomerIdx === i || (tapServing && !cust.leaving)
    );
  });

  // 3D Oak & Brass Service Counter Lip
  const counterLipH = Math.max(15, H * 0.023);
  const isFever = state.streak >= 3;
  const lipGrad = ctx.createLinearGradient(0, tier1End - counterLipH, 0, tier1End + 6);
  lipGrad.addColorStop(0, isFever ? '#FCD34D' : '#DBA05D');
  lipGrad.addColorStop(0.28, isFever ? '#F59E0B' : '#B97839');
  lipGrad.addColorStop(0.76, '#7C451E');
  lipGrad.addColorStop(1, '#3E1E0B');
  ctx.fillStyle = lipGrad;
  ctx.fillRect(0, tier1End - counterLipH, W, counterLipH + 6);

  // Subtle wood grain highlights along service counter
  ctx.fillStyle = isFever ? 'rgba(254, 240, 138, 0.72)' : 'rgba(255, 243, 210, 0.35)';
  ctx.fillRect(0, tier1End - counterLipH + 1, W, 2.5);
  ctx.strokeStyle = 'rgba(62, 30, 11, 0.28)';
  ctx.lineWidth = 1;
  for (let gx = 20; gx < W; gx += 110) {
    ctx.beginPath();
    ctx.moveTo(gx, tier1End - counterLipH + 6);
    ctx.lineTo(gx + 65, tier1End - counterLipH + 6);
    ctx.stroke();
  }

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, tier1End - counterLipH);
  ctx.lineTo(W, tier1End - counterLipH);
  ctx.moveTo(0, tier1End + 4);
  ctx.lineTo(W, tier1End + 4);
  ctx.stroke();

  // TIER 2: PREP & PLATING COUNTER
  drawPrepCounterBackground(ctx, state);

  state.plates.forEach((plate, idx) => {
    const rect = state.layout.plateSlots[idx];
    const isTarget =
      state.drag !== null &&
      !state.drag.isBurnt &&
      (state.drag.sourceType === 'COLD' ||
        state.drag.sourceType === 'GRILL' ||
        state.drag.sourceType === 'PRESS');
    const isSelectedPlate =
      state.selectedSource?.sourceType === 'PLATE' && state.selectedSource.sourceIndex === idx;
    drawPlateSlot(
      ctx,
      plate,
      rect,
      isTarget || isSelectedPlate,
      state.hoverPlateIdx === idx || isSelectedPlate,
      state.time
    );
  });

  drawColdPrepStation(ctx, state);
  drawBeverageDispenser(ctx, state);

  // TIER 3: HOT COOKING STATION
  drawHotStationBackground(ctx, state);
  state.layout.rawBins.forEach((bin) => drawRawBin(ctx, bin.id, bin.rect, bin.label));
  drawGrillStation(ctx, state);
  drawPaniniPress(ctx, state);
  drawTrashBin(
    ctx,
    state.layout.trashRect,
    state.trashLidAngle,
    state.hoverTrash,
    state.drag !== null || state.selectedSource !== null
  );

  // PARTICLES & DRAG OVERLAY & FLOATING POPUPS
  drawParticles(ctx, state.particles);
  if (state.drag && state.drag.hasMoved) {
    drawDraggedPayload(ctx, state.drag);
  }
  drawFloatingTexts(ctx, state.floatingTexts);

  ctx.restore();
}

function drawBistroBackground(ctx: CanvasRenderingContext2D, state: RenderState) {
  const { width: W, tier1End, hudHeight } = state.layout;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, tier1End);
  ctx.clip();

  // Gentle depth scrim at the bottom behind the oak counter so customers pop cleanly over user's café decor
  const depthScrim = ctx.createLinearGradient(0, hudHeight, 0, tier1End);
  depthScrim.addColorStop(0, 'rgba(42, 26, 16, 0.04)');
  depthScrim.addColorStop(0.65, 'rgba(42, 26, 16, 0.02)');
  depthScrim.addColorStop(1, 'rgba(42, 26, 16, 0.22)');
  ctx.fillStyle = depthScrim;
  ctx.fillRect(0, 0, W, tier1End);

  // Animated warm glow glints when player owns/places string lights or pendant lamp
  const hasGarland = state.ownedItemIds.includes('wall_garland');
  const hasPendant = state.ownedItemIds.includes('lamp_pendant');
  if (hasGarland) {
    for (let i = 0; i < 8; i++) {
      const fx = W * (0.1 + i * 0.114);
      const fy = 18 + Math.sin(i * 1.1) * 8;
      const pulse = 0.24 + 0.2 * Math.sin(state.time * 2.4 + i * 1.3);
      const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 20);
      glow.addColorStop(0, `rgba(255, 235, 168, ${pulse})`);
      glow.addColorStop(1, 'rgba(255, 235, 168, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (hasPendant) {
    const lx = W * 0.34;
    const glow = ctx.createRadialGradient(lx, 12, 2, lx, 28, 66);
    glow.addColorStop(0, 'rgba(255, 240, 195, 0.28)');
    glow.addColorStop(1, 'rgba(255, 240, 195, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, 28, 66, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

interface CharacterLook {
  skin: string;
  skinShadow: string;
  hair: string;
  hairHighlight: string;
  iris: string;
  outfitMain: string;
  outfitShade: string;
  innerShirt: string;
  glasses?: 'tortoise' | 'wire';
  beret?: boolean;
  scarf?: boolean;
  cardigan?: boolean;
  hijab?: boolean;
  hairStyle: 'ponytail' | 'bob_curly' | 'short_wavy' | 'long_parted' | 'neat_wrap';
}

const CHARACTER_LOOKS: Record<string, CharacterLook> = {
  aisyah: {
    skin: '#ECC49E',
    skinShadow: '#D7A57C',
    hair: '#2E221D',
    hairHighlight: '#5A453B',
    iris: '#4B2F21',
    outfitMain: '#8FA88B',
    outfitShade: '#6E886A',
    innerShirt: '#FAF4E8',
    glasses: 'tortoise',
    cardigan: true,
    hairStyle: 'ponytail',
  },
  dr_faridah: {
    skin: '#E4B790',
    skinShadow: '#CC976D',
    hair: '#322520',
    hairHighlight: '#5E4940',
    iris: '#42291D',
    outfitMain: '#A67852',
    outfitShade: '#845B3A',
    innerShirt: '#F7EFE1',
    hijab: true,
    cardigan: true,
    hairStyle: 'neat_wrap',
  },
  hana: {
    skin: '#F7D8BA',
    skinShadow: '#E3B995',
    hair: '#69422D',
    hairHighlight: '#96654A',
    iris: '#5B3A26',
    outfitMain: '#769175',
    outfitShade: '#5A735A',
    innerShirt: '#FAF3E4',
    beret: true,
    hairStyle: 'bob_curly',
  },
  daniel: {
    skin: '#F3CFAF',
    skinShadow: '#DDA982',
    hair: '#4D3324',
    hairHighlight: '#7A5640',
    iris: '#3D2B22',
    outfitMain: '#5C775E',
    outfitShade: '#445C46',
    innerShirt: '#FAF5EB',
    glasses: 'wire',
    cardigan: true,
    hairStyle: 'short_wavy',
  },
  priya: {
    skin: '#D6A17B',
    skinShadow: '#BA815C',
    hair: '#271B17',
    hairHighlight: '#4E3932',
    iris: '#331F18',
    outfitMain: '#8A6382',
    outfitShade: '#6B4964',
    innerShirt: '#FAF1E2',
    scarf: true,
    hairStyle: 'long_parted',
  },
};

function drawUnifiedCafeCharacter(
  ctx: CanvasRenderingContext2D,
  cust: ActiveCustomer,
  cx: number,
  bottomY: number,
  w: number,
  h: number,
  isHoverTarget: boolean
) {
  const look = CHARACTER_LOOKS[cust.customerId] || CHARACTER_LOOKS.daniel;
  const topY = bottomY - h;
  const s = w / 112;
  const headY = topY + h * 0.42;
  const headR = w * 0.245;

  // Gentle soft highlight silhouette behind guest when hovering/tap-serving
  if (isHoverTarget) {
    ctx.save();
    ctx.shadowColor = '#5A7A60';
    ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(90, 122, 96, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, headY + 14 * s, headR * 1.65, h * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft cast shadow onto back of service counter
  ctx.save();
  ctx.fillStyle = 'rgba(48, 28, 16, 0.18)';
  ctx.beginPath();
  ctx.ellipse(cx + 3 * s, bottomY - 2 * s, w * 0.42, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Back hair / hijab drape layers
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (look.hairStyle === 'long_parted') {
    ctx.beginPath();
    ctx.moveTo(cx - headR * 1.15, headY - 4 * s);
    ctx.quadraticCurveTo(cx - headR * 1.55, headY + 34 * s, cx - headR * 1.25, bottomY - 4 * s);
    ctx.lineTo(cx + headR * 1.25, bottomY - 4 * s);
    ctx.quadraticCurveTo(cx + headR * 1.55, headY + 34 * s, cx + headR * 1.15, headY - 4 * s);
    ctx.closePath();
    ctx.fillStyle = look.hair;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (look.hairStyle === 'bob_curly') {
    ctx.beginPath();
    ctx.ellipse(cx - headR * 0.92, headY + 11 * s, 11 * s, 17 * s, 0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + headR * 0.92, headY + 11 * s, 11 * s, 17 * s, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = look.hair;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.stroke();
  } else if (look.hairStyle === 'ponytail') {
    // Low side ponytail behind shoulder
    ctx.beginPath();
    ctx.moveTo(cx + headR * 0.65, headY + 6 * s);
    ctx.quadraticCurveTo(cx + headR * 1.5, headY + 20 * s, cx + headR * 1.15, headY + 38 * s);
    ctx.quadraticCurveTo(cx + headR * 0.72, headY + 30 * s, cx + headR * 0.5, headY + 14 * s);
    ctx.closePath();
    ctx.fillStyle = look.hair;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.stroke();
  } else if (look.hijab) {
    // Soft sage-cream draped headscarf silhouette
    ctx.beginPath();
    ctx.ellipse(cx, headY + 6 * s, headR * 1.28, headR * 1.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#EBD9C1';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Shoulders & Layered Café Outfit (tucks cleanly behind oak bar counter)
  const shTop = headY + headR + 6 * s;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.43, bottomY + 6);
  ctx.quadraticCurveTo(cx - w * 0.39, shTop + 4 * s, cx - 12 * s, shTop);
  ctx.lineTo(cx + 12 * s, shTop);
  ctx.quadraticCurveTo(cx + w * 0.39, shTop + 4 * s, cx + w * 0.43, bottomY + 6);
  ctx.closePath();
  ctx.fillStyle = look.outfitMain;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.stroke();

  // Soft cel-shading fold on shoulder
  ctx.fillStyle = look.outfitShade;
  ctx.beginPath();
  ctx.moveTo(cx + 15 * s, shTop + 3 * s);
  ctx.quadraticCurveTo(cx + w * 0.35, shTop + 8 * s, cx + w * 0.41, bottomY + 6);
  ctx.lineTo(cx + w * 0.27, bottomY + 6);
  ctx.quadraticCurveTo(cx + 22 * s, shTop + 18 * s, cx + 15 * s, shTop + 3 * s);
  ctx.closePath();
  ctx.fill();

  // Inner shirt V-collar / knit detail / scarf / overalls
  if (look.hijab) {
    // Draped headscarf front fold
    ctx.beginPath();
    ctx.moveTo(cx - headR * 0.95, headY + headR * 0.55);
    ctx.quadraticCurveTo(cx, headY + headR * 1.95, cx + headR * 0.95, headY + headR * 0.55);
    ctx.quadraticCurveTo(cx + headR * 0.55, shTop + 26 * s, cx, shTop + 28 * s);
    ctx.quadraticCurveTo(cx - headR * 0.55, shTop + 26 * s, cx - headR * 0.95, headY + headR * 0.55);
    ctx.closePath();
    ctx.fillStyle = '#F3E5D0';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.stroke();
  } else if (cust.customerId === 'hana') {
    // Striped cream sweater underneath olive overalls
    ctx.beginPath();
    ctx.moveTo(cx - 22 * s, shTop + 1 * s);
    ctx.lineTo(cx + 22 * s, shTop + 1 * s);
    ctx.lineTo(cx + 18 * s, bottomY + 4);
    ctx.lineTo(cx - 18 * s, bottomY + 4);
    ctx.closePath();
    ctx.fillStyle = look.innerShirt;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Pinafore bib + brass strap clasps
    fillStrokeRoundRect(
      ctx,
      cx - 15 * s,
      shTop + 10 * s,
      30 * s,
      Math.max(14, bottomY - (shTop + 10 * s) + 2),
      3 * s,
      look.outfitMain,
      OUTLINE,
      1.8
    );
    ctx.fillStyle = '#D9A75E';
    ctx.fillRect(cx - 13 * s, shTop + 8 * s, 4 * s, 5 * s);
    ctx.fillRect(cx + 9 * s, shTop + 8 * s, 4 * s, 5 * s);
  } else {
    // Cozy V-neck inner shirt + cardigan rib trim
    ctx.beginPath();
    ctx.moveTo(cx - 12 * s, shTop);
    ctx.lineTo(cx, shTop + 21 * s);
    ctx.lineTo(cx + 12 * s, shTop);
    ctx.closePath();
    ctx.fillStyle = look.innerShirt;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.7;
    ctx.stroke();
  }

  if (look.scarf) {
    fillStrokeRoundRect(
      ctx,
      cx - 22 * s,
      shTop - 2 * s,
      44 * s,
      15 * s,
      7 * s,
      '#FAF2E2',
      OUTLINE,
      1.8
    );
    ctx.strokeStyle = '#DFCDB4';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 8 * s, shTop);
    ctx.lineTo(cx - 10 * s, shTop + 11 * s);
    ctx.moveTo(cx + 6 * s, shTop);
    ctx.lineTo(cx + 8 * s, shTop + 11 * s);
    ctx.stroke();
  }

  // Neck with soft chin cast shadow
  if (!look.hijab) {
    fillStrokeRoundRect(
      ctx,
      cx - 6.5 * s,
      headY + headR - 5 * s,
      13 * s,
      14 * s,
      4 * s,
      look.skin,
      OUTLINE,
      1.6
    );
    ctx.fillStyle = look.skinShadow;
    ctx.fillRect(cx - 5.5 * s, headY + headR - 2 * s, 11 * s, 4.5 * s);
  }

  // Ears (unless hijab covers them)
  if (!look.hijab) {
    ctx.fillStyle = look.skin;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.ellipse(cx + dir * (headR - 0.5 * s), headY + 3 * s, 4.3 * s, 6.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // Face contour (warm storybook proportion)
  ctx.beginPath();
  ctx.moveTo(cx - headR, headY - 4 * s);
  ctx.quadraticCurveTo(cx - headR, headY + headR * 0.92, cx, headY + headR * 1.03);
  ctx.quadraticCurveTo(cx + headR, headY + headR * 0.92, cx + headR, headY - 4 * s);
  ctx.arc(cx, headY - 4 * s, headR, 0, Math.PI, true);
  ctx.closePath();
  ctx.fillStyle = look.skin;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Warm watercolor cheek blush
  ctx.fillStyle = 'rgba(226, 114, 98, 0.25)';
  ctx.beginPath();
  ctx.ellipse(cx - 12.5 * s, headY + 7.5 * s, 5.2 * s, 2.7 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 12.5 * s, headY + 7.5 * s, 5.2 * s, 2.7 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Eyes with blinking + warm catchlights
  [-9.5 * s, 9.5 * s].forEach((ex) => {
    if (cust.blinkTimer > 0) {
      ctx.beginPath();
      ctx.moveTo(cx + ex - 4.5 * s, headY + 1 * s);
      ctx.quadraticCurveTo(cx + ex, headY + 3.8 * s, cx + ex + 4.5 * s, headY + 1 * s);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(cx + ex, headY + 1.2 * s, 4.7 * s, 5.2 * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx + ex, headY + 1.6 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fillStyle = look.iris;
      ctx.fill();

      // Upper lash line
      ctx.beginPath();
      ctx.arc(cx + ex, headY + 1.2 * s, 4.9 * s, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.1;
      ctx.stroke();

      // Catchlights
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + ex - 1.3 * s, headY - 0.3 * s, 1.3 * s, 0, Math.PI * 2);
      ctx.arc(cx + ex + 1.2 * s, headY + 2.6 * s, 0.7 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Eyebrows (reactive to mood)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.7;
  const browTilt =
    (cust.mood === 'IMPATIENT' ? 2.4 : cust.mood === 'ECSTATIC' ? -1.8 : 0) * s;
  ctx.beginPath();
  ctx.moveTo(cx - 14.5 * s, headY - 7.2 * s - browTilt);
  ctx.lineTo(cx - 5 * s, headY - 7.5 * s + browTilt * 0.4);
  ctx.moveTo(cx + 5 * s, headY - 7.5 * s + browTilt * 0.4);
  ctx.lineTo(cx + 14.5 * s, headY - 7.2 * s - browTilt);
  ctx.stroke();

  // Subtle nose shadow
  ctx.beginPath();
  ctx.arc(cx, headY + 5.8 * s, Math.max(0.9, 1 * s), 0, Math.PI * 2);
  ctx.fillStyle = look.skinShadow;
  ctx.fill();

  // Mood-reactive smile
  ctx.beginPath();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.7;
  if (cust.mood === 'ECSTATIC') {
    ctx.arc(cx, headY + 10.5 * s, 5.5 * s, 0, Math.PI);
    ctx.fillStyle = '#DC7366';
    ctx.fill();
    ctx.stroke();
  } else if (cust.mood === 'IMPATIENT' || cust.mood === 'DISAPPOINTED') {
    ctx.arc(cx, headY + 15.2 * s, 4.5 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.arc(cx, headY + 10.6 * s, 5 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Glasses (Tortoise for Aisyah, Wire for Daniel)
  if (look.glasses) {
    ctx.strokeStyle = look.glasses === 'tortoise' ? '#5E3820' : '#4A3628';
    ctx.lineWidth = look.glasses === 'tortoise' ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.arc(cx - 9.6 * s, headY + 1.2 * s, 7.2 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 9.6 * s, headY + 1.2 * s, 7.2 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 2.4 * s, headY + 0.6 * s);
    ctx.lineTo(cx + 2.4 * s, headY + 0.6 * s);
    ctx.stroke();
  }

  // Front Hair Bangs / Hijab Crown
  if (look.hijab) {
    ctx.beginPath();
    ctx.moveTo(cx - headR - 1 * s, headY - 2 * s);
    ctx.arc(cx, headY - 4 * s, headR + 2 * s, Math.PI, 0, false);
    ctx.quadraticCurveTo(cx + headR * 0.5, headY - headR * 0.55, cx, headY - headR * 0.65);
    ctx.quadraticCurveTo(cx - headR * 0.5, headY - headR * 0.55, cx - headR - 1 * s, headY - 2 * s);
    ctx.closePath();
    ctx.fillStyle = '#EAD8C0';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = look.hair;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    if (look.hairStyle === 'short_wavy') {
      ctx.moveTo(cx - headR - 2 * s, headY - 1 * s);
      ctx.quadraticCurveTo(cx - headR - 1 * s, headY - headR * 1.28, cx, headY - headR * 1.2);
      ctx.quadraticCurveTo(cx + headR + 1 * s, headY - headR * 1.28, cx + headR + 2 * s, headY - 1 * s);
      ctx.quadraticCurveTo(cx + 12 * s, headY - 12 * s, cx + 4 * s, headY - 4 * s);
      ctx.quadraticCurveTo(cx - 4 * s, headY - 12 * s, cx - 12 * s, headY - 5 * s);
      ctx.closePath();
    } else if (look.hairStyle === 'bob_curly') {
      ctx.moveTo(cx - headR - 3 * s, headY + 1 * s);
      ctx.quadraticCurveTo(cx - headR - 2 * s, headY - headR * 1.24, cx, headY - headR * 1.18);
      ctx.quadraticCurveTo(cx + headR + 2 * s, headY - headR * 1.24, cx + headR + 3 * s, headY + 1 * s);
      ctx.quadraticCurveTo(cx + 14 * s, headY - 12 * s, cx + 2 * s, headY - 7 * s);
      ctx.quadraticCurveTo(cx - 12 * s, headY - 11 * s, cx - headR - 3 * s, headY + 1 * s);
      ctx.closePath();
    } else {
      ctx.moveTo(cx - headR - 2 * s, headY + 2 * s);
      ctx.quadraticCurveTo(cx - headR - 2 * s, headY - headR * 1.26, cx, headY - headR * 1.18);
      ctx.quadraticCurveTo(cx + headR + 2 * s, headY - headR * 1.26, cx + headR + 2 * s, headY + 2 * s);
      ctx.quadraticCurveTo(cx + 11 * s, headY - 12 * s, cx, headY - 14 * s);
      ctx.quadraticCurveTo(cx - 11 * s, headY - 12 * s, cx - headR - 2 * s, headY + 2 * s);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();

    // Soft glossy hair highlight arc
    ctx.strokeStyle = look.hairHighlight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, headY - 7 * s, headR * 0.72, Math.PI * 1.22, Math.PI * 1.65);
    ctx.stroke();
  }

  // Hana's iconic cream wool beret
  if (look.beret) {
    ctx.beginPath();
    ctx.ellipse(cx + 2 * s, headY - headR * 0.95, headR * 1.05, headR * 0.44, 0.14, 0, Math.PI * 2);
    ctx.fillStyle = '#F6ECDA';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 3 * s, headY - headR * 1.38);
    ctx.lineTo(cx + 4 * s, headY - headR * 1.54);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCustomer(
  ctx: CanvasRenderingContext2D,
  cust: ActiveCustomer,
  slot: Rect,
  counterY: number,
  time: number,
  isHoverTarget: boolean
) {
  const cx = slot.x + slot.w / 2;
  const bob = Math.sin(time * 2.6 + cust.bobPhase) * 2.0;
  const slideOffset = (1 - cust.arrivalX) * -32;
  const leaveAlpha = cust.leaving ? Math.max(0, 1 - cust.leaveProgress) : 1;

  // Waist-up character standing naturally behind the oak service counter
  const charH = Math.min(132, Math.max(92, slot.h * 0.54));
  const charW = Math.round(charH * 0.92);
  const bottomY = counterY - 3 + bob;
  const drawCx = cx + slideOffset;

  ctx.save();
  ctx.globalAlpha = cust.arrivalX * leaveAlpha;

  drawUnifiedCafeCharacter(ctx, cust, drawCx, bottomY, charW, charH, isHoverTarget);

  // Clean Serve Here pill label on counter edge when hovering/tap-serving
  if (isHoverTarget) {
    fillStrokeRoundRect(
      ctx,
      drawCx - 44,
      bottomY - 24,
      88,
      20,
      8,
      '#5A7A60',
      '#FFFDF9',
      1.8
    );
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Serve Here!', drawCx, bottomY - 11);
  }

  // Animated mood indicator next to shoulder/head
  if (cust.mood === 'ECSTATIC' || cust.mood === 'IMPATIENT') {
    const badgeX = drawCx + charW * 0.34;
    const badgeY = bottomY - charH + 18;
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, 10.5, 0, Math.PI * 2);
    ctx.fillStyle = cust.mood === 'ECSTATIC' ? '#DCFCE7' : '#FEE2E2';
    ctx.fill();
    ctx.strokeStyle = cust.mood === 'ECSTATIC' ? '#15803D' : '#DC2626';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.font = '800 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = cust.mood === 'ECSTATIC' ? '#15803D' : '#DC2626';
    ctx.fillText(cust.mood === 'ECSTATIC' ? '★' : '!', badgeX, badgeY + 4);
  }

  ctx.restore();
}

function drawPrepCounterBackground(ctx: CanvasRenderingContext2D, state: RenderState) {
  const { width: W, tier1End, tier2End } = state.layout;
  const h = tier2End - tier1End;

  // Warm cream marble counter surface
  const prepGrad = ctx.createLinearGradient(0, tier1End, 0, tier2End);
  prepGrad.addColorStop(0, '#FDF8F0');
  prepGrad.addColorStop(0.65, '#F2E5D2');
  prepGrad.addColorStop(1, '#DFC8A9');
  ctx.fillStyle = prepGrad;
  ctx.fillRect(0, tier1End, W, h);

  // Subtle marble veining
  ctx.save();
  ctx.strokeStyle = 'rgba(181, 148, 114, 0.16)';
  ctx.lineWidth = 1.6;
  for (let mx = 40; mx < W; mx += 180) {
    ctx.beginPath();
    ctx.moveTo(mx, tier1End + 6);
    ctx.bezierCurveTo(mx + 40, tier1End + h * 0.4, mx - 20, tier1End + h * 0.7, mx + 55, tier2End - 8);
    ctx.stroke();
  }
  ctx.restore();

  // Warm butcher-block oak cutting board mat behind the 3 plates
  const firstPlate = state.layout.plateSlots[0];
  const lastPlate = state.layout.plateSlots[2];
  const boardX = firstPlate.x - 8;
  const boardY = tier1End + 8;
  const boardW = lastPlate.x + lastPlate.w - firstPlate.x + 16;
  const boardH = h - 18;
  fillStrokeRoundRect(
    ctx,
    boardX,
    boardY,
    boardW,
    boardH,
    14,
    'rgba(205, 162, 112, 0.34)',
    'rgba(118, 79, 48, 0.5)',
    1.8
  );

  // Warm brushed brass & walnut divider rail between Tier 2 and Tier 3
  const trimGrad = ctx.createLinearGradient(0, tier2End - 6, 0, tier2End + 4);
  trimGrad.addColorStop(0, '#EDD4A5');
  trimGrad.addColorStop(0.5, '#B78145');
  trimGrad.addColorStop(1, '#5D3B21');
  ctx.fillStyle = trimGrad;
  ctx.fillRect(0, tier2End - 6, W, 10);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, tier2End - 6);
  ctx.lineTo(W, tier2End - 6);
  ctx.stroke();
}

function drawPlateSlot(
  ctx: CanvasRenderingContext2D,
  plate: PlateSlot,
  rect: Rect,
  isTarget: boolean,
  isHover: boolean,
  time: number
) {
  const c = rectCenter(rect);
  const rx = Math.min(rect.w * 0.46, 62);
  const ry = Math.min(rect.h * 0.36, 42);

  ctx.save();
  if (isTarget) {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 4, rx + 7, ry + 7, 0, 0, Math.PI * 2);
    ctx.strokeStyle = isHover ? '#5A7A60' : 'rgba(200, 138, 75, 0.9)';
    ctx.lineWidth = isHover ? 4 : 2.2;
    ctx.setLineDash(isHover ? [] : [6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Drop shadow
  ctx.beginPath();
  ctx.ellipse(c.x, c.y + 8, rx * 0.95, ry * 0.9, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(42, 24, 12, 0.26)';
  ctx.fill();

  // Ceramic plate
  ctx.beginPath();
  ctx.ellipse(c.x, c.y + 3, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(c.x, c.y + 3, rx * 0.76, ry * 0.72, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#DFD0BA';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  if (plate.ingredients.length > 0) {
    const bounce = plate.bounceAnim > 0 ? Math.sin(plate.bounceAnim * Math.PI) * 0.15 : 0;
    const sc = Math.min(1.0, rect.w / 112) * (1 + bounce);
    ctx.save();
    ctx.translate(c.x, c.y + 3);
    ctx.scale(sc, sc);
    drawAssembledDish(ctx, plate.ingredients);
    ctx.restore();

    const recipe = identifyPlate(plate.ingredients);
    if (recipe) {
      const counts: Record<string, number> = {};
      for (const ing of plate.ingredients) counts[ing] = (counts[ing] || 0) + 1;
      const isDone =
        (recipe === 'herb_burger' && (counts.cheese || 0) >= 1) ||
        (recipe === 'chicken_deluxe' && (counts.lettuce || 0) >= 1 && (counts.tomato || 0) >= 1) ||
        (recipe === 'matcha_donut' && (counts.matcha_cream || 0) >= 1) ||
        (recipe === 'berry_donut' && (counts.berry_compote || 0) >= 1) ||
        recipe === 'crispy_fries';

      const labels: Record<string, string> = {
        herb_burger: 'Burger',
        chicken_deluxe: 'Chicken',
        matcha_donut: 'Matcha Donut',
        berry_donut: 'Berry Donut',
        crispy_fries: 'Fries',
      };

      const pulse = isDone ? 1 + Math.sin(time * 5) * 0.03 : 1;
      ctx.save();
      ctx.translate(c.x, rect.y + rect.h - 2);
      ctx.scale(pulse, pulse);
      fillStrokeRoundRect(
        ctx,
        -40,
        -15,
        80,
        17,
        6,
        isDone ? '#DCFCE7' : '#FEF3C7',
        isDone ? '#15803D' : OUTLINE,
        1.6
      );
      ctx.fillStyle = isDone ? '#14532D' : OUTLINE;
      ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isDone ? `✓ ${labels[recipe]}` : `${labels[recipe]}...`, 0, -3);
      ctx.restore();
    }

    // 1-tap clear corner button
    const clearX = rect.x + rect.w - 10;
    const clearY = rect.y + 10;
    ctx.beginPath();
    ctx.arc(clearX, clearY, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FEE2E2';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#B91C1C';
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('×', clearX, clearY + 3.8);
  } else {
    ctx.fillStyle = '#A08872';
    ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Plate ${plate.id + 1}`, c.x, c.y + 6);
  }

  ctx.restore();
}

export function drawAssembledDish(ctx: CanvasRenderingContext2D, ingredients: PlateIngredient[]) {
  const c: Record<string, number> = {};
  ingredients.forEach((i) => {
    c[i] = (c[i] || 0) + 1;
  });

  // 1. Fries Basket
  if (c.fries && !c.toasted_bun && !c.glazed_donut) {
    drawFoodSprite(ctx, 'fries', 0, -4, 1.08);
    return;
  }

  // 2. Donut Assembly
  if (c.glazed_donut || (!c.toasted_bun && (c.matcha_cream || c.berry_compote))) {
    if (c.glazed_donut) {
      drawFoodSprite(ctx, 'glazed_donut', 0, 2, 1.05);
    }
    if (c.matcha_cream) {
      // Matcha green glaze & pistachio bits on top of donut
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -1, 29, 17, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#6D9B5E';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -1, 9, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FAF5EC';
      ctx.fill();
      ctx.stroke();
      [[-15, -6], [14, -7], [-12, 8], [15, 7]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = '#DCE6C8';
        ctx.fill();
      });
      ctx.restore();
    } else if (c.berry_compote) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -1, 29, 17, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#C95463';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -1, 9, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FAF5EC';
      ctx.fill();
      ctx.stroke();
      [[-14, -6], [13, -7], [10, 8]].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#5D4C73';
        ctx.fill();
      });
      ctx.restore();
    }
    return;
  }

  // 3. Burger Assembly
  let yOff = 8;
  if (c.toasted_bun) {
    // Bottom bun
    fillStrokeRoundRect(ctx, -30, yOff - 5, 60, 12, 5, '#D99B52', OUTLINE, 2);
    yOff -= 10;
  }
  if (c.cooked_beef) {
    fillStrokeRoundRect(ctx, -32, yOff - 6, 64, 13, 6, '#6E3B28', OUTLINE, 2);
    yOff -= 10;
  }
  if (c.cooked_chicken) {
    fillStrokeRoundRect(ctx, -32, yOff - 6, 64, 13, 6, '#D98A36', OUTLINE, 2);
    yOff -= 10;
  }
  if (c.cheese) {
    ctx.beginPath();
    ctx.moveTo(-30, yOff);
    ctx.lineTo(30, yOff);
    ctx.lineTo(20, yOff + 9);
    ctx.lineTo(0, yOff + 4);
    ctx.lineTo(-20, yOff + 9);
    ctx.closePath();
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    yOff -= 6;
  }
  if (c.lettuce) {
    ctx.beginPath();
    ctx.ellipse(0, yOff, 32, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#65A30D';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    yOff -= 6;
  }
  if (c.tomato) {
    ctx.beginPath();
    ctx.ellipse(-8, yOff, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(10, yOff, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#DC2626';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    yOff -= 6;
  }
  if (c.toasted_bun) {
    // Top sesame dome
    ctx.beginPath();
    ctx.ellipse(0, yOff + 4, 30, 15, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#E5B26B';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
    [[-12, yOff - 3], [0, yOff - 6], [13, yOff - 2]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF6';
      ctx.fill();
    });
  }
}

export function drawFoodSprite(
  ctx: CanvasRenderingContext2D,
  id: CookableId | PlateIngredient,
  cx: number,
  cy: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  switch (id) {
    case 'raw_beef':
      fillStrokeRoundRect(ctx, -22, -10, 44, 20, 9, '#C24D4D', OUTLINE, 2);
      break;
    case 'cooked_beef':
      fillStrokeRoundRect(ctx, -24, -10, 48, 20, 9, '#6E3B28', OUTLINE, 2);
      ctx.strokeStyle = '#3B1E12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.lineTo(-6, 6);
      ctx.moveTo(0, -6);
      ctx.lineTo(8, 6);
      ctx.stroke();
      break;
    case 'raw_chicken':
      ctx.beginPath();
      ctx.ellipse(0, 0, 23, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#F5CBA7';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    case 'cooked_chicken':
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#D98A36';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    case 'raw_bun':
    case 'toasted_bun': {
      const fill = id === 'raw_bun' ? '#F5DEC0' : '#E5B26B';
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 13, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.stroke();
      fillStrokeRoundRect(ctx, -22, 3, 44, 8, 3, fill, OUTLINE, 2);
      break;
    }
    case 'raw_donut':
    case 'glazed_donut': {
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = id === 'raw_donut' ? '#F3DFC1' : '#DFAA63';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FAF5EC';
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'lettuce':
      ctx.beginPath();
      ctx.ellipse(0, 0, 21, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#65A30D';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      break;
    case 'tomato':
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#FCA5A5';
      ctx.fill();
      break;
    case 'cheese':
      fillStrokeRoundRect(ctx, -18, -11, 36, 22, 4, '#FACC15', OUTLINE, 1.8);
      break;
    case 'matcha_cream':
      ctx.beginPath();
      ctx.arc(0, 1, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#6D9B5E';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-4, -3, 3, 0, Math.PI * 2);
      ctx.arc(5, 2, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#DCE6C8';
      ctx.fill();
      break;
    case 'berry_compote':
      ctx.beginPath();
      ctx.arc(-5, 2, 8, 0, Math.PI * 2);
      ctx.arc(6, -1, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#B84B59';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      break;
    case 'fries':
      [-10, -4, 2, 8].forEach((fx) => {
        fillStrokeRoundRect(ctx, fx, -18, 5, 20, 2, '#FACC15', OUTLINE, 1.3);
      });
      fillStrokeRoundRect(ctx, -15, -4, 30, 18, 5, '#B91C1C', OUTLINE, 1.8);
      break;
  }

  ctx.restore();
}

function drawColdPrepStation(ctx: CanvasRenderingContext2D, state: RenderState) {
  const bins = state.layout.coldBins;
  const minX = bins[0].rect.x - 6;
  const minY = bins[0].rect.y - 6;
  const maxX = bins[2].rect.x + bins[2].rect.w + 6;
  const maxY = bins[5].rect.y + bins[5].rect.h + 6;

  // Warm cream enamel & walnut chilled garnish caddy
  const trayGrad = ctx.createLinearGradient(minX, minY, minX, maxY);
  trayGrad.addColorStop(0, '#FBF4E8');
  trayGrad.addColorStop(0.55, '#E4D2B7');
  trayGrad.addColorStop(1, '#B3936F');
  fillStrokeRoundRect(ctx, minX, minY, maxX - minX, maxY - minY, 12, trayGrad, OUTLINE, 2.2);

  bins.forEach((bin) => {
    const r = bin.rect;
    fillStrokeRoundRect(ctx, r.x, r.y, r.w, r.h, 8, '#EFE2CE', '#7B5A40', 1.6);
    fillStrokeRoundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 16, 5, '#FFFDF9', '#C9B396', 1.1);
    const c = rectCenter(r);
    drawFoodSprite(ctx, bin.id as ColdIngredientId, c.x, c.y - 6, Math.min(0.9, r.w / 62));

    ctx.fillStyle = OUTLINE;
    ctx.font = `700 ${Math.max(8.5, Math.min(10.5, Math.round(r.w * 0.145)))}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(bin.label, c.x, r.y + r.h - 3.5);
  });
}

function drawBeverageDispenser(ctx: CanvasRenderingContext2D, state: RenderState) {
  const slots = state.layout.drinkSlots;
  const minX = slots[0].rect.x - 6;
  const minY = slots[0].rect.y - 6;
  const maxX = slots[2].rect.x + slots[2].rect.w + 6;
  const maxY = slots[2].rect.y + slots[2].rect.h + 6;

  // Artisanal Sage-Green & Brass Espresso/Tea Bar Housing
  const bodyGrad = ctx.createLinearGradient(minX, minY, minX, maxY);
  bodyGrad.addColorStop(0, '#8FA88B');
  bodyGrad.addColorStop(0.22, '#627D62');
  bodyGrad.addColorStop(0.85, '#425944');
  bodyGrad.addColorStop(1, '#2D3E2E');
  fillStrokeRoundRect(ctx, minX, minY, maxX - minX, maxY - minY, 12, bodyGrad, OUTLINE, 2.2);

  slots.forEach((slotCfg, idx) => {
    const drink = state.drinks[idx];
    const r = slotCfg.rect;
    const def = DRINKS[slotCfg.id];
    const isSelectedDrink =
      state.selectedSource?.sourceType === 'DRINK' && state.selectedSource.sourceIndex === idx;
    fillStrokeRoundRect(
      ctx,
      r.x,
      r.y,
      r.w,
      r.h,
      8,
      '#34241A',
      isSelectedDrink ? '#FACC15' : '#A98253',
      isSelectedDrink ? 3 : 1.6
    );

    const cx = r.x + r.w / 2;
    // Copper/Brass grouphead & flavor tap
    fillStrokeRoundRect(ctx, cx - 10, r.y + 4, 20, 10, 3, def.color, OUTLINE, 1.6);
    ctx.fillStyle = '#E5BE82';
    ctx.fillRect(cx - 2.5, r.y + 14, 5, 6);

    if (drink.status === 'POURING') {
      ctx.fillStyle = def.highlight;
      ctx.fillRect(cx - 2, r.y + 20, 4, r.h - 42);
    }

    const cupW = Math.min(38, r.w * 0.65);
    const cupH = Math.min(48, r.h * 0.5);
    const cupY = r.y + r.h - cupH / 2 - 16;
    const fillRatio =
      drink.status === 'READY'
        ? 1
        : drink.status === 'POURING'
          ? Math.min(1, drink.progress / drink.pourTime)
          : 0;

    drawDrinkCupGraphic(ctx, cx, cupY, cupW, cupH, slotCfg.id, fillRatio);

    ctx.fillStyle = isSelectedDrink ? '#FACC15' : drink.status === 'READY' ? '#86EFAC' : '#F3E7D4';
    ctx.font = `700 ${Math.max(8, Math.min(9.5, Math.round(r.w * 0.135)))}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(
      isSelectedDrink
        ? 'TAP GUEST'
        : drink.status === 'READY'
          ? 'READY!'
          : drink.status === 'POURING'
            ? 'POURING'
            : slotCfg.label,
      cx,
      r.y + r.h - 4
    );
  });
}

export function drawDrinkCupGraphic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cupW: number,
  cupH: number,
  id: BistroDrinkId,
  fillRatio: number
) {
  const def = DRINKS[id];
  const botW = cupW * 0.72;
  const topY = cy - cupH / 2;
  const botY = cy + cupH / 2;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - cupW / 2, topY);
  ctx.lineTo(cx + cupW / 2, topY);
  ctx.lineTo(cx + botW / 2, botY);
  ctx.lineTo(cx - botW / 2, botY);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 250, 240, 0.25)';
  ctx.fill();
  ctx.strokeStyle = '#F5EBD8';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  if (fillRatio > 0.04) {
    ctx.save();
    ctx.clip();
    const fillH = cupH * fillRatio;
    ctx.fillStyle = def.color;
    ctx.fillRect(cx - cupW / 2, botY - fillH, cupW, fillH);
    ctx.fillStyle = def.highlight;
    ctx.fillRect(cx - cupW / 2, botY - fillH, cupW, 4);
    ctx.restore();
  }
  ctx.restore();
}

function drawHotStationBackground(ctx: CanvasRenderingContext2D, state: RenderState) {
  const { width: W, height: H, tier2End } = state.layout;
  const tileGrad = ctx.createLinearGradient(0, tier2End, 0, H);
  tileGrad.addColorStop(0, '#8A6F59');
  tileGrad.addColorStop(0.45, '#6B523F');
  tileGrad.addColorStop(1, '#4A3628');
  ctx.fillStyle = tileGrad;
  ctx.fillRect(0, tier2End, W, H - tier2End);

  // Subtle warm café tile lines along stove counter
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 244, 224, 0.08)';
  ctx.lineWidth = 1.4;
  for (let tx = 36; tx < W; tx += 72) {
    ctx.beginPath();
    ctx.moveTo(tx, tier2End);
    ctx.lineTo(tx, H);
    ctx.stroke();
  }
  const midY = tier2End + (H - tier2End) * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(W, midY);
  ctx.stroke();
  ctx.restore();
}

function drawRawBin(ctx: CanvasRenderingContext2D, id: CookableId, rect: Rect, label: string) {
  const trayG = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  trayG.addColorStop(0, '#FBF4E8');
  trayG.addColorStop(0.6, '#E2CEB3');
  trayG.addColorStop(1, '#B59470');
  fillStrokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10, trayG, OUTLINE, 2);

  fillStrokeRoundRect(
    ctx,
    rect.x + 4,
    rect.y + 4,
    rect.w - 8,
    rect.h - 18,
    6,
    '#FFFDF9',
    '#B59470',
    1.2
  );

  const c = rectCenter(rect);
  drawFoodSprite(ctx, id, c.x, c.y - 6, Math.min(0.88, rect.w / 62));

  ctx.fillStyle = OUTLINE;
  ctx.font = `700 ${Math.max(8.5, Math.min(10.5, Math.round(rect.w * 0.14)))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, c.x, rect.y + rect.h - 3.5);
}

function drawGrillStation(ctx: CanvasRenderingContext2D, state: RenderState) {
  const area = state.layout.grillArea;
  const isTarget = state.drag?.sourceType === 'RAW_BIN' && (state.drag.rawId === 'raw_beef' || state.drag.rawId === 'raw_chicken');

  fillStrokeRoundRect(
    ctx,
    area.x,
    area.y,
    area.w,
    area.h,
    12,
    '#3B2B22',
    isTarget ? '#F59E0B' : OUTLINE,
    isTarget ? 3 : 2.2
  );

  // Warm iron grill grates
  ctx.strokeStyle = '#5B4538';
  ctx.lineWidth = 3;
  for (let y = area.y + 24; y < area.y + area.h - 10; y += 11) {
    ctx.beginPath();
    ctx.moveTo(area.x + 10, y);
    ctx.lineTo(area.x + area.w - 10, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#FCD396';
  ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAST-IRON GRILL', area.x + area.w / 2, area.y + 13);

  state.grill.forEach((slot, idx) => {
    const r = state.layout.grillSlots[idx];
    const c = rectCenter(r);
    fillStrokeRoundRect(ctx, r.x, r.y, r.w, r.h, 8, 'rgba(34, 22, 16, 0.58)', '#785A46', 1.4);

    if (slot.item) {
      // Glowing burner coil beneath food
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 4, r.w * 0.34, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = slot.status === 'BURNING' ? 'rgba(239,68,68,0.45)' : 'rgba(249,115,22,0.38)';
      ctx.fill();

      const spriteId =
        slot.status === 'COOKING'
          ? slot.item
          : slot.item === 'raw_beef'
            ? 'cooked_beef'
            : 'cooked_chicken';
      const pop = slot.popAnim > 0 ? 1 + Math.sin(slot.popAnim * Math.PI) * 0.16 : 1;
      ctx.save();
      if (slot.status === 'BURNT') ctx.filter = 'brightness(0.28)';
      drawFoodSprite(ctx, spriteId, c.x, c.y - 4, Math.min(0.92, r.w / 62) * pop);
      ctx.restore();

      drawCookProgressBar(ctx, r, slot.elapsed, slot.cookTime, slot.burnTime, slot.status, state.time);
    }
  });
}

function drawPaniniPress(ctx: CanvasRenderingContext2D, state: RenderState) {
  const area = state.layout.pressArea;
  const isTarget = state.drag?.sourceType === 'RAW_BIN' && (state.drag.rawId === 'raw_bun' || state.drag.rawId === 'raw_donut');

  fillStrokeRoundRect(
    ctx,
    area.x,
    area.y,
    area.w,
    area.h,
    12,
    '#6B4F3B',
    isTarget ? '#FBBF24' : OUTLINE,
    isTarget ? 3 : 2.2
  );

  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BAKERY PRESS', area.x + area.w / 2, area.y + 13);

  state.press.forEach((slot, idx) => {
    const r = state.layout.pressSlots[idx];
    const c = rectCenter(r);
    fillStrokeRoundRect(ctx, r.x, r.y, r.w, r.h, 8, '#3B2B22', '#9A7656', 1.4);

    if (slot.item) {
      const spriteId =
        slot.status === 'COOKING'
          ? slot.item
          : slot.item === 'raw_bun'
            ? 'toasted_bun'
            : 'glazed_donut';
      const pop = slot.popAnim > 0 ? 1 + Math.sin(slot.popAnim * Math.PI) * 0.16 : 1;
      ctx.save();
      if (slot.status === 'BURNT') ctx.filter = 'brightness(0.28)';
      drawFoodSprite(ctx, spriteId, c.x, c.y - 4, Math.min(0.88, r.w / 62) * pop);
      ctx.restore();

      drawCookProgressBar(ctx, r, slot.elapsed, slot.cookTime, slot.burnTime, slot.status, state.time);
    }
  });
}

function drawCookProgressBar(
  ctx: CanvasRenderingContext2D,
  r: Rect,
  elapsed: number,
  cookTime: number,
  burnTime: number,
  status: CookingStatus,
  time: number
) {
  const barW = r.w - 12;
  const barX = r.x + 6;
  const barY = r.y + r.h - 14;
  fillStrokeRoundRect(ctx, barX, barY, barW, 8, 4, '#2A1D15', '#785A46', 1);

  if (status === 'COOKING') {
    const pct = Math.min(1, elapsed / cookTime);
    ctx.fillStyle = '#F59E0B';
    roundRectPath(ctx, barX + 1, barY + 1, Math.max(4, (barW - 2) * pct), 6, 3);
    ctx.fill();
  } else if (status === 'READY') {
    ctx.fillStyle = '#22C55E';
    roundRectPath(ctx, barX + 1, barY + 1, barW - 2, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#86EFAC';
    ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY!', r.x + r.w / 2, r.y + 12);
  } else if (status === 'BURNING') {
    const blink = Math.sin(time * 16) > 0;
    ctx.fillStyle = blink ? '#EF4444' : '#F97316';
    roundRectPath(ctx, barX + 1, barY + 1, Math.max(4, (barW - 2) * (1 - (elapsed - cookTime) / (burnTime - cookTime))), 6, 3);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GRAB!', r.x + r.w / 2, r.y + 12);
  } else if (status === 'BURNT') {
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BURNT →', r.x + r.w / 2, r.y + 12);
  }
}

function drawTrashBin(
  ctx: CanvasRenderingContext2D,
  r: Rect,
  lidAngle: number,
  isHover: boolean,
  isDragging: boolean
) {
  const c = rectCenter(r);
  ctx.save();
  fillStrokeRoundRect(
    ctx,
    r.x,
    r.y + 12,
    r.w,
    r.h - 12,
    10,
    isHover ? '#7F1D1D' : '#574437',
    isHover ? '#F87171' : isDragging ? '#D9C09E' : OUTLINE,
    isHover ? 3 : 2
  );

  // Lid lifting when hovered
  ctx.save();
  ctx.translate(r.x + 2, r.y + 12);
  ctx.rotate(-lidAngle * 0.55);
  fillStrokeRoundRect(ctx, -2, -8, r.w, 10, 4, '#9E8267', OUTLINE, 2);
  ctx.restore();

  ctx.fillStyle = '#FAF3E6';
  ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TRASH', c.x, c.y + 8);
  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawDraggedPayload(ctx: CanvasRenderingContext2D, drag: DragPayload) {
  ctx.save();
  ctx.translate(drag.x, drag.y);
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 6;

  if (drag.sourceType === 'PLATE' && drag.plateIngredients) {
    drawAssembledDish(ctx, drag.plateIngredients);
  } else if (drag.sourceType === 'DRINK' && drag.drinkId) {
    drawDrinkCupGraphic(ctx, 0, 0, 42, 54, drag.drinkId, 1);
  } else if (drag.rawId) {
    drawFoodSprite(ctx, drag.rawId, 0, 0, 1.08);
  } else if (drag.plateIngredient) {
    ctx.save();
    if (drag.isBurnt) ctx.filter = 'brightness(0.3)';
    drawFoodSprite(ctx, drag.plateIngredient, 0, 0, 1.08);
    ctx.restore();
  }

  ctx.restore();
}

function drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]) {
  texts.forEach((ft) => {
    const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.font = '800 17px "Fraunces", serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#2C1810';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    if (ft.subtext) {
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.strokeText(ft.subtext, ft.x, ft.y + 15);
      ctx.fillStyle = '#FFFDF9';
      ctx.fillText(ft.subtext, ft.x, ft.y + 15);
    }
    ctx.restore();
  });
}
