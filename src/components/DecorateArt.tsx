import type { JSX } from 'solid-js';
import type { TreeSlotShape } from '../decorateLevels';

export function ChristmasTreeArt(props: {
  fallen?: boolean;
  chopsDone?: number;
  chopTotal?: number;
  size?: number;
}): JSX.Element {
  return (
    <svg
      viewBox={props.fallen ? '0 0 320 180' : '0 0 240 280'}
      width={props.size ?? (props.fallen ? 320 : 240)}
      height={props.size ? (props.fallen ? props.size * 0.5625 : props.size * 1.166) : (props.fallen ? 180 : 280)}
      style={{ overflow: 'visible', display: 'block' }}
    >
      {props.fallen ? (
        <g>
          {/* Ground shadow */}
          <ellipse cx="165" cy="158" rx="135" ry="16" fill="#000" opacity="0.18" />
          {/* Fallen tree rotated ~84deg */}
          <g transform="translate(36, 138) rotate(-84)">
            {/* Trunk */}
            <rect x="-18" y="218" width="36" height="44" rx="5" fill="#7c4a21" stroke="#4a2810" stroke-width="3" />
            {/* Bottom tier */}
            <path d="M 0 112 L -96 222 L 96 222 Z" fill="#1b6b3a" stroke="#0f4725" stroke-width="3" stroke-linejoin="round" />
            {/* Middle tier */}
            <path d="M 0 64 L -76 164 L 76 164 Z" fill="#218046" stroke="#0f4725" stroke-width="3" stroke-linejoin="round" />
            {/* Top tier */}
            <path d="M 0 18 L -52 106 L 52 106 Z" fill="#2a9654" stroke="#0f4725" stroke-width="3" stroke-linejoin="round" />
            {/* Chopped notches along trunk/boughs */}
            {(props.chopsDone ?? 0) > 0 && (
              <g>
                {Array.from({ length: props.chopsDone ?? 0 }).map((_, i) => (
                  <path
                    d={`M -16 ${65 + i * 36} L 16 ${75 + i * 36}`}
                    stroke="#fef08a"
                    stroke-width="6"
                    stroke-linecap="round"
                  />
                ))}
              </g>
            )}
          </g>
          {/* Tipped pot / stump */}
          <path d="M 28 124 L 62 114 L 70 150 L 34 156 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3" stroke-linejoin="round" />
        </g>
      ) : (
        <g>
          {/* Floor shadow */}
          <ellipse cx="120" cy="264" rx="76" ry="12" fill="#000" opacity="0.2" />
          {/* Tree stand / pot */}
          <path d="M 88 228 L 152 228 L 144 264 L 96 264 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3" stroke-linejoin="round" />
          <rect x="82" y="222" width="76" height="10" rx="4" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" />
          {/* Trunk */}
          <rect x="104" y="198" width="32" height="28" rx="3" fill="#7c4a21" stroke="#4a2810" stroke-width="3" />
          {/* Bottom tier */}
          <path
            d="M 120 112 L 22 206 Q 120 218 218 206 Z"
            fill="#1b6b3a"
            stroke="#0f4725"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          {/* Middle tier */}
          <path
            d="M 120 62 L 38 152 Q 120 164 202 152 Z"
            fill="#218046"
            stroke="#0f4725"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          {/* Top tier */}
          <path
            d="M 120 16 L 58 98 Q 120 108 182 98 Z"
            fill="#2a9654"
            stroke="#0f4725"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          {/* Subtle needle highlights */}
          <path d="M 92 66 Q 120 74 148 66" fill="none" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round" opacity="0.4" />
          <path d="M 68 126 Q 120 138 172 126" fill="none" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round" opacity="0.35" />
          <path d="M 52 184 Q 120 198 188 184" fill="none" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round" opacity="0.3" />
        </g>
      )}
    </svg>
  );
}

