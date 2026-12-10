import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  FileText,
  Lock,
  MapPin,
  Printer,
  QrCode,
  Recycle,
  Scale,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import {EcoMintLogoMark} from './EcoMintIllustrations';

export type ItemCategory = 'phone' | 'laptop' | 'drive' | 'appliance' | 'bulk';
export type GradeDestination = 'Refurbish' | 'Parts' | 'Recycle';
export type GapDisposition = 'pending' | 'acknowledged' | 'escalated' | 'resolved';

export interface HubInventoryRecord {
  id: string;
  tag: string;
  item: string;
  category: ItemCategory;
  minter: string;
  minterPhone: string;
  zone: string;
  tripId: string;
  riderName: string;
  riderKg: number;
  hubKg: number | null;
  intakeStatus: 'pending' | 'matched' | 'weight-flag' | 'mismatch' | 'missing';
  intakeFlagDetail?: string;
  doorstepQuoteKes: number;
  bookedAt: string;
  doorstepWeighedAt: string;
  hubReceivedAt: string | null;
  bookingConditionNote: string;
  // Grading
  gradingStatus: 'awaiting' | 'graded';
  finalCondition: string;
  destination: GradeDestination;
  requiresDataWipe: boolean;
  dataWiped: boolean;
  wipedBy: string;
  wipedAt: string;
  binLocation: string;
  gradedBy: string | null;
  gradedAt: string | null;
  // Outbound
  outboundBatchId: string | null;
}

export interface OutboundBatchRecord {
  id: string;
  title: string;
  destinationType: GradeDestination;
  receivingParty: string;
  receivingAddress: string;
  vehiclePlate: string;
  sealNumber: string;
  itemIds: string[];
  totalKg: number;
  status: 'Ready' | 'Dispatched';
  createdAt: string;
  dispatchedAt: string | null;
}

export interface HubGapItem {
  id: string;
  tag: string;
  title: string;
  detail: string;
  severity: 'high' | 'medium';
  source: string;
}

const CONDITION_OPTIONS = [
  'Grade A · Powers on, clean screen & body',
  'Grade B · Powers on, minor wear / scratches',
  'Grade C · Powers on, weak battery / fault',
  "Doesn't power on · Intact housing",
  'Cracked screen / Damaged chassis',
  'Non-working · Scrap & metal recovery',
];

const BIN_PRESETS: Record<GradeDestination, string[]> = {
  Refurbish: ['BIN-REF-A1', 'BIN-REF-A2', 'SHELF-A3'],
  Parts: ['BIN-PTS-B1', 'BIN-PTS-B2', 'SHELF-B4'],
  Recycle: ['BIN-REC-C1', 'BIN-REC-C2', 'CAGE-C3'],
};

const RECEIVING_PARTIES: {
  name: string;
  address: string;
  type: GradeDestination;
}[] = [
  {
    name: 'Kijani Refurbish Lab Ltd',
    address: 'Enterprise Rd, Industrial Area, Nairobi',
    type: 'Refurbish',
  },
  {
    name: 'Safari Spares Collective',
    address: 'Ngara Electronics Yard, Nairobi',
    type: 'Parts',
  },
  {
    name: 'WEEE Centre Kenya (NEMA #0412)',
    address: 'Utawala Recycling Park, Nairobi',
    type: 'Recycle',
  },
];

