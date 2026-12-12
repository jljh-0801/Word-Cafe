import React from 'react';
import { INGREDIENT_MAP } from '../data/kitchenOrders';

export const IngredientIconSvg: React.FC<{ ingredientId: string; className?: string }> = ({
  ingredientId,
  className = 'w-9 h-9',
}) => {
  switch (ingredientId) {
    case 'base_glass':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="14" y="9" width="20" height="31" rx="3" fill="#E6F1EC" stroke="#4B3628" strokeWidth="2" />
          <line x1="17" y1="14" x2="17" y2="34" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'base_mug':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M12 16 H32 V29 C32 35 28 38 22 38 C16 38 12 35 12 29 Z" fill="#F6EFE4" stroke="#4B3628" strokeWidth="2" />
          <path d="M32 20 H36 C38 20 38 28 36 28 H32" fill="none" stroke="#4B3628" strokeWidth="2" />
        </svg>
      );
    case 'base_brioche':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M9 26 C9 14 39 14 39 26 Z" fill="#E5B26B" stroke="#4B3628" strokeWidth="2" />
          <rect x="9" y="29" width="30" height="7" rx="3" fill="#DFAA60" stroke="#4B3628" strokeWidth="2" />
          <circle cx="19" cy="19" r="1.2" fill="#FFFDF6" />
          <circle cx="26" cy="18" r="1.2" fill="#FFFDF6" />
          <circle cx="30" cy="21" r="1.2" fill="#FFFDF6" />
        </svg>
      );
    case 'base_donut':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="15" fill="#E6BC7B" stroke="#4B3628" strokeWidth="2.2" />
          <circle cx="24" cy="24" r="5.5" fill="#FAF7F2" stroke="#4B3628" strokeWidth="2" />
        </svg>
      );
    case 'base_pastry':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M8 31 C11 19 19 16 24 16 C29 16 37 19 40 31 Z" fill="#DFAA68" stroke="#4B3628" strokeWidth="2" />
          <path d="M17 18 L19 31 M24 16 L24 31 M31 18 L29 31" stroke="#8B5A2B" strokeWidth="1.6" />
        </svg>
      );
    case 'core_tea':
    case 'core_espresso':
    case 'core_matcha':
    case 'core_chamomile': {
      const color = INGREDIENT_MAP[ingredientId]?.color || '#6F4429';
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M24 9 C17 19 13 24 13 30 C13 36 18 40 24 40 C30 40 35 36 35 30 C35 24 31 19 24 9 Z" fill={color} stroke="#4B3628" strokeWidth="2" />
          <path d="M19 29 C19 32 21 34 23 35" fill="none" stroke="#FFFDF8" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    }
    case 'core_beef_patty':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="8" y="18" width="32" height="12" rx="6" fill="#7B4631" stroke="#4B3628" strokeWidth="2" />
          <line x1="15" y1="21" x2="21" y2="27" stroke="#4B3628" strokeWidth="2" strokeLinecap="round" />
          <line x1="27" y1="21" x2="33" y2="27" stroke="#4B3628" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'core_crispy_chicken':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M9 24 C9 17 39 17 39 24 C39 32 9 32 9 24 Z" fill="#D49446" stroke="#4B3628" strokeWidth="2" />
          <circle cx="18" cy="24" r="1.5" fill="#8E5A1E" />
          <circle cx="25" cy="22" r="1.5" fill="#8E5A1E" />
          <circle cx="31" cy="25" r="1.5" fill="#8E5A1E" />
        </svg>
      );
    case 'core_custard':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M11 32 C12 22 18 16 24 14 C30 16 36 22 37 32 Z" fill="#F7E9C6" stroke="#4B3628" strokeWidth="2" />
          <circle cx="21" cy="25" r="1.2" fill="#8B6240" />
          <circle cx="28" cy="27" r="1.2" fill="#8B6240" />
        </svg>
      );
    case 'core_cocoa_fudge':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M10 22 C14 15 34 15 38 22 C38 29 33 34 29 29 C26 35 21 35 19 29 C14 33 10 29 10 22 Z" fill="#5B3427" stroke="#361D15" strokeWidth="2" />
        </svg>
      );
    case 'finish_lemon_ice':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="26" cy="24" r="11" fill="#F4D45F" stroke="#4B3628" strokeWidth="2" />
          <circle cx="26" cy="24" r="7" fill="#FBEAA0" />
          <rect x="11" y="21" width="11" height="11" rx="2" fill="#EDF6F2" stroke="#5A7A60" strokeWidth="1.8" />
        </svg>
      );
    case 'finish_tonic_sparkle':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="20" cy="28" r="5" fill="#DCEEE6" stroke="#5A7A60" strokeWidth="1.8" />
          <circle cx="30" cy="20" r="4" fill="#DCEEE6" stroke="#5A7A60" strokeWidth="1.8" />
          <circle cx="26" cy="34" r="3" fill="#DCEEE6" stroke="#5A7A60" strokeWidth="1.8" />
          <path d="M16 14 L18 18 M14 16 L20 16" stroke="#5A7A60" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'finish_oat_foam':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M10 29 C10 21 18 18 24 20 C30 16 38 21 38 29 Z" fill="#FFFDF8" stroke="#8B6240" strokeWidth="2" />
          <path d="M18 25 Q24 21 30 25" stroke="#C88A4B" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'finish_caramel':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M10 24 Q17 16 24 24 T38 24" fill="none" stroke="#D1843E" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M12 31 Q19 25 26 31 T36 31" fill="none" stroke="#B66A27" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'finish_greens_cheese':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M10 24 Q17 18 24 23 Q31 18 38 24 Q33 30 24 28 Q15 30 10 24 Z" fill="#6C9A5D" stroke="#3B5941" strokeWidth="1.8" />
          <polygon points="13,26 35,26 26,35" fill="#F2BE4E" stroke="#8B5A2B" strokeWidth="1.8" />
        </svg>
      );
    case 'finish_pistachio':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M11 26 C11 19 37 19 37 26 Z" fill="#7CA46A" stroke="#3B5941" strokeWidth="2" />
          <circle cx="19" cy="22" r="2.2" fill="#DCE6C8" stroke="#486839" strokeWidth="1" />
          <circle cx="27" cy="21" r="2.2" fill="#DCE6C8" stroke="#486839" strokeWidth="1" />
          <circle cx="31" cy="24" r="1.8" fill="#DCE6C8" stroke="#486839" strokeWidth="1" />
        </svg>
      );
    case 'finish_berries':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="19" cy="26" r="6" fill="#B84B59" stroke="#4B3628" strokeWidth="1.8" />
          <circle cx="29" cy="24" r="6.5" fill="#5D4C73" stroke="#4B3628" strokeWidth="1.8" />
          <circle cx="24" cy="31" r="5.5" fill="#B84B59" stroke="#4B3628" strokeWidth="1.8" />
        </svg>
      );
    case 'finish_pure':
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="11" fill="none" stroke="#8B6240" strokeWidth="2" strokeDasharray="4 3" />
          <path d="M19 24 L23 28 L30 20" fill="none" stroke="#5A7A60" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};

