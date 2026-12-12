import { createEffect, createMemo, createSignal, For, onCleanup, Show, type JSX } from 'solid-js';
import {
  BAIT_LABELS,
  FISH_LABELS,
  FISHING_WORLDS,
  getFishingLevel,
  getFishingWorldLevels,
  getFishingWorldStars,
  getTotalFishingStars,
  PREDATOR_LABELS,
  type BaitId,
  type FishId,
  type PredatorKind,
} from '../fishingLevels';
import {
  backToFishingLevels,
  completeFishingLevel,
  devMode,
  fishingLevelResult,
  fishingPlayKey,
  fishingProgress,
  fishingScreen,
  openFishingWorld,
  selectedFishingLevelId,
  selectedFishingWorldId,
  startFishingLevel,
} from '../gameBridge';
import { sfx } from '../sfx';
import { LevelCompleteModal } from './LevelCompleteModal';
import {
  BaitArt,
  BaitedHookArt,
  BoatBottomArt,
  FishArt,
  FishingBackdropArt,
  PredatorArt,
  SwordfishWeaponArt,
} from './FishingArt';

interface SwimmingFish {
  uid: number;
  kind: FishId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  turnIn: number;
  sizeScale: number;
  isTarget: boolean;
  isBad?: boolean;
  isDanger?: boolean;
  attracted?: boolean;
  attractMs?: number;
}

interface IncomingPredator {
  uid: number;
  kind: PredatorKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angleDeg: number;
  targetIdx: number;
  swatted?: boolean;
  carryingFish?: boolean;
  dancing?: boolean;
  baseX?: number;
  baseY?: number;
  baseAngle?: number;
  dancePhase?: number;
}

const STRINGER_YS = [32, 40, 48, 56, 64, 72];

