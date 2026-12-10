import React from 'react';
import {
  BulkCategoryId,
  DeviceCategoryId,
  DeviceConditionId,
  GadgetCategory,
} from '../types/ecomint';

export function EcoMintLogoMark({className = 'w-7 h-7'}: {className?: string}) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="10" fill="#2EE59D" />
      <path
        d="M11 23.5C11 16.5 16.5 11 24.5 11C24.5 18.5 19.5 23.5 12.5 23.5H11Z"
        fill="#0C291E"
      />
      <path
        d="M11 25.5C14.5 21 18.5 17.5 23 14.5"
        stroke="#2EE59D"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="24.5" cy="24" r="4.5" fill="#F5B700" stroke="#0C291E" strokeWidth="1.75" />
    </svg>
  );
}

export function HeroCashTechIllustration({className = 'w-28 h-24'}: {className?: string}) {
  return (
    <svg viewBox="0 0 132 104" fill="none" className={className} aria-hidden="true">
      {/* Soft mint aura */}
      <circle cx="68" cy="52" r="42" fill="#D5F9EA" />
      {/* Leaf behind */}
      <path
        d="M84 18C99 16 112 24 114 39C100 41 87 34 84 18Z"
        fill="#2EE59D"
        stroke="#0C291E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M87 35L104 26" stroke="#0C291E" strokeWidth="1.75" strokeLinecap="round" />
      {/* Laptop body */}
      <rect
        x="24"
        y="34"
        width="54"
        height="36"
        rx="5"
        fill="#FAF8F2"
        stroke="#0C291E"
        strokeWidth="2.2"
      />
      <rect x="30" y="40" width="42" height="24" rx="2" fill="#E6F7EF" />
      <path
        d="M16 70H86L82 77H20L16 70Z"
        fill="#0C291E"
        stroke="#0C291E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Dead gadget zig-zag on screen */}
      <path
        d="M44 52H48L51 47L54 57L57 52H61"
        stroke="#0F7B52"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Phone front left */}
      <rect
        x="72"
        y="46"
        width="24"
        height="38"
        rx="5"
        fill="#FFFFFF"
        stroke="#0C291E"
        strokeWidth="2.2"
      />
      <line x1="81" y1="79" x2="87" y2="79" stroke="#0C291E" strokeWidth="2" strokeLinecap="round" />
      {/* Sunny KES coin */}
      <circle cx="104" cy="68" r="15" fill="#F5B700" stroke="#0C291E" strokeWidth="2.2" />
      <circle cx="104" cy="68" r="10.5" stroke="#0C291E" strokeWidth="1.2" strokeDasharray="2 2" />
      <text
        x="104"
        y="72"
        textAnchor="middle"
        fill="#0C291E"
        fontSize="10"
        fontWeight="700"
        fontFamily="Outfit, sans-serif"
      >
        KES
      </text>
    </svg>
  );
}

