import { createSignal } from 'solid-js';
import type Phaser from 'phaser';
import { SceneName } from './constants';

const [activeScene, setActiveScene] = createSignal<SceneName>(SceneName.TitleScene);
const [victoryAction, setVictoryAction] = createSignal<(() => void) | null>(null);
let gameInstance: Phaser.Game | null = null;

export function registerGame(game: Phaser.Game) {
  gameInstance = game;
}

export function getActiveScene() {
  return activeScene();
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

export { activeScene, victoryAction };
