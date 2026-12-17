import { createEffect, createMemo, createSignal, For, onCleanup, Show, type JSX } from 'solid-js';
import {
  getTotalZooStars,
  getZooLevel,
  getZooWorldLevels,
  getZooWorldStars,
  ZOO_ANIMAL_LABELS,
  ZOO_PEN_NAMES,
  ZOO_WORLDS,
  type ZooAnimalId,
} from '../zooLevels';
import {
  backToZooLevels,
  completeZooLevel,
  devMode,
  openZooWorld,
  selectedZooLevelId,
  selectedZooWorldId,
  startZooLevel,
  zooLevelResult,
  zooPlayKey,
  zooProgress,
  zooScreen,
} from '../gameBridge';
import { sfx } from '../sfx';
import { LevelCompleteModal } from './LevelCompleteModal';
import { ZooAnimalArt, ZooPenArt, ZooPropArt, ZooSceneryArt } from './ZooArt';

export function ZooView(): JSX.Element {
  const currentWorld = createMemo(
    () => ZOO_WORLDS.find((w) => w.id === selectedZooWorldId()) ?? ZOO_WORLDS[0]
  );
  const worldLevels = createMemo(() => getZooWorldLevels(selectedZooWorldId()));
  const level = createMemo(() => getZooLevel(selectedZooLevelId()));

  const [returnedUids, setReturnedUids] = createSignal<string[]>([]);
  const [mistakes, setMistakes] = createSignal(0);
  const [feedback, setFeedback] = createSignal<string | null>(null);
  const [hoveredPen, setHoveredPen] = createSignal<ZooAnimalId | null>(null);
  const [activeDrag, setActiveDrag] = createSignal<{
    uid: string;
    species: ZooAnimalId;
    pointerId: number;
    x: number;
    y: number;
  } | null>(null);

  let stageEl: HTMLDivElement | undefined;
  let finishTimer: number | undefined;
  let feedbackTimer: number | undefined;

  function showBriefFeedback(msg: string) {
    setFeedback(msg);
    clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => setFeedback(null), 1000);
  }

  createEffect(() => {
    const _k = zooPlayKey();
    const _lvl = level();
    if (zooScreen() !== 'play') return;
    clearTimeout(finishTimer);
    clearTimeout(feedbackTimer);
    setReturnedUids([]);
    setMistakes(0);
    setFeedback(null);
    setHoveredPen(null);
    setActiveDrag(null);

    onCleanup(() => {
      clearTimeout(finishTimer);
      clearTimeout(feedbackTimer);
    });
  });

  function findPenAtClient(clientX: number, clientY: number): ZooAnimalId | null {
    if (!stageEl) return null;
    const els = stageEl.querySelectorAll<HTMLElement>('[data-zoo-pen]');
    for (const el of els) {
      const r = el.getBoundingClientRect();
      const species = el.dataset.zooPen as ZooAnimalId | undefined;
      if (!species) continue;
      if (
        clientX >= r.left - 22 &&
        clientX <= r.right + 22 &&
        clientY >= r.top - 22 &&
        clientY <= r.bottom + 22
      ) {
        return species;
      }
    }
    return null;
  }

  createEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = activeDrag();
      if (!drag || drag.pointerId !== e.pointerId) return;
      setActiveDrag({ ...drag, x: e.clientX, y: e.clientY });
      setHoveredPen(
        findPenAtClient(e.clientX, e.clientY - 40) ?? findPenAtClient(e.clientX, e.clientY)
      );
    };

    const onUp = (e: PointerEvent) => {
      const drag = activeDrag();
      if (!drag || drag.pointerId !== e.pointerId) return;
      setActiveDrag(null);
      setHoveredPen(null);

      const targetSpecies =
        findPenAtClient(e.clientX, e.clientY - 40) ?? findPenAtClient(e.clientX, e.clientY);
      if (!targetSpecies) return;

      if (targetSpecies === drag.species) {
        sfx.snap();
        const next = [...returnedUids(), drag.uid];
        setReturnedUids(next);
        showBriefFeedback(`🎉 ${ZOO_ANIMAL_LABELS[drag.species]} is home!`);
        if (next.length >= level().animals.length) {
          const finalMistakes = mistakes();
          finishTimer = window.setTimeout(() => {
            completeZooLevel(finalMistakes);
          }, 300);
        }
      } else {
        sfx.yuck();
        setMistakes((m) => m + 1);
        showBriefFeedback(
          `Oops! ${ZOO_ANIMAL_LABELS[drag.species]} belongs in ${ZOO_PEN_NAMES[drag.species]}!`
        );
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

  const returnedCountForSpecies = (species: ZooAnimalId) => {
    const ret = returnedUids();
    return level().animals.filter((a) => a.species === species && ret.includes(a.uid)).length;
  };

  return (
    <>
      <Show when={zooScreen() === 'worlds'}>
        <div class="decorate-levels-screen">
          <div class="decorate-levels-header">
            <h1 class="decorate-levels-title">🦁 Zoo Escape!</h1>
            <p class="decorate-levels-sub">Total Stars: {getTotalZooStars(zooProgress())} ★</p>
          </div>
          <div class="decorate-worlds-grid">
            <For each={ZOO_WORLDS}>
              {(w) => {
                const stars = () => getZooWorldStars(zooProgress(), w.id);
                return (
                  <button
                    type="button"
                    class="decorate-world-card"
                    style={{
                      background: `linear-gradient(155deg, ${w.gradient[0]}, ${w.gradient[1]})`,
                    }}
                    onClick={() => openZooWorld(w.id)}
                  >
                    <div class="decorate-world-emoji" aria-hidden="true">{w.icon}</div>
                    <div class="decorate-world-name">{w.title}</div>
                    <div class="decorate-world-sub">{w.subtitle}</div>
                    <div class="decorate-world-stars">★ {stars()} / 36</div>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      <Show when={zooScreen() === 'levels'}>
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
                const stars = () => zooProgress()[lvl.id]?.stars ?? 0;
                const prevDone = () => lvl.id === 1 || (zooProgress()[lvl.id - 1]?.stars ?? 0) > 0;
                const unlocked = () => devMode() || lvl.levelInWorld === 1 || prevDone();
                return (
                  <button
                    type="button"
                    class={`decorate-level-card ${!unlocked() ? 'is-locked' : ''}`}
                    disabled={!unlocked()}
                    onClick={() => startZooLevel(lvl.id)}
                  >
                    <div class="decorate-level-num">{lvl.levelInWorld}</div>
                    <div class="decorate-level-name">{lvl.title}</div>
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

      <Show when={zooScreen() === 'play'}>
        <div class="decorate-play-screen">
          <ZooSceneryArt scenery={level().scenery} />

          <div class="decorate-story-banner">
            <span class="decorate-disaster-emoji">{currentWorld().icon}</span>
            <div class="decorate-story-text">
              <div class="decorate-story-title">{level().title}</div>
              <div class="decorate-story-sub">Find hiding animals & drag them to their pen!</div>
            </div>
            <div class="decorate-progress-pill">
              {returnedUids().length}/{level().animals.length}
            </div>
          </div>

          <div ref={stageEl} class="zoo-stage-area">
            <Show when={feedback()}>
              <div class="pie-feedback-pill">{feedback()}</div>
            </Show>

            {/* Grounded perspective enclosures along the horizon & sides */}
            <For each={level().pens}>
              {(pen) => (
                <div
                  data-zoo-pen={pen.species}
                  class={`zoo-pen-slot is-side-${pen.side} ${hoveredPen() === pen.species ? 'is-hovered' : ''}`}
                  style={{
                    ...(pen.side === 'left'
                      ? { left: '0px', top: `${pen.y}%` }
                      : pen.side === 'right'
                        ? { right: '0px', top: `${pen.y}%` }
                        : { left: `${pen.x}%`, top: `${pen.y}%` }),
                  }}
                >
                  <ZooPenArt
                    species={pen.species}
                    label={pen.label}
                    returnedCount={returnedCountForSpecies(pen.species)}
                    side={pen.side}
                    compact={level().pens.length >= 3}
                  />
                </div>
              )}
            </For>

            {/* Rich park obstructions (trees, shrubs, stands, trash cans, water, etc.) */}
            <For each={level().decorProps}>
              {(dp) => (
                <div
                  class="zoo-decor-prop"
                  style={{ left: `${dp.x}%`, top: `${dp.y}%` }}
                  aria-hidden="true"
                >
                  <ZooPropArt kind={dp.kind} size={dp.size ?? 72} />
                </div>
              )}
            </For>

            {/* Hiding props & peeking escaped animals (World 2+ hide much deeper & barely move) */}
            <For each={level().animals}>
              {(anim, idx) => {
                const isReturned = () => returnedUids().includes(anim.uid);
                const isDragging = () => activeDrag()?.uid === anim.uid;
                const hideTier = () => {
                  const w = level().worldId;
                  if (w >= 3) return 'w3';
                  if (w === 2) return 'w2';
                  return level().levelInWorld <= 4 ? 'easy' : 'medium';
                };
                const animalSize = () => {
                  const t = hideTier();
                  if (t === 'w3') return 58;
                  if (t === 'w2') return 62;
                  return t === 'medium' ? 68 : 74;
                };
                const propSize = () => {
                  const t = hideTier();
                  if (t === 'w3') return 112;
                  if (t === 'w2') return 106;
                  return t === 'medium' ? 100 : 96;
                };
                return (
                  <div class="zoo-hide-spot" style={{ left: `${anim.propX}%`, top: `${anim.propY}%` }}>
                    <Show when={!isReturned() && !isDragging()}>
                      <button
                        type="button"
                        class={`zoo-peeking-animal is-${anim.peekDir} is-hide-${hideTier()}`}
                        style={{ 'animation-delay': `${((idx() * 1.85) % 8.5).toFixed(2)}s` }}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          sfx.pop();
                          setActiveDrag({
                            uid: anim.uid,
                            species: anim.species,
                            pointerId: e.pointerId,
                            x: e.clientX,
                            y: e.clientY,
                          });
                        }}
                        aria-label={`Catch ${ZOO_ANIMAL_LABELS[anim.species]}`}
                      >
                        <ZooAnimalArt species={anim.species} size={animalSize()} />
                      </button>
                    </Show>
                    <div class="zoo-prop-cover" aria-hidden="true">
                      <ZooPropArt kind={anim.prop} size={propSize()} />
                    </div>
                  </div>
                );
              }}
            </For>
          </div>

          <div class="decorate-chop-hint">Drag peeking animals back to their matching pen!</div>

          <Show when={activeDrag()}>
            {(drag) => (
              <div
                class="feed-drag-ghost"
                style={{
                  left: `${drag().x}px`,
                  top: `${drag().y - 40}px`,
                  transform: 'translate(-50%, -50%) scale(1.22)',
                }}
              >
                <ZooAnimalArt species={drag().species} size={86} />
              </div>
            )}
          </Show>

          <Show when={zooLevelResult()}>
            {(res) => (
              <LevelCompleteModal
                stars={res().stars}
                title="All Animals Safe!"
                subtitle={
                  res().mistakes === 0
                    ? 'Master Zookeeper — zero mistakes!'
                    : `${res().mistakes} ${res().mistakes === 1 ? 'wrong pen' : 'wrong pens'}`
                }
                isNewBest={res().isNewBest}
                hasNext={res().hasNext}
                onBack={() => backToZooLevels()}
                onNext={() => startZooLevel(res().levelId + 1)}
                onReplay={() => startZooLevel(res().levelId)}
              />
            )}
          </Show>
        </div>
      </Show>
    </>
  );
}
