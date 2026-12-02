import { createSignal } from 'solid-js';
import type Phaser from 'phaser';
import { SceneName } from './constants';

const [activeScene, setActiveScene] = createSignal<SceneName>(SceneName.TitleScene);
let gameInstance: Phaser.Game | null = null;

export function registerGame(game: Phaser.Game) {
  gameInstance = game;
}

export function getActiveScene() {
  return activeScene();
}

export function launchScene(scene: SceneName) {
  const prev = activeScene();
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
    gameInstance.scene.switch(prev, scene);
  }
}

export { activeScene };
