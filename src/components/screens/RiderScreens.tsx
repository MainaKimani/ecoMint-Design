import React, {useMemo, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Package,
  Phone,
  RefreshCw,
  Scale,
  User,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';
import {ItemStatus, PickupItem, PickupRecord, ScreenStateMode} from '../../types/ecomint';
import {formatKes, formatWeight} from '../../utils/formatters';
import {EmptyView, ErrorView, LoadingSkeletonView} from '../StateViews';
import {RiderDoorstepFlow, RiderDoorstepStepId} from './RiderDoorstepFlow';
import {RiderHubOpsFlow, RiderHubOpsStepId} from './RiderHubOpsFlow';

export type RiderScreenId =
  | 'home'
  | 'trip-list'
  | 'trip-map'
  | 'next-stop'
  | 'wallet'
  | 'doorstep-verify'
  | 'doorstep-weigh'
  | 'doorstep-tag'
  | 'doorstep-summary'
  | 'doorstep-code'
  | 'doorstep-missed'
  | 'doorstep-load'
  | 'hub-arrival'
  | 'trip-summary'
  | 'time-off'
  | 'incident'
  | 'profile';

interface RiderScreensProps {
  pickups: PickupRecord[];
  stateMode: ScreenStateMode;
  activeScreenOverride?: RiderScreenId;
  showOfflineBannerOverride?: boolean;
  onScreenChange?: (screen: RiderScreenId) => void;
  onRetry: () => void;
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
  onSyncOffline: () => void;
}

interface RuakaRouteStop {
  order: number;
  pickupId: string;
  firstName: string;
  fullName: string;
  phone: string;
  address: string;
  landmark: string;
  itemCount: number;
  estimatedGrams: number;
  status: ItemStatus;
  pinX: number;
  pinY: number;
  linkedPickup?: PickupRecord;
}

const SUPPLEMENTARY_RUAKA_STOPS: Omit<RuakaRouteStop, 'linkedPickup'>[] = [
  {
    order: 1,
    pickupId: 'RK-101',
    firstName: 'Grace',
    fullName: 'Grace Wambui',
    phone: '+254 711 204 812',
    address: 'Ruaka · Joyland Rd, House 4',
    landmark: 'Cream wall next to M-Pesa kiosk',
    itemCount: 3,
    estimatedGrams: 3200,
    status: 'Collected',
    pinX: 52,
    pinY: 196,
  },
  {
    order: 2,
    pickupId: 'RK-102',
    firstName: 'Brian',
    fullName: 'Brian Ochieng',
    phone: '+254 722 891 403',
    address: 'Ruaka · Banana Hill Rd',
    landmark: 'Green metal gate opposite TotalEnergies',
    itemCount: 2,
    estimatedGrams: 1900,
    status: 'Collected',
    pinX: 88,
    pinY: 158,
  },
  {
    order: 3,
    pickupId: 'RK-103',
    firstName: 'Faith',
    fullName: 'Faith Muthoni',
    phone: '+254 704 331 992',
    address: 'Ruaka · Slaughterhouse Ln',
    landmark: 'White flats behind Cleanshelf',
    itemCount: 4,
    estimatedGrams: 7400,
    status: 'Collected',
    pinX: 118,
    pinY: 122,
  },
  {
    order: 4,
    pickupId: 'RK-104',
    firstName: 'Peter',
    fullName: 'Peter Ndegwa',
    phone: '+254 733 512 608',
    address: 'Ruaka · Runda View Close',
    landmark: 'Black sliding gate by the palm tree',
    itemCount: 2,
    estimatedGrams: 2600,
    status: 'Collected',
    pinX: 158,
    pinY: 94,
  },
  {
    order: 5,
    pickupId: 'RK-105',
    firstName: 'Amina',
    fullName: 'Amina Hassan',
    phone: '+254 791 440 218',
    address: 'Ruaka · Limuru Rd Service Ln',
    landmark: 'Above Mama Mboga hardware shop',
    itemCount: 3,
    estimatedGrams: 4800,
    status: 'Collected',
    pinX: 204,
    pinY: 76,
  },
  {
    order: 8,
    pickupId: 'RK-108',
    firstName: 'Samuel',
    fullName: 'Samuel Kiprop',
    phone: '+254 726 704 115',
    address: 'Ruaka · Cycad Courts',
    landmark: 'Stone pillars next to Equity ATM',
    itemCount: 3,
    estimatedGrams: 5400,
    status: 'Scheduled',
    pinX: 294,
    pinY: 146,
  },
  {
    order: 9,
    pickupId: 'RK-109',
    firstName: 'Beatrice',
    fullName: 'Beatrice Akinyi',
    phone: '+254 714 662 390',
    address: 'Ruaka · Karuri Stage Rd',
    landmark: 'Yellow mabati gate near Shell',
    itemCount: 4,
    estimatedGrams: 8200,
    status: 'Scheduled',
    pinX: 274,
    pinY: 192,
  },
  {
    order: 10,
    pickupId: 'RK-110',
    firstName: 'David',
    fullName: 'David Karanja',
    phone: '+254 720 119 452',
    address: 'Ruaka · Rosslyn Heights Ln',
    landmark: 'Grey apartments, Block C door 2',
    itemCount: 2,
    estimatedGrams: 3100,
    status: 'Scheduled',
    pinX: 232,
    pinY: 224,
  },
  {
    order: 11,
    pickupId: 'RK-111',
    firstName: 'Mercy',
    fullName: 'Mercy Chebet',
    phone: '+254 708 921 304',
    address: 'Ruaka · Two Rivers Backgate',
    landmark: 'Red brick gate opposite cyber cafe',
    itemCount: 3,
    estimatedGrams: 6100,
    status: 'Scheduled',
    pinX: 186,
    pinY: 238,
  },
  {
    order: 12,
    pickupId: 'RK-112',
    firstName: 'Joseph',
    fullName: 'Joseph Maina',
    phone: '+254 725 384 910',
    address: 'Ruaka · Mucatha Junction',
    landmark: 'Blue corner shop with Safaricom sign',
    itemCount: 2,
    estimatedGrams: 4200,
    status: 'Scheduled',
    pinX: 138,
    pinY: 230,
  },
  {
    order: 13,
    pickupId: 'RK-113',
    firstName: 'Esther',
    fullName: 'Esther Nyambura',
    phone: '+254 717 503 281',
    address: 'Ruaka · Ndenderu Link Rd',
    landmark: 'Tall brown gate after speed bump',
    itemCount: 3,
    estimatedGrams: 7900,
    status: 'Scheduled',
    pinX: 98,
    pinY: 214,
  },
  {
    order: 14,
    pickupId: 'RK-114',
    firstName: 'Daniel',
    fullName: 'Daniel Omondi',
    phone: '+254 729 841 605',
    address: 'Ruaka · Hub Approach Ln',
    landmark: 'Opposite EcoMint Hub gate, plot 12',
    itemCount: 3,
    estimatedGrams: 4930,
    status: 'Scheduled',
    pinX: 206,
    pinY: 162,
  },
];

const UPCOMING_COLLECTION_DAYS = [
  {date: 'Sat 7 Dec', area: 'Ruaka', window: '9 am–5 pm', bookedCount: 11},
  {date: 'Wed 11 Dec', area: 'Ruaka', window: '9 am–5 pm', bookedCount: 8},
];

const WEEKLY_TRIPS = [
  {id: 'TRIP-1204', label: 'Wed 4 Dec · Ruaka', stops: 5, amountKes: 1750, status: 'In progress'},
  {id: 'TRIP-1203', label: 'Tue 3 Dec · Westlands', stops: 9, amountKes: 2150, status: 'Paid to M-Pesa'},
  {id: 'TRIP-1130', label: 'Sat 30 Nov · Ruaka', stops: 6, amountKes: 950, status: 'Paid to M-Pesa'},
];

function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

function StatusChip({status}: {status: ItemStatus}) {
  const styleMap: Record<ItemStatus, string> = {
    Booked: 'bg-[#F2EFE6] text-[#0C291E] border-[#0C291E]/30',
    Scheduled: 'bg-[#FFF5D6] text-[#5C3A00] border-[#D99B00]',
    'Rider on the way': 'bg-[#2EE59D] text-[#0C291E] border-[#0C291E]',
    Arrived: 'bg-[#F5B700] text-[#0C291E] border-[#0C291E]',
    Collected: 'bg-[#E1F7ED] text-[#0A5739] border-[#0D7A52]',
    'In transit': 'bg-[#E6F1FA] text-[#0B4B75] border-[#0B4B75]',
    'Received at hub': 'bg-[#E1F7ED] text-[#0A5739] border-[#0D7A52]',
    Checked: 'bg-[#E1F7ED] text-[#0A5739] border-[#0D7A52]',
    Completed: 'bg-[#E1F7ED] text-[#0A5739] border-[#0D7A52]',
    Missed: 'bg-[#FDECEC] text-[#9E1C1C] border-[#B42318]',
    Cancelled: 'bg-[#FDECEC] text-[#9E1C1C] border-[#B42318]',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-extrabold whitespace-nowrap ${
        styleMap[status] || styleMap.Scheduled
      }`}
    >
      {status}
    </span>
  );
}

export function RiderScreens({
  pickups,
  stateMode,
  activeScreenOverride,
  showOfflineBannerOverride = false,
  onScreenChange,
  onRetry,
  onUpdateRiderStep,
  onSyncOffline,
}: RiderScreensProps) {
  const [internalScreen, setInternalScreen] = useState<RiderScreenId>('home');
  const [selectedStopId, setSelectedStopId] = useState<string>('EM-1042');
  const [mapFocusStopId, setMapFocusStopId] = useState<string>('EM-1042');
  const [navigatingStopId, setNavigatingStopId] = useState<string | null>(null);
  const [localStopStatuses, setLocalStopStatuses] = useState<Record<string, ItemStatus>>({});
  const [localPendingSync, setLocalPendingSync] = useState<number>(2);
  const [callBanner, setCallBanner] = useState<string | null>(null);

  const activeScreen = activeScreenOverride ?? internalScreen;

  const navigateScreen = (next: RiderScreenId) => {
    setInternalScreen(next);
    onScreenChange?.(next);
  };

  const startInAppNavigation = (stop: RuakaRouteStop) => {
    setSelectedStopId(stop.pickupId);
    setMapFocusStopId(stop.pickupId);
    setNavigatingStopId(stop.pickupId);
    navigateScreen('trip-map');
  };

  // Build 14 ordered Ruaka stops syncing EM-1042 and EM-1045 with shared App state
  const ruakaStops: RuakaRouteStop[] = useMemo(() => {
    const pickup1042 = pickups.find((p) => p.id === 'EM-1042');
    const pickup1045 = pickups.find((p) => p.id === 'EM-1045');

    const stop6: RuakaRouteStop = {
      order: 6,
      pickupId: 'EM-1042',
      firstName: getFirstName(pickup1042?.minterName || 'Wanjiru Kamau'),
      fullName: pickup1042?.minterName || 'Wanjiru Kamau',
      phone: pickup1042?.minterPhone || '+254 712 345 678',
      address: 'Ruaka · Off Limuru Rd, near Naivas',
      landmark: pickup1042?.landmark || 'Blue gate opposite Naivas',
      itemCount:
        pickup1042?.items.reduce((sum, it) => sum + it.quantity, 0) || 5,
      estimatedGrams:
        pickup1042?.items.reduce((sum, it) => sum + it.estimatedGrams, 0) || 8770,
      status: pickup1042?.itemStatus || 'Scheduled',
      pinX: 254,
      pinY: 88,
      linkedPickup: pickup1042,
    };

    const stop7: RuakaRouteStop = {
      order: 7,
      pickupId: 'EM-1045',
      firstName: getFirstName(pickup1045?.minterName || 'Mwangi Njoroge'),
      fullName: pickup1045?.minterName || 'Mwangi Njoroge',
      phone: pickup1045?.minterPhone || '+254 734 551 209',
      address: 'Ruaka · Quickmart Loop, Gate B',
      landmark: pickup1045?.landmark || 'Red roof apartments, Gate B near Quickmart',
      itemCount:
        pickup1045?.items.reduce((sum, it) => sum + it.quantity, 0) || 6,
      estimatedGrams:
        pickup1045?.items.reduce((sum, it) => sum + it.estimatedGrams, 0) || 4470,
      status: pickup1045?.itemStatus || 'Scheduled',
      pinX: 288,
      pinY: 112,
      linkedPickup: pickup1045,
    };

    const mappedSupp: RuakaRouteStop[] = SUPPLEMENTARY_RUAKA_STOPS.map((s) => ({
      ...s,
      status: localStopStatuses[s.pickupId] ?? s.status,
    }));

    return [...mappedSupp, stop6, stop7].sort((a, b) => a.order - b.order);
  }, [pickups, localStopStatuses]);

  const collectedCount = useMemo(
    () =>
      ruakaStops.filter(
        (s) =>
          s.status === 'Collected' ||
          s.status === 'In transit' ||
          s.status === 'Received at hub' ||
          s.status === 'Checked' ||
          s.status === 'Completed'
      ).length,
    [ruakaStops]
  );

  const totalItemsCount = useMemo(
    () => ruakaStops.reduce((sum, s) => sum + s.itemCount, 0),
    [ruakaStops]
  );

  const totalWeightGrams = useMemo(
    () => ruakaStops.reduce((sum, s) => sum + s.estimatedGrams, 0),
    [ruakaStops]
  );

  const pickupsPendingCount = useMemo(
    () => pickups.filter((p) => p.offlinePendingSync).length,
    [pickups]
  );

  const pendingSyncCount = pickupsPendingCount + localPendingSync;
  const showOfflineBanner =
    stateMode === 'offline' || showOfflineBannerOverride || activeScreen === 'trip-list' || activeScreen === 'trip-map';

  const selectedStop =
    ruakaStops.find((s) => s.pickupId === selectedStopId) ||
    ruakaStops.find(
      (s) =>
        s.status !== 'Collected' &&
        s.status !== 'In transit' &&
        s.status !== 'Received at hub' &&
        s.status !== 'Completed'
    ) ||
    ruakaStops[5];

  const mapFocusedStop =
    ruakaStops.find((s) => s.pickupId === mapFocusStopId) || selectedStop;

  const upcomingStops = useMemo(
    () =>
      ruakaStops.filter(
        (s) =>
          s.status !== 'Collected' &&
          s.status !== 'In transit' &&
          s.status !== 'Received at hub' &&
          s.status !== 'Completed'
      ),
    [ruakaStops]
  );

  const collectedStops = useMemo(
    () =>
      ruakaStops.filter(
        (s) =>
          s.status === 'Collected' ||
          s.status === 'In transit' ||
          s.status === 'Received at hub' ||
          s.status === 'Completed'
      ),
    [ruakaStops]
  );

  const updateStopStatus = (stop: RuakaRouteStop, nextStatus: ItemStatus) => {
    const offlineActive = stateMode === 'offline' || showOfflineBannerOverride;
    if (stop.linkedPickup) {
      onUpdateRiderStep(stop.pickupId, nextStatus, {
        offlineQueued: offlineActive,
      });
    } else {
      setLocalStopStatuses((prev) => ({
        ...prev,
        [stop.pickupId]: nextStatus,
      }));
      if (offlineActive) {
        setLocalPendingSync((c) => c + 1);
      }
    }
  };

  const handleSyncButton = () => {
    setLocalPendingSync(0);
    onSyncOffline();
  };

  const renderTripOfflineBanner = () => (
    <div
      role="status"
      className="mx-3 mt-3 rounded-2xl bg-[#FFF3C4] border-2 border-[#0C291E] px-3.5 py-2.5 flex items-center justify-between gap-2.5"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-[#0C291E] text-[#F5B700] flex items-center justify-center shrink-0">
          <WifiOff className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-[#0C291E] leading-tight">
            Offline — your work is saved and will sync
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleSyncButton}
        className="min-h-[40px] px-2.5 rounded-xl bg-[#0C291E] text-white text-xs font-extrabold shrink-0 whitespace-nowrap flex items-center gap-1.5 tabular-nums active:scale-[0.97]"
      >
        <RefreshCw className="w-3.5 h-3.5 text-[#2EE59D]" aria-hidden="true" />
        <span>{pendingSyncCount} pending</span>
      </button>
    </div>
  );

  // 7-Screen Doorstep Flow (Item Verify, Weigh, Tag QR, Stop Summary, Pickup Code, Mark Missed, Load View)
  const DOORSTEP_SCREEN_MAP: Partial<Record<RiderScreenId, RiderDoorstepStepId>> = {
    'doorstep-verify': 'verify',
    'doorstep-weigh': 'weigh',
    'doorstep-tag': 'tag',
    'doorstep-summary': 'summary',
    'doorstep-code': 'pickup-code',
    'doorstep-missed': 'missed',
    'doorstep-load': 'load',
  };

  const activeDoorstepStep = DOORSTEP_SCREEN_MAP[activeScreen];
  if (activeDoorstepStep) {
    const stepToScreenId: Record<RiderDoorstepStepId, RiderScreenId> = {
      verify: 'doorstep-verify',
      weigh: 'doorstep-weigh',
      tag: 'doorstep-tag',
      summary: 'doorstep-summary',
      'pickup-code': 'doorstep-code',
      missed: 'doorstep-missed',
      load: 'doorstep-load',
    };

    return (
      <RiderDoorstepFlow
        step={activeDoorstepStep}
        stopPickup={selectedStop.linkedPickup}
        minterFirstName={selectedStop.firstName}
        stopOrder={selectedStop.order}
        onChangeStep={(next) => navigateScreen(stepToScreenId[next])}
        onBackToStop={() => navigateScreen('next-stop')}
        onBackToTrip={() => navigateScreen('trip-list')}
        onArrivingAtHub={() => navigateScreen('hub-arrival')}
        onUpdateRiderStep={onUpdateRiderStep}
      />
    );
  }

  // 6-Screen Hub Arrival, Trip Summary, Earnings, Time Off, Incident, and Profile Flow
  const HUB_OPS_SCREEN_MAP: Partial<Record<RiderScreenId, RiderHubOpsStepId>> = {
    'hub-arrival': 'hub-arrival',
    'trip-summary': 'trip-summary',
    wallet: 'earnings',
    'time-off': 'time-off',
    incident: 'incident',
    profile: 'profile',
  };

  const activeHubOpsStep = HUB_OPS_SCREEN_MAP[activeScreen];
  if (activeHubOpsStep && stateMode === 'live') {
    const hubOpsToScreenId: Record<RiderHubOpsStepId, RiderScreenId> = {
      'hub-arrival': 'hub-arrival',
      'trip-summary': 'trip-summary',
      earnings: 'wallet',
      'time-off': 'time-off',
      incident: 'incident',
      profile: 'profile',
    };
    const showBottomNav = activeScreen === 'wallet' || activeScreen === 'profile';

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="flex-1 min-h-0">
          <RiderHubOpsFlow
            step={activeHubOpsStep}
            onChangeStep={(next) => navigateScreen(hubOpsToScreenId[next])}
            onBackHome={() => navigateScreen('home')}
          />
        </div>
        {showBottomNav ? (
          <nav
            aria-label="Rider navigation"
            className="sticky bottom-0 z-20 h-[68px] bg-white border-t-2 border-[#0C291E] grid grid-cols-4 shrink-0"
          >
            <button
              type="button"
              onClick={() => navigateScreen('home')}
              className="flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[#446155] font-bold"
            >
              <Bike className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px]">Trip</span>
            </button>
            <button
              type="button"
              onClick={() => navigateScreen('doorstep-load')}
              className="flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[#446155] font-bold"
            >
              <Package className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px]">Load</span>
            </button>
            <button
              type="button"
              onClick={() => navigateScreen('wallet')}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[56px] ${
                activeScreen === 'wallet'
                  ? 'bg-[#E6F7EF] text-[#0C291E] font-extrabold'
                  : 'text-[#446155] font-bold'
              }`}
            >
              <Wallet className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px]">My Wallet</span>
            </button>
            <button
              type="button"
              onClick={() => navigateScreen('profile')}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[56px] ${
                activeScreen === 'profile'
                  ? 'bg-[#E6F7EF] text-[#0C291E] font-extrabold'
                  : 'text-[#446155] font-bold'
              }`}
            >
              <User className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px]">Profile</span>
            </button>
          </nav>
        ) : null}
      </div>
    );
  }

  // Screen 3: Next Stop (Gloved outdoor sunlight screen)
  if (activeScreen === 'next-stop') {
    const canArrive = selectedStop.status === 'Rider on the way';
    const isArrived = selectedStop.status === 'Arrived';
    const isCollected =
      selectedStop.status === 'Collected' ||
      selectedStop.status === 'In transit' ||
      selectedStop.status === 'Received at hub' ||
      selectedStop.status === 'Completed';
    const nextAfterThis =
      upcomingStops.find((s) => s.pickupId !== selectedStop.pickupId) || null;

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateScreen('trip-list')}
            aria-label="Back to trip"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              Stop {selectedStop.order} of {ruakaStops.length} · Ruaka
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              {selectedStop.firstName}
            </h2>
          </div>
          <div className="pr-2 shrink-0">
            <StatusChip status={selectedStop.status} />
          </div>
        </div>

        {(stateMode === 'offline' || showOfflineBannerOverride) ? renderTripOfflineBanner() : null}

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-32">
          {/* High-Contrast Minter & Landmark Card */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D6E48]">
                  Minter
                </p>
                <h3 className="font-display text-3xl font-extrabold text-[#0C291E] leading-tight mt-0.5">
                  {selectedStop.firstName}
                </h3>
                <p className="text-sm font-bold text-[#2D4A3E] mt-1">
                  {selectedStop.address}
                </p>
              </div>
              <div className="rounded-xl bg-[#0C291E] text-white px-3 py-2 text-center shrink-0">
                <p className="font-display text-lg font-extrabold leading-none tabular-nums">
                  {selectedStop.itemCount}
                </p>
                <p className="text-[11px] font-bold text-[#A7EBC8] mt-0.5">items</p>
              </div>
            </div>

            <div className="rounded-xl bg-[#FFF8DC] border-2 border-[#0C291E] p-3 flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-[#0C291E] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#5C3A00]">
                  Landmark
                </p>
                <p className="text-base font-extrabold text-[#0C291E] leading-snug mt-0.5">
                  {selectedStop.landmark}
                </p>
              </div>
            </div>

            {/* Extra-large gloved Navigate (in-app Map) & Call buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => startInAppNavigation(selectedStop)}
                className="min-h-[60px] rounded-2xl bg-[#0C291E] text-white font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Navigation className="w-5 h-5 text-[#2EE59D]" aria-hidden="true" />
                <span>Navigate</span>
              </button>
              <a
                href={`tel:${selectedStop.phone.replace(/\s+/g, '')}`}
                onClick={() => setCallBanner(`Calling ${selectedStop.firstName} · ${selectedStop.phone}`)}
                className="min-h-[60px] rounded-2xl bg-white border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Phone className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
                <span>Call</span>
              </a>
            </div>

            {callBanner ? (
              <div className="rounded-xl bg-[#E1F7ED] border border-[#0D7A52] px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#0A5739] truncate">{callBanner}</span>
                <button
                  type="button"
                  onClick={() => setCallBanner(null)}
                  aria-label="Dismiss call notice"
                  className="text-xs font-extrabold text-[#0C291E] px-2 py-1"
                >
                  OK
                </button>
              </div>
            ) : null}
          </div>

          {/* Minimal Items Preview */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E]/25 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-[#0C291E] flex items-center gap-2">
                <Package className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                {selectedStop.itemCount} items · ~{formatWeight(selectedStop.estimatedGrams)}
              </span>
              <span className="font-mono text-xs font-bold text-[#446155]">
                {selectedStop.pickupId}
              </span>
            </div>
            {selectedStop.linkedPickup ? (
              <div className="mt-2.5 pt-2 border-t border-[#ECE8DD] space-y-1.5">
                {selectedStop.linkedPickup.items.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center justify-between text-xs font-bold text-[#0C291E]"
                  >
                    <span className="truncate">{it.name}</span>
                    <span className="font-mono text-[#446155] tabular-nums shrink-0 ml-2">
                      {formatWeight(it.doorstepGrams ?? it.estimatedGrams)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {/* Sticky One-Handed Gloved Thumb Action Zone */}
        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 space-y-2.5 shrink-0">
          {selectedStop.status === 'Booked' || selectedStop.status === 'Scheduled' ? (
            <button
              type="button"
              onClick={() => updateStopStatus(selectedStop, 'Rider on the way')}
              className="w-full min-h-[64px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-lg flex items-center justify-center gap-2.5 active:scale-[0.98]"
            >
              <Bike className="w-6 h-6" aria-hidden="true" />
              <span>On my way</span>
            </button>
          ) : null}

          {canArrive ? (
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => navigateScreen('doorstep-missed')}
                className="col-span-1 min-h-[64px] rounded-2xl bg-[#FDECEC] border-2 border-[#B42318] text-[#9E1C1C] font-extrabold text-sm flex items-center justify-center gap-1 active:scale-[0.98]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
                <span>Missed</span>
              </button>
              <button
                type="button"
                onClick={() => updateStopStatus(selectedStop, 'Arrived')}
                className="col-span-2 min-h-[64px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-lg flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <MapPin className="w-6 h-6" aria-hidden="true" />
                <span>I&apos;ve arrived</span>
              </button>
            </div>
          ) : null}

          {isArrived ? (
            <button
              type="button"
              onClick={() => navigateScreen('doorstep-verify')}
              className="w-full min-h-[64px] rounded-2xl bg-[#F5B700] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-lg flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Scale className="w-6 h-6" aria-hidden="true" />
              <span>Verify &amp; weigh items</span>
            </button>
          ) : null}

          {isCollected ? (
            <button
              type="button"
              onClick={() => {
                if (nextAfterThis) {
                  setSelectedStopId(nextAfterThis.pickupId);
                } else {
                  navigateScreen('trip-list');
                }
              }}
              className="w-full min-h-[60px] rounded-2xl bg-[#0C291E] text-white font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <CheckCircle2 className="w-5 h-5 text-[#2EE59D]" aria-hidden="true" />
              <span>
                {nextAfterThis ? `Next: ${nextAfterThis.firstName} →` : 'Back to trip'}
              </span>
            </button>
          ) : null}

          {selectedStop.status === 'Missed' ? (
            <button
              type="button"
              onClick={() => updateStopStatus(selectedStop, 'Scheduled')}
              className="w-full min-h-[60px] rounded-2xl bg-white border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2"
            >
              <span>Reset to Scheduled</span>
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  // Screen 2: Trip View (List / Map tabs + Progress + Offline banner)
  if (activeScreen === 'trip-list' || activeScreen === 'trip-map') {
    const isMapTab = activeScreen === 'trip-map';
    const progressPct = Math.round((collectedCount / ruakaStops.length) * 100);

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        {/* High-Contrast Sunlight Header with 5 of 14 collected progress */}
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 pt-2 pb-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateScreen('home')}
              aria-label="Back to Rider home"
              className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
                Wed 4 Dec · Ruaka
              </p>
              <div className="flex items-baseline justify-between gap-2 mt-0.5 pr-2">
                <h2 className="font-display text-lg font-extrabold leading-tight tabular-nums">
                  {collectedCount} of {ruakaStops.length} collected
                </h2>
                <span className="font-mono text-xs font-extrabold text-[#2EE59D] tabular-nums">
                  {progressPct}%
                </span>
              </div>
              <div className="mt-2 mr-2 h-2.5 rounded-full bg-[#184735] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2EE59D] transition-all duration-300"
                  style={{width: `${progressPct}%`}}
                />
              </div>
            </div>
          </div>

          {/* Extra-large List | Map Toggle */}
          <div className="grid grid-cols-2 gap-2 px-2 mt-3">
            <button
              type="button"
              onClick={() => navigateScreen('trip-list')}
              className={`min-h-[50px] rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 border-2 transition-colors ${
                !isMapTab
                  ? 'bg-[#2EE59D] text-[#0C291E] border-[#2EE59D]'
                  : 'bg-[#163D2E] text-white border-[#275C47]'
              }`}
            >
              <List className="w-5 h-5" aria-hidden="true" />
              <span>List ({ruakaStops.length})</span>
            </button>
            <button
              type="button"
              onClick={() => navigateScreen('trip-map')}
              className={`min-h-[50px] rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 border-2 transition-colors ${
                isMapTab
                  ? 'bg-[#2EE59D] text-[#0C291E] border-[#2EE59D]'
                  : 'bg-[#163D2E] text-white border-[#275C47]'
              }`}
            >
              <MapIcon className="w-5 h-5" aria-hidden="true" />
              <span>Map (14 pins)</span>
            </button>
          </div>
        </div>

        {/* Offline Banner visible on the Trip View */}
        {showOfflineBanner ? renderTripOfflineBanner() : null}

        <div className="flex-1 overflow-y-auto phone-scroll pb-6">
          {stateMode === 'loading' ? (
            <LoadingSkeletonView />
          ) : stateMode === 'error' ? (
            <ErrorView onRetry={onRetry} />
          ) : stateMode === 'empty' ? (
            <EmptyView
              title="No stops assigned"
              message="No Ruaka stops left on today’s trip."
            />
          ) : !isMapTab ? (
            <div className="p-3.5 space-y-3">
              {/* Next stop fast shortcut */}
              {upcomingStops[0] ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStopId(upcomingStops[0].pickupId);
                    navigateScreen('next-stop');
                  }}
                  className="w-full min-h-[60px] px-4 rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] flex items-center justify-between gap-3 active:scale-[0.98]"
                >
                  <div className="text-left min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider">
                      Next stop · #{upcomingStops[0].order}
                    </p>
                    <p className="text-base font-extrabold truncate">
                      {upcomingStops[0].firstName} — {upcomingStops[0].landmark}
                    </p>
                  </div>
                  <ArrowRight className="w-6 h-6 shrink-0" aria-hidden="true" />
                </button>
              ) : null}

              {/* Suggested order stops */}
              <div className="space-y-2.5">
                {ruakaStops.map((stop) => {
                  const isDone =
                    stop.status === 'Collected' ||
                    stop.status === 'In transit' ||
                    stop.status === 'Received at hub' ||
                    stop.status === 'Completed';
                  const isNext = upcomingStops[0]?.pickupId === stop.pickupId;

                  return (
                    <button
                      key={stop.pickupId}
                      type="button"
                      onClick={() => {
                        setSelectedStopId(stop.pickupId);
                        navigateScreen('next-stop');
                      }}
                      className={`w-full text-left rounded-2xl p-3.5 border-2 transition-all active:scale-[0.99] flex items-center gap-3 ${
                        isNext
                          ? 'bg-white border-[#0C291E] shadow-sm'
                          : isDone
                          ? 'bg-[#F3F1EA] border-[#D8D3C6]'
                          : 'bg-white border-[#0C291E]/30 hover:border-[#0C291E]'
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center font-display text-base font-extrabold shrink-0 tabular-nums ${
                          isDone
                            ? 'bg-[#0D7A52] border-[#0C291E] text-white'
                            : isNext
                            ? 'bg-[#2EE59D] border-[#0C291E] text-[#0C291E]'
                            : 'bg-[#FAF8F2] border-[#0C291E] text-[#0C291E]'
                        }`}
                      >
                        {isDone ? <Check className="w-5 h-5" /> : stop.order}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-base font-extrabold text-[#0C291E] truncate">
                            {stop.firstName}
                          </p>
                          <StatusChip status={stop.status} />
                        </div>
                        <p className="text-xs font-bold text-[#2D4A3E] truncate mt-1">
                          {stop.landmark}
                        </p>
                        <p className="text-xs font-bold text-[#446155] mt-1 tabular-nums">
                          {stop.itemCount} items · ~{formatWeight(stop.estimatedGrams)}
                        </p>
                      </div>

                      <ChevronRight className="w-5 h-5 text-[#0C291E] shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Map Tab with 14 Numbered Pins + In-App Navigation Route */
            <div className="p-3.5 space-y-3">
              {navigatingStopId ? (() => {
                const targetStop =
                  ruakaStops.find((s) => s.pickupId === navigatingStopId) || mapFocusedStop;
                return (
                  <div className="rounded-2xl bg-[#0C291E] text-white border-2 border-[#0C291E] p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-[#2EE59D] text-[#0C291E] flex items-center justify-center shrink-0">
                        <Navigation className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#2EE59D] uppercase tracking-wider">
                          2 min · 450 m to #{targetStop.order} {targetStop.firstName}
                        </p>
                        <p className="text-sm font-extrabold text-white truncate mt-0.5">
                          Via Limuru Rd · {targetStop.landmark}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNavigatingStopId(null)}
                      className="min-h-[40px] px-2.5 rounded-xl bg-[#163D2E] border border-[#2EE59D]/40 text-xs font-extrabold text-white shrink-0"
                    >
                      Exit
                    </button>
                  </div>
                );
              })() : null}

              <div className="rounded-2xl bg-white border-2 border-[#0C291E] overflow-hidden">
                <div className="relative w-full h-[300px] bg-[#E8F1EB]">
                  <svg
                    viewBox="0 0 340 270"
                    className="w-full h-full"
                    aria-label="Ruaka pickup route map with 14 numbered stops and EcoMint Hub"
                  >
                    {/* Urban blocks */}
                    <rect width="340" height="270" fill="#EAE6DA" />
                    <rect x="20" y="20" width="90" height="75" rx="10" fill="#DFE7DD" />
                    <rect x="135" y="18" width="105" height="65" rx="10" fill="#DFE7DD" />
                    <rect x="255" y="22" width="68" height="80" rx="10" fill="#DFE7DD" />
                    <rect x="28" y="118" width="110" height="82" rx="10" fill="#DFE7DD" />
                    <rect x="160" y="108" width="85" height="84" rx="10" fill="#DFE7DD" />
                    <rect x="262" y="122" width="62" height="100" rx="10" fill="#DFE7DD" />

                    {/* Roads: Limuru Rd & Ruaka bypass */}
                    <path
                      d="M 10 215 Q 115 160 206 162 T 335 72"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 70 15 Q 140 120 198 260"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />

                    {/* Suggested Ruaka Loop Route */}
                    <polyline
                      points={
                        ruakaStops.map((s) => `${s.pinX},${s.pinY}`).join(' ') + ' 172,148'
                      }
                      fill="none"
                      stroke="#0C291E"
                      strokeOpacity={navigatingStopId ? '0.28' : '0.85'}
                      strokeWidth="3.5"
                      strokeDasharray="6 5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Active In-App Turn-by-Turn Navigation Leg */}
                    {navigatingStopId ? (() => {
                      const targetStop =
                        ruakaStops.find((s) => s.pickupId === navigatingStopId) || mapFocusedStop;
                      const riderX = 204;
                      const riderY = 76;
                      const midX = Math.round((riderX + targetStop.pinX) / 2);
                      const midY = Math.min(riderY, targetStop.pinY) - 10;
                      return (
                        <>
                          <path
                            d={`M ${riderX} ${riderY} Q ${midX} ${midY} ${targetStop.pinX} ${targetStop.pinY}`}
                            fill="none"
                            stroke="#0C291E"
                            strokeWidth="7"
                            strokeLinecap="round"
                          />
                          <path
                            d={`M ${riderX} ${riderY} Q ${midX} ${midY} ${targetStop.pinX} ${targetStop.pinY}`}
                            fill="none"
                            stroke="#2EE59D"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                        </>
                      );
                    })() : null}

                    {/* Landmark labels */}
                    <text x="150" y="54" fontSize="9" fontWeight="700" fill="#2D4A3E">
                      Limuru Rd · Naivas
                    </text>
                    <text x="235" y="72" fontSize="9" fontWeight="700" fill="#2D4A3E">
                      Quickmart
                    </text>

                    {/* EcoMint Hub, Ruaka Destination Pin */}
                    <g transform="translate(172, 148)">
                      <rect
                        x="-28"
                        y="-14"
                        width="56"
                        height="24"
                        rx="8"
                        fill="#0C291E"
                        stroke="#2EE59D"
                        strokeWidth="2"
                      />
                      <text
                        x="0"
                        y="2"
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill="#2EE59D"
                      >
                        HUB
                      </text>
                    </g>

                    {/* 14 Numbered Stop Pins */}
                    {ruakaStops.map((stop) => {
                      const isDone =
                        stop.status === 'Collected' ||
                        stop.status === 'In transit' ||
                        stop.status === 'Received at hub' ||
                        stop.status === 'Completed';
                      const isFocused = mapFocusedStop.pickupId === stop.pickupId;
                      const isTarget = navigatingStopId === stop.pickupId;
                      const radius = isFocused || isTarget ? 15 : 11.5;

                      return (
                        <g
                          key={stop.pickupId}
                          transform={`translate(${stop.pinX}, ${stop.pinY})`}
                          onClick={() => setMapFocusStopId(stop.pickupId)}
                          className="cursor-pointer"
                        >
                          {isFocused || isTarget ? (
                            <circle r={21} fill="#2EE59D" fillOpacity="0.45" />
                          ) : null}
                          <circle
                            r={radius}
                            fill={
                              isFocused || isTarget
                                ? '#2EE59D'
                                : isDone
                                ? '#0D7A52'
                                : '#FFFFFF'
                            }
                            stroke="#0C291E"
                            strokeWidth={isFocused || isTarget ? 3 : 2}
                          />
                          <text
                            x="0"
                            y="4"
                            textAnchor="middle"
                            fontSize={isFocused || isTarget ? '12' : '10'}
                            fontWeight="800"
                            fill={isFocused || isTarget || !isDone ? '#0C291E' : '#FFFFFF'}
                          >
                            {stop.order}
                          </text>
                        </g>
                      );
                    })}

                    {/* Live Kevin Rider Bike Marker when navigating */}
                    {navigatingStopId ? (
                      <g transform="translate(204, 76)">
                        <circle r="11" fill="#F5B700" stroke="#0C291E" strokeWidth="2.5" />
                        <text
                          x="0"
                          y="3.5"
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="900"
                          fill="#0C291E"
                        >
                          YOU
                        </text>
                      </g>
                    ) : null}
                  </svg>
                </div>

                {/* Map Legend */}
                <div className="bg-[#FAF8F2] border-t-2 border-[#0C291E] px-3 py-2 flex items-center justify-between text-[11px] font-extrabold text-[#0C291E]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#0D7A52] border border-[#0C291E]" />
                    Collected ({collectedCount})
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#2EE59D] border border-[#0C291E]" />
                    Selected
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-white border border-[#0C291E]" />
                    Remaining ({ruakaStops.length - collectedStops.length})
                  </span>
                </div>
              </div>

              {/* Selected Pin Card */}
              <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-[#0D6E48]">
                      Stop #{mapFocusedStop.order} · {mapFocusedStop.itemCount} items
                    </p>
                    <h3 className="font-display text-xl font-extrabold text-[#0C291E] mt-0.5">
                      {mapFocusedStop.firstName}
                    </h3>
                    <p className="text-sm font-bold text-[#2D4A3E] mt-0.5">
                      {mapFocusedStop.landmark}
                    </p>
                  </div>
                  <StatusChip status={mapFocusedStop.status} />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {navigatingStopId === mapFocusedStop.pickupId ? (
                    <a
                      href={`tel:${mapFocusedStop.phone.replace(/\s+/g, '')}`}
                      onClick={() =>
                        setCallBanner(`Calling ${mapFocusedStop.firstName} · ${mapFocusedStop.phone}`)
                      }
                      className="min-h-[54px] rounded-xl bg-white border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <Phone className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                      <span>Call</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startInAppNavigation(mapFocusedStop)}
                      className="min-h-[54px] rounded-xl bg-[#0C291E] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <Navigation className="w-4 h-4 text-[#2EE59D]" aria-hidden="true" />
                      <span>Navigate</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStopId(mapFocusedStop.pickupId);
                      navigateScreen('next-stop');
                    }}
                    className="min-h-[54px] rounded-xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <span>Open stop</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {callBanner ? (
                  <div className="rounded-xl bg-[#E1F7ED] border border-[#0D7A52] px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#0A5739] truncate">{callBanner}</span>
                    <button
                      type="button"
                      onClick={() => setCallBanner(null)}
                      aria-label="Dismiss call notice"
                      className="text-xs font-extrabold text-[#0C291E] px-2 py-1"
                    >
                      OK
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Screen 1 & Screen 4: Rider Home & My Wallet with bottom tabs
  const weeklyEarningsKes =
    4850 +
    (collectedCount > 5 ? (collectedCount - 5) * 350 : 0);

  return (
    <div className="flex flex-col h-full bg-[#FAF8F2]">
      {/* High-Contrast Sunlight Header */}
      <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-4 h-[56px] flex items-center justify-between shrink-0">
        <div>
          <p className="text-[11px] font-bold text-[#A7EBC8] leading-none">
            Mint Rider · Ruaka Zone
          </p>
          <h2 className="text-base font-extrabold leading-tight mt-1">Kevin Otieno</h2>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-[#163D2E] border border-[#2EE59D]/40 font-mono text-xs font-extrabold text-[#2EE59D]">
          KMDX 123Y
        </span>
      </div>

      <div className="flex-1 overflow-y-auto phone-scroll pb-6">
        {stateMode === 'loading' ? (
          <LoadingSkeletonView />
        ) : stateMode === 'error' ? (
          <ErrorView onRetry={onRetry} />
        ) : activeScreen === 'wallet' ? (
          /* Screen 4: My Wallet */
          <div className="p-3.5 space-y-3.5">
            <div className="rounded-2xl bg-[#0C291E] text-white border-2 border-[#0C291E] p-4">
              <p className="text-xs font-bold text-[#A7EBC8]">This week&apos;s earnings</p>
              <p className="font-display text-3xl font-extrabold tabular-nums mt-1">
                {formatKes(weeklyEarningsKes)}
              </p>
              <p className="text-xs font-semibold text-[#D5F9EA] mt-1">
                Paid every Friday to +254 723 891 044 (M-Pesa)
              </p>
            </div>

            <div className="rounded-2xl bg-white border-2 border-[#0C291E]/25 divide-y divide-[#ECE8DD]">
              {WEEKLY_TRIPS.map((trip) => (
                <div
                  key={trip.id}
                  className="p-3.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#0C291E]">{trip.label}</p>
                    <p className="text-xs font-semibold text-[#446155] mt-0.5">
                      {trip.stops} pickups · {trip.status}
                    </p>
                  </div>
                  <span className="font-display text-base font-extrabold text-[#0D6E48] tabular-nums">
                    +{formatKes(trip.amountKes)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Screen 1: Rider Home */
          <div className="p-3.5 space-y-3.5">
            {/* Today's Trip Card */}
            <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0D6E48]">
                  Today&apos;s trip
                </span>
                <span className="font-mono text-xs font-extrabold text-[#0C291E] tabular-nums">
                  {collectedCount}/{ruakaStops.length} done
                </span>
              </div>

              <h3 className="font-display text-xl font-extrabold text-[#0C291E] leading-snug">
                Wed 4 Dec · Ruaka · 14 pickups → EcoMint Hub, Ruaka
              </h3>

              {/* Estimated Items & Weight */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#FAF8F2] border-2 border-[#0C291E]/20 p-3">
                  <p className="text-xs font-bold text-[#446155]">Estimated items</p>
                  <p className="font-display text-2xl font-extrabold text-[#0C291E] tabular-nums mt-0.5">
                    {totalItemsCount} items
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF8F2] border-2 border-[#0C291E]/20 p-3">
                  <p className="text-xs font-bold text-[#446155]">Est. weight</p>
                  <p className="font-display text-2xl font-extrabold text-[#0C291E] tabular-nums mt-0.5">
                    ~{formatWeight(totalWeightGrams)}
                  </p>
                </div>
              </div>

              {/* Extra-large Outdoor Start Trip CTA */}
              <button
                type="button"
                onClick={() => navigateScreen('trip-list')}
                className="w-full min-h-[62px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-lg flex items-center justify-center gap-2.5 active:scale-[0.98]"
              >
                <Bike className="w-6 h-6" aria-hidden="true" />
                <span>Start trip</span>
              </button>
            </div>

            {/* This Week's Earnings */}
            <button
              type="button"
              onClick={() => navigateScreen('wallet')}
              className="w-full text-left rounded-2xl bg-[#0C291E] text-white border-2 border-[#0C291E] p-4 flex items-center justify-between gap-3 active:scale-[0.99]"
            >
              <div>
                <p className="text-xs font-bold text-[#A7EBC8]">This week&apos;s earnings</p>
                <p className="font-display text-2xl font-extrabold tabular-nums mt-0.5">
                  {formatKes(weeklyEarningsKes)}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-extrabold text-[#2EE59D]">
                <span>My Wallet</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </div>
            </button>

            {/* Next Collection Days */}
            <div className="rounded-2xl bg-white border-2 border-[#0C291E]/25 p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                <h3 className="text-sm font-extrabold text-[#0C291E]">
                  Next collection days
                </h3>
              </div>

              <div className="divide-y divide-[#ECE8DD]">
                {UPCOMING_COLLECTION_DAYS.map((day) => (
                  <div
                    key={day.date}
                    className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#0C291E]">
                        {day.date} · {day.area}
                      </p>
                      <p className="text-xs font-semibold text-[#446155]">{day.window}</p>
                    </div>
                    <span className="text-xs font-extrabold text-[#0D6E48] tabular-nums">
                      {day.bookedCount} pickups
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* High-Contrast Gloved Bottom Navigation (68px) */}
      <nav
        aria-label="Rider navigation"
        className="sticky bottom-0 z-20 h-[68px] bg-white border-t-2 border-[#0C291E] grid grid-cols-4 shrink-0"
      >
        <button
          type="button"
          onClick={() => navigateScreen('home')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[56px] ${
            activeScreen === 'home'
              ? 'bg-[#E6F7EF] text-[#0C291E] font-extrabold'
              : 'text-[#446155] font-bold'
          }`}
        >
          <Bike className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px]">Trip</span>
        </button>
        <button
          type="button"
          onClick={() => navigateScreen('doorstep-load')}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[#446155] font-bold"
        >
          <Package className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px]">Load</span>
        </button>
        <button
          type="button"
          onClick={() => navigateScreen('wallet')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[56px] ${
            activeScreen === 'wallet'
              ? 'bg-[#E6F7EF] text-[#0C291E] font-extrabold'
              : 'text-[#446155] font-bold'
          }`}
        >
          <Wallet className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px]">My Wallet</span>
        </button>
        <button
          type="button"
          onClick={() => navigateScreen('profile')}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[#446155] font-bold"
        >
          <User className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px]">Profile</span>
        </button>
      </nav>
    </div>
  );
}
