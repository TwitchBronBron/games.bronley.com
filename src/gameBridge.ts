import { createSignal } from 'solid-js';
import type Phaser from 'phaser';
import { SceneName } from './constants';

export interface BubbleScoreState {
  remaining: number;
  popped: number;
  infinite: boolean;
}

export type ShapeDifficulty = 'easy' | 'medium' | 'hard' | 'xtreme';

const SHAPE_DIFFICULTY_STORAGE_KEY = 'shapeRepair_difficulty';

function loadShapeDifficulty(): ShapeDifficulty {
  try {
    const saved = localStorage.getItem(SHAPE_DIFFICULTY_STORAGE_KEY);
    if (saved === 'easy' || saved === 'medium' || saved === 'hard' || saved === 'xtreme') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'medium';
}

export interface ZoomTileInfo {
  x: number;
  y: number;
  width: number;
  height: number;
  variant: 'bubbles' | 'shapes';
  image: string;
}

const [activeScene, setActiveScene] = createSignal<SceneName>(SceneName.TitleScene);
const [zoomTile, setZoomTile] = createSignal<{ info: ZoomTileInfo; phase: 'expand' | 'hold' | 'fade' } | null>(null);
const [victoryAction, setVictoryAction] = createSignal<(() => void) | null>(null);
const [bubbleScore, setBubbleScore] = createSignal<BubbleScoreState | null>(null);
const [settingsHandler, setSettingsHandler] = createSignal<(() => void) | null>(null);
const [shapeDifficulty, setShapeDifficultySignal] = createSignal<ShapeDifficulty>(loadShapeDifficulty());
const [shapeSettingsOpen, setShapeSettingsOpen] = createSignal(false);
const [bubbleSettingsOpen, setBubbleSettingsOpen] = createSignal(false);
const [bubbleCountSetting, setBubbleCountSetting] = createSignal<number>(50);
const [swipeToPopSetting, setSwipeToPopSetting] = createSignal<boolean>(false);

let gameInstance: Phaser.Game | null = null;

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
  const handler = settingsHandler();
  if (handler) {
    handler();
  } else if (activeScene() === SceneName.ShapeRepairScene) {
    setShapeSettingsOpen(true);
  }
}

export function getShapeDifficulty() {
  return shapeDifficulty();
}

export function setShapeDifficulty(difficulty: ShapeDifficulty) {
  setShapeDifficultySignal(difficulty);
  try {
    localStorage.setItem(SHAPE_DIFFICULTY_STORAGE_KEY, difficulty);
  } catch {
    // Ignore storage errors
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

let transitionTimer: number | undefined;

export function launchScene(scene: SceneName, tileInfo?: ZoomTileInfo) {
  const prev = activeScene();
  if (prev === scene) return;

  const clearAndSetUrl = () => {
    setVictoryAction(null);
    setShapeSettingsOpen(false);
    setBubbleSettingsOpen(false);
    if (scene === SceneName.TitleScene) {
      setBubbleScore(null);
      setSettingsHandler(null);
    }
    setActiveScene(scene);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (scene === SceneName.TitleScene) {
        url.searchParams.delete('game');
      } else {
        url.searchParams.set('game', scene);
      }
      window.history.replaceState({}, '', url.toString());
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
    // Start rendering the new game immediately in the background while the tile zooms up
    setVictoryAction(null);
    setShapeSettingsOpen(false);
    setBubbleSettingsOpen(false);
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
  shapeDifficulty,
  shapeSettingsOpen,
  setShapeSettingsOpen,
  swipeToPopSetting,
  setSwipeToPopSetting,
  victoryAction,
};
