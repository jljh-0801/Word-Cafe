import { CefrLevel } from '../types/game';
import { VOCAB_MAP } from './vocabBank';

export type BistroRecipeId =
  | 'herb_burger'
  | 'chicken_deluxe'
  | 'matcha_donut'
  | 'berry_donut'
  | 'crispy_fries';

export type BistroDrinkId = 'lemon_tea' | 'matcha_latte' | 'espresso';

export type CookableId = 'raw_beef' | 'raw_chicken' | 'raw_bun' | 'raw_donut';

export type CookedId =
  | 'cooked_beef'
  | 'cooked_chicken'
  | 'toasted_bun'
  | 'glazed_donut';

export type ColdIngredientId =
  | 'lettuce'
  | 'tomato'
  | 'cheese'
  | 'matcha_cream'
  | 'berry_compote'
  | 'fries';

export type PlateIngredient = CookedId | ColdIngredientId;

export interface RecipeDefinition {
  id: BistroRecipeId;
  name: string;
  price: number;
  tagline: string;
  steps: string[];
  accentColor: string;
}

export interface DrinkDefinition {
  id: BistroDrinkId;
  name: string;
  price: number;
  tagline: string;
  color: string;
  highlight: string;
}

export const RECIPES: Record<BistroRecipeId, RecipeDefinition> = {
  herb_burger: {
    id: 'herb_burger',
    name: 'Herb Cheeseburger',
    price: 22,
    tagline: 'Toasted brioche bun with seared beef patty & melted cheddar',
    steps: ['Press Brioche Bun', 'Grill Beef Patty', 'Add Cheddar Cheese'],
    accentColor: '#D97706',
  },
  chicken_deluxe: {
    id: 'chicken_deluxe',
    name: 'Crispy Chicken Burger',
    price: 24,
    tagline: 'Toasted brioche bun with grilled chicken, crisp greens & tomato',
    steps: ['Press Brioche Bun', 'Grill Chicken Fillet', 'Add Lettuce + Tomato'],
    accentColor: '#EA580C',
  },
  matcha_donut: {
    id: 'matcha_donut',
    name: 'Artisanal Matcha Donut',
    price: 18,
    tagline: 'Warm toasted donut ring coated with earthy matcha & pistachio',
    steps: ['Press Donut Dough', 'Add Matcha & Pistachio'],
    accentColor: '#5A7A60',
  },
  berry_donut: {
    id: 'berry_donut',
    name: 'Tart Berry Donut',
    price: 18,
    tagline: 'Warm toasted donut ring topped with lively tart berry glaze',
    steps: ['Press Donut Dough', 'Add Tart Berries'],
    accentColor: '#B84B59',
  },
  crispy_fries: {
    id: 'crispy_fries',
    name: 'Golden Crispy Fries',
    price: 12,
    tagline: 'Hot, crunchy salted fries served in a bistro basket',
    steps: ['Plate Crispy Fries'],
    accentColor: '#CA8A04',
  },
};

export const DRINKS: Record<BistroDrinkId, DrinkDefinition> = {
  lemon_tea: {
    id: 'lemon_tea',
    name: 'Iced Lemon Tea',
    price: 10,
    tagline: 'Refreshing chilled tea with a subtle citrus undertone',
    color: '#D97706',
    highlight: '#FDE68A',
  },
  matcha_latte: {
    id: 'matcha_latte',
    name: 'Matcha Oat Latte',
    price: 12,
    tagline: 'Earthy Japanese green tea with velvety oat foam',
    color: '#5A7A60',
    highlight: '#D1FAE5',
  },
  espresso: {
    id: 'espresso',
    name: 'Hot Espresso',
    price: 9,
    tagline: 'Bold, invigorating dark-roast shot with zero sugar',
    color: '#4E2A1B',
    highlight: '#D6B79C',
  },
};

export const INGREDIENT_LABELS: Record<PlateIngredient, string> = {
  cooked_beef: 'Seared Beef',
  cooked_chicken: 'Grilled Chicken',
  toasted_bun: 'Toasted Bun',
  glazed_donut: 'Warm Donut',
  lettuce: 'Crisp Greens',
  tomato: 'Sliced Tomato',
  cheese: 'Cheddar Cheese',
  matcha_cream: 'Matcha Glaze',
  berry_compote: 'Tart Berries',
  fries: 'Crispy Fries',
};

function countIngredients(list: PlateIngredient[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of list) {
    counts[item] = (counts[item] || 0) + 1;
  }
  return counts;
}

export function identifyPlate(ingredients: PlateIngredient[]): BistroRecipeId | null {
  if (ingredients.length === 0) return null;
  const c = countIngredients(ingredients);
  if (c.fries && ingredients.length === 1) return 'crispy_fries';
  if (c.glazed_donut && c.berry_compote) return 'berry_donut';
  if (c.glazed_donut) return 'matcha_donut';
  if (c.toasted_bun && c.cooked_chicken) return 'chicken_deluxe';
  if (c.toasted_bun && c.cooked_beef) return 'herb_burger';
  return null;
}

export interface PlateEvaluation {
  matchedRecipe: BistroRecipeId | null;
  matchQuality: 'EXACT' | 'PARTIAL' | 'WRONG';
  reason?: string;
}

