import React, {useMemo, useState} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  History,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Sliders,
  Tag,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import {ADMIN_RIDERS_POOL} from './AdminRegionsTripsPickups';

// ============================================================================
// 1. CATALOGUE & 2. PRICE LIST EDITOR TYPES & SEED DATA
// ============================================================================

export type CataloguePricingMode = 'priced' | 'bulk';

export interface CatalogueCategory {
  id: string;
  name: string;
  pricingMode: CataloguePricingMode;
  needsDataWipe: boolean;
  exampleItems: string;
  active: boolean;
}

export interface CatalogueModel {
  id: string;
  brand: string;
  model: string;
  categoryId: string;
  skuCode: string;
  pricingMode: CataloguePricingMode;
  needsDataWipe: boolean;
  active: boolean;
}

export type PriceListStatus = 'Draft' | 'Published' | 'Retired';

export interface ModelConditionPrices {
  modelId: string;
  goodKes: number;
  fairKes: number;
  brokenKes: number;
}

export interface BulkCategoryRate {
  categoryId: string;
  categoryName: string;
  kesPerKg: number;
  note: string;
}

export interface PriceListRecord {
  id: string;
  name: string;
  code: string;
  status: PriceListStatus;
  updatedAt: string;
  updatedBy: string;
  publishedAt?: string;
  retiredAt?: string;
  hubWeightTolerancePct: number;
  minPickupValueKes: number;
  bulkRates: BulkCategoryRate[];
  modelPrices: ModelConditionPrices[];
}

export interface RiderRateAgreement {
  id: string;
  riderId: string;
  riderName: string;
  zone: string;
  baseFeeKes: number;
  perKmKes: number;
  perPickupKes: number;
  effectiveFrom: string;
  effectiveTo: string;
  signedDocName: string;
  signedDocSize: string;
  signedAt: string;
  status: 'Active' | 'Superseded';
  note: string;
}

const INITIAL_CATEGORIES: CatalogueCategory[] = [
  {
    id: 'cat-phones',
    name: 'Smartphones',
    pricingMode: 'priced',
    needsDataWipe: true,
    exampleItems: 'Samsung Galaxy A14, Tecno Spark 10, iPhone 11/12',
    active: true,
  },
  {
    id: 'cat-laptops',
    name: 'Laptops & Notebooks',
    pricingMode: 'priced',
    needsDataWipe: true,
    exampleItems: 'HP EliteBook, Dell Latitude, MacBook Air, ThinkPad',
    active: true,
  },
  {
    id: 'cat-drives',
    name: 'Drives & Storage (HDD / SSD)',
    pricingMode: 'priced',
    needsDataWipe: true,
    exampleItems: 'WD Elements 2TB, Seagate external drives, NVMe SSDs',
    active: true,
  },
  {
    id: 'cat-tvs',
    name: 'TVs & Desktop Monitors',
    pricingMode: 'priced',
    needsDataWipe: false,
    exampleItems: 'Hisense 32" TV, Samsung 27" Monitor, UPS units',
    active: true,
  },
  {
    id: 'cat-appliances',
    name: 'Small Kitchen Appliances',
    pricingMode: 'bulk',
    needsDataWipe: false,
    exampleItems: 'Microwaves, electric kettles, blenders, irons',
    active: true,
  },
  {
    id: 'cat-cables',
    name: 'Chargers, Cables & Adapters',
    pricingMode: 'bulk',
    needsDataWipe: false,
    exampleItems: 'Copper power leads, laptop bricks, extension boards',
    active: true,
  },
];