function BookingPhotoIllustration({
  category,
  item,
  tag,
  conditionNote,
}: {
  category: ItemCategory;
  item: string;
  tag: string;
  conditionNote: string;
}) {
  return (
    <div className="rounded-xl overflow-hidden border border-[#E2DDD0] bg-[#FAF8F2]">
      <svg
        viewBox="0 0 320 176"
        className="w-full h-36 object-cover block"
        role="img"
        aria-label={`Minter booking photo of ${item}`}
      >
        {/* Warm wooden / table surface backdrop */}
        <rect width="320" height="176" fill="#EDE7DA" />
        <path d="M0 124 L320 110 L320 176 L0 176 Z" fill="#DFD5C3" />
        <rect x="20" y="18" width="280" height="140" rx="12" fill="#F7F4EC" opacity="0.55" />

        {category === 'phone' && (
          <g transform="translate(115, 22)">
            <rect x="0" y="0" width="90" height="132" rx="14" fill="#182C24" />
            <rect x="6" y="10" width="78" height="110" rx="8" fill="#2EE59D" opacity="0.22" />
            <rect x="12" y="20" width="66" height="86" rx="5" fill="#FFFFFF" />
            <circle cx="45" cy="6" r="2.5" fill="#446155" />
            <rect x="20" y="34" width="50" height="8" rx="3" fill="#0C291E" opacity="0.8" />
            <rect x="20" y="48" width="38" height="6" rx="2" fill="#5A7569" opacity="0.6" />
            <circle cx="45" cy="84" r="12" fill="#2EE59D" opacity="0.7" />
          </g>
        )}

        {category === 'laptop' && (
          <g transform="translate(68, 30)">
            <rect x="18" y="0" width="148" height="88" rx="7" fill="#182C24" />
            <rect x="25" y="7" width="134" height="72" rx="3" fill="#EAF9F1" />
            <rect x="36" y="18" width="72" height="10" rx="3" fill="#0C291E" opacity="0.75" />
            <rect x="36" y="34" width="108" height="6" rx="2" fill="#5A7569" opacity="0.45" />
            <rect x="36" y="45" width="90" height="6" rx="2" fill="#5A7569" opacity="0.35" />
            <polygon points="8,90 176,90 190,114 -6,114" fill="#354C42" />
            <rect x="72" y="100" width="40" height="9" rx="2" fill="#1D2E27" />
          </g>
        )}

        {category === 'drive' && (
          <g transform="translate(86, 36)">
            <rect x="0" y="0" width="148" height="96" rx="10" fill="#233830" />
            <rect x="14" y="14" width="120" height="68" rx="6" fill="#FAF8F2" />
            <circle cx="46" cy="48" r="22" fill="#D5F9EA" stroke="#0C291E" strokeWidth="2" />
            <circle cx="46" cy="48" r="6" fill="#0C291E" />
            <rect x="80" y="28" width="42" height="8" rx="3" fill="#0C291E" />
            <rect x="80" y="42" width="34" height="6" rx="2" fill="#5A7569" />
            <rect x="80" y="54" width="28" height="6" rx="2" fill="#0D7A52" />
          </g>
        )}

        {(category === 'appliance' || category === 'bulk') && (
          <g transform="translate(76, 32)">
            <rect x="0" y="8" width="168" height="102" rx="10" fill="#FFFFFF" stroke="#0C291E" strokeWidth="2.5" />
            <rect x="14" y="22" width="104" height="74" rx="5" fill="#1F362D" />
            <rect x="22" y="30" width="46" height="58" rx="3" fill="#2EE59D" opacity="0.22" />
            <rect x="130" y="24" width="24" height="14" rx="3" fill="#2EE59D" />
            <circle cx="142" cy="54" r="7" fill="#0C291E" />
            <circle cx="142" cy="76" r="7" fill="#F5B700" />
          </g>
        )}

        {/* Camera timestamp stamp */}
        <rect x="12" y="146" width="142" height="20" rx="5" fill="#0C291E" opacity="0.82" />
        <text x="20" y="160" fill="#2EE59D" fontSize="9.5" fontFamily="monospace" fontWeight="700">
          {tag} · APP PHOTO
        </text>
      </svg>
      <div className="px-3.5 py-2.5 bg-white border-t border-[#E2DDD0] flex items-center justify-between gap-2 text-xs">
        <span className="text-[#446155] truncate">{conditionNote}</span>
        <span className="font-mono font-semibold text-[#0D7A52] shrink-0">
          Verified EXIF
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
   1. GRADING QUEUE VIEW
   ============================================================================ */
export function GradingQueueView({
  items,
  initialTag,
  onSaveGrade,
  onLookupItem,
}: {
  items: HubInventoryRecord[];
  initialTag?: string;
  onSaveGrade: (
    itemId: string,
    payload: {
      finalCondition: string;
      destination: GradeDestination;
      dataWiped: boolean;
      wipedBy: string;
      wipedAt: string;
      binLocation: string;
    }
  ) => void;
  onLookupItem: (tag: string) => void;
}) {
  const [filter, setFilter] = useState<'awaiting' | 'wipe-pending' | 'graded' | 'all'>('awaiting');
  const [searchQuery, setSearchQuery] = useState('');

  const gradeableItems = useMemo(
    () => items.filter((it) => it.intakeStatus !== 'missing' && it.intakeStatus !== 'pending'),
    [items]
  );

  const filteredQueue = useMemo(() => {
    return gradeableItems.filter((it) => {
      const q = searchQuery.trim().toLowerCase();
      if (
        q &&
        !it.tag.toLowerCase().includes(q) &&
        !it.item.toLowerCase().includes(q) &&
        !it.minter.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (filter === 'awaiting') return it.gradingStatus === 'awaiting';
      if (filter === 'wipe-pending') return it.requiresDataWipe && !it.dataWiped;
      if (filter === 'graded') return it.gradingStatus === 'graded';
      return true;
    });
  }, [gradeableItems, filter, searchQuery]);

  const [selectedId, setSelectedId] = useState<string>(() => {
    const firstUngraded = gradeableItems.find((i) => i.gradingStatus === 'awaiting');
    return firstUngraded?.id ?? gradeableItems[0]?.id ?? '';
  });

  const selectedItem =
    gradeableItems.find((i) => i.id === selectedId) ??
    filteredQueue[0] ??
    gradeableItems[0];

  // Form draft keyed when switching items
  const [draftCondition, setDraftCondition] = useState(
    selectedItem?.finalCondition ?? CONDITION_OPTIONS[0]
  );
  const [draftDest, setDraftDest] = useState<GradeDestination>(
    selectedItem?.destination ?? 'Refurbish'
  );
  const [draftWiped, setDraftWiped] = useState<boolean>(
    selectedItem?.dataWiped ?? false
  );
  const [draftWipedBy, setDraftWipedBy] = useState<string>(
    selectedItem?.wipedBy || 'Achieng Omondi'
  );
  const [draftWipedAt, setDraftWipedAt] = useState<string>(
    selectedItem?.wipedAt || '10 Dec 2026 · 10:28 EAT'
  );
  const [draftBin, setDraftBin] = useState<string>(
    selectedItem?.binLocation || 'BIN-REF-A1'
  );
  const [wipeError, setWipeError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const selectQueueItem = (item: HubInventoryRecord) => {
    setSelectedId(item.id);
    setDraftCondition(item.finalCondition);
    setDraftDest(item.destination);
    setDraftWiped(item.dataWiped);
    setDraftWipedBy(item.wipedBy || 'Achieng Omondi');
    setDraftWipedAt(item.wipedAt || '10 Dec 2026 · 10:28 EAT');
    setDraftBin(item.binLocation);
    setWipeError(null);
  };

  useEffect(() => {
    if (!initialTag) return;
    const target = gradeableItems.find(
      (i) => i.tag.toLowerCase() === initialTag.toLowerCase()
    );
    if (target) {
      selectQueueItem(target);
      if (target.gradingStatus === 'graded') {
        setFilter('all');
      }
    }
  }, [initialTag]);

  const counts = useMemo(() => {
    const awaiting = gradeableItems.filter((i) => i.gradingStatus === 'awaiting').length;
    const wipePending = gradeableItems.filter(
      (i) => i.requiresDataWipe && !i.dataWiped
    ).length;
    const graded = gradeableItems.filter((i) => i.gradingStatus === 'graded').length;
    return {awaiting, wipePending, graded, total: gradeableItems.length};
  }, [gradeableItems]);

  const handleSubmitGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    if (selectedItem.requiresDataWipe) {
      if (!draftWiped) {
        setWipeError(
          'Required for phones, laptops & drives: confirm Data wiped before assigning a bin.'
        );
        return;
      }
      if (!draftWipedBy.trim() || !draftWipedAt.trim()) {
        setWipeError('Enter who wiped the device and the wipe timestamp.');
        return;
      }
    }

    onSaveGrade(selectedItem.id, {
      finalCondition: draftCondition,
      destination: draftDest,
      dataWiped: selectedItem.requiresDataWipe ? draftWiped : true,
      wipedBy: selectedItem.requiresDataWipe ? draftWipedBy.trim() : 'Not applicable',
      wipedAt: selectedItem.requiresDataWipe ? draftWipedAt.trim() : '—',
      binLocation: draftBin.trim() || BIN_PRESETS[draftDest][0],
    });

    setWipeError(null);
    setSavedToast(
      `Graded ${selectedItem.tag} (${selectedItem.item}) → ${draftDest} · ${draftBin}`
    );

    const nextUngraded = gradeableItems.find(
      (i) => i.id !== selectedItem.id && i.gradingStatus === 'awaiting'
    );
    if (nextUngraded) {
      selectQueueItem(nextUngraded);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-1">
          <p className="text-xs font-semibold text-[#446155]">Items awaiting grading</p>
          <p className="font-display text-3xl font-bold text-[#0C291E] tabular-nums">
            {counts.awaiting} items
          </p>
          <p className="text-xs text-[#5A7569]">Checked in at bay scale</p>
        </div>

        <div className="rounded-2xl bg-[#FFF5DF] border border-[#F3D89A] p-5 space-y-1">
          <p className="text-xs font-semibold text-[#8C5200]">
            Data wipe required (Phones / Laptops / Drives)
          </p>
          <p className="font-display text-3xl font-bold text-[#8C5200] tabular-nums">
            {counts.wipePending} pending
          </p>
          <p className="text-xs text-[#8C5200]">
            Cannot bin until wipe who &amp; when logged
          </p>
        </div>

        <div className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] p-5 space-y-1">
          <p className="text-xs font-semibold text-[#0D6E48]">Graded &amp; binned today</p>
          <p className="font-display text-3xl font-bold text-[#0D6E48] tabular-nums">
            {counts.graded} ready
          </p>
          <p className="text-xs text-[#0D6E48]">Available for outbound batching</p>
        </div>
      </div>

      {savedToast && (
        <div
          role="status"
          className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-3.5 flex items-center justify-between gap-3 text-sm text-[#0D6E48]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{savedToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setSavedToast(null)}
            aria-label="Dismiss grading notification"
            className="text-[#0D6E48] hover:opacity-75"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Split Workspace: Left Queue List | Right Grade Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Queue */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
          <div className="p-5 border-b border-[#ECE8DD] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#0C291E]">
                Grading bench queue
              </h2>
              <span className="font-mono text-xs font-semibold text-[#5A7569] tabular-nums">
                {filteredQueue.length} shown
              </span>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-[#5A7569] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by tag, gadget, or Minter..."
                className="w-full h-11 pl-10 pr-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-sm text-[#0C291E] placeholder:text-[#7A8C83] focus:outline-none focus:border-[#0C291E] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#F2EFE6]">
              {(
                [
                  {id: 'awaiting', label: `Awaiting (${counts.awaiting})`},
                  {id: 'wipe-pending', label: `Wipe req. (${counts.wipePending})`},
                  {id: 'graded', label: `Graded (${counts.graded})`},
                  {id: 'all', label: `All (${counts.total})`},
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    filter === t.id
                      ? 'bg-white text-[#0C291E] shadow-xs'
                      : 'text-[#446155] hover:text-[#0C291E]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#ECE8DD] max-h-[640px] overflow-y-auto">
            {filteredQueue.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-sm font-bold text-[#0C291E]">
                  No items match this queue filter
                </p>
                <p className="text-xs text-[#5A7569]">
                  Switch back to All or scan new items in Receive trip.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-2 min-h-[38px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-semibold"
                >
                  Show all items
                </button>
              </div>
            ) : (
              filteredQueue.map((row) => {
                const isSelected = selectedItem?.id === row.id;
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => selectQueueItem(row)}
                    className={`w-full text-left p-4 transition-colors flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#EAF9F1]'
                        : 'bg-white hover:bg-[#FAF8F2]'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-[#0C291E]">
                          {row.tag}
                        </span>
                        <span aria-hidden="true" className="text-[#9AA8A0]">
                          ·
                        </span>
                        <span className="capitalize text-[#5A7569]">
                          {row.category}
                        </span>
                        {row.requiresDataWipe && !row.dataWiped && (
                          <>
                            <span aria-hidden="true" className="text-[#9AA8A0]">
                              ·
                            </span>
                            <span className="font-semibold text-[#8C5200]">
                              Wipe required
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-bold text-[#0C291E] truncate">
                        {row.item}
                      </p>
                      <p className="text-xs text-[#446155] tabular-nums">
                        {row.minter} · {(row.hubKg ?? row.riderKg).toFixed(2)} kg
                      </p>
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <span
                        className={`inline-block text-xs font-bold ${
                          row.gradingStatus === 'graded'
                            ? 'text-[#0D6E48]'
                            : 'text-[#8C5200]'
                        }`}
                      >
                        {row.gradingStatus === 'graded' ? 'Graded' : 'Awaiting'}
                      </span>
                      <p className="font-mono text-[11px] text-[#5A7569]">
                        {row.gradingStatus === 'graded'
                          ? row.binLocation
                          : row.tripId}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT: Grade Panel */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-[#E2DDD0] p-6 lg:p-7">
          {selectedItem ? (
            <form onSubmit={handleSubmitGrade} className="space-y-6">
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#ECE8DD]">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#5A7569]">
                    <span className="font-mono font-bold text-[#0C291E]">
                      {selectedItem.tag}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{selectedItem.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Hub {(selectedItem.hubKg ?? selectedItem.riderKg).toFixed(2)} kg
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#0C291E] mt-1">
                    {selectedItem.item}
                  </h2>
                  <p className="text-xs text-[#446155] mt-1">
                    Minter: <strong className="text-[#0C291E]">{selectedItem.minter}</strong> · Zone {selectedItem.zone} · {selectedItem.tripId}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onLookupItem(selectedItem.tag)}
                  className="min-h-[40px] px-3.5 rounded-xl border border-[#D4CEC2] bg-[#FAF8F2] text-xs font-bold text-[#0C291E] hover:bg-[#F2EFE6] flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Search className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>View history</span>
                </button>
              </div>

              {/* 1. Final Condition */}
              <div className="space-y-2.5">
                <label className="block text-sm font-bold text-[#0C291E]">
                  1. Final physical condition
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CONDITION_OPTIONS.map((cond) => {
                    const active = draftCondition === cond;
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => setDraftCondition(cond)}
                        className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#0C291E] text-white border-[#0C291E]'
                            : 'bg-[#FAF8F2] text-[#0C291E] border-[#E2DDD0] hover:border-[#0C291E]/40'
                        }`}
                      >
                        {cond}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Destination (Refurbish / Parts / Recycle) */}
              <div className="space-y-2.5 pt-2 border-t border-[#ECE8DD]">
                <label className="block text-sm font-bold text-[#0C291E]">
                  2. Destination path
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        id: 'Refurbish' as const,
                        sub: 'Nairobi Lab resale',
                        Icon: Sparkles,
                      },
                      {
                        id: 'Parts' as const,
                        sub: 'Harvest boards & screens',
                        Icon: Wrench,
                      },
                      {
                        id: 'Recycle' as const,
                        sub: 'NEMA licensed smelter',
                        Icon: Recycle,
                      },
                    ] as const
                  ).map(({id, sub, Icon}) => {
                    const active = draftDest === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setDraftDest(id);
                          setDraftBin(BIN_PRESETS[id][0]);
                        }}
                        className={`min-h-[72px] p-4 rounded-xl border text-left transition-colors ${
                          active
                            ? 'bg-[#EAF9F1] border-[#0C291E] text-[#0C291E]'
                            : 'bg-[#FAF8F2] border-[#E2DDD0] text-[#0C291E] hover:border-[#0C291E]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold">{id}</span>
                          <Icon
                            className={`w-4 h-4 ${
                              active ? 'text-[#0D7A52]' : 'text-[#5A7569]'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-xs text-[#5A7569] mt-1">{sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Required Data Wiped Confirmation */}
              <div className="space-y-3 pt-2 border-t border-[#ECE8DD]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0C291E]">
                    3. Data wipe compliance
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      selectedItem.requiresDataWipe
                        ? draftWiped
                          ? 'text-[#0D6E48]'
                          : 'text-[#8C5200]'
                        : 'text-[#5A7569]'
                    }`}
                  >
                    {selectedItem.requiresDataWipe
                      ? draftWiped
                        ? 'Confirmed'
                        : 'Required for phones, laptops & drives'
                      : 'Not required (no user storage)'}
                  </span>
                </div>

                {selectedItem.requiresDataWipe ? (
                  <div
                    className={`rounded-xl border p-4 space-y-4 ${
                      wipeError
                        ? 'bg-[#FDECEC] border-[#B42318]'
                        : draftWiped
                          ? 'bg-[#EAF9F1] border-[#BCEAD5]'
                          : 'bg-[#FFF5DF] border-[#F3D89A]'
                    }`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftWiped}
                        onChange={(e) => {
                          setDraftWiped(e.target.checked);
                          if (e.target.checked) {
                            setWipeError(null);
                            if (!draftWipedAt) {
                              setDraftWipedAt('10 Dec 2026 · 10:28 EAT');
                            }
                          }
                        }}
                        className="mt-0.5 w-5 h-5 rounded accent-[#0C291E]"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#0C291E]">
                          Data wiped &amp; factory reset verified
                        </p>
                        <p className="text-xs text-[#446155] mt-0.5">
                          Mandatory before any phone, laptop, or drive leaves grading bench or enters an outbound batch.
                        </p>
                      </div>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="wipe-who-input"
                          className="block text-xs font-semibold text-[#0C291E] mb-1"
                        >
                          Wiped by (who)
                        </label>
                        <input
                          id="wipe-who-input"
                          type="text"
                          value={draftWipedBy}
                          onChange={(e) => setDraftWipedBy(e.target.value)}
                          placeholder="e.g. Achieng Omondi"
                          className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4CEC2] text-sm text-[#0C291E] focus:outline-none focus:border-[#0C291E]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="wipe-when-input"
                          className="block text-xs font-semibold text-[#0C291E] mb-1"
                        >
                          Wiped timestamp (when)
                        </label>
                        <input
                          id="wipe-when-input"
                          type="text"
                          value={draftWipedAt}
                          onChange={(e) => setDraftWipedAt(e.target.value)}
                          placeholder="e.g. 10 Dec 2026 · 10:28 EAT"
                          className="w-full h-11 px-3 rounded-xl bg-white border border-[#D4CEC2] font-mono text-xs text-[#0C291E] focus:outline-none focus:border-[#0C291E]"
                        />
                      </div>
                    </div>

                    {wipeError && (
                      <p className="text-xs font-bold text-[#B42318] flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{wipeError}</span>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 text-xs text-[#446155] flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#0D7A52] shrink-0" />
                    <span>
                      Appliances and bulk cables contain no personal user storage; data wipe log not required.
                    </span>
                  </div>
                )}
              </div>

              {/* 4. Bin / Shelf Location */}
              <div className="space-y-2.5 pt-2 border-t border-[#ECE8DD]">
                <label
                  htmlFor="grade-bin-input"
                  className="block text-sm font-bold text-[#0C291E]"
                >
                  4. Bin / shelf location
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {BIN_PRESETS[draftDest].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDraftBin(preset)}
                      className={`min-h-[38px] px-3.5 rounded-xl font-mono text-xs font-bold border transition-colors ${
                        draftBin === preset
                          ? 'bg-[#0C291E] text-[#2EE59D] border-[#0C291E]'
                          : 'bg-[#FAF8F2] text-[#0C291E] border-[#D4CEC2] hover:border-[#0C291E]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                  <input
                    id="grade-bin-input"
                    type="text"
                    value={draftBin}
                    onChange={(e) => setDraftBin(e.target.value.toUpperCase())}
                    placeholder="BIN-REF-A1"
                    className="flex-1 min-w-[160px] h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] font-mono text-sm font-bold text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="pt-4 border-t border-[#ECE8DD] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#5A7569]">
                  {selectedItem.gradingStatus === 'graded'
                    ? `Last graded by ${selectedItem.gradedBy} (${selectedItem.gradedAt})`
                    : 'Saving moves item into outbound-ready stock.'}
                </p>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold hover:brightness-95 transition-all flex items-center gap-2 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {selectedItem.gradingStatus === 'graded'
                      ? 'Update grade & bin'
                      : 'Save grade & assign bin'}
                  </span>
                </button>
              </div>
            </form>
          ) : null}
        </section>
      </div>
    </div>
  );
}

/* ============================================================================
   2. ITEM LOOKUP VIEW (Search by Tag + Full Provenance Timeline)
   ============================================================================ */
export function ItemLookupView({
  items,
  batches,
  initialTag,
  onOpenInGrading,
}: {
  items: HubInventoryRecord[];
  batches: OutboundBatchRecord[];
  initialTag?: string;
  onOpenInGrading: (tag: string) => void;
}) {
  const [query, setQuery] = useState(initialTag || 'ECM-TG-8H2KQ9');
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  const normalized = query.trim().toLowerCase();
  const matchedItem = useMemo(() => {
    if (!normalized) return items[0];
    return (
      items.find((i) => i.tag.toLowerCase() === normalized) ??
      items.find(
        (i) =>
          i.tag.toLowerCase().includes(normalized) ||
          i.item.toLowerCase().includes(normalized) ||
          i.minter.toLowerCase().includes(normalized)
      )
    );
  }, [items, normalized]);

  const itemBatch = useMemo(
    () =>
      matchedItem?.outboundBatchId
        ? batches.find((b) => b.id === matchedItem.outboundBatchId)
        : undefined,
    [batches, matchedItem]
  );

  const diffPct =
    matchedItem && matchedItem.hubKg !== null && matchedItem.riderKg > 0
      ? ((matchedItem.hubKg - matchedItem.riderKg) / matchedItem.riderKg) * 100
      : null;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Search Bar & Quick Tag Chips */}
      <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0C291E]">
              Item lookup &amp; full custody timeline
            </h2>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Scan a barcode tag or type a tag code to audit from Minter photo to outbound manifest
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#0D7A52]">
            {items.length} indexed tags
          </span>
        </div>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <QrCode
              className="w-5 h-5 text-[#0D7A52] absolute left-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Scan or enter tag e.g. ECM-TG-8H2KQ9"
              className="w-full h-13 pl-12 pr-4 rounded-xl bg-[#FAF8F2] border-2 border-[#0C291E] font-mono text-base font-bold text-[#0C291E] focus:outline-none focus:bg-white"
            />
          </div>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="h-13 px-5 rounded-xl border border-[#D4CEC2] bg-[#FAF8F2] text-sm font-bold text-[#0C291E] hover:bg-[#F2EFE6] whitespace-nowrap"
          >
            Clear
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#5A7569] font-semibold">Quick lookup:</span>
          {[
            'ECM-TG-8H2KQ9',
            'ECM-TG-3R7VN1',
            'ECM-TG-5B8WL4',
            'ECM-TG-9K4MP2',
            'ECM-TG-3C5HN6',
            'ECM-TG-6X4LP1',
          ].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(tag)}
              className={`min-h-[34px] px-3 rounded-lg font-mono font-bold border transition-colors ${
                matchedItem?.tag === tag
                  ? 'bg-[#0C291E] text-[#2EE59D] border-[#0C291E]'
                  : 'bg-[#FAF8F2] text-[#0C291E] border-[#E2DDD0] hover:border-[#0C291E]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {!matchedItem ? (
        <section className="rounded-2xl bg-white border border-[#E2DDD0] p-10 text-center space-y-3">
          <p className="font-display text-xl font-bold text-[#0C291E]">
            No tag matching &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-[#5A7569]">
            Check the printed QR tag code or pick one of the recent hub tags above.
          </p>
          <button
            type="button"
            onClick={() => setQuery('ECM-TG-8H2KQ9')}
            className="min-h-[42px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold"
          >
            Load ECM-TG-8H2KQ9
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Dossier Summary + Minter Booking Photo */}
          <aside className="lg:col-span-4 space-y-6">
            <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#0D7A52]">
                  {matchedItem.tag}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#0C291E] mt-1">
                  {matchedItem.item}
                </h3>
                <p className="text-xs text-[#5A7569] mt-1 capitalize">
                  {matchedItem.category} · {matchedItem.zone} Zone · {matchedItem.tripId}
                </p>
              </div>

              <div className="border-t border-[#ECE8DD] pt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A7569]">Minter</span>
                  <span className="font-bold text-[#0C291E]">
                    {matchedItem.minter}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A7569]">M-Pesa number</span>
                  <span className="font-mono font-semibold text-[#0C291E]">
                    {matchedItem.minterPhone}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A7569]">Doorstep payout</span>
                  <span className="font-mono font-bold text-[#0D7A52] tabular-nums">
                    KES {matchedItem.doorstepQuoteKes.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A7569]">Doorstep vs Hub wt</span>
                  <span className="font-mono font-bold text-[#0C291E] tabular-nums">
                    {matchedItem.riderKg.toFixed(2)} kg /{' '}
                    {matchedItem.hubKg === null
                      ? 'Pending'
                      : `${matchedItem.hubKg.toFixed(2)} kg`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A7569]">Current location</span>
                  <span className="font-mono font-bold text-[#0C291E]">
                    {itemBatch
                      ? `${itemBatch.id} (${itemBatch.status})`
                      : matchedItem.gradingStatus === 'graded'
                        ? matchedItem.binLocation
                        : matchedItem.intakeStatus === 'missing'
                          ? 'Missing at bay'
                          : 'Grading queue'}
                  </span>
                </div>
              </div>
            </section>

            {/* Booking Photo Card */}
            <section className="rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#0C291E]">
                  Minter booking photo
                </h4>
                <button
                  type="button"
                  onClick={() => setPhotoModalOpen(true)}
                  className="text-xs font-bold text-[#0D7A52] hover:underline flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspect</span>
                </button>
              </div>
              <BookingPhotoIllustration
                category={matchedItem.category}
                item={matchedItem.item}
                tag={matchedItem.tag}
                conditionNote={matchedItem.bookingConditionNote}
              />
            </section>
          </aside>

          {/* RIGHT: Full 5-Stage History Timeline */}
          <section className="lg:col-span-8 rounded-2xl bg-white border border-[#E2DDD0] p-6 lg:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ECE8DD]">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0C291E]">
                  End-to-end item chain of custody
                </h3>
                <p className="text-xs text-[#5A7569] mt-0.5">
                  Every scan, scale reading, data-wipe log, and bin movement tied to {matchedItem.tag}
                </p>
              </div>
              {matchedItem.gradingStatus === 'awaiting' &&
                matchedItem.intakeStatus !== 'missing' && (
                  <button
                    type="button"
                    onClick={() => onOpenInGrading(matchedItem.tag)}
                    className="min-h-[40px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold flex items-center gap-1.5 hover:brightness-95 whitespace-nowrap"
                  >
                    <span>Grade now</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
            </div>

            <ol className="relative space-y-6 before:absolute before:left-[15px] before:top-2 before:bottom-4 before:w-px before:bg-[#E2DDD0]">
              {/* Step 1: Minter Booking Photo */}
              <li className="relative pl-11 space-y-1.5">
                <span className="absolute left-0 top-0.5 w-8 h-8 rounded-full bg-[#EAF9F1] border border-[#BCEAD5] flex items-center justify-center text-[#0D6E48]">
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#0C291E]">
                    1. Minter booking photo &amp; price lock
                  </p>
                  <span className="font-mono text-xs text-[#5A7569]">
                    {matchedItem.bookedAt}
                  </span>
                </div>
                <p className="text-xs text-[#446155] leading-relaxed">
                  {matchedItem.minter} photographed <strong>{matchedItem.item}</strong> in {matchedItem.zone} (&ldquo;{matchedItem.bookingConditionNote}&rdquo;). Quoted doorstep range locked at{' '}
                  <strong className="font-mono text-[#0C291E] tabular-nums">
                    KES {matchedItem.doorstepQuoteKes.toLocaleString()}
                  </strong>.
                </p>
              </li>

              {/* Step 2: Doorstep Weigh & QR Tag */}
              <li className="relative pl-11 space-y-1.5">
                <span className="absolute left-0 top-0.5 w-8 h-8 rounded-full bg-[#EAF9F1] border border-[#BCEAD5] flex items-center justify-center text-[#0D6E48]">
                  <Scale className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#0C291E]">
                    2. Doorstep weigh &amp; QR tag seal
                  </p>
                  <span className="font-mono text-xs text-[#5A7569]">
                    {matchedItem.doorstepWeighedAt}
                  </span>
                </div>
                <p className="text-xs text-[#446155] leading-relaxed">
                  Mint Rider <strong>{matchedItem.riderName}</strong> weighed item at doorstep scale:{' '}
                  <strong className="font-mono text-[#0C291E] tabular-nums">
                    {matchedItem.riderKg.toFixed(2)} kg
                  </strong>
                  . Tamper-evident QR tag <span className="font-mono font-semibold text-[#0C291E]">{matchedItem.tag}</span> applied and loaded onto {matchedItem.tripId}.
                </p>
              </li>

              {/* Step 3: Hub Re-weigh */}
              <li className="relative pl-11 space-y-1.5">
                <span
                  className={`absolute left-0 top-0.5 w-8 h-8 rounded-full border flex items-center justify-center ${
                    matchedItem.intakeStatus === 'missing'
                      ? 'bg-[#FDECEC] border-[#F7C6C3] text-[#B42318]'
                      : matchedItem.intakeStatus === 'weight-flag' ||
                          matchedItem.intakeStatus === 'mismatch'
                        ? 'bg-[#FFF5DF] border-[#F3D89A] text-[#8C5200]'
                        : matchedItem.intakeStatus === 'pending'
                          ? 'bg-[#F2EFE6] border-[#DFD9CA] text-[#5A7569]'
                          : 'bg-[#EAF9F1] border-[#BCEAD5] text-[#0D6E48]'
                  }`}
                >
                  <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#0C291E]">
                    3. EcoMint Hub, Ruaka re-weigh
                  </p>
                  <span className="font-mono text-xs text-[#5A7569]">
                    {matchedItem.hubReceivedAt ?? 'Awaiting bay scan'}
                  </span>
                </div>
                {matchedItem.intakeStatus === 'missing' ? (
                  <p className="text-xs text-[#B42318] font-semibold">
                    Flagged MISSING at bay intake — {matchedItem.intakeFlagDetail}
                  </p>
                ) : matchedItem.intakeStatus === 'pending' ? (
                  <p className="text-xs text-[#5A7569]">
                    Item is still pending USB barcode scan on {matchedItem.tripId}.
                  </p>
                ) : (
                  <p className="text-xs text-[#446155] leading-relaxed tabular-nums">
                    Re-weighed by Achieng Omondi at Desk Station 02:{' '}
                    <strong className="font-mono text-[#0C291E]">
                      {(matchedItem.hubKg ?? 0).toFixed(2)} kg
                    </strong>
                    {diffPct !== null && (
                      <span
                        className={`ml-1.5 font-mono font-bold ${
                          Math.abs(diffPct) > 5 ? 'text-[#8C5200]' : 'text-[#0D6E48]'
                        }`}
                      >
                        ({diffPct > 0 ? '+' : ''}
                        {diffPct.toFixed(1)}% vs rider)
                      </span>
                    )}
                    {matchedItem.intakeFlagDetail ? ` · ${matchedItem.intakeFlagDetail}` : ' · Verified within ±5% tolerance.'}
                  </p>
                )}
              </li>

              {/* Step 4: Grading & Data Wipe */}
              <li className="relative pl-11 space-y-1.5">
                <span
                  className={`absolute left-0 top-0.5 w-8 h-8 rounded-full border flex items-center justify-center ${
                    matchedItem.gradingStatus === 'graded'
                      ? 'bg-[#EAF9F1] border-[#BCEAD5] text-[#0D6E48]'
                      : 'bg-[#F2EFE6] border-[#DFD9CA] text-[#5A7569]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#0C291E]">
                    4. Grading &amp; data wipe certification
                  </p>
                  <span className="font-mono text-xs text-[#5A7569]">
                    {matchedItem.gradedAt ?? 'Pending grading'}
                  </span>
                </div>
                {matchedItem.gradingStatus === 'graded' ? (
                  <div className="text-xs text-[#446155] space-y-1">
                    <p>
                      Condition: <strong className="text-[#0C291E]">{matchedItem.finalCondition}</strong> · Destination:{' '}
                      <strong className="text-[#0D6E48]">{matchedItem.destination}</strong> · Bin:{' '}
                      <strong className="font-mono text-[#0C291E]">{matchedItem.binLocation}</strong>
                    </p>
                    <p>
                      {matchedItem.requiresDataWipe
                        ? `Data wiped confirmed by ${matchedItem.wipedBy} at ${matchedItem.wipedAt}.`
                        : 'No user data storage on device; wipe check bypassed cleanly.'}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[#5A7569]">
                    Currently awaiting grading bench inspection
                    {matchedItem.requiresDataWipe
                      ? ' and mandatory data-wipe verification.'
                      : '.'}
                  </p>
                )}
              </li>

              {/* Step 5: Outbound Batch */}
              <li className="relative pl-11 space-y-1.5">
                <span
                  className={`absolute left-0 top-0.5 w-8 h-8 rounded-full border flex items-center justify-center ${
                    itemBatch?.status === 'Dispatched'
                      ? 'bg-[#EAF9F1] border-[#BCEAD5] text-[#0D6E48]'
                      : itemBatch
                        ? 'bg-[#E8F4FC] border-[#C2E0F5] text-[#0E5A8A]'
                        : 'bg-[#F2EFE6] border-[#DFD9CA] text-[#5A7569]'
                  }`}
                >
                  <Truck className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#0C291E]">
                    5. Outbound batch &amp; partner manifest
                  </p>
                  <span className="font-mono text-xs text-[#5A7569]">
                    {itemBatch?.dispatchedAt ?? itemBatch?.createdAt ?? 'Not yet batched'}
                  </span>
                </div>
                {itemBatch ? (
                  <p className="text-xs text-[#446155] leading-relaxed">
                    Included in <strong className="font-mono text-[#0C291E]">{itemBatch.id}</strong> ({itemBatch.destinationType}) →{' '}
                    <strong className="text-[#0C291E]">{itemBatch.receivingParty}</strong> · Status:{' '}
                    <strong className={itemBatch.status === 'Dispatched' ? 'text-[#0D6E48]' : 'text-[#0E5A8A]'}>
                      {itemBatch.status}
                    </strong>.
                  </p>
                ) : (
                  <p className="text-xs text-[#5A7569]">
                    {matchedItem.gradingStatus === 'graded'
                      ? `Staged in ${matchedItem.binLocation}; ready to add to an Outbound batch.`
                      : 'Will become eligible for outbound batching after grading.'}
                  </p>
                )}
              </li>
            </ol>
          </section>
        </div>
      )}

      {/* Photo Inspection Lightbox */}
      {photoModalOpen && matchedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Inspect Minter booking photo"
          className="fixed inset-0 z-50 bg-[#0C291E]/65 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#0D7A52]">
                  {matchedItem.tag} · {matchedItem.bookedAt}
                </p>
                <h3 className="font-display text-xl font-bold text-[#0C291E]">
                  {matchedItem.item}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                aria-label="Close photo preview"
                className="w-9 h-9 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] flex items-center justify-center text-[#446155]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <BookingPhotoIllustration
              category={matchedItem.category}
              item={matchedItem.item}
              tag={matchedItem.tag}
              conditionNote={matchedItem.bookingConditionNote}
            />

            <p className="text-xs text-[#446155]">
              Submitted from Minter Android app in {matchedItem.zone} by {matchedItem.minter} before collection day assignment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. OUTBOUND BATCH VIEW (Select Items/Bins + Manifest PDF Preview + Dispatch)
   ============================================================================ */
export function OutboundBatchView({
  items,
  batches,
  onCreateAndDispatchBatch,
  onMarkBatchDispatched,
}: {
  items: HubInventoryRecord[];
  batches: OutboundBatchRecord[];
  onCreateAndDispatchBatch: (
    batch: OutboundBatchRecord,
    dispatchNow: boolean
  ) => void;
  onMarkBatchDispatched: (batchId: string) => void;
}) {
  const readyForBatchItems = useMemo(
    () =>
      items.filter(
        (i) => i.gradingStatus === 'graded' && !i.outboundBatchId
      ),
    [items]
  );

  // Group eligible graded items by bin
  const binsSummary = useMemo(() => {
    const map = new Map<
      string,
      {bin: string; destination: GradeDestination; itemIds: string[]; totalKg: number}
    >();
    readyForBatchItems.forEach((it) => {
      const existing = map.get(it.binLocation);
      const wt = it.hubKg ?? it.riderKg;
      if (existing) {
        existing.itemIds.push(it.id);
        existing.totalKg += wt;
      } else {
        map.set(it.binLocation, {
          bin: it.binLocation,
          destination: it.destination,
          itemIds: [it.id],
          totalKg: wt,
        });
      }
    });
    return Array.from(map.values());
  }, [readyForBatchItems]);

  const [selectedItemIds, setSelectedItemIds] = useState<string[]>(() =>
    readyForBatchItems.slice(0, 3).map((i) => i.id)
  );
  const [selectionMode, setSelectionMode] = useState<'bins' | 'items'>('bins');
  const [destType, setDestType] = useState<GradeDestination>('Refurbish');
  const [receivingParty, setReceivingParty] = useState(
    'Kijani Refurbish Lab Ltd'
  );
  const [receivingAddress, setReceivingAddress] = useState(
    'Enterprise Rd, Industrial Area, Nairobi'
  );
  const [vehiclePlate, setVehiclePlate] = useState('KDM 482Q · Closed Box Van');
  const [sealNumber, setSealNumber] = useState('SEAL-RKA-904');
  const [previewBatchId, setPreviewBatchId] = useState<string>('DRAFT');
  const [fullscreenManifest, setFullscreenManifest] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const selectedItems = useMemo(
    () => readyForBatchItems.filter((i) => selectedItemIds.includes(i.id)),
    [readyForBatchItems, selectedItemIds]
  );

  const draftTotalKg = useMemo(
    () => selectedItems.reduce((s, i) => s + (i.hubKg ?? i.riderKg), 0),
    [selectedItems]
  );

  const toggleBin = (binItemIds: string[]) => {
    const allSelected = binItemIds.every((id) => selectedItemIds.includes(id));
    if (allSelected) {
      setSelectedItemIds((prev) => prev.filter((id) => !binItemIds.includes(id)));
    } else {
      setSelectedItemIds((prev) => Array.from(new Set([...prev, ...binItemIds])));
    }
    setPreviewBatchId('DRAFT');
  };

  const toggleItem = (itemId: string) => {
    setSelectedItemIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
    setPreviewBatchId('DRAFT');
  };

  const activePreviewBatch: {
    id: string;
    destinationType: GradeDestination;
    receivingParty: string;
    receivingAddress: string;
    vehiclePlate: string;
    sealNumber: string;
    status: 'Draft' | 'Ready' | 'Dispatched';
    dateLabel: string;
    manifestItems: HubInventoryRecord[];
    totalKg: number;
  } = useMemo(() => {
    if (previewBatchId !== 'DRAFT') {
      const existing = batches.find((b) => b.id === previewBatchId);
      if (existing) {
        const bItems = items.filter((i) => existing.itemIds.includes(i.id));
        return {
          id: existing.id,
          destinationType: existing.destinationType,
          receivingParty: existing.receivingParty,
          receivingAddress: existing.receivingAddress,
          vehiclePlate: existing.vehiclePlate,
          sealNumber: existing.sealNumber,
          status: existing.status,
          dateLabel: existing.dispatchedAt ?? existing.createdAt,
          manifestItems: bItems,
          totalKg: existing.totalKg,
        };
      }
    }
    return {
      id: `OUT-${destType.slice(0, 3).toUpperCase()}-0${batches.length + 5}`,
      destinationType: destType,
      receivingParty: receivingParty || 'Partner Facility',
      receivingAddress: receivingAddress || 'Nairobi',
      vehiclePlate: vehiclePlate || 'Assigned on gate exit',
      sealNumber: sealNumber || 'SEAL-PENDING',
      status: 'Draft',
      dateLabel: '10 Dec 2026 · Draft preview',
      manifestItems: selectedItems,
      totalKg: draftTotalKg,
    };
  }, [
    previewBatchId,
    batches,
    items,
    destType,
    receivingParty,
    receivingAddress,
    vehiclePlate,
    sealNumber,
    selectedItems,
    draftTotalKg,
  ]);

  const handleBatchSubmit = (dispatchNow: boolean) => {
    if (selectedItems.length === 0) return;
    const newId = `OUT-${destType.slice(0, 3).toUpperCase()}-0${batches.length + 5}`;
    const newBatch: OutboundBatchRecord = {
      id: newId,
      title: `${destType} Lot → ${receivingParty}`,
      destinationType: destType,
      receivingParty,
      receivingAddress,
      vehiclePlate,
      sealNumber,
      itemIds: selectedItems.map((i) => i.id),
      totalKg: Number(draftTotalKg.toFixed(2)),
      status: dispatchNow ? 'Dispatched' : 'Ready',
      createdAt: '10 Dec 2026 · 10:30 EAT',
      dispatchedAt: dispatchNow ? '10 Dec 2026 · 10:30 EAT' : null,
    };
    onCreateAndDispatchBatch(newBatch, dispatchNow);
    setSelectedItemIds([]);
    setPreviewBatchId(newId);
    setBannerMessage(
      dispatchNow
        ? `${newId} marked Dispatched (${selectedItems.length} items · ${draftTotalKg.toFixed(2)} kg) to ${receivingParty}.`
        : `${newId} staged as Ready (${selectedItems.length} items · ${draftTotalKg.toFixed(2)} kg).`
    );
  };

  const handleDownloadManifest = () => {
    const lines = [
      'ECOMINT KENYA LTD — OUTBOUND CHAIN OF CUSTODY MANIFEST',
      '======================================================',
      `Batch ID: ${activePreviewBatch.id}`,
      `Status: ${activePreviewBatch.status}`,
      `Origin Hub: EcoMint Hub, Ruaka`,
      `Receiving Party: ${activePreviewBatch.receivingParty}`,
      `Address: ${activePreviewBatch.receivingAddress}`,
      `Vehicle / Seal: ${activePreviewBatch.vehiclePlate} | ${activePreviewBatch.sealNumber}`,
      `Total Items: ${activePreviewBatch.manifestItems.length}`,
      `Total Weight: ${activePreviewBatch.totalKg.toFixed(2)} kg`,
      '',
      'ITEMS:',
      ...activePreviewBatch.manifestItems.map(
        (m, idx) =>
          `${idx + 1}. ${m.tag} | ${m.item} | ${m.destination} | Bin ${m.binLocation} | ${(m.hubKg ?? m.riderKg).toFixed(2)} kg | Wipe: ${m.requiresDataWipe ? `${m.wipedBy} (${m.wipedAt})` : 'N/A'}`
      ),
    ].join('\n');

    const blob = new Blob([lines], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePreviewBatch.id}-manifest.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {bannerMessage && (
        <div
          role="status"
          className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-3.5 flex items-center justify-between gap-3 text-sm text-[#0D6E48]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{bannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            aria-label="Dismiss batch notification"
            className="text-[#0D6E48]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT (6 cols): Select Items or Bins + Receiving Party + Existing Batches */}
        <div className="lg:col-span-6 space-y-6">
          <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0C291E]">
                  Build outbound batch
                </h2>
                <p className="text-xs text-[#5A7569] mt-0.5">
                  Select graded bins or individual devices ready for partner dispatch
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EFE6]">
                <button
                  type="button"
                  onClick={() => setSelectionMode('bins')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold transition-colors ${
                    selectionMode === 'bins'
                      ? 'bg-white text-[#0C291E] shadow-xs'
                      : 'text-[#446155]'
                  }`}
                >
                  By bin ({binsSummary.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectionMode('items')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold transition-colors ${
                    selectionMode === 'items'
                      ? 'bg-white text-[#0C291E] shadow-xs'
                      : 'text-[#446155]'
                  }`}
                >
                  By item ({readyForBatchItems.length})
                </button>
              </div>
            </div>

            {readyForBatchItems.length === 0 ? (
              <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-6 text-center text-xs text-[#5A7569]">
                All graded items have been batched. Grade more items in the Grading queue to stage a new outbound load.
              </div>
            ) : selectionMode === 'bins' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {binsSummary.map((binObj) => {
                  const selectedCount = binObj.itemIds.filter((id) =>
                    selectedItemIds.includes(id)
                  ).length;
                  const allSelected = selectedCount === binObj.itemIds.length;
                  return (
                    <button
                      key={binObj.bin}
                      type="button"
                      onClick={() => toggleBin(binObj.itemIds)}
                      className={`p-4 rounded-xl border text-left transition-colors space-y-1.5 ${
                        allSelected
                          ? 'bg-[#EAF9F1] border-[#0C291E]'
                          : 'bg-[#FAF8F2] border-[#E2DDD0] hover:border-[#0C291E]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#0C291E]">
                          {binObj.bin}
                        </span>
                        <span
                          className={`w-5 h-5 rounded flex items-center justify-center border ${
                            allSelected
                              ? 'bg-[#0C291E] border-[#0C291E] text-[#2EE59D]'
                              : 'bg-white border-[#D4CEC2]'
                          }`}
                        >
                          {allSelected && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#0C291E]">
                        {binObj.destination} bin
                      </p>
                      <p className="font-mono text-xs text-[#446155] tabular-nums">
                        {binObj.itemIds.length} items · {binObj.totalKg.toFixed(2)} kg
                      </p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="divide-y divide-[#ECE8DD] border border-[#E2DDD0] rounded-xl max-h-60 overflow-y-auto">
                {readyForBatchItems.map((it) => {
                  const checked = selectedItemIds.includes(it.id);
                  return (
                    <label
                      key={it.id}
                      className={`px-4 py-3 flex items-center justify-between gap-3 cursor-pointer text-xs ${
                        checked ? 'bg-[#EAF9F1]' : 'bg-white hover:bg-[#FAF8F2]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleItem(it.id)}
                          className="w-4 h-4 accent-[#0C291E]"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#0C291E] truncate">
                            {it.item}
                          </p>
                          <p className="font-mono text-[11px] text-[#5A7569]">
                            {it.tag} · {it.binLocation} · {it.destination}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-[#0C291E] tabular-nums shrink-0">
                        {(it.hubKg ?? it.riderKg).toFixed(2)} kg
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {/* Receiving Party & Transport */}
            <div className="pt-4 border-t border-[#ECE8DD] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#0C291E]">
                  Receiving party details
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {RECEIVING_PARTIES.map((party) => (
                    <button
                      key={party.name}
                      type="button"
                      onClick={() => {
                        setDestType(party.type);
                        setReceivingParty(party.name);
                        setReceivingAddress(party.address);
                        setPreviewBatchId('DRAFT');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                        receivingParty === party.name
                          ? 'bg-[#0C291E] text-white border-[#0C291E]'
                          : 'bg-[#FAF8F2] text-[#446155] border-[#E2DDD0]'
                      }`}
                    >
                      {party.type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="receiving-party-input"
                    className="block text-xs font-semibold text-[#446155] mb-1"
                  >
                    Receiving party name
                  </label>
                  <input
                    id="receiving-party-input"
                    type="text"
                    value={receivingParty}
                    onChange={(e) => {
                      setReceivingParty(e.target.value);
                      setPreviewBatchId('DRAFT');
                    }}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-sm font-semibold text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="batch-vehicle-input"
                      className="block text-xs font-semibold text-[#446155] mb-1"
                    >
                      Vehicle / Driver
                    </label>
                    <input
                      id="batch-vehicle-input"
                      type="text"
                      value={vehiclePlate}
                      onChange={(e) => {
                        setVehiclePlate(e.target.value);
                        setPreviewBatchId('DRAFT');
                      }}
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] font-mono text-xs text-[#0C291E] focus:outline-none focus:border-[#0C291E]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="batch-seal-input"
                      className="block text-xs font-semibold text-[#446155] mb-1"
                    >
                      Tamper seal #
                    </label>
                    <input
                      id="batch-seal-input"
                      type="text"
                      value={sealNumber}
                      onChange={(e) => {
                        setSealNumber(e.target.value);
                        setPreviewBatchId('DRAFT');
                      }}
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] font-mono text-xs text-[#0C291E] focus:outline-none focus:border-[#0C291E]"
                    />
                  </div>
                </div>
              </div>

              {/* Total Weight Summary & Dispatch CTA */}
              <div className="rounded-xl bg-[#0C291E] text-white p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#A7EBC8]">Selected batch load</p>
                  <p className="font-display text-2xl font-bold tabular-nums">
                    {selectedItems.length} items · {draftTotalKg.toFixed(2)} kg
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={selectedItems.length === 0}
                    onClick={() => {
                      setPreviewBatchId('DRAFT');
                      setFullscreenManifest(true);
                    }}
                    className="min-h-[42px] px-4 rounded-xl bg-white/15 text-white text-xs font-bold hover:bg-white/20 disabled:opacity-40 whitespace-nowrap"
                  >
                    Preview PDF
                  </button>
                  <button
                    type="button"
                    disabled={selectedItems.length === 0}
                    onClick={() => handleBatchSubmit(true)}
                    className="min-h-[42px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold hover:brightness-95 disabled:opacity-40 whitespace-nowrap"
                  >
                    Mark dispatched
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Existing & Dispatched Batches */}
          <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#ECE8DD] flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#0C291E]">
                Today&apos;s outbound batches
              </h3>
              <span className="text-xs text-[#5A7569]">
                Click any batch to preview manifest
              </span>
            </div>
            <div className="divide-y divide-[#ECE8DD]">
              {batches.map((b) => (
                <div
                  key={b.id}
                  className={`px-6 py-4 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                    previewBatchId === b.id ? 'bg-[#FAF8F2]' : 'bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#0C291E]">
                        {b.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-bold ${
                          b.status === 'Dispatched'
                            ? 'text-[#0D6E48]'
                            : 'text-[#0E5A8A]'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#0C291E] mt-0.5">
                      {b.receivingParty}
                    </p>
                    <p className="font-mono text-xs text-[#5A7569] tabular-nums mt-0.5">
                      {b.itemIds.length} items · {b.totalKg.toFixed(2)} kg · {b.sealNumber}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewBatchId(b.id)}
                      className="min-h-[38px] px-3 rounded-xl border border-[#D4CEC2] bg-[#FAF8F2] text-xs font-bold text-[#0C291E] hover:bg-[#F2EFE6]"
                    >
                      Manifest PDF
                    </button>
                    {b.status !== 'Dispatched' && (
                      <button
                        type="button"
                        onClick={() => {
                          onMarkBatchDispatched(b.id);
                          setBannerMessage(`${b.id} marked Dispatched to ${b.receivingParty}.`);
                        }}
                        className="min-h-[38px] px-3 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold hover:brightness-95"
                      >
                        Mark dispatched
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT (6 cols): Live Manifest PDF Document Preview */}
        <section className="lg:col-span-6 rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ECE8DD]">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#0C291E]">
                Manifest PDF preview · {activePreviewBatch.id}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadManifest}
                className="min-h-[36px] px-3 rounded-lg border border-[#D4CEC2] bg-[#FAF8F2] text-xs font-bold text-[#0C291E] flex items-center gap-1.5 hover:bg-[#F2EFE6]"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreenManifest(true)}
                className="min-h-[36px] px-3 rounded-lg bg-[#0C291E] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-[#163D2E]"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Expand PDF</span>
              </button>
            </div>
          </div>

          <ManifestPdfSheet batch={activePreviewBatch} />
        </section>
      </div>

      {/* Fullscreen Manifest PDF Modal */}
      {fullscreenManifest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Outbound manifest PDF preview"
          className="fixed inset-0 z-50 bg-[#0C291E]/65 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-3xl rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4 shadow-2xl my-auto">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#ECE8DD]">
              <h3 className="font-display text-xl font-bold text-[#0C291E]">
                Outbound Manifest PDF · {activePreviewBatch.id}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadManifest}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save manifest file</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreenManifest(false)}
                  aria-label="Close manifest preview"
                  className="w-9 h-9 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] flex items-center justify-center text-[#446155]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <ManifestPdfSheet batch={activePreviewBatch} />
          </div>
        </div>
      )}
    </div>
  );
}

function ManifestPdfSheet({
  batch,
}: {
  batch: {
    id: string;
    destinationType: GradeDestination;
    receivingParty: string;
    receivingAddress: string;
    vehiclePlate: string;
    sealNumber: string;
    status: 'Draft' | 'Ready' | 'Dispatched';
    dateLabel: string;
    manifestItems: HubInventoryRecord[];
    totalKg: number;
  };
}) {
  return (
    <div className="rounded-xl border border-[#D4CEC2] bg-[#FCFBF7] p-6 space-y-5 text-xs text-[#0C291E]">
      {/* PDF Letterhead */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#0C291E]/15">
        <div className="flex items-center gap-2.5">
          <EcoMintLogoMark className="w-8 h-8 shrink-0" />
          <div>
            <p className="font-display text-base font-bold text-[#0C291E]">
              EcoMint Kenya Ltd · Outbound Manifest
            </p>
            <p className="text-[11px] text-[#5A7569]">
              Origin: EcoMint Hub, Ruaka (NEMA Waste Transfer Log)
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-sm font-bold text-[#0C291E]">{batch.id}</p>
          <p className="font-mono text-[11px] text-[#5A7569]">
            {batch.status} · {batch.dateLabel}
          </p>
        </div>
      </div>

      {/* Party & Weight Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-[#E2DDD0] rounded-xl p-4">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-[#5A7569]">
            Receiving party
          </p>
          <p className="text-sm font-bold text-[#0C291E]">{batch.receivingParty}</p>
          <p className="text-[11px] text-[#446155] flex items-center gap-1">
            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{batch.receivingAddress}</span>
          </p>
        </div>
        <div className="space-y-1 sm:text-right">
          <p className="text-[11px] font-semibold text-[#5A7569]">
            Load totals &amp; security seal
          </p>
          <p className="font-mono text-base font-bold text-[#0D7A52] tabular-nums">
            {batch.manifestItems.length} units · {batch.totalKg.toFixed(2)} kg
          </p>
          <p className="font-mono text-[11px] text-[#446155]">
            {batch.vehiclePlate} · {batch.sealNumber}
          </p>
        </div>
      </div>

      {/* Itemized Manifest Table */}
      <div className="overflow-x-auto border border-[#E2DDD0] rounded-xl bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F2EFE6] text-[11px] font-semibold text-[#446155] border-b border-[#E2DDD0]">
              <th className="py-2 px-3">Tag</th>
              <th className="py-2 px-3">Item &amp; Condition</th>
              <th className="py-2 px-3">Bin</th>
              <th className="py-2 px-3">Data wipe</th>
              <th className="py-2 px-3 text-right">Wt (kg)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE8DD] text-[11px]">
            {batch.manifestItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-[#5A7569]">
                  Select bins or items on the left to populate manifest rows.
                </td>
              </tr>
            ) : (
              batch.manifestItems.map((m) => (
                <tr key={m.id}>
                  <td className="py-2 px-3 font-mono font-bold whitespace-nowrap">
                    {m.tag}
                  </td>
                  <td className="py-2 px-3">
                    <p className="font-semibold text-[#0C291E]">{m.item}</p>
                    <p className="text-[#5A7569]">{m.finalCondition}</p>
                  </td>
                  <td className="py-2 px-3 font-mono whitespace-nowrap">
                    {m.binLocation}
                  </td>
                  <td className="py-2 px-3">
                    {m.requiresDataWipe ? (
                      <span className="text-[#0D6E48] font-semibold">
                        Wiped ({m.wipedBy})
                      </span>
                    ) : (
                      <span className="text-[#5A7569]">N/A</span>
                    )}
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                    {(m.hubKg ?? m.riderKg).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-4 pt-2">
        <div className="border-t border-[#D4CEC2] pt-2">
          <p className="text-[11px] text-[#5A7569]">Released by (Hub Lead)</p>
          <p className="font-semibold text-[#0C291E] mt-0.5">
            Achieng Omondi · EcoMint Hub, Ruaka
          </p>
        </div>
        <div className="border-t border-[#D4CEC2] pt-2">
          <p className="text-[11px] text-[#5A7569]">Received by (Partner rep)</p>
          <p className="font-mono text-[#5A7569] mt-0.5">
            Sign &amp; ID on drop-off
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. END OF DAY (HUB LEAD) RECONCILIATION & CLOSE THE DAY
   ============================================================================ */
export function EndOfDayView({
  items,
  batches,
  pendingTripCount,
  dayClosedAt,
  onCloseDay,
  onReopenDay,
  onJumpToView,
}: {
  items: HubInventoryRecord[];
  batches: OutboundBatchRecord[];
  pendingTripCount: number;
  dayClosedAt: string | null;
  onCloseDay: (note: string) => void;
  onReopenDay: () => void;
  onJumpToView: (view: 'receive-trip' | 'grading-queue' | 'item-lookup') => void;
}) {
  const [dispositions, setDispositions] = useState<Record<string, GapDisposition>>({});
  const [scaleZeroVerified, setScaleZeroVerified] = useState(true);
  const [closingNote, setClosingNote] = useState('');

  // Calculate In vs Out vs On Hand
  const summary = useMemo(() => {
    const receivedItems = items.filter(
      (i) => i.intakeStatus !== 'pending' && i.intakeStatus !== 'missing'
    );
    const inCount = receivedItems.length;
    const inKg = receivedItems.reduce(
      (s, i) => s + (i.hubKg ?? i.riderKg),
      0
    );

    const dispatchedBatchIds = new Set(
      batches.filter((b) => b.status === 'Dispatched').map((b) => b.id)
    );
    const outItems = receivedItems.filter(
      (i) => i.outboundBatchId && dispatchedBatchIds.has(i.outboundBatchId)
    );
    const outCount = outItems.length;
    const outKg = outItems.reduce((s, i) => s + (i.hubKg ?? i.riderKg), 0);

    const onHandItems = receivedItems.filter(
      (i) => !i.outboundBatchId || !dispatchedBatchIds.has(i.outboundBatchId)
    );
    const onHandCount = onHandItems.length;
    const onHandKg = onHandItems.reduce(
      (s, i) => s + (i.hubKg ?? i.riderKg),
      0
    );

    return {inCount, inKg, outCount, outKg, onHandCount, onHandKg};
  }, [items, batches]);

  // Gaps flagged dynamically from live hub inventory & trips
  const gaps: HubGapItem[] = useMemo(() => {
    const list: HubGapItem[] = [];
    items.forEach((it) => {
      if (it.intakeStatus === 'missing') {
        list.push({
          id: `gap-${it.id}`,
          tag: it.tag,
          title: `${it.item} · Missing at intake`,
          detail: `${it.intakeFlagDetail || 'Not in rider bag'} (${it.riderKg.toFixed(2)} kg unaccounted)`,
          severity: 'high',
          source: it.tripId,
        });
      } else if (it.intakeStatus === 'weight-flag' || it.intakeStatus === 'mismatch') {
        list.push({
          id: `gap-${it.id}`,
          tag: it.tag,
          title: `${it.item} · Intake flag`,
          detail: it.intakeFlagDetail || 'Requires Hub Lead sign-off',
          severity: 'medium',
          source: it.tripId,
        });
      } else if (it.requiresDataWipe && !it.dataWiped && it.intakeStatus !== 'pending') {
        list.push({
          id: `wipe-${it.id}`,
          tag: it.tag,
          title: `${it.item} · Wipe pending`,
          detail: 'Device checked into hub without recorded Data wiped sign-off yet',
          severity: 'medium',
          source: 'Grading bench',
        });
      }
    });

    if (pendingTripCount > 0) {
      list.push({
        id: 'gap-trips-pending',
        tag: 'INBOUND',
        title: `${pendingTripCount} inbound trip(s) not yet closed at bay`,
        detail: 'Confirm late arrival carry-over or complete bay scan before closing.',
        severity: 'high',
        source: 'Bay schedule',
      });
    }
    return list;
  }, [items, pendingTripCount]);

  const unresolvedGaps = gaps.filter(
    (g) => (dispositions[g.id] ?? 'pending') === 'pending'
  ).length;

  const maxFlowKg = Math.max(summary.inKg, 1);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {dayClosedAt && (
        <div
          role="status"
          className="rounded-2xl bg-[#0C291E] text-white p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <Lock className="w-6 h-6 text-[#2EE59D] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display text-lg font-bold">
                EcoMint Hub, Ruaka · Day Closed &amp; Locked
              </p>
              <p className="text-xs text-[#A7EBC8]">
                Signed off by Achieng Omondi (Hub Lead) at {dayClosedAt} · Audit report synced to Ops Admin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onReopenDay}
            className="min-h-[40px] px-4 rounded-xl bg-white/15 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5"
          >
            <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reopen day</span>
          </button>
        </div>
      )}

      {/* 4 Reconciliation KPIs: In vs Out vs On Hand vs Gaps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-1">
          <p className="text-xs font-semibold text-[#446155]">Items in (Today)</p>
          <p className="font-display text-3xl font-bold text-[#0C291E] tabular-nums">
            {summary.inCount} items
          </p>
          <p className="font-mono text-xs font-bold text-[#0D7A52] tabular-nums">
            {summary.inKg.toFixed(2)} kg checked in
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-1">
          <p className="text-xs font-semibold text-[#446155]">Items out (Dispatched)</p>
          <p className="font-display text-3xl font-bold text-[#0C291E] tabular-nums">
            {summary.outCount} items
          </p>
          <p className="font-mono text-xs font-bold text-[#0E5A8A] tabular-nums">
            {summary.outKg.toFixed(2)} kg left hub
          </p>
        </div>

        <div className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] p-6 space-y-1">
          <p className="text-xs font-semibold text-[#0D6E48]">On hand (Closing stock)</p>
          <p className="font-display text-3xl font-bold text-[#0D6E48] tabular-nums">
            {summary.onHandCount} items
          </p>
          <p className="font-mono text-xs font-bold text-[#0D6E48] tabular-nums">
            {summary.onHandKg.toFixed(2)} kg in Ruaka bins
          </p>
        </div>

        <div
          className={`rounded-2xl border p-6 space-y-1 ${
            gaps.length > 0
              ? 'bg-[#FFF5DF] border-[#F3D89A]'
              : 'bg-white border-[#E2DDD0]'
          }`}
        >
          <p className="text-xs font-semibold text-[#8C5200]">Gaps flagged</p>
          <p className="font-display text-3xl font-bold text-[#8C5200] tabular-nums">
            {gaps.length} gaps
          </p>
          <p className="text-xs text-[#8C5200] tabular-nums">
            {unresolvedGaps} awaiting Hub Lead review
          </p>
        </div>
      </div>

      {/* Mass Balance Visual Chart: In = Out + On Hand */}
      <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C291E]">
              Daily stock &amp; weight reconciliation (In vs Out vs On hand)
            </h2>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Every kilogram received at bay scale must be accounted for in dispatched manifests or closing bins
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-[#0D6E48] tabular-nums">
            Balance check: {summary.inKg.toFixed(2)} kg IN = {(summary.outKg + summary.onHandKg).toFixed(2)} kg (OUT + ON HAND)
          </span>
        </div>

        <div className="space-y-3 pt-1">
          {/* Bar 1: IN */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#0C291E]">Checked in today</span>
              <span className="font-mono tabular-nums text-[#0C291E]">
                {summary.inCount} items · {summary.inKg.toFixed(2)} kg
              </span>
            </div>
            <div className="h-4 rounded-full bg-[#ECE8DD] overflow-hidden">
              <div
                className="h-full bg-[#0C291E] rounded-full"
                style={{width: '100%'}}
              />
            </div>
          </div>

          {/* Bar 2: OUT + ON HAND stacked */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#0C291E]">
                Dispatched out ({summary.outKg.toFixed(2)} kg) + On hand in Ruaka ({summary.onHandKg.toFixed(2)} kg)
              </span>
              <span className="font-mono tabular-nums text-[#0D6E48]">
                {summary.outCount + summary.onHandCount} items · {(summary.outKg + summary.onHandKg).toFixed(2)} kg
              </span>
            </div>
            <div className="h-4 rounded-full bg-[#ECE8DD] overflow-hidden flex">
              <div
                className="h-full bg-[#0E5A8A]"
                style={{width: `${(summary.outKg / maxFlowKg) * 100}%`}}
                title={`Dispatched ${summary.outKg.toFixed(2)} kg`}
              />
              <div
                className="h-full bg-[#2EE59D]"
                style={{width: `${(summary.onHandKg / maxFlowKg) * 100}%`}}
                title={`On hand ${summary.onHandKg.toFixed(2)} kg`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Split: Gaps Flagged Table + Close the Day Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Gaps Flagged */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#ECE8DD] flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0C291E]">
              Gaps &amp; exceptions flagged ({gaps.length})
            </h2>
            <span className="text-xs text-[#5A7569]">
              Assign Hub Lead disposition
            </span>
          </div>

          <div className="divide-y divide-[#ECE8DD]">
            {gaps.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#0D6E48] font-semibold">
                Zero gaps detected — all weights, wipes, and trips reconciled cleanly.
              </div>
            ) : (
              gaps.map((g) => {
                const status = dispositions[g.id] ?? 'pending';
                return (
                  <div key={g.id} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-[#0C291E]">
                            {g.tag}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#5A7569]">{g.source}</span>
                        </div>
                        <p className="text-sm font-bold text-[#0C291E] mt-0.5">
                          {g.title}
                        </p>
                        <p className="text-xs text-[#446155] mt-0.5">{g.detail}</p>
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          g.severity === 'high' ? 'text-[#B42318]' : 'text-[#8C5200]'
                        }`}
                      >
                        {g.severity === 'high' ? 'High priority' : 'Review'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(
                        [
                          {id: 'acknowledged', label: 'Acknowledge & carry over'},
                          {id: 'escalated', label: 'Escalate to Ops Admin'},
                          {id: 'resolved', label: 'Resolved at hub'},
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(dayClosedAt)}
                          onClick={() =>
                            setDispositions((prev) => ({
                              ...prev,
                              [g.id]: opt.id,
                            }))
                          }
                          className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
                            status === opt.id
                              ? 'bg-[#0C291E] text-white border-[#0C291E]'
                              : 'bg-[#FAF8F2] text-[#446155] border-[#E2DDD0] hover:border-[#0C291E]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}

                      {g.source === 'Grading bench' ? (
                        <button
                          type="button"
                          onClick={() => onJumpToView('grading-queue')}
                          className="ml-auto text-xs font-bold text-[#0D7A52] hover:underline"
                        >
                          Open Grading →
                        </button>
                      ) : g.tag === 'INBOUND' ? (
                        <button
                          type="button"
                          onClick={() => onJumpToView('receive-trip')}
                          className="ml-auto text-xs font-bold text-[#0D7A52] hover:underline"
                        >
                          Open Desk Scan →
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onJumpToView('item-lookup')}
                          className="ml-auto text-xs font-bold text-[#0D7A52] hover:underline"
                        >
                          Inspect Tag →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Close the Day Card */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#0D7A52]">
              Hub Lead sign-off · Achieng Omondi
            </p>
            <h2 className="font-display text-xl font-bold text-[#0C291E] mt-0.5">
              Close the day — EcoMint Hub, Ruaka
            </h2>
            <p className="text-xs text-[#5A7569] mt-1">
              Locks today&apos;s intake ledger, outbound manifests, and gap notes for Admin finance audit.
            </p>
          </div>

          <label className="flex items-start gap-3 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={scaleZeroVerified}
              disabled={Boolean(dayClosedAt)}
              onChange={(e) => setScaleZeroVerified(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0C291E]"
            />
            <span className="text-xs text-[#0C291E] leading-relaxed">
              <strong>Physical bin &amp; scale check:</strong> Closing stock (
              {summary.onHandCount} items / {summary.onHandKg.toFixed(2)} kg) matches Shelves A–C and bench scale is zeroed.
            </span>
          </label>

          <div>
            <label
              htmlFor="eod-handover-note"
              className="block text-xs font-semibold text-[#0C291E] mb-1.5"
            >
              Shift handover note for Admin &amp; morning shift
            </label>
            <textarea
              id="eod-handover-note"
              rows={3}
              disabled={Boolean(dayClosedAt)}
              value={closingNote}
              onChange={(e) => setClosingNote(e.target.value)}
              placeholder="e.g. Microwave variance (-1.60 kg) flagged for Admin hold; WEEE truck confirmed for Thu 8 am."
              className="w-full p-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
            />
          </div>

          <button
            type="button"
            disabled={Boolean(dayClosedAt) || !scaleZeroVerified}
            onClick={() => onCloseDay(closingNote)}
            className="w-full min-h-[50px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold flex items-center justify-center gap-2 hover:brightness-95 disabled:opacity-45 transition-all"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>{dayClosedAt ? 'Day closed' : 'Close the day'}</span>
          </button>
        </section>
      </div>
    </div>
  );
}
