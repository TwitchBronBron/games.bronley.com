import { createSignal } from 'solid-js';
import type Phaser from 'phaser';
import { SceneName } from './constants';
import {
  calculateStarsForTime,
  getShapeLevel,
  loadAllProgress,
  saveLevelResult,
  SHAPE_LEVELS,
  type LevelProgress,
} from './shapeLevels';

export interface BubbleScoreState {
  remaining: number;
  popped: number;
  infinite: boolean;
}

export interface ZoomTileInfo {
  x: number;
  y: number;
  width: number;
  height: number;
  variant: 'bubbles' | 'shapes';
  image: string;
}

export type ShapeScreen = 'worlds' | 'levels' | 'play';

export interface ShapeLevelResult {
  levelId: number;
  timeMs: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

const [activeScene, setActiveScene] = createSignal<SceneName>(SceneName.TitleScene);
const [zoomTile, setZoomTile] = createSignal<{ info: ZoomTileInfo; phase: 'expand' | 'hold' | 'fade' } | null>(null);
const [victoryAction, setVictoryAction] = createSignal<(() => void) | null>(null);
const [bubbleScore, setBubbleScore] = createSignal<BubbleScoreState | null>(null);
const [settingsHandler, setSettingsHandler] = createSignal<(() => void) | null>(null);
const [bubbleSettingsOpen, setBubbleSettingsOpen] = createSignal(false);
const [bubbleCountSetting, setBubbleCountSetting] = createSignal<number>(50);
const [swipeToPopSetting, setSwipeToPopSetting] = createSignal<boolean>(false);

// Shape Worlds & Levels state
const [shapeScreen, setShapeScreen] = createSignal<ShapeScreen>('worlds');
const [selectedWorldId, setSelectedWorldId] = createSignal<number>(1);
const [selectedLevelId, setSelectedLevelId] = createSignal<number>(1);
const [shapeProgress, setShapeProgress] = createSignal<Record<number, LevelProgress>>(loadAllProgress());
const [shapeReadyOpen, setShapeReadyOpen] = createSignal(false);
const [shapeTimerMs, setShapeTimerMs] = createSignal(0);
const [shapeTimerRunning, setShapeTimerRunning] = createSignal(false);
const [shapeLevelResult, setShapeLevelResult] = createSignal<ShapeLevelResult | null>(null);

let gameInstance: Phaser.Game | null = null;
let transitionTimer: number | undefined;
let timerRafId: number | undefined;
let timerStartPerf = 0;
let finalTimeMs = 0;

export function registerGame(game: Phaser.Game) {
  gameInstance = game;
}

export function getActiveScene() {
  return activeScene();
}

export function setBubbleScoreState(state: BubbleScoreState | null) {
  setBubbleScore(state);
}

export function registerSettingsHandler(handler: (() => void) | null) {
  setSettingsHandler(() => handler);
}

export function openSettings() {
  settingsHandler()?.();
}

function pushNavState(state: Record<string, unknown>, urlSearch?: string) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (urlSearch !== undefined) {
    if (urlSearch === '') {
      url.searchParams.delete('game');
    } else {
      url.searchParams.set('game', urlSearch);
    }
  }
  window.history.pushState(state, '', url.toString());
}

export function openShapeWorld(worldId: number, fromPopState = false) {
  setSelectedWorldId(worldId);
  setShapeScreen('levels');
  if (!fromPopState) {
    pushNavState({ scene: SceneName.ShapeRepairScene, shapeScreen: 'levels', worldId });
  }
}

export function startShapeLevel(levelId: number, fromPopState = false) {
  const level = getShapeLevel(levelId);
  setSelectedWorldId(level.worldId);
  setSelectedLevelId(level.id);
  setShapeLevelResult(null);
  stopShapeLevelTimer();
  setShapeTimerMs(0);
  finalTimeMs = 0;
  setShapeScreen('play');
  setShapeReadyOpen(true);

  if (!fromPopState) {
    pushNavState({
      scene: SceneName.ShapeRepairScene,
      shapeScreen: 'play',
      worldId: level.worldId,
      levelId: level.id,
    });
  }

  if (gameInstance) {
    const scene = gameInstance.scene.getScene(SceneName.ShapeRepairScene);
    scene?.scene.restart();
  }
}

export function beginShapeLevelTimer() {
  setShapeReadyOpen(false);
  setShapeTimerMs(0);
  finalTimeMs = 0;
  timerStartPerf = performance.now();
  setShapeTimerRunning(true);

  const tick = () => {
    if (!shapeTimerRunning()) return;
    setShapeTimerMs(performance.now() - timerStartPerf);
    timerRafId = requestAnimationFrame(tick);
  };
  if (timerRafId !== undefined) cancelAnimationFrame(timerRafId);
  timerRafId = requestAnimationFrame(tick);
}

