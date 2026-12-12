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
  isTarget: boolean;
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
  const [hookPos, setHookPos] = createSignal<{ x: number; y: number }>({ x: 52, y: 36 });
  const [hookedFish, setHookedFish] = createSignal<FishId | null>(null);
  const [caughtCount, setCaughtCount] = createSignal(0);
  const [mistakes, setMistakes] = createSignal(0);
  const [fishList, setFishList] = createSignal<SwimmingFish[]>([]);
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
  let nextFishId = 1;
  let nextPredId = 1;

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
    setHookPos({ x: 52, y: 38 });
    setHookedFish(null);
    setCaughtCount(0);

    const otherFish: FishId[] = ['bluegill', 'goldfish', 'bass', 'catfish', 'clownfish', 'puffer'].filter(
      (f) => f !== lvl.targetFish
    ) as FishId[];

    const initial: SwimmingFish[] = [];
    for (let i = 0; i < 4; i++) {
      const fromLeft = i % 2 === 0;
      const isTarget = i < 3;
      const kind = isTarget ? lvl.targetFish : otherFish[i % otherFish.length];
      initial.push({
        uid: nextFishId++,
        kind,
        x: 15 + ((i * 23) % 70),
        y: 32 + i * 13,
        vx: (fromLeft ? 1 : -1) * (10 + lvl.worldId * 2 + (i % 3) * 2),
        isTarget,
      });
    }
    setFishList(initial);

    let last = performance.now();
    const tick = (now: number) => {
      if (fishingScreen() !== 'play' || level().isBoss) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const bait = selectedBait();
      const hp = hookPos();
      let bitKind: FishId | null = null;
      let bitUid = -1;

      setFishList((prev) =>
        prev.map((f) => {
          let nx = f.x + f.vx * dt;
          let nvx = f.vx;
          if (nx < 8) {
            nx = 8;
            nvx = Math.abs(nvx);
          } else if (nx > 92) {
            nx = 92;
            nvx = -Math.abs(nvx);
          }
          if (
            bait !== null &&
            hookedFish() === null &&
            f.isTarget &&
            Math.hypot(nx - hp.x, f.y - hp.y) <= 11
          ) {
            bitKind = f.kind;
            bitUid = f.uid;
          }
          return { ...f, x: nx, vx: nvx };
        })
      );

      if (bitKind !== null) {
        sfx.pop();
        setHookedFish(bitKind);
        showBriefFeedback('🎣 BITE! Pull up to reel in!');
        setFishList((prev) =>
          prev.map((f) =>
            f.uid === bitUid
              ? {
                  ...f,
                  x: f.vx > 0 ? 10 : 90,
                  y: 30 + Math.random() * 48,
                }
              : f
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
    });
  });

  function pickBait(bait: BaitId) {
    const lvl = level();
    if (lvl.goodBaits.includes(bait)) {
      sfx.pop();
      setSelectedBait(bait);
      showBriefFeedback(`🪱 ${BAIT_LABELS[bait]} on hook! Drag to fish!`);
    } else {
      sfx.yuck();
      setMistakes((m) => m + 1);
      showBriefFeedback(`${FISH_LABELS[lvl.targetFish]} don't want ${BAIT_LABELS[bait]}!`);
    }
  }

  function moveHookToClient(clientX: number, clientY: number) {
    if (!waterEl || selectedBait() === null) return;
    const r = waterEl.getBoundingClientRect();
    const nx = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
    const ny = Math.max(14, Math.min(86, ((clientY - r.top) / r.height) * 100));
    setHookPos({ x: nx, y: ny });

    if (hookedFish() !== null && ny <= 22) {
      const nextCount = caughtCount() + 1;
      setHookedFish(null);
      setCaughtCount(nextCount);
      sfx.snap();
      showBriefFeedback(`🐟 Caught ${FISH_LABELS[level().targetFish]}!`);
      if (nextCount >= level().targetCount) {
        const finalMistakes = mistakes();
        finishTimer = window.setTimeout(() => {
          completeFishingLevel(finalMistakes);
        }, 320);
      }
    }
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
            <h2 class="decorate-levels-title">🎣 Go Fishing!</h2>
            <div class="total-stars-pill">⭐ {getTotalFishingStars(fishingProgress())} / 240</div>
          </div>
          <div class="worlds-grid">
            <For each={FISHING_WORLDS}>
              {(w) => {
                const stars = () => getFishingWorldStars(fishingProgress(), w.id);
                return (
                  <button type="button" class="world-card" onClick={() => openFishingWorld(w.id)}>
                    <div class="world-icon" aria-hidden="true">{w.icon}</div>
                    <div class="world-name">{w.title}</div>
                    <div class="world-subtitle">{w.subtitle}</div>
                    <div class="world-stars">⭐ {stars()} / 60</div>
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
            <h2 class="decorate-levels-title">
              {currentWorld().icon} {currentWorld().title}
            </h2>
            <div class="total-stars-pill">
              ⭐ {getFishingWorldStars(fishingProgress(), currentWorld().id)} / 60
            </div>
          </div>
          <div class="levels-grid">
            <For each={worldLevels()}>
              {(lvl) => {
                const stars = () => fishingProgress()[lvl.id]?.stars ?? 0;
                const prevDone = () => lvl.id === 1 || (fishingProgress()[lvl.id - 1]?.stars ?? 0) > 0;
                const unlocked = () => devMode() || lvl.levelInWorld === 1 || prevDone();
                return (
                  <button
                    type="button"
                    class={`level-tile ${lvl.isBoss ? 'is-boss-tile' : ''} ${!unlocked() ? 'is-locked' : ''}`}
                    disabled={!unlocked()}
                    onClick={() => startFishingLevel(lvl.id)}
                  >
                    <div class="level-num">{lvl.isBoss ? `⚔️ ${lvl.levelInWorld}` : lvl.levelInWorld}</div>
                    <div class="level-name">{lvl.isBoss ? 'BOSS' : FISH_LABELS[lvl.targetFish]}</div>
                    <div class="level-stars">
                      {[1, 2, 3].map((n) => (
                        <span class={stars() >= n ? 'star-lit' : 'star-dim'}>★</span>
                      ))}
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

          <div class="decorate-hud">
            <div class="decorate-target-pill">
              <Show when={!level().isBoss} fallback={<span style={{ 'font-size': '1.8rem' }}>⚔️</span>}>
                <FishArt id={level().targetFish} size={46} />
              </Show>
              <div class="decorate-target-text">
                {level().isBoss
                  ? `${level().title} — Defend your stringer!`
                  : selectedBait() === null
                    ? `Pick bait for ${FISH_LABELS[level().targetFish]}!`
                    : hookedFish()
                      ? 'Pull UP to reel it in!'
                      : `Move hook to catch ${FISH_LABELS[level().targetFish]}!`}
              </div>
            </div>
            <div class="decorate-progress-pill">
              {level().isBoss
                ? `${bossTimeLeft()}s`
                : `${caughtCount()}/${level().targetCount}`}
            </div>
          </div>

          <Show when={!level().isBoss}>
            <div
              ref={waterEl}
              class="fishing-water-stage"
              onPointerDown={(e) => moveHookToClient(e.clientX, e.clientY)}
              onPointerMove={(e) => {
                if (e.buttons === 0 && e.pointerType !== 'touch') return;
                moveHookToClient(e.clientX, e.clientY);
              }}
            >
              <Show when={feedback()}>
                <div class="pie-feedback-pill">{feedback()}</div>
              </Show>

              {/* Stringer hanging on the left showing caught fish */}
              <div class="fishing-stringer-col">
                <div class="fishing-stringer-rope" />
                <For each={Array.from({ length: caughtCount() }, (_, i) => i)}>
                  {(idx) => (
                    <div class="fishing-stringer-fish" style={{ top: `${26 + idx * 13}%` }}>
                      <FishArt id={level().targetFish} size={56} />
                    </div>
                  )}
                </For>
              </div>

              {/* Swimming fish */}
              <For each={fishList()}>
                {(f) => (
                  <div
                    class="fishing-swim-fish"
                    style={{ left: `${f.x}%`, top: `${f.y}%` }}
                  >
                    <FishArt id={f.kind} size={f.isTarget ? 78 : 62} flip={f.vx < 0} />
                  </div>
                )}
              </For>

              {/* Fishing line + baited hook */}
              <Show when={selectedBait() !== null}>
                <svg class="fishing-line-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <line
                    x1="50"
                    y1="4"
                    x2={hookPos().x}
                    y2={hookPos().y}
                    stroke="#f8fafc"
                    stroke-width="0.6"
                    opacity="0.85"
                  />
                </svg>
                <div class="fishing-hook-node" style={{ left: `${hookPos().x}%`, top: `${hookPos().y}%` }}>
                  <div class="fishing-hook-j">🪝</div>
                  <Show when={!hookedFish() && selectedBait()}>
                    {(b) => <BaitArt id={b()} size={36} />}
                  </Show>
                  <Show when={hookedFish()}>
                    {(hf) => <FishArt id={hf()} size={72} />}
                  </Show>
                </div>
              </Show>
            </div>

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
                    : 'Great Catch!'
                }
                subtitle={
                  level().isBoss
                    ? res().stars === 0
                      ? 'Predators ate all your fish!'
                      : `${escapedStringer().length} / 6 fish eaten!`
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
