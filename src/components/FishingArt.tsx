import { type JSX } from 'solid-js';
import type { BaitId, FishId, FishingBackdropTheme, PredatorKind } from '../fishingLevels';

export function BaitArt(props: { id: BaitId; size?: number }): JSX.Element {
  const s = () => props.size ?? 64;
  return (
    <svg viewBox="0 0 64 64" width={s()} height={s()} style={{ display: 'block', overflow: 'visible' }}>
      {props.id === 'worm' && (
        <g>
          <path
            d="M12 44 Q18 22 28 32 Q38 42 46 22 Q50 14 54 18"
            fill="none"
            stroke="#f472b6"
            stroke-width="10"
            stroke-linecap="round"
          />
          <path
            d="M12 44 Q18 22 28 32 Q38 42 46 22 Q50 14 54 18"
            fill="none"
            stroke="#be185d"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-dasharray="4 6"
          />
          <circle cx="52" cy="18" r="2" fill="#1e293b" />
        </g>
      )}
      {props.id === 'spinner' && (
        <g>
          <line x1="12" y1="32" x2="52" y2="32" stroke="#94a3b8" stroke-width="3" />
          <ellipse cx="30" cy="20" rx="12" ry="6" transform="rotate(-18 30 20)" fill="#facc15" stroke="#a16207" stroke-width="2" />
          <rect x="26" y="28" width="16" height="8" rx="4" fill="#ef4444" stroke="#7f1d1d" stroke-width="2" />
          <path d="M48 32 Q56 26 52 20 M48 32 Q56 38 52 44" fill="none" stroke="#475569" stroke-width="2.5" stroke-linecap="round" />
        </g>
      )}
      {props.id === 'corn' && (
        <g>
          <circle cx="24" cy="36" r="10" fill="#fde047" stroke="#ca8a04" stroke-width="2.4" />
          <circle cx="38" cy="38" r="9" fill="#facc15" stroke="#ca8a04" stroke-width="2.4" />
          <circle cx="31" cy="24" r="10" fill="#fef08a" stroke="#ca8a04" stroke-width="2.4" />
        </g>
      )}
      {props.id === 'shrimp' && (
        <g>
          <path
            d="M46 20 Q20 14 16 32 Q14 44 26 48 Q20 36 28 30 Q36 26 46 20 Z"
            fill="#fb923c"
            stroke="#9a3412"
            stroke-width="2.4"
            stroke-linejoin="round"
          />
          <path d="M46 20 L56 14 M46 20 L54 24" stroke="#9a3412" stroke-width="2" stroke-linecap="round" />
          <circle cx="40" cy="22" r="2.2" fill="#0f172a" />
        </g>
      )}
      {props.id === 'minnow' && (
        <g>
          <path d="M12 32 L4 22 L4 42 Z" fill="#94a3b8" stroke="#334155" stroke-width="2" />
          <ellipse cx="32" cy="32" rx="20" ry="10" fill="#e2e8f0" stroke="#334155" stroke-width="2.4" />
          <path d="M16 29 Q32 24 48 29" fill="none" stroke="#38bdf8" stroke-width="3" />
          <circle cx="44" cy="30" r="2.5" fill="#0f172a" />
        </g>
      )}
      {props.id === 'feather' && (
        <g>
          <path d="M14 42 Q26 16 50 18 Q44 38 14 42 Z" fill="#ec4899" stroke="#831843" stroke-width="2.4" />
          <path d="M18 39 Q32 28 46 21" fill="none" stroke="#fbcfe8" stroke-width="2.5" stroke-linecap="round" />
          <circle cx="48" cy="20" r="5" fill="#facc15" stroke="#854d0e" stroke-width="2" />
        </g>
      )}
      {props.id === 'squid' && (
        <g>
          <path d="M22 32 Q32 8 42 32 Z" fill="#a855f7" stroke="#581c87" stroke-width="2.4" />
          <path d="M24 32 Q20 46 24 54 M32 32 Q32 48 32 56 M40 32 Q44 46 40 54" fill="none" stroke="#c084fc" stroke-width="3.5" stroke-linecap="round" />
          <circle cx="28" cy="26" r="2.2" fill="#fef08a" />
          <circle cx="36" cy="26" r="2.2" fill="#fef08a" />
        </g>
      )}
      {props.id === 'cheese' && (
        <g>
          <polygon points="10,44 52,44 44,18 14,28" fill="#facc15" stroke="#a16207" stroke-width="2.5" stroke-linejoin="round" />
          <circle cx="26" cy="34" r="4" fill="#ca8a04" />
          <circle cx="39" cy="36" r="3" fill="#ca8a04" />
          <path d="M20 14 Q18 8 22 4 M34 12 Q32 6 36 2" fill="none" stroke="#84cc16" stroke-width="2.5" stroke-linecap="round" />
        </g>
      )}
    </svg>
  );
}