export function FishingView(): JSX.Element {
  const currentWorld = createMemo(
    () => FISHING_WORLDS.find((w) => w.id === selectedFishingWorldId()) ?? FISHING_WORLDS[0]
  );
  const worldLevels = createMemo(() => getFishingWorldLevels(selectedFishingWorldId()));
  const level = createMemo(() => getFishingLevel(selectedFishingLevelId()));

  // Normal fishing state
  const [selectedBait, setSelectedBait] = createSignal<BaitId | null>(null);
  const [shuffledBaits, setShuffledBaits] = createSignal<BaitId[]>([]);
  const [hookX, setHookX] = createSignal(64);
  const [hookY, setHookY] = createSignal(14);
  const [linePhase, setLinePhase] = createSignal<'idle' | 'dropping' | 'waiting' | 'reeling'>('idle');
  const [jiggleLevel, setJiggleLevel] = createSignal(0);
  const [lureWiggle, setLureWiggle] = createSignal(false);
  const [hookedFish, setHookedFish] = createSignal<{
    kind: FishId;
    isBad?: boolean;
    isDanger?: boolean;
    sizeScale?: number;
  } | null>(null);
  const [caughtCount, setCaughtCount] = createSignal(0);
  const [mistakes, setMistakes] = createSignal(0);
  const [fishList, setFishList] = createSignal<SwimmingFish[]>([]);
  const [holdDir, setHoldDir] = createSignal<'left' | 'right' | 'up' | 'down' | null>(null);
  const [feedback, setFeedback] = createSignal<string | null>(null);

  // Swordfish boss state
  const [bossTimeLeft, setBossTimeLeft] = createSignal(12);
  const [predators, setPredators] = createSignal<IncomingPredator[]>([]);
  const [takenStringer, setTakenStringer] = createSignal<number[]>([]);
  const [escapedStringer, setEscapedStringer] = createSignal<number[]>([]);
  const [swordStrike, setSwordStrike] = createSignal<{ angleDeg: number; liftPx: number; key: number } | null>(null);

  let waterEl: HTMLDivElement | undefined;
  let bossArenaEl: HTMLDivElement | undefined;
  let fishRaf: number | undefined;
  let bossRaf: number | undefined;
  let finishTimer: number | undefined;
  let feedbackTimer: number | undefined;
  let swordTimer: number | undefined;
  let wiggleTimer: number | undefined;
  let nextFishId = 1;
  let nextPredId = 1;
  let lastScareToastAt = 0;
  let baitReadyAt = 0;
  let lastJiggleAt = 0;

  const TARGET_HOOK_Y = 58;

  function showBriefFeedback(msg: string) {
    setFeedback(msg);
    clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => setFeedback(null), 950);
  }

  function startNormalFishing(lvl: ReturnType<typeof level>) {
    const baits = [...lvl.trayBaits];
    for (let i = baits.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [baits[i], baits[j]] = [baits[j], baits[i]];
    }
    setShuffledBaits(baits);
    setSelectedBait(null);
    setHookX(64);
    setHookY(14);
    setLinePhase('idle');
    setHoldDir(null);
    setJiggleLevel(0);
    setLureWiggle(false);
    setHookedFish(null);
    setCaughtCount(0);
    baitReadyAt = 0;
    lastJiggleAt = 0;

    const allFishPool: FishId[] = [
      'bluegill',
      'goldfish',
      'bass',
      'catfish',
      'gar',
      'crawfish',
      'piranha_fish',
      'angelfish',
      'tetra',
      'clownfish',
      'puffer',
      'tuna',
    ].filter((f) => f !== lvl.targetFish) as FishId[];

    for (let i = allFishPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allFishPool[i], allFishPool[j]] = [allFishPool[j], allFishPool[i]];
    }

    const initial: SwimmingFish[] = [];
    // 3 target fish (small, medium, big) + 2 random fish + 2 bad fish (eel & carp)
    const targetScales = [0.82, 1.04, 1.32];
    for (let i = 0; i < 7; i++) {
      const fromLeft = i % 2 === 0;
      const isTarget = i < 3;
      const isBad = i >= 5;
      const kind: FishId = isTarget
        ? lvl.targetFish
        : isBad
          ? i === 5
            ? 'eel'
            : 'carp'
          : allFishPool[i % allFishPool.length];
      initial.push({
        uid: nextFishId++,
        kind,
        x: 12 + ((i * 19) % 76),
        y: 34 + (i % 4) * 14,
        vx: (fromLeft ? 1 : -1) * (12 + lvl.worldId * 2 + Math.random() * 10),
        vy: (Math.random() - 0.5) * 9,
        turnIn: 0.7 + Math.random() * 1.6,
        sizeScale: isTarget ? targetScales[i] : isBad ? 1.05 : 0.9,
        isTarget,
        isBad,
      });
    }
    setFishList(initial);

    let last = performance.now();
    const tick = (now: number) => {
      if (fishingScreen() !== 'play' || level().isBoss) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const phase = linePhase();
      if (phase === 'dropping') {
        const ny = hookY() + 65 * dt;
        if (ny >= TARGET_HOOK_Y) {
          setHookY(TARGET_HOOK_Y);
          setJiggleLevel(0);
          baitReadyAt = now + 500;
          setLinePhase('waiting');
        } else {
          setHookY(ny);
        }
      } else if (phase === 'reeling') {
        const ny = hookY() - 78 * dt;
        if (ny <= 14) {
          // Reached the boat!
          const caught = hookedFish();
          setHookY(14);
          setHookedFish(null);
          setJiggleLevel(0);
          if (caught?.isDanger) {
            sfx.crunch();
            setLinePhase('idle');
            showBriefFeedback(`😱 Oh no! You hooked a ${FISH_LABELS[caught.kind]}!`);
            finishTimer = window.setTimeout(() => {
              completeFishingLevel(mistakes() + 1, true);
            }, 450);
            return;
          } else if (caught?.isBad) {
            sfx.yuck();
            setMistakes((m) => m + 1);
            showBriefFeedback(`🤢 Eww! ${FISH_LABELS[caught.kind]}! Try different bait!`);
            setLinePhase('dropping');
          } else {
            const nextCount = caughtCount() + 1;
            setCaughtCount(nextCount);
            sfx.snap();
            showBriefFeedback(`🐟 Caught ${FISH_LABELS[lvl.targetFish]}!`);
            if (nextCount >= lvl.targetCount) {
              setLinePhase('idle');
              const finalMistakes = mistakes();
              finishTimer = window.setTimeout(() => {
                completeFishingLevel(finalMistakes);
              }, 320);
              return;
            }
            setLinePhase('dropping');
          }
        } else {
          setHookY(ny);
        }
      } else if (phase === 'waiting') {
        const idleDecay = now - lastJiggleAt > 400 ? 38 : 22;
        setJiggleLevel((j) => Math.max(0, j - idleDecay * dt));
        const dir = holdDir();
        if (dir === 'left') setHookX((x) => Math.max(16, x - 38 * dt));
        else if (dir === 'right') setHookX((x) => Math.min(88, x + 38 * dt));
        else if (dir === 'up') setHookY((y) => Math.max(22, y - 34 * dt));
        else if (dir === 'down') setHookY((y) => Math.min(82, y + 34 * dt));
      }

      const curJiggle = jiggleLevel();
      const hx = hookX();
      const hy = hookY();
      const bait = selectedBait();
      const isGoodBait = bait !== null && lvl.goodBaits.includes(bait);
      const canBite = phase === 'waiting' && now >= baitReadyAt && hookedFish() === null;
      let bitFish: { kind: FishId; isBad?: boolean; isDanger?: boolean; sizeScale?: number } | null = null;
      let bitUid = -1;

      setFishList((prev) => {
        const someoneAttracted = prev.some((pf) => pf.attracted);
        let claimedNewAttract = false;
        const mapped: Array<SwimmingFish | null> = prev.map((f) => {
          let turnIn = f.turnIn - dt;
          let nvx = f.vx;
          let nvy = f.vy;
          let attracted = f.attracted ?? false;
          let attractMs = f.attractMs ?? 0;

          if (!attracted && turnIn <= 0) {
            turnIn = 0.6 + Math.random() * 1.8;
            if (Math.random() < 0.45) nvx = -nvx;
            const speed = 11 + lvl.worldId * 2 + Math.random() * 14;
            nvx = (nvx >= 0 ? 1 : -1) * speed;
            nvy = (Math.random() - 0.5) * 14;
          }

          let nx = f.x + nvx * dt;
          let ny = f.y + nvy * dt;

          const wantsBait =
            canBite &&
            ((isGoodBait && f.isTarget) || (!isGoodBait && f.isBad) || f.isDanger);

          if (!wantsBait) {
            attracted = false;
            attractMs = 0;
          } else {
            const distToHook = Math.hypot(nx - hx, ny - hy);
            const stoppedJiggling = now - lastJiggleAt > 550;
            if (f.isDanger && (stoppedJiggling || curJiggle < 35)) {
              // Stopping jiggling for ~0.55s makes the predator lose interest and swim away!
              attracted = false;
              attractMs = 0;
              turnIn = 2.0;
              nvx = (nx >= hx ? 1 : -1) * 32;
              if (nx <= 9 || nx >= 91) {
                return null;
              }
            } else if (!f.isDanger && curJiggle > 72 && distToHook < 42) {
              // Too much jiggle scares regular fish away!
              attracted = false;
              attractMs = 0;
              const awayDir = nx >= hx ? 1 : -1;
              nvx = awayDir * 36;
              if (now - lastScareToastAt > 1400) {
                lastScareToastAt = now;
                showBriefFeedback('💨 Too much jiggle! Fish ran away!');
              }
            } else if (curJiggle < 16) {
              // Lost interest if lure stops moving
              attracted = false;
              attractMs = 0;
            } else if ((f.isDanger && curJiggle >= 55) || (!f.isDanger && curJiggle >= 20 && curJiggle <= 72)) {
              const matchesSize = f.isDanger || (curJiggle < 48 ? f.sizeScale <= 1.15 : f.sizeScale >= 1.0);
              if (!attracted && !someoneAttracted && !claimedNewAttract && distToHook > 11 && distToHook < 48 && (matchesSize || f.isBad)) {
                attracted = true;
                attractMs = 0;
                claimedNewAttract = true;
              }
              if (attracted) {
                attractMs += dt * 1000;
                const pullX = hx - nx;
                const pullY = hy - ny;
                const pd = Math.hypot(pullX, pullY) || 1;
                nx += (pullX / pd) * 22 * dt;
                ny += (pullY / pd) * 18 * dt;
                nvx = pullX >= 0 ? Math.abs(nvx) : -Math.abs(nvx);
              } else if (!f.isDanger && curJiggle > 58 && !matchesSize && distToHook < 32) {
                // Smaller timid fish lose interest when jiggling aggressively
                nvx = (nx >= hx ? 1 : -1) * 26;
              }
            }
          }

          if (nx < 8) {
            nx = 8;
            nvx = Math.abs(nvx);
          } else if (nx > 92) {
            nx = 92;
            nvx = -Math.abs(nvx);
          }
          if (ny < 28) {
            ny = 28;
            nvy = Math.abs(nvy);
          } else if (ny > 84) {
            ny = 84;
            nvy = -Math.abs(nvy);
          }

          if (
            wantsBait &&
            attracted &&
            attractMs >= 450 &&
            ((f.isDanger && curJiggle >= 55) || (!f.isDanger && curJiggle >= 16 && curJiggle <= 72)) &&
            Math.hypot(nx - hx, ny - hy) <= 6.8
          ) {
            bitFish = { kind: f.kind, isBad: f.isBad, isDanger: f.isDanger, sizeScale: f.sizeScale };
            bitUid = f.uid;
            attracted = false;
            attractMs = 0;
          }
          return { ...f, x: nx, y: ny, vx: nvx, vy: nvy, turnIn, attracted, attractMs };
        });
        return mapped.filter((x): x is SwimmingFish => x !== null);
      });

      if (bitFish !== null) {
        const bf: { kind: FishId; isBad?: boolean; sizeScale?: number } = bitFish;
        sfx.pop();
        setHookedFish(bf);
        setLinePhase('reeling');
        showBriefFeedback(bf.isBad ? '😬 Something slimy bit!' : '🎣 BITE! Reeling up to the boat!');
        setFishList((prev) =>
          prev.map((f) =>
            f.uid === bitUid
              ? {
                  ...f,
                  x: f.vx > 0 ? 10 : 90,
                  y: 34 + Math.random() * 44,
                  attracted: false,
                  attractMs: 0,
                }
              : { ...f, attracted: false, attractMs: 0 }
          )
        );
      }

      fishRaf = requestAnimationFrame(tick);
    };

    fishRaf = requestAnimationFrame(tick);
  }

  function startFishingBoss(lvl: ReturnType<typeof level>) {
    const totalSec = lvl.bossSeconds ?? 12;
    const totalMs = totalSec * 1000;
    const kinds = lvl.predators ?? (['bird'] as PredatorKind[]);
    setBossTimeLeft(totalSec);
    setPredators([]);
    setTakenStringer([]);
    setEscapedStringer([]);

    let elapsed = 0;
    let spawnAccum = 550;
    let last = performance.now();
    let lostAt: number | null = null;

    const spawnPredator = () => {
      const taken = takenStringer();
      const activeTargets = new Set(
        predators()
          .filter((p) => !p.swatted)
          .map((p) => p.targetIdx)
      );
      const available = [0, 1, 2, 3, 4, 5].filter((i) => !taken.includes(i) && !activeTargets.has(i));
      if (available.length === 0) return;

      const targetIdx = available[Math.floor(Math.random() * available.length)];
      const ty = STRINGER_YS[targetIdx];
      const tx = 50;
      const kind = kinds[Math.floor(Math.random() * kinds.length)];

      // Birds swoop from top; water predators approach from left or right
      let sx = 6;
      let sy = ty;
      if (kind === 'bird') {
        sx = 15 + Math.random() * 70;
        sy = 4;
      } else {
        const fromLeft = Math.random() < 0.5;
        sx = fromLeft ? 4 : 96;
        sy = Math.max(22, Math.min(84, ty + (Math.random() - 0.5) * 18));
      }

      const speed = 16 + lvl.worldId * 2.4;
      const dx = tx - sx;
      const dy = ty - sy;
      const dist = Math.hypot(dx, dy) || 1;
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

      setPredators((prev) => [
        ...prev,
        {
          uid: nextPredId++,
          kind,
          x: sx,
          y: sy,
          vx: (dx / dist) * speed,
          vy: (dy / dist) * speed,
          angleDeg,
          targetIdx,
        },
      ]);
    };

    const tick = (now: number) => {
      if (fishingScreen() !== 'play' || !level().isBoss) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt * 1000;
      spawnAccum += dt * 1000;

      setBossTimeLeft(Number(Math.max(0, (totalMs - elapsed) / 1000).toFixed(1)));

      const spawnInterval = Math.max(700, 1180 - lvl.worldId * 110);
      if (lostAt === null && spawnAccum >= spawnInterval) {
        spawnAccum = 0;
        spawnPredator();
      }

      const curTaken = takenStringer();
      const newTakenIds: number[] = [];
      const newEscapedIds: number[] = [];

      setPredators((prev) => {
        const next: IncomingPredator[] = [];
        for (const p of prev) {
          const nx = p.x + p.vx * dt;
          const ny = p.y + p.vy * dt;
          if (p.dancing) {
            const t = elapsed / 1000;
            const ph = p.dancePhase ?? 0;
            next.push({
              ...p,
              x: (p.baseX ?? p.x) + Math.sin(t * 9 + ph) * 2.5,
              y: (p.baseY ?? p.y) - Math.abs(Math.cos(t * 8 + ph)) * 3.8,
              angleDeg: (p.baseAngle ?? p.angleDeg) + Math.sin(t * 12 + ph) * 20,
            });
            continue;
          }
          if (p.swatted) {
            if (nx > -15 && nx < 115 && ny > -15 && ny < 115) {
              next.push({ ...p, x: nx, y: ny, angleDeg: p.angleDeg + 540 * dt });
            }
            continue;
          }
          if (p.carryingFish) {
            if (nx > -18 && nx < 118 && ny > -18 && ny < 118) {
              next.push({ ...p, x: nx, y: ny });
            } else {
              newEscapedIds.push(p.targetIdx);
            }
            continue;
          }
          if (lostAt !== null) continue;

          const ty = STRINGER_YS[p.targetIdx];
          if (Math.hypot(nx - 50, ny - ty) <= 10) {
            const canTake = !curTaken.includes(p.targetIdx) && !newTakenIds.includes(p.targetIdx);
            if (canTake) newTakenIds.push(p.targetIdx);
            const outAngle = Math.atan2(ny - 50, nx - 50);
            const spd = (Math.hypot(p.vx, p.vy) || 18) * 1.1;
            next.push({
              ...p,
              x: nx,
              y: ny,
              vx: Math.cos(outAngle) * spd,
              vy: Math.sin(outAngle) * spd,
              carryingFish: canTake,
            });
          } else {
            next.push({ ...p, x: nx, y: ny });
          }
        }
        return next;
      });

      if (newTakenIds.length > 0) {
        sfx.crunch();
        setTakenStringer((prev) => [...prev, ...newTakenIds.filter((id) => !prev.includes(id))]);
        showBriefFeedback('😱 Grabbed a fish!');
      }

      if (newEscapedIds.length > 0) {
        let allGone = false;
        setEscapedStringer((prev) => {
          const next = [...prev];
          for (const id of newEscapedIds) {
            if (!next.includes(id)) next.push(id);
          }
          allGone = next.length >= 6;
          return next;
        });
        setMistakes((m) => m + newEscapedIds.length);
        if (allGone && lostAt === null) {
          lostAt = elapsed;
          sfx.yuck();
          showBriefFeedback('🐊 They ate your whole stringer!');
          const dancers: IncomingPredator[] = Array.from({ length: 6 }, (_, idx) => {
            const kind = kinds[idx % kinds.length];
            const ang = ((idx * 60 + 30) * Math.PI) / 180;
            const bx = 50 + Math.cos(ang) * 28;
            const by = 50 + Math.sin(ang) * 28;
            const ba = (Math.atan2(50 - by, 50 - bx) * 180) / Math.PI;
            return {
              uid: nextPredId++,
              kind,
              x: bx,
              y: by,
              vx: 0,
              vy: 0,
              angleDeg: ba,
              targetIdx: idx,
              dancing: true,
              baseX: bx,
              baseY: by,
              baseAngle: ba,
              dancePhase: idx * 0.9,
            };
          });
          setPredators(dancers);
        }
      }

      if (lostAt !== null && elapsed - lostAt >= 2400) {
        completeFishingLevel(mistakes(), true);
        return;
      }

      if (lostAt === null && elapsed >= totalMs) {
        const finalMistakes = mistakes();
        finishTimer = window.setTimeout(() => {
          completeFishingLevel(finalMistakes);
        }, 320);
        return;
      }

      bossRaf = requestAnimationFrame(tick);
    };

    bossRaf = requestAnimationFrame(tick);
  }

  createEffect(() => {
    const _k = fishingPlayKey();
    const lvl = level();
    if (fishingScreen() !== 'play') return;
    if (fishRaf !== undefined) cancelAnimationFrame(fishRaf);
    if (bossRaf !== undefined) cancelAnimationFrame(bossRaf);
    clearTimeout(finishTimer);
    clearTimeout(feedbackTimer);
    clearTimeout(swordTimer);
    setSwordStrike(null);
    setMistakes(0);
    setFeedback(null);

    if (lvl.isBoss) {
      startFishingBoss(lvl);
    } else {
      startNormalFishing(lvl);
    }

    onCleanup(() => {
      if (fishRaf !== undefined) cancelAnimationFrame(fishRaf);
      if (bossRaf !== undefined) cancelAnimationFrame(bossRaf);
      clearTimeout(finishTimer);
      clearTimeout(feedbackTimer);
      clearTimeout(swordTimer);
      clearTimeout(wiggleTimer);
    });
  });

  function pickBait(bait: BaitId) {
    // Allow putting ANY bait on the hook without negative penalty
    sfx.pop();
    setSelectedBait(bait);
    setHookY(14);
    setLinePhase('dropping');
    setJiggleLevel(0);
    showBriefFeedback(`🪱 Dropping ${BAIT_LABELS[bait]}! Tap bait to jiggle!`);
  }

  function jiggleLure() {
    if (linePhase() !== 'waiting') return;
    sfx.whoosh();
    lastJiggleAt = performance.now();
    const nextJ = Math.min(115, jiggleLevel() + 25);
    setJiggleLevel(nextJ);
    setLureWiggle(true);
    clearTimeout(wiggleTimer);
    wiggleTimer = window.setTimeout(() => setLureWiggle(false), 180);

    // Frantic jiggling attracts each world's habitat predator (catfish, alligator, crocodile, or shark)!
    if (nextJ > 78 && !fishList().some((f) => f.isDanger)) {
      const worldId = level().worldId;
      const dangerKind: FishId =
        worldId === 1
          ? 'catfish'
          : worldId === 2
            ? 'alligator'
            : worldId === 3
              ? 'crocodile'
              : 'shark';
      const fromLeft = Math.random() < 0.5;
      setFishList((prev) => [
        ...prev,
        {
          uid: nextFishId++,
          kind: dangerKind,
          x: fromLeft ? 10 : 90,
          y: 52 + (Math.random() - 0.5) * 18,
          vx: (fromLeft ? 1 : -1) * 18,
          vy: 0,
          turnIn: 2.2,
          sizeScale: 1.45,
          isTarget: false,
          isDanger: true,
        },
      ]);
      showBriefFeedback(`⚠️ Careful! A ${FISH_LABELS[dangerKind]} noticed!`);
    }
  }

  function nudgeLine(dir: 'left' | 'right' | 'up' | 'down') {
    if (linePhase() !== 'waiting') return;
    if (dir === 'left') setHookX((x) => Math.max(16, x - 6));
    else if (dir === 'right') setHookX((x) => Math.min(88, x + 6));
    else if (dir === 'up') setHookY((y) => Math.max(22, y - 6));
    else if (dir === 'down') setHookY((y) => Math.min(82, y + 6));
  }

  function jabPredator(uid: number) {
    const target = predators().find((p) => p.uid === uid && !p.swatted && !p.dancing);
    if (!target) return;
    sfx.bonk();

    let angleDeg = (Math.atan2(target.x - 50, 102 - target.y) * 180) / Math.PI;
    let liftPx = Math.round(Math.max(20, (100 - target.y) * 2.2));
    if (bossArenaEl) {
      const r = bossArenaEl.getBoundingClientRect();
      const px = (target.x / 100) * r.width;
      const py = (target.y / 100) * r.height;
      const pivotX = r.width / 2;
      const pivotY = r.height + 20;
      const dx = px - pivotX;
      const dy = pivotY - py;
      angleDeg = (Math.atan2(dx, dy) * 180) / Math.PI;
      liftPx = Math.max(0, Math.round(Math.hypot(dx, dy) - 140));
    }

    setSwordStrike({ angleDeg, liftPx, key: Date.now() });
    clearTimeout(swordTimer);
    swordTimer = window.setTimeout(() => setSwordStrike(null), 180);

    if (target.carryingFish) {
      // Saving the fish puts it right back onto the stringer!
      setTakenStringer((prev) => prev.filter((id) => id !== target.targetIdx));
      showBriefFeedback('⚔️ SAVED THE FISH!');
    } else {
      showBriefFeedback('⚔️ SWORDFISH JAB!');
    }

    setPredators((prev) =>
      prev.map((p) => {
        if (p.uid !== uid) return p;
        const outVx = p.carryingFish ? p.vx * 3 : -p.vx * 3;
        const outVy = p.carryingFish ? p.vy * 3 - 12 : -p.vy * 3 - 15;
        return {
          ...p,
          swatted: true,
          carryingFish: false,
          vx: outVx,
          vy: outVy,
        };
      })
    );
  }

  return (
    <>
      <Show when={fishingScreen() === 'worlds'}>
        <div class="decorate-levels-screen">
          <div class="decorate-levels-header">
            <h1 class="decorate-levels-title">🎣 Go Fishing!</h1>
            <p class="decorate-levels-sub">Total Stars: {getTotalFishingStars(fishingProgress())} ★</p>
          </div>
          <div class="decorate-worlds-grid">
            <For each={FISHING_WORLDS}>
              {(w) => {
                const stars = () => getFishingWorldStars(fishingProgress(), w.id);
                return (
                  <button
                    type="button"
                    class="decorate-world-card"
                    style={{
                      background: `linear-gradient(155deg, ${w.waterTop}, ${w.waterBottom})`,
                    }}
                    onClick={() => openFishingWorld(w.id)}
                  >
                    <div class="decorate-world-emoji" aria-hidden="true">{w.icon}</div>
                    <div class="decorate-world-name">{w.title}</div>
                    <div class="decorate-world-sub">{w.subtitle}</div>
                    <div class="decorate-world-stars">★ {stars()} / 60</div>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      <Show when={fishingScreen() === 'levels'}>
        <div class="decorate-levels-screen">
          <div class="decorate-levels-header">
            <h1 class="decorate-levels-title">
              {currentWorld().icon} {currentWorld().title}
            </h1>
            <p class="decorate-levels-sub">{currentWorld().subtitle}</p>
          </div>
          <div class="decorate-levels-grid">
            <For each={worldLevels()}>
              {(lvl) => {
                const stars = () => fishingProgress()[lvl.id]?.stars ?? 0;
                const prevDone = () => lvl.id === 1 || (fishingProgress()[lvl.id - 1]?.stars ?? 0) > 0;
                const unlocked = () => devMode() || lvl.levelInWorld === 1 || prevDone();
                return (
                  <button
                    type="button"
                    class={`decorate-level-card ${lvl.isBoss ? 'decorate-level-card--bonus' : ''} ${!unlocked() ? 'is-locked' : ''}`}
                    disabled={!unlocked()}
                    onClick={() => startFishingLevel(lvl.id)}
                  >
                    <div class="decorate-level-num">{lvl.levelInWorld}</div>
                    <div class="decorate-level-name">{lvl.title}</div>
                    <Show when={lvl.isBoss}>
                      <span class="decorate-bonus-badge">Swordfish Boss!</span>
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

      <Show when={fishingScreen() === 'play'}>
        <div class="decorate-play-screen">
          <FishingBackdropArt
            theme={currentWorld().theme}
            waterTop={currentWorld().waterTop}
            waterBottom={currentWorld().waterBottom}
          />

          <div class="decorate-story-banner">
            <Show
              when={!level().isBoss}
              fallback={<span class="decorate-disaster-emoji">⚔️</span>}
            >
              <FishArt id={level().targetFish} size={46} />
            </Show>
            <div class="decorate-story-text">
              <div class="decorate-story-title">{level().title}</div>
              <div class="decorate-story-sub">
                {level().isBoss
                  ? 'Jab predators with your Swordfish!'
                  : selectedBait() === null
                    ? `Pick bait for ${FISH_LABELS[level().targetFish]}!`
                    : linePhase() === 'reeling'
                      ? 'Reeling up to the boat!'
                      : 'Move boat/line & tap JIGGLE!'}
              </div>
            </div>
            <div class="decorate-progress-pill">
              {level().isBoss
                ? `${bossTimeLeft()}s`
                : `${caughtCount()}/${level().targetCount}`}
            </div>
          </div>

          <Show when={!level().isBoss}>
            <div ref={waterEl} class="fishing-water-stage">
              <Show when={feedback()}>
                <div class="pie-feedback-pill">{feedback()}</div>
              </Show>

              {/* Boat floating at the top of the water */}
              <div class="fishing-boat-top" style={{ left: `${hookX() - 14}%` }} aria-hidden="true">
                <BoatBottomArt />
              </div>

              {/* Swimming random fish */}
              <For each={fishList()}>
                {(f) => (
                  <div
                    class={`fishing-swim-fish ${f.kind === 'eel' ? 'is-eel' : ''}`}
                    style={{ left: `${f.x}%`, top: `${f.y}%` }}
                  >
                    <Show when={f.attracted}>
                      <span class="fishing-fish-notice" aria-hidden="true">❗</span>
                    </Show>
                    <FishArt id={f.kind} size={Math.round(70 * f.sizeScale)} flip={f.vx < 0} />
                  </div>
                )}
              </For>

              {/* Fishing line + baited hook dropping from boat rod tip */}
              <Show when={selectedBait() !== null}>
                <svg class="fishing-line-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <line
                    x1={hookX()}
                    y1="8"
                    x2={hookX()}
                    y2={hookY()}
                    stroke="#f8fafc"
                    stroke-width="0.65"
                    opacity="0.9"
                  />
                </svg>
                <button
                  type="button"
                  class={`fishing-hook-node fishing-hook-btn ${lureWiggle() ? 'is-wiggling' : ''}`}
                  style={{ left: `${hookX()}%`, top: `${hookY()}%` }}
                  onPointerDown={() => {
                    jiggleLure();
                  }}
                  aria-label="Jiggle bait"
                >
                  <Show when={lureWiggle()}>
                    <span class="fishing-jiggle-ripple" aria-hidden="true" />
                  </Show>
                  <Show when={!hookedFish() && selectedBait()}>
                    {(b) => <BaitedHookArt bait={b()} size={58} />}
                  </Show>
                  <Show when={hookedFish()}>
                    {(hf) => <FishArt id={hf().kind} size={Math.round(72 * (hf().sizeScale ?? 1))} />}
                  </Show>
                </button>
              </Show>
            </div>

            {/* Boat / Line Controls + Jiggle Button */}
            <Show when={selectedBait() !== null}>
              <div class="fishing-controls-bar">
                <div class="fishing-dpad-row">
                  <button
                    type="button"
                    class="fishing-ctrl-btn"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      nudgeLine('left');
                      setHoldDir('left');
                    }}
                    onPointerUp={() => setHoldDir(null)}
                    onPointerLeave={() => setHoldDir(null)}
                    onPointerCancel={() => setHoldDir(null)}
                    aria-label="Move boat left"
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    class="fishing-ctrl-btn"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      nudgeLine('up');
                      setHoldDir('up');
                    }}
                    onPointerUp={() => setHoldDir(null)}
                    onPointerLeave={() => setHoldDir(null)}
                    onPointerCancel={() => setHoldDir(null)}
                    aria-label="Raise hook"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    class="fishing-ctrl-btn"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      nudgeLine('down');
                      setHoldDir('down');
                    }}
                    onPointerUp={() => setHoldDir(null)}
                    onPointerLeave={() => setHoldDir(null)}
                    onPointerCancel={() => setHoldDir(null)}
                    aria-label="Lower hook"
                  >
                    ▼
                  </button>
                  <button
                    type="button"
                    class="fishing-ctrl-btn"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      nudgeLine('right');
                      setHoldDir('right');
                    }}
                    onPointerUp={() => setHoldDir(null)}
                    onPointerLeave={() => setHoldDir(null)}
                    onPointerCancel={() => setHoldDir(null)}
                    aria-label="Move boat right"
                  >
                    ▶
                  </button>
                </div>
                <button
                  type="button"
                  class="fishing-jiggle-btn"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    jiggleLure();
                  }}
                >
                  〰️ JIGGLE!
                </button>
              </div>
            </Show>

            {/* Bait selection shelf */}
            <div class="fishing-bait-shelf">
              <For each={shuffledBaits()}>
                {(b) => (
                  <button
                    type="button"
                    class={`fishing-bait-btn ${selectedBait() === b ? 'is-active' : ''}`}
                    onClick={() => pickBait(b)}
                  >
                    <BaitArt id={b} size={50} />
                    <span class="pie-tray-label">{BAIT_LABELS[b]}</span>
                  </button>
                )}
              </For>
            </div>
          </Show>

          <Show when={level().isBoss}>
            <div ref={bossArenaEl} class="pie-boss-arena">
              <Show when={feedback()}>
                <div class="pie-feedback-pill">{feedback()}</div>
              </Show>

              {/* Stringer hanging in the center */}
              <div class="fishing-boss-stringer">
                <div class="fishing-stringer-rope" />
                <For each={STRINGER_YS}>
                  {(sy, idx) => (
                    <Show when={!takenStringer().includes(idx())}>
                      <div class="fishing-boss-fish" style={{ top: `${sy}%` }}>
                        <FishArt id={level().targetFish} size={66} />
                      </div>
                    </Show>
                  )}
                </For>
              </div>

              {/* Predators attacking the stringer */}
              <For each={predators()}>
                {(p) => (
                  <button
                    type="button"
                    class={`pie-fork-btn ${p.swatted ? 'is-swatted' : ''} ${p.carryingFish ? 'is-retreating' : ''} ${p.dancing ? 'is-dancing' : ''}`}
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    disabled={Boolean(p.swatted || p.dancing)}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      jabPredator(p.uid);
                    }}
                    aria-label={`Jab ${PREDATOR_LABELS[p.kind]}`}
                  >
                    <PredatorArt
                      kind={p.kind}
                      angleDeg={p.angleDeg}
                      carryingFish={p.carryingFish ? level().targetFish : undefined}
                    />
                  </button>
                )}
              </For>

              {/* Held Swordfish weapon at bottom */}
              <div
                class={`pie-spoon-held ${swordStrike() ? 'is-swatting' : ''}`}
                style={{
                  transform: swordStrike()
                    ? `translateX(-50%) rotate(${swordStrike()!.angleDeg}deg) translateY(-${swordStrike()!.liftPx}px) scale(1.06)`
                    : 'translateX(-50%) rotate(18deg) translateY(0px) scale(1)',
                }}
                aria-hidden="true"
              >
                <SwordfishWeaponArt size={205} />
              </div>
            </div>
            <div class="decorate-chop-hint">Tap predators to jab with your Swordfish!</div>
          </Show>

          <Show when={fishingLevelResult()}>
            {(res) => (
              <LevelCompleteModal
                stars={res().stars}
                failed={res().stars === 0}
                title={
                  level().isBoss
                    ? res().stars === 0
                      ? 'Stringer Eaten!'
                      : 'Stringer Saved!'
                    : res().stars === 0
                      ? 'Dangerous Catch!'
                      : 'Great Catch!'
                }
                subtitle={
                  level().isBoss
                    ? res().stars === 0
                      ? 'Predators ate all your fish!'
                      : `${escapedStringer().length} / 6 fish eaten!`
                    : res().stars === 0
                      ? 'Watch out for predators!'
                      : res().mistakes === 0
                        ? 'Master angler — zero mistakes!'
                        : `${res().mistakes} ${res().mistakes === 1 ? 'mistake' : 'mistakes'}`
                }
                isNewBest={res().isNewBest}
                hasNext={res().hasNext}
                onBack={() => backToFishingLevels()}
                onNext={() => startFishingLevel(res().levelId + 1)}
                onReplay={() => startFishingLevel(res().levelId)}
              />
            )}
          </Show>
        </div>
      </Show>
    </>
  );
}
