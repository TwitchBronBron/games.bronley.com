import { Show } from 'solid-js';
import type { StinkyClothingKind, WasherTier } from '../sockLevels';
import { FeedFoodArt } from './FeedArt';
import { OrderItemArt } from './OrderItemArt';

function getGarmentFill(lvl: number, baseColor: string): string {
  if (lvl < 0.2) return baseColor;
  if (lvl < 0.5) return '#ecfccb';
  if (lvl < 0.8) return '#d9f99d';
  return '#bef264';
}

function getStinkSplotchColor(itemId: string): string {
  switch (itemId) {
    case 'onion':
    case 'garlic':
      return '#f1f5f9';
    case 'rotten_egg':
    case 'swamp_sauce':
    case 'broccoli':
    case 'cabbage':
    case 'durian':
      return '#84cc16';
    case 'pickle':
    case 'vinegar':
      return '#a3e635';
    case 'blue_cheese':
      return '#2563eb';
    case 'limburger':
    case 'mushy_banana':
      return '#eab308';
    case 'rotten_pumpkin':
    case 'muddy_acorn':
    case 'rotting_leaves':
      return '#ea580c';
    case 'skunk':
      return '#334155';
    case 'sardines':
    case 'tuna':
      return '#38bdf8';
    default:
      return '#65a30d';
  }
}

const SPLOTCH_COORDS = [
  { x: 74, y: 78, r: 8 },
  { x: 96, y: 112, r: 9 },
  { x: 68, y: 126, r: 7 },
  { x: 112, y: 142, r: 8 },
  { x: 84, y: 94, r: 6 },
  { x: 62, y: 102, r: 7 },
  { x: 100, y: 132, r: 8 },
  { x: 86, y: 150, r: 7 },
  { x: 76, y: 62, r: 6 },
  { x: 120, y: 154, r: 6 },
];

