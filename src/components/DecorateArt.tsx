import type { JSX } from 'solid-js';
import type { LivingRoomTheme, TreeSlotShape } from '../decorateLevels';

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

export function SantaFullBodyArt(props: { size?: number; flip?: boolean }): JSX.Element {
  const s = () => props.size ?? 120;
  return (
    <svg
      viewBox="0 0 120 150"
      width={s() * 0.8}
      height={s()}
      style={{
        transform: props.flip ? 'scaleX(-1)' : undefined,
        overflow: 'visible',
        display: 'block',
      }}
    >
      {/* Gift sack on back */}
      <ellipse cx="32" cy="76" rx="24" ry="30" fill="#92400e" stroke="#451a03" stroke-width="3" />
      {/* Presents peeking out of sack */}
      <rect x="18" y="44" width="14" height="14" rx="2" fill="#22c55e" stroke="#14532d" stroke-width="2" />
      <rect x="31" y="40" width="14" height="16" rx="2" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2" />
      <line x1="25" y1="44" x2="25" y2="58" stroke="#facc15" stroke-width="2.5" />
      <line x1="38" y1="40" x2="38" y2="56" stroke="#ef4444" stroke-width="2.5" />
      {/* Boots */}
      <rect x="46" y="122" width="16" height="18" rx="5" fill="#1e293b" />
      <rect x="70" y="122" width="16" height="18" rx="5" fill="#1e293b" />
      <rect x="44" y="134" width="22" height="9" rx="4" fill="#0f172a" />
      <rect x="68" y="134" width="22" height="9" rx="4" fill="#0f172a" />
      {/* Coat body */}
      <ellipse cx="66" cy="92" rx="26" ry="34" fill="#dc2626" stroke="#7f1d1d" stroke-width="3" />
      {/* Belt & buckle */}
      <rect x="41" y="92" width="50" height="10" rx="3" fill="#1e293b" />
      <rect x="64" y="90" width="14" height="14" rx="2" fill="#facc15" stroke="#854d0e" stroke-width="2" />
      {/* White coat trim */}
      <rect x="44" y="116" width="44" height="10" rx="4" fill="#f8fafc" />
      {/* Arm holding sack */}
      <path d="M 76 74 Q 58 64 44 68" fill="none" stroke="#dc2626" stroke-width="11" stroke-linecap="round" />
      <circle cx="43" cy="68" r="6" fill="#f8fafc" />
      {/* Head & beard */}
      <circle cx="68" cy="44" r="17" fill="#fed7aa" stroke="#9a3412" stroke-width="2" />
      <path d="M 52 46 Q 68 78 86 48 Q 74 52 52 46 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
      {/* Eyes & rosy nose */}
      <circle cx="72" cy="40" r="2.2" fill="#1e293b" />
      <circle cx="78" cy="44" r="3.5" fill="#f87171" />
      {/* Santa Hat */}
      <path d="M 50 35 Q 66 10 86 35 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" />
      <path d="M 50 34 Q 40 24 38 36" fill="none" stroke="#dc2626" stroke-width="9" stroke-linecap="round" />
      <circle cx="37" cy="37" r="6" fill="#f8fafc" />
      <rect x="48" y="31" width="40" height="8" rx="4" fill="#f8fafc" />
    </svg>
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
          <rect y="390" width="400" height="110" fill="#451a03" />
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
          <rect y="390" width="400" height="110" fill="#312e81" />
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
          <rect y="390" width="400" height="110" fill="#292524" />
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
    </svg>
  );
}