export const GrillSkilletStation: React.FC<{
  cookingIngredientId: string | null;
  readyIngredientId: string | null;
  progress: number; // 0 to 100
  isDragTarget: boolean;
}> = ({ cookingIngredientId, readyIngredientId, progress, isDragTarget }) => {
  const activeId = cookingIngredientId || readyIngredientId;
  const isCooking = Boolean(cookingIngredientId);
  const isReady = Boolean(readyIngredientId);

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 180 124" className="w-40 h-28 sm:w-44 sm:h-30" aria-hidden="true">
        {/* Burner / Stove Base */}
        <rect x="20" y="88" width="140" height="24" rx="6" fill="#46372C" stroke="#2D221B" strokeWidth="2" />
        <circle cx="45" cy="100" r="4" fill="#C88A4B" />
        <circle cx="62" cy="100" r="4" fill="#8D735D" />

        {/* Animated Flames when active or targeted */}
        {(isCooking || isDragTarget) && (
          <g>
            <path d="M52 88 Q57 74 62 88 Z" fill="#F59E0B" className="animate-flame" />
            <path d="M74 88 Q80 71 86 88 Z" fill="#EA580C" className="animate-flame" />
            <path d="M96 88 Q102 72 108 88 Z" fill="#F59E0B" className="animate-flame" />
            <path d="M118 88 Q123 75 128 88 Z" fill="#EA580C" className="animate-flame" />
          </g>
        )}

        {/* Cast Iron Grill Pan */}
        <path d="M140 72 L172 64" stroke="#2D221B" strokeWidth="7" strokeLinecap="round" />
        <path d="M32 70 H144 L136 86 H40 Z" fill="#2E2622" stroke="#1E1714" strokeWidth="2" />
        <ellipse cx="88" cy="70" rx="56" ry="9" fill="#3D322C" stroke="#1E1714" strokeWidth="2" />

        {/* Grill Stripes */}
        <line x1="56" y1="68" x2="120" y2="68" stroke="#53443B" strokeWidth="2" />
        <line x1="62" y1="73" x2="114" y2="73" stroke="#53443B" strokeWidth="2" />

        {/* Item sizzling inside the skillet */}
        {activeId && (
          <g className={isCooking ? 'animate-gentle-float' : 'animate-dish-pop'}>
            {activeId === 'core_beef_patty' && (
              <g>
                <rect
                  x="56"
                  y="54"
                  width="64"
                  height="16"
                  rx="8"
                  fill={isReady ? '#653523' : '#965740'}
                  stroke="#3A2114"
                  strokeWidth="2.2"
                />
                <line x1="68" y1="57" x2="77" y2="67" stroke="#3A2114" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="86" y1="57" x2="95" y2="67" stroke="#3A2114" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="103" y1="57" x2="111" y2="67" stroke="#3A2114" strokeWidth="2.2" strokeLinecap="round" />
              </g>
            )}
            {activeId === 'core_crispy_chicken' && (
              <path
                d="M54 62 C54 51 122 51 122 62 C122 72 54 72 54 62 Z"
                fill={isReady ? '#C87C2C' : '#E2AD62'}
                stroke="#4B3628"
                strokeWidth="2.2"
              />
            )}
            {activeId === 'core_cocoa_fudge' && (
              <path
                d="M58 62 C64 52 112 52 118 62 C118 70 105 72 88 71 C70 72 58 70 58 62 Z"
                fill="#5B3427"
                stroke="#361D15"
                strokeWidth="2.2"
              />
            )}
            {activeId === 'core_custard' && (
              <path
                d="M58 66 C62 52 114 52 118 66 Z"
                fill="#F7E9C6"
                stroke="#8B6240"
                strokeWidth="2.2"
              />
            )}
          </g>
        )}

        {/* Sizzle Bubbles & Rising Steam */}
        {isCooking && (
          <g>
            <circle cx="62" cy="58" r="2.4" fill="#FDE68A" className="animate-sizzle" />
            <circle cx="114" cy="56" r="2.2" fill="#FDE68A" className="animate-sizzle" />
            <path d="M72 44 C68 34 78 30 74 20" stroke="#A78A72" strokeWidth="2.4" fill="none" strokeLinecap="round" className="animate-steam-1" />
            <path d="M98 42 C94 32 104 28 100 18" stroke="#A78A72" strokeWidth="2.4" fill="none" strokeLinecap="round" className="animate-steam-2" />
          </g>
        )}

        {isReady && (
          <g>
            <path d="M88 38 C85 29 93 26 90 18" stroke="#8AA68F" strokeWidth="2.2" fill="none" strokeLinecap="round" className="animate-steam-1" />
          </g>
        )}
      </svg>

      {/* Progress Bar */}
      {isCooking && (
        <div className="w-32 h-1.5 bg-[#E6D8C6] rounded-full overflow-hidden -mt-1">
          <div
            className="h-full bg-[#D97706] transition-all duration-100 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
};

export const BrewingMachineStation: React.FC<{
  brewingIngredientId: string | null;
  readyIngredientId: string | null;
  progress: number; // 0 to 100
}> = ({ brewingIngredientId, readyIngredientId, progress }) => {
  const activeId = brewingIngredientId || readyIngredientId;
  const isBrewing = Boolean(brewingIngredientId);
  const liquidColor = activeId ? INGREDIENT_MAP[activeId]?.color || '#5C3722' : '#5C3722';

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 180 124" className="w-40 h-28 sm:w-44 sm:h-30" aria-hidden="true">
        {/* Espresso & Tea Machine Body */}
        <rect x="34" y="18" width="112" height="22" rx="6" fill="#C9A882" stroke="#4B3628" strokeWidth="2.2" />
        <rect x="42" y="40" width="96" height="58" fill="#EFE4D2" stroke="#4B3628" strokeWidth="2.2" />
        <rect x="28" y="96" width="124" height="14" rx="4" fill="#4B3628" />

        {/* Pressure Gauge */}
        <circle cx="90" cy="29" r="7" fill="#FFFDF9" stroke="#4B3628" strokeWidth="1.8" />
        <line x1="90" y1="29" x2={isBrewing ? '94' : '86'} y2="25" stroke="#B95A42" strokeWidth="1.8" strokeLinecap="round" />

        {/* Group Head & Portafilter */}
        <rect x="74" y="40" width="32" height="12" rx="3" fill="#7C5C46" stroke="#4B3628" strokeWidth="2" />
        <line x1="106" y1="46" x2="132" y2="48" stroke="#4B3628" strokeWidth="4.5" strokeLinecap="round" />

        {/* Animated Pouring Liquid Stream */}
        {isBrewing && (
          <g>
            <line
              x1="90"
              y1="52"
              x2="90"
              y2="78"
              stroke={liquidColor}
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-pour"
            />
            <path
              d="M68 38 C64 28 74 24 70 14"
              stroke="#A78A72"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
              className="animate-steam-1"
            />
            <path
              d="M112 36 C108 26 118 22 114 12"
              stroke="#A78A72"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
              className="animate-steam-2"
            />
          </g>
        )}

        {/* Small Pitcher / Carafe catching the brew */}
        <path
          d="M72 72 H108 L104 95 H76 Z"
          fill={activeId ? '#FFFDF9' : '#E5DACB'}
          stroke="#4B3628"
          strokeWidth="2"
        />
        {activeId && (
          <path
            d="M75 79 H105 L102 93 H78 Z"
            fill={liquidColor}
            opacity="0.92"
          />
        )}
        <path d="M108 77 H115 C118 77 118 89 115 89 H106" fill="none" stroke="#4B3628" strokeWidth="2" />
      </svg>

      {isBrewing && (
        <div className="w-32 h-1.5 bg-[#E6D8C6] rounded-full overflow-hidden -mt-1">
          <div
            className="h-full bg-[#5A7A60] transition-all duration-100 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
};

export const DishVectorContent: React.FC<{
  baseId: string | null;
  coreId: string | null;
  finishId: string | null;
  isServed?: boolean;
}> = ({ baseId, coreId, finishId, isServed = false }) => {
  const coreColor = coreId ? INGREDIENT_MAP[coreId]?.color : undefined;

  return (
    <g>
      {/* Coaster / Wooden Serving Plate */}
      <ellipse cx="150" cy="166" rx="95" ry="15" fill="#D5B895" stroke="#4B3628" strokeWidth="2.4" />
      <ellipse cx="150" cy="163" rx="82" ry="10" fill="#FAF5EC" stroke="#B69876" strokeWidth="1.6" />

      {!baseId && (
        <text
          x="150"
          y="108"
          textAnchor="middle"
          fill="#8D735D"
          fontSize="12.5"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Drag a cup, bun or pastry here
        </text>
      )}

      {/* BURGER ASSEMBLY */}
      {baseId === 'base_brioche' && (
        <g className="animate-dish-pop">
          <rect x="88" y="138" width="124" height="22" rx="9" fill="#DFAA60" stroke="#4B3628" strokeWidth="2.5" />
          {coreId && (
            <g className="animate-dish-pop">
              <rect
                x="84"
                y="116"
                width="132"
                height="24"
                rx="11"
                fill={coreId === 'core_crispy_chicken' ? '#D49446' : coreColor || '#7B4631'}
                stroke="#4B3628"
                strokeWidth="2.5"
              />
              {/* Warm steam off seared patty */}
              <path d="M108 82 C104 72 114 68 110 58" stroke="#A78A72" strokeWidth="2" fill="none" strokeLinecap="round" className="animate-steam-1" />
            </g>
          )}
          {finishId === 'finish_greens_cheese' && (
            <g className="animate-dish-pop">
              <path
                d="M80 115 Q98 104 116 113 Q134 103 150 113 Q166 103 184 113 Q202 104 220 115 L214 122 H86 Z"
                fill="#6C9A5D"
                stroke="#3B5941"
                strokeWidth="2"
              />
              <polygon
                points="95,113 205,113 188,128 150,121 112,128"
                fill="#F2BE4E"
                stroke="#8B5A2B"
                strokeWidth="2"
              />
            </g>
          )}
          {finishId && finishId !== 'finish_greens_cheese' && finishId !== 'finish_pure' && (
            <path
              d="M100 114 Q125 104 150 114 T200 114"
              fill="none"
              stroke={INGREDIENT_MAP[finishId]?.color || '#C88A4B'}
              strokeWidth="6"
              strokeLinecap="round"
            />
          )}
          <path
            d="M86 112 C86 68 214 68 214 112 Z"
            fill="#E5B26B"
            stroke="#4B3628"
            strokeWidth="2.5"
          />
          <circle cx="122" cy="88" r="2.2" fill="#FFFDF6" />
          <circle cx="152" cy="82" r="2.2" fill="#FFFDF6" />
          <circle cx="178" cy="91" r="2.2" fill="#FFFDF6" />
          <circle cx="140" cy="96" r="2" fill="#FFFDF6" />
        </g>
      )}

      {/* DONUT ASSEMBLY */}
      {baseId === 'base_donut' && (
        <g className="animate-dish-pop">
          <ellipse cx="150" cy="126" rx="64" ry="38" fill="#E6BC7B" stroke="#4B3628" strokeWidth="2.6" />
          {coreId && (
            <path
              d="M90 120 C94 94 206 94 210 120 C205 134 192 124 182 132 C172 139 162 128 150 132 C138 138 128 126 118 132 C108 138 94 128 90 120 Z"
              fill={coreColor || '#719A5E'}
              stroke="#4B3628"
              strokeWidth="2.2"
              className="animate-dish-pop"
            />
          )}
          <ellipse cx="150" cy="120" rx="18" ry="10" fill="#FAF5EC" stroke="#4B3628" strokeWidth="2.4" />
          {finishId === 'finish_pistachio' && (
            <g className="animate-dish-pop">
              <circle cx="115" cy="108" r="3.5" fill="#DCE6C8" stroke="#486839" strokeWidth="1.2" />
              <circle cx="182" cy="110" r="3.5" fill="#DCE6C8" stroke="#486839" strokeWidth="1.2" />
              <circle cx="150" cy="100" r="3.2" fill="#DCE6C8" stroke="#486839" strokeWidth="1.2" />
              <circle cx="132" cy="130" r="3.2" fill="#DCE6C8" stroke="#486839" strokeWidth="1.2" />
              <circle cx="170" cy="128" r="3.2" fill="#DCE6C8" stroke="#486839" strokeWidth="1.2" />
            </g>
          )}
          {finishId === 'finish_berries' && (
            <g className="animate-dish-pop">
              <circle cx="118" cy="107" r="6" fill="#B84B59" stroke="#4B3628" strokeWidth="1.6" />
              <circle cx="182" cy="109" r="6" fill="#5D4C73" stroke="#4B3628" strokeWidth="1.6" />
              <circle cx="152" cy="99" r="5.5" fill="#B84B59" stroke="#4B3628" strokeWidth="1.6" />
            </g>
          )}
          {finishId === 'finish_caramel' && (
            <path
              d="M100 112 Q120 96 140 112 T180 112 T202 108"
              fill="none"
              stroke="#D1843E"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          )}
          {finishId === 'finish_lemon_ice' && (
            <g className="animate-dish-pop">
              <path d="M102 114 Q150 94 198 114" fill="none" stroke="#F4D45F" strokeWidth="6" strokeLinecap="round" />
              <circle cx="186" cy="102" r="10" fill="#F4D45F" stroke="#4B3628" strokeWidth="2" />
            </g>
          )}
        </g>
      )}

      {/* PASTRY / TART ASSEMBLY */}
      {baseId === 'base_pastry' && (
        <g className="animate-dish-pop">
          <path d="M92 126 H208 L194 156 H106 Z" fill="#D9A86C" stroke="#4B3628" strokeWidth="2.5" />
          <ellipse
            cx="150"
            cy="125"
            rx="58"
            ry="14"
            fill={coreColor || '#F5E5C8'}
            stroke="#4B3628"
            strokeWidth="2.4"
          />
          {finishId === 'finish_berries' && (
            <g className="animate-dish-pop">
              <circle cx="128" cy="118" r="8" fill="#B84B59" stroke="#4B3628" strokeWidth="1.8" />
              <circle cx="150" cy="113" r="9" fill="#5D4C73" stroke="#4B3628" strokeWidth="1.8" />
              <circle cx="171" cy="119" r="8" fill="#B84B59" stroke="#4B3628" strokeWidth="1.8" />
              <path d="M148 100 Q158 92 162 102" stroke="#5A7A60" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </g>
          )}
          {finishId === 'finish_pistachio' && (
            <g className="animate-dish-pop">
              <circle cx="132" cy="121" r="4" fill="#DCE6C8" stroke="#486839" strokeWidth="1.4" />
              <circle cx="150" cy="118" r="4.5" fill="#DCE6C8" stroke="#486839" strokeWidth="1.4" />
              <circle cx="168" cy="122" r="4" fill="#DCE6C8" stroke="#486839" strokeWidth="1.4" />
            </g>
          )}
          {finishId === 'finish_caramel' && (
            <path
              d="M108 124 Q130 114 150 124 T192 122"
              fill="none"
              stroke="#D1843E"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          )}
        </g>
      )}

      {/* CHILLED GLASS DRINK */}
      {baseId === 'base_glass' && (
        <g className="animate-dish-pop">
          <rect x="115" y="64" width="70" height="94" rx="8" fill="#EEF6F2" stroke="#4B3628" strokeWidth="2.5" />
          {coreId && (
            <rect
              x="119"
              y="84"
              width="62"
              height="70"
              rx="5"
              fill={coreColor || '#C77A3B'}
              opacity="0.9"
            />
          )}
          {finishId === 'finish_lemon_ice' && (
            <g className="animate-dish-pop">
              <rect x="128" y="96" width="16" height="16" rx="3" fill="#FFFDF8" opacity="0.7" />
              <rect x="152" y="114" width="16" height="16" rx="3" fill="#FFFDF8" opacity="0.7" />
              <circle cx="176" cy="70" r="16" fill="#F4D45F" stroke="#4B3628" strokeWidth="2.2" />
              <circle cx="176" cy="70" r="10" fill="#FBEAA0" />
            </g>
          )}
          {finishId === 'finish_tonic_sparkle' && (
            <g className="animate-dish-pop">
              <rect x="119" y="76" width="62" height="24" fill="#DCEEE6" opacity="0.75" />
              <circle cx="136" cy="92" r="3" fill="#5A7A60" className="animate-sizzle" />
              <circle cx="155" cy="84" r="3.5" fill="#5A7A60" className="animate-sizzle" />
              <circle cx="166" cy="98" r="2.5" fill="#5A7A60" />
            </g>
          )}
          {finishId === 'finish_oat_foam' && (
            <rect x="119" y="74" width="62" height="18" rx="4" fill="#FBF5EA" />
          )}
          <path d="M164 38 L148 128" stroke="#5A7A60" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {/* WARM CERAMIC CUP */}
      {baseId === 'base_mug' && (
        <g className="animate-dish-pop">
          {(coreId || isServed) && (
            <g opacity="0.75">
              <path d="M132 72 C128 60 138 56 134 45" stroke="#A78A72" strokeWidth="2.5" fill="none" strokeLinecap="round" className="animate-steam-1" />
              <path d="M154 70 C150 58 160 54 156 42" stroke="#A78A72" strokeWidth="2.5" fill="none" strokeLinecap="round" className="animate-steam-2" />
            </g>
          )}
          <path
            d="M106 86 H188 V126 C188 148 170 158 147 158 C124 158 106 148 106 126 Z"
            fill="#FAF3E8"
            stroke="#4B3628"
            strokeWidth="2.5"
          />
          <path
            d="M188 98 H202 C210 98 210 126 202 126 H188"
            fill="none"
            stroke="#4B3628"
            strokeWidth="2.5"
          />
          <ellipse
            cx="147"
            cy="88"
            rx="38"
            ry="10"
            fill={
              finishId === 'finish_oat_foam'
                ? '#FBF5EA'
                : coreColor || '#E8DFCE'
            }
            stroke="#4B3628"
            strokeWidth="2"
          />
          {finishId === 'finish_oat_foam' && (
            <path d="M136 88 Q147 80 158 88 Q147 96 136 88" fill="#D5B895" />
          )}
          {finishId === 'finish_caramel' && (
            <path
              d="M122 88 Q135 82 147 88 T172 88"
              fill="none"
              stroke="#D1843E"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
        </g>
      )}
    </g>
  );
};

export const AssembledDishPreview: React.FC<{
  baseId: string | null;
  coreId: string | null;
  finishId: string | null;
  isServed?: boolean;
}> = ({ baseId, coreId, finishId, isServed = false }) => {
  return (
    <div className="relative w-full h-44 sm:h-48 rounded-xl bg-[#F6EFE3] border border-[#E2D3BE] flex flex-col items-center justify-center overflow-hidden">
      <div className="absolute inset-x-0 bottom-0 h-11 bg-[#E6D4BC] border-t border-[#D3BC9E]" />
      <svg
        viewBox="0 0 300 190"
        className="relative z-10 w-56 h-36 sm:w-64 sm:h-40"
        aria-label="Prep counter preview"
      >
        <DishVectorContent
          baseId={baseId}
          coreId={coreId}
          finishId={finishId}
          isServed={isServed}
        />
      </svg>
    </div>
  );
};
