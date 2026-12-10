import React, {useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bike,
  Camera,
  Check,
  CheckCircle2,
  Delete,
  MapPin,
  Package,
  QrCode,
  RefreshCw,
  Scale,
  ShieldAlert,
  Trash2,
  XCircle,
} from 'lucide-react';
import {ItemStatus, PickupItem, PickupRecord} from '../../types/ecomint';
import {formatKes} from '../../utils/formatters';

export type RiderDoorstepStepId =
  | 'verify'
  | 'weigh'
  | 'tag'
  | 'summary'
  | 'pickup-code'
  | 'missed'
  | 'load';

export type DoorstepConditionId =
  | 'powers-on'
  | 'dead'
  | 'broken-screen'
  | 'parts-only';

interface DoorstepItemState {
  id: string;
  name: string;
  kind: 'device' | 'bulk';
  bookedCondition: string;
  currentConditionId: DoorstepConditionId;
  currentConditionLabel: string;
  bookedKes: number;
  currentKes: number;
  ratePerKgKes: number;
  weightGrams: number;
  checks: {
    matchesModel: boolean;
    powersOn: boolean;
    screenIntact: boolean;
  };
  photoCaptured: boolean;
  priceChangeRequested: boolean;
  priceAcceptedByMinter: boolean;
  removed: boolean;
  qrTag: string | null;
  tagScanState: 'idle' | 'valid' | 'used' | 'invalid';
}

const CONDITION_OPTIONS: {
  id: DoorstepConditionId;
  label: string;
  multiplier: number;
}[] = [
  {id: 'powers-on', label: 'Powers on', multiplier: 1},
  {id: 'broken-screen', label: 'Broken screen', multiplier: 0.59},
  {id: 'dead', label: "Doesn't power on", multiplier: 0.353},
  {id: 'parts-only', label: 'Missing parts / for parts only', multiplier: 0.21},
];

const INITIAL_DOORSTEP_ITEMS: DoorstepItemState[] = [
  {
    id: 'ds-1',
    name: 'Samsung Galaxy A14',
    kind: 'device',
    bookedCondition: 'Powers on',
    currentConditionId: 'powers-on',
    currentConditionLabel: 'Powers on',
    bookedKes: 850,
    currentKes: 850,
    ratePerKgKes: 4474,
    weightGrams: 190,
    checks: {matchesModel: true, powersOn: true, screenIntact: true},
    photoCaptured: false,
    priceChangeRequested: false,
    priceAcceptedByMinter: true,
    removed: false,
    qrTag: null,
    tagScanState: 'idle',
  },
  {
    id: 'ds-2',
    name: 'Tecno Spark 10',
    kind: 'device',
    bookedCondition: "Doesn't power on",
    currentConditionId: 'dead',
    currentConditionLabel: "Doesn't power on",
    bookedKes: 450,
    currentKes: 450,
    ratePerKgKes: 2143,
    weightGrams: 210,
    checks: {matchesModel: true, powersOn: false, screenIntact: true},
    photoCaptured: true,
    priceChangeRequested: false,
    priceAcceptedByMinter: true,
    removed: false,
    qrTag: 'ECM-TG-9K4MP2',
    tagScanState: 'valid',
  },
  {
    id: 'ds-3',
    name: 'HP EliteBook 840 G5',
    kind: 'device',
    bookedCondition: 'Powers on',
    currentConditionId: 'powers-on',
    currentConditionLabel: 'Powers on',
    bookedKes: 1850,
    currentKes: 1850,
    ratePerKgKes: 1233,
    weightGrams: 1500,
    checks: {matchesModel: true, powersOn: true, screenIntact: true},
    photoCaptured: true,
    priceChangeRequested: false,
    priceAcceptedByMinter: true,
    removed: false,
    qrTag: 'ECM-TG-3R7VN1',
    tagScanState: 'valid',
  },
  {
    id: 'ds-4',
    name: 'Samsung Microwave (Bulk)',
    kind: 'bulk',
    bookedCondition: 'Bulk e-waste · KES 40/kg',
    currentConditionId: 'parts-only',
    currentConditionLabel: 'Bulk e-waste · KES 40/kg',
    bookedKes: 460,
    currentKes: 460,
    ratePerKgKes: 40,
    weightGrams: 11500,
    checks: {matchesModel: true, powersOn: false, screenIntact: true},
    photoCaptured: true,
    priceChangeRequested: false,
    priceAcceptedByMinter: true,
    removed: false,
    qrTag: 'ECM-TG-5B8WL4',
    tagScanState: 'valid',
  },
];