export function BodaRiderIllustration({className = 'w-24 h-20'}: {className?: string}) {
  return (
    <svg viewBox="0 0 120 88" fill="none" className={className} aria-hidden="true">
      {/* Ground line */}
      <line x1="12" y1="74" x2="108" y2="74" stroke="#0C291E" strokeWidth="2" strokeLinecap="round" />
      {/* Wheels */}
      <circle cx="32" cy="62" r="11" fill="#FAF8F2" stroke="#0C291E" strokeWidth="2.4" />
      <circle cx="32" cy="62" r="4" fill="#0C291E" />
      <circle cx="88" cy="62" r="11" fill="#FAF8F2" stroke="#0C291E" strokeWidth="2.4" />
      <circle cx="88" cy="62" r="4" fill="#0C291E" />
      {/* EcoMint crate on back */}
      <rect
        x="18"
        y="30"
        width="24"
        height="20"
        rx="4"
        fill="#2EE59D"
        stroke="#0C291E"
        strokeWidth="2.2"
      />
      <path d="M26 42C26 37 30 35 34 35C34 39 31 42 26 42Z" fill="#0C291E" />
      {/* Frame */}
      <path
        d="M32 62L46 46H66L78 62M66 46L74 30H82"
        stroke="#0C291E"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Seat & tank */}
      <path d="M43 44H62" stroke="#F5B700" strokeWidth="5" strokeLinecap="round" />
      {/* Headlight */}
      <circle cx="84" cy="36" r="4" fill="#F5B700" stroke="#0C291E" strokeWidth="1.8" />
      {/* Rider helmet */}
      <circle cx="58" cy="23" r="8" fill="#0C291E" />
      <path d="M59 21H66" stroke="#2EE59D" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M55 31L48 44H60L67 36" stroke="#0C291E" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function EmptyStateIllustration({className = 'w-28 h-24'}: {className?: string}) {
  return (
    <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="48" r="36" fill="#E6F7EF" />
      <rect
        x="34"
        y="38"
        width="52"
        height="34"
        rx="6"
        fill="#FFFFFF"
        stroke="#0C291E"
        strokeWidth="2.2"
      />
      <path d="M34 46H86" stroke="#0C291E" strokeWidth="2" />
      <path
        d="M52 24C62 20 71 25 71 34C62 36 53 32 52 24Z"
        fill="#2EE59D"
        stroke="#0C291E"
        strokeWidth="2"
      />
      <circle cx="78" cy="64" r="10" fill="#F5B700" stroke="#0C291E" strokeWidth="2" />
      <path d="M75 64H81M78 61V67" stroke="#0C291E" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function GadgetIcon({
  category,
  className = 'w-6 h-6',
}: {
  category: GadgetCategory;
  className?: string;
}) {
  switch (category) {
    case 'phone':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="2.5" width="12" height="19" rx="2.5" stroke="#0C291E" strokeWidth="1.8" fill="#E6F7EF" />
          <line x1="10.5" y1="18.5" x2="13.5" y2="18.5" stroke="#0C291E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="5" width="16" height="11" rx="2" stroke="#0C291E" strokeWidth="1.8" fill="#E6F7EF" />
          <path d="M2.5 18.5H21.5" stroke="#0C291E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'microwave':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="5.5" width="18" height="13" rx="2" stroke="#0C291E" strokeWidth="1.8" fill="#FFF6DF" />
          <rect x="5.5" y="8" width="10" height="8" rx="1" stroke="#0C291E" strokeWidth="1.5" fill="#FFFFFF" />
          <circle cx="18" cy="10" r="1" fill="#0C291E" />
          <circle cx="18" cy="13.5" r="1" fill="#0C291E" />
        </svg>
      );
    case 'charger':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="7" width="10" height="8" rx="2" stroke="#0C291E" strokeWidth="1.8" fill="#E6F7EF" />
          <path d="M9.5 4V7M14.5 4V7M12 15V20" stroke="#0C291E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'cable':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 7V13C7 15.5 9 17 11.5 17H12.5C15 17 17 15.5 17 13V9"
            stroke="#0C291E"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <rect x="5" y="3.5" width="4" height="3.5" rx="1" fill="#2EE59D" stroke="#0C291E" strokeWidth="1.5" />
          <rect x="15" y="5.5" width="4" height="3.5" rx="1" fill="#F5B700" stroke="#0C291E" strokeWidth="1.5" />
        </svg>
      );
    case 'appliance':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="4" width="14" height="16" rx="2.5" stroke="#0C291E" strokeWidth="1.8" fill="#E6F7EF" />
          <circle cx="12" cy="13" r="3.5" stroke="#0C291E" strokeWidth="1.6" fill="#FFFFFF" />
          <line x1="8" y1="7.5" x2="11" y2="7.5" stroke="#0C291E" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export function PriceCheckCategoryIcon({
  id,
  className = 'w-6 h-6',
}: {
  id: DeviceCategoryId | BulkCategoryId;
  className?: string;
}) {
  switch (id) {
    case 'phone':
      return <GadgetIcon category="phone" className={className} />;
    case 'laptop':
      return <GadgetIcon category="laptop" className={className} />;
    case 'tablet':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2.5" stroke="#0C291E" strokeWidth="1.8" fill="#E6F7EF" />
          <circle cx="12" cy="18" r="1" fill="#0C291E" />
        </svg>
      );
    case 'smartwatch':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M9 2.5H15L15.5 6.5H8.5L9 2.5Z" fill="#0C291E" />
          <path d="M8.5 17.5H15.5L15 21.5H9L8.5 17.5Z" fill="#0C291E" />
          <rect x="6.5" y="6" width="11" height="12" rx="3" stroke="#0C291E" strokeWidth="1.8" fill="#E6F7EF" />
          <path d="M12 9.5V12L13.8 13.2" stroke="#0C291E" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'console':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5.5 9.5C6.2 7.8 7.6 7 9 7H15C16.4 7 17.8 7.8 18.5 9.5L19.8 14.5C20.2 16.2 19 17.5 17.5 17.5C16.5 17.5 15.8 16.8 15 15.8H9C8.2 16.8 7.5 17.5 6.5 17.5C5 17.5 3.8 16.2 4.2 14.5L5.5 9.5Z"
            fill="#E6F7EF"
            stroke="#0C291E"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M8.5 10.5V13.5M7 12H10" stroke="#0C291E" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="15" cy="11.2" r="0.9" fill="#0C291E" />
          <circle cx="16.8" cy="12.8" r="0.9" fill="#0F7B52" />
        </svg>
      );
    case 'chargers-cables':
      return <GadgetIcon category="charger" className={className} />;
    case 'small-appliances':
      return <GadgetIcon category="appliance" className={className} />;
    case 'microwaves':
      return <GadgetIcon category="microwave" className={className} />;
    case 'tvs':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="5" width="18" height="12" rx="2" fill="#E6F7EF" stroke="#0C291E" strokeWidth="1.8" />
          <path d="M8 20H16M12 17V20" stroke="#0C291E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'batteries':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="5.5" width="12" height="15" rx="2" fill="#FFF6DF" stroke="#0C291E" strokeWidth="1.8" />
          <rect x="9.5" y="3" width="5" height="2.5" rx="0.8" fill="#0C291E" />
          <path d="M12.5 9.5L10.5 13H13.5L11.5 16.5" stroke="#0C291E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'keyboards-remotes':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="7" width="19" height="10" rx="2" fill="#E6F7EF" stroke="#0C291E" strokeWidth="1.8" />
          <path d="M6 10.5H7.5M10 10.5H11.5M14 10.5H15.5M17.5 10.5H18M7 13.5H17" stroke="#0C291E" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ConditionExampleThumb({
  condition,
  className = 'w-[72px] h-[56px]',
}: {
  condition: DeviceConditionId;
  className?: string;
}) {
  switch (condition) {
    case 'powers-on':
      return (
        <svg viewBox="0 0 72 56" fill="none" className={className} aria-hidden="true">
          <rect width="72" height="56" rx="10" fill="#E6F7EF" />
          <rect x="22" y="7" width="28" height="42" rx="4.5" fill="#0C291E" />
          <rect x="24.5" y="10" width="23" height="36" rx="2.5" fill="#2EE59D" />
          <circle cx="36" cy="24" r="5.5" fill="#FFFFFF" />
          <path d="M33.5 24.2L35.2 25.9L38.7 22.3" stroke="#0D6E48" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="30" y="34" width="12" height="2.5" rx="1.25" fill="#0C291E" fillOpacity="0.45" />
        </svg>
      );
    case 'dead':
      return (
        <svg viewBox="0 0 72 56" fill="none" className={className} aria-hidden="true">
          <rect width="72" height="56" rx="10" fill="#F2EFE6" />
          <rect x="22" y="7" width="28" height="42" rx="4.5" fill="#0C291E" />
          <rect x="24.5" y="10" width="23" height="36" rx="2.5" fill="#21352D" />
          <rect x="30" y="22" width="11" height="12" rx="1.5" stroke="#A7B7B0" strokeWidth="1.4" />
          <rect x="33.5" y="20" width="4" height="2" rx="0.5" fill="#A7B7B0" />
          <path d="M32 30L39 24" stroke="#F5B700" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'broken-screen':
      return (
        <svg viewBox="0 0 72 56" fill="none" className={className} aria-hidden="true">
          <rect width="72" height="56" rx="10" fill="#FFF5D6" />
          <rect x="22" y="7" width="28" height="42" rx="4.5" fill="#0C291E" />
          <rect x="24.5" y="10" width="23" height="36" rx="2.5" fill="#D5F9EA" />
          {/* Dark ink bleed corner */}
          <path d="M24.5 10H36L29 21L24.5 24V10Z" fill="#0C291E" fillOpacity="0.82" />
          {/* Spiderweb cracks */}
          <path
            d="M29 19L45 14M29 19L46 27M29 19L37 38M29 19L25 34"
            stroke="#0C291E"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path d="M36 23L42 20" stroke="#B42318" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'parts-only':
      return (
        <svg viewBox="0 0 72 56" fill="none" className={className} aria-hidden="true">
          <rect width="72" height="56" rx="10" fill="#FDECEC" />
          <rect x="22" y="7" width="28" height="42" rx="4.5" fill="#446155" stroke="#0C291E" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Exposed PCB & missing battery bay */}
          <rect x="26" y="12" width="20" height="14" rx="2" fill="#0F7B52" />
          <circle cx="31" cy="18" r="2.2" fill="#F5B700" />
          <path d="M36 15H43M36 20H41" stroke="#D5F9EA" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="27" y="29" width="18" height="14" rx="2" fill="#FFFFFF" fillOpacity="0.8" stroke="#B42318" strokeWidth="1.3" strokeDasharray="2.5 2" />
          <path d="M33 36H39" stroke="#B42318" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export function BulkWeightHelperIllustration({className = 'w-14 h-12'}: {className?: string}) {
  return (
    <svg viewBox="0 0 64 52" fill="none" className={className} aria-hidden="true">
      <rect x="8" y="34" width="48" height="12" rx="3" fill="#0C291E" />
      <rect x="24" y="37" width="16" height="6" rx="1.5" fill="#2EE59D" />
      <rect x="14" y="10" width="36" height="22" rx="3" fill="#FFFFFF" stroke="#0C291E" strokeWidth="2" />
      <rect x="18" y="14" width="20" height="14" rx="1.5" fill="#FFF5D6" stroke="#0C291E" strokeWidth="1.5" />
      <circle cx="43" cy="18" r="1.5" fill="#0C291E" />
      <circle cx="43" cy="24" r="1.5" fill="#0C291E" />
    </svg>
  );
}