const FISH_PALETTES: Record<FishId, { body: string; belly: string; fin: string; stripe?: string }> = {
  bluegill: { body: '#2563eb', belly: '#fb923c', fin: '#1d4ed8', stripe: '#1e3a8a' },
  goldfish: { body: '#f97316', belly: '#fde047', fin: '#fb923c' },
  bass: { body: '#16a34a', belly: '#dcfce7', fin: '#15803d', stripe: '#14532d' },
  catfish: { body: '#64748b', belly: '#cbd5e1', fin: '#475569' },
  gar: { body: '#65a30d', belly: '#ecfccb', fin: '#3f6212', stripe: '#365314' },
  crawfish: { body: '#dc2626', belly: '#fecaca', fin: '#991b1b' },
  piranha_fish: { body: '#6366f1', belly: '#ef4444', fin: '#4338ca' },
  angelfish: { body: '#facc15', belly: '#fef9c3', fin: '#eab308', stripe: '#0f172a' },
  tetra: { body: '#06b6d4', belly: '#ef4444', fin: '#0891b2' },
  clownfish: { body: '#f97316', belly: '#ffedd5', fin: '#ea580c', stripe: '#ffffff' },
  puffer: { body: '#eab308', belly: '#fef9c3', fin: '#ca8a04' },
  tuna: { body: '#1e40af', belly: '#e2e8f0', fin: '#facc15' },
  eel: { body: '#3f6212', belly: '#a3e635', fin: '#365314', stripe: '#1a2e05' },
  carp: { body: '#78716c', belly: '#d6d3d1', fin: '#57534e' },
  shark: { body: '#64748b', belly: '#f8fafc', fin: '#475569' },
  alligator: { body: '#4d7c0f', belly: '#bef264', fin: '#365314' },
  crocodile: { body: '#15803d', belly: '#bbf7d0', fin: '#14532d' },
};

export function BaitedHookArt(props: { bait: BaitId; size?: number }): JSX.Element {
  const s = () => props.size ?? 54;
  return (
    <div style={{ position: 'relative', width: `${s()}px`, height: `${s()}px` }}>
      {/* Metal J-Hook */}
      <svg viewBox="0 0 64 64" width={s()} height={s()} style={{ display: 'block', overflow: 'visible' }}>
        <path
          d="M32 4 L32 42 Q32 56 18 54 Q10 52 12 40 L16 44"
          fill="none"
          stroke="#e2e8f0"
          stroke-width="4.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="32" cy="6" r="3.5" fill="none" stroke="#cbd5e1" stroke-width="2.5" />
      </svg>
      {/* Bait impaled directly onto the bottom curve of the hook */}
      <div
        style={{
          position: 'absolute',
          left: '44%',
          top: '68%',
          transform: 'translate(-50%, -50%)',
          'pointer-events': 'none',
        }}
      >
        <BaitArt id={props.bait} size={Math.round(s() * 0.72)} />
      </div>
    </div>
  );
}

