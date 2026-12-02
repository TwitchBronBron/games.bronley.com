import { createSignal } from 'solid-js';
import type Phaser from 'phaser';
import { SceneName } from './constants';

export interface BubbleScoreState {
  remaining: number;
  popped: number;
  infinite: boolean;
}

export type ShapeDifficulty = 'easy' | 'medium' | 'hard';

const SHAPE_DIFFICULTY_STORAGE_KEY = 'shapeRepair_difficulty';

function loadShapeDifficulty(): ShapeDifficulty {
  try {
    const saved = localStorage.getItem(SHAPE_DIFFICULTY_STORAGE_KEY);
    if (saved === 'easy' || saved === 'medium' || saved === 'hard') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'medium';
}

const [activeScene, setActiveScene] = createSignal<SceneName>(SceneName.TitleScene);
const [transitionState, setTransitionState] = createSignal<'idle' | 'cover-forward' | 'reveal-forward' | 'cover-back' | 'reveal-back'>('idle');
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

export function launchScene(scene: SceneName) {
  const prev = activeScene();
  if (prev === scene) return;

  const performSwitch = () => {
    setVictoryAction(null);
    setShapeSettingsOpen(false);
    setBubbleSettingsOpen(false);
    setBubbleScore(null);
    setSettingsHandler(null);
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

    if (gameInstance) {
      gameInstance.scene.stop(prev);
      gameInstance.scene.start(scene);
    }
  };

  if (!gameInstance) {
    performSwitch();
    return;
  }

  if (transitionTimer !== undefined) {
    window.clearTimeout(transitionTimer);
  }
  const dir = scene === SceneName.TitleScene ? 'back' : 'forward';
  setTransitionState(`cover-${dir}`);

  transitionTimer = window.setTimeout(() => {
    performSwitch();
    requestAnimationFrame(() => {
      setTransitionState(`reveal-${dir}`);
      transitionTimer = window.setTimeout(() => {
        setTransitionState('idle');
      }, 240);
    });
  }, 220);
}

export {
  activeScene,
  transitionState,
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
