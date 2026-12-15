import { For, type JSX } from 'solid-js';
import type { ZooAnimalId, ZooPropKind, ZooSceneryKind } from '../zooLevels';

export function ZooAnimalArt(props: { species: ZooAnimalId; size?: number }): JSX.Element {
  const s = () => props.size ?? 72;
  return (
    <svg viewBox="0 0 80 80" width={s()} height={s()} style={{ display: 'block', overflow: 'visible' }}>
      {props.species === 'monkey' && (
        <g>
          {/* Curled tail */}
          <path d="M22 56 Q4 48 10 30 Q14 22 20 26" fill="none" stroke="#78350f" stroke-width="5" stroke-linecap="round" />
          {/* Arms & paws */}
          <path d="M25 46 Q12 40 16 30" fill="none" stroke="#92400e" stroke-width="7" stroke-linecap="round" />
          <path d="M55 46 Q68 40 64 30" fill="none" stroke="#92400e" stroke-width="7" stroke-linecap="round" />
          <circle cx="16" cy="29" r="4.5" fill="#fde68a" stroke="#451a03" stroke-width="1.8" />
          <circle cx="64" cy="29" r="4.5" fill="#fde68a" stroke="#451a03" stroke-width="1.8" />
          {/* Feet */}
          <ellipse cx="30" cy="70" rx="7" ry="4.5" fill="#fde68a" stroke="#451a03" stroke-width="2" />
          <ellipse cx="50" cy="70" rx="7" ry="4.5" fill="#fde68a" stroke="#451a03" stroke-width="2" />
          {/* Body & tan belly */}
          <ellipse cx="40" cy="54" rx="15" ry="16" fill="#92400e" stroke="#451a03" stroke-width="2.4" />
          <ellipse cx="40" cy="55" rx="9" ry="11" fill="#fde68a" />
          {/* Ears with inner pink/tan */}
          <circle cx="20" cy="28" r="8" fill="#92400e" stroke="#451a03" stroke-width="2.2" />
          <circle cx="60" cy="28" r="8" fill="#92400e" stroke="#451a03" stroke-width="2.2" />
          <circle cx="20" cy="28" r="4.5" fill="#fde68a" />
          <circle cx="60" cy="28" r="4.5" fill="#fde68a" />
          {/* Head & heart-shaped face mask */}
          <circle cx="40" cy="30" r="16" fill="#92400e" stroke="#451a03" stroke-width="2.4" />
          <path d="M40 20 Q29 20 28 29 Q27 42 40 43 Q53 42 52 29 Q51 20 40 20 Z" fill="#fde68a" />
          {/* Expressive eyes with highlights */}
          <circle cx="34" cy="28" r="3.6" fill="#0f172a" />
          <circle cx="46" cy="28" r="3.6" fill="#0f172a" />
          <circle cx="35" cy="27" r="1.3" fill="#ffffff" />
          <circle cx="47" cy="27" r="1.3" fill="#ffffff" />
          {/* Nostrils & happy smile */}
          <circle cx="38" cy="34" r="1.2" fill="#451a03" />
          <circle cx="42" cy="34" r="1.2" fill="#451a03" />
          <path d="M34 37 Q40 42 46 37" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round" />
        </g>
      )}
      {props.species === 'parrot' && (
        <g>
          <path d="M32 58 L24 76 M40 58 L40 78 M48 58 L54 74" stroke="#2563eb" stroke-width="5" stroke-linecap="round" />
          <ellipse cx="40" cy="46" rx="16" ry="20" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5" />
          <path d="M26 42 Q16 52 28 60 Z" fill="#facc15" stroke="#854d0e" stroke-width="2" />
          <path d="M54 42 Q64 52 52 60 Z" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2" />
          <circle cx="40" cy="24" r="14" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5" />
          <path d="M40 24 Q52 24 50 34 Q42 32 40 24 Z" fill="#facc15" stroke="#854d0e" stroke-width="2" />
          <circle cx="35" cy="21" r="3.2" fill="#ffffff" />
          <circle cx="35" cy="21" r="1.8" fill="#0f172a" />
        </g>
      )}
      {props.species === 'lion' && (
        <g>
          {/* Long swishing tail with fluffy dark tuft */}
          <path d="M56 58 Q72 52 70 36" fill="none" stroke="#d97706" stroke-width="4.5" stroke-linecap="round" />
          <ellipse cx="70" cy="34" rx="5.5" ry="4.5" fill="#92400e" stroke="#451a03" stroke-width="1.8" />
          {/* Golden body & front paws */}
          <ellipse cx="40" cy="56" rx="17" ry="16" fill="#f59e0b" stroke="#78350f" stroke-width="2.4" />
          <ellipse cx="30" cy="70" rx="6.5" ry="4" fill="#fbbf24" stroke="#78350f" stroke-width="2" />
          <ellipse cx="50" cy="70" rx="6.5" ry="4" fill="#fbbf24" stroke="#78350f" stroke-width="2" />
          {/* Sculpted fluffy lion mane */}
          <g fill="#b45309" stroke="#78350f" stroke-width="2">
            <circle cx="40" cy="12" r="8" />
            <circle cx="53" cy="17" r="8" />
            <circle cx="59" cy="29" r="8" />
            <circle cx="54" cy="41" r="8" />
            <circle cx="40" cy="45" r="8" />
            <circle cx="26" cy="41" r="8" />
            <circle cx="21" cy="29" r="8" />
            <circle cx="27" cy="17" r="8" />
          </g>
          <circle cx="40" cy="29" r="18" fill="#b45309" />
          {/* Round lion ears */}
          <circle cx="25" cy="16" r="5" fill="#f59e0b" stroke="#78350f" stroke-width="2" />
          <circle cx="55" cy="16" r="5" fill="#f59e0b" stroke="#78350f" stroke-width="2" />
          {/* Lion face, white muzzle & whiskers */}
          <circle cx="40" cy="30" r="14" fill="#fbbf24" stroke="#78350f" stroke-width="2.2" />
          <ellipse cx="36" cy="35" rx="5.5" ry="4.5" fill="#fef3c7" />
          <ellipse cx="44" cy="35" rx="5.5" ry="4.5" fill="#fef3c7" />
          <circle cx="34" cy="26" r="2.8" fill="#0f172a" />
          <circle cx="46" cy="26" r="2.8" fill="#0f172a" />
          <circle cx="35" cy="25" r="1" fill="#ffffff" />
          <circle cx="47" cy="25" r="1" fill="#ffffff" />
          <polygon points="36,31 44,31 40,35.5" fill="#78350f" />
          <path d="M24 33 L32 34 M24 37 L32 36 M56 33 L48 34 M56 37 L48 36" stroke="#78350f" stroke-width="1.5" stroke-linecap="round" />
        </g>
      )}
      {props.species === 'elephant' && (
        <g>
          {/* Tail */}
          <path d="M18 46 Q8 48 10 60" fill="none" stroke="#64748b" stroke-width="3.5" stroke-linecap="round" />
          {/* 4 Sturdy legs */}
          <rect x="20" y="54" width="9" height="20" rx="3" fill="#64748b" stroke="#334155" stroke-width="2" />
          <rect x="33" y="56" width="9" height="20" rx="3" fill="#94a3b8" stroke="#334155" stroke-width="2" />
          <rect x="46" y="54" width="9" height="20" rx="3" fill="#64748b" stroke="#334155" stroke-width="2" />
          <rect x="54" y="56" width="9" height="20" rx="3" fill="#94a3b8" stroke="#334155" stroke-width="2" />
          {/* Barrel body */}
          <ellipse cx="38" cy="46" rx="22" ry="16" fill="#94a3b8" stroke="#334155" stroke-width="2.4" />
          {/* Big floppy ear & head */}
          <circle cx="56" cy="34" r="14" fill="#cbd5e1" stroke="#334155" stroke-width="2.4" />
          <ellipse cx="44" cy="34" rx="10" ry="14" fill="#94a3b8" stroke="#334155" stroke-width="2.2" />
          {/* Ivory tusk & curved trunk */}
          <path d="M62 42 Q72 44 74 36" fill="none" stroke="#fef9c3" stroke-width="4" stroke-linecap="round" />
          <path d="M65 38 Q75 48 64 58" fill="none" stroke="#94a3b8" stroke-width="7" stroke-linecap="round" />
          <circle cx="60" cy="30" r="2.6" fill="#0f172a" />
          <circle cx="60.8" cy="29.3" r="0.9" fill="#ffffff" />
        </g>
      )}
      {props.species === 'penguin' && (
        <g>
          <ellipse cx="40" cy="48" rx="19" ry="24" fill="#1e293b" stroke="#0f172a" stroke-width="2.5" />
          <ellipse cx="40" cy="51" rx="12" ry="18" fill="#ffffff" />
          <circle cx="40" cy="24" r="14" fill="#1e293b" stroke="#0f172a" stroke-width="2.5" />
          <circle cx="35" cy="22" r="3" fill="#ffffff" />
          <circle cx="45" cy="22" r="3" fill="#ffffff" />
          <circle cx="35" cy="22" r="1.5" fill="#0f172a" />
          <circle cx="45" cy="22" r="1.5" fill="#0f172a" />
          <polygon points="35,27 45,27 40,34" fill="#f97316" />
          <ellipse cx="32" cy="72" rx="7" ry="4" fill="#f97316" />
          <ellipse cx="48" cy="72" rx="7" ry="4" fill="#f97316" />
        </g>
      )}
      {props.species === 'giraffe' && (
        <g>
          {/* Tail */}
          <path d="M18 48 Q10 54 12 64" fill="none" stroke="#b45309" stroke-width="3" stroke-linecap="round" />
          {/* 4 Long legs + hooves */}
          <rect x="20" y="52" width="6" height="23" rx="2" fill="#facc15" stroke="#854d0e" stroke-width="2" />
          <rect x="30" y="54" width="6" height="22" rx="2" fill="#eab308" stroke="#854d0e" stroke-width="2" />
          <rect x="44" y="52" width="6" height="23" rx="2" fill="#facc15" stroke="#854d0e" stroke-width="2" />
          <rect x="52" y="54" width="6" height="22" rx="2" fill="#eab308" stroke="#854d0e" stroke-width="2" />
          {/* Horizontal spotted body */}
          <ellipse cx="38" cy="48" rx="20" ry="12" fill="#facc15" stroke="#854d0e" stroke-width="2.4" />
          <circle cx="30" cy="46" r="4" fill="#b45309" />
          <circle cx="42" cy="50" r="3.5" fill="#b45309" />
          {/* Tall spotted neck */}
          <path d="M46 44 L54 18 L63 20 L55 48 Z" fill="#facc15" stroke="#854d0e" stroke-width="2.2" stroke-linejoin="round" />
          <circle cx="53" cy="34" r="3" fill="#b45309" />
          {/* Ossicones & ear */}
          <line x1="56" y1="8" x2="57" y2="15" stroke="#854d0e" stroke-width="2.6" />
          <line x1="62" y1="8" x2="61" y2="15" stroke="#854d0e" stroke-width="2.6" />
          <circle cx="56" cy="7" r="2.5" fill="#78350f" />
          <circle cx="62" cy="7" r="2.5" fill="#78350f" />
          {/* Horse-like giraffe head & muzzle */}
          <ellipse cx="62" cy="19" rx="11" ry="6.5" fill="#facc15" stroke="#854d0e" stroke-width="2.2" />
          <circle cx="63" cy="17.5" r="2" fill="#0f172a" />
          <ellipse cx="70" cy="20" rx="3.5" ry="2.5" fill="#fde68a" />
        </g>
      )}
      {props.species === 'zebra' && (
        <g>
          {/* Tail */}
          <path d="M16 42 Q7 46 9 60" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round" />
          {/* 4 Legs + hooves */}
          <rect x="20" y="50" width="7" height="24" rx="2" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2" />
          <rect x="20" y="69" width="7" height="5" fill="#0f172a" />
          <rect x="30" y="52" width="7" height="23" rx="2" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.2" />
          <rect x="30" y="70" width="7" height="5" fill="#0f172a" />
          <rect x="44" y="50" width="7" height="24" rx="2" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2" />
          <rect x="44" y="69" width="7" height="5" fill="#0f172a" />
          <rect x="52" y="52" width="7" height="23" rx="2" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.2" />
          <rect x="52" y="70" width="7" height="5" fill="#0f172a" />
          {/* Horizontal horse barrel body + zebra stripes */}
          <ellipse cx="38" cy="44" rx="22" ry="13" fill="#ffffff" stroke="#0f172a" stroke-width="2.4" />
          <path d="M24 34 L26 53 M32 32 L34 55 M40 32 L41 55 M48 34 L48 53" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round" />
          {/* Spiky mane & arched neck */}
          <path d="M44 36 L50 18 L59 18 L56 42 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M46 32 L52 33 M48 25 L55 26" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <path d="M44 34 L41 29 L46 25 L43 20 L49 16 L51 12" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round" />
          {/* Pointed ears & horse head + dark muzzle */}
          <polygon points="52,18 55,9 59,17" fill="#ffffff" stroke="#0f172a" stroke-width="2" stroke-linejoin="round" />
          <path d="M51 17 Q64 14 73 24 Q72 30 62 29 Q54 27 51 17 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.2" />
          <ellipse cx="69" cy="25" rx="4.5" ry="3.5" fill="#475569" />
          <circle cx="60" cy="20" r="2.2" fill="#0f172a" />
          <circle cx="60.6" cy="19.4" r="0.8" fill="#ffffff" />
        </g>
      )}
      {props.species === 'hippo' && (
        <g>
          {/* 4 Stubby legs */}
          <rect x="20" y="56" width="10" height="16" rx="4" fill="#7c3aed" stroke="#4c1d95" stroke-width="2.2" />
          <rect x="33" y="58" width="10" height="16" rx="4" fill="#8b5cf6" stroke="#4c1d95" stroke-width="2.2" />
          <rect x="46" y="56" width="10" height="16" rx="4" fill="#7c3aed" stroke="#4c1d95" stroke-width="2.2" />
          <rect x="54" y="58" width="10" height="16" rx="4" fill="#8b5cf6" stroke="#4c1d95" stroke-width="2.2" />
          {/* Barrel body & head */}
          <ellipse cx="38" cy="48" rx="23" ry="16" fill="#8b5cf6" stroke="#4c1d95" stroke-width="2.4" />
          <circle cx="50" cy="22" r="4.5" fill="#8b5cf6" stroke="#4c1d95" stroke-width="2" />
          <circle cx="62" cy="22" r="4.5" fill="#8b5cf6" stroke="#4c1d95" stroke-width="2" />
          <ellipse cx="56" cy="34" rx="16" ry="13" fill="#a78bfa" stroke="#4c1d95" stroke-width="2.4" />
          <ellipse cx="62" cy="40" rx="13" ry="8" fill="#c4b5fd" stroke="#4c1d95" stroke-width="2" />
          <circle cx="58" cy="39" r="2" fill="#4c1d95" />
          <circle cx="66" cy="39" r="2" fill="#4c1d95" />
          <circle cx="53" cy="29" r="2.6" fill="#0f172a" />
        </g>
      )}
      {props.species === 'polarbear' && (
        <g>
          <ellipse cx="40" cy="56" rx="20" ry="18" fill="#f8fafc" stroke="#64748b" stroke-width="2.5" />
          <circle cx="26" cy="18" r="6" fill="#f8fafc" stroke="#64748b" stroke-width="2.2" />
          <circle cx="54" cy="18" r="6" fill="#f8fafc" stroke="#64748b" stroke-width="2.2" />
          <circle cx="40" cy="32" r="17" fill="#ffffff" stroke="#64748b" stroke-width="2.5" />
          <circle cx="34" cy="29" r="2.8" fill="#0f172a" />
          <circle cx="46" cy="29" r="2.8" fill="#0f172a" />
          <ellipse cx="40" cy="36" rx="5" ry="3.5" fill="#0f172a" />
        </g>
      )}
      {props.species === 'seal' && (
        <g>
          <ellipse cx="40" cy="56" rx="22" ry="16" fill="#94a3b8" stroke="#334155" stroke-width="2.5" />
          <path d="M18 58 Q8 64 14 70 L26 64 Z" fill="#64748b" stroke="#334155" stroke-width="2" />
          <path d="M62 58 Q72 64 66 70 L54 64 Z" fill="#64748b" stroke="#334155" stroke-width="2" />
          <circle cx="40" cy="32" r="15" fill="#cbd5e1" stroke="#334155" stroke-width="2.5" />
          <circle cx="34" cy="28" r="3" fill="#0f172a" />
          <circle cx="46" cy="28" r="3" fill="#0f172a" />
          <circle cx="40" cy="34" r="3" fill="#0f172a" />
          <path d="M24 35 L33 35 M47 35 L56 35" stroke="#334155" stroke-width="1.6" />
        </g>
      )}
      {props.species === 'panda' && (
        <g>
          <ellipse cx="40" cy="56" rx="19" ry="17" fill="#ffffff" stroke="#0f172a" stroke-width="2.5" />
          <ellipse cx="40" cy="48" rx="19" ry="6" fill="#0f172a" />
          <circle cx="24" cy="18" r="7" fill="#0f172a" />
          <circle cx="56" cy="18" r="7" fill="#0f172a" />
          <circle cx="40" cy="32" r="16" fill="#ffffff" stroke="#0f172a" stroke-width="2.5" />
          <ellipse cx="33" cy="30" rx="4.5" ry="5.5" fill="#0f172a" />
          <ellipse cx="47" cy="30" rx="4.5" ry="5.5" fill="#0f172a" />
          <circle cx="33" cy="29" r="1.8" fill="#ffffff" />
          <circle cx="47" cy="29" r="1.8" fill="#ffffff" />
          <polygon points="37,36 43,36 40,39" fill="#0f172a" />
        </g>
      )}
      {props.species === 'tiger' && (
        <g>
          <ellipse cx="40" cy="56" rx="18" ry="17" fill="#f97316" stroke="#7c2d12" stroke-width="2.5" />
          <circle cx="25" cy="19" r="6" fill="#f97316" stroke="#7c2d12" stroke-width="2" />
          <circle cx="55" cy="19" r="6" fill="#f97316" stroke="#7c2d12" stroke-width="2" />
          <circle cx="40" cy="31" r="16" fill="#f97316" stroke="#7c2d12" stroke-width="2.5" />
          <path d="M26 28 L32 30 M54 28 L48 30 M40 16 L40 22" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <circle cx="34" cy="29" r="2.8" fill="#0f172a" />
          <circle cx="46" cy="29" r="2.8" fill="#0f172a" />
          <ellipse cx="40" cy="36" rx="7" ry="5" fill="#ffedd5" />
          <polygon points="37,34 43,34 40,37" fill="#0f172a" />
        </g>
      )}
      {props.species === 'flamingo' && (
        <g>
          <line x1="37" y1="54" x2="37" y2="76" stroke="#f97316" stroke-width="3" stroke-linecap="round" />
          <line x1="43" y1="54" x2="43" y2="66" stroke="#f97316" stroke-width="3" stroke-linecap="round" />
          <ellipse cx="42" cy="48" rx="16" ry="12" fill="#f472b6" stroke="#9d174d" stroke-width="2.4" />
          <path d="M30 46 Q24 26 36 18" fill="none" stroke="#f472b6" stroke-width="7" stroke-linecap="round" />
          <circle cx="38" cy="18" r="8" fill="#f472b6" stroke="#9d174d" stroke-width="2.2" />
          <path d="M44 17 Q54 18 50 26 L44 22 Z" fill="#0f172a" />
          <circle cx="38" cy="17" r="2" fill="#0f172a" />
        </g>
      )}
    </svg>
  );
}