export function evaluatePlateForOrder(
  ingredients: PlateIngredient[],
  expectedDish: BistroRecipeId | null
): PlateEvaluation {
  if (!expectedDish) {
    return {
      matchedRecipe: identifyPlate(ingredients),
      matchQuality: 'WRONG',
      reason: 'only_wanted_drink',
    };
  }
  const c = countIngredients(ingredients);
  const identified = identifyPlate(ingredients);

  if (expectedDish === 'herb_burger') {
    const ok = (c.toasted_bun || 0) >= 1 && (c.cooked_beef || 0) >= 1 && (c.cheese || 0) >= 1;
    const wrong = (c.cooked_chicken || 0) > 0 || (c.glazed_donut || 0) > 0;
    if (ok && !wrong) return { matchedRecipe: 'herb_burger', matchQuality: 'EXACT' };
    if ((c.toasted_bun || 0) >= 1 && (c.cooked_beef || 0) >= 1 && !wrong) {
      return {
        matchedRecipe: 'herb_burger',
        matchQuality: 'PARTIAL',
        reason: 'Missing melted cheddar cheese!',
      };
    }
    return { matchedRecipe: identified, matchQuality: 'WRONG', reason: 'wrong_burger' };
  }

  if (expectedDish === 'chicken_deluxe') {
    const ok =
      (c.toasted_bun || 0) >= 1 &&
      (c.cooked_chicken || 0) >= 1 &&
      (c.lettuce || 0) >= 1 &&
      (c.tomato || 0) >= 1;
    const wrong = (c.cooked_beef || 0) > 0 || (c.glazed_donut || 0) > 0;
    if (ok && !wrong) return { matchedRecipe: 'chicken_deluxe', matchQuality: 'EXACT' };
    if ((c.toasted_bun || 0) >= 1 && (c.cooked_chicken || 0) >= 1 && !wrong) {
      return {
        matchedRecipe: 'chicken_deluxe',
        matchQuality: 'PARTIAL',
        reason: 'Needed crisp greens and sliced tomato!',
      };
    }
    return { matchedRecipe: identified, matchQuality: 'WRONG', reason: 'wrong_chicken' };
  }

  if (expectedDish === 'matcha_donut') {
    const ok = (c.glazed_donut || 0) >= 1 && (c.matcha_cream || 0) >= 1;
    const wrong =
      (c.berry_compote || 0) > 0 ||
      (c.cooked_beef || 0) > 0 ||
      (c.cooked_chicken || 0) > 0 ||
      (c.toasted_bun || 0) > 0;
    if (ok && !wrong) return { matchedRecipe: 'matcha_donut', matchQuality: 'EXACT' };
    if ((c.glazed_donut || 0) >= 1 && !wrong) {
      return {
        matchedRecipe: 'matcha_donut',
        matchQuality: 'PARTIAL',
        reason: 'Forgot the matcha pistachio glaze!',
      };
    }
    return { matchedRecipe: identified, matchQuality: 'WRONG', reason: 'wrong_donut' };
  }

  if (expectedDish === 'berry_donut') {
    const ok = (c.glazed_donut || 0) >= 1 && (c.berry_compote || 0) >= 1;
    const wrong =
      (c.matcha_cream || 0) > 0 ||
      (c.cooked_beef || 0) > 0 ||
      (c.cooked_chicken || 0) > 0 ||
      (c.toasted_bun || 0) > 0;
    if (ok && !wrong) return { matchedRecipe: 'berry_donut', matchQuality: 'EXACT' };
    if ((c.glazed_donut || 0) >= 1 && !wrong) {
      return {
        matchedRecipe: 'berry_donut',
        matchQuality: 'PARTIAL',
        reason: 'Needed the tart berry garnish!',
      };
    }
    return { matchedRecipe: identified, matchQuality: 'WRONG', reason: 'wrong_donut' };
  }

  if (expectedDish === 'crispy_fries') {
    if ((c.fries || 0) >= 1 && ingredients.length === 1) {
      return { matchedRecipe: 'crispy_fries', matchQuality: 'EXACT' };
    }
    if ((c.fries || 0) >= 1) {
      return {
        matchedRecipe: 'crispy_fries',
        matchQuality: 'PARTIAL',
        reason: 'Just plain crispy fries!',
      };
    }
    return { matchedRecipe: identified, matchQuality: 'WRONG', reason: 'wrong_fries' };
  }

  return { matchedRecipe: identified, matchQuality: 'WRONG', reason: 'general' };
}

export interface VocabClueLink {
  vocabId: string;
  phrase: string;
}

export interface BistroScenario {
  id: string;
  customerId: string;
  customerName: string;
  cefr: CefrLevel;
  dish: BistroRecipeId | null;
  drink: BistroDrinkId | null;
  dialogue: string;
  clarifyReply: string;
  clues: VocabClueLink[];
  vocabIds: string[];
  wrongFeedback: string;
}

