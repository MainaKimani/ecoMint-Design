import React, {useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bike,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Download,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  Package,
  PackageCheck,
  PauseCircle,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Truck,
  User,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import {ItemStatus, MoneyStatus} from '../types/ecomint';
import {formatKes} from '../utils/formatters';

interface ConsolePickupRow {
  id: string;
  tripId: string;
  date: string;
  zone: 'Ruaka' | 'Westlands' | 'Kasarani' | 'Kileleshwa' | 'Embakasi';
  minterName: string;
  minterPhone: string;
  riderName: string;
  itemsCount: number;
  riderKg: number;
  hubKg: number;
  amountKes: number;
  itemStatus: ItemStatus;
  moneyStatus: MoneyStatus;
  varianceFlag?: string;
}

const CONSOLE_ROWS: ConsolePickupRow[] = [
  {
    id: 'EM-1041',
    tripId: 'TRIP-1204',
    date: 'Wed 4 Dec',
    zone: 'Ruaka',
    minterName: 'Akinyi Odhiambo',
    minterPhone: '+254 722 908 112',
    riderName: 'Kevin Otieno',
    itemsCount: 3,
    riderKg: 2.81,
    hubKg: 2.81,
    amountKes: 3610,
    itemStatus: 'Checked',
    moneyStatus: 'Ready for approval',
  },
  {
    id: 'EM-1035',
    tripId: 'TRIP-1204',
    date: 'Wed 4 Dec',
    zone: 'Ruaka',
    minterName: 'Mwangi Njoroge',
    minterPhone: '+254 734 551 209',
    riderName: 'Kevin Otieno',
    itemsCount: 3,
    riderKg: 12.01,
    hubKg: 9.99,
    amountKes: 2840,
    itemStatus: 'Checked',
    moneyStatus: 'On hold',
    varianceFlag: 'Weight outside tolerance (-1.6 kg) · 1 missing',
  },
  {
    id: 'EM-1038',
    tripId: 'TRIP-1204',
    date: 'Wed 4 Dec',
    zone: 'Ruaka',
    minterName: 'Mutua Musyoka',
    minterPhone: '+254 711 204 887',
    riderName: 'Kevin Otieno',
    itemsCount: 2,
    riderKg: 5.45,
    hubKg: 5.45,
    amountKes: 3120,
    itemStatus: 'Checked',
    moneyStatus: 'Ready for approval',
  },
  {
    id: 'EM-1036',
    tripId: 'TRIP-1203',
    date: 'Tue 3 Dec',
    zone: 'Westlands',
    minterName: 'Achieng Otieno',
    minterPhone: '+254 720 619 304',
    riderName: 'Grace Wanjiku',
    itemsCount: 2,
    riderKg: 6.35,
    hubKg: 6.30,
    amountKes: 4200,
    itemStatus: 'Checked',
    moneyStatus: 'Payout failed',
    varianceFlag: 'M-Pesa gateway timeout · Retry transfer',
  },
  {
    id: 'EM-1032',
    tripId: 'TRIP-1203',
    date: 'Tue 3 Dec',
    zone: 'Westlands',
    minterName: 'Kibet Ruto',
    minterPhone: '+254 726 301 445',
    riderName: 'Grace Wanjiku',
    itemsCount: 4,
    riderKg: 8.20,
    hubKg: 8.20,
    amountKes: 5150,
    itemStatus: 'Completed',
    moneyStatus: 'Paid',
  },
  {
    id: 'EM-1044',
    tripId: 'TRIP-1205',
    date: 'Wed 4 Dec',
    zone: 'Kasarani',
    minterName: 'Faith Chebet',
    minterPhone: '+254 715 883 091',
    riderName: 'Brian Kipchoge',
    itemsCount: 5,
    riderKg: 7.40,
    hubKg: 7.40,
    amountKes: 2980,
    itemStatus: 'Received at hub',
    moneyStatus: 'Awaiting hub check',
  },
  {
    id: 'EM-1042',
    tripId: 'TRIP-1204',
    date: 'Wed 4 Dec',
    zone: 'Ruaka',
    minterName: 'Wanjiru Kamau',
    minterPhone: '+254 712 345 678',
    riderName: 'Kevin Otieno',
    itemsCount: 4,
    riderKg: 8.77,
    hubKg: 8.77,
    amountKes: 3450,
    itemStatus: 'In transit',
    moneyStatus: 'Awaiting hub check',
  },
  {
    id: 'EM-1030',
    tripId: 'TRIP-1201',
    date: 'Sat 30 Nov',
    zone: 'Kileleshwa',
    minterName: 'Nadia Hassan',
    minterPhone: '+254 701 449 230',
    riderName: 'Grace Wanjiku',
    itemsCount: 3,
    riderKg: 4.15,
    hubKg: 4.15,
    amountKes: 3890,
    itemStatus: 'Completed',
    moneyStatus: 'Paid',
  },
  {
    id: 'EM-1029',
    tripId: 'TRIP-1201',
    date: 'Sat 30 Nov',
    zone: 'Embakasi',
    minterName: 'Peter Omondi',
    minterPhone: '+254 728 994 118',
    riderName: 'Brian Kipchoge',
    itemsCount: 2,
    riderKg: 3.10,
    hubKg: 3.10,
    amountKes: 1750,
    itemStatus: 'Completed',
    moneyStatus: 'Paid',
  },
];

const COLOUR_GROUPS = [
  {
    group: 'Core surfaces & ink',
    tokens: [
      {token: 'bg-canvas', name: 'Warm Chalk', hex: '#FAF8F2', text: '#0C291E', usage: 'Console canvas (60%)'},
      {token: 'bg-surface', name: 'Pure Card', hex: '#FFFFFF', text: '#0C291E', usage: 'Cards, table & drawers'},
      {token: 'bg-surface-alt', name: 'Ledger Chalk', hex: '#F2EFE6', text: '#0C291E', usage: 'Table headers & inputs'},
      {token: 'border-hairline', name: 'Warm Hairline', hex: '#E2DDD0', text: '#0C291E', usage: '1px structural borders'},
      {token: 'ink-primary', name: 'Forest Ink', hex: '#0C291E', text: '#FFFFFF', usage: 'Side nav, headings, primary ink'},
      {token: 'ink-muted', name: 'Pine Muted', hex: '#446155', text: '#FFFFFF', usage: 'Secondary labels & metadata'},
    ],
  },
  {
    group: 'Brand & semantic status',
    tokens: [
      {token: 'brand-mint', name: 'Fresh Mint', hex: '#2EE59D', text: '#0C291E', usage: 'Primary CTAs & active indicators'},
      {token: 'brand-link', name: 'Leaf Link', hex: '#0D7A52', text: '#FFFFFF', usage: 'Text actions & positive trend'},
      {token: 'accent-gold', name: 'Harvest Gold', hex: '#F5B700', text: '#0C291E', usage: 'M-Pesa approval highlights'},
      {token: 'status-warn', name: 'Amber Ochre', hex: '#8C5200', text: '#FFFFFF', usage: 'On hold & weight variance'},
      {token: 'status-error', name: 'Crimson Clay', hex: '#B42318', text: '#FFFFFF', usage: 'Payout failed & reject actions'},
      {token: 'status-info', name: 'Sky Cerulean', hex: '#0E5A8A', text: '#FFFFFF', usage: 'In transit & hub check track'},
    ],
  },
];

const WEEKLY_CHART_DATA = [
  {day: 'Thu', kg: 64, payoutsK: 28},
  {day: 'Fri', kg: 52, payoutsK: 22},
  {day: 'Sat', kg: 118, payoutsK: 54},
  {day: 'Sun', kg: 34, payoutsK: 15},
  {day: 'Mon', kg: 71, payoutsK: 31},
  {day: 'Tue', kg: 86, payoutsK: 38},
  {day: 'Wed', kg: 109.6, payoutsK: 42.4},
];

function ItemStatusChip({status}: {status: ItemStatus}) {
  const isMint = status === 'Checked' || status === 'Completed' || status === 'Collected';
  const isError = status === 'Cancelled' || status === 'Missed';
  const isInfo =
    status === 'In transit' || status === 'Received at hub' || status === 'Rider on the way' || status === 'Arrived';

  const cls = isMint
    ? 'bg-[#E6F7EF] text-[#0D6E48] border-[#BCEAD5]'
    : isInfo
      ? 'bg-[#E8F4FC] text-[#0E5A8A] border-[#C2E0F5]'
      : isError
        ? 'bg-[#FDECEC] text-[#B42318] border-[#F7C6C3]'
        : 'bg-[#F2EFE6] text-[#2D4A3E] border-[#DFD9CA]';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap shrink-0 ${cls}`}
    >
      {status === 'Checked' || status === 'Completed' ? (
        <PackageCheck className="w-3 h-3" aria-hidden="true" />
      ) : isInfo ? (
        status === 'In transit' ? (
          <Truck className="w-3 h-3" aria-hidden="true" />
        ) : (
          <Bike className="w-3 h-3" aria-hidden="true" />
        )
      ) : isError ? (
        <XCircle className="w-3 h-3" aria-hidden="true" />
      ) : (
        <Package className="w-3 h-3" aria-hidden="true" />
      )}
      <span>{status}</span>
    </span>
  );
}

function MoneyStatusChip({status}: {status: MoneyStatus}) {
  const isPaid = status === 'Paid' || status === 'Approved';
  const isWarn = status === 'Ready for approval' || status === 'On hold';
  const isError = status === 'Rejected' || status === 'Payout failed';

  const cls = isPaid
    ? 'bg-[#0C291E] text-[#2EE59D]'
    : isWarn
      ? 'bg-[#FFF5D6] text-[#8C5200] border-b-2 border-[#F5B700]'
      : isError
        ? 'bg-[#B42318] text-white'
        : 'bg-[#FAF8F2] text-[#2D4A3E] border border-[#E2DDD0]';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${cls}`}
    >
      {isPaid ? (
        <Check className="w-3 h-3" aria-hidden="true" />
      ) : isWarn ? (
        <Coins className="w-3 h-3" aria-hidden="true" />
      ) : isError ? (
        <AlertCircle className="w-3 h-3" aria-hidden="true" />
      ) : (
        <Clock className="w-3 h-3" aria-hidden="true" />
      )}
      <span>{status}</span>
    </span>
  );
}

