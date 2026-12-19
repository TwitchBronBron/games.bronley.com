import { For, type JSX } from 'solid-js';
import type { ZooAnimalId, ZooPenSide, ZooPropKind, ZooSceneryKind } from '../zooLevels';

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
          <path d="M18 46 Q6 42 8 28" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round" />
          <ellipse cx="8" cy="26" rx="5" ry="4" fill="#92400e" stroke="#451a03" stroke-width="1.8" />
          {/* 4 Sturdy big-cat legs & paws */}
          <rect x="19" y="54" width="9" height="19" rx="4" fill="#d97706" stroke="#78350f" stroke-width="2" />
          <rect x="29" y="56" width="9" height="18" rx="4" fill="#f59e0b" stroke="#78350f" stroke-width="2" />
          <rect x="43" y="54" width="9" height="19" rx="4" fill="#d97706" stroke="#78350f" stroke-width="2" />
          <rect x="52" y="56" width="9" height="18" rx="4" fill="#f59e0b" stroke="#78350f" stroke-width="2" />
          {/* Horizontal golden lion body */}
          <ellipse cx="38" cy="48" rx="22" ry="14" fill="#f59e0b" stroke="#78350f" stroke-width="2.4" />
          {/* Sculpted fluffy lion mane */}
          <g fill="#b45309" stroke="#78350f" stroke-width="1.8">
            <circle cx="56" cy="14" r="6.5" />
            <circle cx="67" cy="20" r="6.5" />
            <circle cx="70" cy="31" r="6.5" />
            <circle cx="65" cy="41" r="6.5" />
            <circle cx="55" cy="43" r="6.5" />
            <circle cx="45" cy="40" r="6.5" />
            <circle cx="42" cy="29" r="6.5" />
            <circle cx="46" cy="19" r="6.5" />
          </g>
          <circle cx="56" cy="28" r="14" fill="#b45309" />
          {/* Round lion ears */}
          <circle cx="46" cy="16" r="4.5" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" />
          <circle cx="66" cy="16" r="4.5" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" />
          {/* Lion face, cream muzzle & whiskers */}
          <circle cx="56" cy="29" r="12" fill="#fbbf24" stroke="#78350f" stroke-width="2.2" />
          <ellipse cx="53" cy="33" rx="4.5" ry="3.5" fill="#fef3c7" />
          <ellipse cx="59" cy="33" rx="4.5" ry="3.5" fill="#fef3c7" />
          <circle cx="51" cy="25.5" r="2.3" fill="#0f172a" />
          <circle cx="61" cy="25.5" r="2.3" fill="#0f172a" />
          <circle cx="51.7" cy="24.8" r="0.8" fill="#ffffff" />
          <circle cx="61.7" cy="24.8" r="0.8" fill="#ffffff" />
          <polygon points="53,30 59,30 56,33.5" fill="#78350f" />
          <path d="M43 32 L49 32.5 M43 35 L49 34.5 M69 32 L63 32.5 M69 35 L63 34.5" stroke="#78350f" stroke-width="1.4" stroke-linecap="round" />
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
          {/* Side flippers */}
          <path d="M23 36 Q10 48 16 62 L26 52 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M57 36 Q70 48 64 62 L54 52 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round" />
          <ellipse cx="40" cy="48" rx="18" ry="23" fill="#1e293b" stroke="#0f172a" stroke-width="2.4" />
          <ellipse cx="40" cy="51" rx="11.5" ry="17" fill="#ffffff" />
          <circle cx="40" cy="24" r="13.5" fill="#1e293b" stroke="#0f172a" stroke-width="2.4" />
          <circle cx="35" cy="22" r="3" fill="#ffffff" />
          <circle cx="45" cy="22" r="3" fill="#ffffff" />
          <circle cx="35" cy="22" r="1.5" fill="#0f172a" />
          <circle cx="45" cy="22" r="1.5" fill="#0f172a" />
          <polygon points="35,27 45,27 40,34" fill="#f97316" />
          <ellipse cx="32" cy="72" rx="7" ry="4" fill="#f97316" stroke="#c2410c" stroke-width="1.5" />
          <ellipse cx="48" cy="72" rx="7" ry="4" fill="#f97316" stroke="#c2410c" stroke-width="1.5" />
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
          {/* Short fluffy bear tail */}
          <circle cx="15" cy="45" r="5" fill="#f8fafc" stroke="#64748b" stroke-width="2.2" />
          {/* 4 thick bear legs & paws */}
          <rect x="19" y="54" width="10" height="19" rx="4.5" fill="#e2e8f0" stroke="#64748b" stroke-width="2.2" />
          <rect x="30" y="55" width="10" height="19" rx="4.5" fill="#f8fafc" stroke="#64748b" stroke-width="2.2" />
          <rect x="44" y="54" width="10" height="19" rx="4.5" fill="#e2e8f0" stroke="#64748b" stroke-width="2.2" />
          <rect x="52" y="55" width="10" height="19" rx="4.5" fill="#f8fafc" stroke="#64748b" stroke-width="2.2" />
          {/* Broad bear body & shoulder */}
          <ellipse cx="38" cy="47" rx="23" ry="16" fill="#ffffff" stroke="#64748b" stroke-width="2.4" />
          <path d="M22 54 Q38 61 54 54" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round" />
          {/* Small rounded bear ears */}
          <circle cx="48" cy="18" r="5" fill="#ffffff" stroke="#64748b" stroke-width="2.2" />
          <circle cx="48" cy="18" r="2.3" fill="#cbd5e1" />
          <circle cx="60" cy="18" r="5" fill="#ffffff" stroke="#64748b" stroke-width="2.2" />
          <circle cx="60" cy="18" r="2.3" fill="#cbd5e1" />
          {/* Bear head & forward bear snout */}
          <ellipse cx="55" cy="29" rx="13" ry="11.5" fill="#ffffff" stroke="#64748b" stroke-width="2.4" />
          <ellipse cx="66" cy="32" rx="9" ry="6.2" fill="#f8fafc" stroke="#64748b" stroke-width="2.2" />
          {/* Bear nose, mouth, and eye */}
          <ellipse cx="72" cy="30" rx="3.4" ry="2.5" fill="#0f172a" />
          <path d="M67 35 Q70 37 73 35" fill="none" stroke="#475569" stroke-width="1.6" stroke-linecap="round" />
          <circle cx="57" cy="25" r="2.5" fill="#0f172a" />
          <circle cx="57.7" cy="24.3" r="0.8" fill="#ffffff" />
        </g>
      )}
      {props.species === 'seal' && (
        <g>
          {/* Tail fluke */}
          <path d="M16 56 L6 48 L9 60 L5 68 L18 64 Z" fill="#64748b" stroke="#334155" stroke-width="2" stroke-linejoin="round" />
          {/* Sleek curved lounging seal body */}
          <path d="M16 58 Q28 40 48 34 Q62 32 62 46 Q62 64 42 66 Q24 68 16 58 Z" fill="#94a3b8" stroke="#334155" stroke-width="2.4" stroke-linejoin="round" />
          {/* Soft pale belly */}
          <path d="M22 60 Q40 65 56 58 Q56 52 40 53 Q26 54 22 60 Z" fill="#cbd5e1" opacity="0.7" />
          {/* Front flippers */}
          <path d="M40 56 Q34 68 46 72 Q52 68 49 58 Z" fill="#64748b" stroke="#334155" stroke-width="2" stroke-linejoin="round" />
          <path d="M53 56 Q56 68 65 69 Q67 63 60 56 Z" fill="#64748b" stroke="#334155" stroke-width="2" stroke-linejoin="round" />
          {/* Raised seal head, muzzle & whiskers */}
          <circle cx="56" cy="30" r="11.5" fill="#94a3b8" stroke="#334155" stroke-width="2.3" />
          <ellipse cx="64" cy="33" rx="6.5" ry="4.5" fill="#cbd5e1" stroke="#334155" stroke-width="1.8" />
          <circle cx="67" cy="31" r="2.2" fill="#0f172a" />
          <circle cx="57" cy="26.5" r="2.5" fill="#0f172a" />
          <circle cx="57.7" cy="25.8" r="0.8" fill="#ffffff" />
          <path d="M62 35 L74 34 M62 37 L74 38" stroke="#334155" stroke-width="1.4" stroke-linecap="round" />
        </g>
      )}
      {props.species === 'panda' && (
        <g>
          {/* Short black panda tail */}
          <circle cx="15" cy="48" r="4.5" fill="#0f172a" />
          {/* 4 thick black panda legs & paws */}
          <rect x="20" y="54" width="10" height="19" rx="4.5" fill="#0f172a" />
          <rect x="30" y="55" width="10" height="19" rx="4.5" fill="#1e293b" />
          <rect x="44" y="54" width="10" height="19" rx="4.5" fill="#0f172a" />
          <rect x="52" y="55" width="10" height="19" rx="4.5" fill="#1e293b" />
          {/* White rounded bear body & black shoulder saddle */}
          <ellipse cx="38" cy="48" rx="22" ry="15" fill="#ffffff" stroke="#0f172a" stroke-width="2.4" />
          <path d="M40 33 Q51 35 55 52 L42 54 Q39 42 40 33 Z" fill="#0f172a" />
          {/* Small round black bear ears */}
          <circle cx="48" cy="18" r="5" fill="#0f172a" />
          <circle cx="60" cy="18" r="5" fill="#0f172a" />
          {/* Panda head, eye patches & bear snout */}
          <ellipse cx="55" cy="29" rx="13" ry="11.5" fill="#ffffff" stroke="#0f172a" stroke-width="2.4" />
          <ellipse cx="52" cy="27" rx="3.8" ry="4.6" fill="#0f172a" transform="rotate(-12 52 27)" />
          <ellipse cx="62" cy="27" rx="3.8" ry="4.6" fill="#0f172a" transform="rotate(12 62 27)" />
          <circle cx="52" cy="26" r="1.4" fill="#ffffff" />
          <circle cx="62" cy="26" r="1.4" fill="#ffffff" />
          <ellipse cx="64" cy="33" rx="6.5" ry="4.8" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8" />
          <ellipse cx="67.5" cy="31.5" rx="2.8" ry="2" fill="#0f172a" />
        </g>
      )}
      {props.species === 'tiger' && (
        <g>
          {/* Long striped curved tail */}
          <path d="M18 46 Q6 42 9 26" fill="none" stroke="#f97316" stroke-width="5" stroke-linecap="round" />
          <path d="M8 38 L12 37 M8 31 L12 30" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" />
          {/* 4 Sturdy tiger legs & paws */}
          <rect x="20" y="54" width="9" height="19" rx="4" fill="#ea580c" stroke="#7c2d12" stroke-width="2" />
          <rect x="30" y="56" width="9" height="18" rx="4" fill="#f97316" stroke="#7c2d12" stroke-width="2" />
          <rect x="44" y="54" width="9" height="19" rx="4" fill="#ea580c" stroke="#7c2d12" stroke-width="2" />
          <rect x="52" y="56" width="9" height="18" rx="4" fill="#f97316" stroke="#7c2d12" stroke-width="2" />
          {/* Horizontal big-cat barrel body & stripes */}
          <ellipse cx="38" cy="48" rx="22" ry="13.5" fill="#f97316" stroke="#7c2d12" stroke-width="2.4" />
          <path d="M26 37 L28 50 M34 35 L36 51 M42 36 L43 50 M49 38 L49 50" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          {/* Round tiger ears */}
          <circle cx="48" cy="18" r="5" fill="#f97316" stroke="#7c2d12" stroke-width="2" />
          <circle cx="62" cy="18" r="5" fill="#f97316" stroke="#7c2d12" stroke-width="2" />
          <circle cx="48" cy="18" r="2.2" fill="#ffedd5" />
          <circle cx="62" cy="18" r="2.2" fill="#ffedd5" />
          {/* Tiger head, forehead stripes & white muzzle */}
          <ellipse cx="56" cy="29" rx="13" ry="11.5" fill="#f97316" stroke="#7c2d12" stroke-width="2.4" />
          <path d="M56 18 L56 23 M51 20 L52.5 23.5 M61 20 L59.5 23.5" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round" />
          <ellipse cx="57" cy="34" rx="7" ry="4.8" fill="#ffedd5" />
          <circle cx="51" cy="27" r="2.3" fill="#0f172a" />
          <circle cx="61" cy="27" r="2.3" fill="#0f172a" />
          <circle cx="51.7" cy="26.3" r="0.8" fill="#ffffff" />
          <circle cx="61.7" cy="26.3" r="0.8" fill="#ffffff" />
          <polygon points="54,32 60,32 57,35.2" fill="#0f172a" />
          <path d="M44 33 L50 33.5 M64 33.5 L70 33" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round" />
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
  side?: ZooPenSide;
  compact?: boolean;
}): JSX.Element {
  const side = (): ZooPenSide => props.side ?? 'back';
  const isIce = () => props.species === 'penguin' || props.species === 'polarbear' || props.species === 'seal';
  const isBird = () => props.species === 'parrot';
  const isMonkey = () => props.species === 'monkey';
  const isCaged = () => isBird() || isMonkey();
  const isPool = () => props.species === 'hippo' || props.species === 'flamingo' || props.species === 'elephant';
  const isBamboo = () => props.species === 'panda';

  const w = () => (props.compact ? 176 : 210);
  const h = () => (props.compact ? 114 : 136);

  // Ground perspective trapezoid vertices: [backLeft, backRight, frontRight, frontLeft]
  const pts = () => {
    if (side() === 'left') {
      return { bl: [0, 44], br: [152, 32], fr: [194, 110], fl: [0, 120] } as const;
    }
    if (side() === 'right') {
      return { bl: [58, 32], br: [210, 44], fr: [210, 120], fl: [16, 110] } as const;
    }
    return { bl: [22, 32], br: [188, 32], fr: [204, 108], fl: [6, 108] } as const;
  };

  const groundPoints = () => {
    const p = pts();
    return `${p.bl[0]},${p.bl[1]} ${p.br[0]},${p.br[1]} ${p.fr[0]},${p.fr[1]} ${p.fl[0]},${p.fl[1]}`;
  };

  const groundFill = () =>
    isIce() ? '#e0f2fe' : isBamboo() ? '#bbf7d0' : isCaged() ? '#a7f3d0' : isPool() ? '#fde68a' : '#fef3c7';
  const fenceStroke = () =>
    isIce() ? '#0284c7' : isCaged() ? '#334155' : isBamboo() ? '#15803d' : '#78350f';
  const railStroke = () =>
    isIce() ? '#38bdf8' : isCaged() ? '#475569' : isBamboo() ? '#16a34a' : '#92400e';

  const center = () => {
    const p = pts();
    return {
      cx: (p.bl[0] + p.br[0] + p.fr[0] + p.fl[0]) / 4,
      cy: (p.bl[1] + p.br[1] + p.fr[1] + p.fl[1]) / 4,
    };
  };

  const insideAnimals = () => (
    <For each={Array.from({ length: props.returnedCount }, (_, i) => i)}>
      {(idx) => {
        const count = () => Math.max(1, props.returnedCount);
        const spacing = () => (count() <= 2 ? 32 : 24);
        // Shift animals slightly away from the outer sign corner so they are never hidden behind it
        const xBias = () => (side() === 'left' ? 14 : side() === 'right' ? -14 : 12);
        const startX = () => center().cx + xBias() - ((count() - 1) * spacing()) / 2;
        const ax = () => startX() + idx * spacing() - 18;
        const ay = () => (isBird() ? 28 : isMonkey() ? 32 : 34) + (idx % 2) * 4;
        return (
          <g transform={`translate(${ax()}, ${ay()}) scale(0.46)`}>
            <ZooAnimalArt species={props.species} size={80} />
          </g>
        );
      }}
    </For>
  );

  // Helper for linear interpolation along fence edges
  const lerp = (a: readonly [number, number], b: readonly [number, number], t: number): [number, number] => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];

  const signPos = () => {
    if (side() === 'left') return { x: 6, y: 84 };
    if (side() === 'right') return { x: 134, y: 84 };
    return { x: 6, y: 82 };
  };

  const backH = () => (isCaged() ? 42 : 15);
  const frontH = () => (isCaged() ? 46 : 18);

  const roofPts = () => {
    const p = pts();
    const bh = backH();
    const fh = frontH();
    return {
      bl: [p.bl[0], p.bl[1] - bh] as const,
      br: [p.br[0], p.br[1] - bh] as const,
      fr: [p.fr[0], p.fr[1] - fh] as const,
      fl: [p.fl[0], p.fl[1] - fh] as const,
    };
  };

  return (
    <div class="zoo-pen-box">
      <svg viewBox="0 0 210 136" width={w()} height={h()} style={{ display: 'block', overflow: 'visible' }}>
        {/* Ground shadow under enclosure */}
        <polygon points={groundPoints()} fill="#0f172a" opacity="0.16" transform="translate(0, 5)" />

        {/* Enclosure floor */}
        <polygon
          points={groundPoints()}
          fill={groundFill()}
          stroke={fenceStroke()}
          stroke-width="3"
          stroke-linejoin="round"
        />

        {/* Interior habitat details */}
        {(isPool() || isIce()) && (
          <ellipse
            cx={center().cx}
            cy={center().cy + 6}
            rx="46"
            ry="18"
            fill={isIce() ? '#38bdf8' : '#0ea5e9'}
            opacity="0.78"
          />
        )}
        {isIce() && (
          <polygon
            points={`${center().cx - 42},${center().cy - 4} ${center().cx - 24},${center().cy - 26} ${center().cx - 6},${center().cy - 4}`}
            fill="#ffffff"
            stroke="#7dd3fc"
            stroke-width="2"
          />
        )}
        {isBamboo() && (
          <g stroke="#22c55e" stroke-width="5.5" stroke-linecap="round" opacity="0.85">
            <line x1={center().cx - 38} y1="22" x2={center().cx - 38} y2={center().cy + 4} />
            <line x1={center().cx + 38} y1="22" x2={center().cx + 38} y2={center().cy + 4} />
          </g>
        )}
        {isCaged() && (
          <g>
            {/* Back cage wall with bars */}
            <polygon
              points={`${pts().bl[0]},${pts().bl[1]} ${roofPts().bl[0]},${roofPts().bl[1]} ${roofPts().br[0]},${roofPts().br[1]} ${pts().br[0]},${pts().br[1]}`}
              fill={isBird() ? '#bae6fd' : '#bbf7d0'}
              opacity="0.45"
              stroke={fenceStroke()}
              stroke-width="2.5"
            />
            {[0.16, 0.33, 0.5, 0.67, 0.84].map((t) => {
              const [bx, by] = lerp(pts().bl, pts().br, t);
              const [tx, ty] = lerp(roofPts().bl, roofPts().br, t);
              return <line x1={bx} y1={by} x2={tx} y2={ty} stroke={railStroke()} stroke-width="2" opacity="0.5" />;
            })}
            {/* Climbing branch / perch inside */}
            <path
              d={`M${center().cx - 46} ${center().cy - 4} Q${center().cx} ${center().cy - 20} ${center().cx + 46} ${center().cy - 6}`}
              fill="none"
              stroke="#78350f"
              stroke-width="5.5"
              stroke-linecap="round"
            />
            {isMonkey() && (
              <path
                d={`M${center().cx - 18} ${roofPts().bl[1] + 4} Q${center().cx - 12} ${center().cy - 18} ${center().cx - 24} ${center().cy - 6}`}
                fill="none"
                stroke="#16a34a"
                stroke-width="3.5"
                stroke-linecap="round"
              />
            )}
          </g>
        )}

        {/* Back fence rails */}
        {!isCaged() && (
          <g stroke={railStroke()} stroke-width="3.5" stroke-linecap="round">
            <line x1={pts().bl[0]} y1={pts().bl[1] - 11} x2={pts().br[0]} y2={pts().br[1] - 11} />
            <line x1={pts().bl[0]} y1={pts().bl[1] - 5} x2={pts().br[0]} y2={pts().br[1] - 5} />
            {[0.15, 0.4, 0.65, 0.9].map((t) => {
              const [px, py] = lerp(pts().bl, pts().br, t);
              return <line x1={px} y1={py - 15} x2={px} y2={py} stroke={fenceStroke()} stroke-width="4" />;
            })}
          </g>
        )}

        {/* Returned animals standing inside the enclosure */}
        {insideAnimals()}

        {/* Front, Side & Enclosed Roof Cage Bars (drawn in front of animals) */}
        {isCaged() ? (
          <g>
            {/* Side wall bars */}
            {side() !== 'right' && (
              <g>
                <polygon
                  points={`${pts().br[0]},${pts().br[1]} ${roofPts().br[0]},${roofPts().br[1]} ${roofPts().fr[0]},${roofPts().fr[1]} ${pts().fr[0]},${pts().fr[1]}`}
                  fill="none"
                  stroke={fenceStroke()}
                  stroke-width="3"
                />
                {[0.25, 0.5, 0.75].map((t) => {
                  const [bx, by] = lerp(pts().br, pts().fr, t);
                  const [tx, ty] = lerp(roofPts().br, roofPts().fr, t);
                  return <line x1={bx} y1={by} x2={tx} y2={ty} stroke={railStroke()} stroke-width="2.5" opacity="0.85" />;
                })}
                <line
                  x1={pts().br[0]}
                  y1={pts().br[1] - backH() * 0.5}
                  x2={pts().fr[0]}
                  y2={pts().fr[1] - frontH() * 0.5}
                  stroke={railStroke()}
                  stroke-width="2"
                  opacity="0.7"
                />
              </g>
            )}
            {side() !== 'left' && (
              <g>
                <polygon
                  points={`${pts().bl[0]},${pts().bl[1]} ${roofPts().bl[0]},${roofPts().bl[1]} ${roofPts().fl[0]},${roofPts().fl[1]} ${pts().fl[0]},${pts().fl[1]}`}
                  fill="none"
                  stroke={fenceStroke()}
                  stroke-width="3"
                />
                {[0.25, 0.5, 0.75].map((t) => {
                  const [bx, by] = lerp(pts().bl, pts().fl, t);
                  const [tx, ty] = lerp(roofPts().bl, roofPts().fl, t);
                  return <line x1={bx} y1={by} x2={tx} y2={ty} stroke={railStroke()} stroke-width="2.5" opacity="0.85" />;
                })}
                <line
                  x1={pts().bl[0]}
                  y1={pts().bl[1] - backH() * 0.5}
                  x2={pts().fl[0]}
                  y2={pts().fl[1] - frontH() * 0.5}
                  stroke={railStroke()}
                  stroke-width="2"
                  opacity="0.7"
                />
              </g>
            )}

            {/* Enclosed Cage Roof / Ceiling (mesh bars or arched aviary dome so animals can't escape!) */}
            {isBird() ? (
              <g>
                <path
                  d={`M${roofPts().fl[0]} ${roofPts().fl[1]} Q${(roofPts().fl[0] + roofPts().fr[0]) / 2} ${roofPts().fl[1] - 24} ${roofPts().fr[0]} ${roofPts().fr[1]} L${roofPts().br[0]} ${roofPts().br[1]} Q${(roofPts().bl[0] + roofPts().br[0]) / 2} ${roofPts().bl[1] - 20} ${roofPts().bl[0]} ${roofPts().bl[1]} Z`}
                  fill="#e0f2fe"
                  opacity="0.28"
                  stroke={fenceStroke()}
                  stroke-width="3"
                  stroke-linejoin="round"
                />
                {[0.2, 0.4, 0.6, 0.8].map((t) => {
                  const [fx, fy] = lerp(roofPts().fl, roofPts().fr, t);
                  const [bx, by] = lerp(roofPts().bl, roofPts().br, t);
                  const archLift = Math.sin(t * Math.PI) * 16;
                  return (
                    <line
                      x1={fx}
                      y1={fy - archLift}
                      x2={bx}
                      y2={by - archLift * 0.8}
                      stroke={railStroke()}
                      stroke-width="2.2"
                      opacity="0.8"
                    />
                  );
                })}
              </g>
            ) : (
              <g>
                <polygon
                  points={`${roofPts().bl[0]},${roofPts().bl[1]} ${roofPts().br[0]},${roofPts().br[1]} ${roofPts().fr[0]},${roofPts().fr[1]} ${roofPts().fl[0]},${roofPts().fl[1]}`}
                  fill="#cbd5e1"
                  opacity="0.22"
                  stroke={fenceStroke()}
                  stroke-width="3.5"
                  stroke-linejoin="round"
                />
                {[0.18, 0.36, 0.54, 0.72, 0.88].map((t) => {
                  const [bx, by] = lerp(roofPts().bl, roofPts().br, t);
                  const [fx, fy] = lerp(roofPts().fl, roofPts().fr, t);
                  return <line x1={bx} y1={by} x2={fx} y2={fy} stroke={railStroke()} stroke-width="2.2" opacity="0.8" />;
                })}
                {[0.33, 0.66].map((t) => {
                  const [lx, ly] = lerp(roofPts().bl, roofPts().fl, t);
                  const [rx, ry] = lerp(roofPts().br, roofPts().fr, t);
                  return <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={railStroke()} stroke-width="2.2" opacity="0.8" />;
                })}
              </g>
            )}

            {/* Front cage bars + top/bottom beams */}
            {[0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92].map((t) => {
              const [fx, fy] = lerp(pts().fl, pts().fr, t);
              const [tx, ty] = lerp(roofPts().fl, roofPts().fr, t);
              return <line x1={fx} y1={fy} x2={tx} y2={ty} stroke={railStroke()} stroke-width="2.6" opacity="0.85" />;
            })}
            <line
              x1={pts().fl[0]}
              y1={pts().fl[1] - frontH() * 0.5}
              x2={pts().fr[0]}
              y2={pts().fr[1] - frontH() * 0.5}
              stroke={railStroke()}
              stroke-width="2"
              opacity="0.7"
            />
            <line x1={roofPts().fl[0]} y1={roofPts().fl[1]} x2={roofPts().fr[0]} y2={roofPts().fr[1]} stroke={fenceStroke()} stroke-width="4" stroke-linecap="round" />
            <line x1={pts().fl[0]} y1={pts().fl[1]} x2={pts().fr[0]} y2={pts().fr[1]} stroke={fenceStroke()} stroke-width="4" stroke-linecap="round" />
          </g>
        ) : (
          <g>
            {/* Side fence rails */}
            {side() !== 'right' && (
              <g>
                <line x1={pts().br[0]} y1={pts().br[1] - 11} x2={pts().fr[0]} y2={pts().fr[1] - 13} stroke={railStroke()} stroke-width="3.5" />
                <line x1={pts().br[0]} y1={pts().br[1] - 5} x2={pts().fr[0]} y2={pts().fr[1] - 6} stroke={railStroke()} stroke-width="3.5" />
              </g>
            )}
            {side() !== 'left' && (
              <g>
                <line x1={pts().bl[0]} y1={pts().bl[1] - 11} x2={pts().fl[0]} y2={pts().fl[1] - 13} stroke={railStroke()} stroke-width="3.5" />
                <line x1={pts().bl[0]} y1={pts().bl[1] - 5} x2={pts().fl[0]} y2={pts().fl[1] - 6} stroke={railStroke()} stroke-width="3.5" />
              </g>
            )}
            {/* Front fence rails & posts */}
            <line x1={pts().fl[0]} y1={pts().fl[1] - 13} x2={pts().fr[0]} y2={pts().fr[1] - 13} stroke={railStroke()} stroke-width="4" stroke-linecap="round" />
            <line x1={pts().fl[0]} y1={pts().fl[1] - 6} x2={pts().fr[0]} y2={pts().fr[1] - 6} stroke={railStroke()} stroke-width="4" stroke-linecap="round" />
            {[0.1, 0.3, 0.5, 0.7, 0.9].map((t) => {
              const [fx, fy] = lerp(pts().fl, pts().fr, t);
              return <line x1={fx} y1={fy - 18} x2={fx} y2={fy + 2} stroke={fenceStroke()} stroke-width="4.5" stroke-linecap="round" />;
            })}
          </g>
        )}

        {/* Picture-first wooden zoo signpost (big clear animal icon for pre-readers) */}
        <g transform={`translate(${signPos().x}, ${signPos().y})`}>
          <ellipse cx="35" cy="70" rx="22" ry="4.5" fill="#0f172a" opacity="0.26" />
          <rect x="18" y="53" width="6.5" height="17" rx="2" fill="#78350f" stroke="#451a03" stroke-width="1.5" />
          <rect x="45.5" y="53" width="6.5" height="17" rx="2" fill="#78350f" stroke="#451a03" stroke-width="1.5" />
          <rect x="0" y="0" width="70" height="58" rx="12" fill="#fef3c7" stroke="#78350f" stroke-width="3.2" />
          <g transform="translate(8, 2) scale(0.68)">
            <ZooAnimalArt species={props.species} size={80} />
          </g>
          {props.returnedCount > 0 && (
            <g transform="translate(59, 7)">
              <circle cx="0" cy="0" r="10" fill="#16a34a" stroke="#ffffff" stroke-width="2.2" />
              <text
                x="0"
                y="3.8"
                text-anchor="middle"
                font-size="11"
                font-weight="900"
                fill="#ffffff"
                font-family="system-ui, -apple-system, sans-serif"
              >
                {props.returnedCount}
              </text>
            </g>
          )}
        </g>
      </svg>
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
    <svg viewBox="0 0 400 500" preserveAspectRatio="none" class="decorate-room-bg" aria-hidden="true">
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
      <rect width="400" height="140" fill={`url(#sky-${props.scenery})`} />

      {/* Sun & Fluffy Clouds */}
      <circle
        cx={props.scenery === 'city_plaza' ? 335 : 68}
        cy="42"
        r="22"
        fill={isArctic() ? '#ffffff' : '#fde047'}
        opacity="0.9"
      />
      <g fill="#ffffff" opacity="0.82">
        <ellipse cx="176" cy="36" rx="30" ry="12" />
        <ellipse cx="198" cy="33" rx="20" ry="10" />
        <ellipse cx="305" cy="54" rx="25" ry="10" />
      </g>

      {/* Distant Mountains / Peaks / Treeline */}
      {isArctic() ? (
        <g>
          <polygon points="0,136 75,62 160,136" fill="#bae6fd" />
          <polygon points="110,136 215,52 325,136" fill="#e0f2fe" />
          <polygon points="260,136 350,68 420,136" fill="#bae6fd" />
          <polygon points="215,52 194,78 236,78" fill="#ffffff" />
        </g>
      ) : isSafari() ? (
        <g>
          {/* Distant plateau & acacia silhouettes */}
          <path d="M0 132 L40 94 L130 94 L165 132 Z" fill="#b45309" opacity="0.55" />
          <path d="M235 132 L275 88 L375 88 L405 132 Z" fill="#92400e" opacity="0.5" />
          <rect x="330" y="98" width="8" height="34" fill="#78350f" />
          <ellipse cx="334" cy="96" rx="32" ry="8" fill="#4d7c0f" />
        </g>
      ) : (
        <g>
          <path d="M0 132 Q75 86 155 118 T310 108 T400 120 L400 144 L0 144 Z" fill="#15803d" opacity="0.65" />
          <path d="M0 138 Q110 98 220 124 T400 114 L400 148 L0 148 Z" fill="#166534" opacity="0.65" />
        </g>
      )}

      {/* Ground */}
      <rect
        y="128"
        width="400"
        height="372"
        fill={isArctic() ? '#f0f9ff' : isSafari() ? '#eab308' : isRainforest() ? '#166534' : '#4ade80'}
      />

      {/* Scenery-specific details (dense, layered park environments) */}
      {props.scenery === 'city_path' && (
        <g>
          {/* Lush hedge border & distant park trees */}
          <g fill="#15803d" opacity="0.88">
            <circle cx="22" cy="126" r="24" />
            <circle cx="62" cy="128" r="20" />
            <circle cx="106" cy="126" r="22" />
            <circle cx="294" cy="126" r="22" />
            <circle cx="338" cy="128" r="20" />
            <circle cx="378" cy="126" r="24" />
          </g>
          <path d="M88 500 Q175 310 185 128 L225 128 Q245 310 328 500 Z" fill="#fef3c7" stroke="#d97706" stroke-width="4" />
          <ellipse cx="182" cy="240" rx="18" ry="8" fill="#fde68a" />
          <ellipse cx="228" cy="310" rx="22" ry="9" fill="#fde68a" />
          <ellipse cx="165" cy="405" rx="26" ry="11" fill="#fde68a" />
          <ellipse cx="242" cy="450" rx="24" ry="10" fill="#fde68a" />
          {/* Grass tufts */}
          <g stroke="#15803d" stroke-width="3" stroke-linecap="round" opacity="0.55">
            <path d="M44 260 L40 250 M44 260 L48 250" />
            <path d="M350 245 L346 235 M350 245 L354 235" />
            <path d="M62 390 L58 380 M62 390 L66 380" />
            <path d="M340 410 L336 400 M340 410 L344 400" />
          </g>
        </g>
      )}
      {props.scenery === 'city_plaza' && (
        <g>
          <g fill="#15803d" opacity="0.85">
            <circle cx="28" cy="126" r="22" />
            <circle cx="76" cy="128" r="18" />
            <circle cx="324" cy="128" r="18" />
            <circle cx="372" cy="126" r="22" />
          </g>
          {/* Warm cobblestone walkway & central circular plaza */}
          <path d="M120 500 Q180 320 185 128 L220 128 Q230 320 295 500 Z" fill="#fef3c7" opacity="0.85" />
          <ellipse cx="200" cy="340" rx="122" ry="66" fill="#fef3c7" stroke="#d97706" stroke-width="3" opacity="0.72" />
          <ellipse cx="200" cy="340" rx="48" ry="27" fill="#38bdf8" stroke="#64748b" stroke-width="4" opacity="0.8" />
          <circle cx="110" cy="280" r="10" fill="#22c55e" opacity="0.7" />
          <circle cx="290" cy="280" r="10" fill="#22c55e" opacity="0.7" />
          <circle cx="95" cy="400" r="12" fill="#16a34a" opacity="0.65" />
          <circle cx="305" cy="400" r="12" fill="#16a34a" opacity="0.65" />
        </g>
      )}
      {(props.scenery === 'city_pond' || props.scenery === 'safari_waterhole') && (
        <g>
          <ellipse
            cx="200"
            cy="355"
            rx="148"
            ry="66"
            fill={props.scenery === 'safari_waterhole' ? '#ca8a04' : '#16a34a'}
            opacity="0.45"
          />
          <ellipse cx="200" cy="355" rx="138" ry="60" fill="#0ea5e9" stroke="#bae6fd" stroke-width="4" opacity="0.76" />
          <ellipse cx="152" cy="348" rx="14" ry="7" fill="#22c55e" />
          <ellipse cx="252" cy="368" rx="16" ry="8" fill="#22c55e" />
          <ellipse cx="210" cy="326" rx="11" ry="5" fill="#4ade80" />
          {/* Reeds & cattails around water edge */}
          <g stroke="#15803d" stroke-width="3" stroke-linecap="round">
            <line x1="68" y1="358" x2="64" y2="336" />
            <line x1="74" y1="360" x2="76" y2="338" />
            <line x1="330" y1="362" x2="328" y2="340" />
            <line x1="336" y1="364" x2="340" y2="342" />
          </g>
        </g>
      )}
      {props.scenery === 'safari_savanna' && (
        <g>
          <path d="M84 500 Q165 310 185 128 L230 128 Q245 310 315 500 Z" fill="#fed7aa" opacity="0.72" />
          {/* Extra distant acacia silhouettes */}
          <rect x="64" y="106" width="6" height="26" fill="#78350f" />
          <ellipse cx="67" cy="104" rx="24" ry="7" fill="#4d7c0f" />
          <rect x="260" y="108" width="5" height="24" fill="#78350f" />
          <ellipse cx="262" cy="106" rx="20" ry="6" fill="#65a30d" />
          {/* Savanna boulders & tall grass tufts */}
          <ellipse cx="56" cy="240" rx="34" ry="18" fill="#b45309" opacity="0.52" />
          <ellipse cx="348" cy="275" rx="38" ry="20" fill="#92400e" opacity="0.45" />
          <g stroke="#a16207" stroke-width="3" stroke-linecap="round" opacity="0.65">
            <path d="M90 290 L84 276 M90 290 L94 274 M90 290 L99 278" />
            <path d="M312 340 L306 326 M312 340 L316 324 M312 340 L321 328" />
            <path d="M52 410 L46 396 M52 410 L56 394" />
            <path d="M342 430 L338 416 M342 430 L348 418" />
          </g>
        </g>
      )}
      {(props.scenery === 'arctic_glacier' || props.scenery === 'arctic_village') && (
        <g>
          <ellipse cx="200" cy="355" rx="142" ry="62" fill="#0284c7" opacity="0.5" />
          <ellipse cx="200" cy="355" rx="110" ry="44" fill="#38bdf8" opacity="0.32" />
          <polygon points="24,265 62,198 104,265" fill="#ffffff" stroke="#7dd3fc" stroke-width="3" />
          <polygon points="296,275 340,194 384,275" fill="#ffffff" stroke="#7dd3fc" stroke-width="3" />
          {/* Snowdrifts */}
          <path d="M0 440 Q90 412 180 442 T360 434 L400 444 L400 500 L0 500 Z" fill="#e0f2fe" opacity="0.7" />
          {props.scenery === 'arctic_village' && (
            <g>
              {/* Cozy Igloo & Outpost Cabin */}
              <path d="M36 144 Q64 110 92 144 Z" fill="#ffffff" stroke="#7dd3fc" stroke-width="2.5" />
              <rect x="58" y="132" width="12" height="12" rx="5" fill="#0284c7" opacity="0.7" />
              <rect x="312" y="114" width="38" height="24" rx="3" fill="#b45309" stroke="#78350f" stroke-width="2" />
              <polygon points="306,116 331,96 356,116" fill="#ffffff" stroke="#7dd3fc" stroke-width="2" />
              <rect x="326" y="124" width="9" height="14" fill="#fde047" />
            </g>
          )}
          <circle cx="80" cy="74" r="3" fill="#ffffff" />
          <circle cx="150" cy="58" r="2.5" fill="#ffffff" />
          <circle cx="290" cy="82" r="3.5" fill="#ffffff" />
          <circle cx="220" cy="96" r="2.5" fill="#ffffff" />
        </g>
      )}
      {isRainforest() && (
        <g>
          {/* Dense Jungle Canopy & Waterfall */}
          <g fill="#15803d" opacity="0.85">
            <circle cx="24" cy="128" r="28" />
            <circle cx="72" cy="128" r="24" />
            <circle cx="122" cy="130" r="22" />
            <circle cx="278" cy="130" r="22" />
            <circle cx="328" cy="128" r="24" />
            <circle cx="376" cy="128" r="28" />
          </g>
          <rect x="174" y="96" width="52" height="66" rx="12" fill="#38bdf8" opacity="0.65" />
          <ellipse cx="200" cy="166" rx="68" ry="18" fill="#7dd3fc" opacity="0.55" />
          <path d="M24 0 Q38 64 18 115" fill="none" stroke="#22c55e" stroke-width="5" stroke-linecap="round" />
          <path d="M46 0 Q54 45 40 92" fill="none" stroke="#16a34a" stroke-width="4" stroke-linecap="round" />
          <path d="M372 0 Q356 60 376 112" fill="none" stroke="#22c55e" stroke-width="5" stroke-linecap="round" />
          <path d="M350 0 Q340 44 354 88" fill="none" stroke="#16a34a" stroke-width="4" stroke-linecap="round" />
          {/* Jungle floor ferns & mossy patches */}
          <ellipse cx="64" cy="270" rx="28" ry="14" fill="#15803d" opacity="0.55" />
          <ellipse cx="338" cy="295" rx="30" ry="15" fill="#14532d" opacity="0.5" />
          <ellipse cx="200" cy="410" rx="46" ry="16" fill="#15803d" opacity="0.45" />
          {props.scenery === 'rainforest_bamboo' && (
            <g stroke="#4ade80" stroke-width="7" opacity="0.45">
              <line x1="26" y1="120" x2="26" y2="500" />
              <line x1="46" y1="120" x2="46" y2="500" />
              <line x1="66" y1="130" x2="66" y2="500" />
              <line x1="336" y1="130" x2="336" y2="500" />
              <line x1="354" y1="120" x2="354" y2="500" />
              <line x1="374" y1="120" x2="374" y2="500" />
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