export const BISTRO_SCENARIOS: BistroScenario[] = [
  {
    id: 'b_lemon_tea',
    customerId: 'aisyah',
    customerName: 'Aisyah',
    cefr: 'B2',
    dish: null,
    drink: 'lemon_tea',
    dialogue:
      'I would appreciate a chilled beverage with a subtle citrus undertone—something refreshing rather than excessively sweet.',
    clarifyReply: 'Just brew Iced Lemon Tea from the right-hand dispenser and serve it to me!',
    clues: [
      { vocabId: 'subtle', phrase: 'subtle' },
      { vocabId: 'citrus', phrase: 'citrus' },
      { vocabId: 'undertone', phrase: 'undertone' },
      { vocabId: 'excessively', phrase: 'excessively' },
    ],
    vocabIds: ['subtle', 'citrus', 'undertone', 'excessively'],
    wrongFeedback: 'I asked for something chilled with a subtle citrus undertone!',
  },
  {
    id: 'b_herb_burger',
    customerId: 'daniel',
    customerName: 'Daniel',
    cefr: 'C1',
    dish: 'herb_burger',
    drink: null,
    dialogue:
      'After hours of revision, I crave something substantial and savoury: a succulent grilled beef patty on toasted brioche with cheddar.',
    clarifyReply: 'Toast a brioche bun in the press, grill beef on the iron grill, and top with cheddar!',
    clues: [
      { vocabId: 'substantial', phrase: 'substantial' },
      { vocabId: 'savoury', phrase: 'savoury' },
      { vocabId: 'succulent', phrase: 'succulent' },
    ],
    vocabIds: ['substantial', 'savoury', 'succulent'],
    wrongFeedback: 'I need a succulent seared beef burger with cheddar, not that!',
  },
  {
    id: 'b_espresso_combo',
    customerId: 'daniel',
    customerName: 'Daniel',
    cefr: 'B2',
    dish: 'crispy_fries',
    drink: 'espresso',
    dialogue:
      'Keep me awake for tonight’s tutorial! Brew an invigorating, robust dark espresso—zero cloying syrup—plus crispy salted fries.',
    clarifyReply: 'Pour an Espresso shot and plate Crispy Fries from the cold tray!',
    clues: [
      { vocabId: 'invigorating', phrase: 'invigorating' },
      { vocabId: 'robust', phrase: 'robust' },
      { vocabId: 'cloying', phrase: 'cloying' },
    ],
    vocabIds: ['invigorating', 'robust', 'cloying'],
    wrongFeedback: 'Remember: bold, robust Espresso and Crispy Fries!',
  },
  {
    id: 'b_matcha_donut',
    customerId: 'hana',
    customerName: 'Hana',
    cefr: 'C1',
    dish: 'matcha_donut',
    drink: 'matcha_latte',
    dialogue:
      'While sketching, I’d adore an artisanal donut topped with glazed matcha and pistachio, paired with a velvety oat matcha latte.',
    clarifyReply: 'Press Donut Dough, add Matcha Glaze on a plate, and pour a Matcha Latte!',
    clues: [
      { vocabId: 'artisanal', phrase: 'artisanal' },
      { vocabId: 'glazed', phrase: 'glazed' },
      { vocabId: 'velvety', phrase: 'velvety' },
    ],
    vocabIds: ['artisanal', 'glazed', 'velvety'],
    wrongFeedback: 'I was hoping for the green tea Matcha Donut and Matcha Latte!',
  },
  {
    id: 'b_chicken_deluxe',
    customerId: 'aisyah',
    customerName: 'Aisyah',
    cefr: 'B2+',
    dish: 'chicken_deluxe',
    drink: 'lemon_tea',
    dialogue:
      'A plain snack feels inadequate before debate! Grill a savoury chicken fillet on toasted brioche with wholesome greens & tomato, plus lemon tea.',
    clarifyReply: 'Brioche bun + grilled chicken + lettuce + tomato on a plate, plus Iced Lemon Tea!',
    clues: [
      { vocabId: 'inadequate', phrase: 'inadequate' },
      { vocabId: 'savoury', phrase: 'savoury' },
      { vocabId: 'wholesome', phrase: 'wholesome' },
    ],
    vocabIds: ['inadequate', 'savoury', 'wholesome'],
    wrongFeedback: 'Check the grill—I asked for grilled chicken with greens & tomato!',
  },
  {
    id: 'b_berry_donut',
    customerId: 'priya',
    customerName: 'Priya',
    cefr: 'B2',
    dish: 'berry_donut',
    drink: null,
    dialogue:
      'Ordinary sugar pastries taste cloying to me; please prepare a warm donut finished with a bright, tart berry garnish.',
    clarifyReply: 'Press Donut Dough in the pastry press, then top with Tart Berries!',
    clues: [
      { vocabId: 'cloying', phrase: 'cloying' },
      { vocabId: 'tart', phrase: 'tart' },
      { vocabId: 'garnish', phrase: 'garnish' },
    ],
    vocabIds: ['cloying', 'tart', 'garnish'],
    wrongFeedback: 'I wanted the Tart Berry Donut—not heavy meat or matcha!',
  },
  {
    id: 'b_matcha_latte_only',
    customerId: 'dr_faridah',
    customerName: 'Dr. Faridah',
    cefr: 'B2+',
    dish: null,
    drink: 'matcha_latte',
    dialogue:
      'I feel ambivalent about coffee after noon; could you whisk authentic Japanese green tea with sustainable, velvety oat foam to alleviate fatigue?',
    clarifyReply: 'Tap the Matcha Oat Latte bay in the brewer and drag it to me!',
    clues: [
      { vocabId: 'ambivalent', phrase: 'ambivalent' },
      { vocabId: 'authentic', phrase: 'authentic' },
      { vocabId: 'sustainable', phrase: 'sustainable' },
      { vocabId: 'alleviate', phrase: 'alleviate' },
    ],
    vocabIds: ['ambivalent', 'authentic', 'sustainable', 'alleviate'],
    wrongFeedback: 'No coffee for me—just the Matcha Oat Latte please!',
  },
  {
    id: 'b_indulgent_combo',
    customerId: 'dr_faridah',
    customerName: 'Dr. Faridah',
    cefr: 'C1',
    dish: 'herb_burger',
    drink: 'espresso',
    dialogue:
      'After a strenuous lecture, an indulgent, succulent beef cheeseburger alongside a brisk, astringent espresso sounds quintessential.',
    clarifyReply: 'Toasted bun + seared beef + cheddar on a plate, plus Hot Espresso!',
    clues: [
      { vocabId: 'strenuous', phrase: 'strenuous' },
      { vocabId: 'indulgent', phrase: 'indulgent' },
      { vocabId: 'astringent', phrase: 'astringent' },
      { vocabId: 'quintessential', phrase: 'quintessential' },
    ],
    vocabIds: ['strenuous', 'indulgent', 'astringent', 'quintessential'],
    wrongFeedback: 'I need the Herb Cheeseburger and a bold Hot Espresso!',
  },
  {
    id: 'b_fries_tea',
    customerId: 'hana',
    customerName: 'Hana',
    cefr: 'B2+',
    dish: 'crispy_fries',
    drink: 'lemon_tea',
    dialogue:
      'Nothing overly elaborate—just a meticulous basket of crispy fries and an iced citrus tea to rejuvenate my focus.',
    clarifyReply: 'Plate Crispy Fries and pour an Iced Lemon Tea!',
    clues: [
      { vocabId: 'meticulous', phrase: 'meticulous' },
      { vocabId: 'citrus', phrase: 'citrus' },
      { vocabId: 'rejuvenate', phrase: 'rejuvenate' },
    ],
    vocabIds: ['meticulous', 'citrus', 'rejuvenate'],
    wrongFeedback: 'Keep it light—just Crispy Fries and Iced Lemon Tea!',
  },
  {
    id: 'b_berry_tea_combo',
    customerId: 'priya',
    customerName: 'Priya',
    cefr: 'C1',
    dish: 'berry_donut',
    drink: 'matcha_latte',
    dialogue:
      'I am quite fastidious about flavour contrast: pair a tart berry glazed donut with a tranquil, velvety matcha oat latte.',
    clarifyReply: 'Warm Donut + Tart Berries on a plate, plus a Matcha Oat Latte!',
    clues: [
      { vocabId: 'fastidious', phrase: 'fastidious' },
      { vocabId: 'tart', phrase: 'tart' },
      { vocabId: 'tranquil', phrase: 'tranquil' },
      { vocabId: 'velvety', phrase: 'velvety' },
    ],
    vocabIds: ['fastidious', 'tart', 'tranquil', 'velvety'],
    wrongFeedback: 'I ordered the Tart Berry Donut with a calm Matcha Oat Latte!',
  },
];

