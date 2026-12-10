import React, {useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Minus,
  PackageCheck,
  Plus,
  QrCode,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import {ItemStatus, MoneyStatus, PickupRecord, ScreenStateMode} from '../../types/ecomint';
import {formatKes, formatWeight} from '../../utils/formatters';
import {DualStatusCompact} from '../DualStatusPanel';
import {EmptyView, ErrorView, LoadingSkeletonView, OfflineBanner} from '../StateViews';

interface HubScreensProps {
  pickups: PickupRecord[];
  stateMode: ScreenStateMode;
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

export function HubScreens({pickups, stateMode, onRetry, onHubUpdate}: HubScreensProps) {
  const [isHubLead, setIsHubLead] = useState(false);
  const [scanInput, setScanInput] = useState('');
  const [activePickupId, setActivePickupId] = useState<string | null>(null);
  const [hubGramsInput, setHubGramsInput] = useState<number>(0);
  const [holdReason, setHoldReason] = useState('Weight mismatch');
  const [showHoldOptions, setShowHoldOptions] = useState(false);

  const hubQueue = useMemo(() => {
    return pickups.filter((p) => {
      if (p.itemStatus === 'In transit' || p.itemStatus === 'Received at hub') {
        return true;
      }
      if (isHubLead && p.moneyStatus === 'On hold') {
        return true;
      }
      return false;
    });
  }, [pickups, isHubLead]);

  const activePickup = pickups.find((p) => p.id === activePickupId) || null;

  const openInspection = (pickup: PickupRecord) => {
    setHubGramsInput(pickup.totalHubGrams ?? pickup.totalDoorstepGrams ?? 1000);
    setShowHoldOptions(false);
    setActivePickupId(pickup.id);
  };

  const handleQuickScan = () => {
    const query = scanInput.trim().toLowerCase();
    const match =
      pickups.find(
        (p) =>
          p.qrBatchCode?.toLowerCase() === query ||
          p.id.toLowerCase() === query
      ) ||
      hubQueue[0];

    if (match) {
      setScanInput(match.qrBatchCode || match.id);
      openInspection(match);
    }
  };

  if (activePickup) {
    const doorstepGrams = activePickup.totalDoorstepGrams || 0;
    const diffGrams = hubGramsInput - doorstepGrams;
    const isReceivingOnly = activePickup.itemStatus === 'In transit';

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#FAF8F2]/95 border-b border-[#E5E0D5] px-2 py-1.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActivePickupId(null)}
            aria-label="Back to hub queue"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[#0C291E] active:bg-[#ECE8DD]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-[#0C291E] truncate">
              {isReceivingOnly ? 'Receive batch' : 'Re-weigh & grade'} · {activePickup.id}
            </h2>
            <p className="text-xs text-[#446155] font-mono truncate">
              {activePickup.qrBatchCode || 'No QR'} · Rider {activePickup.riderName}
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-4 space-y-4 pb-32">
          {/* Core Business Rule Banner */}
          <div className="rounded-2xl bg-[#0C291E] text-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-[#A7EBC8]">Doorstep payout (locked)</p>
                <p className="font-display text-2xl font-bold tabular-nums">
                  {formatKes(activePickup.finalDoorstepKes || activePickup.estimatedMinKes)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#A7EBC8]">Doorstep weight</p>
                <p className="font-display text-lg font-bold tabular-nums">
                  {formatWeight(doorstepGrams)}
                </p>
              </div>
            </div>
            <p className="text-xs text-[#D5F9EA] mt-2 pt-2 border-t border-white/15">
              Amount is fixed at the doorstep. Your check decides whether it is released or put on hold.
            </p>
          </div>

          {!isReceivingOnly ? (
            <div className="rounded-2xl bg-white border border-[#E5E0D5] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0C291E] flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                  Hub bench scale weight
                </span>
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    Math.abs(diffGrams) <= 150 ? 'text-[#0D6E48]' : 'text-[#B42318]'
                  }`}
                >
                  {diffGrams === 0
                    ? 'Exact match'
                    : `${diffGrams > 0 ? '+' : ''}${formatWeight(diffGrams)} vs doorstep`}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-label="Decrease hub weight"
                  onClick={() => setHubGramsInput((v) => Math.max(100, v - 100))}
                  className="w-12 h-12 rounded-xl bg-[#F2EFE6] text-[#0C291E] flex items-center justify-center"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="font-display text-2xl font-bold text-[#0C291E] tabular-nums">
                  {formatWeight(hubGramsInput)}
                </span>
                <button
                  type="button"
                  aria-label="Increase hub weight"
                  onClick={() => setHubGramsInput((v) => v + 100)}
                  className="w-12 h-12 rounded-xl bg-[#2EE59D] text-[#0C291E] flex items-center justify-center"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : null}

          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 space-y-2">
            <h3 className="text-sm font-bold text-[#0C291E]">Tagged items</h3>
            {activePickup.items.map((it) => (
              <div
                key={it.id}
                className="py-2 border-t border-[#ECE8DD] flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-semibold text-[#0C291E] text-sm">{it.name}</p>
                  <p className="font-mono text-[#446155] mt-0.5">{it.qrTag || 'Untagged'}</p>
                </div>
                <span className="font-mono font-semibold text-[#0C291E] tabular-nums">
                  {formatWeight(it.doorstepGrams ?? it.estimatedGrams)}
                </span>
              </div>
            ))}
          </div>

          {showHoldOptions ? (
            <div className="rounded-2xl bg-[#FFF5D6] border border-[#F0D37A] p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-[#0C291E]">Why put payout on hold?</p>
              <div className="grid grid-cols-1 gap-2">
                {[
                  'Weight mismatch',
                  'Empty casing / non-ewaste inside',
                  'Missing tagged item',
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setHoldReason(reason)}
                    className={`min-h-[44px] px-3 rounded-xl text-left text-xs font-semibold border ${
                      holdReason === reason
                        ? 'bg-[#0C291E] text-white border-[#0C291E]'
                        : 'bg-white text-[#0C291E] border-[#E5E0D5]'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Bottom Thumb Actions */}
        <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5E0D5] p-4 space-y-2">
          {isReceivingOnly ? (
            <button
              type="button"
              onClick={() => {
                onHubUpdate(activePickup.id, {
                  itemStatus: 'Received at hub',
                  moneyStatus: 'Awaiting hub check',
                });
              }}
              className="w-full min-h-[52px] rounded-2xl bg-[#2EE59D] text-[#0C291E] font-bold text-sm flex items-center justify-center gap-2"
            >
              <PackageCheck className="w-5 h-5" aria-hidden="true" />
              <span>Confirm received at hub</span>
            </button>
          ) : showHoldOptions ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowHoldOptions(false)}
                className="min-h-[50px] rounded-2xl bg-[#F2EFE6] text-[#0C291E] font-semibold text-sm"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  onHubUpdate(activePickup.id, {
                    itemStatus: 'Checked',
                    moneyStatus: 'On hold',
                    totalHubGrams: hubGramsInput,
                    hubCheckedBy: isHubLead ? 'Achieng Omondi (Lead)' : 'Achieng Omondi',
                    statusNote: holdReason,
                  });
                  setActivePickupId(null);
                }}
                className="min-h-[50px] rounded-2xl bg-[#B42318] text-white font-bold text-sm"
              >
                Confirm hold
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setShowHoldOptions(true)}
                className="col-span-1 min-h-[52px] rounded-2xl bg-[#FFF5D6] text-[#8C5200] font-bold text-xs flex items-center justify-center gap-1"
              >
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                <span>Hold</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onHubUpdate(activePickup.id, {
                    itemStatus: 'Checked',
                    moneyStatus: 'Ready for approval',
                    totalHubGrams: hubGramsInput,
                    hubCheckedBy: isHubLead ? 'Achieng Omondi (Lead)' : 'Achieng Omondi',
                  });
                  setActivePickupId(null);
                }}
                className="col-span-2 min-h-[52px] rounded-2xl bg-[#2EE59D] text-[#0C291E] font-bold text-sm flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" aria-hidden="true" />
                <span>Pass → Ready for approval</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#FAF8F2]">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#FAF8F2]/95 border-b border-[#E5E0D5] px-4 h-[52px] flex items-center justify-between shrink-0">
        <div>
          <p className="text-[11px] font-medium text-[#446155] leading-none">
            Westlands Hub · Achieng Omondi
          </p>
          <h2 className="text-base font-bold text-[#0C291E] leading-tight mt-0.5">
            {isHubLead ? 'Hub Lead Desk' : 'Hub Floor Check'}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setIsHubLead((v) => !v)}
          className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
            isHubLead
              ? 'bg-[#0C291E] text-white border-[#0C291E]'
              : 'bg-white text-[#0C291E] border-[#D5CFC2]'
          }`}
        >
          {isHubLead ? 'Lead: On' : 'Lead view'}
        </button>
      </div>

      {stateMode === 'offline' ? <OfflineBanner /> : null}

      <div className="flex-1 overflow-y-auto phone-scroll pb-6">
        {stateMode === 'loading' ? (
          <LoadingSkeletonView />
        ) : stateMode === 'error' ? (
          <ErrorView onRetry={onRetry} />
        ) : (
          <div className="p-4 space-y-4">
            {/* USB / Camera QR Scan Bar */}
            <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3 space-y-2">
              <label htmlFor="hub-qr-input" className="text-xs font-semibold text-[#0C291E] block">
                USB scanner or QR code lookup
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="hub-qr-input"
                  type="text"
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  placeholder="Scan QR-WST-397 or EM-1041"
                  className="flex-1 min-h-[48px] px-3 rounded-xl bg-[#FAF8F2] border border-[#D5CFC2] font-mono text-xs text-[#0C291E]"
                />
                <button
                  type="button"
                  onClick={handleQuickScan}
                  className="min-h-[48px] px-3.5 rounded-xl bg-[#0C291E] text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <QrCode className="w-4 h-4 text-[#2EE59D]" aria-hidden="true" />
                  <span>Scan</span>
                </button>
              </div>
            </div>

            {stateMode === 'empty' || hubQueue.length === 0 ? (
              <EmptyView
                title="Hub floor is clear"
                message="No incoming rider bags or held batches waiting at Westlands Hub."
              />
            ) : (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#0C291E]">
                  Needs hub action ({hubQueue.length})
                </h3>
                {hubQueue.map((pickup) => (
                  <button
                    key={pickup.id}
                    type="button"
                    onClick={() => openInspection(pickup)}
                    className="w-full text-left rounded-2xl bg-white border border-[#E5E0D5] p-3.5 hover:border-[#0C291E]/40 active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs text-[#446155]">
                          <span className="font-mono font-bold text-[#0C291E]">
                            {pickup.qrBatchCode || pickup.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Rider {pickup.riderName}</span>
                        </div>
                        <p className="text-sm font-bold text-[#0C291E] mt-0.5">
                          {pickup.minterName} · {pickup.neighbourhood}
                        </p>
                        {pickup.moneyStatus === 'On hold' && (
                          <p className="text-xs text-[#8C5200] font-semibold mt-0.5 flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                            {pickup.statusNote || 'On hold for Hub Lead'}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-display text-sm font-bold text-[#0C291E] tabular-nums">
                          {formatWeight(pickup.totalDoorstepGrams || 0)}
                        </p>
                        <p className="text-[11px] text-[#446155] tabular-nums">
                          {formatKes(pickup.finalDoorstepKes || 0)}
                        </p>
                      </div>
                    </div>

                    <DualStatusCompact
                      itemStatus={pickup.itemStatus}
                      moneyStatus={pickup.moneyStatus}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
