import { createEffect, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import Phaser from 'phaser';
import { SceneName } from './constants';
import {
  activeScene,
  backToBubbleLevels,
  backToBubbleWorlds,
  backToShapeLevels,
  backToShapeWorlds,
  beginShapeLevelTimer,
  bubbleCountSetting,
  bubbleLevelResult,
  bubbleProgress,
  bubbleReadyOpen,
  bubbleScore,
  bubbleScreen,
  bubbleSettingsOpen,
  devMode,
  handleBrowserBack,
  launchScene,
  openBubbleWorld,
  openShapeWorld,
  orderScreen,
  feedScreen,
  sockScreen,
  decorateScreen,
  pieScreen,
  fishingScreen,
  zooScreen,
  pauseMenuOpen,
  registerGame,
  restoreFromUrl,
  selectedBubbleLevelId,
  selectedBubbleWorldId,
  selectedLevelId,
  selectedOrderLevelId,
  selectedFeedLevelId,
  selectedSockLevelId,
  selectedDecorateLevelId,
  selectedPieLevelId,
  selectedFishingLevelId,
  selectedZooLevelId,
  selectedWorldId,
  setBubbleReadyOpen,
  setBubbleSettingsOpen,
  setDevMode,
  setPauseMenuOpen,
  completeShapeLevel,
  shapeAllDone,
  shapeLevelResult,
  shapeProgress,
  shapeReadyOpen,
  shapeScreen,
  shapeTimerMs,
  startBubbleLevel,
  startOrderLevel,
  startFeedLevel,
  startSockLevel,
  startDecorateLevel,
  startPieLevel,
  startFishingLevel,
  startZooLevel,
  startShapeLevel,
  backToOrderLevels,
  backToFeedLevels,
  backToSockLevels,
  backToSockWorlds,
  backToDecorateLevels,
  backToDecorateWorlds,
  backToPieLevels,
  backToPieWorlds,
  backToFishingLevels,
  backToFishingWorlds,
  backToZooLevels,
  backToZooWorlds,
  swipeToPopSetting,
  triggerPlayAgain,
  victoryAction,
  zoomTile,
} from './gameBridge';
import { getShapeLevel, getWorldLevels, SHAPE_LEVELS, SHAPE_WORLDS } from './shapeLevels';
import { BUBBLE_LEVELS, BUBBLE_WORLDS, getBubbleLevel, getBubbleWorldLevels } from './bubbleLevels';
import { getOrderLevel, ORDER_LEVELS } from './orderLevels';
import { FEED_LEVELS, getFeedLevel } from './feedLevels';
import { getSockLevel, SOCK_LEVELS } from './sockLevels';
import { DECORATE_LEVELS, DECORATE_WORLDS, getDecorateLevel } from './decorateLevels';
import { getPieLevel, PIE_LEVELS, PIE_WORLDS } from './pieLevels';
import { FISHING_LEVELS, FISHING_WORLDS, getFishingLevel } from './fishingLevels';
import { BackIcon, LevelCompleteModal } from './components/LevelCompleteModal';
import { MemoryOrderTileArt } from './components/OrderItemArt';
import { MemoryOrderView } from './components/MemoryOrderView';
import { FeedAnimalsTileArt } from './components/FeedArt';
import { FeedAnimalsView } from './components/FeedAnimalsView';
import { StinkySockTileArt } from './components/SockArt';
import { StinkySockView } from './components/StinkySockView';
import { DecorateTileArt } from './components/DecorateArt';
import { DecorateView } from './components/DecorateView';
import { MakePieTileArt } from './components/PieArt';
import { MakePieView } from './components/MakePieView';
import { FishingTileArt } from './components/FishingArt';
import { FishingView } from './components/FishingView';
import { ZooTileArt } from './components/ZooArt';
import { ZooView } from './components/ZooView';
import { getZooLevel, ZOO_LEVELS } from './zooLevels';
import BubblePopScene from './scenes/BubblePopScene';
import MemoryOrderScene from './scenes/MemoryOrderScene';
import FeedAnimalsScene from './scenes/FeedAnimalsScene';
import StinkySockScene from './scenes/StinkySockScene';
import DecorateScene from './scenes/DecorateScene';
import MakePieScene from './scenes/MakePieScene';
import FishingScene from './scenes/FishingScene';
import ZooScene from './scenes/ZooScene';
import ShapeRepairScene from './scenes/ShapeRepairScene';
import TitleScene from './scenes/TitleScene';
import { installUiClickSfx } from './sfx';
import './App.css';

const VALID_GAMES = new Set<string>([
  SceneName.BubblePopScene,
  SceneName.ShapeRepairScene,
  SceneName.MemoryOrderScene,
  SceneName.FeedAnimalsScene,
  SceneName.StinkySockScene,
  SceneName.DecorateScene,
  SceneName.MakePieScene,
  SceneName.FishingScene,
  SceneName.ZooScene,
]);

const BUBBLE_COUNT_OPTIONS: { value: number; label: string }[] = [
  { value: 10, label: '10' },
  { value: 25, label: '25' },
  { value: 50, label: '50' },
  { value: 100, label: '100' },
  { value: -1, label: '∞' },
];

const STYLE_OBJECTIVES: Record<string, { icon: string; label: string }> = {
  bubble: { icon: '🫧', label: 'Bubbles' },
  sun: { icon: '☀️', label: 'Suns' },
  star: { icon: '⭐', label: 'Stars' },
  flower: { icon: '🌼', label: 'Flowers' },
  petal: { icon: '🌸', label: 'Petals' },
  fireball: { icon: '🔥', label: 'Fireballs' },
  pearl: { icon: '⚪', label: 'Pearls' },
  planet: { icon: '🪐', label: 'Planets' },
  cannonball: { icon: '💣', label: 'Cannonballs' },
  gem: { icon: '💎', label: 'Gems' },
  treasure: { icon: '🪙', label: 'Gold Coins' },
  raindrop: { icon: '💧', label: 'Raindrops' },
  leaf: { icon: '🍂', label: 'Leaves' },
  snowflake: { icon: '❄️', label: 'Snowflakes' },
  firefly: { icon: '🪲', label: 'Fireflies' },
  dandelion: { icon: '🌬️', label: 'Dandelion Puffs' },
  pinwheel: { icon: '🌀', label: 'Pinwheels' },
  wave: { icon: '🌊', label: 'Waves' },
  floatie: { icon: '🛟', label: 'Floaties' },
};

const MODIFIER_LABELS: Record<string, string> = {
  normal: '🫧 Classic Float',
  giant: '🎈 Giant Bubbles',
  tiny: '🔍 Tiny Bubbles',
  pulse: '💓 Growing & Shrinking',
  wrap: '🌀 Screen Wrap',
  peekaboo: '👻 Peekaboo',
  obstacles: '☁️ Hidden Behind Clouds',
  turbo: '🚀 Turbo Speed',
  colormatch: '🎯 Color Match',
  gravity: '🌧 Falling Rain',
  zigzag: '〰 Zigzag',
  civilians: '😊 Spare Smiley Bubbles!',
};

function GameSpriteCanvas(props: {
  getGame: () => Phaser.Game | null;
  textureKey: string;
  color?: number;
  size: number;
  class?: string;
  drawSmileyFace?: boolean;
  forbid?: boolean;
}) {
  let canvasRef!: HTMLCanvasElement;

  createEffect(() => {
    const game = props.getGame();
    const key = props.textureKey;
    const color = props.color;
    const size = props.size;
    const drawSmiley = props.drawSmileyFace;
    const forbid = props.forbid;
    if (!canvasRef) return;

    let cancelled = false;
    let attempts = 0;

    const draw = () => {
      if (cancelled) return;
      const g = props.getGame() ?? game;
      const texExists = g?.textures.exists(key);
      const src = texExists ? (g!.textures.get(key).getSourceImage() as CanvasImageSource | undefined) : undefined;
      if (!src) {
        if (attempts++ < 40) {
          requestAnimationFrame(draw);
        }
        return;
      }

      const ctx = canvasRef.getContext('2d');
      if (!ctx) return;
      canvasRef.width = size;
      canvasRef.height = size;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(src, 0, 0, size, size);

      if (color != null) {
        const imageData = ctx.getImageData(0, 0, size, size);
        const data = imageData.data;
        const tr = ((color >> 16) & 0xff) / 255;
        const tg = ((color >> 8) & 0xff) / 255;
        const tb = (color & 0xff) / 255;
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.round(data[i] * tr);
          data[i + 1] = Math.round(data[i + 1] * tg);
          data[i + 2] = Math.round(data[i + 2] * tb);
        }
        ctx.putImageData(imageData, 0, 0);
      }

      if (drawSmiley) {
        const c = size / 2;
        const r = size * 0.24;
        ctx.fillStyle = '#2b2d42';
        ctx.beginPath();
        ctx.arc(c - r * 0.45, c - r * 0.25, Math.max(2, r * 0.18), 0, Math.PI * 2);
        ctx.arc(c + r * 0.45, c - r * 0.25, Math.max(2, r * 0.18), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2b2d42';
        ctx.lineWidth = Math.max(2, r * 0.16);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(c, c + r * 0.05, r * 0.55, (15 * Math.PI) / 180, (165 * Math.PI) / 180);
        ctx.stroke();
      }

      if (forbid) {
        const c = size / 2;
        const rad = size * 0.42;
        const sw = Math.max(6, size * 0.095);
        // White backing ring for high contrast
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.lineWidth = sw + 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(c, c, rad, 0, Math.PI * 2);
        ctx.moveTo(c - rad * 0.7, c - rad * 0.7);
        ctx.lineTo(c + rad * 0.7, c + rad * 0.7);
        ctx.stroke();
        // Bold red circle-slash ("NO / DON'T COLLECT")
        ctx.strokeStyle = '#ff2e3b';
        ctx.lineWidth = sw;
        ctx.beginPath();
        ctx.arc(c, c, rad, 0, Math.PI * 2);
        ctx.moveTo(c - rad * 0.7, c - rad * 0.7);
        ctx.lineTo(c + rad * 0.7, c + rad * 0.7);
        ctx.stroke();
      }
    };

    draw();
    return () => {
      cancelled = true;
    };
  });

  return (
    <canvas
      ref={canvasRef}
      class={props.class}
      width={props.size}
      height={props.size}
      style={{
        filter: 'drop-shadow(0 3px 6px rgba(0, 0, 0, 0.45)) drop-shadow(0 0 8px rgba(255, 255, 255, 0.4))',
      }}
    />
  );
}

function TintedBubbleCanvas(props: { color: number; size: number; class?: string }) {
  let canvasRef!: HTMLCanvasElement;

  createEffect(() => {
    const color = props.color;
    const size = props.size;
    if (!canvasRef) return;
    const img = new Image();
    img.src = 'assets/images/bubble.png';
    img.onload = () => {
      const ctx = canvasRef.getContext('2d');
      if (!ctx) return;
      canvasRef.width = size;
      canvasRef.height = size;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      const imageData = ctx.getImageData(0, 0, size, size);
      const data = imageData.data;
      const tr = ((color >> 16) & 0xff) / 255;
      const tg = ((color >> 8) & 0xff) / 255;
      const tb = (color & 0xff) / 255;
      for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.round(data[i] * tr);
        data[i + 1] = Math.round(data[i + 1] * tg);
        data[i + 2] = Math.round(data[i + 2] * tb);
      }
      ctx.putImageData(imageData, 0, 0);
    };
  });

  return (
    <canvas
      ref={canvasRef}
      width={props.size}
      height={props.size}
      class={props.class}
      style={{ width: `${props.size}px`, height: `${props.size}px`, display: 'block' }}
      aria-hidden="true"
    />
  );
}

