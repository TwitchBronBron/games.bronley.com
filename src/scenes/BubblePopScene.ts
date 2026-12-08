import Phaser from 'phaser';
import { SceneName } from '../constants';
import {
    bubbleReadyOpen,
    bubbleScreen,
    clearVictory,
    completeBubbleLevel,
    registerSettingsHandler,
    selectedBubbleLevelId,
    setBubbleCountSetting,
    setBubbleScoreState,
    setBubbleSettingsOpen,
    setSwipeToPopSetting,
} from '../gameBridge';
import { getBubbleLevel, type BubbleFormation, type BubbleModifier, type BubbleStyle, type CivilianStyle } from '../bubbleLevels';
import { createColorFactory, preloadSound, randomInt, playSound, playExplosionSound } from '../util';
type GameObject = Phaser.GameObjects.GameObject;
type Sprite = Phaser.GameObjects.Sprite;
type Pointer = Phaser.Input.Pointer;
type Text = Phaser.GameObjects.Text;

export default class BubblePopScene extends Phaser.Scene {
    constructor() {
        super(SceneName.BubblePopScene);
    }

    /**
     * Storage keys for persisting settings
     */
    private readonly STORAGE_KEYS = {
        BUBBLE_COUNT: 'bubblePopScene_bubbleCount',
        DRAG_TO_KILL_ENABLED: 'bubblePopScene_dragToKillEnabled'
    };

    /**
     * The size of each bubble in pixels
     */
    private bubbleSize = 200;

    /**
     * Total number of bubbles in the game - when this bucket is empty, the player wins
     */
    private TOTAL_BUBBLES = 50;

    /**
     * Delay in milliseconds before a popped bubble spot gets refilled
     */
    private readonly REFILL_DELAY = 0;

    /**
     * Whether drag-to-kill mode is enabled
     */
    private dragToKillEnabled = false;

    /**
     * Flag to prevent bubble creation during reset
     */
    private isResetting = false;
    private isFinalized = false;
    private moveSpeed = 0;
    private sizeScale = 1;
    private currentModifier: BubbleModifier = 'normal';
    private currentFormation: BubbleFormation = 'scatter';
    private bubbleStyle: BubbleStyle = 'bubble';
    private civilianStyle: CivilianStyle = 'smiley';
    private currentWorldId = 1;
    private currentLevelNumber = 1;
    private levelColors: number[] = [];
    private colorIndex = 0;
    private levelSeed = 1;
    private targetColor: number | null = null;
    private obstacles: Phaser.GameObjects.GameObject[] = [];
    private backgroundGraphics: Phaser.GameObjects.Graphics | null = null;
    private civilianFaces = new Map<Sprite, Phaser.GameObjects.Graphics>();
    private missedTaps = 0;
    private handledBubbleTapThisDown = false;
    private bgCannonball: Phaser.GameObjects.Arc | null = null;
    private cannonArc: { startX: number; endX: number; baseY: number; arcH: number; scale: number } | null = null;
    private cannonBattlePhase: 'fly_right' | 'wait_right' | 'fly_left' | 'wait_left' = 'fly_right';
    private cannonBattleTimer = 0;
    private bgAmbientItems: { obj: Phaser.GameObjects.GameObject; update: (time: number, dt: number) => void }[] = [];

    preload() {
        this.load.image('bubble', 'assets/images/bubble.png');
        this.load.image('spark', 'assets/images/particle.png');

        preloadSound(this, 'pop');
        preloadSound(this, 'victory');
    }

    create() {
        console.log('create bubble scene');
        this.isFinalized = false;
        this.missedTaps = 0;
        clearVictory();
        this.loadSettings(); // Load saved settings before creating the scene

        const level = getBubbleLevel(selectedBubbleLevelId());
        this.TOTAL_BUBBLES = level.bubbleCount;
        this.moveSpeed = level.moveSpeed * this.getRenderDpr();
        this.sizeScale = level.sizeScale;
        this.currentModifier = level.modifier;
        this.currentFormation = level.formation;
        this.bubbleStyle = level.bubbleStyle;
        this.civilianStyle = level.civilianStyle;
        this.currentWorldId = level.worldId;
        this.currentLevelNumber = level.levelNumber;
        this.levelColors = level.colors;
        this.colorIndex = 0;
        this.levelSeed = level.id;
        this.targetColor = level.targetColor ?? null;

        setBubbleCountSetting(this.TOTAL_BUBBLES);
        setSwipeToPopSetting(this.dragToKillEnabled);
        this.cleanupBubbles(); // Clean up any existing bubbles from previous runs
        registerSettingsHandler(() => setBubbleSettingsOpen(true));
        this.updateProgressCounter();
        this.ensureCustomTextures();
        this.computeSizing();
        this.drawWorldBackground(this.currentWorldId, this.currentLevelNumber);
        this.createBubbleGrid();
        if (this.currentModifier === 'obstacles') {
            this.createObstacles(level.worldId);
        }

        // Track missed taps on empty background or obstacles (when in tap mode)
        this.input.on('pointerdown', (_pointer: Pointer, currentlyOver: GameObject[]) => {
            const hitBubble = this.handledBubbleTapThisDown || currentlyOver.some((obj) => this.bubbles.has(obj as Sprite));
            this.handledBubbleTapThisDown = false;
            if (
                !this.dragToKillEnabled &&
                !this.settingsPanelVisible &&
                !this.isFinalized &&
                !bubbleReadyOpen() &&
                bubbleScreen() === 'play' &&
                !hitBubble
            ) {
                this.missedTaps++;
                this.updateProgressCounter();
            }
        });

        // Listen for resize events and clean up on shutdown
        this.scale.on('resize', this.handleResize, this);
        this.events.once('shutdown', () => {
            this.scale.off('resize', this.handleResize, this);
            setBubbleScoreState(null);
            registerSettingsHandler(null);
        });

        // Set up drag-to-kill input handling
        this.setupDragToKill();
    }

    /**
     * Load settings from localStorage
     */
    private loadSettings() {
        try {
            // Load bubble count
            const savedBubbleCount = localStorage.getItem(this.STORAGE_KEYS.BUBBLE_COUNT);
            if (savedBubbleCount !== null) {
                const count = parseInt(savedBubbleCount, 10);
                if (!isNaN(count)) {
                    this.TOTAL_BUBBLES = count;
                }
            }

            // Load drag mode setting
            const savedDragMode = localStorage.getItem(this.STORAGE_KEYS.DRAG_TO_KILL_ENABLED);
            if (savedDragMode !== null) {
                this.dragToKillEnabled = savedDragMode === 'true';
            }
        } catch (error) {
            console.warn('Failed to load settings from localStorage:', error);
        }
    }

    /**
     * Save settings to localStorage
     */
    private saveSettings() {
        try {
            localStorage.setItem(this.STORAGE_KEYS.BUBBLE_COUNT, this.TOTAL_BUBBLES.toString());
            localStorage.setItem(this.STORAGE_KEYS.DRAG_TO_KILL_ENABLED, this.dragToKillEnabled.toString());
        } catch (error) {
            console.warn('Failed to save settings to localStorage:', error);
        }
    }

    private createBubbleGrid() {
        // Create the bucket of bubbles
        this.createBubbleBucket();

        // Fill the initial grid
        this.fillBubbleGrid();
    }

    private createBubbleBucket() {
        // In infinite mode, create enough bubbles to fill the screen plus extras
        let bubblesToCreate = this.TOTAL_BUBBLES;
        if (this.TOTAL_BUBBLES === -1) {
            // Calculate screen capacity considering top margin and create 2x that amount for infinite mode
            const topMargin = this.getTopMargin();
            const availableHeight = this.gameHeight - topMargin;
            const maxBubblesHoriz = Math.round(this.gameWidth / this.bubbleSize);
            const maxBubblesVert = Math.round(availableHeight / this.bubbleSize);
            const screenCapacity = maxBubblesHoriz * maxBubblesVert;
            bubblesToCreate = screenCapacity * 2; // Keep 2x screen capacity in reserve
        }

        // Create all bubbles and store them in the bucket (initially hidden)
        if (this.targetColor !== null && this.TOTAL_BUBBLES > 0) {
            const decoyColors = this.levelColors.filter((c) => c !== this.targetColor);
            const fallbackDecoys = decoyColors.length > 0 ? decoyColors : [0xe6194b, 0x3cb44b, 0x4363d8].filter((c) => c !== this.targetColor);
            const decoyCount = Math.min(16, Math.max(8, Math.round(this.TOTAL_BUBBLES * 0.75)));

            for (let i = 0; i < this.TOTAL_BUBBLES; i++) {
                const bubble = this.createBubble(0, 0, this.targetColor);
                bubble.setVisible(false);
                bubble.setAlpha(1);
                bubble.x = -1000;
                bubble.y = -1000;
                this.bubbleBucket.push(bubble);
            }
            for (let i = 0; i < decoyCount; i++) {
                const decoyTint = fallbackDecoys[i % fallbackDecoys.length];
                const bubble = this.createBubble(0, 0, decoyTint);
                bubble.setVisible(false);
                bubble.setAlpha(1);
                bubble.x = -1000;
                bubble.y = -1000;
                this.bubbleBucket.push(bubble);
            }
            // Deterministic shuffle based on levelSeed
            let seed = this.levelSeed * 9973 + 1337;
            for (let i = this.bubbleBucket.length - 1; i > 0; i--) {
                seed = (seed * 1664525 + 1013904223) >>> 0;
                const j = seed % (i + 1);
                [this.bubbleBucket[i], this.bubbleBucket[j]] = [this.bubbleBucket[j], this.bubbleBucket[i]];
            }
        } else if (this.currentModifier === 'civilians' && this.TOTAL_BUBBLES > 0) {
            const civCount = (this.currentWorldId === 2 && this.currentLevelNumber === 9)
                ? 9
                : Math.min(8, Math.max(4, Math.round(this.TOTAL_BUBBLES * 0.28)));
            for (let i = 0; i < this.TOTAL_BUBBLES; i++) {
                const bubble = this.createBubble(0, 0);
                bubble.setVisible(false);
                bubble.setAlpha(1);
                bubble.x = -1000;
                bubble.y = -1000;
                this.bubbleBucket.push(bubble);
            }
            for (let i = 0; i < civCount; i++) {
                const civ = this.createBubble(0, 0, 0xfff3b0, true);
                civ.setVisible(false);
                civ.setAlpha(1);
                civ.x = -1000;
                civ.y = -1000;
                this.bubbleBucket.push(civ);
            }
            let seed = this.levelSeed * 9973 + 1337;
            for (let i = this.bubbleBucket.length - 1; i > 0; i--) {
                seed = (seed * 1664525 + 1013904223) >>> 0;
                const j = seed % (i + 1);
                [this.bubbleBucket[i], this.bubbleBucket[j]] = [this.bubbleBucket[j], this.bubbleBucket[i]];
            }
        } else {
            for (let i = 0; i < bubblesToCreate; i++) {
                const bubble = this.createBubble(0, 0);
                bubble.setVisible(false);
                bubble.setAlpha(1); // Ensure alpha is set to 1 for reuse
                bubble.x = -1000; // Move offscreen
                bubble.y = -1000;
                this.bubbleBucket.push(bubble);
            }
        }
    }

    private fillBubbleGrid() {
        const topMargin = this.getTopMargin();
        const availableHeight = this.gameHeight - topMargin;

        const maxBubblesHoriz = Math.round(this.gameWidth / this.bubbleSize);
        const maxBubblesVert = Math.round(availableHeight / this.bubbleSize);
        const maxVisibleBubbles = maxBubblesHoriz * maxBubblesVert;

        // Check which bubbles are still within the visible area
        const bubblesStillVisible: Sprite[] = [];
        const bubblesToHide: Sprite[] = [];

        this.bubbles.forEach(bubble => {
            const col = Math.round((bubble.x - this.bubbleSize / 2) / this.bubbleSize);
            const row = Math.round((bubble.y - topMargin - this.bubbleSize / 2) / this.bubbleSize);

            // Check if this bubble position is still within the new grid bounds
            if (col >= 0 && col < maxBubblesHoriz && row >= 0 && row < maxBubblesVert) {
                bubblesStillVisible.push(bubble);
            } else {
                bubblesToHide.push(bubble);
            }
        });

        // Hide bubbles that are now offscreen and return them to bucket
        bubblesToHide.forEach(bubble => {
            bubble.setVisible(false);
            bubble.setAlpha(1); // Reset alpha for reuse
            bubble.x = -1000;
            bubble.y = -1000;
            this.bubbleBucket.push(bubble);
            this.bubbles.delete(bubble);
        });

        // Create a map of occupied positions
        const occupiedPositions = new Set<string>();
        bubblesStillVisible.forEach(bubble => {
            const col = Math.round((bubble.x - this.bubbleSize / 2) / this.bubbleSize);
            const row = Math.round((bubble.y - topMargin - this.bubbleSize / 2) / this.bubbleSize);
            occupiedPositions.add(`${row},${col}`);
        });

        // Fill empty spots with bubbles from the bucket
        const spotsToFill = maxVisibleBubbles - bubblesStillVisible.length;
        let bubblesWeCanAdd = (this.currentWorldId === 2 && this.currentLevelNumber === 8)
            ? Math.min(Math.max(0, 3 - bubblesStillVisible.length), this.bubbleBucket.length)
            : (this.currentWorldId === 2 && this.currentLevelNumber === 9)
                ? Math.min(Math.max(0, 9 - bubblesStillVisible.length), this.bubbleBucket.length)
                : Math.min(spotsToFill, this.bubbleBucket.length);

        // In infinite mode, if we're running low on bucket bubbles, create more
        if (this.TOTAL_BUBBLES === -1 && this.bubbleBucket.length < spotsToFill) {
            const additionalBubblesNeeded = spotsToFill - this.bubbleBucket.length;
            for (let i = 0; i < additionalBubblesNeeded; i++) {
                const bubble = this.createBubble(0, 0);
                bubble.setVisible(false);
                bubble.setAlpha(1);
                bubble.x = -1000;
                bubble.y = -1000;
                this.bubbleBucket.push(bubble);
            }
            bubblesWeCanAdd = spotsToFill; // Now we can fill all spots
        }

        let bubblesAdded = 0;
        if (this.moveSpeed > 0) {
            const half = this.bubbleSize / 2;
            const minX = half;
            const maxX = Math.max(half + 1, this.gameWidth - half);
            const minY = topMargin + half;
            const maxY = Math.max(minY + 1, this.gameHeight - half);
            const cx = (minX + maxX) / 2;
            const cy = (minY + maxY) / 2;
            const spanX = Math.max(40, (maxX - minX) * 0.42);
            const spanY = Math.max(40, (maxY - minY) * 0.42);
            const totalToPlace = Math.min(bubblesWeCanAdd, this.bubbleBucket.length);

            while (bubblesAdded < totalToPlace && this.bubbleBucket.length > 0) {
                const bubble = this.bubbleBucket.shift()!;
                const idx = bubblesAdded;
                const frac = totalToPlace > 1 ? idx / (totalToPlace - 1) : 0;

                if (this.currentFormation === 'circle') {
                    const ang = (idx / totalToPlace) * Math.PI * 2;
                    bubble.x = cx + Math.cos(ang) * spanX * 0.85;
                    bubble.y = cy + Math.sin(ang) * spanY * 0.85;
                } else if (this.currentFormation === 'spiral' && (this.bubbleStyle === 'petal' || this.bubbleStyle === 'flower')) {
                    // One big flower with uniform petals oriented radially around the center
                    const ang = (idx / totalToPlace) * Math.PI * 2 - Math.PI / 2;
                    const minRingRad = (totalToPlace * this.bubbleSize * 0.88) / (Math.PI * 2);
                    const rad = Math.min(Math.min(spanX, spanY) * 0.92, Math.max(this.bubbleSize * 0.85, minRingRad));
                    bubble.x = cx + Math.cos(ang) * rad;
                    bubble.y = cy + Math.sin(ang) * rad;
                    bubble.setRotation(ang + Math.PI / 2);
                    (bubble as any).petalAngle = ang;
                } else if (this.currentFormation === 'spiral') {
                    const ang = idx * 0.65;
                    const minR = (this.currentWorldId === 1 && this.currentLevelNumber === 15) ? 0.52 : 0.2;
                    const maxR = (this.currentWorldId === 1 && this.currentLevelNumber === 15) ? 1.04 : 0.96;
                    const r = minR + (maxR - minR) * frac;
                    bubble.x = cx + Math.cos(ang) * spanX * r;
                    bubble.y = cy + Math.sin(ang) * spanY * r;
                } else if (this.currentFormation === 'wave') {
                    bubble.x = minX + (maxX - minX) * frac;
                    if (this.currentWorldId === 2 && this.currentLevelNumber === 2) {
                        const minWaterY = Math.max(minY, this.gameHeight * 0.42);
                        const waterCy = (minWaterY + maxY) / 2;
                        const waterSpanY = Math.max(20, (maxY - minWaterY) * 0.42);
                        bubble.y = waterCy + Math.sin(frac * Math.PI * 3) * waterSpanY;
                    } else {
                        bubble.y = cy + Math.sin(frac * Math.PI * 3) * spanY * 0.75;
                    }
                } else if (this.currentFormation === 'diamond') {
                    const ang = (idx / totalToPlace) * Math.PI * 2;
                    const d = Math.abs(Math.cos(ang)) + Math.abs(Math.sin(ang));
                    const rx = (Math.cos(ang) / d) * spanX * 0.9;
                    const ry = (Math.sin(ang) / d) * spanY * 0.9;
                    bubble.x = cx + rx;
                    bubble.y = cy + ry;
                } else if (this.currentFormation === 'rows' || this.currentModifier === 'gravity') {
                    const availW = Math.max(1, maxX - minX);
                    const availH = Math.max(1, maxY - minY);
                    const cols = this.currentModifier === 'gravity'
                        ? Math.max(3, Math.min(
                            Math.max(3, Math.floor(availW / (this.bubbleSize * 0.95))),
                            Math.round(Math.sqrt((totalToPlace * availW) / availH))
                        ))
                        : Math.max(3, Math.ceil(Math.sqrt(totalToPlace)));
                    const col = idx % cols;
                    const row = Math.floor(idx / cols);
                    const totalRows = Math.ceil(totalToPlace / cols);
                    const cellW = availW / cols;
                    const wrapTop = topMargin - half;
                    const wrapSpan = (this.gameHeight + half) - wrapTop;
                    const cellH = this.currentModifier === 'gravity'
                        ? wrapSpan / Math.max(1, totalRows)
                        : availH / Math.max(1, totalRows);
                    const baseFracX = cols > 1 ? 0.08 + (col / (cols - 1)) * 0.84 : 0.5;
                    const stagger = (row % 2 === 1 ? 0.05 : -0.05) * availW;
                    const jitterX = (Math.random() - 0.5) * cellW * 0.16;
                    const jitterY = (Math.random() - 0.5) * cellH * 0.22;
                    bubble.x = minX + baseFracX * availW + stagger + jitterX;
                    bubble.y = (this.currentModifier === 'gravity' ? wrapTop : minY) + (row + 0.5) * cellH + jitterY;
                } else {
                    const startMinY = (this.currentWorldId === 2 && this.currentLevelNumber === 9)
                        ? Math.max(minY, this.gameHeight * 0.44 + half)
                        : minY;
                    bubble.x = randomInt(Math.round(minX), Math.round(maxX));
                    bubble.y = randomInt(Math.round(startMinY), Math.round(maxY));
                }

                bubble.x = Phaser.Math.Clamp(bubble.x, minX, maxX);
                if (this.currentModifier !== 'gravity') {
                    const clampMinY = (this.currentWorldId === 2 && this.currentLevelNumber === 9)
                        ? Math.max(minY, this.gameHeight * 0.44 + half)
                        : minY;
                    bubble.y = Phaser.Math.Clamp(bubble.y, clampMinY, maxY);
                }
                bubble.setVisible(true);
                bubble.setAlpha(1);
                this.resetBubbleInteractivity(bubble);
                this.bubbles.add(bubble);
                this.assignBubbleVelocity(bubble);
                bubblesAdded++;
            }
        } else {
            for (let row = 0; row < maxBubblesVert && bubblesAdded < bubblesWeCanAdd; row++) {
                for (let col = 0; col < maxBubblesHoriz && bubblesAdded < bubblesWeCanAdd; col++) {
                    const positionKey = `${row},${col}`;

                    // If this position is empty, fill it
                    if (!occupiedPositions.has(positionKey)) {
                        const bubble = this.bubbleBucket.shift()!; // Take from bucket

                        bubble.x = col * this.bubbleSize + this.bubbleSize / 2;
                        bubble.y = row * this.bubbleSize + this.bubbleSize / 2 + topMargin;
                        bubble.setVisible(true);
                        bubble.setAlpha(1); // Show immediately on game start

                        // Reset interactive state and animations immediately
                        this.resetBubbleInteractivity(bubble);

                        // Add to active bubbles set
                        this.bubbles.add(bubble);
                        this.assignBubbleVelocity(bubble);
                        bubblesAdded++;
                    }
                }
            }
        }
    }

    private handleResize() {
        const prevSize = this.bubbleSize;
        this.computeSizing();

        if (prevSize !== this.bubbleSize) {
            const topMargin = this.getTopMargin();
            const updateBubbleSize = (bubble: Sprite) => {
                bubble.displayWidth = this.bubbleSize;
                bubble.displayHeight = this.bubbleSize;
            };
            this.bubbleBucket.forEach(updateBubbleSize);
            this.bubbles.forEach(bubble => {
                const col = Math.round((bubble.x - prevSize / 2) / prevSize);
                const row = Math.round((bubble.y - topMargin - prevSize / 2) / prevSize);
                updateBubbleSize(bubble);
                bubble.x = col * this.bubbleSize + this.bubbleSize / 2;
                bubble.y = row * this.bubbleSize + this.bubbleSize / 2 + topMargin;
                this.resetBubbleInteractivity(bubble);
            });
        }

        // Reposition UI elements and redraw background
        this.drawWorldBackground(this.currentWorldId, this.currentLevelNumber);
        this.repositionProgressCounter();
        this.repositionButtons();

        // Refill the grid using the bucket system
        this.fillBubbleGrid();
    }

    /**
     * Calculate a responsive scale factor based on screen size
     * Returns a multiplier for font sizes and UI elements
     */
    private getRenderDpr(): number {
        return Math.min(window.devicePixelRatio || 1, 3);
    }

    private getUIScaleFactor(): number {
        const dpr = this.getRenderDpr();
        // Base scale on the smaller dimension to ensure UI fits on both portrait and landscape
        const minDimension = Math.min(this.gameWidth, this.gameHeight);

        // Use 600px * dpr as our baseline - scale proportionally from there
        const baseSize = 600 * dpr;
        const scaleFactor = dpr * Math.max(0.7, Math.min(2.0, minDimension / baseSize));

        return scaleFactor;
    }

    /**
     * Reposition and rescale buttons based on current screen size
     */
    private repositionButtons() {
        const scaleFactor = this.getUIScaleFactor();

        if (this.settingsButton) {
            const settingsFontSize = Math.round(40 * scaleFactor);
            const settingsPadding = Math.round(16 * scaleFactor);
            const settingsPaddingV = Math.round(10 * scaleFactor);

            this.settingsButton.setPosition(Math.max(150, Math.round(150 * scaleFactor)), Math.round(36 * scaleFactor));
            this.settingsButton.setStyle({ fontSize: `${settingsFontSize}px` });
            this.settingsButton.setPadding(settingsPadding, settingsPaddingV, settingsPadding, settingsPaddingV);
        }

        if (this.progressText) {
            // Scale the progress counter
            const progressFontSize = Math.round(32 * scaleFactor);
            const progressPadding = Math.round(20 * scaleFactor);
            const progressPaddingV = Math.round(10 * scaleFactor);

            this.progressText.setStyle({ fontSize: `${progressFontSize}px` });
            this.progressText.setPadding(progressPadding, progressPaddingV, progressPadding, progressPaddingV);
        }
    }

    private fillSpecificSpot(x: number, y: number) {
        // Don't create bubbles if we're resetting
        if (this.isResetting) {
            return;
        }

        // Create a unique key for this position
        const positionKey = `${x},${y}`;

        const isBroadside = this.currentWorldId === 2 && this.currentLevelNumber === 8;
        const refillKey = isBroadside ? `broadside_${Date.now()}_${Math.random()}` : positionKey;

        // Don't schedule multiple refills for the same position
        if (this.pendingRefills.has(refillKey)) {
            return;
        }

        // Only schedule refill if we have bubbles in the bucket or we're in infinite mode
        if (this.bubbleBucket.length > 0 || this.TOTAL_BUBBLES === -1) {
            this.pendingRefills.add(refillKey);

            // Schedule the refill after the configured delay (snappier on 2-8 Broadside)
            this.time.delayedCall(isBroadside ? 250 : this.REFILL_DELAY, () => {
                // Don't create bubbles if we're resetting
                if (this.isResetting) {
                    this.pendingRefills.delete(refillKey);
                    return;
                }

                this.pendingRefills.delete(refillKey);

                // In infinite mode, create a new bubble if bucket is empty
                let bubble: Sprite;
                if (this.bubbleBucket.length > 0) {
                    bubble = this.bubbleBucket.shift()!; // Take from bucket
                } else if (this.TOTAL_BUBBLES === -1) {
                    // Create a new bubble for infinite mode when bucket is empty
                    bubble = this.createBubble(x, y);
                } else {
                    return; // No bubble available and not infinite mode
                }

                // Only gate stationary grid refills on isPositionEmpty; moving levels should never drop bucket items
                if (this.moveSpeed > 0 || this.isPositionEmpty(x, y)) {
                    // FIRST: Stop any existing animations on this bubble
                    this.tweens.killTweensOf(bubble);
                    if ((bubble as any).floatTween) {
                        (bubble as any).floatTween.destroy();
                        (bubble as any).floatTween = null;
                    }

                    // Position the bubble (scatter randomly for moving levels)
                    if (this.moveSpeed > 0) {
                        const half = this.bubbleSize / 2;
                        const minX = half;
                        const maxX = Math.max(half + 1, this.gameWidth - half);
                        const minY = this.getTopMargin() + half;
                        const maxY = Math.max(minY + 1, this.gameHeight - half);
                        bubble.x = randomInt(Math.round(minX), Math.round(maxX));
                        bubble.y = randomInt(Math.round(minY), Math.round(maxY));
                    } else {
                        bubble.x = x;
                        bubble.y = y;
                    }
                    bubble.setVisible(true);

                    // Add to active bubbles set immediately
                    this.bubbles.add(bubble);
                    this.assignBubbleVelocity(bubble);

                    // Set up interactivity immediately
                    this.resetBubbleInteractivity(bubble);

                    if (this.currentWorldId === 2 && this.currentLevelNumber === 9) {
                        // Shark Fin (2-9): enter smoothly from the left/right water edges, never from thin air
                        const half = this.bubbleSize / 2;
                        const minY = this.getTopMargin() + half;
                        const maxY = Math.max(minY + 1, this.gameHeight - half);
                        const minWaterY = Math.max(minY, this.gameHeight * 0.44 + half);
                        const bv = (bubble as any).vx ?? 0;
                        bubble.x = bv >= 0 ? -half : this.gameWidth + half;
                        bubble.y = randomInt(Math.round(minWaterY), Math.round(maxY));
                        bubble.setAlpha(1);
                    } else if (this.currentWorldId === 2 && this.currentLevelNumber === 8) {
                        const portIdx = Math.floor(Math.random() * 4);
                        const b = bubble as any;
                        const half = this.bubbleSize / 2;
                        const minX = half;
                        const maxX = Math.max(half + 1, this.gameWidth - half);
                        const minY = this.getTopMargin() + half;
                        const maxBombY = Math.max(minY + 40, this.gameHeight * 0.72);
                        b.broadsideOriginX = this.gameWidth * (0.36 + portIdx * 0.09);
                        b.broadsideOriginY = this.gameHeight * 0.58;
                        b.broadsideTargetX = minX + Math.random() * Math.max(1, maxX - minX);
                        b.broadsideTargetY = minY + Math.random() * Math.max(1, maxBombY - minY);
                        b.broadsideT = 0;
                        b.broadsideDuration = 5.4 + Math.random() * 1.4;
                        bubble.x = b.broadsideOriginX;
                        bubble.y = b.broadsideOriginY;
                        bubble.setAlpha(1);
                    } else {
                        // Start with alpha 0 for fade-in animation
                        bubble.setAlpha(0);

                        // Animate the bubble fading in
                        this.tweens.add({
                            targets: bubble,
                            alpha: 1,
                            ease: 'Cubic.easeInOut',
                            duration: 1500
                        });
                    }
                } else {
                    bubble.setVisible(false);
                    bubble.x = -1000;
                    bubble.y = -1000;
                    this.bubbleBucket.push(bubble);
                }
            });
        }
    }

    private isPositionEmpty(x: number, y: number): boolean {
        // Check if any active bubble is at this position (within a small tolerance)
        const tolerance = 10;
        for (const bubble of this.bubbles) {
            if (Math.abs(bubble.x - x) < tolerance && Math.abs(bubble.y - y) < tolerance) {
                return false;
            }
        }
        return true;
    }

