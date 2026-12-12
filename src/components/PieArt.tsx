import { For, Show, type JSX } from 'solid-js';
import type { ForkStyle, PieIngredientId, PieKitchenTheme } from '../pieLevels';

export function PieIngredientArt(props: { id: PieIngredientId; size?: number }): JSX.Element {
  const s = () => props.size ?? 54;
  return (
    <svg viewBox="0 0 64 64" width={s()} height={s()} style={{ display: 'block', overflow: 'visible' }}>
      {props.id === 'apple' && (
        <g>
          <path d="M32 16 C18 14 12 28 16 44 C19 54 27 56 32 52 C37 56 45 54 48 44 C52 28 46 14 32 16 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.6" />
          <path d="M32 16 L34 8" stroke="#78350f" stroke-width="3.2" stroke-linecap="round" />
          <ellipse cx="40" cy="12" rx="6" ry="3.5" transform="rotate(-20 40 12)" fill="#22c55e" stroke="#14532d" stroke-width="1.5" />
          <circle cx="24" cy="28" r="4" fill="#fff" opacity="0.35" />
        </g>
      )}
      {props.id === 'cherry' && (
        <g>
          <path d="M22 40 Q30 16 38 12 M44 42 Q40 20 38 12" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round" />
          <circle cx="22" cy="44" r="11" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" />
          <circle cx="44" cy="46" r="11" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2.5" />
          <circle cx="19" cy="40" r="3" fill="#fff" opacity="0.45" />
          <circle cx="41" cy="42" r="3" fill="#fff" opacity="0.45" />
        </g>
      )}
      {props.id === 'blueberry' && (
        <g>
          <circle cx="24" cy="40" r="12" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5" />
          <circle cx="42" cy="36" r="12" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2.5" />
          <circle cx="32" cy="24" r="11" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2.5" />
          <circle cx="28" cy="20" r="2.5" fill="#fff" opacity="0.4" />
        </g>
      )}
      {props.id === 'peach' && (
        <g>
          <circle cx="32" cy="36" r="19" fill="#fb923c" stroke="#9a3412" stroke-width="2.6" />
          <path d="M32 17 Q28 36 32 55" fill="none" stroke="#ea580c" stroke-width="2.5" />
          <ellipse cx="40" cy="15" rx="7" ry="4" transform="rotate(-15 40 15)" fill="#22c55e" stroke="#14532d" stroke-width="1.5" />
        </g>
      )}
      {props.id === 'pumpkin' && (
        <g>
          <rect x="29" y="10" width="6" height="10" rx="2" fill="#15803d" stroke="#14532d" stroke-width="2" />
          <ellipse cx="32" cy="36" rx="22" ry="18" fill="#ea580c" stroke="#7c2d12" stroke-width="2.6" />
          <ellipse cx="32" cy="36" rx="11" ry="18" fill="#f97316" stroke="#7c2d12" stroke-width="2" />
        </g>
      )}
      {props.id === 'pecan' && (
        <g>
          <ellipse cx="32" cy="34" rx="16" ry="20" fill="#78350f" stroke="#451a03" stroke-width="2.6" />
          <path d="M24 24 Q32 34 24 44 M40 24 Q32 34 40 44" fill="none" stroke="#b45309" stroke-width="3" stroke-linecap="round" />
        </g>
      )}
      {props.id === 'lime' && (
        <g>
          <ellipse cx="32" cy="35" rx="20" ry="16" fill="#84cc16" stroke="#365314" stroke-width="2.6" />
          <ellipse cx="26" cy="29" rx="5" ry="3" fill="#fff" opacity="0.35" />
        </g>
      )}
      {props.id === 'coconut' && (
        <g>
          <circle cx="32" cy="34" r="20" fill="#78350f" stroke="#451a03" stroke-width="2.6" />
          <circle cx="32" cy="34" r="13" fill="#f8fafc" />
          <circle cx="32" cy="34" r="8" fill="#e0f2fe" />
        </g>
      )}
      {props.id === 'mango' && (
        <g>
          <path d="M20 20 C36 10 52 24 46 44 C40 56 22 52 18 38 C15 29 16 23 20 20 Z" fill="#fbbf24" stroke="#92400e" stroke-width="2.6" />
          <circle cx="28" cy="28" r="4" fill="#ef4444" opacity="0.45" />
        </g>
      )}
      {props.id === 'banana' && (
        <g>
          <path d="M16 44 C26 52 48 44 50 18 C42 28 30 34 16 44 Z" fill="#facc15" stroke="#854d0e" stroke-width="2.6" stroke-linejoin="round" />
          <rect x="47" y="14" width="5" height="6" rx="1" fill="#78350f" />
        </g>
      )}
      {props.id === 'chocolate' && (
        <g>
          <rect x="14" y="16" width="36" height="34" rx="4" fill="#451a03" stroke="#1c1917" stroke-width="2.6" />
          <line x1="26" y1="16" x2="26" y2="50" stroke="#78350f" stroke-width="2" />
          <line x1="38" y1="16" x2="38" y2="50" stroke="#78350f" stroke-width="2" />
          <line x1="14" y1="28" x2="50" y2="28" stroke="#78350f" stroke-width="2" />
          <line x1="14" y1="39" x2="50" y2="39" stroke="#78350f" stroke-width="2" />
        </g>
      )}
      {props.id === 'peppermint' && (
        <g>
          <circle cx="32" cy="34" r="19" fill="#ffffff" stroke="#be123c" stroke-width="2.6" />
          <path d="M32 15 L36 34 L32 53 M13 34 L32 30 L51 34" stroke="#ef4444" stroke-width="6" stroke-linecap="round" />
        </g>
      )}
      {props.id === 'sugar' && (
        <g>
          <rect x="16" y="18" width="32" height="34" rx="5" fill="#f8fafc" stroke="#64748b" stroke-width="2.5" />
          <rect x="20" y="28" width="24" height="14" rx="3" fill="#38bdf8" />
          <text x="32" y="38" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">SUGAR</text>
        </g>
      )}
      {props.id === 'butter' && (
        <g>
          <polygon points="12,38 24,22 52,22 40,38" fill="#fef08a" stroke="#ca8a04" stroke-width="2.2" />
          <rect x="12" y="38" width="28" height="12" fill="#facc15" stroke="#ca8a04" stroke-width="2.2" />
          <polygon points="40,38 52,22 52,34 40,50" fill="#eab308" stroke="#ca8a04" stroke-width="2.2" />
        </g>
      )}
      {props.id === 'flour' && (
        <g>
          <path d="M20 18 L44 18 L48 52 L16 52 Z" fill="#fef3c7" stroke="#92400e" stroke-width="2.5" stroke-linejoin="round" />
          <text x="32" y="40" text-anchor="middle" font-size="8.5" font-weight="900" fill="#78350f">FLOUR</text>
        </g>
      )}
      {props.id === 'cinnamon' && (
        <g>
          <rect x="22" y="14" width="20" height="38" rx="4" fill="#92400e" stroke="#451a03" stroke-width="2.5" />
          <rect x="24" y="10" width="16" height="7" rx="2" fill="#ef4444" />
          <circle cx="32" cy="34" r="6" fill="#fef3c7" />
        </g>
      )}
      {props.id === 'cream' && (
        <g>
          <path d="M16 46 Q32 48 48 46 Q46 34 38 30 Q42 20 32 14 Q22 20 26 30 Q18 34 16 46 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      )}
      {props.id === 'crust' && (
        <g>
          {/* Straight dough crust strip */}
          <rect x="6" y="24" width="52" height="16" rx="8" fill="#eab308" stroke="#78350f" stroke-width="2.6" />
          <line x1="13" y1="30" x2="51" y2="30" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round" opacity="0.7" />
        </g>
      )}
      {props.id === 'garlic' && (
        <g>
          {/* Distinct lobed garlic bulb + stink lines */}
          <path d="M32 10 L29 22 C17 26 12 39 15 50 C18 56 26 56 32 54 C38 56 46 56 49 50 C52 39 47 26 35 22 Z" fill="#f8fafc" stroke="#475569" stroke-width="2.6" />
          <path d="M26 24 Q22 40 26 54 M38 24 Q42 40 38 54" fill="none" stroke="#94a3b8" stroke-width="2.2" />
          <path d="M12 18 Q9 12 13 8 M52 18 Q55 12 51 8" fill="none" stroke="#84cc16" stroke-width="2.4" stroke-linecap="round" />
        </g>
      )}
      {props.id === 'onion' && (
        <g>
          {/* Red/purple onion with papery stripes, roots & green sprout */}
          <path d="M32 16 C18 22 14 38 20 49 C25 55 39 55 44 49 C50 38 46 22 32 16 Z" fill="#9333ea" stroke="#4c1d95" stroke-width="2.6" />
          <path d="M26 22 Q22 36 27 50 M38 22 Q42 36 37 50" fill="none" stroke="#e9d5ff" stroke-width="2" opacity="0.75" />
          <path d="M32 16 L30 7 M32 16 L36 8" stroke="#65a30d" stroke-width="3" stroke-linecap="round" />
          <path d="M28 53 L26 58 M32 54 L32 59 M36 53 L38 58" stroke="#a16207" stroke-width="2" stroke-linecap="round" />
        </g>
      )}
    </svg>
  );
}

export function CrustStripShape(props: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  crustColor: string;
}): JSX.Element {
  const isVert = () => Math.abs(props.x2 - props.x1) < Math.abs(props.y2 - props.y1);
  return isVert() ? (
    <g>
      <rect
        x={props.x1 - 6.5}
        y={props.y1}
        width="13"
        height={props.y2 - props.y1}
        rx="6.5"
        fill={props.crustColor}
        stroke="#78350f"
        stroke-width="2"
      />
      <line
        x1={props.x1 - 2}
        y1={props.y1 + 8}
        x2={props.x1 - 2}
        y2={props.y2 - 8}
        stroke="#fef08a"
        stroke-width="2.2"
        stroke-linecap="round"
        opacity="0.55"
      />
    </g>
  ) : (
    <g>
      <rect
        x={props.x1}
        y={props.y1 - 6.5}
        width={props.x2 - props.x1}
        height="13"
        rx="6.5"
        fill={props.crustColor}
        stroke="#78350f"
        stroke-width="2"
      />
      <line
        x1={props.x1 + 8}
        y1={props.y1 - 2}
        x2={props.x2 - 8}
        y2={props.y1 - 2}
        stroke="#fef08a"
        stroke-width="2.2"
        stroke-linecap="round"
        opacity="0.55"
      />
    </g>
  );
}

export function CrustStripArt(props: {
  crustColor: string;
  width?: number;
  vertical?: boolean;
}): JSX.Element {
  const len = () => props.width ?? 148;
  const thick = () => Math.round((len() * 20) / 148);
  return props.vertical ? (
    <svg viewBox="0 0 20 148" width={thick()} height={len()} style={{ display: 'block', overflow: 'visible' }}>
      <rect x="3" y="2" width="14" height="144" rx="7" fill={props.crustColor} stroke="#78350f" stroke-width="2.2" />
      <line x1="8" y1="12" x2="8" y2="136" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round" opacity="0.55" />
    </svg>
  ) : (
    <svg viewBox="0 0 148 20" width={len()} height={thick()} style={{ display: 'block', overflow: 'visible' }}>
      <rect x="2" y="3" width="144" height="14" rx="7" fill={props.crustColor} stroke="#78350f" stroke-width="2.2" />
      <line x1="12" y1="8" x2="136" y2="8" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round" opacity="0.55" />
    </svg>
  );
}

export const PIE_LATTICE_STRIPS = [
  { x1: 39, y1: 90, x2: 201, y2: 90 },
  { x1: 34, y1: 120, x2: 206, y2: 120 },
  { x1: 39, y1: 150, x2: 201, y2: 150 },
  { x1: 90, y1: 39, x2: 90, y2: 201 },
  { x1: 120, y1: 34, x2: 120, y2: 206 },
  { x1: 150, y1: 39, x2: 150, y2: 201 },
];

export function PiePanArt(props: {
  fillingColor: string;
  crustColor: string;
  addedIngredients: PieIngredientId[];
  stirProgress: number;
  stirTrail?: Array<{ x: number; y: number }>;
  stirAngleDeg?: number;
  stirSpinDeg?: number;
  wovenStrips?: number[];
  highlightStripIdx?: number | null;
  showLatticeGuides?: boolean;
  baked?: boolean;
  takenSlices?: number[];
  size?: number;
}): JSX.Element {
  const s = () => props.size ?? 240;
  const stirRatio = () => Math.max(0, Math.min(1, props.stirProgress / 100));
  const fillOpacity = () =>
    props.baked ? 1 : props.addedIngredients.length === 0 ? 0 : 0.08 + stirRatio() * 0.92;
  const chunkOpacity = () => Math.max(0, 1 - stirRatio() * 0.92);
  const eaten = () => props.takenSlices ?? [];
  const wovenSet = () => props.wovenStrips ?? [];

  return (
    <svg viewBox="0 0 240 240" width={s()} height={s()} style={{ display: 'block', overflow: 'visible' }}>
      {/* Table shadow */}
      <ellipse cx="120" cy="134" rx="108" ry="96" fill="rgba(0,0,0,0.25)" />
      {/* Tin pie pan */}
      <circle cx="120" cy="120" r="106" fill="#cbd5e1" stroke="#475569" stroke-width="4" />
      {/* Scalloped pie crust rim */}
      <circle cx="120" cy="120" r="95" fill={props.crustColor} stroke="#78350f" stroke-width="3.5" stroke-dasharray="14 6" />
      {/* Base dough inside pan */}
      <circle cx="120" cy="120" r="82" fill="#fef3c7" stroke="#b45309" stroke-width="2.5" />
      {/* Filling */}
      <Show when={props.addedIngredients.length > 0 || props.baked}>
        <circle
          cx="120"
          cy="120"
          r="80"
          fill={props.fillingColor}
          opacity={props.baked ? 1 : fillOpacity()}
        />
      </Show>
      {/* Rotating soupy mixture & blending ingredients inside the pie */}
      <Show when={!props.baked}>
        <g
          style={{
            transform: `rotate(${props.stirAngleDeg ?? 0}deg)`,
            'transform-origin': '120px 120px',
          }}
        >
          {/* Soupy marbling ribbons that appear and rotate as ingredients blend */}
          <Show when={props.stirProgress > 4}>
            <g opacity={stirRatio() * 0.48}>
              <path
                d="M 120 120 Q 148 92 158 122 Q 152 162 112 158 Q 76 146 88 104 Q 108 72 152 86"
                fill="none"
                stroke="#fef3c7"
                stroke-width="7"
                stroke-linecap="round"
              />
              <path
                d="M 120 120 Q 94 142 86 116 Q 94 84 126 88 Q 156 96 146 132"
                fill="none"
                stroke="#ffffff"
                stroke-width="4.5"
                stroke-linecap="round"
                opacity="0.7"
              />
            </g>
          </Show>
          {/* Floating chunks that rotate and fade/shrink into the soupy mixture */}
          <g opacity={chunkOpacity()}>
            <For each={props.addedIngredients.slice(-6)}>
              {(ing, idx) => {
                const baseAngle = idx() * 1.15;
                const r = 34 + (idx() % 2) * 18;
                const x = 120 + Math.cos(baseAngle) * r - 24;
                const y = 120 + Math.sin(baseAngle) * r - 24;
                return (
                  <g transform={`translate(${x}, ${y}) scale(0.75)`}>
                    <PieIngredientArt id={ing} size={64} />
                  </g>
                );
              }}
            </For>
          </g>
        </g>
      </Show>
      {/* Interactive lattice crust guides + woven strips */}
      <Show when={props.showLatticeGuides && !props.baked}>
        <g>
          <For each={PIE_LATTICE_STRIPS}>
            {(line, idx) => {
              const woven = () => wovenSet().includes(idx());
              const highlighted = () => !woven() && props.highlightStripIdx === idx();
              return (
                <Show
                  when={woven()}
                  fallback={
                    <line
                      x1={line.x1}
                      y1={line.y1}
                      x2={line.x2}
                      y2={line.y2}
                      stroke={highlighted() ? '#fde047' : '#fef08a'}
                      stroke-width={highlighted() ? 9 : 5}
                      stroke-dasharray="8 6"
                      stroke-linecap="round"
                      opacity={highlighted() ? 1 : 0.78}
                    />
                  }
                >
                  <CrustStripShape
                    x1={line.x1}
                    y1={line.y1}
                    x2={line.x2}
                    y2={line.y2}
                    crustColor={props.crustColor}
                  />
                </Show>
              );
            }}
          </For>
        </g>
      </Show>
      {/* Baked golden lattice finish */}
      <Show when={props.baked}>
        <g>
          <For each={PIE_LATTICE_STRIPS}>
            {(line) => (
              <CrustStripShape
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                crustColor={props.crustColor}
              />
            )}
          </For>
          <circle cx="120" cy="120" r="82" fill="none" stroke="#78350f" stroke-width="4" />
        </g>
      </Show>
      {/* Missing 45-degree pie slices corresponding to each fork hit */}
      <For each={eaten()}>
        {(sliceIdx) => {
          const deg = sliceIdx * 45;
          return (
            <path
              d="M 120 120 L 202 120 A 82 82 0 0 1 178 178 Z"
              fill="#cbd5e1"
              stroke="#78350f"
              stroke-width="2"
              style={{ transform: `rotate(${deg}deg)`, 'transform-origin': '120px 120px' }}
            />
          );
        }}
      </For>
    </svg>
  );
}

export function StolenSliceSvgGroup(props: { filling: string; crust: string }): JSX.Element {
  return (
    <g>
      <path
        d="M 138 22 L 58 -11 A 86 86 0 0 1 58 55 Z"
        fill={props.filling}
        stroke="#78350f"
        stroke-width="2.5"
        stroke-linejoin="round"
      />
      <path
        d="M 58 -11 A 86 86 0 0 1 58 55"
        fill="none"
        stroke={props.crust}
        stroke-width="11"
        stroke-linecap="round"
      />
      <line x1="70" y1="0" x2="112" y2="18" stroke={props.crust} stroke-width="5" stroke-linecap="round" opacity="0.9" />
      <line x1="70" y1="44" x2="112" y2="26" stroke={props.crust} stroke-width="5" stroke-linecap="round" opacity="0.9" />
      <line x1="86" y1="-2" x2="86" y2="46" stroke={props.crust} stroke-width="5" stroke-linecap="round" opacity="0.9" />
    </g>
  );
}

export function DroppedSliceArt(props: {
  filling: string;
  crust: string;
  angleDeg: number;
}): JSX.Element {
  return (
    <svg
      viewBox="0 0 120 44"
      width="112"
      height="42"
      style={{
        transform: `rotate(${props.angleDeg}deg)`,
        overflow: 'visible',
        display: 'block',
        filter: 'drop-shadow(0 5px 5px rgba(0, 0, 0, 0.35))',
      }}
    >
      <StolenSliceSvgGroup filling={props.filling} crust={props.crust} />
    </svg>
  );
}

export function ForkAttackerArt(props: {
  fork: ForkStyle;
  angleDeg: number;
  sliceColors?: { filling: string; crust: string };
}): JSX.Element {
  const handleColor = () => {
    switch (props.fork) {
      case 'wooden':
        return '#92400e';
      case 'spooky':
        return '#581c87';
      case 'tiki':
        return '#15803d';
      case 'candycane':
        return '#dc2626';
      case 'gold':
        return '#eab308';
      default:
        return '#64748b';
    }
  };
  const tineColor = () => (props.fork === 'gold' ? '#facc15' : '#e2e8f0');

  return (
    <div class="pie-attacker-wrap">
      <svg
        viewBox="0 0 120 44"
        width="112"
        height="42"
        style={{ transform: `rotate(${props.angleDeg}deg)`, overflow: 'visible', display: 'block' }}
      >
        {/* Fork handle */}
        <rect x="4" y="17" width="66" height="10" rx="5" fill={handleColor()} stroke="#1e293b" stroke-width="2" />
        {/* Candy-cane stripe if candycane */}
        {props.fork === 'candycane' && (
          <line x1="10" y1="22" x2="64" y2="22" stroke="#ffffff" stroke-width="4" stroke-dasharray="6 6" />
        )}
        {/* Fork neck & 3 tines */}
        <rect x="68" y="12" width="12" height="20" rx="3" fill={tineColor()} stroke="#334155" stroke-width="2" />
        <rect x="78" y="11" width="32" height="4.5" rx="2" fill={tineColor()} stroke="#334155" stroke-width="1.5" />
        <rect x="78" y="19.5" width="34" height="5" rx="2" fill={tineColor()} stroke="#334155" stroke-width="1.5" />
        <rect x="78" y="28.5" width="32" height="4.5" rx="2" fill={tineColor()} stroke="#334155" stroke-width="1.5" />
        {/* Actual full-size stolen pie slice impaled on tines */}
        {props.sliceColors && (
          <StolenSliceSvgGroup filling={props.sliceColors.filling} crust={props.sliceColors.crust} />
        )}
      </svg>
    </div>
  );
}

export const DOUGH_CUT_LINES = [
  { x1: 46, y1: 94, x2: 194, y2: 94 },
  { x1: 42, y1: 124, x2: 198, y2: 124 },
  { x1: 46, y1: 154, x2: 194, y2: 154 },
  { x1: 90, y1: 58, x2: 90, y2: 190 },
  { x1: 120, y1: 52, x2: 120, y2: 196 },
  { x1: 150, y1: 58, x2: 150, y2: 190 },
];

export function RollDoughArt(props: {
  crustColor: string;
  rollProgress: number;
  pinOffset: { x: number; y: number };
  cuttingMode?: boolean;
  cutLines?: number[];
  cutSpans?: Record<number, { minT: number; maxT: number }>;
  cutterPos?: { x: number; y: number } | null;
  size?: number;
}): JSX.Element {
  const s = () => props.size ?? 260;
  const p = () => (props.cuttingMode ? 1 : Math.max(0, Math.min(100, props.rollProgress)) / 100);
  const rx = () => 38 + p() * 54;
  const ry = () => 34 + p() * 44;
  const cutSet = () => props.cutLines ?? [];

  return (
    <svg viewBox="0 0 240 240" width={s()} height={s()} style={{ display: 'block', overflow: 'visible' }}>
      {/* Wooden pastry board */}
      <rect x="14" y="24" width="212" height="192" rx="22" fill="#b45309" stroke="#78350f" stroke-width="4" />
      <rect x="22" y="32" width="196" height="176" rx="16" fill="#d97706" opacity="0.55" />
      {/* Dough ball flattening into a sheet */}
      <ellipse
        cx="120"
        cy="124"
        rx={rx()}
        ry={ry()}
        fill="#fde68a"
        stroke={props.crustColor}
        stroke-width="4"
      />
      <ellipse
        cx="112"
        cy="114"
        rx={rx() * 0.65}
        ry={ry() * 0.55}
        fill="#fef9c3"
        opacity="0.55"
      />
      {/* Dough score/cut lines when cutting (and faint guide lines once nearly rolled) */}
      <Show when={!props.cuttingMode && p() >= 0.75}>
        <g stroke="#b45309" stroke-width="2.5" stroke-dasharray="7 6" opacity={(p() - 0.75) * 2.4}>
          <For each={DOUGH_CUT_LINES}>
            {(line) => (
              <line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} stroke-linecap="round" />
            )}
          </For>
        </g>
      </Show>
      <Show when={props.cuttingMode}>
        <g>
          <For each={DOUGH_CUT_LINES}>
            {(line, idx) => {
              const isCut = () => cutSet().includes(idx());
              const isVertical = idx() >= 3;
              const span = () => props.cutSpans?.[idx()];
              return (
                <g>
                  {/* Dough strip ridge highlight along cut line */}
                  <line
                    x1={line.x1}
                    y1={line.y1}
                    x2={line.x2}
                    y2={line.y2}
                    stroke="#fef08a"
                    stroke-width="7"
                    stroke-linecap="round"
                    opacity={isCut() ? 0.25 : 0.45}
                  />
                  <line
                    x1={line.x1}
                    y1={line.y1}
                    x2={line.x2}
                    y2={line.y2}
                    stroke={isCut() ? '#78350f' : '#92400e'}
                    stroke-width={isCut() ? 4 : 3}
                    stroke-dasharray={isCut() ? undefined : '7 6'}
                    stroke-linecap="round"
                    opacity={isCut() ? 0.75 : 0.85}
                  />
                  <Show when={!isCut() && span()}>
                    {(sp) => {
                      const sx1 = line.x1 + (line.x2 - line.x1) * sp().minT;
                      const sy1 = line.y1 + (line.y2 - line.y1) * sp().minT;
                      const sx2 = line.x1 + (line.x2 - line.x1) * sp().maxT;
                      const sy2 = line.y1 + (line.y2 - line.y1) * sp().maxT;
                      return (
                        <line
                          x1={sx1}
                          y1={sy1}
                          x2={sx2}
                          y2={sy2}
                          stroke="#78350f"
                          stroke-width="5"
                          stroke-linecap="round"
                        />
                      );
                    }}
                  </Show>
                  <Show when={isCut()}>
                    <g class="pie-cut-strip-fly">
                      {isVertical ? (
                        <rect
                          x={line.x1 - 7}
                          y={line.y1}
                          width="14"
                          height={line.y2 - line.y1}
                          rx="7"
                          fill={props.crustColor}
                          stroke="#78350f"
                          stroke-width="2"
                        />
                      ) : (
                        <rect
                          x={line.x1}
                          y={line.y1 - 7}
                          width={line.x2 - line.x1}
                          height="14"
                          rx="7"
                          fill={props.crustColor}
                          stroke="#78350f"
                          stroke-width="2"
                        />
                      )}
                    </g>
                  </Show>
                </g>
              );
            }}
          </For>
        </g>
      </Show>
      {/* Rolling pin (only in roll phase) */}
      <Show when={!props.cuttingMode}>
        <g transform={`translate(${props.pinOffset.x}, ${props.pinOffset.y})`}>
          <rect x="34" y="109" width="24" height="12" rx="6" fill="#78350f" stroke="#451a03" stroke-width="2" />
          <rect x="182" y="109" width="24" height="12" rx="6" fill="#78350f" stroke="#451a03" stroke-width="2" />
          <rect x="54" y="99" width="132" height="32" rx="10" fill="#f59e0b" stroke="#78350f" stroke-width="3" />
          <line x1="64" y1="108" x2="176" y2="108" stroke="#fef08a" stroke-width="3" stroke-linecap="round" opacity="0.65" />
        </g>
      </Show>
      {/* Kitchen cutting knife (resting on board when idle, following finger while cutting) */}
      <Show when={props.cuttingMode}>
        <g
          transform={`translate(${props.cutterPos ? props.cutterPos.x : 186}, ${props.cutterPos ? props.cutterPos.y : 68}) rotate(${props.cutterPos ? -32 : 20})`}
          style={{ 'pointer-events': 'none' }}
        >
          {/* Blade */}
          <path
            d="M 0 0 L 8 -46 Q 16 -42 16 -26 L 12 4 Z"
            fill="#e2e8f0"
            stroke="#334155"
            stroke-width="2.2"
            stroke-linejoin="round"
          />
          <line x1="5" y1="-8" x2="9" y2="-38" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8" />
          {/* Handle */}
          <rect x="-1" y="2" width="14" height="36" rx="6" fill="#78350f" stroke="#451a03" stroke-width="2.2" />
          <circle cx="6" cy="12" r="2" fill="#cbd5e1" />
          <circle cx="6" cy="24" r="2" fill="#cbd5e1" />
        </g>
      </Show>
    </svg>
  );
}

