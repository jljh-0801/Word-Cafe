import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  ChefHat,
  Clock,
  Flame,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  BistroScenario,
  DRINKS,
  evaluatePlateForOrder,
  pickScenarioForLevel,
  PlateIngredient,
  RECIPES,
} from '../data/bistroOrders';
import { CATALOG_MAP, getCafeAmbianceBonus } from '../data/cafeCatalog';
import { VOCAB_MAP } from '../data/vocabBank';
import { computeKitchenLayout, KitchenLayout, pointInRect, rectCenter } from '../kitchen/layout';
import {
  ActiveCustomer,
  DragPayload,
  DrinkSlot,
  FloatingText,
  GrillSlot,
  Particle,
  PlateSlot,
  PressSlot,
  renderKitchen,
} from '../kitchen/renderer';
import { findSmartPlateFor } from '../kitchen/smartPlate';
import { KitchenOrder, PlayerState } from '../types/game';
import { kitchenSound } from '../utils/kitchenSound';
import { speakWord } from '../utils/sound';
import { CafeItemSvg, CafeRoomBackdrop } from './CafeArtwork';
import { CustomerBubblesOverlay } from './CustomerBubblesOverlay';

interface KitchenPlayModeProps {
  state: PlayerState;
  initialRush?: boolean;
  onRecordKitchenServe: (
    order: KitchenOrder,
    isCorrect: boolean,
    isRetry: boolean,
    isRush?: boolean
  ) => {
    coinsAwarded: number;
    xpAwarded: number;
    streakBonus: number;
  };
  onToggleBookmark: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onOpenXpDrills: () => void;
  onOpenDesignCafe: () => void;
}

const COZY_SHIFT_DURATION = 240;
const RUSH_SHIFT_DURATION = 150;

function createInitialGrill(): GrillSlot[] {
  return [0, 1, 2].map((id) => ({
    id,
    item: null,
    elapsed: 0,
    cookTime: 3.2,
    burnTime: 16.0,
    status: 'EMPTY',
    popAnim: 0,
  }));
}

function createInitialPress(): PressSlot[] {
  return [0, 1].map((id) => ({
    id,
    item: null,
    elapsed: 0,
    cookTime: 2.4,
    burnTime: 14.5,
    status: 'EMPTY',
    popAnim: 0,
  }));
}

function createInitialPlates(): PlateSlot[] {
  return [0, 1, 2].map((id) => ({
    id,
    ingredients: [],
    bounceAnim: 0,
  }));
}

function createInitialDrinks(): DrinkSlot[] {
  return (['lemon_tea', 'matcha_latte', 'espresso'] as const).map((id) => ({
    id,
    status: 'EMPTY',
    progress: 0,
    pourTime: id === 'espresso' ? 1.5 : 1.9,
    bounceAnim: 0,
  }));
}

function applyUpgradesToStations(
  grill: GrillSlot[],
  press: PressSlot[],
  drinks: DrinkSlot[],
  ownedUpgradeIds: string[]
) {
  const hasSpeedGrill = ownedUpgradeIds.includes('upg_speed_grill');
  const hasNonstick = ownedUpgradeIds.includes('upg_nonstick_press');
  const hasTurboBrewer = ownedUpgradeIds.includes('upg_turbo_brewer');

  grill.forEach((slot) => {
    slot.cookTime = hasSpeedGrill ? 2.2 : 3.2;
    slot.burnTime = hasNonstick ? 21.0 : 16.0;
  });
  press.forEach((slot) => {
    slot.cookTime = hasNonstick ? 1.8 : 2.4;
    slot.burnTime = hasNonstick ? 19.5 : 14.5;
  });
  drinks.forEach((drink) => {
    if (hasTurboBrewer) {
      drink.pourTime = drink.id === 'espresso' ? 1.0 : 1.25;
    } else {
      drink.pourTime = drink.id === 'espresso' ? 1.5 : 1.9;
    }
  });
}

function scenarioToKitchenOrder(scenario: BistroScenario): KitchenOrder {
  return {
    id: scenario.id,
    category: scenario.dish
      ? scenario.dish.includes('donut')
        ? 'donut'
        : scenario.dish === 'crispy_fries'
          ? 'pastry'
          : 'burger'
      : 'drink',
    dishName: scenario.dish
      ? RECIPES[scenario.dish].name
      : scenario.drink
        ? DRINKS[scenario.drink].name
        : 'Café Order',
    cefr: scenario.cefr,
    customerId: scenario.customerId,
    prompt: scenario.dialogue,
    requiredBase: 'base_brioche',
    requiredCore: 'core_beef_patty',
    requiredFinish: 'finish_pure',
    vocabIds: scenario.vocabIds,
    highlightWords: scenario.clues.map((c) => c.phrase),
    explanation: scenario.clarifyReply,
  };
}

