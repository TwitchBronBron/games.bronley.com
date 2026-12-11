import { createEffect, createMemo, createSignal, For, onCleanup, Show, type JSX } from 'solid-js';
import {
  DECORATE_LEVELS,
  getDecorateLevel,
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
  selectedDecorateLevelId,
  startDecorateLevel,
} from '../gameBridge';
import { sfx } from '../sfx';
import { ChristmasTreeArt, DecorItemArt } from './DecorateArt';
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
  // Levels 1 -> 2 -> 3 cumulatively build the same Christmas tree; Level 4 shakes that same tree down!
  if (levelId !== 2 && levelId !== 3 && levelId !== 4) return [];
  const saved = loadBaselineMap();
  const priorIds = levelId === 2 ? [1] : levelId === 3 ? [1, 2] : [1, 2, 3];
  const result: Array<{ id: string; x: number; y: number; shape: TreeSlotShape }> = [];
  for (const pid of priorIds) {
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
  }
  const [onTreeOrnaments, setOnTreeOrnaments] = createSignal<TreeOrnament[]>([]);
  const [fallingOrnaments, setFallingOrnaments] = createSignal<FallingOrnament[]>([]);
  const [savedCount, setSavedCount] = createSignal(0);
  const [missedOrnaments, setMissedOrnaments] = createSignal(0);
  const [santaX, setSantaX] = createSignal(22);
  const [treeShaking, setTreeShaking] = createSignal(false);

  let stageEl: HTMLDivElement | undefined;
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
    const initial = getBaselineDecorations(4);
    setOnTreeOrnaments(initial);
    setFallingOrnaments([]);
    setSavedCount(0);
    setMissedOrnaments(0);
    setSantaX(22);
    setTreeShaking(true);

    let elapsed = 0;
    let dropAccum = 450; // drop first ornament quickly
    let last = performance.now();

    const dropOneOrTwo = () => {
      const remaining = onTreeOrnaments();
      if (remaining.length === 0) return;
      const dropCount = Math.min(remaining.length, Math.random() < 0.45 ? 2 : 1);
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
          vy: 19 + Math.random() * 10,
        });
      }
      setOnTreeOrnaments(copy);
      setFallingOrnaments((prev) => [...prev, ...spawned]);
    };

    const tick = (now: number) => {
      if (decorateScreen() !== 'play' || !level().isChopBonus) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt * 1000;
      dropAccum += dt * 1000;

      setSantaX(50 + Math.sin(elapsed / 380) * 32);

      if (dropAccum >= 720 && onTreeOrnaments().length > 0) {
        dropAccum = 0;
        dropOneOrTwo();
      }

      let hitGroundCount = 0;
      setFallingOrnaments((prev) => {
        const next: FallingOrnament[] = [];
        for (const item of prev) {
          const ny = item.y + item.vy * dt;
          if (ny >= 92) {
            hitGroundCount++;
          } else {
            next.push({ ...item, y: ny });
          }
        }
        return next;
      });

      if (hitGroundCount > 0) {
        sfx.yuck();
        setMissedOrnaments((m) => m + hitGroundCount);
      }

      if (onTreeOrnaments().length === 0 && fallingOrnaments().length === 0) {
        setTreeShaking(false);
        const missed = missedOrnaments();
        finishTimer = window.setTimeout(() => {
          completeDecorateLevel(missed);
        }, 450);
        return;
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
    sfx.pop();
    setSavedCount((c) => c + 1);
    setFallingOrnaments((prev) => prev.filter((item) => item.uid !== uid));
  }

  const remainingItems = createMemo(() => trayItems().filter((i) => !i.placed));
  const totalSlots = createMemo(() => level().slots.length);
  const placedCount = createMemo(() => Object.keys(placedShapes()).length);
  const baselineItems = createMemo(() => getBaselineDecorations(level().id));

  return (
    <>
      <Show when={decorateScreen() === 'levels'}>
        <div class="decorate-levels-screen">
          <div class="decorate-levels-header">
            <h1 class="decorate-levels-title">Christmas Tree</h1>
            <p class="decorate-levels-sub">Match every ornament to its spot on the tree!</p>
          </div>
          <div class="decorate-levels-grid">
            <For each={DECORATE_LEVELS}>
              {(lvl) => {
                const prog = () => decorateProgress()[lvl.id];
                const stars = () => prog()?.stars ?? 0;
                return (
                  <button
                    type="button"
                    class={`decorate-level-card ${lvl.isChopBonus ? 'decorate-level-card--bonus' : ''}`}
                    onClick={() => startDecorateLevel(lvl.id)}
                  >
                    <div class="decorate-level-num">{lvl.id}</div>
                    <div class="decorate-level-name">{lvl.title}</div>
                    <Show when={lvl.isChopBonus}>
                      <span class="decorate-bonus-badge">Save Ornaments!</span>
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
          <div class="decorate-story-banner">
            <Show when={level().storyEmoji}>
              <span class="decorate-disaster-emoji">{level().storyEmoji}</span>
            </Show>
            <div class="decorate-story-text">
              <div class="decorate-story-title">
                Level {level().id}: {level().title}
              </div>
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
              <div class="decorate-tree-stage" ref={stageEl}>
                <ChristmasTreeArt size={310} />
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
                        size={base.shape === 'star' ? 62 : 48}
                      />
                    </div>
                  )}
                </For>
                <For each={level().slots}>
                  {(slot) => {
                    const placedShape = () => placedShapes()[slot.id];
                    const isPlaced = () => Boolean(placedShape());
                    const isWrong = () => wrongSlotId() === slot.id;
                    const itemSize = slot.shape === 'star' ? 62 : 48;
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
                <span class="decorate-tree-hp-label">On Tree: {onTreeOrnaments().length}</span>
                <div class="decorate-tree-hp-bar">
                  <div
                    class="decorate-tree-hp-fill"
                    style={{
                      width: `${(onTreeOrnaments().length / Math.max(1, getBaselineDecorations(4).length)) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div class={`decorate-destruction-arena ${treeShaking() ? 'is-shaking' : ''}`}>
                <div class="decorate-tree-stage">
                  <ChristmasTreeArt size={290} />
                  <For each={onTreeOrnaments()}>
                    {(base) => (
                      <div
                        class="decorate-slot decorate-slot--wobble"
                        style={{ left: `${base.x}%`, top: `${base.y}%` }}
                      >
                        <DecorItemArt shape={base.shape} size={base.shape === 'star' ? 56 : 44} />
                      </div>
                    )}
                  </For>
                </div>

                <div
                  class="decorate-wrecker-btn"
                  style={{ left: `${santaX()}%` }}
                  aria-hidden="true"
                >
                  🎅
                </div>

                <For each={fallingOrnaments()}>
                  {(item) => (
                    <button
                      type="button"
                      class="decorate-loot-btn"
                      style={{ left: `${item.x}%`, top: `${item.y}%` }}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        handleCatchOrnament(item.uid);
                      }}
                      aria-label="Catch Ornament"
                    >
                      <DecorItemArt shape={item.shape} size={item.shape === 'star' ? 54 : 46} />
                    </button>
                  )}
                </For>
              </div>

              <div class="decorate-chop-hint">
                {onTreeOrnaments().length === 0 && fallingOrnaments().length === 0
                  ? 'The tree is bare! Great catching!'
                  : 'Santa bumped the tree! Tap the falling ornaments before they hit the ground!'}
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