export function StinkyClothingArt(props: {
  kind: StinkyClothingKind;
  stinkLevel: number;
  stinkItems?: string[];
  open?: boolean;
  size?: number;
}) {
  const size = () => props.size ?? 190;
  const lvl = () => {
    const base = Math.max(0, Math.min(1, props.stinkLevel));
    const bonus = Math.min(0.45, (props.stinkItems?.length ?? 0) * 0.035);
    return Math.min(1, base + bonus);
  };

  const renderGarment = () => {
    const t = lvl();
    switch (props.kind) {
      case 'shirt': {
        const fill = getGarmentFill(t, '#f8fafc');
        return (
          <g>
            <path
              d="M54 34 L22 56 L36 86 L52 76 L52 172 L128 172 L128 76 L144 86 L158 56 L126 34 Q90 48 54 34 Z"
              fill={fill}
              stroke="#334155"
              stroke-width="4"
              stroke-linejoin="round"
            />
            <ellipse
              cx="90"
              cy="36"
              rx={props.open ? 28 : 20}
              ry={props.open ? 13 : 7}
              fill={props.open ? '#1e293b' : '#cbd5e1'}
              stroke="#334155"
              stroke-width="3.5"
            />
            <Show when={t >= 0.3}>
              <circle cx="76" cy="108" r="10" fill="#84cc16" opacity="0.65" />
              <circle cx="106" cy="136" r="12" fill="#65a30d" opacity="0.55" />
            </Show>
          </g>
        );
      }
      case 'shoes': {
        const fill = getGarmentFill(t, '#ef4444');
        return (
          <g>
            <path
              d="M28 148 L28 110 L58 64 L88 86 L144 106 C162 112 162 148 144 148 Z"
              fill={fill}
              stroke="#334155"
              stroke-width="4"
              stroke-linejoin="round"
            />
            <rect x="24" y="148" width="136" height="20" rx="8" fill="#ffffff" stroke="#334155" stroke-width="3.5" />
            <ellipse
              cx="66"
              cy="76"
              rx={props.open ? 26 : 18}
              ry={props.open ? 12 : 7}
              fill={props.open ? '#1e293b' : '#cbd5e1'}
              stroke="#334155"
              stroke-width="3"
            />
            <Show when={t >= 0.3}>
              <circle cx="96" cy="126" r="10" fill="#84cc16" opacity="0.7" />
              <circle cx="128" cy="132" r="8" fill="#65a30d" opacity="0.65" />
            </Show>
          </g>
        );
      }
      case 'gloves': {
        const fill = getGarmentFill(t, '#38bdf8');
        return (
          <g>
            <path
              d="M52 166 L52 84 A26 26 0 0 1 104 84 L104 102 L124 88 C134 82 144 96 134 110 L108 142 L108 166 Z"
              fill={fill}
              stroke="#334155"
              stroke-width="4"
              stroke-linejoin="round"
            />
            <rect x="46" y="158" width="68" height="20" rx="7" fill="#e2e8f0" stroke="#334155" stroke-width="3.5" />
            <ellipse
              cx="80"
              cy="176"
              rx={props.open ? 32 : 24}
              ry={props.open ? 12 : 7}
              fill={props.open ? '#1e293b' : '#cbd5e1'}
              stroke="#334155"
              stroke-width="3"
            />
            <Show when={t >= 0.3}>
              <circle cx="76" cy="108" r="9" fill="#84cc16" opacity="0.7" />
              <circle cx="96" cy="134" r="8" fill="#65a30d" opacity="0.6" />
            </Show>
          </g>
        );
      }
      case 'sock':
      default: {
        const fill = getGarmentFill(t, '#f8fafc');
        return (
          <g>
            <path
              d="M54 34 L106 34 L106 112 L138 134 C156 146 148 178 120 176 L62 162 C50 158 46 144 48 128 Z"
              fill={fill}
              stroke="#334155"
              stroke-width="4"
              stroke-linejoin="round"
            />
            <path d="M48 120 Q72 124 72 150 L54 156 Q46 144 48 120 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5" />
            <path d="M124 125 C146 138 144 176 120 176 L112 174 C122 158 120 140 124 125 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5" />
            <line x1="55" y1="52" x2="105" y2="52" stroke="#ef4444" stroke-width="6" />
            <line x1="55" y1="64" x2="105" y2="64" stroke="#3b82f6" stroke-width="6" />
            <ellipse
              cx="80"
              cy="34"
              rx={props.open ? 34 : 27}
              ry={props.open ? 14 : 9}
              fill={props.open ? '#1e293b' : '#cbd5e1'}
              stroke="#334155"
              stroke-width="3.5"
            />
            <Show when={t >= 0.3}>
              <circle cx="72" cy="98" r="8" fill="#84cc16" opacity="0.65" />
              <circle cx="94" cy="134" r="10" fill="#65a30d" opacity="0.55" />
            </Show>
          </g>
        );
      }
    }
  };

  return (
    <svg width={size()} height={size() * 1.1} viewBox="0 0 180 200" aria-hidden="true">
      <ellipse cx="94" cy="186" rx="54" ry="10" fill="rgba(0,0,0,0.22)" />
      <Show when={lvl() >= 0.2}>
        <g opacity={Math.min(1, lvl() * 1.1)}>
          <path d="M46 42 Q38 26 48 14" fill="none" stroke="#84cc16" stroke-width="4" stroke-linecap="round" />
          <path d="M90 30 Q82 14 92 4" fill="none" stroke="#a3e635" stroke-width="4" stroke-linecap="round" />
          <path d="M126 44 Q134 28 124 14" fill="none" stroke="#84cc16" stroke-width="4" stroke-linecap="round" />
        </g>
      </Show>
      {renderGarment()}
      {(props.stinkItems ?? []).slice(-10).map((itemId, idx) => {
        const pt = SPLOTCH_COORDS[idx % SPLOTCH_COORDS.length];
        return (
          <circle
            cx={pt.x}
            cy={pt.y}
            r={pt.r}
            fill={getStinkSplotchColor(itemId)}
            opacity="0.72"
            stroke="rgba(15,23,42,0.22)"
            stroke-width="1.2"
          />
        );
      })}
      <Show when={lvl() >= 0.65}>
        <g transform="translate(132, 68)">
          <ellipse cx="-5" cy="-4" rx="5" ry="3" fill="#e0f2fe" />
          <ellipse cx="5" cy="-4" rx="5" ry="3" fill="#e0f2fe" />
          <circle cx="0" cy="0" r="4" fill="#1e293b" />
        </g>
      </Show>
    </svg>
  );
}

