import React from 'react';
import { CAFE_THEMES } from '../data/cafeCatalog';
import { CafeThemeId, MenuVisualKey } from '../types/game';

export const MenuDrinkSvg: React.FC<{ visual?: MenuVisualKey; className?: string }> = ({
  visual = 'hot-espresso',
  className = 'w-12 h-12',
}) => {
  switch (visual) {
    case 'lemon-iced-tea':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="20" y="16" width="24" height="38" rx="4" fill="#E8B86D" stroke="#4B3628" strokeWidth="2.2" />
          <rect x="22" y="20" width="20" height="8" rx="2" fill="#F7E4A6" opacity="0.6" />
          <circle cx="40" cy="18" r="8" fill="#F5D76E" stroke="#4B3628" strokeWidth="2" />
          <circle cx="40" cy="18" r="5" fill="#FBEAA0" />
          <path d="M35 8 L29 36" stroke="#5A7A60" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="25" y="30" width="6" height="6" rx="1" fill="#FFFDF8" opacity="0.7" />
          <rect x="33" y="38" width="6" height="6" rx="1" fill="#FFFDF8" opacity="0.7" />
        </svg>
      );
    case 'chocolate-milkshake':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M21 24 L25 54 H39 L43 24 Z" fill="#7A4E38" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M20 24 C20 15 44 15 44 24 Z" fill="#F7EFE4" stroke="#4B3628" strokeWidth="2.2" />
          <circle cx="32" cy="14" r="3.5" fill="#B6463A" stroke="#4B3628" strokeWidth="1.6" />
          <path d="M36 9 L33 24" stroke="#C88A4B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'vanilla-milkshake':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M21 24 L25 54 H39 L43 24 Z" fill="#F4E6CC" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M20 24 C20 14 44 14 44 24 Z" fill="#FFFDF8" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M28 9 L31 24" stroke="#6E8B74" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="30" cy="36" r="1.5" fill="#A6896B" />
          <circle cx="36" cy="43" r="1.5" fill="#A6896B" />
        </svg>
      );
    case 'hot-espresso':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M24 14 C22 10 26 9 25 6" stroke="#A78A72" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M34 14 C32 10 36 9 35 6" stroke="#A78A72" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M18 24 H42 V38 C42 46 36 50 30 50 C24 50 18 46 18 38 Z" fill="#F8F2E8" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M42 28 H47 C50 28 50 38 47 38 H42" fill="none" stroke="#4B3628" strokeWidth="2.2" />
          <ellipse cx="30" cy="25" rx="10" ry="3" fill="#6F4429" />
          <ellipse cx="30" cy="52" rx="16" ry="3" fill="#E3D4BE" stroke="#4B3628" strokeWidth="2" />
        </svg>
      );
    case 'matcha-latte':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M17 24 H43 V39 C43 47 37 51 30 51 C23 51 17 47 17 39 Z" fill="#FFFDF8" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M43 28 H48 C51 28 51 38 48 38 H43" fill="none" stroke="#4B3628" strokeWidth="2.2" />
          <ellipse cx="30" cy="25" rx="11" ry="3.4" fill="#7CA06E" />
          <path d="M27 25 Q30 22 33 25 Q30 28 27 25" fill="#F8F5EE" />
          <ellipse cx="30" cy="53" rx="16" ry="3" fill="#DDE5D7" stroke="#4B3628" strokeWidth="2" />
        </svg>
      );
    case 'chamomile-tea':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 25 H42 V38 C42 46 36 50 30 50 C24 50 18 46 18 38 Z" fill="#FFFBF2" stroke="#4B3628" strokeWidth="2.2" />
          <ellipse cx="30" cy="26" rx="10" ry="3" fill="#EBD078" />
          <path d="M42 29 H47 C50 29 50 38 47 38 H42" fill="none" stroke="#4B3628" strokeWidth="2.2" />
          <circle cx="30" cy="14" r="3" fill="#F5D76E" stroke="#4B3628" strokeWidth="1.5" />
          <path d="M25 14 L21 12 M35 14 L39 12 M30 9 L30 6" stroke="#89A183" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="30" cy="52" rx="16" ry="3" fill="#E8DFCE" stroke="#4B3628" strokeWidth="2" />
        </svg>
      );
    case 'cold-brew-tonic':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="20" y="15" width="24" height="39" rx="3" fill="#6F4B35" stroke="#4B3628" strokeWidth="2.2" />
          <rect x="22" y="17" width="20" height="14" rx="2" fill="#E4EFE8" opacity="0.85" />
          <circle cx="28" cy="24" r="1.5" fill="#5A7A60" />
          <circle cx="35" cy="21" r="1.8" fill="#5A7A60" />
          <circle cx="33" cy="28" r="1.4" fill="#5A7A60" />
          <path d="M36 9 L31 36" stroke="#4B3628" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'almond-croissant':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 40 C14 26 24 22 32 22 C40 22 50 26 52 40 C46 44 18 44 12 40 Z" fill="#DFAA68" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M22 24 L25 42 M32 22 L32 43 M42 24 L39 42" stroke="#8B5A2B" strokeWidth="1.8" />
          <ellipse cx="26" cy="29" rx="3" ry="1.6" fill="#F8E9CE" stroke="#4B3628" strokeWidth="1" />
          <ellipse cx="36" cy="30" rx="3" ry="1.6" fill="#F8E9CE" stroke="#4B3628" strokeWidth="1" />
          <ellipse cx="31" cy="35" rx="3" ry="1.6" fill="#F8E9CE" stroke="#4B3628" strokeWidth="1" />
        </svg>
      );
    case 'berry-tart':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 36 H50 L45 50 H19 Z" fill="#D9A86C" stroke="#4B3628" strokeWidth="2.2" />
          <ellipse cx="32" cy="35" rx="18" ry="5" fill="#F5E5C8" stroke="#4B3628" strokeWidth="2" />
          <circle cx="25" cy="32" r="4.5" fill="#B84B59" stroke="#4B3628" strokeWidth="1.6" />
          <circle cx="33" cy="30" r="4.8" fill="#5D4C73" stroke="#4B3628" strokeWidth="1.6" />
          <circle cx="40" cy="33" r="4.2" fill="#B84B59" stroke="#4B3628" strokeWidth="1.6" />
          <path d="M31 24 Q35 20 38 25" stroke="#5A7A60" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'earl-grey-scone':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 44 L22 26 C26 22 38 22 42 26 L48 44 Z" fill="#DFBE8E" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M18 36 H46" stroke="#C59862" strokeWidth="2" strokeDasharray="3 3" />
          <ellipse cx="32" cy="50" rx="20" ry="4" fill="#EFE7D8" stroke="#4B3628" strokeWidth="2" />
          <circle cx="28" cy="31" r="1.2" fill="#4B3628" />
          <circle cx="36" cy="30" r="1.2" fill="#4B3628" />
        </svg>
      );
    case 'caramel-macchiato':
    case 'honey-oat-latte':
    case 'hazelnut-cappuccino':
    case 'spiced-chai':
    default: {
      const foamColor =
        visual === 'caramel-macchiato'
          ? '#D68D46'
          : visual === 'spiced-chai'
            ? '#C99667'
            : visual === 'hazelnut-cappuccino'
              ? '#A9754E'
              : '#E9C483';
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 22 H42 V41 C42 48 36 52 30 52 C24 52 18 48 18 41 Z" fill="#F9F3E9" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M42 27 H47 C50 27 50 37 47 37 H42" fill="none" stroke="#4B3628" strokeWidth="2.2" />
          <ellipse cx="30" cy="23" rx="10" ry="3.4" fill={foamColor} />
          <path d="M25 23 L35 23 M27 21 L33 25" stroke="#FFFDF9" strokeWidth="1.5" strokeLinecap="round" />
          <ellipse cx="30" cy="54" rx="16" ry="3" fill="#E3D4BE" stroke="#4B3628" strokeWidth="2" />
        </svg>
      );
    }
  }
};

