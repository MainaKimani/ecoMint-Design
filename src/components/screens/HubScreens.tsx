import React, {useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Boxes,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  HardDrive,
  Minus,
  PackageCheck,
  Plus,
  QrCode,
  Recycle,
  Scale,
  Sparkles,
  Truck,
  Wrench,
  XCircle,
} from 'lucide-react';
import {ItemStatus, MoneyStatus, PickupRecord, ScreenStateMode} from '../../types/ecomint';
import {EmptyView, ErrorView, LoadingSkeletonView, OfflineBanner} from '../StateViews';

export type HubScreenId =
  | 'home'
  | 'receive-trip'
  | 'scan-weigh'
  | 'complete-check'
  | 'grade-item';

export type HubScanItemStatus =
  | 'pending'
  | 'matched'
  | 'weight-flag'
  | 'mismatch'
  | 'missing'
  | 'unknown-tag';

interface HubCheckItem {
  id: string;
  name: string;
  category: 'phone' | 'laptop' | 'bulk' | 'appliance';
  qrTag: string;
  riderKg: number;
  hubKg: number;
  status: HubScanItemStatus;
}

interface IncomingTripSummary {
  id: string;
  qrCode: string;
  riderName: string;
  region: string;
  expectedItems: number;
  expectedWeightKg: number;
  eta: string;
  status: 'En route' | 'At bay';
}

const INCOMING_TRIPS: IncomingTripSummary[] = [
  {
    id: 'TRIP-1204',
    qrCode: 'ECM-TRIP-RKA-1204',
    riderName: 'Kevin Otieno',
    region: 'Ruaka',
    expectedItems: 14,
    expectedWeightKg: 48.6,
    eta: 'ETA 12 mins',
    status: 'En route',
  },
  {
    id: 'TRIP-1205',
    qrCode: 'ECM-TRIP-KAS-1205',
    riderName: 'Brian Kipchoge',
    region: 'Kasarani',
    expectedItems: 11,
    expectedWeightKg: 34.2,
    eta: 'ETA 45 mins',
    status: 'En route',
  },
  {
    id: 'TRIP-1203',
    qrCode: 'ECM-TRIP-WST-1203',
    riderName: 'Grace Wanjiku',
    region: 'Westlands',
    expectedItems: 9,
    expectedWeightKg: 26.8,
    eta: 'At Bay 2',
    status: 'At bay',
  },
];

const INITIAL_HUB_CHECK_ITEMS: HubCheckItem[] = [
  {id: 'hi-1', name: 'Samsung Galaxy A14', category: 'phone', qrTag: 'ECM-TG-8H2KQ9', riderKg: 0.19, hubKg: 0.19, status: 'matched'},
  {id: 'hi-2', name: 'HP EliteBook 840 G5', category: 'laptop', qrTag: 'ECM-TG-3R7VN1', riderKg: 1.50, hubKg: 1.50, status: 'matched'},
  {id: 'hi-3', name: 'Tecno Spark 10', category: 'phone', qrTag: 'ECM-TG-9K4MP2', riderKg: 0.21, hubKg: 0.21, status: 'matched'},
  {id: 'hi-4', name: 'Samsung Microwave', category: 'bulk', qrTag: 'ECM-TG-5B8WL4', riderKg: 11.4, hubKg: 9.8, status: 'weight-flag'},
  {id: 'hi-5', name: 'Anker Power Bank 20k', category: 'appliance', qrTag: 'ECM-TG-4D7MR9', riderKg: 0.42, hubKg: 0, status: 'missing'},
  {id: 'hi-6', name: 'Dell Latitude 5490', category: 'laptop', qrTag: 'ECM-TG-2A1KP4', riderKg: 1.65, hubKg: 1.65, status: 'matched'},
  {id: 'hi-7', name: 'iPhone 11', category: 'phone', qrTag: 'ECM-TG-7F2WX1', riderKg: 0.20, hubKg: 0.20, status: 'matched'},
  {id: 'hi-8', name: 'LG Blender & Kettle', category: 'appliance', qrTag: 'ECM-TG-1N5YT8', riderKg: 3.80, hubKg: 3.80, status: 'matched'},
  {id: 'hi-9', name: 'Chargers & Cables Bag', category: 'bulk', qrTag: 'ECM-TG-6Q9ZB3', riderKg: 2.10, hubKg: 2.10, status: 'matched'},
  {id: 'hi-10', name: 'Lenovo ThinkPad T480', category: 'laptop', qrTag: 'ECM-TG-8M3PC5', riderKg: 1.85, hubKg: 1.85, status: 'matched'},
  {id: 'hi-11', name: 'Hisense 32" TV', category: 'bulk', qrTag: 'ECM-TG-2L9RV7', riderKg: 6.40, hubKg: 6.40, status: 'matched'},
  {id: 'hi-12', name: 'HP DeskJet Printer', category: 'appliance', qrTag: 'ECM-TG-4P6TY2', riderKg: 4.50, hubKg: 4.50, status: 'matched'},
  {id: 'hi-13', name: 'Router & Set-Top Box', category: 'appliance', qrTag: 'ECM-TG-9W1KS8', riderKg: 1.25, hubKg: 1.25, status: 'matched'},
  {id: 'hi-14', name: 'Sony Amplifier (Old)', category: 'appliance', qrTag: 'ECM-TG-3C5HN6', riderKg: 5.20, hubKg: 5.20, status: 'matched'},
];