const BASE_CARRIED_LOAD = [
  {stopOrder: 1, minter: 'Grace', tag: 'ECM-TG-2A1KP4', itemCount: 3, weightKg: 6.8, summary: 'HP Printer, 2 phones'},
  {stopOrder: 2, minter: 'Brian', tag: 'ECM-TG-4D7MR9', itemCount: 2, weightKg: 5.4, summary: 'Dell monitor, cables'},
  {stopOrder: 3, minter: 'Faith', tag: 'ECM-TG-7F2WX1', itemCount: 4, weightKg: 11.2, summary: 'Microwave, kettle, 2 chargers'},
  {stopOrder: 4, minter: 'Peter', tag: 'ECM-TG-1N5YT8', itemCount: 3, weightKg: 9.6, summary: 'Desktop tower, keyboard'},
  {stopOrder: 5, minter: 'Amina', tag: 'ECM-TG-6Q9ZB3', itemCount: 3, weightKg: 15.6, summary: '32" TV, decoder, remotes'},
];

const MISSED_REASONS = [
  'Not home',
  'No answer',
  'Wrong address',
  'Refused',
  'Other',
] as const;

interface RiderDoorstepFlowProps {
  step: RiderDoorstepStepId;
  stopPickup?: PickupRecord;
  minterFirstName: string;
  stopOrder: number;
  onChangeStep: (next: RiderDoorstepStepId) => void;
  onBackToStop: () => void;
  onBackToTrip: () => void;
  onArrivingAtHub?: () => void;
  onUpdateRiderStep: (
    pickupId: string,
    nextItemStatus: ItemStatus,
    options?: {
      items?: PickupItem[];
      finalDoorstepKes?: number;
      totalDoorstepGrams?: number;
      qrBatchCode?: string;
      statusNote?: string;
      offlineQueued?: boolean;
    }
  ) => void;
}

