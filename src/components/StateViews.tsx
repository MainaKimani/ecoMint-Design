import React from 'react';
import {AlertCircle, RefreshCw, WifiOff} from 'lucide-react';
import {EmptyStateIllustration} from './EcoMintIllustrations';

export function OfflineBanner({
  pendingSyncCount = 0,
  onSyncNow,
}: {
  pendingSyncCount?: number;
  onSyncNow?: () => void;
}) {
  return (
    <div
      role="status"
      className="mx-4 mt-3 rounded-2xl bg-[#FFF5D6] border border-[#F0D37A] px-3.5 py-2.5 flex items-center justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <WifiOff className="w-4 h-4 text-[#8C5200] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#0C291E] leading-tight">You are offline</p>
          <p className="text-[11px] text-[#5C4510] leading-snug mt-0.5">
            {pendingSyncCount > 0
              ? `${pendingSyncCount} update${pendingSyncCount > 1 ? 's' : ''} saved on phone. Ready when data returns.`
              : 'Saved pickups stay visible. New actions queue until signal returns.'}
          </p>
        </div>
      </div>
      {onSyncNow ? (
        <button
          type="button"
          onClick={onSyncNow}
          className="min-h-[48px] px-3 rounded-xl bg-[#0C291E] text-white text-xs font-semibold shrink-0 whitespace-nowrap active:scale-[0.98] transition-transform"
        >
          Reconnect
        </button>
      ) : null}
    </div>
  );
}

export function LoadingSkeletonView() {
  return (
    <div className="p-4 space-y-4 animate-pulse" aria-label="Loading screen">
      <div className="h-28 rounded-2xl bg-[#E9E4D8]" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-20 rounded-2xl bg-[#E9E4D8]" />
        <div className="h-20 rounded-2xl bg-[#E9E4D8]" />
      </div>
      <div className="space-y-3 pt-2">
        <div className="h-4 w-32 rounded bg-[#E2DDD0]" />
        <div className="h-32 rounded-2xl bg-[#E9E4D8]" />
        <div className="h-32 rounded-2xl bg-[#E9E4D8]" />
      </div>
    </div>
  );
}

export function EmptyView({
  title,
  message,
  ctaLabel,
  onAction,
}: {
  title: string;
  message: string;
  ctaLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="px-6 py-12 flex flex-col items-center text-center">
      <EmptyStateIllustration className="w-32 h-28 mb-4" />
      <h2 className="text-lg font-bold text-[#0C291E]">{title}</h2>
      <p className="text-sm text-[#446155] mt-1.5 max-w-[260px] leading-relaxed">{message}</p>
      {ctaLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 min-h-[48px] px-6 rounded-2xl bg-[#2EE59D] text-[#0C291E] font-bold text-sm shadow-sm active:scale-[0.98] transition-transform"
        >
          {ctaLabel}
        </button>
      ) : null}
    </div>
  );
}

export function ErrorView({
  title = 'Could not reach EcoMint',
  message = 'Mobile data looks patchy right now. Your saved records are safe.',
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry: () => void;
}) {
  return (
    <div className="px-6 py-12 flex flex-col items-center text-center">
      <div className="w-14 h-14 rounded-2xl bg-[#FDECEC] flex items-center justify-center mb-4">
        <AlertCircle className="w-7 h-7 text-[#B42318]" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-bold text-[#0C291E]">{title}</h2>
      <p className="text-sm text-[#446155] mt-1.5 max-w-[260px] leading-relaxed">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 min-h-[48px] px-6 rounded-2xl bg-[#0C291E] text-white font-semibold text-sm flex items-center gap-2 active:scale-[0.98] transition-transform"
      >
        <RefreshCw className="w-4 h-4" aria-hidden="true" />
        <span>Try again</span>
      </button>
    </div>
  );
}