export const KitchenPlayMode: React.FC<KitchenPlayModeProps> = ({
  state,
  initialRush = false,
  onRecordKitchenServe,
  onToggleBookmark,
  onToggleMastered,
  onOpenXpDrills,
  onOpenDesignCafe,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dprRef = useRef<number>(1);

  const [isRush, setIsRush] = useState(initialRush);
  const [shiftEnded, setShiftEnded] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [studyingVocabId, setStudyingVocabId] = useState<string | null>(null);
  const [showQuickMenu, setShowQuickMenu] = useState(true);
  const [soundMuted, setSoundMuted] = useState(!state.soundEnabled);

  const [timeLeft, setTimeLeft] = useState(
    initialRush ? RUSH_SHIFT_DURATION : COZY_SHIFT_DURATION
  );
  const [servedCount, setServedCount] = useState(0);
  const [sessionCoins, setSessionCoins] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionStreak, setSessionStreak] = useState(0);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uiCustomers, setUiCustomers] = useState<(ActiveCustomer | null)[]>([null, null, null]);
  const [layoutState, setLayoutState] = useState<KitchenLayout>(() =>
    computeKitchenLayout(920, 690)
  );

  const musicStartedRef = useRef(false);

  // Sync muted setting with player state
  useEffect(() => {
    kitchenSound.setMuted(soundMuted);
    if (soundMuted) {
      kitchenSound.stopMusic();
      musicStartedRef.current = false;
    }
  }, [soundMuted]);

  const isSimPaused = manualPaused || Boolean(studyingVocabId) || shiftEnded;

  const ambianceBonus = getCafeAmbianceBonus(state.placedItems, state.activeTheme);
  const hasTipJarUpgrade = state.ownedUpgradeIds.includes('upg_tip_jar');
  const totalTipBonusPct = ambianceBonus.tipPercent + (hasTipJarUpgrade ? 20 : 0);
  const totalExtraPatienceSec = ambianceBonus.extraPatienceSec + (hasTipJarUpgrade ? 4 : 0);

  // Mutable 60FPS simulation state
  const simRef = useRef<{
    isPaused: boolean;
    isRush: boolean;
    cefrPref: PlayerState['cefrPreference'];
    themeId: PlayerState['activeTheme'];
    ownedItemIds: string[];
    ownedUpgradeIds: string[];
    extraPatienceSec: number;
    time: number;
    timeLeft: number;
    streak: number;
    layout: KitchenLayout;
    customers: (ActiveCustomer | null)[];
    scenarioMap: Record<string, BistroScenario>;
    customerDishQuality: Record<string, 'EXACT' | 'PARTIAL'>;
    customerTriedWrong: Record<string, boolean>;
    recentScenarioIds: string[];
    globalSpawnTimer: number;
    slotCooldowns: number[];
    grill: GrillSlot[];
    press: PressSlot[];
    plates: PlateSlot[];
    drinks: DrinkSlot[];
    particles: Particle[];
    floatingTexts: FloatingText[];
    drag: DragPayload | null;
    selectedSource: DragPayload | null;
    shakeAmount: number;
    trashLidAngle: number;
  }>({
    isPaused: false,
    isRush: initialRush,
    cefrPref: state.cefrPreference,
    themeId: state.activeTheme,
    ownedItemIds: state.ownedItemIds,
    ownedUpgradeIds: state.ownedUpgradeIds,
    extraPatienceSec: totalExtraPatienceSec,
    time: 0,
    timeLeft: initialRush ? RUSH_SHIFT_DURATION : COZY_SHIFT_DURATION,
    streak: 0,
    layout: layoutState,
    customers: [null, null, null],
    scenarioMap: {},
    customerDishQuality: {},
    customerTriedWrong: {},
    recentScenarioIds: [],
    globalSpawnTimer: 0.4,
    slotCooldowns: [0, 0, 0],
    grill: createInitialGrill(),
    press: createInitialPress(),
    plates: createInitialPlates(),
    drinks: createInitialDrinks(),
    particles: [],
    floatingTexts: [],
    drag: null,
    selectedSource: null,
    shakeAmount: 0,
    trashLidAngle: 0,
  });

  useEffect(() => {
    simRef.current.isPaused = isSimPaused;
    if (isSimPaused) {
      kitchenSound.stopSizzle();
      kitchenSound.stopMusic();
      musicStartedRef.current = false;
    }
  }, [isSimPaused]);

  useEffect(() => {
    const s = simRef.current;
    s.cefrPref = state.cefrPreference;
    s.themeId = state.activeTheme;
    s.ownedItemIds = state.ownedItemIds;
    s.ownedUpgradeIds = state.ownedUpgradeIds;
    s.extraPatienceSec = totalExtraPatienceSec;
    applyUpgradesToStations(s.grill, s.press, s.drinks, state.ownedUpgradeIds);
  }, [state.cefrPreference, state.activeTheme, state.ownedItemIds, state.ownedUpgradeIds, totalExtraPatienceSec]);

  // Responsive ResizeObserver for crisp DPR-scaled Canvas
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(360, Math.round(rect.width));
      const h = Math.max(500, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dprRef.current = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const nextLayout = computeKitchenLayout(w, h);
      simRef.current.layout = nextLayout;
      setLayoutState(nextLayout);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, [shiftEnded]);

  const spawnParticles = (
    x: number,
    y: number,
    count: number,
    kind: Particle['kind'],
    color: string
  ) => {
    const s = simRef.current;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = kind === 'star' ? 55 + Math.random() * 100 : 18 + Math.random() * 42;
      s.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(angle) * speed,
        vy:
          kind === 'smoke' || kind === 'steam'
            ? -28 - Math.random() * 30
            : Math.sin(angle) * speed - 36,
        size: kind === 'star' ? 4.5 + Math.random() * 3.5 : 3 + Math.random() * 3.5,
        alpha: 0.95,
        life: 0,
        maxLife: kind === 'star' ? 0.85 : 0.65 + Math.random() * 0.35,
        color,
        kind,
      });
    }
  };

  const addFloatingText = (
    x: number,
    y: number,
    text: string,
    color: string,
    subtext?: string
  ) => {
    simRef.current.floatingTexts.push({
      x,
      y,
      vy: -36,
      text,
      subtext,
      color,
      life: 0,
      maxLife: 1.35,
    });
  };

  const resetShift = useCallback((rushMode: boolean) => {
    const s = simRef.current;
    const dur = rushMode ? RUSH_SHIFT_DURATION : COZY_SHIFT_DURATION;
    s.isRush = rushMode;
    s.timeLeft = dur;
    s.streak = 0;
    s.customers = [null, null, null];
    s.scenarioMap = {};
    s.customerDishQuality = {};
    s.customerTriedWrong = {};
    s.recentScenarioIds = [];
    s.globalSpawnTimer = 0.35;
    s.slotCooldowns = [0, 0, 0];
    s.grill = createInitialGrill();
    s.press = createInitialPress();
    s.plates = createInitialPlates();
    s.drinks = createInitialDrinks();
    applyUpgradesToStations(s.grill, s.press, s.drinks, s.ownedUpgradeIds);
    s.particles = [];
    s.floatingTexts = [];
    s.drag = null;
    s.selectedSource = null;
    s.shakeAmount = 0;

    setIsRush(rushMode);
    setTimeLeft(dur);
    setServedCount(0);
    setSessionCoins(0);
    setSessionXp(0);
    setSessionStreak(0);
    setDiscoveredIds([]);
    setStudyingVocabId(null);
    setManualPaused(false);
    setShiftEnded(false);
    setUiCustomers([null, null, null]);
    kitchenSound.playGrillDing();
  }, []);

  // Main 60FPS Simulation + Render Loop
  useEffect(() => {
    if (shiftEnded) return;
    let rafId = 0;
    let lastTs = performance.now();
    let uiSyncAccum = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const s = simRef.current;
      s.time += dt;

      if (!s.isPaused) {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        if (s.timeLeft <= 0) {
          kitchenSound.stopSizzle();
          kitchenSound.stopMusic();
          setShiftEnded(true);
          return;
        }

        // Grill cooking loop
        let anySizzling = false;
        s.grill.forEach((slot, idx) => {
          if (slot.popAnim > 0) slot.popAnim = Math.max(0, slot.popAnim - dt * 3);
          if (!slot.item || slot.status === 'BURNT') return;
          anySizzling = true;
          slot.elapsed += dt;
          const c = rectCenter(s.layout.grillSlots[idx]);

          if (slot.status === 'COOKING' && slot.elapsed >= slot.cookTime) {
            slot.status = 'READY';
            slot.popAnim = 1;
            kitchenSound.playGrillDing();
            spawnParticles(c.x, c.y - 10, 6, 'steam', 'rgba(255,255,255,0.85)');
          } else if (slot.status === 'READY' && slot.elapsed >= slot.burnTime - 2.6) {
            slot.status = 'BURNING';
            kitchenSound.playBurnAlarm();
          } else if (slot.status === 'BURNING' && slot.elapsed >= slot.burnTime) {
            slot.status = 'BURNT';
            s.shakeAmount = 6;
            kitchenSound.playBurnAlarm();
            addFloatingText(c.x, c.y - 18, 'BURNT!', '#EF4444', 'Drag to Trash');
          }

          if (Math.random() < dt * (slot.status === 'BURNING' ? 9 : 4)) {
            spawnParticles(
              c.x,
              c.y - 4,
              1,
              slot.status === 'BURNING' ? 'smoke' : 'spark',
              slot.status === 'BURNING' ? '#374151' : '#FACC15'
            );
          }
        });
        kitchenSound.updateSizzle(anySizzling);

        // Bakery / Panini Press loop
        s.press.forEach((slot, idx) => {
          if (slot.popAnim > 0) slot.popAnim = Math.max(0, slot.popAnim - dt * 3);
          if (!slot.item || slot.status === 'BURNT') return;
          slot.elapsed += dt;
          const c = rectCenter(s.layout.pressSlots[idx]);

          if (slot.status === 'COOKING' && slot.elapsed >= slot.cookTime) {
            slot.status = 'READY';
            slot.popAnim = 1;
            kitchenSound.playToasterPop();
            spawnParticles(c.x, c.y - 10, 7, 'steam', 'rgba(255,255,255,0.85)');
          } else if (slot.status === 'READY' && slot.elapsed >= slot.burnTime - 2.4) {
            slot.status = 'BURNING';
            kitchenSound.playBurnAlarm();
          } else if (slot.status === 'BURNING' && slot.elapsed >= slot.burnTime) {
            slot.status = 'BURNT';
            s.shakeAmount = 5;
            addFloatingText(c.x, c.y - 18, 'BURNT!', '#EF4444', 'Drag to Trash');
          }

          if (slot.status === 'COOKING' && Math.random() < dt * 3) {
            spawnParticles(c.x, c.y - 8, 1, 'steam', 'rgba(255,255,255,0.65)');
          }
        });

        // Beverage Pouring loop
        s.drinks.forEach((drink, idx) => {
          if (drink.status === 'POURING') {
            drink.progress += dt;
            if (drink.progress >= drink.pourTime) {
              drink.progress = drink.pourTime;
              drink.status = 'READY';
              drink.bounceAnim = 1;
              const c = rectCenter(s.layout.drinkSlots[idx].rect);
              spawnParticles(c.x, c.y, 5, 'bubble', DRINKS[drink.id].highlight);
            }
          }
          if (drink.bounceAnim > 0) drink.bounceAnim = Math.max(0, drink.bounceAnim - dt * 3);
        });

        // Plates bounce decay
        s.plates.forEach((p) => {
          if (p.bounceAnim > 0) p.bounceAnim = Math.max(0, p.bounceAnim - dt * 3.5);
        });

        // Customer arrival & patience
        for (let idx = 0; idx < 3; idx++) {
          if (s.slotCooldowns[idx] > 0) {
            s.slotCooldowns[idx] = Math.max(0, s.slotCooldowns[idx] - dt);
          }
        }
        const activeCount = s.customers.filter((c) => c !== null).length;
        const maxSimultaneous = s.layout.isCompact ? 2 : s.isRush ? 3 : 2;
        const allowedSlots = s.layout.isCompact ? [0, 1] : [0, 1, 2];
        if (activeCount === 0 && s.globalSpawnTimer > 1.6) {
          s.globalSpawnTimer = 1.6;
        }
        if (activeCount < maxSimultaneous && s.timeLeft > 12) {
          s.globalSpawnTimer -= dt;
          if (s.globalSpawnTimer <= 0) {
            const free = allowedSlots.filter(
              (idx) => s.customers[idx] === null && s.slotCooldowns[idx] <= 0
            );
            const fallback = allowedSlots.filter((idx) => s.customers[idx] === null);
            const candidates = free.length > 0 ? free : fallback;
            if (candidates.length > 0) {
              const slotIdx = (activeCount === 0 ? 0 : candidates[Math.floor(Math.random() * candidates.length)]) as 0 | 1 | 2;
              const scenario = pickScenarioForLevel(s.cefrPref, s.recentScenarioIds);
              s.recentScenarioIds = [scenario.id, ...s.recentScenarioIds].slice(0, 16);
              const maxP =
                (s.isRush ? 65 : scenario.cefr === 'B2' ? 95 : 88) + s.extraPatienceSec;
              const uid = `${scenario.id}_${Date.now()}_${slotIdx}`;
              s.scenarioMap[uid] = scenario;
              s.customers[slotIdx] = {
                slotIndex: slotIdx,
                uid,
                scenarioId: scenario.id,
                customerId: scenario.customerId,
                customerName: scenario.customerName,
                cefr: scenario.cefr,
                dishRequired: Boolean(scenario.dish),
                drinkRequired: Boolean(scenario.drink),
                dialogue: scenario.dialogue,
                clarifyReply: scenario.clarifyReply,
                clues: scenario.clues,
                arrivalX: 0,
                patience: maxP,
                maxPatience: maxP,
                mood: 'THINKING',
                dishServed: false,
                drinkServed: false,
                clarified: false,
                hintStage: 0,
                reactionMessage: null,
                reactionTimer: 0,
                leaving: false,
                leaveProgress: 0,
                bobPhase: Math.random() * Math.PI * 2,
                blinkTimer: 0,
              };
              setDiscoveredIds((prev) => Array.from(new Set([...prev, ...scenario.vocabIds])));
              s.globalSpawnTimer = s.isRush ? 5.5 + Math.random() * 2.5 : 8.5 + Math.random() * 3.5;
              kitchenSound.playVoiceBlip(scenario.customerId);
            }
          }
        }

        for (let i = 0; i < 3; i++) {
          const cust = s.customers[i];
          if (!cust) continue;
          if (!cust.leaving && cust.arrivalX < 1) {
            cust.arrivalX = Math.min(1, cust.arrivalX + dt * 3.5);
          }
          if (cust.blinkTimer > 0) cust.blinkTimer -= dt;
          else if (Math.random() < dt * 0.35) cust.blinkTimer = 0.14;

          if (cust.reactionTimer > 0) {
            cust.reactionTimer -= dt;
            if (cust.reactionTimer <= 0) cust.reactionMessage = null;
          }

          if (cust.leaving) {
            cust.leaveProgress += dt * 2.6;
            if (cust.leaveProgress >= 1) {
              delete s.scenarioMap[cust.uid];
              s.customers[i] = null;
              s.slotCooldowns[i] = 2.6;
            }
          } else if (cust.arrivalX >= 0.95) {
            cust.patience -= dt;
            const ratio = cust.patience / cust.maxPatience;
            if (cust.reactionTimer <= 0) {
              cust.mood = ratio > 0.6 ? 'HAPPY' : ratio > 0.28 ? 'THINKING' : 'IMPATIENT';
            }
            if (cust.patience <= 0) {
              cust.mood = 'DISAPPOINTED';
              cust.leaving = true;
              s.streak = 0;
              setSessionStreak(0);
              kitchenSound.playWrong();
              const c = rectCenter(s.layout.customerSlots[i]);
              addFloatingText(c.x, c.y + 30, 'Order Missed!', '#EF4444');
              const scen = s.scenarioMap[cust.uid];
              if (scen) {
                onRecordKitchenServe(scenarioToKitchenOrder(scen), false, false, s.isRush);
              }
            }
          }
        }
      }

      // Particles & Popups animate smoothly
      s.particles = s.particles.filter((p) => {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'star' || p.kind === 'spark') p.vy += 130 * dt;
        p.alpha = 1 - p.life / p.maxLife;
        return p.life < p.maxLife;
      });

      s.floatingTexts = s.floatingTexts.filter((ft) => {
        ft.life += dt;
        ft.y += ft.vy * dt;
        ft.vy *= 0.96;
        return ft.life < ft.maxLife;
      });

      if (s.shakeAmount > 0) {
        s.shakeAmount = Math.max(0, s.shakeAmount - dt * 24);
      }

      // Hover highlights while dragging
      let hoverPlateIdx: number | null = null;
      let hoverCustomerIdx: number | null = null;
      let hoverTrash = false;

      if (s.drag && s.drag.hasMoved) {
        const { x, y } = s.drag;
        if (
          pointInRect(x, y, s.layout.trashRect, 14) &&
          (s.drag.sourceType === 'GRILL' ||
            s.drag.sourceType === 'PRESS' ||
            s.drag.sourceType === 'PLATE')
        ) {
          hoverTrash = true;
        }
        if (
          !s.drag.isBurnt &&
          (s.drag.sourceType === 'COLD' ||
            s.drag.sourceType === 'GRILL' ||
            s.drag.sourceType === 'PRESS')
        ) {
          s.layout.plateSlots.forEach((r, idx) => {
            if (pointInRect(x, y, r, 14)) hoverPlateIdx = idx;
          });
        }
        if (s.drag.sourceType === 'PLATE' || s.drag.sourceType === 'DRINK') {
          s.layout.customerSlots.forEach((r, idx) => {
            if (s.customers[idx] && !s.customers[idx]!.leaving && pointInRect(x, y, r, 18)) {
              hoverCustomerIdx = idx;
            }
          });
        }
      }

      const targetLid = hoverTrash ? 1 : 0;
      s.trashLidAngle += (targetLid - s.trashLidAngle) * Math.min(1, dt * 14);

      // Render Canvas
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        const dpr = dprRef.current;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, s.layout.width, s.layout.height);
        renderKitchen(ctx, {
          time: s.time,
          streak: s.streak,
          themeId: s.themeId,
          ownedItemIds: s.ownedItemIds,
          layout: s.layout,
          customers: s.customers,
          plates: s.plates,
          grill: s.grill,
          press: s.press,
          drinks: s.drinks,
          particles: s.particles,
          floatingTexts: s.floatingTexts,
          drag: s.drag,
          selectedSource: s.selectedSource,
          shakeAmount: s.shakeAmount,
          hoverPlateIdx,
          hoverCustomerIdx,
          hoverTrash,
          trashLidAngle: s.trashLidAngle,
        });
      }

      // Sync lightweight React HUD ~12fps
      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.08) {
        uiSyncAccum = 0;
        if (!s.isPaused) {
          setTimeLeft(Math.ceil(s.timeLeft));
          setUiCustomers(s.customers.map((c) => (c ? { ...c } : null)));
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      kitchenSound.stopSizzle();
      kitchenSound.stopMusic();
      musicStartedRef.current = false;
    };
  }, [shiftEnded, onRecordKitchenServe]);

  const addIngredientToPlate = (plateIdx: number, ingredient: PlateIngredient) => {
    const s = simRef.current;
    const plate = s.plates[plateIdx];
    if (!plate || plate.ingredients.length >= 10) return false;
    plate.ingredients.push(ingredient);
    plate.bounceAnim = 1;
    kitchenSound.playPlateClink();
    const c = rectCenter(s.layout.plateSlots[plateIdx]);
    spawnParticles(c.x, c.y, 4, 'crumb', '#FEF3C7');
    return true;
  };

  const completeCustomerOrder = (slotIndex: number) => {
    const s = simRef.current;
    const cust = s.customers[slotIndex];
    if (!cust) return;
    const scen = s.scenarioMap[cust.uid];
    if (!scen) return;

    const hadWrong = Boolean(s.customerTriedWrong[cust.uid]);
    const dishQ = scen.dish ? s.customerDishQuality[cust.uid] || 'EXACT' : 'EXACT';
    const isExact = dishQ === 'EXACT' && !hadWrong;

    const reward = onRecordKitchenServe(scenarioToKitchenOrder(scen), true, !isExact, s.isRush);
    if (isExact) {
      s.streak += 1;
    } else {
      s.streak = 0;
    }

    setServedCount((n) => n + 1);
    setSessionCoins((c) => c + reward.coinsAwarded);
    setSessionXp((x) => x + reward.xpAwarded);
    setSessionStreak(s.streak);

    cust.mood = isExact ? 'ECSTATIC' : 'HAPPY';
    cust.leaving = true;
    kitchenSound.playChaChing();

    const center = rectCenter(s.layout.customerSlots[slotIndex]);
    spawnParticles(center.x, center.y + 20, isExact ? 16 : 8, 'star', '#FACC15');
    addFloatingText(
      center.x,
      center.y + 26,
      `+${reward.coinsAwarded} Coins`,
      '#4ADE80',
      `+${reward.xpAwarded} XP${s.streak >= 3 ? ` · ${s.streak}× Streak!` : ''}`
    );
    setUiCustomers([...s.customers]);
  };

  const serveToCustomer = (slotIndex: number, payload: DragPayload): boolean => {
    const s = simRef.current;
    const cust = s.customers[slotIndex];
    if (!cust || cust.leaving) return false;
    const scen = s.scenarioMap[cust.uid];
    if (!scen) return false;
    const center = rectCenter(s.layout.customerSlots[slotIndex]);

    if (payload.sourceType === 'PLATE' && payload.plateIngredients) {
      if (!scen.dish) {
        cust.reactionMessage = 'I only asked for a beverage, thanks!';
        cust.reactionTimer = 2.0;
        cust.mood = 'DISAPPOINTED';
        s.streak = 0;
        s.shakeAmount = 5;
        kitchenSound.playWrong();
        return false;
      }
      if (cust.dishServed) {
        cust.reactionMessage = 'I have my food—just waiting on my drink!';
        cust.reactionTimer = 1.8;
        return false;
      }

      const evalRes = evaluatePlateForOrder(payload.plateIngredients, scen.dish);
      if (evalRes.matchQuality === 'WRONG') {
        s.customerTriedWrong[cust.uid] = true;
        cust.reactionMessage = scen.wrongFeedback;
        cust.reactionTimer = 2.4;
        cust.mood = 'DISAPPOINTED';
        cust.patience = Math.max(4, cust.patience - 4);
        s.streak = 0;
        setSessionStreak(0);
        s.shakeAmount = 6;
        kitchenSound.playWrong();
        onRecordKitchenServe(scenarioToKitchenOrder(scen), false, false, s.isRush);
        return false;
      }

      s.plates[payload.sourceIndex].ingredients = [];
      cust.dishServed = true;
      s.customerDishQuality[cust.uid] = evalRes.matchQuality;
      if (evalRes.matchQuality === 'PARTIAL') {
        cust.reactionMessage = evalRes.reason || 'Close enough!';
        cust.reactionTimer = 1.8;
      }

      if (scen.drink && !cust.drinkServed) {
        cust.patience = Math.min(cust.maxPatience, cust.patience + 7);
        cust.mood = 'HAPPY';
        kitchenSound.playPlateClink();
        addFloatingText(center.x, center.y + 34, 'Dish Served!', '#4ADE80', 'Now drag drink');
        setUiCustomers([...s.customers]);
        return true;
      }

      completeCustomerOrder(slotIndex);
      return true;
    }

    if (payload.sourceType === 'DRINK' && payload.drinkId) {
      if (!scen.drink) {
        cust.reactionMessage = 'No drink for me, thank you!';
        cust.reactionTimer = 1.8;
        kitchenSound.playWrong();
        return false;
      }
      if (cust.drinkServed) {
        cust.reactionMessage = 'I already have my drink!';
        cust.reactionTimer = 1.6;
        return false;
      }
      if (payload.drinkId !== scen.drink) {
        s.customerTriedWrong[cust.uid] = true;
        cust.reactionMessage = scen.wrongFeedback;
        cust.reactionTimer = 2.2;
        cust.mood = 'DISAPPOINTED';
        cust.patience = Math.max(4, cust.patience - 3.5);
        s.streak = 0;
        setSessionStreak(0);
        s.shakeAmount = 5;
        kitchenSound.playWrong();
        onRecordKitchenServe(scenarioToKitchenOrder(scen), false, false, s.isRush);
        return false;
      }

      s.drinks[payload.sourceIndex].status = 'EMPTY';
      s.drinks[payload.sourceIndex].progress = 0;
      cust.drinkServed = true;

      if (scen.dish && !cust.dishServed) {
        cust.patience = Math.min(cust.maxPatience, cust.patience + 7);
        cust.mood = 'HAPPY';
        kitchenSound.playPlateClink();
        addFloatingText(center.x, center.y + 34, 'Drink Served!', '#38BDF8', 'Now serve food');
        setUiCustomers([...s.customers]);
        return true;
      }

      completeCustomerOrder(slotIndex);
      return true;
    }

    return false;
  };

  // Pointer coordinates helper
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isSimPaused) return;
    if (!soundMuted && !musicStartedRef.current) {
      musicStartedRef.current = true;
      kitchenSound.startMusic();
    }
    const s = simRef.current;
    const { x, y } = getCanvasPoint(e);
    const L = s.layout;

    // 0. If a ready plate or drink is currently tap-selected, tapping a guest serves them directly
    if (s.selectedSource) {
      const custIdx = L.customerSlots.findIndex(
        (r, idx) => s.customers[idx] && !s.customers[idx]!.leaving && pointInRect(x, y, r, 22)
      );
      if (custIdx >= 0) {
        serveToCustomer(custIdx, s.selectedSource);
        s.selectedSource = null;
        return;
      }
      if (
        s.selectedSource.sourceType === 'PLATE' &&
        pointInRect(x, y, L.trashRect, 14)
      ) {
        s.plates[s.selectedSource.sourceIndex].ingredients = [];
        s.selectedSource = null;
        kitchenSound.playTrash();
        return;
      }
    }

    // 1. Plate clear button ('×') or drag/tap-select plate
    for (let i = 0; i < L.plateSlots.length; i++) {
      const r = L.plateSlots[i];
      const plate = s.plates[i];
      if (plate.ingredients.length === 0) continue;
      const clearX = r.x + r.w - 10;
      const clearY = r.y + 10;
      if (Math.hypot(x - clearX, y - clearY) <= 13) {
        plate.ingredients = [];
        if (
          s.selectedSource?.sourceType === 'PLATE' &&
          s.selectedSource.sourceIndex === i
        ) {
          s.selectedSource = null;
        }
        kitchenSound.playTrash();
        return;
      }
      if (pointInRect(x, y, r, 4)) {
        e.currentTarget.setPointerCapture(e.pointerId);
        s.drag = {
          sourceType: 'PLATE',
          sourceIndex: i,
          plateIngredients: [...plate.ingredients],
          x,
          y,
          startX: x,
          startY: y,
          hasMoved: false,
        };
        setIsDragging(true);
        return;
      }
    }

    // 2. Drink bays (Tap to pour OR drag if READY)
    for (let i = 0; i < L.drinkSlots.length; i++) {
      const slot = L.drinkSlots[i];
      if (pointInRect(x, y, slot.rect, 4)) {
        const drink = s.drinks[i];
        if (drink.status === 'EMPTY') {
          drink.status = 'POURING';
          drink.progress = 0;
          kitchenSound.playPour();
          return;
        }
        if (drink.status === 'READY') {
          e.currentTarget.setPointerCapture(e.pointerId);
          s.drag = {
            sourceType: 'DRINK',
            sourceIndex: i,
            drinkId: drink.id,
            x,
            y,
            startX: x,
            startY: y,
            hasMoved: false,
          };
          setIsDragging(true);
          return;
        }
      }
    }

    // 3. Cold Prep Bins
    for (let i = 0; i < L.coldBins.length; i++) {
      const bin = L.coldBins[i];
      if (pointInRect(x, y, bin.rect, 4)) {
        e.currentTarget.setPointerCapture(e.pointerId);
        s.drag = {
          sourceType: 'COLD',
          sourceIndex: i,
          plateIngredient: bin.id,
          x,
          y,
          startX: x,
          startY: y,
          hasMoved: false,
        };
        setIsDragging(true);
        return;
      }
    }

    // 4. Raw Ingredient Bins
    for (let i = 0; i < L.rawBins.length; i++) {
      const bin = L.rawBins[i];
      if (pointInRect(x, y, bin.rect, 4)) {
        e.currentTarget.setPointerCapture(e.pointerId);
        s.drag = {
          sourceType: 'RAW_BIN',
          sourceIndex: i,
          rawId: bin.id,
          x,
          y,
          startX: x,
          startY: y,
          hasMoved: false,
        };
        setIsDragging(true);
        return;
      }
    }

    // 5. Grill Slots
    for (let i = 0; i < L.grillSlots.length; i++) {
      if (pointInRect(x, y, L.grillSlots[i], 4)) {
        const slot = s.grill[i];
        if (!slot.item) return;
        if (slot.status === 'COOKING') return;
        e.currentTarget.setPointerCapture(e.pointerId);
        s.drag = {
          sourceType: 'GRILL',
          sourceIndex: i,
          plateIngredient: slot.item === 'raw_beef' ? 'cooked_beef' : 'cooked_chicken',
          isBurnt: slot.status === 'BURNT',
          x,
          y,
          startX: x,
          startY: y,
          hasMoved: false,
        };
        setIsDragging(true);
        return;
      }
    }

    // 6. Bakery Press Slots
    for (let i = 0; i < L.pressSlots.length; i++) {
      if (pointInRect(x, y, L.pressSlots[i], 4)) {
        const slot = s.press[i];
        if (!slot.item) return;
        if (slot.status === 'COOKING') return;
        e.currentTarget.setPointerCapture(e.pointerId);
        s.drag = {
          sourceType: 'PRESS',
          sourceIndex: i,
          plateIngredient: slot.item === 'raw_bun' ? 'toasted_bun' : 'glazed_donut',
          isBurnt: slot.status === 'BURNT',
          x,
          y,
          startX: x,
          startY: y,
          hasMoved: false,
        };
        setIsDragging(true);
        return;
      }
    }
    // Tapping empty counter clears any active tap selection
    s.selectedSource = null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = simRef.current;
    if (!s.drag) return;
    const { x, y } = getCanvasPoint(e);
    const dist = Math.hypot(x - s.drag.startX, y - s.drag.startY);
    s.drag.x = x;
    s.drag.y = y;
    if (dist > 6) {
      s.drag.hasMoved = true;
      s.selectedSource = null;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = simRef.current;
    const drag = s.drag;
    if (!drag) return;
    s.drag = null;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const { x, y } = getCanvasPoint(e);
    const L = s.layout;
    const isTap = !drag.hasMoved;

    // Trash drop
    if (
      !isTap &&
      pointInRect(x, y, L.trashRect, 14) &&
      (drag.sourceType === 'GRILL' || drag.sourceType === 'PRESS' || drag.sourceType === 'PLATE')
    ) {
      if (drag.sourceType === 'GRILL') {
        s.grill[drag.sourceIndex].item = null;
        s.grill[drag.sourceIndex].status = 'EMPTY';
        s.grill[drag.sourceIndex].elapsed = 0;
      } else if (drag.sourceType === 'PRESS') {
        s.press[drag.sourceIndex].item = null;
        s.press[drag.sourceIndex].status = 'EMPTY';
        s.press[drag.sourceIndex].elapsed = 0;
      } else if (drag.sourceType === 'PLATE') {
        s.plates[drag.sourceIndex].ingredients = [];
      }
      kitchenSound.playTrash();
      return;
    }

    // RAW BIN -> Grill or Bakery Press
    if (drag.sourceType === 'RAW_BIN' && drag.rawId) {
      const isMeat = drag.rawId === 'raw_beef' || drag.rawId === 'raw_chicken';
      if (isMeat) {
        let targetSlot = s.grill.findIndex(
          (g, idx) => !g.item && pointInRect(x, y, L.grillSlots[idx], 16)
        );
        if (targetSlot < 0 && (isTap || pointInRect(x, y, L.grillArea, 18))) {
          targetSlot = s.grill.findIndex((g) => !g.item);
        }
        if (targetSlot >= 0) {
          s.grill[targetSlot].item = drag.rawId as 'raw_beef' | 'raw_chicken';
          s.grill[targetSlot].elapsed = 0;
          s.grill[targetSlot].status = 'COOKING';
          s.grill[targetSlot].popAnim = 0.6;
        }
      } else {
        let targetSlot = s.press.findIndex(
          (p, idx) => !p.item && pointInRect(x, y, L.pressSlots[idx], 16)
        );
        if (targetSlot < 0 && (isTap || pointInRect(x, y, L.pressArea, 18))) {
          targetSlot = s.press.findIndex((p) => !p.item);
        }
        if (targetSlot >= 0) {
          s.press[targetSlot].item = drag.rawId as 'raw_bun' | 'raw_donut';
          s.press[targetSlot].elapsed = 0;
          s.press[targetSlot].status = 'COOKING';
          s.press[targetSlot].popAnim = 0.6;
        }
      }
      return;
    }

    // GRILL / PRESS / COLD -> Plate (or tap burnt item to trash!)
    if (drag.sourceType === 'GRILL' || drag.sourceType === 'PRESS' || drag.sourceType === 'COLD') {
      if (drag.isBurnt) {
        if (isTap) {
          if (drag.sourceType === 'GRILL') {
            s.grill[drag.sourceIndex].item = null;
            s.grill[drag.sourceIndex].status = 'EMPTY';
            s.grill[drag.sourceIndex].elapsed = 0;
          } else if (drag.sourceType === 'PRESS') {
            s.press[drag.sourceIndex].item = null;
            s.press[drag.sourceIndex].status = 'EMPTY';
            s.press[drag.sourceIndex].elapsed = 0;
          }
          kitchenSound.playTrash();
        }
        return;
      }

      if (!drag.plateIngredient) return;
      let plateIdx = L.plateSlots.findIndex((r) => pointInRect(x, y, r, 16));
      if (plateIdx < 0 && isTap) {
        plateIdx = findSmartPlateFor(s.plates, drag.plateIngredient);
      }
      if (plateIdx >= 0 && addIngredientToPlate(plateIdx, drag.plateIngredient)) {
        if (drag.sourceType === 'GRILL') {
          s.grill[drag.sourceIndex].item = null;
          s.grill[drag.sourceIndex].status = 'EMPTY';
          s.grill[drag.sourceIndex].elapsed = 0;
        } else if (drag.sourceType === 'PRESS') {
          s.press[drag.sourceIndex].item = null;
          s.press[drag.sourceIndex].status = 'EMPTY';
          s.press[drag.sourceIndex].elapsed = 0;
        }
      }
      return;
    }

    // PLATE / DRINK -> Customer (drag drop OR tap-to-select toggle)
    if (drag.sourceType === 'PLATE' || drag.sourceType === 'DRINK') {
      if (isTap) {
        const isSameSelected =
          s.selectedSource &&
          s.selectedSource.sourceType === drag.sourceType &&
          s.selectedSource.sourceIndex === drag.sourceIndex;
        if (isSameSelected) {
          s.selectedSource = null;
        } else {
          s.selectedSource = { ...drag, hasMoved: false };
          kitchenSound.playPlateClink();
        }
        return;
      }

      const custIdx = L.customerSlots.findIndex(
        (r, idx) => s.customers[idx] && !s.customers[idx]!.leaving && pointInRect(x, y, r, 22)
      );
      if (custIdx >= 0) {
        serveToCustomer(custIdx, drag);
        s.selectedSource = null;
      }
    }
  };

  const handleAskHint = (slotIndex: 0 | 1 | 2) => {
    const cust = simRef.current.customers[slotIndex];
    if (!cust) return;
    const stage = cust.hintStage ?? (cust.clarified ? 2 : 0);
    if (stage === 0) {
      cust.hintStage = 1;
      cust.patience = Math.max(6, cust.patience - 1.5);
    } else if (stage === 1) {
      cust.hintStage = 2;
      cust.clarified = true;
      cust.patience = Math.max(6, cust.patience - 3);
    } else {
      return;
    }
    kitchenSound.playVoiceBlip(cust.customerId);
    setUiCustomers([...simRef.current.customers]);
  };

  const studyingEntry = studyingVocabId ? VOCAB_MAP[studyingVocabId] : null;
  const isStudyingBookmarked = studyingEntry
    ? state.bookmarkedVocabIds.includes(studyingEntry.id)
    : false;
  const isStudyingMastered = studyingEntry
    ? state.masteredVocabIds.includes(studyingEntry.id)
    : false;

  // Shift Ended Summary
  if (shiftEnded) {
    return (
      <div className="max-w-4xl mx-auto bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE6D8] pb-5">
          <div className="flex items-center gap-4">
            <img
              src="/src/assets/images/barista_latte_mascot_1797062032925.jpg"
              alt="Word Café Shift Complete"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-[#E5D8C5]"
            />
            <div>
              <p className="text-xs font-semibold text-[#5A7A60]">
                {isRush ? '150s Rush Hour Complete' : 'Café Service Complete'}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3D2C20]">
                Lovely Service, {state.nickname}!
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => resetShift(isRush)}
              className="px-5 py-2.5 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-sm font-semibold cursor-pointer"
            >
              Open Next Shift
            </button>
            <button
              type="button"
              onClick={onOpenXpDrills}
              className="px-4 py-2.5 rounded-xl bg-[#F3EDE2] hover:bg-[#EAE0D0] text-[#3D2C20] border border-[#DFD0BA] text-sm font-semibold cursor-pointer"
            >
              Bonus XP Quiz
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-4 rounded-xl bg-[#FAF7F2]">
            <p className="font-mono-num text-2xl font-semibold text-[#3D2C20]">{servedCount}</p>
            <p className="text-xs text-[#7C5C46] mt-1">Orders Served</p>
          </div>
          <div className="p-4 rounded-xl bg-[#FDF5E9]">
            <p className="font-mono-num text-2xl font-semibold text-[#8A5A2B]">+{sessionCoins}</p>
            <p className="text-xs text-[#8A5A2B] mt-1">Coins Earned</p>
          </div>
          <div className="p-4 rounded-xl bg-[#EDF2EC]">
            <p className="font-mono-num text-2xl font-semibold text-[#445F49]">+{sessionXp}</p>
            <p className="text-xs text-[#445F49] mt-1">Barista XP</p>
          </div>
        </div>

        {discoveredIds.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-[#7C5C46] mb-3">
              Words Encountered in This Shift ({discoveredIds.length}) — Save to Notebook
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {discoveredIds.map((id) => {
                const entry = VOCAB_MAP[id];
                if (!entry) return null;
                const saved = state.bookmarkedVocabIds.includes(id);
                return (
                  <div
                    key={id}
                    className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E5D8C5] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm text-[#3D2C20]">
                        {entry.word}{' '}
                        <span className="font-sans font-normal text-xs text-[#7C5C46]">
                          · {entry.chinese}
                        </span>
                      </p>
                      <p className="text-xs text-[#5C4636] truncate mt-0.5">
                        {entry.definition}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(id)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold shrink-0 cursor-pointer ${
                        saved
                          ? 'bg-[#F5E9D6] border-[#D8B98E] text-[#8A5A2B]'
                          : 'bg-[#FFFDF9] border-[#DFD0BA] text-[#5C4636] hover:text-[#3D2C20]'
                      }`}
                    >
                      {saved ? 'In Notebook' : '+ Notebook'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {/* Compact Top Restaurant HUD */}
      <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => resetShift(false)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              !isRush ? 'bg-[#5A7A60] text-white' : 'bg-[#F3EDE2] text-[#5C4636]'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <ChefHat className="w-3.5 h-3.5" />
              Café Shift
            </span>
          </button>
          <button
            type="button"
            onClick={() => resetShift(true)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              isRush ? 'bg-[#C88A4B] text-white' : 'bg-[#F3EDE2] text-[#5C4636]'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              150s Rush
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono-num text-xs">
          <span
            className={`inline-flex items-center gap-1 font-bold px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E5D8C5] ${
              isSimPaused
                ? 'text-[#5A7A60]'
                : timeLeft <= 15
                  ? 'text-[#B24737]'
                  : 'text-[#3D2C20]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{timeLeft}s</span>
            {isSimPaused && <span className="font-sans text-[11px]">· Paused</span>}
          </span>

          <span className="inline-flex items-center gap-1 text-[#B6783A] font-semibold">
            <Flame className="w-3.5 h-3.5" />
            <span>{sessionStreak}×</span>
          </span>

          <span className="font-semibold text-[#5A7A60]">Served: {servedCount}</span>

          <span className="font-semibold text-[#3D2C20]">{state.coins} Coins</span>

          {totalTipBonusPct > 0 && (
            <span
              className="font-sans text-[11px] font-semibold text-[#8A5A2B]"
              title={`Decor + Upgrades grant +${totalTipBonusPct}% Coin Tips and +${totalExtraPatienceSec}s Customer Patience`}
            >
              +{totalTipBonusPct}% Tips · +{totalExtraPatienceSec}s
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDesignCafe}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border bg-[#FAF7F2] hover:bg-[#F3EDE2] border-[#DFD0BA] text-xs font-semibold text-[#5C4636] cursor-pointer"
            title="Design & customize this café interior"
          >
            <Palette className="w-3.5 h-3.5 text-[#5A7A60]" />
            <span className="hidden sm:inline">Decorate</span>
          </button>

          <button
            type="button"
            onClick={() => setShowQuickMenu((m) => !m)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
              showQuickMenu
                ? 'bg-[#EDF2EC] border-[#5A7A60] text-[#2F4634]'
                : 'bg-[#FAF7F2] border-[#DFD0BA] text-[#5C4636]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Menu</span>
          </button>

          <button
            type="button"
            onClick={() => setManualPaused((p) => !p)}
            className="p-1.5 rounded-lg bg-[#FAF7F2] border border-[#DFD0BA] text-[#3D2C20] hover:bg-[#F3EDE2] cursor-pointer"
            aria-label={manualPaused ? 'Resume game' : 'Pause game'}
            title={manualPaused ? 'Resume game' : 'Pause game'}
          >
            {manualPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setSoundMuted((m) => !m)}
            className="p-1.5 rounded-lg bg-[#FAF7F2] border border-[#DFD0BA] text-[#3D2C20] hover:bg-[#F3EDE2] cursor-pointer"
            aria-label={soundMuted ? 'Unmute audio' : 'Mute audio'}
            title={soundMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => resetShift(isRush)}
            className="p-1.5 rounded-lg bg-[#FAF7F2] border border-[#DFD0BA] text-[#3D2C20] hover:bg-[#F3EDE2] cursor-pointer"
            aria-label="Restart shift"
            title="Restart shift"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Recipe Reference Strip */}
      {showQuickMenu && (
        <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-xl px-3 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#5C4636]">
          <span>
            <strong className="text-[#3D2C20]">Herb Burger:</strong> Brioche + Beef + Cheddar
          </span>
          <span>
            <strong className="text-[#3D2C20]">Chicken Burger:</strong> Brioche + Chicken + Greens + Tomato
          </span>
          <span>
            <strong className="text-[#3D2C20]">Matcha Donut:</strong> Donut + Matcha
          </span>
          <span>
            <strong className="text-[#3D2C20]">Berry Donut:</strong> Donut + Berries
          </span>
          <span>
            <strong className="text-[#3D2C20]">Fries:</strong> Fries
          </span>
          <span className="text-[#5A7A60] font-medium">
            Tip: Drag or tap ingredients/plates, then tap a guest!
          </span>
        </div>
      )}

      {/* Main Physical 3-Tier Interactive Restaurant Canvas */}
      <div
        ref={containerRef}
        className="relative w-full h-[600px] sm:h-[660px] lg:h-[690px] rounded-2xl overflow-hidden border-2 border-[#462E1F] shadow-lg bg-[#462E1F]"
      >
        {/* Live Player-Designed Café Backdrop + Placed Furniture & Decor inside Tier 1 */}
        <div
          style={{ height: `${Math.max(180, layoutState.tier1End - 10)}px` }}
          className="absolute top-0 left-0 right-0 z-0 overflow-hidden pointer-events-none select-none"
          aria-hidden="true"
        >
          <CafeRoomBackdrop themeId={state.activeTheme} />
          {[...state.placedItems]
            .sort((a, b) => {
              const layerOrder = { floor: 0, wall: 1, furniture: 2, decor: 3 };
              const layerA = layerOrder[CATALOG_MAP[a.itemId]?.layer || 'furniture'];
              const layerB = layerOrder[CATALOG_MAP[b.itemId]?.layer || 'furniture'];
              if (layerA !== layerB) return layerA - layerB;
              return a.y - b.y;
            })
            .map((placed) => {
              const meta = CATALOG_MAP[placed.itemId];
              if (!meta) return null;
              const sizeClass =
                meta.subcategory === 'counter'
                  ? 'w-20 sm:w-28 h-14 sm:h-18'
                  : meta.subcategory === 'rug'
                    ? 'w-24 sm:w-36 h-10 sm:h-15'
                    : meta.subcategory === 'sofa'
                      ? 'w-18 sm:w-26 h-12 sm:h-16'
                      : meta.subcategory === 'table' || meta.subcategory === 'wall'
                        ? 'w-14 sm:w-22 h-12 sm:h-16'
                        : 'w-10 sm:w-15 h-10 sm:h-15';

              return (
                <div
                  key={placed.instanceId}
                  style={{
                    left: `${placed.x}%`,
                    top: `${placed.y}%`,
                    transform: `translate(-50%, -50%) scaleX(${placed.flipped ? -1 : 1})`,
                  }}
                  className="absolute drop-shadow-[0_3px_4px_rgba(70,46,31,0.22)]"
                >
                  <CafeItemSvg itemId={placed.itemId} className={sizeClass} />
                </div>
              );
            })}
        </div>

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-[5] block w-full h-full touch-none select-none cursor-grab active:cursor-grabbing"
        />

        <CustomerBubblesOverlay
          customers={uiCustomers}
          layout={layoutState}
          isDragging={isDragging}
          onAskHint={handleAskHint}
          onStudyVocab={(id) => setStudyingVocabId(id)}
        />

        {/* Word Study Overlay Modal (Auto-Pauses Simulation!) */}
        {studyingEntry && (
          <div className="absolute inset-0 z-30 bg-[#2C1810]/55 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-[#FFFDF9] border-2 border-[#5A7A60] rounded-2xl p-5 shadow-2xl">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE6D8] pb-3.5">
                <div>
                  <span className="text-xs font-semibold text-[#5A7A60]">
                    Kitchen Paused · Vocabulary Card
                  </span>
                  <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                    <h3 className="font-display text-2xl font-bold text-[#3D2C20]">
                      {studyingEntry.word}
                    </h3>
                    <span className="font-mono-num text-sm text-[#6F5643]">
                      {studyingEntry.ipa}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakWord(studyingEntry.word)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F3EDE2] text-xs font-semibold text-[#5A7A60] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>
                  </div>
                  <p className="text-xs text-[#7C5C46] mt-1">
                    {studyingEntry.partOfSpeech} · CEFR {studyingEntry.cefr} ·{' '}
                    <strong className="text-[#3D2C20]">{studyingEntry.chinese}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setStudyingVocabId(null)}
                  className="p-1.5 rounded-lg text-[#6F5643] hover:bg-[#F3EDE2] cursor-pointer"
                  aria-label="Close word card"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-3 space-y-2.5 text-sm">
                <div>
                  <p className="text-xs font-semibold text-[#7C5C46]">Definition</p>
                  <p className="text-[#3D2C20] mt-0.5">{studyingEntry.definition}</p>
                  <p className="text-xs text-[#5C4636] italic mt-1">
                    “{studyingEntry.example}”
                  </p>
                </div>
                <div className="text-xs space-y-1 bg-[#FAF7F2] p-3 rounded-xl border border-[#EFE6D8]">
                  <p>
                    <strong className="text-[#7C5C46]">Synonyms:</strong>{' '}
                    <span className="text-[#3D2C20]">{studyingEntry.synonyms.join(', ')}</span>
                  </p>
                  <p>
                    <strong className="text-[#7C5C46]">Antonyms:</strong>{' '}
                    <span className="text-[#3D2C20]">{studyingEntry.antonyms.join(', ')}</span>
                  </p>
                  <p>
                    <strong className="text-[#7C5C46]">Word Family:</strong>{' '}
                    <span className="text-[#3D2C20]">{studyingEntry.wordFamily.join(' · ')}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#EFE6D8]">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(studyingEntry.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      isStudyingBookmarked
                        ? 'bg-[#F5E9D6] border-[#D8B98E] text-[#8A5A2B]'
                        : 'bg-[#FAF7F2] border-[#DFD0BA] text-[#3D2C20] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <Bookmark
                      className="w-3.5 h-3.5"
                      fill={isStudyingBookmarked ? 'currentColor' : 'none'}
                    />
                    <span>
                      {isStudyingBookmarked ? 'Saved in Notebook' : 'Add to Notebook'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleMastered(studyingEntry.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      isStudyingMastered
                        ? 'bg-[#5A7A60] border-[#5A7A60] text-white'
                        : 'bg-[#FAF7F2] border-[#DFD0BA] text-[#3D2C20]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isStudyingMastered ? 'Mastered' : 'Mark Mastered'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStudyingVocabId(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Resume Kitchen</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Manual Pause Overlay */}
        {manualPaused && !studyingEntry && (
          <div className="absolute inset-0 z-30 bg-[#2C1810]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="bg-[#FFFDF9] border-2 border-[#3A2619] rounded-2xl p-6 text-center space-y-4 shadow-xl max-w-xs w-full">
              <h2 className="font-display text-2xl font-bold text-[#3D2C20]">Kitchen Paused</h2>
              <p className="text-xs text-[#5C4636]">
                Take a breather! Grill timers and customer patience are paused.
              </p>
              <button
                type="button"
                onClick={() => setManualPaused(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-sm font-semibold cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Resume Service</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
