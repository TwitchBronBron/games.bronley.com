import type { JSX } from 'solid-js';
import type { DecorateStageKind, LivingRoomTheme, TreeSlotShape } from '../decorateLevels';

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
    const strokeCol = sil ? '#fde047' : '#1e293b';
    const dash = sil ? '4 3' : undefined;
    const fillOpacity = sil ? 0.04 : 1;

    switch (props.shape) {
      case 'star':
        return (
          <path
            d="M 32 5 L 39.5 21 L 57 23.5 L 44 36 L 47.5 54 L 32 45.5 L 16.5 54 L 20 36 L 7 23.5 L 24.5 21 Z"
            fill={sil ? '#fef08a' : '#facc15'}
            fill-opacity={fillOpacity}
            stroke={sil ? '#fde047' : '#a16207'}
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
          <g>
            {/* Dark navy outline only on the actual item so it pops in the tray */}
            {!sil && (
              <g stroke="#0c4a6e" stroke-width="7" stroke-linecap="round">
                <line x1="32" y1="8" x2="32" y2="56" />
                <line x1="11" y1="20" x2="53" y2="44" />
                <line x1="53" y1="20" x2="11" y2="44" />
              </g>
            )}
            <g
              stroke={sil ? '#fef08a' : '#38bdf8'}
              stroke-width="4"
              stroke-linecap="round"
              stroke-dasharray={dash}
              opacity={sil ? 0.85 : 1}
            >
              <line x1="32" y1="8" x2="32" y2="56" />
              <line x1="11" y1="20" x2="53" y2="44" />
              <line x1="53" y1="20" x2="11" y2="44" />
              <circle
                cx="32"
                cy="32"
                r="6"
                fill={sil ? '#fef08a' : '#0284c7'}
                fill-opacity={fillOpacity}
                stroke={sil ? '#fef08a' : '#0c4a6e'}
                stroke-width="2"
              />
            </g>
          </g>
        );
      case 'wreath':
        return (
          <g>
            <circle
              cx="32"
              cy="33"
              r="19"
              fill="none"
              stroke={sil ? '#fef08a' : '#14532d'}
              stroke-width="11"
              stroke-dasharray={dash}
              stroke-opacity={sil ? 0.45 : 1}
            />
            {!sil && (
              <>
                <circle cx="32" cy="33" r="19" fill="none" stroke="#16a34a" stroke-width="7.5" />
                {/* Red berries */}
                <circle cx="15" cy="30" r="2.8" fill="#ef4444" />
                <circle cx="49" cy="30" r="2.8" fill="#ef4444" />
                <circle cx="22" cy="48" r="2.8" fill="#ef4444" />
                <circle cx="42" cy="48" r="2.8" fill="#ef4444" />
                {/* Top red bow */}
                <path d="M 32 14 L 22 8 L 24 19 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.5" />
                <path d="M 32 14 L 42 8 L 40 19 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.5" />
                <circle cx="32" cy="14" r="3.5" fill="#dc2626" />
              </>
            )}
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
      case 'santa_ornament':
        return (
          <g>
            {/* Gold hanger cap */}
            <rect
              x="27"
              y="6"
              width="10"
              height="7"
              rx="2"
              fill={sil ? '#fef08a' : '#facc15'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2"
              stroke-dasharray={dash}
            />
            {/* Santa hat & face bauble */}
            <circle
              cx="32"
              cy="37"
              r="19"
              fill={sil ? '#fef08a' : '#fed7aa'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.6"
              stroke-dasharray={dash}
            />
            <path
              d="M 14 31 Q 32 10 50 31 Z"
              fill={sil ? '#fef08a' : '#dc2626'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.4"
              stroke-dasharray={dash}
              stroke-linejoin="round"
            />
            <rect
              x="13"
              y="28"
              width="38"
              height="7"
              rx="3.5"
              fill={sil ? '#fef08a' : '#f8fafc'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2"
              stroke-dasharray={dash}
            />
            <path
              d="M 14 39 Q 32 62 50 39 Q 32 45 14 39 Z"
              fill={sil ? '#fef08a' : '#f8fafc'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.2"
              stroke-dasharray={dash}
            />
            {!sil && (
              <>
                <circle cx="26" cy="36" r="2" fill="#1e293b" />
                <circle cx="38" cy="36" r="2" fill="#1e293b" />
                <circle cx="32" cy="40" r="3" fill="#f87171" />
              </>
            )}
          </g>
        );
      case 'blanket':
        return (
          <g>
            <rect
              x="10"
              y="18"
              width="44"
              height="28"
              rx="6"
              fill={sil ? '#fef08a' : '#dc2626'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.6"
              stroke-dasharray={dash}
            />
            {!sil && (
              <>
                <line x1="12" y1="27" x2="52" y2="27" stroke="#16a34a" stroke-width="5" />
                <line x1="12" y1="37" x2="52" y2="37" stroke="#facc15" stroke-width="3" />
                <path d="M 14 46 L 14 52 M 24 46 L 24 52 M 34 46 L 34 52 M 44 46 L 44 52" stroke="#f8fafc" stroke-width="2.5" stroke-linecap="round" />
              </>
            )}
          </g>
        );
      case 'pillow':
        return (
          <g>
            <path
              d="M 14 16 Q 32 12 50 16 Q 54 32 50 48 Q 32 52 14 48 Q 10 32 14 16 Z"
              fill={sil ? '#fef08a' : '#16a34a'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.6"
              stroke-dasharray={dash}
              stroke-linejoin="round"
            />
            {!sil && (
              <>
                <circle cx="32" cy="32" r="7" fill="#ef4444" stroke="#f8fafc" stroke-width="2" />
                <circle cx="32" cy="32" r="2.5" fill="#facc15" />
              </>
            )}
          </g>
        );
      case 'santa_picture':
        return (
          <g>
            <rect
              x="12"
              y="10"
              width="40"
              height="44"
              rx="4"
              fill={sil ? '#fef08a' : '#78350f'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.8"
              stroke-dasharray={dash}
            />
            {!sil && (
              <>
                <rect x="17" y="15" width="30" height="34" rx="2" fill="#e0f2fe" />
                <circle cx="32" cy="33" r="10" fill="#fed7aa" />
                <path d="M 22 29 Q 32 16 42 29 Z" fill="#dc2626" />
                <rect x="21" y="27" width="22" height="4" rx="2" fill="#f8fafc" />
                <path d="M 22 34 Q 32 47 42 34 Z" fill="#f8fafc" />
              </>
            )}
          </g>
        );
      case 'mistletoe':
        return (
          <g>
            <path
              d="M 32 14 Q 16 24 14 40 Q 26 42 32 28 Q 38 42 50 40 Q 48 24 32 14 Z"
              fill={sil ? '#fef08a' : '#16a34a'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.6"
              stroke-dasharray={dash}
              stroke-linejoin="round"
            />
            {!sil && (
              <>
                <circle cx="28" cy="40" r="3.5" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.2" />
                <circle cx="36" cy="40" r="3.5" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.2" />
                <circle cx="32" cy="45" r="3.5" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.2" />
                <path d="M 26 14 L 38 14 L 32 20 Z" fill="#ef4444" />
              </>
            )}
          </g>
        );
      case 'stocking':
        return (
          <g>
            <path
              d="M 22 10 L 42 10 L 42 36 L 52 44 C 55 52 46 56 38 52 L 22 42 Z"
              fill={sil ? '#fef08a' : '#dc2626'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.6"
              stroke-dasharray={dash}
              stroke-linejoin="round"
            />
            {!sil && (
              <rect x="19" y="8" width="26" height="9" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8" />
            )}
          </g>
        );
      case 'garland':
        return (
          <g>
            <path
              d="M 8 24 Q 32 46 56 24"
              fill="none"
              stroke={sil ? '#fef08a' : '#14532d'}
              stroke-opacity={sil ? 0.65 : 1}
              stroke-width="11"
              stroke-linecap="round"
              stroke-dasharray={dash}
            />
            {!sil && (
              <>
                <path d="M 8 24 Q 32 46 56 24" fill="none" stroke="#16a34a" stroke-width="7.5" stroke-linecap="round" />
                <circle cx="20" cy="31" r="3" fill="#ef4444" />
                <circle cx="32" cy="35" r="3.2" fill="#facc15" />
                <circle cx="44" cy="31" r="3" fill="#ef4444" />
              </>
            )}
          </g>
        );
      case 'cookie_plate':
        return (
          <g>
            <ellipse
              cx="32"
              cy="40"
              rx="23"
              ry="11"
              fill={sil ? '#fef08a' : '#f8fafc'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.6"
              stroke-dasharray={dash}
            />
            {!sil && (
              <>
                <circle cx="25" cy="38" r="6" fill="#b45309" stroke="#78350f" stroke-width="1.5" />
                <circle cx="39" cy="39" r="6" fill="#d97706" stroke="#78350f" stroke-width="1.5" />
                <circle cx="32" cy="32" r="5.5" fill="#b45309" stroke="#78350f" stroke-width="1.5" />
                <circle cx="24" cy="37" r="1.2" fill="#1e293b" />
                <circle cx="33" cy="31" r="1.2" fill="#ef4444" />
              </>
            )}
          </g>
        );
      case 'mug':
        return (
          <g>
            <rect
              x="18"
              y="22"
              width="24"
              height="28"
              rx="4"
              fill={sil ? '#fef08a' : '#dc2626'}
              fill-opacity={fillOpacity}
              stroke={strokeCol}
              stroke-width="2.6"
              stroke-dasharray={dash}
            />
            <path
              d="M 42 27 C 52 27 52 43 42 43"
              fill="none"
              stroke={sil ? '#fef08a' : '#dc2626'}
              stroke-opacity={fillOpacity}
              stroke-width="4.5"
              stroke-dasharray={dash}
            />
            {!sil && (
              <>
                <ellipse cx="30" cy="22" rx="11" ry="3.5" fill="#78350f" />
                <circle cx="27" cy="21" r="2.8" fill="#f8fafc" />
                <circle cx="33" cy="21" r="2.5" fill="#f8fafc" />
                <path d="M 25 14 Q 23 9 26 5 M 35 14 Q 33 9 36 5" fill="none" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round" />
              </>
            )}
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 64 64"
      width={s()}
      height={s()}
      style={{
        overflow: 'visible',
        display: 'block',
        filter: props.silhouette
          ? 'drop-shadow(0 0 1.5px rgba(15, 23, 42, 0.95))'
          : undefined,
      }}
    >
      {renderShape(Boolean(props.silhouette))}
    </svg>
  );
}

export function RunningDogArt(props: {
  size?: number;
  flip?: boolean;
  stepPhase?: number;
  woof?: boolean;
}): JSX.Element {
  const s = () => props.size ?? 135;
  const legAngle = () => Math.sin((props.stepPhase ?? 0) * 1.4) * 26;
  const tailWag = () => Math.sin((props.stepPhase ?? 0) * 2.2) * 18;
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {props.woof && (
        <div class="decorate-santa-oops" aria-hidden="true">
          WOOF! 🐾
        </div>
      )}
      <svg
        viewBox="0 0 140 110"
        width={s()}
        height={s() * 0.78}
        style={{
          transform: props.flip ? 'scaleX(-1)' : undefined,
          overflow: 'visible',
          display: 'block',
        }}
      >
        <path
          d="M 30 56 Q 12 36 20 26"
          fill="none"
          stroke="#92400e"
          stroke-width="9"
          stroke-linecap="round"
          style={{ transform: `rotate(${tailWag()}deg)`, 'transform-origin': '30px 56px' }}
        />
        <rect
          x="34"
          y="72"
          width="12"
          height="26"
          rx="5"
          fill="#b45309"
          stroke="#451a03"
          stroke-width="2"
          style={{ transform: `rotate(${-legAngle()}deg)`, 'transform-origin': '40px 72px' }}
        />
        <rect
          x="84"
          y="72"
          width="12"
          height="26"
          rx="5"
          fill="#d97706"
          stroke="#451a03"
          stroke-width="2"
          style={{ transform: `rotate(${legAngle()}deg)`, 'transform-origin': '90px 72px' }}
        />
        <ellipse cx="64" cy="62" rx="36" ry="20" fill="#d97706" stroke="#451a03" stroke-width="2.8" />
        <rect x="86" y="42" width="12" height="24" rx="5" fill="#dc2626" stroke="#7f1d1d" stroke-width="2" />
        <circle cx="96" cy="64" r="4" fill="#facc15" />
        <circle cx="104" cy="40" r="20" fill="#f59e0b" stroke="#451a03" stroke-width="2.8" />
        <ellipse cx="92" cy="42" rx="8" ry="15" transform="rotate(15 92 42)" fill="#92400e" stroke="#451a03" stroke-width="2" />
        <ellipse cx="121" cy="44" rx="10" ry="8" fill="#fef3c7" stroke="#451a03" stroke-width="2" />
        <circle cx="127" cy="40" r="4" fill="#1e293b" />
        <path d="M 118 50 Q 122 58 126 50" fill="#f472b6" stroke="#be185d" stroke-width="1.5" />
        <circle cx="109" cy="34" r="3" fill="#1e293b" />
      </svg>
    </div>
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

const SANTA_PRESENTS = [
  { box: '#22c55e', stroke: '#14532d', ribbon: '#facc15' },
  { box: '#3b82f6', stroke: '#1e3a8a', ribbon: '#ef4444' },
  { box: '#facc15', stroke: '#854d0e', ribbon: '#dc2626' },
  { box: '#a855f7', stroke: '#581c87', ribbon: '#f8fafc' },
  { box: '#ef4444', stroke: '#7f1d1d', ribbon: '#22c55e' },
];

export function WrappedPresentArt(props: { presentIndex: number; size?: number }): JSX.Element {
  const s = () => props.size ?? 44;
  const gift = () => SANTA_PRESENTS[props.presentIndex % SANTA_PRESENTS.length];
  return (
    <svg viewBox="0 0 44 44" width={s()} height={s()} style={{ display: 'block', overflow: 'visible' }}>
      <rect x="5" y="10" width="34" height="30" rx="4" fill={gift().box} stroke={gift().stroke} stroke-width="2.5" />
      <line x1="22" y1="10" x2="22" y2="40" stroke={gift().ribbon} stroke-width="4" />
      <line x1="5" y1="25" x2="39" y2="25" stroke={gift().ribbon} stroke-width="4" />
      <path d="M 15 10 Q 22 1 29 10" fill="none" stroke={gift().ribbon} stroke-width="3" />
    </svg>
  );
}

export function SantaFullBodyArt(props: {
  size?: number;
  flip?: boolean;
  oops?: boolean;
  presentIndex?: number | null;
  stepPhase?: number;
}): JSX.Element {
  const s = () => props.size ?? 120;
  const gift = () =>
    props.presentIndex != null
      ? SANTA_PRESENTS[props.presentIndex % SANTA_PRESENTS.length]
      : null;
  const legAngle = () => Math.sin(props.stepPhase ?? 0) * 20;
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {props.oops && (
        <div class="decorate-santa-oops" aria-hidden="true">
          OOPS! 😅
        </div>
      )}
      <svg
        viewBox="0 0 130 150"
        width={s() * 0.87}
        height={s()}
        style={{
          transform: props.flip ? 'scaleX(-1)' : undefined,
          overflow: 'visible',
          display: 'block',
        }}
      >
        {/* Classic dark boots */}
        <g style={{ transform: `rotate(${legAngle()}deg)`, 'transform-origin': '42px 122px' }}>
          <rect x="34" y="122" width="16" height="18" rx="5" fill="#1e293b" stroke="#475569" stroke-width="1.5" />
          <rect x="32" y="134" width="22" height="9" rx="4" fill="#0f172a" stroke="#475569" stroke-width="1.5" />
        </g>
        <g style={{ transform: `rotate(${-legAngle()}deg)`, 'transform-origin': '66px 122px' }}>
          <rect x="58" y="122" width="16" height="18" rx="5" fill="#1e293b" stroke="#475569" stroke-width="1.5" />
          <rect x="56" y="134" width="22" height="9" rx="4" fill="#0f172a" stroke="#475569" stroke-width="1.5" />
        </g>
        {/* Coat body */}
        <ellipse cx="54" cy="92" rx="26" ry="34" fill="#dc2626" stroke="#7f1d1d" stroke-width="3" />
        {/* Belt & buckle */}
        <rect x="29" y="92" width="50" height="10" rx="3" fill="#1e293b" />
        <rect x="52" y="90" width="14" height="14" rx="2" fill="#facc15" stroke="#854d0e" stroke-width="2" />
        {/* White coat trim */}
        <rect x="32" y="116" width="44" height="10" rx="4" fill="#f8fafc" />
        {/* Head & beard */}
        <circle cx="56" cy="44" r="17" fill="#fed7aa" stroke="#9a3412" stroke-width="2" />
        <path d="M 40 46 Q 56 78 74 48 Q 62 52 40 46 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
        {/* Eyes (wide when oops!) & rosy nose */}
        {props.oops ? (
          <>
            <circle cx="61" cy="39" r="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.5" />
            <circle cx="62" cy="39" r="1.8" fill="#1e293b" />
          </>
        ) : (
          <circle cx="61" cy="40" r="2.2" fill="#1e293b" />
        )}
        <circle cx="67" cy="44" r="3.5" fill="#f87171" />
        {/* Santa Hat */}
        <path d="M 38 35 Q 54 10 74 35 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" />
        <path d="M 38 34 Q 28 24 26 36" fill="none" stroke="#dc2626" stroke-width="9" stroke-linecap="round" />
        <circle cx="25" cy="37" r="6" fill="#f8fafc" />
        <rect x="36" y="31" width="40" height="8" rx="4" fill="#f8fafc" />
        {/* Single wrapped gift carried in front (or empty-handed on return trip!) */}
        {gift() ? (
          <>
            <rect
              x="76"
              y="66"
              width="34"
              height="32"
              rx="4"
              fill={gift()!.box}
              stroke={gift()!.stroke}
              stroke-width="2.5"
            />
            <line x1="93" y1="66" x2="93" y2="98" stroke={gift()!.ribbon} stroke-width="4" />
            <line x1="76" y1="82" x2="110" y2="82" stroke={gift()!.ribbon} stroke-width="4" />
            <path d="M 86 66 Q 93 56 100 66" fill="none" stroke={gift()!.ribbon} stroke-width="3" />
            <path d="M 54 78 Q 68 88 82 86" fill="none" stroke="#dc2626" stroke-width="11" stroke-linecap="round" />
            <circle cx="84" cy="86" r="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
          </>
        ) : (
          <>
            <path d="M 54 76 Q 66 92 74 102" fill="none" stroke="#dc2626" stroke-width="11" stroke-linecap="round" />
            <circle cx="75" cy="103" r="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
          </>
        )}
      </svg>
    </div>
  );
}

export function LivingRoomBackdrop(props: { room: LivingRoomTheme }): JSX.Element {
  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      class="decorate-room-bg"
      aria-hidden="true"
    >
      {props.room === 'fireplace' && (
        <g>
          {/* Warm wall & wood floor */}
          <rect width="400" height="390" fill="#7c2d12" />
          <rect y="390" width="400" height="110" fill="#9a5b25" />
          {/* Brick Fireplace */}
          <rect x="20" y="185" width="135" height="205" rx="4" fill="#991b1b" stroke="#450a0a" stroke-width="3" />
          <rect x="12" y="175" width="150" height="16" rx="4" fill="#78350f" stroke="#451a03" stroke-width="2.5" />
          {/* Hearth opening & fire */}
          <path d="M 44 390 L 44 265 A 44 44 0 0 1 132 265 L 132 390 Z" fill="#1c1917" />
          <ellipse cx="88" cy="365" rx="30" ry="10" fill="#78350f" />
          <path d="M 68 364 Q 88 300 108 364 Z" fill="#f97316" />
          <path d="M 76 364 Q 88 320 100 364 Z" fill="#facc15" />
          {/* Firewood stack */}
          <circle cx="348" cy="374" r="12" fill="#92400e" stroke="#451a03" stroke-width="2" />
          <circle cx="370" cy="374" r="12" fill="#78350f" stroke="#451a03" stroke-width="2" />
          <circle cx="359" cy="355" r="12" fill="#b45309" stroke="#451a03" stroke-width="2" />
        </g>
      )}
      {props.room === 'parlor' && (
        <g>
          {/* Parlor wallpaper & rug */}
          <rect width="400" height="390" fill="#1e3a8a" />
          <rect y="390" width="400" height="110" fill="#4c4682" />
          <ellipse cx="200" cy="442" rx="165" ry="34" fill="#991b1b" opacity="0.7" />
          {/* Arched snowy window */}
          <path d="M 35 280 L 35 120 A 60 60 0 0 1 155 120 L 155 280 Z" fill="#0f172a" stroke="#e2e8f0" stroke-width="8" />
          <line x1="95" y1="60" x2="95" y2="280" stroke="#e2e8f0" stroke-width="5" />
          <line x1="35" y1="185" x2="155" y2="185" stroke="#e2e8f0" stroke-width="5" />
          <circle cx="62" cy="110" r="3" fill="#fff" opacity="0.8" />
          <circle cx="122" cy="145" r="4" fill="#fff" opacity="0.8" />
          <circle cx="72" cy="220" r="3.5" fill="#fff" opacity="0.8" />
          <circle cx="132" cy="240" r="3" fill="#fff" opacity="0.8" />
        </g>
      )}
      {props.room === 'cabin' && (
        <g>
          {/* Log cabin walls */}
          <rect width="400" height="390" fill="#78350f" />
          <line x1="0" y1="70" x2="400" y2="70" stroke="#451a03" stroke-width="4" />
          <line x1="0" y1="140" x2="400" y2="140" stroke="#451a03" stroke-width="4" />
          <line x1="0" y1="210" x2="400" y2="210" stroke="#451a03" stroke-width="4" />
          <line x1="0" y1="280" x2="400" y2="280" stroke="#451a03" stroke-width="4" />
          <rect y="390" width="400" height="110" fill="#785c42" />
          {/* Cast-iron wood / propane stove */}
          <rect x="48" y="60" width="14" height="190" fill="#334155" />
          <rect x="28" y="245" width="70" height="105" rx="10" fill="#1e293b" stroke="#475569" stroke-width="4" />
          <rect x="42" y="274" width="42" height="34" rx="5" fill="#f97316" stroke="#334155" stroke-width="3" />
          <rect x="48" y="284" width="30" height="18" rx="3" fill="#fde047" />
          {/* Cozy propane heater on right */}
          <rect x="326" y="290" width="46" height="86" rx="10" fill="#dc2626" stroke="#7f1d1d" stroke-width="3" />
          <rect x="334" y="304" width="30" height="32" rx="4" fill="#38bdf8" opacity="0.85" />
        </g>
      )}
      {props.room === 'outdoor' && (
        <g>
          {/* Starry winter night sky */}
          <rect width="400" height="400" fill="#0f172a" />
          <rect width="400" height="260" fill="#1e293b" opacity="0.55" />
          {/* Moon */}
          <circle cx="332" cy="76" r="24" fill="#fef08a" opacity="0.92" />
          <circle cx="342" cy="70" r="20" fill="#0f172a" opacity="0.85" />
          {/* Twinkling stars */}
          <circle cx="46" cy="48" r="2.2" fill="#f8fafc" opacity="0.9" />
          <circle cx="118" cy="34" r="1.8" fill="#fef08a" opacity="0.85" />
          <circle cx="186" cy="64" r="2.5" fill="#f8fafc" opacity="0.8" />
          <circle cx="254" cy="42" r="2" fill="#e2e8f0" opacity="0.9" />
          <circle cx="82" cy="108" r="1.8" fill="#f8fafc" opacity="0.75" />
          <circle cx="222" cy="116" r="2" fill="#fef08a" opacity="0.7" />
          <circle cx="290" cy="134" r="1.6" fill="#f8fafc" opacity="0.8" />
          {/* Distant snowy hills & evergreens */}
          <path d="M 0 402 Q 110 356 220 394 Q 320 360 400 394 L 400 420 L 0 420 Z" fill="#1e3a8a" opacity="0.65" />
          <polygon points="36,386 54,326 72,386" fill="#0f3d2e" />
          <polygon points="334,390 354,324 374,390" fill="#0f3d2e" />
          <polygon points="356,396 372,346 388,396" fill="#14532d" />
          {/* Snowy front yard */}
          <rect y="402" width="400" height="98" fill="#e2e8f0" />
          <path d="M 0 406 Q 100 390 210 406 Q 315 392 400 406 L 400 500 L 0 500 Z" fill="#f8fafc" />
          {/* Gentle snowfall */}
          <circle cx="34" cy="164" r="3" fill="#ffffff" opacity="0.75" />
          <circle cx="144" cy="150" r="2.5" fill="#ffffff" opacity="0.7" />
          <circle cx="272" cy="186" r="3.2" fill="#ffffff" opacity="0.75" />
          <circle cx="364" cy="212" r="2.8" fill="#ffffff" opacity="0.7" />
          <circle cx="66" cy="248" r="2.6" fill="#ffffff" opacity="0.65" />
          <circle cx="318" cy="264" r="3" fill="#ffffff" opacity="0.7" />
        </g>
      )}
    </svg>
  );
}

export function SantaRoofArt(props: {
  size?: number;
  flip?: boolean;
  oops?: boolean;
  santaInSleigh?: boolean;
  reindeerPose?: 'idle' | 'rear' | 'slam';
}): JSX.Element {
  const s = () => props.size ?? 170;
  const showSanta = () => props.santaInSleigh ?? true;
  const pose = () => props.reindeerPose ?? 'idle';
  const reindeerTransform = () => {
    if (pose() === 'rear') return 'translate(0px, -6px) rotate(-14deg)';
    if (pose() === 'slam') return 'translate(0px, 3px)';
    return undefined;
  };
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {props.oops && (
        <div class="decorate-santa-oops" aria-hidden="true">
          OOPS! 😅
        </div>
      )}
      <svg
        viewBox="0 0 180 130"
        width={s() * 1.38}
        height={s()}
        style={{
          transform: props.flip ? 'scaleX(-1)' : undefined,
          overflow: 'visible',
          display: 'block',
        }}
      >
      {/* Reindeer leading Santa */}
      <g
        style={{
          transform: reindeerTransform(),
          'transform-origin': '118px 104px',
          transition: 'transform 0.12s ease-out',
        }}
      >
        <ellipse cx="132" cy="84" rx="24" ry="15" fill="#92400e" stroke="#451a03" stroke-width="2.5" />
        <rect x="116" y="96" width="6" height="22" rx="2" fill="#78350f" />
        <rect
          x="142"
          y="96"
          width="6"
          height="22"
          rx="2"
          fill="#78350f"
          style={{
            transform: pose() === 'rear' ? 'rotate(-26deg)' : undefined,
            'transform-origin': '145px 96px',
            transition: 'transform 0.12s ease-out',
          }}
        />
        <circle cx="152" cy="64" r="12" fill="#92400e" stroke="#451a03" stroke-width="2.5" />
        {/* Antlers */}
        <path d="M 148 52 L 142 36 M 154 52 L 160 36 M 144 43 L 138 40 M 158 43 L 164 40" stroke="#78350f" stroke-width="3" stroke-linecap="round" />
        {/* Rudolph red nose */}
        <circle cx="164" cy="66" r="4.5" fill="#ef4444" />
      </g>
      {pose() === 'slam' && (
        <g stroke="#f8fafc" stroke-width="2.5" stroke-linecap="round" opacity="0.9">
          <line x1="134" y1="118" x2="124" y2="114" />
          <line x1="156" y1="118" x2="166" y2="114" />
          <line x1="145" y1="121" x2="145" y2="126" />
        </g>
      )}
      {/* Reins */}
      <line x1="90" y1="74" x2="144" y2="68" stroke="#facc15" stroke-width="2.5" />
      {/* Big toy bag in the back of the sleigh */}
      <g>
        {/* Little toys/gifts peeking out */}
        <rect x="24" y="42" width="12" height="12" rx="2" fill="#22c55e" stroke="#14532d" stroke-width="1.5" transform="rotate(-14 30 48)" />
        <rect x="35" y="40" width="11" height="12" rx="2" fill="#3b82f6" stroke="#1e3a8a" stroke-width="1.5" transform="rotate(10 40 46)" />
        {/* Bulging sack */}
        <path
          d="M 22 86 C 16 74 18 54 31 52 L 42 52 C 52 56 52 76 46 86 Z"
          fill="#b45309"
          stroke="#451a03"
          stroke-width="2.5"
          stroke-linejoin="round"
        />
        {/* Tied sack neck & gold ribbon */}
        <path d="M 28 52 Q 36 46 44 52" fill="#b45309" stroke="#451a03" stroke-width="2" />
        <rect x="29" y="51" width="14" height="4" rx="2" fill="#facc15" />
      </g>
      {/* Mini sleigh + Santa */}
      <path d="M 22 96 L 86 96 C 98 96 102 82 94 78 L 84 88 L 28 88 L 24 72 L 16 74 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M 14 106 L 96 106 Q 106 106 108 98" fill="none" stroke="#facc15" stroke-width="4" stroke-linecap="round" />
      {showSanta() && (
        <>
          {/* Coat, belt & buckle */}
          <ellipse cx="58" cy="68" rx="18" ry="20" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" />
          <rect x="41" y="69" width="34" height="7" rx="2" fill="#1e293b" />
          <rect x="57" y="67" width="10" height="10" rx="2" fill="#facc15" stroke="#854d0e" stroke-width="1.5" />
          {/* Head & beard */}
          <circle cx="60" cy="40" r="12" fill="#fed7aa" stroke="#9a3412" stroke-width="2" />
          <path d="M 49 42 Q 60 63 72 43 Q 64 46 49 42 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
          {/* Eye & rosy nose */}
          {props.oops ? (
            <>
              <circle cx="63" cy="37" r="3" fill="#ffffff" stroke="#1e293b" stroke-width="1.2" />
              <circle cx="64" cy="37" r="1.4" fill="#1e293b" />
            </>
          ) : (
            <circle cx="63" cy="37" r="1.7" fill="#1e293b" />
          )}
          <circle cx="68" cy="40" r="2.6" fill="#f87171" />
          {/* Santa Hat */}
          <path d="M 47 34 Q 58 16 73 34 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2" />
          <path d="M 47 33 Q 40 26 39 35" fill="none" stroke="#dc2626" stroke-width="6.5" stroke-linecap="round" />
          <circle cx="38" cy="35" r="4.5" fill="#f8fafc" />
          <rect x="45" y="30" width="30" height="6" rx="3" fill="#f8fafc" />
        </>
      )}
    </svg>
    </div>
  );
}

export function DecorateStageArt(props: {
  stageKind: DecorateStageKind;
  fallen?: boolean;
  size?: number;
  variant?: number;
}): JSX.Element {
  const s = () => props.size ?? 330;

  if (props.stageKind === 'tree') {
    return <ChristmasTreeArt fallen={props.fallen} size={s()} />;
  }

  const isHouse = () => props.stageKind === 'house';
  const houseKind = () => (props.variant ?? 0) % 4;

  return (
    <svg
      viewBox={isHouse() ? '0 0 260 340' : '0 0 260 300'}
      width={s()}
      height={isHouse() ? s() * 1.31 : s() * 1.15}
      style={{ overflow: 'visible', display: 'block' }}
    >
      {props.stageKind === 'house' && houseKind() === 0 && (
        /* 0: Cul-de-sac Ranch House with attached garage & neighbor houses in bg */
        <g>
          {/* Background cul-de-sac neighbor houses */}
          <g opacity="0.55">
            <rect x="-18" y="138" width="52" height="58" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="2" />
            <polygon points="-24,140 8,110 40,140" fill="#334155" />
            <rect x="0" y="154" width="14" height="16" fill="#fef08a" />
            <rect x="226" y="142" width="52" height="56" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="2" />
            <polygon points="220,144 252,114 284,144" fill="#475569" />
            <rect x="242" y="156" width="14" height="16" fill="#fef08a" />
          </g>
          {/* Chimney */}
          <rect x="176" y="24" width="32" height="96" rx="3" fill="#991b1b" stroke="#450a0a" stroke-width="3" />
          <rect x="171" y="18" width="42" height="10" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
          {/* Wide single-story Ranch body + attached garage */}
          <rect x="14" y="172" width="232" height="152" rx="5" fill="#fef3c7" stroke="#92400e" stroke-width="3.5" />
          {/* Clapboard siding lines */}
          <line x1="16" y1="200" x2="244" y2="200" stroke="#fde68a" stroke-width="2" />
          <line x1="16" y1="226" x2="244" y2="226" stroke="#fde68a" stroke-width="2" />
          <line x1="16" y1="252" x2="244" y2="252" stroke="#fde68a" stroke-width="2" />
          {/* Wide low-pitched ranch roof */}
          <path d="M 4 176 L 130 96 L 256 176 Z" fill="#991b1b" stroke="#450a0a" stroke-width="3.5" stroke-linejoin="round" />
          <path d="M 4 176 Q 130 96 256 176" fill="none" stroke="#f8fafc" stroke-width="10" stroke-linecap="round" />
          {/* Attached garage door on left */}
          <rect x="26" y="218" width="66" height="106" rx="4" fill="#f8fafc" stroke="#94a3b8" stroke-width="3" />
          <line x1="28" y1="244" x2="90" y2="244" stroke="#cbd5e1" stroke-width="2.5" />
          <line x1="28" y1="270" x2="90" y2="270" stroke="#cbd5e1" stroke-width="2.5" />
          <line x1="28" y1="296" x2="90" y2="296" stroke="#cbd5e1" stroke-width="2.5" />
          {/* Front door */}
          <rect x="112" y="232" width="40" height="92" rx="4" fill="#7c2d12" stroke="#451a03" stroke-width="3" />
          <circle cx="144" cy="278" r="3.5" fill="#facc15" />
          {/* Wide picture window */}
          <rect x="168" y="204" width="64" height="54" rx="4" fill="#38bdf8" stroke="#78350f" stroke-width="3" />
          <line x1="190" y1="204" x2="190" y2="258" stroke="#78350f" stroke-width="2.5" />
          <line x1="210" y1="204" x2="210" y2="258" stroke="#78350f" stroke-width="2.5" />
        </g>
      )}
      {props.stageKind === 'house' && houseKind() === 1 && (
        /* 1: Frosty 3-Story Townhome with Stoop & Icicles */
        <g>
          {/* Adjacent townhomes peeking on sides */}
          <rect x="10" y="128" width="50" height="196" fill="#475569" stroke="#1e293b" stroke-width="2.5" opacity="0.7" />
          <polygon points="6,130 35,96 64,130" fill="#1e293b" opacity="0.7" />
          <rect x="200" y="128" width="50" height="196" fill="#64748b" stroke="#1e293b" stroke-width="2.5" opacity="0.7" />
          <polygon points="196,130 225,96 254,130" fill="#1e293b" opacity="0.7" />
          {/* Chimney */}
          <rect x="172" y="22" width="28" height="58" rx="3" fill="#475569" stroke="#1e293b" stroke-width="3" />
          <rect x="167" y="16" width="38" height="10" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
          {/* Narrow tall 3-story townhome */}
          <rect x="58" y="84" width="144" height="240" rx="4" fill="#dbeafe" stroke="#1e40af" stroke-width="3.5" />
          {/* Steep snowy mansard roof */}
          <path d="M 48 88 L 130 20 L 212 88 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="3.5" stroke-linejoin="round" />
          <path d="M 48 88 Q 130 20 212 88" fill="none" stroke="#f8fafc" stroke-width="9" stroke-linecap="round" />
          {/* Hanging icicles */}
          <g fill="#bae6fd" stroke="#7dd3fc" stroke-width="1.2">
            <polygon points="56,88 62,88 59,108" />
            <polygon points="74,72 80,72 77,94" />
            <polygon points="94,54 100,54 97,74" />
            <polygon points="160,54 166,54 163,74" />
            <polygon points="180,72 186,72 183,94" />
            <polygon points="198,88 204,88 201,108" />
          </g>
          {/* 3rd & 2nd floor windows */}
          <rect x="76" y="106" width="30" height="38" rx="3" fill="#7dd3fc" stroke="#1e3a8a" stroke-width="2.5" />
          <rect x="154" y="106" width="30" height="38" rx="3" fill="#7dd3fc" stroke="#1e3a8a" stroke-width="2.5" />
          <rect x="76" y="164" width="30" height="42" rx="3" fill="#fef08a" stroke="#1e3a8a" stroke-width="2.5" />
          <rect x="154" y="164" width="30" height="42" rx="3" fill="#fef08a" stroke="#1e3a8a" stroke-width="2.5" />
          {/* Classic front stoop stairs & door */}
          <rect x="108" y="232" width="44" height="72" rx="4" fill="#0369a1" stroke="#0c4a6e" stroke-width="3" />
          <circle cx="144" cy="268" r="3" fill="#facc15" />
          <rect x="98" y="302" width="64" height="8" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="2" />
          <rect x="92" y="310" width="76" height="8" rx="2" fill="#cbd5e1" stroke="#475569" stroke-width="2" />
          <rect x="86" y="318" width="88" height="8" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="2" />
        </g>
      )}
      {props.stageKind === 'house' && houseKind() === 2 && (
        /* 2: Home Alone Fancy Georgian Brick Mansion */
        <g>
          {/* Grand Chimneys */}
          <rect x="176" y="20" width="32" height="62" rx="3" fill="#7f1d1d" stroke="#450a0a" stroke-width="3" />
          <rect x="171" y="14" width="42" height="10" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
          <rect x="52" y="26" width="26" height="56" rx="3" fill="#7f1d1d" stroke="#450a0a" stroke-width="3" />
          <rect x="48" y="20" width="34" height="9" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
          {/* Grand symmetrical brick facade */}
          <rect x="22" y="106" width="216" height="218" rx="4" fill="#b91c1c" stroke="#450a0a" stroke-width="3.5" />
          {/* White stone corner quoins */}
          <rect x="22" y="114" width="12" height="18" fill="#f8fafc" opacity="0.85" />
          <rect x="22" y="150" width="12" height="18" fill="#f8fafc" opacity="0.85" />
          <rect x="22" y="186" width="12" height="18" fill="#f8fafc" opacity="0.85" />
          <rect x="226" y="114" width="12" height="18" fill="#f8fafc" opacity="0.85" />
          <rect x="226" y="150" width="12" height="18" fill="#f8fafc" opacity="0.85" />
          <rect x="226" y="186" width="12" height="18" fill="#f8fafc" opacity="0.85" />
          {/* Slate roof + dormers */}
          <path d="M 10 110 L 130 24 L 250 110 Z" fill="#1e293b" stroke="#0f172a" stroke-width="3.5" stroke-linejoin="round" />
          <path d="M 10 110 Q 130 24 250 110" fill="none" stroke="#f8fafc" stroke-width="9" stroke-linecap="round" />
          <rect x="116" y="56" width="28" height="28" rx="3" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5" />
          <rect x="122" y="62" width="16" height="16" fill="#fde68a" />
          {/* Columns & pediment portico */}
          <polygon points="88,214 130,184 172,214" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5" />
          <rect x="94" y="214" width="10" height="110" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
          <rect x="156" y="214" width="10" height="110" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
          {/* Grand double front door */}
          <path d="M 108 324 L 108 242 A 22 22 0 0 1 152 242 L 152 324 Z" fill="#14532d" stroke="#052e16" stroke-width="3" />
          <line x1="130" y1="220" x2="130" y2="324" stroke="#052e16" stroke-width="2" />
          {/* Shuttered mansion windows */}
          <rect x="44" y="132" width="34" height="44" fill="#fde68a" stroke="#f8fafc" stroke-width="3" />
          <rect x="182" y="132" width="34" height="44" fill="#fde68a" stroke="#f8fafc" stroke-width="3" />
          <rect x="44" y="216" width="34" height="48" fill="#fde68a" stroke="#f8fafc" stroke-width="3" />
          <rect x="182" y="216" width="34" height="48" fill="#fde68a" stroke="#f8fafc" stroke-width="3" />
        </g>
      )}
      {props.stageKind === 'house' && houseKind() === 3 && (
        /* 3: Grand Winter Stone Castle */
        <g>
          {/* Chimney turret */}
          <rect x="176" y="20" width="32" height="62" rx="3" fill="#64748b" stroke="#334155" stroke-width="3" />
          <rect x="171" y="14" width="42" height="10" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
          {/* Center castle keep */}
          <rect x="52" y="114" width="156" height="210" fill="#94a3b8" stroke="#334155" stroke-width="3.5" />
          {/* Battlements */}
          <rect x="52" y="100" width="22" height="16" fill="#94a3b8" stroke="#334155" stroke-width="2.5" />
          <rect x="88" y="100" width="22" height="16" fill="#94a3b8" stroke="#334155" stroke-width="2.5" />
          <rect x="124" y="100" width="22" height="16" fill="#94a3b8" stroke="#334155" stroke-width="2.5" />
          <rect x="160" y="100" width="22" height="16" fill="#94a3b8" stroke="#334155" stroke-width="2.5" />
          <rect x="186" y="100" width="22" height="16" fill="#94a3b8" stroke="#334155" stroke-width="2.5" />
          {/* Center snowy spire */}
          <polygon points="88,100 130,22 172,100" fill="#1e3a8a" stroke="#0f172a" stroke-width="3" />
          <path d="M 88 100 Q 130 22 172 100" fill="none" stroke="#f8fafc" stroke-width="7" stroke-linecap="round" />
          {/* Left & right stone turrets */}
          <rect x="18" y="88" width="42" height="236" rx="3" fill="#cbd5e1" stroke="#334155" stroke-width="3" />
          <polygon points="12,90 39,34 66,90" fill="#991b1b" stroke="#450a0a" stroke-width="3" />
          <rect x="200" y="88" width="42" height="236" rx="3" fill="#cbd5e1" stroke="#334155" stroke-width="3" />
          <polygon points="194,90 221,34 248,90" fill="#991b1b" stroke="#450a0a" stroke-width="3" />
          {/* Arched castle gate */}
          <path d="M 98 324 L 98 240 A 32 32 0 0 1 162 240 L 162 324 Z" fill="#78350f" stroke="#451a03" stroke-width="3.5" />
          <line x1="130" y1="208" x2="130" y2="324" stroke="#451a03" stroke-width="2.5" />
          {/* Glowing arched castle windows */}
          <path d="M 30 164 L 30 138 A 9 9 0 0 1 48 138 L 48 164 Z" fill="#fef08a" stroke="#334155" stroke-width="2" />
          <path d="M 212 164 L 212 138 A 9 9 0 0 1 230 138 L 230 164 Z" fill="#fef08a" stroke="#334155" stroke-width="2" />
          <path d="M 118 176 L 118 148 A 12 12 0 0 1 142 148 L 142 176 Z" fill="#fef08a" stroke="#334155" stroke-width="2.5" />
        </g>
      )}
      {props.stageKind === 'kitchen' && (
        <g>
          {/* Upper cabinets & window */}
          <rect x="20" y="34" width="66" height="84" rx="5" fill="#b45309" stroke="#451a03" stroke-width="3" />
          <rect x="174" y="34" width="66" height="84" rx="5" fill="#b45309" stroke="#451a03" stroke-width="3" />
          <rect x="96" y="42" width="68" height="72" rx="5" fill="#0f172a" stroke="#e2e8f0" stroke-width="4" />
          {/* Counter & oven */}
          <rect x="16" y="168" width="228" height="106" rx="6" fill="#92400e" stroke="#451a03" stroke-width="3.5" />
          <rect x="12" y="160" width="236" height="14" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5" />
          <rect x="92" y="186" width="76" height="72" rx="6" fill="#334155" stroke="#1e293b" stroke-width="3" />
          <rect x="104" y="202" width="52" height="36" rx="4" fill="#f97316" opacity="0.85" />
        </g>
      )}
      {props.stageKind === 'living_room' && (
        <g>
          {/* Cozy wall picture + sofa */}
          <rect x="86" y="36" width="88" height="64" rx="5" fill="#fef3c7" stroke="#78350f" stroke-width="4" />
          <path d="M 130 48 L 110 86 L 150 86 Z" fill="#16a34a" />
          {/* Sofa */}
          <rect x="34" y="150" width="192" height="74" rx="18" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3.5" />
          <rect x="24" y="174" width="28" height="62" rx="10" fill="#991b1b" stroke="#7f1d1d" stroke-width="3" />
          <rect x="208" y="174" width="28" height="62" rx="10" fill="#991b1b" stroke="#7f1d1d" stroke-width="3" />
          <rect x="44" y="204" width="172" height="34" rx="10" fill="#dc2626" stroke="#7f1d1d" stroke-width="3" />
          <ellipse cx="130" cy="264" rx="108" ry="18" fill="#166534" opacity="0.85" />
        </g>
      )}
      {props.stageKind === 'staircase' && (
        <g>
          {/* Stair steps climbing up */}
          <path
            d="M 24 258 L 24 224 L 68 224 L 68 188 L 114 188 L 114 152 L 160 152 L 160 116 L 206 116 L 206 80 L 240 80 L 240 258 Z"
            fill="#92400e"
            stroke="#451a03"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          {/* Banister & railing */}
          <line x1="28" y1="168" x2="226" y2="38" stroke="#78350f" stroke-width="10" stroke-linecap="round" />
          <line x1="42" y1="224" x2="42" y2="160" stroke="#78350f" stroke-width="6" />
          <line x1="92" y1="188" x2="92" y2="126" stroke="#78350f" stroke-width="6" />
          <line x1="142" y1="152" x2="142" y2="94" stroke="#78350f" stroke-width="6" />
          <line x1="192" y1="116" x2="192" y2="60" stroke="#78350f" stroke-width="6" />
        </g>
      )}
      {props.stageKind === 'mantle' && (
        <g>
          {/* Brick chimney & mantlepiece */}
          <rect x="34" y="42" width="192" height="232" rx="6" fill="#991b1b" stroke="#450a0a" stroke-width="3.5" />
          <rect x="20" y="114" width="220" height="22" rx="5" fill="#78350f" stroke="#451a03" stroke-width="3.5" />
          {/* Firebox */}
          <path d="M 68 274 L 68 176 A 62 62 0 0 1 192 176 L 192 274 Z" fill="#1c1917" stroke="#451a03" stroke-width="3" />
          <path d="M 102 264 Q 130 198 158 264 Z" fill="#f97316" />
          <path d="M 112 264 Q 130 220 148 264 Z" fill="#facc15" />
          {/* Hanging stockings */}
          <path d="M 52 136 L 72 136 L 72 164 L 84 172 C 88 182 78 188 68 182 L 52 170 Z" fill="#dc2626" stroke="#f8fafc" stroke-width="2.5" />
          <path d="M 188 136 L 208 136 L 208 164 L 220 172 C 224 182 214 188 204 182 L 188 170 Z" fill="#16a34a" stroke="#f8fafc" stroke-width="2.5" />
        </g>
      )}
      {(props.stageKind === 'pet_dog' ||
        props.stageKind === 'pet_cat' ||
        props.stageKind === 'pet_bunny' ||
        props.stageKind === 'pet_reindeer') && (
        <g>
          <ellipse cx="130" cy="264" rx="76" ry="12" fill="#000" opacity="0.2" />
          {/* Pet body */}
          <ellipse
            cx="130"
            cy="194"
            rx="56"
            ry="62"
            fill={
              props.stageKind === 'pet_dog'
                ? '#d97706'
                : props.stageKind === 'pet_cat'
                  ? '#94a3b8'
                  : props.stageKind === 'pet_bunny'
                    ? '#f8fafc'
                    : '#92400e'
            }
            stroke="#334155"
            stroke-width="3.5"
          />
          {/* Paws */}
          <ellipse cx="96" cy="248" rx="18" ry="12" fill="#fef3c7" stroke="#334155" stroke-width="3" />
          <ellipse cx="164" cy="248" rx="18" ry="12" fill="#fef3c7" stroke="#334155" stroke-width="3" />
          {/* Ears / Antlers */}
          {props.stageKind === 'pet_dog' && (
            <>
              <ellipse cx="78" cy="108" rx="18" ry="34" transform="rotate(14 78 108)" fill="#92400e" stroke="#334155" stroke-width="3" />
              <ellipse cx="182" cy="108" rx="18" ry="34" transform="rotate(-14 182 108)" fill="#92400e" stroke="#334155" stroke-width="3" />
            </>
          )}
          {props.stageKind === 'pet_cat' && (
            <>
              <polygon points="82,92 94,46 116,78" fill="#94a3b8" stroke="#334155" stroke-width="3" stroke-linejoin="round" />
              <polygon points="178,92 166,46 144,78" fill="#94a3b8" stroke="#334155" stroke-width="3" stroke-linejoin="round" />
            </>
          )}
          {props.stageKind === 'pet_bunny' && (
            <>
              <ellipse cx="102" cy="54" rx="14" ry="42" transform="rotate(-10 102 54)" fill="#f8fafc" stroke="#334155" stroke-width="3" />
              <ellipse cx="158" cy="54" rx="14" ry="42" transform="rotate(10 158 54)" fill="#f8fafc" stroke="#334155" stroke-width="3" />
            </>
          )}
          {props.stageKind === 'pet_reindeer' && (
            <path d="M 104 72 L 88 30 M 96 52 L 76 46 M 156 72 L 172 30 M 164 52 L 184 46" stroke="#78350f" stroke-width="6" stroke-linecap="round" />
          )}
          {/* Head */}
          <circle
            cx="130"
            cy="112"
            r="48"
            fill={
              props.stageKind === 'pet_dog'
                ? '#f59e0b'
                : props.stageKind === 'pet_cat'
                  ? '#cbd5e1'
                  : props.stageKind === 'pet_bunny'
                    ? '#ffffff'
                    : '#b45309'
            }
            stroke="#334155"
            stroke-width="3.5"
          />
          {/* Eyes, nose, smile */}
          <circle cx="112" cy="104" r="5" fill="#1e293b" />
          <circle cx="148" cy="104" r="5" fill="#1e293b" />
          <circle cx="130" cy="120" r={props.stageKind === 'pet_reindeer' ? 9 : 6} fill={props.stageKind === 'pet_reindeer' ? '#ef4444' : '#1e293b'} />
          <path d="M 120 132 Q 130 140 140 132" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round" />
          {/* Festive collar */}
          <rect x="92" y="152" width="76" height="12" rx="6" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" />
        </g>
      )}
    </svg>
  );
}

const BASKET_PEEK_SLOTS = [
  { x: 28, y: 34, rot: -16 },
  { x: 52, y: 31, rot: 8 },
  { x: 70, y: 35, rot: 18 },
  { x: 39, y: 26, rot: -8 },
  { x: 61, y: 27, rot: 12 },
  { x: 22, y: 40, rot: -22 },
  { x: 76, y: 40, rot: 22 },
];

export function OrnamentBasketArt(props: { savedShapes: TreeSlotShape[] }): JSX.Element {
  const peeking = () => props.savedShapes.slice(-BASKET_PEEK_SLOTS.length);
  return (
    <div style={{ position: 'relative', width: '86px', height: '86px' }}>
      {/* Back interior of basket */}
      <svg viewBox="0 0 100 100" width="86" height="86" style={{ position: 'absolute', inset: 0, 'z-index': 1 }}>
        <ellipse cx="50" cy="45" rx="37" ry="11" fill="#451a03" stroke="#78350f" stroke-width="2.5" />
      </svg>

      {/* Little bits of saved ornaments peeking out the top */}
      {peeking().map((shape, idx) => {
        const slot = BASKET_PEEK_SLOTS[idx % BASKET_PEEK_SLOTS.length];
        return (
          <div
            style={{
              position: 'absolute',
              left: `${slot.x}%`,
              top: `${slot.y}%`,
              transform: `translate(-50%, -50%) rotate(${slot.rot}deg)`,
              'z-index': 2,
              'pointer-events': 'none',
            }}
          >
            <DecorItemArt shape={shape} size={shape === 'star' ? 32 : 28} />
          </div>
        );
      })}

      {/* Front woven basket body & rim */}
      <svg viewBox="0 0 100 100" width="86" height="86" style={{ position: 'absolute', inset: 0, 'z-index': 3, overflow: 'visible' }}>
        <path
          d="M 13 45 L 22 84 Q 50 93 78 84 L 87 45 Q 50 55 13 45 Z"
          fill="#b45309"
          stroke="#451a03"
          stroke-width="3"
          stroke-linejoin="round"
        />
        {/* Woven stripes */}
        <path d="M 16 58 Q 50 67 84 58" fill="none" stroke="#78350f" stroke-width="2.5" />
        <path d="M 19 71 Q 50 80 81 71" fill="none" stroke="#78350f" stroke-width="2.5" />
        <line x1="34" y1="49" x2="36" y2="86" stroke="#78350f" stroke-width="2" />
        <line x1="50" y1="50" x2="50" y2="88" stroke="#78350f" stroke-width="2" />
        <line x1="66" y1="49" x2="64" y2="86" stroke="#78350f" stroke-width="2" />
        {/* Braided front rim */}
        <path d="M 11 45 Q 50 56 89 45" fill="none" stroke="#d97706" stroke-width="6.5" stroke-linecap="round" />
        <path d="M 11 45 Q 50 56 89 45" fill="none" stroke="#451a03" stroke-width="2" stroke-linecap="round" />
        {/* Festive bow on front */}
        <path d="M 50 64 L 38 57 L 40 69 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5" />
        <path d="M 50 64 L 62 57 L 60 69 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5" />
        <circle cx="50" cy="64" r="4" fill="#facc15" stroke="#854d0e" stroke-width="1.5" />
      </svg>
    </div>
  );
}