export function StinkySockArt(props: { stinkLevel: number; open?: boolean; size?: number }) {
  return (
    <StinkyClothingArt
      kind="sock"
      stinkLevel={props.stinkLevel}
      open={props.open}
      size={props.size}
    />
  );
}

const ORDER_SHARED = new Set(['onion', 'broccoli', 'strawberry', 'lemon']);
const FEED_SHARED = new Set(['soap']);

export function SockItemArt(props: { itemId: string; size?: number }) {
  const size = () => props.size ?? 60;

  const renderCustom = (id: string) => {
    switch (id) {
      case 'rotten_egg':
        return (
          <g>
            <path d="M50 18 C32 18 22 44 24 64 C26 80 38 88 50 88 C62 88 74 80 76 64 C78 44 68 18 50 18 Z" fill="#d9f99d" stroke="#4d7c0f" stroke-width="3" />
            <path d="M28 52 L42 46 L50 56 L62 44 L72 52" fill="none" stroke="#365314" stroke-width="3" stroke-linejoin="round" />
            <circle cx="48" cy="68" r="11" fill="#84cc16" />
          </g>
        );
      case 'mushy_banana':
        return (
          <g>
            <path d="M22 66 C34 86 72 80 82 36 C84 26 78 20 74 24 C68 54 44 64 26 58 C20 56 18 60 22 66 Z" fill="#a16207" stroke="#451a03" stroke-width="3" stroke-linejoin="round" />
            <circle cx="54" cy="64" r="6" fill="#451a03" opacity="0.65" />
            <circle cx="70" cy="46" r="5" fill="#4d7c0f" opacity="0.7" />
          </g>
        );
      case 'sour_apple':
        return (
          <g>
            <path d="M50 26 C32 22 18 36 20 58 C22 78 36 88 48 84 C50 83 50 83 52 84 C64 88 78 78 80 58 C82 36 68 22 50 26 Z" fill="#84cc16" stroke="#3f6212" stroke-width="3" />
            <circle cx="62" cy="54" r="10" fill="#78350f" opacity="0.75" />
            <path d="M50 26 Q52 14 58 10" fill="none" stroke="#78350f" stroke-width="4" stroke-linecap="round" />
          </g>
        );
      case 'rotten_strawberry':
        return (
          <g>
            <path d="M50 86 C32 82 22 56 26 38 C29 28 38 24 50 24 C62 24 71 28 74 38 C78 56 68 82 50 86 Z" fill="#9f1239" stroke="#4c0519" stroke-width="3" />
            <circle cx="42" cy="52" r="9" fill="#84cc16" opacity="0.8" />
            <circle cx="60" cy="64" r="7" fill="#65a30d" opacity="0.8" />
          </g>
        );
      case 'rotten_pumpkin':
        return (
          <g>
            <rect x="45" y="14" width="10" height="14" rx="3" fill="#3f6212" />
            <ellipse cx="50" cy="56" rx="32" ry="26" fill="#c2410c" stroke="#431407" stroke-width="3" />
            <circle cx="38" cy="54" r="9" fill="#65a30d" opacity="0.8" />
            <circle cx="62" cy="60" r="8" fill="#365314" opacity="0.75" />
          </g>
        );
      case 'rotting_leaves':
        return (
          <g>
            <path d="M22 68 Q34 26 76 22 Q72 64 22 68 Z" fill="#b45309" stroke="#451a03" stroke-width="3" />
            <path d="M34 78 Q52 44 82 46 Q74 82 34 78 Z" fill="#65a30d" stroke="#365314" stroke-width="3" />
          </g>
        );
      case 'muddy_acorn':
        return (
          <g>
            <path d="M28 42 C28 68 42 84 50 86 C58 84 72 68 72 42 Z" fill="#78350f" stroke="#451a03" stroke-width="3" />
            <path d="M22 42 A28 18 0 0 1 78 42 Z" fill="#451a03" />
            <circle cx="52" cy="64" r="8" fill="#65a30d" opacity="0.75" />
          </g>
        );
      case 'garlic':
        return (
          <g>
            <path d="M50 14 L46 28 C30 34 22 52 24 68 C26 80 38 86 50 86 C62 86 74 80 76 68 C78 52 70 34 54 28 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="3" />
            <path d="M50 28 Q36 56 42 84 M50 28 Q64 56 58 84" fill="none" stroke="#cbd5e1" stroke-width="2.5" />
          </g>
        );
      case 'limburger':
        return (
          <g>
            <path d="M16 64 L54 24 L84 46 L84 74 L16 74 Z" fill="#fde047" stroke="#65a30d" stroke-width="3" stroke-linejoin="round" />
            <circle cx="38" cy="58" r="5" fill="#84cc16" />
            <circle cx="60" cy="62" r="6" fill="#65a30d" />
            <circle cx="72" cy="50" r="4" fill="#84cc16" />
          </g>
        );
      case 'blue_cheese':
        return (
          <g>
            <path d="M16 66 L52 24 L84 46 L84 76 L16 76 Z" fill="#f8fafc" stroke="#475569" stroke-width="3" stroke-linejoin="round" />
            <circle cx="38" cy="58" r="5.5" fill="#1d4ed8" />
            <circle cx="58" cy="62" r="6" fill="#2563eb" />
            <circle cx="70" cy="48" r="4.5" fill="#1e40af" />
            <circle cx="48" cy="44" r="3.5" fill="#3b82f6" />
          </g>
        );
      case 'vinegar':
        return (
          <g>
            <rect x="42" y="12" width="16" height="12" rx="3" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" />
            <path d="M40 24 L60 24 L68 42 L68 84 Q50 88 32 84 L32 42 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="3" stroke-linejoin="round" />
            <rect x="36" y="50" width="28" height="18" rx="4" fill="#ffffff" stroke="#ca8a04" stroke-width="2" />
            <text x="50" y="63" text-anchor="middle" font-size="11" font-weight="900" fill="#991b1b">VIN</text>
          </g>
        );
      case 'skunk':
        return (
          <g>
            {/* Fluffy striped tail */}
            <path d="M62 66 C86 64 90 28 70 18 C58 14 54 28 62 42" fill="#1e293b" stroke="#0f172a" stroke-width="3" />
            <path d="M68 58 C80 54 82 32 70 22" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" />
            {/* Body & head */}
            <ellipse cx="46" cy="64" rx="22" ry="16" fill="#1e293b" stroke="#0f172a" stroke-width="3" />
            <circle cx="30" cy="48" r="14" fill="#1e293b" stroke="#0f172a" stroke-width="3" />
            <path d="M26 36 L34 36 L38 56 L22 56 Z" fill="#ffffff" />
            <circle cx="24" cy="46" r="2.5" fill="#ffffff" />
            <circle cx="18" cy="52" r="2.5" fill="#f472b6" />
          </g>
        );
      case 'sardines':
        return (
          <g>
            <rect x="16" y="34" width="68" height="40" rx="10" fill="#94a3b8" stroke="#334155" stroke-width="3" />
            <ellipse cx="42" cy="54" rx="18" ry="8" fill="#38bdf8" stroke="#0369a1" stroke-width="2" />
            <ellipse cx="58" cy="58" rx="16" ry="7" fill="#60a5fa" stroke="#0369a1" stroke-width="2" />
          </g>
        );
      case 'durian':
        return (
          <g>
            <ellipse cx="50" cy="54" rx="28" ry="32" fill="#84cc16" stroke="#3f6212" stroke-width="3" />
            <polygon points="50,14 44,24 56,24" fill="#3f6212" />
            <polygon points="20,42 28,36 28,48" fill="#3f6212" />
            <polygon points="80,42 72,36 72,48" fill="#3f6212" />
            <polygon points="22,68 30,62 30,74" fill="#3f6212" />
            <polygon points="78,68 70,62 70,74" fill="#3f6212" />
          </g>
        );
      case 'cabbage':
        return (
          <g>
            <circle cx="50" cy="52" r="30" fill="#84cc16" stroke="#3f6212" stroke-width="3" />
            <path d="M26 48 Q44 30 62 42 Q74 54 60 72 Q42 78 30 62" fill="none" stroke="#4d7c0f" stroke-width="3" stroke-linecap="round" />
          </g>
        );
      case 'pickle':
        return (
          <g>
            <rect x="34" y="16" width="32" height="68" rx="16" transform="rotate(-18 50 50)" fill="#16a34a" stroke="#14532d" stroke-width="3" />
            <circle cx="44" cy="42" r="3" fill="#14532d" />
            <circle cx="56" cy="58" r="3" fill="#14532d" />
            <circle cx="46" cy="64" r="2.5" fill="#14532d" />
          </g>
        );
      case 'tuna':
        return (
          <g>
            <ellipse cx="50" cy="64" rx="32" ry="14" fill="#cbd5e1" stroke="#475569" stroke-width="3" />
            <rect x="18" y="38" width="64" height="26" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <ellipse cx="50" cy="38" rx="32" ry="12" fill="#e2e8f0" stroke="#475569" stroke-width="3" />
            <ellipse cx="50" cy="38" rx="22" ry="7" fill="#fca5a5" />
          </g>
        );
      case 'mushroom':
        return (
          <g>
            <rect x="40" y="50" width="20" height="32" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="3" />
            <path d="M18 52 A32 28 0 0 1 82 52 Z" fill="#84cc16" stroke="#3f6212" stroke-width="3" />
            <circle cx="38" cy="38" r="5" fill="#fef08a" />
            <circle cx="62" cy="40" r="4" fill="#fef08a" />
          </g>
        );
      case 'swamp_sauce':
        return (
          <g>
            <rect x="42" y="14" width="16" height="14" rx="3" fill="#1e293b" />
            <path d="M36 28 L64 28 L72 84 L28 84 Z" fill="#65a30d" stroke="#365314" stroke-width="3" stroke-linejoin="round" />
            <circle cx="50" cy="56" r="10" fill="#bef264" />
          </g>
        );
      case 'mint':
        return (
          <g>
            <path d="M24 76 Q50 50 78 20" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" />
            <ellipse cx="54" cy="46" rx="22" ry="14" transform="rotate(-35 54 46)" fill="#4ade80" stroke="#15803d" stroke-width="3" />
          </g>
        );
      case 'flower':
        return (
          <g>
            <line x1="50" y1="50" x2="50" y2="86" stroke="#16a34a" stroke-width="5" stroke-linecap="round" />
            {[0, 72, 144, 216, 288].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return <circle cx={50 + Math.cos(rad) * 18} cy={38 + Math.sin(rad) * 18} r="12" fill="#f472b6" stroke="#db2777" stroke-width="2" />;
            })}
            <circle cx="50" cy="38" r="10" fill="#fde047" stroke="#ca8a04" stroke-width="2" />
          </g>
        );
      case 'toothpaste':
      default:
        return (
          <g>
            <polygon points="20,66 64,22 78,36 34,80" fill="#38bdf8" stroke="#0369a1" stroke-width="3" stroke-linejoin="round" />
            <rect x="68" y="18" width="14" height="14" rx="3" transform="rotate(45 75 25)" fill="#ffffff" stroke="#0369a1" stroke-width="2.5" />
          </g>
        );
    }
  };

  return (
    <Show
      when={ORDER_SHARED.has(props.itemId)}
      fallback={
        <Show
          when={FEED_SHARED.has(props.itemId)}
          fallback={
            <svg width={size()} height={size()} viewBox="0 0 100 100" aria-hidden="true">
              {renderCustom(props.itemId)}
            </svg>
          }
        >
          <FeedFoodArt foodId={props.itemId} size={size()} />
        </Show>
      }
    >
      <OrderItemArt itemId={props.itemId} size={size()} />
    </Show>
  );
}