function CartoonStar(props: { earned?: boolean; size?: number }) {
  const s = () => props.size ?? 26;
  return (
    <svg
      width={s()}
      height={s()}
      viewBox="0 0 64 64"
      class={`cartoon-star ${props.earned === false ? 'is-dim' : 'is-lit'}`}
      aria-hidden="true"
    >
      <path
        d="M32 5c1.8 0 3.4 1 4.2 2.6l6.2 12.6 13.9 2c1.8.3 3.2 1.5 3.8 3.2.5 1.7.1 3.6-1.2 4.8l-10 9.8 2.4 13.8c.3 1.8-.4 3.6-1.9 4.7-1.5 1.1-3.4 1.2-5 .4L32 52.4l-12.4 6.5c-1.6.8-3.5.7-5-.4-1.5-1.1-2.2-2.9-1.9-4.7l2.4-13.8-10-9.8c-1.3-1.2-1.7-3.1-1.2-4.8.6-1.7 2-2.9 3.8-3.2l13.9-2L27.8 7.6C28.6 6 30.2 5 32 5z"
        fill={props.earned === false ? 'rgba(255,255,255,0.28)' : '#ffe14d'}
        stroke="#ffffff"
        stroke-width="4.5"
        stroke-linejoin="round"
      />
    </svg>
  );
}

function StarGoalRow(props: { threeStar: number; twoStar: number; compact?: boolean }) {
  const goals = () => [
    { label: '✓', sub: '1' },
    { label: `${props.twoStar}s`, sub: '2' },
    { label: `${props.threeStar}s`, sub: '3' },
  ];
  return (
    <div class={`star-goal-row ${props.compact ? 'is-compact' : ''}`} aria-label="Star time goals">
      <For each={goals()}>
        {(g) => (
          <div class="star-goal-badge">
            <svg viewBox="0 0 64 64" class="star-goal-badge__svg" aria-hidden="true">
              <path
                d="M32 3l8.6 17.5 19.3 2.8-14 13.6 3.3 19.2L32 47l-17.2 9.1 3.3-19.2-14-13.6 19.3-2.8z"
                fill="#ffe14d"
                stroke="#ffffff"
                stroke-width="3.5"
                stroke-linejoin="round"
              />
            </svg>
            <span class="star-goal-badge__text">{g.label}</span>
          </div>
        )}
      </For>
    </div>
  );
}