export function DecorItemArt(props: {
  shape: TreeSlotShape;
  silhouette?: boolean;
  size?: number;
}): JSX.Element {
  const s = () => props.size ?? 44;

  const renderShape = (sil: boolean): JSX.Element => {
    const strokeCol = sil ? '#fef08a' : '#1e293b';
    const dash = sil ? '4 3' : undefined;
    const fillOpacity = sil ? 0.16 : 1;

    switch (props.shape) {
      case 'star':
        return (
          <path
            d="M 32 5 L 39.5 21 L 57 23.5 L 44 36 L 47.5 54 L 32 45.5 L 16.5 54 L 20 36 L 7 23.5 L 24.5 21 Z"
            fill={sil ? '#fef08a' : '#facc15'}
            fill-opacity={fillOpacity}
            stroke={sil ? '#fef08a' : '#a16207'}
            stroke-width={sil ? 3 : 3}
            stroke-dasharray={dash}
            stroke-linejoin="round"
          />
        );
      case 'light_red':
      case 'light_gold':
      case 'light_blue': {
        const bulbFill =
          props.shape === 'light_red'
            ? '#ef4444'
            : props.shape === 'light_gold'
              ? '#facc15'
              : '#38bdf8';
        return (
          <g>
            <rect
              x="25"
              y="10"
              width="14"
              height="10"
              rx="2"
              fill={sil ? '#fef08a' : '#475569'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.5"
              stroke-dasharray={dash}
            />
            <path
              d="M 22 20 C 17 30 20 50 32 54 C 44 50 47 30 42 20 Z"
              fill={sil ? '#fef08a' : bulbFill}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.5"
              stroke-dasharray={dash}
            />
            {!sil && <ellipse cx="28" cy="30" rx="3" ry="6" fill="#fff" opacity="0.6" />}
          </g>
        );
      }
      case 'ball_red':
      case 'ball_gold':
      case 'ball_blue': {
        const ballFill =
          props.shape === 'ball_red'
            ? '#dc2626'
            : props.shape === 'ball_gold'
              ? '#eab308'
              : '#2563eb';
        return (
          <g>
            <path
              d="M 27 12 L 37 12 L 36 18 L 28 18 Z"
              fill={sil ? '#fef08a' : '#cbd5e1'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.2"
              stroke-dasharray={dash}
            />
            <circle
              cx="32"
              cy="37"
              r="19"
              fill={sil ? '#fef08a' : ballFill}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.8"
              stroke-dasharray={dash}
            />
            {!sil && (
              <>
                <circle cx="25" cy="29" r="4.5" fill="#fff" opacity="0.45" />
                <path d="M 16 39 Q 32 45 48 39" fill="none" stroke="#fff" stroke-width="2.5" opacity="0.55" />
              </>
            )}
          </g>
        );
      }
      case 'candy_cane':
        return (
          <g>
            <path
              d="M 38 54 L 38 24 C 38 12 20 12 20 24"
              fill="none"
              stroke={sil ? '#fef08a' : '#ffffff'}
              stroke-opacity={sil ? 0.35 : 1}
              stroke-width="11"
              stroke-linecap="round"
              stroke-dasharray={dash}
            />
            {!sil && (
              <path
                d="M 38 54 L 38 24 C 38 12 20 12 20 24"
                fill="none"
                stroke="#ef4444"
                stroke-width="11"
                stroke-linecap="round"
                stroke-dasharray="6 7"
              />
            )}
            <path
              d="M 38 54 L 38 24 C 38 12 20 12 20 24"
              fill="none"
              stroke={strokeCol}
              stroke-width={sil ? 2.5 : 2}
              stroke-dasharray={dash}
              stroke-linecap="round"
            />
          </g>
        );
      case 'bell':
        return (
          <g>
            <path
              d="M 32 10 C 20 10 17 24 15 38 L 10 46 L 54 46 L 49 38 C 47 24 44 10 32 10 Z"
              fill={sil ? '#fef08a' : '#fbbf24'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.8"
              stroke-dasharray={dash}
              stroke-linejoin="round"
            />
            <circle
              cx="32"
              cy="50"
              r="5"
              fill={sil ? '#fef08a' : '#d97706'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.2"
              stroke-dasharray={dash}
            />
          </g>
        );
      case 'bow':
        return (
          <g>
            <path
              d="M 32 30 L 12 18 L 14 40 Z"
              fill={sil ? '#fef08a' : '#ef4444'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.6"
              stroke-dasharray={dash}
              stroke-linejoin="round"
            />
            <path
              d="M 32 30 L 52 18 L 50 40 Z"
              fill={sil ? '#fef08a' : '#ef4444'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.6"
              stroke-dasharray={dash}
              stroke-linejoin="round"
            />
            <path
              d="M 28 34 L 20 54 M 36 34 L 44 54"
              stroke={sil ? '#fef08a' : '#dc2626'}
              stroke-width="5"
              stroke-linecap="round"
              stroke-dasharray={dash}
            />
            <circle
              cx="32"
              cy="30"
              r="6"
              fill={sil ? '#fef08a' : '#f87171'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.4"
              stroke-dasharray={dash}
            />
          </g>
        );
      case 'snowflake':
        return (
          <g
            stroke={sil ? '#fef08a' : '#e0f2fe'}
            stroke-width="4"
            stroke-linecap="round"
            stroke-dasharray={dash}
            opacity={sil ? 0.7 : 1}
          >
            <line x1="32" y1="8" x2="32" y2="56" />
            <line x1="11" y1="20" x2="53" y2="44" />
            <line x1="53" y1="20" x2="11" y2="44" />
            <circle cx="32" cy="32" r="5" fill={sil ? '#fef08a' : '#7dd3fc'} fill-opacity={fillOpacity} />
          </g>
        );
      case 'gingerbread':
        return (
          <g>
            <circle
              cx="32"
              cy="18"
              r="10"
              fill={sil ? '#fef08a' : '#b45309'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.5"
              stroke-dasharray={dash}
            />
            <path
              d="M 16 29 L 48 29 L 42 42 L 46 56 L 36 56 L 32 45 L 28 56 L 18 56 L 22 42 Z"
              fill={sil ? '#fef08a' : '#b45309'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.5"
              stroke-dasharray={dash}
              stroke-linejoin="round"
            />
            {!sil && (
              <>
                <circle cx="28.5" cy="17" r="1.6" fill="#fff" />
                <circle cx="35.5" cy="17" r="1.6" fill="#fff" />
                <circle cx="32" cy="34" r="2" fill="#ef4444" />
                <circle cx="32" cy="41" r="2" fill="#22c55e" />
              </>
            )}
          </g>
        );
      case 'broken_ball':
        return (
          <g>
            <path
              d="M 27 12 L 37 12 L 36 18 L 28 18 Z"
              fill={sil ? '#fef08a' : '#cbd5e1'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.2"
              stroke-dasharray={dash}
            />
            <path
              d="M 32 18 A 19 19 0 1 0 50 42 L 38 38 L 43 30 L 32 28 Z"
              fill={sil ? '#fef08a' : '#dc2626'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.8"
              stroke-dasharray={dash}
              stroke-linejoin="round"
            />
            {!sil && <path d="M 32 28 L 36 34 L 29 42" fill="none" stroke="#fef08a" stroke-width="2" />}
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 64 64" width={s()} height={s()} style={{ overflow: 'visible', display: 'block' }}>
      {renderShape(Boolean(props.silhouette))}
    </svg>
  );
}

export function DecorateTileArt(): JSX.Element {
  return (
    <svg viewBox="0 0 64 64" class="tile-art">
      <rect x="27" y="47" width="10" height="9" rx="2" fill="#7c4a21" stroke="#4a2810" stroke-width="2" />
      <path d="M 32 10 L 12 48 L 52 48 Z" fill="#16a34a" stroke="#14532d" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M 32 4 L 35 11 L 42 12 L 37 17 L 38 24 L 32 20 L 26 24 L 27 17 L 22 12 L 29 11 Z" fill="#facc15" stroke="#a16207" stroke-width="1.5" />
      <circle cx="26" cy="34" r="4" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.5" />
      <circle cx="38" cy="40" r="4" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.5" />
      <circle cx="33" cy="27" r="3.5" fill="#facc15" stroke="#854d0e" stroke-width="1.5" />
    </svg>
  );
}
