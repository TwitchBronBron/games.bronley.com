import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import {
  backToFeedLevels,
  completeFeedGoatLevel,
  completeFeedLevel,
  devMode,
  feedLevelResult,
  feedPlayKey,
  feedProgress,
  feedScreen,
  selectedFeedLevelId,
  startFeedLevel,
} from '../gameBridge';
import { calculateGoatStars, FEED_FOODS, FEED_LEVELS, getFeedLevel } from '../feedLevels';
import { playCrunchSound, playYuckSound } from '../util';
import { AnimalArt, type AnimalMood, FeedFoodArt, HabitatBackdrop } from './FeedArt';
import { LevelCompleteModal } from './LevelCompleteModal';

function shuffleFoods(ids: string[]): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function StarIcon(props: { earned: boolean; size?: number }) {
  const s = () => props.size ?? 24;
  return (
    <svg width={s()} height={s()} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.4l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 16.96l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.4z"
        fill={props.earned ? '#FFD43B' : 'rgba(255,255,255,0.28)'}
        stroke={props.earned ? '#D97706' : 'rgba(255,255,255,0.45)'}
        stroke-width="1.6"
        stroke-linejoin="round"
      />
    </svg>
  );
}

export function FeedAnimalsView() {
  const [bitesFed, setBitesFed] = createSignal(0);
  const [barFed, setBarFed] = createSignal(0);
  const [misses, setMisses] = createSignal(0);
  const [goatTimeLeft, setGoatTimeLeft] = createSignal(30.0);
  const [goatEnded, setGoatEnded] = createSignal(false);
  const [goatReadyOpen, setGoatReadyOpen] = createSignal(false);
  const [trayItems, setTrayItems] = createSignal<string[]>([]);
  const [mood, setMood] = createSignal<AnimalMood>('idle');
  const [feedbackText, setFeedbackText] = createSignal<string | null>(null);
  const [feedbackKind, setFeedbackKind] = createSignal<'good' | 'bad'>('good');
  interface DragState {
    pointerId: number;
    foodId: string;
    x: number;
    y: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    vx: number;
    vy: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }

  interface FlyState {
    id: number;
    foodId: string;
    x: number;
    y: number;
    toX: number;
    toY: number;
    kind: 'eat' | 'return';
    active: boolean;
  }

  const [activeDrags, setActiveDrags] = createSignal<DragState[]>([]);
  const [flyingFoods, setFlyingFoods] = createSignal<FlyState[]>([]);
  const [respawningFoods, setRespawningFoods] = createSignal<Record<string, boolean>>({});
  const [fedFoodHistory, setFedFoodHistory] = createSignal<string[]>([]);
  let nextFlyId = 1;

  let animalRef: HTMLDivElement | undefined;
  let moodTimer: number | undefined;
  let happyTimer: number | undefined;
  let feedbackTimer: number | undefined;
  let winTimer: number | undefined;
  let flyTimer: number | undefined;
  let goatRaf: number | undefined;
  let goatCooldownUntil = 0;

  const clearTimers = () => {
    if (moodTimer !== undefined) window.clearTimeout(moodTimer);
    if (happyTimer !== undefined) window.clearTimeout(happyTimer);
    if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
    if (winTimer !== undefined) window.clearTimeout(winTimer);
    if (flyTimer !== undefined) window.clearTimeout(flyTimer);
    if (goatRaf !== undefined) cancelAnimationFrame(goatRaf);
    moodTimer = undefined;
    happyTimer = undefined;
    feedbackTimer = undefined;
    winTimer = undefined;
    flyTimer = undefined;
    goatRaf = undefined;
  };

  onCleanup(clearTimers);

  const currentLevel = () => getFeedLevel(selectedFeedLevelId());

  const startGoatTimer = () => {
    const lvl = currentLevel();
    setGoatReadyOpen(false);
    const totalMs = (lvl.goatSeconds ?? 30) * 1000;
    setGoatTimeLeft(lvl.goatSeconds ?? 30);
    const startPerf = performance.now();
    const tick = (now: number) => {
      if (feedScreen() !== 'play' || !currentLevel().isGoat) return;
      const elapsed = now - startPerf;
      const rem = Math.max(0, (totalMs - elapsed) / 1000);
      setGoatTimeLeft(Number(rem.toFixed(1)));
      if (elapsed >= totalMs) {
        setGoatEnded(true);
        setActiveDrags([]);
        setFeedbackKind('good');
        setFeedbackText("TIME'S UP! 🐐");
        winTimer = window.setTimeout(() => {
          completeFeedGoatLevel(bitesFed());
        }, 480);
        return;
      }
      goatRaf = requestAnimationFrame(tick);
    };
    goatRaf = requestAnimationFrame(tick);
  };

  const initRound = () => {
    clearTimers();
    const lvl = currentLevel();
    setBitesFed(0);
    setBarFed(0);
    setMisses(0);
    setGoatEnded(false);
    setMood('idle');
    setFeedbackText(null);
    setActiveDrags([]);
    setFlyingFoods([]);
    setRespawningFoods({});
    setFedFoodHistory([]);
    goatCooldownUntil = 0;
    const uniqueFoods = Array.from(new Set([...lvl.cravings, ...lvl.decoys]));
    setTrayItems(shuffleFoods(uniqueFoods));

    if (lvl.isGoat) {
      setGoatTimeLeft(lvl.goatSeconds ?? 30);
      setGoatReadyOpen(true);
    } else {
      setGoatReadyOpen(false);
    }
  };



  createEffect(() => {
    if (feedScreen() === 'play') {
      selectedFeedLevelId();
      feedPlayKey();
      initRound();
    } else {
      clearTimers();
    }
  });

  const isNearAnimal = (clientX: number, clientY: number) => {
    if (!animalRef) return false;
    const r = animalRef.getBoundingClientRect();
    // Account for the upward finger offset (-54px) and target the head/mouth region
    const foodX = clientX;
    const foodY = clientY - 54;
    const padX = 28;
    const mouthTop = r.top - 24;
    const mouthBottom = r.top + r.height * 0.72;
    return (
      foodX >= r.left - padX &&
      foodX <= r.right + padX &&
      foodY >= mouthTop &&
      foodY <= mouthBottom
    );
  };

  const feedAttempt = (foodId: string) => {
    const lvl = currentLevel();
    setFedFoodHistory((prev) => [...prev, foodId]);
    if (lvl.isGoat) {
      if (goatEnded()) return;
      const next = bitesFed() + 1;
      setBitesFed(next);
      setMood('eating');
      setFeedbackKind('good');
      setFeedbackText(lvl.chompWord);
      playCrunchSound();

      if (moodTimer !== undefined) window.clearTimeout(moodTimer);
      if (happyTimer !== undefined) window.clearTimeout(happyTimer);
      moodTimer = window.setTimeout(() => {
        setMood('happy');
        happyTimer = window.setTimeout(() => setMood('idle'), 260);
      }, 360);

      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 650);
      return;
    }

    const idx = bitesFed();
    if (idx >= lvl.cravings.length) return;
    const wanted = lvl.cravings[idx];

    if (foodId === wanted) {
      const next = idx + 1;
      setBitesFed(next);
      setMood('eating');
      setFeedbackKind('good');
      setFeedbackText(next >= lvl.cravings.length ? 'FULL! 🎉' : lvl.chompWord);
      playCrunchSound();

      if (moodTimer !== undefined) window.clearTimeout(moodTimer);
      if (happyTimer !== undefined) window.clearTimeout(happyTimer);
      moodTimer = window.setTimeout(() => {
        setMood('happy');
        if (next < lvl.cravings.length) {
          happyTimer = window.setTimeout(() => setMood('idle'), 340);
        }
      }, 480);

      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 850);

      if (next >= lvl.cravings.length) {
        winTimer = window.setTimeout(() => {
          completeFeedLevel(misses());
        }, 80);
      }
    } else {
      // Allow feeding extra/silly items! The animal still swallows it with a goofy reaction
      setMisses((m) => m + 1);
      setMood('yuck');
      setFeedbackKind('bad');
      const wantedName = FEED_FOODS[wanted]?.label ?? wanted;
      setFeedbackText(`Bleh! Ate it! Still want ${wantedName}!`);
      playYuckSound();

      if (moodTimer !== undefined) window.clearTimeout(moodTimer);
      moodTimer = window.setTimeout(() => setMood('idle'), 680);

      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 950);
    }
  };

  const triggerRespawn = (foodId: string) => {
    setRespawningFoods((prev) => ({ ...prev, [foodId]: true }));
    window.setTimeout(() => {
      setRespawningFoods((prev) => {
        const next = { ...prev };
        delete next[foodId];
        return next;
      });
    }, 240);
  };

  const launchFly = (
    foodId: string,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    kind: 'eat' | 'return',
    durationMs: number,
    onArrive?: () => void,
    arriveAtMs?: number
  ) => {
    const id = nextFlyId++;
    setFlyingFoods((prev) => [...prev, { id, foodId, x: fromX, y: fromY, toX, toY, kind, active: true }]);
    if (onArrive) {
      window.setTimeout(() => onArrive(), arriveAtMs ?? durationMs);
    }
    window.setTimeout(() => {
      setFlyingFoods((prev) => prev.filter((f) => f.id !== id));
      if (kind === 'eat') {
        triggerRespawn(foodId);
      }
    }, durationMs);
  };

  const isFlickTowardAnimal = (d: DragState, clientX: number, clientY: number) => {
    if (!animalRef || d.vy > -0.42) return false;
    const ar = animalRef.getBoundingClientRect();
    const animalCenterY = ar.top + ar.height * 0.42;
    const dy = animalCenterY - (clientY - 54);
    if (dy >= 0) return false;
    const dtToAnimal = dy / d.vy;
    const projX = clientX + d.vx * dtToAnimal;
    return projX >= ar.left - 70 && projX <= ar.right + 70;
  };

  const handlePointerDown = (foodId: string, e: PointerEvent) => {
    const lvl = currentLevel();
    if (lvl.isGoat ? goatEnded() : bitesFed() >= lvl.cravings.length) return;
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    const now = performance.now();
    const newDrag: DragState = {
      pointerId: e.pointerId,
      foodId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: now,
      vx: 0,
      vy: 0,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      moved: false,
    };
    setActiveDrags((prev) => [...prev.filter((d) => d.pointerId !== e.pointerId), newDrag]);
  };

  const handlePointerMove = (e: PointerEvent) => {
    const drags = activeDrags();
    const d = drags.find((item) => item.pointerId === e.pointerId);
    if (!d) return;

    const now = performance.now();
    const dt = Math.max(4, now - d.lastTime);
    const instVx = (e.clientX - d.lastX) / dt;
    const instVy = (e.clientY - d.lastY) / dt;
    const vx = d.vx * 0.45 + instVx * 0.55;
    const vy = d.vy * 0.45 + instVy * 0.55;

    const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    const moved = d.moved || dist > 10;

    const updated = drags.map((item) =>
      item.pointerId === e.pointerId
        ? { ...item, x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, lastTime: now, vx, vy, moved }
        : item
    );
    setActiveDrags(updated);

    const anyNear = updated.some((item) => item.moved && isNearAnimal(item.x, item.y));
    if (anyNear) {
      if (mood() === 'idle') setMood('open');
    } else if (mood() === 'open') {
      setMood('idle');
    }
  };

  const handlePointerUp = (e: PointerEvent) => {
    const drags = activeDrags();
    const d = drags.find((item) => item.pointerId === e.pointerId);
    if (!d) return;

    const remaining = drags.filter((item) => item.pointerId !== e.pointerId);
    setActiveDrags(remaining);
    if (!remaining.some((item) => item.moved && isNearAnimal(item.x, item.y)) && mood() === 'open') {
      setMood('idle');
    }

    if (!d.moved) return;

    const droppedNear = isNearAnimal(e.clientX, e.clientY);
    const flicked = !droppedNear && isFlickTowardAnimal(d, e.clientX, e.clientY);

    if (droppedNear || flicked) {
      const lvl = currentLevel();
      const wanted = lvl.cravings[bitesFed()];
      const isGoatCooling = lvl.isGoat && performance.now() < goatCooldownUntil;
      if (!isGoatCooling && animalRef) {
        if (lvl.isGoat) {
          goatCooldownUntil = performance.now() + 350;
        }
        if (lvl.isGoat || d.foodId === wanted) {
          setBarFed((b) => b + 1);
        }
        const ar = animalRef.getBoundingClientRect();
        setMood('open');
        launchFly(
          d.foodId,
          e.clientX,
          e.clientY - 54,
          ar.left + ar.width / 2,
          ar.top + ar.height * 0.41,
          'eat',
          420,
          () => feedAttempt(d.foodId),
          190
        );
      } else {
        launchFly(d.foodId, e.clientX, e.clientY - 54, d.originX, d.originY, 'return', 320);
      }
    } else {
      launchFly(d.foodId, e.clientX, e.clientY - 54, d.originX, d.originY, 'return', 320);
    }
  };

  return (
    <>
      <Show when={feedScreen() === 'levels'}>
        <div class="feed-levels-screen">
          <div class="levels-header">
            <h1 class="levels-title">Feed the Animals</h1>
            <p class="levels-subtitle">Drag or tap each animal's favorite snack!</p>
          </div>
          <div class="order-level-grid">
            <For each={FEED_LEVELS}>
              {(lvl) => {
                const prog = () => feedProgress()[lvl.id];
                const prevEarned = () => lvl.id === 1 || (feedProgress()[lvl.id - 1]?.stars ?? 0) > 0;
                const unlocked = () => devMode() || prevEarned() || (prog()?.stars ?? 0) > 0;
                const stars = () => prog()?.stars ?? 0;

                return (
                  <button
                    type="button"
                    class={`order-level-card ${unlocked() ? '' : 'is-locked'}`}
                    style={{
                      background: `linear-gradient(145deg, ${lvl.bgGradient[0]}, ${lvl.bgGradient[1]})`,
                    }}
                    disabled={!unlocked()}
                    onClick={() => startFeedLevel(lvl.id)}
                  >
                    <div class="order-level-card__top">
                      <span class="order-level-card__num">{lvl.levelNumber}</span>
                      <span class="order-level-card__cat">{lvl.habitat}</span>
                    </div>
                    <div class="order-level-card__preview">
                      <AnimalArt animalId={lvl.animalId} mood="idle" size={50} />
                      <FeedFoodArt foodId={lvl.cravings[0]} size={38} />
                    </div>
                    <div class="order-level-card__title">{lvl.animalName}</div>
                    <div class="order-level-card__stars">
                      {[1, 2, 3].map((n) => (
                        <StarIcon earned={stars() >= n} size={18} />
                      ))}
                    </div>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      <Show when={feedScreen() === 'play'}>
        {(() => {
          const lvl = currentLevel;
          const wantedFood = () =>
            lvl().cravings[Math.min(bitesFed(), lvl().cravings.length - 1)];
          const bellyPct = () =>
            Math.round((Math.max(bitesFed(), barFed()) / Math.max(1, lvl().cravings.length)) * 100);

          return (
            <div
              class="feed-play-screen"
              style={{
                background: `linear-gradient(160deg, ${lvl().bgGradient[0]}, ${lvl().bgGradient[1]})`,
              }}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <HabitatBackdrop kind={lvl().habitatKind} />
              <header class="order-play-header">
                <div class="order-play-badge">
                  {lvl().levelNumber}. {lvl().animalName} · {lvl().habitat}
                </div>
                <div class="order-play-stats">
                  <div class="order-stars-pill">
                    {[1, 2, 3].map((n) => {
                      const earned = () =>
                        lvl().isGoat
                          ? calculateGoatStars(bitesFed(), lvl().goatStarTargets ?? [8, 15]) >= n
                          : misses() === 0
                            ? true
                            : misses() <= 2
                              ? n <= 2
                              : n <= 1;
                      return <StarIcon earned={earned()} size={20} />;
                    })}
                  </div>
                  <Show when={lvl().isGoat}>
                    <span class="order-play-badge">⏱ {goatTimeLeft()}s</span>
                  </Show>
                  <Show when={!lvl().isGoat && misses() > 0}>
                    <span class="order-misses-pill">✕ {misses()}</span>
                  </Show>
                </div>
              </header>

              <div class="feed-belly-wrap">
                <Show
                  when={lvl().isGoat}
                  fallback={
                    <>
                      <span class="feed-belly-label">
                        Belly: {Math.max(bitesFed(), barFed())} / {lvl().cravings.length}
                      </span>
                      <div class="feed-belly-bar">
                        <div class="feed-belly-bar__fill" style={{ width: `${bellyPct()}%` }} />
                      </div>
                    </>
                  }
                >
                  <span class="feed-belly-label">
                    🍽️ Fed: {bitesFed()} (3⭐ at {lvl().goatStarTargets?.[1] ?? 15})
                  </span>
                  <div class="feed-belly-bar">
                    <div
                      class="feed-belly-bar__fill"
                      style={{
                        width: `${Math.min(100, Math.round((bitesFed() / (lvl().goatStarTargets?.[1] ?? 15)) * 100))}%`,
                      }}
                    />
                  </div>
                </Show>
              </div>

              <div class="feed-stage">
                <Show
                  when={lvl().isGoat}
                  fallback={
                    <div class="feed-thought-bubble" aria-live="polite">
                      <span class="feed-thought-title">I want:</span>
                      <FeedFoodArt foodId={wantedFood()} size={50} />
                      <span class="feed-thought-name">
                        {FEED_FOODS[wantedFood()]?.label ?? wantedFood()}
                      </span>
                    </div>
                  }
                >
                  <div class="feed-thought-bubble" aria-live="polite">
                    <span class="feed-thought-name">🐐 EATS EVERYTHING! Feed fast!</span>
                  </div>
                </Show>

                <div
                  ref={animalRef}
                  class={`feed-animal-wrap mood-${mood()}`}
                >
                  <Show when={feedbackText()}>
                    <div class={`feed-reaction-pill is-${feedbackKind()}`}>
                      {feedbackText()}
                    </div>
                  </Show>
                  <Show when={mood() === 'eating'}>
                    <div class="feed-chomp-burst" aria-hidden="true">
                      <span class="feed-crumb c1">✨</span>
                      <span class="feed-crumb c2">💛</span>
                      <span class="feed-crumb c3">✨</span>
                    </div>
                  </Show>
                  <AnimalArt
                    animalId={lvl().animalId}
                    mood={mood()}
                    size={184}
                    patternFoodIds={fedFoodHistory()}
                  />
                </div>
              </div>

              <section class={`feed-tray feed-tray--${lvl().trayStyle}`} aria-label="Snack Tray">
                <div class="feed-tray-hint">
                  {lvl().isGoat
                    ? `Feed ${lvl().animalName} ANYTHING fast!`
                    : `Drag ${FEED_FOODS[wantedFood()]?.label ?? wantedFood()} to ${lvl().animalName}'s mouth!`}
                </div>
                <div class="feed-tray-grid">
                  <For each={trayItems()}>
                    {(foodId) => {
                      const isAway = () =>
                        activeDrags().some((d) => d.moved && d.foodId === foodId) ||
                        flyingFoods().some((f) => f.foodId === foodId);
                      const isRespawning = () => !!respawningFoods()[foodId];
                      return (
                        <button
                          type="button"
                          class={`feed-food-btn ${isAway() ? 'is-away' : ''} ${isRespawning() ? 'is-respawning' : ''}`}
                          aria-label={FEED_FOODS[foodId]?.label ?? foodId}
                          onPointerDown={(e) => handlePointerDown(foodId, e)}
                        >
                          <FeedFoodArt foodId={foodId} size={86} />
                        </button>
                      );
                    }}
                  </For>
                </div>
              </section>

              <For each={activeDrags().filter((d) => d.moved)}>
                {(d) => (
                  <div
                    class="feed-drag-ghost"
                    style={{
                      left: `${d.x}px`,
                      top: `${d.y - 54}px`,
                    }}
                  >
                    <FeedFoodArt foodId={d.foodId} size={132} />
                  </div>
                )}
              </For>

              <For each={flyingFoods()}>
                {(f) => (
                  <div
                    class={`feed-fly-ghost is-${f.kind}`}
                    style={{
                      '--from-x': `${f.x}px`,
                      '--from-y': `${f.y}px`,
                      '--to-x': `${f.toX}px`,
                      '--to-y': `${f.toY}px`,
                    }}
                  >
                    <FeedFoodArt foodId={f.foodId} size={116} />
                  </div>
                )}
              </For>
            </div>
          );
        })()}
      </Show>

      <Show when={feedScreen() === 'play' && goatReadyOpen()}>
        {(() => {
          const lvl = currentLevel;
          const twoTarget = () => lvl().goatStarTargets?.[0] ?? 8;
          const threeTarget = () => lvl().goatStarTargets?.[1] ?? 15;
          return (
            <div class="victory-overlay" role="dialog" aria-modal="true" aria-label={lvl().animalName}>
              <div class="victory-card">
                <div class="ready-badge">⏱ 30s</div>
                <AnimalArt animalId={lvl().animalId} mood="happy" size={120} />
                <h2 class="victory-title">{lvl().animalName}</h2>
                <p class="order-result-misses">Feed Everything!</p>
                <div class="star-goals-row">
                  <div class="star-goal-pill">
                    <span class="star-goal-pill__stars">
                      <StarIcon earned size={20} />
                      <StarIcon earned size={20} />
                      <StarIcon earned size={20} />
                    </span>
                    <span class="star-goal-pill__time">{threeTarget()}+</span>
                  </div>
                  <div class="star-goal-pill">
                    <span class="star-goal-pill__stars">
                      <StarIcon earned size={20} />
                      <StarIcon earned size={20} />
                      <StarIcon earned={false} size={20} />
                    </span>
                    <span class="star-goal-pill__time">{twoTarget()}+</span>
                  </div>
                </div>
                <div class="victory-actions">
                  <button
                    type="button"
                    class="play-again-btn"
                    onClick={startGoatTimer}
                  >
                    <span aria-hidden="true">▶</span> Start!
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </Show>

      <Show when={feedLevelResult()}>
        {(res) => (
          <LevelCompleteModal
            stars={res().stars}
            title={`${getFeedLevel(res().levelId).animalName} is Full!`}
            subtitle={
              res().fedCount != null
                ? `🍽️ Fed ${res().fedCount} items in 30s!`
                : res().misses === 0
                  ? '✨ Happy Tummy! 0 Misses'
                  : `${res().misses} ${res().misses === 1 ? 'Miss' : 'Misses'}`
            }
            isNewBest={res().isNewBest}
            hasNext={res().hasNext}
            nextLabel="Next Animal"
            replayLabel="Feed Again"
            onBack={() => backToFeedLevels()}
            onNext={() => startFeedLevel(res().levelId + 1)}
            onReplay={() => startFeedLevel(res().levelId)}
          />
        )}
      </Show>
    </>
  );
}