export function RiderDoorstepFlow({
  step,
  stopPickup,
  minterFirstName,
  stopOrder,
  onChangeStep,
  onBackToStop,
  onBackToTrip,
  onArrivingAtHub,
  onUpdateRiderStep,
}: RiderDoorstepFlowProps) {
  const [items, setItems] = useState<DoorstepItemState[]>(INITIAL_DOORSTEP_ITEMS);
  const [activeItemIdx, setActiveItemIdx] = useState<number>(0);
  const [conditionDrawerOpen, setConditionDrawerOpen] = useState<boolean>(false);

  // Weigh keypad state
  const [weightUnit, setWeightUnit] = useState<'kg' | 'g'>('kg');
  const [weightInputStr, setWeightInputStr] = useState<string>('0.19');

  // Pickup code & receipt state
  const expectedCode = stopPickup?.pickupCode || '4821';
  const [codeDigits, setCodeDigits] = useState<string>('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [collectedSuccess, setCollectedSuccess] = useState<boolean>(false);

  // Missed pickup state
  const [missedReason, setMissedReason] = useState<string>('Not home');
  const [missedNote, setMissedNote] = useState<string>('');
  const [missedSaved, setMissedSaved] = useState<boolean>(false);

  const activeItems = useMemo(() => items.filter((it) => !it.removed), [items]);
  const currentItem = items[activeItemIdx] || items[0];

  const totalKes = useMemo(
    () => activeItems.reduce((sum, it) => sum + it.currentKes, 0),
    [activeItems]
  );

  const totalGrams = useMemo(
    () => activeItems.reduce((sum, it) => sum + it.weightGrams, 0),
    [activeItems]
  );

  const selectItemForWeigh = (idx: number) => {
    setActiveItemIdx(idx);
    const target = items[idx];
    if (!target) return;
    if (weightUnit === 'kg') {
      setWeightInputStr((target.weightGrams / 1000).toFixed(2));
    } else {
      setWeightInputStr(String(Math.round(target.weightGrams)));
    }
  };

  const handleToggleUnit = (nextUnit: 'kg' | 'g') => {
    if (nextUnit === weightUnit) return;
    setWeightUnit(nextUnit);
    if (nextUnit === 'kg') {
      setWeightInputStr((currentItem.weightGrams / 1000).toFixed(2));
    } else {
      setWeightInputStr(String(Math.round(currentItem.weightGrams)));
    }
  };

  const applyNumericKey = (key: string) => {
    let nextStr = weightInputStr;
    if (key === 'clear') {
      nextStr = '0';
    } else if (key === 'back') {
      nextStr = nextStr.length <= 1 ? '0' : nextStr.slice(0, -1);
    } else if (key === '.') {
      if (weightUnit === 'g' || nextStr.includes('.')) return;
      nextStr = `${nextStr}.`;
    } else {
      if (nextStr === '0') {
        nextStr = key;
      } else if (nextStr.length < 7) {
        nextStr = `${nextStr}${key}`;
      }
    }

    setWeightInputStr(nextStr);
    const parsed = parseFloat(nextStr);
    const grams = Number.isFinite(parsed)
      ? Math.max(0, Math.round(weightUnit === 'kg' ? parsed * 1000 : parsed))
      : 0;

    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx !== activeItemIdx) return it;
        const recalculatedKes =
          it.kind === 'bulk'
            ? Math.round((grams / 1000) * it.ratePerKgKes)
            : it.currentKes;
        return {
          ...it,
          weightGrams: grams,
          currentKes: recalculatedKes,
        };
      })
    );
  };

  const handleSelectCondition = (optId: DoorstepConditionId) => {
    const chosen = CONDITION_OPTIONS.find((c) => c.id === optId);
    if (!chosen) return;
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx !== activeItemIdx) return it;
        const nextKes =
          optId === 'dead' && it.id === 'ds-1'
            ? 300
            : Math.round(it.bookedKes * chosen.multiplier);
        const changed = nextKes !== it.bookedKes;
        return {
          ...it,
          currentConditionId: optId,
          currentConditionLabel: chosen.label,
          currentKes: nextKes,
          priceChangeRequested: changed,
          priceAcceptedByMinter: !changed,
        };
      })
    );
    setConditionDrawerOpen(false);
  };

  const handleCodeDigitPress = (digit: string) => {
    setCodeError(null);
    if (digit === 'back') {
      setCodeDigits((prev) => prev.slice(0, -1));
      return;
    }
    if (digit === 'clear') {
      setCodeDigits('');
      return;
    }
    if (codeDigits.length >= 4) return;
    setCodeDigits((prev) => `${prev}${digit}`);
  };

  const handleVerifyPickupCode = () => {
    if (codeDigits.length < 4) {
      setCodeError('Enter all 4 digits from the customer.');
      return;
    }
    if (codeDigits !== expectedCode) {
      setCodeError(`Code does not match. Ask ${minterFirstName} to check their screen.`);
      return;
    }
    setCodeError(null);
    setCollectedSuccess(true);
    if (stopPickup) {
      onUpdateRiderStep(stopPickup.id, 'Collected', {
        finalDoorstepKes: totalKes,
        totalDoorstepGrams: totalGrams,
        qrBatchCode: 'ECM-TG-8H2KQ9',
        statusNote: 'Verified, weighed, tagged and pickup code confirmed.',
      });
    }
  };

  // Screen 1: Item Verify
  if (step === 'verify') {
    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBackToStop}
            aria-label="Back to stop"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              Stop #{stopOrder} · {minterFirstName}
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              1. Verify item ({activeItemIdx + 1} of {items.length})
            </h2>
          </div>
        </div>

        {/* Item switcher strip */}
        <div className="px-3.5 pt-3 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {items.map((it, idx) => (
            <button
              key={it.id}
              type="button"
              onClick={() => {
                selectItemForWeigh(idx);
                setConditionDrawerOpen(false);
              }}
              className={`min-h-[42px] px-3 rounded-xl border-2 text-xs font-extrabold whitespace-nowrap shrink-0 ${
                idx === activeItemIdx
                  ? 'bg-[#2EE59D] border-[#0C291E] text-[#0C291E]'
                  : it.removed
                  ? 'bg-[#FDECEC] border-[#B42318]/40 text-[#9E1C1C] line-through'
                  : 'bg-white border-[#0C291E]/25 text-[#0C291E]'
              }`}
            >
              {idx + 1}. {it.name.split(' ').slice(0, 2).join(' ')}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {/* Booked details card */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D6E48]">
                  Booked item
                </p>
                <h3 className="font-display text-2xl font-extrabold text-[#0C291E] leading-tight mt-0.5">
                  {currentItem.name}
                </h3>
              </div>
              <span className="font-display text-xl font-extrabold text-[#0D6E48] tabular-nums shrink-0">
                {formatKes(currentItem.currentKes)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-[#E1F7ED] border border-[#0D7A52] text-xs font-extrabold text-[#0A5739]">
                Booked: &ldquo;{currentItem.bookedCondition}&rdquo;
              </span>
              {currentItem.kind === 'device' ? (
                <button
                  type="button"
                  onClick={() => setConditionDrawerOpen((v) => !v)}
                  className="min-h-[44px] px-3 rounded-xl bg-[#FFF5D6] border-2 border-[#0C291E] text-xs font-extrabold text-[#0C291E]"
                >
                  Change condition
                </button>
              ) : null}
            </div>

            {/* Condition selector + customer price confirmation */}
            {conditionDrawerOpen ? (
              <div className="pt-3 border-t-2 border-[#ECE8DD] space-y-2">
                <p className="text-xs font-extrabold text-[#0C291E]">
                  Pick actual condition at doorstep:
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {CONDITION_OPTIONS.map((opt) => {
                    const estPrice =
                      opt.id === 'dead' && currentItem.id === 'ds-1'
                        ? 300
                        : Math.round(currentItem.bookedKes * opt.multiplier);
                    const selected = currentItem.currentConditionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectCondition(opt.id)}
                        className={`min-h-[50px] px-3.5 rounded-xl border-2 flex items-center justify-between text-left ${
                          selected
                            ? 'bg-[#2EE59D] border-[#0C291E] text-[#0C291E]'
                            : 'bg-[#FAF8F2] border-[#0C291E]/25 text-[#0C291E]'
                        }`}
                      >
                        <span className="text-sm font-extrabold">{opt.label}</span>
                        <span className="font-display text-sm font-extrabold tabular-nums">
                          {formatKes(estPrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {currentItem.priceChangeRequested && !currentItem.removed ? (
              <div className="rounded-xl bg-[#FFF3C4] border-2 border-[#0C291E] p-3 space-y-2.5">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-[#8C5200] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-extrabold text-[#0C291E]">
                      Condition changed to &ldquo;{currentItem.currentConditionLabel}&rdquo;
                    </p>
                    <p className="text-sm font-extrabold text-[#0C291E] mt-0.5 tabular-nums">
                      New price {formatKes(currentItem.currentKes)} (was{' '}
                      {formatKes(currentItem.bookedKes)})
                    </p>
                    <p className="text-xs font-bold text-[#5C4510] mt-0.5">
                      Ask {minterFirstName} to accept this updated price.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) =>
                        prev.map((it, idx) =>
                          idx === activeItemIdx
                            ? {...it, priceAcceptedByMinter: true}
                            : it
                        )
                      )
                    }
                    className={`min-h-[48px] rounded-xl border-2 border-[#0C291E] font-extrabold text-xs flex items-center justify-center gap-1 ${
                      currentItem.priceAcceptedByMinter
                        ? 'bg-[#0D7A52] text-white'
                        : 'bg-[#2EE59D] text-[#0C291E]'
                    }`}
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {currentItem.priceAcceptedByMinter ? 'Minter accepted' : 'Minter accepts'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) =>
                        prev.map((it, idx) =>
                          idx === activeItemIdx ? {...it, removed: true} : it
                        )
                      )
                    }
                    className="min-h-[48px] rounded-xl bg-white border-2 border-[#B42318] text-[#9E1C1C] font-extrabold text-xs flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Remove item</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Quick checklist */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E]/25 p-4 space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#446155]">
              Quick doorstep check
            </p>
            {(
              [
                {key: 'matchesModel', label: 'Matches model?'},
                {key: 'powersOn', label: 'Powers on?'},
                {key: 'screenIntact', label: 'Screen intact?'},
              ] as const
            ).map((row) => {
              const yes = currentItem.checks[row.key];
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() =>
                    setItems((prev) =>
                      prev.map((it, idx) =>
                        idx === activeItemIdx
                          ? {
                              ...it,
                              checks: {
                                ...it.checks,
                                [row.key]: !it.checks[row.key],
                              },
                            }
                          : it
                      )
                    )
                  }
                  className={`w-full min-h-[56px] px-3.5 rounded-xl border-2 flex items-center justify-between ${
                    yes
                      ? 'bg-[#E1F7ED] border-[#0D7A52] text-[#0C291E]'
                      : 'bg-[#FDECEC] border-[#B42318] text-[#9E1C1C]'
                  }`}
                >
                  <span className="text-sm font-extrabold">{row.label}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-current text-xs font-extrabold">
                    {yes ? 'Yes' : 'No'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Take photo */}
          <button
            type="button"
            onClick={() =>
              setItems((prev) =>
                prev.map((it, idx) =>
                  idx === activeItemIdx
                    ? {...it, photoCaptured: true}
                    : it
                )
              )
            }
            className={`w-full min-h-[64px] rounded-2xl border-2 p-4 flex items-center justify-between gap-3 ${
              currentItem.photoCaptured
                ? 'bg-[#E1F7ED] border-[#0D7A52] text-[#0C291E]'
                : 'bg-white border-dashed border-[#0C291E] text-[#0C291E]'
            }`}
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-11 h-11 rounded-xl bg-[#0C291E] text-[#2EE59D] flex items-center justify-center shrink-0">
                <Camera className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-extrabold">
                  {currentItem.photoCaptured ? 'Item photo saved' : 'Take photo'}
                </p>
                <p className="text-xs font-semibold text-[#446155]">
                  {currentItem.photoCaptured
                    ? 'Tap to retake clear front shot'
                    : 'Clear shot showing model & screen'}
                </p>
              </div>
            </div>
            {currentItem.photoCaptured ? (
              <CheckCircle2 className="w-6 h-6 text-[#0D7A52] shrink-0" aria-hidden="true" />
            ) : null}
          </button>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              selectItemForWeigh(activeItemIdx);
              onChangeStep('weigh');
            }}
            className="w-full min-h-[62px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-lg flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <span>Weigh item</span>
            <ArrowRight className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  // Screen 2: Weigh with very large readout + numeric keypad + kg/g toggle
  if (step === 'weigh') {
    const displayNumeric =
      weightUnit === 'kg'
        ? weightInputStr
        : String(Math.round(currentItem.weightGrams));
    const displayKg = (currentItem.weightGrams / 1000).toFixed(2);

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeStep('verify')}
            aria-label="Back to item verify"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              2. Weigh · {currentItem.name}
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              {currentItem.kind === 'bulk' ? 'Bulk scale rate' : 'Fixed item weight'}
            </h2>
          </div>
        </div>

        {/* Item Switcher so bulk calculation can be tested immediately */}
        <div className="px-3.5 pt-2.5 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {items.map((it, idx) => (
            <button
              key={it.id}
              type="button"
              onClick={() => selectItemForWeigh(idx)}
              className={`min-h-[38px] px-2.5 rounded-xl border-2 text-xs font-extrabold whitespace-nowrap shrink-0 ${
                idx === activeItemIdx
                  ? 'bg-[#2EE59D] border-[#0C291E] text-[#0C291E]'
                  : 'bg-white border-[#0C291E]/25 text-[#0C291E]'
              }`}
            >
              {it.kind === 'bulk' ? `Bulk: ${it.name.split(' ')[1]}` : it.name.split(' ').slice(0, 2).join(' ')}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3">
          {/* Very Large Weight Readout + Unit Toggle */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#446155] flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                Scale weight
              </span>
              <div className="inline-flex rounded-xl bg-[#EAE6DA] p-1 border border-[#0C291E]/20">
                {(['kg', 'g'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => handleToggleUnit(unit)}
                    className={`min-w-[48px] min-h-[36px] px-3 rounded-lg text-xs font-extrabold ${
                      weightUnit === unit
                        ? 'bg-[#0C291E] text-white'
                        : 'text-[#0C291E]'
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF8F2] border-2 border-[#0C291E] px-4 py-3 text-center">
              <p className="font-display text-[40px] leading-none font-extrabold text-[#0C291E] tabular-nums">
                {weightUnit === 'kg' ? `${displayNumeric} kg` : `${displayNumeric} g`}
              </p>
              <p className="text-xs font-bold text-[#446155] mt-1.5 tabular-nums">
                {weightUnit === 'kg'
                  ? `${Math.round(currentItem.weightGrams)} g`
                  : `${displayKg} kg`}
              </p>
            </div>

            <div className="rounded-xl bg-[#E1F7ED] border border-[#0D7A52] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#0A5739]">
                  {currentItem.kind === 'bulk'
                    ? `Calculated at ${formatKes(currentItem.ratePerKgKes)}/kg`
                    : `Item offer (${currentItem.currentConditionLabel})`}
                </p>
              </div>
              <p className="font-display text-xl font-extrabold text-[#0C291E] tabular-nums">
                {formatKes(currentItem.currentKes)}
              </p>
            </div>
          </div>

          {/* Glove-Friendly Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => applyNumericKey(k)}
                aria-label={k === 'back' ? 'Backspace' : k === '.' ? 'Decimal point' : `Digit ${k}`}
                className={`min-h-[54px] rounded-2xl border-2 border-[#0C291E] font-display text-xl font-extrabold flex items-center justify-center active:scale-95 ${
                  k === 'back'
                    ? 'bg-[#F2EFE6] text-[#0C291E]'
                    : k === '.' && weightUnit === 'g'
                    ? 'bg-[#F2EFE6] text-[#8FA39A]'
                    : 'bg-white text-[#0C291E]'
                }`}
              >
                {k === 'back' ? <Delete className="w-6 h-6" /> : k}
              </button>
            ))}
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() => onChangeStep('tag')}
            className="w-full min-h-[60px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-lg flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <QrCode className="w-6 h-6" aria-hidden="true" />
            <span>Scan EcoMint tag →</span>
          </button>
        </div>
      </div>
    );
  }

  // Screen 3: Camera QR Scanner + Tag linked / Used / Not EcoMint states
  if (step === 'tag') {
    const setTagTestState = (scanState: 'valid' | 'used' | 'invalid') => {
      setItems((prev) =>
        prev.map((it, idx) =>
          idx === activeItemIdx
            ? {
                ...it,
                tagScanState: scanState,
                qrTag: scanState === 'valid' ? 'ECM-TG-8H2KQ9' : null,
              }
            : it
        )
      );
    };

    const scanState = currentItem.tagScanState;

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeStep('weigh')}
            aria-label="Back to weigh"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              3. Tag · {currentItem.name}
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              Scan EcoMint sticker
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {/* Camera Viewfinder */}
          <div className="rounded-2xl bg-[#0C291E] border-2 border-[#0C291E] p-4 text-white space-y-3">
            <div className="relative h-[180px] rounded-xl bg-[#081A13] border border-[#275C47] flex flex-col items-center justify-center overflow-hidden">
              {/* Viewfinder corner brackets */}
              <div className="w-36 h-36 relative flex items-center justify-center">
                <span className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#2EE59D] rounded-tl-md" />
                <span className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#2EE59D] rounded-tr-md" />
                <span className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#2EE59D] rounded-bl-md" />
                <span className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#2EE59D] rounded-br-md" />
                <QrCode
                  className={`w-20 h-20 ${
                    scanState === 'valid'
                      ? 'text-[#2EE59D]'
                      : scanState === 'used' || scanState === 'invalid'
                      ? 'text-[#F5B700]'
                      : 'text-white/80'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p className="text-[11px] font-bold text-[#A7EBC8] mt-1">
                Align green EcoMint QR sticker inside frame
              </p>
            </div>

            <button
              type="button"
              onClick={() => setTagTestState('valid')}
              className="w-full min-h-[54px] rounded-xl bg-[#2EE59D] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Camera className="w-5 h-5" aria-hidden="true" />
              <span>Scan sticker</span>
            </button>
          </div>

          {/* Scan Result States */}
          {scanState === 'valid' ? (
            <div className="rounded-2xl bg-[#E1F7ED] border-2 border-[#0D7A52] p-4 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#0D7A52] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-base font-extrabold text-[#0C291E]">
                  Tag {currentItem.qrTag || 'ECM-TG-8H2KQ9'} linked
                </p>
                <p className="text-xs font-bold text-[#0A5739] mt-0.5">
                  Attached to {currentItem.name} ({(currentItem.weightGrams / 1000).toFixed(2)} kg)
                </p>
              </div>
            </div>
          ) : null}

          {scanState === 'used' ? (
            <div className="rounded-2xl bg-[#FDECEC] border-2 border-[#B42318] p-4 flex items-start gap-3">
              <XCircle className="w-6 h-6 text-[#B42318] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-base font-extrabold text-[#9E1C1C]">
                  This tag is already used
                </p>
                <p className="text-xs font-bold text-[#7A1C1C] mt-0.5">
                  Sticker belongs to another pickup. Peel a fresh EcoMint sticker and scan again.
                </p>
              </div>
            </div>
          ) : null}

          {scanState === 'invalid' ? (
            <div className="rounded-2xl bg-[#FFF3C4] border-2 border-[#0C291E] p-4 flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-[#8C5200] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-base font-extrabold text-[#0C291E]">
                  Not an EcoMint tag
                </p>
                <p className="text-xs font-bold text-[#5C4510] mt-0.5">
                  This QR code is not from an official EcoMint roll. Scan the ECM-TG label.
                </p>
              </div>
            </div>
          ) : null}

          {/* Quick Scanner Test Presets */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E]/25 p-3.5 space-y-2">
            <p className="text-xs font-extrabold text-[#446155]">Test scanner responses:</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTagTestState('valid')}
                className={`min-h-[46px] px-2 rounded-xl border-2 text-xs font-extrabold ${
                  scanState === 'valid'
                    ? 'bg-[#2EE59D] border-[#0C291E] text-[#0C291E]'
                    : 'bg-[#FAF8F2] border-[#0C291E]/25 text-[#0C291E]'
                }`}
              >
                Valid tag
              </button>
              <button
                type="button"
                onClick={() => setTagTestState('used')}
                className={`min-h-[46px] px-2 rounded-xl border-2 text-xs font-extrabold ${
                  scanState === 'used'
                    ? 'bg-[#FDECEC] border-[#B42318] text-[#9E1C1C]'
                    : 'bg-[#FAF8F2] border-[#0C291E]/25 text-[#0C291E]'
                }`}
              >
                Already used
              </button>
              <button
                type="button"
                onClick={() => setTagTestState('invalid')}
                className={`min-h-[46px] px-2 rounded-xl border-2 text-xs font-extrabold ${
                  scanState === 'invalid'
                    ? 'bg-[#FFF3C4] border-[#0C291E] text-[#0C291E]'
                    : 'bg-[#FAF8F2] border-[#0C291E]/25 text-[#0C291E]'
                }`}
              >
                Not EcoMint
              </button>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() => onChangeStep('summary')}
            className="w-full min-h-[60px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-lg flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <span>Stop summary ({formatKes(totalKes)}) →</span>
          </button>
        </div>
      </div>
    );
  }

  // Screen 4: Stop Summary ("Show to customer")
  if (step === 'summary') {
    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeStep('tag')}
            aria-label="Back to QR tag"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              4. Stop summary · Stop #{stopOrder}
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              {minterFirstName}&apos;s items ({activeItems.length})
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-32">
          <div className="rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] p-3.5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0C291E]">
                Show to customer
              </p>
              <p className="text-sm font-extrabold text-[#0C291E] mt-0.5">
                Let {minterFirstName} check every item weight &amp; amount before giving the 4-digit code.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border-2 border-[#0C291E] divide-y divide-[#ECE8DD]">
            {activeItems.map((it, idx) => (
              <div key={it.id} className="p-3.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-[#0C291E]">
                    {idx + 1}. {it.name}
                  </p>
                  <p className="text-xs font-bold text-[#446155] mt-0.5 tabular-nums">
                    {(it.weightGrams / 1000).toFixed(2)} kg · {it.currentConditionLabel}
                  </p>
                  <p className="font-mono text-[11px] font-bold text-[#0D6E48] mt-0.5">
                    {it.qrTag || 'ECM-TG-8H2KQ9'}
                  </p>
                </div>
                <p className="font-display text-lg font-extrabold text-[#0C291E] tabular-nums shrink-0">
                  {formatKes(it.currentKes)}
                </p>
              </div>
            ))}

            <div className="p-4 bg-[#0C291E] text-white rounded-b-[14px] flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#A7EBC8]">
                  Total weight {(totalGrams / 1000).toFixed(1)} kg
                </p>
                <p className="text-sm font-extrabold">Total M-Pesa payout</p>
              </div>
              <p className="font-display text-3xl font-extrabold text-[#2EE59D] tabular-nums">
                {formatKes(totalKes)}
              </p>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setCollectedSuccess(false);
              onChangeStep('pickup-code');
            }}
            className="w-full min-h-[62px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-lg flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <span>Show to customer &amp; enter code →</span>
          </button>
        </div>
      </div>
    );
  }

  // Screen 5: Enter Pickup Code (4 large digit boxes -> Collected + Receipt sent)
  if (step === 'pickup-code') {
    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeStep('summary')}
            aria-label="Back to stop summary"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              5. Confirm handover · {minterFirstName}
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              Enter pickup code
            </h2>
          </div>
        </div>

        {collectedSuccess ? (
          <div className="flex-1 overflow-y-auto phone-scroll p-4 flex flex-col justify-between gap-4">
            <div className="rounded-3xl bg-[#0C291E] text-white border-2 border-[#0C291E] p-6 text-center space-y-3 mt-2">
              <div className="w-16 h-16 rounded-2xl bg-[#2EE59D] text-[#0C291E] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" aria-hidden="true" />
              </div>
              <h3 className="font-display text-3xl font-extrabold text-[#2EE59D]">
                Collected
              </h3>
              <p className="text-lg font-extrabold text-white">Receipt sent</p>
              <p className="text-sm font-semibold text-[#D5F9EA]">
                Handover receipt ECM-7Q4K2 ({formatKes(totalKes)}) sent to {minterFirstName}.
              </p>
            </div>

            <div className="space-y-2.5 pb-4">
              <button
                type="button"
                onClick={() => onChangeStep('load')}
                className="w-full min-h-[60px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2"
              >
                <Package className="w-5 h-5" aria-hidden="true" />
                <span>View bike load</span>
              </button>
              <button
                type="button"
                onClick={onBackToTrip}
                className="w-full min-h-[56px] rounded-2xl bg-white border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base"
              >
                Back to Ruaka trip
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5">
              <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-[#0C291E]">
                    Ask {minterFirstName} for 4-digit code
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCodeDigits(expectedCode);
                      setCodeError(null);
                    }}
                    className="text-xs font-extrabold text-[#0D6E48] underline"
                  >
                    Fill {expectedCode}
                  </button>
                </div>

                {/* 4 Large Digit Boxes */}
                <div className="grid grid-cols-4 gap-2.5" aria-label="4-digit pickup code">
                  {[0, 1, 2, 3].map((slot) => {
                    const char = codeDigits[slot] || '';
                    const isActive = codeDigits.length === slot;
                    return (
                      <div
                        key={slot}
                        className={`h-[74px] rounded-2xl border-2 flex items-center justify-center font-display text-3xl font-extrabold tabular-nums ${
                          char
                            ? 'bg-[#E1F7ED] border-[#0C291E] text-[#0C291E]'
                            : isActive
                            ? 'bg-white border-[#0D7A52] ring-2 ring-[#2EE59D]'
                            : 'bg-[#FAF8F2] border-[#0C291E]/30 text-[#8FA39A]'
                        }`}
                      >
                        {char || '•'}
                      </div>
                    );
                  })}
                </div>

                {codeError ? (
                  <p className="text-xs font-extrabold text-[#B42318]">{codeError}</p>
                ) : null}
              </div>

              {/* Glove-sized keypad */}
              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleCodeDigitPress(k)}
                    className={`min-h-[54px] rounded-2xl border-2 border-[#0C291E] font-display text-xl font-extrabold flex items-center justify-center active:scale-95 ${
                      k === 'clear' || k === 'back'
                        ? 'bg-[#F2EFE6] text-sm font-extrabold text-[#0C291E]'
                        : 'bg-white text-[#0C291E]'
                    }`}
                  >
                    {k === 'back' ? (
                      <Delete className="w-6 h-6" />
                    ) : k === 'clear' ? (
                      'Clear'
                    ) : (
                      k
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
              <button
                type="button"
                onClick={handleVerifyPickupCode}
                className="w-full min-h-[62px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-lg flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Check className="w-6 h-6" aria-hidden="true" />
                <span>Confirm code &amp; collect</span>
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // Screen 6: Mark Missed
  if (step === 'missed') {
    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBackToStop}
            aria-label="Back to stop"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              6. Mark missed · Stop #{stopOrder}
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              {minterFirstName} · Ruaka
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {missedSaved ? (
            <div className="rounded-2xl bg-[#FFF3C4] border-2 border-[#0C291E] p-4 space-y-2">
              <p className="text-base font-extrabold text-[#0C291E]">
                Moved to Wed 11 Dec
              </p>
              <p className="text-xs font-bold text-[#5C4510]">
                Reason: {missedReason}. {minterFirstName} received an SMS with a link to pick another day.
              </p>
            </div>
          ) : null}

          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-2.5">
            <p className="text-sm font-extrabold text-[#0C291E]">Reason</p>
            <div className="space-y-2">
              {MISSED_REASONS.map((reason) => {
                const selected = missedReason === reason;
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => {
                      setMissedReason(reason);
                      setMissedSaved(false);
                    }}
                    className={`w-full min-h-[54px] px-4 rounded-xl border-2 flex items-center justify-between text-left ${
                      selected
                        ? 'bg-[#FFF3C4] border-[#0C291E] text-[#0C291E]'
                        : 'bg-[#FAF8F2] border-[#0C291E]/25 text-[#0C291E]'
                    }`}
                  >
                    <span className="text-sm font-extrabold">{reason}</span>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selected ? 'border-[#0C291E] bg-[#0C291E]' : 'border-[#0C291E]/40'
                      }`}
                    >
                      {selected ? <Check className="w-3.5 h-3.5 text-[#2EE59D]" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white border-2 border-[#0C291E]/25 p-4 space-y-2">
            <label htmlFor="missed-note" className="text-sm font-extrabold text-[#0C291E] block">
              Rider note
            </label>
            <textarea
              id="missed-note"
              rows={3}
              value={missedNote}
              onChange={(e) => setMissedNote(e.target.value)}
              placeholder="Called twice at 10:15 am, blue gate locked."
              className="w-full rounded-xl bg-[#FAF8F2] border-2 border-[#0C291E]/30 p-3 text-sm font-semibold text-[#0C291E] placeholder:text-[#7A8F85]"
            />
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMissedSaved(true);
              if (stopPickup) {
                onUpdateRiderStep(stopPickup.id, 'Missed', {
                  statusNote: `${missedReason}${missedNote ? ` — ${missedNote}` : ''}`,
                });
              }
            }}
            className="w-full min-h-[62px] rounded-2xl bg-[#F5B700] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <RefreshCw className="w-5 h-5" aria-hidden="true" />
            <span>Move to next collection day</span>
          </button>
        </div>
      </div>
    );
  }

  // Screen 7: Load View (48.6 kg carried, item count, destination hub)
  const carriedTotalKg = collectedSuccess
    ? 48.6 + totalGrams / 1000
    : 48.6;
  const carriedItemCount = collectedSuccess
    ? 15 + activeItems.length
    : 15;

  return (
    <div className="flex flex-col h-full bg-[#FAF8F2]">
      <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onBackToTrip}
          aria-label="Back to trip"
          className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
            7. Load view · Wed 4 Dec
          </p>
          <h2 className="text-lg font-extrabold leading-tight truncate">
            Carried on bike
          </h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
        {/* Load Summary Hero */}
        <div className="rounded-2xl bg-[#0C291E] text-white border-2 border-[#0C291E] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#A7EBC8]">Total weight carried</p>
              <p className="font-display text-4xl font-extrabold text-[#2EE59D] tabular-nums mt-0.5">
                {carriedTotalKg.toFixed(1)} kg
              </p>
            </div>
            <div className="rounded-xl bg-[#163D2E] border border-[#2EE59D]/40 px-3 py-2 text-right">
              <p className="font-display text-xl font-extrabold tabular-nums leading-none">
                {carriedItemCount}
              </p>
              <p className="text-[11px] font-bold text-[#A7EBC8] mt-0.5">items</p>
            </div>
          </div>

          <div className="pt-2.5 border-t border-[#1F4E3B] flex items-center gap-2 text-sm font-extrabold text-white">
            <MapPin className="w-4 h-4 text-[#2EE59D] shrink-0" aria-hidden="true" />
            <span>Destination: EcoMint Hub, Ruaka</span>
          </div>
        </div>

        {/* Carried Batches List */}
        <div className="rounded-2xl bg-white border-2 border-[#0C291E] divide-y divide-[#ECE8DD]">
          {BASE_CARRIED_LOAD.map((batch) => (
            <div key={batch.tag} className="p-3.5 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#0C291E]">
                  #{batch.stopOrder} {batch.minter} · {batch.itemCount} items
                </p>
                <p className="text-xs font-bold text-[#446155] mt-0.5 truncate">
                  {batch.summary}
                </p>
                <p className="font-mono text-[11px] font-bold text-[#0D6E48] mt-0.5">
                  {batch.tag}
                </p>
              </div>
              <span className="font-display text-base font-extrabold text-[#0C291E] tabular-nums shrink-0">
                {batch.weightKg.toFixed(1)} kg
              </span>
            </div>
          ))}

          {collectedSuccess ? (
            <div className="p-3.5 bg-[#E1F7ED] flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#0C291E]">
                  #{stopOrder} {minterFirstName} · {activeItems.length} items
                </p>
                <p className="text-xs font-bold text-[#0A5739] mt-0.5 truncate">
                  Just collected · ECM-7Q4K2
                </p>
              </div>
              <span className="font-display text-base font-extrabold text-[#0C291E] tabular-nums shrink-0">
                {(totalGrams / 1000).toFixed(1)} kg
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
        {onArrivingAtHub ? (
          <button
            type="button"
            onClick={onArrivingAtHub}
            className="w-full min-h-[60px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <MapPin className="w-5 h-5" aria-hidden="true" />
            <span>Arriving at EcoMint Hub, Ruaka →</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onBackToTrip}
            className="w-full min-h-[60px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Bike className="w-5 h-5" aria-hidden="true" />
            <span>Back to Ruaka trip</span>
          </button>
        )}
      </div>
    </div>
  );
}
