import Phaser from 'phaser';
import { SceneName } from '../constants';
import {
    clearVictory,
    selectedLevelId,
    setShapeAllDone,
    shapeReadyOpen,
    stopShapeLevelTimer,
} from '../gameBridge';
import { getShapeLevel, type HardcodedShapePair } from '../shapeLevels';
import { playSound, preloadSound } from '../util';
type GameObject = Phaser.GameObjects.GameObject;
type Sprite = Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
type Pointer = Phaser.Input.Pointer;
type Text = Phaser.GameObjects.Text;
type BaseSound = Phaser.Sound.BaseSound;

export default class ShapeRepairScene extends Phaser.Scene {
    constructor() {
        super(SceneName.ShapeRepairScene);
    }

    private quadrantColumnCount = 3;
    private quadrantRowCount = 3;
    private snapFactor = 0.14;
    private resetPositionSpeed = 4500;

    preload() {
        preloadSound(this, 'whoosh');
        preloadSound(this, 'victory');
    }

    create() {
        console.log('create shape scene');
        clearVictory();
        this.reset();

        const level = getShapeLevel(selectedLevelId());
        const isPortrait = this.scale.gameSize.height > this.scale.gameSize.width;
        const small = Math.min(level.cols, level.rows);
        const large = Math.max(level.cols, level.rows);
        this.quadrantColumnCount = isPortrait ? small : large;
        this.quadrantRowCount = isPortrait ? large : small;
        this.snapFactor = level.snapFactor;

        this.calculateQuadrants(this.quadrantColumnCount, this.quadrantRowCount);
        this.drawQuadrants();

        // Create the exact hardcoded shape pairs for this level
        for (const spec of level.pairs) {
            const q1 = this.quadrants[spec.q1 % this.quadrants.length];
            const q2 = this.quadrants[spec.q2 % this.quadrants.length];
            if (q1 && q2 && q1 !== q2) {
                this.createHardcodedShapePair(spec, q1, q2);
                this.pairsRemaining++;
            }
        }
        console.log('Total pairs created:', this.pairsRemaining);

        let isPairHighlighted = false;

        this.input.on('drag', (pointer: Pointer, gameObject: Sprite, dragX: number, dragY: number) => {
            if (shapeReadyOpen()) return;
            gameObject.x = dragX;
            gameObject.y = dragY;

            for (const entry of this.highlightOverlays) {
                if (entry.target === gameObject && entry.glow.active) {
                    entry.glow.setPosition(dragX, dragY);
                }
            }

            const partner = this.shapePairMap.get(gameObject);
            const inZone = Boolean(partner && this.shapesAlignedForHighlight(gameObject, partner));
            if (partner && inZone !== isPairHighlighted) {
                isPairHighlighted = inZone;
                this.setPairHighlight(gameObject, partner, inZone);
            }
        });

        const dragstartPositions = new Map<GameObject, { x: number; y: number; }>();
        this.input.on('dragstart', (pointer: Pointer, sprite: Sprite, dragX: number, dragY: number) => {
            if (shapeReadyOpen()) return;
            //draw this sprite on top of everything
            sprite.depth = 1;
            isPairHighlighted = false;
            dragstartPositions.set(sprite, { x: sprite.x, y: sprite.y });
        });

        this.input.on('dragend', (pointer: Pointer, sprite: Sprite, dragX: number, dragY: number) => {
            //reset zindex of the sprite now that it's not being dragged
            sprite.depth = 0;

            const partner = this.shapePairMap.get(sprite);
            const matched = Boolean(partner && this.shapesCollide(sprite, partner));

            if (partner && isPairHighlighted && !matched) {
                isPairHighlighted = false;
                this.setPairHighlight(sprite, partner, false);
            }

            //is this shape overlapping its corresponding pair's actual shape?
            if (matched) {
                isPairHighlighted = false;
                console.log('Collision detected! Finalizing pair');
                this.finalizePair(sprite);

                //the shape is NOT above its corresponding pair. reset its position
            } else {
                console.log('No collision detected. Resetting position');
                const initialPosition = dragstartPositions.get(sprite);
                if (initialPosition) {
                    this.movements.push({
                        sprite: sprite,
                        destination: initialPosition
                    });
                    this.physics.moveTo(sprite, initialPosition.x, initialPosition.y, this.resetPositionSpeed);
                }
            }
            dragstartPositions.delete(sprite);
        });
    }