export function stopShapeLevelTimer(): number {
  if (shapeTimerRunning()) {
    finalTimeMs = performance.now() - timerStartPerf;
    setShapeTimerMs(finalTimeMs);
    setShapeTimerRunning(false);
  }
  if (timerRafId !== undefined) {
    cancelAnimationFrame(timerRafId);
    timerRafId = undefined;
  }
  return finalTimeMs;
}

export function completeShapeLevel() {
  const elapsed = finalTimeMs > 0 ? finalTimeMs : stopShapeLevelTimer();
  const level = getShapeLevel(selectedLevelId());
  const stars = calculateStarsForTime(level, elapsed);
  const { progress, isNewBest } = saveLevelResult(level.id, stars, elapsed);
  setShapeProgress(progress);
  setShapeLevelResult({
    levelId: level.id,
    timeMs: elapsed,
    stars,
    isNewBest,
    hasNext: level.id < SHAPE_LEVELS.length,
  });
}

export function backToShapeLevels() {
  stopShapeLevelTimer();
  setShapeReadyOpen(false);
  setShapeLevelResult(null);
  setShapeScreen('levels');
}

export function backToShapeWorlds() {
  stopShapeLevelTimer();
  setShapeReadyOpen(false);
  setShapeLevelResult(null);
  setShapeScreen('worlds');
}

export function handleBrowserBack() {
  if (bubbleSettingsOpen()) {
    setBubbleSettingsOpen(false);
    return;
  }

  const scene = activeScene();
  if (scene === SceneName.ShapeRepairScene) {
    const screen = shapeScreen();
    if (screen === 'play') {
      backToShapeLevels();
      return;
    }
    if (screen === 'levels') {
      backToShapeWorlds();
      return;
    }
    launchScene(SceneName.TitleScene, undefined, true);
    return;
  }

  if (scene === SceneName.BubblePopScene) {
    launchScene(SceneName.TitleScene, undefined, true);
  }
}

export function showVictory(onPlayAgain: () => void) {
  setVictoryAction(() => onPlayAgain);
}

export function clearVictory() {
  setVictoryAction(null);
}

export function triggerPlayAgain() {
  const action = victoryAction();
  setVictoryAction(null);
  action?.();
}

export function launchScene(scene: SceneName, tileInfo?: ZoomTileInfo, fromPopState = false) {
  const prev = activeScene();
  if (prev === scene) return;

  const clearAndSetUrl = () => {
    setVictoryAction(null);
    setBubbleSettingsOpen(false);
    setShapeReadyOpen(false);
    setShapeLevelResult(null);
    stopShapeLevelTimer();

    if (scene === SceneName.TitleScene) {
      setBubbleScore(null);
      setSettingsHandler(null);
    } else if (scene === SceneName.ShapeRepairScene) {
      setShapeScreen('worlds');
    }
    setActiveScene(scene);

    if (typeof window !== 'undefined') {
      if (fromPopState) {
        const url = new URL(window.location.href);
        if (scene === SceneName.TitleScene) {
          url.searchParams.delete('game');
        } else {
          url.searchParams.set('game', scene);
        }
        window.history.replaceState({ scene }, '', url.toString());
      } else {
        pushNavState(
          { scene, shapeScreen: scene === SceneName.ShapeRepairScene ? 'worlds' : undefined },
          scene === SceneName.TitleScene ? '' : scene
        );
      }
    }
  };

  if (!gameInstance) {
    clearAndSetUrl();
    return;
  }

  if (transitionTimer !== undefined) {
    window.clearTimeout(transitionTimer);
  }

  if (tileInfo) {
    setVictoryAction(null);
    setBubbleSettingsOpen(false);
    setShapeReadyOpen(false);
    setShapeLevelResult(null);
    if (scene === SceneName.ShapeRepairScene) {
      setShapeScreen('worlds');
    }
    gameInstance.scene.stop(prev);
    gameInstance.scene.start(scene);

    setZoomTile({ info: tileInfo, phase: 'expand' });
    transitionTimer = window.setTimeout(() => {
      clearAndSetUrl();
      setZoomTile({ info: tileInfo, phase: 'hold' });
      transitionTimer = window.setTimeout(() => {
        setZoomTile({ info: tileInfo, phase: 'fade' });
        transitionTimer = window.setTimeout(() => {
          setZoomTile(null);
        }, 300);
      }, 350);
    }, 260);
  } else {
    clearAndSetUrl();
    gameInstance.scene.stop(prev);
    gameInstance.scene.start(scene);
  }
}

export {
  activeScene,
  zoomTile,
  bubbleCountSetting,
  setBubbleCountSetting,
  bubbleScore,
  bubbleSettingsOpen,
  setBubbleSettingsOpen,
  settingsHandler,
  shapeScreen,
  selectedWorldId,
  selectedLevelId,
  shapeProgress,
  shapeReadyOpen,
  shapeTimerMs,
  shapeTimerRunning,
  shapeLevelResult,
  swipeToPopSetting,
  setSwipeToPopSetting,
  victoryAction,
};