export function ZooPenArt(props: {
  species: ZooAnimalId;
  label: string;
  returnedCount: number;
  compact?: boolean;
}): JSX.Element {
  const isIce = () => props.species === 'penguin' || props.species === 'polarbear' || props.species === 'seal';
  const isBird = () => props.species === 'parrot';
  const isPool = () => props.species === 'hippo' || props.species === 'flamingo' || props.species === 'elephant';
  const isBamboo = () => props.species === 'panda';
  const w = () => (props.compact ? 176 : 228);
  const h = () => (props.compact ? 114 : 142);

  const insideAnimals = () => (
    <For each={Array.from({ length: props.returnedCount }, (_, i) => i)}>
      {(idx) => {
        const count = () => Math.max(1, props.returnedCount);
        const spacing = () => (count() <= 2 ? 26 : 18);
        const startX = () => 65 - ((count() - 1) * spacing()) / 2;
        const ax = () => startX() + idx * spacing() - 18;
        const ay = () => (isBird() ? 30 : 38) + (idx % 2) * 3;
        return (
          <g transform={`translate(${ax()}, ${ay()}) scale(0.46)`}>
            <ZooAnimalArt species={props.species} size={80} />
          </g>
        );
      }}
    </For>
  );

  return (
    <div class="zoo-pen-box">
      <svg viewBox="0 0 130 96" width={w()} height={h()} style={{ display: 'block', overflow: 'visible' }}>
        {isBird() ? (
          <g>
            {/* Domed Aviary Birdcage */}
            <path d="M16 86 L16 40 Q65 4 114 40 L114 86 Z" fill="#bae6fd" stroke="#78350f" stroke-width="4" />
            <line x1="24" y1="58" x2="106" y2="58" stroke="#78350f" stroke-width="4" stroke-linecap="round" />
            {insideAnimals()}
            <line x1="40" y1="26" x2="40" y2="86" stroke="#92400e" stroke-width="2.5" opacity="0.65" />
            <line x1="65" y1="18" x2="65" y2="86" stroke="#92400e" stroke-width="2.5" opacity="0.65" />
            <line x1="90" y1="26" x2="90" y2="86" stroke="#92400e" stroke-width="2.5" opacity="0.65" />
          </g>
        ) : isIce() ? (
          <g>
            {/* Arctic Iceberg & Pool Pen */}
            <rect x="8" y="20" width="114" height="66" rx="18" fill="#e0f2fe" stroke="#0284c7" stroke-width="4" />
            <ellipse cx="65" cy="60" rx="44" ry="18" fill="#38bdf8" />
            <polygon points="18,36 36,12 54,36" fill="#ffffff" stroke="#7dd3fc" stroke-width="2.5" />
            {insideAnimals()}
          </g>
        ) : isPool() ? (
          <g>
            {/* Waterhole / Lagoon Pen */}
            <rect x="8" y="20" width="114" height="66" rx="16" fill="#fef3c7" stroke="#92400e" stroke-width="4" />
            <ellipse cx="65" cy="58" rx="44" ry="20" fill="#0ea5e9" opacity="0.75" />
            {insideAnimals()}
            <line x1="8" y1="74" x2="122" y2="74" stroke="#78350f" stroke-width="5" />
          </g>
        ) : isBamboo() ? (
          <g>
            {/* Bamboo Grove Panda Pen */}
            <rect x="8" y="20" width="114" height="66" rx="14" fill="#dcfce7" stroke="#15803d" stroke-width="4" />
            <line x1="26" y1="16" x2="26" y2="84" stroke="#22c55e" stroke-width="7" />
            <line x1="104" y1="16" x2="104" y2="84" stroke="#22c55e" stroke-width="7" />
            {insideAnimals()}
            <line x1="8" y1="72" x2="122" y2="72" stroke="#78350f" stroke-width="4.5" />
          </g>
        ) : props.species === 'monkey' ? (
          <g>
            {/* Monkey Jungle Cage with vertical bars & branch inside */}
            <path d="M12 86 L12 30 Q65 8 118 30 L118 86 Z" fill="#bbf7d0" stroke="#334155" stroke-width="4" stroke-linejoin="round" />
            <path d="M18 54 Q65 40 112 52" fill="none" stroke="#78350f" stroke-width="6" stroke-linecap="round" />
            <circle cx="96" cy="40" r="12" fill="#22c55e" />
            <circle cx="34" cy="36" r="10" fill="#16a34a" />
            {insideAnimals()}
            <line x1="30" y1="24" x2="30" y2="86" stroke="#475569" stroke-width="3.5" opacity="0.78" />
            <line x1="53" y1="20" x2="53" y2="86" stroke="#475569" stroke-width="3.5" opacity="0.78" />
            <line x1="77" y1="20" x2="77" y2="86" stroke="#475569" stroke-width="3.5" opacity="0.78" />
            <line x1="100" y1="24" x2="100" y2="86" stroke="#475569" stroke-width="3.5" opacity="0.78" />
            <line x1="10" y1="86" x2="120" y2="86" stroke="#334155" stroke-width="5" stroke-linecap="round" />
          </g>
        ) : (
          <g>
            {/* Wooden / Savanna Fence Pen */}
            <rect
              x="8"
              y="22"
              width="114"
              height="64"
              rx="14"
              fill="#fef3c7"
              stroke="#78350f"
              stroke-width="4"
            />
            {insideAnimals()}
            <line x1="8" y1="72" x2="122" y2="72" stroke="#92400e" stroke-width="5" />
            <line x1="28" y1="60" x2="28" y2="86" stroke="#78350f" stroke-width="5" />
            <line x1="65" y1="60" x2="65" y2="86" stroke="#78350f" stroke-width="5" />
            <line x1="102" y1="60" x2="102" y2="86" stroke="#78350f" stroke-width="5" />
          </g>
        )}
      </svg>

      {/* Mini sign showing the matching animal */}
      <div class="zoo-pen-sign">
        <ZooAnimalArt species={props.species} size={28} />
        <span>{props.label}</span>
        {props.returnedCount > 0 && (
          <span class="zoo-pen-count">✓{props.returnedCount}</span>
        )}
      </div>
    </div>
  );
}

