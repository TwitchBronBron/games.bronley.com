import { ORDER_ITEMS } from '../orderLevels';

const PIP_COORDS: Record<number, [number, number][]> = {
  0: [],
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

function renderDomino(top: number, bottom: number) {
  const topPips = PIP_COORDS[top] ?? [];
  const botPips = PIP_COORDS[bottom] ?? [];
  return (
    <g>
      <rect x="24" y="8" width="52" height="84" rx="10" fill="#ffffff" stroke="#1e293b" stroke-width="4" />
      <line x1="30" y1="50" x2="70" y2="50" stroke="#334155" stroke-width="3" stroke-linecap="round" />
      {topPips.map(([px, py]) => (
        <circle cx={24 + px * 0.52} cy={10 + py * 0.38} r="4.3" fill="#1e293b" />
      ))}
      {botPips.map(([px, py]) => (
        <circle cx={24 + px * 0.52} cy={52 + py * 0.38} r="4.3" fill="#dc2626" />
      ))}
    </g>
  );
}

function renderItemSvg(id: string) {
  const item = ORDER_ITEMS[id];
  if (item?.pips) {
    return renderDomino(item.pips[0], item.pips[1]);
  }

  switch (id) {
    // FRUIT
    case 'apple':
      return (
        <g>
          <path d="M50 26 C32 22 18 36 20 58 C22 78 36 88 48 84 C50 83 50 83 52 84 C64 88 78 78 80 58 C82 36 68 22 50 26 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" />
          <path d="M50 26 Q52 14 58 10" fill="none" stroke="#78350f" stroke-width="4.5" stroke-linecap="round" />
          <ellipse cx="62" cy="18" rx="10" ry="5" transform="rotate(-25 62 18)" fill="#22c55e" stroke="#15803d" stroke-width="2" />
          <ellipse cx="36" cy="42" rx="5" ry="10" transform="rotate(-18 36 42)" fill="#fca5a5" opacity="0.65" />
        </g>
      );
    case 'banana':
      return (
        <g>
          <path d="M22 66 C34 86 72 80 82 36 C84 26 78 20 74 24 C68 54 44 64 26 58 C20 56 18 60 22 66 Z" fill="#facc15" stroke="#a16207" stroke-width="3" stroke-linejoin="round" />
          <path d="M75 23 L80 16" stroke="#78350f" stroke-width="4" stroke-linecap="round" />
          <path d="M36 67 C50 67 64 57 72 42" fill="none" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round" />
        </g>
      );
    case 'strawberry':
      return (
        <g>
          <path d="M50 86 C32 82 22 56 26 38 C29 28 38 24 50 24 C62 24 71 28 74 38 C78 56 68 82 50 86 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" />
          <path d="M34 26 L44 16 L50 24 L56 16 L66 26 L58 30 L50 27 L42 30 Z" fill="#22c55e" stroke="#15803d" stroke-width="2" stroke-linejoin="round" />
          <circle cx="38" cy="42" r="2" fill="#fef08a" />
          <circle cx="50" cy="40" r="2" fill="#fef08a" />
          <circle cx="62" cy="42" r="2" fill="#fef08a" />
          <circle cx="42" cy="54" r="2" fill="#fef08a" />
          <circle cx="58" cy="54" r="2" fill="#fef08a" />
          <circle cx="50" cy="66" r="2" fill="#fef08a" />
          <circle cx="44" cy="74" r="1.8" fill="#fef08a" />
          <circle cx="56" cy="74" r="1.8" fill="#fef08a" />
        </g>
      );
    case 'grapes':
      return (
        <g>
          <path d="M50 20 L50 10" stroke="#78350f" stroke-width="4" stroke-linecap="round" />
          <ellipse cx="60" cy="17" rx="9" ry="5" transform="rotate(-15 60 17)" fill="#22c55e" />
          {[
            [36, 34], [50, 34], [64, 34],
            [30, 48], [43, 48], [57, 48], [70, 48],
            [37, 62], [50, 62], [63, 62],
            [44, 75], [56, 75], [50, 86],
          ].map(([cx, cy]) => (
            <circle cx={cx} cy={cy} r="9" fill="#9333ea" stroke="#581c87" stroke-width="2.2" />
          ))}
        </g>
      );
    case 'orange':
      return (
        <g>
          <circle cx="50" cy="54" r="30" fill="#fb923c" stroke="#c2410c" stroke-width="3" />
          <ellipse cx="58" cy="22" rx="10" ry="5" transform="rotate(-20 58 22)" fill="#22c55e" stroke="#15803d" stroke-width="2" />
          <circle cx="38" cy="42" r="2" fill="#fed7aa" />
          <circle cx="62" cy="48" r="2" fill="#c2410c" opacity="0.4" />
          <circle cx="44" cy="66" r="2" fill="#c2410c" opacity="0.4" />
        </g>
      );
    case 'lemon':
      return (
        <g>
          <path d="M18 52 C18 32 34 26 50 26 C66 26 82 32 82 52 C82 72 66 78 50 78 C34 78 18 72 18 52 Z" fill="#fde047" stroke="#ca8a04" stroke-width="3" />
          <circle cx="16" cy="52" r="5" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" />
          <circle cx="84" cy="52" r="5" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" />
          <ellipse cx="42" cy="40" rx="12" ry="4" transform="rotate(-12 42 40)" fill="#fef9c3" opacity="0.8" />
        </g>
      );
    case 'pineapple':
      return (
        <g>
          <path d="M50 32 L36 12 L46 22 L50 8 L54 22 L64 12 Z" fill="#22c55e" stroke="#15803d" stroke-width="2.2" stroke-linejoin="round" />
          <ellipse cx="50" cy="58" rx="22" ry="28" fill="#f59e0b" stroke="#b45309" stroke-width="3" />
          <path d="M33 46 L67 70 M33 70 L67 46 M38 36 L66 56 M34 58 L62 78" stroke="#b45309" stroke-width="2" opacity="0.6" />
        </g>
      );
    case 'watermelon':
      return (
        <g>
          <path d="M14 42 A36 36 0 0 0 86 42 Z" fill="#16a34a" stroke="#14532d" stroke-width="3" />
          <path d="M20 42 A30 30 0 0 0 80 42 Z" fill="#ef4444" />
          <circle cx="38" cy="52" r="2.3" fill="#1e293b" />
          <circle cx="50" cy="58" r="2.3" fill="#1e293b" />
          <circle cx="62" cy="52" r="2.3" fill="#1e293b" />
          <circle cx="44" cy="47" r="2" fill="#1e293b" />
          <circle cx="56" cy="47" r="2" fill="#1e293b" />
        </g>
      );
    case 'blueberry':
      return (
        <g>
          <circle cx="40" cy="56" r="22" fill="#2563eb" stroke="#1e3a8a" stroke-width="3" />
          <circle cx="62" cy="52" r="20" fill="#3b82f6" stroke="#1e3a8a" stroke-width="3" />
          <path d="M35 34 L40 29 L45 34" fill="none" stroke="#1e3a8a" stroke-width="3" stroke-linecap="round" />
          <ellipse cx="56" cy="43" rx="5" ry="3" fill="#93c5fd" opacity="0.7" />
        </g>
      );
    case 'cherry':
      return (
        <g>
          <path d="M35 60 Q48 24 62 16 Q60 36 68 62" fill="none" stroke="#15803d" stroke-width="3.5" stroke-linecap="round" />
          <ellipse cx="68" cy="18" rx="9" ry="5" transform="rotate(20 68 18)" fill="#22c55e" />
          <circle cx="34" cy="68" r="15" fill="#dc2626" stroke="#7f1d1d" stroke-width="3" />
          <circle cx="66" cy="70" r="15" fill="#dc2626" stroke="#7f1d1d" stroke-width="3" />
          <circle cx="29" cy="62" r="3.5" fill="#fca5a5" />
          <circle cx="61" cy="64" r="3.5" fill="#fca5a5" />
        </g>
      );
    case 'mango':
      return (
        <g>
          <path d="M30 30 C48 16 74 26 76 48 C78 68 58 84 40 82 C24 80 18 52 30 30 Z" fill="#fb923c" stroke="#c2410c" stroke-width="3" />
          <path d="M40 28 C58 22 72 34 72 52 C64 38 48 34 36 38 Z" fill="#facc15" opacity="0.75" />
          <path d="M52 22 L56 13" stroke="#78350f" stroke-width="4" stroke-linecap="round" />
        </g>
      );
    case 'kiwi':
      return (
        <g>
          <circle cx="50" cy="50" r="30" fill="#92400e" stroke="#451a03" stroke-width="3" />
          <circle cx="50" cy="50" r="24" fill="#84cc16" />
          <circle cx="50" cy="50" r="9" fill="#ecfccb" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <circle cx={50 + Math.cos(rad) * 14} cy={50 + Math.sin(rad) * 14} r="1.8" fill="#1e293b" />;
          })}
        </g>
      );

    // VEGETABLES
    case 'carrot':
      return (
        <g>
          <path d="M56 26 L68 10 M52 24 L56 8 M60 30 L76 20" stroke="#16a34a" stroke-width="5" stroke-linecap="round" />
          <path d="M44 26 C56 24 68 34 62 46 L28 84 C24 88 18 82 22 76 Z" fill="#f97316" stroke="#c2410c" stroke-width="3" stroke-linejoin="round" />
          <path d="M42 44 L50 50 M34 58 L41 64" stroke="#c2410c" stroke-width="2.5" stroke-linecap="round" />
        </g>
      );
    case 'broccoli':
      return (
        <g>
          <path d="M42 54 L40 84 L60 84 L58 54 Z" fill="#84cc16" stroke="#3f6212" stroke-width="3" stroke-linejoin="round" />
          <circle cx="34" cy="42" r="15" fill="#16a34a" stroke="#14532d" stroke-width="2.5" />
          <circle cx="66" cy="42" r="15" fill="#16a34a" stroke="#14532d" stroke-width="2.5" />
          <circle cx="50" cy="30" r="17" fill="#22c55e" stroke="#14532d" stroke-width="2.5" />
          <circle cx="44" cy="46" r="12" fill="#22c55e" />
          <circle cx="56" cy="46" r="12" fill="#22c55e" />
        </g>
      );
    case 'corn':
      return (
        <g>
          <ellipse cx="50" cy="46" rx="16" ry="30" fill="#facc15" stroke="#ca8a04" stroke-width="3" />
          <path d="M36 36 L64 36 M35 48 L65 48 M37 60 L63 60 M50 18 L50 74" stroke="#eab308" stroke-width="2" />
          <path d="M32 54 C24 72 34 86 50 86 C42 74 42 62 32 54 Z" fill="#22c55e" stroke="#15803d" stroke-width="2.5" />
          <path d="M68 54 C76 72 66 86 50 86 C58 74 58 62 68 54 Z" fill="#16a34a" stroke="#15803d" stroke-width="2.5" />
        </g>
      );
    case 'tomato':
      return (
        <g>
          <circle cx="50" cy="54" r="28" fill="#ef4444" stroke="#991b1b" stroke-width="3" />
          <path d="M36 30 L46 24 L50 16 L54 24 L64 30 L54 32 L50 28 L46 32 Z" fill="#16a34a" stroke="#14532d" stroke-width="2" stroke-linejoin="round" />
          <ellipse cx="38" cy="46" rx="5" ry="9" transform="rotate(-20 38 46)" fill="#fca5a5" opacity="0.6" />
        </g>
      );
    case 'peapod':
      return (
        <g>
          <path d="M18 66 C34 82 76 68 84 26 C64 26 28 40 18 66 Z" fill="#22c55e" stroke="#15803d" stroke-width="3" stroke-linejoin="round" />
          <circle cx="38" cy="56" r="7" fill="#86efac" stroke="#15803d" stroke-width="2" />
          <circle cx="53" cy="48" r="7" fill="#86efac" stroke="#15803d" stroke-width="2" />
          <circle cx="67" cy="39" r="6.5" fill="#86efac" stroke="#15803d" stroke-width="2" />
        </g>
      );
    case 'lettuce':
      return (
        <g>
          <circle cx="50" cy="52" r="29" fill="#4ade80" stroke="#15803d" stroke-width="3" />
          <path d="M28 46 Q42 30 58 40 Q72 48 64 66 Q48 76 34 62" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round" />
          <path d="M38 56 Q50 48 60 56" fill="none" stroke="#bbf7d0" stroke-width="3" stroke-linecap="round" />
        </g>
      );
    case 'cucumber':
      return (
        <g>
          <rect x="24" y="34" width="52" height="32" rx="16" transform="rotate(-32 50 50)" fill="#16a34a" stroke="#14532d" stroke-width="3" />
          <circle cx="40" cy="50" r="2.2" fill="#14532d" />
          <circle cx="54" cy="44" r="2.2" fill="#14532d" />
          <circle cx="60" cy="55" r="2.2" fill="#14532d" />
        </g>
      );
    case 'pepper':
      return (
        <g>
          <path d="M50 22 L52 12" stroke="#15803d" stroke-width="4.5" stroke-linecap="round" />
          <path d="M30 34 C22 34 22 68 32 78 C38 84 46 80 50 78 C54 80 62 84 68 78 C78 68 78 34 70 34 C62 34 56 30 50 30 C44 30 38 34 30 34 Z" fill="#facc15" stroke="#ca8a04" stroke-width="3" />
        </g>
      );
    case 'radish':
      return (
        <g>
          <path d="M46 28 L38 12 M50 26 L50 10 M54 28 L62 12" stroke="#16a34a" stroke-width="4" stroke-linecap="round" />
          <path d="M50 28 C34 28 26 42 30 58 C34 70 46 76 50 86 C54 76 66 70 70 58 C74 42 66 28 50 28 Z" fill="#e11d48" stroke="#881337" stroke-width="3" />
          <path d="M38 66 Q50 76 62 66 L50 84 Z" fill="#fef2f2" />
        </g>
      );
    case 'potato':
      return (
        <g>
          <ellipse cx="50" cy="52" rx="30" ry="22" transform="rotate(-15 50 52)" fill="#d97706" stroke="#78350f" stroke-width="3" />
          <circle cx="38" cy="48" r="2.2" fill="#78350f" />
          <circle cx="58" cy="56" r="2.2" fill="#78350f" />
          <circle cx="64" cy="44" r="1.8" fill="#78350f" />
        </g>
      );
    case 'onion':
      return (
        <g>
          <path d="M50 12 L46 26 C30 34 24 54 28 68 C32 80 42 84 50 84 C58 84 68 80 72 68 C76 54 70 34 54 26 Z" fill="#c084fc" stroke="#6b21a8" stroke-width="3" />
          <path d="M50 26 Q38 54 44 82 M50 26 Q62 54 56 82" fill="none" stroke="#9333ea" stroke-width="2" />
        </g>
      );
    case 'eggplant':
      return (
        <g>
          <path d="M52 14 L54 24 L42 28 L50 32 L58 26 L66 30" fill="#16a34a" stroke="#14532d" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M44 26 C36 42 26 62 34 76 C42 88 64 84 70 68 C74 54 64 34 56 26 Z" fill="#7e22ce" stroke="#3b0764" stroke-width="3" />
        </g>
      );

    // PIZZA
    case 'pizza_cheese':
      return (
        <g>
          <path d="M18 28 Q50 14 82 28 L50 86 Z" fill="#fde047" stroke="#b45309" stroke-width="3" stroke-linejoin="round" />
          <path d="M16 28 Q50 12 84 28" fill="none" stroke="#d97706" stroke-width="10" stroke-linecap="round" />
          <circle cx="44" cy="44" r="3" fill="#f59e0b" />
          <circle cx="56" cy="52" r="3.5" fill="#f59e0b" />
        </g>
      );
    case 'pizza_pepperoni':
      return (
        <g>
          <path d="M18 28 Q50 14 82 28 L50 86 Z" fill="#fde047" stroke="#b45309" stroke-width="3" stroke-linejoin="round" />
          <path d="M16 28 Q50 12 84 28" fill="none" stroke="#d97706" stroke-width="10" stroke-linecap="round" />
          <circle cx="40" cy="40" r="6" fill="#dc2626" stroke="#991b1b" stroke-width="1.5" />
          <circle cx="58" cy="42" r="6" fill="#dc2626" stroke="#991b1b" stroke-width="1.5" />
          <circle cx="50" cy="60" r="6" fill="#dc2626" stroke="#991b1b" stroke-width="1.5" />
        </g>
      );
    case 'pizza_mushroom':
      return (
        <g>
          <path d="M18 28 Q50 14 82 28 L50 86 Z" fill="#fde047" stroke="#b45309" stroke-width="3" stroke-linejoin="round" />
          <path d="M16 28 Q50 12 84 28" fill="none" stroke="#d97706" stroke-width="10" stroke-linecap="round" />
          <path d="M36 42 A7 6 0 0 1 50 42 Z M41 42 L45 42 L45 48 L41 48 Z" fill="#a8a29e" stroke="#57534e" stroke-width="1.5" />
          <path d="M52 54 A6 5 0 0 1 64 54 Z M56 54 L60 54 L60 59 L56 59 Z" fill="#a8a29e" stroke="#57534e" stroke-width="1.5" />
        </g>
      );
    case 'pizza_olive':
      return (
        <g>
          <path d="M18 28 Q50 14 82 28 L50 86 Z" fill="#fde047" stroke="#b45309" stroke-width="3" stroke-linejoin="round" />
          <path d="M16 28 Q50 12 84 28" fill="none" stroke="#d97706" stroke-width="10" stroke-linecap="round" />
          <circle cx="40" cy="40" r="5" fill="none" stroke="#1e293b" stroke-width="3.5" />
          <circle cx="58" cy="44" r="5" fill="none" stroke="#1e293b" stroke-width="3.5" />
          <circle cx="50" cy="60" r="5" fill="none" stroke="#1e293b" stroke-width="3.5" />
        </g>
      );
    case 'pizza_veggie':
      return (
        <g>
          <path d="M18 28 Q50 14 82 28 L50 86 Z" fill="#fde047" stroke="#b45309" stroke-width="3" stroke-linejoin="round" />
          <path d="M16 28 Q50 12 84 28" fill="none" stroke="#d97706" stroke-width="10" stroke-linecap="round" />
          <path d="M36 40 Q42 35 46 42" fill="none" stroke="#16a34a" stroke-width="4" stroke-linecap="round" />
          <circle cx="58" cy="42" r="4.5" fill="#ef4444" />
          <path d="M46 58 Q52 53 56 60" fill="none" stroke="#16a34a" stroke-width="4" stroke-linecap="round" />
        </g>
      );

    // PASTA
    case 'macaroni':
      return (
        <g>
          <path d="M24 62 C24 28 76 28 76 62" fill="none" stroke="#f59e0b" stroke-width="20" stroke-linecap="round" />
          <path d="M24 62 C24 28 76 28 76 62" fill="none" stroke="#fde047" stroke-width="12" stroke-linecap="round" />
          <ellipse cx="24" cy="62" rx="8" ry="4" fill="#b45309" />
          <ellipse cx="76" cy="62" rx="8" ry="4" fill="#b45309" />
        </g>
      );
    case 'spaghetti':
      return (
        <g>
          <ellipse cx="50" cy="64" rx="34" ry="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="3" />
          <path d="M26 60 Q50 38 74 60 Q50 50 26 60 Z" fill="#fde047" stroke="#ca8a04" stroke-width="2" />
          <circle cx="50" cy="52" r="10" fill="#dc2626" />
          <circle cx="44" cy="48" r="4" fill="#7f1d1d" />
          <circle cx="55" cy="50" r="4" fill="#7f1d1d" />
        </g>
      );
    case 'ravioli':
      return (
        <g>
          <rect x="24" y="24" width="52" height="52" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="3" stroke-dasharray="6 3" />
          <circle cx="50" cy="50" r="16" fill="#facc15" stroke="#eab308" stroke-width="2.5" />
        </g>
      );
    case 'bowtie':
      return (
        <g>
          <path d="M18 32 L50 50 L18 68 Z M82 32 L50 50 L82 68 Z" fill="#facc15" stroke="#ca8a04" stroke-width="3" stroke-linejoin="round" />
          <rect x="44" y="42" width="12" height="16" rx="4" fill="#f59e0b" stroke="#ca8a04" stroke-width="2.5" />
        </g>
      );
    case 'meatball':
      return (
        <g>
          <circle cx="50" cy="52" r="28" fill="#9a3412" stroke="#431407" stroke-width="3" />
          <circle cx="40" cy="44" r="3" fill="#7c2d12" />
          <circle cx="58" cy="56" r="4" fill="#7c2d12" />
          <circle cx="54" cy="40" r="2.5" fill="#16a34a" />
          <circle cx="42" cy="60" r="2.5" fill="#16a34a" />
        </g>
      );
    case 'garlic_bread':
      return (
        <g>
          <ellipse cx="50" cy="54" rx="34" ry="20" transform="rotate(-12 50 54)" fill="#d97706" stroke="#78350f" stroke-width="3" />
          <ellipse cx="50" cy="50" rx="27" ry="14" transform="rotate(-12 50 50)" fill="#fef08a" />
          <circle cx="42" cy="48" r="2.5" fill="#16a34a" />
          <circle cx="56" cy="52" r="2.5" fill="#16a34a" />
          <circle cx="50" cy="44" r="2" fill="#16a34a" />
        </g>
      );

    // CHEESE
    case 'cheddar':
      return (
        <g>
          <path d="M16 62 L52 24 L84 44 L84 72 L16 72 Z" fill="#f97316" stroke="#c2410c" stroke-width="3" stroke-linejoin="round" />
          <path d="M16 62 L84 44 L84 72 L16 72 Z" fill="#fb923c" />
        </g>
      );
    case 'swiss':
      return (
        <g>
          <path d="M16 62 L52 24 L84 44 L84 72 L16 72 Z" fill="#fde047" stroke="#ca8a04" stroke-width="3" stroke-linejoin="round" />
          <circle cx="38" cy="58" r="5" fill="#eab308" />
          <circle cx="58" cy="62" r="6" fill="#eab308" />
          <circle cx="72" cy="52" r="4" fill="#eab308" />
        </g>
      );
    case 'brie':
      return (
        <g>
          <ellipse cx="50" cy="58" rx="32" ry="18" fill="#fef9c3" stroke="#ca8a04" stroke-width="3" />
          <ellipse cx="50" cy="46" rx="32" ry="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5" />
        </g>
      );
    case 'mozzarella':
      return (
        <g>
          <circle cx="44" cy="54" r="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="3" />
          <circle cx="64" cy="58" r="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3" />
        </g>
      );
    case 'butter':
      return (
        <g>
          <path d="M22 44 L42 30 L78 44 L58 60 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M22 44 L58 60 L58 74 L22 58 Z" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M58 60 L78 44 L78 58 L58 74 Z" fill="#eab308" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round" />
        </g>
      );
    case 'cracker':
      return (
        <g>
          <rect x="22" y="22" width="56" height="56" rx="8" fill="#fbbf24" stroke="#b45309" stroke-width="3" stroke-dasharray="8 4" />
          {[36, 50, 64].map((x) =>
            [36, 50, 64].map((y) => <circle cx={x} cy={y} r="2.2" fill="#92400e" />)
          )}
        </g>
      );
    case 'blue_cheese':
      return (
        <g>
          <path d="M18 66 L54 24 L82 46 L82 72 L18 72 Z" fill="#f1f5f9" stroke="#64748b" stroke-width="3" stroke-linejoin="round" />
          <circle cx="42" cy="58" r="3.5" fill="#2563eb" />
          <circle cx="58" cy="60" r="4" fill="#1d4ed8" />
          <circle cx="68" cy="50" r="3" fill="#2563eb" />
        </g>
      );

    // CLOTHING
    case 'tshirt':
      return (
        <g>
          <path d="M32 20 L14 34 L24 48 L32 42 L32 82 L68 82 L68 42 L76 48 L86 34 L68 20 Q50 30 32 20 Z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round" />
        </g>
      );
    case 'jeans':
      return (
        <g>
          <path d="M28 16 L72 16 L76 84 L56 84 L50 48 L44 84 L24 84 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="3" stroke-linejoin="round" />
          <line x1="28" y1="26" x2="72" y2="26" stroke="#facc15" stroke-width="2.5" />
        </g>
      );
    case 'socks':
      return (
        <g>
          <path d="M36 16 L54 16 L54 58 L72 68 C78 72 74 84 64 82 L36 68 Z" fill="#f43f5e" stroke="#9f1239" stroke-width="3" stroke-linejoin="round" />
          <line x1="36" y1="26" x2="54" y2="26" stroke="#ffffff" stroke-width="5" />
        </g>
      );
    case 'sneakers':
      return (
        <g>
          <path d="M18 66 L18 52 L34 34 L48 44 L78 52 C86 54 86 68 78 68 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" stroke-linejoin="round" />
          <rect x="16" y="66" width="68" height="10" rx="4" fill="#ffffff" stroke="#334155" stroke-width="2.5" />
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M22 56 A26 26 0 0 1 74 56 Z" fill="#16a34a" stroke="#14532d" stroke-width="3" />
          <path d="M20 56 L88 60 C88 68 64 68 22 60 Z" fill="#15803d" stroke="#14532d" stroke-width="2.5" />
        </g>
      );
    case 'jacket':
      return (
        <g>
          <path d="M32 18 L12 36 L22 52 L30 44 L30 84 L70 84 L70 44 L78 52 L88 36 L68 18 Z" fill="#f97316" stroke="#9a3412" stroke-width="3" stroke-linejoin="round" />
          <line x1="50" y1="22" x2="50" y2="84" stroke="#9a3412" stroke-width="3" />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <circle cx="50" cy="18" r="8" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5" />
          <path d="M24 62 A26 32 0 0 1 76 62 Z" fill="#8b5cf6" stroke="#4c1d95" stroke-width="3" />
          <rect x="20" y="58" width="60" height="16" rx="6" fill="#7c3aed" stroke="#4c1d95" stroke-width="3" />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <rect x="22" y="24" width="56" height="18" rx="8" fill="#ef4444" stroke="#991b1b" stroke-width="3" />
          <rect x="52" y="34" width="18" height="46" rx="6" fill="#dc2626" stroke="#991b1b" stroke-width="3" />
          <line x1="52" y1="54" x2="70" y2="54" stroke="#ffffff" stroke-width="4" />
        </g>
      );
    case 'mittens':
      return (
        <g>
          <path d="M32 76 L32 42 A16 16 0 0 1 64 42 L64 50 L74 44 C78 42 82 48 78 54 L64 66 L64 76 Z" fill="#0ea5e9" stroke="#0369a1" stroke-width="3" stroke-linejoin="round" />
          <rect x="28" y="72" width="40" height="12" rx="4" fill="#ffffff" stroke="#0369a1" stroke-width="2.5" />
        </g>
      );
    case 'boots':
      return (
        <g>
          <path d="M28 18 L54 18 L54 58 L76 64 C82 66 82 78 74 78 L28 78 Z" fill="#92400e" stroke="#451a03" stroke-width="3" stroke-linejoin="round" />
          <rect x="26" y="74" width="54" height="8" rx="3" fill="#1e293b" />
        </g>
      );
    case 'sweater':
      return (
        <g>
          <path d="M32 20 L12 40 L22 52 L32 44 L32 82 L68 82 L68 44 L78 52 L88 40 L68 20 Z" fill="#10b981" stroke="#047857" stroke-width="3" stroke-linejoin="round" />
          <path d="M32 50 L68 50" stroke="#fef08a" stroke-width="6" />
        </g>
      );
    case 'sunglasses':
      return (
        <g>
          <rect x="12" y="38" width="32" height="24" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="3" />
          <rect x="56" y="38" width="32" height="24" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="3" />
          <path d="M44 46 Q50 42 56 46" fill="none" stroke="#0f172a" stroke-width="4" />
        </g>
      );
    case 'sunhat':
      return (
        <g>
          <ellipse cx="50" cy="60" rx="40" ry="14" fill="#fde047" stroke="#ca8a04" stroke-width="3" />
          <path d="M30 56 A20 22 0 0 1 70 56 Z" fill="#facc15" stroke="#ca8a04" stroke-width="3" />
          <rect x="30" y="48" width="40" height="7" fill="#ef4444" />
        </g>
      );
    case 'flipflops':
      return (
        <g>
          <ellipse cx="50" cy="52" rx="20" ry="34" fill="#06b6d4" stroke="#0e7490" stroke-width="3" />
          <path d="M34 46 L50 30 L66 46" fill="none" stroke="#f43f5e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      );
    case 'shorts':
      return (
        <g>
          <path d="M24 24 L76 24 L82 72 L56 72 L50 52 L44 72 L18 72 Z" fill="#f97316" stroke="#c2410c" stroke-width="3" stroke-linejoin="round" />
        </g>
      );
    case 'swimsuit':
      return (
        <g>
          <path d="M34 18 L34 38 L28 66 L50 82 L72 66 L66 38 L66 18 L58 18 L58 34 Q50 40 42 34 L42 18 Z" fill="#ec4899" stroke="#9d174d" stroke-width="3" stroke-linejoin="round" />
        </g>
      );

    // BREAKFAST
    case 'pancake':
      return (
        <g>
          <ellipse cx="50" cy="70" rx="34" ry="12" fill="#d97706" stroke="#78350f" stroke-width="2.5" />
          <ellipse cx="50" cy="58" rx="32" ry="11" fill="#f59e0b" stroke="#78350f" stroke-width="2.5" />
          <ellipse cx="50" cy="46" rx="30" ry="10" fill="#fbbf24" stroke="#78350f" stroke-width="2.5" />
          <rect x="42" y="38" width="16" height="8" rx="2" fill="#fef08a" stroke="#ca8a04" stroke-width="2" />
        </g>
      );
    case 'egg':
      return (
        <g>
          <path d="M22 52 C18 32 38 22 58 26 C78 30 84 48 76 64 C68 80 38 82 26 68 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3" />
          <circle cx="50" cy="52" r="14" fill="#facc15" stroke="#ca8a04" stroke-width="2.5" />
        </g>
      );
    case 'bacon':
      return (
        <g>
          <path d="M18 40 Q35 24 50 40 T82 40 L82 54 Q65 70 50 54 T18 54 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" />
          <path d="M20 47 Q35 33 50 47 T80 47" fill="none" stroke="#fecaca" stroke-width="4" />
        </g>
      );
    case 'toast':
      return (
        <g>
          <path d="M22 34 C16 20 34 16 50 18 C66 16 84 20 78 34 L76 80 L24 80 Z" fill="#b45309" stroke="#78350f" stroke-width="3" stroke-linejoin="round" />
          <path d="M28 36 C24 26 38 24 50 24 C62 24 76 26 72 36 L70 74 L30 74 Z" fill="#fde68a" />
        </g>
      );
    case 'waffle':
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill="#f59e0b" stroke="#92400e" stroke-width="3" />
          <path d="M26 42 L74 42 M26 58 L74 58 M42 26 L42 74 M58 26 L58 74" stroke="#92400e" stroke-width="3" />
        </g>
      );
    case 'juice':
      return (
        <g>
          <path d="M32 30 L68 30 L62 84 L38 84 Z" fill="#fb923c" stroke="#c2410c" stroke-width="3" stroke-linejoin="round" />
          <path d="M56 30 L66 12" stroke="#ef4444" stroke-width="4.5" stroke-linecap="round" />
        </g>
      );

    // BAKERY
    case 'cupcake':
      return (
        <g>
          <path d="M28 52 L72 52 L64 84 L36 84 Z" fill="#f472b6" stroke="#9d174d" stroke-width="3" stroke-linejoin="round" />
          <path d="M24 52 C22 34 38 26 50 24 C62 26 78 34 76 52 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="3" />
          <circle cx="50" cy="20" r="6" fill="#dc2626" />
        </g>
      );
    case 'donut':
      return (
        <g>
          <circle cx="50" cy="50" r="30" fill="#d97706" stroke="#78350f" stroke-width="3" />
          <circle cx="50" cy="48" r="26" fill="#f472b6" />
          <circle cx="50" cy="50" r="10" fill="#ffffff" stroke="#78350f" stroke-width="2.5" />
          <line x1="34" y1="36" x2="40" y2="34" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
          <line x1="62" y1="38" x2="66" y2="43" stroke="#fef08a" stroke-width="3" stroke-linecap="round" />
          <line x1="38" y1="66" x2="44" y2="68" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
        </g>
      );
    case 'cookie':
      return (
        <g>
          <circle cx="50" cy="50" r="30" fill="#d97706" stroke="#78350f" stroke-width="3" />
          <circle cx="38" cy="40" r="4" fill="#451a03" />
          <circle cx="58" cy="38" r="3.5" fill="#451a03" />
          <circle cx="48" cy="54" r="4" fill="#451a03" />
          <circle cx="62" cy="60" r="3.5" fill="#451a03" />
          <circle cx="36" cy="62" r="3" fill="#451a03" />
        </g>
      );
    case 'croissant':
      return (
        <g>
          <path d="M18 58 C24 30 76 30 82 58 C72 68 62 60 50 58 C38 60 28 68 18 58 Z" fill="#f59e0b" stroke="#92400e" stroke-width="3" stroke-linejoin="round" />
          <path d="M38 36 L34 60 M62 36 L66 60" stroke="#92400e" stroke-width="2.5" />
        </g>
      );
    case 'pie':
      return (
        <g>
          <path d="M16 62 L52 24 L84 48 L84 68 L16 68 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" stroke-linejoin="round" />
          <path d="M16 56 L52 24 L84 48" fill="#fbbf24" stroke="#92400e" stroke-width="3" stroke-linejoin="round" />
        </g>
      );
    case 'muffin':
      return (
        <g>
          <path d="M30 52 L70 52 L64 84 L36 84 Z" fill="#92400e" stroke="#451a03" stroke-width="3" stroke-linejoin="round" />
          <path d="M22 52 C20 30 38 22 50 22 C62 22 80 30 78 52 Z" fill="#d97706" stroke="#78350f" stroke-width="3" />
          <circle cx="40" cy="38" r="3.5" fill="#1e3a8a" />
          <circle cx="58" cy="40" r="3.5" fill="#1e3a8a" />
        </g>
      );
    case 'pretzel':
      return (
        <g>
          <path d="M28 66 C14 52 20 26 38 28 C50 30 50 56 38 68 C26 78 62 78 72 66 C86 52 80 26 62 28 C50 30 50 56 62 68" fill="none" stroke="#b45309" stroke-width="10" stroke-linecap="round" />
          <circle cx="32" cy="34" r="2" fill="#ffffff" />
          <circle cx="68" cy="34" r="2" fill="#ffffff" />
          <circle cx="50" cy="68" r="2" fill="#ffffff" />
        </g>
      );

    // FAST FOOD / DINER
    case 'burger':
      return (
        <g>
          <path d="M20 44 A30 24 0 0 1 80 44 Z" fill="#f59e0b" stroke="#92400e" stroke-width="2.5" />
          <rect x="18" y="44" width="64" height="7" rx="3" fill="#22c55e" />
          <rect x="18" y="51" width="64" height="10" rx="4" fill="#78350f" />
          <rect x="20" y="61" width="60" height="11" rx="4" fill="#f59e0b" stroke="#92400e" stroke-width="2.5" />
        </g>
      );
    case 'fries':
      return (
        <g>
          <rect x="30" y="18" width="8" height="32" rx="2" fill="#facc15" stroke="#ca8a04" stroke-width="2" />
          <rect x="42" y="14" width="8" height="36" rx="2" fill="#fde047" stroke="#ca8a04" stroke-width="2" />
          <rect x="54" y="18" width="8" height="32" rx="2" fill="#facc15" stroke="#ca8a04" stroke-width="2" />
          <rect x="64" y="24" width="8" height="26" rx="2" fill="#fde047" stroke="#ca8a04" stroke-width="2" />
          <path d="M24 44 L76 44 L68 84 L32 84 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" stroke-linejoin="round" />
        </g>
      );
    case 'hotdog':
      return (
        <g>
          <rect x="14" y="38" width="72" height="24" rx="12" transform="rotate(-20 50 50)" fill="#f59e0b" stroke="#92400e" stroke-width="3" />
          <rect x="10" y="42" width="80" height="16" rx="8" transform="rotate(-20 50 50)" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5" />
          <path d="M26 56 Q34 44 44 50 T62 42 T76 38" fill="none" stroke="#facc15" stroke-width="3.5" stroke-linecap="round" />
        </g>
      );
    case 'soda':
      return (
        <g>
          <path d="M50 30 L58 10 L68 10" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round" />
          <path d="M30 32 L70 32 L64 84 L36 84 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="3" stroke-linejoin="round" />
          <rect x="26" y="26" width="48" height="8" rx="3" fill="#ffffff" stroke="#0369a1" stroke-width="2.5" />
        </g>
      );
    case 'milkshake':
      return (
        <g>
          <path d="M32 38 C32 22 68 22 68 38 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5" />
          <circle cx="50" cy="20" r="5" fill="#dc2626" />
          <path d="M32 38 L68 38 L60 84 L40 84 Z" fill="#f472b6" stroke="#9d174d" stroke-width="3" stroke-linejoin="round" />
        </g>
      );
    case 'nugget':
      return (
        <g>
          <ellipse cx="38" cy="46" rx="16" ry="12" fill="#f59e0b" stroke="#92400e" stroke-width="2.5" />
          <ellipse cx="62" cy="54" rx="16" ry="12" fill="#d97706" stroke="#92400e" stroke-width="2.5" />
          <ellipse cx="44" cy="68" rx="15" ry="11" fill="#fbbf24" stroke="#92400e" stroke-width="2.5" />
        </g>
      );
    case 'taco':
      return (
        <g>
          <path d="M16 64 A34 34 0 0 1 84 64 Z" fill="#facc15" stroke="#ca8a04" stroke-width="3" />
          <path d="M24 54 Q36 40 50 48 Q64 40 76 54" fill="none" stroke="#22c55e" stroke-width="5" stroke-linecap="round" />
          <circle cx="42" cy="48" r="3" fill="#ef4444" />
          <circle cx="58" cy="48" r="3" fill="#ef4444" />
        </g>
      );
    case 'popcorn':
      return (
        <g>
          <circle cx="36" cy="30" r="10" fill="#fef9c3" stroke="#ca8a04" stroke-width="2" />
          <circle cx="50" cy="24" r="11" fill="#fef08a" stroke="#ca8a04" stroke-width="2" />
          <circle cx="64" cy="30" r="10" fill="#fef9c3" stroke="#ca8a04" stroke-width="2" />
          <path d="M28 38 L72 38 L64 84 L36 84 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" stroke-linejoin="round" />
          <line x1="42" y1="40" x2="44" y2="82" stroke="#ffffff" stroke-width="5" />
          <line x1="58" y1="40" x2="56" y2="82" stroke="#ffffff" stroke-width="5" />
        </g>
      );

    default:
      return <circle cx="50" cy="50" r="28" fill="#38bdf8" />;
  }
}

