import { KitchenIngredient, KitchenOrder } from '../types/game';

export const KITCHEN_INGREDIENTS: KitchenIngredient[] = [
  // STEP 1: BASES (Drinks & Food Vessels)
  {
    id: 'base_glass',
    name: 'Chilled Tall Glass',
    slot: 'base',
    color: '#E6F1EC',
    accentColor: '#6E8B74',
    description: 'For iced teas, sparkling tonics & cold brews',
  },
  {
    id: 'base_mug',
    name: 'Warm Ceramic Cup',
    slot: 'base',
    color: '#F5ECE0',
    accentColor: '#8B6240',
    description: 'For lattes, espresso & herbal infusions',
  },
  {
    id: 'base_brioche',
    name: 'Toasted Brioche Bun',
    slot: 'base',
    color: '#E5B26B',
    accentColor: '#8B5A2B',
    description: 'Soft golden bun for savoury burgers',
  },
  {
    id: 'base_donut',
    name: 'Artisanal Donut Ring',
    slot: 'base',
    color: '#E6BC7B',
    accentColor: '#9D6A35',
    description: 'Fluffy hand-proofed ring for sweet glazes',
  },
  {
    id: 'base_pastry',
    name: 'Flaky Butter Pastry',
    slot: 'base',
    color: '#DFAA68',
    accentColor: '#7A4E28',
    description: 'Crisp laminated crust for tarts & croissants',
  },

  // STEP 2: CORE FLAVOUR / FILLING
  {
    id: 'core_tea',
    name: 'Steeped Black Tea',
    slot: 'core',
    color: '#C77A3B',
    accentColor: '#7A421A',
    description: 'Crisp amber tea base',
  },
  {
    id: 'core_espresso',
    name: 'Rich Espresso Shot',
    slot: 'core',
    color: '#5C3722',
    accentColor: '#3A2114',
    description: 'Bold, aromatic roasted coffee',
  },
  {
    id: 'core_matcha',
    name: 'Uji Matcha Whisk',
    slot: 'core',
    color: '#719A5E',
    accentColor: '#486839',
    description: 'Earthy ceremonial green tea',
  },
  {
    id: 'core_chamomile',
    name: 'Chamomile Blossoms',
    slot: 'core',
    color: '#EBD078',
    accentColor: '#A6832A',
    description: 'Caffeine-free soothing herbal steep',
  },
  {
    id: 'core_beef_patty',
    name: 'Succulent Herb Patty',
    slot: 'core',
    color: '#7B4631',
    accentColor: '#4E2A1B',
    description: 'Seared savoury grilled patty',
  },
  {
    id: 'core_crispy_chicken',
    name: 'Crispy Spiced Cutlet',
    slot: 'core',
    color: '#D49446',
    accentColor: '#8E5A1E',
    description: 'Golden crunchy savoury fillet',
  },
  {
    id: 'core_custard',
    name: 'Silky Vanilla Cream',
    slot: 'core',
    color: '#F7E9C6',
    accentColor: '#C5A360',
    description: 'Velvety pastry custard & cream',
  },
  {
    id: 'core_cocoa_fudge',
    name: 'Dark Cocoa Fudge',
    slot: 'core',
    color: '#5B3427',
    accentColor: '#361D15',
    description: 'Decadent bittersweet chocolate layer',
  },

  // STEP 3: FINISH / TOPPING / GARNISH
  {
    id: 'finish_lemon_ice',
    name: 'Citrus Slice & Ice',
    slot: 'finish',
    color: '#F4D45F',
    accentColor: '#5A7A60',
    description: 'Zesty lemon tang over crystal ice',
  },
  {
    id: 'finish_tonic_sparkle',
    name: 'Effervescent Tonic',
    slot: 'finish',
    color: '#DCEEE6',
    accentColor: '#5A7A60',
    description: 'Crisp sparkling botanical fizz',
  },
  {
    id: 'finish_oat_foam',
    name: 'Velvety Oat Foam',
    slot: 'finish',
    color: '#FBF5EA',
    accentColor: '#C88A4B',
    description: 'Mellow plant-based microfoam & honey',
  },
  {
    id: 'finish_caramel',
    name: 'Caramel Drizzle',
    slot: 'finish',
    color: '#D1843E',
    accentColor: '#8A4E1A',
    description: 'Balanced toasted caramel swirl',
  },
  {
    id: 'finish_greens_cheese',
    name: 'Crisp Greens & Cheddar',
    slot: 'finish',
    color: '#6C9A5D',
    accentColor: '#E8B34A',
    description: 'Fresh lettuce, cheddar & smoky glaze',
  },
  {
    id: 'finish_pistachio',
    name: 'Matcha Glaze & Pistachio',
    slot: 'finish',
    color: '#7CA46A',
    accentColor: '#486839',
    description: 'Glossy tea glaze with crunchy nuts',
  },
  {
    id: 'finish_berries',
    name: 'Tart Berry Garnish',
    slot: 'finish',
    color: '#B84B59',
    accentColor: '#5D4C73',
    description: 'Fresh raspberries & toasted almonds',
  },
  {
    id: 'finish_pure',
    name: 'Pure Unsweetened Finish',
    slot: 'finish',
    color: '#E8DFCE',
    accentColor: '#6F5643',
    description: 'Clean finish with zero cloying syrup',
  },
];