export function ZooPropArt(props: { kind: ZooPropKind; size?: number }): JSX.Element {
  const s = () => props.size ?? 92;
  return (
    <svg viewBox="0 0 96 80" width={s()} height={Math.round((s() * 80) / 96)} style={{ display: 'block', overflow: 'visible' }}>
      {(props.kind === 'bush' || props.kind === 'fern') && (
        <g>
          <circle cx="28" cy="48" r="20" fill={props.kind === 'fern' ? '#15803d' : '#16a34a'} stroke="#14532d" stroke-width="3" />
          <circle cx="68" cy="48" r="20" fill={props.kind === 'fern' ? '#15803d' : '#16a34a'} stroke="#14532d" stroke-width="3" />
          <circle cx="48" cy="36" r="24" fill="#22c55e" stroke="#14532d" stroke-width="3" />
        </g>
      )}
      {props.kind === 'tree' && (
        <g>
          <rect x="40" y="42" width="16" height="34" rx="4" fill="#78350f" stroke="#451a03" stroke-width="2.5" />
          <circle cx="48" cy="28" r="24" fill="#16a34a" stroke="#14532d" stroke-width="3" />
          <circle cx="32" cy="34" r="16" fill="#22c55e" />
          <circle cx="64" cy="34" r="16" fill="#22c55e" />
        </g>
      )}
      {props.kind === 'bench' && (
        <g>
          <rect x="12" y="28" width="72" height="16" rx="4" fill="#b45309" stroke="#451a03" stroke-width="2.5" />
          <rect x="10" y="48" width="76" height="10" rx="3" fill="#d97706" stroke="#451a03" stroke-width="2.5" />
          <rect x="18" y="58" width="8" height="16" fill="#451a03" />
          <rect x="70" y="58" width="8" height="16" fill="#451a03" />
        </g>
      )}
      {props.kind === 'rock' && (
        <g>
          <path d="M12 66 Q16 26 48 24 Q82 26 84 66 Z" fill="#94a3b8" stroke="#334155" stroke-width="3" stroke-linejoin="round" />
          <path d="M28 40 Q46 32 62 42" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round" />
        </g>
      )}
      {props.kind === 'cart' && (
        <g>
          <rect x="14" y="16" width="68" height="14" rx="6" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5" />
          <rect x="18" y="34" width="60" height="28" rx="4" fill="#fde047" stroke="#a16207" stroke-width="2.5" />
          <circle cx="28" cy="68" r="8" fill="#334155" />
          <circle cx="68" cy="68" r="8" fill="#334155" />
        </g>
      )}
      {props.kind === 'barrel' && (
        <g>
          <ellipse cx="48" cy="46" rx="22" ry="26" fill="#b45309" stroke="#451a03" stroke-width="3" />
          <line x1="27" y1="36" x2="69" y2="36" stroke="#475569" stroke-width="4" />
          <line x1="27" y1="56" x2="69" y2="56" stroke="#475569" stroke-width="4" />
        </g>
      )}
      {props.kind === 'iceberg' && (
        <g>
          <polygon points="10,68 34,14 58,34 72,20 88,68" fill="#e0f2fe" stroke="#0284c7" stroke-width="3" stroke-linejoin="round" />
          <polygon points="34,14 48,68 10,68" fill="#bae6fd" opacity="0.7" />
        </g>
      )}
      {props.kind === 'snowbank' && (
        <g>
          <path d="M8 68 Q28 24 54 32 Q78 28 88 68 Z" fill="#ffffff" stroke="#7dd3fc" stroke-width="3" />
        </g>
      )}
      {props.kind === 'bamboo_clump' && (
        <g>
          <rect x="24" y="14" width="12" height="58" rx="4" fill="#22c55e" stroke="#14532d" stroke-width="2.5" />
          <rect x="42" y="10" width="12" height="62" rx="4" fill="#4ade80" stroke="#14532d" stroke-width="2.5" />
          <rect x="60" y="18" width="12" height="54" rx="4" fill="#16a34a" stroke="#14532d" stroke-width="2.5" />
        </g>
      )}
      {props.kind === 'shrub_flower' && (
        <g>
          <circle cx="30" cy="50" r="18" fill="#16a34a" stroke="#14532d" stroke-width="2.8" />
          <circle cx="66" cy="50" r="18" fill="#16a34a" stroke="#14532d" stroke-width="2.8" />
          <circle cx="48" cy="38" r="22" fill="#22c55e" stroke="#14532d" stroke-width="2.8" />
          <circle cx="34" cy="40" r="5" fill="#f472b6" />
          <circle cx="52" cy="28" r="5" fill="#facc15" />
          <circle cx="62" cy="46" r="5" fill="#fb7185" />
        </g>
      )}
      {props.kind === 'pine' && (
        <g>
          <rect x="42" y="54" width="12" height="20" fill="#78350f" stroke="#451a03" stroke-width="2" />
          <polygon points="48,10 20,44 76,44" fill="#15803d" stroke="#14532d" stroke-width="2.5" stroke-linejoin="round" />
          <polygon points="48,26 16,60 80,60" fill="#16a34a" stroke="#14532d" stroke-width="2.5" stroke-linejoin="round" />
          <polygon points="48,10 38,22 58,22" fill="#ffffff" />
        </g>
      )}
      {props.kind === 'palm' && (
        <g>
          <path d="M46 74 Q42 48 50 24" fill="none" stroke="#92400e" stroke-width="10" stroke-linecap="round" />
          <path d="M50 24 Q26 14 14 28 M50 24 Q28 28 20 42 M50 24 Q74 14 86 28 M50 24 Q72 28 80 42" fill="none" stroke="#16a34a" stroke-width="8" stroke-linecap="round" />
          <circle cx="46" cy="28" r="4" fill="#78350f" />
          <circle cx="54" cy="28" r="4" fill="#78350f" />
        </g>
      )}
      {props.kind === 'icecream_stand' && (
        <g>
          <rect x="20" y="34" width="56" height="36" rx="4" fill="#fbcfe8" stroke="#9d174d" stroke-width="2.5" />
          <path d="M14 34 L22 14 L74 14 L82 34 Z" fill="#ec4899" stroke="#831843" stroke-width="2.5" />
          <line x1="34" y1="14" x2="30" y2="34" stroke="#ffffff" stroke-width="6" />
          <line x1="56" y1="14" x2="54" y2="34" stroke="#ffffff" stroke-width="6" />
          <circle cx="48" cy="52" r="8" fill="#fef08a" stroke="#ca8a04" stroke-width="2" />
        </g>
      )}
      {props.kind === 'trashcan' && (
        <g>
          <rect x="30" y="24" width="36" height="46" rx="6" fill="#64748b" stroke="#1e293b" stroke-width="2.6" />
          <rect x="26" y="18" width="44" height="9" rx="4" fill="#94a3b8" stroke="#1e293b" stroke-width="2.4" />
          <line x1="40" y1="32" x2="40" y2="62" stroke="#334155" stroke-width="3" stroke-linecap="round" />
          <line x1="48" y1="32" x2="48" y2="62" stroke="#334155" stroke-width="3" stroke-linecap="round" />
          <line x1="56" y1="32" x2="56" y2="62" stroke="#334155" stroke-width="3" stroke-linecap="round" />
        </g>
      )}
      {props.kind === 'lamppost' && (
        <g>
          <rect x="44" y="22" width="8" height="52" rx="3" fill="#334155" stroke="#0f172a" stroke-width="2" />
          <circle cx="48" cy="18" r="11" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5" />
          <ellipse cx="48" cy="74" rx="14" ry="4" fill="#1e293b" />
        </g>
      )}
      {props.kind === 'fountain' && (
        <g>
          <ellipse cx="48" cy="58" rx="34" ry="14" fill="#38bdf8" stroke="#64748b" stroke-width="4" />
          <rect x="42" y="34" width="12" height="24" fill="#94a3b8" stroke="#475569" stroke-width="2" />
          <ellipse cx="48" cy="34" rx="18" ry="6" fill="#cbd5e1" stroke="#475569" stroke-width="2.5" />
          <path d="M48 32 Q36 14 28 36 M48 32 Q60 14 68 36" fill="none" stroke="#bae6fd" stroke-width="3" stroke-linecap="round" />
        </g>
      )}
      {props.kind === 'puddle' && (
        <g>
          <ellipse cx="48" cy="58" rx="34" ry="13" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5" opacity="0.82" />
          <ellipse cx="42" cy="55" rx="14" ry="5" fill="#bae6fd" opacity="0.7" />
        </g>
      )}
      {props.kind === 'snowman' && (
        <g>
          <circle cx="48" cy="58" r="16" fill="#ffffff" stroke="#7dd3fc" stroke-width="2.5" />
          <circle cx="48" cy="36" r="12" fill="#ffffff" stroke="#7dd3fc" stroke-width="2.5" />
          <rect x="38" y="20" width="20" height="7" rx="2" fill="#1e293b" />
          <polygon points="48,36 58,39 48,41" fill="#f97316" />
        </g>
      )}
      {props.kind === 'signpost' && (
        <g>
          <rect x="44" y="24" width="8" height="48" rx="3" fill="#78350f" stroke="#451a03" stroke-width="2" />
          <polygon points="20,24 68,24 78,32 68,40 20,40" fill="#fde047" stroke="#854d0e" stroke-width="2.4" stroke-linejoin="round" />
        </g>
      )}
    </svg>
  );
}

