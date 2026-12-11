import { createEffect, createMemo, createSignal, For, onCleanup, Show, type JSX } from 'solid-js';
import {
  DECORATE_LEVELS,
  DECORATE_WORLDS,
  getDecorateLevel,
  getDecorateRoom,
  getDecorateWorldLevels,
  getDecorateWorldStars,
  getTotalDecorateStars,
  type TreeSlot,
  type TreeSlotShape,
} from '../decorateLevels';
import {
  backToDecorateLevels,
  completeDecorateLevel,
  decorateLevelResult,
  decoratePlayKey,
  decorateProgress,
  decorateScreen,
  devMode,
  openDecorateWorld,
  selectedDecorateLevelId,
  selectedDecorateWorldId,
  startDecorateLevel,
} from '../gameBridge';
import { sfx } from '../sfx';
import {
  DecorateStageArt,
  DecorItemArt,
  LivingRoomBackdrop,
  OrnamentBasketArt,
  RunningDogArt,
  SantaFullBodyArt,
  SantaRoofArt,
  WrappedPresentArt,
} from './DecorateArt';
import { LevelCompleteModal } from './LevelCompleteModal';

interface TrayOrnament {
  uid: string;
  shape: TreeSlotShape;
  placed: boolean;
}

interface ActiveDrag {
  uid: string;
  shape: TreeSlotShape;
  pointerId: number;
  x: number;
  y: number;
}

const BASELINE_STORAGE_KEY = 'bronleyGames_decorateBaseline_v1';

