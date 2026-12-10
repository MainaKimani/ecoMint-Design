import React, {useMemo, useState} from 'react';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Coins,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import {ItemStatus, MoneyStatus, PickupRecord, ScreenStateMode} from '../../types/ecomint';
import {formatKes, formatWeight} from '../../utils/formatters';
import {DualStatusCompact, DualStatusTimeline} from '../DualStatusPanel';
import {EmptyView, ErrorView, LoadingSkeletonView, OfflineBanner} from '../StateViews';

interface AdminScreensProps {
  pickups: PickupRecord[];
  stateMode: ScreenStateMode;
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

type AdminTab = 'payouts' | 'ops';
type PayoutFilter = 'action' | 'paid' | 'all';

export function AdminScreens({
  pickups,
  stateMode,
  onRetry,
  onAdminPayoutAction,
}: AdminScreensProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('payouts');
  const [filter, setFilter] = useState<PayoutFilter>('action');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredPickups = useMemo(() => {
    if (filter === 'action') {
      return pickups.filter(
        (p) =>
          p.moneyStatus === 'Ready for approval' ||
          p.moneyStatus === 'Payout failed' ||
          p.moneyStatus === 'On hold'
      );
    }
    if (filter === 'paid') {
      return pickups.filter((p) => p.moneyStatus === 'Paid');
    }
    return pickups;
  }, [pickups, filter]);

  const opsStats = useMemo(() => {
    const readyKes = pickups
      .filter((p) => p.moneyStatus === 'Ready for approval')
      .reduce((s, p) => s + (p.finalDoorstepKes || 0), 0);
    const paidKes = pickups
      .filter((p) => p.moneyStatus === 'Paid')
      .reduce((s, p) => s + (p.finalDoorstepKes || 0), 0);
    const totalKg = pickups.reduce(
      (s, p) => s + (p.totalHubGrams ?? p.totalDoorstepGrams ?? 0),
      0
    );
    const riderFees = pickups
      .filter((p) => p.itemStatus !== 'Cancelled' && p.itemStatus !== 'Booked')
      .reduce((s, p) => s + p.riderTripFeeKes, 0);
    return {readyKes, paidKes, totalKg, riderFees};
  }, [pickups]);

  const selectedPickup = pickups.find((p) => p.id === selectedId) || null;

  if (selectedPickup) {
    const amount = selectedPickup.finalDoorstepKes ?? selectedPickup.estimatedMinKes;
    const canApprove =
      selectedPickup.moneyStatus === 'Ready for approval' ||
      selectedPickup.moneyStatus === 'On hold';
    const canRetry = selectedPickup.moneyStatus === 'Payout failed';

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#FAF8F2]/95 border-b border-[#E5E0D5] px-2 py-1.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            aria-label="Back to payouts"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[#0C291E] active:bg-[#ECE8DD]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-[#0C291E] truncate">
              Payout {selectedPickup.id}
            </h2>
            <p className="text-xs text-[#446155] truncate">
              {selectedPickup.minterName} · {selectedPickup.minterPhone}
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-4 space-y-4 pb-36">
          <div className="rounded-2xl bg-[#0C291E] text-white p-4">
            <p className="text-xs text-[#A7EBC8]">M-Pesa payout amount</p>
            <p className="font-display text-3xl font-bold tabular-nums mt-0.5">
              {formatKes(amount)}
            </p>
            <p className="text-xs text-[#D5F9EA] mt-1 font-mono">
              Recipient: {selectedPickup.minterPhone}
            </p>
          </div>

          <DualStatusTimeline
            itemStatus={selectedPickup.itemStatus}
            moneyStatus={selectedPickup.moneyStatus}
            statusNote={selectedPickup.statusNote}
            mpesaRef={selectedPickup.mpesaRef}
            minterPhone={selectedPickup.minterPhone}
          />

          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#446155]">Doorstep scale</span>
              <span className="font-bold text-[#0C291E] tabular-nums">
                {formatWeight(selectedPickup.totalDoorstepGrams || 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#446155]">Hub check scale</span>
              <span className="font-bold text-[#0C291E] tabular-nums">
                {selectedPickup.totalHubGrams
                  ? formatWeight(selectedPickup.totalHubGrams)
                  : 'Pending'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#446155]">Hub agent</span>
              <span className="font-semibold text-[#0C291E]">
                {selectedPickup.hubCheckedBy || 'Awaiting check'}
              </span>
            </div>
          </div>
        </div>

        {(canApprove || canRetry) && (
          <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5E0D5] p-4 space-y-2">
            <button
              type="button"
              onClick={() => {
                onAdminPayoutAction(selectedPickup.id, {
                  itemStatus: 'Completed',
                  moneyStatus: 'Paid',
                  approvedBy: 'Fatuma Hassan',
                  mpesaRef: `SJL${Math.floor(100000 + Math.random() * 899999)}P`,
                  statusNote: undefined,
                });
              }}
              className="w-full min-h-[52px] rounded-2xl bg-[#2EE59D] text-[#0C291E] font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              {canRetry ? (
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              )}
              <span>
                {canRetry
                  ? `Retry M-Pesa (${formatKes(amount)})`
                  : `Approve & send ${formatKes(amount)} to M-Pesa`}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onAdminPayoutAction(selectedPickup.id, {
                    itemStatus: 'Checked',
                    moneyStatus: 'Payout failed',
                    statusNote: 'M-Pesa gateway timeout. Retry payout.',
                  });
                }}
                className="min-h-[48px] rounded-xl bg-[#FFF5D6] text-[#8C5200] font-semibold text-xs"
              >
                Test M-Pesa fail
              </button>
              <button
                type="button"
                onClick={() => {
                  onAdminPayoutAction(selectedPickup.id, {
                    itemStatus: 'Checked',
                    moneyStatus: 'Rejected',
                    statusNote: 'Rejected by Admin after hub hold review.',
                  });
                }}
                className="min-h-[48px] rounded-xl bg-[#FDECEC] text-[#B42318] font-semibold text-xs flex items-center justify-center gap-1"
              >
                <XCircle className="w-4 h-4" aria-hidden="true" />
                <span>Reject</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#FAF8F2]">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#FAF8F2]/95 border-b border-[#E5E0D5] px-4 h-[52px] flex items-center justify-between shrink-0">
        <div>
          <p className="text-[11px] font-medium text-[#446155] leading-none">
            Finance & Ops · Fatuma Hassan
          </p>
          <h2 className="text-base font-bold text-[#0C291E] leading-tight mt-0.5">
            {activeTab === 'payouts' ? 'M-Pesa Payouts' : 'Nairobi Ops'}
          </h2>
        </div>
        <span className="font-mono text-xs font-bold text-[#0D6E48] tabular-nums">
          {formatKes(opsStats.readyKes)} ready
        </span>
      </div>

      {stateMode === 'offline' ? <OfflineBanner /> : null}

      <div className="flex-1 overflow-y-auto phone-scroll pb-6">
        {stateMode === 'loading' ? (
          <LoadingSkeletonView />
        ) : stateMode === 'error' ? (
          <ErrorView onRetry={onRetry} />
        ) : activeTab === 'payouts' ? (
          <div className="p-4 space-y-3">
            {/* Segmented Filter */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#ECE8DD]">
              {(
                [
                  {id: 'action', label: 'Needs action'},
                  {id: 'paid', label: 'Paid'},
                  {id: 'all', label: 'All'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? 'bg-white text-[#0C291E] shadow-xs'
                      : 'text-[#446155]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {stateMode === 'empty' || filteredPickups.length === 0 ? (
              <EmptyView
                title="No payouts in this view"
                message="Every hub-checked pickup has been settled to M-Pesa."
              />
            ) : (
              <div className="space-y-3">
                {filteredPickups.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className="w-full text-left rounded-2xl bg-white border border-[#E5E0D5] p-3.5 hover:border-[#0C291E]/40 active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-[#446155]">
                          {p.id} · {p.neighbourhood}
                        </p>
                        <p className="text-sm font-bold text-[#0C291E] truncate mt-0.5">
                          {p.minterName}
                        </p>
                      </div>
                      <p className="font-display text-base font-bold text-[#0C291E] tabular-nums shrink-0">
                        {formatKes(p.finalDoorstepKes ?? p.estimatedMinKes)}
                      </p>
                    </div>
                    <DualStatusCompact
                      itemStatus={p.itemStatus}
                      moneyStatus={p.moneyStatus}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Ops Overview Tab */
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5">
                <p className="text-xs text-[#446155]">Paid to M-Pesa</p>
                <p className="font-display text-xl font-bold text-[#0D6E48] tabular-nums mt-1">
                  {formatKes(opsStats.paidKes)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5">
                <p className="text-xs text-[#446155]">Ready to approve</p>
                <p className="font-display text-xl font-bold text-[#8C5200] tabular-nums mt-1">
                  {formatKes(opsStats.readyKes)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5">
                <p className="text-xs text-[#446155]">E-waste weighed</p>
                <p className="font-display text-xl font-bold text-[#0C291E] tabular-nums mt-1">
                  {formatWeight(opsStats.totalKg)}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5">
                <p className="text-xs text-[#446155]">Rider trip pay</p>
                <p className="font-display text-xl font-bold text-[#0C291E] tabular-nums mt-1">
                  {formatKes(opsStats.riderFees)}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E5E0D5] p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[#0C291E]">Nairobi zones today</h3>
              {['Kileleshwa', 'Ruaka', 'Westlands', 'Embakasi', 'Rongai', 'Kasarani'].map(
                (zone) => {
                  const count = pickups.filter((p) => p.neighbourhood === zone).length;
                  return (
                    <div
                      key={zone}
                      className="flex items-center justify-between text-xs py-1.5 border-t border-[#ECE8DD] first:border-t-0"
                    >
                      <span className="font-semibold text-[#0C291E]">{zone}</span>
                      <span className="font-mono text-[#446155] tabular-nums">
                        {count} pickup{count === 1 ? '' : 's'}
                      </span>
                    </div>
                  );
                }
              )}
            </div>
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
          onClick={() => setActiveTab('payouts')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] ${
            activeTab === 'payouts' ? 'text-[#0C291E] font-bold' : 'text-[#5A7569] font-medium'
          }`}
        >
          <Coins className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px]">Approvals</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ops')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] ${
            activeTab === 'ops' ? 'text-[#0C291E] font-bold' : 'text-[#5A7569] font-medium'
          }`}
        >
          <BarChart3 className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px]">Nairobi ops</span>
        </button>
      </nav>
    </div>
  );
}
