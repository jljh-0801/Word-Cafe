import { CustomerPersona, GameQuestion } from '../types/game';

export const CUSTOMER_PERSONAS: CustomerPersona[] = [
  {
    id: 'aisyah',
    name: 'Aisyah',
    role: 'Matriculation Debater',
    personality: 'Articulate, curious, and fond of bright refreshing drinks between rounds.',
    preferredStyle: 'Clear, citrusy, and lightly sweetened infusions.',
    portrait: '/src/assets/images/customer_scholar_portrait_1797062033367.jpg',
    accentColor: '#5A7A60',
  },
  {
    id: 'dr_faridah',
    name: 'Dr. Faridah',
    role: 'Literature Lecturer',
    personality: 'Thoughtful, meticulous, and appreciative of nuanced, balanced flavours.',
    preferredStyle: 'Traditional teas, velvety lattes, and subtle aromatics.',
    portrait: '/src/assets/images/customer_lecturer_portrait_1797062034873.jpg',
    accentColor: '#8B6240',
  },
  {
    id: 'hana',
    name: 'Hana',
    role: 'Botanical Illustrator',
    personality: 'Creative, whimsical, and always sketching beside the sunny café window.',
    preferredStyle: 'Artisanal matcha, floral infusions, and delicate pastries.',
    portrait: '/src/assets/images/customer_illustrator_portrait_1797062034487.jpg',
    accentColor: '#7A6855',
  },
  {
    id: 'daniel',
    name: 'Daniel',
    role: 'Pre-U Engineering Scholar',
    personality: 'Pragmatic, focused, and fuelled by bold espresso during mock exam prep.',
    preferredStyle: 'Robust coffees, effervescent cold brews, and crisp pastries.',
    accentColor: '#5B4636',
  },
  {
    id: 'priya',
    name: 'Priya',
    role: 'MUET Essay Club President',
    personality: 'Fastidious about clarity and loves cosy evenings with soothing spices.',
    preferredStyle: 'Spiced chai, soothing chamomile, and lightly glazed tarts.',
    accentColor: '#6E8B74',
  },
];

export const CUSTOMER_MAP: Record<string, CustomerPersona> = Object.fromEntries(
  CUSTOMER_PERSONAS.map((c) => [c.id, c])
);