    private triggerBroadsideHitMiss(hx: number, hy: number) {
        this.missedTaps++;
        this.updateProgressCounter();

        try {
            playExplosionSound(this);
        } catch (e) {
            console.warn('Explosion sound failed:', e);
        }

        this.cameras.main.shake(180, 0.008);
        const flash = this.add.rectangle(this.gameWidth / 2, this.gameHeight / 2, this.gameWidth, this.gameHeight, 0xff3b00, 0.28).setDepth(30);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 280,
            onComplete: () => flash.destroy(),
        });

        const blast = this.add.circle(hx, hy, this.bubbleSize * 0.5, 0xffd43b, 0.85).setDepth(31);
        this.tweens.add({
            targets: blast,
            scaleX: 2.6,
            scaleY: 2.6,
            alpha: 0,
            duration: 320,
            onComplete: () => blast.destroy(),
        });
    }

    finalize() {
        if (this.isFinalized) return;
        this.isFinalized = true;

        try {
            playSound(this, 'victory');
        } catch (e) {
            console.warn('Victory sound failed:', e);
        }

        completeBubbleLevel(this.missedTaps);
    }

    public update(time: number, delta: number): void {
        if (this.isFinalized || bubbleScreen() !== 'play') return;

        const dt = Math.min(delta, 50) / 1000;
        const topMargin = this.getTopMargin();
        const half = this.bubbleSize / 2;
        const wallHalf = this.getVisualHalf();
        const minX = wallHalf;
        const maxX = Math.max(wallHalf + 1, this.gameWidth - wallHalf);
        const minY = topMargin + wallHalf;
        const maxY = Math.max(minY + 1, this.gameHeight - wallHalf);

        const wrapToAdd: Sprite[] = [];
        const wrapToRemove: Sprite[] = [];

        this.bubbles.forEach((bubble) => {
            const b = bubble as any;
            const phase = (b.animPhase as number) ?? 0;

            if (this.moveSpeed > 0 && b.vx !== undefined && b.vy !== undefined) {
                const isBat = b.isCivilian && this.civilianStyle === 'bat';
                const speedMult = isBat ? 1.65 : 1;
                if (isBat) {
                    bubble.x += (b.vx * speedMult + Math.cos(time * 0.006 + phase) * 85) * dt;
                    bubble.y += (b.vy * speedMult + Math.sin(time * 0.009 + phase * 2.3) * 135) * dt;
                    if (b.baseScale) {
                        const flap = 0.7 + 0.35 * Math.abs(Math.sin(time * 0.016 + phase));
                        bubble.setScale(b.baseScale, b.baseScale * flap);
                    }
                    if (bubble.x < minX) {
                        bubble.x = minX;
                        b.vx = Math.abs(b.vx);
                    } else if (bubble.x > maxX) {
                        bubble.x = maxX;
                        b.vx = -Math.abs(b.vx);
                    }
                    if (bubble.y < minY) {
                        bubble.y = minY;
                        b.vy = Math.abs(b.vy);
                    } else if (bubble.y > maxY) {
                        bubble.y = maxY;
                        b.vy = -Math.abs(b.vy);
                    }
                } else if (this.currentModifier === 'gravity') {
                    if (this.bubbleStyle === 'leaf' && !b.isCivilian) {
                        // Falling leaves glide in side-to-side pendulum arcs
                        const swing = Math.sin(time * 0.0022 + phase);
                        const arcDrop = 0.78 + 0.32 * (1 - Math.abs(swing));
                        bubble.y += Math.max(34, this.moveSpeed) * arcDrop * dt;
                        bubble.x += swing * 58 * dt;
                        bubble.setAngle(swing * -32);
                    } else {
                        bubble.y += Math.max(40, this.moveSpeed) * dt;
                        bubble.x += Math.sin(time * 0.002 + phase) * 14 * dt;
                    }
                    const wrapTop = topMargin - half;
                    const wrapSpan = (this.gameHeight + half) - wrapTop;
                    if (bubble.y > this.gameHeight + half) {
                        bubble.y -= wrapSpan;
                    }
                    if (bubble.x < minX) bubble.x = minX;
                    if (bubble.x > maxX) bubble.x = maxX;
                } else if (this.currentWorldId === 1 && this.currentLevelNumber === 15 && !b.isCivilian) {
                    // Stormy Gale (1-15): swirling cyclone vortex with weird floating wobble (no collisions)
                    const cx = (minX + maxX) / 2;
                    const cy = (minY + maxY) / 2;
                    const maxRx = Math.max(40, (maxX - minX) * 0.5);
                    const maxRy = Math.max(40, (maxY - minY) * 0.5);
                    if (b.cycloneAng === undefined) {
                        b.cycloneAng = Math.atan2(bubble.y - cy, bubble.x - cx);
                        b.cycloneBaseRad = Math.max(
                            0.50,
                            Math.min(1.04, Math.hypot((bubble.x - cx) / maxRx, (bubble.y - cy) / maxRy))
                        );
                    }
                    const normRad = b.cycloneBaseRad as number;
                    const angSpeed = (0.36 + 0.28 * (1 - Math.min(1, normRad))) * (1 + 0.28 * Math.sin(time * 0.0016 + phase));
                    b.cycloneAng += angSpeed * dt;
                    const weirdRad = Math.max(
                        0.46,
                        Math.min(1.06, normRad + Math.sin(time * 0.0022 + phase * 2.3) * 0.10)
                    );
                    bubble.x = Phaser.Math.Clamp(cx + Math.cos(b.cycloneAng) * maxRx * weirdRad, minX, maxX);
                    bubble.y = Phaser.Math.Clamp(
                        cy + Math.sin(b.cycloneAng) * maxRy * weirdRad + Math.cos(time * 0.0028 + phase) * 10,
                        minY,
                        maxY
                    );
                    bubble.setAngle(Phaser.Math.RadToDeg(b.cycloneAng) + 90 + Math.sin(time * 0.003 + phase) * 18);
                } else if (this.currentModifier === 'zigzag') {
                    if (this.currentWorldId === 1 && this.currentLevelNumber === 17 && !b.isCivilian) {
                        // Snowfall (1-17): chaotic swirling gusts in all directions (no collisions)
                        const turn = Math.sin(time * 0.0028 + phase * 4.1) * 2.2 * dt;
                        const cosT = Math.cos(turn);
                        const sinT = Math.sin(turn);
                        const nvx = b.vx * cosT - b.vy * sinT;
                        const nvy = b.vx * sinT + b.vy * cosT;
                        b.vx = nvx;
                        b.vy = nvy;
                        bubble.x += (b.vx + Math.cos(time * 0.0035 + phase * 2.7) * 28) * dt;
                        bubble.y += (b.vy + Math.sin(time * 0.0042 + phase * 1.9) * 28) * dt;
                        bubble.angle += (phase > Math.PI ? 1 : -1) * 55 * dt;
                    } else if (this.bubbleStyle === 'leaf' && !b.isCivilian) {
                        // Breezy Woods (1-12): leaves glide in breezy side-to-side arcs as they drift
                        const swing = Math.sin(time * 0.0024 + phase);
                        const arcDrop = 0.75 + 0.35 * (1 - Math.abs(swing));
                        bubble.x += (b.vx * 0.35 + swing * 66) * dt;
                        bubble.y += Math.max(32, this.moveSpeed * 0.85) * arcDrop * dt;
                        bubble.setAngle(swing * -34);
                        const wrapTop = topMargin - half;
                        const wrapSpan = (this.gameHeight + half) - wrapTop;
                        if (bubble.y > this.gameHeight + half) {
                            bubble.y -= wrapSpan;
                        }
                    } else {
                        bubble.x += b.vx * dt;
                        bubble.y += (b.vy + Math.sin(time * 0.005 + phase) * this.moveSpeed * 0.85) * dt;
                    }
                    if (bubble.x < minX) {
                        bubble.x = minX;
                        b.vx = Math.abs(b.vx);
                    } else if (bubble.x > maxX) {
                        bubble.x = maxX;
                        b.vx = -Math.abs(b.vx);
                    }
                    if (this.bubbleStyle !== 'leaf' || b.isCivilian) {
                        if (bubble.y < minY) {
                            bubble.y = minY;
                            b.vy = Math.abs(b.vy);
                        } else if (bubble.y > maxY) {
                            bubble.y = maxY;
                            b.vy = -Math.abs(b.vy);
                        }
                    }
                } else if (this.currentModifier === 'wrap') {
                    if (this.bubbleStyle === 'petal' && !b.isCivilian && b.spawnTime && time - b.spawnTime > 900) {
                        const turn = Math.sin(time * 0.0022 + phase * 3.1) * 1.45 * dt;
                        const cosT = Math.cos(turn);
                        const sinT = Math.sin(turn);
                        const nvx = b.vx * cosT - b.vy * sinT;
                        const nvy = b.vx * sinT + b.vy * cosT;
                        b.vx = nvx;
                        b.vy = nvy;
                        bubble.angle += Math.sin(time * 0.003 + phase) * 55 * dt;
                    }
                    if (this.currentWorldId === 2 && this.currentLevelNumber === 8 && !b.isCivilian) {
                        // Broadside (2-8): max 3 cannonballs at a time firing in 3D perspective arc; if one hits, lose stars!
                        const maxBombY = Math.max(minY + 40, this.gameHeight * 0.72);
                        if (b.broadsideT === undefined || b.broadsideDuration === undefined || b.broadsideTargetX === undefined || b.broadsideTargetY === undefined) {
                            const portIdx = Math.floor(Math.random() * 4);
                            b.broadsideOriginX = this.gameWidth * (0.36 + portIdx * 0.09);
                            b.broadsideOriginY = this.gameHeight * 0.58;
                            b.broadsideTargetX = minX + Math.random() * Math.max(1, maxX - minX);
                            b.broadsideTargetY = minY + Math.random() * Math.max(1, maxBombY - minY);
                            b.broadsideT = Math.random() * 0.35;
                            b.broadsideDuration = 5.4 + Math.random() * 1.4;
                        }
                        b.broadsideT += dt / (b.broadsideDuration as number);
                        if (b.broadsideT >= 1) {
                            this.triggerBroadsideHitMiss(bubble.x, bubble.y);
                            b.broadsideT = 0;
                            const portIdx = Math.floor(Math.random() * 4);
                            b.broadsideOriginX = this.gameWidth * (0.36 + portIdx * 0.09);
                            b.broadsideTargetX = minX + Math.random() * Math.max(1, maxX - minX);
                            b.broadsideTargetY = minY + Math.random() * Math.max(1, maxBombY - minY);
                            bubble.setTint(b.bubbleColor);
                        }
                        const t = b.broadsideT as number;
                        const arcLift = Math.sin(t * Math.PI) * this.gameHeight * 0.16;
                        bubble.x = (b.broadsideOriginX as number) + ((b.broadsideTargetX as number) - (b.broadsideOriginX as number)) * t;
                        bubble.y = Phaser.Math.Clamp(
                            (b.broadsideOriginY as number) + ((b.broadsideTargetY as number) - (b.broadsideOriginY as number)) * t - arcLift,
                            minY,
                            maxBombY
                        );
                        const perspScale = (0.24 + 0.65 * t + 2.55 * Math.pow(t, 2.5)) * (b.baseScale as number);
                        const pulseBoost = t > 0.4 ? 1 + 0.1 * Math.abs(Math.sin(Math.pow(t, 2.2) * 75)) : 1;
                        bubble.setScale(perspScale * pulseBoost);
                        bubble.setDepth(1 + t * 2.5);
                        bubble.angle += (85 + t * 160) * dt;
                        if (t > 0.38) {
                            const phaseFlash = Math.sin(Math.pow(t, 2.2) * 75);
                            bubble.setTint(phaseFlash > 0.25 ? 0xff2e00 : phaseFlash < -0.25 ? 0xffffff : 0xffe066);
                        } else {
                            bubble.setTint(b.bubbleColor);
                        }
                    } else if (this.currentWorldId === 2 && this.currentLevelNumber === 9) {
                        // Shark Fin (2-9): floaties bob & sharks patrol horizontally in water with Y-depth perspective
                        const minWaterY = Math.max(minY, this.gameHeight * 0.44 + half);
                        if (b.isCivilian) {
                            bubble.x += b.vx * dt;
                            bubble.y += Math.sin(time * 0.003 + phase) * 14 * this.getRenderDpr() * dt;
                            bubble.setFlipX(b.vx < 0);
                        } else {
                            bubble.x += b.vx * 0.55 * dt;
                            bubble.y += (b.vy * 0.35 + Math.sin(time * 0.003 + phase) * 14 * this.getRenderDpr()) * dt;
                        }
                        if (bubble.x < -half && b.vx < 0) {
                            bubble.x = this.gameWidth + half;
                        } else if (bubble.x > this.gameWidth + half && b.vx > 0) {
                            bubble.x = -half;
                        }
                        if (bubble.y < minWaterY) {
                            bubble.y = minWaterY;
                            b.vy = Math.abs(b.vy);
                        } else if (bubble.y > maxY) {
                            bubble.y = maxY;
                            b.vy = -Math.abs(b.vy);
                        }
                        const depthT = (bubble.y - minWaterY) / Math.max(1, maxY - minWaterY);
                        const persp = 0.72 + depthT * 0.46;
                        bubble.setScale((b.baseScale as number) * persp);
                        bubble.setDepth(1 + depthT * 2.5);
                    } else if (this.currentWorldId === 2 && this.currentLevelNumber === 2 && !b.isCivilian) {
                        // Rolling Waves (2-2): sweep inward with rolling ocean crest inside the water zone
                        const rollSpeed = Math.max(55 * this.getRenderDpr(), this.moveSpeed * 0.95);
                        const minWaterY = Math.max(minY, this.gameHeight * 0.42);
                        bubble.x -= rollSpeed * dt;
                        bubble.y = Phaser.Math.Clamp(
                            bubble.y + Math.sin(time * 0.0035 + bubble.x * 0.012) * rollSpeed * 0.55 * dt,
                            minWaterY,
                            maxY
                        );
                        b.vx = -rollSpeed;
                        b.vy = 0;
                    } else {
                        bubble.x += b.vx * dt;
                        bubble.y += b.vy * dt;
                    }

                    const exitingLeft = bubble.x < wallHalf && b.vx < 0;
                    const exitingRight = bubble.x > this.gameWidth - wallHalf && b.vx > 0;
                    const exitingTop = bubble.y < topMargin + wallHalf && b.vy < 0;
                    const exitingBottom = bubble.y > this.gameHeight - wallHalf && b.vy > 0;

                    if (!b.hasSpawnedWrapTwin && (exitingLeft || exitingRight || exitingTop || exitingBottom)) {
                        b.hasSpawnedWrapTwin = true;
                        const minWrapY = (this.currentWorldId === 2 && this.currentLevelNumber === 2)
                            ? Math.max(minY, this.gameHeight * 0.42)
                            : minY;
                        const twinX = exitingLeft
                            ? maxX - Math.random() * wallHalf * 0.6
                            : exitingRight
                                ? minX + Math.random() * wallHalf * 0.6
                                : Phaser.Math.Clamp(bubble.x, minX, maxX);
                        const twinY = exitingTop
                            ? maxY - Math.random() * wallHalf * 0.6
                            : exitingBottom
                                ? minWrapY + Math.random() * wallHalf * 0.6
                                : Phaser.Math.Clamp(bubble.y, minWrapY, maxY);
                        const twin = this.createBubble(twinX, twinY, b.bubbleColor, Boolean(b.isCivilian));
                        const tb = twin as any;
                        twin.x = twinX;
                        twin.y = twinY;
                        this.resetBubbleInteractivity(twin);
                        this.assignBubbleVelocity(twin);
                        tb.vx = b.vx;
                        tb.vy = b.vy;
                        const targetScale = twin.scaleX;
                        twin.setAlpha(0);
                        twin.setScale(targetScale * 0.35);
                        this.tweens.add({
                            targets: twin,
                            alpha: 1,
                            scaleX: targetScale,
                            scaleY: targetScale,
                            duration: 240,
                            ease: 'Back.easeOut',
                        });
                        wrapToAdd.push(twin);
                    }

                    if (
                        bubble.x < -half ||
                        bubble.x > this.gameWidth + half ||
                        bubble.y < topMargin - half ||
                        bubble.y > this.gameHeight + half
                    ) {
                        wrapToRemove.push(bubble);
                    }
                } else {
                    if (this.bubbleStyle === 'petal' && !b.isCivilian && b.spawnTime && time - b.spawnTime > 900) {
                        const turn = Math.sin(time * 0.0022 + phase * 3.1) * 1.45 * dt;
                        const cosT = Math.cos(turn);
                        const sinT = Math.sin(turn);
                        const nvx = b.vx * cosT - b.vy * sinT;
                        const nvy = b.vx * sinT + b.vy * cosT;
                        b.vx = nvx;
                        b.vy = nvy;
                        bubble.angle += Math.sin(time * 0.003 + phase) * 55 * dt;
                    }
                    if (this.currentWorldId === 2 && this.currentLevelNumber === 8 && !b.isCivilian) {
                        // Broadside (2-8): max 3 cannonballs at a time firing in 3D perspective arc; if one hits, lose stars!
                        const maxBombY = Math.max(minY + 40, this.gameHeight * 0.72);
                        if (b.broadsideT === undefined || b.broadsideDuration === undefined || b.broadsideTargetX === undefined || b.broadsideTargetY === undefined) {
                            const portIdx = Math.floor(Math.random() * 4);
                            b.broadsideOriginX = this.gameWidth * (0.36 + portIdx * 0.09);
                            b.broadsideOriginY = this.gameHeight * 0.58;
                            b.broadsideTargetX = minX + Math.random() * Math.max(1, maxX - minX);
                            b.broadsideTargetY = minY + Math.random() * Math.max(1, maxBombY - minY);
                            b.broadsideT = Math.random() * 0.35;
                            b.broadsideDuration = 5.4 + Math.random() * 1.4;
                        }
                        b.broadsideT += dt / (b.broadsideDuration as number);
                        if (b.broadsideT >= 1) {
                            this.triggerBroadsideHitMiss(bubble.x, bubble.y);
                            b.broadsideT = 0;
                            const portIdx = Math.floor(Math.random() * 4);
                            b.broadsideOriginX = this.gameWidth * (0.36 + portIdx * 0.09);
                            b.broadsideTargetX = minX + Math.random() * Math.max(1, maxX - minX);
                            b.broadsideTargetY = minY + Math.random() * Math.max(1, maxBombY - minY);
                            bubble.setTint(b.bubbleColor);
                        }
                        const t = b.broadsideT as number;
                        const arcLift = Math.sin(t * Math.PI) * this.gameHeight * 0.16;
                        bubble.x = (b.broadsideOriginX as number) + ((b.broadsideTargetX as number) - (b.broadsideOriginX as number)) * t;
                        bubble.y = Phaser.Math.Clamp(
                            (b.broadsideOriginY as number) + ((b.broadsideTargetY as number) - (b.broadsideOriginY as number)) * t - arcLift,
                            minY,
                            maxBombY
                        );
                        const perspScale = (0.24 + 0.65 * t + 2.55 * Math.pow(t, 2.5)) * (b.baseScale as number);
                        const pulseBoost = t > 0.4 ? 1 + 0.1 * Math.abs(Math.sin(Math.pow(t, 2.2) * 75)) : 1;
                        bubble.setScale(perspScale * pulseBoost);
                        bubble.setDepth(1 + t * 2.5);
                        bubble.angle += (85 + t * 160) * dt;
                        if (t > 0.38) {
                            const phaseFlash = Math.sin(Math.pow(t, 2.2) * 75);
                            bubble.setTint(phaseFlash > 0.25 ? 0xff2e00 : phaseFlash < -0.25 ? 0xffffff : 0xffe066);
                        } else {
                            bubble.setTint(b.bubbleColor);
                        }
                    } else if (this.currentWorldId === 2 && this.currentLevelNumber === 9) {
                        // Shark Fin (2-9): floaties bob & sharks patrol horizontally in water with Y-depth perspective
                        const minWaterY = Math.max(minY, this.gameHeight * 0.44 + half);
                        if (b.isCivilian) {
                            bubble.x += b.vx * dt;
                            bubble.y += Math.sin(time * 0.003 + phase) * 14 * this.getRenderDpr() * dt;
                            bubble.setFlipX(b.vx < 0);
                        } else {
                            bubble.x += b.vx * 0.55 * dt;
                            bubble.y += (b.vy * 0.35 + Math.sin(time * 0.003 + phase) * 14 * this.getRenderDpr()) * dt;
                        }
                        if (bubble.x < -half && b.vx < 0) {
                            bubble.x = this.gameWidth + half;
                        } else if (bubble.x > this.gameWidth + half && b.vx > 0) {
                            bubble.x = -half;
                        }
                        if (bubble.y < minWaterY) {
                            bubble.y = minWaterY;
                            b.vy = Math.abs(b.vy);
                        } else if (bubble.y > maxY) {
                            bubble.y = maxY;
                            b.vy = -Math.abs(b.vy);
                        }
                        const depthT = (bubble.y - minWaterY) / Math.max(1, maxY - minWaterY);
                        const persp = 0.72 + depthT * 0.46;
                        bubble.setScale((b.baseScale as number) * persp);
                        bubble.setDepth(1 + depthT * 2.5);
                    } else if (this.currentWorldId === 2 && this.currentLevelNumber === 2 && !b.isCivilian) {
                        // Rolling Waves (2-2): sweep inward with rolling ocean crest rise & fall
                        const rollSpeed = Math.max(55 * this.getRenderDpr(), this.moveSpeed * 0.95);
                        bubble.x -= rollSpeed * dt;
                        bubble.y += Math.sin(time * 0.0035 + bubble.x * 0.012) * rollSpeed * 0.55 * dt;
                        bubble.setAngle(Math.sin(time * 0.0035 + bubble.x * 0.012) * 14);
                        b.vx = -rollSpeed;
                        b.vy = 0;
                    } else {
                        bubble.x += b.vx * dt;
                        bubble.y += b.vy * dt;
                    }
                    if (bubble.x < minX) {
                        bubble.x = minX;
                        b.vx = Math.abs(b.vx);
                    } else if (bubble.x > maxX) {
                        bubble.x = maxX;
                        b.vx = -Math.abs(b.vx);
                    }

                    if (bubble.y < minY) {
                        bubble.y = minY;
                        b.vy = Math.abs(b.vy);
                    } else if (bubble.y > maxY) {
                        bubble.y = maxY;
                        b.vy = -Math.abs(b.vy);
                    }
                }
            }

            if (this.currentModifier === 'pulse' && b.baseScale) {
                const isGentlePulse = this.currentWorldId === 1 && this.currentLevelNumber === 2;
                const factor = isGentlePulse
                    ? 0.94 + 0.08 * (0.5 + 0.5 * Math.sin(time * 0.004 + phase))
                    : 0.65 + 0.6 * (0.5 + 0.5 * Math.sin(time * 0.004 + phase));
                bubble.setScale(b.baseScale * factor);
            }

            if (this.bubbleStyle === 'firefly' && b.baseScale) {
                const flap = 0.82 + 0.2 * Math.abs(Math.sin(time * 0.018 + phase));
                bubble.setScale(b.baseScale, b.baseScale * flap);
                bubble.setAlpha(0.65 + 0.35 * (0.5 + 0.5 * Math.sin(time * 0.006 + phase)));
                bubble.setAngle(Math.sin(time * 0.005 + phase) * 14);
            }

            if (this.bubbleStyle === 'dandelion' && !b.isCivilian) {
                bubble.setAngle(Math.sin(time * 0.003 + phase) * 18);
            }

            if (this.bubbleStyle === 'pinwheel' && !b.isCivilian) {
                bubble.angle += 95 * dt;
            }

            if (b.isCivilian && (this.civilianStyle === 'bee' || this.civilianStyle === 'butterfly' || this.civilianStyle === 'dragonfly' || this.civilianStyle === 'bird' || this.civilianStyle === 'seagull') && b.baseScale) {
                const buzz = 0.88 + 0.14 * Math.abs(Math.sin(time * 0.02 + phase));
                bubble.setScale(b.baseScale, b.baseScale * buzz);
                bubble.setAngle(Math.sin(time * 0.007 + phase) * 10);
            }

            if (this.currentModifier === 'peekaboo') {
                const wave = 0.5 + 0.5 * Math.sin(time * 0.0032 + phase);
                bubble.setAlpha(wave < 0.25 ? 0.05 : Math.min(1, wave * 1.15));
            }

            if (b.isCivilian && this.civilianStyle === 'smiley') {
                let face = this.civilianFaces.get(bubble);
                if (!face) {
                    face = this.createCivilianFace(bubble);
                    this.civilianFaces.set(bubble, face);
                }
                face.setPosition(bubble.x, bubble.y);
                face.setVisible(bubble.visible);
            }
        });

        for (const twin of wrapToAdd) {
            this.bubbles.add(twin);
        }
        for (const exited of wrapToRemove) {
            this.bubbles.delete(exited);
            const face = this.civilianFaces.get(exited);
            if (face) {
                face.destroy();
                this.civilianFaces.delete(exited);
            }
            exited.destroy();
        }

        for (const obs of this.obstacles) {
            const o = obs as any;
            if (o.driftSpeed) {
                o.x += o.driftSpeed * dt;
                const margin = (o.wrapMargin as number) ?? 200;
                if (o.driftSpeed > 0 && o.x > this.gameWidth + margin) {
                    o.x = -margin;
                } else if (o.driftSpeed < 0 && o.x < -margin) {
                    o.x = this.gameWidth + margin;
                }
            }
        }

        if (this.bgCannonball && this.cannonArc) {
            const { startX, endX, baseY, arcH, scale } = this.cannonArc;
            const flyDur = 2.1;
            const waitDur = 3.0;
            this.cannonBattleTimer += dt;

            const spawnImpactExplosion = (ix: number, iy: number) => {
                const dpr = this.getRenderDpr();
                const boom = this.add.circle(ix, iy, 16 * scale * dpr, 0xff5400, 0.92).setDepth(-4);
                boom.setStrokeStyle(4 * dpr, 0xffe066, 0.95);
                this.tweens.add({
                    targets: boom,
                    scaleX: 2.5,
                    scaleY: 2.5,
                    alpha: 0,
                    duration: 320,
                    ease: 'Cubic.easeOut',
                    onComplete: () => boom.destroy(),
                });
                const smoke = this.add.circle(ix, iy - 8 * scale * dpr, 12 * scale * dpr, 0xffffff, 0.7).setDepth(-4);
                this.tweens.add({
                    targets: smoke,
                    y: iy - 34 * scale * dpr,
                    scaleX: 2.0,
                    scaleY: 2.0,
                    alpha: 0,
                    duration: 520,
                    ease: 'Sine.easeOut',
                    onComplete: () => smoke.destroy(),
                });
            };

            if (this.cannonBattlePhase === 'fly_right') {
                const tArc = Math.min(1, this.cannonBattleTimer / flyDur);
                this.bgCannonball.setVisible(true);
                this.bgCannonball.setPosition(
                    startX + (endX - startX) * tArc,
                    baseY - Math.sin(tArc * Math.PI) * arcH
                );
                if (this.cannonBattleTimer >= flyDur) {
                    this.bgCannonball.setVisible(false);
                    spawnImpactExplosion(endX, baseY);
                    this.cannonBattlePhase = 'wait_right';
                    this.cannonBattleTimer = 0;
                }
            } else if (this.cannonBattlePhase === 'wait_right') {
                this.bgCannonball.setVisible(false);
                if (this.cannonBattleTimer >= waitDur) {
                    this.cannonBattlePhase = 'fly_left';
                    this.cannonBattleTimer = 0;
                }
            } else if (this.cannonBattlePhase === 'fly_left') {
                const tArc = Math.min(1, this.cannonBattleTimer / flyDur);
                this.bgCannonball.setVisible(true);
                this.bgCannonball.setPosition(
                    endX + (startX - endX) * tArc,
                    baseY - Math.sin(tArc * Math.PI) * arcH
                );
                if (this.cannonBattleTimer >= flyDur) {
                    this.bgCannonball.setVisible(false);
                    spawnImpactExplosion(startX, baseY);
                    this.cannonBattlePhase = 'wait_left';
                    this.cannonBattleTimer = 0;
                }
            } else {
                this.bgCannonball.setVisible(false);
                if (this.cannonBattleTimer >= waitDur) {
                    this.cannonBattlePhase = 'fly_right';
                    this.cannonBattleTimer = 0;
                }
            }
        }

        for (const item of this.bgAmbientItems) {
            item.update(time, dt);
        }

        // Collision separation so petals and gravity items don't overlap/bunch up
        if ((this.bubbleStyle === 'petal' || this.currentModifier === 'gravity') && this.moveSpeed > 0) {
            const activeItems = Array.from(this.bubbles).filter(
                (p) => p.visible && p.input?.enabled && !(p as any).isCivilian
            );
            const minDist = this.bubbleSize * (this.bubbleStyle === 'petal' ? 0.56 : 0.92);
            const minDistSq = minDist * minDist;
            const half = this.bubbleSize / 2;
        const wallHalf = this.getVisualHalf();
            const topMargin = this.getTopMargin();
            const minX = wallHalf;
            const maxX = Math.max(wallHalf + 1, this.gameWidth - wallHalf);
            const minY = topMargin + wallHalf;
            const maxY = Math.max(minY + 1, this.gameHeight - wallHalf);

            for (let i = 0; i < activeItems.length; i++) {
                const a = activeItems[i];
                const ba = a as any;
                for (let j = i + 1; j < activeItems.length; j++) {
                    const b = activeItems[j];
                    const bb = b as any;
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < minDistSq && distSq > 0.0001) {
                        const dist = Math.sqrt(distSq);
                        const nx = dx / dist;
                        const ny = dy / dist;
                        const overlap = (minDist - dist) * 0.5;
                        a.x = Phaser.Math.Clamp(a.x - nx * overlap, minX, maxX);
                        b.x = Phaser.Math.Clamp(b.x + nx * overlap, minX, maxX);
                        if (this.currentModifier === 'gravity') {
                            a.y -= ny * overlap;
                            b.y += ny * overlap;
                        } else {
                            a.y = Phaser.Math.Clamp(a.y - ny * overlap, minY, maxY);
                            b.y = Phaser.Math.Clamp(b.y + ny * overlap, minY, maxY);
                        }

                        if (this.bubbleStyle === 'petal') {
                            const rvx = (bb.vx ?? 0) - (ba.vx ?? 0);
                            const rvy = (bb.vy ?? 0) - (ba.vy ?? 0);
                            const relDot = rvx * nx + rvy * ny;
                            if (relDot < 0) {
                                ba.vx = (ba.vx ?? 0) + relDot * nx;
                                ba.vy = (ba.vy ?? 0) + relDot * ny;
                                bb.vx = (bb.vx ?? 0) - relDot * nx;
                                bb.vy = (bb.vy ?? 0) - relDot * ny;
                            }
                        }
                    }
                }
            }
        }
    }

    private createCivilianFace(bubble: Sprite) {
        const r = this.bubbleSize * 0.24;
        const g = this.add.graphics({ x: bubble.x, y: bubble.y }).setDepth(2);
        // Cute eyes & big smile
        g.fillStyle(0x2b2d42, 1);
        g.fillCircle(-r * 0.45, -r * 0.25, Math.max(2.5, r * 0.18));
        g.fillCircle(r * 0.45, -r * 0.25, Math.max(2.5, r * 0.18));
        g.lineStyle(Math.max(2.5, r * 0.16), 0x2b2d42, 1);
        g.beginPath();
        g.arc(0, r * 0.05, r * 0.55, Phaser.Math.DegToRad(15), Phaser.Math.DegToRad(165), false);
        g.strokePath();
        return g;
    }

    private getFlowerSpiralCenters(): { x: number; y: number }[] {
        const topMargin = this.getTopMargin();
        const half = this.bubbleSize / 2;
        const wallHalf = this.getVisualHalf();
        const minX = wallHalf;
        const maxX = Math.max(wallHalf + 1, this.gameWidth - wallHalf);
        const minY = topMargin + wallHalf;
        const maxY = Math.max(minY + 1, this.gameHeight - wallHalf);
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        const spanX = Math.max(40, (maxX - minX) * 0.42);
        const spanY = Math.max(40, (maxY - minY) * 0.42);
        return [
            { x: cx - spanX * 0.52, y: cy + spanY * 0.14 },
            { x: cx, y: cy - spanY * 0.22 },
            { x: cx + spanX * 0.52, y: cy + spanY * 0.14 },
        ];
    }

    private drawWorldBackground(worldId: number, levelNumber: number) {
        this.backgroundGraphics?.destroy();
        this.bgCannonball?.destroy();
        this.bgCannonball = null;
        this.cannonArc = null;
        for (const item of this.bgAmbientItems) {
            item.obj.destroy();
        }
        this.bgAmbientItems = [];
        const dpr = this.getRenderDpr();
        const w = this.gameWidth / dpr;
        const h = this.gameHeight / dpr;
        const g = this.add.graphics().setDepth(-5).setScale(dpr);

        if (worldId === 1) {
            this.drawWorld1Background(g, w, h, levelNumber);
            this.backgroundGraphics = g;
            this.addAmbientAnimations(worldId, levelNumber, dpr, w, h);
            return;
        }
        const t = (levelNumber - 1) / 19; // 0..1 progression across the world

        if (false) {
            if (this.bubbleStyle === 'raindrop') {
                // Gloomy rainy sky, dark rain clouds, muted hills, rain streaks & lightning
                g.fillGradientStyle(0x3d526b, 0x3d526b, 0x627d98, 0x627d98, 1);
                g.fillRect(0, 0, w, h);

                // Muted misty hills
                g.fillStyle(0x2d6a4f, 0.8);
                g.fillCircle(w * 0.25, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(0x1b4332, 0.9);
                g.fillCircle(w * 0.78, h * 1.05, Math.max(w, h) * 0.46);

                // Dark rain clouds across the top
                const cloudY = h * 0.14;
                g.fillStyle(0x334155, 0.9);
                for (let cx = 0; cx <= w + 60; cx += 90) {
                    g.fillCircle(cx, cloudY, 54);
                    g.fillCircle(cx + 42, cloudY - 14, 46);
                }

                // Distant lightning bolt silhouette in the clouds
                g.lineStyle(4, 0xffe066, 0.85);
                g.beginPath();
                g.moveTo(w * 0.72, cloudY + 28);
                g.lineTo(w * 0.68, cloudY + 62);
                g.lineTo(w * 0.74, cloudY + 64);
                g.lineTo(w * 0.67, cloudY + 106);
                g.strokePath();

                // Diagonal rain streaks across the sky
                g.lineStyle(2, 0xbde0fe, 0.32);
                for (let i = 0; i < 36; i++) {
                    const rx = ((i * 157 + 23) % 100) * 0.01 * w;
                    const ry = ((i * 223 + 41) % 90) * 0.01 * h;
                    g.lineBetween(rx, ry, rx - 8, ry + 26);
                }

                this.backgroundGraphics = g;
                return;
            }

            if (this.bubbleStyle === 'leaf') {
                if (levelNumber === 14) {
                    // Breezy Woods: walker's perspective inside a dense forest tunnel with gigantic trees top-to-bottom
                    const horizonY = h * 0.46;
                    // Warm golden sunlit sky peeking only through small canopy gaps
                    g.fillGradientStyle(0xffe066, 0xffe066, 0xf6bd60, 0xf6bd60, 1);
                    g.fillRect(0, 0, w, horizonY + 12);

                    // Shaded woodland floor
                    g.fillGradientStyle(0x6c3f1d, 0x6c3f1d, 0x3d220e, 0x3d220e, 1);
                    g.fillRect(0, horizonY, w, h - horizonY);

                    // Winding forest path receding into the trees
                    g.fillStyle(0xc89666, 0.95);
                    g.fillPoints([
                        { x: w * 0.47, y: horizonY },
                        { x: w * 0.53, y: horizonY },
                        { x: w * 0.80, y: h },
                        { x: w * 0.20, y: h },
                    ], true);
                    g.fillStyle(0xe6ccb2, 0.4);
                    g.fillPoints([
                        { x: w * 0.49, y: horizonY },
                        { x: w * 0.51, y: horizonY },
                        { x: w * 0.63, y: h },
                        { x: w * 0.37, y: h },
                    ], true);

                    // Deep forest backdrop shadow between far trunks
                    g.fillStyle(0x2b1708, 0.55);
                    g.fillRect(0, 0, w * 0.44, horizonY);
                    g.fillRect(w * 0.56, 0, w * 0.44, horizonY);

                    // Tall full-height tree trunks receding from foreground edges toward the path center
                    const trunks = [
                        // Far trunks near the path vanishing point
                        { x: w * 0.41, baseY: h * 0.53, w: 16, color: 0x4a2c18 },
                        { x: w * 0.59, baseY: h * 0.53, w: 16, color: 0x4a2c18 },
                        { x: w * 0.33, baseY: h * 0.62, w: 26, color: 0x52311b },
                        { x: w * 0.67, baseY: h * 0.62, w: 26, color: 0x52311b },
                        // Midground tall trunks
                        { x: w * 0.23, baseY: h * 0.75, w: 42, color: 0x5c3a21 },
                        { x: w * 0.77, baseY: h * 0.75, w: 42, color: 0x5c3a21 },
                        { x: w * 0.13, baseY: h * 0.89, w: 62, color: 0x4e2f1a },
                        { x: w * 0.87, baseY: h * 0.89, w: 62, color: 0x4e2f1a },
                        // Gigantic foreground framing trunks spanning top to bottom
                        { x: w * 0.02, baseY: h * 1.02, w: 86, color: 0x3b2212 },
                        { x: w * 0.98, baseY: h * 1.02, w: 86, color: 0x3b2212 },
                    ];
                    for (const tr of trunks) {
                        g.fillStyle(tr.color, 1);
                        g.fillRect(tr.x - tr.w / 2, 0, tr.w, tr.baseY);
                        // Subtle bark highlight
                        g.fillStyle(0x7f4f24, 0.25);
                        g.fillRect(tr.x - tr.w * 0.22, 0, tr.w * 0.18, tr.baseY);
                    }

                    // Dense overhead autumn canopy covering almost all of the upper sky with tiny sunlit gaps
                    const canopyPuffs = [
                        { x: w * 0.08, y: h * 0.08, r: 95, c: 0x9b2226 },
                        { x: w * 0.24, y: h * 0.05, r: 85, c: 0xca6702 },
                        { x: w * 0.40, y: h * 0.04, r: 72, c: 0xee9b00 },
                        { x: w * 0.60, y: h * 0.04, r: 72, c: 0xd62828 },
                        { x: w * 0.76, y: h * 0.05, r: 85, c: 0xf77f00 },
                        { x: w * 0.92, y: h * 0.08, r: 95, c: 0x9b2226 },
                        { x: w * 0.14, y: h * 0.22, r: 82, c: 0xf77f00 },
                        { x: w * 0.30, y: h * 0.19, r: 68, c: 0xe63946 },
                        { x: w * 0.70, y: h * 0.19, r: 68, c: 0xfcbf49 },
                        { x: w * 0.86, y: h * 0.22, r: 82, c: 0xe63946 },
                        { x: w * 0.04, y: h * 0.34, r: 76, c: 0xca6702 },
                        { x: w * 0.96, y: h * 0.34, r: 76, c: 0xd62828 },
                    ];
                    for (const cp of canopyPuffs) {
                        g.fillStyle(cp.c, 0.94);
                        g.fillCircle(cp.x, cp.y, Math.max(cp.r, Math.min(w, h) * (cp.r / 420)));
                    }

                    this.backgroundGraphics = g;
                    return;
                }

                // Autumn Leaves (1-13): warm amber hills + autumn trees
                g.fillGradientStyle(0xffb703, 0xffb703, 0xffe8b6, 0xffe8b6, 1);
                g.fillRect(0, 0, w, h);

                g.fillStyle(0xe09f3e, 0.85);
                g.fillCircle(w * 0.25, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(0xbc6c25, 0.9);
                g.fillCircle(w * 0.78, h * 1.05, Math.max(w, h) * 0.46);

                const trees = [
                    { x: w * 0.18, y: h * 0.72, s: 1.0, canopy: 0xe63946 },
                    { x: w * 0.82, y: h * 0.68, s: 1.15, canopy: 0xf77f00 },
                ];
                for (const tr of trees) {
                    g.fillStyle(0x5c3a21, 0.95);
                    g.fillRect(tr.x - 10 * tr.s, tr.y, 20 * tr.s, h - tr.y);
                    g.fillStyle(tr.canopy, 0.9);
                    g.fillCircle(tr.x, tr.y - 18 * tr.s, 46 * tr.s);
                    g.fillCircle(tr.x - 30 * tr.s, tr.y + 4 * tr.s, 36 * tr.s);
                    g.fillCircle(tr.x + 30 * tr.s, tr.y + 4 * tr.s, 36 * tr.s);
                }

                this.backgroundGraphics = g;
                return;
            }

            if (this.bubbleStyle === 'snowflake') {
                // Crisp snowy winter sky (nighttime if Winter Moon) + shaded snow hills & pines
                const isNight = levelNumber === 17;
                const skyTop = isNight ? 0x102542 : 0x2b5876;
                const skyBot = isNight ? 0x2b4570 : 0x5c8ab5;
                g.fillGradientStyle(skyTop, skyTop, skyBot, skyBot, 1);
                g.fillRect(0, 0, w, h);

                if (isNight) {
                    g.fillStyle(0xfff9db, 0.95);
                    g.fillCircle(w * 0.8, h * 0.18, Math.min(w, h) * 0.08);
                    g.fillStyle(skyTop, 1);
                    g.fillCircle(w * 0.8 + Math.min(w, h) * 0.03, h * 0.18 - Math.min(w, h) * 0.02, Math.min(w, h) * 0.068);
                }

                // Shaded snowy hills so bright white snowflakes stay high-contrast
                g.fillStyle(isNight ? 0x415a77 : 0xa8c5da, 0.92);
                g.fillCircle(w * 0.25, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(isNight ? 0x2f4866 : 0x8fb3ce, 0.95);
                g.fillCircle(w * 0.78, h * 1.05, Math.max(w, h) * 0.46);

                // Evergreen pine trees
                const pines = [w * 0.16, w * 0.84];
                for (const px of pines) {
                    const py = h * 0.78;
                    g.fillStyle(0x2d6a4f, 0.92);
                    g.fillTriangle(px, py - 84, px - 34, py, px + 34, py);
                    g.fillTriangle(px, py - 54, px - 42, py + 34, px + 42, py + 34);
                }

                this.backgroundGraphics = g;
                return;
            }

            if (this.bubbleStyle === 'star' || this.bubbleStyle === 'firefly') {
                // Night / Dusk sky with crescent moon, twinkling stars, and dark grass
                const isDusk = this.currentModifier === 'civilians' || levelNumber === 13;
                const skyTop = isDusk ? 0x241438 : 0x0b132b;
                const skyBot = isDusk ? 0x6b2d5c : 0x1c2541;
                g.fillGradientStyle(skyTop, skyTop, skyBot, skyBot, 1);
                g.fillRect(0, 0, w, h);

                // Twinkling stars in the night sky
                g.fillStyle(0xffffff, 0.85);
                for (let i = 0; i < 30; i++) {
                    const sx = ((i * 197 + levelNumber * 41) % 100) * 0.01 * w;
                    const sy = ((i * 271 + levelNumber * 29) % 72) * 0.01 * h;
                    g.fillCircle(sx, sy, (i % 3) + 1.1);
                }

                // Glowing crescent moon instead of sun
                const moonX = w * (0.22 + ((levelNumber * 19) % 56) * 0.01);
                const moonY = h * 0.18;
                const mr = Math.min(w, h) * 0.085;
                g.fillStyle(0xfff9db, 0.95);
                g.fillCircle(moonX, moonY, mr);
                g.fillStyle(skyTop, 1);
                g.fillCircle(moonX + mr * 0.38, moonY - mr * 0.25, mr * 0.85);

                // Darker nighttime grass hills
                const hillShift = (levelNumber % 3 - 1) * w * 0.08;
                g.fillStyle(0x1b4332, 0.9);
                g.fillCircle(w * 0.25 + hillShift, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(0x0f2e22, 0.95);
                g.fillCircle(w * 0.78 - hillShift, h * 1.05, Math.max(w, h) * 0.46);

                this.backgroundGraphics = g;
                return;
            }

            // Sky shifts from sunrise pink/gold -> crisp morning -> bright noon -> warm afternoon
            const isSunrise = levelNumber === 12;
            const topColor = isSunrise ? 0xff7aa2 : levelNumber <= 14 ? 0x56ccf2 : levelNumber <= 17 ? 0x4ea8de : 0x3a5a9b;
            const botColor = isSunrise ? 0xffe066 : levelNumber <= 14 ? 0xb8e994 : levelNumber <= 17 ? 0xffe5b4 : 0x74b9ff;
            g.fillGradientStyle(topColor, topColor, botColor, botColor, 1);
            g.fillRect(0, 0, w, h);

            if (isSunrise) {
                // Soft pink/peach sunrise glow band along the horizon
                g.fillStyle(0xffb3c6, 0.45);
                g.fillEllipse(w * 0.5, h * 0.72, w * 1.1, h * 0.42);
            }

            // Sun arcs across the sky (rising low for Sunrise)
            const sunX = isSunrise ? w * 0.5 : w * (0.18 + t * 0.68);
            const sunY = isSunrise ? h * 0.56 : h * (0.28 - Math.sin(t * Math.PI) * 0.14);
            g.fillStyle(isSunrise ? 0xffe066 : 0xffe14d, isSunrise ? 0.35 : 0.3);
            g.fillCircle(sunX, sunY, Math.min(w, h) * (isSunrise ? 0.22 : 0.15));
            g.fillStyle(0xffd43b, 0.95);
            g.fillCircle(sunX, sunY, Math.min(w, h) * (isSunrise ? 0.11 : 0.085));

            // Rolling green hills (shifted per level)
            const hillShift = (levelNumber % 3 - 1) * w * 0.08;
            g.fillStyle(0x7bed9f, 0.78);
            g.fillCircle(w * 0.25 + hillShift, h * 1.02, Math.max(w, h) * 0.42);
            g.fillStyle(0x2ed573, 0.88);
            g.fillCircle(w * 0.78 - hillShift, h * 1.05, Math.max(w, h) * 0.46);

            // Shimmering lake on even rounds
            if (levelNumber % 2 === 0) {
                g.fillStyle(0x48cae4, 0.75);
                g.fillEllipse(w * 0.52, h * 0.94, w * 0.46, h * 0.11);
                g.fillStyle(0xffffff, 0.35);
                g.fillEllipse(w * 0.48, h * 0.93, w * 0.18, h * 0.025);
            }

            // Colorful meadow flowers
            const flowerColors = [0xff6b6b, 0xffe14d, 0xff85c0, 0xffffff];
            for (let i = 0; i < 6 + (levelNumber % 4); i++) {
                const fx = ((i * 173 + levelNumber * 47) % 90 + 5) * 0.01 * w;
                const fy = h * (0.86 + ((i * 31 + levelNumber * 13) % 10) * 0.01);
                const fc = flowerColors[(i + levelNumber) % flowerColors.length];
                g.fillStyle(fc, 0.92);
                g.fillCircle(fx, fy, 5);
                g.fillStyle(0xffd43b, 1);
                g.fillCircle(fx, fy, 2);
            }

            // Swirling breeze ribbons in the sky for Breeze Boss (1-20)
            if (levelNumber === 20) {
                g.lineStyle(5, 0xffffff, 0.45);
                for (let r = 0; r < 3; r++) {
                    const ry = h * (0.22 + r * 0.14);
                    g.beginPath();
                    g.moveTo(w * 0.08, ry);
                    g.lineTo(w * 0.62, ry - 18);
                    g.strokePath();
                    g.beginPath();
                    g.arc(w * 0.65, ry - 32, 18, Phaser.Math.DegToRad(90), Phaser.Math.DegToRad(330), true);
                    g.strokePath();
                }
            }

            // Little birds in the sky on odd rounds
            if (levelNumber % 2 === 1) {
                g.lineStyle(2.5, 0x1d3557, 0.55);
                for (let b = 0; b < 3; b++) {
                    const bx = w * (0.2 + b * 0.14 + (levelNumber % 3) * 0.05);
                    const by = h * (0.2 + (b % 2) * 0.06);
                    g.beginPath();
                    g.arc(bx - 6, by, 6, Phaser.Math.DegToRad(200), Phaser.Math.DegToRad(340), false);
                    g.strokePath();
                    g.beginPath();
                    g.arc(bx + 6, by, 6, Phaser.Math.DegToRad(200), Phaser.Math.DegToRad(340), false);
                    g.strokePath();
                }
            }

            // Background flowers & dandelions for Meadow Bees
            if (this.bubbleStyle === 'dandelion' || this.civilianStyle === 'bee') {
                const meadowBlooms = [
                    { x: w * 0.16, y: h * 0.72, color: 0xff85c0, isDandelion: false },
                    { x: w * 0.34, y: h * 0.78, color: 0xffffff, isDandelion: true },
                    { x: w * 0.72, y: h * 0.74, color: 0xffe14d, isDandelion: false },
                    { x: w * 0.86, y: h * 0.79, color: 0xffffff, isDandelion: true },
                ];
                for (const mb of meadowBlooms) {
                    g.lineStyle(5, 0x2b9348, 0.9);
                    g.lineBetween(mb.x, mb.y, mb.x, h);
                    g.fillStyle(0x2b9348, 0.9);
                    g.fillEllipse(mb.x - 14, mb.y + 42, 24, 10);
                    g.fillEllipse(mb.x + 14, mb.y + 62, 24, 10);
                    if (mb.isDandelion) {
                        g.fillStyle(0xffffff, 0.45);
                        g.fillCircle(mb.x, mb.y, 26);
                        g.fillStyle(0xffffff, 0.9);
                        for (let a = 0; a < 10; a++) {
                            const ang = (a / 10) * Math.PI * 2;
                            g.lineStyle(2, 0xffffff, 0.85);
                            g.lineBetween(mb.x, mb.y, mb.x + Math.cos(ang) * 24, mb.y + Math.sin(ang) * 24);
                            g.fillCircle(mb.x + Math.cos(ang) * 24, mb.y + Math.sin(ang) * 24, 3.5);
                        }
                        g.fillStyle(0xd9a05b, 1);
                        g.fillCircle(mb.x, mb.y, 5);
                    } else {
                        for (let p = 0; p < 6; p++) {
                            const ang = (p / 6) * Math.PI * 2;
                            g.fillStyle(mb.color, 0.95);
                            g.fillCircle(mb.x + Math.cos(ang) * 16, mb.y + Math.sin(ang) * 16, 11);
                        }
                        g.fillStyle(0xffd43b, 1);
                        g.fillCircle(mb.x, mb.y, 10);
                    }
                }
            }

            // One big flower stem & center when petals are flying off it
            if (this.currentFormation === 'spiral' && (this.bubbleStyle === 'petal' || this.bubbleStyle === 'flower')) {
                const dpr = this.getRenderDpr();
                const topMargin = this.getTopMargin() / dpr;
                const cx = w / 2;
                const cy = topMargin + Math.max(200, h - topMargin) / 2;
                const flowerRadius = Math.max(42, (this.bubbleSize / dpr) * 0.5);
                g.lineStyle(16, 0x2eb82e, 0.95);
                g.lineBetween(cx, cy, cx, h);
                g.fillStyle(0x2eb82e, 0.95);
                g.fillEllipse(cx - 38, cy + 78, 60, 26);
                g.fillEllipse(cx + 38, cy + 122, 60, 26);
                g.fillStyle(0xffd43b, 1);
                g.lineStyle(6, 0xf59f00, 1);
                g.fillCircle(cx, cy, flowerRadius);
                g.strokeCircle(cx, cy, flowerRadius);
            }
        } else if (worldId === 2) {
            this.drawWorld2Background(g, w, h, levelNumber);
        } else if (worldId === 3) {
            this.drawWorld3Background(g, w, h, levelNumber);
        } else {
            this.drawWorld4Background(g, w, h, levelNumber);
        }

        this.backgroundGraphics = g;
        this.addAmbientAnimations(worldId, levelNumber, dpr, w, h);
    }

    private addAmbientAnimations(worldId: number, levelNumber: number, dpr: number, w: number, h: number) {
        const spawnBird = (startX: number, y: number, speed: number, phaseOffset: number, tint = 0x1d3557) => {
            const bird = this.add.graphics().setDepth(-4).setScale(dpr);
            bird.setPosition(startX * dpr, y * dpr);
            let bx = startX;
            this.bgAmbientItems.push({
                obj: bird,
                update: (time, dt) => {
                    bx += speed * dt;
                    if (speed > 0 && bx > w + 30) bx = -30;
                    if (speed < 0 && bx < -30) bx = w + 30;
                    const flap = Math.sin(time * 0.008 + phaseOffset) * 4;
                    bird.setPosition(bx * dpr, (y + Math.sin(time * 0.002 + phaseOffset) * 4) * dpr);
                    bird.clear();
                    bird.lineStyle(2.2, tint, 0.55);
                    bird.beginPath();
                    bird.moveTo(-9, flap);
                    bird.lineTo(-4.5, -2.5 - flap * 0.3);
                    bird.lineTo(0, 0);
                    bird.lineTo(4.5, -2.5 - flap * 0.3);
                    bird.lineTo(9, flap);
                    bird.strokePath();
                },
            });
        };

        const spawnWaterGlint = (gx: number, gy: number, gw: number, gh: number, phase: number, tint = 0xffffff) => {
            const glint = this.add.ellipse(gx * dpr, gy * dpr, gw * dpr, gh * dpr, tint, 0.32).setDepth(-4);
            this.bgAmbientItems.push({
                obj: glint,
                update: (time) => {
                    glint.x = (gx + Math.sin(time * 0.0012 + phase) * 10) * dpr;
                    glint.setAlpha(0.18 + 0.22 * (0.5 + 0.5 * Math.sin(time * 0.0028 + phase)));
                },
            });
        };

        const spawnDriftParticle = (px: number, py: number, r: number, vx: number, vy: number, color: number, alpha: number, phase: number) => {
            const dot = this.add.circle(px * dpr, py * dpr, r * dpr, color, alpha).setDepth(-4);
            let x = px;
            let y = py;
            this.bgAmbientItems.push({
                obj: dot,
                update: (time, dt) => {
                    x += (vx + Math.sin(time * 0.002 + phase) * 14) * dt;
                    y += vy * dt;
                    if (y > h + 16) y = -16;
                    if (x > w + 16) x = -16;
                    if (x < -16) x = w + 16;
                    dot.setPosition(x * dpr, y * dpr);
                },
            });
        };

        if (worldId === 1) {
            if ([1, 3, 4, 6, 7, 14].includes(levelNumber)) {
                spawnBird(w * 0.2, h * 0.18, 16, 0);
                spawnBird(w * 0.65, h * 0.24, 13, 2.1);
            }
            if (levelNumber === 2) {
                const bunny = this.add.graphics().setDepth(-4).setScale(dpr);
                bunny.fillStyle(0xffffff, 0.95);
                bunny.fillEllipse(0, 0, 22, 16);
                bunny.fillCircle(10, -8, 8);
                bunny.fillEllipse(8, -20, 5, 14);
                bunny.fillEllipse(13, -19, 5, 14);
                bunny.fillStyle(0xffafcc, 0.9);
                bunny.fillEllipse(8, -20, 2.5, 9);
                let bx = w * 0.22;
                this.bgAmbientItems.push({
                    obj: bunny,
                    update: (time, dt) => {
                        bx += 22 * dt;
                        if (bx > w + 24) bx = -24;
                        const hop = Math.abs(Math.sin(time * 0.006)) * 14;
                        bunny.setPosition(bx * dpr, (h * 0.88 - hop) * dpr);
                    },
                });
            }
            if ([6, 8, 19].includes(levelNumber)) {
                const gy = levelNumber === 6 ? h * 0.91 : levelNumber === 8 ? h * 0.78 : h * 0.87;
                const tint = levelNumber === 8 ? 0xffd166 : 0xffffff;
                spawnWaterGlint(w * 0.42, gy, 34, 4, 0, tint);
                spawnWaterGlint(w * 0.58, gy + 10, 26, 3.5, 1.8, tint);
            }
            if (levelNumber === 9 || levelNumber === 10) {
                for (let i = 0; i < 6; i++) {
                    const fx = w * (0.12 + i * 0.15);
                    const fy = h * (0.76 + (i % 3) * 0.06);
                    const dot = this.add.circle(fx * dpr, fy * dpr, 3 * dpr, 0xffe14d, 0.65).setDepth(-4);
                    this.bgAmbientItems.push({
                        obj: dot,
                        update: (time) => {
                            dot.setPosition(
                                (fx + Math.sin(time * 0.0018 + i) * 14) * dpr,
                                (fy + Math.cos(time * 0.0022 + i * 2) * 8) * dpr
                            );
                            dot.setAlpha(0.2 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.005 + i * 1.7)));
                        },
                    });
                }
            }
            if (levelNumber >= 11 && levelNumber <= 13) {
                const leafPalette = [0xe63946, 0xf77f00, 0xfcbf49];
                for (let i = 0; i < 6; i++) {
                    spawnDriftParticle(w * ((i * 0.18 + 0.1) % 1), h * ((i * 0.17) % 1), 3.2, 6, 18 + (i % 3) * 5, leafPalette[i % 3], 0.45, i * 1.3);
                }
            }
            if (levelNumber >= 16 && levelNumber <= 19) {
                for (let i = 0; i < 8; i++) {
                    spawnDriftParticle(w * ((i * 0.14 + 0.05) % 1), h * ((i * 0.13) % 1), 2.5, 4, 16 + (i % 3) * 4, 0xffffff, 0.5, i);
                }
            }
        } else if (worldId === 2) {
            if (levelNumber === 6 || levelNumber === 7) {
                // Underwater tiny rising air bubbles
                for (let i = 0; i < 8; i++) {
                    spawnDriftParticle(w * ((i * 0.14 + 0.1) % 0.92), h * ((i * 0.15 + 0.2) % 0.9), 2.5 + (i % 2), 0, -22 - (i % 3) * 6, 0xcaf0f8, 0.45, i * 1.4);
                }
            } else {
                spawnBird(w * 0.28, h * 0.16, 18, 0.4, 0xffffff);
                spawnBird(w * 0.7, h * 0.22, -15, 2.5, 0xffffff);
                const seaY = levelNumber === 2 ? h * 0.52 : h * 0.72;
                spawnWaterGlint(w * 0.32, seaY, 36, 4.5, 0.3);
                spawnWaterGlint(w * 0.64, seaY + 18, 42, 4.5, 2.1);
            }
        } else if (worldId === 3) {
            if ([1, 6, 14].includes(levelNumber)) {
                spawnBird(w * 0.22, h * 0.18, 22, 0.2);
                spawnBird(w * 0.68, h * 0.24, 19, 1.9);
            }
            if (levelNumber === 2 || levelNumber === 15) {
                const hubs = levelNumber === 2
                    ? [{ x: w * 0.22, y: h * 0.74 - 64 }, { x: w * 0.52, y: h * 0.72 - 54 }, { x: w * 0.80, y: h * 0.71 - 74 }]
                    : [{ x: w * 0.25, y: h * 0.74 - 70 }, { x: w * 0.75, y: h * 0.74 - 64 }];
                for (let i = 0; i < hubs.length; i++) {
                    const rotor = this.add.graphics().setDepth(-4).setScale(dpr).setPosition(hubs[i].x * dpr, hubs[i].y * dpr);
                    rotor.lineStyle(3, 0xffffff, 0.85);
                    for (let b = 0; b < 3; b++) {
                        const a = (b * Math.PI * 2) / 3;
                        rotor.lineBetween(0, 0, Math.cos(a) * 24, Math.sin(a) * 24);
                    }
                    this.bgAmbientItems.push({
                        obj: rotor,
                        update: (_t, dt) => {
                            rotor.angle += (65 + i * 12) * dt;
                        },
                    });
                }
            }
            if (levelNumber === 17) {
                for (let i = 0; i < 4; i++) {
                    spawnDriftParticle(w * 0.68 + (i % 3) * 6, h * (0.74 + i * 0.06), 2.8, 0, 48, 0xffffff, 0.55, i);
                }
            }
            if (levelNumber === 18) {
                for (let i = 0; i < 8; i++) {
                    spawnDriftParticle(w * ((i * 0.14 + 0.05) % 1), h * ((i * 0.13) % 1), 2.5, 22, 26, 0xffffff, 0.55, i);
                }
            }
        } else {
            for (let i = 0; i < 8; i++) {
                const sx = w * ((i * 0.17 + 0.08) % 0.92);
                const sy = h * ((i * 0.19 + 0.06) % 0.78);
                const star = this.add.circle(sx * dpr, sy * dpr, 2.2 * dpr, 0xffffff, 0.7).setDepth(-4);
                this.bgAmbientItems.push({
                    obj: star,
                    update: (time) => {
                        star.setAlpha(0.2 + 0.75 * (0.5 + 0.5 * Math.sin(time * 0.004 + i * 1.9)));
                    },
                });
            }
        }
    }

    private drawWorld1Background(g: Phaser.GameObjects.Graphics, w: number, h: number, levelNumber: number) {
        const drawSnowman = (sx: number, sy: number, s: number, scarfHex: number) => {
            g.fillStyle(0xffffff, 0.98);
            g.lineStyle(3, 0x7aaed6, 0.7);
            g.fillCircle(sx, sy, 26 * s);
            g.strokeCircle(sx, sy, 26 * s);
            g.fillCircle(sx, sy - 30 * s, 19 * s);
            g.strokeCircle(sx, sy - 30 * s, 19 * s);
            g.fillCircle(sx, sy - 54 * s, 14 * s);
            g.strokeCircle(sx, sy - 54 * s, 14 * s);
            g.fillStyle(0x2b2d42, 1);
            g.fillRect(sx - 15 * s, sy - 68 * s, 30 * s, 5 * s);
            g.fillRect(sx - 10 * s, sy - 84 * s, 20 * s, 16 * s);
            g.fillStyle(scarfHex, 1);
            g.fillRoundedRect(sx - 14 * s, sy - 42 * s, 28 * s, 8 * s, 3);
            g.fillRect(sx + 4 * s, sy - 38 * s, 7 * s, 18 * s);
            g.fillStyle(0x111111, 1);
            g.fillCircle(sx - 5 * s, sy - 57 * s, 2.2 * s);
            g.fillCircle(sx + 5 * s, sy - 57 * s, 2.2 * s);
            g.fillStyle(0xff7b00, 1);
            g.fillTriangle(sx, sy - 54 * s, sx + 14 * s, sy - 51 * s, sx, sy - 49 * s);
            g.lineStyle(3, 0x5c3a21, 1);
            g.lineBetween(sx - 17 * s, sy - 32 * s, sx - 34 * s, sy - 44 * s);
            g.lineBetween(sx + 17 * s, sy - 32 * s, sx + 34 * s, sy - 44 * s);
        };

        const drawBunny = (bx: number, by: number, s: number, furHex: number) => {
            g.fillStyle(furHex, 1);
            g.fillEllipse(bx, by, 26 * s, 20 * s);
            g.fillCircle(bx + 12 * s, by - 10 * s, 10 * s);
            g.fillEllipse(bx + 9 * s, by - 25 * s, 6 * s, 18 * s);
            g.fillEllipse(bx + 15 * s, by - 24 * s, 6 * s, 18 * s);
            g.fillStyle(0xffafcc, 0.9);
            g.fillEllipse(bx + 9 * s, by - 25 * s, 3 * s, 12 * s);
            g.fillStyle(0xffffff, 1);
            g.fillCircle(bx - 13 * s, by - 2 * s, 5 * s);
            g.fillStyle(0x111111, 1);
            g.fillCircle(bx + 16 * s, by - 11 * s, 1.8 * s);
        };

        const drawBuddingTree = (tx: number, ty: number, s: number) => {
            g.fillStyle(0x5c3a21, 1);
            g.fillRect(tx - 8 * s, ty, 16 * s, h - ty);
            g.lineStyle(6 * s, 0x5c3a21, 1);
            g.lineBetween(tx, ty + 16 * s, tx - 38 * s, ty - 28 * s);
            g.lineBetween(tx, ty + 8 * s, tx + 40 * s, ty - 34 * s);
            g.lineBetween(tx, ty + 4 * s, tx - 10 * s, ty - 50 * s);
            const buds = [
                { x: -38, y: -28 }, { x: -24, y: -14 }, { x: -46, y: -14 },
                { x: 40, y: -34 }, { x: 24, y: -20 }, { x: 48, y: -18 },
                { x: -10, y: -50 }, { x: 6, y: -42 }, { x: -22, y: -40 },
            ];
            for (const b of buds) {
                g.fillStyle(0xff85c0, 0.95);
                g.fillCircle(tx + b.x * s, ty + b.y * s, 7 * s);
                g.fillStyle(0xffc8dd, 1);
                g.fillCircle(tx + (b.x - 1) * s, ty + (b.y - 1) * s, 3.5 * s);
            }
        };

        const drawFullTree = (tx: number, ty: number, s: number, leafHex: number, fruitHex?: number) => {
            g.fillStyle(0x5c3a21, 1);
            g.fillRect(tx - 10 * s, ty, 20 * s, h - ty);
            g.fillStyle(leafHex, 0.95);
            g.fillCircle(tx, ty - 22 * s, 46 * s);
            g.fillCircle(tx - 32 * s, ty + 4 * s, 36 * s);
            g.fillCircle(tx + 32 * s, ty + 4 * s, 36 * s);
            if (fruitHex !== undefined) {
                g.fillStyle(fruitHex, 1);
                g.fillCircle(tx - 18 * s, ty - 16 * s, 5 * s);
                g.fillCircle(tx + 18 * s, ty - 8 * s, 5 * s);
                g.fillCircle(tx, ty - 34 * s, 5 * s);
            }
        };

        const drawPine = (px: number, py: number, s: number, snowTop = false) => {
            g.fillStyle(0x4a2c18, 1);
            g.fillRect(px - 7 * s, py + 24 * s, 14 * s, 26 * s);
            g.fillStyle(0x2d6a4f, 0.95);
            g.fillTriangle(px, py - 84 * s, px - 34 * s, py, px + 34 * s, py);
            g.fillTriangle(px, py - 52 * s, px - 42 * s, py + 30 * s, px + 42 * s, py + 30 * s);
            if (snowTop) {
                g.fillStyle(0xffffff, 0.92);
                g.fillTriangle(px, py - 84 * s, px - 14 * s, py - 50 * s, px + 14 * s, py - 50 * s);
            }
        };

        const drawPicketFence = (yTop: number) => {
            g.fillStyle(0xffffff, 0.88);
            g.fillRect(0, yTop + 14, w, 7);
            g.fillRect(0, yTop + 34, w, 7);
            for (let x = 12; x < w; x += 28) {
                g.fillRect(x, yTop + 4, 12, 46);
                g.fillTriangle(x, yTop + 4, x + 6, yTop - 6, x + 12, yTop + 4);
            }
        };

        switch (levelNumber) {
            case 1: {
                g.fillGradientStyle(0xff7aa2, 0xff7aa2, 0xffe066, 0xffe066, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xffb3c6, 0.45);
                g.fillEllipse(w * 0.5, h * 0.72, w * 1.1, h * 0.4);
                g.fillStyle(0xffe066, 0.35);
                g.fillCircle(w * 0.5, h * 0.56, Math.min(w, h) * 0.22);
                g.fillStyle(0xffd43b, 0.95);
                g.fillCircle(w * 0.5, h * 0.56, Math.min(w, h) * 0.11);
                g.fillStyle(0x95d5b2, 0.85);
                g.fillCircle(w * 0.22, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(0x52b788, 0.92);
                g.fillCircle(w * 0.8, h * 1.05, Math.max(w, h) * 0.45);
                break;
            }
            case 2: {
                g.fillGradientStyle(0x74c0fc, 0x74c0fc, 0xd8f3dc, 0xd8f3dc, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x80ed99, 0.88);
                g.fillRect(0, h * 0.72, w, h * 0.28);
                drawPicketFence(h * 0.69);
                drawBuddingTree(w * 0.16, h * 0.64, 1.15);
                drawBuddingTree(w * 0.84, h * 0.62, 1.25);
                drawBunny(w * 0.35, h * 0.85, 1.15, 0xffffff);
                drawBunny(w * 0.64, h * 0.89, 0.95, 0xf3d5b5);
                break;
            }
            case 3: {
                g.fillGradientStyle(0x64dfdf, 0x64dfdf, 0xfff3bf, 0xfff3bf, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x7bed9f, 0.82);
                g.fillCircle(w * 0.25, h * 1.04, Math.max(w, h) * 0.42);
                g.fillStyle(0x2ed573, 0.9);
                g.fillCircle(w * 0.78, h * 1.06, Math.max(w, h) * 0.45);
                const dpr = this.getRenderDpr();
                const topMargin = this.getTopMargin() / dpr;
                const cx = w / 2;
                const cy = topMargin + Math.max(200, h - topMargin) / 2;
                const flowerRadius = Math.max(42, (this.bubbleSize / dpr) * 0.5);
                g.lineStyle(16, 0x2eb82e, 0.95);
                g.lineBetween(cx, cy, cx, h);
                g.fillStyle(0x2eb82e, 0.95);
                g.fillEllipse(cx - 38, cy + 78, 60, 26);
                g.fillEllipse(cx + 38, cy + 122, 60, 26);
                g.fillStyle(0xffd43b, 1);
                g.lineStyle(6, 0xf59f00, 1);
                g.fillCircle(cx, cy, flowerRadius);
                g.strokeCircle(cx, cy, flowerRadius);
                break;
            }
            case 4: {
                g.fillGradientStyle(0x4ea8de, 0x4ea8de, 0xcaffbf, 0xcaffbf, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xffd43b, 0.92);
                g.fillCircle(w * 0.2, h * 0.2, Math.min(w, h) * 0.085);
                g.fillStyle(0x52b788, 0.88);
                g.fillCircle(w * 0.22, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(0x40916c, 0.94);
                g.fillCircle(w * 0.78, h * 1.04, Math.max(w, h) * 0.46);
                const meadowBlooms = [
                    { x: w * 0.14, y: h * 0.72, color: 0xff85c0 },
                    { x: w * 0.34, y: h * 0.77, color: 0xff6b6b },
                    { x: w * 0.68, y: h * 0.73, color: 0xffe14d },
                    { x: w * 0.86, y: h * 0.78, color: 0xff85c0 },
                ];
                for (const mb of meadowBlooms) {
                    g.lineStyle(5, 0x2b9348, 0.95);
                    g.lineBetween(mb.x, mb.y, mb.x, h);
                    for (let p = 0; p < 6; p++) {
                        const ang = (p / 6) * Math.PI * 2;
                        g.fillStyle(mb.color, 0.95);
                        g.fillCircle(mb.x + Math.cos(ang) * 16, mb.y + Math.sin(ang) * 16, 11);
                    }
                    g.fillStyle(0xffd43b, 1);
                    g.fillCircle(mb.x, mb.y, 10);
                }
                break;
            }
            case 5: {
                g.fillGradientStyle(0x3d526b, 0x3d526b, 0x627d98, 0x627d98, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x2d6a4f, 0.82);
                g.fillCircle(w * 0.25, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(0x1b4332, 0.92);
                g.fillCircle(w * 0.78, h * 1.05, Math.max(w, h) * 0.46);
                const cloudY = h * 0.16;
                g.fillStyle(0x334155, 0.92);
                for (let cx = 0; cx <= w + 60; cx += 90) {
                    g.fillCircle(cx, cloudY, 54);
                    g.fillCircle(cx + 42, cloudY - 14, 46);
                }
                g.lineStyle(4, 0xffe066, 0.88);
                g.beginPath();
                g.moveTo(w * 0.72, cloudY + 28);
                g.lineTo(w * 0.68, cloudY + 62);
                g.lineTo(w * 0.74, cloudY + 64);
                g.lineTo(w * 0.67, cloudY + 106);
                g.strokePath();
                g.lineStyle(2, 0xbde0fe, 0.34);
                for (let i = 0; i < 36; i++) {
                    const rx = ((i * 157 + 23) % 100) * 0.01 * w;
                    const ry = ((i * 223 + 41) % 90) * 0.01 * h;
                    g.lineBetween(rx, ry, rx - 8, ry + 26);
                }
                break;
            }
            case 6: {
                g.fillGradientStyle(0x1e88e5, 0x1e88e5, 0x90e0ef, 0x90e0ef, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xffd43b, 0.96);
                g.fillCircle(w * 0.5, h * 0.16, Math.min(w, h) * 0.09);
                g.fillStyle(0x2eb82e, 0.9);
                g.fillCircle(w * 0.25, h * 1.02, Math.max(w, h) * 0.45);
                g.fillStyle(0x228b22, 0.94);
                g.fillCircle(w * 0.78, h * 1.04, Math.max(w, h) * 0.46);
                g.fillStyle(0x00b4d8, 0.82);
                g.fillEllipse(w * 0.5, h * 0.92, w * 0.52, h * 0.13);
                drawFullTree(w * 0.16, h * 0.68, 1.15, 0x2b9348);
                drawFullTree(w * 0.85, h * 0.7, 1.05, 0x55a630);
                break;
            }
            case 7: {
                g.fillGradientStyle(0x48cae4, 0x48cae4, 0xffe5b4, 0xffe5b4, 1);
                g.fillRect(0, 0, w, h);
                const rbColors = [0xff595e, 0xff924c, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93];
                const rbR = Math.max(w, h) * 0.48;
                for (let i = 0; i < rbColors.length; i++) {
                    g.lineStyle(12, rbColors[i], 0.48);
                    g.beginPath();
                    g.arc(w * 0.5, h * 0.72, rbR - i * 11, Math.PI, 0, false);
                    g.strokePath();
                }
                g.fillStyle(0x52b788, 0.92);
                g.fillRect(0, h * 0.75, w, h * 0.25);
                drawPicketFence(h * 0.71);
                break;
            }
            case 8: {
                g.fillGradientStyle(0x9d4edd, 0x9d4edd, 0xff7b54, 0xff7b54, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xffbe0b, 0.45);
                g.fillEllipse(w * 0.5, h * 0.68, w, h * 0.32);
                g.fillStyle(0xffd166, 0.95);
                g.fillCircle(w * 0.5, h * 0.62, Math.min(w, h) * 0.13);
                g.fillStyle(0x3c096c, 0.85);
                g.fillRect(0, h * 0.68, w, h * 0.32);
                g.fillStyle(0xff9f1c, 0.55);
                g.fillEllipse(w * 0.5, h * 0.79, w * 0.42, h * 0.08);
                g.fillStyle(0x240046, 0.95);
                g.fillCircle(w * 0.12, h * 1.0, Math.max(w, h) * 0.36);
                g.fillCircle(w * 0.88, h * 1.0, Math.max(w, h) * 0.36);
                break;
            }
            case 9: {
                g.fillGradientStyle(0x241438, 0x241438, 0x6b2d5c, 0x6b2d5c, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xffffff, 0.82);
                for (let i = 0; i < 28; i++) {
                    g.fillCircle(((i * 197 + 41) % 100) * 0.01 * w, ((i * 271 + 19) % 70) * 0.01 * h, (i % 2) + 1.2);
                }
                const mr = Math.min(w, h) * 0.085;
                g.fillStyle(0xfff9db, 0.95);
                g.fillCircle(w * 0.76, h * 0.18, mr);
                g.fillStyle(0x241438, 1);
                g.fillCircle(w * 0.76 + mr * 0.38, h * 0.18 - mr * 0.25, mr * 0.85);
                g.fillStyle(0x1b4332, 0.9);
                g.fillCircle(w * 0.24, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(0x0f2e22, 0.96);
                g.fillCircle(w * 0.8, h * 1.05, Math.max(w, h) * 0.46);
                break;
            }
            case 10: {
                g.fillGradientStyle(0x0b132b, 0x0b132b, 0x1c2541, 0x1c2541, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xffffff, 0.85);
                for (let i = 0; i < 32; i++) {
                    g.fillCircle(((i * 173 + 11) % 100) * 0.01 * w, ((i * 241 + 33) % 68) * 0.01 * h, (i % 3) + 1);
                }
                g.fillStyle(0x081c15, 0.95);
                g.fillRect(0, h * 0.76, w, h * 0.24);
                for (let i = 0; i < 8; i++) {
                    const cx = w * (0.08 + i * 0.12);
                    g.lineStyle(4, 0x1b4332, 1);
                    g.lineBetween(cx, h, cx + (i % 2 === 0 ? -6 : 6), h * 0.66);
                    g.fillStyle(0x582f0e, 1);
                    g.fillEllipse(cx + (i % 2 === 0 ? -6 : 6), h * 0.69, 8, 22);
                    g.fillStyle(0xffe14d, 0.55);
                    g.fillCircle(cx + 12, h * (0.72 + (i % 3) * 0.05), 7);
                }
                break;
            }
            case 11: {
                g.fillGradientStyle(0xffb703, 0xffb703, 0xffe8b6, 0xffe8b6, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xe09f3e, 0.88);
                g.fillCircle(w * 0.24, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(0xbc6c25, 0.92);
                g.fillCircle(w * 0.78, h * 1.05, Math.max(w, h) * 0.46);
                drawFullTree(w * 0.18, h * 0.72, 1.05, 0xe63946);
                drawFullTree(w * 0.82, h * 0.68, 1.2, 0xf77f00);
                break;
            }
            case 12: {
                const horizonY = h * 0.46;
                g.fillGradientStyle(0xffe066, 0xffe066, 0xf6bd60, 0xf6bd60, 1);
                g.fillRect(0, 0, w, horizonY + 12);
                g.fillGradientStyle(0x6c3f1d, 0x6c3f1d, 0x3d220e, 0x3d220e, 1);
                g.fillRect(0, horizonY, w, h - horizonY);
                g.fillStyle(0xc89666, 0.95);
                g.fillPoints([
                    { x: w * 0.47, y: horizonY }, { x: w * 0.53, y: horizonY },
                    { x: w * 0.80, y: h }, { x: w * 0.20, y: h },
                ], true);
                const trunks = [
                    { x: w * 0.41, baseY: h * 0.53, w: 16, c: 0x4a2c18 },
                    { x: w * 0.59, baseY: h * 0.53, w: 16, c: 0x4a2c18 },
                    { x: w * 0.33, baseY: h * 0.62, w: 26, c: 0x52311b },
                    { x: w * 0.67, baseY: h * 0.62, w: 26, c: 0x52311b },
                    { x: w * 0.23, baseY: h * 0.75, w: 42, c: 0x5c3a21 },
                    { x: w * 0.77, baseY: h * 0.75, w: 42, c: 0x5c3a21 },
                    { x: w * 0.13, baseY: h * 0.89, w: 62, c: 0x4e2f1a },
                    { x: w * 0.87, baseY: h * 0.89, w: 62, c: 0x4e2f1a },
                    { x: w * 0.02, baseY: h * 1.02, w: 86, c: 0x3b2212 },
                    { x: w * 0.98, baseY: h * 1.02, w: 86, c: 0x3b2212 },
                ];
                for (const tr of trunks) {
                    g.fillStyle(tr.c, 1);
                    g.fillRect(tr.x - tr.w / 2, 0, tr.w, tr.baseY);
                }
                const canopyPuffs = [
                    { x: w * 0.08, y: h * 0.08, r: 95, c: 0x9b2226 },
                    { x: w * 0.24, y: h * 0.05, r: 85, c: 0xca6702 },
                    { x: w * 0.40, y: h * 0.04, r: 72, c: 0xee9b00 },
                    { x: w * 0.60, y: h * 0.04, r: 72, c: 0xd62828 },
                    { x: w * 0.76, y: h * 0.05, r: 85, c: 0xf77f00 },
                    { x: w * 0.92, y: h * 0.08, r: 95, c: 0x9b2226 },
                    { x: w * 0.14, y: h * 0.22, r: 82, c: 0xf77f00 },
                    { x: w * 0.86, y: h * 0.22, r: 82, c: 0xe63946 },
                ];
                for (const cp of canopyPuffs) {
                    g.fillStyle(cp.c, 0.94);
                    g.fillCircle(cp.x, cp.y, Math.max(cp.r, Math.min(w, h) * (cp.r / 420)));
                }
                break;
            }
            case 13: {
                // Harvest Sunset: warm twilight-to-amber sky, terraced harvest hills, barn & silo, pumpkins
                g.fillGradientStyle(0x3c1e4a, 0x3c1e4a, 0xff7f3f, 0xff7f3f, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xffbe0b, 0.32);
                g.fillEllipse(w * 0.62, h * 0.62, w * 0.9, h * 0.34);
                g.fillStyle(0xffd166, 0.95);
                g.fillCircle(w * 0.62, h * 0.58, Math.min(w, h) * 0.12);

                // Rolling harvest hills
                g.fillStyle(0xd9923b, 0.92);
                g.fillCircle(w * 0.24, h * 1.0, Math.max(w, h) * 0.44);
                g.fillStyle(0x9c4a1a, 0.96);
                g.fillCircle(w * 0.76, h * 1.03, Math.max(w, h) * 0.46);

                // Silo & classic red barn with white trim and X-door
                const bx = w * 0.18;
                const by = h * 0.69;
                // Silo
                g.fillStyle(0xadb5bd, 0.95);
                g.fillRect(bx - 42, by - 28, 22, 74);
                g.fillStyle(0x6c757d, 1);
                g.fillCircle(bx - 31, by - 28, 11);
                // Barn body & roof
                g.fillStyle(0x9b2226, 1);
                g.fillRect(bx - 16, by, 72, 48);
                g.fillStyle(0x5c1414, 1);
                g.fillTriangle(bx - 22, by, bx + 20, by - 28, bx + 62, by);
                g.lineStyle(3, 0xffffff, 0.9);
                g.strokeRect(bx + 6, by + 16, 28, 32);
                g.lineBetween(bx + 6, by + 16, bx + 34, by + 48);
                g.lineBetween(bx + 34, by + 16, bx + 6, by + 48);
                g.fillStyle(0xffe066, 0.95);
                g.fillRect(bx + 14, by - 14, 12, 10);

                // Autumn tree & pumpkins on right hill
                drawFullTree(w * 0.84, h * 0.68, 0.95, 0xe63946);
                for (const p of [
                    { x: w * 0.66, y: h * 0.86, s: 1.0 },
                    { x: w * 0.75, y: h * 0.88, s: 0.82 },
                ]) {
                    g.fillStyle(0xf77f00, 1);
                    g.fillEllipse(p.x - 6 * p.s, p.y, 18 * p.s, 20 * p.s);
                    g.fillEllipse(p.x + 6 * p.s, p.y, 18 * p.s, 20 * p.s);
                    g.fillEllipse(p.x, p.y, 14 * p.s, 21 * p.s);
                    g.fillStyle(0x2d6a4f, 1);
                    g.fillRect(p.x - 2 * p.s, p.y - 14 * p.s, 4 * p.s, 6 * p.s);
                }
                break;
            }
            case 14: {
                g.fillGradientStyle(0x72efdd, 0x72efdd, 0xffe5b4, 0xffe5b4, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x90be6d, 0.9);
                g.fillRect(0, h * 0.72, w, h * 0.28);
                drawFullTree(w * 0.18, h * 0.68, 1.0, 0x43aa8b, 0xe63946);
                drawFullTree(w * 0.5, h * 0.65, 0.9, 0x577590, 0xe63946);
                drawFullTree(w * 0.82, h * 0.68, 1.05, 0x43aa8b, 0xe63946);
                g.lineStyle(5, 0xffffff, 0.45);
                for (let r = 0; r < 3; r++) {
                    const ry = h * (0.22 + r * 0.13);
                    g.lineBetween(w * 0.08, ry, w * 0.68, ry - 18);
                }
                break;
            }
            case 15: {
                g.fillGradientStyle(0x2b2d42, 0x2b2d42, 0x5c677d, 0x5c677d, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x3a2e39, 0.92);
                g.fillCircle(w * 0.24, h * 1.03, Math.max(w, h) * 0.44);
                g.fillStyle(0x23192d, 0.95);
                g.fillCircle(w * 0.78, h * 1.05, Math.max(w, h) * 0.46);
                g.fillStyle(0x1f2937, 0.94);
                for (let cx = 0; cx <= w + 60; cx += 88) {
                    g.fillCircle(cx, h * 0.15, 56);
                }
                g.lineStyle(4, 0xffe066, 0.92);
                for (const lx of [w * 0.28, w * 0.74]) {
                    g.beginPath();
                    g.moveTo(lx, h * 0.2);
                    g.lineTo(lx - 14, h * 0.29);
                    g.lineTo(lx + 6, h * 0.3);
                    g.lineTo(lx - 10, h * 0.4);
                    g.strokePath();
                }
                break;
            }
            case 16: {
                g.fillGradientStyle(0x2b5876, 0x2b5876, 0x5c8ab5, 0x5c8ab5, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xa8c5da, 0.94);
                g.fillCircle(w * 0.25, h * 1.02, Math.max(w, h) * 0.42);
                g.fillStyle(0x8fb3ce, 0.96);
                g.fillCircle(w * 0.78, h * 1.05, Math.max(w, h) * 0.46);
                drawPine(w * 0.14, h * 0.76, 1.0, true);
                drawPine(w * 0.86, h * 0.76, 1.05, true);
                drawSnowman(w * 0.52, h * 0.86, 1.15, 0xe63946);
                break;
            }
            case 17: {
                g.fillGradientStyle(0x3a6073, 0x3a6073, 0x6b90a8, 0x6b90a8, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xb8d4e3, 0.95);
                g.fillRect(0, h * 0.74, w, h * 0.26);
                g.fillStyle(0x5c3a21, 1);
                g.fillRect(w * 0.36, h * 0.62, 86, 56);
                g.fillStyle(0xffffff, 0.96);
                g.fillTriangle(w * 0.33, h * 0.62, w * 0.36 + 43, h * 0.50, w * 0.36 + 96, h * 0.62);
                g.fillStyle(0xffd43b, 0.96);
                g.fillRect(w * 0.36 + 32, h * 0.67, 22, 20);
                drawPine(w * 0.12, h * 0.72, 1.1, true);
                drawSnowman(w * 0.24, h * 0.86, 0.95, 0x4ea8de);
                drawSnowman(w * 0.80, h * 0.85, 1.05, 0xe63946);
                break;
            }
            case 18: {
                // Winter Moon: glowing moon with soft halos, snow-capped peaks, frosted pines & warm lantern
                g.fillGradientStyle(0x0b132b, 0x0b132b, 0x1e3557, 0x1e3557, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xffffff, 0.85);
                for (let i = 0; i < 34; i++) {
                    g.fillCircle(((i * 197 + 23) % 100) * 0.01 * w, ((i * 251 + 17) % 58) * 0.01 * h, (i % 2) + 1.2);
                }
                // Glowing crescent moon with soft halo
                const mx = w * 0.76;
                const my = h * 0.19;
                const mr = Math.min(w, h) * 0.085;
                g.fillStyle(0xfff9db, 0.12);
                g.fillCircle(mx, my, mr * 2.1);
                g.fillStyle(0xfff9db, 0.22);
                g.fillCircle(mx, my, mr * 1.45);
                g.fillStyle(0xfff9db, 0.98);
                g.fillCircle(mx, my, mr);
                g.fillStyle(0x101c38, 1);
                g.fillCircle(mx + mr * 0.36, my - mr * 0.22, mr * 0.85);

                // Snow-capped mountain range
                g.fillStyle(0x334e6f, 0.92);
                g.fillTriangle(-20, h * 0.88, w * 0.28, h * 0.48, w * 0.62, h * 0.88);
                g.fillTriangle(w * 0.36, h * 0.88, w * 0.74, h * 0.44, w + 20, h * 0.88);
                g.fillStyle(0xdbe9f4, 0.92);
                g.fillTriangle(w * 0.28, h * 0.48, w * 0.20, h * 0.58, w * 0.36, h * 0.58);
                g.fillTriangle(w * 0.74, h * 0.44, w * 0.65, h * 0.56, w * 0.83, h * 0.56);

                // Moonlit snowdrifts
                g.fillStyle(0x8eaac4, 0.95);
                g.fillCircle(w * 0.25, h * 1.03, Math.max(w, h) * 0.42);
                g.fillStyle(0x7393b3, 0.96);
                g.fillCircle(w * 0.78, h * 1.05, Math.max(w, h) * 0.46);

                // Frosted pines + snowman + warm glowing lantern
                drawPine(w * 0.11, h * 0.76, 1.0, true);
                drawPine(w * 0.88, h * 0.75, 1.1, true);
                drawSnowman(w * 0.27, h * 0.86, 1.12, 0x90e0ef);

                const lx = w * 0.72;
                const ly = h * 0.74;
                g.fillStyle(0xffd43b, 0.22);
                g.fillCircle(lx, ly, 38);
                g.fillStyle(0x3d2412, 1);
                g.fillRect(lx - 3, ly + 8, 6, h - ly);
                g.fillStyle(0xffe066, 0.98);
                g.fillRoundedRect(lx - 8, ly - 8, 16, 20, 4);
                break;
            }
            case 19: {
                g.fillGradientStyle(0x3f37c9, 0x3f37c9, 0x90e0ef, 0x90e0ef, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xb8c9e0, 0.94);
                g.fillRect(0, h * 0.73, w, h * 0.27);
                g.fillStyle(0x90e0ef, 0.92);
                g.fillEllipse(w * 0.5, h * 0.88, w * 0.6, h * 0.14);
                g.lineStyle(3, 0xffffff, 0.75);
                g.lineBetween(w * 0.36, h * 0.86, w * 0.46, h * 0.84);
                g.lineBetween(w * 0.54, h * 0.90, w * 0.64, h * 0.88);
                drawPine(w * 0.14, h * 0.73, 1.05, true);
                drawSnowman(w * 0.84, h * 0.85, 1.05, 0xff85c0);
                break;
            }
            default: {
                g.fillGradientStyle(0x0b2545, 0x0b2545, 0x1d4e89, 0x1d4e89, 1);
                g.fillRect(0, 0, w, h);
                const auroraColors = [0x06d6a0, 0x4cc9f0, 0xb5179e];
                for (let i = 0; i < auroraColors.length; i++) {
                    g.fillStyle(auroraColors[i], 0.22);
                    g.fillEllipse(w * (0.3 + i * 0.22), h * (0.24 + i * 0.06), w * 0.7, h * 0.18);
                }
                g.fillStyle(0x335c81, 0.92);
                g.fillTriangle(0, h, w * 0.26, h * 0.54, w * 0.56, h);
                g.fillTriangle(w * 0.42, h, w * 0.76, h * 0.48, w * 1.06, h);
                g.fillStyle(0xe0fbfc, 0.9);
                g.fillTriangle(w * 0.26, h * 0.54, w * 0.18, h * 0.67, w * 0.34, h * 0.67);
                g.fillTriangle(w * 0.76, h * 0.48, w * 0.67, h * 0.63, w * 0.85, h * 0.63);
                g.lineStyle(4, 0xffffff, 0.45);
                for (let r = 0; r < 3; r++) {
                    g.lineBetween(w * 0.1, h * (0.24 + r * 0.12), w * 0.68, h * (0.20 + r * 0.12));
                }
                break;
            }
        }
    }

    private drawWorld2Background(g: Phaser.GameObjects.Graphics, w: number, h: number, levelNumber: number) {
        // Underwater scenes for 2-6 (Sea Monster sunken ship) & 2-7 (Coral Reef)
        if (levelNumber === 6 || levelNumber === 7) {
            g.fillGradientStyle(0x0096c7, 0x0096c7, 0x03045e, 0x03045e, 1);
            g.fillRect(0, 0, w, h);

            // Sunbeams filtering down from the ocean surface
            for (let i = 0; i < 4; i++) {
                const bx = w * (0.16 + i * 0.22);
                g.fillStyle(0x90e0ef, 0.1);
                g.fillTriangle(bx, 0, bx - 48, h * 0.85, bx + 64, h * 0.85);
            }

            // Sandy seafloor
            g.fillStyle(0xd4a373, 0.92);
            g.fillCircle(w * 0.28, h * 1.04, Math.max(w, h) * 0.42);
            g.fillStyle(0xbc8a5f, 0.96);
            g.fillCircle(w * 0.78, h * 1.06, Math.max(w, h) * 0.46);

            // Swaying kelp stalks
            for (const kx of [w * 0.08, w * 0.14, w * 0.88, w * 0.93]) {
                g.lineStyle(6, 0x2d6a4f, 0.88);
                g.beginPath();
                g.moveTo(kx, h);
                g.lineTo(kx - 10, h * 0.82);
                g.lineTo(kx + 8, h * 0.66);
                g.strokePath();
            }

            if (levelNumber === 6) {
                // 2-6 Sea Monster: clean tilted sunken pirate galleon wreck on the sandy seafloor
                const wx = w * 0.48;
                const wy = h * 0.84;
                const rot = -0.18; // tilted wreck angle
                const cos = Math.cos(rot);
                const sin = Math.sin(rot);
                const wp = (dx: number, dy: number) => ({
                    x: wx + dx * cos - dy * sin,
                    y: wy + dx * sin + dy * cos,
                });

                // Broken masts & tattered sail
                g.lineStyle(5, 0x2b1708, 0.95);
                const m1b = wp(-10, -18);
                const m1t = wp(-10, -108);
                const m2b = wp(32, -18);
                const m2t = wp(32, -78);
                g.lineBetween(m1b.x, m1b.y, m1t.x, m1t.y);
                g.lineBetween(m2b.x, m2b.y, m2t.x, m2t.y);

                // Tattered pale sail & dark pirate flag
                g.fillStyle(0xe2e8f0, 0.55);
                g.fillPoints([wp(-8, -98), wp(28, -76), wp(-8, -46)], true);
                g.fillStyle(0x111111, 0.85);
                const fl1 = wp(-10, -108);
                const fl2 = wp(12, -104);
                const fl3 = wp(-10, -94);
                g.fillTriangle(fl1.x, fl1.y, fl2.x, fl2.y, fl3.x, fl3.y);

                // Bowsprit
                const bs1 = wp(58, -18);
                const bs2 = wp(94, -34);
                g.lineStyle(4, 0x3d2412, 0.95);
                g.lineBetween(bs1.x, bs1.y, bs2.x, bs2.y);

                // Tilted wooden hull + raised stern quarterdeck
                g.fillStyle(0x4a2c18, 0.96);
                g.fillPoints([wp(-66, -20), wp(66, -20), wp(46, 18), wp(-48, 18)], true);
                g.fillStyle(0x3b2212, 0.98);
                g.fillPoints([wp(-68, -38), wp(-24, -38), wp(-20, -18), wp(-64, -18)], true);

                // Golden trim & dark portholes
                const tr1 = wp(-62, -15);
                const tr2 = wp(62, -15);
                g.lineStyle(2.5, 0xd4a373, 0.8);
                g.lineBetween(tr1.x, tr1.y, tr2.x, tr2.y);
                g.fillStyle(0x101828, 0.85);
                for (const px of [-24, 0, 24]) {
                    const ph = wp(px, -4);
                    g.fillCircle(ph.x, ph.y, 4.5);
                }

                // Sunken wooden treasure chest beside the wreck
                g.fillStyle(0x6c3f1d, 0.96);
                g.fillRect(wx + 58, wy + 4, 28, 18);
                g.fillStyle(0xffd166, 0.95);
                g.fillRect(wx + 60, wy + 2, 24, 5);
            } else {
                // 2-7 Coral Reef: vibrant branching coral, brain coral & sea anemones
                const drawBranchCoral = (cx: number, cy: number, color: number, s: number) => {
                    g.lineStyle(9 * s, color, 0.95);
                    g.lineBetween(cx, cy, cx, cy - 56 * s);
                    g.lineBetween(cx, cy - 22 * s, cx - 22 * s, cy - 48 * s);
                    g.lineBetween(cx, cy - 30 * s, cx + 22 * s, cy - 54 * s);
                    g.fillStyle(color, 0.95);
                    g.fillCircle(cx, cy - 56 * s, 6 * s);
                    g.fillCircle(cx - 22 * s, cy - 48 * s, 6 * s);
                    g.fillCircle(cx + 22 * s, cy - 54 * s, 6 * s);
                };
                drawBranchCoral(w * 0.22, h * 0.88, 0xff5964, 1.15);
                drawBranchCoral(w * 0.52, h * 0.91, 0xff9f1c, 0.95);
                drawBranchCoral(w * 0.78, h * 0.87, 0xff85c0, 1.2);
                // Rounded brain coral & purple reef mounds
                g.fillStyle(0x9b5de5, 0.92);
                g.fillCircle(w * 0.36, h * 0.90, 26);
                g.fillStyle(0x06d6a0, 0.92);
                g.fillCircle(w * 0.65, h * 0.92, 24);
            }
            return;
        }

        const skyPalettes: [number, number][] = [
            [0x4ea8de, 0x90e0ef], [0x0077b6, 0x48cae4], [0xff7b54, 0xffd166],
            [0x2b2d42, 0x5c677d], [0x1b263b, 0x415a77], [0x00b4d8, 0xcaf0f8],
            [0x3a0ca3, 0x7209b7], [0x1d3557, 0x457b9d],
        ];
        const [skyTop, skyBot] = skyPalettes[(levelNumber - 1) % skyPalettes.length];
        g.fillGradientStyle(skyTop, skyTop, skyBot, skyBot, 1);
        g.fillRect(0, 0, w, h);

        const seaTop = (levelNumber === 2 || levelNumber === 9) ? h * 0.34 : h * (0.58 + (levelNumber % 3) * 0.04);
        const seaColors = [0x023e8a, 0x005f73, 0x0a9396, 0x03045e];
        g.fillStyle(seaColors[levelNumber % seaColors.length], 0.78);
        g.fillRect(0, seaTop, w, h - seaTop);

        const drawPirateShip = (sx: number, sy: number, dir: number, sailHex: number, flagHex: number, sc = 1) => {
            const p = (dx: number, dy: number) => ({ x: sx + dx * dir * sc, y: sy + dy * sc });

            // Rigging ropes connecting mast tops & bowsprit
            g.lineStyle(1.8 * sc, 0x3d2412, 0.75);
            const bowTip = p(94, -44);
            const foreTop = p(36, -124);
            const mainTop = p(-2, -152);
            const mizzenTop = p(-42, -116);
            g.lineBetween(bowTip.x, bowTip.y, foreTop.x, foreTop.y);
            g.lineBetween(foreTop.x, foreTop.y, mainTop.x, mainTop.y);
            g.lineBetween(mainTop.x, mainTop.y, mizzenTop.x, mizzenTop.y);

            // Bowsprit spear at the front
            g.lineStyle(4 * sc, 0x3d2412, 1);
            const bowBase = p(56, -24);
            g.lineBetween(bowBase.x, bowBase.y, bowTip.x, bowTip.y);

            // Front triangular jib sail
            g.fillStyle(sailHex, 0.9);
            g.fillPoints([p(56, -34), p(84, -42), p(38, -96)], true);

            // 3 Tall Masts (Mizzen, Main, Fore) with multiple stacked square sails & crow's nest
            const masts = [
                { mx: -42, topY: -116, sails: [{ y: -88, w: 30, h: 24 }, { y: -56, w: 34, h: 22 }] },
                { mx: -2, topY: -152, sails: [{ y: -124, w: 38, h: 26 }, { y: -88, w: 48, h: 28 }, { y: -52, w: 52, h: 26 }] },
                { mx: 36, topY: -124, sails: [{ y: -96, w: 34, h: 24 }, { y: -62, w: 40, h: 24 }] },
            ];
            for (const m of masts) {
                const mx = sx + m.mx * dir * sc;
                g.fillStyle(0x3d2412, 1);
                g.fillRect(mx - 2.5 * sc, sy + m.topY * sc, 5 * sc, -m.topY * sc);
                for (const s of m.sails) {
                    const top = sy + s.y * sc;
                    const sh = s.h * sc;
                    const sw = s.w * sc;
                    const billow = 7 * dir * sc;
                    g.fillStyle(sailHex, 0.95);
                    g.fillPoints([
                        { x: mx - sw * 0.48, y: top },
                        { x: mx + sw * 0.52, y: top },
                        { x: mx + sw * 0.52 + billow, y: top + sh },
                        { x: mx - sw * 0.48 + billow, y: top + sh },
                    ], true);
                    g.lineStyle(2 * sc, 0x3d2412, 0.8);
                    g.lineBetween(mx - sw * 0.54, top, mx + sw * 0.54, top);
                }
            }

            // Crow's nest on tall mainmast
            const mainX = sx - 2 * dir * sc;
            g.fillStyle(0x4a2c18, 1);
            g.fillRect(mainX - 10 * sc, sy - 134 * sc, 20 * sc, 7 * sc);

            // Jolly Roger pirate flag on mainmast + pennants on fore & mizzen
            g.fillStyle(flagHex, 0.98);
            g.fillRect(mainX, sy - 154 * sc, 26 * dir * sc, 16 * sc);
            g.fillStyle(0xffffff, 0.98);
            g.fillCircle(mainX + 13 * dir * sc, sy - 146 * sc, 4 * sc); // skull
            g.fillStyle(0xe63946, 0.95);
            g.fillTriangle(
                sx + 36 * dir * sc, sy - 126 * sc,
                sx + 54 * dir * sc, sy - 121 * sc,
                sx + 36 * dir * sc, sy - 116 * sc
            );
            g.fillTriangle(
                sx - 42 * dir * sc, sy - 118 * sc,
                sx - 26 * dir * sc, sy - 113 * sc,
                sx - 42 * dir * sc, sy - 108 * sc
            );

            // Multi-story wooden galleon hull: main hull + raised stern quarterdeck & forecastle
            g.fillStyle(0x5c3a21, 0.98);
            g.fillPoints([
                p(-64, -22), p(68, -22), p(46, 18), p(-48, 18),
            ], true);
            // Raised stern captain's quarters (2nd & 3rd story)
            g.fillStyle(0x4a2c18, 1);
            g.fillPoints([
                p(-68, -42), p(-24, -42), p(-20, -20), p(-64, -20),
            ], true);
            // Raised bow forecastle
            g.fillPoints([
                p(36, -32), p(72, -32), p(68, -20), p(34, -20),
            ], true);

            // Golden trim stripe & glowing captain's cabin windows
            g.lineStyle(3 * sc, 0xffd166, 0.9);
            g.lineBetween(sx - 60 * dir * sc, sy - 18 * sc, sx + 64 * dir * sc, sy - 18 * sc);
            g.fillStyle(0xffe066, 0.95);
            for (const wx of [-54, -42, -30]) {
                g.fillRect(sx + wx * dir * sc - 3 * sc, sy - 34 * sc, 6 * sc, 8 * sc);
            }

            // Multiple cannons protruding from gunports along the hull
            for (const cx of [-16, 4, 24, 44]) {
                const gun = p(cx, -8);
                g.fillStyle(0x1f2937, 1);
                g.fillCircle(gun.x, gun.y, 4.5 * sc);
                g.fillRect(gun.x, gun.y - 2.5 * sc, 10 * dir * sc, 5 * sc);
                g.lineStyle(1.5 * sc, 0xffd166, 0.9);
                g.strokeCircle(gun.x, gun.y, 4.5 * sc);
            }
        };

        if (this.bubbleStyle === 'cannonball' && levelNumber === 8) {
            // 2-8 Broadside: one large centered galleon facing broadside toward the player
            const shipScale = Math.max(1.05, Math.min(1.45, w / 340));
            drawPirateShip(w * 0.5, seaTop + 8, 1, 0xffffff, 0x111111, shipScale);
        } else if (this.bubbleStyle === 'cannonball') {
            const shipScale = Math.max(0.62, Math.min(1.0, w / 460));
            const leftX = w * 0.22;
            const rightX = w * 0.78;
            const sy = seaTop + 6;
            drawPirateShip(leftX, sy, 1, 0xffffff, 0x111111, shipScale);
            drawPirateShip(rightX, sy, -1, 0xfff3bf, 0x9b2226, shipScale);

            // Animated background cannonball duel (no static arc line or static muzzle circles)
            const startX = leftX + 42 * shipScale;
            const endX = rightX - 42 * shipScale;
            const baseY = sy - 12 * shipScale;
            const arcH = 95 * shipScale;
            const dpr = this.getRenderDpr();
            this.cannonArc = {
                startX: startX * dpr,
                endX: endX * dpr,
                baseY: baseY * dpr,
                arcH: arcH * dpr,
                scale: shipScale,
            };
            this.cannonBattlePhase = 'fly_right';
            this.cannonBattleTimer = 0;
            this.bgCannonball = this.add.circle(
                startX * dpr,
                baseY * dpr,
                7 * shipScale * dpr,
                0x1f2937,
                0.96
            ).setDepth(-4);
            this.bgCannonball.setStrokeStyle(2 * dpr, 0xff9f1c, 0.9);
        } else {
            const shipScale = Math.max(0.75, Math.min(1.1, w / 420));
            const shipX = levelNumber % 2 === 1 ? w * 0.28 : w * 0.72;
            drawPirateShip(shipX, seaTop + 6, levelNumber % 2 === 1 ? 1 : -1, 0xffffff, 0x111111, shipScale);
            if (levelNumber % 3 === 0) {
                const ix = w - shipX;
                g.fillStyle(0xe9c46a, 0.95);
                g.fillEllipse(ix, seaTop + 10, 120, 32);
                g.fillStyle(0x5c3a21, 1);
                g.fillRect(ix - 4, seaTop - 48, 8, 52);
                g.fillStyle(0x2a9d8f, 0.95);
                g.fillEllipse(ix - 18, seaTop - 48, 36, 14);
                g.fillEllipse(ix + 18, seaTop - 48, 36, 14);
            } else if (levelNumber % 3 === 1) {
                // Rocky headland & striped harbor lighthouse with glowing beacon
                const lx = w - shipX;
                g.fillStyle(0x495057, 0.95);
                g.fillEllipse(lx, seaTop + 10, 96, 28);
                g.fillStyle(0xffffff, 0.96);
                g.fillPoints([
                    { x: lx - 14, y: seaTop + 4 },
                    { x: lx + 14, y: seaTop + 4 },
                    { x: lx + 9, y: seaTop - 64 },
                    { x: lx - 9, y: seaTop - 64 },
                ], true);
                g.fillStyle(0xe63946, 0.96);
                g.fillRect(lx - 11, seaTop - 42, 22, 16);
                g.fillStyle(0xffe066, 0.3);
                g.fillCircle(lx, seaTop - 72, 28);
                g.fillStyle(0xffd43b, 1);
                g.fillRect(lx - 8, seaTop - 78, 16, 14);
                g.fillStyle(0x2b2d42, 1);
                g.fillTriangle(lx - 11, seaTop - 78, lx, seaTop - 92, lx + 11, seaTop - 78);
            } else {
                const vx = w * 0.5;
                g.fillStyle(0x3d2c2e, 0.85);
                g.fillTriangle(vx - 70, seaTop + 6, vx, seaTop - 78, vx + 70, seaTop + 6);
                g.fillStyle(0xff5400, 0.85);
                g.fillCircle(vx, seaTop - 78, 10);
            }
        }

        g.fillStyle(0x0096c7, 0.55);
        for (let x = -20; x <= w + 40; x += 64) {
            g.fillCircle(x + ((levelNumber * 17) % 30), h * 0.86, 42);
        }
        g.fillStyle(0x03045e, 0.6);
        for (let x = 10; x <= w + 40; x += 68) {
            g.fillCircle(x, h * 0.97, 46);
        }
    }

    private drawWorld3Background(g: Phaser.GameObjects.Graphics, w: number, h: number, levelNumber: number) {
        const drawWindTurbine = (tx: number, baseY: number, scale: number) => {
            g.fillStyle(0xffffff, 0.92);
            g.fillRect(tx - 3 * scale, baseY - 64 * scale, 6 * scale, 64 * scale);
            const hubY = baseY - 64 * scale;
            g.lineStyle(3 * scale, 0xffffff, 0.95);
            for (let i = 0; i < 3; i++) {
                const a = (i * Math.PI * 2) / 3 - 0.35;
                g.lineBetween(tx, hubY, tx + Math.cos(a) * 28 * scale, hubY + Math.sin(a) * 28 * scale);
            }
            g.fillCircle(tx, hubY, 4 * scale);
        };

        const drawFunnel = (fx: number, topY: number, botY: number, topW: number, color: number, alpha: number) => {
            const steps = 6;
            for (let i = 0; i < steps; i++) {
                const frac = i / (steps - 1);
                const y = topY + frac * (botY - topY);
                const rw = topW * (1 - frac * 0.82);
                const sway = Math.sin(frac * Math.PI * 1.5) * 14;
                g.fillStyle(color, alpha * (0.9 - frac * 0.25));
                g.fillEllipse(fx + sway, y, rw, (botY - topY) * 0.28);
            }
        };

        switch (levelNumber) {
            case 1: {
                // 3-1 Gusty: red-rock canyon mesas & drifting wind ribbons
                g.fillGradientStyle(0xff9f1c, 0xff9f1c, 0xffe5b4, 0xffe5b4, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xb5441c, 0.9);
                g.fillPoints([
                    { x: 0, y: h }, { x: w * 0.08, y: h * 0.6 }, { x: w * 0.32, y: h * 0.6 }, { x: w * 0.42, y: h },
                ], true);
                g.fillStyle(0x8c2f13, 0.94);
                g.fillPoints([
                    { x: w * 0.56, y: h }, { x: w * 0.66, y: h * 0.54 }, { x: w * 0.9, y: h * 0.54 }, { x: w, y: h },
                ], true);
                g.lineStyle(4, 0xffffff, 0.48);
                for (let i = 0; i < 3; i++) {
                    g.lineBetween(w * 0.1, h * (0.24 + i * 0.12), w * 0.72, h * (0.20 + i * 0.12));
                }
                break;
            }
            case 2: {
                // 3-2 Spin Cycle: emerald ridge with a row of spinning white wind turbines
                g.fillGradientStyle(0x4ea8de, 0x4ea8de, 0xcaffbf, 0xcaffbf, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x52b788, 0.9);
                g.fillCircle(w * 0.3, h * 1.04, Math.max(w, h) * 0.46);
                g.fillStyle(0x2d6a4f, 0.94);
                g.fillCircle(w * 0.78, h * 1.02, Math.max(w, h) * 0.44);
                drawWindTurbine(w * 0.22, h * 0.74, 1.05);
                drawWindTurbine(w * 0.52, h * 0.72, 0.85);
                drawWindTurbine(w * 0.80, h * 0.71, 1.15);
                break;
            }
            case 3: {
                // 3-3 Twister: dusty ochre prairie farm with barn & funnel twister
                g.fillGradientStyle(0x4a5759, 0x4a5759, 0xd4a373, 0xd4a373, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x9c6644, 0.94);
                g.fillRect(0, h * 0.74, w, h * 0.26);
                g.fillStyle(0x7f1d1d, 0.95);
                g.fillRect(w * 0.14, h * 0.66, 56, 38);
                g.fillTriangle(w * 0.12, h * 0.66, w * 0.14 + 28, h * 0.57, w * 0.14 + 62, h * 0.66);
                drawFunnel(w * 0.72, h * 0.16, h * 0.78, 120, 0x6c757d, 0.78);
                break;
            }
            case 4: {
                // 3-4 Cyclone: deep teal ocean bay with swirling waterspout & storm clouds
                g.fillGradientStyle(0x1b4332, 0x1b4332, 0x48cae4, 0x48cae4, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x023e8a, 0.88);
                g.fillRect(0, h * 0.7, w, h * 0.3);
                drawFunnel(w * 0.32, h * 0.18, h * 0.74, 110, 0xcaf0f8, 0.65);
                g.fillStyle(0x2b2d42, 0.85);
                for (let cx = 0; cx <= w + 50; cx += 85) g.fillCircle(cx, h * 0.14, 48);
                break;
            }
            case 5: {
                // 3-5 Vortex: twilight purple plateau with glowing swirling vortex rings
                g.fillGradientStyle(0x240046, 0x240046, 0x9d4edd, 0x9d4edd, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x10002b, 0.92);
                g.fillRect(0, h * 0.76, w, h * 0.24);
                for (let i = 0; i < 4; i++) {
                    g.lineStyle(4, 0xe0aaff, 0.48 - i * 0.08);
                    g.strokeEllipse(w * 0.5, h * (0.28 + i * 0.11), w * (0.62 - i * 0.12), 26 + i * 4);
                }
                break;
            }
            case 6: {
                // 3-6 Zephyr: pastel dawn hills with floating hot-air balloons
                g.fillGradientStyle(0xff8fab, 0xff8fab, 0xffe5ec, 0xffe5ec, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x74c69d, 0.9);
                g.fillCircle(w * 0.28, h * 1.04, Math.max(w, h) * 0.45);
                g.fillStyle(0x52b788, 0.94);
                g.fillCircle(w * 0.78, h * 1.03, Math.max(w, h) * 0.44);
                for (const b of [{ x: w * 0.24, y: h * 0.28, c: 0xff595e }, { x: w * 0.74, y: h * 0.36, c: 0x1982c4 }]) {
                    g.fillStyle(b.c, 0.92);
                    g.fillCircle(b.x, b.y, 24);
                    g.fillStyle(0x5c3a21, 1);
                    g.fillRect(b.x - 6, b.y + 30, 12, 10);
                    g.lineStyle(2, 0x5c3a21, 0.8);
                    g.lineBetween(b.x - 10, b.y + 18, b.x - 5, b.y + 30);
                    g.lineBetween(b.x + 10, b.y + 18, b.x + 5, b.y + 30);
                }
                break;
            }
            case 7: {
                // 3-7 Gale Force: steep slate sea cliffs & crashing white-capped surf
                g.fillGradientStyle(0x33415c, 0x33415c, 0x7d8597, 0x7d8597, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x005f73, 0.92);
                g.fillRect(0, h * 0.74, w, h * 0.26);
                g.fillStyle(0x3d2c2e, 0.96);
                g.fillPoints([{ x: 0, y: h }, { x: 0, y: h * 0.56 }, { x: w * 0.34, y: h * 0.64 }, { x: w * 0.44, y: h }], true);
                g.fillStyle(0xffffff, 0.75);
                for (let x = w * 0.36; x < w; x += 48) g.fillCircle(x, h * 0.76, 16);
                break;
            }
            case 8: {
                // 3-8 Tempest: dark violet thunderhead sky with forked lightning & crags
                g.fillGradientStyle(0x1f1638, 0x1f1638, 0x5a189a, 0x5a189a, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x10002b, 0.92);
                g.fillTriangle(0, h, w * 0.28, h * 0.56, w * 0.56, h);
                g.fillTriangle(w * 0.45, h, w * 0.8, h * 0.5, w * 1.05, h);
                g.lineStyle(4, 0xffe066, 0.95);
                g.beginPath();
                g.moveTo(w * 0.62, h * 0.12);
                g.lineTo(w * 0.56, h * 0.28);
                g.lineTo(w * 0.64, h * 0.3);
                g.lineTo(w * 0.55, h * 0.48);
                g.strokePath();
                break;
            }
            case 9: {
                // 3-9 Squall: rainy harbor pier with wind-bent palms & choppy sea
                g.fillGradientStyle(0x2b5876, 0x2b5876, 0x4e4376, 0x4e4376, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x023e8a, 0.9);
                g.fillRect(0, h * 0.72, w, h * 0.28);
                g.fillStyle(0x5c3a21, 0.95);
                g.fillRect(0, h * 0.7, w * 0.45, 14);
                g.lineStyle(2, 0xbde0fe, 0.32);
                for (let i = 0; i < 28; i++) {
                    const rx = ((i * 157 + 19) % 100) * 0.01 * w;
                    const ry = ((i * 223 + 31) % 85) * 0.01 * h;
                    g.lineBetween(rx, ry, rx - 14, ry + 26);
                }
                break;
            }
            case 10: {
                // 3-10 Dust Devil: warm terracotta badlands with twin dust devils & cacti
                g.fillGradientStyle(0xe76f51, 0xe76f51, 0xf4a261, 0xf4a261, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xbc6c25, 0.95);
                g.fillRect(0, h * 0.74, w, h * 0.26);
                drawFunnel(w * 0.28, h * 0.3, h * 0.76, 66, 0xe9c46a, 0.62);
                drawFunnel(w * 0.76, h * 0.36, h * 0.78, 54, 0xe9c46a, 0.58);
                g.fillStyle(0x2d6a4f, 0.95);
                g.fillRoundedRect(w * 0.5 - 6, h * 0.66, 12, 42, 6);
                g.fillRoundedRect(w * 0.5 - 18, h * 0.72, 14, 8, 4);
                break;
            }
            case 11: {
                // 3-11 Hurricane: charcoal-teal storm eye with curving hurricane cloud bands
                g.fillGradientStyle(0x0f2027, 0x0f2027, 0x2c5364, 0x2c5364, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x4ea8de, 0.22);
                g.fillCircle(w * 0.5, h * 0.34, Math.min(w, h) * 0.16);
                for (let i = 1; i <= 4; i++) {
                    g.lineStyle(8, 0x90e0ef, 0.24);
                    g.strokeEllipse(w * 0.5, h * 0.34, Math.min(w, h) * (0.28 + i * 0.18), Math.min(w, h) * (0.12 + i * 0.08));
                }
                g.fillStyle(0x03045e, 0.9);
                g.fillRect(0, h * 0.76, w, h * 0.24);
                break;
            }
            case 12: {
                // 3-12 Typhoon: crimson-plum tropical dusk with wind-swept palms & surf
                g.fillGradientStyle(0x6a040f, 0x6a040f, 0xd00000, 0xd00000, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x1b263b, 0.9);
                g.fillRect(0, h * 0.74, w, h * 0.26);
                g.fillStyle(0x3d2412, 1);
                g.fillRect(w * 0.18, h * 0.52, 10, h * 0.24);
                g.fillStyle(0x1b4332, 0.95);
                g.fillEllipse(w * 0.24, h * 0.52, 54, 16);
                g.fillEllipse(w * 0.22, h * 0.56, 48, 14);
                break;
            }
            case 13: {
                // 3-13 Jetstream: stratospheric deep-blue sky above a sea of puffy white cloud tops
                g.fillGradientStyle(0x03045e, 0x03045e, 0x0096c7, 0x0096c7, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xffffff, 0.92);
                for (let x = -20; x <= w + 40; x += 68) {
                    g.fillCircle(x, h * 0.84, 52);
                    g.fillCircle(x + 34, h * 0.92, 58);
                }
                g.lineStyle(5, 0x90e0ef, 0.55);
                g.lineBetween(w * 0.05, h * 0.26, w * 0.92, h * 0.22);
                g.lineBetween(w * 0.12, h * 0.42, w * 0.86, h * 0.38);
                break;
            }
            case 14: {
                // 3-14 Updraft: sunlit alpine gorge with soaring gliders & rising wind streaks
                g.fillGradientStyle(0x00b4d8, 0x00b4d8, 0xcaf0f8, 0xcaf0f8, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x2d6a4f, 0.92);
                g.fillTriangle(0, h, 0, h * 0.52, w * 0.44, h);
                g.fillTriangle(w, h, w, h * 0.48, w * 0.56, h);
                g.fillStyle(0xffffff, 0.9);
                g.fillTriangle(w * 0.34, h * 0.3, w * 0.42, h * 0.27, w * 0.38, h * 0.34);
                g.fillTriangle(w * 0.68, h * 0.22, w * 0.76, h * 0.2, w * 0.72, h * 0.26);
                break;
            }
            case 15: {
                // 3-15 Crosswind: golden wheatfields & classic Dutch windmills along a canal
                g.fillGradientStyle(0x56ccf2, 0x56ccf2, 0xffe5b4, 0xffe5b4, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xe9c46a, 0.95);
                g.fillRect(0, h * 0.72, w, h * 0.28);
                g.fillStyle(0x48cae4, 0.85);
                g.fillRect(0, h * 0.86, w, h * 0.08);
                drawWindTurbine(w * 0.25, h * 0.74, 1.1);
                drawWindTurbine(w * 0.75, h * 0.74, 1.0);
                break;
            }
            case 16: {
                // 3-16 Tornado: eerie green-slate storm sky over prairie town & massive tornado
                g.fillGradientStyle(0x1b4332, 0x1b4332, 0x52796f, 0x52796f, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x2f3e46, 0.94);
                g.fillRect(0, h * 0.76, w, h * 0.24);
                drawFunnel(w * 0.5, h * 0.1, h * 0.78, 165, 0x354f52, 0.88);
                break;
            }
            case 17: {
                // 3-17 Monsoon: lush misty jungle hills with slanted rain & waterfall cliffs
                g.fillGradientStyle(0x2d6a4f, 0x2d6a4f, 0x74c69d, 0x74c69d, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x1b4332, 0.92);
                g.fillCircle(w * 0.25, h * 1.02, Math.max(w, h) * 0.44);
                g.fillCircle(w * 0.78, h * 1.04, Math.max(w, h) * 0.46);
                g.fillStyle(0x90e0ef, 0.75);
                g.fillRect(w * 0.68, h * 0.74, 22, h * 0.26);
                g.lineStyle(2, 0xd8f3dc, 0.35);
                for (let i = 0; i < 32; i++) {
                    const rx = ((i * 173 + 29) % 100) * 0.01 * w;
                    const ry = ((i * 211 + 17) % 88) * 0.01 * h;
                    g.lineBetween(rx, ry, rx - 10, ry + 26);
                }
                break;
            }
            case 18: {
                // 3-18 Blizzard: deep icy-blue alpine pass with snowdrifts & howling wind arcs
                g.fillGradientStyle(0x1d3557, 0x1d3557, 0xa8dadc, 0xa8dadc, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0xf1faee, 0.94);
                g.fillCircle(w * 0.28, h * 1.04, Math.max(w, h) * 0.44);
                g.fillCircle(w * 0.78, h * 1.02, Math.max(w, h) * 0.45);
                g.lineStyle(4, 0xffffff, 0.5);
                for (let i = 0; i < 4; i++) {
                    g.lineBetween(w * 0.08, h * (0.2 + i * 0.12), w * 0.88, h * (0.16 + i * 0.12));
                }
                break;
            }
            case 19: {
                // 3-19 Stormfront: warm golden sunset on left meeting dark purple thunderwall on right
                g.fillGradientStyle(0xf77f00, 0x240046, 0xffd166, 0x5a189a, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x10002b, 0.94);
                g.fillRect(0, h * 0.76, w, h * 0.24);
                g.lineStyle(4, 0xffe066, 0.92);
                g.beginPath();
                g.moveTo(w * 0.76, h * 0.18);
                g.lineTo(w * 0.7, h * 0.34);
                g.lineTo(w * 0.77, h * 0.36);
                g.lineTo(w * 0.69, h * 0.54);
                g.strokePath();
                break;
            }
            default: {
                // 3-20 Wind Master: cosmic-aurora summit with glowing sky portal & golden/cyan wind ribbons
                g.fillGradientStyle(0x10002b, 0x10002b, 0x3a0ca3, 0x3a0ca3, 1);
                g.fillRect(0, 0, w, h);
                g.fillStyle(0x4cc9f0, 0.22);
                g.fillCircle(w * 0.5, h * 0.34, Math.min(w, h) * 0.22);
                g.lineStyle(5, 0xffe14d, 0.5);
                g.strokeEllipse(w * 0.5, h * 0.34, w * 0.62, 42);
                g.fillStyle(0x240046, 0.94);
                g.fillTriangle(0, h, w * 0.26, h * 0.54, w * 0.58, h);
                g.fillTriangle(w * 0.42, h, w * 0.78, h * 0.48, w * 1.06, h);
                break;
            }
        }
    }

    private drawWorld4Background(g: Phaser.GameObjects.Graphics, w: number, h: number, levelNumber: number) {
        const cosmicPalettes: [number, number, number, number][] = [
            [0x10002b, 0x3c096c, 0xf72585, 0x4cc9f0],
            [0x03045e, 0x0077b6, 0x06d6a0, 0xffe14d],
            [0x240046, 0x7b2cbf, 0xff9f1c, 0x90e0ef],
            [0x0b132b, 0x1c2541, 0x7209b7, 0x48cae4],
        ];
        const [top, bot, neb, planet] = cosmicPalettes[(levelNumber - 1) % cosmicPalettes.length];
        g.fillGradientStyle(top, top, bot, bot, 1);
        g.fillRect(0, 0, w, h);

        g.fillStyle(0xffffff, 0.8);
        for (let i = 0; i < 30; i++) {
            const sx = ((i * 197 + levelNumber * 37) % 100) * 0.01 * w;
            const sy = ((i * 313 + levelNumber * 53) % 100) * 0.01 * h;
            g.fillCircle(sx, sy, (i % 3) + 1.2);
        }
        const px = w * (0.2 + (levelNumber % 5) * 0.15);
        const py = h * (0.26 + (levelNumber % 3) * 0.18);
        g.fillStyle(neb, 0.22);
        g.fillCircle(px, py, Math.min(w, h) * 0.28);
        g.fillStyle(planet, 0.45);
        g.fillCircle(w - px, h * 0.72, Math.min(w, h) * 0.09);
        if (levelNumber % 2 === 0) {
            g.lineStyle(4, 0xffffff, 0.35);
            g.strokeEllipse(w - px, h * 0.72, Math.min(w, h) * 0.26, Math.min(w, h) * 0.07);
        }
    }

    private assignBubbleVelocity(bubble: Sprite) {
        const b = bubble as any;
        b.animPhase = Math.random() * Math.PI * 2;
        if (this.currentWorldId === 1 && (this.currentLevelNumber === 7 || this.currentLevelNumber === 8) && !b.isCivilian) {
            if (b.depthLayer === undefined) {
                b.depthLayer = Math.random();
            }
            const depthT = b.depthLayer as number;
            const targetSize = this.bubbleSize * (0.86 + depthT * 0.28);
            bubble.displayWidth = targetSize;
            bubble.displayHeight = targetSize;
            bubble.setDepth(1 + depthT * 2.5);
            bubble.setAlpha(0.82 + depthT * 0.18);
        }
        b.baseScale = bubble.scaleX;
        b.spawnTime = this.time.now;

        if (this.moveSpeed <= 0) {
            b.vx = 0;
            b.vy = 0;
            return;
        }
        const angle = (b.petalAngle !== undefined) ? (b.petalAngle as number) : Math.random() * Math.PI * 2;
        const depthSpeed = b.depthLayer !== undefined ? (0.85 + (b.depthLayer as number) * 0.3) : 1;
        const speed = this.moveSpeed * (0.8 + Math.random() * 0.4) * depthSpeed;
        b.vx = Math.cos(angle) * speed;
        b.vy = Math.sin(angle) * speed;
    }

    private createObstacles(worldId: number) {
        const dpr = this.getRenderDpr();
        const topMargin = this.getTopMargin();
        const w = this.gameWidth;
        const h = this.gameHeight;
        const availH = Math.max(200 * dpr, h - topMargin);
        const unit = Math.max(46 * dpr, Math.min(82 * dpr, Math.round(Math.min(w, h) * 0.11)));
        const isBreezeBoss = worldId === 1 && this.currentLevelNumber === 20;

        // Build fluffy multi-puff cartoon clouds that drift across the sky
        const cloudConfigs = isBreezeBoss
            ? [
                { x: w * 0.12, y: topMargin + availH * 0.18, scale: 1.25, drift: 48 * dpr },
                { x: w * 0.78, y: topMargin + availH * 0.30, scale: 1.40, drift: -58 * dpr },
                { x: w * 0.36, y: topMargin + availH * 0.45, scale: 1.18, drift: 64 * dpr },
                { x: w * 0.85, y: topMargin + availH * 0.58, scale: 1.35, drift: -46 * dpr },
                { x: w * 0.22, y: topMargin + availH * 0.72, scale: 1.22, drift: 52 * dpr },
            ]
            : [
                { x: w * 0.25, y: topMargin + availH * 0.26, scale: 1.0, drift: 42 * dpr },
                { x: w * 0.74, y: topMargin + availH * 0.42, scale: 0.85, drift: -38 * dpr },
            ];
        if (!isBreezeBoss && w > 500 * dpr) {
            cloudConfigs.push({ x: w * 0.48, y: topMargin + availH * 0.62, scale: 0.95, drift: 30 * dpr });
        }

        const cloudTint = worldId === 3 ? 0x5c677d : worldId === 4 ? 0x3c096c : 0xffffff;
        const cloudShadow = worldId === 3 ? 0x33415c : worldId === 4 ? 0x240046 : 0xd0ebff;

        for (let i = 0; i < cloudConfigs.length; i++) {
            const cfg = cloudConfigs[i];
            const container = this.add.container(cfg.x, cfg.y).setDepth(5).setScale(cfg.scale);
            const g = this.add.graphics();

            // Soft underside shadow
            g.fillStyle(cloudShadow, 0.95);
            g.fillRoundedRect(-unit * 1.35, -unit * 0.05, unit * 2.7, unit * 0.72, unit * 0.36);

            // Fluffy overlapping cloud puffs
            g.fillStyle(cloudTint, 0.96);
            g.fillCircle(-unit * 0.75, 0, unit * 0.55);
            g.fillCircle(-unit * 0.2, -unit * 0.38, unit * 0.72);
            g.fillCircle(unit * 0.48, -unit * 0.22, unit * 0.62);
            g.fillCircle(unit * 0.92, unit * 0.08, unit * 0.46);
            g.fillRoundedRect(-unit * 1.25, -unit * 0.15, unit * 2.5, unit * 0.68, unit * 0.34);

            container.add(g);
            container.setSize(unit * 2.6, unit * 1.3);
            container.setInteractive();

            if (isBreezeBoss) {
                (container as any).driftSpeed = cfg.drift;
                (container as any).wrapMargin = unit * 1.8 * cfg.scale;
            } else {
                this.tweens.add({
                    targets: container,
                    x: cfg.x + cfg.drift,
                    duration: 3400 + i * 500,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut',
                });
            }

            this.obstacles.push(container);
        }

        // Foreground scenery along the bottom edge (hills, coral, rocks, or ringed planet)
        const sceneG = this.add.graphics().setDepth(5);
        if (isBreezeBoss) {
            // Snowbanks along bottom edge matching 1-20 northern lights scene
            sceneG.fillStyle(0xb8d4e3, 0.92);
            sceneG.fillCircle(w * 0.16, h + unit * 0.35, unit * 1.8);
            sceneG.fillCircle(w * 0.84, h + unit * 0.25, unit * 2.0);
        } else if (worldId === 1) {
            // Rolling green meadow hills & bushes at the bottom
            sceneG.fillStyle(0x2eb82e, 0.95);
            sceneG.fillCircle(w * 0.14, h + unit * 0.3, unit * 1.9);
            sceneG.fillCircle(w * 0.86, h + unit * 0.2, unit * 2.1);
            sceneG.fillStyle(0x52b788, 0.95);
            sceneG.fillCircle(w * 0.5, h + unit * 0.55, unit * 1.7);
        } else if (worldId === 2) {
            // Ocean coral & sea rocks
            sceneG.fillStyle(0x0077b6, 0.95);
            sceneG.fillCircle(w * 0.18, h + unit * 0.35, unit * 1.8);
            sceneG.fillCircle(w * 0.82, h + unit * 0.3, unit * 1.9);
            sceneG.fillStyle(0xff6b6b, 0.92);
            sceneG.fillRoundedRect(w * 0.42, h - unit * 1.15, unit * 0.45, unit * 1.3, unit * 0.22);
            sceneG.fillRoundedRect(w * 0.48, h - unit * 0.85, unit * 0.4, unit * 1.0, unit * 0.2);
        } else if (worldId === 3) {
            // Volcanic rock peaks
            sceneG.fillStyle(0x2b2d42, 0.96);
            sceneG.fillTriangle(0, h, w * 0.16, h - unit * 1.9, w * 0.34, h);
            sceneG.fillTriangle(w * 0.64, h, w * 0.84, h - unit * 2.1, w, h);
        } else {
            // Neon ringed planet
            const px = w * 0.5;
            const py = topMargin + availH * 0.78;
            sceneG.fillStyle(0x7209b7, 0.95);
            sceneG.fillCircle(px, py, unit * 1.1);
            sceneG.lineStyle(8, 0xf72585, 0.9);
            sceneG.strokeEllipse(px, py, unit * 3.4, unit * 0.85);
        }
        this.obstacles.push(sceneG);
    }

    private cleanupBubbles(preserveSettingsPanel = false) {
        // Clear all pending refill timers first
        this.pendingRefills.clear();

        // Remove all pending time events to prevent phantom bubbles
        this.time.removeAllEvents();

        // Clean up settings panel if it's open (unless we want to preserve it)
        if (this.settingsPanelVisible && !preserveSettingsPanel) {
            this.settingsPanel?.destroy();
            this.settingsBackground?.destroy();
            this.settingsPanelVisible = false;
        }

        // Clean up all tweens and bubbles in active set
        this.bubbles.forEach(bubble => {
            this.tweens.killTweensOf(bubble);
            if ((bubble as any).floatTween) {
                (bubble as any).floatTween.destroy();
            }
            // Remove all listeners to prevent stale references
            bubble.removeAllListeners();
            bubble.destroy();
        });
        this.bubbles.clear();

        // Clean up bucket bubbles
        this.bubbleBucket.forEach(bubble => {
            this.tweens.killTweensOf(bubble);
            if ((bubble as any).floatTween) {
                (bubble as any).floatTween.destroy();
            }
            // Remove all listeners to prevent stale references
            bubble.removeAllListeners();
            bubble.destroy();
        });
        this.bubbleBucket = [];
        this.bubblesPopped = 0;

        // Clear pending refills (done above but kept for clarity)
        this.pendingRefills.clear();

        // Clean up all particle managers
        this.particleManagers.forEach(manager => {
            manager.destroy();
        });
        this.particleManagers.clear();

        // Clean up obstacles and background
        this.obstacles.forEach(obs => obs.destroy());
        this.obstacles = [];
        this.backgroundGraphics?.destroy();
        this.backgroundGraphics = null;
        this.civilianFaces.forEach(face => face.destroy());
        this.civilianFaces.clear();
    }

    private settingsButton!: Text;
    private progressText!: Text;
    private progressHint!: Text;
    private settingsPanel!: Phaser.GameObjects.Container;
    private settingsBackground!: Phaser.GameObjects.Rectangle;
    private settingsPanelVisible = false;

    private popSound!: Phaser.Sound.BaseSound;
    private colorFactory = createColorFactory();

    private bubbleWidth = 0;
    private bubbleHeight = 0;

    private get gameWidth() {
        return this.scale.gameSize.width;
    }
    private get gameHeight() {
        return this.scale.gameSize.height;
    }

    private bubbles = new Set<Sprite>();
    private particleManagers = new Set<Phaser.GameObjects.Particles.ParticleEmitter>();

    /**
     * The bucket of available bubbles - these are created once and reused
     */
    private bubbleBucket: Sprite[] = [];

    /**
     * Count of bubbles that have been popped (removed from the bucket permanently)
     */
    private bubblesPopped = 0;

    /**
     * Set to track delayed refill timers to prevent duplicates
     */
    private pendingRefills = new Set<string>();

    private popBubble(bubble: Sprite) {
        if (bubbleReadyOpen()) return;
        // Prevent multiple pops on the same bubble, or popping invisible peekaboo bubbles
        if (!this.bubbles.has(bubble)) {
            console.log('Attempted to pop bubble not in active set');
            return;
        }
        if (this.currentModifier === 'peekaboo' && bubble.alpha < 0.25) {
            return;
        }
        if (this.targetColor !== null && (bubble as any).bubbleColor !== this.targetColor) {
            this.missedTaps++;
            this.updateProgressCounter();
            this.showWrongBubbleFeedback(bubble);
            return;
        }
        if ((bubble as any).isCivilian) {
            this.missedTaps++;
            this.updateProgressCounter();
            this.showWrongBubbleFeedback(bubble);
            return;
        }

        // Stop any existing tweens on this bubble to prevent conflicts
        this.tweens.killTweensOf(bubble);

        // Snap to the grid cell center so refilled bubbles don't drift
        const topMargin = this.getTopMargin();
        const col = Math.round((bubble.x - this.bubbleSize / 2) / this.bubbleSize);
        const row = Math.round((bubble.y - topMargin - this.bubbleSize / 2) / this.bubbleSize);
        const bubbleX = col * this.bubbleSize + this.bubbleSize / 2;
        const bubbleY = row * this.bubbleSize + this.bubbleSize / 2 + topMargin;

        const v = 50 * this.getRenderDpr();
        const isExplosive = this.bubbleStyle === 'cannonball' || this.bubbleStyle === 'fireball';
        // One-shot splatter burst
        const particleManager = this.add.particles(bubble.x, bubble.y, 'spark', {
            speed: isExplosive ? 3200 : 2000,
            quantity: isExplosive ? 8 : 5,
            gravityY: isExplosive ? 6500 : 13000,
            scale: { min: isExplosive ? 0.08 : 0.05, max: isExplosive ? 0.22 : 0.1 },
            x: { min: -v, max: v },
            y: { min: -v, max: v },
            tint: isExplosive ? [0xff2e00, 0xff5900, 0xffd43b, 0xffffff] : undefined,
            emitting: false
        });
        particleManager.explode(isExplosive ? 75 : 35);

        if (isExplosive) {
            const flash = this.add.circle(bubble.x, bubble.y, this.bubbleSize * 0.3, 0xfff3bf, 0.95).setDepth(6);
            this.tweens.add({
                targets: flash,
                scaleX: 2.4,
                scaleY: 2.4,
                alpha: 0,
                duration: 180,
                ease: 'Cubic.easeOut',
                onComplete: () => flash.destroy(),
            });

            const blast = this.add.circle(bubble.x, bubble.y, this.bubbleSize * 0.42, 0xff4d00, 0.85).setDepth(5);
            blast.setStrokeStyle(6 * this.getRenderDpr(), 0xffd43b, 0.95);
            this.tweens.add({
                targets: blast,
                scaleX: 3.1,
                scaleY: 3.1,
                alpha: 0,
                duration: 300,
                ease: 'Cubic.easeOut',
                onComplete: () => blast.destroy(),
            });

            this.cameras.main.shake(170, 0.01);
        }

        // Track particle manager for cleanup
        this.particleManagers.add(particleManager);
        this.time.delayedCall(2000, () => {
            this.particleManagers.delete(particleManager);
            if (particleManager.active) {
                particleManager.destroy();
            }
        });

        try {
            if (isExplosive) {
                playExplosionSound(this);
            } else {
                playSound(this, 'pop');
            }
        } catch (e) {
            console.warn('Pop sound failed:', e);
        }

        // Remove bubble from active set and disable further taps immediately
        this.bubbles.delete(bubble);
        bubble.disableInteractive();
        this.bubblesPopped++;
        this.updateProgressCounter();

        this.tweens.add({
            targets: bubble,
            scaleX: 0,
            scaleY: 0,
            ease: 'Sine.easeInOut',
            duration: 100,
            onComplete: () => {
                bubble.destroy();

                // Check if we've depleted the entire bucket (win condition) - but not in infinite mode
                if (this.TOTAL_BUBBLES !== -1 && this.bubblesPopped >= this.TOTAL_BUBBLES) {
                    this.finalize();
                } else {
                    // Try to fill this spot with a bubble from the bucket
                    this.fillSpecificSpot(bubbleX, bubbleY);
                }
            }
        });
    }

    private showWrongBubbleFeedback(bubble: Sprite) {
        const half = Math.max(14, this.bubbleSize * 0.24);
        const g = this.add.graphics({ x: bubble.x, y: bubble.y }).setDepth(20);
        g.lineStyle(8, 0xff2e4c, 1);
        g.beginPath();
        g.moveTo(-half, -half);
        g.lineTo(half, half);
        g.moveTo(half, -half);
        g.lineTo(-half, half);
        g.strokePath();

        this.tweens.add({
            targets: g,
            scaleX: 1.25,
            scaleY: 1.25,
            alpha: 0,
            duration: 450,
            ease: 'Cubic.easeOut',
            onComplete: () => g.destroy(),
        });

        this.tweens.add({
            targets: bubble,
            x: bubble.x + 8,
            duration: 55,
            yoyo: true,
            repeat: 2,
            ease: 'Sine.easeInOut',
        });
    }

    private ensureCustomTextures() {
        const size = 256;
        const c = size / 2;
        const hiResSize = 512;

        const toRgba = (color: number, alpha = 1) => {
            const r = (color >> 16) & 0xff;
            const g = (color >> 8) & 0xff;
            const b = color & 0xff;
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        };

        const makeHiResCanvas = (key: string, drawCtx: (ctx: CanvasRenderingContext2D) => void) => {
            if (this.textures.exists(key)) return;
            const tex = this.textures.createCanvas(key, hiResSize, hiResSize);
            if (!tex) return;
            const ctx = tex.getContext();
            ctx.clearRect(0, 0, hiResSize, hiResSize);
            ctx.save();
            ctx.scale(2, 2);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            drawCtx(ctx);
            ctx.restore();
            tex.refresh();
        };

        const makeTex = (key: string, draw: (g: any) => void) => {
            makeHiResCanvas(key, (ctx) => {
                const g = {
                    fillStyle(color: number, alpha = 1) {
                        ctx.fillStyle = toRgba(color, alpha);
                    },
                    lineStyle(width: number, color: number, alpha = 1) {
                        ctx.lineWidth = width;
                        ctx.strokeStyle = toRgba(color, alpha);
                    },
                    fillCircle(x: number, y: number, r: number) {
                        ctx.beginPath();
                        ctx.arc(x, y, r, 0, Math.PI * 2);
                        ctx.fill();
                    },
                    strokeCircle(x: number, y: number, r: number) {
                        ctx.beginPath();
                        ctx.arc(x, y, r, 0, Math.PI * 2);
                        ctx.stroke();
                    },
                    fillEllipse(x: number, y: number, w: number, h: number) {
                        ctx.beginPath();
                        ctx.ellipse(x, y, Math.max(0.1, w / 2), Math.max(0.1, h / 2), 0, 0, Math.PI * 2);
                        ctx.fill();
                    },
                    strokeEllipse(x: number, y: number, w: number, h: number) {
                        ctx.beginPath();
                        ctx.ellipse(x, y, Math.max(0.1, w / 2), Math.max(0.1, h / 2), 0, 0, Math.PI * 2);
                        ctx.stroke();
                    },
                    fillRect(x: number, y: number, w: number, h: number) {
                        ctx.fillRect(x, y, w, h);
                    },
                    fillRoundedRect(x: number, y: number, w: number, h: number, r: number) {
                        ctx.beginPath();
                        ctx.roundRect(x, y, w, h, r);
                        ctx.fill();
                    },
                    fillTriangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) {
                        ctx.beginPath();
                        ctx.moveTo(x1, y1);
                        ctx.lineTo(x2, y2);
                        ctx.lineTo(x3, y3);
                        ctx.closePath();
                        ctx.fill();
                    },
                    strokeTriangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) {
                        ctx.beginPath();
                        ctx.moveTo(x1, y1);
                        ctx.lineTo(x2, y2);
                        ctx.lineTo(x3, y3);
                        ctx.closePath();
                        ctx.stroke();
                    },
                    fillPoints(pts: { x: number; y: number }[], close = true) {
                        if (pts.length === 0) return;
                        ctx.beginPath();
                        ctx.moveTo(pts[0].x, pts[0].y);
                        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
                        if (close) ctx.closePath();
                        ctx.fill();
                    },
                    strokePoints(pts: { x: number; y: number }[], close = true) {
                        if (pts.length === 0) return;
                        ctx.beginPath();
                        ctx.moveTo(pts[0].x, pts[0].y);
                        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
                        if (close) ctx.closePath();
                        ctx.stroke();
                    },
                    lineBetween(x1: number, y1: number, x2: number, y2: number) {
                        ctx.beginPath();
                        ctx.moveTo(x1, y1);
                        ctx.lineTo(x2, y2);
                        ctx.stroke();
                    },
                };
                draw(g);
            });
        };

        // Sun rays orb (100% opaque fill & crisp opaque border to prevent alpha-halo blur)
        makeTex('style-sun', (g) => {
            g.lineStyle(6, 0x9ca3af, 1);
            g.fillStyle(0xffffff, 1);
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI) / 4;
                const x1 = c + Math.cos(a) * 116;
                const y1 = c + Math.sin(a) * 116;
                const x2 = c + Math.cos(a - 0.22) * 76;
                const y2 = c + Math.sin(a - 0.22) * 76;
                const x3 = c + Math.cos(a + 0.22) * 76;
                const y3 = c + Math.sin(a + 0.22) * 76;
                g.fillTriangle(x1, y1, x2, y2, x3, y3);
                g.strokeTriangle(x1, y1, x2, y2, x3, y3);
            }
            g.fillCircle(c, c, 76);
            g.strokeCircle(c, c, 76);
            g.fillStyle(0xffffff, 0.55);
            g.fillCircle(c - 20, c - 20, 26);
        });

        // Clean crescent moon using Canvas destination-out cutout
        if (!this.textures.exists('style-moon')) {
            const tex = this.textures.createCanvas('style-moon', size, size);
            if (tex) {
                const ctx = tex.getContext();
                ctx.clearRect(0, 0, size, size);
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(c - 6, c + 4, 84, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalCompositeOperation = 'destination-out';
                ctx.beginPath();
                ctx.arc(c + 38, c - 16, 68, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
                tex.refresh();
            }
        }

        // Star (crisp 5-pointed star without outer circle)
        makeTex('style-star', (g) => {
            g.fillStyle(0xffffff, 0.98);
            g.lineStyle(6, 0x000000, 0.28);
            const pts: { x: number; y: number }[] = [];
            for (let i = 0; i < 10; i++) {
                const r = i % 2 === 0 ? 106 : 48;
                const ang = Phaser.Math.DegToRad(-90 + i * 36);
                pts.push({ x: c + Math.cos(ang) * r, y: c + Math.sin(ang) * r });
            }
            g.fillPoints(pts, true);
            g.strokePoints(pts, true);
        });

        // Flower orb
        makeTex('style-flower', (g) => {
            g.fillStyle(0xffffff, 0.94);
            g.lineStyle(4, 0x000000, 0.2);
            for (let i = 0; i < 6; i++) {
                const a = (i * Math.PI) / 3;
                g.fillCircle(c + Math.cos(a) * 56, c + Math.sin(a) * 56, 44);
                g.strokeCircle(c + Math.cos(a) * 56, c + Math.sin(a) * 56, 44);
            }
            g.fillStyle(0xffe14d, 1);
            g.fillCircle(c, c, 36);
        });

        // Fireball orb
        makeTex('style-fireball', (g) => {
            g.fillStyle(0xffffff, 0.35);
            g.fillCircle(c, c, 108);
            g.fillStyle(0xffffff, 0.96);
            for (let i = 0; i < 12; i++) {
                const a = (i * Math.PI) / 6;
                const r = i % 2 === 0 ? 112 : 72;
                const x1 = c + Math.cos(a) * r;
                const y1 = c + Math.sin(a) * r;
                const x2 = c + Math.cos(a - 0.3) * 64;
                const y2 = c + Math.sin(a - 0.3) * 64;
                const x3 = c + Math.cos(a + 0.3) * 64;
                const y3 = c + Math.sin(a + 0.3) * 64;
                g.fillTriangle(x1, y1, x2, y2, x3, y3);
            }
            g.fillCircle(c, c, 68);
        });

        // Pearl orb (crisp 512x512 luminous pearl with sharp rim)
        makeHiResCanvas('style-pearl', (ctx) => {
            const r = 98;
            const grad = ctx.createRadialGradient(c - 28, c - 30, 10, c, c, r);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.65, '#f1f5f9');
            grad.addColorStop(1, '#cbd5e1');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(c, c, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = 'rgba(11, 57, 84, 0.38)';
            ctx.lineWidth = 6;
            ctx.stroke();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.beginPath();
            ctx.ellipse(c - 32, c - 34, 22, 12, -Math.PI / 4, 0, Math.PI * 2);
            ctx.fill();
        });

        // Ringed Planet orb
        makeTex('style-planet', (g) => {
            g.fillStyle(0xffffff, 0.95);
            g.fillCircle(c, c, 64);
            g.lineStyle(16, 0xffffff, 0.85);
            g.strokeEllipse(c, c, 216, 64);
        });

        // Pirate Cannonball
        makeTex('style-cannonball', (g) => {
            g.fillStyle(0x2b2d42, 1);
            g.lineStyle(8, 0xffffff, 0.45);
            g.fillCircle(c, c + 8, 84);
            g.strokeCircle(c, c + 8, 84);
            g.fillStyle(0xffffff, 0.35);
            g.fillCircle(c - 28, c - 20, 22);
            g.lineStyle(10, 0xffe14d, 1);
            g.lineBetween(c, c - 72, c + 24, c - 100);
            g.fillStyle(0xff5964, 1);
            g.fillCircle(c + 28, c - 104, 16);
        });

        // Pirate Gem / Jewel
        makeTex('style-gem', (g) => {
            const pts = [
                { x: c - 52, y: c - 72 },
                { x: c + 52, y: c - 72 },
                { x: c + 92, y: c - 16 },
                { x: c, y: c + 88 },
                { x: c - 92, y: c - 16 },
            ];
            g.fillStyle(0xffffff, 0.96);
            g.lineStyle(8, 0x000000, 0.3);
            g.fillPoints(pts, true);
            g.strokePoints(pts, true);
            g.lineStyle(5, 0xffffff, 0.7);
            g.lineBetween(c - 92, c - 16, c + 92, c - 16);
            g.lineBetween(c - 52, c - 72, c - 28, c - 16);
            g.lineBetween(c + 52, c - 72, c + 28, c - 16);
            g.lineBetween(c - 28, c - 16, c, c + 88);
            g.lineBetween(c + 28, c - 16, c, c + 88);
        });

        // Sharp 512x512 Canvas 2D Raindrop (white base for bluish watercolor tints)
        if (!this.textures.exists('style-raindrop')) {
            const rSize = size * 2;
            const rc = rSize / 2;
            const tex = this.textures.createCanvas('style-raindrop', rSize, rSize);
            if (tex) {
                const ctx = tex.getContext();
                ctx.clearRect(0, 0, rSize, rSize);
                ctx.beginPath();
                ctx.moveTo(rc, rc - 196);
                ctx.bezierCurveTo(rc + 40, rc - 110, rc + 136, rc - 24, rc + 136, rc + 56);
                ctx.arc(rc, rc + 56, 136, 0, Math.PI, false);
                ctx.bezierCurveTo(rc - 136, rc - 24, rc - 40, rc - 110, rc, rc - 196);
                ctx.closePath();

                const grad = ctx.createRadialGradient(rc - 42, rc + 20, 12, rc, rc + 30, 180);
                grad.addColorStop(0, '#ffffff');
                grad.addColorStop(0.75, '#f1f5f9');
                grad.addColorStop(1, '#dbeafe');
                ctx.fillStyle = grad;
                ctx.fill();

                ctx.lineWidth = 12;
                ctx.strokeStyle = 'rgba(11, 57, 84, 0.42)';
                ctx.stroke();

                // Crisp glossy highlight
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.beginPath();
                ctx.ellipse(rc - 46, rc + 32, 20, 42, 0.25, 0, Math.PI * 2);
                ctx.fill();
                tex.refresh();
            }
        }

        // Autumn Leaf (white base for red/orange/gold tints)
        makeTex('style-leaf', (g) => {
            g.fillStyle(0xffffff, 0.96);
            g.lineStyle(6, 0x000000, 0.25);
            const pts = [
                { x: c, y: c - 92 },
                { x: c + 56, y: c - 44 },
                { x: c + 78, y: c + 10 },
                { x: c + 38, y: c + 56 },
                { x: c, y: c + 68 },
                { x: c - 38, y: c + 56 },
                { x: c - 78, y: c + 10 },
                { x: c - 56, y: c - 44 },
            ];
            g.fillPoints(pts, true);
            g.strokePoints(pts, true);
            // Stem & center vein
            g.lineStyle(7, 0x000000, 0.35);
            g.lineBetween(c, c - 70, c, c + 98);
            g.lineStyle(4, 0x000000, 0.25);
            g.lineBetween(c, c - 20, c - 36, c - 42);
            g.lineBetween(c, c - 20, c + 36, c - 42);
            g.lineBetween(c, c + 16, c - 44, c - 4);
            g.lineBetween(c, c + 16, c + 44, c - 4);
        });

        // Winter Snowflake (512x512 chunky, rounded, cartoony 6-pointed crystal)
        makeHiResCanvas('style-snowflake', (ctx) => {
            const drawFlakePass = (lineW: number, stroke: string, fill: string, tipR: number, centerR: number) => {
                ctx.strokeStyle = stroke;
                ctx.fillStyle = fill;
                ctx.lineWidth = lineW;
                for (let i = 0; i < 6; i++) {
                    const a = (i * Math.PI) / 3 - Math.PI / 2;
                    const ex = c + Math.cos(a) * 92;
                    const ey = c + Math.sin(a) * 92;
                    ctx.beginPath();
                    ctx.moveTo(c, c);
                    ctx.lineTo(ex, ey);
                    ctx.stroke();

                    for (const br of [
                        { dist: 46, len: 28 },
                        { dist: 72, len: 20 },
                    ]) {
                        const bx = c + Math.cos(a) * br.dist;
                        const by = c + Math.sin(a) * br.dist;
                        for (const side of [-0.72, 0.72]) {
                            ctx.beginPath();
                            ctx.moveTo(bx, by);
                            ctx.lineTo(bx + Math.cos(a + side) * br.len, by + Math.sin(a + side) * br.len);
                            ctx.stroke();
                        }
                    }

                    ctx.beginPath();
                    ctx.arc(ex, ey, tipR, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.beginPath();
                ctx.arc(c, c, centerR, 0, Math.PI * 2);
                ctx.fill();
            };

            drawFlakePass(26, 'rgba(29, 53, 87, 0.72)', 'rgba(29, 53, 87, 0.72)', 15, 32);
            drawFlakePass(16, '#ffffff', '#ffffff', 10, 26);

            ctx.fillStyle = '#90e0ef';
            ctx.beginPath();
            ctx.arc(c, c, 12, 0, Math.PI * 2);
            ctx.fill();
        });

        // Single Flower Petal (512x512 tapered base, wide notched sakura/rose petal top)
        makeHiResCanvas('style-petal', (ctx) => {
            ctx.beginPath();
            ctx.moveTo(c, c + 88);
            ctx.bezierCurveTo(c - 86, c + 24, c - 92, c - 72, c - 26, c - 88);
            ctx.quadraticCurveTo(c - 8, c - 86, c, c - 64);
            ctx.quadraticCurveTo(c + 8, c - 86, c + 26, c - 88);
            ctx.bezierCurveTo(c + 92, c - 72, c + 86, c + 24, c, c + 88);
            ctx.closePath();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
            ctx.fill();
            ctx.lineWidth = 7;
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
            ctx.stroke();

            ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
            ctx.lineWidth = 4;
            for (const vx of [-28, 0, 28]) {
                ctx.beginPath();
                ctx.moveTo(c, c + 72);
                ctx.quadraticCurveTo(c + vx * 0.5, c + 8, c + vx, c - 36);
                ctx.stroke();
            }
        });

        // Firefly (generous size with glowing lantern tail, wings, and eyes)
        makeTex('style-firefly', (g) => {
            // Soft outer glow halo around tail
            g.fillStyle(0xffffff, 0.28);
            g.fillCircle(c - 18, c + 24, 62);
            // Fluttering translucent wings
            g.fillStyle(0xffffff, 0.85);
            g.lineStyle(4, 0x000000, 0.2);
            g.fillEllipse(c - 22, c - 44, 46, 68);
            g.strokeEllipse(c - 22, c - 44, 46, 68);
            g.fillEllipse(c + 24, c - 40, 44, 64);
            g.strokeEllipse(c + 24, c - 40, 44, 64);
            // Glowing tail lantern
            g.fillStyle(0xffffff, 0.98);
            g.fillEllipse(c - 22, c + 22, 68, 52);
            g.strokeEllipse(c - 22, c + 22, 68, 52);
            // Bug head & thorax
            g.fillStyle(0x2b2d42, 1);
            g.fillCircle(c + 34, c - 2, 30);
            g.fillStyle(0xffffff, 1);
            g.fillCircle(c + 44, c - 10, 8);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c + 46, c - 10, 4);
        });

        // Beach/Pool Floatie (512x512 foreshortened 3D perspective swim ring sitting IN the water)
        makeHiResCanvas('style-floatie', (ctx) => {
            ctx.save();
            // Foreshorten vertically so it lies flat on the water surface in perspective
            ctx.translate(c, c + 6);
            ctx.scale(1, 0.64);
            ctx.translate(-c, -c);

            // Outer donut body (white base for bright tinting)
            ctx.beginPath();
            ctx.arc(c, c, 98, 0, Math.PI * 2);
            ctx.arc(c, c, 38, 0, Math.PI * 2, true);
            ctx.fillStyle = '#ffffff';
            ctx.fill();

            // Crisp alternating accent stripes around the ring
            ctx.save();
            ctx.beginPath();
            ctx.arc(c, c, 98, 0, Math.PI * 2);
            ctx.arc(c, c, 38, 0, Math.PI * 2, true);
            ctx.clip();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            for (let i = 0; i < 4; i++) {
                ctx.beginPath();
                ctx.moveTo(c, c);
                const a0 = i * (Math.PI / 2) - 0.25;
                ctx.arc(c, c, 110, a0, a0 + 0.5);
                ctx.closePath();
                ctx.fill();
            }
            // Subtle water-submersion shading along the bottom edge
            ctx.fillStyle = 'rgba(0, 119, 182, 0.42)';
            ctx.fillRect(c - 110, c + 62, 220, 50);
            ctx.restore();

            // Outer & inner crisp rims
            ctx.lineWidth = 7;
            ctx.strokeStyle = 'rgba(11, 57, 84, 0.48)';
            ctx.beginPath();
            ctx.arc(c, c, 98, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(c, c, 38, 0, Math.PI * 2);
            ctx.stroke();

            // Glossy curved highlight on top rim
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.arc(c, c, 74, -Math.PI * 0.85, -Math.PI * 0.25);
            ctx.stroke();

            // White water-ripple ring around the submerged base
            ctx.strokeStyle = 'rgba(224, 251, 252, 0.82)';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(c, c + 6, 108, 0.15, Math.PI - 0.15);
            ctx.stroke();
            ctx.restore();
        });

        // Curling Ocean Wave (512x512 crisp wave with white seafoam crest)
        makeHiResCanvas('style-wave', (ctx) => {
            ctx.beginPath();
            ctx.moveTo(c - 92, c + 64);
            ctx.quadraticCurveTo(c - 86, c - 44, c - 10, c - 76);
            ctx.bezierCurveTo(c + 42, c - 96, c + 88, c - 56, c + 62, c - 14);
            ctx.bezierCurveTo(c + 34, c - 42, c + 2, c - 16, c + 16, c + 24);
            ctx.quadraticCurveTo(c + 34, c + 56, c + 92, c + 64);
            ctx.closePath();

            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.lineWidth = 7;
            ctx.strokeStyle = '#023e8a';
            ctx.stroke();

            // Crisp white foam highlight along the curling crest
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.moveTo(c - 58, c - 26);
            ctx.quadraticCurveTo(c + 4, c - 82, c + 58, c - 40);
            ctx.stroke();
        });

        // Pinwheel (4-blade spinning breeze toy)
        makeTex('style-pinwheel', (g) => {
            for (let i = 0; i < 4; i++) {
                const a = (i * Math.PI) / 2;
                const cos = Math.cos(a);
                const sin = Math.sin(a);
                const rot = (dx: number, dy: number) => ({
                    x: c + dx * cos - dy * sin,
                    y: c + dx * sin + dy * cos,
                });
                const pts = [rot(0, 0), rot(14, -108), rot(104, -56)];
                g.fillStyle(0xffffff, i % 2 === 0 ? 0.98 : 0.78);
                g.lineStyle(7, 0x000000, 0.24);
                g.fillPoints(pts, true);
                g.strokePoints(pts, true);
            }
            g.fillStyle(0xffe14d, 1);
            g.lineStyle(6, 0x000000, 0.25);
            g.fillCircle(c, c, 26);
            g.strokeCircle(c, c, 26);
        });

        // Dandelion seed puff (white floating parachute seed)
        makeTex('style-dandelion', (g) => {
            g.fillStyle(0xffffff, 0.22);
            g.fillCircle(c, c - 26, 74);
            const hubY = c - 6;
            const rays = [-64, -44, -22, 0, 22, 44, 64];
            for (const dx of rays) {
                const tipX = c + dx * 1.1;
                const tipY = c - 78 + Math.abs(dx) * 0.28;
                g.lineStyle(5, 0xffffff, 0.95);
                g.lineBetween(c, hubY, tipX, tipY);
                g.fillStyle(0xffffff, 1);
                g.fillCircle(tipX, tipY, 8);
            }
            g.lineStyle(6, 0xfff3bf, 0.95);
            g.lineBetween(c, hubY, c, c + 56);
            g.fillStyle(0xd9a05b, 1);
            g.lineStyle(4, 0x5c3d1e, 0.7);
            g.fillEllipse(c, c + 64, 22, 32);
            g.strokeEllipse(c, c + 64, 22, 32);
        });

        // Pirate Coin (white base for Gold/Black tinting)
        makeTex('style-treasure', (g) => {
            g.fillStyle(0xffffff, 1);
            g.lineStyle(10, 0x000000, 0.35);
            g.fillCircle(c, c, 88);
            g.strokeCircle(c, c, 88);
            g.lineStyle(6, 0x000000, 0.25);
            g.strokeCircle(c, c, 68);
            g.fillStyle(0x000000, 0.22);
            const pts: { x: number; y: number }[] = [];
            for (let i = 0; i < 10; i++) {
                const r = i % 2 === 0 ? 40 : 18;
                const ang = Phaser.Math.DegToRad(-90 + i * 36);
                pts.push({ x: c + Math.cos(ang) * r, y: c + Math.sin(ang) * r });
            }
            g.fillPoints(pts, true);
        });

        // Civilian: Sea Monster / Kraken
        makeTex('civ-monster', (g) => {
            g.fillStyle(0x06d6a0, 1);
            g.fillCircle(c, c - 8, 60);
            g.fillEllipse(c - 52, c + 56, 32, 72);
            g.fillEllipse(c, c + 64, 32, 76);
            g.fillEllipse(c + 52, c + 56, 32, 72);
            g.fillStyle(0xffffff, 1);
            g.fillCircle(c - 20, c - 20, 16);
            g.fillCircle(c + 20, c - 20, 16);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c - 20, c - 20, 8);
            g.fillCircle(c + 20, c - 20, 8);
        });

        // Civilian: Shark Fin
        makeTex('civ-shark', (g) => {
            g.fillStyle(0x5c677d, 1);
            g.lineStyle(6, 0x2b2d42, 0.8);
            g.fillPoints([
                { x: c - 76, y: c + 48 },
                { x: c - 8, y: c - 84 },
                { x: c + 68, y: c + 48 },
            ], true);
            g.strokePoints([
                { x: c - 76, y: c + 48 },
                { x: c - 8, y: c - 84 },
                { x: c + 68, y: c + 48 },
            ], true);
            g.fillStyle(0x00b4d8, 0.9);
            g.fillRoundedRect(c - 88, c + 32, 176, 32, 16);
        });

        // Civilian: Bat (512x512 scalloped textured wings, warm slate-charcoal coat, bright rim)
        makeHiResCanvas('civ-bat', (ctx) => {
            const drawWing = (dir: number) => {
                ctx.beginPath();
                ctx.moveTo(c + 18 * dir, c - 8);
                ctx.quadraticCurveTo(c + 72 * dir, c - 56, c + 116 * dir, c - 42);
                ctx.quadraticCurveTo(c + 104 * dir, c - 4, c + 94 * dir, c + 30);
                ctx.quadraticCurveTo(c + 74 * dir, c + 12, c + 60 * dir, c + 34);
                ctx.quadraticCurveTo(c + 40 * dir, c + 14, c + 24 * dir, c + 30);
                ctx.closePath();
                ctx.fillStyle = '#4a4e69';
                ctx.fill();
                ctx.lineWidth = 6;
                ctx.strokeStyle = '#edf2f4';
                ctx.stroke();

                ctx.strokeStyle = '#9a8c98';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(c + 24 * dir, c - 4);
                ctx.lineTo(c + 110 * dir, c - 38);
                ctx.moveTo(c + 24 * dir, c);
                ctx.lineTo(c + 92 * dir, c + 26);
                ctx.moveTo(c + 24 * dir, c + 6);
                ctx.lineTo(c + 58 * dir, c + 30);
                ctx.stroke();
            };
            drawWing(-1);
            drawWing(1);

            for (const dir of [-1, 1]) {
                ctx.beginPath();
                ctx.moveTo(c + 30 * dir, c - 22);
                ctx.lineTo(c + 20 * dir, c - 62);
                ctx.lineTo(c + 4 * dir, c - 30);
                ctx.closePath();
                ctx.fillStyle = '#5c617d';
                ctx.fill();
                ctx.lineWidth = 5;
                ctx.strokeStyle = '#edf2f4';
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(c + 24 * dir, c - 28);
                ctx.lineTo(c + 19 * dir, c - 50);
                ctx.lineTo(c + 10 * dir, c - 32);
                ctx.closePath();
                ctx.fillStyle = '#ffafcc';
                ctx.fill();
            }

            ctx.beginPath();
            ctx.ellipse(c, c + 6, 40, 44, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#5c617d';
            ctx.fill();
            ctx.lineWidth = 6;
            ctx.strokeStyle = '#edf2f4';
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(c, c + 20, 24, 24, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#8d99ae';
            ctx.fill();

            for (const ex of [c - 14, c + 14]) {
                ctx.beginPath();
                ctx.arc(ex, c - 6, 9, 0, Math.PI * 2);
                ctx.fillStyle = '#ffe14d';
                ctx.fill();
                ctx.beginPath();
                ctx.arc(ex, c - 6, 4, 0, Math.PI * 2);
                ctx.fillStyle = '#111111';
                ctx.fill();
            }

            ctx.fillStyle = '#ffffff';
            for (const fx of [c - 7, c + 7]) {
                ctx.beginPath();
                ctx.moveTo(fx - 4, c + 8);
                ctx.lineTo(fx + 4, c + 8);
                ctx.lineTo(fx, c + 17);
                ctx.closePath();
                ctx.fill();
            }
        });

        // Civilian: Bee
        makeTex('civ-bee', (g) => {
            g.fillStyle(0xffffff, 0.85);
            g.fillEllipse(c - 28, c - 52, 52, 72);
            g.fillEllipse(c + 28, c - 52, 52, 72);
            g.fillStyle(0xffd400, 1);
            g.fillEllipse(c, c + 8, 136, 96);
            g.fillStyle(0x222222, 1);
            g.fillRect(c - 32, c - 36, 20, 88);
            g.fillRect(c + 8, c - 36, 20, 88);
            g.fillCircle(c + 44, c, 8);
        });

        // Civilian: Crab
        makeTex('civ-crab', (g) => {
            g.fillStyle(0xff3b30, 1);
            g.fillEllipse(c, c + 16, 128, 88);
            g.fillCircle(c - 68, c - 36, 28);
            g.fillCircle(c + 68, c - 36, 28);
            g.fillStyle(0xffffff, 1);
            g.fillCircle(c - 28, c - 28, 14);
            g.fillCircle(c + 28, c - 28, 14);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c - 28, c - 28, 7);
            g.fillCircle(c + 28, c - 28, 7);
        });

        // Civilian: UFO
        makeTex('civ-ufo', (g) => {
            g.fillStyle(0x90e0ef, 0.9);
            g.fillCircle(c, c - 20, 44);
            g.fillStyle(0xadb5bd, 1);
            g.fillEllipse(c, c + 12, 184, 60);
            g.fillStyle(0xffe14d, 1);
            g.fillCircle(c - 44, c + 12, 10);
            g.fillCircle(c, c + 16, 10);
            g.fillCircle(c + 44, c + 12, 10);
        });

        // Civilian: Butterfly
        makeTex('civ-butterfly', (g) => {
            g.lineStyle(5, 0x2b2d42, 0.75);
            g.fillStyle(0xff85c0, 0.96);
            g.fillEllipse(c - 44, c - 22, 82, 74);
            g.strokeEllipse(c - 44, c - 22, 82, 74);
            g.fillEllipse(c + 44, c - 22, 82, 74);
            g.strokeEllipse(c + 44, c - 22, 82, 74);
            g.fillStyle(0xffd166, 0.96);
            g.fillEllipse(c - 36, c + 28, 62, 58);
            g.strokeEllipse(c - 36, c + 28, 62, 58);
            g.fillEllipse(c + 36, c + 28, 62, 58);
            g.strokeEllipse(c + 36, c + 28, 62, 58);
            g.fillStyle(0x2b2d42, 1);
            g.fillEllipse(c, c + 4, 22, 92);
            g.lineStyle(4, 0x2b2d42, 1);
            g.lineBetween(c - 4, c - 36, c - 20, c - 64);
            g.lineBetween(c + 4, c - 36, c + 20, c - 64);
        });

        // Civilian: Ladybug
        makeTex('civ-ladybug', (g) => {
            g.fillStyle(0xe63946, 1);
            g.lineStyle(6, 0x111111, 0.85);
            g.fillCircle(c, c + 10, 74);
            g.strokeCircle(c, c + 10, 74);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c, c - 54, 34);
            g.lineStyle(5, 0x111111, 1);
            g.lineBetween(c, c - 36, c, c + 84);
            for (const sp of [
                { x: -30, y: -4 }, { x: 30, y: -4 },
                { x: -36, y: 36 }, { x: 36, y: 36 },
            ]) {
                g.fillCircle(c + sp.x, c + sp.y, 13);
            }
            g.fillStyle(0xffffff, 1);
            g.fillCircle(c - 12, c - 62, 7);
            g.fillCircle(c + 12, c - 62, 7);
        });

        // Civilian: Songbird
        makeTex('civ-bird', (g) => {
            g.fillStyle(0x4ea8de, 1);
            g.lineStyle(5, 0x1d3557, 0.85);
            g.fillEllipse(c - 6, c + 12, 118, 86);
            g.strokeEllipse(c - 6, c + 12, 118, 86);
            g.fillCircle(c + 42, c - 26, 34);
            g.strokeCircle(c + 42, c - 26, 34);
            g.fillStyle(0x0077b6, 1);
            g.fillEllipse(c - 16, c + 14, 62, 36);
            g.fillTriangle(c - 56, c + 12, c - 96, c - 14, c - 86, c + 24);
            g.fillStyle(0xff9f1c, 1);
            g.fillTriangle(c + 72, c - 30, c + 102, c - 20, c + 72, c - 12);
            g.fillStyle(0xffffff, 1);
            g.fillCircle(c + 50, c - 32, 9);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c + 52, c - 32, 4.5);
        });

        // Civilian: Dragonfly
        makeTex('civ-dragonfly', (g) => {
            g.fillStyle(0xcaf0f8, 0.88);
            g.lineStyle(4, 0x0077b6, 0.65);
            g.fillEllipse(c - 48, c - 24, 92, 34);
            g.strokeEllipse(c - 48, c - 24, 92, 34);
            g.fillEllipse(c + 48, c - 24, 92, 34);
            g.strokeEllipse(c + 48, c - 24, 92, 34);
            g.fillEllipse(c - 42, c + 14, 78, 28);
            g.strokeEllipse(c - 42, c + 14, 78, 28);
            g.fillEllipse(c + 42, c + 14, 78, 28);
            g.strokeEllipse(c + 42, c + 14, 78, 28);
            g.fillStyle(0x06d6a0, 1);
            g.fillEllipse(c, c + 18, 22, 128);
            g.fillCircle(c, c - 44, 22);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c - 10, c - 48, 6);
            g.fillCircle(c + 10, c - 48, 6);
        });

        // Civilian: Owl
        makeTex('civ-owl', (g) => {
            g.fillStyle(0x8d5524, 1);
            g.lineStyle(5, 0x3d220e, 0.85);
            g.fillEllipse(c, c + 10, 128, 146);
            g.strokeEllipse(c, c + 10, 128, 146);
            g.fillTriangle(c - 52, c - 36, c - 64, c - 78, c - 24, c - 52);
            g.fillTriangle(c + 52, c - 36, c + 64, c - 78, c + 24, c - 52);
            g.fillStyle(0xf3d5b5, 1);
            g.fillEllipse(c, c + 30, 82, 86);
            g.fillStyle(0xffffff, 1);
            g.fillCircle(c - 24, c - 20, 22);
            g.fillCircle(c + 24, c - 20, 22);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c - 22, c - 20, 10);
            g.fillCircle(c + 22, c - 20, 10);
            g.fillStyle(0xff9f1c, 1);
            g.fillTriangle(c - 10, c - 6, c + 10, c - 6, c, c + 12);
        });

        // Civilian: Squirrel
        makeTex('civ-squirrel', (g) => {
            g.fillStyle(0xbc6c25, 1);
            g.lineStyle(5, 0x5c3a21, 0.8);
            g.fillEllipse(c - 44, c - 8, 72, 118);
            g.strokeEllipse(c - 44, c - 8, 72, 118);
            g.fillStyle(0xd48c46, 1);
            g.fillEllipse(c + 14, c + 22, 82, 88);
            g.strokeEllipse(c + 14, c + 22, 82, 88);
            g.fillCircle(c + 34, c - 26, 36);
            g.strokeCircle(c + 34, c - 26, 36);
            g.fillTriangle(c + 16, c - 54, c + 26, c - 82, c + 38, c - 54);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c + 46, c - 32, 7);
            g.fillStyle(0x3d220e, 1);
            g.fillCircle(c + 68, c - 22, 6);
        });

        // Civilian: Penguin
        makeTex('civ-penguin', (g) => {
            g.fillStyle(0x1d3557, 1);
            g.lineStyle(5, 0xffffff, 0.85);
            g.fillEllipse(c, c + 8, 124, 152);
            g.strokeEllipse(c, c + 8, 124, 152);
            g.fillStyle(0xffffff, 1);
            g.fillEllipse(c, c + 22, 82, 106);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c - 20, c - 32, 8);
            g.fillCircle(c + 20, c - 32, 8);
            g.fillStyle(0xff9f1c, 1);
            g.fillTriangle(c - 14, c - 18, c + 14, c - 18, c, c);
            g.fillEllipse(c - 24, c + 80, 32, 16);
            g.fillEllipse(c + 24, c + 80, 32, 16);
        });

        // Civilian: Seagull
        makeTex('civ-seagull', (g) => {
            g.fillStyle(0xffffff, 1);
            g.lineStyle(5, 0x495057, 0.85);
            g.fillTriangle(c - 18, c, c - 104, c - 46, c - 76, c + 26);
            g.strokeTriangle(c - 18, c, c - 104, c - 46, c - 76, c + 26);
            g.fillTriangle(c + 18, c, c + 104, c - 46, c + 76, c + 26);
            g.strokeTriangle(c + 18, c, c + 104, c - 46, c + 76, c + 26);
            g.fillEllipse(c, c + 8, 66, 92);
            g.strokeEllipse(c, c + 8, 66, 92);
            g.fillStyle(0xffd43b, 1);
            g.fillTriangle(c - 10, c - 30, c + 10, c - 30, c, c - 56);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c - 12, c - 16, 6);
            g.fillCircle(c + 12, c - 16, 6);
        });

        // Civilian: Jellyfish
        makeTex('civ-jellyfish', (g) => {
            g.lineStyle(8, 0xff85c0, 0.9);
            for (const tx of [-38, -14, 14, 38]) {
                g.lineBetween(c + tx, c + 4, c + tx + (tx > 0 ? 12 : -12), c + 86);
            }
            g.fillStyle(0xff85c0, 0.95);
            g.lineStyle(5, 0xffffff, 0.85);
            g.fillEllipse(c, c - 24, 128, 86);
            g.strokeEllipse(c, c - 24, 128, 86);
            g.fillStyle(0xffffff, 0.6);
            g.fillCircle(c - 26, c - 36, 16);
            g.fillStyle(0x111111, 1);
            g.fillCircle(c - 18, c - 16, 6);
            g.fillCircle(c + 18, c - 16, 6);
        });
    }

    private createBubble(x: number, y: number, forcedTint?: number, isCivilian = false) {
        const key = isCivilian
            ? (this.civilianStyle === 'smiley' ? 'bubble' : `civ-${this.civilianStyle}`)
            : (this.bubbleStyle === 'bubble' ? 'bubble' : `style-${this.bubbleStyle}`);

        const bubble = this.make.sprite({ key });
        bubble.displayWidth = this.bubbleSize;
        bubble.displayHeight = this.bubbleSize;
        const tint = forcedTint ?? (
            this.levelColors.length > 0
                ? this.levelColors[this.colorIndex++ % this.levelColors.length]
                : this.colorFactory()
        );
        (bubble as any).bubbleColor = tint;
        (bubble as any).isCivilian = isCivilian;
        if (!isCivilian || this.civilianStyle === 'smiley') {
            bubble.setTint(tint);
        }
        this.setBubbleHitArea(bubble);

        // Note: Don't add to this.bubbles set here - only add when bubble becomes active

        // Click handler will be added in resetBubbleInteractivity based on mode

        return bubble;
    }

    private computeSizing() {
        const dpr = this.getRenderDpr();
        const effectiveWidth = Math.min(this.scale.gameSize.width, this.scale.gameSize.height * 1.4);
        const baseSize = Math.max(64 * dpr, Math.min(200 * dpr, Math.round(effectiveWidth / 4.9)));
        this.bubbleSize = Math.max(48 * dpr, Math.round(baseSize * this.sizeScale));

        const bubble = this.createBubble(0, 0);
        this.bubbleWidth = bubble.displayWidth;
        this.bubbleHeight = bubble.displayHeight;
        bubble.destroy();
        // No need to delete from bubbles set since it was never added
    }

    private addSettingsButton() {
        const scaleFactor = this.getUIScaleFactor();
        const settingsButtonFontSize = Math.round(40 * scaleFactor);
        const settingsPadding = Math.round(16 * scaleFactor);
        const settingsPaddingV = Math.round(10 * scaleFactor);

        const settingsButtonX = Math.max(150, Math.round(150 * scaleFactor));
        const settingsButtonY = Math.round(36 * scaleFactor);

        this.settingsButton = this.add.text(settingsButtonX, settingsButtonY, '⚙', {
            fontSize: `${settingsButtonFontSize}px`,
            color: 'white'
        })
            .setOrigin(0, 0.5)
            .setPadding(settingsPadding, settingsPaddingV, settingsPadding, settingsPaddingV)
            .setStyle({ backgroundColor: '#333' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
                event.stopPropagation();
                this.toggleSettingsPanel();
            })
            .setDepth(10)
            .on('pointerover', () => this.settingsButton.setStyle({ fill: '#f39c12', backgroundColor: '#555' }))
            .on('pointerout', () => this.settingsButton.setStyle({ fill: '#FFF', backgroundColor: '#333' }));
    }

    private addPlayAgainButton() {
        // Use the same scaling system as other buttons
        const scaleFactor = this.getUIScaleFactor();
        const fontSize = Math.round(48 * scaleFactor);
        const padding = Math.round(50 * scaleFactor);

        var playAgain = this.add.text(this.cameras.main.centerX, this.cameras.main.centerY, 'Play Again', {
            fontSize: `${fontSize}px`,
            color: 'white'
        })
            .setOrigin(.5)
            .setPadding(padding)
            .setResolution(Math.min(window.devicePixelRatio || 1, 2))
            .setStyle({ backgroundColor: 'green' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
                event.stopPropagation();
                this.cleanupBubbles();
                this.scene.restart();
            })
            .setDepth(10)
            .on('pointerover', () => playAgain.setStyle({ fill: '#f39c12' }))
            .on('pointerout', () => playAgain.setStyle({ fill: '#FFF' }))
        //TODO show an in-game button or something
    }

    private addProgressCounter() {
        // Use the same scaling system as other buttons
        const scaleFactor = this.getUIScaleFactor();
        const fontSize = Math.round(32 * scaleFactor);
        const padding = Math.round(20 * scaleFactor);
        const paddingV = Math.round(10 * scaleFactor);

        const displayText = this.TOTAL_BUBBLES === -1 ? 'Bubbles: ∞' : `Bubbles: ${this.TOTAL_BUBBLES}`;
        this.progressText = this.add.text(this.scale.gameSize.width - 10, 10, displayText, {
            fontSize: `${fontSize}px`,
            color: 'white'
        })
            .setOrigin(1, 0)
            .setPadding(padding, paddingV, padding, paddingV)
            .setStyle({ backgroundColor: '#333' })
            .setDepth(10);
    }

    public applyBubbleCount(newCount: number) {
        this.TOTAL_BUBBLES = newCount;
        setBubbleCountSetting(newCount);
        this.saveSettings();
        this.updateProgressCounter();
        this.resetGame(true);
    }

    public applySwipeToPop(enabled: boolean) {
        this.dragToKillEnabled = enabled;
        setSwipeToPopSetting(enabled);
        this.saveSettings();
        this.bubbles.forEach(bubble => {
            this.resetBubbleInteractivity(bubble);
        });
    }

    private setBubbleCount(newCount: number) {
        // Set the bubble count to the specified value
        this.TOTAL_BUBBLES = newCount;

        // Save the new setting
        this.saveSettings();

        // Update the display text immediately
        this.updateProgressCounter();

        // Reset the game with new bubble count
        this.resetGame(true); // Preserve settings panel when changing bubble count
    }

    private resetGame(preserveSettingsPanel = false) {
        // Set reset flag to prevent phantom bubble creation
        this.isResetting = true;

        // Clear all existing bubbles and completely reset state
        this.cleanupBubbles(preserveSettingsPanel);

        // Reset game state
        this.bubblesPopped = 0;
        this.bubbleBucket = [];

        // Small delay to ensure cleanup is complete before recreating
        this.time.delayedCall(50, () => {
            // Recreate the bubble bucket and grid
            this.createBubbleBucket();
            this.fillBubbleGrid();

            // Update the progress counter
            this.updateProgressCounter();

            // Clear reset flag
            this.isResetting = false;
        });
    }

    private updateProgressCounter() {
        const infinite = this.TOTAL_BUBBLES === -1;
        setBubbleScoreState({
            remaining: infinite ? 0 : Math.max(0, this.TOTAL_BUBBLES - this.bubblesPopped),
            popped: this.bubblesPopped,
            infinite,
            misses: this.missedTaps,
            targetColor: this.targetColor ?? undefined,
        });
    }

    private resetBubbleInteractivity(bubble: Sprite) {
        const currentX = bubble.x;
        const currentY = bubble.y;

        // Stop any existing tweens on this bubble
        this.tweens.killTweensOf(bubble);
        if ((bubble as any).floatTween) {
            (bubble as any).floatTween.destroy();
            (bubble as any).floatTween = null;
        }

        // Make sure the bubble is still in the right position
        bubble.x = currentX;
        bubble.y = currentY;

        // Reset interactive state - remove all existing listeners and add new one
        bubble.removeAllListeners();
        this.setBubbleHitArea(bubble);

        // Add click handler based on current mode
        if (!this.dragToKillEnabled) {
            // Use on() instead of once() to handle multiple potential clicks
            bubble.on('pointerdown', () => {
                // Don't pop bubbles if settings panel is open
                if (this.settingsPanelVisible) return;

                // Double-check bubble is still in active set before popping
                if (this.bubbles.has(bubble)) {
                    this.handledBubbleTapThisDown = true;
                    this.popBubble(bubble);
                }
            });
        }
        // For drag mode, the drag handler will take care of popping

        // Create new floating animation scaled proportionally to bubbleSize
        // Only tween x/y when stationary (moveSpeed === 0) so we don't overwrite velocity movement in update()
        const floatScale = this.bubbleSize / 200;
        const dx = Math.max(1, Math.round(randomInt(1, 10) * floatScale));
        const dy = Math.max(1, Math.round(randomInt(1, 10) * floatScale));
        const props: Record<string, any> = {
            scaleX: { value: bubble.scaleX * (1 + randomInt(1, 3) * 0.025), duration: randomInt(2000, 3000), delay: randomInt(1, 1000), ease: 'Sine.easeInOut' },
            scaleY: { value: bubble.scaleY * (1 + randomInt(1, 3) * 0.025), duration: randomInt(1000, 2000), delay: randomInt(1, 1000), ease: 'Sine.easeInOut' }
        };
        if (this.moveSpeed <= 0 && this.currentModifier !== 'pulse') {
            props.x = { value: `+=${dx}`, duration: randomInt(1000, 1500), delay: randomInt(1, 1000), ease: 'Sine.easeInOut' };
            props.y = { value: `+=${dy}`, duration: randomInt(2000, 2500), delay: randomInt(1, 1000), ease: 'Sine.easeInOut' };
        }
        if (this.currentModifier === 'pulse') {
            delete props.scaleX;
            delete props.scaleY;
        }
        const floatTween = this.tweens.add({
            targets: bubble,
            props,
            repeat: -1,
            yoyo: true
        });

        // Store the new tween reference
        (bubble as any).floatTween = floatTween;
    }

    private repositionProgressCounter() {
        if (this.progressText) {
            this.progressText.setPosition(this.scale.gameSize.width - 10, 10);
        }
        if (this.progressHint) {
            this.progressHint.setPosition(this.scale.gameSize.width - 10, 60);
        }
    }

    private setupDragToKill() {
        let isDragging = false;
        let lastDraggedBubble: Sprite | null = null;

        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (this.dragToKillEnabled && !this.settingsPanelVisible) {
                isDragging = true;
                lastDraggedBubble = null;

                // Check if the initial touch/click is over a bubble and pop it immediately
                const bubbleAtPointer = this.getBubbleAtPosition(pointer.x, pointer.y);
                if (bubbleAtPointer) {
                    this.popBubble(bubbleAtPointer);
                    lastDraggedBubble = bubbleAtPointer;
                }
            }
        });

        this.input.on('pointerup', () => {
            isDragging = false;
            lastDraggedBubble = null;
        });

        this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
            if (this.dragToKillEnabled && isDragging && !this.settingsPanelVisible) {
                // Check if pointer is over any bubble
                const bubbleAtPointer = this.getBubbleAtPosition(pointer.x, pointer.y);
                if (bubbleAtPointer && bubbleAtPointer !== lastDraggedBubble) {
                    this.popBubble(bubbleAtPointer);
                    lastDraggedBubble = bubbleAtPointer;
                }
            }
        });
    }

    private getVisualHalf(): number {
        switch (this.bubbleStyle) {
            case 'petal':
                return this.bubbleSize * 0.28;
            case 'raindrop':
                return this.bubbleSize * 0.32;
            case 'dandelion':
            case 'firefly':
            case 'leaf':
                return this.bubbleSize * 0.35;
            case 'star':
            case 'snowflake':
            case 'pearl':
            case 'cannonball':
            case 'gem':
            case 'treasure':
            case 'sun':
            case 'flower':
            case 'pinwheel':
                return this.bubbleSize * 0.38;
            default:
                return this.bubbleSize * 0.44;
        }
    }

    private getHitboxSpec(bubble: Sprite): { cx: number; cy: number; w: number; h: number } {
        const key = bubble.texture?.key ?? 'bubble';
        switch (key) {
            case 'civ-bat':
                return { cx: 128, cy: 124, w: 212, h: 106 };
            case 'civ-ufo':
                return { cx: 128, cy: 130, w: 184, h: 96 };
            case 'civ-bee':
            case 'civ-bird':
            case 'civ-butterfly':
            case 'civ-dragonfly':
            case 'civ-seagull':
                return { cx: 128, cy: 124, w: 176, h: 132 };
            case 'civ-shark':
                return { cx: 128, cy: 138, w: 168, h: 144 };
            case 'civ-ladybug':
            case 'civ-owl':
            case 'civ-penguin':
            case 'civ-squirrel':
            case 'civ-crab':
            case 'civ-jellyfish':
            case 'civ-monster':
                return { cx: 128, cy: 128, w: 156, h: 164 };
            case 'style-petal':
                return { cx: 128, cy: 124, w: 156, h: 176 };
            case 'style-raindrop':
                return { cx: 128, cy: 136, w: 136, h: 186 };
            case 'style-dandelion':
                return { cx: 128, cy: 118, w: 152, h: 184 };
            case 'style-firefly':
                return { cx: 128, cy: 124, w: 170, h: 146 };
            case 'style-leaf':
                return { cx: 128, cy: 128, w: 156, h: 188 };
            case 'style-cannonball':
                return { cx: 128, cy: 134, w: 176, h: 176 };
            case 'style-pearl':
            case 'style-treasure':
                return { cx: 128, cy: 128, w: 196, h: 196 };
            case 'style-star':
            case 'style-snowflake':
                return { cx: 128, cy: 128, w: 204, h: 204 };
            case 'style-gem':
                return { cx: 128, cy: 128, w: 184, h: 166 };
            case 'style-sun':
            case 'style-flower':
            case 'style-pinwheel':
            case 'style-floatie':
                return { cx: 128, cy: 128, w: 212, h: 212 };
            default:
                return { cx: 128, cy: 128, w: 236, h: 236 };
        }
    }

    private setBubbleHitArea(bubble: Sprite) {
        const spec = this.getHitboxSpec(bubble);
        const texScale = (bubble.width || 256) / 256;
        bubble.setInteractive({
            cursor: 'pointer',
            hitArea: new Phaser.Geom.Ellipse(
                spec.cx * texScale,
                spec.cy * texScale,
                spec.w * texScale,
                spec.h * texScale
            ),
            hitAreaCallback: Phaser.Geom.Ellipse.Contains,
        });
    }

    private getBubbleAtPosition(x: number, y: number): Sprite | null {
        for (const bubble of this.bubbles) {
            const spec = this.getHitboxSpec(bubble);
            const ox = ((spec.cx - 128) / 256) * bubble.displayWidth;
            const oy = ((spec.cy - 128) / 256) * bubble.displayHeight;
            const dx = x - (bubble.x + ox);
            const dy = y - (bubble.y + oy);
            const rx = Math.max(8, (spec.w / 2 / 256) * bubble.displayWidth);
            const ry = Math.max(8, (spec.h / 2 / 256) * bubble.displayHeight);
            if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1) {
                return bubble;
            }
        }
        return null;
    }

    private toggleSettingsPanel() {
        if (this.settingsPanelVisible) {
            this.hideSettingsPanel();
        } else {
            this.showSettingsPanel();
        }
    }

    private showSettingsPanel() {
        if (this.settingsPanelVisible) return;

        // Get scaling factor for responsive design
        const scaleFactor = this.getUIScaleFactor();

        // Create semi-transparent background overlay
        this.settingsBackground = this.add.rectangle(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            this.gameWidth,
            this.gameHeight,
            0x000000,
            0.7
        ).setDepth(20).setInteractive();

        // Create main container for the settings panel
        this.settingsPanel = this.add.container(this.cameras.main.centerX, this.cameras.main.centerY);
        this.settingsPanel.setDepth(21);

        // Panel background - scale with screen size - make it bigger
        const panelWidth = Math.round(600 * scaleFactor); // Increased from 450
        const panelHeight = Math.round(600 * scaleFactor); // Increased from 450
        const panelBg = this.add.rectangle(0, 0, panelWidth, panelHeight, 0x333333);
        panelBg.setStrokeStyle(Math.round(3 * scaleFactor), 0x555555); // Increased stroke width

        // Panel title - scale font size larger
        const titleFontSize = Math.round(48 * scaleFactor); // Increased from 32
        const titleY = Math.round(-260 * scaleFactor); // Adjusted position for larger panel
        const title = this.add.text(0, titleY, 'Settings', {
            fontSize: `${titleFontSize}px`,
            color: 'white',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Close button (X) - scale position, size and padding larger
        const closeButtonFontSize = Math.round(56 * scaleFactor); // Increased from 36
        const closeButtonX = Math.round(260 * scaleFactor); // Adjusted for larger panel
        const closeButtonPaddingH = Math.round(16 * scaleFactor); // Increased from 10
        const closeButtonPaddingV = Math.round(12 * scaleFactor); // Increased from 5
        const closeButton = this.add.text(closeButtonX, titleY, '×', {
            fontSize: `${closeButtonFontSize}px`,
            color: 'white'
        })
            .setOrigin(0.5)
            .setPadding(closeButtonPaddingH, closeButtonPaddingV, closeButtonPaddingH, closeButtonPaddingV)
            .setStyle({ backgroundColor: '#666' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.hideSettingsPanel())
            .on('pointerover', () => closeButton.setStyle({ fill: '#f39c12', backgroundColor: '#888' }))
            .on('pointerout', () => closeButton.setStyle({ fill: '#FFF', backgroundColor: '#666' }));

        // Bubble Count Selection - scale font and position larger
        const labelFontSize = Math.round(32 * scaleFactor); // Increased from 20
        const labelY = Math.round(-180 * scaleFactor); // Adjusted for larger panel
        const bubbleCountLabel = this.add.text(0, labelY, 'Bubble Count:', {
            fontSize: `${labelFontSize}px`,
            color: 'white',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Create bubble count control with textbox and +/-5 buttons
        const controlY = Math.round(-120 * scaleFactor);
        const buttonFontSize = Math.round(32 * scaleFactor);
        const textboxFontSize = Math.round(28 * scaleFactor);
        const buttonPadding = Math.round(16 * scaleFactor);
        const buttonPaddingV = Math.round(12 * scaleFactor);

        // -5 button
        const minusButton = this.add.text(Math.round(-120 * scaleFactor), controlY, '-5', {
            fontSize: `${buttonFontSize}px`,
            color: 'white'
        })
            .setOrigin(0.5)
            .setPadding(buttonPadding, buttonPaddingV, buttonPadding, buttonPaddingV)
            .setStyle({ backgroundColor: '#555' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
                event.stopPropagation();
                if (this.TOTAL_BUBBLES === -1) {
                    // Exit infinite mode and set to 45 (50 - 5)
                    const newCount = 45;
                    this.setBubbleCount(newCount);
                    this.updateInfiniteButtonAndCountText(infiniteButton, bubbleCountText);
                } else {
                    const newCount = Math.max(5, this.TOTAL_BUBBLES - 5);
                    this.setBubbleCount(newCount);
                    bubbleCountText.setText(newCount.toString());
                }
            })
            .on('pointerover', () => minusButton.setStyle({ fill: '#f39c12', backgroundColor: '#777' }))
            .on('pointerout', () => minusButton.setStyle({ fill: '#FFF', backgroundColor: '#555' }));

        // Current count textbox
        const currentCountText = this.TOTAL_BUBBLES === -1 ? '∞' : this.TOTAL_BUBBLES.toString();
        const bubbleCountText = this.add.text(0, controlY, currentCountText, {
            fontSize: `${textboxFontSize}px`,
            color: 'white'
        })
            .setOrigin(0.5)
            .setPadding(Math.round(20 * scaleFactor), Math.round(10 * scaleFactor), Math.round(20 * scaleFactor), Math.round(10 * scaleFactor))
            .setStyle({ backgroundColor: '#222', borderColor: '#666', borderWidth: 2 });

        // +5 button
        const plusButton = this.add.text(Math.round(120 * scaleFactor), controlY, '+5', {
            fontSize: `${buttonFontSize}px`,
            color: 'white'
        })
            .setOrigin(0.5)
            .setPadding(buttonPadding, buttonPaddingV, buttonPadding, buttonPaddingV)
            .setStyle({ backgroundColor: '#555' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
                event.stopPropagation();
                if (this.TOTAL_BUBBLES === -1) {
                    // Exit infinite mode and set to 55 (50 + 5)
                    const newCount = 55;
                    this.setBubbleCount(newCount);
                    this.updateInfiniteButtonAndCountText(infiniteButton, bubbleCountText);
                } else {
                    const newCount = this.TOTAL_BUBBLES + 5;
                    this.setBubbleCount(newCount);
                    bubbleCountText.setText(newCount.toString());
                }
            })
            .on('pointerover', () => plusButton.setStyle({ fill: '#f39c12', backgroundColor: '#777' }))
            .on('pointerout', () => plusButton.setStyle({ fill: '#FFF', backgroundColor: '#555' }));

        // Infinite mode button
        const infiniteY = Math.round(-60 * scaleFactor);
        const infiniteButton = this.add.text(0, infiniteY, this.TOTAL_BUBBLES === -1 ? 'Exit Infinite' : 'Infinite Mode', {
            fontSize: `${buttonFontSize}px`,
            color: 'white'
        })
            .setOrigin(0.5)
            .setPadding(Math.round(24 * scaleFactor), buttonPaddingV, Math.round(24 * scaleFactor), buttonPaddingV)
            .setStyle({ backgroundColor: this.TOTAL_BUBBLES === -1 ? '#cc6600' : '#006600' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
                event.stopPropagation();
                if (this.TOTAL_BUBBLES === -1) {
                    // Exit infinite mode - set to 50
                    this.setBubbleCount(50);
                } else {
                    // Enter infinite mode
                    this.setBubbleCount(-1);
                }
                this.updateInfiniteButtonAndCountText(infiniteButton, bubbleCountText);
            })
            .on('pointerover', () => infiniteButton.setStyle({ fill: '#f39c12' }))
            .on('pointerout', () => infiniteButton.setStyle({ fill: '#FFF' }));

        // Drag Mode Toggle - scale positions, fonts, and padding larger
        const dragModeY = Math.round(100 * scaleFactor); // Moved down for larger spacing
        const dragLabel = this.add.text(Math.round(-200 * scaleFactor), dragModeY, 'Drag Mode:', { // Moved further left
            fontSize: `${labelFontSize}px`,
            color: 'white'
        }).setOrigin(0, 0.5);

        const toggleButtonFontSize = Math.round(32 * scaleFactor); // Increased from 20
        const toggleButtonPadding = Math.round(32 * scaleFactor); // Increased from 20
        const toggleButtonPaddingV = Math.round(16 * scaleFactor); // Increased from 8
        const dragToggleButton = this.add.text(Math.round(80 * scaleFactor), dragModeY, this.dragToKillEnabled ? 'ON' : 'OFF', { // Moved right
            fontSize: `${toggleButtonFontSize}px`,
            color: 'white'
        })
            .setOrigin(0.5)
            .setPadding(toggleButtonPadding, toggleButtonPaddingV, toggleButtonPadding, toggleButtonPaddingV)
            .setStyle({ backgroundColor: this.dragToKillEnabled ? '#006600' : '#666' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
                event.stopPropagation();
                this.dragToKillEnabled = !this.dragToKillEnabled;
                dragToggleButton.setText(this.dragToKillEnabled ? 'ON' : 'OFF');
                dragToggleButton.setStyle({ backgroundColor: this.dragToKillEnabled ? '#006600' : '#666' });

                // Save the new setting
                this.saveSettings();

                // Update all existing bubbles to use the new interaction mode
                this.time.delayedCall(10, () => {
                    this.bubbles.forEach(bubble => {
                        this.resetBubbleInteractivity(bubble);
                    });
                });
            })
            .on('pointerover', () => dragToggleButton.setStyle({ fill: '#f39c12' }))
            .on('pointerout', () => dragToggleButton.setStyle({ fill: '#FFF' }));

        // Description text - scale font and position larger
        const descriptionFontSize = Math.round(22 * scaleFactor); // Increased from 14
        const descriptionY = Math.round(160 * scaleFactor); // Moved down for larger spacing
        const dragDescription = this.add.text(0, descriptionY, 'When enabled, drag to pop bubbles\ninstead of clicking', {
            fontSize: `${descriptionFontSize}px`,
            color: '#ccc',
            align: 'center'
        }).setOrigin(0.5);

        // Add all elements to the container
        this.settingsPanel.add([panelBg, title, closeButton, bubbleCountLabel, minusButton, bubbleCountText, plusButton, infiniteButton, dragLabel, dragToggleButton, dragDescription]);

        // Animate panel in
        this.settingsPanel.setAlpha(0);
        this.settingsPanel.setScale(0.8);

        this.tweens.add({
            targets: this.settingsPanel,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 200,
            ease: 'Back.easeOut'
        });

        this.settingsPanelVisible = true;

        // Close panel when clicking on background
        this.settingsBackground.on('pointerdown', () => this.hideSettingsPanel());
    }

    private hideSettingsPanel() {
        if (!this.settingsPanelVisible) return;

        this.tweens.add({
            targets: this.settingsPanel,
            alpha: 0,
            scaleX: 0.8,
            scaleY: 0.8,
            duration: 150,
            ease: 'Back.easeIn',
            onComplete: () => {
                this.settingsPanel?.destroy();
                this.settingsBackground?.destroy();
                this.settingsPanelVisible = false;
            }
        });
    }

    /**
     * Calculate the top margin space needed for buttons and UI elements
     */
    private getTopMargin(): number {
        const scaleFactor = this.getUIScaleFactor();
        const safeTop = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0) * this.getRenderDpr();

        // Base margin on button size plus minimal padding and iOS safe area
        const buttonHeight = Math.round(60 * scaleFactor) + Math.round(12 * scaleFactor * 2);

        return Math.max(60 * this.getRenderDpr(), buttonHeight - 10 * this.getRenderDpr()) + safeTop;
    }

    /**
     * Helper function to update the infinite button text/style and bubble count text
     * based on the current TOTAL_BUBBLES value
     */
    private updateInfiniteButtonAndCountText(infiniteButton: Text, bubbleCountText: Text) {
        if (this.TOTAL_BUBBLES === -1) {
            infiniteButton.setText('Exit Infinite');
            infiniteButton.setStyle({ backgroundColor: '#cc6600' });
            bubbleCountText.setText('∞');
        } else {
            infiniteButton.setText('Infinite Mode');
            infiniteButton.setStyle({ backgroundColor: '#006600' });
            bubbleCountText.setText(this.TOTAL_BUBBLES.toString());
        }
    }

}
