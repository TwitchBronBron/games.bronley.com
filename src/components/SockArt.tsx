import { Show } from 'solid-js';
import { FeedFoodArt } from './FeedArt';
import { OrderItemArt } from './OrderItemArt';

export function StinkySockArt(props: { stinkLevel: number; open?: boolean; size?: number }) {
  const size = () => props.size ?? 190;
  const lvl = () => Math.max(0, Math.min(1, props.stinkLevel));

  const sockFill = () => {
    const t = lvl();
    if (t < 0.2) return '#f8fafc';
    if (t < 0.5) return '#ecfccb';
    if (t < 0.8) return '#d9f99d';
    return '#bef264';
  };

  return (
    <svg width={size()} height={size() * 1.1} viewBox="0 0 180 200" aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="98" cy="186" rx="54" ry="10" fill="rgba(0,0,0,0.22)" />

      {/* Stink clouds behind sock as stinkLevel rises */}
      <Show when={lvl() >= 0.2}>
        <g opacity={Math.min(1, lvl() * 1.1)}>
          <path d="M46 42 Q38 26 48 14" fill="none" stroke="#84cc16" stroke-width="4" stroke-linecap="round" />
          <path d="M90 30 Q82 14 92 4" fill="none" stroke="#a3e635" stroke-width="4" stroke-linecap="round" />
          <path d="M126 44 Q134 28 124 14" fill="none" stroke="#84cc16" stroke-width="4" stroke-linecap="round" />
        </g>
      </Show>

      {/* Main sock body */}
      <path
        d="M54 34 L106 34 L106 112 L138 134 C156 146 148 178 120 176 L62 162 C50 158 46 144 48 128 Z"
        fill={sockFill()}
        stroke="#334155"
        stroke-width="4"
        stroke-linejoin="round"
      />

      {/* Heel & toe patches */}
      <path d="M48 120 Q72 124 72 150 L54 156 Q46 144 48 120 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5" />
      <path d="M124 125 C146 138 144 176 120 176 L112 174 C122 158 120 140 124 125 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5" />

      {/* Stripes near cuff */}
      <line x1="55" y1="52" x2="105" y2="52" stroke="#ef4444" stroke-width="6" />
      <line x1="55" y1="64" x2="105" y2="64" stroke="#3b82f6" stroke-width="6" />

      {/* Sock opening / cuff (stretches wider when open) */}
      <ellipse
        cx="80"
        cy="34"
        rx={props.open ? 34 : 27}
        ry={props.open ? 14 : 9}
        fill={props.open ? '#1e293b' : '#cbd5e1'}
        stroke="#334155"
        stroke-width="3.5"
      />

      {/* Stink splats & buzzing flies */}
      <Show when={lvl() >= 0.3}>
        <circle cx="72" cy="98" r="8" fill="#84cc16" opacity="0.65" />
        <circle cx="94" cy="134" r="10" fill="#65a30d" opacity="0.55" />
      </Show>
      <Show when={lvl() >= 0.65}>
        <circle cx="116" cy="148" r="9" fill="#84cc16" opacity="0.7" />
        <circle cx="66" cy="138" r="6" fill="#4d7c0f" opacity="0.6" />
        {/* Buzzing fly */}
        <g transform="translate(132, 68)">
          <ellipse cx="-5" cy="-4" rx="5" ry="3" fill="#e0f2fe" />
          <ellipse cx="5" cy="-4" rx="5" ry="3" fill="#e0f2fe" />
          <circle cx="0" cy="0" r="4" fill="#1e293b" />
        </g>
      </Show>
    </svg>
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
            <path d="M38 14 Q34 6 40 2 M62 14 Q66 6 60 2" fill="none" stroke="#65a30d" stroke-width="3" stroke-linecap="round" />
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
            <path d="M46 18 Q42 10 48 4 M66 24 Q70 16 64 10" fill="none" stroke="#84cc16" stroke-width="3" stroke-linecap="round" />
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

export function WashingMachineArt(props: { open?: boolean; spinning?: boolean; size?: number }) {
  const size = () => props.size ?? 150;
  return (
    <svg width={size()} height={size()} viewBox="0 0 160 160" aria-hidden="true">
      <rect x="20" y="14" width="120" height="134" rx="18" fill="#f8fafc" stroke="#334155" stroke-width="4.5" />
      <rect x="20" y="14" width="120" height="30" rx="14" fill="#cbd5e1" stroke="#334155" stroke-width="4" />
      <rect x="32" y="22" width="30" height="14" rx="4" fill="#94a3b8" />
      <circle cx="96" cy="29" r="5" fill="#22c55e" />
      <circle cx="114" cy="29" r="6" fill="#3b82f6" />
      {/* Drum / Door */}
      <circle cx="80" cy="92" r="40" fill="#94a3b8" stroke="#334155" stroke-width="4" />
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
      <Show when={!props.open && !props.spinning}>
        <path d="M62 82 Q72 72 84 74" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7" />
      </Show>
    </svg>
  );
}