const INITIAL_MODELS: CatalogueModel[] = [
  {id: 'm-1', brand: 'Samsung', model: 'Galaxy A14 (64GB)', categoryId: 'cat-phones', skuCode: 'PHN-SAM-A14', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-2', brand: 'Tecno', model: 'Spark 10 / Spark 10C', categoryId: 'cat-phones', skuCode: 'PHN-TEC-SP10', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-3', brand: 'Apple', model: 'iPhone 11 (64GB / 128GB)', categoryId: 'cat-phones', skuCode: 'PHN-APL-11', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-4', brand: 'Apple', model: 'iPhone 12 (128GB)', categoryId: 'cat-phones', skuCode: 'PHN-APL-12', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-5', brand: 'Nokia', model: 'G21 Smartphone', categoryId: 'cat-phones', skuCode: 'PHN-NOK-G21', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-6', brand: 'HP', model: 'EliteBook 840 G5 (Core i5)', categoryId: 'cat-laptops', skuCode: 'LPT-HP-840G5', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-7', brand: 'Dell', model: 'Latitude 5490 (Core i5)', categoryId: 'cat-laptops', skuCode: 'LPT-DEL-5490', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-8', brand: 'Lenovo', model: 'ThinkPad T480', categoryId: 'cat-laptops', skuCode: 'LPT-LEN-T480', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-9', brand: 'Apple', model: 'MacBook Air 2019 (13")', categoryId: 'cat-laptops', skuCode: 'LPT-APL-MBA19', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-10', brand: 'WD', model: 'Elements 2TB Portable HDD', categoryId: 'cat-drives', skuCode: 'DRV-WD-2TB', pricingMode: 'priced', needsDataWipe: true, active: true},
  {id: 'm-11', brand: 'Hisense', model: '32" LED Television', categoryId: 'cat-tvs', skuCode: 'TV-HIS-32', pricingMode: 'priced', needsDataWipe: false, active: true},
  {id: 'm-12', brand: 'Generic / Mixed', model: 'Microwaves, Blenders & Kettles', categoryId: 'cat-appliances', skuCode: 'BLK-APP-KG', pricingMode: 'bulk', needsDataWipe: false, active: true},
  {id: 'm-13', brand: 'Generic / Mixed', model: 'Chargers, Power Bricks & Cables', categoryId: 'cat-cables', skuCode: 'BLK-CBL-KG', pricingMode: 'bulk', needsDataWipe: false, active: true},
];

const BASE_LIVE_MODEL_PRICES: ModelConditionPrices[] = [
  {modelId: 'm-1', goodKes: 3800, fairKes: 2400, brokenKes: 650},
  {modelId: 'm-2', goodKes: 2900, fairKes: 1750, brokenKes: 450},
  {modelId: 'm-3', goodKes: 15500, fairKes: 11200, brokenKes: 2800},
  {modelId: 'm-4', goodKes: 20500, fairKes: 15400, brokenKes: 3600},
  {modelId: 'm-5', goodKes: 3400, fairKes: 2100, brokenKes: 500},
  {modelId: 'm-6', goodKes: 13800, fairKes: 9400, brokenKes: 2400},
  {modelId: 'm-7', goodKes: 12200, fairKes: 8400, brokenKes: 2100},
  {modelId: 'm-8', goodKes: 10900, fairKes: 7600, brokenKes: 1900},
  {modelId: 'm-9', goodKes: 24500, fairKes: 17200, brokenKes: 4200},
  {modelId: 'm-10', goodKes: 1950, fairKes: 1250, brokenKes: 300},
  {modelId: 'm-11', goodKes: 2600, fairKes: 1700, brokenKes: 650},
];

const INITIAL_PRICE_LISTS: PriceListRecord[] = [
  {
    id: 'pl-draft-q4',
    code: 'PL-2026-12-D2',
    name: 'December Festive & Q1 2027 Tariff (Draft)',
    status: 'Draft',
    updatedAt: '10 Dec 2026 · 10:45',
    updatedBy: 'Fatuma Hassan',
    hubWeightTolerancePct: 5.0,
    minPickupValueKes: 600,
    bulkRates: [
      {categoryId: 'cat-appliances', categoryName: 'Small Kitchen Appliances', kesPerKg: 60, note: 'Microwaves, kettles, blenders'},
      {categoryId: 'cat-cables', categoryName: 'Chargers, Cables & Adapters', kesPerKg: 45, note: 'Mixed copper harnesses & bricks'},
    ],
    modelPrices: BASE_LIVE_MODEL_PRICES.map((row) => {
      if (row.modelId === 'm-3') return {...row, goodKes: 16200, fairKes: 11800};
      if (row.modelId === 'm-6') return {...row, goodKes: 14500, fairKes: 9900};
      if (row.modelId === 'm-9') return {...row, goodKes: 25500};
      return {...row};
    }),
  },
  {
    id: 'pl-live-q4',
    code: 'PL-2026-11-LIVE',
    name: 'November – December Standard Nairobi Buyback',
    status: 'Published',
    updatedAt: '01 Nov 2026 · 08:00',
    updatedBy: 'Fatuma Hassan',
    publishedAt: '01 Nov 2026',
    hubWeightTolerancePct: 5.0,
    minPickupValueKes: 500,
    bulkRates: [
      {categoryId: 'cat-appliances', categoryName: 'Small Kitchen Appliances', kesPerKg: 55, note: 'Microwaves, kettles, blenders'},
      {categoryId: 'cat-cables', categoryName: 'Chargers, Cables & Adapters', kesPerKg: 40, note: 'Mixed copper harnesses & bricks'},
    ],
    modelPrices: BASE_LIVE_MODEL_PRICES.map((r) => ({...r})),
  },
  {
    id: 'pl-retired-q3',
    code: 'PL-2026-08-RET',
    name: 'Q3 Pilot Launch Tariff (Ruaka & Westlands)',
    status: 'Retired',
    updatedAt: '15 Aug 2026 · 09:15',
    updatedBy: 'Fatuma Hassan',
    publishedAt: '15 Aug 2026',
    retiredAt: '31 Oct 2026',
    hubWeightTolerancePct: 7.5,
    minPickupValueKes: 400,
    bulkRates: [
      {categoryId: 'cat-appliances', categoryName: 'Small Kitchen Appliances', kesPerKg: 50, note: 'Launch bulk rate'},
      {categoryId: 'cat-cables', categoryName: 'Chargers, Cables & Adapters', kesPerKg: 35, note: 'Launch cable rate'},
    ],
    modelPrices: BASE_LIVE_MODEL_PRICES.map((r) => ({
      ...r,
      goodKes: Math.round(r.goodKes * 0.92),
      fairKes: Math.round(r.fairKes * 0.92),
      brokenKes: Math.round(r.brokenKes * 0.9),
    })),
  },
];

const INITIAL_RIDER_AGREEMENTS: RiderRateAgreement[] = [
  {
    id: 'AGR-2026-KVN-02',
    riderId: 'r-kevin',
    riderName: 'Kevin Otieno',
    zone: 'Ruaka Zone',
    baseFeeKes: 350,
    perKmKes: 20,
    perPickupKes: 20,
    effectiveFrom: '01 Nov 2026',
    effectiveTo: '31 Jan 2027',
    signedDocName: 'kevin-otieno-signed-q4-2026.pdf',
    signedDocSize: '418 KB',
    signedAt: '29 Oct 2026',
    status: 'Active',
    note: 'Standard Ruaka van & electric trike tariff',
  },
  {
    id: 'AGR-2026-KVN-01',
    riderId: 'r-kevin',
    riderName: 'Kevin Otieno',
    zone: 'Ruaka Zone',
    baseFeeKes: 300,
    perKmKes: 18,
    perPickupKes: 15,
    effectiveFrom: '01 Aug 2026',
    effectiveTo: '31 Oct 2026',
    signedDocName: 'kevin-otieno-pilot-aug2026.pdf',
    signedDocSize: '382 KB',
    signedAt: '30 Jul 2026',
    status: 'Superseded',
    note: 'Initial Ruaka pilot contract',
  },
  {
    id: 'AGR-2026-GRC-02',
    riderId: 'r-grace',
    riderName: 'Grace Wanjiku',
    zone: 'Westlands Zone',
    baseFeeKes: 350,
    perKmKes: 22,
    perPickupKes: 20,
    effectiveFrom: '01 Nov 2026',
    effectiveTo: '31 Jan 2027',
    signedDocName: 'grace-wanjiku-westlands-signed.pdf',
    signedDocSize: '512 KB',
    signedAt: '28 Oct 2026',
    status: 'Active',
    note: 'Includes Westlands commercial gate allowance',
  },
  {
    id: 'AGR-2026-GRC-01',
    riderId: 'r-grace',
    riderName: 'Grace Wanjiku',
    zone: 'Westlands Zone',
    baseFeeKes: 300,
    perKmKes: 18,
    perPickupKes: 18,
    effectiveFrom: '01 Sep 2026',
    effectiveTo: '31 Oct 2026',
    signedDocName: 'grace-wanjiku-sept2026.pdf',
    signedDocSize: '405 KB',
    signedAt: '29 Aug 2026',
    status: 'Superseded',
    note: 'Westlands Q3 probationary agreement',
  },
  {
    id: 'AGR-2026-BRN-01',
    riderId: 'r-brian',
    riderName: 'Brian Kipchoge',
    zone: 'Kasarani Zone',
    baseFeeKes: 360,
    perKmKes: 20,
    perPickupKes: 20,
    effectiveFrom: '15 Nov 2026',
    effectiveTo: '15 Feb 2027',
    signedDocName: 'brian-kipchoge-kasarani-signed.pdf',
    signedDocSize: '460 KB',
    signedAt: '12 Nov 2026',
    status: 'Active',
    note: 'Kasarani & Roysambu route rate',
  },
  {
    id: 'AGR-2026-DNS-01',
    riderId: 'r-dennis',
    riderName: 'Dennis Mwangi',
    zone: 'Kilimani Zone',
    baseFeeKes: 340,
    perKmKes: 22,
    perPickupKes: 20,
    effectiveFrom: '01 Nov 2026',
    effectiveTo: '31 Jan 2027',
    signedDocName: 'dennis-mwangi-kilimani-signed.pdf',
    signedDocSize: '390 KB',
    signedAt: '31 Oct 2026',
    status: 'Active',
    note: 'Kilimani & South B corridor contract',
  },
  {
    id: 'AGR-2026-MRC-01',
    riderId: 'r-mercy',
    riderName: 'Mercy Muthoni',
    zone: 'South B Zone',
    baseFeeKes: 340,
    perKmKes: 20,
    perPickupKes: 20,
    effectiveFrom: '20 Nov 2026',
    effectiveTo: '20 Feb 2027',
    signedDocName: 'mercy-muthoni-southb-signed.pdf',
    signedDocSize: '442 KB',
    signedAt: '18 Nov 2026',
    status: 'Active',
    note: 'South B & Langata soft-launch rate',
  },
  {
    id: 'AGR-2026-SML-01',
    riderId: 'r-samuel',
    riderName: 'Samuel Njoroge',
    zone: 'Ruaka Backup',
    baseFeeKes: 380,
    perKmKes: 22,
    perPickupKes: 25,
    effectiveFrom: '01 Dec 2026',
    effectiveTo: '28 Feb 2027',
    signedDocName: 'samuel-njoroge-overflow-signed.pdf',
    signedDocSize: '398 KB',
    signedAt: '29 Nov 2026',
    status: 'Active',
    note: 'Overflow & Jamhuri holiday catch-up rate',
  },
];

// ============================================================================
// SUB-WORKSPACE 1: CATALOGUE (CATEGORIES, BRANDS & MODELS WITH SEARCH)
// ============================================================================

export function AdminCatalogueView({
  categories,
  setCategories,
  models,
  setModels,
  onJumpToPriceEditor,
}: {
  categories: CatalogueCategory[];
  setCategories: React.Dispatch<React.SetStateAction<CatalogueCategory[]>>;
  models: CatalogueModel[];
  setModels: React.Dispatch<React.SetStateAction<CatalogueModel[]>>;
  onJumpToPriceEditor: () => void;
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState<'all' | 'priced' | 'bulk'>('all');
  const [showAddModel, setShowAddModel] = useState(false);
  const [newBrand, setNewBrand] = useState('');
  const [newModelName, setNewModelName] = useState('');
  const [newCategoryId, setNewCategoryId] = useState('cat-phones');
  const [toast, setToast] = useState<string | null>(null);

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return models.filter((m) => {
      if (categoryFilter !== 'all' && m.categoryId !== categoryFilter) return false;
      if (modeFilter !== 'all' && m.pricingMode !== modeFilter) return false;
      if (q) {
        const cat = categories.find((c) => c.id === m.categoryId);
        const hit =
          m.brand.toLowerCase().includes(q) ||
          m.model.toLowerCase().includes(q) ||
          m.skuCode.toLowerCase().includes(q) ||
          (cat?.name.toLowerCase().includes(q) ?? false);
        if (!hit) return false;
      }
      return true;
    });
  }, [models, categories, search, categoryFilter, modeFilter]);

  const toggleCategoryWipe = (catId: string) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === catId ? {...c, needsDataWipe: !c.needsDataWipe} : c))
    );
    setModels((prev) =>
      prev.map((m) =>
        m.categoryId === catId ? {...m, needsDataWipe: !m.needsDataWipe} : m
      )
    );
  };

  const toggleCategoryPricingMode = (catId: string) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId
          ? {...c, pricingMode: c.pricingMode === 'priced' ? 'bulk' : 'priced'}
          : c
      )
    );
  };

  const handleAddModel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrand.trim() || !newModelName.trim()) return;
    const cat = categories.find((c) => c.id === newCategoryId) ?? categories[0];
    const id = `m-${Date.now()}`;
    const skuCode = `${cat.id.replace('cat-', '').slice(0, 3).toUpperCase()}-${newBrand
      .trim()
      .slice(0, 3)
      .toUpperCase()}-${String(models.length + 1).padStart(2, '0')}`;

    const created: CatalogueModel = {
      id,
      brand: newBrand.trim(),
      model: newModelName.trim(),
      categoryId: cat.id,
      skuCode,
      pricingMode: cat.pricingMode,
      needsDataWipe: cat.needsDataWipe,
      active: true,
    };
    setModels((prev) => [created, ...prev]);
    setToast(`Added ${created.brand} ${created.model} (${created.skuCode}) to ${cat.name}.`);
    setNewBrand('');
    setNewModelName('');
    setShowAddModel(false);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role="status"
          className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-3 flex items-center justify-between gap-3 text-xs font-bold text-[#0D6E48]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {toast}
          </span>
          <button type="button" onClick={() => setToast(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Categories Overview Table (Priced vs Bulk, Needs Data Wipe flag) */}
      <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ECE8DD] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0C291E]">
              Hardware &amp; bulk categories
            </h3>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Defines whether items price per model × condition or weigh in bulk per kg, and enforces Hub data wipe rules
            </p>
          </div>
          <button
            type="button"
            onClick={onJumpToPriceEditor}
            className="min-h-[38px] px-4 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-bold text-[#0C291E] hover:bg-[#F2EFE6] flex items-center gap-1.5"
          >
            <span>Open Price list editor</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden={true} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-5">Example devices / materials</th>
                <th className="py-3 px-5">Pricing mode</th>
                <th className="py-3 px-5">Needs data wipe</th>
                <th className="py-3 px-5 text-right">Models</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DD] text-xs">
              {categories.map((cat) => {
                const count = models.filter((m) => m.categoryId === cat.id).length;
                return (
                  <tr key={cat.id} className="hover:bg-[#FAF8F2]">
                    <td className="py-3.5 px-5 font-bold text-sm text-[#0C291E]">
                      {cat.name}
                    </td>
                    <td className="py-3.5 px-5 text-[#446155]">{cat.exampleItems}</td>
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => toggleCategoryPricingMode(cat.id)}
                        className={`px-2.5 py-1 rounded-lg font-bold border ${
                          cat.pricingMode === 'priced'
                            ? 'bg-[#EAF9F1] border-[#BCEAD5] text-[#0D6E48]'
                            : 'bg-[#E6F4FE] border-[#B6DDFB] text-[#0E5A8A]'
                        }`}
                      >
                        {cat.pricingMode === 'priced' ? 'Priced (Model × Cond)' : 'Bulk (KES / kg)'}
                      </button>
                    </td>
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => toggleCategoryWipe(cat.id)}
                        className={`px-2.5 py-1 rounded-lg font-bold border ${
                          cat.needsDataWipe
                            ? 'bg-[#FFF5DF] border-[#F3D89A] text-[#8C5200]'
                            : 'bg-[#FAF8F2] border-[#E2DDD0] text-[#5A7569]'
                        }`}
                      >
                        {cat.needsDataWipe ? 'Needs data wipe · Required' : 'No wipe needed'}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono font-bold text-[#0C291E] tabular-nums">
                      {count}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Brands & Models Search + Directory */}
      <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
        <div className="p-5 border-b border-[#ECE8DD] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0C291E]">
                Brands &amp; models catalogue ({filteredModels.length})
              </h3>
              <p className="text-xs text-[#5A7569]">
                Synced to the Minter booking calculator and Rider doorstep lookup
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModel((v) => !v)}
              className="min-h-[40px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden={true} />
              <span>Add brand / model</span>
            </button>
          </div>

          {showAddModel && (
            <form
              onSubmit={handleAddModel}
              className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-[#446155] mb-1">
                  Brand
                </label>
                <input
                  type="text"
                  required
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  placeholder="e.g. Samsung, Xiaomi"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#446155] mb-1">
                  Model name
                </label>
                <input
                  type="text"
                  required
                  value={newModelName}
                  onChange={(e) => setNewModelName(e.target.value)}
                  placeholder="e.g. Redmi Note 12"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#446155] mb-1">
                  Category
                </label>
                <select
                  value={newCategoryId}
                  onChange={(e) => setNewCategoryId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D4CEC2] text-xs font-bold text-[#0C291E]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.pricingMode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 min-h-[40px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold"
                >
                  Save model
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModel(false)}
                  className="min-h-[40px] px-3 rounded-xl border border-[#D4CEC2] bg-white text-xs font-semibold text-[#446155]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Search & Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search
                className="w-4 h-4 text-[#5A7569] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden={true}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search brand, model, SKU code, or category..."
                className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-medium text-[#0C291E]"
              />
            </div>
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="md:col-span-3 h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by pricing type"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'all' | 'priced' | 'bulk')}
              className="md:col-span-3 h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
            >
              <option value="all">All pricing types</option>
              <option value="priced">Priced per model</option>
              <option value="bulk">Bulk per kg</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                <th className="py-3 px-5">SKU</th>
                <th className="py-3 px-5">Brand &amp; Model</th>
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-5">Pricing type</th>
                <th className="py-3 px-5">Data wipe</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DD] text-xs">
              {filteredModels.map((m) => {
                const cat = categories.find((c) => c.id === m.categoryId);
                return (
                  <tr key={m.id} className="hover:bg-[#FAF8F2]">
                    <td className="py-3.5 px-5 font-mono font-bold text-[#446155]">
                      {m.skuCode}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="font-bold text-sm text-[#0C291E]">{m.brand}</span>{' '}
                      <span className="text-sm text-[#0C291E]">{m.model}</span>
                    </td>
                    <td className="py-3.5 px-5 text-[#446155] font-medium">
                      {cat?.name ?? m.categoryId}
                    </td>
                    <td className="py-3.5 px-5 font-semibold">
                      <span
                        className={
                          m.pricingMode === 'priced' ? 'text-[#0D6E48]' : 'text-[#0E5A8A]'
                        }
                      >
                        {m.pricingMode === 'priced' ? 'Priced model' : 'Bulk per kg'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={
                          m.needsDataWipe
                            ? 'font-bold text-[#8C5200]'
                            : 'text-[#5A7569]'
                        }
                      >
                        {m.needsDataWipe ? 'Needs data wipe' : 'Not required'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setModels((prev) =>
                            prev.map((row) =>
                              row.id === m.id ? {...row, active: !row.active} : row
                            )
                          )
                        }
                        className={`font-bold ${
                          m.active ? 'text-[#0D6E48]' : 'text-[#9AA8A0]'
                        }`}
                      >
                        {m.active ? 'Active' : 'Hidden'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// SUB-WORKSPACE 2: PRICE LIST EDITOR (DRAFT/PUBLISHED/RETIRED + DIFF + PUBLISH)
// ============================================================================

export function AdminPriceListEditorView({models}: {models: CatalogueModel[]}) {
  const [priceLists, setPriceLists] = useState<PriceListRecord[]>(INITIAL_PRICE_LISTS);
  const [selectedListId, setSelectedListId] = useState<string>('pl-draft-q4');
  const [diffOnly, setDiffOnly] = useState<boolean>(false);
  const [modelSearch, setModelSearch] = useState<string>('');
  const [showPublishModal, setShowPublishModal] = useState<boolean>(false);
  const [publishToast, setPublishToast] = useState<string | null>(null);

  const selectedList =
    priceLists.find((l) => l.id === selectedListId) ?? priceLists[0];
  const liveList = useMemo(
    () => priceLists.find((l) => l.status === 'Published') ?? priceLists[1],
    [priceLists]
  );

  const isDraft = selectedList.status === 'Draft';

  // Compute granular diff vs Live Published Price List
  const diffEntries = useMemo(() => {
    const diffs: {label: string; from: string; to: string; delta: string}[] = [];
    if (!liveList || selectedList.id === liveList.id) return diffs;

    if (selectedList.hubWeightTolerancePct !== liveList.hubWeightTolerancePct) {
      diffs.push({
        label: 'Hub weight tolerance (%)',
        from: `${liveList.hubWeightTolerancePct.toFixed(1)}%`,
        to: `${selectedList.hubWeightTolerancePct.toFixed(1)}%`,
        delta: `${
          selectedList.hubWeightTolerancePct > liveList.hubWeightTolerancePct ? '+' : ''
        }${(selectedList.hubWeightTolerancePct - liveList.hubWeightTolerancePct).toFixed(1)}%`,
      });
    }

    if (selectedList.minPickupValueKes !== liveList.minPickupValueKes) {
      const d = selectedList.minPickupValueKes - liveList.minPickupValueKes;
      diffs.push({
        label: 'Minimum pickup value',
        from: `KES ${liveList.minPickupValueKes.toLocaleString()}`,
        to: `KES ${selectedList.minPickupValueKes.toLocaleString()}`,
        delta: `${d > 0 ? '+' : ''}KES ${d.toLocaleString()}`,
      });
    }

    selectedList.bulkRates.forEach((br) => {
      const liveBr = liveList.bulkRates.find((x) => x.categoryId === br.categoryId);
      if (liveBr && liveBr.kesPerKg !== br.kesPerKg) {
        const d = br.kesPerKg - liveBr.kesPerKg;
        diffs.push({
          label: `Bulk · ${br.categoryName}`,
          from: `KES ${liveBr.kesPerKg}/kg`,
          to: `KES ${br.kesPerKg}/kg`,
          delta: `${d > 0 ? '+' : ''}KES ${d}/kg`,
        });
      }
    });

    selectedList.modelPrices.forEach((mp) => {
      const liveMp = liveList.modelPrices.find((x) => x.modelId === mp.modelId);
      const mdl = models.find((m) => m.id === mp.modelId);
      const name = mdl ? `${mdl.brand} ${mdl.model}` : mp.modelId;
      if (!liveMp) return;
      (
        [
          ['goodKes', 'Good'],
          ['fairKes', 'Fair'],
          ['brokenKes', 'Broken'],
        ] as const
      ).forEach(([field, condLabel]) => {
        if (mp[field] !== liveMp[field]) {
          const d = mp[field] - liveMp[field];
          diffs.push({
            label: `${name} · ${condLabel}`,
            from: `KES ${liveMp[field].toLocaleString()}`,
            to: `KES ${mp[field].toLocaleString()}`,
            delta: `${d > 0 ? '+' : ''}KES ${d.toLocaleString()}`,
          });
        }
      });
    });

    return diffs;
  }, [selectedList, liveList, models]);

  const updateSelectedDraft = (updater: (pl: PriceListRecord) => PriceListRecord) => {
    if (!isDraft) return;
    setPriceLists((prev) =>
      prev.map((pl) =>
        pl.id === selectedList.id
          ? {...updater(pl), updatedAt: '11 Dec 2026 · Just now'}
          : pl
      )
    );
  };

  const handleCreateNewDraftFromLive = () => {
    const newDraft: PriceListRecord = {
      ...liveList,
      id: `pl-draft-${Date.now()}`,
      code: `PL-2026-12-D${priceLists.length + 1}`,
      name: 'New Price Revision (Draft)',
      status: 'Draft',
      updatedAt: '11 Dec 2026 · Just now',
      updatedBy: 'Fatuma Hassan',
      publishedAt: undefined,
      retiredAt: undefined,
      bulkRates: liveList.bulkRates.map((b) => ({...b})),
      modelPrices: liveList.modelPrices.map((m) => ({...m})),
    };
    setPriceLists((prev) => [newDraft, ...prev]);
    setSelectedListId(newDraft.id);
  };

  const handleConfirmPublish = () => {
    if (!isDraft) return;
    setPriceLists((prev) =>
      prev.map((pl) => {
        if (pl.id === selectedList.id) {
          return {
            ...pl,
            status: 'Published',
            publishedAt: '11 Dec 2026',
            updatedAt: '11 Dec 2026 · Published now',
          };
        }
        if (pl.status === 'Published') {
          return {
            ...pl,
            status: 'Retired',
            retiredAt: '11 Dec 2026',
          };
        }
        return pl;
      })
    );
    setPublishToast(
      `${selectedList.code} published live (${diffEntries.length} updates). All existing bookings retain their locked tariff snapshot.`
    );
    setShowPublishModal(false);
  };

  const visibleModelRows = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    return selectedList.modelPrices.filter((mp) => {
      const mdl = models.find((m) => m.id === mp.modelId);
      const liveMp = liveList?.modelPrices.find((x) => x.modelId === mp.modelId);
      const hasChange =
        liveMp &&
        (liveMp.goodKes !== mp.goodKes ||
          liveMp.fairKes !== mp.fairKes ||
          liveMp.brokenKes !== mp.brokenKes);
      if (diffOnly && !hasChange) return false;
      if (q && mdl) {
        const hit =
          mdl.brand.toLowerCase().includes(q) ||
          mdl.model.toLowerCase().includes(q) ||
          mdl.skuCode.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [selectedList, liveList, models, diffOnly, modelSearch]);

  return (
    <div className="space-y-6">
      {publishToast && (
        <div
          role="status"
          className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-3.5 flex items-center justify-between gap-3 text-xs font-bold text-[#0D6E48]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {publishToast}
          </span>
          <button type="button" onClick={() => setPublishToast(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Price Lists Selector (Draft / Published / Retired) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {priceLists.map((pl) => {
          const active = pl.id === selectedList.id;
          return (
            <button
              key={pl.id}
              type="button"
              onClick={() => setSelectedListId(pl.id)}
              className={`rounded-2xl border p-5 text-left space-y-2 transition-colors ${
                active
                  ? 'bg-white border-[#0C291E] ring-1 ring-[#0C291E]'
                  : 'bg-white border-[#E2DDD0] hover:border-[#0C291E]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-[#446155]">{pl.code}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-lg font-bold ${
                    pl.status === 'Published'
                      ? 'bg-[#EAF9F1] text-[#0D6E48]'
                      : pl.status === 'Draft'
                        ? 'bg-[#FFF5DF] text-[#8C5200]'
                        : 'bg-[#F2EFE6] text-[#5A7569]'
                  }`}
                >
                  {pl.status}
                </span>
              </div>
              <p className="font-display text-base font-bold text-[#0C291E] leading-snug">
                {pl.name}
              </p>
              <p className="text-xs text-[#5A7569]">
                Updated {pl.updatedAt} · {pl.updatedBy}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Price List Editor Workspace */}
      <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECE8DD] pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-bold text-[#0D7A52]">
                {selectedList.code}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-[#0C291E]">{selectedList.status}</span>
            </div>
            <h3 className="font-display text-xl font-bold text-[#0C291E] mt-0.5">
              {selectedList.name}
            </h3>
            {!isDraft && (
              <p className="text-xs text-[#5A7569] mt-0.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" aria-hidden={true} />
                <span>
                  Read-only {selectedList.status.toLowerCase()} snapshot. Clone to a new draft to edit rates.
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isDraft ? (
              <button
                type="button"
                onClick={handleCreateNewDraftFromLive}
                className="min-h-[42px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" aria-hidden={true} />
                <span>Create draft from live list</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowPublishModal(true)}
                className="min-h-[44px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold hover:brightness-95 flex items-center gap-2 whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden={true} />
                <span>Publish ({diffEntries.length} changes)</span>
              </button>
            )}
          </div>
        </div>

        {/* Guardrails (Hub weight tolerance %, Min pickup value KES) + Bulk Rates / kg */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-1.5">
              <label
                htmlFor="pl-tolerance"
                className="block text-xs font-bold text-[#446155]"
              >
                Hub weight tolerance (%)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="pl-tolerance"
                  type="number"
                  step="0.5"
                  disabled={!isDraft}
                  value={selectedList.hubWeightTolerancePct}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    updateSelectedDraft((pl) => ({...pl, hubWeightTolerancePct: val}));
                  }}
                  className="w-24 h-10 px-3 rounded-lg bg-white border border-[#D4CEC2] font-mono text-sm font-bold text-[#0C291E] disabled:opacity-65"
                />
                <span className="text-xs font-mono text-[#5A7569]">% ± band</span>
              </div>
              <p className="text-[11px] text-[#5A7569]">
                Live: {liveList.hubWeightTolerancePct.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-1.5">
              <label
                htmlFor="pl-min-pickup"
                className="block text-xs font-bold text-[#446155]"
              >
                Minimum pickup value (KES)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="pl-min-pickup"
                  type="number"
                  step="50"
                  disabled={!isDraft}
                  value={selectedList.minPickupValueKes}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    updateSelectedDraft((pl) => ({...pl, minPickupValueKes: val}));
                  }}
                  className="w-28 h-10 px-3 rounded-lg bg-white border border-[#D4CEC2] font-mono text-sm font-bold text-[#0C291E] disabled:opacity-65"
                />
                <span className="text-xs font-mono text-[#5A7569]">KES</span>
              </div>
              <p className="text-[11px] text-[#5A7569]">
                Live: KES {liveList.minPickupValueKes.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Bulk Rates per kg */}
          <div className="lg:col-span-7 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#0C291E]">
              Bulk category rates (KES per kg)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedList.bulkRates.map((br) => {
                const liveBr = liveList.bulkRates.find((x) => x.categoryId === br.categoryId);
                const changed = liveBr && liveBr.kesPerKg !== br.kesPerKg;
                return (
                  <div
                    key={br.categoryId}
                    className="rounded-xl bg-white border border-[#E2DDD0] p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0C291E] truncate">
                        {br.categoryName}
                      </p>
                      <p className="text-[11px] text-[#5A7569] truncate">
                        Live: KES {liveBr?.kesPerKg ?? br.kesPerKg}/kg
                        {changed && (
                          <span className="ml-1.5 font-bold text-[#0D7A52]">
                            ({br.kesPerKg > (liveBr?.kesPerKg ?? 0) ? '+' : ''}
                            {br.kesPerKg - (liveBr?.kesPerKg ?? 0)})
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        disabled={!isDraft}
                        aria-label={`${br.categoryName} KES per kg`}
                        value={br.kesPerKg}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          updateSelectedDraft((pl) => ({
                            ...pl,
                            bulkRates: pl.bulkRates.map((row) =>
                              row.categoryId === br.categoryId
                                ? {...row, kesPerKg: val}
                                : row
                            ),
                          }));
                        }}
                        className="w-20 h-9 px-2.5 rounded-lg bg-[#FAF8F2] border border-[#D4CEC2] font-mono text-xs font-bold text-[#0C291E] text-right disabled:opacity-65"
                      />
                      <span className="text-[11px] text-[#5A7569] font-mono">/kg</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Diff Panel vs Live Published List */}
        {selectedList.id !== liveList.id && (
          <div className="rounded-xl bg-[#FFF5DF]/75 border border-[#F3D89A] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#8C5200]">
                Diff vs live published list ({liveList.code}): {diffEntries.length} pending changes
              </p>
              <button
                type="button"
                onClick={() => setDiffOnly((v) => !v)}
                className="text-xs font-bold text-[#0C291E] underline"
              >
                {diffOnly ? 'Show all models' : 'Filter matrix to changed models only'}
              </button>
            </div>
            {diffEntries.length === 0 ? (
              <p className="text-xs text-[#5A7569]">
                No differences from {liveList.code}. Adjust any KES amount or guardrail below to stage changes.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
                {diffEntries.map((d, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg bg-white border border-[#F3D89A] px-3 py-2 flex items-center justify-between gap-2 text-xs tabular-nums"
                  >
                    <span className="font-semibold text-[#0C291E] truncate">{d.label}</span>
                    <span className="font-mono shrink-0 text-[#446155]">
                      {d.from} → <strong className="text-[#0D6E48]">{d.to}</strong> ({d.delta})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Model × Condition KES Matrix */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-display text-base font-bold text-[#0C291E]">
              Model × condition buyback table (KES)
            </h4>
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-[#5A7569] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden={true}
              />
              <input
                type="text"
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                placeholder="Filter model in matrix..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E2DDD0] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                  <th className="py-3 px-4">Brand &amp; Model</th>
                  <th className="py-3 px-4">Good (Powers on, clean)</th>
                  <th className="py-3 px-4">Fair (Cracked / worn)</th>
                  <th className="py-3 px-4">Broken (Parts recovery)</th>
                  <th className="py-3 px-4 text-right">Diff vs Live</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DD] text-xs">
                {visibleModelRows.map((mp) => {
                  const mdl = models.find((m) => m.id === mp.modelId);
                  const liveMp = liveList?.modelPrices.find(
                    (x) => x.modelId === mp.modelId
                  );
                  const diffGood = liveMp ? mp.goodKes - liveMp.goodKes : 0;
                  const diffFair = liveMp ? mp.fairKes - liveMp.fairKes : 0;
                  const diffBroken = liveMp ? mp.brokenKes - liveMp.brokenKes : 0;
                  const anyDiff = diffGood !== 0 || diffFair !== 0 || diffBroken !== 0;

                  return (
                    <tr
                      key={mp.modelId}
                      className={anyDiff ? 'bg-[#FFF5DF]/35' : 'hover:bg-[#FAF8F2]'}
                    >
                      <td className="py-3 px-4">
                        <p className="font-bold text-sm text-[#0C291E]">
                          {mdl ? `${mdl.brand} ${mdl.model}` : mp.modelId}
                        </p>
                        <p className="font-mono text-[11px] text-[#5A7569]">
                          {mdl?.skuCode}
                        </p>
                      </td>
                      {(['goodKes', 'fairKes', 'brokenKes'] as const).map((field) => {
                        const liveVal = liveMp?.[field] ?? mp[field];
                        const changed = mp[field] !== liveVal;
                        return (
                          <td key={field} className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                step="50"
                                disabled={!isDraft}
                                value={mp[field]}
                                onChange={(e) => {
                                  const val = Number(e.target.value) || 0;
                                  updateSelectedDraft((pl) => ({
                                    ...pl,
                                    modelPrices: pl.modelPrices.map((row) =>
                                      row.modelId === mp.modelId
                                        ? {...row, [field]: val}
                                        : row
                                    ),
                                  }));
                                }}
                                className={`w-28 h-9 px-2.5 rounded-lg border font-mono text-xs font-bold text-right tabular-nums disabled:opacity-65 ${
                                  changed
                                    ? 'bg-[#EAF9F1] border-[#0D7A52] text-[#0D6E48]'
                                    : 'bg-[#FAF8F2] border-[#D4CEC2] text-[#0C291E]'
                                }`}
                              />
                              {changed && (
                                <span className="font-mono text-[11px] font-bold text-[#0D7A52] tabular-nums">
                                  {mp[field] > liveVal ? '+' : ''}
                                  {(mp[field] - liveVal).toLocaleString()}
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {anyDiff ? (
                          <span className="font-bold text-[#8C5200]">Modified</span>
                        ) : (
                          <span className="text-[#9AA8A0]">Same as live</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Publish Confirmation Modal (Explaining existing bookings keep old prices + diff) */}
      {showPublishModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-pricelist-title"
          className="fixed inset-0 z-50 bg-[#0C291E]/65 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#0D7A52]">
                  Publish Price List · {selectedList.code}
                </p>
                <h3
                  id="publish-pricelist-title"
                  className="font-display text-2xl font-bold text-[#0C291E] mt-0.5"
                >
                  Confirm tariff publish
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                aria-label="Close publish confirmation"
                className="w-9 h-9 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] flex items-center justify-center text-[#446155]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Existing Bookings Keep Their Old Prices Notice */}
            <div className="rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] p-4 space-y-1.5 text-xs text-[#0D6E48]">
              <p className="font-bold flex items-center gap-1.5">
                <Lock className="w-4 h-4 shrink-0" aria-hidden={true} />
                <span>Existing bookings keep their old prices</span>
              </p>
              <p className="leading-relaxed">
                All already-booked, rider-collected, and hub-checked pickups stay locked at the{' '}
                <strong className="font-mono">{liveList.code}</strong> rates captured at booking time. Only new Minter bookings created after publishing will use{' '}
                <strong className="font-mono">{selectedList.code}</strong>, while{' '}
                <strong className="font-mono">{liveList.code}</strong> moves to <strong>Retired</strong>.
              </p>
            </div>

            {/* Diff Summary List */}
            <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-2 max-h-56 overflow-y-auto">
              <p className="text-xs font-bold text-[#0C291E]">
                Summary of changes ({diffEntries.length})
              </p>
              {diffEntries.length === 0 ? (
                <p className="text-xs text-[#5A7569]">
                  Identical values to current live tariff.
                </p>
              ) : (
                <div className="divide-y divide-[#ECE8DD] text-xs">
                  {diffEntries.map((d, i) => (
                    <div key={i} className="py-1.5 flex items-center justify-between gap-3 tabular-nums">
                      <span className="text-[#446155] truncate">{d.label}</span>
                      <span className="font-mono font-bold text-[#0C291E] shrink-0">
                        {d.from} → {d.to}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="min-h-[42px] px-4 rounded-xl border border-[#D4CEC2] bg-white text-xs font-bold text-[#0C291E]"
              >
                Keep as Draft
              </button>
              <button
                type="button"
                onClick={handleConfirmPublish}
                className="min-h-[44px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold hover:brightness-95"
              >
                Confirm &amp; publish live
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SUB-WORKSPACE 3: RIDER RATE AGREEMENTS (BASE + KM + PICKUP + DOC + HISTORY)
// ============================================================================

export function AdminRiderRateAgreementsView() {
  const [agreements, setAgreements] = useState<RiderRateAgreement[]>(INITIAL_RIDER_AGREEMENTS);
  const [selectedRiderId, setSelectedRiderId] = useState<string>('r-kevin');
  const [sampleKm, setSampleKm] = useState<number>(28.4);
  const [samplePickups, setSamplePickups] = useState<number>(14);

  const selectedRider =
    ADMIN_RIDERS_POOL.find((r) => r.id === selectedRiderId) ?? ADMIN_RIDERS_POOL[0];

  const activeAgreement = useMemo(
    () =>
      agreements.find(
        (a) => a.riderId === selectedRiderId && a.status === 'Active'
      ) ?? agreements[0],
    [agreements, selectedRiderId]
  );

  const pastAgreements = useMemo(
    () =>
      agreements.filter(
        (a) => a.riderId === selectedRiderId && a.status === 'Superseded'
      ),
    [agreements, selectedRiderId]
  );

  // Draft editing state synced when rider changes
  const [draftBase, setDraftBase] = useState<number>(activeAgreement.baseFeeKes);
  const [draftPerKm, setDraftPerKm] = useState<number>(activeAgreement.perKmKes);
  const [draftPerPickup, setDraftPerPickup] = useState<number>(activeAgreement.perPickupKes);
  const [draftEffFrom, setDraftEffFrom] = useState<string>('15 Dec 2026');
  const [draftEffTo, setDraftEffTo] = useState<string>('31 Mar 2027');
  const [draftDocName, setDraftDocName] = useState<string>(activeAgreement.signedDocName);
  const [draftDocSize, setDraftDocSize] = useState<string>(activeAgreement.signedDocSize);
  const [draftNote, setDraftNote] = useState<string>(activeAgreement.note);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const selectRider = (riderId: string) => {
    setSelectedRiderId(riderId);
    const current =
      agreements.find((a) => a.riderId === riderId && a.status === 'Active') ??
      agreements[0];
    setDraftBase(current.baseFeeKes);
    setDraftPerKm(current.perKmKes);
    setDraftPerPickup(current.perPickupKes);
    setDraftDocName(current.signedDocName);
    setDraftDocSize(current.signedDocSize);
    setDraftNote(current.note);
    setSavedBanner(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDraftDocName(file.name);
    const kb = Math.max(12, Math.round(file.size / 1024));
    setDraftDocSize(`${kb} KB`);
  };

  const handleIssueNewAgreement = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `AGR-2026-${selectedRider.name
      .split(' ')[0]
      .slice(0, 3)
      .toUpperCase()}-${String(agreements.length + 1).padStart(2, '0')}`;
    const newRecord: RiderRateAgreement = {
      id: newId,
      riderId: selectedRider.id,
      riderName: selectedRider.name,
      zone: selectedRider.zone,
      baseFeeKes: draftBase,
      perKmKes: draftPerKm,
      perPickupKes: draftPerPickup,
      effectiveFrom: draftEffFrom,
      effectiveTo: draftEffTo,
      signedDocName: draftDocName,
      signedDocSize: draftDocSize,
      signedAt: '11 Dec 2026',
      status: 'Active',
      note: draftNote.trim() || 'Updated rider tariff agreement',
    };

    setAgreements((prev) => [
      newRecord,
      ...prev.map((a) =>
        a.riderId === selectedRider.id && a.status === 'Active'
          ? {...a, status: 'Superseded' as const, effectiveTo: '14 Dec 2026'}
          : a
      ),
    ]);
    setSavedBanner(
      `Published ${newId} for ${selectedRider.name} (KES ${draftBase} base + KES ${draftPerKm}/km + KES ${draftPerPickup}/pickup). Previous contract archived to history.`
    );
  };

  const sampleTripTotal =
    draftBase + Math.round(sampleKm * draftPerKm) + samplePickups * draftPerPickup;

  return (
    <div className="space-y-6">
      {savedBanner && (
        <div
          role="status"
          className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-3.5 flex items-center justify-between gap-3 text-xs font-bold text-[#0D6E48]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {savedBanner}
          </span>
          <button type="button" onClick={() => setSavedBanner(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: Rider Roster & Active Rate Summary (4 cols) */}
        <section className="xl:col-span-4 space-y-2.5">
          {ADMIN_RIDERS_POOL.map((rider) => {
            const active = agreements.find(
              (a) => a.riderId === rider.id && a.status === 'Active'
            );
            const isSel = rider.id === selectedRiderId;
            return (
              <button
                key={rider.id}
                type="button"
                onClick={() => selectRider(rider.id)}
                className={`w-full text-left rounded-2xl border p-4 space-y-1.5 transition-colors ${
                  isSel
                    ? 'bg-white border-[#0C291E] ring-1 ring-[#0C291E]'
                    : 'bg-white border-[#E2DDD0] hover:border-[#0C291E]/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-sm text-[#0C291E]">{rider.name}</span>
                  <span className="text-[#0D7A52] font-mono font-bold">
                    {active?.id ?? 'Unassigned'}
                  </span>
                </div>
                <p className="text-xs text-[#5A7569]">
                  {rider.zone} · {rider.phone}
                </p>
                {active && (
                  <p className="font-mono text-xs font-semibold text-[#0C291E] tabular-nums pt-1">
                    KES {active.baseFeeKes} base + {active.perKmKes}/km +{' '}
                    {active.perPickupKes}/pickup
                  </p>
                )}
              </button>
            );
          })}
        </section>

        {/* RIGHT: Agreement Editor, Signed Document Upload & History (8 cols) */}
        <div className="xl:col-span-8 space-y-6">
          <form
            onSubmit={handleIssueNewAgreement}
            className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECE8DD] pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#0D7A52]">
                  Active contract: {activeAgreement.id} · {activeAgreement.effectiveFrom} –{' '}
                  {activeAgreement.effectiveTo}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#0C291E] mt-0.5">
                  {selectedRider.name} · Rider rate agreement
                </h3>
                <p className="text-xs text-[#5A7569] mt-0.5">
                  {selectedRider.zone} · Used automatically by Approvals to compute M-Pesa trip fees
                </p>
              </div>
              <Truck className="w-5 h-5 text-[#0D7A52]" aria-hidden={true} />
            </div>

            {/* Base + Per km + Per pickup KES Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-1">
                <label className="block text-xs font-bold text-[#446155]">
                  Base trip fee (KES)
                </label>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={draftBase}
                  onChange={(e) => setDraftBase(Number(e.target.value) || 0)}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#D4CEC2] font-mono text-base font-bold text-[#0C291E]"
                />
              </div>

              <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-1">
                <label className="block text-xs font-bold text-[#446155]">
                  Per km rate (KES / km)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={draftPerKm}
                  onChange={(e) => setDraftPerKm(Number(e.target.value) || 0)}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#D4CEC2] font-mono text-base font-bold text-[#0C291E]"
                />
              </div>

              <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-1">
                <label className="block text-xs font-bold text-[#446155]">
                  Per pickup stop (KES)
                </label>
                <input
                  type="number"
                  min={0}
                  step={5}
                  value={draftPerPickup}
                  onChange={(e) => setDraftPerPickup(Number(e.target.value) || 0)}
                  className="w-full h-10 px-3 rounded-lg bg-white border border-[#D4CEC2] font-mono text-base font-bold text-[#0C291E]"
                />
              </div>
            </div>

            {/* Live Trip Fee Simulator */}
            <div className="rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-[#0D6E48]">Preview trip calculation:</span>
                <label className="flex items-center gap-1.5 text-[#0C291E]">
                  <span>km</span>
                  <input
                    type="number"
                    step="0.5"
                    value={sampleKm}
                    onChange={(e) => setSampleKm(Number(e.target.value) || 0)}
                    className="w-16 h-8 px-2 rounded-lg bg-white border border-[#BCEAD5] font-mono font-bold text-right"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-[#0C291E]">
                  <span>pickups</span>
                  <input
                    type="number"
                    value={samplePickups}
                    onChange={(e) => setSamplePickups(Number(e.target.value) || 0)}
                    className="w-16 h-8 px-2 rounded-lg bg-white border border-[#BCEAD5] font-mono font-bold text-right"
                  />
                </label>
              </div>
              <p className="font-mono font-bold text-[#0D6E48] tabular-nums">
                KES {draftBase} + ({sampleKm} × {draftPerKm}) + ({samplePickups} × {draftPerPickup}) ={' '}
                <span className="text-sm">KES {sampleTripTotal.toLocaleString()}</span>
              </p>
            </div>

            {/* Effective Dates + Signed Document Upload */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#446155] mb-1">
                      Effective from
                    </label>
                    <input
                      type="text"
                      value={draftEffFrom}
                      onChange={(e) => setDraftEffFrom(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-bold text-[#0C291E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#446155] mb-1">
                      Effective to
                    </label>
                    <input
                      type="text"
                      value={draftEffTo}
                      onChange={(e) => setDraftEffTo(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-bold text-[#0C291E]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#446155] mb-1">
                    Agreement note
                  </label>
                  <input
                    type="text"
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs text-[#0C291E]"
                  />
                </div>
              </div>

              {/* Signed Document Upload Box */}
              <div className="rounded-xl bg-[#FAF8F2] border border-dashed border-[#0D7A52]/50 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2 text-xs">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <FileCheck2 className="w-5 h-5 text-[#0D7A52] shrink-0" aria-hidden={true} />
                    <div className="min-w-0">
                      <p className="font-bold text-[#0C291E]">Signed rider contract</p>
                      <p className="font-mono text-[11px] text-[#0D7A52] truncate mt-0.5">
                        {draftDocName} · {draftDocSize}
                      </p>
                    </div>
                  </div>
                </div>
                <label className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#D4CEC2] hover:border-[#0C291E] text-xs font-bold text-[#0C291E] flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden={true} />
                  <span>Upload new signed PDF / scan</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold hover:brightness-95"
              >
                Save &amp; activate new rate agreement
              </button>
            </div>
          </form>

          {/* History of Past Agreements */}
          <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#ECE8DD] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#0D7A52]" aria-hidden={true} />
                <h4 className="font-display text-base font-bold text-[#0C291E]">
                  Agreement history · {selectedRider.name}
                </h4>
              </div>
              <span className="font-mono text-xs text-[#5A7569] tabular-nums">
                {1 + pastAgreements.length} agreements on record
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                    <th className="py-3 px-5">Agreement ID</th>
                    <th className="py-3 px-5">Effective dates</th>
                    <th className="py-3 px-5">Formula (KES)</th>
                    <th className="py-3 px-5">Signed document</th>
                    <th className="py-3 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE8DD] text-xs">
                  {agreements
                    .filter((a) => a.riderId === selectedRiderId)
                    .map((agr) => (
                      <tr key={agr.id} className="hover:bg-[#FAF8F2]">
                        <td className="py-3.5 px-5 font-mono font-bold text-[#0C291E]">
                          {agr.id}
                        </td>
                        <td className="py-3.5 px-5 text-[#446155] tabular-nums">
                          {agr.effectiveFrom} → {agr.effectiveTo}
                        </td>
                        <td className="py-3.5 px-5 font-mono font-semibold text-[#0C291E] tabular-nums">
                          {agr.baseFeeKes} + {agr.perKmKes}/km + {agr.perPickupKes}/stop
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[#0D7A52]">
                            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden={true} />
                            {agr.signedDocName}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <span
                            className={`font-bold ${
                              agr.status === 'Active' ? 'text-[#0D6E48]' : 'text-[#5A7569]'
                            }`}
                          >
                            {agr.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// COMBINED WORKSPACE SHELL FOR PRICING / CATALOGUE / RIDER RATES
// ============================================================================

export type PricingCatalogueTab = 'catalogue' | 'price-lists' | 'rider-rates';

export function AdminPricingCatalogueWorkspace({
  initialTab = 'catalogue',
}: {
  initialTab?: PricingCatalogueTab;
}) {
  const [activeTab, setActiveTab] = useState<PricingCatalogueTab>(initialTab);
  const [categories, setCategories] = useState<CatalogueCategory[]>(INITIAL_CATEGORIES);
  const [models, setModels] = useState<CatalogueModel[]>(INITIAL_MODELS);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0C291E]">
            Catalogue, price lists &amp; rider rate agreements
          </h2>
          <p className="text-xs text-[#5A7569] mt-0.5">
            Manage EcoMint device taxonomy, draft/published buyback tariffs, and signed per-rider payouts
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-white border border-[#E2DDD0]">
          <button
            type="button"
            onClick={() => setActiveTab('catalogue')}
            className={`min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === 'catalogue'
                ? 'bg-[#0C291E] text-white'
                : 'text-[#446155] hover:text-[#0C291E]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" aria-hidden={true} />
            <span>Catalogue</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('price-lists')}
            className={`min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === 'price-lists'
                ? 'bg-[#0C291E] text-white'
                : 'text-[#446155] hover:text-[#0C291E]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" aria-hidden={true} />
            <span>Price list editor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rider-rates')}
            className={`min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === 'rider-rates'
                ? 'bg-[#0C291E] text-white'
                : 'text-[#446155] hover:text-[#0C291E]'
            }`}
          >
            <Truck className="w-3.5 h-3.5" aria-hidden={true} />
            <span>Rider rate agreements</span>
          </button>
        </div>
      </div>

      {activeTab === 'catalogue' && (
        <AdminCatalogueView
          categories={categories}
          setCategories={setCategories}
          models={models}
          setModels={setModels}
          onJumpToPriceEditor={() => setActiveTab('price-lists')}
        />
      )}

      {activeTab === 'price-lists' && <AdminPriceListEditorView models={models} />}

      {activeTab === 'rider-rates' && <AdminRiderRateAgreementsView />}
    </div>
  );
}