// ============================================================================
// PROCEDURAL DIALOGUE COMPOSER (Thousands of non-repeating MUET orders)
// ============================================================================

interface CustomerMeta {
  id: string;
  name: string;
}

const BISTRO_CUSTOMERS: CustomerMeta[] = [
  { id: 'aisyah', name: 'Aisyah' },
  { id: 'daniel', name: 'Daniel' },
  { id: 'hana', name: 'Hana' },
  { id: 'dr_faridah', name: 'Dr. Faridah' },
  { id: 'priya', name: 'Priya' },
];

interface FragmentItem {
  id: string;
  cefr: CefrLevel;
  text: string;
  clues: VocabClueLink[];
}

const OPENERS: FragmentItem[] = [
  // B2 Openers (9)
  {
    id: 'op_b2_revision',
    cefr: 'B2',
    text: 'After an extensive morning of MUET listening drills, I crave',
    clues: [
      { vocabId: 'extensive', phrase: 'extensive' },
      { vocabId: 'crave', phrase: 'crave' },
    ],
  },
  {
    id: 'op_b2_schedule',
    cefr: 'B2',
    text: 'I must stay thorough and alert before seminar starts, so please prepare',
    clues: [{ vocabId: 'thorough', phrase: 'thorough' }],
  },
  {
    id: 'op_b2_pace',
    cefr: 'B2',
    text: 'Between tutorials, it is essential to pause and recharge—could you serve',
    clues: [{ vocabId: 'essential', phrase: 'essential' }],
  },
  {
    id: 'op_b2_keen',
    cefr: 'B2',
    text: 'I am keen to take a calm study break by the counter; kindly craft',
    clues: [{ vocabId: 'keen', phrase: 'keen' }],
  },
  {
    id: 'op_b2_clarity',
    cefr: 'B2',
    text: 'A balanced meal is crucial for steady concentration, so I would like',
    clues: [
      { vocabId: 'balanced', phrase: 'balanced' },
      { vocabId: 'crucial', phrase: 'crucial' },
    ],
  },
  {
    id: 'op_b2_stimulate',
    cefr: 'B2',
    text: 'To stimulate my afternoon energy without feeling sluggish, let me order',
    clues: [{ vocabId: 'stimulate', phrase: 'stimulate' }],
  },
  {
    id: 'op_b2_diligent',
    cefr: 'B2',
    text: 'Even the most diligent student needs a break! Please fix me',
    clues: [{ vocabId: 'diligent', phrase: 'diligent' }],
  },
  {
    id: 'op_b2_anticipate',
    cefr: 'B2',
    text: 'I anticipate a busy debate workshop ahead, so let us start with',
    clues: [{ vocabId: 'anticipate', phrase: 'anticipate' }],
  },
  {
    id: 'op_b2_consistent',
    cefr: 'B2',
    text: 'Your café stays remarkably consistent every day; today I would enjoy',
    clues: [{ vocabId: 'consistent', phrase: 'consistent' }],
  },

  // B2+ Openers (9)
  {
    id: 'op_b2p_strenuous',
    cefr: 'B2+',
    text: 'My energy has begun to deteriorate after a strenuous mock paper; bring me',
    clues: [
      { vocabId: 'deteriorate', phrase: 'deteriorate' },
      { vocabId: 'strenuous', phrase: 'strenuous' },
    ],
  },
  {
    id: 'op_b2p_rejuvenate',
    cefr: 'B2+',
    text: 'Nothing helps me rejuvenate faster between essays than great café fare—serve',
    clues: [{ vocabId: 'rejuvenate', phrase: 'rejuvenate' }],
  },
  {
    id: 'op_b2p_tedious',
    cefr: 'B2+',
    text: 'Sorting tedious bibliography notes drained me! I really need',
    clues: [{ vocabId: 'tedious', phrase: 'tedious' }],
  },
  {
    id: 'op_b2p_coherent',
    cefr: 'B2+',
    text: 'To keep my speaking points coherent and sharp, please put together',
    clues: [{ vocabId: 'coherent', phrase: 'coherent' }],
  },
  {
    id: 'op_b2p_persevere',
    cefr: 'B2+',
    text: 'To persevere through late-afternoon lab calculations, I am ordering',
    clues: [{ vocabId: 'persevere', phrase: 'persevere' }],
  },
  {
    id: 'op_b2p_timely',
    cefr: 'B2+',
    text: 'A timely refreshment makes all the difference right now; could you prepare',
    clues: [{ vocabId: 'timely', phrase: 'timely' }],
  },
  {
    id: 'op_b2p_spontaneous',
    cefr: 'B2+',
    text: 'On a spontaneous break from the library, I feel inclined toward',
    clues: [
      { vocabId: 'spontaneous', phrase: 'spontaneous' },
      { vocabId: 'inclined', phrase: 'inclined' },
    ],
  },
  {
    id: 'op_b2p_alleviate',
    cefr: 'B2+',
    text: 'Help me alleviate this midday slump before my presentation—prepare',
    clues: [{ vocabId: 'alleviate', phrase: 'alleviate' }],
  },
  {
    id: 'op_b2p_bolster',
    cefr: 'B2+',
    text: 'Let us bolster my afternoon stamina with a thoughtful order: please make',
    clues: [{ vocabId: 'bolster', phrase: 'bolster' }],
  },

  // C1 Openers (9)
  {
    id: 'op_c1_imminent',
    cefr: 'C1',
    text: 'With an imminent panel evaluation in twenty minutes, it is paramount that I get',
    clues: [
      { vocabId: 'imminent', phrase: 'imminent' },
      { vocabId: 'paramount', phrase: 'paramount' },
    ],
  },
  {
    id: 'op_c1_scrutinise',
    cefr: 'C1',
    text: 'Before I scrutinise another dense academic journal, kindly curate',
    clues: [
      { vocabId: 'scrutinise', phrase: 'scrutinise' },
      { vocabId: 'curate', phrase: 'curate' },
    ],
  },
  {
    id: 'op_c1_pragmatic',
    cefr: 'C1',
    text: 'Let us be pragmatic rather than complacent about lunch: craft',
    clues: [
      { vocabId: 'pragmatic', phrase: 'pragmatic' },
      { vocabId: 'complacent', phrase: 'complacent' },
    ],
  },
  {
    id: 'op_c1_discourse',
    cefr: 'C1',
    text: 'After an incisive classroom discourse on ethics, I would savour',
    clues: [
      { vocabId: 'incisive', phrase: 'incisive' },
      { vocabId: 'discourse', phrase: 'discourse' },
    ],
  },
  {
    id: 'op_c1_replenish',
    cefr: 'C1',
    text: 'Reading research all morning tends to deplete focus; help me replenish it with',
    clues: [
      { vocabId: 'deplete', phrase: 'deplete' },
      { vocabId: 'replenish', phrase: 'replenish' },
    ],
  },
  {
    id: 'op_c1_erratic',
    cefr: 'C1',
    text: 'My erratic timetable left zero lunch break, so it is imperative that you serve',
    clues: [
      { vocabId: 'erratic', phrase: 'erratic' },
      { vocabId: 'imperative', phrase: 'imperative' },
    ],
  },
  {
    id: 'op_c1_fastidious',
    cefr: 'C1',
    text: 'Excuse me for being fastidious, yet after rigorous coursework I desire',
    clues: [
      { vocabId: 'fastidious', phrase: 'fastidious' },
      { vocabId: 'rigorous', phrase: 'rigorous' },
    ],
  },
  {
    id: 'op_c1_cognisant',
    cefr: 'C1',
    text: 'Cognisant of how detrimental skipped meals are, I will gladly order',
    clues: [
      { vocabId: 'cognisant', phrase: 'cognisant' },
      { vocabId: 'detrimental', phrase: 'detrimental' },
    ],
  },
  {
    id: 'op_c1_endeavour',
    cefr: 'C1',
    text: 'Before I endeavour to draft my final thesis chapter, please prepare',
    clues: [{ vocabId: 'endeavour', phrase: 'endeavour' }],
  },
];

