import { createEffect, createMemo, createSignal, For, onCleanup, Show, type JSX } from 'solid-js';
import {
  getPieLevel,
  getPieWorldLevels,
  getPieWorldStars,
  getTotalPieStars,
  PIE_INGREDIENT_LABELS,
  PIE_WORLDS,
  type ForkStyle,
  type PieIngredientId,
} from '../pieLevels';
import {
  backToPieLevels,
  completePieLevel,
  devMode,
  openPieWorld,
  pieLevelResult,
  piePlayKey,
  pieProgress,
  pieScreen,
  selectedPieLevelId,
  selectedPieWorldId,
  startPieLevel,
} from '../gameBridge';
import { sfx } from '../sfx';
import { LevelCompleteModal } from './LevelCompleteModal';
import {
  CrustStripArt,
  DOUGH_CUT_LINES,
  DroppedSliceArt,
  ForkAttackerArt,
  KitchenBackdropArt,
  PIE_LATTICE_STRIPS,
  PieIngredientArt,
  PiePanArt,
  RollDoughArt,
  WoodenSpoonArt,
} from './PieArt';

interface TrayIngredient {
  uid: string;
  id: PieIngredientId;
  used: boolean;
  spotX: number;
  spotY: number;
}

const COUNTER_SPOTS: Array<{ x: number; y: number }> = [
  { x: 16, y: 16 },
  { x: 50, y: 12 },
  { x: 84, y: 16 },
  { x: 13, y: 50 },
  { x: 87, y: 50 },
  { x: 16, y: 84 },
  { x: 50, y: 88 },
  { x: 84, y: 84 },
];

interface IncomingFork {
  uid: number;
  emoji: string;
  name: string;
  fork: ForkStyle;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angleDeg: number;
  targetSlice: number;
  targetDrop?: { x: number; y: number };
  scooping?: boolean;
  swatted?: boolean;
  carryingSlice?: boolean;
  dancing?: boolean;
  baseX?: number;
  baseY?: number;
  baseAngle?: number;
  dancePhase?: number;
}

interface DroppedSlice {
  sliceIdx: number;
  x: number;
  y: number;
  angleDeg: number;
}

