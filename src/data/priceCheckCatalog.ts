import {
  BulkCategoryId,
  DeviceCategoryId,
  DeviceConditionId,
  GadgetCategory,
  PriceCheckBasketItem,
} from '../types/ecomint';

export interface DeviceCategoryMeta {
  id: DeviceCategoryId;
  label: string;
  gadgetCategory: GadgetCategory;
}

export interface BulkCategoryMeta {
  id: BulkCategoryId;
  label: string;
  gadgetCategory: GadgetCategory;
  defaultWeightKg: number;
  quickWeightsKg: number[];
  weightHelper: string;
  rateMinPerKgKes: number;
  rateMaxPerKgKes: number;
  sampleTitle: string;
}

export interface DeviceModelEntry {
  id: string;
  category: DeviceCategoryId;
  brand: string;
  model: string;
  basePowersOnKes: number;
  avgGrams: number;
  /** Optional exact overrides per condition so sample prices align cleanly */
  conditionPrices?: Partial<Record<DeviceConditionId, number>>;
}

export interface ConditionOptionMeta {
  id: DeviceConditionId;
  label: string;
  shortDesc: string;
  multiplier: number;
}

export const DEVICE_CATEGORIES: DeviceCategoryMeta[] = [
  {id: 'phone', label: 'Phone', gadgetCategory: 'phone'},
  {id: 'laptop', label: 'Laptop', gadgetCategory: 'laptop'},
  {id: 'tablet', label: 'Tablet', gadgetCategory: 'phone'},
  {id: 'smartwatch', label: 'Smartwatch', gadgetCategory: 'phone'},
  {id: 'console', label: 'Console', gadgetCategory: 'appliance'},
];

export const BULK_CATEGORIES: BulkCategoryMeta[] = [
  {
    id: 'chargers-cables',
    label: 'Chargers & cables',
    gadgetCategory: 'charger',
    defaultWeightKg: 1.2,
    quickWeightsKg: [0.5, 1.2, 2.5, 5],
    weightHelper: 'A full shopping bag of chargers & cables is about 1–2 kg',
    rateMinPerKgKes: 34,
    rateMaxPerKgKes: 50,
    sampleTitle: 'Bag of chargers & cables',
  },
  {
    id: 'small-appliances',
    label: 'Small appliances',
    gadgetCategory: 'appliance',
    defaultWeightKg: 2.5,
    quickWeightsKg: [1.5, 2.5, 4, 6],
    weightHelper: 'An electric kettle, iron box, or blender is about 1.5–3 kg',
    rateMinPerKgKes: 15,
    rateMaxPerKgKes: 25,
    sampleTitle: 'Small kitchen appliances',
  },
  {
    id: 'microwaves',
    label: 'Microwaves',
    gadgetCategory: 'microwave',
    defaultWeightKg: 12,
    quickWeightsKg: [8, 10, 12, 15],
    weightHelper: 'A microwave is about 10–15 kg',
    rateMinPerKgKes: 10,
    rateMaxPerKgKes: 15,
    sampleTitle: 'Microwave',
  },
  {
    id: 'tvs',
    label: 'TVs',
    gadgetCategory: 'appliance',
    defaultWeightKg: 7,
    quickWeightsKg: [4, 7, 12, 18],
    weightHelper: 'A 32-inch flat screen TV is about 5–8 kg',
    rateMinPerKgKes: 20,
    rateMaxPerKgKes: 30,
    sampleTitle: 'Flat screen TV',
  },
  {
    id: 'batteries',
    label: 'Batteries',
    gadgetCategory: 'appliance',
    defaultWeightKg: 1.5,
    quickWeightsKg: [0.5, 1.5, 3, 6],
    weightHelper: 'A power bank or laptop battery is 0.4–1 kg; UPS battery 2–4 kg',
    rateMinPerKgKes: 45,
    rateMaxPerKgKes: 70,
    sampleTitle: 'Scrap batteries',
  },
  {
    id: 'keyboards-remotes',
    label: 'Keyboards & remotes',
    gadgetCategory: 'cable',
    defaultWeightKg: 1.2,
    quickWeightsKg: [0.5, 1.2, 2.5, 4],
    weightHelper: 'A desktop keyboard and two TV remotes weigh about 1 kg',
    rateMinPerKgKes: 18,
    rateMaxPerKgKes: 28,
    sampleTitle: 'Keyboards & remotes',
  },
];