function formatSec(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

function hexColor(c: number): string {
  return `#${c.toString(16).padStart(6, '0')}`;
}

export default function App() {
  let gameContainer!: HTMLDivElement;
  let phaserGame: Phaser.Game | null = null;
  const [aboutOpen, setAboutOpen] = createSignal(false);

  const showAuditBar = () =>
    devMode() &&
    ((activeScene() === SceneName.BubblePopScene && bubbleScreen() === 'play') ||
      (activeScene() === SceneName.ShapeRepairScene && shapeScreen() === 'play') ||
      (activeScene() === SceneName.MemoryOrderScene && orderScreen() === 'play') ||
      (activeScene() === SceneName.FeedAnimalsScene && feedScreen() === 'play') ||
      (activeScene() === SceneName.StinkySockScene && sockScreen() === 'play') ||
      (activeScene() === SceneName.DecorateScene && decorateScreen() === 'play') ||
      (activeScene() === SceneName.MakePieScene && pieScreen() === 'play') ||
      (activeScene() === SceneName.FishingScene && fishingScreen() === 'play') ||
      (activeScene() === SceneName.ZooScene && zooScreen() === 'play'));

  onMount(() => {
    const param = new URLSearchParams(window.location.search).get('game');
    const initialScene =
      param && VALID_GAMES.has(param)
        ? (param as SceneName)
        : SceneName.TitleScene;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const initW = gameContainer.clientWidth || window.innerWidth;
    const initH = gameContainer.clientHeight || window.innerHeight;
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: gameContainer,
      backgroundColor: '#33A5E7',
      render: {
        antialias: true,
        roundPixels: false,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scale: {
        width: Math.round(initW * dpr),
        height: Math.round(initH * dpr),
        mode: Phaser.Scale.NONE,
        zoom: 1 / dpr,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: 'arcade',
      },
    });

    game.scene.add(SceneName.TitleScene, TitleScene);
    game.scene.add(SceneName.ShapeRepairScene, ShapeRepairScene);
    game.scene.add(SceneName.BubblePopScene, BubblePopScene);
    game.scene.add(SceneName.MemoryOrderScene, MemoryOrderScene);
    game.scene.add(SceneName.FeedAnimalsScene, FeedAnimalsScene);
    game.scene.add(SceneName.StinkySockScene, StinkySockScene);
    game.scene.add(SceneName.DecorateScene, DecorateScene);
    game.scene.add(SceneName.MakePieScene, MakePieScene);
    game.scene.add(SceneName.FishingScene, FishingScene);
    game.scene.add(SceneName.ZooScene, ZooScene);

    phaserGame = game;
    registerGame(game);
    if (initialScene === SceneName.TitleScene) {
      game.scene.start(SceneName.TitleScene);
    } else {
      restoreFromUrl(window.location.search);
    }

    const onPopState = () => {
      handleBrowserBack();
    };
    const resizeToContainer = () => {
      const w = gameContainer.clientWidth || window.innerWidth;
      const h = gameContainer.clientHeight || window.innerHeight;
      game.scale.resize(Math.round(w * dpr), Math.round(h * dpr));
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('resize', resizeToContainer);
    const uninstallUiSfx = installUiClickSfx();

    createEffect(() => {
      showAuditBar();
      requestAnimationFrame(resizeToContainer);
    });

    onCleanup(() => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('resize', resizeToContainer);
      uninstallUiSfx();
      game.destroy(true);
    });
  });

  return (
    <div class="app-shell" classList={{ 'has-audit-bar': showAuditBar() }}>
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

            <button
              type="button"
              class="game-card game-card--order"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                launchScene(SceneName.MemoryOrderScene, {
                  x: rect.left,
                  y: rect.top,
                  width: rect.width,
                  height: rect.height,
                  variant: 'order',
                  image: '',
                });
              }}
            >
              <div class="game-card__art">
                <MemoryOrderTileArt />
              </div>
              <span class="game-card__label">Memory Order</span>
            </button>

            <button
              type="button"
              class="game-card game-card--feed"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                launchScene(SceneName.FeedAnimalsScene, {
                  x: rect.left,
                  y: rect.top,
                  width: rect.width,
                  height: rect.height,
                  variant: 'feed',
                  image: '',
                });
              }}
            >
              <div class="game-card__art">
                <FeedAnimalsTileArt />
              </div>
              <span class="game-card__label">Feed Animals</span>
            </button>

            <button
              type="button"
              class="game-card game-card--sock"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                launchScene(SceneName.StinkySockScene, {
                  x: rect.left,
                  y: rect.top,
                  width: rect.width,
                  height: rect.height,
                  variant: 'sock',
                  image: '',
                });
              }}
            >
              <div class="game-card__art">
                <StinkySockTileArt />
              </div>
              <span class="game-card__label">Stinky Stuff</span>
            </button>

            <button
              type="button"
              class="game-card game-card--decorate"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                launchScene(SceneName.DecorateScene, {
                  x: rect.left,
                  y: rect.top,
                  width: rect.width,
                  height: rect.height,
                  variant: 'decorate',
                  image: '',
                });
              }}
            >
              <div class="game-card__art">
                <DecorateTileArt />
              </div>
              <span class="game-card__label">Decorate!</span>
            </button>

            <button
              type="button"
              class="game-card game-card--pie"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                launchScene(SceneName.MakePieScene, {
                  x: rect.left,
                  y: rect.top,
                  width: rect.width,
                  height: rect.height,
                  variant: 'pie',
                  image: '',
                });
              }}
            >
              <div class="game-card__art">
                <MakePieTileArt />
              </div>
              <span class="game-card__label">Make Pies!</span>
            </button>

            <button
              type="button"
              class="game-card game-card--fishing"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                launchScene(SceneName.FishingScene, {
                  x: rect.left,
                  y: rect.top,
                  width: rect.width,
                  height: rect.height,
                  variant: 'fishing',
                  image: '',
                });
              }}
            >
              <div class="game-card__art">
                <FishingTileArt />
              </div>
              <span class="game-card__label">Go Fishing!</span>
            </button>

            <button
              type="button"
              class="game-card game-card--zoo"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                launchScene(SceneName.ZooScene, {
                  x: rect.left,
                  y: rect.top,
                  width: rect.width,
                  height: rect.height,
                  variant: 'zoo',
                  image: '',
                });
              }}
            >
              <div class="game-card__art">
                <ZooTileArt />
              </div>
              <span class="game-card__label">Zoo Escape!</span>
            </button>
          </section>


          <button
            type="button"
            class="title-info-btn"
            aria-label="App Info"
            onClick={() => setAboutOpen(true)}
          >
            ℹ
          </button>
        </main>
      </Show>

      <Show when={aboutOpen()}>
        <div class="victory-overlay" role="dialog" aria-modal="true" aria-label="About Bronley Games" onClick={() => setAboutOpen(false)}>
          <div class="settings-card" onClick={(e) => e.stopPropagation()}>
            <h2 class="settings-title">Bronley Games</h2>
            <p class="about-build-text">Build: {__BUILD_TIMESTAMP__}</p>
            <button
              type="button"
              class={`dev-mode-toggle ${devMode() ? 'is-active' : ''}`}
              onClick={() => setDevMode(!devMode())}
            >
              <span>🛠 Developer Mode</span>
              <span>{devMode() ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              class="settings-close-btn"
              onClick={() => setAboutOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      </Show>

      <Show when={activeScene() !== SceneName.TitleScene}>
        {(() => {
          const isPlaying = () =>
            (activeScene() === SceneName.BubblePopScene && bubbleScreen() === 'play') ||
            (activeScene() === SceneName.ShapeRepairScene && shapeScreen() === 'play') ||
            (activeScene() === SceneName.MemoryOrderScene && orderScreen() === 'play') ||
            (activeScene() === SceneName.FeedAnimalsScene && feedScreen() === 'play') ||
            (activeScene() === SceneName.StinkySockScene && sockScreen() === 'play') ||
            (activeScene() === SceneName.DecorateScene && decorateScreen() === 'play') ||
            (activeScene() === SceneName.MakePieScene && pieScreen() === 'play') ||
            (activeScene() === SceneName.FishingScene && fishingScreen() === 'play') ||
            (activeScene() === SceneName.ZooScene && zooScreen() === 'play');
          return (
            <div class="hud-top-left">
              <Show
                when={isPlaying()}
                fallback={
                  <button
                    type="button"
                    class="home-btn"
                    aria-label="Back"
                    onClick={() => {
                      if (activeScene() === SceneName.ShapeRepairScene && shapeScreen() === 'levels') {
                        backToShapeWorlds();
                      } else if (activeScene() === SceneName.BubblePopScene && bubbleScreen() === 'levels') {
                        backToBubbleWorlds();
                      } else if (activeScene() === SceneName.StinkySockScene && sockScreen() === 'levels') {
                        backToSockWorlds();
                      } else if (activeScene() === SceneName.DecorateScene && decorateScreen() === 'levels') {
                        backToDecorateWorlds();
                      } else if (activeScene() === SceneName.MakePieScene && pieScreen() === 'levels') {
                        backToPieWorlds();
                      } else if (activeScene() === SceneName.FishingScene && fishingScreen() === 'levels') {
                        backToFishingWorlds();
                      } else if (activeScene() === SceneName.ZooScene && zooScreen() === 'levels') {
                        backToZooWorlds();
                      } else {
                        launchScene(SceneName.TitleScene);
                      }
                    }}
                  >
                    <BackIcon size={20} />
                    <span>
                      {(activeScene() === SceneName.ShapeRepairScene && shapeScreen() === 'levels') ||
                      (activeScene() === SceneName.BubblePopScene && bubbleScreen() === 'levels') ||
                      (activeScene() === SceneName.StinkySockScene && sockScreen() === 'levels') ||
                      (activeScene() === SceneName.DecorateScene && decorateScreen() === 'levels') ||
                      (activeScene() === SceneName.MakePieScene && pieScreen() === 'levels') ||
                      (activeScene() === SceneName.FishingScene && fishingScreen() === 'levels') ||
                      (activeScene() === SceneName.ZooScene && zooScreen() === 'levels')
                        ? 'Worlds'
                        : 'Games'}
                    </span>
                  </button>
                }
              >
                <button
                  type="button"
                  class="pause-menu-btn"
                  aria-label="Open Game Menu"
                  onClick={() => setPauseMenuOpen(true)}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="4" y="5" width="16" height="3.2" rx="1.6" fill="currentColor" />
                    <rect x="4" y="10.4" width="16" height="3.2" rx="1.6" fill="currentColor" />
                    <rect x="4" y="15.8" width="16" height="3.2" rx="1.6" fill="currentColor" />
                  </svg>
                </button>
              </Show>

              <Show when={activeScene() === SceneName.BubblePopScene && bubbleScreen() === 'play' && bubbleScore()}>
                {(score) => (
                  <div class="bubble-score-readout" aria-live="polite">
                    <Show
                      when={score().targetColor != null}
                      fallback={<span class="bubble-score-readout__orb" aria-hidden="true" />}
                    >
                      <TintedBubbleCanvas color={score().targetColor!} size={26} />
                    </Show>
                    <span class="bubble-score-readout__value">
                      {score().infinite ? `${score().popped} ∞` : score().remaining}
                    </span>
                  </div>
                )}
              </Show>
            </div>
          );
        })()}
      </Show>

      <Show when={activeScene() === SceneName.BubblePopScene && bubbleScreen() === 'play' && bubbleScore()}>
        {(score) => {
          const lvl = () => getBubbleLevel(selectedBubbleLevelId());
          const misses = () => score().misses ?? 0;
          const currentStars = () => {
            if (misses() <= lvl().starMaxMisses[0]) return 3;
            if (misses() <= lvl().starMaxMisses[1]) return 2;
            return 1;
          };
          return (
            <div class="bubble-stars-hud" aria-label={`${currentStars()} stars, ${misses()} misses`}>
              <span class="bubble-stars-hud__stars">
                {[1, 2, 3].map((n) => (
                  <CartoonStar earned={currentStars() >= n} size={24} />
                ))}
              </span>
              <Show when={misses() > 0}>
                <span class="bubble-stars-hud__misses">✕ {misses()}</span>
              </Show>
            </div>
          );
        }}
      </Show>

      <Show when={activeScene() === SceneName.ShapeRepairScene && shapeScreen() === 'play'}>
        <button
          type="button"
          class="shape-timer-btn"
          onClick={() => startShapeLevel(selectedLevelId())}
          aria-label="Restart Level"
          title="Restart Level"
        >
          <span aria-hidden="true">⏱</span>
          <span>{formatSec(shapeTimerMs())}</span>
          <span class="shape-timer-btn__reset" aria-hidden="true">↺</span>
        </button>
      </Show>

      {/* Level Audit Bar (Prev / Next) — shown when Developer Mode is ON */}
      <Show when={showAuditBar()}>
        {(() => {
          const isBubble = () => activeScene() === SceneName.BubblePopScene;
          const isOrder = () => activeScene() === SceneName.MemoryOrderScene;
          const isFeed = () => activeScene() === SceneName.FeedAnimalsScene;
          const isSock = () => activeScene() === SceneName.StinkySockScene;
          const isDecorate = () => activeScene() === SceneName.DecorateScene;
          const isPie = () => activeScene() === SceneName.MakePieScene;
          const isFishing = () => activeScene() === SceneName.FishingScene;
          const isZoo = () => activeScene() === SceneName.ZooScene;
          const currentId = () =>
            isBubble()
              ? selectedBubbleLevelId()
              : isOrder()
                ? selectedOrderLevelId()
                : isFeed()
                  ? selectedFeedLevelId()
                  : isSock()
                    ? selectedSockLevelId()
                    : isDecorate()
                      ? selectedDecorateLevelId()
                      : isPie()
                        ? selectedPieLevelId()
                        : isFishing()
                          ? selectedFishingLevelId()
                          : isZoo()
                            ? selectedZooLevelId()
                            : selectedLevelId();
          const maxId = () =>
            isBubble()
              ? BUBBLE_LEVELS.length
              : isOrder()
                ? ORDER_LEVELS.length
                : isFeed()
                  ? FEED_LEVELS.length
                  : isSock()
                    ? SOCK_LEVELS.length
                    : isDecorate()
                      ? DECORATE_LEVELS.length
                      : isPie()
                        ? PIE_LEVELS.length
                        : isFishing()
                          ? FISHING_LEVELS.length
                          : isZoo()
                            ? ZOO_LEVELS.length
                            : SHAPE_LEVELS.length;
          const label = () => {
            if (isBubble()) {
              const l = getBubbleLevel(currentId());
              return `${l.worldId}-${l.levelNumber} · ${l.title}`;
            }
            if (isOrder()) {
              const l = getOrderLevel(currentId());
              return `${l.levelNumber} · ${l.title}`;
            }
            if (isFeed()) {
              const l = getFeedLevel(currentId());
              return `${l.levelNumber} · ${l.animalName}`;
            }
            if (isSock()) {
              const l = getSockLevel(currentId());
              return `${l.levelNumber} · ${l.title}`;
            }
            if (isDecorate()) {
              const l = getDecorateLevel(currentId());
              return `${l.levelNumber} · ${l.title}`;
            }
            if (isPie()) {
              const l = getPieLevel(currentId());
              return `${l.worldId}-${l.levelNumber} · ${l.title}`;
            }
            if (isFishing()) {
              const l = getFishingLevel(currentId());
              return `${l.worldId}-${l.levelInWorld} · ${l.title}`;
            }
            if (isZoo()) {
              const l = getZooLevel(currentId());
              return `${l.worldId}-${l.levelInWorld} · ${l.title}`;
            }
            const l = getShapeLevel(currentId());
            return `${l.worldId}-${l.levelNumber} · ${l.title}`;
          };
          const go = (delta: number) => {
            const next = Math.max(1, Math.min(maxId(), currentId() + delta));
            if (next === currentId()) return;
            if (isBubble()) startBubbleLevel(next);
            else if (isOrder()) startOrderLevel(next);
            else if (isFeed()) startFeedLevel(next);
            else if (isSock()) startSockLevel(next);
            else if (isDecorate()) startDecorateLevel(next);
            else if (isPie()) startPieLevel(next);
            else if (isFishing()) startFishingLevel(next);
            else if (isZoo()) startZooLevel(next);
            else startShapeLevel(next);
          };
          return (
            <div class="audit-level-bar">
              <button
                type="button"
                class="audit-level-bar__btn"
                disabled={currentId() <= 1}
                onClick={() => go(-1)}
                aria-label="Previous Level"
              >
                ◀
              </button>
              <span class="audit-level-bar__label">{label()}</span>
              <button
                type="button"
                class="audit-level-bar__btn"
                disabled={currentId() >= maxId()}
                onClick={() => go(1)}
                aria-label="Next Level"
              >
                ▶
              </button>
            </div>
          );
        })()}
      </Show>

      {/* Side Nav Menu Drawer */}
      <Show when={pauseMenuOpen()}>
        {(() => {
          const isBubble = () => activeScene() === SceneName.BubblePopScene;
          const isOrder = () => activeScene() === SceneName.MemoryOrderScene;
          const isFeed = () => activeScene() === SceneName.FeedAnimalsScene;
          const isSock = () => activeScene() === SceneName.StinkySockScene;
          const isDecorate = () => activeScene() === SceneName.DecorateScene;
          const isPie = () => activeScene() === SceneName.MakePieScene;
          const isFishing = () => activeScene() === SceneName.FishingScene;
          const isZoo = () => activeScene() === SceneName.ZooScene;
          const bLevel = () => getBubbleLevel(selectedBubbleLevelId());
          const bWorld = () => BUBBLE_WORLDS.find((w) => w.id === bLevel().worldId) ?? BUBBLE_WORLDS[0];
          const sLevel = () => getShapeLevel(selectedLevelId());
          const sWorld = () => SHAPE_WORLDS.find((w) => w.id === sLevel().worldId) ?? SHAPE_WORLDS[0];
          const oLevel = () => getOrderLevel(selectedOrderLevelId());
          const fLevel = () => getFeedLevel(selectedFeedLevelId());
          const kLevel = () => getSockLevel(selectedSockLevelId());
          const dLevel = () => getDecorateLevel(selectedDecorateLevelId());
          const pLevel = () => getPieLevel(selectedPieLevelId());
          const gLevel = () => getFishingLevel(selectedFishingLevelId());
          const zLevel = () => getZooLevel(selectedZooLevelId());

          return (
            <div class="side-nav-backdrop" onClick={() => setPauseMenuOpen(false)}>
              <aside
                class="side-nav-drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Game Menu"
                onClick={(e) => e.stopPropagation()}
              >
                <div class="side-nav-header">
                  <div class="side-nav-world">
                    {isBubble()
                      ? `${bWorld().emoji} ${bWorld().name}`
                      : isOrder()
                        ? `🧠 Memory Order`
                        : isFeed()
                          ? `🍌 Feed the Animals`
                          : isSock()
                            ? `🧦 Stinky Sock`
                            : isDecorate()
                              ? `🎄 Decorate!`
                              : isPie()
                                ? `🥧 Make Pies!`
                                : isFishing()
                                  ? `🎣 Go Fishing!`
                                  : isZoo()
                                    ? `🦁 Zoo Escape!`
                                    : `${sWorld().emoji} ${sWorld().name}`}
                  </div>
                  <div class="side-nav-level">
                    {isBubble()
                      ? `${bLevel().worldId}-${bLevel().levelNumber} · ${bLevel().title}`
                      : isOrder()
                        ? `Level ${oLevel().levelNumber} · ${oLevel().title}`
                        : isFeed()
                          ? `Level ${fLevel().levelNumber} · ${fLevel().animalName}`
                          : isSock()
                            ? `Level ${kLevel().levelNumber} · ${kLevel().title}`
                            : isDecorate()
                              ? `Level ${dLevel().levelNumber} · ${dLevel().title}`
                              : isPie()
                                ? `Level ${pLevel().levelNumber} · ${pLevel().title}`
                                : isFishing()
                                  ? `Level ${gLevel().worldId}-${gLevel().levelInWorld} · ${gLevel().title}`
                                  : isZoo()
                                    ? `Level ${zLevel().worldId}-${zLevel().levelInWorld} · ${zLevel().title}`
                                    : `${sLevel().worldId}-${sLevel().levelNumber} · ${sLevel().title}`}
                  </div>
                </div>

                <div class="side-nav-objective">
                  <Show
                    when={isBubble()}
                    fallback={
                      <Show
                        when={isOrder()}
                        fallback={
                          <Show
                            when={isFeed()}
                            fallback={
                              <Show
                                when={isSock()}
                                fallback={
                                  <Show
                                    when={isDecorate()}
                                    fallback={
                                      <Show
                                        when={isPie()}
                                        fallback={
                                          <div class="side-nav-obj-text side-nav-obj-text--full">
                                            <StarGoalRow
                                              threeStar={sLevel().starTimes[0]}
                                              twoStar={sLevel().starTimes[1]}
                                              compact
                                            />
                                          </div>
                                        }
                                      >
                                        <div class="side-nav-obj-text side-nav-obj-text--full">
                                          <span>
                                            {PIE_WORLDS.find((w) => w.id === pLevel().worldId)?.name ?? 'Make Pies!'}
                                          </span>
                                          <span class="side-nav-obj-sub">{pLevel().pieName}</span>
                                        </div>
                                      </Show>
                                    }
                                  >
                                    <div class="side-nav-obj-text side-nav-obj-text--full">
                                      <span>
                                        {DECORATE_WORLDS.find((w) => w.id === dLevel().worldId)?.name ?? 'Decorate!'}
                                      </span>
                                      <span class="side-nav-obj-sub">{dLevel().storyText}</span>
                                    </div>
                                  </Show>
                                }
                              >
                                <div class="side-nav-obj-text side-nav-obj-text--full">
                                  <span>{kLevel().themeLabel}</span>
                                  <span class="side-nav-obj-sub">
                                    Stuff {kLevel().targets.length} stinky items
                                  </span>
                                </div>
                              </Show>
                            }
                          >
                            <div class="side-nav-obj-text side-nav-obj-text--full">
                              <span>{fLevel().habitat}</span>
                              <span class="side-nav-obj-sub">
                                Feed {fLevel().cravings.length} snacks
                              </span>
                            </div>
                          </Show>
                        }
                      >
                        <div class="side-nav-obj-text side-nav-obj-text--full">
                          <span>{oLevel().categoryLabel}</span>
                          <span class="side-nav-obj-sub">
                            {oLevel().sequence.length} items in order
                          </span>
                        </div>
                      </Show>
                    }
                  >
                    <Show when={bLevel().targetColor != null}>
                      <TintedBubbleCanvas color={bLevel().targetColor!} size={42} />
                    </Show>
                    <div class="side-nav-obj-text">
                      <span>{MODIFIER_LABELS[bLevel().modifier] ?? '🫧 Pop Bubbles'}</span>
                      <span class="side-nav-obj-sub">
                        {bubbleScore()?.remaining ?? bLevel().bubbleCount} left
                      </span>
                    </div>
                  </Show>
                </div>

                <Show when={isBubble()}>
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
                </Show>

                <div class="side-nav-actions">
                  <button
                    type="button"
                    class="side-nav-btn side-nav-btn--resume"
                    onClick={() => setPauseMenuOpen(false)}
                  >
                    <span aria-hidden="true">▶</span> Resume
                  </button>
                  <button
                    type="button"
                    class="side-nav-btn side-nav-btn--restart"
                    onClick={() => {
                      if (isBubble()) {
                        startBubbleLevel(selectedBubbleLevelId());
                      } else if (isOrder()) {
                        startOrderLevel(selectedOrderLevelId());
                      } else if (isFeed()) {
                        startFeedLevel(selectedFeedLevelId());
                      } else if (isSock()) {
                        startSockLevel(selectedSockLevelId());
                      } else if (isDecorate()) {
                        startDecorateLevel(selectedDecorateLevelId());
                      } else if (isPie()) {
                        startPieLevel(selectedPieLevelId());
                      } else if (isFishing()) {
                        startFishingLevel(selectedFishingLevelId());
                      } else if (isZoo()) {
                        startZooLevel(selectedZooLevelId());
                      } else {
                        startShapeLevel(selectedLevelId());
                      }
                    }}
                  >
                    <span aria-hidden="true">🔁</span> Restart
                  </button>
                  <button
                    type="button"
                    class="side-nav-btn side-nav-btn--levels"
                    onClick={() => {
                      setPauseMenuOpen(false);
                      if (isBubble()) {
                        backToBubbleLevels();
                      } else if (isOrder()) {
                        backToOrderLevels();
                      } else if (isFeed()) {
                        backToFeedLevels();
                      } else if (isSock()) {
                        backToSockLevels();
                      } else if (isDecorate()) {
                        backToDecorateLevels();
                      } else if (isPie()) {
                        backToPieLevels();
                      } else if (isFishing()) {
                        backToFishingLevels();
                      } else if (isZoo()) {
                        backToZooLevels();
                      } else {
                        backToShapeLevels();
                      }
                    }}
                  >
                    <BackIcon size={20} /> Back
                  </button>
                </div>
              </aside>
            </div>
          );
        })()}
      </Show>

      {/* Bubble World Picker */}
      <Show when={activeScene() === SceneName.BubblePopScene && bubbleScreen() === 'worlds'}>
        <div class="shape-browser-overlay">
          <div class="shape-browser-header">
            <h2 class="shape-browser-title">Pick a World</h2>
            <div class="total-stars-pill">
              ⭐ {Object.values(bubbleProgress()).reduce((sum, p) => sum + p.stars, 0)} / {BUBBLE_LEVELS.length * 3}
            </div>
          </div>

          <div class="worlds-grid">
            <For each={BUBBLE_WORLDS}>
              {(world) => {
                const worldLevels = getBubbleWorldLevels(world.id);
                const totalStars = () =>
                  Object.values(bubbleProgress()).reduce((sum, p) => sum + p.stars, 0);
                const worldStars = () =>
                  worldLevels.reduce((s, l) => s + (bubbleProgress()[l.id]?.stars ?? 0), 0);
                const starsNeeded = () => 0;
                const unlocked = () => true;
                return (
                  <button
                    type="button"
                    class={`world-card ${world.themeClass} ${!unlocked() ? 'is-locked' : ''}`}
                    disabled={!unlocked()}
                    onClick={() => openBubbleWorld(world.id)}
                  >
                    <span class="world-card__emoji" aria-hidden="true">
                      {unlocked() ? world.emoji : '🔒'}
                    </span>
                    <span class="world-card__name">{world.name}</span>
                    <Show
                      when={unlocked()}
                      fallback={
                        <span class="world-card__lock-reason">
                          Need {starsNeeded()} more ⭐
                        </span>
                      }
                    >
                      <span class="world-card__stars">⭐ {worldStars()} / {worldLevels.length * 3}</span>
                    </Show>
                  </button>
                );
              }}
            </For>
          </div>

        </div>
      </Show>

      {/* Bubble Level Picker */}
      <Show when={activeScene() === SceneName.BubblePopScene && bubbleScreen() === 'levels'}>
        {(() => {
          const world = () => BUBBLE_WORLDS.find((w) => w.id === selectedBubbleWorldId()) ?? BUBBLE_WORLDS[0];
          const levels = () => getBubbleWorldLevels(selectedBubbleWorldId());
          return (
            <div class="shape-browser-overlay">
              <div class="shape-browser-header">
                <h2 class="shape-browser-title">
                  {world().emoji} {world().name}
                </h2>
              </div>

              <div class="levels-grid">
                <For each={levels()}>
                  {(lvl) => {
                    const prog = () => bubbleProgress()[lvl.id];
                    const unlocked = () => true;
                    return (
                      <button
                        type="button"
                        class={`level-tile ${world().themeClass} ${!unlocked() ? 'is-locked' : ''}`}
                        disabled={!unlocked()}
                        onClick={() => startBubbleLevel(lvl.id)}
                      >
                        <Show
                          when={unlocked()}
                          fallback={
                            <>
                              <span class="level-tile__lock" aria-hidden="true">🔒</span>
                              <span class="level-tile__lock-reason">Beat {lvl.levelNumber - 1}</span>
                            </>
                          }
                        >
                          <span class="level-tile__num">{lvl.levelNumber}</span>
                          <span class="level-tile__title">{lvl.title}</span>
                          <span class="level-tile__stars">
                            {[1, 2, 3].map((n) => (
                              <CartoonStar earned={(prog()?.stars ?? 0) >= n} size={28} />
                            ))}
                          </span>
                          <Show when={prog()}>
                            {(p) => <span class="level-tile__time">{p().bestMisses} miss</span>}
                          </Show>
                        </Show>
                      </button>
                    );
                  }}
                </For>
              </div>
            </div>
          );
        })()}
      </Show>

      {/* Visual Target-Color Start Modal (only shows what TO pop ✓) */}
      <Show when={activeScene() === SceneName.BubblePopScene && bubbleScreen() === 'play' && bubbleReadyOpen()}>
        {(() => {
          const lvl = () => getBubbleLevel(selectedBubbleLevelId());
          const styleInfo = () => STYLE_OBJECTIVES[lvl().bubbleStyle] ?? { icon: '🫧', label: 'Bubbles' };
          const targetTextureKey = () =>
            lvl().bubbleStyle === 'bubble' ? 'bubble' : `style-${lvl().bubbleStyle}`;
          const targetDisplayColor = () => lvl().targetColor ?? lvl().colors[0];
          const hasNegatives = () =>
            lvl().modifier === 'civilians' || lvl().modifier === 'colormatch';
          const decoyColor = () => {
            const c = lvl().colors.find((col) => col !== lvl().targetColor);
            if (c !== undefined) return c;
            return lvl().targetColor === 0xe6194b ? 0x4363d8 : 0xe6194b;
          };
          const civTextureKey = () =>
            lvl().civilianStyle === 'smiley' ? 'bubble' : `civ-${lvl().civilianStyle}`;
          return (
            <div class="victory-overlay" role="dialog" aria-modal="true" aria-label={lvl().title}>
              <div class="victory-card">
                <button
                  type="button"
                  class="victory-home-btn"
                  aria-label="Back to Levels"
                  onClick={() => backToBubbleLevels()}
                >
                  <BackIcon size={24} />
                </button>
                <div
                  style={{
                    display: 'flex',
                    'align-items': 'center',
                    'justify-content': 'center',
                    gap: '20px',
                    'flex-wrap': 'wrap',
                  }}
                >
                  <div class="target-bubble-showcase" aria-hidden="true">
                    <GameSpriteCanvas
                      getGame={() => phaserGame}
                      textureKey={targetTextureKey()}
                      color={targetDisplayColor()}
                      size={112}
                    />
                    <span class="target-bubble-showcase__count target-bubble-showcase__count--overlay">
                      {lvl().bubbleCount}
                    </span>
                    <span class="target-bubble-showcase__check">✓</span>
                  </div>

                  <Show when={hasNegatives()}>
                    <div class="target-bubble-showcase" aria-hidden="true">
                      <Show
                        when={lvl().modifier === 'civilians'}
                        fallback={
                          <GameSpriteCanvas
                            getGame={() => phaserGame}
                            textureKey={targetTextureKey()}
                            color={decoyColor()}
                            size={96}
                            forbid
                          />
                        }
                      >
                        <GameSpriteCanvas
                          getGame={() => phaserGame}
                          textureKey={civTextureKey()}
                          color={lvl().civilianStyle === 'smiley' ? lvl().colors[0] : undefined}
                          drawSmileyFace={lvl().civilianStyle === 'smiley'}
                          size={96}
                          forbid
                        />
                      </Show>
                    </div>
                  </Show>
                </div>
                <p style={{ margin: '8px 0 0', 'font-weight': '800', 'font-size': '1.15rem', color: '#fff' }}>
                  {lvl().targetColor != null
                    ? `Collect ${lvl().bubbleCount} of this color`
                    : `Collect ${lvl().bubbleCount} ${styleInfo().label}`}
                </p>
                <div class="victory-actions">
                  <button
                    type="button"
                    class="play-again-btn"
                    onClick={() => setBubbleReadyOpen(false)}
                  >
                    <span aria-hidden="true">▶</span> Start!
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </Show>

      {/* Bubble Level Complete Modal */}
      <Show when={bubbleLevelResult()}>
        {(res) => (
          <LevelCompleteModal
            stars={res().stars}
            title={`Round ${getBubbleLevel(res().levelId).levelNumber} Clear!`}
            subtitle={`🎯 ${res().misses} ${res().misses === 1 ? 'miss' : 'misses'}`}
            isNewBest={res().isNewBest}
            hasNext={res().hasNext}
            onBack={() => backToBubbleLevels()}
            onNext={() => startBubbleLevel(res().levelId + 1)}
            onReplay={() => startBubbleLevel(res().levelId)}
          />
        )}
      </Show>

      {/* World Picker */}
      <Show when={activeScene() === SceneName.ShapeRepairScene && shapeScreen() === 'worlds'}>
        <div class="shape-browser-overlay">
          <div class="shape-browser-header">
            <h2 class="shape-browser-title">Pick a World</h2>
            <div class="total-stars-pill">
              ⭐ {Object.values(shapeProgress()).reduce((sum, p) => sum + p.stars, 0)} / {SHAPE_LEVELS.length * 3}
            </div>
          </div>

          <div class="worlds-grid">
            <For each={SHAPE_WORLDS}>
              {(world) => {
                const worldLevels = getWorldLevels(world.id);
                const totalStars = () =>
                  Object.values(shapeProgress()).reduce((sum, p) => sum + p.stars, 0);
                const worldStars = () =>
                  worldLevels.reduce((s, l) => s + (shapeProgress()[l.id]?.stars ?? 0), 0);
                const starsNeeded = () => 0;
                const unlocked = () => true;
                return (
                  <button
                    type="button"
                    class={`world-card ${world.themeClass} ${!unlocked() ? 'is-locked' : ''}`}
                    disabled={!unlocked()}
                    onClick={() => openShapeWorld(world.id)}
                  >
                    <span class="world-card__emoji" aria-hidden="true">
                      {unlocked() ? world.emoji : '🔒'}
                    </span>
                    <span class="world-card__name">{world.name}</span>
                    <Show
                      when={unlocked()}
                      fallback={
                        <span class="world-card__lock-reason">
                          Need {starsNeeded()} more ⭐
                        </span>
                      }
                    >
                      <span class="world-card__stars">⭐ {worldStars()} / {worldLevels.length * 3}</span>
                    </Show>
                  </button>
                );
              }}
            </For>
          </div>

        </div>
      </Show>

      {/* Level Picker */}
      <Show when={activeScene() === SceneName.ShapeRepairScene && shapeScreen() === 'levels'}>
        {(() => {
          const world = () => SHAPE_WORLDS.find((w) => w.id === selectedWorldId()) ?? SHAPE_WORLDS[0];
          const levels = () => getWorldLevels(selectedWorldId());
          return (
            <div class="shape-browser-overlay">
              <div class="shape-browser-header">
                <h2 class="shape-browser-title">
                  {world().emoji} {world().name}
                </h2>
              </div>

              <div class="levels-grid">
                <For each={levels()}>
                  {(lvl) => {
                    const prog = () => shapeProgress()[lvl.id];
                    const unlocked = () => true;
                    return (
                      <button
                        type="button"
                        class={`level-tile ${world().themeClass} ${!unlocked() ? 'is-locked' : ''}`}
                        disabled={!unlocked()}
                        onClick={() => startShapeLevel(lvl.id)}
                      >
                        <Show
                          when={unlocked()}
                          fallback={
                            <>
                              <span class="level-tile__lock" aria-hidden="true">🔒</span>
                              <span class="level-tile__lock-reason">Beat {lvl.levelNumber - 1}</span>
                            </>
                          }
                        >
                          <span class="level-tile__num">{lvl.levelNumber}</span>
                          <span class="level-tile__title">{lvl.title}</span>
                          <span class="level-tile__stars">
                            {[1, 2, 3].map((n) => (
                              <CartoonStar earned={(prog()?.stars ?? 0) >= n} size={28} />
                            ))}
                          </span>
                          <Show when={prog()}>
                            {(p) => <span class="level-tile__time">{formatSec(p().bestTimeMs)}</span>}
                          </Show>
                        </Show>
                      </button>
                    );
                  }}
                </For>
              </div>
            </div>
          );
        })()}
      </Show>

      {/* Start Level Modal */}
      <Show when={activeScene() === SceneName.ShapeRepairScene && shapeScreen() === 'play' && shapeReadyOpen()}>
        {(() => {
          const lvl = () => getShapeLevel(selectedLevelId());
          return (
            <div class="victory-overlay" role="dialog" aria-modal="true" aria-label="Ready to Start">
              <div class="victory-card">
                <button
                  type="button"
                  class="victory-home-btn"
                  aria-label="Back to Levels"
                  onClick={() => backToShapeLevels()}
                >
                  <BackIcon size={24} />
                </button>
                <div class="ready-badge">Round {lvl().levelNumber}</div>
                <h2 class="victory-title">{lvl().title}</h2>
                <StarGoalRow
                  threeStar={lvl().starTimes[0]}
                  twoStar={lvl().starTimes[1]}
                />
                <div class="victory-actions">
                  <button
                    type="button"
                    class="play-again-btn"
                    onClick={beginShapeLevelTimer}
                  >
                    <span aria-hidden="true">▶</span> Start!
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </Show>

      {/* Optional sticker picker after completing shapes (tap shape to stamp, drag stickers to move!) */}
      <Show when={activeScene() === SceneName.ShapeRepairScene && shapeScreen() === 'play' && shapeAllDone() && !shapeReadyOpen() && !shapeLevelResult()}>
        {(() => {
          const STICKERS = ['⭐', '❤️', '😎', '🌈', '🌸', '🦋', '🎉'];
          const [activeSticker, setActiveSticker] = createSignal(STICKERS[0]);
          return (
            <div class="shape-sticker-bar" role="group" aria-label="Optional stickers">
              <For each={STICKERS}>
                {(emoji) => (
                  <button
                    type="button"
                    class={`shape-sticker-btn ${activeSticker() === emoji ? 'is-active' : ''}`}
                    aria-label={`Select ${emoji} sticker`}
                    onClick={() => {
                      setActiveSticker(emoji);
                      const scene = phaserGame?.scene.getScene(SceneName.ShapeRepairScene) as ShapeRepairScene | undefined;
                      scene?.setSelectedSticker(emoji);
                    }}
                  >
                    {emoji}
                  </button>
                )}
              </For>
              <button
                type="button"
                class="shape-sticker-done-btn"
                onClick={() => completeShapeLevel()}
              >
                Done! →
              </button>
            </div>
          );
        })()}
      </Show>

      {/* Shape Level Complete Modal */}
      <Show when={shapeLevelResult()}>
        {(res) => (
          <LevelCompleteModal
            stars={res().stars}
            title={`Round ${getShapeLevel(res().levelId).levelNumber} Clear!`}
            subtitle={`⏱ ${formatSec(res().timeMs)}`}
            isNewBest={res().isNewBest}
            hasNext={res().hasNext}
            onBack={() => backToShapeLevels()}
            onNext={() => startShapeLevel(res().levelId + 1)}
            onReplay={() => startShapeLevel(res().levelId)}
          />
        )}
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

      <Show when={activeScene() === SceneName.MemoryOrderScene}>
        <MemoryOrderView />
      </Show>

      <Show when={activeScene() === SceneName.FeedAnimalsScene}>
        <FeedAnimalsView />
      </Show>

      <Show when={activeScene() === SceneName.StinkySockScene}>
        <StinkySockView />
      </Show>

      <Show when={activeScene() === SceneName.DecorateScene}>
        <DecorateView />
      </Show>

      <Show when={activeScene() === SceneName.MakePieScene}>
        <MakePieView />
      </Show>

      <Show when={activeScene() === SceneName.FishingScene}>
        <FishingView />
      </Show>

      <Show when={activeScene() === SceneName.ZooScene}>
        <ZooView />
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
            <Show
              when={tile().info.variant === 'order'}
              fallback={
                <Show
                  when={tile().info.variant === 'feed'}
                  fallback={
                    <Show
                      when={tile().info.variant === 'sock'}
                      fallback={
                        <Show
                          when={tile().info.variant === 'decorate'}
                          fallback={
                            <Show
                              when={tile().info.variant === 'pie'}
                              fallback={
                                <Show
                                  when={tile().info.variant === 'fishing'}
                                  fallback={
                                    <Show
                                      when={tile().info.variant === 'zoo'}
                                      fallback={<img src={tile().info.image} alt="" draggable={false} />}
                                    >
                                      <ZooTileArt />
                                    </Show>
                                  }
                                >
                                  <FishingTileArt />
                                </Show>
                              }
                            >
                              <MakePieTileArt />
                            </Show>
                          }
                        >
                          <DecorateTileArt />
                        </Show>
                      }
                    >
                      <StinkySockTileArt />
                    </Show>
                  }
                >
                  <FeedAnimalsTileArt />
                </Show>
              }
            >
              <MemoryOrderTileArt />
            </Show>
          </div>
        )}
      </Show>
    </div>
  );
}
