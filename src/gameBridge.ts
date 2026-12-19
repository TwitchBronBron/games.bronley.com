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
import {
  BUBBLE_LEVELS,
  calculateBubbleStars,
  getBubbleLevel,
  loadBubbleProgress,
  saveBubbleLevelResult,
  type BubbleLevelProgress,
} from './bubbleLevels';
import {
  calculateOrderStars,
  getOrderLevel,
  loadOrderProgress,
  ORDER_LEVELS,
  saveOrderLevelResult,
  type OrderLevelProgress,
} from './orderLevels';
import {
  calculateFeedStars,
  calculateGoatStars,
  FEED_LEVELS,
  getFeedLevel,
  loadFeedProgress,
  saveFeedGoatResult,
  saveFeedLevelResult,
  type FeedLevelProgress,
} from './feedLevels';
import {
  calculateSockStars,
  getSockLevel,
  loadSockProgress,
  saveSockLevelResult,
  SOCK_LEVELS,
  type SockLevelProgress,
} from './sockLevels';
import {
  calculateDecorateStars,
  DECORATE_LEVELS,
  getDecorateLevel,
  loadDecorateProgress,
  saveDecorateLevelResult,
  type DecorateLevelProgress,
} from './decorateLevels';
import {
  calculatePieStars,
  getPieLevel,
  loadPieProgress,
  PIE_LEVELS,
  savePieLevelResult,
  type PieLevelProgress,
} from './pieLevels';
import {
  calculateFishingStars,
  FISHING_LEVELS,
  getFishingLevel,
  loadFishingProgress,
  saveFishingLevelResult,
  type FishingLevelProgress,
} from './fishingLevels';
import {
  calculateZooStars,
  getZooLevel,
  loadZooProgress,
  saveZooLevelResult,
  ZOO_LEVELS,
  type ZooLevelProgress,
} from './zooLevels';

export interface BubbleScoreState {
  remaining: number;
  popped: number;
  infinite: boolean;
  misses?: number;
  targetColor?: number;
}

