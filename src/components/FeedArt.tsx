import { OrderItemArt } from './OrderItemArt';

export type AnimalMood = 'idle' | 'open' | 'happy' | 'yuck';

function AnimalMouth(props: { cx?: number; cy: number; mood: AnimalMood; dark?: boolean }) {
  const cx = () => props.cx ?? 70;
  const cy = () => props.cy;
  const stroke = () => (props.dark ? '#fef2f2' : '#1e293b');
  if (props.mood === 'open') {
    return (
      <g>
        <ellipse cx={cx()} cy={cy() + 4} rx="18" ry="16" fill="#991b1b" stroke={stroke()} stroke-width="3" />
        <ellipse cx={cx()} cy={cy() + 13} rx="10" ry="6" fill="#fb7185" />
      </g>
    );
  }
  if (props.mood === 'happy') {
    return (
      <path
        d={`M${cx() - 16} ${cy() - 2} Q${cx()} ${cy() + 18} ${cx() + 16} ${cy() - 2} Z`}
        fill="#ef4444"
        stroke={stroke()}
        stroke-width="3"
        stroke-linejoin="round"
      />
    );
  }
  if (props.mood === 'yuck') {
    return (
      <path
        d={`M${cx() - 15} ${cy() + 6} L${cx() - 6} ${cy()} L${cx()} ${cy() + 6} L${cx() + 6} ${cy()} L${cx() + 15} ${cy() + 6}`}
        fill="none"
        stroke={stroke()}
        stroke-width="3.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    );
  }
  return (
    <path
      d={`M${cx() - 12} ${cy()} Q${cx()} ${cy() + 11} ${cx() + 12} ${cy()}`}
      fill="none"
      stroke={stroke()}
      stroke-width="3.5"
      stroke-linecap="round"
    />
  );
}

function AnimalEyes(props: { y?: number; mood: AnimalMood; spread?: number; dark?: boolean }) {
  const y = () => props.y ?? 58;
  const sp = () => props.spread ?? 18;
  const col = () => (props.dark ? '#ffffff' : '#0f172a');
  if (props.mood === 'happy') {
    return (
      <g>
        <path d={`M${70 - sp() - 7} ${y()} Q${70 - sp()} ${y() - 9} ${70 - sp() + 7} ${y()}`} fill="none" stroke={col()} stroke-width="3.5" stroke-linecap="round" />
        <path d={`M${70 + sp() - 7} ${y()} Q${70 + sp()} ${y() - 9} ${70 + sp() + 7} ${y()}`} fill="none" stroke={col()} stroke-width="3.5" stroke-linecap="round" />
      </g>
    );
  }
  if (props.mood === 'yuck') {
    return (
      <g>
        <path d={`M${70 - sp() - 6} ${y() - 5} L${70 - sp() + 6} ${y() + 5} M${70 - sp() + 6} ${y() - 5} L${70 - sp() - 6} ${y() + 5}`} stroke={col()} stroke-width="3" stroke-linecap="round" />
        <path d={`M${70 + sp() - 6} ${y() - 5} L${70 + sp() + 6} ${y() + 5} M${70 + sp() + 6} ${y() - 5} L${70 + sp() - 6} ${y() + 5}`} stroke={col()} stroke-width="3" stroke-linecap="round" />
      </g>
    );
  }
  return (
    <g>
      <circle cx={70 - sp()} cy={y()} r="6.5" fill={col()} />
      <circle cx={70 + sp()} cy={y()} r="6.5" fill={col()} />
      <circle cx={70 - sp() - 2} cy={y() - 2} r="2.2" fill="#ffffff" />
      <circle cx={70 + sp() - 2} cy={y() - 2} r="2.2" fill="#ffffff" />
    </g>
  );
}

export function AnimalArt(props: { animalId: string; mood?: AnimalMood; size?: number }) {
  const mood = () => props.mood ?? 'idle';
  const size = () => props.size ?? 150;

  const renderAnimal = () => {
    switch (props.animalId) {
      case 'monkey':
        return (
          <g>
            <circle cx="24" cy="64" r="15" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="24" cy="64" r="9" fill="#fde68a" />
            <circle cx="116" cy="64" r="15" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="116" cy="64" r="9" fill="#fde68a" />
            <circle cx="70" cy="68" r="42" fill="#92400e" stroke="#451a03" stroke-width="3.5" />
            <ellipse cx="70" cy="82" rx="31" ry="24" fill="#fde68a" />
            <circle cx="54" cy="56" r="14" fill="#fde68a" />
            <circle cx="86" cy="56" r="14" fill="#fde68a" />
            <AnimalEyes y={56} spread={16} mood={mood()} />
            <circle cx="65" cy="70" r="2.2" fill="#451a03" />
            <circle cx="75" cy="70" r="2.2" fill="#451a03" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'hippo':
        return (
          <g>
            <circle cx="38" cy="30" r="11" fill="#8b5cf6" stroke="#4c1d95" stroke-width="3" />
            <circle cx="102" cy="30" r="11" fill="#8b5cf6" stroke="#4c1d95" stroke-width="3" />
            <ellipse cx="70" cy="64" rx="44" ry="40" fill="#a78bfa" stroke="#4c1d95" stroke-width="3.5" />
            <ellipse cx="70" cy="86" rx="46" ry="28" fill="#c4b5fd" stroke="#4c1d95" stroke-width="3.5" />
            <circle cx="52" cy="76" r="4" fill="#4c1d95" />
            <circle cx="88" cy="76" r="4" fill="#4c1d95" />
            <AnimalEyes y={52} spread={20} mood={mood()} />
            <AnimalMouth cy={92} mood={mood()} />
          </g>
        );
      case 'rabbit':
        return (
          <g>
            <ellipse cx="48" cy="32" rx="12" ry="28" transform="rotate(-8 48 32)" fill="#f8fafc" stroke="#64748b" stroke-width="3" />
            <ellipse cx="48" cy="32" rx="6" ry="18" transform="rotate(-8 48 32)" fill="#fda4af" />
            <ellipse cx="92" cy="32" rx="12" ry="28" transform="rotate(8 92 32)" fill="#f8fafc" stroke="#64748b" stroke-width="3" />
            <ellipse cx="92" cy="32" rx="6" ry="18" transform="rotate(8 92 32)" fill="#fda4af" />
            <ellipse cx="70" cy="78" rx="40" ry="34" fill="#ffffff" stroke="#64748b" stroke-width="3.5" />
            <AnimalEyes y={70} spread={17} mood={mood()} />
            <polygon points="65,80 75,80 70,86" fill="#fb7185" />
            <AnimalMouth cy={92} mood={mood()} />
          </g>
        );
      case 'bear':
        return (
          <g>
            <circle cx="34" cy="34" r="15" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="34" cy="34" r="8" fill="#d97706" />
            <circle cx="106" cy="34" r="15" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="106" cy="34" r="8" fill="#d97706" />
            <circle cx="70" cy="70" r="44" fill="#b45309" stroke="#451a03" stroke-width="3.5" />
            <ellipse cx="70" cy="82" rx="22" ry="18" fill="#fde68a" />
            <ellipse cx="70" cy="74" rx="8" ry="6" fill="#451a03" />
            <AnimalEyes y={58} spread={18} mood={mood()} />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'penguin':
        return (
          <g>
            <ellipse cx="70" cy="72" rx="44" ry="46" fill="#1e293b" stroke="#0f172a" stroke-width="3.5" />
            <ellipse cx="70" cy="82" rx="31" ry="34" fill="#ffffff" />
            <circle cx="52" cy="56" r="12" fill="#ffffff" />
            <circle cx="88" cy="56" r="12" fill="#ffffff" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <polygon points="60,68 80,68 70,80" fill="#f97316" stroke="#c2410c" stroke-width="2" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'cow':
        return (
          <g>
            <path d="M36 28 Q26 16 32 14 Q42 18 46 30" fill="#fef08a" stroke="#a16207" stroke-width="2.5" />
            <path d="M104 28 Q114 16 108 14 Q98 18 94 30" fill="#fef08a" stroke="#a16207" stroke-width="2.5" />
            <circle cx="70" cy="68" r="42" fill="#ffffff" stroke="#334155" stroke-width="3.5" />
            <circle cx="46" cy="48" r="14" fill="#1e293b" />
            <ellipse cx="70" cy="88" rx="34" ry="22" fill="#fbcfe8" stroke="#db2777" stroke-width="3" />
            <circle cx="56" cy="82" r="3.5" fill="#9d174d" />
            <circle cx="84" cy="82" r="3.5" fill="#9d174d" />
            <AnimalEyes y={54} spread={18} mood={mood()} />
            <AnimalMouth cy={94} mood={mood()} />
          </g>
        );
      case 'mouse':
        return (
          <g>
            <circle cx="32" cy="34" r="22" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="32" cy="34" r="14" fill="#fbcfe8" />
            <circle cx="108" cy="34" r="22" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="108" cy="34" r="14" fill="#fbcfe8" />
            <ellipse cx="70" cy="76" rx="38" ry="34" fill="#cbd5e1" stroke="#475569" stroke-width="3.5" />
            <AnimalEyes y={66} spread={16} mood={mood()} />
            <circle cx="70" cy="78" r="6" fill="#fb7185" />
            <AnimalMouth cy={90} mood={mood()} />
          </g>
        );
      case 'panda':
        return (
          <g>
            <circle cx="34" cy="32" r="15" fill="#0f172a" />
            <circle cx="106" cy="32" r="15" fill="#0f172a" />
            <circle cx="70" cy="70" r="44" fill="#ffffff" stroke="#0f172a" stroke-width="3.5" />
            <ellipse cx="50" cy="60" rx="13" ry="15" transform="rotate(-15 50 60)" fill="#0f172a" />
            <ellipse cx="90" cy="60" rx="13" ry="15" transform="rotate(15 90 60)" fill="#0f172a" />
            <AnimalEyes y={60} spread={20} mood={mood()} dark />
            <ellipse cx="70" cy="74" rx="8" ry="5.5" fill="#0f172a" />
            <AnimalMouth cy={88} mood={mood()} />
          </g>
        );
      case 'frog':
        return (
          <g>
            <circle cx="44" cy="40" r="16" fill="#22c55e" stroke="#15803d" stroke-width="3" />
            <circle cx="96" cy="40" r="16" fill="#22c55e" stroke="#15803d" stroke-width="3" />
            <circle cx="44" cy="40" r="10" fill="#ffffff" />
            <circle cx="96" cy="40" r="10" fill="#ffffff" />
            <ellipse cx="70" cy="76" rx="46" ry="34" fill="#4ade80" stroke="#15803d" stroke-width="3.5" />
            <AnimalEyes y={40} spread={26} mood={mood()} />
            <AnimalMouth cy={82} mood={mood()} />
          </g>
        );
      case 'dog':
        return (
          <g>
            <ellipse cx="26" cy="66" rx="14" ry="28" transform="rotate(15 26 66)" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <ellipse cx="114" cy="66" rx="14" ry="28" transform="rotate(-15 114 66)" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="70" cy="68" r="42" fill="#f59e0b" stroke="#92400e" stroke-width="3.5" />
            <ellipse cx="70" cy="82" rx="22" ry="18" fill="#fef3c7" />
            <ellipse cx="70" cy="74" rx="8" ry="6" fill="#1e293b" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'cat':
        return (
          <g>
            <polygon points="30,52 34,20 58,38" fill="#fb923c" stroke="#9a3412" stroke-width="3" stroke-linejoin="round" />
            <polygon points="110,52 106,20 82,38" fill="#fb923c" stroke="#9a3412" stroke-width="3" stroke-linejoin="round" />
            <ellipse cx="70" cy="72" rx="42" ry="36" fill="#fdba74" stroke="#9a3412" stroke-width="3.5" />
            <line x1="20" y1="74" x2="42" y2="76" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" />
            <line x1="20" y1="84" x2="42" y2="82" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" />
            <line x1="120" y1="74" x2="98" y2="76" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" />
            <line x1="120" y1="84" x2="98" y2="82" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" />
            <AnimalEyes y={62} spread={18} mood={mood()} />
            <polygon points="65,73 75,73 70,79" fill="#fb7185" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'squirrel':
        return (
          <g>
            <path d="M98 92 C134 86 138 30 106 24 C90 22 86 48 96 66" fill="#b45309" stroke="#451a03" stroke-width="3" />
            <polygon points="40,42 44,18 58,34" fill="#d97706" stroke="#78350f" stroke-width="3" />
            <polygon points="94,42 90,18 76,34" fill="#d97706" stroke="#78350f" stroke-width="3" />
            <circle cx="67" cy="70" r="38" fill="#d97706" stroke="#78350f" stroke-width="3.5" />
            <ellipse cx="67" cy="82" rx="22" ry="18" fill="#fef3c7" />
            <AnimalEyes y={58} spread={16} mood={mood()} />
            <circle cx="67" cy="72" r="5" fill="#451a03" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'elephant':
        return (
          <g>
            <ellipse cx="22" cy="68" rx="20" ry="32" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <ellipse cx="118" cy="68" rx="20" ry="32" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="70" cy="66" r="40" fill="#cbd5e1" stroke="#475569" stroke-width="3.5" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <path d="M62 68 Q62 104 82 98 Q88 94 82 88" fill="none" stroke="#94a3b8" stroke-width="14" stroke-linecap="round" />
            <AnimalMouth cy={90} mood={mood()} />
          </g>
        );
      case 'koala':
        return (
          <g>
            <circle cx="24" cy="54" r="22" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="24" cy="54" r="13" fill="#e2e8f0" />
            <circle cx="116" cy="54" r="22" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="116" cy="54" r="13" fill="#e2e8f0" />
            <circle cx="70" cy="70" r="40" fill="#cbd5e1" stroke="#475569" stroke-width="3.5" />
            <AnimalEyes y={60} spread={18} mood={mood()} />
            <ellipse cx="70" cy="72" rx="9" ry="13" fill="#1e293b" />
            <AnimalMouth cy={92} mood={mood()} />
          </g>
        );
      case 'seal':
        return (
          <g>
            <ellipse cx="70" cy="72" rx="44" ry="40" fill="#64748b" stroke="#334155" stroke-width="3.5" />
            <ellipse cx="70" cy="84" rx="24" ry="18" fill="#cbd5e1" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <circle cx="70" cy="74" r="6" fill="#0f172a" />
            <AnimalMouth cy={88} mood={mood()} />
          </g>
        );
      case 'giraffe':
        return (
          <g>
            <line x1="54" y1="30" x2="48" y2="14" stroke="#b45309" stroke-width="4" stroke-linecap="round" />
            <circle cx="48" cy="14" r="5" fill="#78350f" />
            <line x1="86" y1="30" x2="92" y2="14" stroke="#b45309" stroke-width="4" stroke-linecap="round" />
            <circle cx="92" cy="14" r="5" fill="#78350f" />
            <ellipse cx="70" cy="68" rx="36" ry="42" fill="#facc15" stroke="#a16207" stroke-width="3.5" />
            <circle cx="52" cy="44" r="6" fill="#b45309" />
            <circle cx="88" cy="48" r="5" fill="#b45309" />
            <ellipse cx="70" cy="88" rx="28" ry="18" fill="#fef08a" stroke="#a16207" stroke-width="2.5" />
            <AnimalEyes y={56} spread={16} mood={mood()} />
            <AnimalMouth cy={90} mood={mood()} />
          </g>
        );
      case 'duck':
        return (
          <g>
            <circle cx="70" cy="68" r="42" fill="#fde047" stroke="#ca8a04" stroke-width="3.5" />
            <AnimalEyes y={54} spread={18} mood={mood()} />
            <ellipse cx="70" cy="78" rx="24" ry="12" fill="#f97316" stroke="#c2410c" stroke-width="2.5" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'lion':
        return (
          <g>
            <circle cx="70" cy="68" r="54" fill="#b45309" stroke="#78350f" stroke-width="3.5" stroke-dasharray="16 6" />
            <circle cx="70" cy="68" r="38" fill="#fbbf24" stroke="#92400e" stroke-width="3" />
            <AnimalEyes y={58} spread={16} mood={mood()} />
            <polygon points="64,70 76,70 70,77" fill="#78350f" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'fox':
        return (
          <g>
            <polygon points="28,54 32,16 58,36" fill="#ea580c" stroke="#9a3412" stroke-width="3" />
            <polygon points="112,54 108,16 82,36" fill="#ea580c" stroke="#9a3412" stroke-width="3" />
            <path d="M26 68 Q70 26 114 68 L70 110 Z" fill="#f97316" stroke="#9a3412" stroke-width="3.5" stroke-linejoin="round" />
            <path d="M36 74 Q70 84 104 74 L70 108 Z" fill="#ffffff" />
            <AnimalEyes y={60} spread={18} mood={mood()} />
            <circle cx="70" cy="96" r="5" fill="#0f172a" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'dragon':
      default:
        return (
          <g>
            <polygon points="44,34 36,12 56,28" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" />
            <polygon points="96,34 104,12 84,28" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" />
            <ellipse cx="70" cy="70" rx="44" ry="40" fill="#8b5cf6" stroke="#4c1d95" stroke-width="3.5" />
            <ellipse cx="70" cy="84" rx="28" ry="20" fill="#c4b5fd" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <circle cx="62" cy="74" r="3" fill="#4c1d95" />
            <circle cx="78" cy="74" r="3" fill="#4c1d95" />
            <AnimalMouth cy={88} mood={mood()} />
          </g>
        );
    }
  };

  return (
    <svg width={size()} height={size()} viewBox="0 0 140 124" aria-hidden="true">
      {renderAnimal()}
    </svg>
  );
}

const ORDER_ART_SHARED = new Set(['banana', 'watermelon', 'carrot', 'apple', 'corn', 'cheese']);

export function FeedFoodArt(props: { foodId: string; size?: number }) {
  const size = () => props.size ?? 62;
  if (ORDER_ART_SHARED.has(props.foodId)) {
    const mapped = props.foodId === 'cheese' ? 'swiss' : props.foodId;
    return <OrderItemArt itemId={mapped} size={size()} />;
  }

  const renderFood = () => {
    switch (props.foodId) {
      case 'honey':
        return (
          <g>
            <rect x="24" y="28" width="52" height="58" rx="14" fill="#f59e0b" stroke="#92400e" stroke-width="3" />
            <rect x="28" y="16" width="44" height="14" rx="5" fill="#fde047" stroke="#92400e" stroke-width="3" />
            <path d="M26 42 Q50 56 74 42" fill="#fef08a" />
          </g>
        );
      case 'fish':
        return (
          <g>
            <path d="M76 50 L92 32 L92 68 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="3" stroke-linejoin="round" />
            <ellipse cx="46" cy="50" rx="32" ry="20" fill="#60a5fa" stroke="#0369a1" stroke-width="3" />
            <circle cx="28" cy="46" r="4" fill="#ffffff" />
            <circle cx="27" cy="46" r="2" fill="#0f172a" />
          </g>
        );
      case 'hay':
        return (
          <g>
            <rect x="16" y="34" width="68" height="36" rx="8" fill="#facc15" stroke="#a16207" stroke-width="3" />
            <line x1="36" y1="34" x2="36" y2="70" stroke="#92400e" stroke-width="4" />
            <line x1="64" y1="34" x2="64" y2="70" stroke="#92400e" stroke-width="4" />
          </g>
        );
      case 'bamboo':
        return (
          <g>
            <rect x="40" y="12" width="20" height="76" rx="6" fill="#22c55e" stroke="#15803d" stroke-width="3" />
            <line x1="38" y1="36" x2="62" y2="36" stroke="#14532d" stroke-width="4" />
            <line x1="38" y1="62" x2="62" y2="62" stroke="#14532d" stroke-width="4" />
            <ellipse cx="70" cy="28" rx="14" ry="6" transform="rotate(-25 70 28)" fill="#4ade80" stroke="#15803d" stroke-width="2" />
          </g>
        );
      case 'fly':
        return (
          <g>
            <ellipse cx="36" cy="36" rx="16" ry="10" transform="rotate(-25 36 36)" fill="#e0f2fe" stroke="#64748b" stroke-width="2" />
            <ellipse cx="64" cy="36" rx="16" ry="10" transform="rotate(25 64 36)" fill="#e0f2fe" stroke="#64748b" stroke-width="2" />
            <ellipse cx="50" cy="56" rx="14" ry="20" fill="#1e293b" stroke="#0f172a" stroke-width="3" />
            <circle cx="44" cy="40" r="5" fill="#ef4444" />
            <circle cx="56" cy="40" r="5" fill="#ef4444" />
          </g>
        );
      case 'bone':
        return (
          <g>
            <circle cx="24" cy="38" r="10" fill="#ffffff" stroke="#94a3b8" stroke-width="3" />
            <circle cx="24" cy="62" r="10" fill="#ffffff" stroke="#94a3b8" stroke-width="3" />
            <circle cx="76" cy="38" r="10" fill="#ffffff" stroke="#94a3b8" stroke-width="3" />
            <circle cx="76" cy="62" r="10" fill="#ffffff" stroke="#94a3b8" stroke-width="3" />
            <rect x="24" y="42" width="52" height="16" fill="#ffffff" stroke="#94a3b8" stroke-width="3" />
          </g>
        );
      case 'milk':
        return (
          <g>
            <path d="M30 34 L70 34 L66 86 L34 86 Z" fill="#ffffff" stroke="#64748b" stroke-width="3" stroke-linejoin="round" />
            <polygon points="30,34 50,16 70,34" fill="#38bdf8" stroke="#0369a1" stroke-width="3" stroke-linejoin="round" />
          </g>
        );
      case 'acorn':
        return (
          <g>
            <path d="M28 42 C28 68 42 84 50 86 C58 84 72 68 72 42 Z" fill="#d97706" stroke="#78350f" stroke-width="3" />
            <path d="M22 42 A28 18 0 0 1 78 42 Z" fill="#78350f" stroke="#451a03" stroke-width="3" />
            <line x1="50" y1="24" x2="50" y2="12" stroke="#451a03" stroke-width="5" stroke-linecap="round" />
          </g>
        );
      case 'peanut':
        return (
          <g>
            <path d="M32 22 C18 32 24 46 34 50 C24 56 22 76 42 82 C60 86 74 72 66 56 C76 46 78 24 58 20 C46 18 38 18 32 22 Z" fill="#f59e0b" stroke="#92400e" stroke-width="3" />
          </g>
        );
      case 'eucalyptus':
        return (
          <g>
            <path d="M24 78 Q50 50 78 20" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" />
            <ellipse cx="42" cy="48" rx="16" ry="9" transform="rotate(-35 42 48)" fill="#22c55e" stroke="#14532d" stroke-width="2" />
            <ellipse cx="62" cy="60" rx="16" ry="9" transform="rotate(20 62 60)" fill="#4ade80" stroke="#14532d" stroke-width="2" />
          </g>
        );
      case 'crab':
        return (
          <g>
            <ellipse cx="50" cy="58" rx="26" ry="18" fill="#ef4444" stroke="#991b1b" stroke-width="3" />
            <circle cx="24" cy="34" r="9" fill="#ef4444" stroke="#991b1b" stroke-width="2.5" />
            <circle cx="76" cy="34" r="9" fill="#ef4444" stroke="#991b1b" stroke-width="2.5" />
            <circle cx="42" cy="52" r="3" fill="#0f172a" />
            <circle cx="58" cy="52" r="3" fill="#0f172a" />
          </g>
        );
      case 'bread':
        return (
          <g>
            <ellipse cx="50" cy="54" rx="34" ry="22" fill="#d97706" stroke="#78350f" stroke-width="3" />
            <path d="M34 42 L44 54 M50 40 L60 52" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round" />
          </g>
        );
      case 'steak':
        return (
          <g>
            <path d="M20 44 C18 24 54 20 74 36 C86 48 82 74 56 76 C32 78 22 64 20 44 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="3" />
            <circle cx="62" cy="48" r="7" fill="#fef2f2" />
          </g>
        );
      case 'drumstick':
        return (
          <g>
            <line x1="56" y1="56" x2="78" y2="78" stroke="#ffffff" stroke-width="10" stroke-linecap="round" />
            <circle cx="42" cy="42" r="24" fill="#d97706" stroke="#78350f" stroke-width="3" />
          </g>
        );
      case 'berries':
        return (
          <g>
            <circle cx="38" cy="56" r="14" fill="#7e22ce" stroke="#3b0764" stroke-width="2.5" />
            <circle cx="62" cy="58" r="14" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5" />
            <circle cx="50" cy="40" r="14" fill="#db2777" stroke="#831843" stroke-width="2.5" />
          </g>
        );
      case 'chili':
        return (
          <g>
            <path d="M54 20 L60 12" stroke="#16a34a" stroke-width="4" stroke-linecap="round" />
            <path d="M46 22 C66 20 76 40 62 64 C52 80 32 88 22 82 C38 72 44 48 46 22 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" />
          </g>
        );
      case 'marshmallow':
        return (
          <g>
            <rect x="28" y="24" width="44" height="52" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="3" />
            <ellipse cx="50" cy="30" rx="18" ry="6" fill="#f8fafc" />
          </g>
        );
      // Decoys
      case 'boot':
        return (
          <g>
            <path d="M30 20 L54 20 L54 58 L78 66 L78 80 L30 80 Z" fill="#78350f" stroke="#451a03" stroke-width="3" stroke-linejoin="round" />
          </g>
        );
      case 'rock':
        return (
          <g>
            <polygon points="20,72 30,36 58,28 82,48 76,76" fill="#94a3b8" stroke="#475569" stroke-width="3" stroke-linejoin="round" />
          </g>
        );
      case 'soap':
        return (
          <g>
            <rect x="20" y="34" width="60" height="34" rx="14" fill="#f472b6" stroke="#be185d" stroke-width="3" />
            <circle cx="78" cy="26" r="6" fill="#e0f2fe" />
            <circle cx="86" cy="36" r="4" fill="#e0f2fe" />
          </g>
        );
      case 'icecube':
        return (
          <g>
            <rect x="24" y="24" width="52" height="52" rx="10" fill="#bae6fd" stroke="#0284c7" stroke-width="3" />
            <line x1="34" y1="34" x2="48" y2="34" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
          </g>
        );
      case 'sock':
        return <OrderItemArt itemId="socks" size={size()} />;
      case 'pencil':
      default:
        return (
          <g>
            <polygon points="20,78 28,60 66,22 78,34 40,72" fill="#facc15" stroke="#a16207" stroke-width="3" stroke-linejoin="round" />
          </g>
        );
    }
  };

  return (
    <svg width={size()} height={size()} viewBox="0 0 100 100" aria-hidden="true">
      {renderFood()}
    </svg>
  );
}

export function FeedAnimalsTileArt() {
  return (
    <svg viewBox="0 0 180 130" width="100%" height="100%" aria-hidden="true">
      <g transform="translate(10, 6) scale(0.88)">
        <AnimalArt animalId="monkey" mood="happy" size={115} />
      </g>
      <g transform="translate(110, 36) scale(0.58)">
        <OrderItemArt itemId="banana" size={100} />
      </g>
    </svg>
  );
}