export function MakePieView(): JSX.Element {
  const currentWorld = createMemo(
    () => PIE_WORLDS.find((w) => w.id === selectedPieWorldId()) ?? PIE_WORLDS[0]
  );
  const worldLevels = createMemo(() => getPieWorldLevels(selectedPieWorldId()));
  const level = createMemo(() => getPieLevel(selectedPieLevelId()));

  // Normal baking state
  const [bakePhase, setBakePhase] = createSignal<'ingredients' | 'stir' | 'roll' | 'cut' | 'top' | 'done'>('ingredients');
  const [trayItems, setTrayItems] = createSignal<TrayIngredient[]>([]);
  const [addedIngredients, setAddedIngredients] = createSignal<PieIngredientId[]>([]);
  const [stirProgress, setStirProgress] = createSignal(0);
  const [stirTrail, setStirTrail] = createSignal<Array<{ x: number; y: number }>>([]);
  const [stirAngleDeg, setStirAngleDeg] = createSignal(0);
  const [stirSpinDeg, setStirSpinDeg] = createSignal(0);
  const [stirSpinning, setStirSpinning] = createSignal(false);
  const [rollProgress, setRollProgress] = createSignal(0);
  const [pinOffset, setPinOffset] = createSignal<{ x: number; y: number }>({ x: 0, y: 0 });
  const [cutLines, setCutLines] = createSignal<number[]>([]);
  const [cutSpans, setCutSpans] = createSignal<Record<number, { minT: number; maxT: number }>>({});
  const [cutterPos, setCutterPos] = createSignal<{ x: number; y: number } | null>(null);
  const [wovenStrips, setWovenStrips] = createSignal<number[]>([]);
  const [highlightStripIdx, setHighlightStripIdx] = createSignal<number | null>(null);
  const [misses, setMisses] = createSignal(0);
  const [feedback, setFeedback] = createSignal<string | null>(null);
  const [activeDrag, setActiveDrag] = createSignal<{
    uid: string;
    id: PieIngredientId;
    stripOrientation?: 'h' | 'v';
    pointerId: number;
    x: number;
    y: number;
  } | null>(null);

  // Fork-fend boss state
  const [bossTimeLeft, setBossTimeLeft] = createSignal(10);
  const [forks, setForks] = createSignal<IncomingFork[]>([]);
  const [takenSlices, setTakenSlices] = createSignal<number[]>([]);
  const [droppedSlices, setDroppedSlices] = createSignal<DroppedSlice[]>([]);
  const [escapedSlices, setEscapedSlices] = createSignal<number[]>([]);
  const [spoonStrike, setSpoonStrike] = createSignal<{ angleDeg: number; liftPx: number; key: number } | null>(null);

  let panEl: HTMLDivElement | undefined;
  let rollEl: HTMLDivElement | undefined;
  let arenaEl: HTMLDivElement | undefined;
  let bossRaf: number | undefined;
  let spinRaf: number | undefined;
  let finishTimer: number | undefined;
  let feedbackTimer: number | undefined;
  let spoonTimer: number | undefined;
  let lastStirPt: { x: number; y: number } | null = null;
  let lastRollPt: { x: number; y: number } | null = null;
  let lastStirSoundAt = 0;
  let lastRollSoundAt = 0;
  let stirDir = 1;
  let nextForkId = 1;

  function showBriefFeedback(msg: string) {
    setFeedback(msg);
    clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => setFeedback(null), 800);
  }

  function buildTray(lvl: ReturnType<typeof level>): TrayIngredient[] {
    const raw = [
      ...lvl.ingredients.map((id, i) => ({ uid: `ing-${i}-${id}`, id, used: false })),
      ...lvl.decoys.map((id, i) => ({ uid: `dec-${i}-${id}`, id, used: false })),
    ];
    for (let i = raw.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [raw[i], raw[j]] = [raw[j], raw[i]];
    }
    return raw.map((item, idx) => {
      const spot = COUNTER_SPOTS[idx % COUNTER_SPOTS.length];
      return { ...item, spotX: spot.x, spotY: spot.y };
    });
  }

  function startForkBoss(lvl: ReturnType<typeof level>) {
    const totalSec = lvl.bossSeconds ?? 10;
    const totalMs = totalSec * 1000;
    const attackers = lvl.bossAttackers ?? [{ emoji: '👴', name: 'Grandpa', fork: 'silver' as ForkStyle }];
    setBossTimeLeft(totalSec);
    setForks([]);
    setTakenSlices([]);
    setDroppedSlices([]);
    setEscapedSlices([]);

    let elapsed = 0;
    let spawnAccum = 550;
    let last = performance.now();
    let lostAt: number | null = null;

    const spawnFork = () => {
      const eaten = takenSlices();
      const dropped = droppedSlices();
      const activeTargeted = new Set(
        forks()
          .filter((f) => !f.swatted)
          .map((f) => f.targetSlice)
      );

      // Prefer either untouched pan slices or dropped slices lying on the table
      const panCandidates = [0, 1, 2, 3, 4, 5, 6, 7].filter(
        (s) => !eaten.includes(s) && !activeTargeted.has(s)
      );
      const dropCandidates = dropped.filter((d) => !activeTargeted.has(d.sliceIdx));

      if (panCandidates.length === 0 && dropCandidates.length === 0) return;

      const att = attackers[Math.floor(Math.random() * attackers.length)];
      const speed = 15 + lvl.worldId * 2.5;

      // Pick from dropped slices or pan slices
      const pickDrop =
        dropCandidates.length > 0 && (panCandidates.length === 0 || Math.random() < 0.55);

      if (pickDrop) {
        const drop = dropCandidates[Math.floor(Math.random() * dropCandidates.length)];
        const outAngle = Math.atan2(drop.y - 50, drop.x - 50);
        const dropDist = Math.hypot(drop.x - 50, drop.y - 50);
        const startR = Math.max(48, dropDist + 18);
        const sx = 50 + Math.cos(outAngle) * startR;
        const sy = 50 + Math.sin(outAngle) * startR;
        const dx = drop.x - sx;
        const dy = drop.y - sy;
        const dist = Math.hypot(dx, dy) || 1;
        const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
        setForks((prev) => [
          ...prev,
          {
            uid: nextForkId++,
            emoji: att.emoji,
            name: att.name,
            fork: att.fork,
            x: sx,
            y: sy,
            vx: (dx / dist) * speed,
            vy: (dy / dist) * speed,
            angleDeg,
            targetSlice: drop.sliceIdx,
            targetDrop: { x: drop.x, y: drop.y },
          },
        ]);
        return;
      }

      const targetSlice = panCandidates[Math.floor(Math.random() * panCandidates.length)];
      const angle = ((targetSlice * 45 + 22.5) * Math.PI) / 180;
      const startR = 46;
      const sx = 50 + Math.cos(angle) * startR;
      const sy = 50 + Math.sin(angle) * startR;
      const dx = 50 - sx;
      const dy = 50 - sy;
      const dist = Math.hypot(dx, dy) || 1;
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      setForks((prev) => [
        ...prev,
        {
          uid: nextForkId++,
          emoji: att.emoji,
          name: att.name,
          fork: att.fork,
          x: sx,
          y: sy,
          vx: (dx / dist) * speed,
          vy: (dy / dist) * speed,
          angleDeg,
          targetSlice,
        },
      ]);
    };

    const tick = (now: number) => {
      if (pieScreen() !== 'play' || !level().isBoss) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt * 1000;
      spawnAccum += dt * 1000;

      setBossTimeLeft(Number(Math.max(0, (totalMs - elapsed) / 1000).toFixed(1)));

      const spawnInterval = Math.max(680, 1150 - lvl.worldId * 110);
      if (lostAt === null && spawnAccum >= spawnInterval) {
        spawnAccum = 0;
        spawnFork();
      }

      const currentTaken = takenSlices();
      const takenSliceIds: number[] = [];
      const pickedDropIds: number[] = [];
      const newEscapedIds: number[] = [];
      setForks((prev) => {
        const next: IncomingFork[] = [];
        for (const f of prev) {
          const nx = f.x + f.vx * dt;
          const ny = f.y + f.vy * dt;
          if (f.dancing) {
            const t = elapsed / 1000;
            const ph = f.dancePhase ?? 0;
            const bx = f.baseX ?? f.x;
            const by = f.baseY ?? f.y;
            const ba = f.baseAngle ?? f.angleDeg;
            next.push({
              ...f,
              x: bx + Math.sin(t * 9 + ph) * 2.5,
              y: by - Math.abs(Math.cos(t * 8 + ph)) * 3.8,
              angleDeg: ba + Math.sin(t * 12 + ph) * 22,
            });
            continue;
          }
          if (f.swatted) {
            // Keep swatted fork flying outward until it leaves the arena!
            if (nx > -15 && nx < 115 && ny > -15 && ny < 115) {
              next.push({ ...f, x: nx, y: ny, angleDeg: f.angleDeg + 540 * dt });
            }
            continue;
          }
          if (f.carryingSlice) {
            // Fork pulls the stolen pie slice away offscreen
            if (nx > -18 && nx < 118 && ny > -18 && ny < 118) {
              next.push({ ...f, x: nx, y: ny });
            } else {
              newEscapedIds.push(f.targetSlice);
            }
            continue;
          }
          if (lostAt !== null) {
            continue;
          }
          if (f.targetDrop) {
            // Fork is heading to a dropped slice on the table
            if (Math.hypot(nx - f.targetDrop.x, ny - f.targetDrop.y) <= 7) {
              pickedDropIds.push(f.targetSlice);
              const outAngle = Math.atan2(ny - 50, nx - 50);
              const spd = Math.hypot(f.vx, f.vy) || 18;
              next.push({
                ...f,
                x: nx,
                y: ny,
                vx: Math.cos(outAngle) * spd,
                vy: Math.sin(outAngle) * spd,
                targetDrop: undefined,
                carryingSlice: true,
              });
            } else {
              next.push({ ...f, x: nx, y: ny });
            }
            continue;
          }
          const distFromCenter = Math.hypot(nx - 50, ny - 50);
          if (!f.scooping && distFromCenter <= 24) {
            next.push({
              ...f,
              x: nx,
              y: ny,
              vx: f.vx * 0.72,
              vy: f.vy * 0.72,
              scooping: true,
            });
          } else if (f.scooping && distFromCenter <= 17) {
            const canTake = !currentTaken.includes(f.targetSlice) && !takenSliceIds.includes(f.targetSlice);
            if (canTake) {
              takenSliceIds.push(f.targetSlice);
            }
            const outAngle = Math.atan2(ny - 50, nx - 50);
            const spd = (Math.hypot(f.vx, f.vy) || 16) * 1.15;
            next.push({
              ...f,
              x: nx,
              y: ny,
              vx: Math.cos(outAngle) * spd,
              vy: Math.sin(outAngle) * spd,
              scooping: false,
              carryingSlice: canTake,
            });
          } else {
            next.push({ ...f, x: nx, y: ny });
          }
        }
        return next;
      });

      if (pickedDropIds.length > 0) {
        sfx.crunch();
        setDroppedSlices((prev) => prev.filter((d) => !pickedDropIds.includes(d.sliceIdx)));
        showBriefFeedback('😋 Grabbed a dropped slice!');
      }

      if (takenSliceIds.length > 0) {
        sfx.crunch();
        setTakenSlices((prev) => {
          const next = [...prev];
          for (const s of takenSliceIds) {
            if (!next.includes(s)) next.push(s);
          }
          return next;
        });
        showBriefFeedback('😋 Hey! My pie!');
      }

      if (newEscapedIds.length > 0) {
        let allGone = false;
        setEscapedSlices((prev) => {
          const next = [...prev];
          for (const s of newEscapedIds) {
            if (!next.includes(s)) next.push(s);
          }
          allGone = next.length >= 8;
          return next;
        });
        setMisses((m) => m + newEscapedIds.length);
        if (allGone && lostAt === null) {
          lostAt = elapsed;
          sfx.yuck();
          showBriefFeedback('🕺 Forks stole the whole pie!');
          // Spawn a ring of 8 dancing forks around the empty pie pan!
          const dancers: IncomingFork[] = Array.from({ length: 8 }, (_, idx) => {
            const att = attackers[idx % attackers.length];
            const ang = ((idx * 45 + 22.5) * Math.PI) / 180;
            const bx = 50 + Math.cos(ang) * 29;
            const by = 50 + Math.sin(ang) * 29;
            const ba = (Math.atan2(50 - by, 50 - bx) * 180) / Math.PI;
            return {
              uid: nextForkId++,
              emoji: att.emoji,
              name: att.name,
              fork: att.fork,
              x: bx,
              y: by,
              vx: 0,
              vy: 0,
              angleDeg: ba,
              targetSlice: idx,
              dancing: true,
              baseX: bx,
              baseY: by,
              baseAngle: ba,
              dancePhase: idx * 0.8,
            };
          });
          setForks(dancers);
        }
      }

      if (lostAt !== null && elapsed - lostAt >= 2500) {
        const finalMisses = misses();
        completePieLevel(finalMisses, true);
        return;
      }

      if (lostAt === null && elapsed >= totalMs) {
        const finalMisses = misses();
        finishTimer = window.setTimeout(() => {
          completePieLevel(finalMisses);
        }, 350);
        return;
      }

      bossRaf = requestAnimationFrame(tick);
    };

    bossRaf = requestAnimationFrame(tick);
  }

  createEffect(() => {
    const _k = piePlayKey();
    const lvl = level();
    if (pieScreen() !== 'play') return;
    if (bossRaf !== undefined) cancelAnimationFrame(bossRaf);
    if (spinRaf !== undefined) cancelAnimationFrame(spinRaf);
    clearTimeout(finishTimer);
    clearTimeout(feedbackTimer);
    clearTimeout(spoonTimer);
    setSpoonStrike(null);
    setHighlightStripIdx(null);
    setMisses(0);
    setFeedback(null);
    setActiveDrag(null);
    lastStirPt = null;
    lastRollPt = null;
    stirDir = 1;

    if (lvl.isBoss) {
      setBakePhase('done');
      setAddedIngredients([]);
      setStirProgress(100);
      setStirTrail([]);
      setStirAngleDeg(0);
      setStirSpinDeg(0);
      setStirSpinning(false);
      setRollProgress(100);
      setPinOffset({ x: 0, y: 0 });
      setCutLines([]);
      setCutSpans({});
      setCutterPos(null);
      startForkBoss(lvl);
    } else {
      setBakePhase('ingredients');
      setTrayItems(buildTray(lvl));
      setAddedIngredients([]);
      setStirProgress(0);
      setStirTrail([]);
      setStirAngleDeg(0);
      setStirSpinDeg(0);
      setStirSpinning(false);
      setRollProgress(0);
      setPinOffset({ x: 0, y: 0 });
      setCutLines([]);
      setCutSpans({});
      setCutterPos(null);
      setWovenStrips([]);
      setTakenSlices([]);
      setDroppedSlices([]);
      setEscapedSlices([]);
    }
  });

  onCleanup(() => {
    if (bossRaf !== undefined) cancelAnimationFrame(bossRaf);
    clearTimeout(finishTimer);
    clearTimeout(feedbackTimer);
  });

  function tryAddIngredient(uid: string, id: PieIngredientId) {
    if (bakePhase() !== 'ingredients') return;
    const lvl = level();
    if (lvl.ingredients.includes(id)) {
      sfx.pop();
      const nextAdded = [...addedIngredients(), id];
      setAddedIngredients(nextAdded);
      setTrayItems((prev) => prev.map((t) => (t.uid === uid ? { ...t, used: true } : t)));
      if (nextAdded.length >= lvl.ingredients.length) {
        setBakePhase('stir');
        showBriefFeedback('🌀 Now stir it!');
      }
    } else {
      sfx.yuck();
      setMisses((m) => m + 1);
      showBriefFeedback(`Yuck! No ${PIE_INGREDIENT_LABELS[id]}!`);
    }
  }

  function recordStirPoint(clientX: number, clientY: number) {
    if (!panEl) return;
    const r = panEl.getBoundingClientRect();
    let sx = ((clientX - r.left) / r.width) * 240;
    let sy = ((clientY - r.top) / r.height) * 240;
    const dx = sx - 120;
    const dy = sy - 120;
    const dist = Math.hypot(dx, dy);
    if (dist > 72) {
      sx = 120 + (dx / dist) * 72;
      sy = 120 + (dy / dist) * 72;
    }
    setStirTrail((prev) => {
      if (prev.length > 0) {
        const last = prev[prev.length - 1];
        const a1 = Math.atan2(last.y - 120, last.x - 120);
        const a2 = Math.atan2(sy - 120, sx - 120);
        let dTheta = a2 - a1;
        while (dTheta > Math.PI) dTheta -= Math.PI * 2;
        while (dTheta < -Math.PI) dTheta += Math.PI * 2;
        if (Math.abs(dTheta) > 0.01) {
          stirDir = dTheta >= 0 ? 1 : -1;
          setStirAngleDeg((deg) => deg + (dTheta * 180) / Math.PI);
        }
      }
      return [...prev.slice(-44), { x: sx, y: sy }];
    });
  }

  function finishStirPhase() {
    if (bakePhase() !== 'stir' || stirSpinning()) return;
    sfx.snap();
    showBriefFeedback('✨ Mixed great!');

    setStirSpinning(true);
    const startTime = performance.now();
    const spinDuration = 1100;
    const startSpin = stirSpinDeg();
    const startAngle = stirAngleDeg();
    const spinStep = (nowMs: number) => {
      if (pieScreen() !== 'play' || bakePhase() !== 'stir') return;
      const t = Math.min(1, (nowMs - startTime) / spinDuration);
      const eased = 1 - Math.pow(1 - t, 2);
      // Spin 2.5 full rotations in the user's stir direction
      const deltaDeg = stirDir * 900 * eased;
      setStirSpinDeg(startSpin + deltaDeg);
      setStirAngleDeg(startAngle + deltaDeg);
      if (t < 1) {
        spinRaf = requestAnimationFrame(spinStep);
      } else {
        setStirSpinning(false);
        setStirTrail([]);
        setBakePhase('roll');
        setRollProgress(0);
        setPinOffset({ x: 0, y: 0 });
        showBriefFeedback('🥖 Roll out the dough!');
      }
    };
    spinRaf = requestAnimationFrame(spinStep);
  }

  function advanceStir(amount: number) {
    if (bakePhase() !== 'stir' || stirSpinning()) return;
    const now = performance.now();
    if (now - lastStirSoundAt > 180) {
      lastStirSoundAt = now;
      sfx.whoosh();
    }
    const prev = stirProgress();
    const next = Math.min(100, prev + amount);
    setStirProgress(next);
    if (prev < 100 && next >= 100) {
      sfx.pop();
      showBriefFeedback('✨ Ready! Lift finger when done!');
    }
  }

  function advanceRoll(rawAmount: number, clientX: number, clientY: number) {
    if (bakePhase() !== 'roll') return;
    if (rollEl) {
      const r = rollEl.getBoundingClientRect();
      const ox = Math.max(-18, Math.min(18, ((clientX - (r.left + r.width / 2)) / r.width) * 140));
      const oy = Math.max(-52, Math.min(52, ((clientY - (r.top + r.height / 2)) / r.height) * 180));
      setPinOffset({ x: ox, y: oy });
    }
    const now = performance.now();
    if (now - lastRollSoundAt > 170) {
      lastRollSoundAt = now;
      sfx.whoosh();
    }
    // Exponentially slower expansion as dough gets flatter and wider
    const prog = rollProgress();
    const slowFactor = Math.max(0.16, Math.pow(1 - prog / 100, 1.35));
    const next = Math.min(100, prog + rawAmount * slowFactor);
    setRollProgress(next);
    if (prog < 100 && next >= 100) {
      sfx.pop();
      showBriefFeedback('✨ Rolled! Lift finger to cut!');
    }
  }

  function advanceCut(clientX: number, clientY: number, isMove: boolean) {
    if (bakePhase() !== 'cut' || !rollEl) return;
    const r = rollEl.getBoundingClientRect();
    const sx = ((clientX - r.left) / r.width) * 240;
    const sy = ((clientY - r.top) / r.height) * 240;
    setCutterPos({ x: sx, y: sy });

    const already = cutLines();
    const spans = { ...cutSpans() };
    let spansChanged = false;

    for (let i = 0; i < DOUGH_CUT_LINES.length; i++) {
      if (already.includes(i)) continue;
      const line = DOUGH_CUT_LINES[i];
      const dx = line.x2 - line.x1;
      const dy = line.y2 - line.y1;
      const lenSq = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((sx - line.x1) * dx + (sy - line.y1) * dy) / lenSq));
      const d = Math.hypot(sx - (line.x1 + t * dx), sy - (line.y1 + t * dy));
      if (d <= 15) {
        const prevSpan = spans[i];
        if (!prevSpan) {
          spans[i] = { minT: t, maxT: t };
          spansChanged = true;
        } else if (isMove) {
          const nextMin = Math.min(prevSpan.minT, t);
          const nextMax = Math.max(prevSpan.maxT, t);
          if (nextMin !== prevSpan.minT || nextMax !== prevSpan.maxT) {
            spans[i] = { minT: nextMin, maxT: nextMax };
            spansChanged = true;
          }
          if (nextMax - nextMin >= 0.62) {
            const next = [...already, i];
            setCutLines(next);
            sfx.chop();
            if (next.length >= DOUGH_CUT_LINES.length) {
              sfx.snap();
              setCutterPos(null);
              showBriefFeedback('🥧 Strips ready!');
              finishTimer = window.setTimeout(() => {
                setBakePhase('top');
                setWovenStrips([]);
                showBriefFeedback('🥧 Drag crust strips onto the pie!');
              }, 420);
            }
            break;
          }
        }
      }
    }

    if (spansChanged) {
      setCutSpans(spans);
    }
  }

  function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function findClosestUnwovenStrip(
    clientX: number,
    clientY: number,
    orientation?: 'h' | 'v'
  ): number | null {
    if (!panEl) return null;
    const r = panEl.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    if (Math.hypot(clientX - cx, clientY - cy) > r.width * 0.62) return null;
    const svgX = ((clientX - r.left) / r.width) * 240;
    const svgY = ((clientY - r.top) / r.height) * 240;
    const woven = wovenStrips();
    let bestIdx: number | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < PIE_LATTICE_STRIPS.length; i++) {
      if (woven.includes(i)) continue;
      if (orientation === 'h' && i >= 3) continue;
      if (orientation === 'v' && i < 3) continue;
      const s = PIE_LATTICE_STRIPS[i];
      const d = distToSegment(svgX, svgY, s.x1, s.y1, s.x2, s.y2);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function placeLatticeStrip(stripIdx: number) {
    if (bakePhase() !== 'top') return;
    if (wovenStrips().includes(stripIdx)) return;
    const next = [...wovenStrips(), stripIdx];
    setWovenStrips(next);
    sfx.pop();
    if (next.length >= PIE_LATTICE_STRIPS.length) {
      sfx.snap();
      setBakePhase('done');
      const finalMisses = misses();
      finishTimer = window.setTimeout(() => {
        completePieLevel(finalMisses);
      }, 320);
    }
  }

  function swatFork(uid: number) {
    const target = forks().find((f) => f.uid === uid && !f.swatted);
    if (!target) return;
    sfx.bonk();
    let angleDeg = (Math.atan2(target.x - 50, 102 - target.y) * 180) / Math.PI;
    let liftPx = Math.round(Math.max(20, (100 - target.y) * 2.2));
    if (arenaEl) {
      const r = arenaEl.getBoundingClientRect();
      const forkPxX = (target.x / 100) * r.width;
      const forkPxY = (target.y / 100) * r.height;
      const pivotX = r.width / 2;
      const pivotY = r.height + 20;
      const dx = forkPxX - pivotX;
      const dy = pivotY - forkPxY;
      angleDeg = (Math.atan2(dx, dy) * 180) / Math.PI;
      liftPx = Math.max(0, Math.round(Math.hypot(dx, dy) - 132));
    }
    setSpoonStrike({ angleDeg, liftPx, key: Date.now() });
    clearTimeout(spoonTimer);
    spoonTimer = window.setTimeout(() => setSpoonStrike(null), 180);

    if (target.carryingSlice) {
      // Drop the pie slice right on the table where the fork was swatted (clamped onscreen)
      const dropX = Math.max(14, Math.min(86, target.x));
      const dropY = Math.max(14, Math.min(86, target.y));
      setDroppedSlices((prev) => [
        ...prev.filter((d) => d.sliceIdx !== target.targetSlice),
        { sliceIdx: target.targetSlice, x: dropX, y: dropY, angleDeg: target.angleDeg },
      ]);
    }

    setForks((prev) =>
      prev.map((f) => {
        if (f.uid !== uid) return f;
        // If already retreating outward (carryingSlice), fling it further outward!
        const outVx = f.carryingSlice ? f.vx * 3.2 : -f.vx * 3.2;
        const outVy = f.carryingSlice ? f.vy * 3.2 - 14 : -f.vy * 3.2 - 18;
        return {
          ...f,
          swatted: true,
          carryingSlice: false,
          vx: outVx,
          vy: outVy,
        };
      })
    );
    showBriefFeedback(target.carryingSlice ? 'SAVED IT! 🥧' : 'BONK! 🥄');
  }

  createEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = activeDrag();
      if (!drag || drag.pointerId !== e.pointerId) return;
      setActiveDrag({ ...drag, x: e.clientX, y: e.clientY });
      if (drag.id === 'crust' && bakePhase() === 'top') {
        setHighlightStripIdx(findClosestUnwovenStrip(e.clientX, e.clientY - 46, drag.stripOrientation));
      }
    };
    const onUp = (e: PointerEvent) => {
      if (bakePhase() === 'roll' && rollProgress() >= 100) {
        sfx.snap();
        setBakePhase('cut');
        setCutLines([]);
        setCutSpans({});
        setCutterPos(null);
        showBriefFeedback('🔪 Drag the knife across lines to cut!');
      }
      if (bakePhase() === 'cut') {
        setCutterPos(null);
      }
      if (bakePhase() === 'stir' && !stirSpinning()) {
        if (stirProgress() >= 100) {
          finishStirPhase();
        } else {
          setStirTrail([]);
          lastStirPt = null;
        }
      }
      const drag = activeDrag();
      if (!drag || drag.pointerId !== e.pointerId) return;
      setActiveDrag(null);
      setHighlightStripIdx(null);
      if (!panEl) return;
      const r = panEl.getBoundingClientRect();
      const dropX = e.clientX;
      const dropY = e.clientY - 46;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      if (Math.hypot(dropX - cx, dropY - cy) <= r.width * 0.62) {
        if (drag.id === 'crust' && bakePhase() === 'top') {
          const stripIdx = findClosestUnwovenStrip(dropX, dropY, drag.stripOrientation);
          if (stripIdx !== null) placeLatticeStrip(stripIdx);
        } else {
          tryAddIngredient(drag.uid, drag.id);
        }
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    onCleanup(() => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    });
  });

  const remainingTray = createMemo(() => trayItems().filter((t) => !t.used));

  return (
    <>
      <Show when={pieScreen() === 'worlds'}>
        <div class="decorate-levels-screen">
          <div class="decorate-levels-header">
            <h1 class="decorate-levels-title">🥧 Make Pies!</h1>
            <p class="decorate-levels-sub">Total Stars: {getTotalPieStars(pieProgress())} ★</p>
          </div>
          <div class="decorate-worlds-grid">
            <For each={PIE_WORLDS}>
              {(world) => {
                const totalStars = () => getTotalPieStars(pieProgress());
                const unlocked = () => devMode() || totalStars() >= world.requiredStars;
                const worldStars = () => getPieWorldStars(world.id, pieProgress());
                return (
                  <button
                    type="button"
                    class={`decorate-world-card ${unlocked() ? '' : 'is-locked'}`}
                    style={{
                      background: `linear-gradient(155deg, ${world.bgGradient[0]}, ${world.bgGradient[1]})`,
                    }}
                    disabled={!unlocked()}
                    onClick={() => openPieWorld(world.id)}
                  >
                    <div class="decorate-world-emoji">{world.emoji}</div>
                    <div class="decorate-world-name">{world.name}</div>
                    <div class="decorate-world-sub">{world.subtitle}</div>
                    <div class="decorate-world-stars">
                      {unlocked() ? `★ ${worldStars()} / 60` : `🔒 Need ${world.requiredStars} ★`}
                    </div>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      <Show when={pieScreen() === 'levels'}>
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
                const stars = () => pieProgress()[lvl.id]?.stars ?? 0;
                return (
                  <button
                    type="button"
                    class={`decorate-level-card ${lvl.isBoss ? 'decorate-level-card--bonus' : ''}`}
                    onClick={() => startPieLevel(lvl.id)}
                  >
                    <div class="decorate-level-num">{lvl.levelNumber}</div>
                    <div class="decorate-level-name">{lvl.title}</div>
                    <Show when={lvl.isBoss}>
                      <span class="decorate-bonus-badge">Fork Boss!</span>
                    </Show>
                    <div class="decorate-level-stars">
                      <For each={[1, 2, 3]}>
                        {(n) => <span class={n <= stars() ? 'star-filled' : 'star-empty'}>★</span>}
                      </For>
                    </div>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      <Show when={pieScreen() === 'play'}>
        <div class="decorate-play-screen">
          <KitchenBackdropArt theme={level().kitchen} />

          <div class="decorate-story-banner">
            <span class="decorate-disaster-emoji">{level().isBoss ? '🍴' : '🥧'}</span>
            <div class="decorate-story-text">
              <div class="decorate-story-title">{level().title}</div>
              <div class="decorate-story-sub">
                {level().isBoss
                  ? 'Swat forks away!'
                  : bakePhase() === 'ingredients'
                    ? 'Add pie ingredients!'
                    : bakePhase() === 'stir'
                      ? 'Swirl to stir!'
                      : bakePhase() === 'roll'
                        ? 'Roll the dough!'
                        : bakePhase() === 'cut'
                          ? 'Slice the dough!'
                          : 'Place the crust!'}
              </div>
            </div>
            <div class="decorate-progress-pill">
              {level().isBoss
                ? `${bossTimeLeft()}s`
                : bakePhase() === 'ingredients'
                  ? `${addedIngredients().length}/${level().ingredients.length}`
                  : bakePhase() === 'stir'
                    ? `${Math.round(stirProgress())}%`
                    : bakePhase() === 'roll'
                      ? `${Math.round(rollProgress())}%`
                      : bakePhase() === 'cut'
                        ? `${cutLines().length}/6`
                        : `${wovenStrips().length}/6`}
            </div>
          </div>

          <Show when={!level().isBoss}>
            <div class="pie-stage-area">
              <Show when={feedback()}>
                <div class="pie-feedback-pill">{feedback()}</div>
              </Show>

              <div
                class="pie-camera-track"
                style={{
                  transform:
                    bakePhase() === 'roll' || bakePhase() === 'cut'
                      ? 'translateX(-50%)'
                      : 'translateX(0%)',
                }}
              >
                {/* Station 1: Pie Pan + Ingredients / Crust Strips */}
                <div class="pie-camera-slide">
                  <div
                    ref={panEl}
                    class={`pie-pan-box ${bakePhase() === 'stir' ? 'is-stirring' : ''} ${bakePhase() !== 'ingredients' ? 'is-zoomed' : ''}`}
                    onPointerDown={(e) => {
                      if (bakePhase() === 'stir' && !stirSpinning()) {
                        lastStirPt = { x: e.clientX, y: e.clientY };
                        recordStirPoint(e.clientX, e.clientY);
                        advanceStir(5);
                      }
                    }}
                    onPointerMove={(e) => {
                      if (bakePhase() !== 'stir' || stirSpinning()) return;
                      if (e.buttons === 0 && e.pointerType !== 'touch') return;
                      if (!lastStirPt) {
                        lastStirPt = { x: e.clientX, y: e.clientY };
                        recordStirPoint(e.clientX, e.clientY);
                        return;
                      }
                      const d = Math.hypot(e.clientX - lastStirPt.x, e.clientY - lastStirPt.y);
                      if (d >= 7) {
                        lastStirPt = { x: e.clientX, y: e.clientY };
                        recordStirPoint(e.clientX, e.clientY);
                        advanceStir(Math.min(3.5, d * 0.065));
                      }
                    }}
                  >
                    <PiePanArt
                      fillingColor={level().fillingColor}
                      crustColor={level().crustColor}
                      addedIngredients={addedIngredients()}
                      stirProgress={stirProgress()}
                      stirTrail={bakePhase() === 'stir' ? stirTrail() : []}
                      stirAngleDeg={stirAngleDeg()}
                      stirSpinDeg={stirSpinDeg()}
                      wovenStrips={wovenStrips()}
                      highlightStripIdx={highlightStripIdx()}
                      showLatticeGuides={bakePhase() === 'top'}
                      baked={bakePhase() === 'done'}
                      size={205}
                    />
                  </div>

                  <Show when={bakePhase() === 'ingredients'}>
                    <For each={remainingTray()}>
                      {(item) => (
                        <button
                          type="button"
                          class={`pie-counter-item ${activeDrag()?.uid === item.uid ? 'decorate-tray-item--hidden' : ''}`}
                          style={{ left: `${item.spotX}%`, top: `${item.spotY}%` }}
                          onPointerDown={(e) => {
                            e.preventDefault();
                            setActiveDrag({
                              uid: item.uid,
                              id: item.id,
                              pointerId: e.pointerId,
                              x: e.clientX,
                              y: e.clientY,
                            });
                          }}
                          onClick={() => tryAddIngredient(item.uid, item.id)}
                          aria-label={PIE_INGREDIENT_LABELS[item.id]}
                        >
                          <PieIngredientArt id={item.id} size={96} />
                          <span class="pie-tray-label">{PIE_INGREDIENT_LABELS[item.id]}</span>
                        </button>
                      )}
                    </For>
                  </Show>

                  <Show when={bakePhase() === 'top'}>
                    <For each={[0, 1, 2, 3, 4, 5].filter((i) => !wovenStrips().includes(i))}>
                      {(stripIdx) => {
                        const spot = COUNTER_SPOTS[stripIdx % COUNTER_SPOTS.length];
                        const uid = `crust-${stripIdx}`;
                        const isVertical = stripIdx >= 3;
                        return (
                          <button
                            type="button"
                            class={`pie-counter-item pie-strip-arrive ${activeDrag()?.uid === uid ? 'decorate-tray-item--hidden' : ''}`}
                            style={{
                              left: `${spot.x}%`,
                              top: `${spot.y}%`,
                              'animation-delay': `${stripIdx * 70}ms`,
                            }}
                            onPointerDown={(e) => {
                              e.preventDefault();
                              setActiveDrag({
                                uid,
                                id: 'crust',
                                stripOrientation: isVertical ? 'v' : 'h',
                                pointerId: e.pointerId,
                                x: e.clientX,
                                y: e.clientY,
                              });
                            }}
                            aria-label={isVertical ? 'Vertical Crust Strip' : 'Horizontal Crust Strip'}
                          >
                            <CrustStripArt crustColor={level().crustColor} width={108} vertical={isVertical} />
                            <span class="pie-tray-label">{isVertical ? 'Vertical' : 'Horizontal'}</span>
                          </button>
                        );
                      }}
                    </For>
                  </Show>
                </div>

                {/* Station 2: Dough Rolling & Cutting Board */}
                <div class="pie-camera-slide">
                  <div
                    ref={rollEl}
                    class="pie-roll-box"
                    onPointerDown={(e) => {
                      if (bakePhase() === 'roll') {
                        lastRollPt = { x: e.clientX, y: e.clientY };
                        advanceRoll(3.2, e.clientX, e.clientY);
                      } else if (bakePhase() === 'cut') {
                        advanceCut(e.clientX, e.clientY, false);
                      }
                    }}
                    onPointerMove={(e) => {
                      if (e.buttons === 0 && e.pointerType !== 'touch') return;
                      if (bakePhase() === 'roll') {
                        if (!lastRollPt) {
                          lastRollPt = { x: e.clientX, y: e.clientY };
                          return;
                        }
                        const d = Math.hypot(e.clientX - lastRollPt.x, e.clientY - lastRollPt.y);
                        if (d >= 8) {
                          lastRollPt = { x: e.clientX, y: e.clientY };
                          advanceRoll(Math.min(3.6, d * 0.085), e.clientX, e.clientY);
                        }
                      } else if (bakePhase() === 'cut') {
                        advanceCut(e.clientX, e.clientY, true);
                      }
                    }}
                  >
                    <RollDoughArt
                      crustColor={level().crustColor}
                      rollProgress={rollProgress()}
                      pinOffset={pinOffset()}
                      cuttingMode={bakePhase() === 'cut'}
                      cutLines={cutLines()}
                      cutSpans={cutSpans()}
                      cutterPos={cutterPos()}
                      size={270}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div class="decorate-chop-hint">
              {bakePhase() === 'ingredients'
                ? 'Drag or tap pie ingredients!'
                : bakePhase() === 'stir'
                  ? 'Swirl in circles to stir!'
                  : bakePhase() === 'roll'
                    ? 'Swipe back & forth to roll dough!'
                    : bakePhase() === 'cut'
                      ? `Drag across lines to cut strips (${cutLines().length}/6)!`
                      : `Drag crust strips onto the pie (${wovenStrips().length}/6)!`}
            </div>
          </Show>

          <Show when={level().isBoss}>
            <div ref={arenaEl} class="pie-boss-arena">
              <Show when={feedback()}>
                <div class="pie-feedback-pill">{feedback()}</div>
              </Show>
              <div class="pie-boss-center">
                <PiePanArt
                  fillingColor={level().fillingColor}
                  crustColor={level().crustColor}
                  addedIngredients={[]}
                  stirProgress={100}
                  baked
                  takenSlices={takenSlices()}
                  size={245}
                />
              </div>
              <For each={droppedSlices()}>
                {(drop) => (
                  <div
                    class="pie-dropped-slice"
                    style={{ left: `${drop.x}%`, top: `${drop.y}%` }}
                    aria-hidden="true"
                  >
                    <DroppedSliceArt
                      filling={level().fillingColor}
                      crust={level().crustColor}
                      angleDeg={drop.angleDeg}
                    />
                  </div>
                )}
              </For>
              <For each={forks()}>
                {(f) => (
                  <button
                    type="button"
                    class={`pie-fork-btn ${f.swatted ? 'is-swatted' : ''} ${f.carryingSlice ? 'is-retreating' : ''} ${f.dancing ? 'is-dancing' : ''}`}
                    style={{ left: `${f.x}%`, top: `${f.y}%` }}
                    disabled={Boolean(f.swatted || f.dancing)}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      swatFork(f.uid);
                    }}
                    aria-label="Swat fork"
                  >
                    <ForkAttackerArt
                      fork={f.fork}
                      angleDeg={f.angleDeg}
                      sliceColors={f.carryingSlice ? { filling: level().fillingColor, crust: level().crustColor } : undefined}
                    />
                  </button>
                )}
              </For>
              <div
                class={`pie-spoon-held ${spoonStrike() ? 'is-swatting' : ''}`}
                style={{
                  transform: spoonStrike()
                    ? `translateX(-50%) rotate(${spoonStrike()!.angleDeg}deg) translateY(-${spoonStrike()!.liftPx}px) scale(1.06)`
                    : 'translateX(-50%) rotate(18deg) translateY(0px) scale(1)',
                }}
                aria-hidden="true"
              >
                <WoodenSpoonArt size={195} />
              </div>
            </div>
            <div class="decorate-chop-hint">Tap incoming forks!</div>
          </Show>

          <Show when={activeDrag()}>
            {(drag) => (
              <div
                class="feed-drag-ghost"
                style={{
                  left: `${drag().x}px`,
                  top: `${drag().y - 46}px`,
                  transform: drag().id === 'crust' ? 'translate(-50%, -50%)' : 'translate(-50%, -50%) scale(1.12)',
                }}
              >
                {drag().id === 'crust' ? (
                  <CrustStripArt
                    crustColor={level().crustColor}
                    width={182}
                    vertical={drag().stripOrientation === 'v'}
                  />
                ) : (
                  <PieIngredientArt id={drag().id} size={128} />
                )}
              </div>
            )}
          </Show>

          <Show when={pieLevelResult()}>
            {(res) => (
              <LevelCompleteModal
                stars={res().stars}
                failed={res().stars === 0}
                title={
                  level().isBoss
                    ? res().stars === 0
                      ? 'All Pie Eaten!'
                      : 'Pie Protected!'
                    : 'Pie Baked!'
                }
                subtitle={
                  level().isBoss
                    ? res().stars === 0
                      ? 'The forks ate every slice!'
                      : `${escapedSlices().length} / 8 slices stolen!`
                    : res().misses === 0
                      ? 'Master baker — zero mistakes!'
                      : `${res().misses} ${res().misses === 1 ? 'mistake' : 'mistakes'}`
                }
                isNewBest={res().isNewBest}
                hasNext={res().hasNext}
                onBack={() => backToPieLevels()}
                onNext={() => startPieLevel(res().levelId + 1)}
                onReplay={() => startPieLevel(res().levelId)}
              />
            )}
          </Show>
        </div>
      </Show>
    </>
  );
}
