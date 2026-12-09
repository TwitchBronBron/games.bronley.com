import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import {
  backToFeedLevels,
  completeFeedLevel,
  devMode,
  feedLevelResult,
  feedPlayKey,
  feedProgress,
  feedScreen,
  selectedFeedLevelId,
  startFeedLevel,
} from '../gameBridge';
import { FEED_FOODS, FEED_LEVELS, getFeedLevel } from '../feedLevels';
import { AnimalArt, type AnimalMood, FeedFoodArt, HabitatBackdrop } from './FeedArt';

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
  const [misses, setMisses] = createSignal(0);
  const [trayItems, setTrayItems] = createSignal<string[]>([]);
  const [mood, setMood] = createSignal<AnimalMood>('idle');
  const [feedbackText, setFeedbackText] = createSignal<string | null>(null);
  const [feedbackKind, setFeedbackKind] = createSignal<'good' | 'bad'>('good');
  const [dragging, setDragging] = createSignal<{
    foodId: string;
    x: number;
    y: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const [flyingFood, setFlyingFood] = createSignal<{
    foodId: string;
    x: number;
    y: number;
    toX: number;
    toY: number;
    kind: 'eat' | 'return';
    active: boolean;
  } | null>(null);

  let animalRef: HTMLDivElement | undefined;
  let moodTimer: number | undefined;
  let happyTimer: number | undefined;
  let feedbackTimer: number | undefined;
  let winTimer: number | undefined;
  let flyTimer: number | undefined;

  const clearTimers = () => {
    if (moodTimer !== undefined) window.clearTimeout(moodTimer);
    if (happyTimer !== undefined) window.clearTimeout(happyTimer);
    if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
    if (winTimer !== undefined) window.clearTimeout(winTimer);
    if (flyTimer !== undefined) window.clearTimeout(flyTimer);
    moodTimer = undefined;
    happyTimer = undefined;
    feedbackTimer = undefined;
    winTimer = undefined;
    flyTimer = undefined;
  };

  onCleanup(clearTimers);

  const currentLevel = () => getFeedLevel(selectedFeedLevelId());

  const initRound = () => {
    clearTimers();
    const lvl = currentLevel();
    setBitesFed(0);
    setMisses(0);
    setMood('idle');
    setFeedbackText(null);
    setDragging(null);
    const uniqueFoods = Array.from(new Set([...lvl.cravings, ...lvl.decoys]));
    setTrayItems(shuffleFoods(uniqueFoods));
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
    const idx = bitesFed();
    if (idx >= lvl.cravings.length) return;
    const wanted = lvl.cravings[idx];

    if (foodId === wanted) {
      const next = idx + 1;
      setBitesFed(next);
      setMood('eating');
      setFeedbackKind('good');
      setFeedbackText(lvl.chompWord);

      if (moodTimer !== undefined) window.clearTimeout(moodTimer);
      if (happyTimer !== undefined) window.clearTimeout(happyTimer);
      moodTimer = window.setTimeout(() => {
        setMood('happy');
        if (next < lvl.cravings.length) {
          happyTimer = window.setTimeout(() => setMood('idle'), 380);
        }
      }, 620);

      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 950);

      if (next >= lvl.cravings.length) {
        winTimer = window.setTimeout(() => {
          completeFeedLevel(misses());
        }, 950);
      } else {
        // Reshuffle tray slightly on later levels for fun variety
        const uniqueFoods = Array.from(new Set([...lvl.cravings, ...lvl.decoys]));
        if (lvl.id >= 10) {
          setTrayItems(shuffleFoods(uniqueFoods));
        }
      }
    } else {
      setMisses((m) => m + 1);
      setMood('yuck');
      setFeedbackKind('bad');
      setFeedbackText('Yuck! Not that!');

      if (moodTimer !== undefined) window.clearTimeout(moodTimer);
      moodTimer = window.setTimeout(() => setMood('idle'), 650);

      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 850);
    }
  };

  const handlePointerDown = (foodId: string, e: PointerEvent) => {
    if (bitesFed() >= currentLevel().cravings.length) return;
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setFlyingFood(null);
    setDragging({
      foodId,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      moved: false,
    });
  };

  const handlePointerMove = (e: PointerEvent) => {
    const d = dragging();
    if (!d) return;
    const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    const moved = d.moved || dist > 10;
    setDragging({ ...d, x: e.clientX, y: e.clientY, moved });
    if (isNearAnimal(e.clientX, e.clientY)) {
      if (mood() === 'idle') setMood('open');
    } else if (mood() === 'open') {
      setMood('idle');
    }
  };

  const launchFly = (
    foodId: string,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    kind: 'eat' | 'return'
  ) => {
    if (flyTimer !== undefined) window.clearTimeout(flyTimer);
    setFlyingFood({ foodId, x: fromX, y: fromY, toX, toY, kind, active: false });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlyingFood((f) => (f ? { ...f, active: true } : null));
      });
    });
    flyTimer = window.setTimeout(() => {
      setFlyingFood(null);
    }, 250);
  };

  const handlePointerUp = (e: PointerEvent) => {
    const d = dragging();
    if (!d) return;
    setDragging(null);
    if (mood() === 'open') setMood('idle');

    if (d.moved && isNearAnimal(e.clientX, e.clientY)) {
      const wanted = currentLevel().cravings[bitesFed()];
      if (d.foodId === wanted && animalRef) {
        const ar = animalRef.getBoundingClientRect();
        launchFly(
          d.foodId,
          e.clientX,
          e.clientY - 54,
          ar.left + ar.width / 2,
          ar.top + ar.height * 0.42,
          'eat'
        );
      } else {
        launchFly(d.foodId, e.clientX, e.clientY - 54, d.originX, d.originY, 'return');
      }
      feedAttempt(d.foodId);
    } else if (d.moved) {
      launchFly(d.foodId, e.clientX, e.clientY - 54, d.originX, d.originY, 'return');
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
            Math.round((bitesFed() / Math.max(1, lvl().cravings.length)) * 100);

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
                        misses() === 0 ? true : misses() <= 2 ? n <= 2 : n <= 1;
                      return <StarIcon earned={earned()} size={20} />;
                    })}
                  </div>
                  <Show when={misses() > 0}>
                    <span class="order-misses-pill">✕ {misses()}</span>
                  </Show>
                </div>
              </header>

              <div class="feed-belly-wrap">
                <span class="feed-belly-label">
                  Belly: {bitesFed()} / {lvl().cravings.length}
                </span>
                <div class="feed-belly-bar">
                  <div class="feed-belly-bar__fill" style={{ width: `${bellyPct()}%` }} />
                </div>
              </div>

              <div class="feed-stage">
                <div class="feed-thought-bubble" aria-live="polite">
                  <span class="feed-thought-title">I want:</span>
                  <FeedFoodArt foodId={wantedFood()} size={54} />
                  <span class="feed-thought-name">
                    {FEED_FOODS[wantedFood()]?.label ?? wantedFood()}
                  </span>
                </div>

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
                  <AnimalArt animalId={lvl().animalId} mood={mood()} size={184} />
                </div>
              </div>

              <section class={`feed-tray feed-tray--${lvl().trayStyle}`} aria-label="Snack Tray">
                <div class="feed-tray-hint">
                  Drag {FEED_FOODS[wantedFood()]?.label ?? wantedFood()} to {lvl().animalName}'s mouth!
                </div>
                <div class="feed-tray-grid">
                  <For each={trayItems()}>
                    {(foodId) => {
                      const isBeingDragged = () =>
                        dragging()?.moved && dragging()?.foodId === foodId;
                      return (
                        <button
                          type="button"
                          class={`feed-food-btn ${isBeingDragged() ? 'is-dragging' : ''}`}
                          onPointerDown={(e) => handlePointerDown(foodId, e)}
                        >
                          <FeedFoodArt foodId={foodId} size={58} />
                          <span class="feed-food-label">
                            {FEED_FOODS[foodId]?.label ?? foodId}
                          </span>
                        </button>
                      );
                    }}
                  </For>
                </div>
              </section>

              <Show when={dragging()?.moved ? dragging() : null}>
                {(d) => (
                  <div
                    class="feed-drag-ghost"
                    style={{
                      left: `${d().x}px`,
                      top: `${d().y - 54}px`,
                    }}
                  >
                    <FeedFoodArt foodId={d().foodId} size={116} />
                  </div>
                )}
              </Show>

              <Show when={flyingFood()}>
                {(f) => (
                  <div
                    class={`feed-fly-ghost is-${f().kind} ${f().active ? 'is-active' : ''}`}
                    style={{
                      left: `${f().active ? f().toX : f().x}px`,
                      top: `${f().active ? f().toY : f().y}px`,
                    }}
                  >
                    <FeedFoodArt foodId={f().foodId} size={116} />
                  </div>
                )}
              </Show>
            </div>
          );
        })()}
      </Show>

      <Show when={feedLevelResult()}>
        {(res) => (
          <div class="victory-overlay" role="dialog" aria-modal="true" aria-label="Level Complete">
            <div class="victory-card">
              <button
                type="button"
                class="victory-home-btn"
                aria-label="Back"
                onClick={() => backToFeedLevels()}
              >
                <span aria-hidden="true">←</span>
              </button>
              <div class="result-stars" aria-label={`${res().stars} out of 3 stars`}>
                {[1, 2, 3].map((n) => (
                  <StarIcon earned={res().stars >= n} size={46} />
                ))}
              </div>
              <h2 class="victory-title">
                {getFeedLevel(res().levelId).animalName} is Full!
              </h2>
              <p class="order-result-misses">
                {res().misses === 0
                  ? 'Happy Tummy! 0 Misses'
                  : `${res().misses} ${res().misses === 1 ? 'Miss' : 'Misses'}`}
              </p>
              <div class="victory-actions">
                <Show when={res().hasNext}>
                  <button
                    type="button"
                    class="play-again-btn"
                    onClick={() => startFeedLevel(res().levelId + 1)}
                  >
                    <span aria-hidden="true">▶</span> Next Animal
                  </button>
                </Show>
                <button
                  type="button"
                  class={res().hasNext ? 'replay-secondary-btn' : 'play-again-btn'}
                  onClick={() => startFeedLevel(res().levelId)}
                >
                  <span aria-hidden="true">🔁</span> Feed Again
                </button>
              </div>
            </div>
          </div>
        )}
      </Show>
    </>
  );
}