export const CafeItemSvg: React.FC<{ itemId: string; className?: string }> = ({
  itemId,
  className = 'w-16 h-16',
}) => {
  switch (itemId) {
    case 'counter_oak':
      return (
        <svg viewBox="0 0 140 90" className={className} aria-hidden="true">
          {/* Espresso machine */}
          <rect x="20" y="14" width="38" height="30" rx="4" fill="#D9C5A9" stroke="#4B3628" strokeWidth="2.4" />
          <rect x="26" y="20" width="26" height="12" rx="2" fill="#6B5342" />
          <circle cx="33" cy="26" r="2.2" fill="#E7C280" />
          <circle cx="45" cy="26" r="2.2" fill="#E7C280" />
          {/* Pour over kettle */}
          <path d="M84 30 H102 L105 44 H81 Z" fill="#C79253" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M102 32 C110 32 110 41 104 41" fill="none" stroke="#4B3628" strokeWidth="2" />
          {/* Counter body */}
          <rect x="8" y="44" width="124" height="38" rx="4" fill="#B98A60" stroke="#4B3628" strokeWidth="2.5" />
          <rect x="4" y="40" width="132" height="8" rx="3" fill="#E8D8C2" stroke="#4B3628" strokeWidth="2.4" />
          <line x1="48" y1="48" x2="48" y2="82" stroke="#7A5638" strokeWidth="2" />
          <line x1="92" y1="48" x2="92" y2="82" stroke="#7A5638" strokeWidth="2" />
        </svg>
      );
    case 'counter_sage_bar':
      return (
        <svg viewBox="0 0 140 90" className={className} aria-hidden="true">
          <rect x="18" y="12" width="42" height="32" rx="4" fill="#6E8B74" stroke="#3D4E40" strokeWidth="2.4" />
          <rect x="25" y="19" width="28" height="13" rx="2" fill="#F4EFE6" />
          {/* Pastry glass dome */}
          <path d="M84 42 C84 22 116 22 116 42 Z" fill="#EDF5F0" fillOpacity="0.85" stroke="#4B3628" strokeWidth="2" />
          <circle cx="100" cy="22" r="3" fill="#C88A4B" stroke="#4B3628" strokeWidth="1.6" />
          <rect x="8" y="44" width="124" height="38" rx="4" fill="#7D9A82" stroke="#3D4E40" strokeWidth="2.5" />
          <rect x="4" y="40" width="132" height="8" rx="3" fill="#FAF5EC" stroke="#4B3628" strokeWidth="2.4" />
          <line x1="30" y1="48" x2="30" y2="82" stroke="#5A7A60" strokeWidth="3" />
          <line x1="55" y1="48" x2="55" y2="82" stroke="#5A7A60" strokeWidth="3" />
          <line x1="80" y1="48" x2="80" y2="82" stroke="#5A7A60" strokeWidth="3" />
          <line x1="105" y1="48" x2="105" y2="82" stroke="#5A7A60" strokeWidth="3" />
        </svg>
      );
    case 'table_bistro':
      return (
        <svg viewBox="0 0 90 80" className={className} aria-hidden="true">
          <ellipse cx="45" cy="28" rx="34" ry="10" fill="#DFC39F" stroke="#4B3628" strokeWidth="2.4" />
          <rect x="41" y="37" width="8" height="32" fill="#7A573B" stroke="#4B3628" strokeWidth="2" />
          <ellipse cx="45" cy="70" rx="18" ry="5" fill="#7A573B" stroke="#4B3628" strokeWidth="2.2" />
          <rect x="33" y="18" width="10" height="8" rx="2" fill="#FFFDF8" stroke="#4B3628" strokeWidth="1.8" />
        </svg>
      );
    case 'table_study_long':
      return (
        <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
          <rect x="10" y="24" width="100" height="12" rx="4" fill="#9E734E" stroke="#4B3628" strokeWidth="2.4" />
          <rect x="18" y="36" width="8" height="34" fill="#6B4A30" stroke="#4B3628" strokeWidth="2" />
          <rect x="94" y="36" width="8" height="34" fill="#6B4A30" stroke="#4B3628" strokeWidth="2" />
          <rect x="32" y="17" width="18" height="7" rx="1" fill="#F8F3E8" stroke="#4B3628" strokeWidth="1.6" />
          <rect x="70" y="15" width="9" height="9" rx="2" fill="#6E8B74" stroke="#4B3628" strokeWidth="1.6" />
        </svg>
      );
    case 'chair_bentwood':
      return (
        <svg viewBox="0 0 70 80" className={className} aria-hidden="true">
          <path d="M22 40 V18 C22 10 48 10 48 18 V40" fill="none" stroke="#6E4E35" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="35" cy="43" rx="16" ry="5" fill="#E3C79E" stroke="#4B3628" strokeWidth="2.2" />
          <line x1="23" y1="47" x2="20" y2="70" stroke="#4B3628" strokeWidth="3" strokeLinecap="round" />
          <line x1="47" y1="47" x2="50" y2="70" stroke="#4B3628" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'chair_sage_armchair':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="16" y="18" width="48" height="30" rx="12" fill="#829D87" stroke="#3D4E40" strokeWidth="2.4" />
          <rect x="12" y="34" width="56" height="22" rx="8" fill="#6E8B74" stroke="#3D4E40" strokeWidth="2.4" />
          <line x1="22" y1="56" x2="20" y2="70" stroke="#4B3628" strokeWidth="4" strokeLinecap="round" />
          <line x1="58" y1="56" x2="60" y2="70" stroke="#4B3628" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'sofa_linen':
      return (
        <svg viewBox="0 0 130 80" className={className} aria-hidden="true">
          <rect x="16" y="18" width="98" height="32" rx="10" fill="#EAE0D0" stroke="#4B3628" strokeWidth="2.4" />
          <rect x="10" y="36" width="110" height="22" rx="7" fill="#F5EFE4" stroke="#4B3628" strokeWidth="2.4" />
          <rect x="26" y="25" width="16" height="14" rx="4" fill="#C88A4B" stroke="#4B3628" strokeWidth="1.6" />
          <rect x="88" y="25" width="16" height="14" rx="4" fill="#829D87" stroke="#4B3628" strokeWidth="1.6" />
          <line x1="22" y1="58" x2="20" y2="70" stroke="#4B3628" strokeWidth="4" strokeLinecap="round" />
          <line x1="108" y1="58" x2="110" y2="70" stroke="#4B3628" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'sofa_velvet':
      return (
        <svg viewBox="0 0 130 80" className={className} aria-hidden="true">
          <rect x="14" y="16" width="102" height="34" rx="12" fill="#5A7A60" stroke="#334536" strokeWidth="2.4" />
          <circle cx="40" cy="30" r="2" fill="#DCE6DD" />
          <circle cx="65" cy="30" r="2" fill="#DCE6DD" />
          <circle cx="90" cy="30" r="2" fill="#DCE6DD" />
          <rect x="8" y="38" width="114" height="22" rx="8" fill="#6E8B74" stroke="#334536" strokeWidth="2.4" />
          <line x1="22" y1="60" x2="20" y2="72" stroke="#4B3628" strokeWidth="4" strokeLinecap="round" />
          <line x1="108" y1="60" x2="110" y2="72" stroke="#4B3628" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'shelf_mug':
      return (
        <svg viewBox="0 0 110 60" className={className} aria-hidden="true">
          <rect x="10" y="38" width="90" height="8" rx="2" fill="#B98A60" stroke="#4B3628" strokeWidth="2.2" />
          <rect x="20" y="22" width="13" height="16" rx="2" fill="#FAF5EC" stroke="#4B3628" strokeWidth="1.8" />
          <rect x="42" y="20" width="14" height="18" rx="2" fill="#7D9A82" stroke="#4B3628" strokeWidth="1.8" />
          <rect x="66" y="18" width="22" height="20" rx="2" fill="#D6A96C" stroke="#4B3628" strokeWidth="1.8" />
        </svg>
      );
    case 'shelf_bookcase':
      return (
        <svg viewBox="0 0 90 110" className={className} aria-hidden="true">
          <rect x="12" y="8" width="66" height="94" rx="4" fill="#8C6342" stroke="#4B3628" strokeWidth="2.4" />
          <rect x="18" y="14" width="54" height="24" fill="#5F422B" />
          <rect x="18" y="43" width="54" height="24" fill="#5F422B" />
          <rect x="18" y="72" width="54" height="24" fill="#5F422B" />
          <rect x="22" y="18" width="7" height="20" fill="#6E8B74" />
          <rect x="31" y="20" width="7" height="18" fill="#E8D3B0" />
          <rect x="40" y="17" width="8" height="21" fill="#C88A4B" />
          <rect x="24" y="48" width="8" height="19" fill="#D58D7A" />
          <rect x="35" y="46" width="7" height="21" fill="#E8D3B0" />
          <circle cx="58" cy="58" r="7" fill="#7BA07E" />
        </svg>
      );
    case 'plant_monstera':
      return (
        <svg viewBox="0 0 70 85" className={className} aria-hidden="true">
          <path d="M35 44 C20 30 14 14 26 12 C34 10 38 28 35 44 Z" fill="#5E8565" stroke="#344B38" strokeWidth="2" />
          <path d="M35 44 C50 30 56 14 44 12 C36 10 32 28 35 44 Z" fill="#779E7D" stroke="#344B38" strokeWidth="2" />
          <path d="M35 46 C18 42 10 28 20 24" fill="none" stroke="#4D7153" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 46 H48 L44 74 H26 Z" fill="#C8805B" stroke="#4B3628" strokeWidth="2.2" />
          <rect x="20" y="43" width="30" height="6" rx="2" fill="#D8926E" stroke="#4B3628" strokeWidth="2" />
        </svg>
      );
    case 'plant_hanging':
      return (
        <svg viewBox="0 0 70 75" className={className} aria-hidden="true">
          <line x1="35" y1="4" x2="22" y2="26" stroke="#8C6E54" strokeWidth="1.8" />
          <line x1="35" y1="4" x2="48" y2="26" stroke="#8C6E54" strokeWidth="1.8" />
          <path d="M20 26 H50 L44 42 H26 Z" fill="#C98962" stroke="#4B3628" strokeWidth="2" />
          <circle cx="24" cy="34" r="6" fill="#6E8B74" stroke="#344B38" strokeWidth="1.6" />
          <circle cx="35" cy="31" r="7" fill="#82A487" stroke="#344B38" strokeWidth="1.6" />
          <circle cx="46" cy="36" r="6" fill="#6E8B74" stroke="#344B38" strokeWidth="1.6" />
          <path d="M24 40 Q20 56 26 64 M46 40 Q52 54 46 66" stroke="#5E8565" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'flower_vase':
      return (
        <svg viewBox="0 0 60 65" className={className} aria-hidden="true">
          <line x1="30" y1="30" x2="22" y2="14" stroke="#5A7A60" strokeWidth="2" />
          <line x1="30" y1="30" x2="30" y2="11" stroke="#5A7A60" strokeWidth="2" />
          <line x1="30" y1="30" x2="38" y2="15" stroke="#5A7A60" strokeWidth="2" />
          <circle cx="22" cy="14" r="5" fill="#FFFDF7" stroke="#C88A4B" strokeWidth="1.5" />
          <circle cx="22" cy="14" r="2" fill="#E8B84B" />
          <circle cx="30" cy="11" r="5.5" fill="#FFFDF7" stroke="#C88A4B" strokeWidth="1.5" />
          <circle cx="30" cy="11" r="2.2" fill="#E8B84B" />
          <circle cx="38" cy="15" r="4.5" fill="#FFFDF7" stroke="#C88A4B" strokeWidth="1.5" />
          <circle cx="38" cy="15" r="1.8" fill="#E8B84B" />
          <path d="M22 30 H38 L41 52 H19 Z" fill="#F2EAD9" stroke="#4B3628" strokeWidth="2.2" />
        </svg>
      );
    case 'wall_chalkboard':
      return (
        <svg viewBox="0 0 110 75" className={className} aria-hidden="true">
          <rect x="8" y="8" width="94" height="58" rx="4" fill="#9E734E" stroke="#4B3628" strokeWidth="2.4" />
          <rect x="14" y="14" width="82" height="46" rx="2" fill="#3B493E" />
          <line x1="24" y1="26" x2="72" y2="26" stroke="#FAF5EC" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="24" y1="36" x2="84" y2="36" stroke="#DCE5D7" strokeWidth="2" strokeLinecap="round" />
          <line x1="24" y1="46" x2="62" y2="46" stroke="#E7C280" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'wall_garland':
      return (
        <svg viewBox="0 0 140 50" className={className} aria-hidden="true">
          <path d="M8 12 Q45 34 70 16 Q95 34 132 12" fill="none" stroke="#4B3628" strokeWidth="2" />
          <circle cx="28" cy="21" r="4.5" fill="#FCE59B" stroke="#C88A4B" strokeWidth="1.4" />
          <circle cx="52" cy="23" r="4.5" fill="#FCE59B" stroke="#C88A4B" strokeWidth="1.4" />
          <circle cx="88" cy="23" r="4.5" fill="#FCE59B" stroke="#C88A4B" strokeWidth="1.4" />
          <circle cx="112" cy="21" r="4.5" fill="#FCE59B" stroke="#C88A4B" strokeWidth="1.4" />
        </svg>
      );
    case 'lamp_pendant':
      return (
        <svg viewBox="0 0 70 65" className={className} aria-hidden="true">
          <line x1="35" y1="0" x2="35" y2="22" stroke="#4B3628" strokeWidth="2.2" />
          <path d="M16 42 L26 22 H44 L54 42 Z" fill="#F4EAD5" stroke="#4B3628" strokeWidth="2.2" />
          <circle cx="35" cy="44" r="5" fill="#FCE49C" />
        </svg>
      );
    case 'lamp_brass_floor':
      return (
        <svg viewBox="0 0 70 100" className={className} aria-hidden="true">
          <path d="M22 92 V32 C22 16 46 14 50 28" fill="none" stroke="#B68642" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M40 34 L48 22 L58 34 Z" fill="#F5E6C8" stroke="#4B3628" strokeWidth="2" />
          <ellipse cx="22" cy="92" rx="12" ry="3.5" fill="#8C6432" stroke="#4B3628" strokeWidth="2" />
        </svg>
      );
    case 'painting_botanical':
      return (
        <svg viewBox="0 0 70 80" className={className} aria-hidden="true">
          <rect x="10" y="8" width="50" height="64" rx="3" fill="#8C6342" stroke="#4B3628" strokeWidth="2.4" />
          <rect x="16" y="14" width="38" height="52" fill="#FAF6EE" />
          <path d="M35 56 V24" stroke="#5A7A60" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="28" cy="36" rx="6" ry="3.5" fill="#7D9A82" transform="rotate(-25 28 36)" />
          <ellipse cx="42" cy="42" rx="6" ry="3.5" fill="#7D9A82" transform="rotate(25 42 42)" />
          <ellipse cx="35" cy="24" rx="5" ry="7" fill="#6E8B74" />
        </svg>
      );
    case 'painting_espresso_art':
      return (
        <svg viewBox="0 0 110 70" className={className} aria-hidden="true">
          <rect x="6" y="10" width="28" height="48" rx="2" fill="#F9F4EA" stroke="#7C5A40" strokeWidth="3" />
          <rect x="41" y="10" width="28" height="48" rx="2" fill="#F9F4EA" stroke="#7C5A40" strokeWidth="3" />
          <rect x="76" y="10" width="28" height="48" rx="2" fill="#F9F4EA" stroke="#7C5A40" strokeWidth="3" />
          <circle cx="20" cy="34" r="7" fill="#C88A4B" opacity="0.7" />
          <circle cx="55" cy="34" r="8" fill="#6E8B74" opacity="0.8" />
          <circle cx="90" cy="34" r="7" fill="#8B5A2B" opacity="0.7" />
        </svg>
      );
    case 'rug_woven':
      return (
        <svg viewBox="0 0 140 50" className={className} aria-hidden="true">
          <ellipse cx="70" cy="25" rx="60" ry="18" fill="#E6D5BF" stroke="#A68B6D" strokeWidth="2" />
          <ellipse cx="70" cy="25" rx="44" ry="12" fill="none" stroke="#C88A4B" strokeWidth="2" strokeDasharray="5 4" />
        </svg>
      );
    case 'rug_sage_medallion':
      return (
        <svg viewBox="0 0 140 50" className={className} aria-hidden="true">
          <rect x="12" y="8" width="116" height="34" rx="8" fill="#829D87" stroke="#4B6350" strokeWidth="2" />
          <rect x="20" y="13" width="100" height="24" rx="5" fill="none" stroke="#F4EFE6" strokeWidth="1.8" />
          <ellipse cx="70" cy="25" rx="18" ry="8" fill="#E9DEC8" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill="#E8D8C2" stroke="#4B3628" strokeWidth="2" />
        </svg>
      );
  }
};

export const CafeRoomBackdrop: React.FC<{ themeId: CafeThemeId }> = ({ themeId }) => {
  const palette = CAFE_THEMES[themeId] || CAFE_THEMES.minimalist;
  const ink = '#462E1F';

  return (
    <svg
      viewBox="0 0 900 500"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`wall-${themeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.wallTop} />
          <stop offset="100%" stopColor={palette.wallBottom} />
        </linearGradient>
        <linearGradient id={`floor-${themeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.floorDark} />
          <stop offset="18%" stopColor={palette.floorLight} />
          <stop offset="100%" stopColor={palette.floorDark} />
        </linearGradient>
        <linearGradient id={`sun-${themeId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFCEB" stopOpacity="0.46" />
          <stop offset="65%" stopColor="#FFF7DC" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#FFF7DC" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`sky-${themeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.windowGlow} />
          <stop offset="100%" stopColor="#E6EFE0" />
        </linearGradient>
      </defs>

      {/* Main Plaster Wall */}
      <rect x="0" y="0" width="900" height="316" fill={`url(#wall-${themeId})`} />

      {/* Soft Architectural Wall Stripes / Plaster Depth */}
      {[120, 260, 400, 540, 680, 820].map((wx) => (
        <line
          key={wx}
          x1={wx}
          y1="18"
          x2={wx}
          y2="230"
          stroke={palette.trim}
          strokeOpacity="0.12"
          strokeWidth="2"
        />
      ))}

      {/* Subtle Arched Alcove Molding behind Center Bar */}
      <path
        d="M 275 234 V 102 A 175 110 0 0 1 625 102 V 234"
        fill={palette.wallTop}
        fillOpacity="0.52"
        stroke={palette.trim}
        strokeOpacity="0.32"
        strokeWidth="3"
      />

      {/* Theme-Specific Architectural Right Nook */}
      {themeId === 'vintage' && (
        <g opacity="0.55">
          {[0, 1, 2, 3, 4, 5, 6].map((row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={775 + col * 42 + (row % 2) * 18}
                y={34 + row * 28}
                width="36"
                height="20"
                rx="2"
                fill="#C48B6B"
                fillOpacity="0.32"
                stroke="#8F5E44"
                strokeOpacity="0.28"
                strokeWidth="1.2"
              />
            ))
          )}
        </g>
      )}
      {themeId === 'garden' && (
        <g opacity="0.42">
          <path d="M 760 18 Q 810 80 865 40" stroke="#5A7A60" strokeWidth="2.5" fill="none" />
          <ellipse cx="785" cy="48" rx="9" ry="5" fill="#7D9E7F" transform="rotate(-25 785 48)" />
          <ellipse cx="818" cy="58" rx="8" ry="5" fill="#6E8F72" transform="rotate(20 818 58)" />
          <ellipse cx="848" cy="46" rx="9" ry="5" fill="#7D9E7F" transform="rotate(-15 848 46)" />
        </g>
      )}

      {/* Upper Ceiling Cornice & Wooden Beam */}
      <rect x="0" y="0" width="900" height="16" fill={palette.windowFrame} />
      <rect x="0" y="16" width="900" height="5" fill={palette.trim} />
      <line x1="0" y1="21" x2="900" y2="21" stroke={ink} strokeOpacity="0.45" strokeWidth="2" />

      {/* Left Sunlit Paned Café Window with Leafy Street View */}
      <g>
        {/* Exterior view clipped inside window */}
        <rect x="40" y="38" width="176" height="184" rx="4" fill={`url(#sky-${themeId})`} />
        {/* Soft sunlit street trees outside */}
        <ellipse cx="78" cy="128" rx="42" ry="54" fill="#BDD2B0" fillOpacity="0.72" />
        <ellipse cx="145" cy="142" rx="46" ry="48" fill="#A9C49B" fillOpacity="0.68" />
        <rect x="155" y="156" width="54" height="66" fill="#E8D7BE" fillOpacity="0.65" />
        <rect x="40" y="192" width="176" height="30" fill="#D4C2A6" fillOpacity="0.55" />
        {/* Diagonal window glass shimmer */}
        <polygon points="56,42 96,42 52,162 40,162" fill="#FFFFFF" fillOpacity="0.38" />
        <polygon points="116,42 138,42 84,186 64,186" fill="#FFFFFF" fillOpacity="0.28" />

        {/* Wooden window frame & mullions */}
        <rect
          x="38"
          y="36"
          width="180"
          height="188"
          rx="5"
          fill="none"
          stroke={palette.windowFrame}
          strokeWidth="8"
        />
        <rect
          x="38"
          y="36"
          width="180"
          height="188"
          rx="5"
          fill="none"
          stroke={ink}
          strokeOpacity="0.65"
          strokeWidth="2"
        />
        <line x1="128" y1="38" x2="128" y2="222" stroke={palette.windowFrame} strokeWidth="5" />
        <line x1="40" y1="102" x2="216" y2="102" stroke={palette.windowFrame} strokeWidth="4.5" />
        <line x1="40" y1="164" x2="216" y2="164" stroke={palette.windowFrame} strokeWidth="4.5" />

        {/* Wooden Window Sill + Two Little Herb Pots */}
        <rect
          x="30"
          y="219"
          width="196"
          height="11"
          rx="3"
          fill={palette.floorLight}
          stroke={ink}
          strokeOpacity="0.7"
          strokeWidth="2"
        />
        {/* Left herb pot on sill */}
        <ellipse cx="64" cy="204" rx="10" ry="7" fill="#6F946E" stroke={ink} strokeWidth="1.4" />
        <polygon points="56,207 72,207 69,219 59,219" fill="#C97F5A" stroke={ink} strokeWidth="1.4" />
        {/* Right succulent pot on sill */}
        <ellipse cx="186" cy="206" rx="9" ry="6" fill="#82A784" stroke={ink} strokeWidth="1.4" />
        <polygon points="179,208 193,208 191,219 181,219" fill="#F2EAD9" stroke={ink} strokeWidth="1.4" />
      </g>

      {/* Beveled Timber Wainscoting Panels */}
      <rect x="0" y="232" width="900" height="84" fill={palette.wainscot} />
      <rect x="0" y="229" width="900" height="7" fill={palette.trim} stroke={ink} strokeOpacity="0.45" strokeWidth="1.5" />
      {[20, 128, 236, 344, 452, 560, 668, 776].map((px) => (
        <g key={px}>
          <rect
            x={px}
            y="244"
            width="90"
            height="58"
            rx="3"
            fill={palette.wallBottom}
            fillOpacity="0.28"
            stroke={palette.trim}
            strokeWidth="2"
          />
          <rect
            x={px + 5}
            y="249"
            width="80"
            height="48"
            rx="2"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
        </g>
      ))}

      {/* Baseboard Shadow & Perspective Hardwood Floorboards */}
      <rect x="0" y="316" width="900" height="184" fill={`url(#floor-${themeId})`} />
      <rect x="0" y="313" width="900" height="6" fill={palette.trim} stroke={ink} strokeOpacity="0.55" strokeWidth="1.5" />

      {/* Horizontal Floor Plank Seams */}
      {[334, 360, 392, 430, 472].map((fy) => (
        <line
          key={fy}
          x1="0"
          y1={fy}
          x2="900"
          y2={fy}
          stroke={ink}
          strokeOpacity="0.16"
          strokeWidth="1.6"
        />
      ))}

      {/* Perspective Vertical Floor Lines converging gently toward café vanishing point */}
      {[-120, 40, 190, 330, 450, 570, 710, 860, 1020].map((fx) => {
        const topX = 450 + (fx - 450) * 0.56;
        return (
          <line
            key={fx}
            x1={topX}
            y1="319"
            x2={fx}
            y2="500"
            stroke={ink}
            strokeOpacity="0.14"
            strokeWidth="1.5"
          />
        );
      })}

      {/* Volumetric Golden Sunbeams Sweeping from Window */}
      <polygon points="40,222 216,222 430,500 95,500" fill={`url(#sun-${themeId})`} />
      <polygon points="40,40 216,130 330,315 100,315" fill={`url(#sun-${themeId})`} opacity="0.55" />
    </svg>
  );
};
