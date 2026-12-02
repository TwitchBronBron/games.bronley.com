import { onCleanup, onMount, Show } from 'solid-js';
import Phaser from 'phaser';
import { SceneName } from './constants';
import {
  activeScene,
  bubbleScore,
  launchScene,
  openSettings,
  registerGame,
  setShapeGridPreset,
  setShapeSettingsOpen,
  settingsHandler,
  shapeGridPreset,
  shapeSettingsOpen,
  triggerPlayAgain,
  victoryAction,
  type ShapeGridPreset,
} from './gameBridge';
import BubblePopScene from './scenes/BubblePopScene';
import ShapeRepairScene from './scenes/ShapeRepairScene';
import TitleScene from './scenes/TitleScene';
import './App.css';

const VALID_GAMES = new Set<string>([
  SceneName.BubblePopScene,
  SceneName.ShapeRepairScene,
]);

const SHAPE_GRID_OPTIONS: { preset: ShapeGridPreset; label: string; sub: string }[] = [
  { preset: '2x2', label: '2 × 2', sub: '2 Pairs' },
  { preset: '3x3', label: '3 × 3', sub: '4 Pairs' },
  { preset: '3x4', label: '3 × 4', sub: '6 Pairs' },
  { preset: '4x4', label: '4 × 4', sub: '8 Pairs' },
];

export default function App() {
  let gameContainer!: HTMLDivElement;
  let phaserGame: Phaser.Game | null = null;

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

    phaserGame = game;
    registerGame(game);
    if (initialScene === SceneName.TitleScene) {
      game.scene.start(SceneName.TitleScene);
    } else {
      launchScene(initialScene);
    }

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
        <div class="hud-top-left">
          <button
            type="button"
            class="home-btn"
            aria-label="Back to Games"
            onClick={() => launchScene(SceneName.TitleScene)}
          >
            <span class="home-btn__icon" aria-hidden="true">🏠</span>
            <span class="home-btn__text">Games</span>
          </button>

          <Show when={settingsHandler() || activeScene() === SceneName.ShapeRepairScene}>
            <button
              type="button"
              class="settings-btn"
              aria-label="Game Settings"
              onClick={openSettings}
            >
              ⚙
            </button>
          </Show>
        </div>
      </Show>

      <Show when={bubbleScore()}>
        {(score) => (
          <div class="bubble-score-pill" aria-live="polite">
            <span class="bubble-score-pill__orb" aria-hidden="true" />
            <span class="bubble-score-pill__value">
              {score().infinite ? `${score().popped} ∞` : score().remaining}
            </span>
          </div>
        )}
      </Show>

      <Show when={shapeSettingsOpen()}>
        <div class="victory-overlay" role="dialog" aria-modal="true" aria-label="Shape Settings">
          <div class="settings-card">
            <h2 class="settings-title">Shapes Size</h2>
            <div class="settings-grid">
              {SHAPE_GRID_OPTIONS.map((opt) => (
                <button
                  type="button"
                  class={`grid-option-btn ${shapeGridPreset() === opt.preset ? 'is-active' : ''}`}
                  onClick={() => {
                    setShapeGridPreset(opt.preset);
                    setShapeSettingsOpen(false);
                    phaserGame?.scene.getScene(SceneName.ShapeRepairScene)?.scene.restart();
                  }}
                >
                  <span class="grid-option-btn__label">{opt.label}</span>
                  <span class="grid-option-btn__sub">{opt.sub}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              class="settings-close-btn"
              onClick={() => setShapeSettingsOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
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
