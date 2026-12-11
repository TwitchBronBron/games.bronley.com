let sharedAudioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  type: OscillatorType,
  freqStart: number,
  freqEnd: number,
  duration: number,
  gainPeak: number,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
  }
  gain.gain.setValueAtTime(gainPeak, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.01);
}

export const sfx = {
  /** Subtle tactile click for UI & navigation buttons */
  click() {
    playTone('triangle', 520, 320, 0.045, 0.1);
  },

  /** Crisp playful pop (Memory Order picks, etc.) */
  pop() {
    playTone('sine', 420, 760, 0.08, 0.2);
  },

  /** Bright chime for snapping an ornament or item into place */
  snap() {
    playTone('sine', 660, 990, 0.12, 0.18);
    playTone('triangle', 990, 1320, 0.11, 0.1, 0.05);
  },

  /** Woody axe chop thud */
  chop() {
    playTone('triangle', 190, 65, 0.14, 0.32);
    playTone('sawtooth', 120, 50, 0.08, 0.12);
  },

  /** Squishy stinky-stuff plop for stuffing socks/clothes */
  squish() {
    playTone('sine', 340, 170, 0.09, 0.22);
    playTone('triangle', 210, 440, 0.11, 0.18, 0.06);
  },

  /** Cartoon bonk for whacking washing machine bosses */
  bonk() {
    playTone('triangle', 320, 110, 0.12, 0.28);
    playTone('sine', 520, 260, 0.08, 0.14);
  },

  /** Electric short-circuit fizzle & power-down when a washer burns out */
  fizzle() {
    playTone('sawtooth', 460, 70, 0.45, 0.2);
    playTone('square', 680, 140, 0.12, 0.12, 0.06);
    playTone('square', 520, 90, 0.15, 0.1, 0.18);
  },

  /** Soft swoosh for ready / peek transitions */
  whoosh() {
    playTone('sine', 280, 560, 0.12, 0.12);
  },

  /** Descending alarm buzz when spotted or bumped by a boss */
  alarm() {
    playTone('sawtooth', 380, 180, 0.14, 0.18);
    playTone('sawtooth', 320, 140, 0.16, 0.16, 0.1);
  },

  /** Goofy "yuck" buzz for wrong choices */
  yuck() {
    playTone('sawtooth', 240, 110, 0.22, 0.18);
  },

  /** Crisp glass/bulb shatter when an ornament or light breaks on the floor */
  shatter() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Sharp glass-crack noise burst
    const dur = 0.16;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.04));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);

    // High glass shard tinkles
    playTone('triangle', 2900, 1900, 0.09, 0.14, 0.01);
    playTone('sine', 3600, 2400, 0.08, 0.11, 0.045);
    playTone('triangle', 2300, 1500, 0.09, 0.1, 0.085);
  },

  /** Playful munching/crunching sound (soft jaw thuds + sparse crackly snaps) */
  crunch() {
    const ctx = getCtx();
    if (!ctx) return;
    const base = ctx.currentTime;

    [0, 0.14].forEach((offset, idx) => {
      const t = base + offset;
      playTone('triangle', 195 - idx * 25, 75, 0.09, 0.28, offset);

      const dur = 0.095;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        const env = Math.sin((i / bufSize) * Math.PI);
        ch[i] = Math.random() < 0.055 ? (Math.random() * 2 - 1) * env : 0;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2400 + idx * 450, t);
      hp.Q.setValueAtTime(0.9, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.55, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      src.start(t);
    });
  },

  /** Cheerful ascending victory fanfare */
  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      playTone('triangle', freq, freq, idx === 3 ? 0.38 : 0.16, 0.24, idx * 0.085);
    });
  },
};

const UI_CLICK_SELECTOR =
  '.game-card, .world-card, .level-card, .home-btn, .side-nav-btn, .decorate-level-card, .order-level-card, .feed-level-card, .sock-level-card, .victory-btn, .settings-close-btn, .play-again-btn, .victory-home-btn, .audit-level-bar__btn, .title-info-btn';

let uiSfxInstalled = false;

/**
 * Installs a single delegated click sound listener for navigation/card/menu buttons
 * so individual components do not have to wire click sounds manually.
 */
export function installUiClickSfx(): () => void {
  if (typeof document === 'undefined' || uiSfxInstalled) return () => {};
  uiSfxInstalled = true;
  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const btn = target.closest(UI_CLICK_SELECTOR) as HTMLButtonElement | null;
    if (btn && !btn.disabled) {
      sfx.click();
    }
  };
  document.addEventListener('click', onClick, true);
  return () => {
    document.removeEventListener('click', onClick, true);
    uiSfxInstalled = false;
  };
}
