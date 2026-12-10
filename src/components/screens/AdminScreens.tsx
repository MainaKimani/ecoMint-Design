import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Coins,
  FileWarning,
  MapPin,
  PauseCircle,
  Scale,
  ShieldCheck,
  Truck,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import {ItemStatus, MoneyStatus, PickupRecord, ScreenStateMode} from '../../types/ecomint';
import {formatKes} from '../../utils/formatters';
import {EmptyView, ErrorView, LoadingSkeletonView, OfflineBanner} from '../StateViews';

export type AdminScreenId =
  | 'dashboard'
  | 'approval-queue'
  | 'pickup-decision'
  | 'confirm-sheet';

interface AdminScreensProps {
  pickups: PickupRecord[];
  stateMode: ScreenStateMode;
  activeScreenOverride?: AdminScreenId;
  onScreenChange?: (screen: AdminScreenId) => void;
  onRetry: () => void;
  onAdminPayoutAction: (
    pickupId: string,
    updates: {
      itemStatus: ItemStatus;
      moneyStatus: MoneyStatus;
      mpesaRef?: string;
      statusNote?: string;
      approvedBy?: string;
    }
  ) => void;
}

interface AdminTripRegionProgress {
  id: string;
  region: string;
  riderName: string;
  completedStops: number;
  totalStops: number;
  kgCollected: number;
  stageLabel: string;
  tone: 'emerald' | 'amber' | 'sky';
}

interface AdminDecisionItem {
  id: string;
  name: string;
  qrTag: string;
  riderKg: number;
  hubKg: number;
  amountKes: number;
  flag?: string;
}

interface AdminQueuePickup {
  id: string;
  linkedPickupId?: string;
  minterName: string;
  minterPhone: string;
  neighbourhood: string;
  timeWindow: string;
  amountKes: number;
  clean: boolean;
  flagSummary?: string;
  doorstepPhotoLabel: string;
  hubPhotoLabel: string;
  decisionStatus: 'pending' | 'approved' | 'held' | 'rejected';
  decisionReason?: string;
  items: AdminDecisionItem[];
}

interface AdminTripGroup {
  id: string;
  tripCode: string;
  region: string;
  date: string;
  riderName: string;
  riderSurname: string;
  riderPhone: string;
  cleanCount: number;
  flaggedCount: number;
  totalPickups: number;
  cleanMinterPayoutKes: number;
  riderTripFeeKes: number;
  tripPaid: boolean;
  mpesaBatchRef?: string;
  pickups: AdminQueuePickup[];
}

const REGION_TRIPS_TODAY: AdminTripRegionProgress[] = [
  {
    id: 'TRIP-1204',
    region: 'Ruaka',
    riderName: 'Kevin Otieno',
    completedStops: 13,
    totalStops: 14,
    kgCollected: 48.6,
    stageLabel: 'Hub checked · Ready',
    tone: 'emerald',
  },
  {
    id: 'TRIP-1205',
    region: 'Kasarani',
    riderName: 'Brian Kipchoge',
    completedStops: 9,
    totalStops: 11,
    kgCollected: 34.2,
    stageLabel: 'In transit to Ruaka Hub',
    tone: 'sky',
  },
  {
    id: 'TRIP-1203',
    region: 'Westlands',
    riderName: 'Grace Wanjiku',
    completedStops: 9,
    totalStops: 9,
    kgCollected: 26.8,
    stageLabel: '1 item held for review',
    tone: 'amber',
  },
];