    private distinctColors = [0xe6194B, 0x3cb44b, 0xffe119, 0x4363d8, 0xf58231, 0x911eb4, 0x42d4f4, 0xf032e6, 0xbfef45, 0xfabed4, 0x469990, 0xdcbeff, 0x9A6324, 0xfffac8, 0x800000, 0xaaffc3, 0x808000, 0xffd8b1, 0x000075, 0xa9a9a9, 0xffffff, 0x000000];

    private quadrants: Quadrant[] = [];

    /**
     * The number of pairs remaining. When this hits 0, this round is over!
     */
    private pairsRemaining = 0;

    /**
     * Links one sprite to its pair. Use for detecting if the sprites are touching when dragend occurs
     */
    private shapePairMap = new Map<Sprite, Sprite>();

    private assembledSprites: Sprite[] = [];


    private addPlayAgainButton() {
        var playAgain = this.add.text(this.cameras.main.centerX, this.cameras.main.centerY, 'Play Again', { fontSize: '48px', color: 'white' })
            .setOrigin(.5)
            .setPadding(50)
            .setResolution(Math.min(window.devicePixelRatio || 1, 2))
            .setStyle({ backgroundColor: 'green' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => {
                this.scene.restart();
            })
            .setDepth(10)
            .on('pointerover', () => playAgain.setStyle({ fill: '#f39c12' }))
            .on('pointerout', () => playAgain.setStyle({ fill: '#FFF' }));
    }

    private finishRound() {
        try {
            playSound(this, 'victory');
        } catch (e) {
            console.warn('Victory sound failed:', e);
        }
        // Keep assembled shapes on screen so kids can optionally place/move stickers before clicking Done!
        setShapeAllDone(true);
    }


    public reset() {
        console.log('Resetting game state');
        this.quadrants = [];
        this.pairsRemaining = 0;

        // Clear shape pairs
        for (const [obj] of this.shapePairMap) {
            if (obj && obj.active) {
                obj.destroy();
            }
        }
        this.shapePairMap.clear();

        // Clear input listeners
        this.input.removeAllListeners();

        // Clear movements array
        this.movements = [];
        this.assembledSprites = [];
        setShapeAllDone(false);
        this.clearHighlightOverlays();

        // Destroy all children except physics world, but preserve sounds
        const children = [...this.children.list];
        for (const child of children) {
            if (child && (child as any).destroy) {
                (child as any).destroy();
            }
        }
    }

    private finalizePair(sprite: Sprite) {
        const partner = this.shapePairMap.get(sprite)!;
        sprite.disableInteractive();
        partner?.disableInteractive();
        sprite.x = partner.x;
        sprite.y = partner.y;

        //grey out the finished shapes
        // sprite.alpha = .1;
        // partner.alpha = .1;
        this.pairsRemaining--;
        if (this.pairsRemaining <= 0) {
            stopShapeLevelTimer();
        }
        console.log('Pair completed! Remaining pairs:', this.pairsRemaining);

        playSound(this, 'whoosh');
        this.setPairHighlight(sprite, partner, true);
        const glowSprites = this.highlightOverlays.map((entry) => entry.glow).filter((g) => g.active);
        this.highlightOverlays = [];

        // Expanding shockwave ring + punchy scale pop + brisk fadeout
        const baseRadius = Math.min(partner.displayWidth, partner.displayHeight) * 0.45;
        const shockwave = this.add.circle(partner.x, partner.y, baseRadius)
            .setStrokeStyle(6, 0xffffff, 0.95)
            .setFillStyle(0xffffff, 0.15)
            .setScale(0.65)
            .setDepth(5);

        this.tweens.add({
            targets: shockwave,
            scaleX: 2.3,
            scaleY: 2.3,
            alpha: 0,
            duration: 340,
            ease: 'Cubic.easeOut',
            onComplete: () => shockwave.destroy()
        });

        this.tweens.add({
            targets: [sprite, partner, ...glowSprites],
            duration: 130,
            scaleX: 1.22,
            scaleY: 1.22,
            ease: 'Back.easeOut',
            onComplete: () => {
                // Keep the assembled whole shape visible so kids can admire & optionally add stickers!
                this.tweens.add({
                    targets: glowSprites,
                    alpha: 0,
                    duration: 240,
                    ease: 'Sine.easeOut',
                    onComplete: () => {
                        for (const glow of glowSprites) {
                            glow.destroy();
                        }
                    }
                });
                this.tweens.add({
                    targets: [sprite, partner],
                    duration: 200,
                    scaleX: 1,
                    scaleY: 1,
                    ease: 'Sine.easeOut',
                    onComplete: () => {
                        sprite.setDepth(-1);
                        partner.setDepth(-1);
                        this.assembledSprites.push(sprite, partner);

                        const level = getShapeLevel(selectedLevelId());
                        const shapeRadius = Math.max(28, Math.min(partner.displayWidth, partner.displayHeight) * 0.48);
                        this.decorateAssembledShape(partner.x, partner.y, shapeRadius, level.worldId);

                        if (this.pairsRemaining <= 0) {
                            this.finishRound();
                        }
                    }
                });
            }
        });
    }

    private decorateAssembledShape(x: number, y: number, radius: number, worldId: number) {
        if (worldId === 1) {
            // Sunny Meadow: warm golden sun halo + gently rotating sun rays shining on the shape
            const halo = this.add.circle(x, y, radius * 1.18, 0xfef08a, 0.24).setDepth(-1.2);
            const rays = this.add.graphics({ x, y }).setDepth(-1.1);
            rays.lineStyle(4, 0xfde047, 0.65);
            for (let i = 0; i < 10; i++) {
                const a = (i / 10) * Math.PI * 2;
                rays.lineBetween(
                    Math.cos(a) * radius * 0.9,
                    Math.sin(a) * radius * 0.9,
                    Math.cos(a) * radius * 1.38,
                    Math.sin(a) * radius * 1.38
                );
            }
            this.tweens.add({
                targets: rays,
                angle: 360,
                duration: 14000,
                repeat: -1,
                ease: 'Linear',
            });
            this.tweens.add({
                targets: halo,
                alpha: 0.4,
                scaleX: 1.08,
                scaleY: 1.08,
                duration: 1400,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
            return;
        }

        if (worldId === 2) {
            // Sky High: rocket booster blasting off the shape with flickering flame exhaust
            const flame = this.add.triangle(
                x,
                y + radius * 1.02,
                -radius * 0.22,
                -radius * 0.1,
                radius * 0.22,
                -radius * 0.1,
                0,
                radius * 0.58,
                0xf97316,
                0.92
            ).setDepth(-0.8);
            const innerFlame = this.add.triangle(
                x,
                y + radius * 0.98,
                -radius * 0.12,
                -radius * 0.08,
                radius * 0.12,
                -radius * 0.08,
                0,
                radius * 0.36,
                0xfef08a,
                0.95
            ).setDepth(-0.7);
            const rocket = this.add.text(x, y - radius * 0.85, '🚀', {
                fontSize: `${Math.max(24, Math.round(radius * 0.62))}px`,
            })
                .setOrigin(0.5)
                .setAngle(-45)
                .setDepth(-0.6);

            this.tweens.add({
                targets: [flame, innerFlame],
                scaleY: { from: 0.85, to: 1.28 },
                scaleX: { from: 0.9, to: 1.1 },
                alpha: { from: 0.78, to: 1 },
                duration: 160,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
            this.tweens.add({
                targets: rocket,
                y: y - radius * 0.98,
                duration: 700,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
            return;
        }

        if (worldId === 3) {
            // Volcano Peak: flickering fire burning off the top of the shape + rising ember sparks
            const offsets = [-radius * 0.45, 0, radius * 0.45];
            offsets.forEach((ox, idx) => {
                const flame = this.add.text(
                    x + ox,
                    y - radius * (idx === 1 ? 0.88 : 0.74),
                    '🔥',
                    { fontSize: `${Math.max(24, Math.round(radius * (idx === 1 ? 0.66 : 0.5)))}px` }
                )
                    .setOrigin(0.5, 0.75)
                    .setDepth(-0.6);
                this.tweens.add({
                    targets: flame,
                    scaleY: { from: 0.88, to: 1.22 },
                    scaleX: { from: 0.94, to: 1.08 },
                    angle: { from: -6, to: 6 },
                    duration: 210 + idx * 55,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut',
                });
            });
            // Rising embers
            for (let i = 0; i < 4; i++) {
                const ex = x + (i - 1.5) * radius * 0.42;
                const ember = this.add.circle(ex, y - radius * 0.5, 4, i % 2 === 0 ? 0xfacc15 : 0xf97316, 0.9)
                    .setDepth(-0.5);
                this.tweens.add({
                    targets: ember,
                    y: y - radius * 1.55,
                    alpha: 0,
                    scale: 0.3,
                    duration: 900 + i * 220,
                    delay: i * 180,
                    repeat: -1,
                    ease: 'Sine.easeOut',
                });
            }
            return;
        }

        // World 4 (Neon Galaxy): electric glowing ring + pulsing sparks
        const ring = this.add.circle(x, y, radius * 1.06)
            .setStrokeStyle(4, 0x38bdf8, 0.85)
            .setFillStyle(0x22d3ee, 0.12)
            .setDepth(-1.1);
        const bolt = this.add.text(x + radius * 0.72, y - radius * 0.72, '⚡', {
            fontSize: `${Math.max(20, Math.round(radius * 0.46))}px`,
        })
            .setOrigin(0.5)
            .setDepth(-0.6);
        this.tweens.add({
            targets: ring,
            scaleX: 1.1,
            scaleY: 1.1,
            alpha: 0.45,
            duration: 750,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
        this.tweens.add({
            targets: bolt,
            angle: { from: -12, to: 12 },
            scale: { from: 0.9, to: 1.18 },
            duration: 380,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    }

    private movements: Array<{ sprite: Sprite; destination: Point; }> = [];

    public update(time: number, delta: number): void {
        this.processMovements();
    }

    private processMovements() {
        for (let i = this.movements.length - 1; i >= 0; i--) {
            const movement = this.movements[i];
            //  4 is our distance tolerance, i.e. how close the source can get to the target
            //  before it is considered as being there. The faster it moves, the more tolerance is required.
            // const tolerance = 4;

            const tolerance = this.resetPositionSpeed * 1.5 / this.game.loop.targetFps;

            const distance = Phaser.Math.Distance.BetweenPoints(movement.sprite, movement.destination);

            if (movement.sprite.body.speed > 0) {
                if (distance < tolerance) {
                    movement.sprite.body.reset(movement.destination.x, movement.destination.y);
                    this.movements.splice(i, 1);
                }
            }
        }
    }

    /**
     * Calculate the quadrants avaiable for this game
     */
    private calculateQuadrants(columnCount: number, rowCount: number) {
        const safeTop = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
        const topMargin = 72 + safeTop;
        const gameWidth = this.scale.gameSize.width;
        const gameHeight = this.scale.gameSize.height;
        const availableHeight = Math.max(200, gameHeight - topMargin);
        const quadrantWidth = gameWidth / columnCount;
        const quadrantHeight = availableHeight / rowCount;

        for (let row = 0; row < rowCount; row++) {
            const y = topMargin + row * quadrantHeight;
            for (let col = 0; col < columnCount; col++) {
                const x = col * quadrantWidth;
                this.quadrants.push({
                    x,
                    y,
                    centerX: x + quadrantWidth / 2,
                    centerY: y + quadrantHeight / 2,
                    width: quadrantWidth,
                    height: quadrantHeight
                });
            }
        }
    }

    /**
     * Draw the quadrants on the screen
     */
    private drawQuadrants() {
        const graphics = this.add.graphics();
        for (const quadrant of this.quadrants) {
            graphics.strokeRect(quadrant.x, quadrant.y, quadrant.width, quadrant.height);
        }
    }

    private makeDraggable(sprite: Phaser.GameObjects.Sprite, bounds?: { minX: number; minY: number; maxX: number; maxY: number }) {
        const w = sprite.width;
        const h = sprite.height;
        const minX = bounds ? bounds.minX : 0;
        const minY = bounds ? bounds.minY : 0;
        const maxX = bounds ? bounds.maxX : w;
        const maxY = bounds ? bounds.maxY : h;

        // Give smaller pieces a slightly larger finger margin (~14-26px)
        const pieceSpan = Math.min(maxX - minX, maxY - minY);
        const pad = Math.max(14, Math.min(28, Math.round(32 - pieceSpan * 0.14)));
        const hitRect = new Phaser.Geom.Rectangle(
            minX - pad,
            minY - pad,
            (maxX - minX) + pad * 2,
            (maxY - minY) + pad * 2
        );

        sprite.setInteractive(hitRect, Phaser.Geom.Rectangle.Contains);
        this.input.setDraggable(sprite);
    }

    private computePolygonBounds(points: Point[]) {
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const p of points) {
            if (p.x < minX) minX = p.x;
            if (p.y < minY) minY = p.y;
            if (p.x > maxX) maxX = p.x;
            if (p.y > maxY) maxY = p.y;
        }
        return { minX, minY, maxX, maxY };
    }

    private computeCircleWedgeBounds(radius: number, startDegree: number, endDegree: number) {
        const drawRadius = Math.max(4, radius - 2);
        const pts: Point[] = [
            { x: radius, y: radius },
            {
                x: radius + drawRadius * Math.cos(Phaser.Math.DegToRad(startDegree)),
                y: radius + drawRadius * Math.sin(Phaser.Math.DegToRad(startDegree)),
            },
            {
                x: radius + drawRadius * Math.cos(Phaser.Math.DegToRad(endDegree)),
                y: radius + drawRadius * Math.sin(Phaser.Math.DegToRad(endDegree)),
            },
        ];

        const normStart = ((startDegree % 360) + 360) % 360;
        const span = Math.min(360, Math.max(0, endDegree - startDegree));
        for (const cardinal of [0, 90, 180, 270]) {
            const offset = ((cardinal - normStart) % 360 + 360) % 360;
            if (offset <= span) {
                const rad = Phaser.Math.DegToRad(cardinal);
                pts.push({
                    x: radius + drawRadius * Math.cos(rad),
                    y: radius + drawRadius * Math.sin(rad),
                });
            }
        }

        return this.computePolygonBounds(pts);
    }

    private createHardcodedShapePair(spec: HardcodedShapePair, quadrant1: Quadrant, quadrant2: Quadrant) {
        const radius = Math.min(quadrant1.width, quadrant1.height) / 2.2;
        const { pattern, color } = spec;

        let pieceA: Sprite;
        let pieceB: Sprite;

        if (pattern === 'circle') {
            const startOffset = spec.startOffset ?? 0;
            const cutDegree = spec.cutDegree ?? 90;
            pieceA = this.createCirclePart(color, radius, startOffset, startOffset + cutDegree);
            pieceB = this.createCirclePart(color, radius, startOffset + cutDegree, startOffset + 360);
        } else if (pattern === 'diamond') {
            const r = radius;
            pieceA = this.createPolygonPart(color, r, [
                { x: r, y: 2 },
                { x: 2 * r - 2, y: r },
                { x: 2, y: r },
            ]);
            pieceB = this.createPolygonPart(color, r, [
                { x: 2, y: r },
                { x: 2 * r - 2, y: r },
                { x: r, y: 2 * r - 2 },
            ]);
        } else if (pattern === 'square') {
            const r = radius;
            const pad = r * 0.15;
            pieceA = this.createPolygonPart(color, r, [
                { x: pad, y: pad },
                { x: 2 * r - pad, y: pad },
                { x: 2 * r - pad, y: 2 * r - pad },
            ]);
            pieceB = this.createPolygonPart(color, r, [
                { x: pad, y: pad },
                { x: 2 * r - pad, y: 2 * r - pad },
                { x: pad, y: 2 * r - pad },
            ]);
        } else if (pattern === 'pentagon') {
            const r = radius;
            const pr = r - 3;
            const pts = Array.from({ length: 5 }, (_, i) => {
                const ang = Phaser.Math.DegToRad(-90 + i * 72);
                return { x: r + pr * Math.cos(ang), y: r + pr * Math.sin(ang) };
            });
            // Split from top vertex (0) to bottom-right (2) / bottom-left (3)
            pieceA = this.createPolygonPart(color, r, [pts[0], pts[1], pts[2], { x: r, y: r }]);
            pieceB = this.createPolygonPart(color, r, [pts[0], { x: r, y: r }, pts[2], pts[3], pts[4]]);
        } else if (pattern === 'hexagon') {
            const r = radius;
            const hr = r - 3;
            const pts = Array.from({ length: 6 }, (_, i) => {
                const ang = Phaser.Math.DegToRad(i * 60);
                return { x: r + hr * Math.cos(ang), y: r + hr * Math.sin(ang) };
            });
            pieceA = this.createPolygonPart(color, r, [pts[0], pts[1], pts[2], pts[3]]);
            pieceB = this.createPolygonPart(color, r, [pts[3], pts[4], pts[5], pts[0]]);
        } else if (pattern === 'octagon') {
            const r = radius;
            const or = r - 3;
            const pts = Array.from({ length: 8 }, (_, i) => {
                const ang = Phaser.Math.DegToRad(i * 45);
                return { x: r + or * Math.cos(ang), y: r + or * Math.sin(ang) };
            });
            pieceA = this.createPolygonPart(color, r, [pts[0], pts[1], pts[2], pts[3], pts[4]]);
            pieceB = this.createPolygonPart(color, r, [pts[4], pts[5], pts[6], pts[7], pts[0]]);
        } else {
            // 5-point star split vertically down the center
            const r = radius;
            const outer = r - 3;
            const inner = outer * 0.45;
            const starPts: Point[] = [];
            for (let i = 0; i < 10; i++) {
                const rad = i % 2 === 0 ? outer : inner;
                const ang = Phaser.Math.DegToRad(-90 + i * 36);
                starPts.push({ x: r + rad * Math.cos(ang), y: r + rad * Math.sin(ang) });
            }
            // Right half (top vertex 0 -> 1..5) and Left half (5 -> 6..9 -> 0)
            pieceA = this.createPolygonPart(color, r, [
                starPts[0], starPts[1], starPts[2], starPts[3], starPts[4], starPts[5],
            ]);
            pieceB = this.createPolygonPart(color, r, [
                starPts[5], starPts[6], starPts[7], starPts[8], starPts[9], starPts[0],
            ]);
        }

        pieceA.x = quadrant1.centerX;
        pieceA.y = quadrant1.centerY;

        pieceB.x = quadrant2.centerX;
        pieceB.y = quadrant2.centerY;

        const angleDeg = spec.rotationDeg;
        pieceA.setAngle(angleDeg);
        pieceB.setAngle(angleDeg);

        //link the objects to each other for user in collision detection later
        this.shapePairMap.set(pieceA, pieceB);
        this.shapePairMap.set(pieceB, pieceA);
    }

    private createPolygonPart(color: number, radius: number, points: Point[]) {
        const graphics = this.add.graphics();
        graphics.fillStyle(color, 1);
        graphics.lineStyle(3, 0x000000, 1);
        graphics.beginPath();
        graphics.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
            graphics.lineTo(points[i].x, points[i].y);
        }
        graphics.closePath();
        graphics.fillPath();
        graphics.strokePath();

        const textureName = 'texture' + this.textureIndex++;
        graphics.generateTexture(textureName, radius * 2, radius * 2);
        graphics.destroy();

        const sprite = this.physics.add.sprite(radius, radius, textureName);
        this.makeDraggable(sprite, this.computePolygonBounds(points));
        return sprite;
    }


    /**
     * Create a partial circle sprite
     */
    private createCirclePart(color: number, radius: number, startDegree: number, endDegree: number) {
        const drawRadius = Math.max(4, radius - 2);
        var graphics = this.add.graphics();
        graphics.fillStyle(color, 1);
        //draw the circle inset by 2px so the 3px stroke is never clipped by texture bounds
        graphics.lineStyle(3, 0x000000, 1);
        graphics.beginPath();
        graphics.arc(radius, radius, drawRadius, Phaser.Math.DegToRad(endDegree), Phaser.Math.DegToRad(startDegree), true);
        graphics.lineTo(radius, radius);
        graphics.fillPath();
        graphics.strokePath();

        //draw the border
        graphics.arc(radius, radius, drawRadius, Phaser.Math.DegToRad(endDegree), Phaser.Math.DegToRad(startDegree), true);
        graphics.strokePath();

        const textureName = 'texture' + this.textureIndex++;
        //turn the circle into a texture
        graphics.generateTexture(textureName, radius * 2, radius * 2);
        //destroy the graphic now that we have a texture
        graphics.destroy();

        const sprite = this.physics.add.sprite(radius, radius, textureName);
        this.makeDraggable(sprite, this.computeCircleWedgeBounds(radius, startDegree, endDegree));
        return sprite;
    }
    private highlightOverlays: Array<{ target: Sprite; glow: Phaser.GameObjects.Sprite }> = [];

    private clearHighlightOverlays() {
        for (const entry of this.highlightOverlays) {
            if (entry.glow.active) {
                entry.glow.destroy();
            }
        }
        this.highlightOverlays = [];
    }

    private setPairHighlight(a: Sprite, b: Sprite, active: boolean) {
        this.clearHighlightOverlays();
        for (const s of [a, b]) {
            if (!s.active) continue;
            s.setScale(active ? 1.06 : 1);
            if (active) {
                // Lightweight tinted silhouette sprite avoids expensive per-frame WebGL postFX blur passes
                const glow = this.add.sprite(s.x, s.y, s.texture.key)
                    .setOrigin(s.originX, s.originY)
                    .setAngle(s.angle)
                    .setScale(1.13)
                    .setTintFill(0xffffff)
                    .setAlpha(0.78)
                    .setDepth(s.depth - 0.1);
                this.highlightOverlays.push({ target: s, glow });
            }
        }
    }

    /**
     * Check whether the dragged wedge is placed close to its matching spot
     * (where both wedges share the same circle center to complete the shape).
     */
    private shapesCollide(a: Sprite, b: Sprite): boolean {
        const centerDist = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
        const snapRadius = Math.max(18, Math.min(a.displayWidth, a.displayHeight) * this.snapFactor);
        return centerDist <= snapRadius;
    }

    /**
     * Tighter threshold for the visual glow so kids can't fish for the answer from far away.
     */
    private shapesAlignedForHighlight(a: Sprite, b: Sprite): boolean {
        const centerDist = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
        const highlightRadius = Math.max(12, Math.min(a.displayWidth, a.displayHeight) * this.snapFactor * 0.55);
        return centerDist <= highlightRadius;
    }

    private textureIndex = 0;
}

interface Quadrant {
    x: number;
    y: number;
    centerX: number;
    centerY: number;
    width: number;
    height: number;
}

interface Point {
    x: number;
    y: number;
}
