import { onCleanup, onMount, Show } from 'solid-js';
import Phaser from 'phaser';
import { SceneName } from './constants';
import { activeScene, launchScene, registerGame, triggerPlayAgain, victoryAction } from './gameBridge';
import BubblePopScene from './scenes/BubblePopScene';
import ShapeRepairScene from './scenes/ShapeRepairScene';
import TitleScene from './scenes/TitleScene';
import './App.css';

const VALID_GAMES = new Set<string>([
  SceneName.BubblePopScene,
  SceneName.ShapeRepairScene,
]);

export default function App() {
  let gameContainer!: HTMLDivElement;

  onMount(() => {
    const param = new URLSearchParams(window.location.search).get('game');
    const initialScene =
      param && VALID_GAMES.has(param)
        ? (param as SceneName)
        : SceneName.TitleScene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: gameContainer,
      backgroundColor: '#33A5E7',
      scale: {
        width: window.innerWidth,
        height: window.innerHeight,
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: 'arcade',
      },
    });

    game.scene.add(SceneName.TitleScene, TitleScene);
    game.scene.add(SceneName.ShapeRepairScene, ShapeRepairScene);
    game.scene.add(SceneName.BubblePopScene, BubblePopScene);

    registerGame(game);
    launchScene(initialScene);
    game.scene.start(initialScene);

    onCleanup(() => {
      game.destroy(true);
    });
  });

  return (
    <div class="app-shell">
      <div id="game" ref={gameContainer} class="game-canvas-host" />

      <Show when={activeScene() === SceneName.TitleScene}>
        <main class="title-overlay">
          <header class="title-header">
            <h1 class="title-heading">Pick a Game!</h1>
          </header>

          <section class="game-grid" aria-label="Games">
            <button
              type="button"
              class="game-card game-card--bubbles"
              onClick={() => launchScene(SceneName.BubblePopScene)}
            >
              <div class="game-card__art">
                <img
                  src="assets/images/bubble-tile.png"
                  alt="Bubble Popper"
                  draggable={false}
                />
              </div>
              <span class="game-card__label">Bubble Popper</span>
            </button>

            <button
              type="button"
              class="game-card game-card--shapes"
              onClick={() => launchScene(SceneName.ShapeRepairScene)}
            >
              <div class="game-card__art">
                <img
                  src="assets/images/shape-tile.png"
                  alt="Shapes"
                  draggable={false}
                />
              </div>
              <span class="game-card__label">Shapes</span>
            </button>
          </section>

          <footer class="build-badge">Build: {__BUILD_TIMESTAMP__}</footer>
        </main>
      </Show>

      <Show when={activeScene() !== SceneName.TitleScene}>
        <button
          type="button"
          class="home-btn"
          aria-label="Back to Games"
          onClick={() => launchScene(SceneName.TitleScene)}
        >
          <span class="home-btn__icon" aria-hidden="true">🏠</span>
          <span class="home-btn__text">Games</span>
        </button>
      </Show>

      <Show when={victoryAction()}>
        <div class="victory-overlay" role="dialog" aria-modal="true" aria-label="You Won!">
          <div class="victory-card">
            <div class="victory-emoji" aria-hidden="true">🎉</div>
            <h2 class="victory-title">You Won!</h2>
            <div class="victory-actions">
              <button
                type="button"
                class="play-again-btn"
                onClick={triggerPlayAgain}
              >
                <span aria-hidden="true">🔁</span> Again!
              </button>
              <button
                type="button"
                class="pick-game-btn"
                onClick={() => launchScene(SceneName.TitleScene)}
              >
                <span aria-hidden="true">🏠</span> Home
              </button>
            </div>
          </div>
        </div>
      </Show>
    </div>
  );
}
