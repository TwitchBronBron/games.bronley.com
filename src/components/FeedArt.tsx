import { Show } from 'solid-js';
import type { FeedHabitatKind } from '../feedLevels';
import { OrderItemArt } from './OrderItemArt';

export type AnimalMood = 'idle' | 'open' | 'eating' | 'happy' | 'yuck';

function AnimalMouth(props: { cx?: number; cy: number; mood: AnimalMood; dark?: boolean }) {
  const cx = () => props.cx ?? 90;
  const cy = () => props.cy;
  const stroke = () => (props.dark ? '#fef2f2' : '#1e293b');
  return (
    <>
      {(() => {
        const m = props.mood;
        if (m === 'open') {
          return (
            <g>
              <ellipse cx={cx()} cy={cy() + 4} rx="18" ry="16" fill="#991b1b" stroke={stroke()} stroke-width="3" />
              <ellipse cx={cx()} cy={cy() + 13} rx="10" ry="6" fill="#fb7185" />
            </g>
          );
        }
        if (m === 'eating') {
          return (
            <g class="feed-mouth-chomp">
              <ellipse cx={cx()} cy={cy() + 4} rx="17" ry="14" fill="#991b1b" stroke={stroke()} stroke-width="3" />
              <ellipse cx={cx()} cy={cy() + 11} rx="9" ry="5.5" fill="#fb7185" />
            </g>
          );
        }
        if (m === 'happy') {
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
        if (m === 'yuck') {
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
      })()}
    </>
  );
}

function AnimalEyes(props: { y?: number; mood: AnimalMood; spread?: number; dark?: boolean }) {
  const y = () => props.y ?? 58;
  const sp = () => props.spread ?? 18;
  const col = () => (props.dark ? '#ffffff' : '#0f172a');
  return (
    <>
      {(() => {
        const m = props.mood;
        if (m === 'happy' || m === 'eating') {
          return (
            <g>
              <path d={`M${90 - sp() - 7} ${y()} Q${90 - sp()} ${y() - 9} ${90 - sp() + 7} ${y()}`} fill="none" stroke={col()} stroke-width="3.5" stroke-linecap="round" />
              <path d={`M${90 + sp() - 7} ${y()} Q${90 + sp()} ${y() - 9} ${90 + sp() + 7} ${y()}`} fill="none" stroke={col()} stroke-width="3.5" stroke-linecap="round" />
            </g>
          );
        }
        if (m === 'yuck') {
          return (
            <g>
              <path d={`M${90 - sp() - 6} ${y() - 5} L${90 - sp() + 6} ${y() + 5} M${90 - sp() + 6} ${y() - 5} L${90 - sp() - 6} ${y() + 5}`} stroke={col()} stroke-width="3" stroke-linecap="round" />
              <path d={`M${90 + sp() - 6} ${y() - 5} L${90 + sp() + 6} ${y() + 5} M${90 + sp() + 6} ${y() - 5} L${90 + sp() - 6} ${y() + 5}`} stroke={col()} stroke-width="3" stroke-linecap="round" />
            </g>
          );
        }
        return (
          <g>
            <circle cx={90 - sp()} cy={y()} r="6.5" fill={col()} />
            <circle cx={90 + sp()} cy={y()} r="6.5" fill={col()} />
            <circle cx={90 - sp() - 2} cy={y() - 2} r="2.2" fill="#ffffff" />
            <circle cx={90 + sp() - 2} cy={y() - 2} r="2.2" fill="#ffffff" />
          </g>
        );
      })()}
    </>
  );
}

function SimpleBody(props: {
  bodyColor: string;
  stroke: string;
  bellyColor?: string;
  pawColor?: string;
  tailPath?: string;
  spots?: boolean;
  wings?: boolean;
}) {
  const paw = () => props.pawColor ?? props.bodyColor;
  return (
    <g>
      {props.tailPath && (
        <path d={props.tailPath} fill="none" stroke={props.stroke} stroke-width="10" stroke-linecap="round" />
      )}
      {props.tailPath && (
        <path d={props.tailPath} fill="none" stroke={props.bodyColor} stroke-width="5.5" stroke-linecap="round" />
      )}
      <ellipse cx="90" cy="198" rx="48" ry="10" fill="rgba(0,0,0,0.22)" />
      <ellipse cx="64" cy="190" rx="16" ry="11" fill={paw()} stroke={props.stroke} stroke-width="3" />
      <ellipse cx="116" cy="190" rx="16" ry="11" fill={paw()} stroke={props.stroke} stroke-width="3" />
      <ellipse cx="90" cy="146" rx="44" ry="48" fill={props.bodyColor} stroke={props.stroke} stroke-width="3.5" />
      {props.bellyColor && (
        <ellipse cx="90" cy="150" rx="28" ry="34" fill={props.bellyColor} />
      )}
      {props.spots && (
        <>
          <circle cx="62" cy="142" r="8" fill="#1e293b" />
          <circle cx="118" cy="156" r="10" fill="#1e293b" />
        </>
      )}
      {props.wings ? (
        <>
          <ellipse cx="44" cy="144" rx="14" ry="30" transform="rotate(18 44 144)" fill={props.bodyColor} stroke={props.stroke} stroke-width="3" />
          <ellipse cx="136" cy="144" rx="14" ry="30" transform="rotate(-18 136 144)" fill={props.bodyColor} stroke={props.stroke} stroke-width="3" />
        </>
      ) : (
        <>
          <ellipse cx="48" cy="142" rx="12" ry="24" transform="rotate(24 48 142)" fill={paw()} stroke={props.stroke} stroke-width="3" />
          <ellipse cx="132" cy="142" rx="12" ry="24" transform="rotate(-24 132 142)" fill={paw()} stroke={props.stroke} stroke-width="3" />
        </>
      )}
    </g>
  );
}

interface FoodPatternSpec {
  color: string;
  bg: string;
  motif: 'seeds' | 'stripes' | 'spots' | 'dots' | 'grid' | 'waves' | 'flames' | 'bubbles';
}

const FOOD_PATTERNS: Record<string, FoodPatternSpec> = {
  watermelon: { color: '#ef4444', bg: '#22c55e', motif: 'seeds' },
  banana: { color: '#facc15', bg: '#fef08a', motif: 'stripes' },
  carrot: { color: '#f97316', bg: '#fb923c', motif: 'stripes' },
  honey: { color: '#f59e0b', bg: '#fde047', motif: 'grid' },
  fish: { color: '#0ea5e9', bg: '#38bdf8', motif: 'waves' },
  hay: { color: '#eab308', bg: '#fef08a', motif: 'stripes' },
  cheese: { color: '#facc15', bg: '#f59e0b', motif: 'spots' },
  bamboo: { color: '#16a34a', bg: '#4ade80', motif: 'stripes' },
  fly: { color: '#334155', bg: '#94a3b8', motif: 'spots' },
  bone: { color: '#cbd5e1', bg: '#ffffff', motif: 'spots' },
  milk: { color: '#bae6fd', bg: '#ffffff', motif: 'bubbles' },
  acorn: { color: '#92400e', bg: '#d97706', motif: 'grid' },
  peanut: { color: '#ca8a04', bg: '#eab308', motif: 'grid' },
  apple: { color: '#dc2626', bg: '#ef4444', motif: 'dots' },
  eucalyptus: { color: '#10b981', bg: '#34d399', motif: 'waves' },
  crab: { color: '#ef4444', bg: '#f97316', motif: 'dots' },
  bread: { color: '#d97706', bg: '#fde68a', motif: 'spots' },
  corn: { color: '#facc15', bg: '#eab308', motif: 'grid' },
  steak: { color: '#991b1b', bg: '#dc2626', motif: 'stripes' },
  drumstick: { color: '#b45309', bg: '#d97706', motif: 'spots' },
  berries: { color: '#7c3aed', bg: '#a855f7', motif: 'dots' },
  chili: { color: '#dc2626', bg: '#f97316', motif: 'flames' },
  marshmallow: { color: '#e0f2fe', bg: '#ffffff', motif: 'bubbles' },
  boot: { color: '#78350f', bg: '#92400e', motif: 'stripes' },
  rock: { color: '#64748b', bg: '#94a3b8', motif: 'spots' },
  soap: { color: '#38bdf8', bg: '#f472b6', motif: 'bubbles' },
  icecube: { color: '#0ea5e9', bg: '#bae6fd', motif: 'grid' },
  sock: { color: '#84cc16', bg: '#a3e635', motif: 'stripes' },
  pencil: { color: '#facc15', bg: '#f472b6', motif: 'stripes' },
  tin_can: { color: '#64748b', bg: '#cbd5e1', motif: 'stripes' },
  tire: { color: '#1e293b', bg: '#475569', motif: 'grid' },
  sponge: { color: '#facc15', bg: '#fef08a', motif: 'spots' },
  spoon: { color: '#92400e', bg: '#b45309', motif: 'waves' },
};

export function AnimalArt(props: {
  animalId: string;
  mood?: AnimalMood;
  size?: number;
  patternFoodId?: string | null;
}) {
  const mood = () => props.mood ?? 'idle';
  const size = () => props.size ?? 190;
  const patternSpec = () => (props.patternFoodId ? FOOD_PATTERNS[props.patternFoodId] : undefined);

  const renderAnimal = () => {
    switch (props.animalId) {
      case 'monkey':
        return (
          <g>
            <SimpleBody
              bodyColor="#92400e"
              stroke="#451a03"
              bellyColor="#fde68a"
              tailPath="M126 172 Q166 164 162 122 Q158 104 144 114"
            />
            <circle cx="44" cy="64" r="15" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="44" cy="64" r="9" fill="#fde68a" />
            <circle cx="136" cy="64" r="15" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="136" cy="64" r="9" fill="#fde68a" />
            <circle cx="90" cy="68" r="42" fill="#92400e" stroke="#451a03" stroke-width="3.5" />
            <ellipse cx="90" cy="82" rx="31" ry="24" fill="#fde68a" />
            <circle cx="74" cy="56" r="14" fill="#fde68a" />
            <circle cx="106" cy="56" r="14" fill="#fde68a" />
            <AnimalEyes y={56} spread={16} mood={mood()} />
            <circle cx="85" cy="70" r="2.2" fill="#451a03" />
            <circle cx="95" cy="70" r="2.2" fill="#451a03" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'hippo':
        return (
          <g>
            <SimpleBody bodyColor="#a78bfa" stroke="#4c1d95" bellyColor="#ddd6fe" />
            <circle cx="58" cy="30" r="11" fill="#8b5cf6" stroke="#4c1d95" stroke-width="3" />
            <circle cx="122" cy="30" r="11" fill="#8b5cf6" stroke="#4c1d95" stroke-width="3" />
            <ellipse cx="90" cy="64" rx="44" ry="40" fill="#a78bfa" stroke="#4c1d95" stroke-width="3.5" />
            <ellipse cx="90" cy="86" rx="46" ry="28" fill="#c4b5fd" stroke="#4c1d95" stroke-width="3.5" />
            <circle cx="72" cy="76" r="4" fill="#4c1d95" />
            <circle cx="108" cy="76" r="4" fill="#4c1d95" />
            <AnimalEyes y={52} spread={20} mood={mood()} />
            <AnimalMouth cy={92} mood={mood()} />
          </g>
        );
      case 'rabbit':
        return (
          <g>
            <circle cx="136" cy="176" r="14" fill="#ffffff" stroke="#64748b" stroke-width="3" />
            <SimpleBody bodyColor="#ffffff" stroke="#64748b" bellyColor="#fce7f3" />
            <ellipse cx="68" cy="32" rx="12" ry="28" transform="rotate(-8 68 32)" fill="#f8fafc" stroke="#64748b" stroke-width="3" />
            <ellipse cx="68" cy="32" rx="6" ry="18" transform="rotate(-8 68 32)" fill="#fda4af" />
            <ellipse cx="112" cy="32" rx="12" ry="28" transform="rotate(8 112 32)" fill="#f8fafc" stroke="#64748b" stroke-width="3" />
            <ellipse cx="112" cy="32" rx="6" ry="18" transform="rotate(8 112 32)" fill="#fda4af" />
            <ellipse cx="90" cy="78" rx="40" ry="34" fill="#ffffff" stroke="#64748b" stroke-width="3.5" />
            <AnimalEyes y={70} spread={17} mood={mood()} />
            <polygon points="85,80 95,80 90,86" fill="#fb7185" />
            <AnimalMouth cy={92} mood={mood()} />
          </g>
        );
      case 'bear':
        return (
          <g>
            <SimpleBody bodyColor="#b45309" stroke="#451a03" bellyColor="#fde68a" />
            <circle cx="54" cy="34" r="15" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="54" cy="34" r="8" fill="#d97706" />
            <circle cx="126" cy="34" r="15" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="126" cy="34" r="8" fill="#d97706" />
            <circle cx="90" cy="70" r="44" fill="#b45309" stroke="#451a03" stroke-width="3.5" />
            <ellipse cx="90" cy="82" rx="22" ry="18" fill="#fde68a" />
            <ellipse cx="90" cy="74" rx="8" ry="6" fill="#451a03" />
            <AnimalEyes y={58} spread={18} mood={mood()} />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'penguin':
        return (
          <g>
            <SimpleBody bodyColor="#1e293b" stroke="#0f172a" bellyColor="#ffffff" pawColor="#f97316" wings />
            <ellipse cx="90" cy="72" rx="42" ry="42" fill="#1e293b" stroke="#0f172a" stroke-width="3.5" />
            <ellipse cx="90" cy="82" rx="30" ry="30" fill="#ffffff" />
            <circle cx="72" cy="56" r="12" fill="#ffffff" />
            <circle cx="108" cy="56" r="12" fill="#ffffff" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <polygon points="80,68 100,68 90,80" fill="#f97316" stroke="#c2410c" stroke-width="2" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'cow':
        return (
          <g>
            <SimpleBody
              bodyColor="#ffffff"
              stroke="#334155"
              bellyColor="#f8fafc"
              pawColor="#334155"
              spots
              tailPath="M132 162 Q158 170 156 188"
            />
            <path d="M56 28 Q46 16 52 14 Q62 18 66 30" fill="#fef08a" stroke="#a16207" stroke-width="2.5" />
            <path d="M124 28 Q134 16 128 14 Q118 18 114 30" fill="#fef08a" stroke="#a16207" stroke-width="2.5" />
            <circle cx="90" cy="68" r="42" fill="#ffffff" stroke="#334155" stroke-width="3.5" />
            <circle cx="66" cy="48" r="14" fill="#1e293b" />
            <ellipse cx="90" cy="88" rx="34" ry="22" fill="#fbcfe8" stroke="#db2777" stroke-width="3" />
            <circle cx="76" cy="82" r="3.5" fill="#9d174d" />
            <circle cx="104" cy="82" r="3.5" fill="#9d174d" />
            <AnimalEyes y={54} spread={18} mood={mood()} />
            <AnimalMouth cy={94} mood={mood()} />
          </g>
        );
      case 'mouse':
        return (
          <g>
            <SimpleBody
              bodyColor="#cbd5e1"
              stroke="#475569"
              bellyColor="#f8fafc"
              pawColor="#fbcfe8"
              tailPath="M128 176 Q166 178 164 148"
            />
            <circle cx="52" cy="34" r="22" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="52" cy="34" r="14" fill="#fbcfe8" />
            <circle cx="128" cy="34" r="22" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="128" cy="34" r="14" fill="#fbcfe8" />
            <ellipse cx="90" cy="76" rx="38" ry="34" fill="#cbd5e1" stroke="#475569" stroke-width="3.5" />
            <AnimalEyes y={66} spread={16} mood={mood()} />
            <circle cx="90" cy="78" r="6" fill="#fb7185" />
            <AnimalMouth cy={90} mood={mood()} />
          </g>
        );
      case 'panda':
        return (
          <g>
            <SimpleBody bodyColor="#ffffff" stroke="#0f172a" bellyColor="#f8fafc" pawColor="#0f172a" />
            <circle cx="54" cy="32" r="15" fill="#0f172a" />
            <circle cx="126" cy="32" r="15" fill="#0f172a" />
            <circle cx="90" cy="70" r="44" fill="#ffffff" stroke="#0f172a" stroke-width="3.5" />
            <ellipse cx="70" cy="60" rx="13" ry="15" transform="rotate(-15 70 60)" fill="#0f172a" />
            <ellipse cx="110" cy="60" rx="13" ry="15" transform="rotate(15 110 60)" fill="#0f172a" />
            <AnimalEyes y={60} spread={20} mood={mood()} dark />
            <ellipse cx="90" cy="74" rx="8" ry="5.5" fill="#0f172a" />
            <AnimalMouth cy={88} mood={mood()} />
          </g>
        );
      case 'frog':
        return (
          <g>
            <SimpleBody bodyColor="#22c55e" stroke="#15803d" bellyColor="#bbf7d0" />
            <circle cx="64" cy="40" r="16" fill="#22c55e" stroke="#15803d" stroke-width="3" />
            <circle cx="116" cy="40" r="16" fill="#22c55e" stroke="#15803d" stroke-width="3" />
            <circle cx="64" cy="40" r="10" fill="#ffffff" />
            <circle cx="116" cy="40" r="10" fill="#ffffff" />
            <ellipse cx="90" cy="76" rx="46" ry="34" fill="#4ade80" stroke="#15803d" stroke-width="3.5" />
            <AnimalEyes y={40} spread={26} mood={mood()} />
            <AnimalMouth cy={82} mood={mood()} />
          </g>
        );
      case 'dog':
        return (
          <g>
            <SimpleBody
              bodyColor="#f59e0b"
              stroke="#92400e"
              bellyColor="#fef3c7"
              tailPath="M128 168 Q158 148 154 126"
            />
            <ellipse cx="46" cy="66" rx="14" ry="28" transform="rotate(15 46 66)" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <ellipse cx="134" cy="66" rx="14" ry="28" transform="rotate(-15 134 66)" fill="#92400e" stroke="#451a03" stroke-width="3" />
            <circle cx="90" cy="68" r="42" fill="#f59e0b" stroke="#92400e" stroke-width="3.5" />
            <ellipse cx="90" cy="82" rx="22" ry="18" fill="#fef3c7" />
            <ellipse cx="90" cy="74" rx="8" ry="6" fill="#1e293b" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'cat':
        return (
          <g>
            <SimpleBody
              bodyColor="#fdba74"
              stroke="#9a3412"
              bellyColor="#fff7ed"
              tailPath="M128 172 Q164 166 158 122"
            />
            <polygon points="50,52 54,20 78,38" fill="#fb923c" stroke="#9a3412" stroke-width="3" stroke-linejoin="round" />
            <polygon points="130,52 126,20 102,38" fill="#fb923c" stroke="#9a3412" stroke-width="3" stroke-linejoin="round" />
            <ellipse cx="90" cy="72" rx="42" ry="36" fill="#fdba74" stroke="#9a3412" stroke-width="3.5" />
            <line x1="40" y1="74" x2="62" y2="76" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" />
            <line x1="40" y1="84" x2="62" y2="82" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" />
            <line x1="140" y1="74" x2="118" y2="76" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" />
            <line x1="140" y1="84" x2="118" y2="82" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" />
            <AnimalEyes y={62} spread={18} mood={mood()} />
            <polygon points="85,73 95,73 90,79" fill="#fb7185" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'squirrel':
        return (
          <g>
            <path d="M114 176 C172 166 176 74 134 62 C110 56 106 96 122 126" fill="#b45309" stroke="#451a03" stroke-width="3.5" />
            <SimpleBody bodyColor="#d97706" stroke="#78350f" bellyColor="#fef3c7" />
            <polygon points="60,42 64,18 78,34" fill="#d97706" stroke="#78350f" stroke-width="3" />
            <polygon points="114,42 110,18 96,34" fill="#d97706" stroke="#78350f" stroke-width="3" />
            <circle cx="87" cy="70" r="38" fill="#d97706" stroke="#78350f" stroke-width="3.5" />
            <ellipse cx="87" cy="82" rx="22" ry="18" fill="#fef3c7" />
            <AnimalEyes y={58} spread={16} mood={mood()} />
            <circle cx="87" cy="72" r="5" fill="#451a03" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'elephant':
        return (
          <g>
            <SimpleBody bodyColor="#cbd5e1" stroke="#475569" bellyColor="#e2e8f0" />
            <ellipse cx="42" cy="68" rx="20" ry="32" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <ellipse cx="138" cy="68" rx="20" ry="32" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="90" cy="66" r="40" fill="#cbd5e1" stroke="#475569" stroke-width="3.5" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <path d="M82 68 Q82 104 102 98 Q108 94 102 88" fill="none" stroke="#94a3b8" stroke-width="14" stroke-linecap="round" />
            <AnimalMouth cy={90} mood={mood()} />
          </g>
        );
      case 'koala':
        return (
          <g>
            <SimpleBody bodyColor="#cbd5e1" stroke="#475569" bellyColor="#f8fafc" />
            <circle cx="44" cy="54" r="22" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="44" cy="54" r="13" fill="#e2e8f0" />
            <circle cx="136" cy="54" r="22" fill="#94a3b8" stroke="#475569" stroke-width="3" />
            <circle cx="136" cy="54" r="13" fill="#e2e8f0" />
            <circle cx="90" cy="70" r="40" fill="#cbd5e1" stroke="#475569" stroke-width="3.5" />
            <AnimalEyes y={60} spread={18} mood={mood()} />
            <ellipse cx="90" cy="72" rx="9" ry="13" fill="#1e293b" />
            <AnimalMouth cy={92} mood={mood()} />
          </g>
        );
      case 'seal':
        return (
          <g>
            <ellipse cx="90" cy="196" rx="54" ry="10" fill="rgba(0,0,0,0.22)" />
            <ellipse cx="48" cy="176" rx="22" ry="11" transform="rotate(-18 48 176)" fill="#475569" stroke="#1e293b" stroke-width="3" />
            <ellipse cx="132" cy="176" rx="22" ry="11" transform="rotate(18 132 176)" fill="#475569" stroke="#1e293b" stroke-width="3" />
            <ellipse cx="90" cy="146" rx="44" ry="46" fill="#64748b" stroke="#334155" stroke-width="3.5" />
            <ellipse cx="90" cy="152" rx="28" ry="34" fill="#cbd5e1" />
            <ellipse cx="90" cy="72" rx="42" ry="38" fill="#64748b" stroke="#334155" stroke-width="3.5" />
            <ellipse cx="90" cy="84" rx="24" ry="18" fill="#cbd5e1" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <circle cx="90" cy="74" r="6" fill="#0f172a" />
            <AnimalMouth cy={88} mood={mood()} />
          </g>
        );
      case 'giraffe':
        return (
          <g>
            <ellipse cx="90" cy="198" rx="46" ry="10" fill="rgba(0,0,0,0.22)" />
            <rect x="74" y="96" width="32" height="52" fill="#facc15" stroke="#a16207" stroke-width="3" />
            <ellipse cx="64" cy="190" rx="14" ry="10" fill="#78350f" />
            <ellipse cx="116" cy="190" rx="14" ry="10" fill="#78350f" />
            <ellipse cx="90" cy="158" rx="38" ry="36" fill="#facc15" stroke="#a16207" stroke-width="3.5" />
            <circle cx="72" cy="152" r="8" fill="#b45309" />
            <circle cx="106" cy="164" r="9" fill="#b45309" />
            <line x1="74" y1="30" x2="68" y2="14" stroke="#b45309" stroke-width="4" stroke-linecap="round" />
            <circle cx="68" cy="14" r="5" fill="#78350f" />
            <line x1="106" y1="30" x2="112" y2="14" stroke="#b45309" stroke-width="4" stroke-linecap="round" />
            <circle cx="112" cy="14" r="5" fill="#78350f" />
            <ellipse cx="90" cy="68" rx="36" ry="42" fill="#facc15" stroke="#a16207" stroke-width="3.5" />
            <circle cx="72" cy="44" r="6" fill="#b45309" />
            <circle cx="108" cy="48" r="5" fill="#b45309" />
            <ellipse cx="90" cy="88" rx="28" ry="18" fill="#fef08a" stroke="#a16207" stroke-width="2.5" />
            <AnimalEyes y={56} spread={16} mood={mood()} />
            <AnimalMouth cy={90} mood={mood()} />
          </g>
        );
      case 'duck':
        return (
          <g>
            <SimpleBody bodyColor="#fde047" stroke="#ca8a04" bellyColor="#fef9c3" pawColor="#f97316" wings />
            <circle cx="90" cy="68" r="42" fill="#fde047" stroke="#ca8a04" stroke-width="3.5" />
            <AnimalEyes y={54} spread={18} mood={mood()} />
            <ellipse cx="90" cy="78" rx="24" ry="12" fill="#f97316" stroke="#c2410c" stroke-width="2.5" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'lion':
        return (
          <g>
            <SimpleBody
              bodyColor="#fbbf24"
              stroke="#92400e"
              bellyColor="#fef3c7"
              tailPath="M130 168 Q162 156 156 126"
            />
            <circle cx="90" cy="68" r="54" fill="#b45309" stroke="#78350f" stroke-width="3.5" stroke-dasharray="16 6" />
            <circle cx="90" cy="68" r="38" fill="#fbbf24" stroke="#92400e" stroke-width="3" />
            <AnimalEyes y={58} spread={16} mood={mood()} />
            <polygon points="84,70 96,70 90,77" fill="#78350f" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'fox':
        return (
          <g>
            <path d="M120 172 Q168 164 162 120 Q140 120 126 146" fill="#f97316" stroke="#9a3412" stroke-width="3" />
            <SimpleBody bodyColor="#f97316" stroke="#9a3412" bellyColor="#ffffff" pawColor="#1e293b" />
            <polygon points="48,54 52,16 78,36" fill="#ea580c" stroke="#9a3412" stroke-width="3" />
            <polygon points="132,54 128,16 102,36" fill="#ea580c" stroke="#9a3412" stroke-width="3" />
            <path d="M46 68 Q90 26 134 68 L90 110 Z" fill="#f97316" stroke="#9a3412" stroke-width="3.5" stroke-linejoin="round" />
            <path d="M56 74 Q90 84 124 74 L90 108 Z" fill="#ffffff" />
            <AnimalEyes y={60} spread={18} mood={mood()} />
            <circle cx="90" cy="96" r="5" fill="#0f172a" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'goat_baby':
        return (
          <g transform="translate(10, 14) scale(0.88)">
            <SimpleBody bodyColor="#ffffff" stroke="#64748b" bellyColor="#f1f5f9" pawColor="#475569" tailPath="M126 154 L142 138" />
            <ellipse cx="44" cy="70" rx="16" ry="9" transform="rotate(-30 44 70)" fill="#f8fafc" stroke="#64748b" stroke-width="3" />
            <ellipse cx="136" cy="70" rx="16" ry="9" transform="rotate(30 136 70)" fill="#f8fafc" stroke="#64748b" stroke-width="3" />
            <path d="M68 38 L64 24 L76 34" fill="#fde68a" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round" />
            <path d="M112 38 L116 24 L104 34" fill="#fde68a" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round" />
            <ellipse cx="90" cy="72" rx="38" ry="38" fill="#ffffff" stroke="#64748b" stroke-width="3.5" />
            <AnimalEyes y={60} spread={17} mood={mood()} />
            <ellipse cx="90" cy="76" rx="12" ry="7" fill="#fda4af" />
            <AnimalMouth cy={88} mood={mood()} />
          </g>
        );
      case 'goat_medium':
        return (
          <g>
            <SimpleBody bodyColor="#d97706" stroke="#78350f" bellyColor="#fef3c7" pawColor="#451a03" tailPath="M128 156 L146 138" />
            <path d="M66 36 Q52 14 42 22 Q54 32 62 42" fill="#fde68a" stroke="#92400e" stroke-width="3" />
            <path d="M114 36 Q128 14 138 22 Q126 32 118 42" fill="#fde68a" stroke="#92400e" stroke-width="3" />
            <ellipse cx="44" cy="68" rx="16" ry="8" transform="rotate(-20 44 68)" fill="#b45309" stroke="#78350f" stroke-width="3" />
            <ellipse cx="136" cy="68" rx="16" ry="8" transform="rotate(20 136 68)" fill="#b45309" stroke="#78350f" stroke-width="3" />
            <ellipse cx="90" cy="70" rx="38" ry="40" fill="#d97706" stroke="#78350f" stroke-width="3.5" />
            <ellipse cx="90" cy="84" rx="22" ry="18" fill="#fef3c7" />
            <polygon points="82,98 98,98 90,116" fill="#fef3c7" stroke="#92400e" stroke-width="2.5" stroke-linejoin="round" />
            <AnimalEyes y={58} spread={17} mood={mood()} />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'goat_big':
        return (
          <g>
            <SimpleBody bodyColor="#e2e8f0" stroke="#334155" bellyColor="#ffffff" pawColor="#1e293b" tailPath="M130 156 L148 136" />
            <path d="M68 38 Q36 6 24 30 Q36 42 54 44" fill="#cbd5e1" stroke="#475569" stroke-width="3.5" />
            <path d="M112 38 Q144 6 156 30 Q144 42 126 44" fill="#cbd5e1" stroke="#475569" stroke-width="3.5" />
            <ellipse cx="90" cy="70" rx="42" ry="42" fill="#f8fafc" stroke="#334155" stroke-width="4" />
            <polygon points="80,102 100,102 90,122" fill="#cbd5e1" stroke="#475569" stroke-width="2.5" stroke-linejoin="round" />
            <AnimalEyes y={58} spread={18} mood={mood()} />
            <AnimalMouth cy={88} mood={mood()} />
          </g>
        );
      case 'goat_old':
        return (
          <g>
            <SimpleBody bodyColor="#94a3b8" stroke="#334155" bellyColor="#e2e8f0" pawColor="#1e293b" tailPath="M128 158 L144 142" />
            <path d="M66 36 Q46 16 38 28 Q50 38 62 42" fill="#cbd5e1" stroke="#475569" stroke-width="3" />
            <path d="M114 36 Q134 16 142 28 Q130 38 118 42" fill="#cbd5e1" stroke="#475569" stroke-width="3" />
            <ellipse cx="90" cy="70" rx="39" ry="40" fill="#cbd5e1" stroke="#334155" stroke-width="3.5" />
            <polygon points="78,96 102,96 90,126" fill="#ffffff" stroke="#64748b" stroke-width="2.5" stroke-linejoin="round" />
            <AnimalEyes y={58} spread={17} mood={mood()} />
            {/* Grandpa glasses */}
            <circle cx="73" cy="58" r="12" fill="none" stroke="#eab308" stroke-width="3" />
            <circle cx="107" cy="58" r="12" fill="none" stroke="#eab308" stroke-width="3" />
            <line x1="85" y1="58" x2="95" y2="58" stroke="#eab308" stroke-width="3" />
            <AnimalMouth cy={86} mood={mood()} />
          </g>
        );
      case 'goat_rainbow':
        return (
          <g>
            <SimpleBody bodyColor="#ec4899" stroke="#701a75" bellyColor="#fde047" pawColor="#38bdf8" tailPath="M128 156 Q156 142 152 118" />
            <path d="M64 36 Q44 12 36 26 Q48 36 60 42" fill="#38bdf8" stroke="#0369a1" stroke-width="3" />
            <path d="M116 36 Q136 12 144 26 Q132 36 120 42" fill="#a855f7" stroke="#581c87" stroke-width="3" />
            <polygon points="90,8 76,34 104,34" fill="#facc15" stroke="#ca8a04" stroke-width="2.5" />
            <circle cx="90" cy="7" r="5" fill="#ef4444" />
            <ellipse cx="90" cy="72" rx="40" ry="40" fill="#f472b6" stroke="#831843" stroke-width="3.5" />
            <path d="M52 64 Q90 54 128 64" fill="none" stroke="#4ade80" stroke-width="6" opacity="0.7" />
            <path d="M54 78 Q90 68 126 78" fill="none" stroke="#38bdf8" stroke-width="6" opacity="0.7" />
            <polygon points="82,102 98,102 90,120" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round" />
            <AnimalEyes y={58} spread={18} mood={mood()} />
            <AnimalMouth cy={88} mood={mood()} />
          </g>
        );
      case 'dragon':
      default:
        return (
          <g>
            <polygon points="46,120 14,96 28,146" fill="#f43f5e" stroke="#881337" stroke-width="3" stroke-linejoin="round" />
            <polygon points="134,120 166,96 152,146" fill="#f43f5e" stroke="#881337" stroke-width="3" stroke-linejoin="round" />
            <SimpleBody
              bodyColor="#8b5cf6"
              stroke="#4c1d95"
              bellyColor="#fde047"
              tailPath="M126 174 Q166 172 162 138"
            />
            <polygon points="64,34 56,12 76,28" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" />
            <polygon points="116,34 124,12 104,28" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" />
            <ellipse cx="90" cy="70" rx="44" ry="40" fill="#8b5cf6" stroke="#4c1d95" stroke-width="3.5" />
            <ellipse cx="90" cy="84" rx="28" ry="20" fill="#c4b5fd" />
            <AnimalEyes y={56} spread={18} mood={mood()} />
            <circle cx="82" cy="74" r="3" fill="#4c1d95" />
            <circle cx="98" cy="74" r="3" fill="#4c1d95" />
            <AnimalMouth cy={88} mood={mood()} />
          </g>
        );
    }
  };

  const uid = `feed-pat-${props.animalId}-${props.patternFoodId ?? 'none'}`;
  const renderPatternContent = (spec: FoodPatternSpec) => {
    switch (spec.motif) {
      case 'seeds':
        return (
          <g>
            <rect width="28" height="28" fill={spec.color} />
            <ellipse cx="8" cy="9" rx="2.4" ry="4" fill="#0f172a" transform="rotate(-18 8 9)" />
            <ellipse cx="20" cy="21" rx="2.4" ry="4" fill="#0f172a" transform="rotate(18 20 21)" />
            <rect y="24" width="28" height="4" fill={spec.bg} />
          </g>
        );
      case 'stripes':
        return (
          <g>
            <rect width="24" height="24" fill={spec.bg} />
            <path d="M-4 20 L20 -4 M4 28 L28 4" stroke={spec.color} stroke-width="6" stroke-linecap="round" />
          </g>
        );
      case 'spots':
        return (
          <g>
            <rect width="28" height="28" fill={spec.color} />
            <circle cx="8" cy="8" r="4.5" fill={spec.bg} opacity="0.9" />
            <circle cx="21" cy="19" r="3.5" fill={spec.bg} opacity="0.9" />
          </g>
        );
      case 'dots':
        return (
          <g>
            <rect width="22" height="22" fill={spec.color} />
            <circle cx="6" cy="6" r="3.2" fill={spec.bg} />
            <circle cx="17" cy="16" r="3.2" fill={spec.bg} />
          </g>
        );
      case 'grid':
        return (
          <g>
            <rect width="22" height="22" fill={spec.bg} />
            <path d="M0 11 L22 11 M11 0 L11 22" stroke={spec.color} stroke-width="2.6" />
          </g>
        );
      case 'waves':
        return (
          <g>
            <rect width="28" height="20" fill={spec.bg} />
            <path d="M0 10 Q7 2 14 10 T28 10" fill="none" stroke={spec.color} stroke-width="3.5" />
          </g>
        );
      case 'flames':
        return (
          <g>
            <rect width="26" height="26" fill={spec.color} />
            <path d="M4 24 Q9 10 13 24 Q17 6 22 24 Z" fill={spec.bg} />
          </g>
        );
      case 'bubbles':
        return (
          <g>
            <rect width="28" height="28" fill={spec.color} />
            <circle cx="9" cy="10" r="5" fill={spec.bg} stroke="#ffffff" stroke-width="1.6" opacity="0.85" />
            <circle cx="20" cy="21" r="4" fill={spec.bg} stroke="#ffffff" stroke-width="1.4" opacity="0.85" />
          </g>
        );
    }
  };

  return (
    <svg width={size()} height={size() * 1.15} viewBox="0 0 180 210" aria-hidden="true">
      <Show
        when={patternSpec()}
        fallback={renderAnimal()}
      >
        {(spec) => (
          <>
            <defs>
              <filter id={`${uid}-alpha`} x="0" y="0" width="100%" height="100%">
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"
                />
              </filter>
              <mask id={`${uid}-mask`}>
                <g filter={`url(#${uid}-alpha)`}>{renderAnimal()}</g>
              </mask>
              <pattern
                id={`${uid}-pat`}
                width={spec().motif === 'dots' || spec().motif === 'grid' ? 22 : spec().motif === 'stripes' ? 24 : 28}
                height={spec().motif === 'waves' ? 20 : spec().motif === 'dots' || spec().motif === 'grid' ? 22 : spec().motif === 'stripes' ? 24 : 28}
                patternUnits="userSpaceOnUse"
              >
                {renderPatternContent(spec())}
              </pattern>
            </defs>
            {renderAnimal()}
            <rect
              width="180"
              height="210"
              fill={`url(#${uid}-pat)`}
              mask={`url(#${uid}-mask)`}
              opacity="0.52"
              style={{ 'mix-blend-mode': 'multiply' }}
            />
          </>
        )}
      </Show>
    </svg>
  );
}

export function HabitatBackdrop(props: { kind: FeedHabitatKind }) {
  const renderScene = () => {
    switch (props.kind) {
      case 'jungle':
        return (
          <g>
            <rect width="800" height="600" fill="#15803d" opacity="0.35" />
            <path d="M0 0 Q120 90 40 260" fill="none" stroke="#14532d" stroke-width="18" stroke-linecap="round" />
            <path d="M800 0 Q680 110 760 280" fill="none" stroke="#14532d" stroke-width="18" stroke-linecap="round" />
            <ellipse cx="70" cy="80" rx="90" ry="34" transform="rotate(24 70 80)" fill="#22c55e" opacity="0.7" />
            <ellipse cx="730" cy="95" rx="90" ry="34" transform="rotate(-24 730 95)" fill="#22c55e" opacity="0.7" />
            <ellipse cx="400" cy="540" rx="460" ry="120" fill="#166534" opacity="0.55" />
          </g>
        );
      case 'river':
      case 'pond':
        return (
          <g>
            <ellipse cx="400" cy="500" rx="500" ry="180" fill="#0369a1" opacity="0.48" />
            <ellipse cx="160" cy="460" rx="68" ry="22" fill="#22c55e" opacity="0.85" />
            <ellipse cx="640" cy="480" rx="74" ry="24" fill="#22c55e" opacity="0.85" />
            <path d="M220 420 Q280 410 340 420 M460 440 Q520 430 580 440" stroke="#bae6fd" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.6" />
          </g>
        );
      case 'iceberg':
      case 'coast':
        return (
          <g>
            <polygon points="0,420 140,260 280,420" fill="#e0f2fe" opacity="0.65" />
            <polygon points="540,420 680,240 820,420" fill="#bae6fd" opacity="0.65" />
            <rect x="0" y="420" width="800" height="180" fill="#0284c7" opacity="0.45" />
            <ellipse cx="400" cy="490" rx="340" ry="70" fill="#f0f9ff" opacity="0.85" />
          </g>
        );
      case 'bamboo':
        return (
          <g>
            {[70, 140, 660, 730].map((x) => (
              <g>
                <rect x={x} y="0" width="22" height="600" fill="#16a34a" opacity="0.65" />
                <line x1={x} y1="140" x2={x + 22} y2="140" stroke="#14532d" stroke-width="5" />
                <line x1={x} y1="300" x2={x + 22} y2="300" stroke="#14532d" stroke-width="5" />
              </g>
            ))}
            <ellipse cx="400" cy="540" rx="460" ry="110" fill="#15803d" opacity="0.55" />
          </g>
        );
      case 'savanna':
        return (
          <g>
            <circle cx="670" cy="110" r="64" fill="#fef08a" opacity="0.85" />
            <rect x="90" y="190" width="24" height="260" fill="#78350f" opacity="0.7" />
            <ellipse cx="102" cy="180" rx="110" ry="38" fill="#15803d" opacity="0.75" />
            <ellipse cx="400" cy="540" rx="480" ry="130" fill="#ca8a04" opacity="0.45" />
          </g>
        );
      case 'volcano':
        return (
          <g>
            <polygon points="60,520 220,240 340,520" fill="#4c1d95" opacity="0.55" />
            <polygon points="480,520 630,210 770,520" fill="#581c87" opacity="0.55" />
            <ellipse cx="630" cy="212" rx="34" ry="12" fill="#f97316" />
            <ellipse cx="400" cy="550" rx="460" ry="110" fill="#1e1b4b" opacity="0.55" />
          </g>
        );
      case 'garden':
      case 'meadow':
      case 'backyard':
      case 'barn':
      case 'livingroom':
      case 'forest':
      default:
        return (
          <g>
            <circle cx="680" cy="100" r="52" fill="#fef08a" opacity="0.8" />
            <ellipse cx="160" cy="110" rx="68" ry="26" fill="#ffffff" opacity="0.45" />
            <ellipse cx="440" cy="90" rx="84" ry="30" fill="#ffffff" opacity="0.38" />
            <ellipse cx="400" cy="540" rx="500" ry="135" fill="#15803d" opacity="0.45" />
          </g>
        );
    }
  };

  return (
    <svg
      class="feed-habitat-svg"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {renderScene()}
    </svg>
  );
}

const ORDER_ART_SHARED = new Set(['banana', 'watermelon', 'carrot', 'apple', 'corn', 'cheese']);

export function FeedFoodArt(props: { foodId: string; size?: number }) {
  const size = () => props.size ?? 62;

  const renderFood = (id: string) => {
    switch (id) {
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
            <circle cx="24" cy="38" r="10" fill="#ffffff" stroke="#475569" stroke-width="3.5" />
            <circle cx="24" cy="62" r="10" fill="#ffffff" stroke="#475569" stroke-width="3.5" />
            <circle cx="76" cy="38" r="10" fill="#ffffff" stroke="#475569" stroke-width="3.5" />
            <circle cx="76" cy="62" r="10" fill="#ffffff" stroke="#475569" stroke-width="3.5" />
            <rect x="24" y="42" width="52" height="16" fill="#ffffff" stroke="#475569" stroke-width="3.5" />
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
          <g transform="rotate(-24 50 50)">
            <path
              d="M50 14 C34 14 28 28 34 40 C37 46 37 54 34 60 C28 72 34 86 50 86 C66 86 72 72 66 60 C63 54 63 46 66 40 C72 28 66 14 50 14 Z"
              fill="#eab308"
              stroke="#78350f"
              stroke-width="3.5"
              stroke-linejoin="round"
            />
            <path
              d="M42 20 C36 28 38 38 42 46 C44 50 44 52 42 56 C38 64 36 74 42 80"
              fill="none"
              stroke="#fef08a"
              stroke-width="3.5"
              stroke-linecap="round"
              opacity="0.7"
            />
            <path
              d="M36 28 Q50 32 64 28 M38 38 Q50 42 62 38 M38 62 Q50 58 62 62 M36 72 Q50 68 64 72 M50 16 L50 84"
              fill="none"
              stroke="#92400e"
              stroke-width="2"
              stroke-linecap="round"
              opacity="0.55"
            />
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
            <line x1="56" y1="56" x2="78" y2="78" stroke="#451a03" stroke-width="15" stroke-linecap="round" />
            <line x1="56" y1="56" x2="78" y2="78" stroke="#ffffff" stroke-width="9" stroke-linecap="round" />
            <circle cx="42" cy="42" r="24" fill="#d97706" stroke="#78350f" stroke-width="3.5" />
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
            <rect x="28" y="24" width="44" height="52" rx="14" fill="#ffffff" stroke="#475569" stroke-width="3.5" />
            <ellipse cx="50" cy="30" rx="18" ry="6" fill="#e2e8f0" />
          </g>
        );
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
      case 'tin_can':
        return (
          <g>
            <ellipse cx="50" cy="78" rx="24" ry="8" fill="#94a3b8" stroke="#334155" stroke-width="3" />
            <rect x="26" y="26" width="48" height="52" fill="#cbd5e1" stroke="#334155" stroke-width="3" />
            <ellipse cx="50" cy="26" rx="24" ry="8" fill="#e2e8f0" stroke="#334155" stroke-width="3" />
            <line x1="26" y1="42" x2="74" y2="42" stroke="#64748b" stroke-width="2.5" />
            <line x1="26" y1="60" x2="74" y2="60" stroke="#64748b" stroke-width="2.5" />
          </g>
        );
      case 'tire':
        return (
          <g>
            <circle cx="50" cy="50" r="32" fill="#1e293b" stroke="#0f172a" stroke-width="4" />
            <circle cx="50" cy="50" r="14" fill="#94a3b8" stroke="#334155" stroke-width="3" />
          </g>
        );
      case 'sponge':
        return (
          <g>
            <rect x="20" y="30" width="60" height="40" rx="10" fill="#fde047" stroke="#ca8a04" stroke-width="3" />
            <circle cx="36" cy="44" r="4" fill="#eab308" />
            <circle cx="56" cy="56" r="5" fill="#eab308" />
            <circle cx="66" cy="40" r="3.5" fill="#eab308" />
          </g>
        );
      case 'spoon':
        return (
          <g>
            <line x1="48" y1="44" x2="76" y2="82" stroke="#92400e" stroke-width="9" stroke-linecap="round" />
            <ellipse cx="38" cy="34" rx="14" ry="18" transform="rotate(-35 38 34)" fill="#b45309" stroke="#78350f" stroke-width="3" />
          </g>
        );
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
    <Show
      when={ORDER_ART_SHARED.has(props.foodId)}
      fallback={
        <svg width={size()} height={size()} viewBox="0 0 100 100" aria-hidden="true">
          {renderFood(props.foodId)}
        </svg>
      }
    >
      <OrderItemArt
        itemId={props.foodId === 'cheese' ? 'swiss' : props.foodId}
        size={size()}
      />
    </Show>
  );
}

export function FeedAnimalsTileArt() {
  return (
    <svg viewBox="0 0 180 130" width="100%" height="100%" aria-hidden="true">
      <g transform="translate(8, 2) scale(0.58)">
        <AnimalArt animalId="monkey" mood="happy" size={180} />
      </g>
      <g transform="translate(114, 34) scale(0.58)">
        <OrderItemArt itemId="banana" size={100} />
      </g>
    </svg>
  );
}
