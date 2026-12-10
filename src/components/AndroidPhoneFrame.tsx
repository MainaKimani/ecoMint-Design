import React from 'react';
import {Battery, Signal, Wifi, WifiOff} from 'lucide-react';

interface AndroidPhoneFrameProps {
  isOffline: boolean;
  darkStatus?: boolean;
  children: React.ReactNode;
}

export function AndroidPhoneFrame({
  isOffline,
  darkStatus = false,
  children,
}: AndroidPhoneFrameProps) {
  return (
    <div className="mx-auto w-full max-w-[390px] sm:w-[390px] sm:h-[844px] h-[calc(100dvh-130px)] min-h-[620px] rounded-[38px] bg-[#131D19] p-[10px] shadow-[0_24px_60px_-15px_rgba(12,41,30,0.28)] border border-[#24372F] flex flex-col shrink-0">
      <div className="relative flex-1 rounded-[30px] bg-[#FAF8F2] overflow-hidden flex flex-col">
        {/* Android Status Bar (28px) */}
        <div
          className={`h-7 px-5 flex items-center justify-between text-[11px] font-semibold shrink-0 select-none ${
            darkStatus ? 'bg-[#0C291E] text-white' : 'bg-[#FAF8F2] text-[#0C291E]'
          }`}
        >
          <span className="tabular-nums">10:33</span>
          {/* Subtle camera punch-hole */}
          <div className="w-3 h-3 rounded-full bg-[#131D19]" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            {isOffline ? (
              <WifiOff className="w-3.5 h-3.5 text-[#D92D20]" aria-label="Offline" />
            ) : (
              <>
                <Signal className="w-3.5 h-3.5" aria-hidden="true" />
                <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
              </>
            )}
            <Battery className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>

        {/* App Viewport */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{children}</div>

        {/* Android Gesture Bar (16px) */}
        <div className="h-4 bg-white/95 flex items-center justify-center shrink-0">
          <div className="w-24 h-1 rounded-full bg-[#0C291E]/25" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
