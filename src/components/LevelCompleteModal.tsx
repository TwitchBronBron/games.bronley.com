import { onMount, Show, type JSX } from 'solid-js';
import { playVictorySound } from '../util';

export function BackIcon(props: { size?: number }) {
  const s = () => props.size ?? 22;
  return (
    <svg width={s()} height={s()} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15.5 5.5L8.5 12L15.5 18.5"
        stroke="currentColor"
        stroke-width="3.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );
}

export function ModalStar(props: { earned: boolean; size?: number }) {
  const s = () => props.size ?? 46;
  return (
    <svg
      width={s()}
      height={s()}
      viewBox="0 0 24 24"
      class={`cartoon-star ${props.earned ? 'is-lit' : 'is-dim'}`}
      aria-hidden="true"
    >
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

export interface LevelCompleteModalProps {
  stars: number;
  title: string;
  subtitle?: string;
  isNewBest?: boolean;
  hasNext: boolean;
  nextLabel?: string;
  replayLabel?: string;
  onBack: () => void;
  onNext: () => void;
  onReplay: () => void;
  extra?: JSX.Element;
  failed?: boolean;
}

export function LevelCompleteModal(props: LevelCompleteModalProps) {
  onMount(() => {
    if (!props.failed) {
      playVictorySound();
    }
  });

  return (
    <div class="victory-overlay" role="dialog" aria-modal="true" aria-label={props.title}>
      <div class="victory-card">
        <button
          type="button"
          class="victory-home-btn"
          aria-label="Back to Levels"
          onClick={() => props.onBack()}
        >
          <BackIcon size={24} />
        </button>

        <div class="result-stars" aria-label={`${props.stars} out of 3 stars`}>
          {[1, 2, 3].map((n) => (
            <ModalStar earned={props.stars >= n} size={46} />
          ))}
        </div>

        <h2 class="victory-title">{props.title}</h2>

        <Show when={props.subtitle || props.isNewBest || props.extra}>
          <div class="result-time-row">
            <Show when={props.subtitle}>
              <span class="result-time">{props.subtitle}</span>
            </Show>
            {props.extra}
            <Show when={props.isNewBest}>
              <span class="new-best-badge">NEW BEST!</span>
            </Show>
          </div>
        </Show>

        <div class="victory-actions">
          <Show when={props.hasNext}>
            <button
              type="button"
              class="play-again-btn"
              onClick={() => props.onNext()}
            >
              <span aria-hidden="true">▶</span> {props.nextLabel ?? 'Next Level'}
            </button>
          </Show>
          <button
            type="button"
            class={props.hasNext ? 'replay-secondary-btn' : 'play-again-btn'}
            onClick={() => props.onReplay()}
          >
            <span aria-hidden="true">🔁</span> {props.replayLabel ?? 'Play Again'}
          </button>
        </div>
      </div>
    </div>
  );
}