const OUTBOUND_BATCHES = [
  {id: 'OUT-REF-04', label: 'Refurbish Lot → Nairobi Lab', count: '14 devices', status: 'Ready for dispatch'},
  {id: 'OUT-REC-09', label: 'Recycle Smelter Crate', count: '68.4 kg', status: 'Pickup Thu 8 am'},
];

interface GradingItemDraft {
  id: string;
  name: string;
  category: 'phone' | 'laptop' | 'appliance';
  qrTag: string;
  condition: string;
  destination: 'Refurbish' | 'Parts' | 'Recycle';
  dataWiped: boolean;
  bin: string;
  graded: boolean;
}

const INITIAL_GRADING_QUEUE: GradingItemDraft[] = [
  {
    id: 'gr-1',
    name: 'Samsung Galaxy A14',
    category: 'phone',
    qrTag: 'ECM-TG-8H2KQ9',
    condition: 'Powers on · Minor scratches',
    destination: 'Refurbish',
    dataWiped: false,
    bin: 'BIN-REF-A1',
    graded: false,
  },
  {
    id: 'gr-2',
    name: 'HP EliteBook 840 G5',
    category: 'laptop',
    qrTag: 'ECM-TG-3R7VN1',
    condition: 'Powers on · Battery weak',
    destination: 'Refurbish',
    dataWiped: false,
    bin: 'BIN-REF-A2',
    graded: false,
  },
  {
    id: 'gr-3',
    name: 'Tecno Spark 10',
    category: 'phone',
    qrTag: 'ECM-TG-9K4MP2',
    condition: "Doesn't power on",
    destination: 'Parts',
    dataWiped: true,
    bin: 'BIN-PTS-B3',
    graded: false,
  },
  {
    id: 'gr-4',
    name: 'Samsung Microwave',
    category: 'appliance',
    qrTag: 'ECM-TG-5B8WL4',
    condition: 'Non-working · Scrap metal',
    destination: 'Recycle',
    dataWiped: true,
    bin: 'BIN-REC-C2',
    graded: false,
  },
];

interface HubScreensProps {
  pickups: PickupRecord[];
  stateMode: ScreenStateMode;
  activeScreenOverride?: HubScreenId;
  onScreenChange?: (screen: HubScreenId) => void;
  onRetry: () => void;
  onHubUpdate: (
    pickupId: string,
    updates: {
      itemStatus: ItemStatus;
      moneyStatus: MoneyStatus;
      totalHubGrams?: number;
      statusNote?: string;
      hubCheckedBy?: string;
    }
  ) => void;
}