export const QUESTIONS_BANK: GameQuestion[] = [
  // ========================
  // MODE 1: SERVE YOUR CUSTOMERS (30 unique contextual orders)
  // ========================
  {
    id: 'serve_01',
    mode: 'serve',
    cefr: 'B2',
    customerId: 'aisyah',
    prompt:
      'I would appreciate a beverage with a subtle citrus undertone, preferably something refreshing rather than excessively sweet.',
    options: [
      { label: 'Chocolate milkshake', visual: 'chocolate-milkshake' },
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
      { label: 'Hot espresso', visual: 'hot-espresso' },
      { label: 'Vanilla milkshake', visual: 'vanilla-milkshake' },
    ],
    correctIndex: 1,
    explanation:
      'Lemon iced tea offers a gentle citrus tang (undertone) that refreshes the palate without the heavy, cloying sugar of a milkshake.',
    vocabIds: ['subtle', 'citrus', 'undertone', 'excessively'],
    highlightWords: ['subtle', 'citrus', 'undertone', 'excessively'],
  },
  {
    id: 'serve_02',
    mode: 'serve',
    cefr: 'B2',
    customerId: 'daniel',
    prompt:
      'Exam revision kept me awake until dawn, so I need something invigorating and robust—without any milk or cloying syrups.',
    options: [
      { label: 'Hot espresso', visual: 'hot-espresso' },
      { label: 'Vanilla milkshake', visual: 'vanilla-milkshake' },
      { label: 'Chamomile infusion', visual: 'chamomile-tea' },
      { label: 'Honey oat latte', visual: 'honey-oat-latte' },
    ],
    correctIndex: 0,
    explanation:
      'Hot espresso delivers a concentrated, robust caffeine boost with zero dairy or sugary syrup.',
    vocabIds: ['invigorating', 'robust', 'cloying'],
    highlightWords: ['invigorating', 'robust', 'cloying'],
  },
  {
    id: 'serve_03',
    mode: 'serve',
    cefr: 'B2',
    customerId: 'priya',
    prompt:
      'My shoulders are tense after a strenuous mock speaking test. Please prepare a soothing, caffeine-free drink to alleviate my stress.',
    options: [
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Chamomile infusion', visual: 'chamomile-tea' },
      { label: 'Caramel macchiato', visual: 'caramel-macchiato' },
      { label: 'Hot espresso', visual: 'hot-espresso' },
    ],
    correctIndex: 1,
    explanation:
      'Chamomile is predominantly herbal and caffeine-free, prized for its soothing floral warmth that helps alleviate tension.',
    vocabIds: ['strenuous', 'soothing', 'alleviate'],
    highlightWords: ['strenuous', 'soothing', 'alleviate'],
  },
  {
    id: 'serve_04',
    mode: 'serve',
    cefr: 'B2',
    customerId: 'hana',
    prompt:
      'I am craving a velvety, plant-based coffee with a mellow sweetness—nothing harsh or overly caffeinated.',
    options: [
      { label: 'Honey oat latte', visual: 'honey-oat-latte' },
      { label: 'Hot espresso', visual: 'hot-espresso' },
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
    ],
    correctIndex: 0,
    explanation:
      'Honey oat latte combines creamy oat milk with gentle honey for a velvety, mellow cup.',
    vocabIds: ['velvety', 'mellow'],
    highlightWords: ['velvety', 'mellow'],
  },
  {
    id: 'serve_05',
    mode: 'serve',
    cefr: 'B2+',
    customerId: 'dr_faridah',
    prompt:
      'Please serve me an authentic Japanese green tea latte—earthy and balanced, rather than an indulgent dessert shake.',
    options: [
      { label: 'Chocolate milkshake', visual: 'chocolate-milkshake' },
      { label: 'Ceremonial matcha latte', visual: 'matcha-latte' },
      { label: 'Caramel macchiato', visual: 'caramel-macchiato' },
      { label: 'Berry tart', visual: 'berry-tart' },
    ],
    correctIndex: 1,
    explanation:
      'Ceremonial matcha latte delivers authentic, earthy Uji green tea balance without turning into a sugary dessert.',
    vocabIds: ['authentic', 'decadent'],
    highlightWords: ['authentic'],
  },
  {
    id: 'serve_06',
    mode: 'serve',
    cefr: 'B2+',
    customerId: 'daniel',
    prompt:
      'After finishing my final research draft, I want something unapologetically decadent and rich in cocoa.',
    options: [
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
      { label: 'Chamomile infusion', visual: 'chamomile-tea' },
      { label: 'Chocolate milkshake', visual: 'chocolate-milkshake' },
      { label: 'Earl Grey scone', visual: 'earl-grey-scone' },
    ],
    correctIndex: 2,
    explanation:
      'A rich chocolate milkshake is the quintessential decadent cocoa treat for celebrating hard work.',
    vocabIds: ['decadent', 'quintessential'],
    highlightWords: ['decadent'],
  },
  {
    id: 'serve_07',
    mode: 'serve',
    cefr: 'C1',
    customerId: 'daniel',
    prompt:
      'Could you craft something effervescent and crisp that pairs espresso with sparkling botanicals to rejuvenate me this humid afternoon?',
    options: [
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Hazelnut cappuccino', visual: 'hazelnut-cappuccino' },
      { label: 'Spiced chai latte', visual: 'spiced-chai' },
      { label: 'Vanilla milkshake', visual: 'vanilla-milkshake' },
    ],
    correctIndex: 0,
    explanation:
      'Cold brew tonic combines chilled coffee with effervescent tonic water for a sparkling, revitalising finish.',
    vocabIds: ['effervescent', 'rejuvenate'],
    highlightWords: ['effervescent', 'rejuvenate'],
  },
  {
    id: 'serve_08',
    mode: 'serve',
    cefr: 'B2',
    customerId: 'priya',
    prompt:
      'I adore warm, aromatic spices like cardamom and cinnamon steeped gently in milk. Something cosy, please.',
    options: [
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
      { label: 'Spiced chai latte', visual: 'spiced-chai' },
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Berry tart', visual: 'berry-tart' },
    ],
    correctIndex: 1,
    explanation:
      'Spiced chai latte is crafted predominantly with aromatic black tea, cardamom, cloves, and steamed milk.',
    vocabIds: ['aromatic', 'predominantly'],
    highlightWords: ['aromatic'],
  },
  {
    id: 'serve_09',
    mode: 'serve',
    cefr: 'B2',
    customerId: 'hana',
    prompt:
      'May I have a golden, flaky pastry layered with toasted nuts? I prefer crisp pastry over soft custard.',
    options: [
      { label: 'Berry tart', visual: 'berry-tart' },
      { label: 'Almond croissant', visual: 'almond-croissant' },
      { label: 'Vanilla milkshake', visual: 'vanilla-milkshake' },
      { label: 'Chamomile infusion', visual: 'chamomile-tea' },
    ],
    correctIndex: 1,
    explanation:
      'An almond croissant features delicate, flaky butter pastry topped with toasted sliced almonds.',
    vocabIds: ['flaky'],
    highlightWords: ['flaky'],
  },
  {
    id: 'serve_10',
    mode: 'serve',
    cefr: 'B2',
    customerId: 'aisyah',
    prompt:
      'I want a baked treat with a lively, tart fruit topping to contrast the buttery crust—nothing overly plain.',
    options: [
      { label: 'Berry tart', visual: 'berry-tart' },
      { label: 'Almond croissant', visual: 'almond-croissant' },
      { label: 'Earl Grey scone', visual: 'earl-grey-scone' },
      { label: 'Honey oat latte', visual: 'honey-oat-latte' },
    ],
    correctIndex: 0,
    explanation:
      'Fresh raspberries and blackberries give the berry tart its bright, tart contrast against sweet pastry.',
    vocabIds: ['tart'],
    highlightWords: ['tart'],
  },
  {
    id: 'serve_11',
    mode: 'serve',
    cefr: 'B2+',
    customerId: 'dr_faridah',
    prompt:
      'A classic, crumbly tea-time bake infused with bergamot fragrance would augment my afternoon reading nicely.',
    options: [
      { label: 'Chocolate milkshake', visual: 'chocolate-milkshake' },
      { label: 'Earl Grey scone', visual: 'earl-grey-scone' },
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Hot espresso', visual: 'hot-espresso' },
    ],
    correctIndex: 1,
    explanation:
      'Earl Grey tea leaves naturally contain bergamot oil, making the Earl Grey scone the exact match.',
    vocabIds: ['augment', 'aromatic'],
    highlightWords: ['augment'],
  },
  {
    id: 'serve_12',
    mode: 'serve',
    cefr: 'B2+',
    customerId: 'dr_faridah',
    prompt:
      'I would appreciate a frothy espresso beverage whose nutty depth is enhanced by roasted hazelnuts, crowned with silky microfoam.',
    options: [
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
      { label: 'Chamomile infusion', visual: 'chamomile-tea' },
      { label: 'Hazelnut cappuccino', visual: 'hazelnut-cappuccino' },
      { label: 'Berry tart', visual: 'berry-tart' },
    ],
    correctIndex: 2,
    explanation:
      'A hazelnut cappuccino pairs espresso with roasted hazelnut notes and thick, velvety microfoam.',
    vocabIds: ['velvety', 'robust'],
    highlightWords: ['velvety'],
  },
  {
    id: 'serve_13',
    mode: 'serve',
    cefr: 'B2',
    customerId: 'hana',
    prompt:
      'I need something simple, creamy, and lightly floral—an approachable classic without coffee bitterness or citrus zest.',
    options: [
      { label: 'Hot espresso', visual: 'hot-espresso' },
      { label: 'Vanilla milkshake', visual: 'vanilla-milkshake' },
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
    ],
    correctIndex: 1,
    explanation:
      'A vanilla milkshake is creamy, mellow, and completely free of coffee bitterness or tangy citrus.',
    vocabIds: ['mellow', 'citrus'],
    highlightWords: ['citrus'],
  },
  {
    id: 'serve_14',
    mode: 'serve',
    cefr: 'B2+',
    customerId: 'aisyah',
    prompt:
      'Give me a layered espresso drink where steamed milk is sweetened subtly with caramel drizzle—balanced rather than austere.',
    options: [
      { label: 'Caramel macchiato', visual: 'caramel-macchiato' },
      { label: 'Hot espresso', visual: 'hot-espresso' },
      { label: 'Chamomile infusion', visual: 'chamomile-tea' },
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
    ],
    correctIndex: 0,
    explanation:
      'A caramel macchiato layers velvety milk, bold espresso, and a measured ribbon of caramel.',
    vocabIds: ['subtle', 'velvety'],
    highlightWords: ['subtle'],
  },
  {
    id: 'serve_15',
    mode: 'serve',
    cefr: 'C1',
    customerId: 'dr_faridah',
    prompt:
      'I am rather fastidious about evening beverages: nothing with astringent black tea or caffeine, only a tranquil botanical steep.',
    options: [
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Chamomile infusion', visual: 'chamomile-tea' },
      { label: 'Spiced chai latte', visual: 'spiced-chai' },
      { label: 'Ceremonial matcha latte', visual: 'matcha-latte' },
    ],
    correctIndex: 1,
    explanation:
      'Chamomile infusion is completely free of caffeine and astringent tea tannins, offering a tranquil steep.',
    vocabIds: ['fastidious', 'astringent', 'tranquil'],
    highlightWords: ['fastidious', 'astringent', 'tranquil'],
  },
  {
    id: 'serve_16',
    mode: 'serve',
    cefr: 'C1',
    customerId: 'priya',
    prompt:
      'I find sugary frostings cloying, yet plain bread seems inadequate. Could you bring a lightly tart fruit pastry instead?',
    options: [
      { label: 'Chocolate milkshake', visual: 'chocolate-milkshake' },
      { label: 'Berry tart', visual: 'berry-tart' },
      { label: 'Caramel macchiato', visual: 'caramel-macchiato' },
      { label: 'Vanilla milkshake', visual: 'vanilla-milkshake' },
    ],
    correctIndex: 1,
    explanation:
      'The berry tart balances natural fruit acidity (tartness) with pastry without becoming cloyingly sweet.',
    vocabIds: ['cloying', 'inadequate', 'tart'],
    highlightWords: ['cloying', 'inadequate', 'tart'],
  },
  {
    id: 'serve_17',
    mode: 'serve',
    cefr: 'B2+',
    customerId: 'daniel',
    prompt:
      'Since sustainable plant milks have become prevalent on campus, I would like a smooth, dairy-free coffee kissed with floral honey.',
    options: [
      { label: 'Honey oat latte', visual: 'honey-oat-latte' },
      { label: 'Hazelnut cappuccino', visual: 'hazelnut-cappuccino' },
      { label: 'Vanilla milkshake', visual: 'vanilla-milkshake' },
      { label: 'Hot espresso', visual: 'hot-espresso' },
    ],
    correctIndex: 0,
    explanation:
      'Honey oat latte uses sustainable oat milk with gentle natural honey for a smooth dairy-free drink.',
    vocabIds: ['sustainable', 'prevalent'],
    highlightWords: ['sustainable', 'prevalent'],
  },
  {
    id: 'serve_18',
    mode: 'serve',
    cefr: 'C1',
    customerId: 'hana',
    prompt:
      'I feel ambivalent about coffee this late—too much caffeine might be detrimental to sleep, yet I still want green tea’s serene focus.',
    options: [
      { label: 'Hot espresso', visual: 'hot-espresso' },
      { label: 'Ceremonial matcha latte', visual: 'matcha-latte' },
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Chocolate milkshake', visual: 'chocolate-milkshake' },
    ],
    correctIndex: 1,
    explanation:
      'Ceremonial matcha latte provides L-theanine alongside gentle tea caffeine, offering calm focus without espresso’s jolt.',
    vocabIds: ['ambivalent', 'detrimental'],
    highlightWords: ['ambivalent', 'detrimental'],
  },
  {
    id: 'serve_19',
    mode: 'serve',
    cefr: 'C1',
    customerId: 'aisyah',
    prompt:
      'Our debate team needs a pragmatic afternoon pick-me-up—sparkling, chilled coffee that cuts through drowsiness immediately.',
    options: [
      { label: 'Chamomile infusion', visual: 'chamomile-tea' },
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Earl Grey scone', visual: 'earl-grey-scone' },
      { label: 'Vanilla milkshake', visual: 'vanilla-milkshake' },
    ],
    correctIndex: 1,
    explanation:
      'Cold brew tonic pairs bright chilled coffee with sparkling tonic for an immediate, pragmatic boost.',
    vocabIds: ['pragmatic', 'effervescent'],
    highlightWords: ['pragmatic'],
  },
  {
    id: 'serve_20',
    mode: 'serve',
    cefr: 'B2+',
    customerId: 'dr_faridah',
    prompt:
      'Please pair my notes with the quintessential Parisian-style bakery item—golden, crescent-shaped, and delicately flaky with toasted nuts.',
    options: [
      { label: 'Earl Grey scone', visual: 'earl-grey-scone' },
      { label: 'Almond croissant', visual: 'almond-croissant' },
      { label: 'Berry tart', visual: 'berry-tart' },
      { label: 'Spiced chai latte', visual: 'spiced-chai' },
    ],
    correctIndex: 1,
    explanation:
      'An almond croissant is the quintessential French laminated pastry with flaky layers and toasted almonds.',
    vocabIds: ['quintessential', 'flaky'],
    highlightWords: ['quintessential', 'flaky'],
  },
  {
    id: 'serve_21',
    mode: 'serve',
    cefr: 'C1',
    customerId: 'priya',
    prompt:
      'Wait—there is a slight discrepancy in my usual order: I asked for an aromatic, spiced tea latte, not plain chilled citrus tea.',
    options: [
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
      { label: 'Spiced chai latte', visual: 'spiced-chai' },
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Hot espresso', visual: 'hot-espresso' },
    ],
    correctIndex: 1,
    explanation:
      'The customer clarifies that she wanted the warm, aromatic spiced chai latte rather than iced citrus tea.',
    vocabIds: ['discrepancy', 'aromatic'],
    highlightWords: ['discrepancy', 'aromatic'],
  },
  {
    id: 'serve_22',
    mode: 'serve',
    cefr: 'B2',
    customerId: 'aisyah',
    prompt:
      'It is inevitably sweltering outside! I require a brisk, chilled citrus tea to cool down before my evening seminar.',
    options: [
      { label: 'Hot espresso', visual: 'hot-espresso' },
      { label: 'Spiced chai latte', visual: 'spiced-chai' },
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
      { label: 'Hazelnut cappuccino', visual: 'hazelnut-cappuccino' },
    ],
    correctIndex: 2,
    explanation:
      'Lemon iced tea is brisk, chilled, and zesty—ideal for cooling down on a humid Malaysian afternoon.',
    vocabIds: ['inevitable', 'citrus'],
    highlightWords: ['citrus'],
  },
  {
    id: 'serve_23',
    mode: 'serve',
    cefr: 'C1',
    customerId: 'hana',
    prompt:
      'I love how this café’s beverage menu reconciles disparate culinary worlds—like velvety Italian espresso foam infused with roasted nuts.',
    options: [
      { label: 'Hazelnut cappuccino', visual: 'hazelnut-cappuccino' },
      { label: 'Chamomile infusion', visual: 'chamomile-tea' },
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
      { label: 'Berry tart', visual: 'berry-tart' },
    ],
    correctIndex: 0,
    explanation:
      'Hazelnut cappuccino marries traditional Italian espresso foam with sweet roasted hazelnut flavour.',
    vocabIds: ['reconcile', 'disparate', 'velvety'],
    highlightWords: ['reconcile', 'disparate', 'velvety'],
  },
  {
    id: 'serve_24',
    mode: 'serve',
    cefr: 'C1',
    customerId: 'dr_faridah',
    prompt:
      'My students need something palatable yet refined—not an austere black shot, but steamed milk gently kissed with caramel.',
    options: [
      { label: 'Hot espresso', visual: 'hot-espresso' },
      { label: 'Caramel macchiato', visual: 'caramel-macchiato' },
      { label: 'Cold brew tonic', visual: 'cold-brew-tonic' },
      { label: 'Lemon iced tea', visual: 'lemon-iced-tea' },
    ],
    correctIndex: 1,
    explanation:
      'Caramel macchiato offers approachable, palatable sweetness balanced over espresso and milk.',
    vocabIds: ['palatable'],
    highlightWords: ['palatable'],
  },

  // ========================
  // MODE 2: WHAT'S THE MEANING? (24 contextual definition challenges)
  // ========================
  {
    id: 'meaning_01',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'In the sentence "Meticulous temperature control ensures the espresso extraction is never bitter," what does "meticulous" mean?',
    targetWordId: 'meticulous',
    options: [
      { label: 'Showing extreme care and attention to small details' },
      { label: 'Done hastily without checking the outcome' },
      { label: 'Changing unpredictably from day to day' },
      { label: 'Impossible to detect or measure' },
    ],
    correctIndex: 0,
    explanation:
      'Meticulous (/məˈtɪk.jə.ləs/) means painstakingly careful and thorough about every tiny detail.',
    vocabIds: ['meticulous'],
    highlightWords: ['meticulous'],
  },
  {
    id: 'meaning_02',
    mode: 'meaning',
    cefr: 'B2+',
    prompt:
      'In "Because the customer’s request was ambiguous, the barista asked a clarifying question," what does "ambiguous" mean?',
    targetWordId: 'ambiguous',
    options: [
      { label: 'Completely free of charge' },
      { label: 'Open to more than one interpretation; unclear' },
      { label: 'Extremely bitter or sharp on the tongue' },
      { label: 'Shared unanimously by every person' },
    ],
    correctIndex: 1,
    explanation:
      'Ambiguous (/æmˈbɪɡ.ju.əs/) describes language that has multiple possible meanings or lacks clarity.',
    vocabIds: ['ambiguous'],
    highlightWords: ['ambiguous'],
  },
  {
    id: 'meaning_03',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'In "Judges scrutinise the coherence and lexical range of every MUET speaking response," what does "scrutinise" mean?',
    targetWordId: 'scrutinise',
    options: [
      { label: 'To glance over casually in a hurry' },
      { label: 'To examine or inspect closely and critically' },
      { label: 'To simplify for younger readers' },
      { label: 'To dismiss without reading' },
    ],
    correctIndex: 1,
    explanation:
      'Scrutinise (/ˈskruː.tɪ.naɪz/) means to inspect something thoroughly and carefully.',
    vocabIds: ['scrutinise', 'coherent'],
    highlightWords: ['scrutinise'],
  },
  {
    id: 'meaning_04',
    mode: 'meaning',
    cefr: 'B2+',
    prompt:
      'What is the best definition of "deteriorate" in "Coffee beans rapidly deteriorate in flavour if stored in humid jars"?',
    targetWordId: 'deteriorate',
    options: [
      { label: 'To become progressively worse in quality or condition' },
      { label: 'To multiply rapidly in a short time' },
      { label: 'To remain completely unchanged over decades' },
      { label: 'To become pleasantly sweet and mellow' },
    ],
    correctIndex: 0,
    explanation:
      'Deteriorate (/dɪˈtɪə.ri.ə.reɪt/) means to decline or worsen in standard, health, or quality.',
    vocabIds: ['deteriorate'],
    highlightWords: ['deteriorate'],
  },
  {
    id: 'meaning_05',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'In "Consuming excessive caffeine late at night can be detrimental to sleep," what does "detrimental" mean?',
    targetWordId: 'detrimental',
    options: [
      { label: 'Tending to cause harm or negative effects' },
      { label: 'Highly profitable and rewarding' },
      { label: 'Relating to practical everyday habits' },
      { label: 'Noticeably calming and restorative' },
    ],
    correctIndex: 0,
    explanation:
      'Detrimental (/ˌdet.rɪˈmen.təl/) means harmful or damaging—the opposite of beneficial.',
    vocabIds: ['detrimental', 'excessively'],
    highlightWords: ['detrimental'],
  },
  {
    id: 'meaning_06',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'What does "discrepancy" mean in "There was a discrepancy between the menu price and the receipt"?',
    targetWordId: 'discrepancy',
    options: [
      { label: 'A generous complimentary bonus' },
      { label: 'An unexpected difference or inconsistency between two facts' },
      { label: 'A peaceful agreement among classmates' },
      { label: 'A soothing aromatic flavour' },
    ],
    correctIndex: 1,
    explanation:
      'Discrepancy (/dɪˈskrep.ən.si/) refers to a mismatch or inconsistency between two figures or accounts.',
    vocabIds: ['discrepancy'],
    highlightWords: ['discrepancy'],
  },
  {
    id: 'meaning_07',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'In "Digital payment QR codes have become ubiquitous in Malaysian cafés," what does "ubiquitous" mean?',
    targetWordId: 'ubiquitous',
    options: [
      { label: 'Rare and hard to locate' },
      { label: 'Present or found everywhere at once' },
      { label: 'Lasting for only a few fleeting seconds' },
      { label: 'Overly complicated to operate' },
    ],
    correctIndex: 1,
    explanation:
      'Ubiquitous (/juːˈbɪk.wɪ.təs/) means seemingly everywhere at the same time (synonym: pervasive).',
    vocabIds: ['ubiquitous', 'pervasive'],
    highlightWords: ['ubiquitous'],
  },
  {
    id: 'meaning_08',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'What does "ephemeral" mean in "The delicate foam art on a cappuccino is ephemeral"?',
    targetWordId: 'ephemeral',
    options: [
      { label: 'Lasting for only a very short time' },
      { label: 'Built to endure for centuries' },
      { label: 'Based strictly on scientific experiments' },
      { label: 'Expressed in clear, logical language' },
    ],
    correctIndex: 0,
    explanation:
      'Ephemeral (/ɪˈfem.ər.əl/) describes something fleeting or short-lived.',
    vocabIds: ['ephemeral'],
    highlightWords: ['ephemeral'],
  },
  {
    id: 'meaning_09',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'In "Procrastinating on revision will only exacerbate exam stress," what does "exacerbate" mean?',
    targetWordId: 'exacerbate',
    options: [
      { label: 'To soothe and completely resolve a problem' },
      { label: 'To make a problem or negative feeling worse' },
      { label: 'To prove a theory using solid evidence' },
      { label: 'To imitate a successful writer’s style' },
    ],
    correctIndex: 1,
    explanation:
      'Exacerbate (/ɪɡˈzæs.ə.beɪt/) means to aggravate or worsen an already difficult situation.',
    vocabIds: ['exacerbate'],
    highlightWords: ['exacerbate'],
  },
  {
    id: 'meaning_10',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'What does "corroborate" mean in "Recent studies corroborate the link between green tea and alertness"?',
    targetWordId: 'corroborate',
    options: [
      { label: 'To contradict or disprove a claim' },
      { label: 'To confirm or support a statement with evidence' },
      { label: 'To exaggerate for dramatic effect' },
      { label: 'To postpone until next semester' },
    ],
    correctIndex: 1,
    explanation:
      'Corroborate (/kəˈrɒb.ə.reɪt/) means to substantiate or back up a claim with independent evidence.',
    vocabIds: ['corroborate'],
    highlightWords: ['corroborate'],
  },
  {
    id: 'meaning_11',
    mode: 'meaning',
    cefr: 'B2+',
    prompt:
      'In "Independent cafés remained resilient during slowdowns," what does "resilient" mean?',
    targetWordId: 'resilient',
    options: [
      { label: 'Able to recover quickly from difficulties or setbacks' },
      { label: 'Easily broken under minor pressure' },
      { label: 'Resistant to learning new methods' },
      { label: 'Completely dependent on luck' },
    ],
    correctIndex: 0,
    explanation:
      'Resilient (/rɪˈzɪl.i.ənt/) describes someone or something tough and adaptable enough to bounce back.',
    vocabIds: ['resilient'],
    highlightWords: ['resilient'],
  },
  {
    id: 'meaning_12',
    mode: 'meaning',
    cefr: 'B2+',
    prompt:
      'What does "prevalent" mean in "Oat milk options are prevalent across Malaysian cafés"?',
    targetWordId: 'prevalent',
    options: [
      { label: 'Strictly forbidden by local rules' },
      { label: 'Widespread and commonly encountered' },
      { label: 'Unnecessarily repetitive in essays' },
      { label: 'Noticeably bitter in taste' },
    ],
    correctIndex: 1,
    explanation:
      'Prevalent (/ˈprev.əl.ənt/) means widespread or common in a particular place or era.',
    vocabIds: ['prevalent'],
    highlightWords: ['prevalent'],
  },
  {
    id: 'meaning_13',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'What does "conducive" mean in "Soft lighting creates an atmosphere conducive to deep reading"?',
    targetWordId: 'conducive',
    options: [
      { label: 'Making a desirable outcome likely or favourable' },
      { label: 'Completely unrelated to the situation' },
      { label: 'Based on random personal preference' },
      { label: 'Causing noise and distraction' },
    ],
    correctIndex: 0,
    explanation:
      'Conducive (/kənˈdʒuː.sɪv/) means helpful or favourable toward producing a specific result.',
    vocabIds: ['conducive'],
    highlightWords: ['conducive'],
  },
  {
    id: 'meaning_14',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'In "The lecturer gave a lucid explanation of contextual clues," what does "lucid" mean?',
    targetWordId: 'lucid',
    options: [
      { label: 'Expressed clearly and easy to understand' },
      { label: 'Vague and deliberately mysterious' },
      { label: 'Extremely lengthy and exhausting' },
      { label: 'Profitable and commercial' },
    ],
    correctIndex: 0,
    explanation:
      'Lucid (/ˈluː.sɪd/) means crystal clear, intelligible, and coherent.',
    vocabIds: ['lucid', 'coherent'],
    highlightWords: ['lucid'],
  },
  {
    id: 'meaning_15',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'What does "stringent" mean in "Specialty roasters apply stringent quality checks"?',
    targetWordId: 'stringent',
    options: [
      { label: 'Casual and relaxed' },
      { label: 'Strict, precise, and exacting' },
      { label: 'Short-lived and seasonal' },
      { label: 'Unsubstantiated by data' },
    ],
    correctIndex: 1,
    explanation:
      'Stringent (/ˈstrɪn.dʒənt/) refers to rigorous, strict standards or regulations.',
    vocabIds: ['stringent'],
    highlightWords: ['stringent'],
  },
  {
    id: 'meaning_16',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'In "Understanding the nuance between confident and complacent elevates essay precision," what does "nuance" mean?',
    targetWordId: 'nuance',
    options: [
      { label: 'A subtle difference in meaning, tone, or flavour' },
      { label: 'A glaring grammatical mistake' },
      { label: 'An inevitable public conflict' },
      { label: 'A noisy crowd in a café' },
    ],
    correctIndex: 0,
    explanation:
      'Nuance (/ˈnjuː.ɑːns/) refers to a delicate, subtle shade of meaning or expression.',
    vocabIds: ['nuance', 'complacent'],
    highlightWords: ['nuance'],
  },
  {
    id: 'meaning_17',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'What does "ostensibly" mean in "He visited the café ostensibly to study, though he mostly sketched"?',
    targetWordId: 'ostensibly',
    options: [
      { label: 'Apparently or purportedly, though perhaps not truly' },
      { label: 'Unanimously agreed by everyone present' },
      { label: 'Subsequently completed after dinner' },
      { label: 'With extreme care for tiny details' },
    ],
    correctIndex: 0,
    explanation:
      'Ostensibly (/ɒsˈten.sə.bli/) means seemingly or on the surface, often contrasting with reality.',
    vocabIds: ['ostensibly'],
    highlightWords: ['ostensibly'],
  },
  {
    id: 'meaning_18',
    mode: 'meaning',
    cefr: 'B2+',
    prompt:
      'In "Students debated the ethical implications of AI in essays," what does "implications" mean?',
    targetWordId: 'implications',
    options: [
      { label: 'Likely future consequences or indirect meanings' },
      { label: 'Simple dictionary definitions' },
      { label: 'Physical ingredients in a recipe' },
      { label: 'Complimentary gifts for regulars' },
    ],
    correctIndex: 0,
    explanation:
      'Implications (/ˌɪm.plɪˈkeɪ.ʃənz/) are the broader consequences, effects, or implied meanings of an action.',
    vocabIds: ['implications'],
    highlightWords: ['implications'],
  },
  {
    id: 'meaning_19',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'What does "tenacious" mean in "Tenacious learners revisit unfamiliar words until they master every nuance"?',
    targetWordId: 'tenacious',
    options: [
      { label: 'Persistent, determined, and unwilling to give up' },
      { label: 'Easily discouraged by a single mistake' },
      { label: 'Indifferent to academic goals' },
      { label: 'Unpredictable and erratic' },
    ],
    correctIndex: 0,
    explanation:
      'Tenacious (/təˈneɪ.ʃəs/) means holding firmly to a goal with steady determination.',
    vocabIds: ['tenacious', 'nuance'],
    highlightWords: ['tenacious'],
  },
  {
    id: 'meaning_20',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'In "Never grow complacent after one high mock score," what does "complacent" mean?',
    targetWordId: 'complacent',
    options: [
      { label: 'Overly satisfied with oneself while ignoring potential risks' },
      { label: 'Anxiously double-checking every paragraph' },
      { label: 'Helpful and generous toward peers' },
      { label: 'Crisp and pleasantly acidic' },
    ],
    correctIndex: 0,
    explanation:
      'Complacent (/kəmˈpleɪ.sənt/) means smugly self-satisfied to the point of losing vigilance.',
    vocabIds: ['complacent'],
    highlightWords: ['complacent'],
  },
  {
    id: 'meaning_21',
    mode: 'meaning',
    cefr: 'B2',
    prompt:
      'What does "substantial" mean in "A substantial portion of students revise in quiet cafés"?',
    targetWordId: 'substantial',
    options: [
      { label: 'Trivial and barely noticeable' },
      { label: 'Of considerable size, amount, or importance' },
      { label: 'Confined to a single day' },
      { label: 'Impossible to verify' },
    ],
    correctIndex: 1,
    explanation:
      'Substantial (/səbˈstæn.ʃəl/) means large, significant, or considerable.',
    vocabIds: ['substantial'],
    highlightWords: ['substantial'],
  },
  {
    id: 'meaning_22',
    mode: 'meaning',
    cefr: 'B2+',
    prompt:
      'What does "compelling" mean in "She presented a compelling argument for reusable tumblers"?',
    targetWordId: 'compelling',
    options: [
      { label: 'Evoking strong interest and persuasion; convincing' },
      { label: 'Weak and lacking concrete examples' },
      { label: 'Overly repetitive and wordy' },
      { label: 'Harsh and unpleasant to hear' },
    ],
    correctIndex: 0,
    explanation:
      'Compelling (/kəmˈpel.ɪŋ/) means powerfully persuasive or captivating.',
    vocabIds: ['compelling'],
    highlightWords: ['compelling'],
  },
  {
    id: 'meaning_23',
    mode: 'meaning',
    cefr: 'C1',
    prompt:
      'In "The report offers empirical evidence on spaced repetition," what does "empirical" mean?',
    targetWordId: 'empirical',
    options: [
      { label: 'Based on observation and experiment rather than pure theory' },
      { label: 'Invented purely from imagination' },
      { label: 'Expressed in poetic metaphors' },
      { label: 'Restricted to ancient history' },
    ],
    correctIndex: 0,
    explanation:
      'Empirical (/ɪmˈpɪr.ɪ.kəl/) means grounded in verifiable observation, testing, or data.',
    vocabIds: ['empirical'],
    highlightWords: ['empirical'],
  },
  {
    id: 'meaning_24',
    mode: 'meaning',
    cefr: 'B2',
    prompt:
      'What does "complimentary" mean in "Regular patrons receive a complimentary oat biscuit"?',
    targetWordId: 'complimentary',
    options: [
      { label: 'Provided free of charge as a courteous gesture' },
      { label: 'Priced higher during peak hours' },
      { label: 'Served with sharp citrus juice' },
      { label: 'Lacking essential flavour' },
    ],
    correctIndex: 0,
    explanation:
      'Complimentary (/ˌkɒm.plɪˈmen.tər.i/) means given free of charge (or expressing praise).',
    vocabIds: ['complimentary'],
    highlightWords: ['complimentary'],
  },

  // ========================
  // MODE 3: PERFECT THE ORDER (24 sentence completion / collocation challenges)
  // ========================
  {
    id: 'complete_01',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'dr_faridah',
    prompt:
      'Complete the request: "A _____ essay paragraph connects every claim smoothly to its supporting example."',
    targetWordId: 'coherent',
    options: [
      { label: 'coherent' },
      { label: 'erratic' },
      { label: 'cloying' },
      { label: 'redundant' },
    ],
    correctIndex: 0,
    explanation:
      'Coherent means logical, well-structured, and smoothly connected—ideal for academic writing.',
    vocabIds: ['coherent', 'erratic', 'redundant'],
    highlightWords: ['coherent'],
  },
  {
    id: 'complete_02',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'aisyah',
    prompt:
      'Complete the sentence: "She mastered B2 vocabulary first and _____ progressed to C1 academic prose."',
    targetWordId: 'subsequently',
    options: [
      { label: 'subsequently' },
      { label: 'excessively' },
      { label: 'ostensibly' },
      { label: 'erratically' },
    ],
    correctIndex: 0,
    explanation:
      'Subsequently means "afterwards" or "at a later stage", matching the sequence of progression.',
    vocabIds: ['subsequently'],
    highlightWords: ['subsequently'],
  },
  {
    id: 'complete_03',
    mode: 'complete',
    cefr: 'B2',
    customerId: 'hana',
    prompt:
      'Complete the café pledge: "Our coffee shop sources _____ beans grown without depleting rainforest soil."',
    targetWordId: 'sustainable',
    options: [
      { label: 'sustainable' },
      { label: 'detrimental' },
      { label: 'inadequate' },
      { label: 'ambiguous' },
    ],
    correctIndex: 0,
    explanation:
      'Sustainable describes practices that protect ecosystems for the long term.',
    vocabIds: ['sustainable'],
    highlightWords: ['sustainable'],
  },
  {
    id: 'complete_04',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'priya',
    prompt:
      'Complete the customer remark: "This calming herbal tea is crafted _____ from dried chamomile flowers."',
    targetWordId: 'predominantly',
    options: [
      { label: 'predominantly' },
      { label: 'arbitrarily' },
      { label: 'complacently' },
      { label: 'detrimentally' },
    ],
    correctIndex: 0,
    explanation:
      'Predominantly means "mainly" or "for the most part", fitting ingredient composition.',
    vocabIds: ['predominantly'],
    highlightWords: ['predominantly'],
  },
  {
    id: 'complete_05',
    mode: 'complete',
    cefr: 'B2',
    customerId: 'daniel',
    prompt:
      'Complete the sentence: "_____ sleep before an early morning paper can weaken concentration."',
    targetWordId: 'inadequate',
    options: [
      { label: 'Inadequate' },
      { label: 'Substantial' },
      { label: 'Unanimous' },
      { label: 'Lucrative' },
    ],
    correctIndex: 0,
    explanation:
      'Inadequate means insufficient or lacking what is required.',
    vocabIds: ['inadequate'],
    highlightWords: ['inadequate'],
  },
  {
    id: 'complete_06',
    mode: 'complete',
    cefr: 'B2',
    customerId: 'daniel',
    prompt:
      'Complete the sentence: "Long queues at the espresso bar became _____ as soon as final-week revision began."',
    targetWordId: 'inevitable',
    options: [
      { label: 'inevitable' },
      { label: 'ephemeral' },
      { label: 'elusive' },
      { label: 'unobtrusive' },
    ],
    correctIndex: 0,
    explanation:
      'Inevitable means certain to happen and impossible to avoid.',
    vocabIds: ['inevitable'],
    highlightWords: ['inevitable'],
  },
  {
    id: 'complete_07',
    mode: 'complete',
    cefr: 'C1',
    customerId: 'dr_faridah',
    prompt:
      'Complete the editing tip: "Eliminate _____ phrases so your MUET summary stays crisp and well within the word limit."',
    targetWordId: 'redundant',
    options: [
      { label: 'redundant' },
      { label: 'indispensable' },
      { label: 'compelling' },
      { label: 'profound' },
    ],
    correctIndex: 0,
    explanation:
      'Redundant describes repetitive or unnecessary words that add no new meaning.',
    vocabIds: ['redundant', 'indispensable'],
    highlightWords: ['redundant'],
  },
  {
    id: 'complete_08',
    mode: 'complete',
    cefr: 'C1',
    customerId: 'aisyah',
    prompt:
      'Complete the observation: "Boutique study cafés have _____ around Malaysian university campuses in recent years."',
    targetWordId: 'proliferate',
    options: [
      { label: 'proliferated' },
      { label: 'deteriorated' },
      { label: 'mitigated' },
      { label: 'reconciled' },
    ],
    correctIndex: 0,
    explanation:
      'Proliferated means increased rapidly in number or multiplied widely.',
    vocabIds: ['proliferate'],
    highlightWords: ['proliferated'],
  },
  {
    id: 'complete_09',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'priya',
    prompt:
      'Complete the advice: "Reading quality newspapers every morning will _____ your vocabulary confidence for Band 5."',
    targetWordId: 'bolster',
    options: [
      { label: 'bolster' },
      { label: 'exacerbate' },
      { label: 'deteriorate' },
      { label: 'curtail' },
    ],
    correctIndex: 0,
    explanation:
      'Bolster means to strengthen, reinforce, or boost.',
    vocabIds: ['bolster'],
    highlightWords: ['bolster'],
  },
  {
    id: 'complete_10',
    mode: 'complete',
    cefr: 'C1',
    customerId: 'hana',
    prompt:
      'Complete the café note: "Reusable ceramic tumblers help _____ single-use cup waste across busy campuses."',
    targetWordId: 'mitigate',
    options: [
      { label: 'mitigate' },
      { label: 'exacerbate' },
      { label: 'proliferate' },
      { label: 'emulate' },
    ],
    correctIndex: 0,
    explanation:
      'Mitigate means to lessen or make a negative impact less severe.',
    vocabIds: ['mitigate'],
    highlightWords: ['mitigate'],
  },
  {
    id: 'complete_11',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'dr_faridah',
    prompt:
      'Complete the evaluation: "Her explanation for why context improves memory sounded entirely _____."',
    targetWordId: 'plausible',
    options: [
      { label: 'plausible' },
      { label: 'arbitrary' },
      { label: 'astringent' },
      { label: 'cloying' },
    ],
    correctIndex: 0,
    explanation:
      'Plausible means reasonable, believable, and credible.',
    vocabIds: ['plausible'],
    highlightWords: ['plausible'],
  },
  {
    id: 'complete_12',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'aisyah',
    prompt:
      'Complete the statement: "Matcha enjoyed _____ popularity among matriculation students this semester."',
    targetWordId: 'unprecedented',
    options: [
      { label: 'unprecedented' },
      { label: 'inadequate' },
      { label: 'unobtrusive' },
      { label: 'erratic' },
    ],
    correctIndex: 0,
    explanation:
      'Unprecedented means never experienced or seen to that degree before.',
    vocabIds: ['unprecedented'],
    highlightWords: ['unprecedented'],
  },
  {
    id: 'complete_13',
    mode: 'complete',
    cefr: 'C1',
    customerId: 'daniel',
    prompt:
      'Complete the feedback: "There was a _____ improvement in her speaking fluency after three weeks of practice."',
    targetWordId: 'discernible',
    options: [
      { label: 'discernible' },
      { label: 'elusive' },
      { label: 'ambiguous' },
      { label: 'arbitrary' },
    ],
    correctIndex: 0,
    explanation:
      'Discernible means clearly noticeable or detectable.',
    vocabIds: ['discernible'],
    highlightWords: ['discernible'],
  },
  {
    id: 'complete_14',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'priya',
    prompt:
      'Complete the sentence: "Critical reading skills are _____ across every single MUET paper."',
    targetWordId: 'indispensable',
    options: [
      { label: 'indispensable' },
      { label: 'redundant' },
      { label: 'ephemeral' },
      { label: 'complacent' },
    ],
    correctIndex: 0,
    explanation:
      'Indispensable means absolutely essential and impossible to do without.',
    vocabIds: ['indispensable'],
    highlightWords: ['indispensable'],
  },
  {
    id: 'complete_15',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'aisyah',
    prompt:
      'Complete the reflection: "A supportive study partner served as the _____ for her steady academic turnaround."',
    targetWordId: 'catalyst',
    options: [
      { label: 'catalyst' },
      { label: 'discrepancy' },
      { label: 'scarcity' },
      { label: 'undertone' },
    ],
    correctIndex: 0,
    explanation:
      'A catalyst is someone or something that sparks meaningful progress or change.',
    vocabIds: ['catalyst'],
    highlightWords: ['catalyst'],
  },
  {
    id: 'complete_16',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'dr_faridah',
    prompt:
      'Complete the observation: "Warm lighting and quiet study tables _____ genuine focus among student regulars."',
    targetWordId: 'foster',
    options: [
      { label: 'foster' },
      { label: 'deteriorate' },
      { label: 'scrutinise' },
      { label: 'exacerbate' },
    ],
    correctIndex: 0,
    explanation:
      'Foster means to nurture, encourage, or help a positive quality grow.',
    vocabIds: ['foster'],
    highlightWords: ['foster'],
  },
  {
    id: 'complete_17',
    mode: 'complete',
    cefr: 'C1',
    customerId: 'hana',
    prompt:
      'Complete the review: "The café’s quiet acoustic playlist stayed _____ so nobody lost concentration."',
    targetWordId: 'unobtrusive',
    options: [
      { label: 'unobtrusive' },
      { label: 'conspicuous' },
      { label: 'detrimental' },
      { label: 'stringent' },
    ],
    correctIndex: 0,
    explanation:
      'Unobtrusive means gentle and modest, blending smoothly without drawing distracting attention.',
    vocabIds: ['unobtrusive', 'conspicuous'],
    highlightWords: ['unobtrusive'],
  },
  {
    id: 'complete_18',
    mode: 'complete',
    cefr: 'B2',
    customerId: 'daniel',
    prompt:
      'Complete the sentence: "_____ revision of missed words turns weak spots into lasting strengths."',
    targetWordId: 'diligent',
    options: [
      { label: 'Diligent' },
      { label: 'Erratic' },
      { label: 'Complacent' },
      { label: 'Arbitrary' },
    ],
    correctIndex: 0,
    explanation:
      'Diligent means steady, conscientious, and hardworking.',
    vocabIds: ['diligent'],
    highlightWords: ['Diligent'],
  },
  {
    id: 'complete_19',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'priya',
    prompt:
      'Complete the sentence: "An _____ speaker avoids vague fillers and selects precise academic words."',
    targetWordId: 'articulate',
    options: [
      { label: 'articulate' },
      { label: 'ambiguous' },
      { label: 'inadequate' },
      { label: 'ephemeral' },
    ],
    correctIndex: 0,
    explanation:
      'Articulate describes someone who expresses ideas clearly, fluently, and persuasively.',
    vocabIds: ['articulate'],
    highlightWords: ['articulate'],
  },
  {
    id: 'complete_20',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'aisyah',
    prompt:
      'Complete the study plan: "Practising fifteen minutes each morning is far more _____ than cramming overnight."',
    targetWordId: 'feasible',
    options: [
      { label: 'feasible' },
      { label: 'detrimental' },
      { label: 'astringent' },
      { label: 'arbitrary' },
    ],
    correctIndex: 0,
    explanation:
      'Feasible means practical, realistic, and achievable.',
    vocabIds: ['feasible'],
    highlightWords: ['feasible'],
  },
  {
    id: 'complete_21',
    mode: 'complete',
    cefr: 'C1',
    customerId: 'dr_faridah',
    prompt:
      'Complete the warning: "Every policy change carries long-term economic _____ for rural coffee growers."',
    targetWordId: 'ramification',
    options: [
      { label: 'ramifications' },
      { label: 'undertones' },
      { label: 'discrepancies' },
      { label: 'nuances' },
    ],
    correctIndex: 0,
    explanation:
      'Ramifications are complex downstream consequences of a decision or policy.',
    vocabIds: ['ramification'],
    highlightWords: ['ramifications'],
  },
  {
    id: 'complete_22',
    mode: 'complete',
    cefr: 'B2',
    customerId: 'hana',
    prompt:
      'Complete the description: "Matcha is a _____ ingredient used in lattes, chilled tonics, and sponge cakes."',
    targetWordId: 'versatile',
    options: [
      { label: 'versatile' },
      { label: 'elusive' },
      { label: 'fragile' },
      { label: 'scarce' },
    ],
    correctIndex: 0,
    explanation:
      'Versatile means adaptable to many different uses or preparations.',
    vocabIds: ['versatile'],
    highlightWords: ['versatile'],
  },
  {
    id: 'complete_23',
    mode: 'complete',
    cefr: 'C1',
    customerId: 'daniel',
    prompt:
      'Complete the sentence: "Months of disciplined practice will _____ in next week’s final MUET paper."',
    targetWordId: 'culminate',
    options: [
      { label: 'culminate' },
      { label: 'deteriorate' },
      { label: 'proliferate' },
      { label: 'alleviate' },
    ],
    correctIndex: 0,
    explanation:
      'Culminate means to reach a peak or decisive conclusion after sustained effort.',
    vocabIds: ['culminate'],
    highlightWords: ['culminate'],
  },
  {
    id: 'complete_24',
    mode: 'complete',
    cefr: 'B2+',
    customerId: 'priya',
    prompt:
      'Complete the observation: "The student council reached a _____ decision to host weekly reading circles at the café."',
    targetWordId: 'unanimous',
    options: [
      { label: 'unanimous' },
      { label: 'ambivalent' },
      { label: 'disparate' },
      { label: 'erratic' },
    ],
    correctIndex: 0,
    explanation:
      'Unanimous means agreed upon completely by every member without objection.',
    vocabIds: ['unanimous'],
    highlightWords: ['unanimous'],
  },
];
