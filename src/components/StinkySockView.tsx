import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import { sfx } from '../sfx';
import {
  backToSockLevels,
  completeSockLevel,
  devMode,
  openSockWorld,
  selectedSockLevelId,
  selectedSockWorldId,
  sockLevelResult,
  sockPlayKey,
  sockProgress,
  sockScreen,
  startSockLevel,
} from '../gameBridge';
import {
  getSockLevel,
  getSockWorldLevels,
  getSockWorldStars,
  getTotalSockStars,
  SOCK_ITEMS,
  SOCK_WORLDS,
} from '../sockLevels';
import { LevelCompleteModal } from './LevelCompleteModal';
import { SockItemArt, StinkyClothingArt, WashingMachineArt } from './SockArt';

const WORLD_STINK_KEY = 'bronleyGames_worldStink_v1';

function loadWorldStink(worldId: number): string[] {
  try {
    const raw = localStorage.getItem(WORLD_STINK_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return Array.isArray(map[worldId]) ? map[worldId] : [];
  } catch {
    return [];
  }
}

function saveWorldStink(worldId: number, items: string[]) {
  try {
    const raw = localStorage.getItem(WORLD_STINK_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[worldId] = items.slice(-16);
    localStorage.setItem(WORLD_STINK_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function shuffleIds(ids: string[]): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function StarIcon(props: { earned: boolean; size?: number }) {
  const s = () => props.size ?? 24;
  return (
    <svg width={s()} height={s()} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.4l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 16.96l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.4z"
        fill={props.earned ? '#FFD43B' : 'rgba(255,255,255,0.28)'}
        stroke={props.earned ? '#D97706' : 'rgba(255,255,255,0.45)'}
        stroke-width="1.6"
        stroke-linejoin="round"
      />
    </svg>
  );
}

interface AttackWasher {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  hitFlash: boolean;
}

interface AmmoPickup {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

interface DroppedTrap {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

const AMMO_EMOJIS = ['🧺', '🧦', '🧼'];

interface HideSpot {
  id: number;
  emoji: string;
  label: string;
  x: number;
  y: number;
  taken?: boolean;
}

const BASE_HIDE_SPOTS: HideSpot[] = [
  { id: 0, emoji: '🌲', label: 'Tree', x: 18, y: 56 },
  { id: 1, emoji: '👕', label: 'Stinky Shirt', x: 50, y: 58 },
  { id: 2, emoji: '🪵', label: 'Fence', x: 82, y: 56 },
  { id: 3, emoji: '👟', label: 'Stinky Shoe', x: 35, y: 68 },
];

export function StinkySockView() {
  const [stuffedCount, setStuffedCount] = createSignal(0);
  const [misses, setMisses] = createSignal(0);
  const [trayItems, setTrayItems] = createSignal<string[]>([]);
  const [sockOpen, setSockOpen] = createSignal(false);
  const [sockState, setSockState] = createSignal<'idle' | 'stink' | 'fresh'>('idle');
  const [feedbackText, setFeedbackText] = createSignal<string | null>(null);
  const [feedbackKind, setFeedbackKind] = createSignal<'good' | 'bad'>('good');
  const [priorStinkItems, setPriorStinkItems] = createSignal<string[]>([]);
  const [roundStinkItems, setRoundStinkItems] = createSignal<string[]>([]);

  // Boss: Attack mode (run around, scoop up ammo, drop traps in the washer's path!)
  const [attackWashers, setAttackWashers] = createSignal<AttackWasher[]>([]);
  const [attackAmmo, setAttackAmmo] = createSignal(1);
  const [ammoPickups, setAmmoPickups] = createSignal<AmmoPickup[]>([]);
  const [droppedTraps, setDroppedTraps] = createSignal<DroppedTrap[]>([]);
  // Boss: Hide mode
  const [hideBeamX, setHideBeamX] = createSignal(50);
  const [hideTimeLeft, setHideTimeLeft] = createSignal(9.0);
  const [isHiddenBehindCover, setIsHiddenBehindCover] = createSignal(false);
  const [beamPhase, setBeamPhase] = createSignal<'off' | 'warn' | 'on'>('off');
  const [hideSpots, setHideSpots] = createSignal<HideSpot[]>(BASE_HIDE_SPOTS.map((s) => ({ ...s })));
  const [suckingSpotId, setSuckingSpotId] = createSignal<number | null>(null);
  const [suckingBeamX, setSuckingBeamX] = createSignal<number | null>(null);
  // Boss: Run mode
  const [chaseTimeLeft, setChaseTimeLeft] = createSignal(6.0);
  const [sockPos, setSockPos] = createSignal({ x: 50, y: 28 });
  const [runWashers, setRunWashers] = createSignal<{ x: number; y: number }[]>([]);
  const [caughtFlash, setCaughtFlash] = createSignal(false);

  const [dragging, setDragging] = createSignal<{
    itemId: string;
    x: number;
    y: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const [flyingItem, setFlyingItem] = createSignal<{
    itemId: string;
    x: number;
    y: number;
    toX: number;
    toY: number;
    kind: 'eat' | 'return';
    active: boolean;
  } | null>(null);

  let sockRef: HTMLDivElement | undefined;
  let arenaRef: HTMLDivElement | undefined;
  let stateTimer: number | undefined;
  let feedbackTimer: number | undefined;
  let winTimer: number | undefined;
  let flyTimer: number | undefined;
  let bossRaf: number | undefined;
  let hideTimer: number | undefined;
  let caughtTimer: number | undefined;
  let pointerTargetPct: { x: number; y: number } | null = null;

  const clearTimers = () => {
    if (stateTimer !== undefined) window.clearTimeout(stateTimer);
    if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
    if (winTimer !== undefined) window.clearTimeout(winTimer);
    if (flyTimer !== undefined) window.clearTimeout(flyTimer);
    if (hideTimer !== undefined) window.clearTimeout(hideTimer);
    if (caughtTimer !== undefined) window.clearTimeout(caughtTimer);
    if (bossRaf !== undefined) cancelAnimationFrame(bossRaf);
    stateTimer = undefined;
    feedbackTimer = undefined;
    winTimer = undefined;
    flyTimer = undefined;
    hideTimer = undefined;
    caughtTimer = undefined;
    bossRaf = undefined;
    pointerTargetPct = null;
  };

  onCleanup(clearTimers);

  const currentLevel = () => getSockLevel(selectedSockLevelId());
  const currentWorld = () =>
    SOCK_WORLDS.find((w) => w.id === selectedSockWorldId()) ?? SOCK_WORLDS[0];

  let nextAmmoUid = 1;
  const spawnAmmoPickup = (avoid?: { x: number; y: number }): AmmoPickup => {
    let px = 16 + Math.random() * 68;
    let py = 24 + Math.random() * 58;
    if (avoid) {
      for (let i = 0; i < 6; i++) {
        if (Math.hypot(px - avoid.x, py - avoid.y) >= 24) break;
        px = 16 + Math.random() * 68;
        py = 24 + Math.random() * 58;
      }
    }
    return {
      id: nextAmmoUid++,
      x: px,
      y: py,
      emoji: AMMO_EMOJIS[Math.floor(Math.random() * AMMO_EMOJIS.length)],
    };
  };

  const startAttackBoss = () => {
    const lvl = currentLevel();
    const count = lvl.washerCount ?? 1;
    const hpEach = lvl.worldId === 1 ? 3 : lvl.worldId === 2 ? 4 : 5;
    const initial: AttackWasher[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: count === 1 ? 50 : count === 2 ? (i === 0 ? 28 : 72) : 22 + i * 28,
      y: 18 + (i % 2) * 8,
      hp: hpEach,
      maxHp: hpEach,
      hitFlash: false,
    }));
    setAttackWashers(initial);
    setAttackAmmo(1);
    setDroppedTraps([]);
    setCaughtFlash(false);
    setSockPos({ x: 50, y: 74 });
    pointerTargetPct = { x: 50, y: 74 };
    setAmmoPickups([
      spawnAmmoPickup({ x: 50, y: 74 }),
      spawnAmmoPickup({ x: 50, y: 20 }),
    ]);

    let last = performance.now();
    const washerSpeed = (11.5 + lvl.worldId * 1.6) * (count > 1 ? 0.85 : 1);
    const tick = (now: number) => {
      if (sockScreen() !== 'play' || !currentLevel().isBoss || currentLevel().bossMode !== 'attack') {
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Move garment smoothly toward pointer target
      const sp = sockPos();
      const target = pointerTargetPct ?? sp;
      const nx = Math.max(10, Math.min(90, sp.x + (target.x - sp.x) * Math.min(1, dt * 16)));
      const ny = Math.max(16, Math.min(86, sp.y + (target.y - sp.y) * Math.min(1, dt * 16)));
      setSockPos({ x: nx, y: ny });

      // Scoop up ammo pickups by running the garment over them
      if (attackAmmo() < 5) {
        const pickups = ammoPickups();
        const hitPickup = pickups.find((p) => Math.hypot(p.x - nx, p.y - ny) < 13);
        if (hitPickup) {
          sfx.pop();
          setAttackAmmo((a) => Math.min(5, a + 1));
          setAmmoPickups((prev) =>
            prev.map((p) => (p.id === hitPickup.id ? spawnAmmoPickup({ x: nx, y: ny }) : p))
          );
          setFeedbackKind('good');
          setFeedbackText(`+1 ${hitPickup.emoji}! Drop it in the path!`);
          if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
          feedbackTimer = window.setTimeout(() => setFeedbackText(null), 900);
        }
      }

      // Move chasing washers & check trap collisions + garment catch
      let caught = false;
      let justHitWasherId: number | null = null;
      let justFizzled = false;
      let allDefeated = false;
      const trapsNow = [...droppedTraps()];
      const triggeredTrapIds = new Set<number>();

      setAttackWashers((prev) => {
        const next = prev.map((w, idx) => {
          if (w.hp <= 0) return w;

          // Steer toward the garment
          const dx = nx - w.x;
          const dy = ny - w.y;
          const dist = Math.hypot(dx, dy) || 1;
          let wx = w.x + (dx / dist) * washerSpeed * dt;
          let wy = w.y + (dy / dist) * washerSpeed * dt;

          // Separate multiple washers so player has room to kite
          for (let j = 0; j < prev.length; j++) {
            if (j === idx || prev[j].hp <= 0) continue;
            const other = prev[j];
            const ox = w.x - other.x;
            const oy = w.y - other.y;
            const od = Math.hypot(ox, oy) || 0.1;
            if (od < 22) {
              wx += (ox / od) * 14 * dt;
              wy += (oy / od) * 14 * dt;
            }
          }

          // Check collision with any dropped trap
          const hitTrap = trapsNow.find(
            (t) => !triggeredTrapIds.has(t.id) && Math.hypot(t.x - wx, t.y - wy) < 12.5
          );
          if (hitTrap) {
            triggeredTrapIds.add(hitTrap.id);
            justHitWasherId = w.id;
            const nhp = Math.max(0, w.hp - 1);
            if (nhp === 0) justFizzled = true;
            // Knock washer back away from the player
            const kx = wx - nx;
            const ky = wy - ny;
            const kd = Math.hypot(kx, ky) || 1;
            return {
              ...w,
              hp: nhp,
              hitFlash: true,
              x: Math.max(10, Math.min(90, wx + (kx / kd) * 16)),
              y: Math.max(14, Math.min(82, wy + (ky / kd) * 16)),
            };
          }

          // Check if washer caught the garment
          if (Math.hypot(nx - wx, ny - wy) < 11.5 && !caughtFlash()) {
            caught = true;
            wx = Math.max(10, Math.min(90, w.x - (dx / dist) * 20));
            wy = Math.max(14, Math.min(84, w.y - (dy / dist) * 20));
          }

          return {
            ...w,
            x: Math.max(9, Math.min(91, wx)),
            y: Math.max(14, Math.min(84, wy)),
          };
        });
        allDefeated = next.every((w) => w.hp <= 0);
        return next;
      });

      if (triggeredTrapIds.size > 0) {
        setDroppedTraps((prev) => prev.filter((t) => !triggeredTrapIds.has(t.id)));
        if (justFizzled) sfx.fizzle();
        else sfx.bonk();
        setFeedbackKind('good');
        setFeedbackText(justFizzled ? '⚡ FIZZLED OUT! 💨' : 'BONK! Washer hit trap!');
        if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
        feedbackTimer = window.setTimeout(() => setFeedbackText(null), 800);
        if (justHitWasherId !== null) {
          const hitId = justHitWasherId;
          window.setTimeout(() => {
            setAttackWashers((prev) => prev.map((w) => (w.id === hitId ? { ...w, hitFlash: false } : w)));
          }, 220);
        }
      }

      if (caught) {
        sfx.alarm();
        setMisses((m) => m + 1);
        setCaughtFlash(true);
        setFeedbackKind('bad');
        setFeedbackText('🧼 Almost washed! Keep moving!');
        if (caughtTimer !== undefined) window.clearTimeout(caughtTimer);
        caughtTimer = window.setTimeout(() => setCaughtFlash(false), 1000);
        if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
        feedbackTimer = window.setTimeout(() => setFeedbackText(null), 900);
      }

      if (allDefeated) {
        setFeedbackKind('good');
        setFeedbackText('⚡ NO POWER! BURNT OUT! 💨');
        winTimer = window.setTimeout(() => {
          completeSockLevel(misses());
        }, 950);
        return;
      }

      bossRaf = requestAnimationFrame(tick);
    };
    bossRaf = requestAnimationFrame(tick);
  };

  const startHideBoss = () => {
    const lvl = currentLevel();
    const totalMs = (lvl.chaseSeconds ?? 9) * 1000;
    setHideTimeLeft(lvl.chaseSeconds ?? 9);
    setCaughtFlash(false);
    setSockPos({ x: 50, y: 84 });
    pointerTargetPct = { x: 50, y: 84 };
    setHideBeamX(20);
    setIsHiddenBehindCover(false);
    setBeamPhase('off');
    setHideSpots(BASE_HIDE_SPOTS.map((s) => ({ ...s, taken: false })));
    setSuckingSpotId(null);
    setSuckingBeamX(null);

    let last = performance.now();
    let elapsed = 0;
    let cycleStartElapsed = 1600;
    let lastCycleIdx = -1;
    let suckedThisCycle = false;
    let hidBehindSpotId: number | null = null;
    let abductRemainingMs = 0;
    let abductTargetId: number | null = null;

    const tick = (now: number) => {
      if (sockScreen() !== 'play' || !currentLevel().isBoss || currentLevel().bossMode !== 'hide') {
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Move garment smoothly toward pointer target even during abduction
      const sp = sockPos();
      const target = pointerTargetPct ?? sp;
      const nx = Math.max(10, Math.min(90, sp.x + (target.x - sp.x) * Math.min(1, dt * 14)));
      const ny = Math.max(30, Math.min(88, sp.y + (target.y - sp.y) * Math.min(1, dt * 14)));
      setSockPos({ x: nx, y: ny });

      if (abductRemainingMs > 0) {
        abductRemainingMs -= dt * 1000;
        if (abductRemainingMs <= 0) {
          if (abductTargetId !== null) {
            setHideSpots((prev) =>
              prev.map((s) => (s.id === abductTargetId ? { ...s, taken: true } : s))
            );
          }
          abductTargetId = null;
          setSuckingSpotId(null);
          setSuckingBeamX(null);
          setBeamPhase('off');
          // Start a fresh Safe -> Warn -> Sweep cycle so the player has time to move to new cover!
          cycleStartElapsed = elapsed;
          lastCycleIdx = -1;
          suckedThisCycle = false;
          hidBehindSpotId = null;
        }
        bossRaf = requestAnimationFrame(tick);
        return;
      }

      elapsed += dt * 1000;
      setHideTimeLeft(Number(Math.max(0, (totalMs - elapsed) / 1000).toFixed(1)));

      // Tight shadow occlusion: garment must actually stand behind an active prop (not just nearby!)
      const activeSpots = hideSpots().filter((s) => !s.taken);
      const behindSpot = activeSpots.find(
        (spot) => ny >= spot.y - 2 && ny <= spot.y + 18 && Math.abs(nx - spot.x) < 9.5
      );
      const behind = Boolean(behindSpot);
      setIsHiddenBehindCover(behind);

      // Cycle: 1.6s initial Safe, then each 4.3s cycle: 1.4s Safe -> 0.7s Warn -> 2.2s Sweep
      const cycleMs = 4300;
      const cycleIdx = elapsed < cycleStartElapsed ? -1 : Math.floor((elapsed - cycleStartElapsed) / cycleMs);
      if (cycleIdx !== lastCycleIdx) {
        lastCycleIdx = cycleIdx;
        suckedThisCycle = false;
        hidBehindSpotId = null;
      }

      const inCycle = elapsed < cycleStartElapsed ? 0 : (elapsed - cycleStartElapsed) % cycleMs;
      const phase: 'off' | 'warn' | 'on' =
        elapsed < cycleStartElapsed ? 'off' : inCycle < 1400 ? 'off' : inCycle < 2100 ? 'warn' : 'on';
      setBeamPhase(phase);

      // Gentle sweep when active
      const sweepT = Math.max(0, (inCycle - 2100) / 2200);
      const bx = phase === 'on' ? 14 + sweepT * 72 : 14;
      setHideBeamX(bx);

      // Remember which hiding spot the player was using during this sweep
      if (phase === 'on' && behindSpot) {
        hidBehindSpotId = behindSpot.id;
      }

      // At the end of each sweep, stop right over ONE spot and abduct it like an alien ship!
      if (phase === 'on' && sweepT >= 0.88 && !suckedThisCycle && activeSpots.length > 1) {
        suckedThisCycle = true;
        const victim =
          activeSpots.find((s) => s.id === hidBehindSpotId) ?? activeSpots[0];
        if (victim) {
          sfx.whoosh();
          abductTargetId = victim.id;
          abductRemainingMs = 1050;
          setSuckingSpotId(victim.id);
          setSuckingBeamX(victim.x);
          setHideBeamX(victim.x);
          setFeedbackKind('good');
          setFeedbackText(`🛸 Beaming up ${victim.label}! Move!`);
          if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
          feedbackTimer = window.setTimeout(() => setFeedbackText(null), 1500);
        }
      }

      // Instantly zap/attack when the sweeping alien ray touches an exposed garment
      if (phase === 'on' && !behind && ny > 24 && Math.abs(nx - bx) < 13 && !caughtFlash()) {
        sfx.alarm();
        setMisses((m) => m + 1);
        setCaughtFlash(true);
        setHideBeamX(nx);
        setFeedbackKind('bad');
        setFeedbackText('⚡ ZAPPED! Hide behind cover!');
        if (caughtTimer !== undefined) window.clearTimeout(caughtTimer);
        caughtTimer = window.setTimeout(() => setCaughtFlash(false), 1100);
        if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
        feedbackTimer = window.setTimeout(() => setFeedbackText(null), 900);
      }

      if (elapsed >= totalMs) {
        setFeedbackKind('good');
        setFeedbackText('🤫 HID LIKE A PRO!');
        winTimer = window.setTimeout(() => {
          completeSockLevel(misses());
        }, 500);
        return;
      }

      bossRaf = requestAnimationFrame(tick);
    };
    bossRaf = requestAnimationFrame(tick);
  };

  const startRunBoss = () => {
    const lvl = currentLevel();
    const count = lvl.washerCount ?? 1;
    const totalMs = (lvl.chaseSeconds ?? 7) * 1000;
    setChaseTimeLeft(lvl.chaseSeconds ?? 7);
    setCaughtFlash(false);
    setSockPos({ x: 50, y: 26 });
    pointerTargetPct = { x: 50, y: 26 };
    setRunWashers(
      Array.from({ length: count }, (_, i) => ({
        x: count === 1 ? 50 : count === 2 ? (i === 0 ? 22 : 78) : 20 + i * 30,
        y: 84,
      }))
    );

    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      if (sockScreen() !== 'play' || !currentLevel().isBoss || currentLevel().bossMode !== 'run') {
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt * 1000;
      setChaseTimeLeft(Number(Math.max(0, (totalMs - elapsed) / 1000).toFixed(1)));

      const sp = sockPos();
      const target = pointerTargetPct ?? sp;
      const nx = Math.max(10, Math.min(90, sp.x + (target.x - sp.x) * Math.min(1, dt * 18)));
      const ny = Math.max(12, Math.min(88, sp.y + (target.y - sp.y) * Math.min(1, dt * 18)));
      setSockPos({ x: nx, y: ny });

      const washerSpeed = (16 + lvl.worldId * 2.5) * (count > 1 ? 0.82 : 1);
      let hit = false;
      setRunWashers((prev) =>
        prev.map((wp, idx) => {
          const dx = nx - wp.x;
          const dy = ny - wp.y;
          const dist = Math.hypot(dx, dy) || 1;
          let wx = wp.x + (dx / dist) * washerSpeed * dt;
          let wy = wp.y + (dy / dist) * washerSpeed * dt;

          // Keep multiple washers separated so the player always has room to juke around them
          for (let j = 0; j < prev.length; j++) {
            if (j === idx) continue;
            const other = prev[j];
            const ox = wp.x - other.x;
            const oy = wp.y - other.y;
            const od = Math.hypot(ox, oy) || 0.1;
            if (od < 20) {
              wx += (ox / od) * 16 * dt;
              wy += (oy / od) * 16 * dt;
            }
          }

          if (dist < 11.5 && !caughtFlash()) {
            hit = true;
            wx = Math.max(10, Math.min(90, wp.x - (dx / dist) * 18));
            wy = Math.max(12, Math.min(88, wp.y - (dy / dist) * 18));
          }
          return {
            x: Math.max(8, Math.min(92, wx)),
            y: Math.max(10, Math.min(90, wy)),
          };
        })
      );

      if (hit) {
        sfx.alarm();
        setMisses((m) => m + 1);
        setCaughtFlash(true);
        setFeedbackKind('bad');
        setFeedbackText('🧼 Almost washed!');
        if (caughtTimer !== undefined) window.clearTimeout(caughtTimer);
        caughtTimer = window.setTimeout(() => setCaughtFlash(false), 950);
        if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
        feedbackTimer = window.setTimeout(() => setFeedbackText(null), 900);
      }

      if (elapsed >= totalMs) {
        setFeedbackKind('good');
        setFeedbackText('💨 ESCAPED! Stinky Forever!');
        winTimer = window.setTimeout(() => {
          completeSockLevel(misses());
        }, 600);
        return;
      }

      bossRaf = requestAnimationFrame(tick);
    };
    bossRaf = requestAnimationFrame(tick);
  };

  const initRound = () => {
    clearTimers();
    const lvl = currentLevel();
    setStuffedCount(0);
    setMisses(0);
    setSockOpen(false);
    setSockState('idle');
    setFeedbackText(null);
    setDragging(null);
    setFlyingItem(null);
    setRoundStinkItems([]);
    if (lvl.levelNumber === 1) {
      saveWorldStink(lvl.worldId, []);
      setPriorStinkItems([]);
    } else {
      setPriorStinkItems(loadWorldStink(lvl.worldId));
    }

    if (lvl.isBoss) {
      if (lvl.bossMode === 'attack') startAttackBoss();
      else if (lvl.bossMode === 'hide') startHideBoss();
      else startRunBoss();
    } else {
      const unique = Array.from(new Set([...lvl.targets, ...lvl.decoys]));
      setTrayItems(shuffleIds(unique));
    }
  };

  createEffect(() => {
    if (sockScreen() === 'play') {
      selectedSockLevelId();
      sockPlayKey();
      initRound();
    } else {
      clearTimers();
    }
  });

  const handleDropTrap = () => {
    if (sockScreen() !== 'play' || currentLevel().bossMode !== 'attack') return;
    if (attackAmmo() <= 0) {
      sfx.yuck();
      setFeedbackKind('bad');
      setFeedbackText('Run over 🧺 to pick up ammo first!');
      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 800);
      return;
    }
    const sp = sockPos();
    sfx.pop();
    setAttackAmmo((a) => Math.max(0, a - 1));
    setDroppedTraps((prev) => [
      ...prev.slice(-4),
      {
        id: nextAmmoUid++,
        x: sp.x,
        y: sp.y,
        emoji: AMMO_EMOJIS[nextAmmoUid % AMMO_EMOJIS.length],
      },
    ]);
    setFeedbackKind('good');
    setFeedbackText('Trap dropped! Lure the washer in!');
    if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => setFeedbackText(null), 700);
  };

  createEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && sockScreen() === 'play' && currentLevel().bossMode === 'attack') {
        e.preventDefault();
        handleDropTrap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    onCleanup(() => window.removeEventListener('keydown', onKeyDown));
  });

  const handleTapWasherHint = () => {
    if (currentLevel().bossMode !== 'attack') return;
    sfx.yuck();
    setFeedbackKind('bad');
    setFeedbackText('Can’t tap it! Drop 🧺 in its path!');
    if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => setFeedbackText(null), 900);
  };

  const isNearSock = (clientX: number, clientY: number) => {
    if (!sockRef) return false;
    const r = sockRef.getBoundingClientRect();
    const itemX = clientX;
    const itemY = clientY - 54;
    const padX = 32;
    return (
      itemX >= r.left - padX &&
      itemX <= r.right + padX &&
      itemY >= r.top - 30 &&
      itemY <= r.top + r.height * 0.72
    );
  };

  const launchFly = (
    itemId: string,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    kind: 'eat' | 'return'
  ) => {
    if (flyTimer !== undefined) window.clearTimeout(flyTimer);
    setFlyingItem({ itemId, x: fromX, y: fromY, toX, toY, kind, active: false });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlyingItem((f) => (f ? { ...f, active: true } : null));
      });
    });
    flyTimer = window.setTimeout(() => {
      setFlyingItem(null);
    }, 250);
  };

  const stuffAttempt = (itemId: string) => {
    const lvl = currentLevel();
    const idx = stuffedCount();
    const goal = lvl.targets.length;
    if (idx >= goal) return;

    const isStinky = SOCK_ITEMS[itemId]?.stinky !== false;

    if (isStinky) {
      sfx.squish();
      const next = idx + 1;
      setStuffedCount(next);
      setRoundStinkItems((prev) => [...prev, itemId]);
      setSockState('stink');
      setFeedbackKind('good');
      setFeedbackText(lvl.stinkWord);

      if (stateTimer !== undefined) window.clearTimeout(stateTimer);
      stateTimer = window.setTimeout(() => setSockState('idle'), 650);

      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 900);

      if (next >= goal) {
        saveWorldStink(lvl.worldId, [...priorStinkItems(), ...roundStinkItems()]);
        winTimer = window.setTimeout(() => {
          completeSockLevel(misses());
        }, 750);
      }
    } else {
      sfx.yuck();
      setMisses((m) => m + 1);
      setStuffedCount((c) => Math.max(0, c - 1));
      setRoundStinkItems((prev) => prev.slice(0, -1));
      setSockState('fresh');
      setFeedbackKind('bad');
      setFeedbackText(idx > 0 ? 'Too Fresh! -1 Stink 🧼' : 'Too Fresh! 🧼');

      if (stateTimer !== undefined) window.clearTimeout(stateTimer);
      stateTimer = window.setTimeout(() => setSockState('idle'), 600);

      if (feedbackTimer !== undefined) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => setFeedbackText(null), 900);
    }
  };

  const updateArenaPointer = (clientX: number, clientY: number) => {
    if (!arenaRef) return;
    const r = arenaRef.getBoundingClientRect();
    const px = ((clientX - r.left) / Math.max(1, r.width)) * 100;
    const py = ((clientY - r.top) / Math.max(1, r.height)) * 100;
    pointerTargetPct = {
      x: Math.max(12, Math.min(88, px)),
      y: Math.max(14, Math.min(86, py)),
    };
  };

  const handlePointerDown = (itemId: string, e: PointerEvent) => {
    if (stuffedCount() >= currentLevel().targets.length) return;
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setFlyingItem(null);
    setDragging({
      itemId,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      moved: false,
    });
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (
      currentLevel().isBoss &&
      (currentLevel().bossMode === 'run' ||
        currentLevel().bossMode === 'hide' ||
        currentLevel().bossMode === 'attack')
    ) {
      updateArenaPointer(e.clientX, e.clientY);
      return;
    }

    const d = dragging();
    if (!d) return;
    const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    const moved = d.moved || dist > 10;
    setDragging({ ...d, x: e.clientX, y: e.clientY, moved });
    setSockOpen(moved && isNearSock(e.clientX, e.clientY));
  };

  const handlePointerUp = (e: PointerEvent) => {
    if (currentLevel().isBoss) return;

    const d = dragging();
    if (!d) return;
    setDragging(null);
    setSockOpen(false);

    if (d.moved && isNearSock(e.clientX, e.clientY)) {
      const wanted = currentLevel().targets[stuffedCount()];
      if (d.itemId === wanted && sockRef) {
        const sr = sockRef.getBoundingClientRect();
        launchFly(
          d.itemId,
          e.clientX,
          e.clientY - 54,
          sr.left + sr.width * 0.45,
          sr.top + sr.height * 0.25,
          'eat'
        );
      } else {
        launchFly(d.itemId, e.clientX, e.clientY - 54, d.originX, d.originY, 'return');
      }
      stuffAttempt(d.itemId);
    } else if (d.moved) {
      launchFly(d.itemId, e.clientX, e.clientY - 54, d.originX, d.originY, 'return');
    }
  };

  return (
    <>
      {/* Worlds Screen */}
      <Show when={sockScreen() === 'worlds'}>
        <div class="sock-levels-screen">
          <div class="shape-browser-header">
            <h1 class="shape-browser-title">Stinky Stuff</h1>
            <div class="total-stars-pill" aria-label={`Total stars ${getTotalSockStars(sockProgress())}`}>
              ⭐ {getTotalSockStars(sockProgress())} / {SOCK_WORLDS.length * 30}
            </div>
          </div>

          <div class="worlds-grid">
            <For each={SOCK_WORLDS}>
              {(world) => {
                const totalStars = () => getTotalSockStars(sockProgress());
                const worldStars = () => getSockWorldStars(sockProgress(), world.id);
                const unlocked = () => devMode() || totalStars() >= world.requiredStars;
                const needed = () => Math.max(0, world.requiredStars - totalStars());

                return (
                  <button
                    type="button"
                    class={`world-card ${unlocked() ? '' : 'is-locked'}`}
                    style={{
                      background: `linear-gradient(155deg, ${world.bgGradient[0]}, ${world.bgGradient[1]})`,
                    }}
                    disabled={!unlocked()}
                    onClick={() => openSockWorld(world.id)}
                  >
                    <StinkyClothingArt kind={world.clothingKind} stinkLevel={0.75} size={78} />
                    <span class="world-card__name">{world.name}</span>
                    <span class="order-level-card__cat">{world.seasonLabel}</span>
                    <Show
                      when={unlocked()}
                      fallback={
                        <span class="world-card__lock-reason">Need {needed()} more ⭐</span>
                      }
                    >
                      <span class="world-card__stars">⭐ {worldStars()} / 30</span>
                    </Show>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      {/* Levels Screen */}
      <Show when={sockScreen() === 'levels'}>
        <div
          class="sock-levels-screen"
          style={{
            background: `linear-gradient(160deg, ${currentWorld().bgGradient[0]}, ${currentWorld().bgGradient[1]})`,
          }}
        >
          <div class="levels-header">
            <h1 class="levels-title">{currentWorld().name}</h1>
            <p class="levels-subtitle">{currentWorld().seasonLabel}</p>
          </div>
          <div class="order-level-grid">
            <For each={getSockWorldLevels(selectedSockWorldId())}>
              {(lvl) => {
                const prog = () => sockProgress()[lvl.id];
                const prevEarned = () => lvl.levelNumber === 1 || (sockProgress()[lvl.id - 1]?.stars ?? 0) > 0;
                const unlocked = () => devMode() || prevEarned() || (prog()?.stars ?? 0) > 0;
                const stars = () => prog()?.stars ?? 0;

                return (
                  <button
                    type="button"
                    class={`order-level-card ${unlocked() ? '' : 'is-locked'} ${lvl.isBoss ? 'is-boss-card' : ''}`}
                    style={{
                      background: `linear-gradient(145deg, ${lvl.bgGradient[0]}, ${lvl.bgGradient[1]})`,
                    }}
                    disabled={!unlocked()}
                    onClick={() => startSockLevel(lvl.id)}
                  >
                    <div class="order-level-card__top">
                      <span class="order-level-card__num">{lvl.levelNumber}</span>
                      <span class="order-level-card__cat">
                        {lvl.isBoss ? `👑 ${lvl.bossMode?.toUpperCase()}` : lvl.themeLabel}
                      </span>
                    </div>
                    <div class="order-level-card__preview">
                      <Show
                        when={lvl.isBoss}
                        fallback={
                          <>
                            <StinkyClothingArt kind={lvl.clothingKind} stinkLevel={0.7} size={46} />
                            <SockItemArt itemId={lvl.targets[0]} size={38} />
                          </>
                        }
                      >
                        <WashingMachineArt tier={lvl.washerTier} size={50} />
                      </Show>
                    </div>
                    <div class="order-level-card__title">{lvl.title}</div>
                    <div class="order-level-card__stars">
                      {[1, 2, 3].map((n) => (
                        <StarIcon earned={stars() >= n} size={18} />
                      ))}
                    </div>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      {/* Play Screen */}
      <Show when={sockScreen() === 'play'}>
        {(() => {
          const lvl = currentLevel;
          const stinkRatio = () => stuffedCount() / Math.max(1, lvl().targets.length);
          const stinkPct = () => Math.round(stinkRatio() * 100);

          return (
            <div
              class="feed-play-screen"
              style={{
                background: `linear-gradient(160deg, ${lvl().bgGradient[0]}, ${lvl().bgGradient[1]})`,
              }}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <header class="order-play-header">
                <div class="order-play-badge">
                  {lvl().worldId}-{lvl().levelNumber} · {lvl().title}
                </div>
                <div class="order-play-stats">
                  <div class="order-stars-pill">
                    {[1, 2, 3].map((n) => {
                      const earned = () =>
                        misses() === 0 ? true : misses() <= 2 ? n <= 2 : n <= 1;
                      return <StarIcon earned={earned()} size={20} />;
                    })}
                  </div>
                  <Show when={misses() > 0}>
                    <span class="order-misses-pill">✕ {misses()}</span>
                  </Show>
                </div>
              </header>

              <Show
                when={lvl().isBoss}
                fallback={
                  <>
                    <div class="feed-belly-wrap">
                      <span class="feed-belly-label">
                        Stink: {stuffedCount()} / {lvl().targets.length}
                      </span>
                      <div class="feed-belly-bar">
                        <div class="feed-belly-bar__fill" style={{ width: `${stinkPct()}%` }} />
                      </div>
                    </div>

                    <div class="feed-stage">
                      <div class="feed-thought-bubble" aria-live="polite">
                        <span class="feed-thought-name">🤢 Make it STINKY!</span>
                      </div>

                      {(() => {
                        const r = stinkRatio();
                        const face = r >= 0.8 ? '🤮' : r >= 0.5 ? '🤢' : r >= 0.25 ? '😵‍💫' : '😊';
                        const lvlClass = r >= 0.8 ? 'stink-4' : r >= 0.5 ? 'stink-3' : r >= 0.25 ? 'stink-2' : 'stink-1';
                        const leftAnimal = lvl().worldId === 1 ? '🐱' : lvl().worldId === 2 ? '🐶' : lvl().worldId === 3 ? '🦊' : '🐸';
                        const rightAnimal = lvl().worldId === 1 ? '🐰' : lvl().worldId === 2 ? '🦆' : lvl().worldId === 3 ? '🦝' : '🐢';
                        return (
                          <>
                            <div class={`sock-bystander is-left ${lvlClass}`} aria-hidden="true">
                              <span class="sock-bystander-emoji">{leftAnimal}</span>
                              <span class="sock-bystander-mood">{face}</span>
                            </div>
                            <div class={`sock-bystander is-right ${lvlClass}`} aria-hidden="true">
                              <span class="sock-bystander-emoji">{rightAnimal}</span>
                              <span class="sock-bystander-mood">{face}</span>
                            </div>
                          </>
                        );
                      })()}

                      <div
                        ref={sockRef}
                        class={`sock-stage-wrap state-${sockState()}`}
                      >
                        <Show when={feedbackText()}>
                          <div class={`feed-reaction-pill is-${feedbackKind()}`}>
                            {feedbackText()}
                          </div>
                        </Show>
                        <Show when={sockState() === 'stink'}>
                          <div class="feed-chomp-burst" aria-hidden="true">
                            <span class="feed-crumb c1">💨</span>
                            <span class="feed-crumb c2">🤢</span>
                            <span class="feed-crumb c3">💨</span>
                          </div>
                        </Show>
                        <StinkyClothingArt
                          kind={lvl().clothingKind}
                          stinkLevel={stinkRatio()}
                          stinkItems={[...priorStinkItems(), ...roundStinkItems()]}
                          open={sockOpen()}
                          size={184}
                        />
                      </div>
                    </div>

                    <section class="feed-tray feed-tray--basket" aria-label="Laundry Basket">
                      <div class="feed-tray-hint">
                        Drag stinky stuff in! Avoid clean things!
                      </div>
                      <div class="feed-tray-grid">
                        <For each={trayItems()}>
                          {(itemId) => {
                            const isBeingDragged = () =>
                              dragging()?.moved && dragging()?.itemId === itemId;
                            return (
                              <button
                                type="button"
                                class={`feed-food-btn ${isBeingDragged() ? 'is-dragging' : ''}`}
                                aria-label={SOCK_ITEMS[itemId]?.label ?? itemId}
                                onPointerDown={(e) => handlePointerDown(itemId, e)}
                              >
                                <SockItemArt itemId={itemId} size={82} />
                              </button>
                            );
                          }}
                        </For>
                      </div>
                    </section>
                  </>
                }
              >
                {/* BOSS MODE 1: MOVE, COLLECT AMMO & DROP TRAPS IN THE WASHER'S PATH */}
                <Show when={lvl().bossMode === 'attack'}>
                  <div class="sock-chase-wrap">
                    <div class="feed-thought-bubble" aria-live="polite">
                      <span class="feed-thought-name">
                        {attackAmmo() === 0
                          ? '🏃 Run over 🧺 to grab ammo!'
                          : `🧺 Carrying ${attackAmmo()} · Lure the washer into your trap!`}
                      </span>
                    </div>
                    <div
                      ref={arenaRef}
                      class="sock-chase-arena"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        updateArenaPointer(e.clientX, e.clientY);
                      }}
                      onPointerMove={(e) => {
                        if (e.buttons > 0 || e.pointerType === 'touch') {
                          updateArenaPointer(e.clientX, e.clientY);
                        }
                      }}
                    >
                      <Show when={feedbackText()}>
                        <div class={`feed-reaction-pill is-${feedbackKind()}`}>
                          {feedbackText()}
                        </div>
                      </Show>

                      {/* Collectible floor ammo (run your garment over it!) */}
                      <For each={ammoPickups()}>
                        {(p) => (
                          <div
                            class="sock-ammo-pickup is-floor"
                            style={{ left: `${p.x}%`, top: `${p.y}%` }}
                            aria-hidden="true"
                          >
                            {p.emoji}
                          </div>
                        )}
                      </For>

                      {/* Dropped traps waiting in the washer's path */}
                      <For each={droppedTraps()}>
                        {(t) => (
                          <div
                            class="sock-dropped-trap"
                            style={{ left: `${t.x}%`, top: `${t.y}%` }}
                            aria-hidden="true"
                          >
                            <span class="sock-trap-ring" />
                            <span class="sock-trap-emoji">{t.emoji}</span>
                          </div>
                        )}
                      </For>

                      {/* Chasing washer(s) — tap shows hint, can't spam-tap to kill! */}
                      <For each={attackWashers()}>
                        {(w) => (
                          <button
                            type="button"
                            class={`sock-attack-washer ${w.hitFlash ? 'is-hit' : ''} ${
                              w.hp <= 0 ? 'is-burnt-out' : ''
                            }`}
                            style={{ left: `${w.x}%`, top: `${w.y}%` }}
                            disabled={w.hp <= 0}
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleTapWasherHint();
                            }}
                          >
                            <Show
                              when={w.hp > 0}
                              fallback={
                                <div class="sock-burnout-fx" aria-hidden="true">
                                  <span class="sock-smoke-puff">💨☁️⚡</span>
                                </div>
                              }
                            >
                              <div class="sock-hp-bar">
                                <div
                                  class="sock-hp-bar__fill"
                                  style={{ width: `${(w.hp / w.maxHp) * 100}%` }}
                                />
                              </div>
                            </Show>
                            <WashingMachineArt
                              tier={lvl().washerTier}
                              spinning={!w.hitFlash && w.hp > 0}
                              size={104}
                            />
                          </button>
                        )}
                      </For>

                      {/* Player's movable stinky garment with carried ammo badge */}
                      <button
                        type="button"
                        class={`sock-chase-actor sock-attack-garment ${caughtFlash() ? 'is-caught' : ''}`}
                        style={{
                          left: `${sockPos().x}%`,
                          top: `${sockPos().y}%`,
                        }}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleDropTrap();
                        }}
                        aria-label="Drop Trap"
                      >
                        <Show when={attackAmmo() > 0}>
                          <div class="sock-carried-ammo" aria-hidden="true">
                            {'🧺'.repeat(Math.min(attackAmmo(), 5))}
                          </div>
                        </Show>
                        <StinkyClothingArt
                          kind={lvl().clothingKind}
                          stinkLevel={1}
                          stinkItems={priorStinkItems()}
                          size={96}
                        />
                      </button>
                    </div>

                    <button
                      type="button"
                      class={`sock-trap-btn ${attackAmmo() > 0 ? 'is-ready' : 'is-empty'}`}
                      disabled={attackAmmo() <= 0}
                      onClick={handleDropTrap}
                    >
                      {attackAmmo() > 0
                        ? `🧺 DROP TRAP (${attackAmmo()})`
                        : '🏃 Run over 🧺 to collect!'}
                    </button>
                  </div>
                </Show>

                {/* BOSS MODE 2: HIDE BEHIND COVER */}
                <Show when={lvl().bossMode === 'hide'}>
                  <div class="sock-chase-wrap">
                    <div class="feed-thought-bubble" aria-live="polite">
                      <span class="feed-thought-name">
                        {beamPhase() === 'off'
                          ? `👀 Quick! Hide behind a prop! ${hideTimeLeft()}s`
                          : beamPhase() === 'warn'
                            ? `⚠️ Get behind cover! ${hideTimeLeft()}s`
                            : isHiddenBehindCover()
                              ? `🤫 Safe & Hidden! ${hideTimeLeft()}s`
                              : `🚨 STAY HIDDEN! ${hideTimeLeft()}s`}
                      </span>
                    </div>
                    <div
                      ref={arenaRef}
                      class="sock-chase-arena"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        updateArenaPointer(e.clientX, e.clientY);
                      }}
                      onPointerMove={(e) => {
                        if (e.buttons > 0 || e.pointerType === 'touch') {
                          updateArenaPointer(e.clientX, e.clientY);
                        }
                      }}
                    >
                      <Show when={feedbackText()}>
                        <div class={`feed-reaction-pill is-${feedbackKind()}`}>
                          {feedbackText()}
                        </div>
                      </Show>

                      {/* Sweeping searchlight / alien tractor beam */}
                      <Show when={beamPhase() !== 'off' || suckingBeamX() !== null}>
                        <div
                          class={`sock-searchlight is-${beamPhase()} ${
                            suckingBeamX() !== null ? 'is-abducting' : ''
                          }`}
                          style={{ left: `${suckingBeamX() ?? hideBeamX()}%` }}
                        />
                      </Show>

                      {/* Patrolling washer at top */}
                      <div
                        class="sock-patrol-washer"
                        style={{ left: `${suckingBeamX() ?? hideBeamX()}%` }}
                      >
                        <WashingMachineArt tier={lvl().washerTier} spinning size={86} />
                      </div>

                      {/* Stinky garment (visually tucked BEHIND the cover obstacles!) */}
                      <div
                        class={`sock-chase-actor sock-hide-actor ${caughtFlash() ? 'is-caught' : ''} ${
                          isHiddenBehindCover() ? 'is-tucked' : ''
                        }`}
                        style={{
                          left: `${sockPos().x}%`,
                          top: `${sockPos().y}%`,
                        }}
                      >
                        <StinkyClothingArt
                          kind={lvl().clothingKind}
                          stinkLevel={1}
                          stinkItems={priorStinkItems()}
                          size={96}
                        />
                      </div>

                      {/* Cover obstacles in foreground (3D scenery props + shadow cone, no cards) */}
                      <For each={hideSpots().filter((s) => !s.taken)}>
                        {(spot) => (
                          <>
                            <div
                              class="sock-cover-shadow"
                              style={{ left: `${spot.x}%`, top: `${spot.y + 4}%` }}
                              aria-hidden="true"
                            />
                            <div
                              class={`sock-cover-prop ${
                                suckingSpotId() === spot.id ? 'is-sucking' : ''
                              }`}
                              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                            >
                              <span class="sock-cover-emoji" aria-hidden="true">{spot.emoji}</span>
                            </div>
                          </>
                        )}
                      </For>
                    </div>
                  </div>
                </Show>

                {/* BOSS MODE 3: RUN / STEER TO ESCAPE */}
                <Show when={lvl().bossMode === 'run'}>
                  <div class="sock-chase-wrap">
                    <div class="feed-thought-bubble" aria-live="polite">
                      <span class="feed-thought-name">
                        🚨 Dodge the Washer{runWashers().length > 1 ? 's' : ''}! {chaseTimeLeft()}s
                      </span>
                    </div>
                    <div
                      ref={arenaRef}
                      class="sock-chase-arena"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        updateArenaPointer(e.clientX, e.clientY);
                      }}
                      onPointerMove={(e) => {
                        if (e.buttons > 0 || e.pointerType === 'touch') {
                          updateArenaPointer(e.clientX, e.clientY);
                        }
                      }}
                    >
                      <Show when={feedbackText()}>
                        <div class={`feed-reaction-pill is-${feedbackKind()}`}>
                          {feedbackText()}
                        </div>
                      </Show>
                      <div
                        class={`sock-chase-actor ${caughtFlash() ? 'is-caught' : ''}`}
                        style={{
                          left: `${sockPos().x}%`,
                          top: `${sockPos().y}%`,
                        }}
                      >
                        <StinkyClothingArt
                          kind={lvl().clothingKind}
                          stinkLevel={1}
                          stinkItems={priorStinkItems()}
                          size={104}
                        />
                      </div>
                      <For each={runWashers()}>
                        {(wp) => (
                          <div
                            class="sock-chase-washer"
                            style={{ left: `${wp.x}%`, top: `${wp.y}%` }}
                          >
                            <WashingMachineArt tier={lvl().washerTier} spinning size={102} />
                          </div>
                        )}
                      </For>
                    </div>
                  </div>
                </Show>
              </Show>

              <Show when={dragging()?.moved ? dragging() : null}>
                {(d) => (
                  <div
                    class="feed-drag-ghost"
                    style={{
                      left: `${d().x}px`,
                      top: `${d().y - 54}px`,
                    }}
                  >
                    <SockItemArt itemId={d().itemId} size={116} />
                  </div>
                )}
              </Show>

              <Show when={flyingItem()}>
                {(f) => (
                  <div
                    class={`feed-fly-ghost is-${f().kind} ${f().active ? 'is-active' : ''}`}
                    style={{
                      left: `${f().active ? f().toX : f().x}px`,
                      top: `${f().active ? f().toY : f().y}px`,
                    }}
                  >
                    <SockItemArt itemId={f().itemId} size={116} />
                  </div>
                )}
              </Show>
            </div>
          );
        })()}
      </Show>

      <Show when={sockLevelResult()}>
        {(res) => (
          <LevelCompleteModal
            stars={res().stars}
            title={`${getSockLevel(res().levelId).title} Complete!`}
            subtitle={
              res().misses === 0
                ? '✨ Maximum Stink! 0 Misses'
                : `${res().misses} ${res().misses === 1 ? 'Miss' : 'Misses'}`
            }
            isNewBest={res().isNewBest}
            hasNext={res().hasNext}
            nextLabel="Next Level"
            onBack={() => backToSockLevels()}
            onNext={() => startSockLevel(res().levelId + 1)}
            onReplay={() => startSockLevel(res().levelId)}
          />
        )}
      </Show>
    </>
  );
}