export function OrderItemArt(props: { itemId: string; size?: number; class?: string }) {
  const size = () => props.size ?? 68;
  return (
    <svg
      width={size()}
      height={size()}
      viewBox="0 0 100 100"
      class={props.class}
      aria-hidden="true"
    >
      {renderItemSvg(props.itemId)}
    </svg>
  );
}

export function MemoryOrderTileArt() {
  return (
    <svg viewBox="0 0 180 130" width="100%" height="100%" aria-hidden="true">
      <rect x="10" y="18" width="46" height="58" rx="12" fill="#ffffff" stroke="#e2e8f0" stroke-width="3" />
      <rect x="67" y="18" width="46" height="58" rx="12" fill="#ffffff" stroke="#e2e8f0" stroke-width="3" />
      <rect x="124" y="18" width="46" height="58" rx="12" fill="#ffffff" stroke="#e2e8f0" stroke-width="3" />
      <g transform="translate(15, 29) scale(0.36)">{renderItemSvg('carrot')}</g>
      <g transform="translate(72, 29) scale(0.36)">{renderItemSvg('apple')}</g>
      <g transform="translate(129, 29) scale(0.36)">{renderItemSvg('broccoli')}</g>
      <circle cx="33" cy="96" r="12" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" />
      <text x="33" y="101" text-anchor="middle" font-size="14" font-weight="900" fill="#713f12">1</text>
      <circle cx="90" cy="96" r="12" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" />
      <text x="90" y="101" text-anchor="middle" font-size="14" font-weight="900" fill="#713f12">2</text>
      <circle cx="147" cy="96" r="12" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" />
      <text x="147" y="101" text-anchor="middle" font-size="14" font-weight="900" fill="#713f12">3</text>
    </svg>
  );
}
