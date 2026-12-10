import React from 'react';
import {ArrowLeft, MapPin, Phone, QrCode, Scale, ShieldCheck} from 'lucide-react';
import {PickupRecord} from '../types/ecomint';
import {formatKes, formatWeight} from '../utils/formatters';
import {DualStatusTimeline} from '../components/DualStatusPanel';
import {GadgetIcon} from '../components/EcoMintIllustrations';

interface PickupDetailViewProps {
  pickup: PickupRecord;
  onBack: () => void;
  onCancelPickup?: (id: string) => void;
  viewerPerspective: 'minter' | 'ops';
}

export function PickupDetailView({
  pickup,
  onBack,
  onCancelPickup,
  viewerPerspective,
}: PickupDetailViewProps) {
  const canCancel =
    viewerPerspective === 'minter' &&
    (pickup.itemStatus === 'Booked' || pickup.itemStatus === 'Scheduled');

  const hasDoorstepTotal = typeof pickup.finalDoorstepKes === 'number';
  const displayWeight = pickup.totalDoorstepGrams
    ? formatWeight(pickup.totalDoorstepGrams)
    : formatWeight(pickup.items.reduce((sum, it) => sum + it.estimatedGrams, 0));

  return (
    <div className="flex flex-col h-full bg-[#FAF8F2]">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-[#FAF8F2]/95 backdrop-blur-sm border-b border-[#E5E0D5] px-2 py-1.5 flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[#0C291E] active:bg-[#ECE8DD] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-[#0C291E] truncate">
            Pickup {pickup.id}
          </h2>
          <p className="text-xs text-[#446155] truncate">
            {pickup.pickupDate} · {pickup.timeWindow}
          </p>
        </div>
        {pickup.qrBatchCode ? (
          <span className="font-mono text-[11px] font-semibold text-[#0C291E] bg-[#E6F7EF] px-2.5 py-1 rounded-lg mr-2 shrink-0">
            {pickup.qrBatchCode}
          </span>
        ) : null}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto phone-scroll p-4 space-y-4 pb-8">
        {/* Money Summary Card */}
        <div className="rounded-2xl bg-[#0C291E] text-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#A7EBC8] font-medium">
                {hasDoorstepTotal ? 'Final doorstep payout' : 'Estimated payout'}
              </p>
              <p className="font-display text-2xl font-bold tabular-nums mt-0.5 tracking-tight">
                {hasDoorstepTotal
                  ? formatKes(pickup.finalDoorstepKes!)
                  : `${formatKes(pickup.estimatedMinKes)} – ${formatKes(pickup.estimatedMaxKes)}`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#A7EBC8] font-medium">Total weight</p>
              <p className="font-display text-lg font-bold tabular-nums mt-0.5">
                {displayWeight}
              </p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-white/15 flex items-center gap-2 text-xs text-[#D5F9EA]">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#2EE59D]" aria-hidden="true" />
            <span>
              {hasDoorstepTotal
                ? 'Price locked at doorstep. Hub check confirms items before M-Pesa release.'
                : 'Exact price is weighed and locked by your Mint Rider at the doorstep.'}
            </span>
          </div>
        </div>

        {/* Dual Status Timelines */}
        <DualStatusTimeline
          itemStatus={pickup.itemStatus}
          moneyStatus={pickup.moneyStatus}
          statusNote={pickup.statusNote}
          mpesaRef={pickup.mpesaRef}
          minterPhone={pickup.minterPhone}
        />

        {/* Location & Contacts */}
        <section className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 space-y-3">
          <h3 className="text-sm font-bold text-[#0C291E]">Collection details</h3>
          <div className="flex items-start gap-2.5 text-xs text-[#2D4A3E]">
            <MapPin className="w-4 h-4 text-[#0D7A52] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#0C291E]">{pickup.neighbourhood}</p>
              <p className="text-[#446155] mt-0.5">{pickup.landmark}</p>
            </div>
          </div>

          <div className="pt-2.5 border-t border-[#ECE8DD] flex items-center justify-between gap-2 text-xs">
            <div>
              <p className="text-[#446155]">
                {viewerPerspective === 'minter' ? 'Mint Rider' : 'Seller'}
              </p>
              <p className="font-semibold text-[#0C291E] mt-0.5">
                {viewerPerspective === 'minter' ? pickup.riderName : pickup.minterName}
              </p>
              <p className="font-mono text-[11px] text-[#446155] tabular-nums mt-0.5">
                {viewerPerspective === 'minter' ? pickup.riderPhone : pickup.minterPhone}
              </p>
            </div>
            <a
              href={`tel:${(viewerPerspective === 'minter' ? pickup.riderPhone : pickup.minterPhone).replace(/\s+/g, '')}`}
              className="min-h-[48px] px-4 rounded-xl bg-[#E6F7EF] text-[#0D6E48] font-semibold text-xs flex items-center gap-1.5 active:scale-[0.98] transition-transform"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call</span>
            </a>
          </div>
        </section>

        {/* Items List */}
        <section className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-sm font-bold text-[#0C291E]">
              Gadgets ({pickup.items.length})
            </h3>
            {pickup.totalHubGrams ? (
              <span className="text-xs text-[#446155] tabular-nums flex items-center gap-1">
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                Hub: {formatWeight(pickup.totalHubGrams)}
              </span>
            ) : null}
          </div>
          <div className="divide-y divide-[#ECE8DD]">
            {pickup.items.map((item) => {
              const weightGrams = item.doorstepGrams ?? item.estimatedGrams;
              return (
                <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF8F2] border border-[#ECE8DD] flex items-center justify-center shrink-0">
                    <GadgetIcon category={item.category} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#0C291E] truncate">{item.name}</p>
                    <p className="text-xs text-[#446155] tabular-nums mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span>{formatWeight(weightGrams)}</span>
                      {item.qrTag ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 font-mono text-[11px]">
                            <QrCode className="w-3 h-3" aria-hidden="true" />
                            {item.qrTag}
                          </span>
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#0C291E] tabular-nums">
                      {item.doorstepKes ? formatKes(item.doorstepKes) : 'Est.'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {canCancel && onCancelPickup ? (
          <button
            type="button"
            onClick={() => onCancelPickup(pickup.id)}
            className="w-full min-h-[48px] rounded-2xl border border-[#F3C6C3] bg-[#FDECEC] text-[#B42318] font-semibold text-sm active:scale-[0.99] transition-transform"
          >
            Cancel this pickup
          </button>
        ) : null}
      </div>
    </div>
  );
}