interface VariantPhrase {
  text: string;
  clues: VocabClueLink[];
}

const DISH_PHRASES: Record<BistroRecipeId, VariantPhrase[]> = {
  herb_burger: [
    {
      text: 'a substantial toasted brioche burger with a savoury seared beef patty and melted cheddar',
      clues: [
        { vocabId: 'substantial', phrase: 'substantial' },
        { vocabId: 'savoury', phrase: 'savoury' },
      ],
    },
    {
      text: 'a hearty seared beef cheeseburger on toasted brioche—proper nourishment, not bland snacks',
      clues: [
        { vocabId: 'hearty', phrase: 'hearty' },
        { vocabId: 'bland', phrase: 'bland' },
      ],
    },
    {
      text: 'a succulent grilled beef burger layered with melted cheddar on a toasted brioche bun',
      clues: [{ vocabId: 'succulent', phrase: 'succulent' }],
    },
    {
      text: 'an indulgent toasted brioche cheeseburger with seared beef—truly sumptuous comfort food',
      clues: [
        { vocabId: 'indulgent', phrase: 'indulgent' },
        { vocabId: 'sumptuous', phrase: 'sumptuous' },
      ],
    },
    {
      text: 'a flavourful beef patty with melted cheddar on toasted brioche that feels truly nourishing',
      clues: [
        { vocabId: 'flavourful', phrase: 'flavourful' },
        { vocabId: 'nourishing', phrase: 'nourishing' },
      ],
    },
  ],
  chicken_deluxe: [
    {
      text: 'a wholesome grilled chicken burger on toasted brioche topped with crisp greens and sliced tomato',
      clues: [{ vocabId: 'wholesome', phrase: 'wholesome' }],
    },
    {
      text: 'a savoury grilled chicken fillet in toasted brioche with fresh lettuce and tomato for balanced nutrition',
      clues: [
        { vocabId: 'savoury', phrase: 'savoury' },
        { vocabId: 'balanced', phrase: 'balanced' },
      ],
    },
    {
      text: 'a palatable chicken deluxe burger—grilled fillet, toasted brioche, crisp lettuce and tomato',
      clues: [{ vocabId: 'palatable', phrase: 'palatable' }],
    },
    {
      text: 'a refined toasted brioche burger with grilled chicken, crisp greens, and vibrant sliced tomato',
      clues: [
        { vocabId: 'refined', phrase: 'refined' },
        { vocabId: 'vibrant', phrase: 'vibrant' },
      ],
    },
    {
      text: 'a nourishing grilled chicken burger with lettuce and tomato on toasted brioche—nothing greasy',
      clues: [{ vocabId: 'nourishing', phrase: 'nourishing' }],
    },
  ],
  matcha_donut: [
    {
      text: 'an artisanal warm donut finished with earthy glazed matcha and crushed pistachio',
      clues: [
        { vocabId: 'artisanal', phrase: 'artisanal' },
        { vocabId: 'earthy', phrase: 'earthy' },
        { vocabId: 'glazed', phrase: 'glazed' },
      ],
    },
    {
      text: 'a delicate pastry ring coated in green tea matcha glaze—exquisite craftsmanship',
      clues: [
        { vocabId: 'delicate', phrase: 'delicate' },
        { vocabId: 'exquisite', phrase: 'exquisite' },
      ],
    },
    {
      text: 'a decadent yet mellow warm donut glazed with roasted matcha and pistachio notes',
      clues: [
        { vocabId: 'decadent', phrase: 'decadent' },
        { vocabId: 'mellow', phrase: 'mellow' },
      ],
    },
    {
      text: 'a bespoke matcha-glazed donut ring with pistachio—an unassuming yet unforgettable sweet',
      clues: [
        { vocabId: 'bespoke', phrase: 'bespoke' },
        { vocabId: 'unassuming', phrase: 'unassuming' },
      ],
    },
    {
      text: 'a fragrant warm donut dipped in authentic green tea matcha glaze and pistachio',
      clues: [
        { vocabId: 'fragrant', phrase: 'fragrant' },
        { vocabId: 'authentic', phrase: 'authentic' },
      ],
    },
  ],
  berry_donut: [
    {
      text: 'a warm donut topped with a bright, tart berry glaze—vibrant rather than cloying',
      clues: [
        { vocabId: 'tart', phrase: 'tart' },
        { vocabId: 'vibrant', phrase: 'vibrant' },
        { vocabId: 'cloying', phrase: 'cloying' },
      ],
    },
    {
      text: 'a warm pastry donut crowned with a zesty, piquant tart berry garnish',
      clues: [
        { vocabId: 'zesty', phrase: 'zesty' },
        { vocabId: 'piquant', phrase: 'piquant' },
        { vocabId: 'garnish', phrase: 'garnish' },
      ],
    },
    {
      text: 'a delectable donut ring glazed with tangy red berries to entice my sweet tooth',
      clues: [
        { vocabId: 'delectable', phrase: 'delectable' },
        { vocabId: 'tangy', phrase: 'tangy' },
        { vocabId: 'entice', phrase: 'entice' },
      ],
    },
    {
      text: 'a delicately glazed donut finished with tart berry compote—distinctive and light',
      clues: [{ vocabId: 'distinctive', phrase: 'distinctive' }],
    },
    {
      text: 'a warm ring donut featuring lively, tart berries rather than excessively sugary frosting',
      clues: [
        { vocabId: 'tart', phrase: 'tart' },
        { vocabId: 'excessively', phrase: 'excessively' },
      ],
    },
  ],
  crispy_fries: [
    {
      text: 'an authentic basket of golden crispy salted fries—simple yet meticulous',
      clues: [
        { vocabId: 'authentic', phrase: 'authentic' },
        { vocabId: 'meticulous', phrase: 'meticulous' },
      ],
    },
    {
      text: 'a generous serving of hot crispy fries—crisp, savoury, and never soggy or inadequate',
      clues: [
        { vocabId: 'savoury', phrase: 'savoury' },
        { vocabId: 'inadequate', phrase: 'inadequate' },
      ],
    },
    {
      text: 'a crisp basket of golden salted fries—an unassuming classic that stays remarkably tasty',
      clues: [
        { vocabId: 'unassuming', phrase: 'unassuming' },
        { vocabId: 'remarkable', phrase: 'remarkable' },
      ],
    },
    {
      text: 'a pristine batch of crunchy salted fries—nothing overly elaborate, just pure comfort',
      clues: [
        { vocabId: 'pristine', phrase: 'pristine' },
        { vocabId: 'elaborate', phrase: 'elaborate' },
      ],
    },
    {
      text: 'a hearty side of golden crispy fries—straightforward, warm, and satisfyingly crisp',
      clues: [{ vocabId: 'hearty', phrase: 'hearty' }],
    },
  ],
};

