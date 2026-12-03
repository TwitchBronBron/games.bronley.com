import { onCleanup, onMount, Show } from 'solid-js';
import Phaser from 'phaser';
import { SceneName } from './constants';
import {
  activeScene,
  bubbleCountSetting,
  bubbleScore,
  bubbleSettingsOpen,
  launchScene,
  openSettings,
  registerGame,
  setBubbleSettingsOpen,
  setShapeDifficulty,
  setShapeSettingsOpen,
  settingsHandler,
  shapeDifficulty,
  shapeSettingsOpen,
  swipeToPopSetting,
  triggerPlayAgain,
  victoryAction,
  zoomTile,
  type ShapeDifficulty,
} from './gameBridge';
import BubblePopScene from './scenes/BubblePopScene';
import ShapeRepairScene from './scenes/ShapeRepairScene';
import TitleScene from './scenes/TitleScene';
import './App.css';

const VALID_GAMES = new Set<string>([
  SceneName.BubblePopScene,
  SceneName.ShapeRepairScene,
]);

const BUBBLE_COUNT_OPTIONS: { value: number; label: string }[] = [
  { value: 10, label: '10' },
  { value: 25, label: '25' },
  { value: 50, label: '50' },
  { value: 100, label: '100' },
  { value: -1, label: '∞' },
];

const SHAPE_DIFFICULTIES: {
  id: ShapeDifficulty;
  emoji: string;
  label: string;
  sub: string;
}[] = [
  { id: 'easy', emoji: '🌟', label: 'Easy', sub: '3 Pairs · Big' },
  { id: 'medium', emoji: '🚀', label: 'Medium', sub: '6 Pairs · Mixed' },
  { id: 'hard', emoji: '🔥', label: 'Hard', sub: '10 Pairs · Master' },
  { id: 'xtreme', emoji: '⚡', label: 'Xtreme', sub: '10 Pairs · 1 Color' },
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
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                launchScene(SceneName.BubblePopScene, {
                  x: rect.left,
                  y: rect.top,
                  width: rect.width,
                  height: rect.height,
                  variant: 'bubbles',
                  image: 'assets/images/bubble-tile.png',
                });
              }}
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
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                launchScene(SceneName.ShapeRepairScene, {
                  x: rect.left,
                  y: rect.top,
                  width: rect.width,
                  height: rect.height,
                  variant: 'shapes',
                  image: 'assets/images/shape-tile.png',
                });
              }}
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

          <Show when={bubbleScore()}>
            {(score) => (
              <div class="bubble-score-readout" aria-live="polite">
                <span class="bubble-score-readout__orb" aria-hidden="true" />
                <span class="bubble-score-readout__value">
                  {score().infinite ? `${score().popped} ∞` : score().remaining}
                </span>
              </div>
            )}
          </Show>
        </div>
      </Show>

      <Show when={activeScene() === SceneName.BubblePopScene && settingsHandler()}>
        <button
          type="button"
          class="settings-btn settings-btn--top-right"
          aria-label="Game Settings"
          onClick={openSettings}
        >
          ⚙
        </button>
      </Show>

      <Show when={activeScene() === SceneName.ShapeRepairScene}>
        <button
          type="button"
          class={`shape-mode-pill shape-mode-pill--${shapeDifficulty()}`}
          onClick={() => setShapeSettingsOpen(true)}
          aria-label="Change Shape Mode"
        >
          <span>
            {SHAPE_DIFFICULTIES.find((d) => d.id === shapeDifficulty())?.emoji}
          </span>
          <span>
            {SHAPE_DIFFICULTIES.find((d) => d.id === shapeDifficulty())?.label}
          </span>
        </button>
      </Show>

      <Show when={bubbleSettingsOpen()}>
        <div class="victory-overlay" role="dialog" aria-modal="true" aria-label="Bubble Settings">
          <div class="settings-card">
            <h2 class="settings-title">Bubbles</h2>

            <div class="bubble-count-row">
              {BUBBLE_COUNT_OPTIONS.map((opt) => (
                <button
                  type="button"
                  class={`count-chip-btn ${bubbleCountSetting() === opt.value ? 'is-active' : ''}`}
                  onClick={() => {
                    const scene = phaserGame?.scene.getScene(SceneName.BubblePopScene) as BubblePopScene | undefined;
                    scene?.applyBubbleCount(opt.value);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div class="pop-style-row">
              <button
                type="button"
                class={`pop-style-btn ${!swipeToPopSetting() ? 'is-active' : ''}`}
                onClick={() => {
                  const scene = phaserGame?.scene.getScene(SceneName.BubblePopScene) as BubblePopScene | undefined;
                  scene?.applySwipeToPop(false);
                }}
              >
                <span aria-hidden="true">👆</span> Tap
              </button>
              <button
                type="button"
                class={`pop-style-btn ${swipeToPopSetting() ? 'is-active' : ''}`}
                onClick={() => {
                  const scene = phaserGame?.scene.getScene(SceneName.BubblePopScene) as BubblePopScene | undefined;
                  scene?.applySwipeToPop(true);
                }}
              >
                <span aria-hidden="true">👉</span> Swipe
              </button>
            </div>

            <button
              type="button"
              class="settings-close-btn"
              onClick={() => setBubbleSettingsOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      </Show>

      <Show when={shapeSettingsOpen()}>
        <div class="victory-overlay" role="dialog" aria-modal="true" aria-label="Shape Mode">
          <div class="settings-card">
            <h2 class="settings-title">Pick Mode</h2>
            <div class="settings-modes">
              {SHAPE_DIFFICULTIES.map((opt) => (
                <button
                  type="button"
                  class={`mode-option-btn mode-option-btn--${opt.id} ${shapeDifficulty() === opt.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setShapeDifficulty(opt.id);
                    setShapeSettingsOpen(false);
                    phaserGame?.scene.getScene(SceneName.ShapeRepairScene)?.scene.restart();
                  }}
                >
                  <span class="mode-option-btn__emoji" aria-hidden="true">{opt.emoji}</span>
                  <span class="mode-option-btn__text">
                    <span class="mode-option-btn__label">{opt.label}</span>
                    <span class="mode-option-btn__sub">{opt.sub}</span>
                  </span>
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
            <button
              type="button"
              class="victory-home-btn"
              aria-label="Home"
              onClick={() => launchScene(SceneName.TitleScene)}
            >
              <span aria-hidden="true">🏠</span>
            </button>
            <div class="victory-emoji" aria-hidden="true">🎉</div>
            <h2 class="victory-title">You Won!</h2>
            <div class="victory-actions">
              <button
                type="button"
                class="play-again-btn"
                onClick={triggerPlayAgain}
              >
                <span aria-hidden="true">🔁</span> Play Again
              </button>
            </div>
          </div>
        </div>
      </Show>

      <Show when={zoomTile()}>
        {(tile) => (
          <div
            class={`hero-zoom-tile hero-zoom-tile--${tile().info.variant} hero-zoom-tile--${tile().phase}`}
            style={{
              '--start-x': `${tile().info.x}px`,
              '--start-y': `${tile().info.y}px`,
              '--start-w': `${tile().info.width}px`,
              '--start-h': `${tile().info.height}px`,
            }}
            aria-hidden="true"
          >
            <img src={tile().info.image} alt="" draggable={false} />
          </div>
        )}
      </Show>
    </div>
  );
}