export function FishArt(props: { id: FishId; size?: number; flip?: boolean }): JSX.Element {
  const s = () => props.size ?? 74;
  if (props.id === 'eel') {
    const w = () => Math.round(s() * 1.38);
    const h = () => Math.round((w() * 56) / 130);
    return (
      <svg
        viewBox="0 0 130 56"
        width={w()}
        height={h()}
        style={{
          display: 'block',
          overflow: 'visible',
          transform: props.flip ? 'scaleX(-1)' : undefined,
        }}
      >
        {/* Wavy dorsal ridge fin */}
        <path
          d="M12 24 Q28 4 46 22 T82 20 T108 18"
          fill="none"
          stroke="#65a30d"
          stroke-width="8"
          stroke-linecap="round"
          opacity="0.7"
        />
        {/* Eel body outline */}
        <path
          d="M8 30 Q26 12 44 30 T80 28 T114 26"
          fill="none"
          stroke="#0f172a"
          stroke-width="18"
          stroke-linecap="round"
        />
        {/* Slimy olive-green eel body */}
        <path
          d="M8 30 Q26 12 44 30 T80 28 T114 26"
          fill="none"
          stroke="#4d7c0f"
          stroke-width="13"
          stroke-linecap="round"
        />
        {/* Slimy lime highlight */}
        <path
          d="M14 28 Q28 14 44 28 T80 26 T110 24"
          fill="none"
          stroke="#bef264"
          stroke-width="3.5"
          stroke-linecap="round"
          opacity="0.75"
        />
        {/* Eel head, sneaky eye & slime drop */}
        <ellipse cx="114" cy="26" rx="12" ry="9" fill="#4d7c0f" stroke="#0f172a" stroke-width="2.4" />
        <circle cx="117" cy="23" r="3.6" fill="#fef08a" stroke="#0f172a" stroke-width="1.5" />
        <circle cx="118" cy="23" r="1.5" fill="#0f172a" />
        <path d="M113 18 L121 20" stroke="#0f172a" stroke-width="2" stroke-linecap="round" />
        <circle cx="64" cy="40" r="3" fill="#bef264" opacity="0.8" />
        <circle cx="94" cy="42" r="2.2" fill="#bef264" opacity="0.7" />
      </svg>
    );
  }
  if (props.id === 'shark') {
    const w = () => Math.round(s() * 1.32);
    const h = () => Math.round((w() * 68) / 130);
    return (
      <svg
        viewBox="0 0 130 68"
        width={w()}
        height={h()}
        style={{
          display: 'block',
          overflow: 'visible',
          transform: props.flip ? 'scaleX(-1)' : undefined,
        }}
      >
        <path d="M22 34 L4 14 L12 34 L4 54 Z" fill="#475569" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M50 18 L60 2 L74 18 Z" fill="#475569" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M20 34 Q64 12 114 30 L92 36 L112 44 Q64 56 20 34 Z" fill="#64748b" stroke="#0f172a" stroke-width="2.6" />
        <path d="M34 38 Q68 52 98 42 Q68 42 34 38 Z" fill="#f8fafc" />
        <polygon points="94,32 98,37 102,32 106,37" fill="#ffffff" />
        <path d="M72 28 L70 38 M77 28 L75 38" stroke="#334155" stroke-width="2" stroke-linecap="round" />
        <circle cx="86" cy="27" r="3" fill="#0f172a" />
      </svg>
    );
  }
  if (props.id === 'alligator' || props.id === 'crocodile') {
    const w = () => Math.round(s() * 1.32);
    const h = () => Math.round((w() * 68) / 130);
    return (
      <svg
        viewBox="0 0 130 68"
        width={w()}
        height={h()}
        style={{
          display: 'block',
          overflow: 'visible',
          transform: props.flip ? 'scaleX(-1)' : undefined,
        }}
      >
        <path
          d="M6 34 L22 24 L76 22 L118 26 L88 34 L118 42 L76 46 L22 44 Z"
          fill={props.id === 'crocodile' ? '#15803d' : '#4d7c0f'}
          stroke="#14532d"
          stroke-width="2.6"
          stroke-linejoin="round"
        />
        <path d="M30 23 L36 17 L42 23 L48 17 L54 23 L60 17 L66 22" fill="none" stroke="#14532d" stroke-width="2.4" />
        <polygon points="90,28 94,33 98,28 102,33 106,28 110,33" fill="#ffffff" />
        <circle cx="80" cy="24" r="3.5" fill="#fef08a" stroke="#14532d" stroke-width="1.6" />
        <circle cx="81" cy="24" r="1.5" fill="#0f172a" />
      </svg>
    );
  }
  const pal = () => FISH_PALETTES[props.id];
  const isLong = () => props.id === 'gar' || props.id === 'tuna' || props.id === 'shark';
  const isRound = () => props.id === 'puffer' || props.id === 'angelfish';

  return (
    <svg
      viewBox="0 0 96 64"
      width={s()}
      height={Math.round((s() * 64) / 96)}
      style={{
        display: 'block',
        overflow: 'visible',
        transform: props.flip ? 'scaleX(-1)' : undefined,
      }}
    >
      {/* Tail fin */}
      <path d="M22 32 L4 16 L8 32 L4 48 Z" fill={pal().fin} stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round" />
      {/* Top dorsal fin */}
      <path d="M36 16 Q50 4 62 16 Z" fill={pal().fin} stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round" />
      {/* Body */}
      <ellipse
        cx="52"
        cy="32"
        rx={isLong() ? 36 : isRound() ? 24 : 30}
        ry={isLong() ? 13 : isRound() ? 22 : 18}
        fill={pal().body}
        stroke="#0f172a"
        stroke-width="2.6"
      />
      {/* Belly */}
      <path
        d={`M 30 35 Q 52 ${isRound() ? 54 : 49} 74 35 Q 52 40 30 35 Z`}
        fill={pal().belly}
        opacity="0.88"
      />
      {/* Stripes if species has them */}
      {pal().stripe && (
        <g stroke={pal().stripe} stroke-width={props.id === 'clownfish' ? 5 : 3.5} stroke-linecap="round" opacity="0.85">
          <line x1="42" y1="18" x2="42" y2="46" />
          <line x1="56" y1="17" x2="56" y2="47" />
        </g>
      )}
      {/* Puffer spikes */}
      {props.id === 'puffer' && (
        <g stroke="#713f12" stroke-width="2.4" stroke-linecap="round">
          <line x1="52" y1="8" x2="52" y2="3" />
          <line x1="68" y1="14" x2="73" y2="10" />
          <line x1="36" y1="14" x2="31" y2="10" />
          <line x1="52" y1="56" x2="52" y2="61" />
        </g>
      )}
      {/* Catfish whiskers */}
      {props.id === 'catfish' && (
        <g stroke="#0f172a" stroke-width="2.2" stroke-linecap="round" fill="none">
          <path d="M78 34 Q88 38 92 44" />
          <path d="M76 38 Q84 44 86 50" />
        </g>
      )}
      {/* Eye + Smile */}
      <circle cx="70" cy="27" r="4.8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" />
      <circle cx="71.5" cy="27" r="2.4" fill="#0f172a" />
      <path d="M74 35 Q79 37 82 34" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}

export function PredatorArt(props: {
  kind: PredatorKind;
  angleDeg: number;
  carryingFish?: FishId;
}): JSX.Element {
  return (
    <div style={{ filter: 'drop-shadow(0 5px 6px rgba(0, 0, 0, 0.4))' }}>
      <svg
        viewBox="0 0 130 68"
        width="126"
        height="66"
        style={{ transform: `rotate(${props.angleDeg}deg)`, display: 'block', overflow: 'visible' }}
      >
        {props.kind === 'bird' && (
          <g>
            {/* Swooping pelican / big bird facing +x */}
            <path d="M18 34 Q42 8 68 24 Q48 44 18 34 Z" fill="#f8fafc" stroke="#334155" stroke-width="2.6" />
            <path d="M26 26 Q12 6 38 14" fill="#e2e8f0" stroke="#334155" stroke-width="2.4" />
            <circle cx="74" cy="24" r="12" fill="#ffffff" stroke="#334155" stroke-width="2.5" />
            {/* Big orange pelican beak */}
            <path d="M84 20 L118 26 L86 38 Q82 30 84 20 Z" fill="#f97316" stroke="#9a3412" stroke-width="2.4" stroke-linejoin="round" />
            <circle cx="77" cy="21" r="2.6" fill="#0f172a" />
          </g>
        )}
        {(props.kind === 'alligator' || props.kind === 'crocodile') && (
          <g>
            {/* Long gator/croc body facing +x */}
            <path
              d="M6 34 L22 24 L76 22 L118 26 L88 34 L118 42 L76 46 L22 44 Z"
              fill={props.kind === 'crocodile' ? '#15803d' : '#4d7c0f'}
              stroke="#14532d"
              stroke-width="2.6"
              stroke-linejoin="round"
            />
            {/* Ridges */}
            <path d="M30 23 L36 17 L42 23 L48 17 L54 23 L60 17 L66 22" fill="none" stroke="#14532d" stroke-width="2.4" />
            {/* Teeth */}
            <polygon points="90,28 94,33 98,28 102,33 106,28 110,33" fill="#ffffff" />
            <circle cx="80" cy="24" r="3.5" fill="#fef08a" stroke="#14532d" stroke-width="1.6" />
            <circle cx="81" cy="24" r="1.5" fill="#0f172a" />
          </g>
        )}
        {props.kind === 'piranha' && (
          <g>
            <path d="M26 34 L8 18 L12 34 L8 50 Z" fill="#4f46e5" stroke="#1e1b4b" stroke-width="2.4" />
            <ellipse cx="64" cy="34" rx="36" ry="24" fill="#6366f1" stroke="#1e1b4b" stroke-width="2.6" />
            <path d="M36 38 Q64 58 92 38 Z" fill="#ef4444" />
            {/* Sharp teeth */}
            <polygon points="88,28 96,34 88,40 100,34" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />
            <circle cx="78" cy="24" r="4.5" fill="#fef08a" stroke="#0f172a" stroke-width="1.8" />
            <circle cx="79" cy="24" r="2" fill="#0f172a" />
          </g>
        )}
        {props.kind === 'shark' && (
          <g>
            <path d="M22 34 L4 14 L12 34 L4 54 Z" fill="#475569" stroke="#0f172a" stroke-width="2.4" />
            <path d="M50 18 L60 2 L74 18 Z" fill="#475569" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round" />
            <path d="M20 34 Q64 12 114 30 L92 36 L112 44 Q64 56 20 34 Z" fill="#64748b" stroke="#0f172a" stroke-width="2.6" />
            <path d="M34 38 Q68 52 98 42 Q68 42 34 38 Z" fill="#f8fafc" />
            <polygon points="94,32 98,37 102,32 106,37" fill="#ffffff" />
            <circle cx="86" cy="27" r="3" fill="#0f172a" />
          </g>
        )}
        {props.carryingFish && (
          <g transform="translate(88, 12) scale(0.55)">
            <FishArt id={props.carryingFish} size={74} />
          </g>
        )}
      </svg>
    </div>
  );
}

export function SwordfishWeaponArt(props: { size?: number }): JSX.Element {
  const h = () => props.size ?? 205;
  const w = () => Math.round((h() * 90) / 210);
  return (
    <svg viewBox="0 0 90 210" width={w()} height={h()} style={{ display: 'block', overflow: 'visible' }}>
      {/* Long sharp swordfish bill at top */}
      <polygon points="45,4 39,58 51,58" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round" />
      <line x1="45" y1="10" x2="45" y2="54" stroke="#ffffff" stroke-width="2" opacity="0.8" />
      {/* Swordfish head & dorsal sail */}
      <path d="M26 112 Q4 96 24 78 L34 90 Z" fill="#0284c7" stroke="#0f172a" stroke-width="2.4" />
      <ellipse cx="45" cy="108" rx="22" ry="52" fill="#0ea5e9" stroke="#0f172a" stroke-width="2.8" />
      <ellipse cx="45" cy="112" rx="13" ry="40" fill="#e0f2fe" opacity="0.85" />
      {/* Tail handle at bottom */}
      <path d="M36 156 L20 198 L45 182 L70 198 L54 156 Z" fill="#0369a1" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round" />
      {/* Eyes */}
      <circle cx="35" cy="74" r="4" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" />
      <circle cx="35" cy="73" r="2" fill="#0f172a" />
      <circle cx="55" cy="74" r="4" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" />
      <circle cx="55" cy="73" r="2" fill="#0f172a" />
    </svg>
  );
}

export function BoatBottomArt(): JSX.Element {
  return (
    <svg viewBox="0 0 280 74" width="240" height="64" style={{ display: 'block', overflow: 'visible' }}>
      {/* Fishing rod extending from boat */}
      <line x1="176" y1="22" x2="226" y2="4" stroke="#78350f" stroke-width="5" stroke-linecap="round" />
      <circle cx="226" cy="4" r="3.5" fill="#facc15" />
      {/* Boat hull (bottom half floating in water) */}
      <path
        d="M24 14 L244 14 L216 54 Q134 62 52 54 Z"
        fill="#b45309"
        stroke="#451a03"
        stroke-width="3.5"
        stroke-linejoin="round"
      />
      <path d="M34 28 L234 28" stroke="#78350f" stroke-width="2.5" opacity="0.7" />
      <path d="M46 42 L222 42" stroke="#78350f" stroke-width="2.5" opacity="0.6" />
      {/* Painted stripe along hull */}
      <path d="M28 18 L240 18 L236 25 L32 25 Z" fill="#ef4444" opacity="0.85" />
      {/* Waterline foam */}
      <path
        d="M16 52 Q52 46 88 52 T160 52 T232 52 T264 52"
        fill="none"
        stroke="#ffffff"
        stroke-width="3.5"
        stroke-linecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

export function FishingTileArt(): JSX.Element {
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" style={{ display: 'block' }}>
      <rect width="120" height="120" rx="24" fill="#0284c7" />
      <path d="M0 54 Q30 44 60 54 T120 54 L120 120 L0 120 Z" fill="#0369a1" />
      {/* Fishing line + hook */}
      <line x1="60" y1="8" x2="60" y2="54" stroke="#f8fafc" stroke-width="3" stroke-linecap="round" />
      <circle cx="60" cy="30" r="8" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
      <path d="M60 54 Q60 66 52 64" fill="none" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round" />
      {/* Cheerful fish */}
      <g transform="translate(18, 56)">
        <FishArt id="clownfish" size={84} />
      </g>
    </svg>
  );
}

export function FishingBackdropArt(props: {
  theme: FishingBackdropTheme;
  waterTop: string;
  waterBottom: string;
}): JSX.Element {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" class="decorate-room-bg" aria-hidden="true">
      <defs>
        <linearGradient id={`water-${props.theme}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color={props.waterTop} />
          <stop offset="100%" stop-color={props.waterBottom} />
        </linearGradient>
      </defs>
      {/* Sky strip at top */}
      <rect width="400" height="90" fill={props.theme === 'swamp' ? '#bef264' : props.theme === 'ocean' ? '#7dd3fc' : '#bae6fd'} opacity="0.45" />
      {/* Water body */}
      <rect y="64" width="400" height="436" fill={`url(#water-${props.theme})`} />
      {/* Surface wave */}
      <path d="M0 64 Q50 52 100 64 T200 64 T300 64 T400 64 L400 84 L0 84 Z" fill="#ffffff" opacity="0.24" />
      {/* Subtle underwater plants / rocks */}
      <path d="M28 500 Q18 440 34 390 Q46 440 38 500 Z" fill="#15803d" opacity="0.45" />
      <path d="M362 500 Q348 430 368 375 Q384 430 374 500 Z" fill="#15803d" opacity="0.45" />
      <circle cx="76" cy="240" r="6" fill="#ffffff" opacity="0.22" />
      <circle cx="88" cy="212" r="4" fill="#ffffff" opacity="0.18" />
      <circle cx="320" cy="300" r="7" fill="#ffffff" opacity="0.2" />
    </svg>
  );
}