const DRINK_PHRASES: Record<BistroDrinkId, VariantPhrase[]> = {
  lemon_tea: [
    {
      text: 'a chilled iced lemon tea with a subtle citrus undertone',
      clues: [
        { vocabId: 'subtle', phrase: 'subtle' },
        { vocabId: 'citrus', phrase: 'citrus' },
        { vocabId: 'undertone', phrase: 'undertone' },
      ],
    },
    {
      text: 'a brisk, zesty iced lemon tea—refreshing rather than cloying',
      clues: [
        { vocabId: 'brisk', phrase: 'brisk' },
        { vocabId: 'zesty', phrase: 'zesty' },
        { vocabId: 'cloying', phrase: 'cloying' },
      ],
    },
    {
      text: 'a fragrant glass of chilled lemon tea with crisp citrus clarity',
      clues: [
        { vocabId: 'fragrant', phrase: 'fragrant' },
        { vocabId: 'citrus', phrase: 'citrus' },
      ],
    },
    {
      text: 'an aromatic iced lemon tea that feels soothing without heavy cream',
      clues: [
        { vocabId: 'aromatic', phrase: 'aromatic' },
        { vocabId: 'soothing', phrase: 'soothing' },
      ],
    },
    {
      text: 'a tangy, chilled lemon tea to complement the afternoon warmth',
      clues: [
        { vocabId: 'tangy', phrase: 'tangy' },
        { vocabId: 'complement', phrase: 'complement' },
      ],
    },
  ],
  matcha_latte: [
    {
      text: 'a velvety oat matcha latte whisked from authentic Japanese green tea',
      clues: [
        { vocabId: 'velvety', phrase: 'velvety' },
        { vocabId: 'authentic', phrase: 'authentic' },
      ],
    },
    {
      text: 'a tranquil, earthy matcha oat latte with smooth microfoam',
      clues: [
        { vocabId: 'tranquil', phrase: 'tranquil' },
        { vocabId: 'earthy', phrase: 'earthy' },
      ],
    },
    {
      text: 'a serene, mellow green tea matcha oat latte—gentle on the palate',
      clues: [
        { vocabId: 'serene', phrase: 'serene' },
        { vocabId: 'mellow', phrase: 'mellow' },
      ],
    },
    {
      text: 'a soothing, sustainable matcha oat latte that feels harmonious and creamy',
      clues: [
        { vocabId: 'soothing', phrase: 'soothing' },
        { vocabId: 'sustainable', phrase: 'sustainable' },
        { vocabId: 'harmonious', phrase: 'harmonious' },
      ],
    },
    {
      text: 'a delicate green tea matcha latte on velvety oat milk—zero harshness',
      clues: [
        { vocabId: 'delicate', phrase: 'delicate' },
        { vocabId: 'velvety', phrase: 'velvety' },
      ],
    },
  ],
  espresso: [
    {
      text: 'an invigorating, robust hot espresso shot with zero sugary syrups',
      clues: [
        { vocabId: 'invigorating', phrase: 'invigorating' },
        { vocabId: 'robust', phrase: 'robust' },
      ],
    },
    {
      text: 'a potent, astringent dark-roast espresso—austere, pure, and bold',
      clues: [
        { vocabId: 'potent', phrase: 'potent' },
        { vocabId: 'astringent', phrase: 'astringent' },
        { vocabId: 'austere', phrase: 'austere' },
      ],
    },
    {
      text: 'a crisp hot espresso shot—concise and strong enough to elevate my alertness',
      clues: [
        { vocabId: 'concise', phrase: 'concise' },
        { vocabId: 'elevate', phrase: 'elevate' },
      ],
    },
    {
      text: 'a brisk, full-bodied hot espresso without any superfluous cream or sugar',
      clues: [
        { vocabId: 'brisk', phrase: 'brisk' },
        { vocabId: 'superfluous', phrase: 'superfluous' },
      ],
    },
    {
      text: 'a classic hot espresso—uncompromisingly robust and sharp',
      clues: [{ vocabId: 'robust', phrase: 'robust' }],
    },
  ],
};

