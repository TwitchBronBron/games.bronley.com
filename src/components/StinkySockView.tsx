import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import {
  backToSockLevels,
  completeSockLevel,
  devMode,
  selectedSockLevelId,
  sockLevelResult,
  sockPlayKey,
  sockProgress,
  sockScreen,
  startSockLevel,
} from '../gameBridge';
import { getSockLevel, SOCK_ITEMS, SOCK_LEVELS } from '../sockLevels';
import { SockItemArt, StinkySockArt, WashingMachineArt } from './SockArt';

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

export function StinkySockView() {
  const [stuffedCount, setStuffedCount] = createSignal(0);
  const [misses, setMisses] = createSignal(0);
  const [trayItems, setTrayItems] = createSignal<string[]>([]);
  const [sockOpen, setSockOpen] = createSignal(false);
  const [sockState, setSockState] = createSignal<'idle' | 'stink' | 'fresh'>('idle');
  const [washPhase, setWashPhase] = createSignal<'none' | 'ready' | 'spinning'>('none');
  const [washerOpen, setWasherOpen] = createSignal(false);
  const [draggingSock, setDraggingSock] = createSignal<{
    x: number;
    y: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const [feedbackText, setFeedbackText] = createSignal<string | null>(null);
  const [feedbackKind, setFeedbackKind] = createSignal<'good' | 'bad'>('good');
  const [dragging, setDragging] = createSignal<{
    itemId: string;
    x: number;
    y: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const [flyingItem, setFlyingItem] = createSignal<{
    itemId: string;
    x: number;
    y: number;
    toX: number;
    toY: number;
    kind: 'eat' | 'return';
    active: boolean;
  } | null>(null);

  let sockRef: HTMLDivElement | undefined;
  let washerRef: HTMLDivElement | undefined;
  let stateTimer: number | undefined;
  let feedbackTimer: number | undefined;
  let winTimer: number | undefined;
  let flyTimer: number | undefined;

  const clearTimers = () => {
    if (stateTimer !== undefined) window.clearTimeout(stateTimer);
    if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
    if (winTimer !== undefined) window.clearTimeout(winTimer);
    if (flyTimer !== undefined) window.clearTimeout(flyTimer);
    stateTimer = undefined;
    feedbackTimer = undefined;
    winTimer = undefined;
    flyTimer = undefined;
  };

  onCleanup(clearTimers);

  const currentLevel = () => getSockLevel(selectedSockLevelId());

  const initRound = () => {
    clearTimers();
    const lvl = currentLevel();
    setStuffedCount(0);
    setMisses(0);
    setSockOpen(false);
    setSockState('idle');
    setWashPhase('none');
    setWasherOpen(false);
    setDraggingSock(null);
    setFeedbackText(null);
    setDragging(null);
    setFlyingItem(null);
    const unique = Array.from(new Set([...lvl.targets, ...lvl.decoys]));
    setTrayItems(shuffleIds(unique));
  };

  createEffect(() => {
    if (sockScreen() === 'play') {
      selectedSockLevelId();
      sockPlayKey();
      initRound();
    } else {
      clearTimers();
    }
  });

  const isNearSock = (clientX: number, clientY: number) => {
    if (!sockRef) return false;
    const r = sockRef.getBoundingClientRect();
    const itemX = clientX;
    const itemY = clientY - 54;
    const padX = 32;
    return (
      itemX >= r.left - padX &&
      itemX <= r.right + padX &&
      itemY >= r.top - 30 &&
      itemY <= r.top + r.height * 0.72
    );
  };

  const launchFly = (
    itemId: string,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    kind: 'eat' | 'return'
  ) => {
    if (flyTimer !== undefined) window.clearTimeout(flyTimer);
    setFlyingItem({ itemId, x: fromX, y: fromY, toX, toY, kind, active: false });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlyingItem((f) => (f ? { ...f, active: true } : null));
      });
    });
    flyTimer = window.setTimeout(() => {
      setFlyingItem(null);
    }, 250);
  };

  const stuffAttempt = (itemId: string) => {
    const lvl = currentLevel();
    const idx = stuffedCount();
    if (idx >= lvl.targets.length) return;
    const wanted = lvl.targets[idx];

    if (itemId === wanted) {
      const next = idx + 1;
      setStuffedCount(next);
      setSockState('stink');
      setFeedbackKind('good');
      setFeedbackText(lvl.stinkWord);

      if (stateTimer !== undefined) window.clearTimeout(stateTimer);
      stateTimer = window.setTimeout(() => setSockState('idle'), 650);

      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 900);

      if (next >= lvl.targets.length) {
        if (lvl.washAfter) {
          winTimer = window.setTimeout(() => {
            setWashPhase('ready');
          }, 550);
        } else {
          winTimer = window.setTimeout(() => {
            completeSockLevel(misses());
          }, 850);
        }
      }
    } else {
      setMisses((m) => m + 1);
      setSockState('fresh');
      setFeedbackKind('bad');
      const isClean = SOCK_ITEMS[itemId]?.stinky === false;
      setFeedbackText(isClean ? 'Too Fresh! 🧼' : 'Not that stinky item!');

      if (stateTimer !== undefined) window.clearTimeout(stateTimer);
      stateTimer = window.setTimeout(() => setSockState('idle'), 600);

      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 900);
    }
  };

  const handlePointerDown = (itemId: string, e: PointerEvent) => {
    if (stuffedCount() >= currentLevel().targets.length) return;
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setFlyingItem(null);
    setDragging({
      itemId,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      moved: false,
    });
  };

  const isNearWasher = (clientX: number, clientY: number) => {
    if (!washerRef) return false;
    const r = washerRef.getBoundingClientRect();
    const sockX = clientX;
    const sockY = clientY - 40;
    return (
      sockX >= r.left - 24 &&
      sockX <= r.right + 24 &&
      sockY >= r.top - 24 &&
      sockY <= r.bottom + 24
    );
  };

  const handleSockPointerDown = (e: PointerEvent) => {
    if (washPhase() !== 'ready') return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setDraggingSock({
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    });
  };

  const handlePointerMove = (e: PointerEvent) => {
    const ds = draggingSock();
    if (ds) {
      const dist = Math.hypot(e.clientX - ds.startX, e.clientY - ds.startY);
      const moved = ds.moved || dist > 8;
      setDraggingSock({ ...ds, x: e.clientX, y: e.clientY, moved });
      setWasherOpen(moved && isNearWasher(e.clientX, e.clientY));
      return;
    }

    const d = dragging();
    if (!d) return;
    const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    const moved = d.moved || dist > 10;
    setDragging({ ...d, x: e.clientX, y: e.clientY, moved });
    setSockOpen(moved && isNearSock(e.clientX, e.clientY));
  };

  const handlePointerUp = (e: PointerEvent) => {
    const ds = draggingSock();
    if (ds) {
      setDraggingSock(null);
      setWasherOpen(false);
      if (ds.moved && isNearWasher(e.clientX, e.clientY)) {
        setWashPhase('spinning');
        setFeedbackKind('good');
        setFeedbackText('WASHING! 🫧✨');
        winTimer = window.setTimeout(() => {
          completeSockLevel(misses());
        }, 1050);
      }
      return;
    }

    const d = dragging();
    if (!d) return;
    setDragging(null);
    setSockOpen(false);

    if (d.moved && isNearSock(e.clientX, e.clientY)) {
      const wanted = currentLevel().targets[stuffedCount()];
      if (d.itemId === wanted && sockRef) {
        const sr = sockRef.getBoundingClientRect();
        launchFly(
          d.itemId,
          e.clientX,
          e.clientY - 54,
          sr.left + sr.width * 0.45,
          sr.top + sr.height * 0.18,
          'eat'
        );
      } else {
        launchFly(d.itemId, e.clientX, e.clientY - 54, d.originX, d.originY, 'return');
      }
      stuffAttempt(d.itemId);
    } else if (d.moved) {
      launchFly(d.itemId, e.clientX, e.clientY - 54, d.originX, d.originY, 'return');
    }
  };

  return (
    <>
      <Show when={sockScreen() === 'levels'}>
        <div class="sock-levels-screen">
          <div class="levels-header">
            <h1 class="levels-title">Stinky Sock</h1>
            <p class="levels-subtitle">Stuff stinky food into the sock — avoid fresh stuff!</p>
          </div>
          <div class="order-level-grid">
            <For each={SOCK_LEVELS}>
              {(lvl) => {
                const prog = () => sockProgress()[lvl.id];
                const prevEarned = () => lvl.id === 1 || (sockProgress()[lvl.id - 1]?.stars ?? 0) > 0;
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
                    onClick={() => startSockLevel(lvl.id)}
                  >
                    <div class="order-level-card__top">
                      <span class="order-level-card__num">{lvl.levelNumber}</span>
                      <span class="order-level-card__cat">{lvl.themeLabel}</span>
                    </div>
                    <div class="order-level-card__preview">
                      <StinkySockArt stinkLevel={0.7} size={46} />
                      <SockItemArt itemId={lvl.targets[0]} size={38} />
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
        </div>
      </Show>

      <Show when={sockScreen() === 'play'}>
        {(() => {
          const lvl = currentLevel;
          const wantedItem = () =>
            lvl().targets[Math.min(stuffedCount(), lvl().targets.length - 1)];
          const stinkRatio = () => stuffedCount() / Math.max(1, lvl().targets.length);
          const stinkPct = () => Math.round(stinkRatio() * 100);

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
              <header class="order-play-header">
                <div class="order-play-badge">
                  {lvl().levelNumber}. {lvl().title}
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
                  Stink: {stuffedCount()} / {lvl().targets.length}
                </span>
                <div class="feed-belly-bar">
                  <div class="feed-belly-bar__fill" style={{ width: `${stinkPct()}%` }} />
                </div>
              </div>

              <div class="feed-stage">
                <Show
                  when={washPhase() === 'none'}
                  fallback={
                    <div class="feed-thought-bubble" aria-live="polite">
                      <span class="feed-thought-name">
                        {washPhase() === 'spinning'
                          ? '🫧 Spinning clean!'
                          : '🚨 Too Stinky! Throw sock in the washer!'}
                      </span>
                    </div>
                  }
                >
                  <div class="feed-thought-bubble" aria-live="polite">
                    <span class="feed-thought-title">Stuff in:</span>
                    <SockItemArt itemId={wantedItem()} size={52} />
                    <span class="feed-thought-name">
                      {SOCK_ITEMS[wantedItem()]?.label ?? wantedItem()}
                    </span>
                  </div>
                </Show>

                <Show when={washPhase() !== 'spinning'}>
                  <div
                    ref={sockRef}
                    class={`sock-stage-wrap state-${sockState()} ${
                      washPhase() === 'ready' ? 'is-washable' : ''
                    } ${draggingSock()?.moved ? 'is-dragging' : ''}`}
                    onPointerDown={handleSockPointerDown}
                  >
                    <Show when={feedbackText()}>
                      <div class={`feed-reaction-pill is-${feedbackKind()}`}>
                        {feedbackText()}
                      </div>
                    </Show>
                    <Show when={sockState() === 'stink'}>
                      <div class="feed-chomp-burst" aria-hidden="true">
                        <span class="feed-crumb c1">💨</span>
                        <span class="feed-crumb c2">🤢</span>
                        <span class="feed-crumb c3">💨</span>
                      </div>
                    </Show>
                    <StinkySockArt stinkLevel={stinkRatio()} open={sockOpen()} size={184} />
                  </div>
                </Show>
              </div>

              <Show
                when={washPhase() === 'none'}
                fallback={
                  <section class="sock-washer-tray" aria-label="Washing Machine">
                    <div
                      ref={washerRef}
                      class={`sock-washer-wrap ${washerOpen() ? 'is-open' : ''} ${
                        washPhase() === 'spinning' ? 'is-spinning' : ''
                      }`}
                    >
                      <WashingMachineArt
                        open={washerOpen()}
                        spinning={washPhase() === 'spinning'}
                        size={156}
                      />
                    </div>
                  </section>
                }
              >
                <section class="feed-tray feed-tray--basket" aria-label="Laundry Basket">
                  <div class="feed-tray-hint">
                    Drag {SOCK_ITEMS[wantedItem()]?.label ?? wantedItem()} into the sock!
                  </div>
                  <div class="feed-tray-grid">
                    <For each={trayItems()}>
                      {(itemId) => {
                        const isBeingDragged = () =>
                          dragging()?.moved && dragging()?.itemId === itemId;
                        return (
                          <button
                            type="button"
                            class={`feed-food-btn ${isBeingDragged() ? 'is-dragging' : ''}`}
                            aria-label={SOCK_ITEMS[itemId]?.label ?? itemId}
                            onPointerDown={(e) => handlePointerDown(itemId, e)}
                          >
                            <SockItemArt itemId={itemId} size={82} />
                          </button>
                        );
                      }}
                    </For>
                  </div>
                </section>
              </Show>

              <Show when={draggingSock()?.moved ? draggingSock() : null}>
                {(ds) => (
                  <div
                    class="feed-drag-ghost"
                    style={{
                      left: `${ds().x}px`,
                      top: `${ds().y - 40}px`,
                    }}
                  >
                    <StinkySockArt stinkLevel={1} size={135} />
                  </div>
                )}
              </Show>

              <Show when={dragging()?.moved ? dragging() : null}>
                {(d) => (
                  <div
                    class="feed-drag-ghost"
                    style={{
                      left: `${d().x}px`,
                      top: `${d().y - 54}px`,
                    }}
                  >
                    <SockItemArt itemId={d().itemId} size={116} />
                  </div>
                )}
              </Show>

              <Show when={flyingItem()}>
                {(f) => (
                  <div
                    class={`feed-fly-ghost is-${f().kind} ${f().active ? 'is-active' : ''}`}
                    style={{
                      left: `${f().active ? f().toX : f().x}px`,
                      top: `${f().active ? f().toY : f().y}px`,
                    }}
                  >
                    <SockItemArt itemId={f().itemId} size={116} />
                  </div>
                )}
              </Show>
            </div>
          );
        })()}
      </Show>

      <Show when={sockLevelResult()}>
        {(res) => (
          <div class="victory-overlay" role="dialog" aria-modal="true" aria-label="Level Complete">
            <div class="victory-card">
              <button
                type="button"
                class="victory-home-btn"
                aria-label="Back"
                onClick={() => backToSockLevels()}
              >
                <span aria-hidden="true">←</span>
              </button>
              <div class="result-stars" aria-label={`${res().stars} out of 3 stars`}>
                {[1, 2, 3].map((n) => (
                  <StarIcon earned={res().stars >= n} size={46} />
                ))}
              </div>
              <h2 class="victory-title">
                {getSockLevel(res().levelId).title} Complete!
              </h2>
              <p class="order-result-misses">
                {res().misses === 0
                  ? 'Maximum Stink! 0 Misses'
                  : `${res().misses} ${res().misses === 1 ? 'Miss' : 'Misses'}`}
              </p>
              <div class="victory-actions">
                <Show when={res().hasNext}>
                  <button
                    type="button"
                    class="play-again-btn"
                    onClick={() => startSockLevel(res().levelId + 1)}
                  >
                    <span aria-hidden="true">▶</span> Next Sock
                  </button>
                </Show>
                <button
                  type="button"
                  class={res().hasNext ? 'replay-secondary-btn' : 'play-again-btn'}
                  onClick={() => startSockLevel(res().levelId)}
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
