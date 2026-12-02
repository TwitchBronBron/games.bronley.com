import { createSignal } from 'solid-js';
import type Phaser from 'phaser';
import { SceneName } from './constants';

export interface BubbleScoreState {
  remaining: number;
  popped: number;
  infinite: boolean;
}

export type ShapeGridPreset = '2x2' | '3x3' | '3x4' | '4x4';

const SHAPE_GRID_STORAGE_KEY = 'shapeRepair_gridSize';

function loadShapeGridPreset(): ShapeGridPreset {
  try {
    const saved = localStorage.getItem(SHAPE_GRID_STORAGE_KEY);
    if (saved === '2x2' || saved === '3x3' || saved === '3x4' || saved === '4x4') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return '3x3';
}

const [activeScene, setActiveScene] = createSignal<SceneName>(SceneName.TitleScene);
const [victoryAction, setVictoryAction] = createSignal<(() => void) | null>(null);
const [bubbleScore, setBubbleScore] = createSignal<BubbleScoreState | null>(null);
const [settingsHandler, setSettingsHandler] = createSignal<(() => void) | null>(null);
const [shapeGridPreset, setShapeGridPresetSignal] = createSignal<ShapeGridPreset>(loadShapeGridPreset());
const [shapeSettingsOpen, setShapeSettingsOpen] = createSignal(false);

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

export function getShapeGridPreset() {
  return shapeGridPreset();
}

export function setShapeGridPreset(preset: ShapeGridPreset) {
  setShapeGridPresetSignal(preset);
  try {
    localStorage.setItem(SHAPE_GRID_STORAGE_KEY, preset);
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

export function launchScene(scene: SceneName) {
  const prev = activeScene();
  setVictoryAction(null);
  setShapeSettingsOpen(false);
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

  if (gameInstance && prev !== scene) {
    gameInstance.scene.stop(prev);
    gameInstance.scene.start(scene);
  }
}

export {
  activeScene,
  bubbleScore,
  settingsHandler,
  shapeGridPreset,
  shapeSettingsOpen,
  setShapeSettingsOpen,
  victoryAction,
};
