import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coins,
  Package,
  Truck,
  XCircle,
} from 'lucide-react';
import {ItemStatus, MoneyStatus} from '../types/ecomint';
import {
  getItemStepIndex,
  getItemTone,
  getMoneyStepIndex,
  getMoneyTone,
  ITEM_TIMELINE_STEPS,
  MONEY_TIMELINE_STEPS,
  SemanticTone,
} from '../utils/formatters';

function toneClasses(tone: SemanticTone): {bg: string; text: string; bar: string} {
  switch (tone) {
    case 'mint':
      return {bg: 'bg-[#E6F7EF]', text: 'text-[#0D6E48]', bar: 'bg-[#14B87A]'};
    case 'gold':
      return {bg: 'bg-[#FFF5D6]', text: 'text-[#8C5200]', bar: 'bg-[#F5B700]'};
    case 'info':
      return {bg: 'bg-[#E8F4FC]', text: 'text-[#0E5A8A]', bar: 'bg-[#1C82C2]'};
    case 'danger':
      return {bg: 'bg-[#FDECEC]', text: 'text-[#B42318]', bar: 'bg-[#D92D20]'};
    case 'neutral':
      return {bg: 'bg-[#F2EFE6]', text: 'text-[#2D4A3E]', bar: 'bg-[#5A7569]'};
  }
}