function loadBaselineMap(): Record<number, Record<string, TreeSlotShape>> {
  try {
    const raw = localStorage.getItem(BASELINE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveBaselineForLevel(levelId: number, shapes: Record<string, TreeSlotShape>) {
  try {
    const map = loadBaselineMap();
    map[levelId] = shapes;
    localStorage.setItem(BASELINE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function getBaselineDecorations(levelId: number): Array<{ id: string; x: number; y: number; shape: TreeSlotShape }> {
  // Each 5-level chapter builds up 1-4 and shakes it down on the 5th level mini-boss
  const current = getDecorateLevel(levelId);
  const stepInChapter = (current.levelNumber - 1) % 5; // 0..4
  if (stepInChapter === 0) return [];
  const chapterStartId = levelId - stepInChapter;
  const saved = loadBaselineMap();
  const result: Array<{ id: string; x: number; y: number; shape: TreeSlotShape }> = [];
  for (let pid = chapterStartId; pid < levelId; pid++) {
    const lvl = DECORATE_LEVELS.find((l) => l.id === pid);
    if (!lvl) continue;
    const savedShapes = saved[pid] ?? {};
    for (const slot of lvl.slots) {
      result.push({
        id: `base-${pid}-${slot.id}`,
        x: slot.x,
        y: slot.y,
        shape: savedShapes[slot.id] ?? slot.shape,
      });
    }
  }
  return result;
}

function shapeFamily(shape: TreeSlotShape): string {
  if (shape.startsWith('light_')) return 'light';
  if (shape.startsWith('ball_')) return 'ball';
  return shape;
}

function shapesMatch(slotShape: TreeSlotShape, draggedShape: TreeSlotShape): boolean {
  return shapeFamily(slotShape) === shapeFamily(draggedShape);
}

export function DecorateView(): JSX.Element {
  const level = createMemo(() => getDecorateLevel(selectedDecorateLevelId()));

  const [placedShapes, setPlacedShapes] = createSignal<Record<string, TreeSlotShape>>({});
  const [trayItems, setTrayItems] = createSignal<TrayOrnament[]>([]);
  const [misses, setMisses] = createSignal(0);
  const [activeDrag, setActiveDrag] = createSignal<ActiveDrag | null>(null);
  const [wrongSlotId, setWrongSlotId] = createSignal<string | null>(null);

  // Santa Tree-Shake Boss state (Level 4)
  interface TreeOrnament {
    id: string;
    x: number;
    y: number;
    shape: TreeSlotShape;
  }
  interface FallingOrnament {
    uid: number;
    shape: TreeSlotShape;
    x: number;
    y: number;
    vy: number;
    shakeMs: number;
  }
  const [onTreeOrnaments, setOnTreeOrnaments] = createSignal<TreeOrnament[]>([]);
  const [fallingOrnaments, setFallingOrnaments] = createSignal<FallingOrnament[]>([]);
  const [savedCount, setSavedCount] = createSignal(0);
  const [missedOrnaments, setMissedOrnaments] = createSignal(0);
  const [santaX, setSantaX] = createSignal(-24);
  const [santaFacingLeft, setSantaFacingLeft] = createSignal(false);
  const [santaOops, setSantaOops] = createSignal(false);
  const [santaEscaping, setSantaEscaping] = createSignal(false);
  const [santaPresentIdx, setSantaPresentIdx] = createSignal<number | null>(0);
  const [santaStepPhase, setSantaStepPhase] = createSignal(0);
  const [santaBobY, setSantaBobY] = createSignal(0);
  const [santaBottomPct, setSantaBottomPct] = createSignal(4);
  const [roofPhase, setRoofPhase] = createSignal<'fly_in' | 'chimney' | 'takeoff'>('fly_in');
  const [chimneySantaVisible, setChimneySantaVisible] = createSignal(false);
  const [chimneySantaX, setChimneySantaX] = createSignal(34);
  const [chimneySantaY, setChimneySantaY] = createSignal(21);
  const [chimneySantaOpacity, setChimneySantaOpacity] = createSignal(1);
  const [chimneySantaScale, setChimneySantaScale] = createSignal(0.62);
  const [reindeerPose, setReindeerPose] = createSignal<'idle' | 'rear' | 'slam'>('idle');
  const [roofSnowflakes, setRoofSnowflakes] = createSignal<
    Array<{ uid: number; x: number; y: number; vx: number; vy: number; size: number; life: number }>
  >([]);
  const [savedBasketShapes, setSavedBasketShapes] = createSignal<TreeSlotShape[]>([]);
  const [flyingToBasket, setFlyingToBasket] = createSignal<
    Array<{
      uid: number;
      shape: TreeSlotShape;
      startX: number;
      startY: number;
      targetX: number;
      targetY: number;
      t: number;
    }>
  >([]);
  const [basketBounce, setBasketBounce] = createSignal(false);
  const [shatteredOrnaments, setShatteredOrnaments] = createSignal<
    Array<{ uid: number; x: number; y: number; shape: TreeSlotShape }>
  >([]);
  const [underTreePresents, setUnderTreePresents] = createSignal<
    Array<{ id: number; presentIndex: number; x: number; y: number }>
  >([]);
  const [treeShaking, setTreeShaking] = createSignal(false);
  const [treeFallen, setTreeFallen] = createSignal(false);

  let stageEl: HTMLDivElement | undefined;
  let presentsLayerEl: HTMLDivElement | undefined;
  let basketEl: HTMLDivElement | undefined;
  let bossRaf: number | undefined;
  let finishTimer: number | undefined;
  let nextLootId = 1;

  function shuffleItems(slots: TreeSlot[]): TrayOrnament[] {
    const list: TrayOrnament[] = slots.map((s, idx) => ({
      uid: `orn-${idx}-${s.id}`,
      shape: s.shape,
      placed: false,
    }));
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function startTreeDestructionBoss() {
    const initial = getBaselineDecorations(level().id);
    setOnTreeOrnaments(initial);
    setFallingOrnaments([]);
    setSavedCount(0);
    setMissedOrnaments(0);
    setSantaX(-24);
    setSantaFacingLeft(false);
    setSantaOops(false);
    setSantaEscaping(false);
    setSantaPresentIdx(0);
    setSantaStepPhase(0);
    setSantaBobY(0);
    const isRoofBoss = level().bossKind === 'santa_roof';
    const houseKind = Math.floor((level().levelNumber - 1) / 5) % 4;
    const roofLandBottom =
      houseKind === 0 ? 55 : houseKind === 1 ? 73 : houseKind === 2 ? 69 : 70;
    const roofStartBottom = roofLandBottom + 16;
    setSantaBottomPct(isRoofBoss ? roofStartBottom : 4);
    setRoofPhase('fly_in');
    setChimneySantaVisible(false);
    setChimneySantaX(34);
    setChimneySantaY(21);
    setChimneySantaOpacity(1);
    setChimneySantaScale(0.62);
    setReindeerPose('idle');
    setRoofSnowflakes([]);
    setSavedBasketShapes([]);
    setFlyingToBasket([]);
    setBasketBounce(false);
    setShatteredOrnaments([]);
    setUnderTreePresents([]);
    setTreeShaking(false);
    setTreeFallen(false);

    let sx = -24;
    let dir = 1; // 1 = carrying 1 present right, -1 = returning empty-handed left
    let tripIdx = 0;
    let bumpedThisPass = false;
    let shakeRemainingMs = 0;
    let santaPauseMs = 0;
    let finishing = false;
    let runningAway = false;
    let stepPhase = 0;
    let currentSpeed = 48;
    let targetSpeed = 52;
    let nextPaceChangeMs = 350;
    let paceElapsedMs = 0;
    let last = performance.now();

    const isSantaWalker = () => level().bossKind === 'santa_walk';
    const isDogBoss = () => level().bossKind === 'pet_shake';
    let lastGiftX: number | null = null;
    const pickPresentSpot = () => {
      let x = 18 + Math.random() * 64;
      if (lastGiftX !== null && Math.abs(x - lastGiftX) < 12) {
        x = 18 + ((x - 18 + 26 + Math.random() * 20) % 64);
      }
      lastGiftX = x;
      const y = 88 + Math.random() * 5;
      const dropX = isSantaWalker()
        ? Math.max(30, Math.min(72, 46 + (x - 50) * 0.68))
        : 46;
      return { x, y, dropX };
    };
    let currentSpot = pickPresentSpot();

    // Roof / chimney boss state (World 2)
    const SLEIGH_X = 34;
    const SLEIGH_Y = houseKind === 0 ? 29 : houseKind === 1 ? 11 : houseKind === 2 ? 15 : 14;
    const CHIMNEY_X = 73.8;
    const CHIMNEY_TOP_Y = 2;
    const CHIMNEY_BOT_Y = 12;
    let roofStage: 'fly_in' | 'chimney' | 'takeoff' = 'fly_in';
    let roofBottom = roofStartBottom;
    let chimneySubPhase: 'to_chimney' | 'down_chimney' | 'up_chimney' | 'to_sleigh' = 'to_chimney';
    let chimneyT = 0;
    let chimneyPauseMs = 0;
    let reindeerStompState: 'idle' | 'rear' | 'slam' = 'idle';
    let reindeerTimerMs = 1100;

    const spawnRoofSnow = () => {
      const flakes: Array<{
        uid: number;
        x: number;
        y: number;
        vx: number;
        vy: number;
        size: number;
        life: number;
      }> = [];
      for (let i = 0; i < 12; i++) {
        const x = 14 + Math.random() * 72;
        const slopeY = 14 + (Math.abs(x - 50) / 42) * 26;
        flakes.push({
          uid: nextLootId++,
          x,
          y: slopeY + (Math.random() - 0.5) * 4,
          vx: (x < 50 ? -1 : 1) * (4 + Math.random() * 10) + (Math.random() - 0.5) * 6,
          vy: 16 + Math.random() * 18,
          size: 4 + Math.random() * 5,
          life: 0.75 + Math.random() * 0.45,
        });
      }
      setRoofSnowflakes((prev) => [...prev, ...flakes]);
    };

    const triggerRoofTakeoff = () => {
      if (finishing) return;
      finishing = true;
      roofStage = 'takeoff';
      setRoofPhase('takeoff');
      setChimneySantaVisible(false);
      setReindeerPose('idle');
      setSantaFacingLeft(false);
      setSantaOops(true);
      sfx.whoosh();
      const missed = missedOrnaments();
      finishTimer = window.setTimeout(() => {
        completeDecorateLevel(missed);
      }, 1450);
    };

    const knockLooseOrnaments = () => {
      const remaining = onTreeOrnaments();
      if (remaining.length === 0) return;
      const dropCount = Math.min(remaining.length, remaining.length <= 3 ? remaining.length : 3);
      const copy = [...remaining];
      const spawned: FallingOrnament[] = [];
      for (let i = 0; i < dropCount; i++) {
        const idx = Math.floor(Math.random() * copy.length);
        const picked = copy.splice(idx, 1)[0];
        spawned.push({
          uid: nextLootId++,
          shape: picked.shape,
          x: picked.x,
          y: picked.y,
          vy: (94 - picked.y) / 4.0, // 4 full seconds to fall
          shakeMs: 1000, // 1 full second shaking warning before falling
        });
      }
      setOnTreeOrnaments(copy);
      setFallingOrnaments((prev) => [...prev, ...spawned]);
    };

    const tick = (now: number) => {
      if (decorateScreen() !== 'play' || !level().isChopBonus) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (isRoofBoss) {
        if (roofStage === 'fly_in') {
          sx += 52 * dt;
          const progress = Math.min(1, Math.max(0, (sx + 24) / 70));
          roofBottom = roofStartBottom - progress * (roofStartBottom - roofLandBottom);
          setSantaX(sx);
          setSantaBottomPct(roofBottom);
          setSantaBobY(Math.sin(now * 0.008) * 5);

          if (sx >= 46) {
            sx = 46;
            roofBottom = roofLandBottom;
            setSantaX(sx);
            setSantaBottomPct(roofBottom);
            setSantaBobY(0);
            sfx.bonk();
            reindeerStompState = 'slam';
            reindeerTimerMs = 340;
            setReindeerPose('slam');
            shakeRemainingMs = 360;
            setTreeShaking(true);
            spawnRoofSnow();
            knockLooseOrnaments();

            roofStage = 'chimney';
            setRoofPhase('chimney');
            setChimneySantaVisible(true);
            chimneySubPhase = 'to_chimney';
            chimneyT = 0;
            setChimneySantaX(SLEIGH_X);
            setChimneySantaY(SLEIGH_Y);
            setChimneySantaOpacity(1);
            setChimneySantaScale(0.62);
            setSantaFacingLeft(false);
            setSantaPresentIdx(tripIdx);
            chimneyPauseMs = 300;
          }
        } else if (roofStage === 'chimney') {
          // Reindeer impatiently slams hooves on the roof, shaking the house & loosening ornaments
          reindeerTimerMs -= dt * 1000;
          if (reindeerTimerMs <= 0) {
            if (reindeerStompState === 'idle') {
              reindeerStompState = 'rear';
              reindeerTimerMs = 220;
              setReindeerPose('rear');
            } else if (reindeerStompState === 'rear') {
              reindeerStompState = 'slam';
              reindeerTimerMs = 340;
              setReindeerPose('slam');
              sfx.bonk();
              shakeRemainingMs = 360;
              setTreeShaking(true);
              spawnRoofSnow();
              knockLooseOrnaments();
            } else {
              reindeerStompState = 'idle';
              reindeerTimerMs = 1050;
              setReindeerPose('idle');
            }
          }

          if (onTreeOrnaments().length === 0 && fallingOrnaments().length === 0) {
            triggerRoofTakeoff();
          } else if (chimneyPauseMs > 0) {
            chimneyPauseMs -= dt * 1000;
          } else if (chimneySubPhase === 'to_chimney') {
            chimneyT = Math.min(1, chimneyT + dt * 1.75);
            stepPhase += dt * 16;
            setSantaStepPhase(stepPhase);
            const hop = Math.abs(Math.sin(stepPhase)) * 2.2;
            setChimneySantaX(SLEIGH_X + (CHIMNEY_X - SLEIGH_X) * chimneyT);
            setChimneySantaY(SLEIGH_Y + (CHIMNEY_TOP_Y - SLEIGH_Y) * chimneyT - hop);
            setChimneySantaOpacity(1);
            setChimneySantaScale(0.62);
            if (chimneyT >= 1) {
              chimneySubPhase = 'down_chimney';
              chimneyT = 0;
              setChimneySantaX(CHIMNEY_X);
              setChimneySantaY(CHIMNEY_TOP_Y);
              chimneyPauseMs = 140;
            }
          } else if (chimneySubPhase === 'down_chimney') {
            chimneyT = Math.min(1, chimneyT + dt * 2.0);
            setChimneySantaX(CHIMNEY_X);
            setChimneySantaY(CHIMNEY_TOP_Y + (CHIMNEY_BOT_Y - CHIMNEY_TOP_Y) * chimneyT);
            setChimneySantaOpacity(1 - chimneyT * 0.92);
            setChimneySantaScale(0.62 - chimneyT * 0.14);
            if (chimneyT >= 1) {
              setSantaPresentIdx(null);
              chimneySubPhase = 'up_chimney';
              chimneyT = 1;
              chimneyPauseMs = 380;
            }
          } else if (chimneySubPhase === 'up_chimney') {
            chimneyT = Math.max(0, chimneyT - dt * 2.1);
            setChimneySantaX(CHIMNEY_X);
            setChimneySantaY(CHIMNEY_TOP_Y + (CHIMNEY_BOT_Y - CHIMNEY_TOP_Y) * chimneyT);
            setChimneySantaOpacity(1 - chimneyT * 0.92);
            setChimneySantaScale(0.62 - chimneyT * 0.14);
            if (chimneyT <= 0) {
              chimneySubPhase = 'to_sleigh';
              chimneyT = 1;
              setSantaFacingLeft(true);
              chimneyPauseMs = 200;
            }
          } else if (chimneySubPhase === 'to_sleigh') {
            chimneyT = Math.max(0, chimneyT - dt * 1.9);
            stepPhase += dt * 17;
            setSantaStepPhase(stepPhase);
            const hop = Math.abs(Math.sin(stepPhase)) * 2.2;
            setChimneySantaX(SLEIGH_X + (CHIMNEY_X - SLEIGH_X) * chimneyT);
            setChimneySantaY(SLEIGH_Y + (CHIMNEY_TOP_Y - SLEIGH_Y) * chimneyT - hop);
            setChimneySantaOpacity(1);
            setChimneySantaScale(0.62);
            if (chimneyT <= 0) {
              chimneySubPhase = 'to_chimney';
              chimneyT = 0;
              tripIdx++;
              setSantaFacingLeft(false);
              setSantaPresentIdx(tripIdx);
              chimneyPauseMs = 240;
            }
          }
        } else if (roofStage === 'takeoff') {
          sx += 95 * dt;
          roofBottom += 34 * dt;
          setSantaX(sx);
          setSantaBottomPct(roofBottom);
          setSantaBobY(Math.sin(now * 0.012) * 4);
        }
      } else {
      // Full-body Santa walks sporadically (bursts, heavy trudges, micro-hesitations)
      if (santaPauseMs > 0) {
        santaPauseMs -= dt * 1000;
        setSantaBobY(0);
        if (santaPauseMs <= 0) {
          if (finishing) {
            runningAway = true;
            sfx.whoosh();
          } else {
            setSantaOops(false);
            if (isSantaWalker() && bumpedThisPass && dir === 1) {
              dir = -1;
              setSantaFacingLeft(true);
            }
          }
        }
      } else if (runningAway) {
        const stepDist = 145 * dt;
        sx = Math.max(-28, sx - stepDist);
        stepPhase += stepDist * 0.42;
        setSantaStepPhase(stepPhase);
        setSantaBobY(-Math.abs(Math.sin(stepPhase)) * 4.5);
        setSantaX(sx);
      } else {
        paceElapsedMs += dt * 1000;
        if (paceElapsedMs >= nextPaceChangeMs) {
          paceElapsedMs = 0;
          nextPaceChangeMs = 600 + Math.random() * 600;
          if (dir === -1) {
            targetSpeed = 58 + Math.random() * 14;
          } else {
            targetSpeed = 38 + Math.random() * 18;
          }
        }
        currentSpeed += (targetSpeed - currentSpeed) * Math.min(1, dt * 4);
        const stepDist = currentSpeed * dt;
        sx += dir * stepDist;
        stepPhase += stepDist * 0.32;
        setSantaStepPhase(stepPhase);
        setSantaBobY(-Math.abs(Math.sin(stepPhase)) * 3.5);

        if (sx >= 124) {
          sx = 124;
          dir = -1;
          bumpedThisPass = false;
          setSantaFacingLeft(true);
          setSantaPresentIdx(null); // Empty-handed on the way back!
        } else if (sx <= -24) {
          sx = -24;
          dir = 1;
          bumpedThisPass = false;
          tripIdx++;
          currentSpot = pickPresentSpot();
          setSantaFacingLeft(false);
          setSantaPresentIdx(tripIdx); // Pick up a different present each trip!
        }
        setSantaX(sx);
      }

      // Bump the stage when Santa (or the playful dog!) dashes past center
      const dogHit = isDogBoss() && ((dir === 1 && sx >= 46) || (dir === -1 && sx <= 54));
      if (!bumpedThisPass && ((dir === 1 && sx >= currentSpot.dropX) || dogHit)) {
        bumpedThisPass = true;
        if (!isDogBoss()) {
          setUnderTreePresents((prev) => [
            ...prev,
            {
              id: tripIdx,
              presentIndex: tripIdx,
              x: currentSpot.x,
              y: currentSpot.y,
            },
          ]);
        }
        setSantaPresentIdx(null);
        if (onTreeOrnaments().length > 0) {
          sfx.bonk();
          santaPauseMs = isDogBoss() ? 220 : 420;
          setSantaOops(true);
          const isStaticRoom =
            level().stageKind === 'kitchen' ||
            level().stageKind === 'living_room' ||
            level().stageKind === 'staircase' ||
            level().stageKind === 'mantle';
          if (!isStaticRoom) {
            shakeRemainingMs = 450;
            setTreeShaking(true);
          }
          knockLooseOrnaments();
        } else if (!finishing && fallingOrnaments().length === 0) {
          // Final walk past finishes the stage; only trees fall over!
          finishing = true;
          sfx.chop();
          setTreeShaking(false);
          if (level().stageKind === 'tree') {
            setTreeFallen(true);
          }
          setSantaOops(true);
          setSantaFacingLeft(true);
          const hasFireplace =
            !isDogBoss() &&
            (getDecorateRoom(level().id) === 'fireplace' || level().stageKind === 'mantle');
          const missed = missedOrnaments();
          finishTimer = window.setTimeout(() => {
            completeDecorateLevel(missed);
          }, 1450);
          if (hasFireplace) {
            window.setTimeout(() => {
              sfx.whoosh();
              setSantaEscaping(true);
            }, 420);
            return;
          }
          santaPauseMs = 420;
          dir = -1;
        } else if (isSantaWalker()) {
          dir = -1;
          setSantaFacingLeft(true);
        }
      }
      }

      if (shakeRemainingMs > 0) {
        shakeRemainingMs -= dt * 1000;
        if (shakeRemainingMs <= 0) {
          setTreeShaking(false);
        }
      }

      if (roofSnowflakes().length > 0) {
        setRoofSnowflakes((prev) =>
          prev
            .map((f) => ({
              ...f,
              x: f.x + f.vx * dt,
              y: f.y + f.vy * dt,
              life: f.life - dt,
            }))
            .filter((f) => f.life > 0)
        );
      }

      const newlyBroken: Array<{ uid: number; x: number; y: number; shape: TreeSlotShape }> = [];
      setFallingOrnaments((prev) => {
        const next: FallingOrnament[] = [];
        for (const item of prev) {
          if (item.shakeMs > 0) {
            next.push({ ...item, shakeMs: Math.max(0, item.shakeMs - dt * 1000) });
            continue;
          }
          const ny = item.y + item.vy * dt;
          if (ny >= 94) {
            newlyBroken.push({
              uid: item.uid,
              x: item.x,
              y: 94,
              shape: item.shape.startsWith('ball_') ? 'broken_ball' : item.shape,
            });
          } else {
            next.push({ ...item, y: ny });
          }
        }
        return next;
      });

      if (newlyBroken.length > 0) {
        sfx.shatter();
        setMissedOrnaments((m) => m + newlyBroken.length);
        setShatteredOrnaments((prev) => [...prev, ...newlyBroken]);
      }

      if (flyingToBasket().length > 0) {
        const landed: TreeSlotShape[] = [];
        setFlyingToBasket((prev) => {
          const next = [];
          for (const item of prev) {
            const nt = item.t + dt * 3.4;
            if (nt >= 1) {
              landed.push(item.shape);
            } else {
              next.push({ ...item, t: nt });
            }
          }
          return next;
        });
        if (landed.length > 0) {
          setSavedBasketShapes((prev) => [...prev, ...landed]);
          setBasketBounce(true);
          window.setTimeout(() => setBasketBounce(false), 180);
        }
      }

      bossRaf = requestAnimationFrame(tick);
    };

    bossRaf = requestAnimationFrame(tick);
  }

  createEffect(() => {
    const _k = decoratePlayKey();
    const lvl = level();
    if (decorateScreen() !== 'play') return;
    if (bossRaf !== undefined) cancelAnimationFrame(bossRaf);
    clearTimeout(finishTimer);
    setPlacedShapes({});
    setTrayItems(shuffleItems(lvl.slots));
    setMisses(0);
    setActiveDrag(null);
    setWrongSlotId(null);
    if (lvl.isChopBonus) {
      startTreeDestructionBoss();
    }
  });

  onCleanup(() => {
    if (bossRaf !== undefined) cancelAnimationFrame(bossRaf);
    clearTimeout(finishTimer);
  });

  function handlePointerMove(e: PointerEvent) {
    const drag = activeDrag();
    if (!drag || drag.pointerId !== e.pointerId) return;
    setActiveDrag({ ...drag, x: e.clientX, y: e.clientY });
  }

  function handlePointerUp(e: PointerEvent) {
    const drag = activeDrag();
    if (!drag || drag.pointerId !== e.pointerId) return;
    setActiveDrag(null);

    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    // Account for the visual upward lift on touch/mouse drag ghost (-52px)
    const dropX = e.clientX;
    const dropY = e.clientY - 52;

    const lvl = level();
    const placed = placedShapes();

    let closestSlot: TreeSlot | null = null;
    let closestDist = 82;

    for (const slot of lvl.slots) {
      if (placed[slot.id]) continue;
      const sx = rect.left + (slot.x / 100) * rect.width;
      const sy = rect.top + (slot.y / 100) * rect.height;
      const d = Math.hypot(dropX - sx, dropY - sy);
      if (d < closestDist) {
        closestDist = d;
        closestSlot = slot;
      }
    }

    if (!closestSlot) return;

    if (shapesMatch(closestSlot.shape, drag.shape)) {
      sfx.snap();
      const nextPlaced = { ...placed, [closestSlot.id]: drag.shape };
      setPlacedShapes(nextPlaced);
      setTrayItems((prev) =>
        prev.map((item) => (item.uid === drag.uid ? { ...item, placed: true } : item))
      );

      if (Object.keys(nextPlaced).length >= lvl.slots.length) {
        saveBaselineForLevel(lvl.id, nextPlaced);
        const finalMisses = misses();
        finishTimer = window.setTimeout(() => {
          completeDecorateLevel(finalMisses);
        }, 160);
      }
    } else {
      sfx.yuck();
      setMisses((m) => m + 1);
      setWrongSlotId(closestSlot.id);
      window.setTimeout(() => setWrongSlotId(null), 360);
    }
  }

  createEffect(() => {
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    onCleanup(() => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    });
  });

  function handleCatchOrnament(uid: number) {
    const found = fallingOrnaments().find((item) => item.uid === uid);
    if (!found) return;
    sfx.pop();
    setSavedCount((c) => c + 1);
    setFallingOrnaments((prev) => prev.filter((item) => item.uid !== uid));

    let targetX = 96;
    let targetY = 92;
    if (presentsLayerEl && basketEl) {
      const layerRect = presentsLayerEl.getBoundingClientRect();
      const basketRect = basketEl.getBoundingClientRect();
      if (layerRect.width > 0 && layerRect.height > 0) {
        targetX = ((basketRect.left + basketRect.width / 2 - layerRect.left) / layerRect.width) * 100;
        targetY = ((basketRect.top + basketRect.height * 0.38 - layerRect.top) / layerRect.height) * 100;
      }
    }

    setFlyingToBasket((prev) => [
      ...prev,
      {
        uid: found.uid,
        shape: found.shape,
        startX: found.x,
        startY: found.y,
        targetX,
        targetY,
        t: 0,
      },
    ]);
  }

  const remainingItems = createMemo(() => trayItems().filter((i) => !i.placed));
  const totalSlots = createMemo(() => level().slots.length);
  const placedCount = createMemo(() => Object.keys(placedShapes()).length);
  const baselineItems = createMemo(() => getBaselineDecorations(level().id));

  const currentWorld = createMemo(
    () => DECORATE_WORLDS.find((w) => w.id === selectedDecorateWorldId()) ?? DECORATE_WORLDS[0]
  );
  const worldLevels = createMemo(() => getDecorateWorldLevels(selectedDecorateWorldId()));

  return (
    <>
      <Show when={decorateScreen() === 'worlds'}>
        <div class="decorate-levels-screen">
          <div class="decorate-levels-header">
            <h1 class="decorate-levels-title">🎄 Decorate!</h1>
            <p class="decorate-levels-sub">
              Total Stars: {getTotalDecorateStars(decorateProgress())} ★
            </p>
          </div>
          <div class="decorate-worlds-grid">
            <For each={DECORATE_WORLDS}>
              {(world) => {
                const totalStars = () => getTotalDecorateStars(decorateProgress());
                const unlocked = () => devMode() || totalStars() >= world.requiredStars;
                const worldStars = () => getDecorateWorldStars(world.id, decorateProgress());
                return (
                  <button
                    type="button"
                    class={`decorate-world-card ${unlocked() ? '' : 'is-locked'}`}
                    style={{
                      background: `linear-gradient(155deg, ${world.bgGradient[0]}, ${world.bgGradient[1]})`,
                    }}
                    disabled={!unlocked()}
                    onClick={() => openDecorateWorld(world.id)}
                  >
                    <div class="decorate-world-emoji">{world.emoji}</div>
                    <div class="decorate-world-name">{world.name}</div>
                    <div class="decorate-world-sub">{world.subtitle}</div>
                    <div class="decorate-world-stars">
                      {unlocked()
                        ? `★ ${worldStars()} / 60`
                        : `🔒 Need ${world.requiredStars} ★`}
                    </div>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      <Show when={decorateScreen() === 'levels'}>
        <div class="decorate-levels-screen">
          <div class="decorate-levels-header">
            <h1 class="decorate-levels-title">
              {currentWorld().emoji} {currentWorld().name}
            </h1>
            <p class="decorate-levels-sub">{currentWorld().subtitle}</p>
          </div>
          <div class="decorate-levels-grid">
            <For each={worldLevels()}>
              {(lvl) => {
                const prog = () => decorateProgress()[lvl.id];
                const stars = () => prog()?.stars ?? 0;
                return (
                  <button
                    type="button"
                    class={`decorate-level-card ${lvl.isChopBonus ? 'decorate-level-card--bonus' : ''}`}
                    onClick={() => startDecorateLevel(lvl.id)}
                  >
                    <div class="decorate-level-num">{lvl.levelNumber}</div>
                    <div class="decorate-level-name">{lvl.title}</div>
                    <Show when={lvl.isChopBonus}>
                      <span class="decorate-bonus-badge">Mini Boss!</span>
                    </Show>
                    <div class="decorate-level-stars">
                      <For each={[1, 2, 3]}>
                        {(n) => (
                          <span class={n <= stars() ? 'star-filled' : 'star-empty'}>★</span>
                        )}
                      </For>
                    </div>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      <Show when={decorateScreen() === 'play'}>
        <div class="decorate-play-screen">
          <LivingRoomBackdrop room={getDecorateRoom(level().id)} />
          <div class="decorate-story-banner">
            <Show when={level().storyEmoji}>
              <span class="decorate-disaster-emoji">{level().storyEmoji}</span>
            </Show>
            <div class="decorate-story-text">
              <div class="decorate-story-title">{level().title}</div>
              <div class="decorate-story-sub">{level().storyText}</div>
            </div>
            <Show when={!level().isChopBonus}>
              <div class="decorate-progress-pill">
                {placedCount()} / {totalSlots()}
              </div>
            </Show>
            <Show when={level().isChopBonus}>
              <div class="decorate-progress-pill">
                ⭐ Caught: {savedCount()}
              </div>
            </Show>
          </div>

          <Show when={!level().isChopBonus}>
            <div class="decorate-stage-wrap">
              <div
                class={`decorate-tree-stage ${level().stageKind === 'house' ? 'is-house' : ''}`}
                ref={stageEl}
              >
                <DecorateStageArt
                  stageKind={level().stageKind}
                  size={330}
                  variant={Math.floor((level().levelNumber - 1) / 5)}
                />
                <For each={baselineItems()}>
                  {(base) => (
                    <div
                      class="decorate-slot decorate-slot--baseline"
                      style={{
                        left: `${base.x}%`,
                        top: `${base.y}%`,
                      }}
                    >
                      <DecorItemArt
                        shape={base.shape}
                        size={base.shape === 'star' ? 66 : 54}
                      />
                    </div>
                  )}
                </For>
                <For each={level().slots}>
                  {(slot) => {
                    const placedShape = () => placedShapes()[slot.id];
                    const isPlaced = () => Boolean(placedShape());
                    const isWrong = () => wrongSlotId() === slot.id;
                    const itemSize = slot.shape === 'star' ? 66 : 54;
                    return (
                      <div
                        class={`decorate-slot ${isPlaced() ? 'decorate-slot--placed' : ''} ${
                          isWrong() ? 'decorate-slot--wrong' : ''
                        }`}
                        style={{
                          left: `${slot.x}%`,
                          top: `${slot.y}%`,
                        }}
                      >
                        <DecorItemArt
                          shape={placedShape() ?? slot.shape}
                          silhouette={!isPlaced()}
                          size={itemSize}
                        />
                      </div>
                    );
                  }}
                </For>
              </div>
            </div>

            <div class="decorate-tray">
              <For each={remainingItems()}>
                {(item) => {
                  const isDragging = () => activeDrag()?.uid === item.uid;
                  return (
                    <button
                      type="button"
                      class={`decorate-tray-item ${isDragging() ? 'decorate-tray-item--hidden' : ''}`}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setActiveDrag({
                          uid: item.uid,
                          shape: item.shape,
                          pointerId: e.pointerId,
                          x: e.clientX,
                          y: e.clientY,
                        });
                      }}
                    >
                      <DecorItemArt shape={item.shape} size={62} />
                    </button>
                  );
                }}
              </For>
            </div>
          </Show>

          <Show when={level().isChopBonus}>
            <div class="decorate-destruction-stage">
              <div class="decorate-tree-hp-wrap">
                <span class="decorate-tree-hp-label">
                  {savedCount() + missedOrnaments()} / {Math.max(1, getBaselineDecorations(level().id).length)}
                </span>
                <div class="decorate-tree-hp-bar">
                  <div
                    class="decorate-tree-hp-fill"
                    style={{
                      width: `${((savedCount() + missedOrnaments()) / Math.max(1, getBaselineDecorations(level().id).length)) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div class={`decorate-destruction-arena ${level().stageKind === 'house' ? 'is-house' : ''} ${treeShaking() ? 'is-shaking' : ''}`}>
                <Show when={level().stageKind === 'house'}>
                  <div class="decorate-house-shadow" aria-hidden="true" />
                </Show>
                <div class={`decorate-tree-stage ${treeFallen() ? 'is-falling' : ''}`}>
                  <DecorateStageArt
                  stageKind={level().stageKind}
                  size={330}
                  variant={Math.floor((level().levelNumber - 1) / 5)}
                />
                  <Show when={!treeFallen()}>
                    <For each={onTreeOrnaments()}>
                      {(base) => (
                        <div
                          class="decorate-slot decorate-slot--wobble"
                          style={{ left: `${base.x}%`, top: `${base.y}%` }}
                        >
                          <DecorItemArt shape={base.shape} size={base.shape === 'star' ? 66 : 54} />
                        </div>
                      )}
                    </For>
                  </Show>
                </div>

                <div class="decorate-presents-layer" ref={presentsLayerEl} aria-hidden="true">
                  <For each={flyingToBasket()}>
                    {(fly) => {
                      const ease = 1 - (1 - fly.t) * (1 - fly.t);
                      const arc = Math.sin(fly.t * Math.PI) * 14;
                      const x = fly.startX + (fly.targetX - fly.startX) * ease;
                      const y = fly.startY + (fly.targetY - fly.startY) * ease - arc;
                      const sc = 1 - fly.t * 0.45;
                      return (
                        <div
                          class="decorate-slot"
                          style={{
                            left: `${x}%`,
                            top: `${y}%`,
                            transform: `translate(-50%, -50%) scale(${sc})`,
                            'z-index': 9,
                          }}
                        >
                          <DecorItemArt shape={fly.shape} size={fly.shape === 'star' ? 66 : 54} />
                        </div>
                      );
                    }}
                  </For>
                  <Show when={!treeFallen()}>
                    <For each={fallingOrnaments()}>
                      {(item) => (
                        <button
                          type="button"
                          class={`decorate-falling-ornament ${item.shakeMs > 0 ? 'is-shaking' : ''}`}
                          style={{ left: `${item.x}%`, top: `${item.y}%` }}
                          onPointerDown={(e) => {
                            e.preventDefault();
                            handleCatchOrnament(item.uid);
                          }}
                          aria-label="Catch Ornament"
                        >
                          <DecorItemArt shape={item.shape} size={item.shape === 'star' ? 66 : 54} />
                        </button>
                      )}
                    </For>
                  </Show>
                  <For each={shatteredOrnaments()}>
                    {(broken) => (
                      <div
                        class="decorate-shattered-ornament"
                        style={{ left: `${broken.x}%`, top: `${broken.y}%` }}
                        aria-hidden="true"
                      >
                        <div class="decorate-tiny-shards">
                          <span class="shard s1" />
                          <span class="shard s2" />
                          <span class="shard s3" />
                          <span class="shard s4" />
                        </div>
                        <span class="decorate-shatter-sparks">💥</span>
                      </div>
                    )}
                  </For>
                  <Show when={level().bossKind === 'santa_roof' && chimneySantaVisible()}>
                    <div
                      class="decorate-slot"
                      style={{
                        left: `${chimneySantaX()}%`,
                        top: `${chimneySantaY()}%`,
                        opacity: chimneySantaOpacity(),
                        transform: `translate(-50%, -50%) scale(${chimneySantaScale()})`,
                        'z-index': 6,
                      }}
                    >
                      <SantaFullBodyArt
                        size={140}
                        flip={santaFacingLeft()}
                        presentIndex={santaPresentIdx()}
                        stepPhase={santaStepPhase()}
                      />
                    </div>
                  </Show>
                  <For each={roofSnowflakes()}>
                    {(flake) => (
                      <div
                        style={{
                          position: 'absolute',
                          left: `${flake.x}%`,
                          top: `${flake.y}%`,
                          width: `${flake.size}px`,
                          height: `${flake.size}px`,
                          'border-radius': '50%',
                          background: '#ffffff',
                          opacity: Math.max(0, Math.min(1, flake.life)),
                          transform: 'translate(-50%, -50%)',
                          'pointer-events': 'none',
                          'z-index': 8,
                        }}
                      />
                    )}
                  </For>
                  <For each={underTreePresents()}>
                    {(gift) => (
                      <div
                        class="decorate-slot"
                        style={{ left: `${gift.x}%`, top: `${gift.y}%`, 'z-index': 4 }}
                      >
                        <WrappedPresentArt presentIndex={gift.presentIndex} size={46} />
                      </div>
                    )}
                  </For>
                </div>

                <div
                  class={`decorate-santa-walker ${santaEscaping() ? 'is-escaping' : ''}`}
                  style={{
                    left: `${santaX()}%`,
                    bottom: `${santaBottomPct()}%`,
                    transform: santaEscaping()
                      ? undefined
                      : `translate(-50%, ${santaBobY()}px)`,
                  }}
                  aria-hidden="true"
                >
                  <Show
                    when={level().bossKind === 'santa_roof'}
                    fallback={
                      <Show
                        when={level().bossKind === 'pet_shake'}
                        fallback={
                          <SantaFullBodyArt
                            size={188}
                            flip={santaFacingLeft()}
                            oops={santaOops()}
                            presentIndex={santaPresentIdx()}
                            stepPhase={santaStepPhase()}
                          />
                        }
                      >
                        <RunningDogArt
                          size={148}
                          flip={santaFacingLeft()}
                          stepPhase={santaStepPhase()}
                          woof={santaOops()}
                        />
                      </Show>
                    }
                  >
                    <SantaRoofArt
                      size={150}
                      oops={santaOops()}
                      santaInSleigh={roofPhase() !== 'chimney'}
                      reindeerPose={reindeerPose()}
                    />
                  </Show>
                </div>

                <div
                  class={`decorate-basket-wrap ${basketBounce() ? 'is-bouncing' : ''}`}
                  ref={basketEl}
                  aria-hidden="true"
                >
                  <OrnamentBasketArt savedShapes={savedBasketShapes()} />
                  <Show when={savedBasketShapes().length > 0}>
                    <div class="decorate-basket-count">{savedBasketShapes().length}</div>
                  </Show>
                </div>
              </div>

              <div class="decorate-chop-hint">
                {level().bossKind === 'santa_roof'
                  ? roofPhase() === 'takeoff'
                    ? 'Takeoff! Catch the last ones!'
                    : 'Tap falling lights!'
                  : level().bossKind === 'pet_shake'
                    ? 'Catch falling decor!'
                    : level().stageKind === 'tree'
                      ? treeFallen()
                        ? 'Timber! Tree fell!'
                        : 'Tap falling ornaments!'
                      : santaOops() && santaEscaping()
                        ? 'Santa escaped!'
                        : 'Tap falling decor!'}
              </div>
            </div>
          </Show>

          <Show when={activeDrag()}>
            {(drag) => (
              <div
                class="feed-drag-ghost"
                style={{
                  left: `${drag().x}px`,
                  top: `${drag().y - 52}px`,
                  transform: 'translate(-50%, -50%) scale(1.22)',
                }}
              >
                <DecorItemArt shape={drag().shape} size={72} />
              </div>
            )}
          </Show>

          <Show when={decorateLevelResult()}>
            {(res) => (
              <LevelCompleteModal
                stars={res().stars}
                title={level().isChopBonus ? 'Ornaments Saved!' : 'Tree Decorated!'}
                subtitle={
                  level().isChopBonus
                    ? `Caught ${savedCount()} ornaments (${missedOrnaments()} dropped)!`
                    : res().misses === 0
                      ? 'Perfect placement — zero misses!'
                      : `${res().misses} ${res().misses === 1 ? 'miss' : 'misses'}`
                }
                isNewBest={res().isNewBest}
                hasNext={res().hasNext}
                onBack={() => backToDecorateLevels()}
                onNext={() => startDecorateLevel(res().levelId + 1)}
                onReplay={() => startDecorateLevel(res().levelId)}
              />
            )}
          </Show>
        </div>
      </Show>
    </>
  );
}
