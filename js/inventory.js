/* Canonical vehicle inventory.
   This is the one place quantity, status, and brand/model facts live.
   The cars.html grid and vehicle copy are still authored per language
   (translated names, descriptions, links can't be array-driven without
   a much bigger templating rebuild this static site doesn't have), but
   anything that previously risked drifting out of sync as a second
   hardcoded number, brand/model counts on the homepage, availability
   badges on cars.html, reads from this array instead. Matched by the
   data-model-id attribute on each .car-card.

   quantity: confirmed unit count from source inventory records, or null
   when no count was provided (renders as "Contact for availability"
   rather than a guessed number). */
window.AREV_INVENTORY = [
  {
    id: 'byd-sealion-6',
    brand: 'BYD',
    model: 'Sealion 6',
    quantity: null,
  },
  {
    id: 'changan-qiyuan-q05',
    brand: 'Changan',
    model: 'Qiyuan Q05',
    quantity: 6,
  },
  {
    id: 'changan-qiyuan-a07',
    brand: 'Changan',
    model: 'Qiyuan A07',
    quantity: 2,
  },
  {
    id: 'deepal-s05',
    brand: 'Deepal',
    model: 'S05',
    quantity: 1,
  },
  {
    id: 'vw-id-era-9x',
    brand: 'Volkswagen',
    model: 'ID. ERA 9X',
    quantity: null,
  },
  {
    id: 'xiaomi-skynomad-n70',
    brand: 'Xiaomi',
    model: 'Skynomad N70',
    quantity: null,
  },
  {
    id: 'lixiang-l6',
    brand: 'Lixiang',
    model: 'L6',
    quantity: null,
  },
  {
    id: 'changan-nevo-a07',
    brand: 'Changan',
    model: 'Nevo A07',
    quantity: null,
  },
  {
    id: 'changan-a06-ultra',
    brand: 'Changan',
    model: 'A06 Ultra',
    quantity: null,
  },
  {
    id: 'changan-qiyuan-q06',
    brand: 'Changan',
    model: 'Qiyuan Q06',
    quantity: null,
  },
  {
    id: 'byd-sealion-08',
    brand: 'BYD',
    model: 'Sealion 08',
    quantity: null,
  },
  {
    id: 'deepal-l06',
    brand: 'Deepal',
    model: 'L06',
    quantity: null,
  },
  {
    id: 'mg-07',
    brand: 'MG',
    model: '07',
    quantity: null,
  },
  {
    id: 'byd-han-l',
    brand: 'BYD',
    model: 'Han L',
    quantity: null,
  },
  {
    id: 'vw-id-aura-t6',
    brand: 'Volkswagen',
    model: 'ID. Aura T6',
    quantity: null,
  },
  {
    id: 'xiaomi-skynomad-n90',
    brand: 'Xiaomi',
    model: 'Skynomad N90',
    quantity: null,
  },
];