export interface BubbleLevelResult {
  levelId: number;
  misses: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

export interface ZoomTileInfo {
  x: number;
  y: number;
  width: number;
  height: number;
  variant: 'bubbles' | 'shapes' | 'order' | 'feed' | 'sock' | 'decorate' | 'pie' | 'fishing' | 'zoo';
  image: string;
}

export interface PieLevelResult {
  levelId: number;
  misses: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

export interface DecorateLevelResult {
  levelId: number;
  misses: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

export interface SockLevelResult {
  levelId: number;
  misses: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

export interface FeedLevelResult {
  levelId: number;
  misses: number;
  fedCount?: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

export interface OrderLevelResult {
  levelId: number;
  misses: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

export type ShapeScreen = 'worlds' | 'levels' | 'play';

export interface ShapeLevelResult {
  levelId: number;
  timeMs: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

const DEV_MODE_STORAGE_KEY = 'bronleyGames_devMode';

function loadDevMode(): boolean {
  try {
    return localStorage.getItem(DEV_MODE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

const [devMode, setDevModeSignal] = createSignal<boolean>(loadDevMode());

export function setDevMode(enabled: boolean) {
  setDevModeSignal(enabled);
  try {
    localStorage.setItem(DEV_MODE_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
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
const [shapeAllDone, setShapeAllDone] = createSignal(false);
const [shapeTimerMs, setShapeTimerMs] = createSignal(0);
const [shapeTimerRunning, setShapeTimerRunning] = createSignal(false);
const [shapeLevelResult, setShapeLevelResult] = createSignal<ShapeLevelResult | null>(null);

// Bubble Worlds & Levels state
const [bubbleScreen, setBubbleScreen] = createSignal<ShapeScreen>('worlds');
const [selectedBubbleWorldId, setSelectedBubbleWorldId] = createSignal<number>(1);
const [selectedBubbleLevelId, setSelectedBubbleLevelId] = createSignal<number>(1);
const [bubbleProgress, setBubbleProgress] = createSignal<Record<number, BubbleLevelProgress>>(loadBubbleProgress());
const [bubbleReadyOpen, setBubbleReadyOpen] = createSignal(false);
const [bubbleLevelResult, setBubbleLevelResult] = createSignal<BubbleLevelResult | null>(null);
const [pauseMenuOpen, setPauseMenuOpen] = createSignal(false);

// Memory Order state
const [orderScreen, setOrderScreen] = createSignal<'levels' | 'play'>('levels');
const [selectedOrderLevelId, setSelectedOrderLevelId] = createSignal<number>(1);
const [orderProgress, setOrderProgress] = createSignal<Record<number, OrderLevelProgress>>(loadOrderProgress());
const [orderLevelResult, setOrderLevelResult] = createSignal<OrderLevelResult | null>(null);
const [orderPlayKey, setOrderPlayKey] = createSignal<number>(0);

// Feed the Animals state
const [feedScreen, setFeedScreen] = createSignal<'levels' | 'play'>('levels');
const [selectedFeedLevelId, setSelectedFeedLevelId] = createSignal<number>(1);
const [feedProgress, setFeedProgress] = createSignal<Record<number, FeedLevelProgress>>(loadFeedProgress());
const [feedLevelResult, setFeedLevelResult] = createSignal<FeedLevelResult | null>(null);
const [feedPlayKey, setFeedPlayKey] = createSignal<number>(0);

// Stinky Sock state
const [sockScreen, setSockScreen] = createSignal<ShapeScreen>('worlds');
const [selectedSockWorldId, setSelectedSockWorldId] = createSignal<number>(1);
const [selectedSockLevelId, setSelectedSockLevelId] = createSignal<number>(1);
const [sockProgress, setSockProgress] = createSignal<Record<number, SockLevelProgress>>(loadSockProgress());
const [sockLevelResult, setSockLevelResult] = createSignal<SockLevelResult | null>(null);
const [sockPlayKey, setSockPlayKey] = createSignal<number>(0);

// Decorate! state
const [decorateScreen, setDecorateScreen] = createSignal<ShapeScreen>('worlds');
const [selectedDecorateWorldId, setSelectedDecorateWorldId] = createSignal<number>(1);
const [selectedDecorateLevelId, setSelectedDecorateLevelId] = createSignal<number>(1);
const [decorateProgress, setDecorateProgress] = createSignal<Record<number, DecorateLevelProgress>>(
  loadDecorateProgress()
);
const [decorateLevelResult, setDecorateLevelResult] = createSignal<DecorateLevelResult | null>(null);
const [decoratePlayKey, setDecoratePlayKey] = createSignal<number>(0);

// Make Pies! state
const [pieScreen, setPieScreen] = createSignal<ShapeScreen>('worlds');
const [selectedPieWorldId, setSelectedPieWorldId] = createSignal<number>(1);
const [selectedPieLevelId, setSelectedPieLevelId] = createSignal<number>(1);
const [pieProgress, setPieProgress] = createSignal<Record<number, PieLevelProgress>>(loadPieProgress());
const [pieLevelResult, setPieLevelResult] = createSignal<PieLevelResult | null>(null);
const [piePlayKey, setPiePlayKey] = createSignal<number>(0);

// Fishing! state
export interface FishingLevelResult {
  levelId: number;
  mistakes: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

const [fishingScreen, setFishingScreen] = createSignal<ShapeScreen>('worlds');
const [selectedFishingWorldId, setSelectedFishingWorldId] = createSignal<number>(1);
const [selectedFishingLevelId, setSelectedFishingLevelId] = createSignal<number>(1);
const [fishingProgress, setFishingProgress] = createSignal<Record<number, FishingLevelProgress>>(loadFishingProgress());
const [fishingLevelResult, setFishingLevelResult] = createSignal<FishingLevelResult | null>(null);
const [fishingPlayKey, setFishingPlayKey] = createSignal<number>(0);

// Zoo Escape! state
export interface ZooLevelResult {
  levelId: number;
  mistakes: number;
  stars: number;
  isNewBest: boolean;
  hasNext: boolean;
}

const [zooScreen, setZooScreen] = createSignal<ShapeScreen>('worlds');
const [selectedZooWorldId, setSelectedZooWorldId] = createSignal<number>(1);
const [selectedZooLevelId, setSelectedZooLevelId] = createSignal<number>(1);
const [zooProgress, setZooProgress] = createSignal<Record<number, ZooLevelProgress>>(loadZooProgress());
const [zooLevelResult, setZooLevelResult] = createSignal<ZooLevelResult | null>(null);
const [zooPlayKey, setZooPlayKey] = createSignal<number>(0);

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

function buildNavUrl(params: { game?: SceneName | null; world?: number | null; level?: number | null }): string {
  const url = new URL(window.location.href);
  if (params.game && params.game !== SceneName.TitleScene) {
    url.searchParams.set('game', params.game);
  } else {
    url.searchParams.delete('game');
  }
  if (params.world != null) {
    url.searchParams.set('world', String(params.world));
  } else {
    url.searchParams.delete('world');
  }
  if (params.level != null) {
    url.searchParams.set('level', String(params.level));
  } else {
    url.searchParams.delete('level');
  }
  return url.toString();
}

function pushNavState(
  state: Record<string, unknown>,
  params: { game?: SceneName | null; world?: number | null; level?: number | null },
  replace = false
) {
  if (typeof window === 'undefined') return;
  const fullState = { ...state, inApp: true };
  if (replace) {
    window.history.replaceState(fullState, '', buildNavUrl(params));
  } else {
    window.history.pushState(fullState, '', buildNavUrl(params));
  }
}

function stepBackOrReplace(
  fallbackState: Record<string, unknown>,
  fallbackParams: { game?: SceneName | null; world?: number | null; level?: number | null }
) {
  if (typeof window === 'undefined') return;
  if ((window.history.state as { inApp?: boolean } | null)?.inApp) {
    window.history.back();
  } else {
    window.history.replaceState(fallbackState, '', buildNavUrl(fallbackParams));
  }
}

export function openBubbleWorld(worldId: number, fromPopState = false) {
  const wasLevels = bubbleScreen() === 'levels';
  setSelectedBubbleWorldId(worldId);
  setBubbleScreen('levels');
  if (!fromPopState) {
    pushNavState(
      { scene: SceneName.BubblePopScene, bubbleScreen: 'levels', worldId },
      { game: SceneName.BubblePopScene, world: worldId },
      wasLevels
    );
  }
}

export function startBubbleLevel(levelId: number, fromPopState = false) {
  const wasPlaying = bubbleScreen() === 'play';
  const level = getBubbleLevel(levelId);
  setSelectedBubbleWorldId(level.worldId);
  setSelectedBubbleLevelId(level.id);
  setPauseMenuOpen(false);
  setBubbleLevelResult(null);
  setBubbleScreen('play');
  setBubbleReadyOpen(true);

  if (!fromPopState) {
    pushNavState(
      {
        scene: SceneName.BubblePopScene,
        bubbleScreen: 'play',
        worldId: level.worldId,
        levelId: level.id,
      },
      { game: SceneName.BubblePopScene, world: level.worldId, level: level.id },
      wasPlaying
    );
  }

  if (gameInstance) {
    const scene = gameInstance.scene.getScene(SceneName.BubblePopScene);
    scene?.scene.restart();
  }
}

export function completeBubbleLevel(misses: number) {
  const level = getBubbleLevel(selectedBubbleLevelId());
  const stars = calculateBubbleStars(level, misses);
  const { progress, isNewBest } = saveBubbleLevelResult(level.id, stars, misses);
  setBubbleProgress(progress);
  setBubbleLevelResult({
    levelId: level.id,
    misses,
    stars,
    isNewBest,
    hasNext: level.id < BUBBLE_LEVELS.length,
  });
}

export function backToBubbleLevels(fromPopState = false) {
  setBubbleReadyOpen(false);
  setBubbleLevelResult(null);
  setBubbleScreen('levels');
  if (!fromPopState && typeof window !== 'undefined') {
    const worldId = selectedBubbleWorldId();
    stepBackOrReplace(
      { scene: SceneName.BubblePopScene, bubbleScreen: 'levels', worldId },
      { game: SceneName.BubblePopScene, world: worldId }
    );
  }
}

export function backToBubbleWorlds(fromPopState = false) {
  setBubbleReadyOpen(false);
  setBubbleLevelResult(null);
  setBubbleScreen('worlds');
  if (!fromPopState && typeof window !== 'undefined') {
    stepBackOrReplace(
      { scene: SceneName.BubblePopScene, bubbleScreen: 'worlds' },
      { game: SceneName.BubblePopScene }
    );
  }
}

export function openShapeWorld(worldId: number, fromPopState = false) {
  const wasLevels = shapeScreen() === 'levels';
  setSelectedWorldId(worldId);
  setShapeScreen('levels');
  if (!fromPopState) {
    pushNavState(
      { scene: SceneName.ShapeRepairScene, shapeScreen: 'levels', worldId },
      { game: SceneName.ShapeRepairScene, world: worldId },
      wasLevels
    );
  }
}

export function startShapeLevel(levelId: number, fromPopState = false) {
  const wasPlaying = shapeScreen() === 'play';
  const level = getShapeLevel(levelId);
  setSelectedWorldId(level.worldId);
  setSelectedLevelId(level.id);
  setPauseMenuOpen(false);
  setShapeLevelResult(null);
  setShapeAllDone(false);
  stopShapeLevelTimer();
  setShapeTimerMs(0);
  finalTimeMs = 0;
  setShapeScreen('play');
  setShapeReadyOpen(true);

  if (!fromPopState) {
    pushNavState(
      {
        scene: SceneName.ShapeRepairScene,
        shapeScreen: 'play',
        worldId: level.worldId,
        levelId: level.id,
      },
      { game: SceneName.ShapeRepairScene, world: level.worldId, level: level.id },
      wasPlaying
    );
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
  setShapeAllDone(false);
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

export function backToShapeLevels(fromPopState = false) {
  stopShapeLevelTimer();
  setShapeReadyOpen(false);
  setShapeLevelResult(null);
  setShapeScreen('levels');
  if (!fromPopState && typeof window !== 'undefined') {
    const worldId = selectedWorldId();
    stepBackOrReplace(
      { scene: SceneName.ShapeRepairScene, shapeScreen: 'levels', worldId },
      { game: SceneName.ShapeRepairScene, world: worldId }
    );
  }
}

export function backToShapeWorlds(fromPopState = false) {
  stopShapeLevelTimer();
  setShapeReadyOpen(false);
  setShapeLevelResult(null);
  setShapeScreen('worlds');
  if (!fromPopState && typeof window !== 'undefined') {
    stepBackOrReplace(
      { scene: SceneName.ShapeRepairScene, shapeScreen: 'worlds' },
      { game: SceneName.ShapeRepairScene }
    );
  }
}

export function startOrderLevel(levelId: number, fromPopState = false) {
  const wasPlaying = orderScreen() === 'play';
  const level = getOrderLevel(levelId);
  setSelectedOrderLevelId(level.id);
  setPauseMenuOpen(false);
  setOrderLevelResult(null);
  setOrderPlayKey((k) => k + 1);
  setOrderScreen('play');

  if (!fromPopState) {
    pushNavState(
      { scene: SceneName.MemoryOrderScene, orderScreen: 'play', levelId: level.id },
      { game: SceneName.MemoryOrderScene, level: level.id },
      wasPlaying
    );
  }
}

export function completeOrderLevel(misses: number) {
  const level = getOrderLevel(selectedOrderLevelId());
  const stars = calculateOrderStars(misses);
  const { progress, isNewBest } = saveOrderLevelResult(level.id, stars, misses);
  setOrderProgress(progress);
  setOrderLevelResult({
    levelId: level.id,
    misses,
    stars,
    isNewBest,
    hasNext: level.id < ORDER_LEVELS.length,
  });
}

export function backToOrderLevels(fromPopState = false) {
  setOrderLevelResult(null);
  setOrderScreen('levels');
  if (!fromPopState && typeof window !== 'undefined') {
    stepBackOrReplace(
      { scene: SceneName.MemoryOrderScene, orderScreen: 'levels' },
      { game: SceneName.MemoryOrderScene }
    );
  }
}

export function startFeedLevel(levelId: number, fromPopState = false) {
  const wasPlaying = feedScreen() === 'play';
  const level = getFeedLevel(levelId);
  setSelectedFeedLevelId(level.id);
  setPauseMenuOpen(false);
  setFeedLevelResult(null);
  setFeedPlayKey((k) => k + 1);
  setFeedScreen('play');

  if (!fromPopState) {
    pushNavState(
      { scene: SceneName.FeedAnimalsScene, feedScreen: 'play', levelId: level.id },
      { game: SceneName.FeedAnimalsScene, level: level.id },
      wasPlaying
    );
  }
}

export function completeFeedLevel(misses: number) {
  const level = getFeedLevel(selectedFeedLevelId());
  const stars = calculateFeedStars(misses);
  const { progress, isNewBest } = saveFeedLevelResult(level.id, stars, misses);
  setFeedProgress(progress);
  setFeedLevelResult({
    levelId: level.id,
    misses,
    stars,
    isNewBest,
    hasNext: level.id < FEED_LEVELS.length,
  });
}

export function completeFeedGoatLevel(fedCount: number) {
  const level = getFeedLevel(selectedFeedLevelId());
  const stars = calculateGoatStars(fedCount, level.goatStarTargets ?? [8, 15]);
  const { progress, isNewBest } = saveFeedGoatResult(level.id, stars, fedCount);
  setFeedProgress(progress);
  setFeedLevelResult({
    levelId: level.id,
    misses: 0,
    fedCount,
    stars,
    isNewBest,
    hasNext: level.id < FEED_LEVELS.length,
  });
}

export function backToFeedLevels(fromPopState = false) {
  setFeedLevelResult(null);
  setFeedScreen('levels');
  if (!fromPopState && typeof window !== 'undefined') {
    stepBackOrReplace(
      { scene: SceneName.FeedAnimalsScene, feedScreen: 'levels' },
      { game: SceneName.FeedAnimalsScene }
    );
  }
}

export function openSockWorld(worldId: number, fromPopState = false) {
  const wasLevels = sockScreen() === 'levels';
  setSelectedSockWorldId(worldId);
  setSockScreen('levels');
  if (!fromPopState) {
    pushNavState(
      { scene: SceneName.StinkySockScene, sockScreen: 'levels', worldId },
      { game: SceneName.StinkySockScene, world: worldId },
      wasLevels
    );
  }
}

export function startSockLevel(levelId: number, fromPopState = false) {
  const wasPlaying = sockScreen() === 'play';
  const level = getSockLevel(levelId);
  setSelectedSockWorldId(level.worldId);
  setSelectedSockLevelId(level.id);
  setPauseMenuOpen(false);
  setSockLevelResult(null);
  setSockPlayKey((k) => k + 1);
  setSockScreen('play');

  if (!fromPopState) {
    pushNavState(
      {
        scene: SceneName.StinkySockScene,
        sockScreen: 'play',
        worldId: level.worldId,
        levelId: level.id,
      },
      { game: SceneName.StinkySockScene, world: level.worldId, level: level.id },
      wasPlaying
    );
  }
}

export function completeSockLevel(misses: number) {
  const level = getSockLevel(selectedSockLevelId());
  const stars = calculateSockStars(misses);
  const { progress, isNewBest } = saveSockLevelResult(level.id, stars, misses);
  setSockProgress(progress);
  setSockLevelResult({
    levelId: level.id,
    misses,
    stars,
    isNewBest,
    hasNext: level.id < SOCK_LEVELS.length,
  });
}

export function backToSockLevels(fromPopState = false) {
  setSockLevelResult(null);
  setSockScreen('levels');
  if (!fromPopState && typeof window !== 'undefined') {
    const worldId = selectedSockWorldId();
    stepBackOrReplace(
      { scene: SceneName.StinkySockScene, sockScreen: 'levels', worldId },
      { game: SceneName.StinkySockScene, world: worldId }
    );
  }
}

export function backToSockWorlds(fromPopState = false) {
  setSockLevelResult(null);
  setSockScreen('worlds');
  if (!fromPopState && typeof window !== 'undefined') {
    stepBackOrReplace(
      { scene: SceneName.StinkySockScene, sockScreen: 'worlds' },
      { game: SceneName.StinkySockScene }
    );
  }
}

export function openDecorateWorld(worldId: number, fromPopState = false) {
  const wasLevels = decorateScreen() === 'levels';
  setSelectedDecorateWorldId(worldId);
  setDecorateScreen('levels');
  if (!fromPopState) {
    pushNavState(
      { scene: SceneName.DecorateScene, decorateScreen: 'levels', worldId },
      { game: SceneName.DecorateScene, world: worldId },
      wasLevels
    );
  }
}

export function startDecorateLevel(levelId: number, fromPopState = false) {
  const wasPlaying = decorateScreen() === 'play';
  const level = getDecorateLevel(levelId);
  setSelectedDecorateWorldId(level.worldId);
  setSelectedDecorateLevelId(level.id);
  setPauseMenuOpen(false);
  setDecorateLevelResult(null);
  setDecoratePlayKey((k) => k + 1);
  setDecorateScreen('play');

  if (!fromPopState) {
    pushNavState(
      {
        scene: SceneName.DecorateScene,
        decorateScreen: 'play',
        worldId: level.worldId,
        levelId: level.id,
      },
      { game: SceneName.DecorateScene, world: level.worldId, level: level.id },
      wasPlaying
    );
  }
}

export function completeDecorateLevel(misses: number) {
  const level = getDecorateLevel(selectedDecorateLevelId());
  const stars = calculateDecorateStars(misses);
  const { progress, isNewBest } = saveDecorateLevelResult(level.id, stars, misses);
  setDecorateProgress(progress);
  setDecorateLevelResult({
    levelId: level.id,
    misses,
    stars,
    isNewBest,
    hasNext: level.id < DECORATE_LEVELS.length,
  });
}

export function backToDecorateLevels(fromPopState = false) {
  setDecorateLevelResult(null);
  setDecorateScreen('levels');
  if (!fromPopState && typeof window !== 'undefined') {
    const worldId = selectedDecorateWorldId();
    stepBackOrReplace(
      { scene: SceneName.DecorateScene, decorateScreen: 'levels', worldId },
      { game: SceneName.DecorateScene, world: worldId }
    );
  }
}

export function backToDecorateWorlds(fromPopState = false) {
  setDecorateLevelResult(null);
  setDecorateScreen('worlds');
  if (!fromPopState && typeof window !== 'undefined') {
    stepBackOrReplace(
      { scene: SceneName.DecorateScene, decorateScreen: 'worlds' },
      { game: SceneName.DecorateScene }
    );
  }
}

export function openPieWorld(worldId: number, fromPopState = false) {
  const wasLevels = pieScreen() === 'levels';
  setSelectedPieWorldId(worldId);
  setPieScreen('levels');
  if (!fromPopState) {
    pushNavState(
      { scene: SceneName.MakePieScene, pieScreen: 'levels', worldId },
      { game: SceneName.MakePieScene, world: worldId },
      wasLevels
    );
  }
}

export function startPieLevel(levelId: number, fromPopState = false) {
  const wasPlaying = pieScreen() === 'play';
  const level = getPieLevel(levelId);
  setSelectedPieWorldId(level.worldId);
  setSelectedPieLevelId(level.id);
  setPauseMenuOpen(false);
  setPieLevelResult(null);
  setPiePlayKey((k) => k + 1);
  setPieScreen('play');

  if (!fromPopState) {
    pushNavState(
      {
        scene: SceneName.MakePieScene,
        pieScreen: 'play',
        worldId: level.worldId,
        levelId: level.id,
      },
      { game: SceneName.MakePieScene, world: level.worldId, level: level.id },
      wasPlaying
    );
  }
}

export function completePieLevel(misses: number, lost = false) {
  const level = getPieLevel(selectedPieLevelId());
  const stars = lost ? 0 : calculatePieStars(misses);
  const { progress, isNewBest } = savePieLevelResult(level.id, stars, misses);
  setPieProgress(progress);
  setPieLevelResult({
    levelId: level.id,
    misses,
    stars,
    isNewBest,
    hasNext: !lost && level.id < PIE_LEVELS.length,
  });
}

export function backToPieLevels(fromPopState = false) {
  setPieLevelResult(null);
  setPieScreen('levels');
  if (!fromPopState && typeof window !== 'undefined') {
    const worldId = selectedPieWorldId();
    stepBackOrReplace(
      { scene: SceneName.MakePieScene, pieScreen: 'levels', worldId },
      { game: SceneName.MakePieScene, world: worldId }
    );
  }
}

export function backToPieWorlds(fromPopState = false) {
  setPieLevelResult(null);
  setPieScreen('worlds');
  if (!fromPopState && typeof window !== 'undefined') {
    stepBackOrReplace(
      { scene: SceneName.MakePieScene, pieScreen: 'worlds' },
      { game: SceneName.MakePieScene }
    );
  }
}

export function openFishingWorld(worldId: number, fromPopState = false) {
  const wasLevels = fishingScreen() === 'levels';
  setSelectedFishingWorldId(worldId);
  setFishingLevelResult(null);
  setFishingScreen('levels');
  if (!fromPopState) {
    pushNavState(
      { scene: SceneName.FishingScene, fishingScreen: 'levels', worldId },
      { game: SceneName.FishingScene, world: worldId },
      wasLevels
    );
  }
}

export function startFishingLevel(levelId: number, fromPopState = false) {
  const wasPlaying = fishingScreen() === 'play';
  const level = getFishingLevel(levelId);
  setSelectedFishingWorldId(level.worldId);
  setSelectedFishingLevelId(level.id);
  setFishingLevelResult(null);
  setPauseMenuOpen(false);
  setFishingPlayKey((k) => k + 1);
  setFishingScreen('play');
  if (!fromPopState) {
    pushNavState(
      {
        scene: SceneName.FishingScene,
        fishingScreen: 'play',
        worldId: level.worldId,
        levelId: level.id,
      },
      { game: SceneName.FishingScene, world: level.worldId, level: level.id },
      wasPlaying
    );
  }
}

export function completeFishingLevel(mistakes: number, lost = false) {
  const level = getFishingLevel(selectedFishingLevelId());
  const stars = calculateFishingStars(mistakes, lost);
  const { progress, isNewBest } = saveFishingLevelResult(level.id, stars, mistakes);
  setFishingProgress(progress);
  setFishingLevelResult({
    levelId: level.id,
    mistakes,
    stars,
    isNewBest,
    hasNext: !lost && level.id < FISHING_LEVELS.length,
  });
}

export function backToFishingLevels(fromPopState = false) {
  setFishingLevelResult(null);
  setFishingScreen('levels');
  if (!fromPopState && typeof window !== 'undefined') {
    const worldId = selectedFishingWorldId();
    stepBackOrReplace(
      { scene: SceneName.FishingScene, fishingScreen: 'levels', worldId },
      { game: SceneName.FishingScene, world: worldId }
    );
  }
}

export function backToFishingWorlds(fromPopState = false) {
  setFishingLevelResult(null);
  setFishingScreen('worlds');
  if (!fromPopState && typeof window !== 'undefined') {
    stepBackOrReplace(
      { scene: SceneName.FishingScene, fishingScreen: 'worlds' },
      { game: SceneName.FishingScene }
    );
  }
}

export function openZooWorld(worldId: number, fromPopState = false) {
  const wasLevels = zooScreen() === 'levels';
  setSelectedZooWorldId(worldId);
  setZooLevelResult(null);
  setZooScreen('levels');
  if (!fromPopState) {
    pushNavState(
      { scene: SceneName.ZooScene, zooScreen: 'levels', worldId },
      { game: SceneName.ZooScene, world: worldId },
      wasLevels
    );
  }
}

export function startZooLevel(levelId: number, fromPopState = false) {
  const wasPlaying = zooScreen() === 'play';
  const level = getZooLevel(levelId);
  setSelectedZooWorldId(level.worldId);
  setSelectedZooLevelId(level.id);
  setZooLevelResult(null);
  setPauseMenuOpen(false);
  setZooPlayKey((k) => k + 1);
  setZooScreen('play');
  if (!fromPopState) {
    pushNavState(
      {
        scene: SceneName.ZooScene,
        zooScreen: 'play',
        worldId: level.worldId,
        levelId: level.id,
      },
      { game: SceneName.ZooScene, world: level.worldId, level: level.id },
      wasPlaying
    );
  }
}

export function completeZooLevel(mistakes: number) {
  const level = getZooLevel(selectedZooLevelId());
  const stars = calculateZooStars(mistakes);
  const { progress, isNewBest } = saveZooLevelResult(level.id, stars, mistakes);
  setZooProgress(progress);
  setZooLevelResult({
    levelId: level.id,
    mistakes,
    stars,
    isNewBest,
    hasNext: level.id < ZOO_LEVELS.length,
  });
}

export function backToZooLevels(fromPopState = false) {
  setZooLevelResult(null);
  setZooScreen('levels');
  if (!fromPopState && typeof window !== 'undefined') {
    const worldId = selectedZooWorldId();
    stepBackOrReplace(
      { scene: SceneName.ZooScene, zooScreen: 'levels', worldId },
      { game: SceneName.ZooScene, world: worldId }
    );
  }
}

export function backToZooWorlds(fromPopState = false) {
  setZooLevelResult(null);
  setZooScreen('worlds');
  if (!fromPopState && typeof window !== 'undefined') {
    stepBackOrReplace(
      { scene: SceneName.ZooScene, zooScreen: 'worlds' },
      { game: SceneName.ZooScene }
    );
  }
}

export function restoreFromUrl(search: string) {
  const params = new URLSearchParams(search);
  const game = params.get('game');
  const worldParam = Number(params.get('world'));
  const levelParam = Number(params.get('level'));

  if (game === SceneName.BubblePopScene) {
    if (activeScene() !== SceneName.BubblePopScene) {
      launchScene(SceneName.BubblePopScene, undefined, true);
    }
    if (Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= BUBBLE_LEVELS.length) {
      startBubbleLevel(levelParam, true);
    } else if (Number.isFinite(worldParam) && worldParam >= 1 && worldParam <= 4) {
      openBubbleWorld(worldParam, true);
    } else {
      backToBubbleWorlds(true);
    }
    return;
  }

  if (game === SceneName.ShapeRepairScene) {
    if (activeScene() !== SceneName.ShapeRepairScene) {
      launchScene(SceneName.ShapeRepairScene, undefined, true);
    }
    if (Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= SHAPE_LEVELS.length) {
      startShapeLevel(levelParam, true);
    } else if (Number.isFinite(worldParam) && worldParam >= 1 && worldParam <= 4) {
      openShapeWorld(worldParam, true);
    } else {
      backToShapeWorlds(true);
    }
    return;
  }

  if (game === SceneName.MemoryOrderScene) {
    if (activeScene() !== SceneName.MemoryOrderScene) {
      launchScene(SceneName.MemoryOrderScene, undefined, true);
    }
    if (Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= ORDER_LEVELS.length) {
      startOrderLevel(levelParam, true);
    } else {
      backToOrderLevels(true);
    }
    return;
  }

  if (game === SceneName.FeedAnimalsScene) {
    if (activeScene() !== SceneName.FeedAnimalsScene) {
      launchScene(SceneName.FeedAnimalsScene, undefined, true);
    }
    if (Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= FEED_LEVELS.length) {
      startFeedLevel(levelParam, true);
    } else {
      backToFeedLevels(true);
    }
    return;
  }

  if (game === SceneName.StinkySockScene) {
    if (activeScene() !== SceneName.StinkySockScene) {
      launchScene(SceneName.StinkySockScene, undefined, true);
    }
    if (Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= SOCK_LEVELS.length) {
      startSockLevel(levelParam, true);
    } else if (Number.isFinite(worldParam) && worldParam >= 1 && worldParam <= 4) {
      openSockWorld(worldParam, true);
    } else {
      backToSockWorlds(true);
    }
    return;
  }

  if (game === SceneName.DecorateScene) {
    if (activeScene() !== SceneName.DecorateScene) {
      launchScene(SceneName.DecorateScene, undefined, true);
    }
    if (Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= DECORATE_LEVELS.length) {
      startDecorateLevel(levelParam, true);
    } else if (Number.isFinite(worldParam) && worldParam >= 1 && worldParam <= 4) {
      openDecorateWorld(worldParam, true);
    } else {
      backToDecorateWorlds(true);
    }
    return;
  }

  if (game === SceneName.MakePieScene) {
    if (activeScene() !== SceneName.MakePieScene) {
      launchScene(SceneName.MakePieScene, undefined, true);
    }
    if (Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= PIE_LEVELS.length) {
      startPieLevel(levelParam, true);
    } else if (Number.isFinite(worldParam) && worldParam >= 1 && worldParam <= 4) {
      openPieWorld(worldParam, true);
    } else {
      backToPieWorlds(true);
    }
    return;
  }

  if (game === SceneName.FishingScene) {
    if (activeScene() !== SceneName.FishingScene) {
      launchScene(SceneName.FishingScene, undefined, true);
    }
    if (Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= FISHING_LEVELS.length) {
      startFishingLevel(levelParam, true);
    } else if (Number.isFinite(worldParam) && worldParam >= 1 && worldParam <= 4) {
      openFishingWorld(worldParam, true);
    } else {
      backToFishingWorlds(true);
    }
    return;
  }

  if (game === SceneName.ZooScene) {
    if (activeScene() !== SceneName.ZooScene) {
      launchScene(SceneName.ZooScene, undefined, true);
    }
    if (Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= ZOO_LEVELS.length) {
      startZooLevel(levelParam, true);
    } else if (Number.isFinite(worldParam) && worldParam >= 1 && worldParam <= 4) {
      openZooWorld(worldParam, true);
    } else {
      backToZooWorlds(true);
    }
    return;
  }

  launchScene(SceneName.TitleScene, undefined, true);
}

export function handleBrowserBack() {
  if (pauseMenuOpen()) {
    setPauseMenuOpen(false);
    return;
  }
  if (bubbleSettingsOpen()) {
    setBubbleSettingsOpen(false);
    return;
  }
  if (typeof window !== 'undefined') {
    restoreFromUrl(window.location.search);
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

  if (!fromPopState && scene === SceneName.TitleScene && typeof window !== 'undefined') {
    const atTopLevelOfGame =
      (prev === SceneName.BubblePopScene && bubbleScreen() === 'worlds') ||
      (prev === SceneName.ShapeRepairScene && shapeScreen() === 'worlds') ||
      (prev === SceneName.StinkySockScene && sockScreen() === 'worlds') ||
      (prev === SceneName.MemoryOrderScene && orderScreen() === 'levels') ||
      (prev === SceneName.FeedAnimalsScene && feedScreen() === 'levels') ||
      (prev === SceneName.DecorateScene && decorateScreen() === 'worlds') ||
      (prev === SceneName.MakePieScene && pieScreen() === 'worlds') ||
      (prev === SceneName.FishingScene && fishingScreen() === 'worlds') ||
      (prev === SceneName.ZooScene && zooScreen() === 'worlds');
    if (atTopLevelOfGame && (window.history.state as { inApp?: boolean } | null)?.inApp) {
      window.history.back();
      return;
    }
  }

  const clearAndSetUrl = () => {
    setVictoryAction(null);
    setPauseMenuOpen(false);
    setBubbleSettingsOpen(false);
    setShapeReadyOpen(false);
    setShapeLevelResult(null);
    setBubbleLevelResult(null);
    setOrderLevelResult(null);
    setFeedLevelResult(null);
    setSockLevelResult(null);
    setDecorateLevelResult(null);
    setPieLevelResult(null);
    setFishingLevelResult(null);
    setZooLevelResult(null);
    stopShapeLevelTimer();

    if (scene === SceneName.TitleScene) {
      setBubbleScore(null);
      setSettingsHandler(null);
    } else if (scene === SceneName.ShapeRepairScene) {
      setShapeScreen('worlds');
    } else if (scene === SceneName.BubblePopScene) {
      setBubbleScreen('worlds');
    } else if (scene === SceneName.MemoryOrderScene) {
      setOrderScreen('levels');
    } else if (scene === SceneName.FeedAnimalsScene) {
      setFeedScreen('levels');
    } else if (scene === SceneName.StinkySockScene) {
      setSockScreen('worlds');
    } else if (scene === SceneName.DecorateScene) {
      setDecorateScreen('worlds');
    } else if (scene === SceneName.MakePieScene) {
      setPieScreen('worlds');
    } else if (scene === SceneName.FishingScene) {
      setFishingScreen('worlds');
    } else if (scene === SceneName.ZooScene) {
      setZooScreen('worlds');
    }
    setActiveScene(scene);

    if (typeof window !== 'undefined') {
      if (fromPopState || scene === SceneName.TitleScene) {
        window.history.replaceState(
          { scene },
          '',
          buildNavUrl({ game: scene === SceneName.TitleScene ? null : scene })
        );
      } else {
        pushNavState(
          { scene, shapeScreen: scene === SceneName.ShapeRepairScene ? 'worlds' : undefined },
          { game: scene }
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
    setOrderLevelResult(null);
    setFeedLevelResult(null);
    setSockLevelResult(null);
    if (scene === SceneName.ShapeRepairScene) {
      setShapeScreen('worlds');
    } else if (scene === SceneName.BubblePopScene) {
      setBubbleScreen('worlds');
    } else if (scene === SceneName.MemoryOrderScene) {
      setOrderScreen('levels');
    } else if (scene === SceneName.FeedAnimalsScene) {
      setFeedScreen('levels');
    } else if (scene === SceneName.StinkySockScene) {
      setSockScreen('worlds');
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
  devMode,
  zoomTile,
  bubbleCountSetting,
  setBubbleCountSetting,
  bubbleScore,
  bubbleSettingsOpen,
  setBubbleSettingsOpen,
  settingsHandler,
  bubbleProgress,
  bubbleReadyOpen,
  setBubbleReadyOpen,
  bubbleScreen,
  pauseMenuOpen,
  setPauseMenuOpen,
  bubbleLevelResult,
  selectedBubbleWorldId,
  selectedBubbleLevelId,
  shapeScreen,
  selectedWorldId,
  selectedLevelId,
  shapeProgress,
  shapeReadyOpen,
  shapeAllDone,
  setShapeAllDone,
  shapeTimerMs,
  shapeTimerRunning,
  shapeLevelResult,
  orderScreen,
  selectedOrderLevelId,
  orderProgress,
  orderLevelResult,
  orderPlayKey,
  feedScreen,
  selectedFeedLevelId,
  feedProgress,
  feedLevelResult,
  feedPlayKey,
  sockScreen,
  selectedSockWorldId,
  selectedSockLevelId,
  sockProgress,
  sockLevelResult,
  sockPlayKey,
  decorateScreen,
  selectedDecorateWorldId,
  selectedDecorateLevelId,
  decorateProgress,
  decorateLevelResult,
  decoratePlayKey,
  pieScreen,
  selectedPieWorldId,
  selectedPieLevelId,
  pieProgress,
  pieLevelResult,
  piePlayKey,
  fishingScreen,
  selectedFishingWorldId,
  selectedFishingLevelId,
  fishingProgress,
  fishingLevelResult,
  fishingPlayKey,
  zooScreen,
  selectedZooWorldId,
  selectedZooLevelId,
  zooProgress,
  zooLevelResult,
  zooPlayKey,
  swipeToPopSetting,
  setSwipeToPopSetting,
  victoryAction,
};
