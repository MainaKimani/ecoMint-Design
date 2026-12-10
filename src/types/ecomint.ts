export type UserRole = 'minter' | 'rider' | 'hub' | 'admin';

export type MinterJourneyState = 'new' | 'booked' | 'returning';

export type ScreenStateMode = 'live' | 'loading' | 'empty' | 'error' | 'offline';

export type ItemStatus =
  | 'Booked'
  | 'Scheduled'
  | 'Rider on the way'
  | 'Arrived'
  | 'Collected'
  | 'In transit'
  | 'Received at hub'
  | 'Checked'
  | 'Completed'
  | 'Cancelled'
  | 'Missed';

export type MoneyStatus =
  | 'Awaiting hub check'
  | 'Ready for approval'
  | 'Approved'
  | 'Paid'
  | 'On hold'
  | 'Rejected'
  | 'Payout failed';

export type GadgetCategory =
  | 'phone'
  | 'laptop'
  | 'charger'
  | 'microwave'
  | 'cable'
  | 'appliance';

export interface PickupItem {
  id: string;
  name: string;
  category: GadgetCategory;
  quantity: number;
  estimatedGrams: number;
  doorstepGrams?: number;
  hubGrams?: number;
  ratePerKgKes: number;
  doorstepKes?: number;
  qrTag?: string;
}

export interface PickupRecord {
  id: string;
  pickupCode?: string;
  minterName: string;
  minterPhone: string;
  neighbourhood: string;
  landmark: string;
  pickupDate: string;
  timeWindow: string;
  hubName: string;
  riderName: string;
  riderPhone: string;
  riderTripFeeKes: number;
  itemStatus: ItemStatus;
  moneyStatus: MoneyStatus;
  estimatedMinKes: number;
  estimatedMaxKes: number;
  finalDoorstepKes?: number;
  totalDoorstepGrams?: number;
  totalHubGrams?: number;
  qrBatchCode?: string;
  mpesaRef?: string;
  statusNote?: string;
  hubCheckedBy?: string;
  approvedBy?: string;
  offlinePendingSync?: boolean;
  items: PickupItem[];
}

export interface GadgetRateCard {
  category: GadgetCategory;
  label: string;
  sampleName: string;
  avgGrams: number;
  ratePerKgKes: number;
  estUnitKes: number;
}

export type PriceCheckStepId =
  | 'category'
  | 'brand-model'
  | 'condition'
  | 'offer'
  | 'bulk-weight'
  | 'basket';

export type BookingStepId =
  | 'safety'
  | 'photos'
  | 'location'
  | 'collection-day'
  | 'payout-number'
  | 'review'
  | 'booked'
  | 'out-of-area';

export type CollectionDayStepId =
  | 'before-day'
  | 'rider-way'
  | 'doorstep-live'
  | 'price-change'
  | 'final-summary'
  | 'missed-pickup';

export type PostCollectionStepId =
  | 'handover-receipt'
  | 'tracking'
  | 'paid'
  | 'on-hold'
  | 'payout-failed';

export type RiderApplicationStepId =
  | 'intro'
  | 'form-personal'
  | 'form-docs'
  | 'form-bike'
  | 'form-kin'
  | 'review'
  | 'under-review'
  | 'approved';

export type DeviceCategoryId =
  | 'phone'
  | 'laptop'
  | 'tablet'
  | 'smartwatch'
  | 'console';

export type BulkCategoryId =
  | 'chargers-cables'
  | 'small-appliances'
  | 'microwaves'
  | 'tvs'
  | 'batteries'
  | 'keyboards-remotes';

export type DeviceConditionId =
  | 'powers-on'
  | 'dead'
  | 'broken-screen'
  | 'parts-only';

export interface PriceCheckBasketItem {
  id: string;
  kind: 'device' | 'bulk';
  title: string;
  subtitle: string;
  gadgetCategory: GadgetCategory;
  fixedKes?: number;
  bulkMinKes?: number;
  bulkMaxKes?: number;
  weightGrams: number;
}