function ItemStatusIcon({status}: {status: ItemStatus}) {
  if (status === 'Completed' || status === 'Checked') {
    return <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  if (status === 'Cancelled' || status === 'Missed') {
    return <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  if (status === 'Rider on the way' || status === 'In transit') {
    return <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  return <Package className="w-4 h-4 shrink-0" aria-hidden="true" />;
}

function MoneyStatusIcon({status}: {status: MoneyStatus}) {
  if (status === 'Paid' || status === 'Approved') {
    return <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  if (status === 'Payout failed' || status === 'Rejected') {
    return <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  if (status === 'On hold') {
    return <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  if (status === 'Ready for approval') {
    return <Coins className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  return <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />;
}

interface DualStatusCompactProps {
  itemStatus: ItemStatus;
  moneyStatus: MoneyStatus;
}

/**
 * Compact dual-status block shown on pickup list cards.
 * Keeps "Where the items are" and "Where the money is" visually distinct without pill clutter.
 */
export function DualStatusCompact({itemStatus, moneyStatus}: DualStatusCompactProps) {
  const itemTone = toneClasses(getItemTone(itemStatus));
  const moneyTone = toneClasses(getMoneyTone(moneyStatus));
  const itemIndex = getItemStepIndex(itemStatus);
  const moneyIndex = getMoneyStepIndex(moneyStatus);

  const itemPercent =
    itemIndex >= 0 ? Math.round(((itemIndex + 1) / ITEM_TIMELINE_STEPS.length) * 100) : 100;
  const moneyPercent =
    moneyIndex >= 0 ? Math.round(((moneyIndex + 1) / MONEY_TIMELINE_STEPS.length) * 100) : 100;

  return (
    <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#ECE8DD]">
      {/* Track 1: Items */}
      <div className={`rounded-xl px-3 py-2.5 ${itemTone.bg}`}>
        <div className="text-[11px] font-medium text-[#446155] leading-none mb-1.5">
          Items
        </div>
        <div className={`flex items-center gap-1.5 text-[12px] font-semibold leading-tight ${itemTone.text}`}>
          <ItemStatusIcon status={itemStatus} />
          <span className="truncate">{itemStatus}</span>
        </div>
        <div className="mt-2 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-200 ${itemTone.bar}`}
            style={{width: `${itemPercent}%`}}
          />
        </div>
      </div>

      {/* Track 2: Money */}
      <div className={`rounded-xl px-3 py-2.5 ${moneyTone.bg}`}>
        <div className="text-[11px] font-medium text-[#446155] leading-none mb-1.5">
          Money
        </div>
        <div className={`flex items-center gap-1.5 text-[12px] font-semibold leading-tight ${moneyTone.text}`}>
          <MoneyStatusIcon status={moneyStatus} />
          <span className="truncate">{moneyStatus}</span>
        </div>
        <div className="mt-2 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-200 ${moneyTone.bar}`}
            style={{width: `${moneyPercent}%`}}
          />
        </div>
      </div>
    </div>
  );
}

interface DualStatusTimelineProps {
  itemStatus: ItemStatus;
  moneyStatus: MoneyStatus;
  statusNote?: string;
  mpesaRef?: string;
  minterPhone?: string;
}

/**
 * Full dual-track timeline for Pickup Detail screens.
 */
export function DualStatusTimeline({
  itemStatus,
  moneyStatus,
  statusNote,
  mpesaRef,
  minterPhone,
}: DualStatusTimelineProps) {
  const itemIndex = getItemStepIndex(itemStatus);
  const moneyIndex = getMoneyStepIndex(moneyStatus);
  const itemTone = toneClasses(getItemTone(itemStatus));
  const moneyTone = toneClasses(getMoneyTone(moneyStatus));

  return (
    <div className="space-y-3">
      {/* Track 1: Item location */}
      <section className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div>
            <p className="text-xs font-medium text-[#446155]">Where the items are</p>
            <h3 className={`text-sm font-bold flex items-center gap-1.5 mt-0.5 ${itemTone.text}`}>
              <ItemStatusIcon status={itemStatus} />
              <span>{itemStatus}</span>
            </h3>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#5A7569]">
            {itemIndex >= 0 ? `${itemIndex + 1}/${ITEM_TIMELINE_STEPS.length}` : 'Stopped'}
          </span>
        </div>

        {/* Stepper bar */}
        {itemIndex >= 0 ? (
          <div className="grid grid-cols-9 gap-1 mb-2" aria-label="Item progress steps">
            {ITEM_TIMELINE_STEPS.map((step, idx) => (
              <div
                key={step}
                title={step}
                className={`h-2 rounded-full transition-colors ${
                  idx <= itemIndex ? itemTone.bar : 'bg-[#ECE8DD]'
                }`}
              />
            ))}
          </div>
        ) : null}
        <p className="text-xs text-[#446155] leading-relaxed">
          {itemStatus === 'Booked' && 'Pickup booked. We are assigning a Mint Rider in your area.'}
          {itemStatus === 'Scheduled' && 'Mint Rider assigned for your selected collection day.'}
          {itemStatus === 'Rider on the way' && 'Your Mint Rider is heading to your gate now.'}
          {itemStatus === 'Arrived' && 'Rider is at your gate with a digital scale and QR stickers.'}
          {itemStatus === 'Collected' && 'Weighed and tagged at your doorstep. Final payout locked.'}
          {itemStatus === 'In transit' && 'Items are on the boda-boda heading to the EcoMint Hub.'}
          {itemStatus === 'Received at hub' && 'Scanned in at the EcoMint Hub. Waiting for agent check.'}
          {itemStatus === 'Checked' && 'Hub Agent re-weighed and verified your items.'}
          {itemStatus === 'Completed' && 'Collection and hub processing finished.'}
          {(itemStatus === 'Cancelled' || itemStatus === 'Missed') &&
            (statusNote || 'Pickup did not take place. You can book a new day anytime.')}
        </p>
      </section>

      {/* Track 2: Money flow */}
      <section className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div>
            <p className="text-xs font-medium text-[#446155]">Where the money is</p>
            <h3 className={`text-sm font-bold flex items-center gap-1.5 mt-0.5 ${moneyTone.text}`}>
              <MoneyStatusIcon status={moneyStatus} />
              <span>{moneyStatus}</span>
            </h3>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#5A7569]">
            {moneyIndex >= 0 ? `${moneyIndex + 1}/${MONEY_TIMELINE_STEPS.length}` : 'Action'}
          </span>
        </div>

        {moneyIndex >= 0 ? (
          <div className="grid grid-cols-4 gap-1.5 mb-2" aria-label="Money progress steps">
            {MONEY_TIMELINE_STEPS.map((step, idx) => (
              <div
                key={step}
                title={step}
                className={`h-2 rounded-full transition-colors ${
                  idx <= moneyIndex ? moneyTone.bar : 'bg-[#ECE8DD]'
                }`}
              />
            ))}
          </div>
        ) : null}

        <p className="text-xs text-[#446155] leading-relaxed">
          {moneyStatus === 'Awaiting hub check' &&
            'Doorstep payout is locked once weighed. Money releases after the hub confirms items.'}
          {moneyStatus === 'Ready for approval' &&
            'Hub check passed. Waiting for EcoMint finance approval to send to M-Pesa.'}
          {moneyStatus === 'Approved' && 'Approved by EcoMint finance. M-Pesa transfer queued.'}
          {moneyStatus === 'Paid' &&
            `Sent to M-Pesa (${minterPhone || '+254 712 345 678'})${mpesaRef ? ` · Ref ${mpesaRef}` : ''}.`}
          {moneyStatus === 'On hold' &&
            (statusNote || 'Flagged during hub check for a supervisor review.')}
          {moneyStatus === 'Rejected' &&
            (statusNote || 'Hub check rejected this payout. Contact EcoMint support for details.')}
          {moneyStatus === 'Payout failed' &&
            (statusNote || 'M-Pesa transfer did not go through. EcoMint ops will retry.')}
        </p>
      </section>
    </div>
  );
}
