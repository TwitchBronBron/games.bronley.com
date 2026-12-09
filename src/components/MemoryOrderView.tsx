import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import {
  backToOrderLevels,
  completeOrderLevel,
  devMode,
  orderLevelResult,
  orderPlayKey,
  orderProgress,
  orderScreen,
  selectedOrderLevelId,
  startOrderLevel,
} from '../gameBridge';
import { getOrderLevel, ORDER_ITEMS, ORDER_LEVELS } from '../orderLevels';
import { OrderItemArt } from './OrderItemArt';

function shuffleIds(ids: string[]): string[] {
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

export function MemoryOrderView() {
  const [phase, setPhase] = createSignal<'memorize' | 'pick' | 'peeking'>('memorize');
  const [pickedCount, setPickedCount] = createSignal(0);
  const [misses, setMisses] = createSignal(0);
  const [pile, setPile] = createSignal<string[]>([]);
  const [wrongId, setWrongId] = createSignal<string | null>(null);
  const [justFoundIdx, setJustFoundIdx] = createSignal<number | null>(null);
  const [progressPct, setProgressPct] = createSignal(100);

  let timerHandle: number | undefined;
  let rafHandle: number | undefined;
  let peekHandle: number | undefined;
  let wrongHandle: number | undefined;

  const clearTimers = () => {
    if (timerHandle !== undefined) window.clearTimeout(timerHandle);
    if (rafHandle !== undefined) cancelAnimationFrame(rafHandle);
    if (peekHandle !== undefined) window.clearTimeout(peekHandle);
    if (wrongHandle !== undefined) window.clearTimeout(wrongHandle);
    timerHandle = undefined;
    rafHandle = undefined;
    peekHandle = undefined;
    wrongHandle = undefined;
  };

  onCleanup(clearTimers);

  const currentLevel = () => getOrderLevel(selectedOrderLevelId());

  const startMemorizePhase = () => {
    clearTimers();
    const lvl = currentLevel();
    setPhase('memorize');
    setPickedCount(0);
    setMisses(0);
    setWrongId(null);
    setJustFoundIdx(null);
    setPile(shuffleIds([...lvl.sequence, ...lvl.decoys]));
    setProgressPct(100);

    const start = performance.now();
    const duration = lvl.memorizeMs;
    const tick = () => {
      if (phase() !== 'memorize') return;
      const elapsed = performance.now() - start;
      const pct = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgressPct(pct);
      if (elapsed < duration) {
        rafHandle = requestAnimationFrame(tick);
      }
    };
    rafHandle = requestAnimationFrame(tick);

    timerHandle = window.setTimeout(() => {
      setPhase('pick');
    }, duration);
  };

  createEffect(() => {
    if (orderScreen() === 'play') {
      // Re-run whenever level ID or playKey changes
      selectedOrderLevelId();
      orderPlayKey();
      startMemorizePhase();
    } else {
      clearTimers();
    }
  });

  const handleReadyNow = () => {
    clearTimers();
    setPhase('pick');
  };

  const handlePeek = () => {
    if (phase() !== 'pick') return;
    setMisses((m) => m + 1);
    setPhase('peeking');
    if (peekHandle !== undefined) window.clearTimeout(peekHandle);
    peekHandle = window.setTimeout(() => {
      setPhase('pick');
    }, 1500);
  };

  const handlePickItem = (itemId: string) => {
    if (phase() !== 'pick') return;
    const lvl = currentLevel();
    const idx = pickedCount();
    if (idx >= lvl.sequence.length) return;

    if (lvl.sequence[idx] === itemId) {
      const nextCount = idx + 1;
      setPickedCount(nextCount);
      setJustFoundIdx(idx);
      if (nextCount >= lvl.sequence.length) {
        window.setTimeout(() => {
          completeOrderLevel(misses());
        }, 380);
      }
    } else {
      setMisses((m) => m + 1);
      setWrongId(itemId);
      if (wrongHandle !== undefined) window.clearTimeout(wrongHandle);
      wrongHandle = window.setTimeout(() => setWrongId(null), 420);
    }
  };

  return (
    <>
      <Show when={orderScreen() === 'levels'}>
        <div class="order-levels-screen">
          <div class="levels-header">
            <h1 class="levels-title">Memory Order</h1>
            <p class="levels-subtitle">Watch the items, then tap them in the same order!</p>
          </div>
          <div class="order-level-grid">
            <For each={ORDER_LEVELS}>
              {(lvl) => {
                const prog = () => orderProgress()[lvl.id];
                const prevEarned = () => lvl.id === 1 || (orderProgress()[lvl.id - 1]?.stars ?? 0) > 0;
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
                    onClick={() => startOrderLevel(lvl.id)}
                  >
                    <div class="order-level-card__top">
                      <span class="order-level-card__num">{lvl.levelNumber}</span>
                      <span class="order-level-card__cat">{lvl.categoryLabel}</span>
                    </div>
                    <div class="order-level-card__preview">
                      <OrderItemArt itemId={lvl.sequence[0]} size={46} />
                      <OrderItemArt itemId={lvl.sequence[1]} size={46} />
                    </div>
                    <div class="order-level-card__title">{lvl.title}</div>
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
          <div class="carousel-swipe-hint" aria-hidden="true">Swipe for more →</div>
        </div>
      </Show>

      <Show when={orderScreen() === 'play'}>
        {(() => {
          const lvl = currentLevel;
          return (
            <div
              class="order-play-screen"
              style={{
                background: `linear-gradient(160deg, ${lvl().bgGradient[0]}, ${lvl().bgGradient[1]})`,
              }}
            >
              <header class="order-play-header">
                <div class="order-play-badge">
                  Level {lvl().levelNumber}: {lvl().title}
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

              <div class="order-prompt-banner">
                <Show
                  when={phase() === 'memorize'}
                  fallback={
                    <Show
                      when={phase() === 'peeking'}
                      fallback={
                        <span>
                          Tap #{pickedCount() + 1} of {lvl().sequence.length} in order!
                        </span>
                      }
                    >
                      <span>👀 Quick Peek!</span>
                    </Show>
                  }
                >
                  <span>👀 Remember this order!</span>
                </Show>
              </div>

              <Show when={phase() === 'memorize'}>
                <div class="order-countdown-bar">
                  <div
                    class="order-countdown-bar__fill"
                    style={{ width: `${progressPct()}%` }}
                  />
                </div>
              </Show>

              <section class="order-sequence-row" aria-label="Target Order">
                <For each={lvl().sequence}>
                  {(itemId, idx) => {
                    const isFound = () => idx() < pickedCount();
                    const isRevealed = () =>
                      phase() === 'memorize' || phase() === 'peeking' || isFound();
                    const isCurrentSlot = () =>
                      phase() === 'pick' && idx() === pickedCount();

                    return (
                      <div
                        class={`order-slot-card ${isRevealed() ? 'is-revealed' : 'is-hidden'} ${
                          isFound() ? 'is-found' : ''
                        } ${isCurrentSlot() ? 'is-next' : ''} ${
                          justFoundIdx() === idx() ? 'just-found' : ''
                        }`}
                      >
                        <span class="order-slot-num">{idx() + 1}</span>
                        <Show
                          when={isRevealed()}
                          fallback={<span class="order-slot-qmark">?</span>}
                        >
                          <OrderItemArt itemId={itemId} size={60} />
                          <span class="order-slot-label">
                            {ORDER_ITEMS[itemId]?.label ?? itemId}
                          </span>
                        </Show>
                      </div>
                    );
                  }}
                </For>
              </section>

              <Show
                when={phase() === 'memorize'}
                fallback={
                  <section class="order-pile-tray" aria-label="Item Pile">
                    <div class="order-pile-header">
                      <span>Pick from the pile:</span>
                      <button
                        type="button"
                        class="order-peek-btn"
                        disabled={phase() !== 'pick'}
                        onClick={handlePeek}
                      >
                        👀 Peek
                      </button>
                    </div>
                    <div class="order-pile-grid">
                      <For each={pile()}>
                        {(itemId) => {
                          const alreadyPicked = () =>
                            lvl().sequence.slice(0, pickedCount()).includes(itemId);
                          const isWrong = () => wrongId() === itemId;
                          return (
                            <button
                              type="button"
                              class={`order-pile-btn ${alreadyPicked() ? 'is-picked' : ''} ${
                                isWrong() ? 'is-wrong' : ''
                              }`}
                              disabled={alreadyPicked() || phase() !== 'pick'}
                              onClick={() => handlePickItem(itemId)}
                            >
                              <OrderItemArt itemId={itemId} size={66} />
                              <span class="order-pile-label">
                                {ORDER_ITEMS[itemId]?.label ?? itemId}
                              </span>
                            </button>
                          );
                        }}
                      </For>
                    </div>
                  </section>
                }
              >
                <div class="order-ready-wrap">
                  <button type="button" class="order-ready-btn" onClick={handleReadyNow}>
                    I'm Ready! ▶
                  </button>
                </div>
              </Show>
            </div>
          );
        })()}
      </Show>

      <Show when={orderLevelResult()}>
        {(res) => (
          <div class="victory-overlay" role="dialog" aria-modal="true" aria-label="Level Complete">
            <div class="victory-card">
              <button
                type="button"
                class="victory-home-btn"
                aria-label="Back"
                onClick={() => backToOrderLevels()}
              >
                <span aria-hidden="true">←</span>
              </button>
              <div class="result-stars" aria-label={`${res().stars} out of 3 stars`}>
                {[1, 2, 3].map((n) => (
                  <StarIcon earned={res().stars >= n} size={46} />
                ))}
              </div>
              <h2 class="victory-title">
                Level {getOrderLevel(res().levelId).levelNumber} Clear!
              </h2>
              <p class="order-result-misses">
                {res().misses === 0
                  ? 'Perfect Memory! 0 Misses'
                  : `${res().misses} ${res().misses === 1 ? 'Miss' : 'Misses'}`}
              </p>
              <div class="victory-actions">
                <Show when={res().hasNext}>
                  <button
                    type="button"
                    class="play-again-btn"
                    onClick={() => startOrderLevel(res().levelId + 1)}
                  >
                    <span aria-hidden="true">▶</span> Next Level
                  </button>
                </Show>
                <button
                  type="button"
                  class={res().hasNext ? 'replay-secondary-btn' : 'play-again-btn'}
                  onClick={() => startOrderLevel(res().levelId)}
                >
                  <span aria-hidden="true">🔁</span> Play Again
                </button>
              </div>
            </div>
          </div>
        )}
      </Show>
    </>
  );
}