export const INGREDIENT_MAP: Record<string, KitchenIngredient> = Object.fromEntries(
  KITCHEN_INGREDIENTS.map((i) => [i.id, i])
);

export const KITCHEN_ORDERS: KitchenOrder[] = [
  // DRINKS
  {
    id: 'k_lemon_tea',
    category: 'drink',
    dishName: 'Zesty Lemon Iced Tea',
    cefr: 'B2',
    customerId: 'aisyah',
    prompt:
      'I would appreciate a chilled beverage with a subtle citrus undertone—something refreshing rather than excessively sweet.',
    requiredBase: 'base_glass',
    requiredCore: 'core_tea',
    requiredFinish: 'finish_lemon_ice',
    vocabIds: ['subtle', 'citrus', 'undertone', 'excessively'],
    highlightWords: ['subtle', 'citrus', 'undertone', 'excessively'],
    explanation:
      'Chilled glass + steeped black tea + citrus slice & ice gives crisp lemon refreshment without cloying syrup.',
  },
  {
    id: 'k_espresso',
    category: 'drink',
    dishName: 'Robust Hot Espresso',
    cefr: 'B2',
    customerId: 'daniel',
    prompt:
      'Exam revision kept me up all night! Brew me something invigorating and robust in a warm cup—zero milk or cloying syrup.',
    requiredBase: 'base_mug',
    requiredCore: 'core_espresso',
    requiredFinish: 'finish_pure',
    vocabIds: ['invigorating', 'robust', 'cloying'],
    highlightWords: ['invigorating', 'robust', 'cloying'],
    explanation:
      'Warm ceramic cup + rich espresso shot + pure unsweetened finish produces a bold, brisk caffeine boost.',
  },
  {
    id: 'k_cold_brew_tonic',
    category: 'drink',
    dishName: 'Cold Brew Espresso Tonic',
    cefr: 'C1',
    customerId: 'daniel',
    prompt:
      'Craft an effervescent chilled coffee over sparkling botanicals to rejuvenate me on this humid afternoon.',
    requiredBase: 'base_glass',
    requiredCore: 'core_espresso',
    requiredFinish: 'finish_tonic_sparkle',
    vocabIds: ['effervescent', 'rejuvenate'],
    highlightWords: ['effervescent', 'rejuvenate'],
    explanation:
      'Chilled glass + espresso shot + effervescent tonic delivers sparkling, crisp energy.',
  },
  {
    id: 'k_matcha_latte',
    category: 'drink',
    dishName: 'Velvety Matcha Oat Latte',
    cefr: 'B2+',
    customerId: 'dr_faridah',
    prompt:
      'I feel ambivalent about coffee this late—could you whisk authentic Japanese green tea topped with sustainable, velvety oat foam?',
    requiredBase: 'base_mug',
    requiredCore: 'core_matcha',
    requiredFinish: 'finish_oat_foam',
    vocabIds: ['ambivalent', 'authentic', 'sustainable', 'velvety'],
    highlightWords: ['ambivalent', 'authentic', 'sustainable', 'velvety'],
    explanation:
      'Warm cup + Uji matcha whisk + velvety oat foam balances earthy green tea with creamy plant milk.',
  },
  {
    id: 'k_chamomile',
    category: 'drink',
    dishName: 'Tranquil Chamomile Infusion',
    cefr: 'B2+',
    customerId: 'priya',
    prompt:
      'I am rather fastidious before evening seminars: prepare a tranquil, caffeine-free herbal steep to alleviate tension—keep it pure.',
    requiredBase: 'base_mug',
    requiredCore: 'core_chamomile',
    requiredFinish: 'finish_pure',
    vocabIds: ['fastidious', 'tranquil', 'alleviate'],
    highlightWords: ['fastidious', 'tranquil', 'alleviate'],
    explanation:
      'Warm cup + chamomile blossoms + pure finish creates a calm, naturally caffeine-free infusion.',
  },
  {
    id: 'k_caramel_macchiato',
    category: 'drink',
    dishName: 'Warm Caramel Macchiato',
    cefr: 'B2+',
    customerId: 'aisyah',
    prompt:
      'Give me a palatable warm espresso drink finished with a subtle ribbon of toasted caramel—balanced rather than astringent.',
    requiredBase: 'base_mug',
    requiredCore: 'core_espresso',
    requiredFinish: 'finish_caramel',
    vocabIds: ['palatable', 'subtle', 'astringent'],
    highlightWords: ['palatable', 'subtle', 'astringent'],
    explanation:
      'Warm cup + espresso + caramel drizzle softens espresso bitterness into a smooth, balanced treat.',
  },

  // BURGERS (Savory Café Kitchen!)
  {
    id: 'k_herb_burger',
    category: 'burger',
    dishName: 'Succulent Herb Brioche Burger',
    cefr: 'C1',
    customerId: 'daniel',
    prompt:
      'After three sweet pastries, I crave something substantial and savoury: a succulent herb patty on toasted brioche with wholesome crisp greens and cheddar.',
    requiredBase: 'base_brioche',
    requiredCore: 'core_beef_patty',
    requiredFinish: 'finish_greens_cheese',
    vocabIds: ['substantial', 'savoury', 'succulent', 'wholesome'],
    highlightWords: ['substantial', 'savoury', 'succulent', 'wholesome'],
    explanation:
      'Toasted brioche bun + succulent herb patty + crisp greens & cheddar builds a hearty, savoury café burger.',
  },
  {
    id: 'k_crispy_chicken_burger',
    category: 'burger',
    dishName: 'Crispy Spiced Chicken Burger',
    cefr: 'B2+',
    customerId: 'aisyah',
    prompt:
      'A plain bun feels inadequate before debate practice! Grill me a flaky, crunchy spiced cutlet on brioche topped with fresh greens and cheese.',
    requiredBase: 'base_brioche',
    requiredCore: 'core_crispy_chicken',
    requiredFinish: 'finish_greens_cheese',
    vocabIds: ['inadequate', 'savoury', 'wholesome'],
    highlightWords: ['inadequate'],
    explanation:
      'Brioche bun + crispy spiced cutlet + crisp greens & cheddar gives satisfying crunch and savoury balance.',
  },
  {
    id: 'k_pure_brioche_burger',
    category: 'burger',
    dishName: 'Minimalist Seared Herb Burger',
    cefr: 'C1',
    customerId: 'dr_faridah',
    prompt:
      'I prefer an unobtrusive, clean lunch: a succulent seared herb patty inside toasted brioche with a pure finish—no heavy melted cheese today.',
    requiredBase: 'base_brioche',
    requiredCore: 'core_beef_patty',
    requiredFinish: 'finish_pure',
    vocabIds: ['unobtrusive', 'succulent', 'savoury'],
    highlightWords: ['unobtrusive', 'succulent'],
    explanation:
      'Brioche bun + herb patty + pure finish keeps the meal clean and understated without heavy cheese.',
  },

  // DONUTS (Artisanal Bakery!)
  {
    id: 'k_matcha_donut',
    category: 'donut',
    dishName: 'Artisanal Matcha Pistachio Donut',
    cefr: 'C1',
    customerId: 'hana',
    prompt:
      'While sketching, I’d love an artisanal ring coated in earthy green tea custard and finished with glossy matcha glaze and crunchy pistachio garnish.',
    requiredBase: 'base_donut',
    requiredCore: 'core_matcha',
    requiredFinish: 'finish_pistachio',
    vocabIds: ['artisanal', 'glazed', 'garnish'],
    highlightWords: ['artisanal', 'glazed', 'garnish'],
    explanation:
      'Artisanal donut ring + Uji matcha + matcha glaze & pistachio garnish celebrates delicate green tea craft.',
  },
  {
    id: 'k_cocoa_caramel_donut',
    category: 'donut',
    dishName: 'Indulgent Cocoa Caramel Donut',
    cefr: 'B2+',
    customerId: 'daniel',
    prompt:
      'I finished my lab report! Celebrate with an indulgent chocolate-fudge donut ring crowned with warm toasted caramel drizzle.',
    requiredBase: 'base_donut',
    requiredCore: 'core_cocoa_fudge',
    requiredFinish: 'finish_caramel',
    vocabIds: ['indulgent', 'decadent'],
    highlightWords: ['indulgent'],
    explanation:
      'Donut ring + dark cocoa fudge + caramel drizzle creates a rich, celebratory dessert.',
  },
  {
    id: 'k_berry_donut',
    category: 'donut',
    dishName: 'Tart Berry Cream Donut',
    cefr: 'B2',
    customerId: 'priya',
    prompt:
      'I find plain sugar rings cloying—please fill a soft donut ring with silky vanilla cream and add a bright, tart berry garnish.',
    requiredBase: 'base_donut',
    requiredCore: 'core_custard',
    requiredFinish: 'finish_berries',
    vocabIds: ['cloying', 'tart', 'garnish'],
    highlightWords: ['cloying', 'tart', 'garnish'],
    explanation:
      'Donut ring + silky vanilla cream + tart berry garnish cuts sweetness with lively fruit acidity.',
  },
  {
    id: 'k_zesty_donut',
    category: 'donut',
    dishName: 'Zesty Citrus Glazed Donut',
    cefr: 'B2+',
    customerId: 'hana',
    prompt:
      'Pair a delicate vanilla-cream donut ring with a zesty citrus finish so the flavour stays bright and refreshing.',
    requiredBase: 'base_donut',
    requiredCore: 'core_custard',
    requiredFinish: 'finish_lemon_ice',
    vocabIds: ['zesty', 'citrus', 'glazed'],
    highlightWords: ['zesty'],
    explanation:
      'Donut ring + silky cream + bright citrus zest keeps the sweet pastry crisp and lively.',
  },

  // PASTRIES
  {
    id: 'k_berry_tart',
    category: 'pastry',
    dishName: 'Tart Berry Custard Pastry',
    cefr: 'B2',
    customerId: 'aisyah',
    prompt:
      'Bake me a golden, flaky pastry shell filled with silky vanilla cream and a lively, tart berry garnish.',
    requiredBase: 'base_pastry',
    requiredCore: 'core_custard',
    requiredFinish: 'finish_berries',
    vocabIds: ['flaky', 'tart', 'garnish'],
    highlightWords: ['flaky', 'tart', 'garnish'],
    explanation:
      'Flaky butter pastry + silky vanilla cream + tart berry garnish delivers crisp layers and bright fruit.',
  },
  {
    id: 'k_cocoa_tart',
    category: 'pastry',
    dishName: 'Decadent Cocoa Caramel Tart',
    cefr: 'B2+',
    customerId: 'dr_faridah',
    prompt:
      'After a strenuous lecture, a decadent dark cocoa tart in flaky butter pastry drizzled with caramel sounds quintessential.',
    requiredBase: 'base_pastry',
    requiredCore: 'core_cocoa_fudge',
    requiredFinish: 'finish_caramel',
    vocabIds: ['strenuous', 'decadent', 'flaky', 'quintessential'],
    highlightWords: ['strenuous', 'decadent', 'flaky', 'quintessential'],
    explanation:
      'Flaky butter pastry + dark cocoa fudge + caramel drizzle turns classic patisserie into pure indulgence.',
  },
  {
    id: 'k_matcha_pastry',
    category: 'pastry',
    dishName: 'Matcha Pistachio Mille-Feuille',
    cefr: 'C1',
    customerId: 'hana',
    prompt:
      'I’d adore a meticulous French-meets-Kyoto pastry: flaky butter layers infused with Uji matcha and a nutty pistachio garnish.',
    requiredBase: 'base_pastry',
    requiredCore: 'core_matcha',
    requiredFinish: 'finish_pistachio',
    vocabIds: ['meticulous', 'artisanal', 'garnish'],
    highlightWords: ['meticulous', 'garnish'],
    explanation:
      'Flaky butter pastry + Uji matcha + pistachio garnish bridges French lamination and Japanese tea.',
  },
];