const CLOSERS: FragmentItem[] = [
  // B2 Closers
  {
    id: 'cl_b2_vivid',
    cefr: 'B2',
    text: 'so my notes stay vivid and sharp all evening.',
    clues: [{ vocabId: 'vivid', phrase: 'vivid' }],
  },
  {
    id: 'cl_b2_essential',
    cefr: 'B2',
    text: 'because small comforts remain vital during exam season.',
    clues: [{ vocabId: 'vital', phrase: 'vital' }],
  },
  {
    id: 'cl_b2_precise',
    cefr: 'B2',
    text: 'crafted with your usual precise attention to detail.',
    clues: [{ vocabId: 'precise', phrase: 'precise' }],
  },
  {
    id: 'cl_b2_thrive',
    cefr: 'B2',
    text: 'so I can thrive in this afternoon’s group discussion.',
    clues: [{ vocabId: 'thrive', phrase: 'thrive' }],
  },
  {
    id: 'cl_b2_excessively',
    cefr: 'B2',
    text: 'while keeping everything light rather than excessively heavy.',
    clues: [{ vocabId: 'excessively', phrase: 'excessively' }],
  },

  // B2+ Closers
  {
    id: 'cl_b2p_resilient',
    cefr: 'B2+',
    text: 'to keep my focus resilient until the library closes.',
    clues: [{ vocabId: 'resilient', phrase: 'resilient' }],
  },
  {
    id: 'cl_b2p_indispensable',
    cefr: 'B2+',
    text: 'because a quiet café pause is indispensable for clear thinking.',
    clues: [{ vocabId: 'indispensable', phrase: 'indispensable' }],
  },
  {
    id: 'cl_b2p_compatible',
    cefr: 'B2+',
    text: 'which feels completely compatible with a calm study mood.',
    clues: [{ vocabId: 'compatible', phrase: 'compatible' }],
  },
  {
    id: 'cl_b2p_foster',
    cefr: 'B2+',
    text: 'hoping it will foster sharper ideas for my essay draft.',
    clues: [{ vocabId: 'foster', phrase: 'foster' }],
  },
  {
    id: 'cl_b2p_yield',
    cefr: 'B2+',
    text: 'so the rest of my study block will yield better results.',
    clues: [{ vocabId: 'yield', phrase: 'yield' }],
  },

  // C1 Closers
  {
    id: 'cl_c1_conducive',
    cefr: 'C1',
    text: 'creating an atmosphere conducive to lucid, calm reasoning.',
    clues: [
      { vocabId: 'conducive', phrase: 'conducive' },
      { vocabId: 'lucid', phrase: 'lucid' },
    ],
  },
  {
    id: 'cl_c1_mitigate',
    cefr: 'C1',
    text: 'to mitigate fatigue without any redundant fuss.',
    clues: [
      { vocabId: 'mitigate', phrase: 'mitigate' },
      { vocabId: 'redundant', phrase: 'redundant' },
    ],
  },
  {
    id: 'cl_c1_gratifying',
    cefr: 'C1',
    text: 'as nothing feels more gratifying after intense preparation.',
    clues: [{ vocabId: 'gratifying', phrase: 'gratifying' }],
  },
  {
    id: 'cl_c1_restraint',
    cefr: 'C1',
    text: 'prepared with culinary restraint and real subtlety.',
    clues: [
      { vocabId: 'restraint', phrase: 'restraint' },
      { vocabId: 'subtlety', phrase: 'subtlety' },
    ],
  },
  {
    id: 'cl_c1_zeal',
    cefr: 'C1',
    text: 'so I can return to my thesis with renewed zeal.',
    clues: [{ vocabId: 'zeal', phrase: 'zeal' }],
  },
];

const DISH_CLARIFY: Record<BistroRecipeId, string> = {
  herb_burger: 'Toast a brioche bun, grill beef on the iron grill, and add cheddar cheese',
  chicken_deluxe: 'Toast a brioche bun, grill chicken, and top with lettuce + tomato',
  matcha_donut: 'Press Donut Dough in the bakery press, then add Matcha Glaze',
  berry_donut: 'Press Donut Dough in the bakery press, then add Tart Berries',
  crispy_fries: 'Plate Crispy Fries straight from the cold tray',
};

const DRINK_CLARIFY: Record<BistroDrinkId, string> = {
  lemon_tea: 'pour Iced Lemon Tea from the dispenser',
  matcha_latte: 'brew a Matcha Oat Latte',
  espresso: 'pull a Hot Espresso shot',
};

const DISH_SHORT_WRONG: Record<BistroRecipeId, string> = {
  herb_burger: 'Herb Cheeseburger (toasted bun + beef + cheddar)',
  chicken_deluxe: 'Crispy Chicken Burger (toasted bun + chicken + lettuce + tomato)',
  matcha_donut: 'Artisanal Matcha Donut (donut + matcha glaze)',
  berry_donut: 'Tart Berry Donut (donut + tart berries)',
  crispy_fries: 'Golden Crispy Fries',
};

const ALL_DISHES: (BistroRecipeId | null)[] = [
  'herb_burger',
  'chicken_deluxe',
  'matcha_donut',
  'berry_donut',
  'crispy_fries',
  null,
];

const ALL_DRINKS: (BistroDrinkId | null)[] = [
  'lemon_tea',
  'matcha_latte',
  'espresso',
  null,
];

// Module-level memory so consecutive customers never repeat patterns even within the same session
const recentOpeners: string[] = [];
const recentClosers: string[] = [];
const recentCombos: string[] = [];
const recentCustomers: string[] = [];
let dynamicSeq = 0;