const INITIAL_TRIP_GROUPS: AdminTripGroup[] = [
  {
    id: 'TRIP-1204',
    tripCode: 'ECM-TRIP-RKA-1204',
    region: 'Ruaka',
    date: 'Wed 4 Dec',
    riderName: 'Kevin Otieno',
    riderSurname: 'Otieno',
    riderPhone: '+254 723 891 044',
    cleanCount: 13,
    flaggedCount: 1,
    totalPickups: 14,
    cleanMinterPayoutKes: 41250,
    riderTripFeeKes: 1140,
    tripPaid: false,
    pickups: [
      {
        id: 'EM-1035',
        linkedPickupId: 'EM-1035',
        minterName: 'Mwangi Njoroge',
        minterPhone: '+254 734 551 209',
        neighbourhood: 'Ruaka · Gate B Quickmart',
        timeWindow: 'Wed 4 Dec · 10:15 am',
        amountKes: 2840,
        clean: false,
        flagSummary: 'Weight outside tolerance (rider 11.4 kg, hub 9.8 kg) · 1 item missing',
        doorstepPhotoLabel: 'Doorstep scale · 10:14 am',
        hubPhotoLabel: 'Hub Bay 1 bench · 1:42 pm',
        decisionStatus: 'pending',
        items: [
          {
            id: 'd-1',
            name: 'Samsung Microwave',
            qrTag: 'ECM-TG-5B8WL4',
            riderKg: 11.4,
            hubKg: 9.8,
            amountKes: 1270,
            flag: 'Weight outside tolerance (-1.6 kg)',
          },
          {
            id: 'd-2',
            name: 'Anker Power Bank 20k',
            qrTag: 'ECM-TG-4D7MR9',
            riderKg: 0.42,
            hubKg: 0.0,
            amountKes: 420,
            flag: 'Missing from hub tote',
          },
          {
            id: 'd-3',
            name: 'Samsung Galaxy A14',
            qrTag: 'ECM-TG-8H2KQ9',
            riderKg: 0.19,
            hubKg: 0.19,
            amountKes: 1150,
          },
        ],
      },
      {
        id: 'EM-1041',
        linkedPickupId: 'EM-1041',
        minterName: 'Akinyi Odhiambo',
        minterPhone: '+254 722 908 112',
        neighbourhood: 'Ruaka · KCB Stage',
        timeWindow: 'Wed 4 Dec · 11:02 am',
        amountKes: 3610,
        clean: true,
        doorstepPhotoLabel: 'Doorstep verified · 11:01 am',
        hubPhotoLabel: 'Hub scale matched · 1:50 pm',
        decisionStatus: 'pending',
        items: [
          {
            id: 'd-4',
            name: 'Samsung Galaxy A14',
            qrTag: 'ECM-TG-8H2KQ9',
            riderKg: 0.19,
            hubKg: 0.19,
            amountKes: 1850,
          },
          {
            id: 'd-5',
            name: 'HP EliteBook 840 G5',
            qrTag: 'ECM-TG-3R7VN1',
            riderKg: 1.5,
            hubKg: 1.5,
            amountKes: 1480,
          },
          {
            id: 'd-6',
            name: 'Chargers & Cables Bag',
            qrTag: 'ECM-TG-6Q9ZB3',
            riderKg: 1.12,
            hubKg: 1.12,
            amountKes: 280,
          },
        ],
      },
      {
        id: 'EM-1038',
        linkedPickupId: 'EM-1038',
        minterName: 'Mutua Musyoka',
        minterPhone: '+254 711 204 887',
        neighbourhood: 'Ruaka · Two Rivers Rd',
        timeWindow: 'Wed 4 Dec · 11:45 am',
        amountKes: 3120,
        clean: true,
        doorstepPhotoLabel: 'Doorstep verified · 11:44 am',
        hubPhotoLabel: 'Hub scale matched · 1:58 pm',
        decisionStatus: 'pending',
        items: [
          {
            id: 'd-7',
            name: 'Dell Latitude 5490',
            qrTag: 'ECM-TG-2A1KP4',
            riderKg: 1.65,
            hubKg: 1.65,
            amountKes: 2420,
          },
          {
            id: 'd-8',
            name: 'LG Blender & Kettle',
            qrTag: 'ECM-TG-1N5YT8',
            riderKg: 3.8,
            hubKg: 3.8,
            amountKes: 700,
          },
        ],
      },
    ],
  },
  {
    id: 'TRIP-1203',
    tripCode: 'ECM-TRIP-WST-1203',
    region: 'Westlands',
    date: 'Tue 3 Dec',
    riderName: 'Grace Wanjiku',
    riderSurname: 'Wanjiku',
    riderPhone: '+254 718 442 310',
    cleanCount: 8,
    flaggedCount: 1,
    totalPickups: 9,
    cleanMinterPayoutKes: 24800,
    riderTripFeeKes: 890,
    tripPaid: false,
    pickups: [
      {
        id: 'EM-1036',
        linkedPickupId: 'EM-1036',
        minterName: 'Achieng Otieno',
        minterPhone: '+254 720 619 304',
        neighbourhood: 'Westlands · Waiyaki Way',
        timeWindow: 'Tue 3 Dec · 2:20 pm',
        amountKes: 4200,
        clean: false,
        flagSummary: 'M-Pesa payout failed · SIM swap limit · Re-verify recipient',
        doorstepPhotoLabel: 'Doorstep photo · 2:18 pm',
        hubPhotoLabel: 'Hub bench photo · 4:10 pm',
        decisionStatus: 'pending',
        items: [
          {
            id: 'd-9',
            name: 'Lenovo ThinkPad T480',
            qrTag: 'ECM-TG-8M3PC5',
            riderKg: 1.85,
            hubKg: 1.85,
            amountKes: 2800,
          },
          {
            id: 'd-10',
            name: 'HP DeskJet Printer',
            qrTag: 'ECM-TG-4P6TY2',
            riderKg: 4.5,
            hubKg: 4.45,
            amountKes: 1400,
          },
        ],
      },
    ],
  },
];

const HOLD_REJECT_REASONS = [
  'Weight outside tolerance',
  'Missing item from hub tote',
  'Condition downgrade dispute',
  'M-Pesa recipient mismatch',
];