export function HubScreens({
  pickups,
  stateMode,
  activeScreenOverride,
  onScreenChange,
  onRetry,
  onHubUpdate,
}: HubScreensProps) {
  const [internalScreen, setInternalScreen] = useState<HubScreenId>('home');
  const [selectedTripId, setSelectedTripId] = useState<string>('TRIP-1204');
  const [tripQrScanned, setTripQrScanned] = useState<boolean>(false);

  // 14-item check state
  const [checkItems, setCheckItems] = useState<HubCheckItem[]>(INITIAL_HUB_CHECK_ITEMS);
  const [activeScanItemId, setActiveScanItemId] = useState<string>('hi-4');
  const [checkCompleted, setCheckCompleted] = useState<boolean>(false);

  // Grading queue state
  const [gradingQueue, setGradingQueue] = useState<GradingItemDraft[]>(INITIAL_GRADING_QUEUE);
  const [activeGradeIdx, setActiveGradeIdx] = useState<number>(0);
  const [wipeError, setWipeError] = useState<boolean>(false);

  const activeScreen = activeScreenOverride ?? internalScreen;

  const navigateScreen = (next: HubScreenId) => {
    setInternalScreen(next);
    onScreenChange?.(next);
  };

  const selectedTrip =
    INCOMING_TRIPS.find((t) => t.id === selectedTripId) || INCOMING_TRIPS[0];

  const activeScanItem =
    checkItems.find((it) => it.id === activeScanItemId) || checkItems[0];

  const summaryCounts = useMemo(() => {
    const received = checkItems.filter((it) => it.status === 'matched').length;
    const missing = checkItems.filter((it) => it.status === 'missing').length;
    const flagged = checkItems.filter(
      (it) =>
        it.status === 'weight-flag' ||
        it.status === 'mismatch' ||
        it.status === 'unknown-tag'
    ).length;
    return {received, missing, flagged};
  }, [checkItems]);

  const ungradedCount = gradingQueue.filter((g) => !g.graded).length;
  const activeGradeItem = gradingQueue[activeGradeIdx] || gradingQueue[0];

  const handleUpdateScanItemWeight = (deltaKg: number) => {
    setCheckItems((prev) =>
      prev.map((it) => {
        if (it.id !== activeScanItem.id) return it;
        const nextKg = Math.max(0, Number((it.hubKg + deltaKg).toFixed(2)));
        const diff = Math.abs(nextKg - it.riderKg);
        const outsideTolerance = diff > Math.max(0.2, it.riderKg * 0.08);
        return {
          ...it,
          hubKg: nextKg,
          status: outsideTolerance ? 'weight-flag' : 'matched',
        };
      })
    );
  };

  const handleSetScanFlag = (nextStatus: HubScanItemStatus) => {
    setCheckItems((prev) =>
      prev.map((it) => {
        if (it.id !== activeScanItem.id) return it;
        if (nextStatus === 'matched') {
          return {...it, hubKg: it.riderKg, status: 'matched'};
        }
        if (nextStatus === 'weight-flag') {
          return {
            ...it,
            hubKg: it.id === 'hi-4' ? 9.8 : Number((it.riderKg * 0.85).toFixed(2)),
            status: 'weight-flag',
          };
        }
        return {...it, status: nextStatus};
      })
    );
  };

  const handleCompleteCheck = () => {
    setCheckCompleted(true);
    // Sync live shared pickups in App.tsx so Admin approval receives cleared batches
    const readyBatch =
      pickups.find(
        (p) => p.itemStatus === 'Received at hub' || p.itemStatus === 'In transit'
      ) || pickups[0];
    if (readyBatch) {
      onHubUpdate(readyBatch.id, {
        itemStatus: 'Checked',
        moneyStatus: 'Ready for approval',
        totalHubGrams: readyBatch.totalDoorstepGrams || 2800,
        hubCheckedBy: 'Achieng Omondi',
      });
    }
  };

  const handleSaveGrade = () => {
    const needsWipe =
      activeGradeItem.category === 'phone' || activeGradeItem.category === 'laptop';
    if (needsWipe && !activeGradeItem.dataWiped) {
      setWipeError(true);
      return;
    }
    setWipeError(false);
    setGradingQueue((prev) =>
      prev.map((g, idx) => (idx === activeGradeIdx ? {...g, graded: true} : g))
    );
    const nextIdx = gradingQueue.findIndex(
      (g, idx) => idx !== activeGradeIdx && !g.graded
    );
    if (nextIdx >= 0) {
      setActiveGradeIdx(nextIdx);
    }
  };

  // Screen 5: Grade an Item
  if (activeScreen === 'grade-item') {
    const requiresDataWipe =
      activeGradeItem.category === 'phone' || activeGradeItem.category === 'laptop';

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateScreen('home')}
            aria-label="Back to Hub home"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              EcoMint Hub, Ruaka · Grading
            </p>
            <h2 className="text-base font-extrabold leading-tight truncate">
              Grade an item ({ungradedCount} left)
            </h2>
          </div>
        </div>

        {stateMode === 'offline' ? <OfflineBanner /> : null}

        {/* Grading queue pills */}
        <div className="px-3.5 pt-3 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {gradingQueue.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveGradeIdx(idx);
                setWipeError(false);
              }}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                idx === activeGradeIdx
                  ? 'bg-[#2EE59D] border-[#0C291E] text-[#0C291E]'
                  : item.graded
                  ? 'bg-[#E1F7ED] border-[#0D7A52] text-[#0A5739]'
                  : 'bg-white border-[#D5CFC2] text-[#0C291E]'
              }`}
            >
              {item.graded ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : null}
              <span>{item.name.split(' ').slice(0, 2).join(' ')}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {/* Item Card */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs font-bold text-[#0D6E48]">
                  {activeGradeItem.qrTag}
                </p>
                <h3 className="font-display text-xl font-extrabold text-[#0C291E] mt-0.5">
                  {activeGradeItem.name}
                </h3>
              </div>
              {activeGradeItem.graded ? (
                <span className="px-2.5 py-1 rounded-lg bg-[#E1F7ED] text-[#0A5739] text-xs font-bold">
                  Graded · {activeGradeItem.bin}
                </span>
              ) : null}
            </div>
          </div>

          {/* 1. Final Condition */}
          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#446155] uppercase tracking-wider">
              Final condition
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                'Works well',
                'Powers on · Minor scratches',
                'Broken screen / repair',
                'Non-working / parts only',
              ].map((cond) => (
                <button
                  key={cond}
                  type="button"
                  onClick={() =>
                    setGradingQueue((prev) =>
                      prev.map((g, idx) =>
                        idx === activeGradeIdx ? {...g, condition: cond, graded: false} : g
                      )
                    )
                  }
                  className={`min-h-[48px] px-3 py-2 rounded-xl border text-left text-xs font-bold ${
                    activeGradeItem.condition === cond
                      ? 'bg-[#0C291E] text-white border-[#0C291E]'
                      : 'bg-[#FAF8F2] text-[#0C291E] border-[#E5E0D5]'
                  }`}
                >
                  {cond}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Destination (Refurbish / Parts / Recycle) */}
          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#446155] uppercase tracking-wider">
              Destination
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  {id: 'Refurbish', icon: Sparkles},
                  {id: 'Parts', icon: Wrench},
                  {id: 'Recycle', icon: Recycle},
                ] as const
              ).map((dest) => {
                const Icon = dest.icon;
                const selected = activeGradeItem.destination === dest.id;
                const autoBin =
                  dest.id === 'Refurbish'
                    ? 'BIN-REF-A1'
                    : dest.id === 'Parts'
                    ? 'BIN-PTS-B3'
                    : 'BIN-REC-C2';
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() =>
                      setGradingQueue((prev) =>
                        prev.map((g, idx) =>
                          idx === activeGradeIdx
                            ? {...g, destination: dest.id, bin: autoBin, graded: false}
                            : g
                        )
                      )
                    }
                    className={`min-h-[64px] p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-1 ${
                      selected
                        ? 'bg-[#2EE59D] border-[#0C291E] text-[#0C291E]'
                        : 'bg-[#FAF8F2] border-[#E5E0D5] text-[#0C291E]'
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                    <span className="text-xs font-extrabold">{dest.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Mandatory Data Wiped Confirmation for Phones & Laptops */}
          {requiresDataWipe ? (
            <div
              className={`rounded-2xl border-2 p-4 space-y-2 ${
                wipeError
                  ? 'bg-[#FDECEC] border-[#B42318]'
                  : activeGradeItem.dataWiped
                  ? 'bg-[#E1F7ED] border-[#0D7A52]'
                  : 'bg-[#FFF5D6] border-[#D99B00]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setWipeError(false);
                  setGradingQueue((prev) =>
                    prev.map((g, idx) =>
                      idx === activeGradeIdx
                        ? {...g, dataWiped: !g.dataWiped, graded: false}
                        : g
                    )
                  );
                }}
                className="w-full flex items-start gap-3 text-left"
              >
                <div
                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                    activeGradeItem.dataWiped
                      ? 'bg-[#0C291E] border-[#0C291E] text-[#2EE59D]'
                      : 'bg-white border-[#0C291E]'
                  }`}
                >
                  {activeGradeItem.dataWiped ? <Check className="w-4 h-4" /> : null}
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#0C291E] flex items-center gap-1.5">
                    <HardDrive className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                    <span>Data wiped (required for phones &amp; laptops)</span>
                  </p>
                  <p className="text-xs font-semibold text-[#446155] mt-0.5">
                    Verified factory reset &amp; SIM/SD removed before placing in hub bin.
                  </p>
                </div>
              </button>
              {wipeError ? (
                <p className="text-xs font-extrabold text-[#B42318] pt-1">
                  Confirm &ldquo;Data wiped&rdquo; before placing this {activeGradeItem.category} in a bin.
                </p>
              ) : null}
            </div>
          ) : null}

          {/* 4. Bin Location */}
          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#446155] uppercase tracking-wider">
              Bin location
            </p>
            <div className="grid grid-cols-3 gap-2">
              {['BIN-REF-A1', 'BIN-PTS-B3', 'BIN-REC-C2'].map((bin) => (
                <button
                  key={bin}
                  type="button"
                  onClick={() =>
                    setGradingQueue((prev) =>
                      prev.map((g, idx) =>
                        idx === activeGradeIdx ? {...g, bin, graded: false} : g
                      )
                    )
                  }
                  className={`min-h-[46px] px-2 rounded-xl border font-mono text-xs font-extrabold ${
                    activeGradeItem.bin === bin
                      ? 'bg-[#0C291E] text-[#2EE59D] border-[#0C291E]'
                      : 'bg-[#FAF8F2] text-[#0C291E] border-[#D5CFC2]'
                  }`}
                >
                  {bin}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5E0D5] p-3.5 shrink-0">
          <button
            type="button"
            onClick={handleSaveGrade}
            className="w-full min-h-[54px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Check className="w-5 h-5" aria-hidden="true" />
            <span>
              {activeGradeItem.graded
                ? `Saved in ${activeGradeItem.bin}`
                : `Confirm grade → ${activeGradeItem.bin}`}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // Screen 4: Complete Check
  if (activeScreen === 'complete-check') {
    const flaggedItems = checkItems.filter(
      (it) =>
        it.status === 'weight-flag' ||
        it.status === 'mismatch' ||
        it.status === 'unknown-tag' ||
        it.status === 'missing'
    );

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateScreen('scan-weigh')}
            aria-label="Back to scan and re-weigh"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              EcoMint Hub, Ruaka · {selectedTrip.id}
            </p>
            <h2 className="text-base font-extrabold leading-tight truncate">
              Complete check
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {/* Summary Counts Card: 12 received, 1 missing, 1 flagged */}
          <div className="rounded-2xl bg-[#0C291E] text-white p-4 space-y-3">
            <p className="text-xs font-bold text-[#A7EBC8] uppercase tracking-wider">
              Check summary · {selectedTrip.riderName}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-[#163D2E] p-3 text-center">
                <p className="font-display text-2xl font-extrabold text-[#2EE59D] tabular-nums">
                  {summaryCounts.received}
                </p>
                <p className="text-[11px] font-bold text-white mt-0.5">received</p>
              </div>
              <div className="rounded-xl bg-[#3D1D1E] p-3 text-center">
                <p className="font-display text-2xl font-extrabold text-[#FCA5A5] tabular-nums">
                  {summaryCounts.missing}
                </p>
                <p className="text-[11px] font-bold text-[#FECACA] mt-0.5">missing</p>
              </div>
              <div className="rounded-xl bg-[#3B2E0D] p-3 text-center">
                <p className="font-display text-2xl font-extrabold text-[#F5B700] tabular-nums">
                  {summaryCounts.flagged}
                </p>
                <p className="text-[11px] font-bold text-[#FDE68A] mt-0.5">flagged</p>
              </div>
            </div>
            <p className="text-xs text-[#D5F9EA]">
              Matched pickups ({summaryCounts.received}) are released to Admin for M-Pesa approval. Flagged &amp; missing items stay on hold for Hub Lead review.
            </p>
          </div>

          {checkCompleted ? (
            <div className="rounded-2xl bg-[#E1F7ED] border-2 border-[#0D7A52] p-4 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#0D7A52] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-base font-extrabold text-[#0C291E]">
                  Check completed · Sent to Admin approval
                </p>
                <p className="text-xs font-bold text-[#0A5739] mt-0.5">
                  Admin Finance can now approve and release M-Pesa payouts for cleared pickups.
                </p>
              </div>
            </div>
          ) : null}

          {/* Exceptions List */}
          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#0C291E]">
              Exceptions held ({flaggedItems.length})
            </h3>
            {flaggedItems.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-3 ${
                  item.status === 'missing'
                    ? 'bg-[#FDECEC] border-[#B42318]'
                    : 'bg-[#FFF5D6] border-[#D99B00]'
                }`}
              >
                <p className="text-sm font-extrabold text-[#0C291E]">{item.name}</p>
                <p className="text-xs font-bold text-[#5C3A00] mt-0.5">
                  {item.status === 'weight-flag'
                    ? `Weight outside tolerance (rider ${item.riderKg} kg, hub ${item.hubKg} kg)`
                    : item.status === 'missing'
                    ? 'Missing from rider load'
                    : item.status === 'mismatch'
                    ? 'Mismatch vs booked model'
                    : 'Unknown tag'}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5E0D5] p-3.5 space-y-2 shrink-0">
          {!checkCompleted ? (
            <button
              type="button"
              onClick={handleCompleteCheck}
              className="w-full min-h-[56px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <span>Complete check</span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigateScreen('grade-item')}
                className="min-h-[54px] rounded-2xl bg-[#0C291E] text-white font-extrabold text-sm flex items-center justify-center gap-1.5"
              >
                <Cpu className="w-4 h-4 text-[#2EE59D]" aria-hidden="true" />
                <span>Grade items</span>
              </button>
              <button
                type="button"
                onClick={() => navigateScreen('home')}
                className="min-h-[54px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-sm"
              >
                Hub home
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Screen 3: Scan and Re-weigh Each Item
  if (activeScreen === 'scan-weigh') {
    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateScreen('receive-trip')}
            aria-label="Back to trip receive"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              Scan &amp; re-weigh · {selectedTrip.id}
            </p>
            <h2 className="text-base font-extrabold leading-tight truncate">
              {summaryCounts.received} matched · {summaryCounts.flagged + summaryCounts.missing} flagged
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {/* Active Item Camera Scanner & Bench Scale Card */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs font-bold text-[#0D6E48]">
                  {activeScanItem.qrTag}
                </p>
                <h3 className="text-base font-extrabold text-[#0C291E]">
                  {activeScanItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => handleSetScanFlag('matched')}
                className="min-h-[40px] px-3 rounded-xl bg-[#0C291E] text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                <Camera className="w-4 h-4 text-[#2EE59D]" aria-hidden="true" />
                <span>Scan QR</span>
              </button>
            </div>

            {/* Bench scale weight input */}
            <div className="rounded-xl bg-[#FAF8F2] border border-[#D5CFC2] p-3 flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Decrease hub weight"
                onClick={() => handleUpdateScanItemWeight(-0.2)}
                className="w-11 h-11 rounded-xl bg-white border border-[#0C291E] text-[#0C291E] flex items-center justify-center"
              >
                <Minus className="w-5 h-5" />
              </button>
              <div className="text-center">
                <p className="text-[11px] font-bold text-[#446155]">
                  Hub scale (Rider: {activeScanItem.riderKg} kg)
                </p>
                <p className="font-display text-2xl font-extrabold text-[#0C291E] tabular-nums">
                  {activeScanItem.hubKg.toFixed(2)} kg
                </p>
              </div>
              <button
                type="button"
                aria-label="Increase hub weight"
                onClick={() => handleUpdateScanItemWeight(0.2)}
                className="w-11 h-11 rounded-xl bg-[#2EE59D] border border-[#0C291E] text-[#0C291E] flex items-center justify-center"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {/* Flag / Match Quick Controls */}
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => handleSetScanFlag('matched')}
                className="min-h-[38px] px-1 rounded-lg bg-[#E1F7ED] border border-[#0D7A52] text-[11px] font-extrabold text-[#0A5739]"
              >
                Match
              </button>
              <button
                type="button"
                onClick={() => handleSetScanFlag('mismatch')}
                className="min-h-[38px] px-1 rounded-lg bg-[#FFF5D6] border border-[#D99B00] text-[11px] font-extrabold text-[#5C3A00]"
              >
                Mismatch
              </button>
              <button
                type="button"
                onClick={() => handleSetScanFlag('missing')}
                className="min-h-[38px] px-1 rounded-lg bg-[#FDECEC] border border-[#B42318] text-[11px] font-extrabold text-[#9E1C1C]"
              >
                Missing
              </button>
              <button
                type="button"
                onClick={() => handleSetScanFlag('unknown-tag')}
                className="min-h-[38px] px-1 rounded-lg bg-[#F2EFE6] border border-[#0C291E] text-[11px] font-extrabold text-[#0C291E]"
              >
                Unknown
              </button>
            </div>
          </div>

          {/* 14 Expected Item Rows turning green on match or showing clear flags */}
          <div className="space-y-2">
            {checkItems.map((item) => {
              const isSelected = item.id === activeScanItem.id;
              const isMatched = item.status === 'matched';
              const isMissing = item.status === 'missing';
              const isFlag =
                item.status === 'weight-flag' ||
                item.status === 'mismatch' ||
                item.status === 'unknown-tag';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveScanItemId(item.id)}
                  className={`w-full text-left rounded-2xl border-2 p-3 transition-all ${
                    isMatched
                      ? 'bg-[#E1F7ED] border-[#0D7A52]'
                      : isMissing
                      ? 'bg-[#FDECEC] border-[#B42318]'
                      : isFlag
                      ? 'bg-[#FFF5D6] border-[#D99B00]'
                      : 'bg-white border-[#E5E0D5]'
                  } ${isSelected ? 'ring-2 ring-[#0C291E]' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#0C291E] truncate">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#446155]">
                        {item.qrTag} · Rider {item.riderKg} kg
                      </p>
                    </div>
                    {isMatched ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#0D7A52] text-white text-[11px] font-bold shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        {item.hubKg} kg
                      </span>
                    ) : isMissing ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#B42318] text-white text-[11px] font-bold shrink-0">
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Missing
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#8C5200] text-white text-[11px] font-bold shrink-0">
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        Flagged
                      </span>
                    )}
                  </div>

                  {item.status === 'weight-flag' ? (
                    <p className="text-xs font-extrabold text-[#8C5200] mt-1.5">
                      Weight outside tolerance (rider {item.riderKg} kg, hub {item.hubKg} kg)
                    </p>
                  ) : item.status === 'mismatch' ? (
                    <p className="text-xs font-extrabold text-[#8C5200] mt-1.5">
                      Mismatch — item inside bag differs from tag
                    </p>
                  ) : item.status === 'unknown-tag' ? (
                    <p className="text-xs font-extrabold text-[#8C5200] mt-1.5">
                      Unknown tag — sticker not found in EcoMint batch
                    </p>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5E0D5] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() => navigateScreen('complete-check')}
            className="w-full min-h-[54px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <span>Complete check ({summaryCounts.received}/{checkItems.length})</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  // Screen 2: Receive a Trip (Scan rider trip QR OR pick from list + expected items with rider weights)
  if (activeScreen === 'receive-trip') {
    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateScreen('home')}
            aria-label="Back to Hub home"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              EcoMint Hub, Ruaka
            </p>
            <h2 className="text-base font-extrabold leading-tight truncate">
              Receive a trip
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {/* Scan Rider Trip QR */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-[#0C291E]">
                  Scan rider&apos;s trip QR
                </p>
                <p className="text-xs text-[#446155]">
                  {tripQrScanned
                    ? `Scanned ${selectedTrip.qrCode}`
                    : 'Point at rider screen or pick below'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTripQrScanned(true)}
                className="min-h-[46px] px-3.5 rounded-xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-xs flex items-center gap-1.5 shrink-0"
              >
                <QrCode className="w-4 h-4" aria-hidden="true" />
                <span>{tripQrScanned ? 'Scanned ✓' : 'Scan QR'}</span>
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pt-1">
              {INCOMING_TRIPS.map((trip) => (
                <button
                  key={trip.id}
                  type="button"
                  onClick={() => {
                    setSelectedTripId(trip.id);
                    setTripQrScanned(true);
                  }}
                  className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-left text-xs font-bold whitespace-nowrap shrink-0 ${
                    selectedTrip.id === trip.id
                      ? 'bg-[#0C291E] text-white border-[#0C291E]'
                      : 'bg-[#FAF8F2] text-[#0C291E] border-[#D5CFC2]'
                  }`}
                >
                  {trip.riderName} · {trip.region} ({trip.expectedWeightKg} kg)
                </button>
              ))}
            </div>
          </div>

          {/* Expected Items with Rider Weights */}
          <div className="rounded-2xl bg-white border border-[#E5E0D5] overflow-hidden">
            <div className="px-4 py-3 bg-[#FAF8F2] border-b border-[#E5E0D5] flex items-center justify-between">
              <div>
                <p className="text-sm font-extrabold text-[#0C291E]">
                  Expected items ({checkItems.length})
                </p>
                <p className="text-xs text-[#446155]">
                  {selectedTrip.riderName} · {selectedTrip.region}
                </p>
              </div>
              <span className="font-display text-sm font-extrabold text-[#0D6E48] tabular-nums">
                {selectedTrip.expectedWeightKg} kg total
              </span>
            </div>

            <div className="divide-y divide-[#ECE8DD]">
              {checkItems.map((it, idx) => (
                <div
                  key={it.id}
                  className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0C291E] truncate">
                      {idx + 1}. {it.name}
                    </p>
                    <p className="font-mono text-[#446155]">{it.qrTag}</p>
                  </div>
                  <span className="font-mono font-extrabold text-[#0C291E] tabular-nums shrink-0">
                    {it.riderKg.toFixed(2)} kg
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5E0D5] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() => navigateScreen('scan-weigh')}
            className="w-full min-h-[54px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Scale className="w-5 h-5" aria-hidden="true" />
            <span>Scan &amp; re-weigh items →</span>
          </button>
        </div>
      </div>
    );
  }

  // Screen 1: Hub Home ("EcoMint Hub, Ruaka")
  return (
    <div className="flex flex-col h-full bg-[#FAF8F2]">
      <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-4 h-[56px] flex items-center justify-between shrink-0">
        <div>
          <p className="text-[11px] font-bold text-[#A7EBC8] leading-none">
            Hub Agent · Achieng Omondi
          </p>
          <h2 className="text-base font-extrabold leading-tight mt-1">
            EcoMint Hub, Ruaka
          </h2>
        </div>
        <button
          type="button"
          onClick={() => navigateScreen('receive-trip')}
          className="px-3 py-1.5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-extrabold flex items-center gap-1.5"
        >
          <QrCode className="w-4 h-4" aria-hidden="true" />
          <span>Receive trip</span>
        </button>
      </div>

      {stateMode === 'offline' ? <OfflineBanner /> : null}

      <div className="flex-1 overflow-y-auto phone-scroll pb-6">
        {stateMode === 'loading' ? (
          <LoadingSkeletonView />
        ) : stateMode === 'error' ? (
          <ErrorView onRetry={onRetry} />
        ) : stateMode === 'empty' ? (
          <EmptyView
            title="Hub floor is clear"
            message="No rider trips heading into EcoMint Hub, Ruaka right now."
          />
        ) : (
          <div className="p-3.5 space-y-4">
            {/* Top Hub Metrics: Loads Received & Items Awaiting Grading */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigateScreen('scan-weigh')}
                className="rounded-2xl bg-white border-2 border-[#0C291E] p-3.5 text-left active:scale-[0.99]"
              >
                <p className="text-xs font-bold text-[#446155] flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                  Loads received
                </p>
                <p className="font-display text-2xl font-extrabold text-[#0C291E] mt-1 tabular-nums">
                  2 loads
                </p>
                <p className="text-[11px] font-bold text-[#0D6E48] mt-0.5 tabular-nums">
                  23 items · 75.4 kg
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigateScreen('grade-item')}
                className="rounded-2xl bg-[#0C291E] text-white border-2 border-[#0C291E] p-3.5 text-left active:scale-[0.99]"
              >
                <p className="text-xs font-bold text-[#A7EBC8] flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[#2EE59D]" aria-hidden="true" />
                  Awaiting grading
                </p>
                <p className="font-display text-2xl font-extrabold text-[#2EE59D] mt-1 tabular-nums">
                  {ungradedCount} items
                </p>
                <p className="text-[11px] font-semibold text-[#D5F9EA] mt-0.5">
                  Tap to grade &amp; bin →
                </p>
              </button>
            </div>

            {/* Trips Heading In Today */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#0C291E] flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                  Trips heading in today ({INCOMING_TRIPS.length})
                </h3>
              </div>

              <div className="space-y-2">
                {INCOMING_TRIPS.map((trip) => (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => {
                      setSelectedTripId(trip.id);
                      navigateScreen('receive-trip');
                    }}
                    className="w-full text-left rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#0C291E] p-3.5 active:scale-[0.99]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-[#0C291E]">
                          {trip.riderName} · {trip.region}
                        </p>
                        <p className="text-xs font-bold text-[#446155] mt-0.5 tabular-nums">
                          {trip.expectedItems} items · {trip.expectedWeightKg} kg expected
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold shrink-0 ${
                          trip.status === 'At bay'
                            ? 'bg-[#E1F7ED] text-[#0A5739] border border-[#0D7A52]'
                            : 'bg-[#FFF5D6] text-[#5C3A00] border border-[#D99B00]'
                        }`}
                      >
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {trip.eta}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Items Awaiting Grading */}
            <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#0C291E]">
                  Items awaiting grading
                </h3>
                <button
                  type="button"
                  onClick={() => navigateScreen('grade-item')}
                  className="text-xs font-extrabold text-[#0D6E48]"
                >
                  Open grader →
                </button>
              </div>
              <div className="divide-y divide-[#ECE8DD]">
                {gradingQueue.slice(0, 3).map((g, idx) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setActiveGradeIdx(idx);
                      navigateScreen('grade-item');
                    }}
                    className="w-full py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-2 text-left"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0C291E]">{g.name}</p>
                      <p className="font-mono text-[11px] text-[#446155]">{g.qrTag}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                        g.graded
                          ? 'bg-[#E1F7ED] text-[#0A5739]'
                          : 'bg-[#F2EFE6] text-[#0C291E]'
                      }`}
                    >
                      {g.graded ? g.bin : g.destination}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Outbound Batches */}
            <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 space-y-2.5">
              <h3 className="text-sm font-extrabold text-[#0C291E] flex items-center gap-1.5">
                <Boxes className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                Outbound batches
              </h3>
              <div className="divide-y divide-[#ECE8DD]">
                {OUTBOUND_BATCHES.map((batch) => (
                  <div
                    key={batch.id}
                    className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0C291E]">{batch.label}</p>
                      <p className="text-xs text-[#446155]">
                        {batch.id} · {batch.status}
                      </p>
                    </div>
                    <span className="font-display text-xs font-extrabold text-[#0D6E48] tabular-nums shrink-0">
                      {batch.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