export function WashingMachineArt(props: {
  tier?: WasherTier;
  open?: boolean;
  spinning?: boolean;
  size?: number;
}) {
  const size = () => props.size ?? 150;
  const tier = () => props.tier ?? 'medium';

  const bodyFill = () =>
    tier() === 'old' ? '#d6d3d1' : tier() === 'new' ? '#1e293b' : '#f8fafc';
  const topFill = () =>
    tier() === 'old' ? '#a8a29e' : tier() === 'new' ? '#334155' : '#cbd5e1';
  const strokeCol = () =>
    tier() === 'old' ? '#57534e' : tier() === 'new' ? '#38bdf8' : '#334155';
  const ringCol = () =>
    tier() === 'old' ? '#78716c' : tier() === 'new' ? '#0ea5e9' : '#94a3b8';

  return (
    <svg width={size()} height={size()} viewBox="0 0 160 160" aria-hidden="true">
      <rect x="20" y="14" width="120" height="134" rx="18" fill={bodyFill()} stroke={strokeCol()} stroke-width="4.5" />
      <rect x="20" y="14" width="120" height="30" rx="14" fill={topFill()} stroke={strokeCol()} stroke-width="4" />
      <rect x="32" y="22" width="30" height="14" rx="4" fill="#64748b" />
      <circle cx="96" cy="29" r="5" fill={tier() === 'new' ? '#ef4444' : '#22c55e'} />
      <circle cx="114" cy="29" r="6" fill={tier() === 'new' ? '#38bdf8' : '#3b82f6'} />
      <Show when={tier() === 'old'}>
        <circle cx="34" cy="130" r="6" fill="#92400e" opacity="0.6" />
        <circle cx="124" cy="60" r="5" fill="#92400e" opacity="0.5" />
      </Show>
      <circle cx="80" cy="92" r="40" fill={ringCol()} stroke={strokeCol()} stroke-width="4" />
      <circle
        cx="80"
        cy="92"
        r="30"
        fill={props.open ? '#0f172a' : props.spinning ? '#38bdf8' : '#bae6fd'}
        stroke="#475569"
        stroke-width="3"
      />
      <Show when={props.spinning}>
        <g class="sock-washer-drum">
          <circle cx="68" cy="84" r="9" fill="#ffffff" opacity="0.85" />
          <circle cx="90" cy="100" r="8" fill="#ffffff" opacity="0.85" />
          <circle cx="92" cy="80" r="6" fill="#bef264" opacity="0.9" />
          <path d="M62 96 Q80 86 98 96" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
        </g>
      </Show>
    </svg>
  );
}

export function StinkySockTileArt() {
  return (
    <svg viewBox="0 0 180 130" width="100%" height="100%" aria-hidden="true">
      <g transform="translate(10, 4) scale(0.58)">
        <StinkySockArt stinkLevel={0.8} size={180} />
      </g>
      <g transform="translate(110, 18) scale(0.54)">
        <OrderItemArt itemId="onion" size={100} />
      </g>
      <g transform="translate(114, 66) scale(0.5)">
        <SockItemArt itemId="rotten_egg" size={100} />
      </g>
    </svg>
  );
}