function pickNonRepeating<T>(
  items: T[],
  avoidKeys: string[],
  getKey: (item: T) => string
): T {
  const filtered = items.filter((it) => !avoidKeys.includes(getKey(it)));
  const pool = filtered.length > 0 ? filtered : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

function validateAndDedupeClues(dialogue: string, rawClues: VocabClueLink[]): VocabClueLink[] {
  const seenVocab = new Set<string>();
  const valid: VocabClueLink[] = [];
  for (const clue of rawClues) {
    if (seenVocab.has(clue.vocabId)) continue;
    if (!VOCAB_MAP[clue.vocabId]) continue;
    const escaped = clue.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(dialogue)) {
      seenVocab.add(clue.vocabId);
      valid.push(clue);
    }
  }
  // Cap at 5 highlights per dialogue so bubbles remain clean & scannable
  return valid.slice(0, 5);
}

function generateDynamicScenario(pref: 'adaptive' | CefrLevel): BistroScenario {
  // 1. Pick customer avoiding immediate repeat
  const customer = pickNonRepeating(
    BISTRO_CUSTOMERS,
    recentCustomers.slice(0, 2),
    (c) => c.id
  );
  recentCustomers.unshift(customer.id);
  if (recentCustomers.length > 5) recentCustomers.pop();

  // 2. Choose CEFR target
  const targetCefr: CefrLevel =
    pref !== 'adaptive'
      ? pref
      : (['B2', 'B2+', 'C1'] as CefrLevel[])[Math.floor(Math.random() * 3)];

  // 3. Pick opener & closer matching target CEFR (avoiding recent picks)
  const levelOpeners = OPENERS.filter((o) => o.cefr === targetCefr);
  const opener = pickNonRepeating(
    levelOpeners.length > 0 ? levelOpeners : OPENERS,
    recentOpeners.slice(0, 8),
    (o) => o.id
  );
  recentOpeners.unshift(opener.id);
  if (recentOpeners.length > 14) recentOpeners.pop();

  const levelClosers = CLOSERS.filter((c) => c.cefr === targetCefr);
  const closerPool = levelClosers.length > 0 ? levelClosers : CLOSERS;
  const closer = pickNonRepeating(
    closerPool,
    recentClosers.slice(0, 6),
    (c) => c.id
  );
  recentClosers.unshift(closer.id);
  if (recentClosers.length > 12) recentClosers.pop();

  // 4. Pick valid dish + drink combination (never both null; ~55% combo, ~25% dish-only, ~20% drink-only)
  const allPairs: { dish: BistroRecipeId | null; drink: BistroDrinkId | null; key: string }[] = [];
  for (const d of ALL_DISHES) {
    for (const dr of ALL_DRINKS) {
      if (d === null && dr === null) continue;
      allPairs.push({ dish: d, drink: dr, key: `${d || 'none'}__${dr || 'none'}` });
    }
  }
  const pairChoice = pickNonRepeating(
    allPairs,
    recentCombos.slice(0, 6),
    (p) => p.key
  );
  recentCombos.unshift(pairChoice.key);
  if (recentCombos.length > 10) recentCombos.pop();

  const { dish, drink } = pairChoice;
  const dishVar = dish
    ? DISH_PHRASES[dish][Math.floor(Math.random() * DISH_PHRASES[dish].length)]
    : null;
  const drinkVar = drink
    ? DRINK_PHRASES[drink][Math.floor(Math.random() * DRINK_PHRASES[drink].length)]
    : null;

  // 5. Assemble natural sentence structure (vary connector phrasing too)
  const connectors = ['alongside', 'paired with', 'plus', 'accompanied by'];
  const connector = connectors[Math.floor(Math.random() * connectors.length)];

  let orderCore = '';
  if (dishVar && drinkVar) {
    orderCore = `${dishVar.text}, ${connector} ${drinkVar.text}`;
  } else if (dishVar) {
    orderCore = dishVar.text;
  } else if (drinkVar) {
    orderCore = drinkVar.text;
  }

  const includeCloser = Math.random() < 0.72;
  const dialogue = includeCloser
    ? `${opener.text} ${orderCore}, ${closer.text}`
    : `${opener.text} ${orderCore}.`;

  // 6. Build clarifyReply & wrongFeedback accurately
  let clarifyReply = '';
  let wrongFeedback = '';
  if (dish && drink) {
    clarifyReply = `${DISH_CLARIFY[dish]}, and ${DRINK_CLARIFY[drink]}!`;
    wrongFeedback = `Remember: ${DISH_SHORT_WRONG[dish]} and ${DRINKS[drink].name}!`;
  } else if (dish) {
    clarifyReply = `${DISH_CLARIFY[dish]} on a clean plate!`;
    wrongFeedback = `I specifically asked for ${DISH_SHORT_WRONG[dish]}!`;
  } else if (drink) {
    clarifyReply = `Just ${DRINK_CLARIFY[drink]} and serve it to me!`;
    wrongFeedback = `No food needed—just ${DRINKS[drink].name}, please!`;
  }

  // 7. Extract and verify all vocabulary clues
  const rawClues: VocabClueLink[] = [
    ...opener.clues,
    ...(dishVar ? dishVar.clues : []),
    ...(drinkVar ? drinkVar.clues : []),
    ...(includeCloser ? closer.clues : []),
  ];
  const clues = validateAndDedupeClues(dialogue, rawClues);
  const vocabIds = clues.map((c) => c.vocabId);

  dynamicSeq += 1;
  return {
    id: `dyn_${targetCefr}_${opener.id}_${dish || 'none'}_${drink || 'none'}_${dynamicSeq}`,
    customerId: customer.id,
    customerName: customer.name,
    cefr: targetCefr,
    dish,
    drink,
    dialogue,
    clarifyReply,
    clues,
    vocabIds,
    wrongFeedback,
  };
}

export function pickScenarioForLevel(
  pref: 'adaptive' | CefrLevel,
  recentIds: string[]
): BistroScenario {
  // 85% dynamically composed procedural orders (virtually infinite variety), 15% curated signature orders
  if (Math.random() < 0.85) {
    return generateDynamicScenario(pref);
  }

  const basePool =
    pref !== 'adaptive'
      ? BISTRO_SCENARIOS.filter((s) => s.cefr === pref)
      : BISTRO_SCENARIOS;
  const effectiveBase = basePool.length > 0 ? basePool : BISTRO_SCENARIOS;

  const freshPool = effectiveBase.filter((s) => !recentIds.includes(s.id));
  if (freshPool.length === 0) {
    return generateDynamicScenario(pref);
  }
  return freshPool[Math.floor(Math.random() * freshPool.length)];
}