export const CONDITION_OPTIONS: ConditionOptionMeta[] = [
  {
    id: 'powers-on',
    label: 'Powers on',
    shortDesc: 'Turns on and screen lights up, even with wear or a weak battery.',
    multiplier: 1,
  },
  {
    id: 'dead',
    label: "Doesn't power on",
    shortDesc: 'Dead or unresponsive when plugged in or charged.',
    multiplier: 0.4,
  },
  {
    id: 'broken-screen',
    label: 'Broken screen',
    shortDesc: 'Cracked glass, black ink spots, or lines across the display.',
    multiplier: 0.5,
  },
  {
    id: 'parts-only',
    label: 'Missing parts / for parts only',
    shortDesc: 'Missing back cover, battery, keys, or open casing.',
    multiplier: 0.25,
  },
];

export const DEVICE_MODELS: DeviceModelEntry[] = [
  // Phones
  {
    id: 'samsung-a14',
    category: 'phone',
    brand: 'Samsung',
    model: 'Samsung Galaxy A14',
    basePowersOnKes: 1700,
    avgGrams: 205,
    conditionPrices: {
      'powers-on': 1700,
      'broken-screen': 850,
      dead: 550,
      'parts-only': 350,
    },
  },
  {
    id: 'tecno-spark-10',
    category: 'phone',
    brand: 'Tecno',
    model: 'Tecno Spark 10',
    basePowersOnKes: 850,
    avgGrams: 195,
    conditionPrices: {
      'powers-on': 850,
      'broken-screen': 450,
      dead: 320,
      'parts-only': 200,
    },
  },
  {
    id: 'iphone-11',
    category: 'phone',
    brand: 'Apple',
    model: 'iPhone 11',
    basePowersOnKes: 4200,
    avgGrams: 194,
    conditionPrices: {
      'powers-on': 4200,
      'broken-screen': 2100,
      dead: 1350,
      'parts-only': 850,
    },
  },
  {
    id: 'samsung-a32',
    category: 'phone',
    brand: 'Samsung',
    model: 'Samsung Galaxy A32',
    basePowersOnKes: 1450,
    avgGrams: 184,
  },
  {
    id: 'infinix-hot-30',
    category: 'phone',
    brand: 'Infinix',
    model: 'Infinix Hot 30',
    basePowersOnKes: 850,
    avgGrams: 196,
  },
  // Laptops
  {
    id: 'hp-elitebook-840-g5',
    category: 'laptop',
    brand: 'HP',
    model: 'HP EliteBook 840 G5',
    basePowersOnKes: 1750,
    avgGrams: 1480,
    conditionPrices: {
      'powers-on': 1750,
      'broken-screen': 1150,
      dead: 850,
      'parts-only': 600,
    },
  },
  {
    id: 'dell-latitude-5490',
    category: 'laptop',
    brand: 'Dell',
    model: 'Dell Latitude 5490',
    basePowersOnKes: 1600,
    avgGrams: 1600,
  },
  {
    id: 'lenovo-thinkpad-t480',
    category: 'laptop',
    brand: 'Lenovo',
    model: 'Lenovo ThinkPad T480',
    basePowersOnKes: 1650,
    avgGrams: 1650,
  },
  {
    id: 'macbook-air-2017',
    category: 'laptop',
    brand: 'Apple',
    model: 'MacBook Air (13-inch)',
    basePowersOnKes: 2800,
    avgGrams: 1350,
  },
  // Tablets
  {
    id: 'ipad-9',
    category: 'tablet',
    brand: 'Apple',
    model: 'iPad (9th Gen)',
    basePowersOnKes: 2400,
    avgGrams: 487,
  },
  {
    id: 'samsung-tab-a8',
    category: 'tablet',
    brand: 'Samsung',
    model: 'Samsung Galaxy Tab A8',
    basePowersOnKes: 1300,
    avgGrams: 508,
  },
  // Smartwatches
  {
    id: 'apple-watch-se',
    category: 'smartwatch',
    brand: 'Apple',
    model: 'Apple Watch SE',
    basePowersOnKes: 1200,
    avgGrams: 42,
  },
  {
    id: 'galaxy-watch-5',
    category: 'smartwatch',
    brand: 'Samsung',
    model: 'Samsung Galaxy Watch 5',
    basePowersOnKes: 950,
    avgGrams: 40,
  },
  // Consoles
  {
    id: 'ps4-slim',
    category: 'console',
    brand: 'Sony',
    model: 'PlayStation 4 Slim',
    basePowersOnKes: 2600,
    avgGrams: 2100,
  },
  {
    id: 'xbox-one-s',
    category: 'console',
    brand: 'Microsoft',
    model: 'Xbox One S',
    basePowersOnKes: 2100,
    avgGrams: 2900,
  },
];