type SortKey = 'id' | 'minterName' | 'hubKg' | 'amountKes';
type ConsoleTab = 'all' | 'ready' | 'hold' | 'paid';

export function DesktopDesignSystemPreview() {
  // Shell & Table interactive state
  const [activeSideNav, setActiveSideNav] = useState<string>('payouts');
  const [userMenuOpen, setUserMenuOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ConsoleTab>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zoneFilter, setZoneFilter] = useState<string>('All zones');
  const [moneyFilter, setMoneyFilter] = useState<string>('All');
  const [tableViewState, setTableViewState] = useState<'data' | 'loading' | 'empty'>('data');

  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<string[]>(['EM-1041', 'EM-1038']);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);

  // Overlays & toast state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [drawerRowId, setDrawerRowId] = useState<string | null>(null);
  const [drawerReason, setDrawerReason] = useState<string>('Weight outside tolerance (-1.6 kg)');
  const [toastMsg, setToastMsg] = useState<string | null>(
    'Ruaka trip TRIP-1204 re-weighed · 13 clean pickups ready for M-Pesa'
  );
  const [hoveredDay, setHoveredDay] = useState<string>('Wed');

  // Form field specimen interactive state
  const [specimenZone, setSpecimenZone] = useState<string>('Ruaka · Wed & Sat');
  const [specimenPhone, setSpecimenPhone] = useState<string>('712 345 678');
  const [specimenWeight, setSpecimenWeight] = useState<string>('0.00');
  const [specimenAutoApprove, setSpecimenAutoApprove] = useState<boolean>(true);
  const [specimenLoadingBtn, setSpecimenLoadingBtn] = useState<boolean>(false);

  const parsedSpecimenWeight = parseFloat(specimenWeight);
  const specimenWeightInvalid = Number.isNaN(parsedSpecimenWeight) || parsedSpecimenWeight <= 0;

  const filteredRows = useMemo(() => {
    return CONSOLE_ROWS.filter((row) => {
      if (activeTab === 'ready' && row.moneyStatus !== 'Ready for approval') return false;
      if (
        activeTab === 'hold' &&
        row.moneyStatus !== 'On hold' &&
        row.moneyStatus !== 'Payout failed'
      )
        return false;
      if (activeTab === 'paid' && row.moneyStatus !== 'Paid') return false;

      if (zoneFilter !== 'All zones' && row.zone !== zoneFilter) return false;
      if (moneyFilter !== 'All' && row.moneyStatus !== moneyFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          row.id.toLowerCase().includes(q) ||
          row.minterName.toLowerCase().includes(q) ||
          row.riderName.toLowerCase().includes(q) ||
          row.zone.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    }).sort((a, b) => {
      const mult = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'hubKg' || sortKey === 'amountKes') {
        return (a[sortKey] - b[sortKey]) * mult;
      }
      return a[sortKey].localeCompare(b[sortKey]) * mult;
    });
  }, [activeTab, zoneFilter, moneyFilter, searchQuery, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const toggleSelectAll = () => {
    const pageIds = pageRows.map((r) => r.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const drawerRow = useMemo(
    () => CONSOLE_ROWS.find((r) => r.id === drawerRowId) ?? CONSOLE_ROWS[1],
    [drawerRowId]
  );

  const selectedSumKes = useMemo(
    () =>
      CONSOLE_ROWS.filter((r) => selectedIds.includes(r.id)).reduce(
        (sum, r) => sum + r.amountKes,
        0
      ),
    [selectedIds]
  );

  const activeChartPoint =
    WEEKLY_CHART_DATA.find((d) => d.day === hoveredDay) ??
    WEEKLY_CHART_DATA[WEEKLY_CHART_DATA.length - 1];

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 py-6 space-y-10">
      {/* ===================================================================
          PART 1: LIVE 1440px DESKTOP CONSOLE SHELL SPECIMEN
         =================================================================== */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C291E]">
              01. Live Desktop Console Shell (1440 px)
            </h2>
            <p className="text-xs text-[#446155] mt-0.5">
              Interactive ops workspace combining side navigation, top bar with user menu, KPI + chart strip, tabs, filters bar, sortable data table with dual status chips, modal, drawer, and toast.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#E2DDD0] text-xs font-semibold text-[#0C291E] hover:border-[#0C291E]/40 whitespace-nowrap shrink-0"
            >
              Open Modal
            </button>
            <button
              type="button"
              onClick={() => setDrawerRowId('EM-1035')}
              className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#E2DDD0] text-xs font-semibold text-[#0C291E] hover:border-[#0C291E]/40 whitespace-nowrap shrink-0"
            >
              Open Drawer
            </button>
            <button
              type="button"
              onClick={() =>
                setToastMsg('M-Pesa batch ECM-PAY-904 queued · KES 42,390 sent')
              }
              className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#E2DDD0] text-xs font-semibold text-[#0C291E] hover:border-[#0C291E]/40 whitespace-nowrap shrink-0"
            >
              Trigger Toast
            </button>
          </div>
        </div>

        {/* 1440px Console Window Container */}
        <div className="relative rounded-2xl border border-[#D8D2C5] bg-[#FAF8F2] overflow-hidden shadow-[0_18px_40px_-16px_rgba(12,41,30,0.14)]">
          <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] min-h-[680px]">
            {/* SIDE NAVIGATION (240px) */}
            <aside className="bg-[#0C291E] text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#1A3F30] p-4">
              <div className="space-y-6">
                <div className="flex items-center justify-between px-2 pt-1">
                  <div>
                    <p className="font-display text-base font-bold tracking-tight text-white">
                      EcoMint Ops
                    </p>
                    <p className="text-[11px] text-[#A7EBC8]">Nairobi Hub Network</p>
                  </div>
                </div>

                <nav aria-label="Console side navigation" className="space-y-1">
                  {(
                    [
                      {id: 'overview', label: 'Overview', Icon: LayoutDashboard},
                      {id: 'payouts', label: 'Payout Queue', Icon: Coins, count: '5'},
                      {id: 'trips', label: 'Trips & Routes', Icon: Truck, count: '3'},
                      {id: 'hubs', label: 'Hub Intake', Icon: PackageCheck},
                      {id: 'riders', label: 'Mint Riders', Icon: Bike},
                      {id: 'minters', label: 'Minters', Icon: Users},
                      {id: 'rates', label: 'Rate Card', Icon: Scale},
                      {id: 'settings', label: 'Settings', Icon: Settings},
                    ] as {
                      id: string;
                      label: string;
                      Icon: React.ComponentType<{className?: string}>;
                      count?: string;
                    }[]
                  ).map(({id, label, Icon, count}) => {
                    const active = activeSideNav === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveSideNav(id)}
                        className={`w-full min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#2EE59D] text-[#0C291E] font-bold'
                            : 'text-[#D5F9EA] hover:bg-white/10'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{label}</span>
                        </span>
                        {count ? (
                          <span
                            className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md tabular-nums ${
                              active ? 'bg-[#0C291E] text-white' : 'bg-white/10 text-[#A7EBC8]'
                            }`}
                          >
                            {count}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Hub Float Card in Sidebar Footer */}
              <div className="mt-6 rounded-xl bg-[#143B2C] border border-[#235440] p-3 space-y-1">
                <p className="text-[11px] text-[#A7EBC8]">M-Pesa Float Balance</p>
                <p className="font-display text-lg font-bold text-white tabular-nums">
                  KES 186,400
                </p>
                <p className="text-[11px] text-[#D5F9EA]">Ruaka &amp; Westlands Hubs</p>
              </div>
            </aside>

            {/* MAIN WORKSPACE */}
            <div className="flex flex-col min-w-0 bg-[#FAF8F2]">
              {/* TOP BAR WITH USER MENU */}
              <header className="h-14 bg-white border-b border-[#E2DDD0] px-5 flex items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-2 text-xs text-[#446155] min-w-0">
                  <span className="font-semibold text-[#0C291E] whitespace-nowrap">
                    Nairobi Ops
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="truncate font-medium">
                    {activeSideNav === 'payouts'
                      ? 'M-Pesa Payout Queue'
                      : activeSideNav === 'trips'
                        ? 'Wed 4 Dec Trips'
                        : 'Console View'}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0 relative">
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="min-h-[36px] px-3.5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold flex items-center gap-1.5 hover:brightness-95 whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Approve trip · KES 42,390</span>
                  </button>

                  {/* User Menu Trigger */}
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((v) => !v)}
                    aria-expanded={userMenuOpen}
                    className="min-h-[36px] pl-2 pr-2.5 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] flex items-center gap-2 hover:border-[#0C291E]/35 whitespace-nowrap shrink-0"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#0C291E] text-[#2EE59D] text-[11px] font-bold flex items-center justify-center">
                      FH
                    </span>
                    <span className="text-xs font-semibold text-[#0C291E] hidden sm:inline">
                      Fatuma Hassan
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#446155]" aria-hidden="true" />
                  </button>

                  {userMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-12 w-56 rounded-xl bg-white border border-[#E2DDD0] shadow-lg p-1.5 z-30 text-xs"
                    >
                      <div className="px-2.5 py-2 border-b border-[#ECE8DD] mb-1">
                        <p className="font-bold text-[#0C291E]">Fatuma Hassan</p>
                        <p className="text-[11px] text-[#446155]">Finance &amp; Ops Lead · Nairobi</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setUserMenuOpen(false)}
                        className="w-full px-2.5 py-2 rounded-lg text-left text-[#0C291E] hover:bg-[#FAF8F2] flex items-center gap-2"
                      >
                        <User className="w-3.5 h-3.5 text-[#446155]" />
                        <span>Ops profile &amp; 2FA</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserMenuOpen(false)}
                        className="w-full px-2.5 py-2 rounded-lg text-left text-[#0C291E] hover:bg-[#FAF8F2] flex items-center gap-2"
                      >
                        <Wallet className="w-3.5 h-3.5 text-[#446155]" />
                        <span>M-Pesa paybill limits</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserMenuOpen(false)}
                        className="w-full px-2.5 py-2 rounded-lg text-left text-[#B42318] hover:bg-[#FDECEC] flex items-center gap-2 mt-1 border-t border-[#ECE8DD] pt-2"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  )}
                </div>
              </header>

              {/* CONSOLE BODY */}
              <div className="p-5 space-y-4 flex-1">
                {/* KPI STAT CARDS + SMALL BAR/LINE CHART ROW */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                  <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-xl bg-white border border-[#E2DDD0] p-3.5 flex flex-col justify-between">
                      <p className="text-[11px] font-semibold text-[#446155]">
                        Ready for approval
                      </p>
                      <p className="font-display text-xl font-bold text-[#0C291E] tabular-nums mt-1">
                        KES 41,250
                      </p>
                      <p className="text-[11px] font-medium text-[#0D7A52] mt-1">
                        13 clean pickups
                      </p>
                    </div>

                    <div className="rounded-xl bg-white border border-[#E2DDD0] p-3.5 flex flex-col justify-between">
                      <p className="text-[11px] font-semibold text-[#446155]">Paid today</p>
                      <p className="font-display text-xl font-bold text-[#0D6E48] tabular-nums mt-1">
                        KES 18,450
                      </p>
                      <p className="text-[11px] font-medium text-[#446155] mt-1">
                        +14% vs Tue
                      </p>
                    </div>

                    <div className="rounded-xl bg-white border border-[#E2DDD0] p-3.5 flex flex-col justify-between">
                      <p className="text-[11px] font-semibold text-[#446155]">kg collected</p>
                      <p className="font-display text-xl font-bold text-[#0C291E] tabular-nums mt-1">
                        109.6 kg
                      </p>
                      <p className="text-[11px] font-medium text-[#446155] mt-1">
                        3 Nairobi trips
                      </p>
                    </div>

                    <div className="rounded-xl bg-white border border-[#E2DDD0] p-3.5 flex flex-col justify-between">
                      <p className="text-[11px] font-semibold text-[#446155]">
                        Needs attention
                      </p>
                      <p className="font-display text-xl font-bold text-[#8C5200] tabular-nums mt-1">
                        2 flagged
                      </p>
                      <p className="text-[11px] font-medium text-[#8C5200] mt-1">
                        1 weight · 1 M-Pesa
                      </p>
                    </div>
                  </div>

                  {/* SMALL BAR + LINE CHART STYLE */}
                  <div className="md:col-span-5 rounded-xl bg-white border border-[#E2DDD0] p-3.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div>
                        <p className="text-xs font-bold text-[#0C291E]">
                          7-day weight (kg) &amp; M-Pesa trend
                        </p>
                        <p className="text-[11px] text-[#446155] tabular-nums">
                          {activeChartPoint.day}: {activeChartPoint.kg} kg · KES{' '}
                          {activeChartPoint.payoutsK}k
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-[#446155]">
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#2EE59D] inline-block" />
                          kg
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-0.5 bg-[#0C291E] inline-block" />
                          KES
                        </span>
                      </div>
                    </div>

                    {/* SVG Combo Bar + Line Chart */}
                    <div className="relative h-20 flex items-end gap-2 pt-2">
                      <svg
                        viewBox="0 0 280 64"
                        className="w-full h-full overflow-visible"
                        aria-label="7-day intake bar and payout line chart"
                      >
                        {/* Baseline */}
                        <line x1="0" y1="54" x2="280" y2="54" stroke="#E2DDD0" strokeWidth="1" />
                        {WEEKLY_CHART_DATA.map((pt, idx) => {
                          const x = idx * 40 + 8;
                          const barH = Math.round((pt.kg / 120) * 44);
                          const isHovered = pt.day === hoveredDay;
                          return (
                            <g
                              key={pt.day}
                              onMouseEnter={() => setHoveredDay(pt.day)}
                              className="cursor-pointer"
                            >
                              <rect
                                x={x}
                                y={54 - barH}
                                width="22"
                                height={barH}
                                rx="4"
                                fill={isHovered ? '#0C291E' : '#2EE59D'}
                              />
                              <text
                                x={x + 11}
                                y="63"
                                textAnchor="middle"
                                fontSize="9"
                                fill={isHovered ? '#0C291E' : '#446155'}
                                fontWeight={isHovered ? '700' : '500'}
                              >
                                {pt.day}
                              </text>
                            </g>
                          );
                        })}
                        {/* Trend Line Overlay */}
                        <polyline
                          fill="none"
                          stroke="#F5B700"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={WEEKLY_CHART_DATA.map((pt, idx) => {
                            const x = idx * 40 + 19;
                            const y = 52 - Math.round((pt.payoutsK / 60) * 40);
                            return `${x},${y}`;
                          }).join(' ')}
                        />
                        {WEEKLY_CHART_DATA.map((pt, idx) => {
                          const x = idx * 40 + 19;
                          const y = 52 - Math.round((pt.payoutsK / 60) * 40);
                          return (
                            <circle
                              key={`dot-${pt.day}`}
                              cx={x}
                              cy={y}
                              r="2.8"
                              fill="#0C291E"
                              stroke="#F5B700"
                              strokeWidth="1.5"
                            />
                          );
                        })}
                      </svg>
                    </div>
                  </div>
                </div>

                {/* TABS & FILTERS BAR CARD */}
                <div className="rounded-xl bg-white border border-[#E2DDD0] overflow-hidden">
                  {/* Tabs Header */}
                  <div className="px-4 border-b border-[#E2DDD0] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-5 overflow-x-auto">
                      {(
                        [
                          {id: 'all', label: `All pickups (${CONSOLE_ROWS.length})`},
                          {id: 'ready', label: 'Ready for approval (2)'},
                          {id: 'hold', label: 'Flagged / Hold (2)'},
                          {id: 'paid', label: 'Paid (3)'},
                        ] as const
                      ).map((tab) => {
                        const active = activeTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setActiveTab(tab.id);
                              setPage(1);
                              setTableViewState('data');
                            }}
                            className={`py-3 text-xs border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                              active
                                ? 'border-[#0C291E] text-[#0C291E] font-bold'
                                : 'border-transparent text-[#446155] font-medium hover:text-[#0C291E]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Table View State Toggle (Data / Skeleton / Empty) */}
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2EFE6]">
                      {(
                        [
                          {id: 'data', label: 'Populated'},
                          {id: 'loading', label: 'Skeleton'},
                          {id: 'empty', label: 'Empty'},
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setTableViewState(st.id)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            tableViewState === st.id
                              ? 'bg-white text-[#0C291E] shadow-xs'
                              : 'text-[#446155]'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Filters Bar */}
                  <div className="p-3 bg-[#FAF8F2]/70 border-b border-[#E2DDD0] flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
                      <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-white border border-[#E2DDD0] flex-1 min-w-[210px] max-w-xs">
                        <Search className="w-3.5 h-3.5 text-[#446155] shrink-0" />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                          }}
                          placeholder="Search pickup, Minter, or Rider..."
                          className="w-full text-xs bg-transparent text-[#0C291E] placeholder:text-[#7A8C83] focus:outline-none"
                        />
                      </div>

                      <select
                        aria-label="Filter by Nairobi zone"
                        value={zoneFilter}
                        onChange={(e) => {
                          setZoneFilter(e.target.value);
                          setPage(1);
                        }}
                        className="h-9 px-3 rounded-lg bg-white border border-[#E2DDD0] text-xs font-medium text-[#0C291E]"
                      >
                        <option>All zones</option>
                        <option>Ruaka</option>
                        <option>Westlands</option>
                        <option>Kasarani</option>
                        <option>Kileleshwa</option>
                        <option>Embakasi</option>
                      </select>

                      <select
                        aria-label="Filter by money status"
                        value={moneyFilter}
                        onChange={(e) => {
                          setMoneyFilter(e.target.value);
                          setPage(1);
                        }}
                        className="h-9 px-3 rounded-lg bg-white border border-[#E2DDD0] text-xs font-medium text-[#0C291E]"
                      >
                        <option value="All">All money states</option>
                        <option value="Ready for approval">Ready for approval</option>
                        <option value="On hold">On hold</option>
                        <option value="Payout failed">Payout failed</option>
                        <option value="Awaiting hub check">Awaiting hub check</option>
                        <option value="Paid">Paid</option>
                      </select>

                      {(searchQuery || zoneFilter !== 'All zones' || moneyFilter !== 'All') && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setZoneFilter('All zones');
                            setMoneyFilter('All');
                          }}
                          className="h-9 px-2.5 text-xs font-semibold text-[#0D7A52] hover:underline whitespace-nowrap"
                        >
                          Clear filters
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {selectedIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setModalOpen(true)}
                          className="h-9 px-3 rounded-lg bg-[#0C291E] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#2EE59D]" />
                          <span>
                            {selectedIds.length} selected · {formatKes(selectedSumKes)}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setToastMsg(`Exported ${filteredRows.length} rows to Nairobi_Ops_Dec4.csv`)
                        }
                        className="h-9 px-3 rounded-lg bg-white border border-[#E2DDD0] text-xs font-semibold text-[#0C291E] flex items-center gap-1.5 hover:bg-[#FAF8F2] whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* DATA TABLE / SKELETON LOADING / EMPTY STATE */}
                  {tableViewState === 'loading' ? (
                    <div className="p-4 space-y-2.5">
                      {Array.from({length: 5}).map((_, i) => (
                        <div
                          key={i}
                          className="h-11 rounded-lg bg-[#F2EFE6] grid grid-cols-12 items-center px-3 gap-3"
                        >
                          <div className="col-span-1 h-4 w-4 rounded bg-[#E2DDD0]" />
                          <div className="col-span-2 h-3.5 rounded bg-[#E2DDD0]" />
                          <div className="col-span-3 h-3.5 rounded bg-[#E2DDD0]" />
                          <div className="col-span-2 h-5 rounded-md bg-[#E2DDD0]" />
                          <div className="col-span-2 h-5 rounded-full bg-[#E2DDD0]" />
                          <div className="col-span-2 h-3.5 rounded bg-[#E2DDD0]" />
                        </div>
                      ))}
                    </div>
                  ) : tableViewState === 'empty' || filteredRows.length === 0 ? (
                    <div className="py-12 px-4 flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-2xl bg-[#E6F7EF] text-[#0D6E48] flex items-center justify-center mb-3">
                        <Package className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <p className="font-display text-base font-bold text-[#0C291E]">
                        No pickups match these filters
                      </p>
                      <p className="text-xs text-[#446155] mt-1 max-w-sm">
                        Adjust your Nairobi zone or payout status filter, or reset to view all Wed 4 Dec hub collections.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setTableViewState('data');
                          setActiveTab('all');
                          setSearchQuery('');
                          setZoneFilter('All zones');
                          setMoneyFilter('All');
                        }}
                        className="mt-4 min-h-[38px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold"
                      >
                        Reset table view
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-[11px] font-bold text-[#446155]">
                              <th className="py-2.5 pl-4 pr-2 w-9">
                                <input
                                  type="checkbox"
                                  aria-label="Select all rows on page"
                                  checked={
                                    pageRows.length > 0 &&
                                    pageRows.every((r) => selectedIds.includes(r.id))
                                  }
                                  onChange={toggleSelectAll}
                                  className="w-4 h-4 rounded accent-[#0C291E]"
                                />
                              </th>
                              <th className="py-2.5 px-3">
                                <button
                                  type="button"
                                  onClick={() => toggleSort('id')}
                                  className="inline-flex items-center gap-1 hover:text-[#0C291E] whitespace-nowrap"
                                >
                                  <span>Pickup</span>
                                  {sortKey === 'id' ? (
                                    sortDir === 'asc' ? (
                                      <ArrowUp className="w-3 h-3" />
                                    ) : (
                                      <ArrowDown className="w-3 h-3" />
                                    )
                                  ) : (
                                    <ArrowUpDown className="w-3 h-3 opacity-50" />
                                  )}
                                </button>
                              </th>
                              <th className="py-2.5 px-3">
                                <button
                                  type="button"
                                  onClick={() => toggleSort('minterName')}
                                  className="inline-flex items-center gap-1 hover:text-[#0C291E] whitespace-nowrap"
                                >
                                  <span>Minter &amp; Zone</span>
                                  {sortKey === 'minterName' ? (
                                    sortDir === 'asc' ? (
                                      <ArrowUp className="w-3 h-3" />
                                    ) : (
                                      <ArrowDown className="w-3 h-3" />
                                    )
                                  ) : (
                                    <ArrowUpDown className="w-3 h-3 opacity-50" />
                                  )}
                                </button>
                              </th>
                              <th className="py-2.5 px-3 whitespace-nowrap">Item status</th>
                              <th className="py-2.5 px-3 whitespace-nowrap">Payment status</th>
                              <th className="py-2.5 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => toggleSort('hubKg')}
                                  className="inline-flex items-center gap-1 hover:text-[#0C291E] whitespace-nowrap"
                                >
                                  <span>Hub kg</span>
                                  {sortKey === 'hubKg' ? (
                                    sortDir === 'asc' ? (
                                      <ArrowUp className="w-3 h-3" />
                                    ) : (
                                      <ArrowDown className="w-3 h-3" />
                                    )
                                  ) : (
                                    <ArrowUpDown className="w-3 h-3 opacity-50" />
                                  )}
                                </button>
                              </th>
                              <th className="py-2.5 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => toggleSort('amountKes')}
                                  className="inline-flex items-center gap-1 hover:text-[#0C291E] whitespace-nowrap"
                                >
                                  <span>Payout</span>
                                  {sortKey === 'amountKes' ? (
                                    sortDir === 'asc' ? (
                                      <ArrowUp className="w-3 h-3" />
                                    ) : (
                                      <ArrowDown className="w-3 h-3" />
                                    )
                                  ) : (
                                    <ArrowUpDown className="w-3 h-3 opacity-50" />
                                  )}
                                </button>
                              </th>
                              <th className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                                Action
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#ECE8DD] text-xs">
                            {pageRows.map((row) => {
                              const checked = selectedIds.includes(row.id);
                              return (
                                <tr
                                  key={row.id}
                                  className={`h-[44px] transition-colors ${
                                    checked
                                      ? 'bg-[#E6F7EF]/45'
                                      : 'hover:bg-[#FAF8F2]'
                                  }`}
                                >
                                  <td className="py-2 pl-4 pr-2">
                                    <input
                                      type="checkbox"
                                      aria-label={`Select ${row.id}`}
                                      checked={checked}
                                      onChange={() => toggleSelectRow(row.id)}
                                      className="w-4 h-4 rounded accent-[#0C291E]"
                                    />
                                  </td>
                                  <td className="py-2 px-3 whitespace-nowrap">
                                    <p className="font-mono font-bold text-[#0C291E]">
                                      {row.id}
                                    </p>
                                    <p className="text-[11px] text-[#446155]">
                                      {row.tripId} · {row.date}
                                    </p>
                                  </td>
                                  <td className="py-2 px-3">
                                    <p className="font-semibold text-[#0C291E] whitespace-nowrap">
                                      {row.minterName}
                                    </p>
                                    <p className="text-[11px] text-[#446155] whitespace-nowrap">
                                      {row.zone} · Rider {row.riderName}
                                    </p>
                                  </td>
                                  <td className="py-2 px-3">
                                    <ItemStatusChip status={row.itemStatus} />
                                  </td>
                                  <td className="py-2 px-3">
                                    <MoneyStatusChip status={row.moneyStatus} />
                                  </td>
                                  <td className="py-2 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                                    <span
                                      className={
                                        row.varianceFlag
                                          ? 'font-bold text-[#8C5200]'
                                          : 'font-semibold text-[#0C291E]'
                                      }
                                    >
                                      {row.hubKg.toFixed(2)} kg
                                    </span>
                                  </td>
                                  <td className="py-2 px-3 text-right font-mono font-bold text-[#0C291E] tabular-nums whitespace-nowrap">
                                    {formatKes(row.amountKes)}
                                  </td>
                                  <td className="py-2 pl-3 pr-4 text-right whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => setDrawerRowId(row.id)}
                                      className="px-2.5 py-1 rounded-lg bg-[#F2EFE6] hover:bg-[#E2DDD0] text-[11px] font-bold text-[#0C291E]"
                                    >
                                      Inspect
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* PAGINATION BAR */}
                      <div className="px-4 py-2.5 border-t border-[#E2DDD0] bg-[#FAF8F2]/60 flex flex-wrap items-center justify-between gap-3 text-xs text-[#446155]">
                        <div className="flex items-center gap-2">
                          <span className="tabular-nums">
                            Showing {(safePage - 1) * pageSize + 1}–
                            {Math.min(safePage * pageSize, filteredRows.length)} of{' '}
                            {filteredRows.length} pickups
                          </span>
                          <select
                            aria-label="Rows per page"
                            value={pageSize}
                            onChange={(e) => {
                              setPageSize(Number(e.target.value));
                              setPage(1);
                            }}
                            className="h-7 px-2 rounded-md bg-white border border-[#E2DDD0] text-[11px] font-semibold text-[#0C291E]"
                          >
                            <option value={5}>5 / page</option>
                            <option value={10}>10 / page</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            aria-label="Previous page"
                            className="h-8 w-8 rounded-lg border border-[#E2DDD0] bg-white flex items-center justify-center disabled:opacity-40"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          {Array.from({length: totalPages}).map((_, i) => {
                            const pNum = i + 1;
                            return (
                              <button
                                key={pNum}
                                type="button"
                                onClick={() => setPage(pNum)}
                                className={`h-8 min-w-[32px] px-2 rounded-lg text-xs font-bold tabular-nums ${
                                  safePage === pNum
                                    ? 'bg-[#0C291E] text-white'
                                    : 'bg-white border border-[#E2DDD0] text-[#0C291E]'
                                }`}
                              >
                                {pNum}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            aria-label="Next page"
                            className="h-8 w-8 rounded-lg border border-[#E2DDD0] bg-white flex items-center justify-center disabled:opacity-40"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* LIVE OVERLAY 1: MODAL (inside 1440px console window) */}
          {modalOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="console-modal-title"
              className="absolute inset-0 z-40 bg-[#0C291E]/55 flex items-center justify-center p-4"
            >
              <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2DDD0] shadow-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#0D7A52]">M-Pesa confirmation</p>
                    <h3
                      id="console-modal-title"
                      className="font-display text-lg font-bold text-[#0C291E] mt-0.5"
                    >
                      Send KES 41,250 to 13 Minters and KES 1,140 to Otieno?
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    aria-label="Close modal"
                    className="w-8 h-8 rounded-lg bg-[#FAF8F2] text-[#446155] flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#446155]">Minter payouts (13 clean)</span>
                    <span className="font-mono font-bold text-[#0C291E] tabular-nums">
                      KES 41,250
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#446155]">Rider fee (Kevin Otieno)</span>
                    <span className="font-mono font-bold text-[#0C291E] tabular-nums">
                      KES 1,140
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E2DDD0]">
                    <span className="font-bold text-[#0C291E]">M-Pesa float balance</span>
                    <span className="font-mono font-bold text-[#0D6E48] tabular-nums">
                      KES 186,400 → KES 144,010
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="min-h-[40px] px-4 rounded-xl border border-[#E2DDD0] text-xs font-semibold text-[#446155]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      setToastMsg('M-Pesa payout batch ECM-PAY-904 sent · KES 42,390');
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold"
                  >
                    Confirm &amp; send via M-Pesa
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* LIVE OVERLAY 2: SIDE DRAWER (inside 1440px console window) */}
          {drawerRowId && (
            <div
              role="dialog"
              aria-modal="true"
              className="absolute inset-0 z-40 bg-[#0C291E]/45 flex justify-end"
            >
              <div className="w-full max-w-md bg-white h-full border-l border-[#E2DDD0] shadow-2xl flex flex-col justify-between p-5 overflow-y-auto">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E2DDD0]">
                    <div>
                      <p className="text-xs font-mono text-[#446155]">
                        {drawerRow.id} · {drawerRow.tripId}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#0C291E]">
                        {drawerRow.minterName} · {drawerRow.zone}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDrawerRowId(null)}
                      aria-label="Close inspection drawer"
                      className="w-8 h-8 rounded-lg bg-[#FAF8F2] text-[#446155] flex items-center justify-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <ItemStatusChip status={drawerRow.itemStatus} />
                    <MoneyStatusChip status={drawerRow.moneyStatus} />
                  </div>

                  <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3.5 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-[11px] text-[#446155]">Rider scale</p>
                      <p className="font-mono font-bold text-[#0C291E] tabular-nums mt-0.5">
                        {drawerRow.riderKg.toFixed(2)} kg
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#446155]">Hub scale</p>
                      <p className="font-mono font-bold text-[#8C5200] tabular-nums mt-0.5">
                        {drawerRow.hubKg.toFixed(2)} kg
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-[#446155]">Payout</p>
                      <p className="font-mono font-bold text-[#0C291E] tabular-nums mt-0.5">
                        {formatKes(drawerRow.amountKes)}
                      </p>
                    </div>
                  </div>

                  {drawerRow.varianceFlag && (
                    <div className="rounded-xl bg-[#FFF5D6] border border-[#F0C875] p-3 text-xs text-[#8C5200] font-medium">
                      {drawerRow.varianceFlag}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#0C291E] mb-1">
                      Ops decision note (required for Hold or Reject)
                    </label>
                    <textarea
                      rows={3}
                      value={drawerReason}
                      onChange={(e) => setDrawerReason(e.target.value)}
                      className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF8F2] p-3 text-xs text-[#0C291E] focus:outline-none focus:border-[#0C291E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#E2DDD0]">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerRowId(null);
                      setToastMsg(`Approved ${drawerRow.id} · ${formatKes(drawerRow.amountKes)}`);
                    }}
                    className="min-h-[42px] rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerRowId(null);
                      setToastMsg(`Held ${drawerRow.id}: ${drawerReason}`);
                    }}
                    className="min-h-[42px] rounded-xl bg-[#FFF5D6] text-[#8C5200] text-xs font-bold"
                  >
                    Hold
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerRowId(null);
                      setToastMsg(`Rejected ${drawerRow.id}: ${drawerReason}`);
                    }}
                    className="min-h-[42px] rounded-xl bg-[#FDECEC] text-[#B42318] text-xs font-bold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* LIVE OVERLAY 3: TOAST NOTIFICATION */}
          {toastMsg && (
            <div
              role="status"
              className="absolute bottom-4 right-4 z-30 max-w-md rounded-xl bg-[#0C291E] text-white px-4 py-3 shadow-xl border border-[#235440] flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="w-4 h-4 text-[#2EE59D] shrink-0" aria-hidden="true" />
                <span className="font-medium">{toastMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setToastMsg(null)}
                className="text-xs font-bold text-[#2EE59D] shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================
          PART 2: FOUNDATIONS — COLOUR TOKENS & TYPE SCALE
         =================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Colour Tokens (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C291E]">
              02. Colour tokens
            </h2>
            <p className="text-xs text-[#446155] mt-0.5">
              Shared with the Mint Ledger mobile palette — 60% Warm Chalk neutral field, 30% white/hairline structure, 10% Fresh Mint &amp; Harvest Gold action accents.
            </p>
          </div>

          <div className="space-y-4">
            {COLOUR_GROUPS.map((grp) => (
              <div key={grp.group} className="space-y-2">
                <p className="text-xs font-bold text-[#0C291E]">{grp.group}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {grp.tokens.map((t) => (
                    <div
                      key={t.token}
                      className="rounded-xl border border-[#E2DDD0] overflow-hidden bg-[#FAF8F2]"
                    >
                      <div
                        className="h-11 px-3 flex items-end justify-between pb-1.5"
                        style={{backgroundColor: t.hex, color: t.text}}
                      >
                        <span className="font-mono text-[10px] font-bold">{t.token}</span>
                        <span className="font-mono text-[10px] tabular-nums">{t.hex}</span>
                      </div>
                      <div className="p-2.5 bg-white">
                        <p className="text-xs font-bold text-[#0C291E]">{t.name}</p>
                        <p className="text-[11px] text-[#446155] mt-0.5 leading-snug">
                          {t.usage}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Type Scale (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C291E]">
              03. Type scale
            </h2>
            <p className="text-xs text-[#446155] mt-0.5">
              Outfit (display), Plus Jakarta Sans (dense UI &amp; prose), JetBrains Mono (IDs, kg, KES).
            </p>
          </div>

          <div className="divide-y divide-[#ECE8DD]">
            <div className="pb-3">
              <p className="font-mono text-[11px] text-[#446155]">
                KPI Display · Outfit Bold 32px · tabular-nums
              </p>
              <p className="font-display text-[32px] font-bold text-[#0C291E] leading-tight tabular-nums mt-0.5">
                KES 41,250
              </p>
            </div>
            <div className="py-3">
              <p className="font-mono text-[11px] text-[#446155]">
                Console H1 · Outfit Bold 24px
              </p>
              <p className="font-display text-2xl font-bold text-[#0C291E] mt-0.5">
                Nairobi Payout Queue
              </p>
            </div>
            <div className="py-3">
              <p className="font-mono text-[11px] text-[#446155]">
                Section H2 · Outfit SemiBold 18px
              </p>
              <p className="font-display text-lg font-semibold text-[#0C291E] mt-0.5">
                Wed 4 Dec · Ruaka Hub Check
              </p>
            </div>
            <div className="py-3">
              <p className="font-mono text-[11px] text-[#446155]">
                Dense Table &amp; Form · Plus Jakarta Sans 13px / 14px
              </p>
              <p className="text-[13px] text-[#0C291E] leading-relaxed mt-0.5">
                Mwangi Njoroge · Gate B near Quickmart · 13 clean pickups ready for transfer
              </p>
            </div>
            <div className="pt-3">
              <p className="font-mono text-[11px] text-[#446155]">
                Ledger Monospace · JetBrains Mono 12px · tabular-nums
              </p>
              <p className="font-mono text-xs text-[#0C291E] tabular-nums mt-1">
                EM-1035 · ECM-TG-5B8WL4 · 11.40 kg → 9.80 kg · +254 734 551 209
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          PART 3: BUTTONS & FORM FIELDS
         =================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Buttons (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C291E]">
              04. Buttons &amp; dual status chips
            </h2>
            <p className="text-xs text-[#446155] mt-0.5">
              Compact 36–40px desktop control heights with clear contrast and distinct item vs. money chip tokens.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setToastMsg('Primary action clicked')}
              className="min-h-[40px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Primary · Approve trip</span>
            </button>

            <button
              type="button"
              className="min-h-[40px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-bold whitespace-nowrap"
            >
              Forest · Confirm batch
            </button>

            <button
              type="button"
              className="min-h-[40px] px-4 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] text-[#0C291E] text-xs font-semibold whitespace-nowrap"
            >
              Secondary · Export
            </button>

            <button
              type="button"
              className="min-h-[40px] px-4 rounded-xl bg-[#FFF5D6] text-[#8C5200] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <PauseCircle className="w-4 h-4" aria-hidden="true" />
              <span>Hold payout</span>
            </button>

            <button
              type="button"
              className="min-h-[40px] px-4 rounded-xl bg-[#FDECEC] text-[#B42318] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <XCircle className="w-4 h-4" aria-hidden="true" />
              <span>Reject</span>
            </button>

            <button
              type="button"
              disabled
              className="min-h-[40px] px-4 rounded-xl bg-[#E6E2D6] text-[#788A82] text-xs font-semibold cursor-not-allowed whitespace-nowrap"
            >
              Disabled
            </button>

            <button
              type="button"
              onClick={() => setSpecimenLoadingBtn((v) => !v)}
              className="min-h-[40px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>{specimenLoadingBtn ? 'Sending M-Pesa…' : 'Loading state'}</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#ECE8DD] space-y-3">
            <div>
              <p className="text-xs font-bold text-[#0C291E] mb-1.5">
                Item status chips (Where the items are)
              </p>
              <div className="flex flex-wrap gap-1.5">
                <ItemStatusChip status="Scheduled" />
                <ItemStatusChip status="In transit" />
                <ItemStatusChip status="Received at hub" />
                <ItemStatusChip status="Checked" />
                <ItemStatusChip status="Completed" />
                <ItemStatusChip status="Missed" />
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-[#0C291E] mb-1.5">
                Payment status chips (Where the money is)
              </p>
              <div className="flex flex-wrap gap-1.5">
                <MoneyStatusChip status="Awaiting hub check" />
                <MoneyStatusChip status="Ready for approval" />
                <MoneyStatusChip status="On hold" />
                <MoneyStatusChip status="Paid" />
                <MoneyStatusChip status="Payout failed" />
              </div>
            </div>
          </div>
        </div>

        {/* Form Fields (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C291E]">
              05. Form fields
            </h2>
            <p className="text-xs text-[#446155] mt-0.5">
              High-contrast inputs with inline Kenyan phone prefixes, numeric unit suffixes, dropdowns, and validation messages.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Standard Text Input */}
            <div>
              <label className="block text-xs font-semibold text-[#0C291E] mb-1">
                Hub location / Zone
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#446155] absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={specimenZone}
                  onChange={(e) => setSpecimenZone(e.target.value)}
                  className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] text-xs font-medium text-[#0C291E] appearance-none"
                >
                  <option>Ruaka · Wed &amp; Sat</option>
                  <option>Westlands · Wed &amp; Sat</option>
                  <option>Kasarani · Wed &amp; Sat</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#446155] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* +254 M-Pesa Number */}
            <div>
              <label className="block text-xs font-semibold text-[#0C291E] mb-1">
                M-Pesa phone (+254 prefix)
              </label>
              <div className="flex items-center h-10 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] overflow-hidden">
                <span className="px-3 h-full flex items-center bg-[#F2EFE6] border-r border-[#E2DDD0] font-mono text-xs font-bold text-[#0C291E]">
                  +254
                </span>
                <input
                  type="tel"
                  value={specimenPhone}
                  onChange={(e) => setSpecimenPhone(e.target.value)}
                  className="flex-1 px-3 bg-transparent font-mono text-xs text-[#0C291E] focus:outline-none"
                />
              </div>
            </div>

            {/* Weight Input with Error State */}
            <div>
              <label className="block text-xs font-semibold text-[#0C291E] mb-1">
                Hub bench scale weight (validation example)
              </label>
              <div
                className={`flex items-center h-10 rounded-xl border overflow-hidden ${
                  specimenWeightInvalid
                    ? 'bg-[#FDECEC] border-[#B42318]'
                    : 'bg-[#FAF8F2] border-[#E2DDD0]'
                }`}
              >
                <input
                  type="text"
                  inputMode="decimal"
                  value={specimenWeight}
                  onChange={(e) => setSpecimenWeight(e.target.value)}
                  className="flex-1 px-3 bg-transparent font-mono text-xs font-bold text-[#0C291E] tabular-nums focus:outline-none"
                />
                <span className="px-3 h-full flex items-center bg-[#F2EFE6] border-l border-[#E2DDD0] font-mono text-xs font-bold text-[#0C291E]">
                  kg
                </span>
              </div>
              {specimenWeightInvalid ? (
                <p className="text-[11px] font-semibold text-[#B42318] mt-1">
                  Enter a weight greater than 0.00 kg to unlock M-Pesa approval.
                </p>
              ) : (
                <p className="text-[11px] text-[#0D7A52] mt-1">
                  Weight logged within 5% tolerance.
                </p>
              )}
            </div>

            {/* Toggle Switch */}
            <div className="flex flex-col justify-center">
              <label className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] px-3.5 py-2.5 cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-[#0C291E]">
                    Flag variances over 5%
                  </p>
                  <p className="text-[11px] text-[#446155]">
                    Hold payout automatically on hub mismatch
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={specimenAutoApprove}
                  onClick={() => setSpecimenAutoApprove((v) => !v)}
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                    specimenAutoApprove ? 'bg-[#0C291E]' : 'bg-[#D4CEC2]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-[#2EE59D] transition-transform ${
                      specimenAutoApprove ? 'translate-x-4' : 'translate-x-0 bg-white'
                    }`}
                  />
                </button>
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          PART 4: STATIC SPECIMEN CARDS — MODAL, DRAWER, TOAST, EMPTY, SKELETON
         =================================================================== */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0C291E]">
            06. Overlays &amp; system states
          </h2>
          <p className="text-xs text-[#446155] mt-0.5">
            Side-by-side specimens for modal confirmation, slide-over inspection drawer, toast, skeleton loading, and empty state.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {/* Specimen 1: Toast + Modal preview */}
          <div className="rounded-2xl bg-white border border-[#E2DDD0] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="text-xs font-bold text-[#0C291E]">Toast &amp; Modal card</p>
              <div className="rounded-xl bg-[#0C291E] text-white px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 truncate">
                  <CheckCircle2 className="w-4 h-4 text-[#2EE59D] shrink-0" />
                  <span className="truncate">Sent KES 41,250 to 13 Minters</span>
                </span>
                <span className="text-[#2EE59D] font-bold shrink-0">Undo</span>
              </div>

              <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF8F2] p-3.5 space-y-2">
                <p className="text-xs font-bold text-[#0C291E]">
                  Approve Ruaka Trip TRIP-1204?
                </p>
                <p className="text-[11px] text-[#446155]">
                  Sends KES 41,250 to 13 Minters and KES 1,140 to Otieno. Float: KES 186,400.
                </p>
                <div className="flex justify-end gap-2 pt-1">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E2DDD0] text-[11px] font-semibold">
                    Cancel
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#2EE59D] text-[#0C291E] text-[11px] font-bold">
                    Confirm
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="text-xs font-bold text-[#0D7A52] text-left hover:underline"
            >
              Launch interactive modal above
            </button>
          </div>

          {/* Specimen 2: Empty State */}
          <div className="rounded-2xl bg-white border border-[#E2DDD0] p-5 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#E6F7EF] text-[#0D6E48] flex items-center justify-center mb-3">
              <Package className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="font-display text-sm font-bold text-[#0C291E]">
              All payouts settled
            </p>
            <p className="text-xs text-[#446155] mt-1 max-w-[230px]">
              Next Nairobi hub intake opens Wed 4 Dec at 9:00 am across Ruaka and Westlands.
            </p>
            <button
              type="button"
              onClick={() => setTableViewState('empty')}
              className="mt-4 min-h-[36px] px-3.5 rounded-xl bg-[#F2EFE6] text-[#0C291E] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Preview in table</span>
            </button>
          </div>

          {/* Specimen 3: Skeleton Loading */}
          <div className="rounded-2xl bg-white border border-[#E2DDD0] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#0C291E]">Skeleton loading rows</p>
              <div className="space-y-2">
                {Array.from({length: 3}).map((_, i) => (
                  <div
                    key={i}
                    className="h-9 rounded-lg bg-[#FAF8F2] border border-[#ECE8DD] px-3 flex items-center justify-between gap-2"
                  >
                    <div className="h-3 w-16 rounded bg-[#E2DDD0]" />
                    <div className="h-4 w-20 rounded-md bg-[#E2DDD0]" />
                    <div className="h-3 w-12 rounded bg-[#E2DDD0]" />
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTableViewState('loading')}
              className="text-xs font-bold text-[#0D7A52] text-left hover:underline"
            >
              Preview skeleton in table
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
