import { TacoSizeOption, ExtraTopping } from './types';

export const TACO_SIZES: TacoSizeOption[] = [
  { id: 'M', label: '1 VIANDE', meatCount: 1, price: 7.00 },
  { id: 'L', label: '2 VIANDES', meatCount: 2, price: 8.00 },
  { id: 'XL', label: '3 VIANDES', meatCount: 3, price: 10.00 },
  { id: 'XXL', label: '4 VIANDES', meatCount: 4, price: 15.00 }
];

export const MEATS = [
  { id: 'poulet_nature', name: 'Poulet Nature', isExtraPrice: false },
  { id: 'nuggets', name: 'Nuggets', isExtraPrice: false },
  { id: 'cordon_bleu', name: 'Cordon Bleu', isExtraPrice: false },
  { id: 'kebab', name: 'Kebab', isExtraPrice: false },
  { id: 'merguez_boeuf', name: 'Merguez Boeuf', isExtraPrice: false },
  { id: 'falafels', name: 'Falafels', isExtraPrice: false },
  { id: 'viande_hachee', name: 'Viande Hachée', isExtraPrice: false },
  { id: 'tenders', name: 'Tenders', isExtraPrice: true, premiumPrice: 1.00 } // Tenders (+1€)
];

export const SAUCES = [
  'Andalouse',
  'Barbecue',
  'Ketchup',
  'Poivre',
  'Harissa',
  'Curry',
  'Algérienne',
  'Burger',
  'Mayonnaise',
  'Blanche',
  'Samouraï',
  'Cheezy'
];

export const GRATIN_CHEESES = [
  'Cheddar',
  'Raclette',
  'Emmental',
  'Mozza'
];

export const GRATIN_GARNITURES = [
  'Bacon Fumé',
  'Lardons',
  'Oignons Caramelisés',
  'Poulet fumé'
];

export const EXTRA_TOPPINGS: ExtraTopping[] = [
  // Group +0.50€
  { name: 'Chèvre', price: 0.50, category: 'plus_0.50' },
  { name: 'Cheddar extra', price: 0.50, category: 'plus_0.50' },
  { name: 'Emmental extra', price: 0.50, category: 'plus_0.50' },
  { name: 'Raclette extra', price: 0.50, category: 'plus_0.50' },
  { name: 'Boursin extra', price: 0.50, category: 'plus_0.50' },
  { name: 'Vache Qui Rit', price: 0.50, category: 'plus_0.50' },
  { name: 'Mozzarella extra', price: 0.50, category: 'plus_0.50' },
  
  // Group +0.90€
  { name: 'Bacon Fumé', price: 0.90, category: 'plus_0.90' },
  { name: 'Poulet Fumé', price: 0.90, category: 'plus_0.90' },
  { name: 'Lardons', price: 0.90, category: 'plus_0.90' },
  { name: 'Oignons Caramelisés', price: 0.90, category: 'plus_0.90' },
  { name: 'Jalapeños', price: 0.90, category: 'plus_0.90' },
  { name: 'Nuggets extra', price: 0.90, category: 'plus_0.90' }
];

export const SIGNATURE_TACOS = [
  {
    id: 'le_montagnard',
    name: 'Le Montagnard',
    description: 'Escalope de poulet, emmental fondu, jambon de dinde, gratiné de raclette et oignons caramélisés.',
    prices: { M: 8.50, L: 10.00, XL: 13.00 }
  },
  {
    id: 'le_one',
    name: 'Le One',
    description: 'Boeuf, bacon fumé, cordon bleu, sauce boursin, gratiné de raclette et oignons caramélisés.',
    prices: { M: 8.50, L: 10.00, XL: 13.00 }
  },
  {
    id: 'chicken_cheesy',
    name: 'Chicken Cheesy',
    description: 'Tenders de poulet, sauce boursin, poulet cheddar fondu et mozzarella.',
    prices: { M: 8.50, L: 10.00, XL: 13.00 }
  }
];

export const FARMERS_TACOS = [
  {
    id: 'le_savoureux',
    name: 'Le Savoureux',
    description: 'Gratiné à l\'emmental avec viandes au choix.',
    prices: { M: 7.50, L: 8.50, XL: 10.00 }
  },
  {
    id: 'le_onctueux',
    name: 'L\'Onctueux',
    description: 'Gratiné au cheddar avec viandes au choix.',
    prices: { M: 7.50, L: 8.50, XL: 10.00 }
  },
  {
    id: 'le_abondant',
    name: 'L\'Abondant',
    description: 'Gratiné à la raclette avec tenders et jambon de dinde.',
    prices: { M: 7.50, L: 8.50, XL: 10.00 }
  }
];

export const BOLS = [
  { id: 'bol_1_viande', name: 'Bol\'s 1 Viande', price: 8.00, description: 'Frites croustillantes, sauce fromagère onctueuse, nuggets et bacon croustillant.' },
  { id: 'bol_2_viandes', name: 'Bol\'s 2 Viandes', price: 9.00, description: 'Double portion de frites, sauce fromagère onctueuse doublée de viandes au choix.' }
];

export const A_PARTAGER = [
  { id: 'nuggets_4', name: 'Nuggets x4', price: 3.50 },
  { id: 'nuggets_8', name: 'Nuggets x8', price: 6.50 },
  { id: 'jalapenos_4', name: 'Jalapeños x4', price: 4.50 },
  { id: 'jalapenos_8', name: 'Jalapeños x8', price: 8.00 },
  { id: 'mozza_stick_4', name: 'Mozza Stick x4', price: 4.00 },
  { id: 'mozza_stick_8', name: 'Mozza Stick x8', price: 7.50 },
  { id: 'onion_rings_4', name: 'Onion Rings x4', price: 3.00 },
  { id: 'onion_rings_8', name: 'Onion Rings x8', price: 5.50 },
  { id: 'tenders_4', name: 'Tenders x4', price: 6.00 },
  { id: 'tenders_6', name: 'Tenders x6', price: 8.00 },
  { id: 'bouchese_4', name: 'Bouchées x4', price: 3.50 },
  { id: 'camembert_8', name: 'Camembert x8', price: 6.00 }
];

export const FRITES_ITEMS = [
  { id: 'frites_barquette', name: 'Frites barquette', price: 2.50 },
  { id: 'frites_cheddar', name: 'Frites + Cheddar Fondu', price: 3.90 },
  { id: 'frites_fromagere', name: 'Frites + Sauce fromagère', price: 3.90 },
  { id: 'frites_lardons', name: 'Frites + Lardons', price: 4.50 },
  { id: 'frites_fromagere_lardons', name: 'Frites + Sauce fromagère + Lardons', price: 4.50 },
  { id: 'frites_cheddar_lardons', name: 'Frites + Cheddar + Lardons', price: 4.50 }
];

export const DRINKS = [
  'Coca-Cola Original',
  'Coca-Cola Sans Sucres',
  'Fanta Orange',
  'Fanta Citron',
  'Oasis Tropical',
  'Sprite',
  'Ice Tea Pêche',
  'Capri-Sun',
  'Eau Plate Cristaline'
];

export const DESSERTS = [
  'Tiramisu Maison (Chocolat)',
  'Tiramisu Maison (Spéculoos)',
  'Salade de fruits frais',
  'Yaourt aux fruits rouge',
  'Muffin pépites de chocolat'
];