export function computeDeviceOfferKes(
  model: DeviceModelEntry,
  condition: DeviceConditionId
): number {
  const exact = model.conditionPrices?.[condition];
  if (typeof exact === 'number') return exact;
  const meta = CONDITION_OPTIONS.find((c) => c.id === condition);
  const raw = model.basePowersOnKes * (meta?.multiplier ?? 0.5);
  return Math.max(150, Math.round(raw / 50) * 50);
}

export function computeBulkRangeKes(
  bulk: BulkCategoryMeta,
  weightKg: number
): {minKes: number; maxKes: number} {
  const safeKg = Math.max(0.2, weightKg);
  const minKes = Math.max(20, Math.round((safeKg * bulk.rateMinPerKgKes) / 10) * 10);
  const maxKes = Math.max(minKes + 20, Math.round((safeKg * bulk.rateMaxPerKgKes) / 10) * 10);
  return {minKes, maxKes};
}

export const INITIAL_PRICE_CHECK_BASKET: PriceCheckBasketItem[] = [
  {
    id: 'b-phone-1',
    kind: 'device',
    title: 'Samsung Galaxy A14',
    subtitle: 'Phone · Broken screen',
    gadgetCategory: 'phone',
    fixedKes: 850,
    weightGrams: 205,
  },
  {
    id: 'b-phone-2',
    kind: 'device',
    title: 'Tecno Spark 10',
    subtitle: 'Phone · Powers on',
    gadgetCategory: 'phone',
    fixedKes: 850,
    weightGrams: 195,
  },
  {
    id: 'b-laptop-1',
    kind: 'device',
    title: 'HP EliteBook 840 G5',
    subtitle: 'Laptop · Powers on',
    gadgetCategory: 'laptop',
    fixedKes: 1750,
    weightGrams: 1480,
  },
  {
    id: 'b-microwave-1',
    kind: 'bulk',
    title: '1 Microwave',
    subtitle: 'Bulk · est. 11 kg (scale decides)',
    gadgetCategory: 'microwave',
    bulkMinKes: 110,
    bulkMaxKes: 160,
    weightGrams: 11000,
  },
  {
    id: 'b-chargers-1',
    kind: 'bulk',
    title: '1 bag of chargers',
    subtitle: 'Bulk · est. 1.2 kg (scale decides)',
    gadgetCategory: 'charger',
    bulkMinKes: 40,
    bulkMaxKes: 60,
    weightGrams: 1200,
  },
];