export function ZooSceneryArt(props: { scenery: ZooSceneryKind }): JSX.Element {
  const isArctic = () => props.scenery === 'arctic_glacier' || props.scenery === 'arctic_village';
  const isSafari = () => props.scenery === 'safari_savanna' || props.scenery === 'safari_waterhole';
  const isRainforest = () => props.scenery === 'rainforest_canopy' || props.scenery === 'rainforest_bamboo';

  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" class="decorate-room-bg" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${props.scenery}`} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stop-color={isArctic() ? '#7dd3fc' : isSafari() ? '#f97316' : isRainforest() ? '#059669' : '#38bdf8'}
          />
          <stop
            offset="100%"
            stop-color={isArctic() ? '#e0f2fe' : isSafari() ? '#fef08a' : isRainforest() ? '#a7f3d0' : '#bae6fd'}
          />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="400" height="190" fill={`url(#sky-${props.scenery})`} />

      {/* Sun & Fluffy Clouds */}
      <circle
        cx={props.scenery === 'city_plaza' ? 325 : 72}
        cy="56"
        r="28"
        fill={isArctic() ? '#ffffff' : '#fde047'}
        opacity="0.9"
      />
      <g fill="#ffffff" opacity="0.82">
        <ellipse cx="180" cy="48" rx="34" ry="14" />
        <ellipse cx="204" cy="44" rx="22" ry="12" />
        <ellipse cx="305" cy="72" rx="28" ry="11" />
      </g>

      {/* Distant Mountains / Peaks / Treeline */}
      {isArctic() ? (
        <g>
          <polygon points="0,185 75,86 160,185" fill="#bae6fd" />
          <polygon points="110,185 215,72 325,185" fill="#e0f2fe" />
          <polygon points="260,185 350,95 420,185" fill="#bae6fd" />
          <polygon points="215,72 190,104 240,104" fill="#ffffff" />
        </g>
      ) : isSafari() ? (
        <g>
          {/* Distant plateau & acacia silhouettes */}
          <path d="M0 178 L40 132 L130 132 L165 178 Z" fill="#b45309" opacity="0.55" />
          <path d="M235 178 L275 124 L375 124 L405 178 Z" fill="#92400e" opacity="0.5" />
          <rect x="330" y="138" width="8" height="38" fill="#78350f" />
          <ellipse cx="334" cy="136" rx="32" ry="9" fill="#4d7c0f" />
        </g>
      ) : (
        <g>
          <path d="M0 180 Q75 120 155 162 T310 148 T400 165 L400 195 L0 195 Z" fill="#15803d" opacity="0.65" />
          <path d="M0 188 Q110 138 220 172 T400 158 L400 198 L0 198 Z" fill="#166534" opacity="0.65" />
        </g>
      )}

      {/* Ground */}
      <rect
        y="174"
        width="400"
        height="326"
        fill={isArctic() ? '#f0f9ff' : isSafari() ? '#eab308' : isRainforest() ? '#166534' : '#4ade80'}
      />

      {/* Scenery-specific details */}
      {props.scenery === 'city_path' && (
        <g>
          <path d="M90 500 Q175 340 195 174 L245 174 Q255 340 330 500 Z" fill="#fef3c7" stroke="#d97706" stroke-width="4" />
          <line x1="0" y1="184" x2="400" y2="184" stroke="#78350f" stroke-width="5" />
          <circle cx="42" cy="158" r="26" fill="#16a34a" />
          <circle cx="358" cy="154" r="28" fill="#16a34a" />
        </g>
      )}
      {props.scenery === 'city_plaza' && (
        <g>
          <rect x="28" y="206" width="344" height="278" rx="30" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4" />
          <circle cx="200" cy="340" r="56" fill="#38bdf8" stroke="#64748b" stroke-width="6" />
          <circle cx="200" cy="340" r="24" fill="#bae6fd" />
        </g>
      )}
      {(props.scenery === 'city_pond' || props.scenery === 'safari_waterhole') && (
        <g>
          <ellipse cx="200" cy="365" rx="164" ry="74" fill="#0ea5e9" stroke="#bae6fd" stroke-width="5" opacity="0.78" />
          <ellipse cx="145" cy="360" rx="16" ry="8" fill="#22c55e" />
          <ellipse cx="258" cy="382" rx="18" ry="9" fill="#22c55e" />
        </g>
      )}
      {props.scenery === 'safari_savanna' && (
        <g>
          <path d="M80 500 Q165 340 185 174 L235 174 Q245 340 315 500 Z" fill="#fed7aa" opacity="0.7" />
          <ellipse cx="56" cy="240" rx="34" ry="18" fill="#b45309" opacity="0.55" />
          <ellipse cx="348" cy="275" rx="38" ry="20" fill="#92400e" opacity="0.45" />
        </g>
      )}
      {(props.scenery === 'arctic_glacier' || props.scenery === 'arctic_village') && (
        <g>
          <ellipse cx="200" cy="370" rx="160" ry="72" fill="#0284c7" opacity="0.52" />
          <polygon points="32,260 66,204 102,260" fill="#ffffff" stroke="#7dd3fc" stroke-width="3" />
          <polygon points="300,270 342,198 380,270" fill="#ffffff" stroke="#7dd3fc" stroke-width="3" />
          <circle cx="80" cy="110" r="3" fill="#ffffff" />
          <circle cx="150" cy="90" r="2.5" fill="#ffffff" />
          <circle cx="290" cy="115" r="3.5" fill="#ffffff" />
        </g>
      )}
      {isRainforest() && (
        <g>
          {/* Waterfall & Hanging Vines */}
          <rect x="172" y="135" width="56" height="84" rx="14" fill="#38bdf8" opacity="0.65" />
          <ellipse cx="200" cy="222" rx="68" ry="18" fill="#7dd3fc" opacity="0.55" />
          <path d="M24 0 Q38 80 18 145" fill="none" stroke="#22c55e" stroke-width="5" stroke-linecap="round" />
          <path d="M372 0 Q356 75 376 140" fill="none" stroke="#22c55e" stroke-width="5" stroke-linecap="round" />
          {props.scenery === 'rainforest_bamboo' && (
            <g stroke="#4ade80" stroke-width="7" opacity="0.45">
              <line x1="36" y1="160" x2="36" y2="500" />
              <line x1="56" y1="160" x2="56" y2="500" />
              <line x1="354" y1="160" x2="354" y2="500" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

export function ZooTileArt(): JSX.Element {
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" style={{ display: 'block' }}>
      <rect width="120" height="120" rx="24" fill="#16a34a" />
      <rect y="74" width="120" height="46" rx="14" fill="#15803d" />
      {/* Zoo Gate Arch */}
      <path d="M20 96 L20 44 Q60 12 100 44 L100 96" fill="none" stroke="#78350f" stroke-width="10" stroke-linecap="round" />
      <text x="60" y="32" text-anchor="middle" font-size="14" font-weight="900" fill="#fef08a">ZOO</text>
      <g transform="translate(26, 44)">
        <ZooAnimalArt species="monkey" size={68} />
      </g>
    </svg>
  );
}