export function WoodenSpoonArt(props: { size?: number }): JSX.Element {
  const h = () => props.size ?? 195;
  const w = () => Math.round((h() * 80) / 180);
  return (
    <svg viewBox="0 0 80 180" width={w()} height={h()} style={{ display: 'block', overflow: 'visible' }}>
      {/* Fixed-length wooden spoon handle */}
      <rect x="33" y="72" width="14" height="104" rx="7" fill="#b45309" stroke="#451a03" stroke-width="3" />
      <line x1="38" y1="84" x2="38" y2="168" stroke="#d97706" stroke-width="2.5" stroke-linecap="round" opacity="0.65" />
      {/* Spoon bowl at top */}
      <ellipse cx="40" cy="44" rx="26" ry="34" fill="#d97706" stroke="#451a03" stroke-width="3" />
      <ellipse cx="40" cy="44" rx="17" ry="24" fill="#b45309" opacity="0.55" />
      <ellipse cx="33" cy="34" rx="5" ry="12" fill="#fbbf24" opacity="0.45" />
    </svg>
  );
}

export function KitchenBackdropArt(props: { theme: PieKitchenTheme }): JSX.Element {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" class="decorate-room-bg" aria-hidden="true">
      {props.theme === 'cozy' && (
        <g>
          <rect width="400" height="500" fill="#78350f" />
          <rect x="24" y="24" width="120" height="110" rx="8" fill="#0ea5e9" stroke="#fef3c7" stroke-width="6" />
          <rect x="256" y="24" width="120" height="110" rx="8" fill="#b45309" stroke="#451a03" stroke-width="5" />
          <rect y="360" width="400" height="140" fill="#92400e" />
        </g>
      )}
      {props.theme === 'autumn' && (
        <g>
          <rect width="400" height="500" fill="#451a03" />
          <circle cx="80" cy="90" r="46" fill="#ea580c" opacity="0.25" />
          <circle cx="320" cy="110" r="54" fill="#f97316" opacity="0.2" />
          <rect y="360" width="400" height="140" fill="#7c2d12" />
        </g>
      )}
      {props.theme === 'beach' && (
        <g>
          <rect width="400" height="360" fill="#0284c7" />
          <circle cx="330" cy="80" r="36" fill="#fde047" />
          <rect y="280" width="400" height="90" fill="#0d9488" />
          <rect y="360" width="400" height="140" fill="#eab308" />
        </g>
      )}
      {props.theme === 'northpole' && (
        <g>
          <rect width="400" height="500" fill="#1e3a8a" />
          <circle cx="65" cy="70" r="4" fill="#fff" opacity="0.8" />
          <circle cx="155" cy="45" r="3" fill="#fff" opacity="0.7" />
          <circle cx="290" cy="90" r="4" fill="#fff" opacity="0.8" />
          <circle cx="345" cy="55" r="3" fill="#fff" opacity="0.7" />
          <rect y="360" width="400" height="140" fill="#7f1d1d" />
        </g>
      )}
    </svg>
  );
}

export function MakePieTileArt(): JSX.Element {
  return (
    <svg viewBox="0 0 64 64" class="tile-art">
      <circle cx="32" cy="34" r="24" fill="#cbd5e1" stroke="#475569" stroke-width="2.5" />
      <circle cx="32" cy="34" r="20" fill="#d97706" stroke="#78350f" stroke-width="2" stroke-dasharray="5 2" />
      <circle cx="32" cy="34" r="15" fill="#dc2626" />
      <line x1="20" y1="30" x2="44" y2="30" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round" />
      <line x1="20" y1="38" x2="44" y2="38" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round" />
      <line x1="28" y1="22" x2="28" y2="46" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round" />
      <line x1="36" y1="22" x2="36" y2="46" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round" />
    </svg>
  );
}