export function AdminScreens({
  pickups,
  stateMode,
  activeScreenOverride,
  onScreenChange,
  onRetry,
  onAdminPayoutAction,
}: AdminScreensProps) {
  const [internalScreen, setInternalScreen] = useState<AdminScreenId>('dashboard');
  const currentScreen = activeScreenOverride ?? internalScreen;

  const setScreen = (screen: AdminScreenId) => {
    setInternalScreen(screen);
    onScreenChange?.(screen);
  };

  const [tripGroups, setTripGroups] = useState<AdminTripGroup[]>(INITIAL_TRIP_GROUPS);
  const [selectedTripId, setSelectedTripId] = useState<string>('TRIP-1204');
  const [selectedPickupId, setSelectedPickupId] = useState<string>('EM-1035');
  const [mpesaFloatKes, setMpesaFloatKes] = useState<number>(186400);
  const [confirmTripId, setConfirmTripId] = useState<string>('TRIP-1204');
  const [sheetCompletedRef, setSheetCompletedRef] = useState<string | null>(null);

  // Pickup decision reason controls
  const [pendingAction, setPendingAction] = useState<'held' | 'rejected' | null>(null);
  const [reasonText, setReasonText] = useState<string>('');
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [expandedPhoto, setExpandedPhoto] = useState<'doorstep' | 'hub' | null>(null);

  // Sync pickup reason state when switching pickups
  useEffect(() => {
    setPendingAction(null);
    setReasonText('');
    setReasonError(null);
    setExpandedPhoto(null);
  }, [selectedPickupId]);

  const activeTrip = useMemo(
    () => tripGroups.find((t) => t.id === selectedTripId) ?? tripGroups[0],
    [tripGroups, selectedTripId]
  );

  const confirmTrip = useMemo(
    () => tripGroups.find((t) => t.id === confirmTripId) ?? tripGroups[0],
    [tripGroups, confirmTripId]
  );

  const activePickup = useMemo(() => {
    for (const trip of tripGroups) {
      const found = trip.pickups.find((p) => p.id === selectedPickupId);
      if (found) {
        return {trip, pickup: found};
      }
    }
    return {trip: tripGroups[0], pickup: tripGroups[0].pickups[0]};
  }, [tripGroups, selectedPickupId]);

  // Dashboard metrics combining seeded today operations + live pickups array
  const dashboardMetrics = useMemo(() => {
    const unpaidTrips = tripGroups.filter((t) => !t.tripPaid);
    const readyCount = unpaidTrips.reduce((sum, t) => sum + t.cleanCount, 0);
    const readyKes = unpaidTrips.reduce((sum, t) => sum + t.cleanMinterPayoutKes, 0);

    const paidTripsKes = tripGroups
      .filter((t) => t.tripPaid)
      .reduce((sum, t) => sum + t.cleanMinterPayoutKes + t.riderTripFeeKes, 0);
    const livePaidKes = pickups
      .filter((p) => p.moneyStatus === 'Paid')
      .reduce((sum, p) => sum + (p.finalDoorstepKes || 0), 0);
    const paidTodayKes = 18450 + paidTripsKes + (livePaidKes > 4200 ? livePaidKes - 4200 : 0);

    const kgCollected = REGION_TRIPS_TODAY.reduce((sum, r) => sum + r.kgCollected, 0);

    const flaggedPickups = tripGroups.flatMap((t) =>
      t.pickups
        .filter((p) => !p.clean && p.decisionStatus === 'pending')
        .map((p) => ({trip: t, pickup: p}))
    );

    const pickupStatusCounts = [
      {
        label: 'Ready for approval',
        count: readyCount,
        color: 'bg-[#2EE59D] text-[#0C291E]',
      },
      {
        label: 'Hub checking / transit',
        count: pickups.filter(
          (p) =>
            p.itemStatus === 'In transit' ||
            p.itemStatus === 'Received at hub' ||
            p.itemStatus === 'Rider on the way'
        ).length + 7,
        color: 'bg-[#E3F2FD] text-[#0D47A1]',
      },
      {
        label: 'Paid today',
        count: tripGroups.filter((t) => t.tripPaid).reduce((s, t) => s + t.cleanCount, 0) + 6,
        color: 'bg-[#EAF9F1] text-[#0D6E48]',
      },
      {
        label: 'Flagged / On hold',
        count: flaggedPickups.length,
        color: 'bg-[#FFF3DC] text-[#8C5200]',
      },
    ];

    return {
      readyCount,
      readyKes,
      paidTodayKes,
      kgCollected,
      flaggedPickups,
      pickupStatusCounts,
    };
  }, [pickups, tripGroups]);

  const openConfirmSheetForTrip = (tripId: string) => {
    setConfirmTripId(tripId);
    setSheetCompletedRef(null);
    setScreen('confirm-sheet');
  };

  const handleConfirmTripPayout = () => {
    const trip = confirmTrip;
    if (trip.tripPaid) {
      setScreen('approval-queue');
      return;
    }

    const totalOut = trip.cleanMinterPayoutKes + trip.riderTripFeeKes;
    const batchRef = `ECM-PAY-${Math.floor(800 + Math.random() * 199)}`;

    setMpesaFloatKes((prev) => Math.max(0, prev - totalOut));
    setTripGroups((prev) =>
      prev.map((t) =>
        t.id === trip.id
          ? {
              ...t,
              tripPaid: true,
              mpesaBatchRef: batchRef,
              pickups: t.pickups.map((p) =>
                p.clean && p.decisionStatus === 'pending'
                  ? {...p, decisionStatus: 'approved'}
                  : p
              ),
            }
          : t
      )
    );

    // Sync any linked PickupRecord in parent App state
    pickups.forEach((p) => {
      if (p.moneyStatus === 'Ready for approval' || p.id === 'EM-1042' || p.id === 'EM-1041') {
        onAdminPayoutAction(p.id, {
          itemStatus: 'Completed',
          moneyStatus: 'Paid',
          approvedBy: 'Fatuma Hassan',
          mpesaRef: batchRef,
        });
      }
    });

    setSheetCompletedRef(batchRef);
  };

  const handlePickupDecision = (decision: 'approved' | 'held' | 'rejected') => {
    const {pickup} = activePickup;

    if (decision === 'held' || decision === 'rejected') {
      if (pendingAction !== decision) {
        setPendingAction(decision);
        setReasonError(null);
        return;
      }
      if (!reasonText.trim()) {
        setReasonError(
          `Please select or enter a reason before ${decision === 'held' ? 'holding' : 'rejecting'} this pickup.`
        );
        return;
      }
    }

    setTripGroups((prev) =>
      prev.map((t) => ({
        ...t,
        pickups: t.pickups.map((p) =>
          p.id === pickup.id
            ? {
                ...p,
                decisionStatus: decision,
                decisionReason:
                  decision === 'approved' ? undefined : reasonText.trim(),
              }
            : p
        ),
      }))
    );

    if (pickup.linkedPickupId) {
      const targetExists = pickups.some((x) => x.id === pickup.linkedPickupId);
      if (targetExists) {
        if (decision === 'approved') {
          onAdminPayoutAction(pickup.linkedPickupId, {
            itemStatus: 'Completed',
            moneyStatus: 'Paid',
            approvedBy: 'Fatuma Hassan',
            mpesaRef: `SJL${Math.floor(100000 + Math.random() * 899999)}P`,
            statusNote: undefined,
          });
        } else if (decision === 'held') {
          onAdminPayoutAction(pickup.linkedPickupId, {
            itemStatus: 'Checked',
            moneyStatus: 'On hold',
            statusNote: reasonText.trim(),
          });
        } else {
          onAdminPayoutAction(pickup.linkedPickupId, {
            itemStatus: 'Checked',
            moneyStatus: 'Rejected',
            statusNote: reasonText.trim(),
          });
        }
      }
    }

    setPendingAction(null);
    setReasonError(null);
    setScreen('approval-queue');
  };

  const renderGlobalStates = () => {
    if (stateMode === 'loading') {
      return <LoadingSkeletonView />;
    }
    if (stateMode === 'error') {
      return <ErrorView onRetry={onRetry} />;
    }
    if (stateMode === 'empty') {
      return (
        <EmptyView
          title="No trips awaiting approval"
          message="All Nairobi hub loads have been verified and paid out via M-Pesa."
        />
      );
    }
    return null;
  };

  const globalFallback = renderGlobalStates();
  const isSheetOpen = currentScreen === 'confirm-sheet';

  // ============================================================
  // SCREEN 3: PICKUP DECISION
  // ============================================================
  if (currentScreen === 'pickup-decision') {
    const {trip, pickup} = activePickup;
    const allPickupsInTrip = tripGroups.flatMap((t) => t.pickups);

    return (
      <div className="relative flex flex-col h-full bg-[#FAF8F2] overflow-hidden">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setScreen('approval-queue')}
            aria-label="Back to approval queue"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-[#A7EBC8] truncate">
              {trip.region} · {trip.date} · {trip.riderName}
            </p>
            <h2 className="text-base font-bold leading-tight truncate">
              Pickup {pickup.id} · {pickup.minterName}
            </h2>
          </div>
          <span className="font-display text-sm font-bold text-[#2EE59D] tabular-nums pr-2">
            {formatKes(pickup.amountKes)}
          </span>
        </header>

        {stateMode === 'offline' ? <OfflineBanner /> : null}

        <div className="flex-1 overflow-y-auto phone-scroll p-4 space-y-4 pb-6">
          {globalFallback ? (
            globalFallback
          ) : (
            <>
              {/* Quick pickup switcher to inspect flagged vs clean stops */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {allPickupsInTrip.map((item) => {
                  const active = item.id === pickup.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPickupId(item.id)}
                      className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-[#0C291E] text-white border-[#0C291E]'
                          : item.clean
                            ? 'bg-white text-[#2D4A3E] border-[#E5E0D5]'
                            : 'bg-[#FFF5D6] text-[#8C5200] border-[#F0C875]'
                      }`}
                    >
                      {item.id} {item.clean ? '· Clean' : '· Flagged'}
                    </button>
                  );
                })}
              </div>

              {/* Amount & Recipient Card */}
              <div className="rounded-2xl bg-[#0C291E] text-white p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-[#A7EBC8] font-semibold">
                    Minter payout amount
                  </p>
                  <p className="font-display text-3xl font-bold tabular-nums mt-0.5">
                    {formatKes(pickup.amountKes)}
                  </p>
                  <p className="text-xs text-[#D5F9EA] mt-1 font-mono">
                    {pickup.minterPhone} · {pickup.neighbourhood}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                    pickup.decisionStatus === 'approved'
                      ? 'bg-[#2EE59D] text-[#0C291E]'
                      : pickup.decisionStatus === 'held'
                        ? 'bg-[#FFF3DC] text-[#8C5200]'
                        : pickup.decisionStatus === 'rejected'
                          ? 'bg-[#FDECEC] text-[#B42318]'
                          : pickup.clean
                            ? 'bg-white/15 text-[#A7EBC8]'
                            : 'bg-[#F59E0B] text-[#0C291E]'
                  }`}
                >
                  {pickup.decisionStatus === 'pending'
                    ? pickup.clean
                      ? 'Clean match'
                      : 'Flagged'
                    : pickup.decisionStatus.toUpperCase()}
                </span>
              </div>

              {/* Flag Banner (or Clean Verification Banner) */}
              {pickup.flagSummary ? (
                <div className="rounded-2xl bg-[#FFF3DC] border border-[#F0C875] p-3.5 flex items-start gap-2.5">
                  <AlertTriangle
                    className="w-5 h-5 text-[#8C5200] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#6E4000]">
                      Hub check flags raised
                    </p>
                    <p className="text-xs text-[#8C5200] mt-0.5 leading-snug">
                      {pickup.flagSummary}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#EAF9F1] border border-[#B8EBD0] p-3.5 flex items-center gap-2.5">
                  <CheckCircle2
                    className="w-5 h-5 text-[#0D6E48] shrink-0"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-semibold text-[#0D6E48]">
                    All {pickup.items.length} items matched doorstep weights and QR tags at Ruaka Hub.
                  </p>
                </div>
              )}

              {/* Decision Reason banner if already held/rejected */}
              {pickup.decisionReason && (
                <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3 text-xs">
                  <span className="font-bold text-[#0C291E]">Logged reason: </span>
                  <span className="text-[#446155]">{pickup.decisionReason}</span>
                </div>
              )}

              {/* Side-by-side Rider vs Hub weight comparison */}
              <section className="rounded-2xl bg-white border border-[#E5E0D5] overflow-hidden">
                <div className="px-3.5 py-2.5 bg-[#F4F1EA] border-b border-[#E5E0D5] grid grid-cols-12 text-[11px] font-bold text-[#446155] uppercase tracking-wide">
                  <span className="col-span-5">Item</span>
                  <span className="col-span-3 text-right">Rider</span>
                  <span className="col-span-2 text-right">Hub</span>
                  <span className="col-span-2 text-right">KES</span>
                </div>
                <div className="divide-y divide-[#ECE8DD]">
                  {pickup.items.map((item) => {
                    const variance = item.hubKg - item.riderKg;
                    const hasIssue = Boolean(item.flag) || Math.abs(variance) > 0.1;
                    return (
                      <div
                        key={item.id}
                        className={`p-3.5 space-y-1.5 ${
                          hasIssue ? 'bg-[#FFFDF6]' : 'bg-white'
                        }`}
                      >
                        <div className="grid grid-cols-12 items-center gap-1">
                          <div className="col-span-5 min-w-0">
                            <p className="text-xs font-bold text-[#0C291E] truncate">
                              {item.name}
                            </p>
                            <p className="text-[10px] font-mono text-[#5A7569]">
                              {item.qrTag}
                            </p>
                          </div>
                          <p className="col-span-3 text-right text-xs font-bold text-[#0C291E] tabular-nums">
                            {item.riderKg.toFixed(2)} kg
                          </p>
                          <p
                            className={`col-span-2 text-right text-xs font-bold tabular-nums ${
                              hasIssue ? 'text-[#B42318]' : 'text-[#0D6E48]'
                            }`}
                          >
                            {item.hubKg.toFixed(2)} kg
                          </p>
                          <p className="col-span-2 text-right text-xs font-bold text-[#0C291E] tabular-nums">
                            {item.amountKes.toLocaleString()}
                          </p>
                        </div>

                        {item.flag && (
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B42318]">
                            <FileWarning className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{item.flag}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Doorstep vs Hub Photos */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-[#446155]">
                    Verification photos
                  </h3>
                  <span className="text-[11px] text-[#5A7569]">Tap to inspect</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPhoto(expandedPhoto === 'doorstep' ? null : 'doorstep')
                    }
                    className={`rounded-2xl border p-2.5 text-left transition-colors ${
                      expandedPhoto === 'doorstep'
                        ? 'bg-[#0C291E] text-white border-[#0C291E]'
                        : 'bg-white text-[#0C291E] border-[#E5E0D5]'
                    }`}
                  >
                    <div className="h-20 rounded-xl bg-[#163A2B] text-[#A7EBC8] flex flex-col items-center justify-center gap-1 relative overflow-hidden">
                      <Camera className="w-5 h-5" aria-hidden="true" />
                      <span className="text-[10px] font-mono">
                        {pickup.clean ? 'Scale 2.81 kg' : 'Scale 11.40 kg'}
                      </span>
                      <span className="absolute bottom-1 right-1.5 text-[9px] font-mono bg-black/50 text-white px-1.5 py-0.5 rounded">
                        RIDER
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold mt-1.5 truncate">
                      {pickup.doorstepPhotoLabel}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPhoto(expandedPhoto === 'hub' ? null : 'hub')
                    }
                    className={`rounded-2xl border p-2.5 text-left transition-colors ${
                      expandedPhoto === 'hub'
                        ? 'bg-[#0C291E] text-white border-[#0C291E]'
                        : 'bg-white text-[#0C291E] border-[#E5E0D5]'
                    }`}
                  >
                    <div className="h-20 rounded-xl bg-[#273831] text-[#D5F9EA] flex flex-col items-center justify-center gap-1 relative overflow-hidden">
                      <Scale className="w-5 h-5" aria-hidden="true" />
                      <span className="text-[10px] font-mono">
                        {pickup.clean ? 'Hub 2.81 kg' : 'Hub 9.80 kg'}
                      </span>
                      <span className="absolute bottom-1 right-1.5 text-[9px] font-mono bg-black/50 text-white px-1.5 py-0.5 rounded">
                        HUB
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold mt-1.5 truncate">
                      {pickup.hubPhotoLabel}
                    </p>
                  </button>
                </div>

                {expandedPhoto && (
                  <div className="rounded-2xl bg-[#0C291E] text-white p-3 text-xs flex items-center justify-between gap-2">
                    <span>
                      {expandedPhoto === 'doorstep'
                        ? `Rider Kevin Otieno photo stamped ${pickup.doorstepPhotoLabel} · GPS Ruaka`
                        : `Hub Agent Achieng photo stamped ${pickup.hubPhotoLabel} · Bench Scale #2`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedPhoto(null)}
                      className="text-[#2EE59D] font-bold shrink-0"
                    >
                      Close
                    </button>
                  </div>
                )}
              </section>

              {/* Required Reason Box for Hold or Reject */}
              {pendingAction && (
                <section className="rounded-2xl bg-white border-2 border-[#0C291E] p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#0C291E]">
                      Required reason to{' '}
                      {pendingAction === 'held' ? 'Hold payout' : 'Reject pickup'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingAction(null);
                        setReasonError(null);
                      }}
                      className="text-xs font-semibold text-[#5A7569]"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {HOLD_REJECT_REASONS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setReasonText(preset);
                          setReasonError(null);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                          reasonText === preset
                            ? 'bg-[#0C291E] text-white border-[#0C291E]'
                            : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={2}
                    value={reasonText}
                    onChange={(e) => {
                      setReasonText(e.target.value);
                      if (e.target.value.trim()) setReasonError(null);
                    }}
                    placeholder="Add hub or finance decision note (required)..."
                    className="w-full rounded-xl border border-[#D4CEC2] bg-[#FAF8F2] px-3 py-2 text-xs text-[#0C291E] placeholder:text-[#7A8C83] focus:outline-none focus:border-[#0C291E]"
                  />

                  {reasonError && (
                    <p className="text-xs font-semibold text-[#B42318]">
                      {reasonError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => handlePickupDecision(pendingAction)}
                    className={`w-full min-h-[46px] rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 ${
                      pendingAction === 'held'
                        ? 'bg-[#F59E0B] text-[#0C291E]'
                        : 'bg-[#B42318] text-white'
                    }`}
                  >
                    <span>
                      Confirm {pendingAction === 'held' ? 'Hold' : 'Reject'} with reason
                    </span>
                  </button>
                </section>
              )}
            </>
          )}
        </div>

        {/* Bottom Decision Bar: Approve / Hold / Reject */}
        {!globalFallback && (
          <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5E0D5] p-3 grid grid-cols-3 gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handlePickupDecision('approved')}
              className="min-h-[48px] rounded-xl bg-[#2EE59D] text-[#0C291E] font-bold text-xs flex items-center justify-center gap-1 active:scale-[0.98]"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Approve</span>
            </button>
            <button
              type="button"
              onClick={() => handlePickupDecision('held')}
              className={`min-h-[48px] rounded-xl font-bold text-xs flex items-center justify-center gap-1 border active:scale-[0.98] ${
                pendingAction === 'held'
                  ? 'bg-[#F59E0B] text-[#0C291E] border-[#0C291E]'
                  : 'bg-[#FFF5D6] text-[#8C5200] border-[#F0C875]'
              }`}
            >
              <PauseCircle className="w-4 h-4" aria-hidden="true" />
              <span>Hold</span>
            </button>
            <button
              type="button"
              onClick={() => handlePickupDecision('rejected')}
              className={`min-h-[48px] rounded-xl font-bold text-xs flex items-center justify-center gap-1 border active:scale-[0.98] ${
                pendingAction === 'rejected'
                  ? 'bg-[#B42318] text-white border-[#B42318]'
                  : 'bg-[#FDECEC] text-[#B42318] border-[#F7C5C2]'
              }`}
            >
              <XCircle className="w-4 h-4" aria-hidden="true" />
              <span>Reject</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // ============================================================
  // SCREENS 1, 2 & 4: DASHBOARD / APPROVAL QUEUE / CONFIRM SHEET
  // ============================================================
  const activeNavTab: 'dashboard' | 'approval-queue' =
    currentScreen === 'dashboard' ? 'dashboard' : 'approval-queue';

  return (
    <div className="relative flex flex-col h-full bg-[#FAF8F2] overflow-hidden">
      {/* Dark Emerald Ops Header */}
      <header className="sticky top-0 z-20 bg-[#0C291E] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#A7EBC8] leading-none">
            Ops Manager · Fatuma Hassan
          </p>
          <h2 className="text-base font-bold leading-tight mt-1 truncate">
            {activeNavTab === 'dashboard' ? 'Nairobi Hub Pulse' : 'Approval Queue'}
          </h2>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] text-[#A7EBC8] uppercase tracking-wide">M-Pesa float</p>
          <p className="font-mono text-xs font-bold text-[#2EE59D] tabular-nums">
            {formatKes(mpesaFloatKes)}
          </p>
        </div>
      </header>

      {stateMode === 'offline' ? <OfflineBanner /> : null}

      <div className="flex-1 overflow-y-auto phone-scroll pb-6">
        {globalFallback ? (
          globalFallback
        ) : activeNavTab === 'dashboard' ? (
          /* ==================================================
             SCREEN 1: DASHBOARD
             ================================================== */
          <div className="p-4 space-y-4">
            {/* Hero Card: Payouts Ready for Approval */}
            <button
              type="button"
              onClick={() => setScreen('approval-queue')}
              className="w-full text-left rounded-2xl bg-[#0C291E] text-white p-4 space-y-3 active:scale-[0.99] transition-transform"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-[#A7EBC8]">
                    Payouts ready for approval
                  </p>
                  <p className="font-display text-3xl font-bold tabular-nums mt-0.5">
                    {formatKes(dashboardMetrics.readyKes)}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#2EE59D] text-[#0C291E] text-xs font-bold shrink-0">
                  {dashboardMetrics.readyCount} pickups
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs text-[#D5F9EA]">
                <span>Review &amp; approve by trip</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#2EE59D]">
                  Open queue <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>

            {/* Paid today & kg collected KPI grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-[#446155]">
                  <Coins className="w-4 h-4 text-[#0D6E48]" aria-hidden="true" />
                  <span>Paid today</span>
                </div>
                <p className="font-display text-xl font-bold text-[#0D6E48] tabular-nums mt-1">
                  {formatKes(dashboardMetrics.paidTodayKes)}
                </p>
                <p className="text-[11px] text-[#5A7569] mt-0.5">Settled via M-Pesa</p>
              </div>

              <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-[#446155]">
                  <Scale className="w-4 h-4 text-[#0C291E]" aria-hidden="true" />
                  <span>kg collected</span>
                </div>
                <p className="font-display text-xl font-bold text-[#0C291E] tabular-nums mt-1">
                  {dashboardMetrics.kgCollected.toFixed(1)} kg
                </p>
                <p className="text-[11px] text-[#5A7569] mt-0.5">3 active Nairobi trips</p>
              </div>
            </div>

            {/* Today's trips by region with progress */}
            <section className="rounded-2xl bg-white border border-[#E5E0D5] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0C291E]">
                  Today&apos;s trips by region
                </h3>
                <span className="text-[11px] font-medium text-[#5A7569]">Wed 4 Dec</span>
              </div>

              <div className="space-y-3">
                {REGION_TRIPS_TODAY.map((trip) => {
                  const pct = Math.round((trip.completedStops / trip.totalStops) * 100);
                  return (
                    <button
                      key={trip.id}
                      type="button"
                      onClick={() => {
                        setSelectedTripId(trip.id === 'TRIP-1205' ? 'TRIP-1204' : trip.id);
                        setScreen('approval-queue');
                      }}
                      className="w-full text-left space-y-1.5 pt-2.5 border-t border-[#ECE8DD] first:pt-0 first:border-t-0"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-[#0D6E48] shrink-0" />
                          <span className="font-bold text-[#0C291E]">{trip.region}</span>
                          <span className="text-[#5A7569] truncate">· {trip.riderName}</span>
                        </div>
                        <span className="font-mono font-bold text-[#0C291E] tabular-nums shrink-0">
                          {trip.completedStops}/{trip.totalStops}
                        </span>
                      </div>

                      <div className="h-2 rounded-full bg-[#ECE8DD] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            trip.tone === 'emerald'
                              ? 'bg-[#2EE59D]'
                              : trip.tone === 'amber'
                                ? 'bg-[#F59E0B]'
                                : 'bg-[#0C291E]'
                          }`}
                          style={{width: `${pct}%`}}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#446155]">
                        <span>{trip.stageLabel}</span>
                        <span className="font-mono tabular-nums">{trip.kgCollected} kg</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Pickups by status */}
            <section className="rounded-2xl bg-white border border-[#E5E0D5] p-4 space-y-3">
              <h3 className="text-sm font-bold text-[#0C291E]">Pickups by status</h3>
              <div className="grid grid-cols-2 gap-2">
                {dashboardMetrics.pickupStatusCounts.map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl bg-[#FAF8F2] border border-[#ECE8DD] p-2.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-[11px] font-semibold text-[#2D4A3E] leading-tight">
                      {row.label}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-xs font-bold tabular-nums shrink-0 ${row.color}`}
                    >
                      {row.count}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Issues needing attention */}
            <section className="rounded-2xl bg-white border border-[#E5E0D5] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-[#0C291E]">
                    Issues needing attention
                  </h3>
                </div>
                <span className="text-xs font-bold text-[#B45309]">
                  {dashboardMetrics.flaggedPickups.length} open
                </span>
              </div>

              {dashboardMetrics.flaggedPickups.length === 0 ? (
                <p className="text-xs text-[#0D6E48] font-medium">
                  No unresolved hub variances or payout exceptions.
                </p>
              ) : (
                <div className="space-y-2">
                  {dashboardMetrics.flaggedPickups.map(({trip, pickup}) => (
                    <button
                      key={pickup.id}
                      type="button"
                      onClick={() => {
                        setSelectedTripId(trip.id);
                        setSelectedPickupId(pickup.id);
                        setScreen('pickup-decision');
                      }}
                      className="w-full text-left rounded-xl bg-[#FFFDF6] border border-[#F0C875] p-3 flex items-center justify-between gap-2 active:scale-[0.99]"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0C291E] truncate">
                          {pickup.id} · {pickup.minterName} ({trip.region})
                        </p>
                        <p className="text-[11px] text-[#8C5200] truncate mt-0.5">
                          {pickup.flagSummary}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#8C5200] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* ==================================================
             SCREEN 2: APPROVAL QUEUE (GROUPED BY TRIP)
             ================================================== */
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#446155]">
                Grouped by hub-checked rider trip
              </p>
              <span className="text-xs font-bold text-[#0C291E]">
                {tripGroups.filter((t) => !t.tripPaid).length} ready
              </span>
            </div>

            {tripGroups.map((trip) => {
              const isSelected = trip.id === activeTrip.id;
              return (
                <article
                  key={trip.id}
                  className={`rounded-2xl bg-white border overflow-hidden transition-colors ${
                    trip.tripPaid
                      ? 'border-[#B8EBD0]'
                      : isSelected
                        ? 'border-[#0C291E]'
                        : 'border-[#E5E0D5]'
                  }`}
                >
                  {/* Trip Header */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#0D6E48]">
                          <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {trip.region} · {trip.date}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#0C291E] mt-0.5">
                          {trip.riderName}
                        </h3>
                        <p className="text-xs text-[#446155] font-mono">
                          {trip.tripCode}
                        </p>
                      </div>

                      {trip.tripPaid ? (
                        <span className="px-2.5 py-1 rounded-lg bg-[#EAF9F1] text-[#0D6E48] text-xs font-bold">
                          Paid · {trip.mpesaBatchRef}
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-[#FFF3DC] text-[#8C5200] text-xs font-bold">
                          Awaiting approval
                        </span>
                      )}
                    </div>

                    {/* Pickups breakdown: clean vs flagged */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-[#EAF9F1] px-3 py-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#0D6E48]">Clean</span>
                        <span className="font-mono text-sm font-bold text-[#0D6E48] tabular-nums">
                          {trip.cleanCount}
                        </span>
                      </div>
                      <div className="rounded-xl bg-[#FFF3DC] px-3 py-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#8C5200]">Flagged</span>
                        <span className="font-mono text-sm font-bold text-[#8C5200] tabular-nums">
                          {trip.flaggedCount}
                        </span>
                      </div>
                    </div>

                    {/* Total Minter payouts + Rider trip fee */}
                    <div className="rounded-xl bg-[#FAF8F2] border border-[#ECE8DD] p-3 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#446155]">
                          Minter payouts ({trip.cleanCount} clean)
                        </span>
                        <span className="font-display font-bold text-sm text-[#0C291E] tabular-nums">
                          {formatKes(trip.cleanMinterPayoutKes)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#446155]">
                          Rider trip fee ({trip.riderSurname})
                        </span>
                        <span className="font-display font-bold text-sm text-[#0C291E] tabular-nums">
                          {formatKes(trip.riderTripFeeKes)}
                        </span>
                      </div>
                    </div>

                    {/* Individual pickups inside trip (tap to open Screen 3 Pickup decision) */}
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#5A7569]">
                        Pickups to inspect ({trip.pickups.length} shown of {trip.totalPickups})
                      </p>
                      {trip.pickups.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedTripId(trip.id);
                            setSelectedPickupId(p.id);
                            setScreen('pickup-decision');
                          }}
                          className={`w-full text-left rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 active:scale-[0.99] ${
                            p.clean
                              ? 'bg-white border-[#ECE8DD]'
                              : 'bg-[#FFFDF6] border-[#F0C875]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-[#0C291E]">
                                {p.id} · {p.minterName}
                              </span>
                              {!p.clean && (
                                <span className="px-1.5 py-0.5 rounded bg-[#FFF3DC] text-[#8C5200] text-[10px] font-bold">
                                  Flagged
                                </span>
                              )}
                              {p.decisionStatus !== 'pending' && (
                                <span className="px-1.5 py-0.5 rounded bg-[#EAF9F1] text-[#0D6E48] text-[10px] font-bold uppercase">
                                  {p.decisionStatus}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#5A7569] truncate">
                              {p.flagSummary || `${p.items.length} items matched hub scale`}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="font-mono text-xs font-bold text-[#0C291E] tabular-nums">
                              {formatKes(p.amountKes)}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#5A7569]" />
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Approve trip CTA */}
                    {!trip.tripPaid ? (
                      <button
                        type="button"
                        onClick={() => openConfirmSheetForTrip(trip.id)}
                        className="w-full min-h-[50px] rounded-xl bg-[#2EE59D] text-[#0C291E] font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98]"
                      >
                        <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                        <span>Approve trip</span>
                      </button>
                    ) : (
                      <div className="rounded-xl bg-[#EAF9F1] px-3 py-2.5 text-xs font-semibold text-[#0D6E48] flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>
                          Paid {formatKes(trip.cleanMinterPayoutKes + trip.riderTripFeeKes)} via M-Pesa
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Tab Bar (64px) */}
      <nav
        aria-label="Admin navigation"
        className="sticky bottom-0 z-20 h-16 bg-white/95 backdrop-blur-md border-t border-[#E5E0D5] grid grid-cols-2 shrink-0"
      >
        <button
          type="button"
          onClick={() => setScreen('dashboard')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] ${
            activeNavTab === 'dashboard'
              ? 'text-[#0C291E] font-bold'
              : 'text-[#5A7569] font-medium'
          }`}
        >
          <BarChart3 className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px]">Dashboard</span>
        </button>
        <button
          type="button"
          onClick={() => setScreen('approval-queue')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] ${
            activeNavTab === 'approval-queue'
              ? 'text-[#0C291E] font-bold'
              : 'text-[#5A7569] font-medium'
          }`}
        >
          <Coins className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px]">Approval queue</span>
        </button>
      </nav>

      {/* ============================================================
         SCREEN 4: CONFIRMATION SHEET BEFORE MONEY MOVES
         Scoped strictly inside the 390x844 mobile viewport container
         ============================================================ */}
      {isSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mpesa-confirm-heading"
          className="absolute inset-0 z-40 bg-[#0C291E]/60 backdrop-blur-[1px] flex flex-col justify-end"
        >
          <div className="bg-white rounded-t-3xl border-t border-[#E5E0D5] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="w-10 h-1 rounded-full bg-[#D4CEC2] mx-auto" />
            </div>

            {sheetCompletedRef ? (
              <div className="space-y-4 text-center py-2">
                <div className="w-14 h-14 rounded-2xl bg-[#EAF9F1] text-[#0D6E48] flex items-center justify-center mx-auto">
                  <Check className="w-7 h-7" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0C291E]">
                    M-Pesa payouts sent
                  </h3>
                  <p className="text-xs text-[#446155] mt-1">
                    {formatKes(confirmTrip.cleanMinterPayoutKes)} sent to{' '}
                    {confirmTrip.cleanCount} Minters and{' '}
                    {formatKes(confirmTrip.riderTripFeeKes)} to {confirmTrip.riderSurname}.
                  </p>
                  <p className="text-xs font-mono font-bold text-[#0D6E48] mt-2">
                    Batch ref: {sheetCompletedRef} · New float: {formatKes(mpesaFloatKes)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSheetCompletedRef(null);
                    setScreen('dashboard');
                  }}
                  className="w-full min-h-[50px] rounded-2xl bg-[#0C291E] text-white font-bold text-sm"
                >
                  Done · Back to Dashboard
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#0D6E48]">
                      M-Pesa disbursement check
                    </p>
                    <h3
                      id="mpesa-confirm-heading"
                      className="font-display text-lg font-bold text-[#0C291E] leading-snug mt-1"
                    >
                      Send {formatKes(confirmTrip.cleanMinterPayoutKes)} to{' '}
                      {confirmTrip.cleanCount} Minters and{' '}
                      {formatKes(confirmTrip.riderTripFeeKes)} to{' '}
                      {confirmTrip.riderSurname}?
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreen('approval-queue')}
                    aria-label="Close confirmation sheet"
                    className="min-w-[36px] min-h-[36px] rounded-full bg-[#FAF8F2] text-[#446155] flex items-center justify-center shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Breakdown card */}
                <div className="rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5] p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#446155]">
                      {confirmTrip.cleanCount} clean Minter M-Pesa payouts
                    </span>
                    <span className="font-bold text-[#0C291E] tabular-nums">
                      {formatKes(confirmTrip.cleanMinterPayoutKes)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#446155]">
                      Rider trip fee ({confirmTrip.riderName})
                    </span>
                    <span className="font-bold text-[#0C291E] tabular-nums">
                      {formatKes(confirmTrip.riderTripFeeKes)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E5E0D5] text-sm">
                    <span className="font-bold text-[#0C291E]">Total transfer</span>
                    <span className="font-display font-bold text-[#0C291E] tabular-nums">
                      {formatKes(
                        confirmTrip.cleanMinterPayoutKes + confirmTrip.riderTripFeeKes
                      )}
                    </span>
                  </div>
                </div>

                {/* M-Pesa float balance card */}
                <div className="rounded-2xl bg-[#0C291E] text-white p-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Wallet className="w-5 h-5 text-[#2EE59D] shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] text-[#A7EBC8]">M-Pesa float balance</p>
                      <p className="font-display text-base font-bold tabular-nums">
                        {formatKes(mpesaFloatKes)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-[#A7EBC8]">After payout</p>
                    <p className="font-mono text-xs font-bold text-[#2EE59D] tabular-nums">
                      {formatKes(
                        Math.max(
                          0,
                          mpesaFloatKes -
                            (confirmTrip.cleanMinterPayoutKes + confirmTrip.riderTripFeeKes)
                        )
                      )}
                    </p>
                  </div>
                </div>

                {confirmTrip.flaggedCount > 0 && (
                  <p className="text-[11px] text-[#8C5200] bg-[#FFF5D6] rounded-xl px-3 py-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {confirmTrip.flaggedCount} flagged pickup stays held until individually resolved.
                    </span>
                  </p>
                )}

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleConfirmTripPayout}
                    className="w-full min-h-[52px] rounded-2xl bg-[#2EE59D] text-[#0C291E] font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    <span>Confirm &amp; send via M-Pesa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('approval-queue')}
                    className="w-full min-h-[44px] rounded-xl text-xs font-semibold text-[#446155]"
                  >
                    Cancel and go back
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
