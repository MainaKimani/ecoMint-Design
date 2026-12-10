import React, {useState} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bike,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Coins,
  Home,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Search,
  User,
  Wallet,
  WifiOff,
  XCircle,
} from 'lucide-react';
import {ItemStatus, MoneyStatus} from '../types/ecomint';
import {DesktopDesignSystemPreview} from './DesktopDesignSystemPreview';

export type DesignDirectionId = 'mint-ledger' | 'nairobi-botanical';

interface SwatchSpec {
  role: string;
  name: string;
  hex: string;
  textHex: string;
}

interface DirectionTheme {
  id: DesignDirectionId;
  title: string;
  subtitle: string;
  rationale: string;
  canvasBg: string;
  surfaceBg: string;
  surfaceAltBg: string;
  borderColor: string;
  inkHex: string;
  mutedInkHex: string;
  brandBg: string;
  brandText: string;
  brandLink: string;
  accentBg: string;
  accentText: string;
  cardRadius: string;
  cardShadow: string;
  buttonRadius: string;
  swatches: SwatchSpec[];
}

const DIRECTIONS: DirectionTheme[] = [
  {
    id: 'mint-ledger',
    title: 'Direction A · Mint Ledger',
    subtitle: 'Crisp banking clarity · High outdoor contrast',
    rationale:
      'Fresh vivid mint CTAs paired with deep forest ink and harvest gold money highlights. 1px hairlines keep low-end Android screens sharp and fast.',
    canvasBg: '#FAF8F2',
    surfaceBg: '#FFFFFF',
    surfaceAltBg: '#F2EFE6',
    borderColor: '#E2DDD0',
    inkHex: '#0C291E',
    mutedInkHex: '#446155',
    brandBg: '#2EE59D',
    brandText: '#0C291E',
    brandLink: '#0D7A52',
    accentBg: '#F5B700',
    accentText: '#0C291E',
    cardRadius: 'rounded-2xl',
    cardShadow: 'border border-[#E2DDD0]',
    buttonRadius: 'rounded-xl',
    swatches: [
      {role: 'Brand', name: 'Fresh Mint', hex: '#2EE59D', textHex: '#0C291E'},
      {role: 'Ink', name: 'Forest Ink', hex: '#0C291E', textHex: '#FFFFFF'},
      {role: 'Background', name: 'Warm Chalk', hex: '#FAF8F2', textHex: '#0C291E'},
      {role: 'Surface', name: 'Pure Card', hex: '#FFFFFF', textHex: '#0C291E'},
      {role: 'Accent', name: 'Harvest Gold', hex: '#F5B700', textHex: '#0C291E'},
      {role: 'Success', name: 'Leaf Green', hex: '#0F7B52', textHex: '#FFFFFF'},
      {role: 'Warning', name: 'Amber Ochre', hex: '#8C5200', textHex: '#FFFFFF'},
      {role: 'Error', name: 'Crimson Clay', hex: '#B42318', textHex: '#FFFFFF'},
      {role: 'Info', name: 'Sky Cerulean', hex: '#0E5A8A', textHex: '#FFFFFF'},
    ],
  },
  {
    id: 'nairobi-botanical',
    title: 'Direction B · Nairobi Botanical',
    subtitle: 'Warm tactile fintech · Deep emerald & terracotta',
    rationale:
      'Rich botanical emerald primary buttons with white text, sunlit ivory canvas, soft shadows, and terracotta-marigold coin moments for warm Kenyan personality.',
    canvasBg: '#F7F4EA',
    surfaceBg: '#FFFFFF',
    surfaceAltBg: '#EFECE1',
    borderColor: '#DDD8C8',
    inkHex: '#102A20',
    mutedInkHex: '#4B6358',
    brandBg: '#0B6E4F',
    brandText: '#FFFFFF',
    brandLink: '#0B6E4F',
    accentBg: '#D94E28',
    accentText: '#FFFFFF',
    cardRadius: 'rounded-3xl',
    cardShadow: 'shadow-[0_4px_18px_rgba(16,42,32,0.07)] border border-[#E8E3D5]',
    buttonRadius: 'rounded-2xl',
    swatches: [
      {role: 'Brand', name: 'Botanical Emerald', hex: '#0B6E4F', textHex: '#FFFFFF'},
      {role: 'Ink', name: 'Deep Canopy', hex: '#102A20', textHex: '#FFFFFF'},
      {role: 'Background', name: 'Sunlit Ivory', hex: '#F7F4EA', textHex: '#102A20'},
      {role: 'Surface', name: 'Sand Linen', hex: '#FFFFFF', textHex: '#102A20'},
      {role: 'Accent', name: 'Terracotta Coin', hex: '#D94E28', textHex: '#FFFFFF'},
      {role: 'Success', name: 'Canopy Green', hex: '#127A4B', textHex: '#FFFFFF'},
      {role: 'Warning', name: 'Savanna Gold', hex: '#8A5300', textHex: '#FFFFFF'},
      {role: 'Error', name: 'Brick Red', hex: '#B42318', textHex: '#FFFFFF'},
      {role: 'Info', name: 'Lake Blue', hex: '#125E8A', textHex: '#FFFFFF'},
    ],
  },
];

const ITEM_STATUS_LIST: {label: ItemStatus; tone: 'info' | 'mint' | 'neutral' | 'error'}[] = [
  {label: 'Booked', tone: 'neutral'},
  {label: 'Scheduled', tone: 'neutral'},
  {label: 'Rider on the way', tone: 'info'},
  {label: 'Arrived', tone: 'info'},
  {label: 'Collected', tone: 'mint'},
  {label: 'In transit', tone: 'info'},
  {label: 'Received at hub', tone: 'info'},
  {label: 'Checked', tone: 'mint'},
  {label: 'Completed', tone: 'mint'},
  {label: 'Cancelled', tone: 'error'},
  {label: 'Missed', tone: 'error'},
];

const MONEY_STATUS_LIST: {
  label: MoneyStatus;
  tone: 'mint' | 'warning' | 'error' | 'neutral';
}[] = [
  {label: 'Awaiting hub check', tone: 'neutral'},
  {label: 'Ready for approval', tone: 'warning'},
  {label: 'Approved', tone: 'mint'},
  {label: 'Paid', tone: 'mint'},
  {label: 'On hold', tone: 'warning'},
  {label: 'Rejected', tone: 'error'},
  {label: 'Payout failed', tone: 'error'},
];

function DirectionEmptyIllustration({variant}: {variant: DesignDirectionId}) {
  if (variant === 'mint-ledger') {
    return (
      <svg viewBox="0 0 112 88" fill="none" className="w-24 h-20" aria-hidden="true">
        <circle cx="56" cy="44" r="34" fill="#E6F7EF" />
        <rect x="30" y="34" width="52" height="32" rx="6" fill="#FFFFFF" stroke="#0C291E" strokeWidth="2" />
        <path d="M30 43H82" stroke="#0C291E" strokeWidth="1.8" />
        <path d="M48 20C58 17 66 22 66 30C58 32 50 28 48 20Z" fill="#2EE59D" stroke="#0C291E" strokeWidth="1.8" />
        <circle cx="76" cy="60" r="10" fill="#F5B700" stroke="#0C291E" strokeWidth="1.8" />
        <path d="M73 60H79M76 57V63" stroke="#0C291E" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 112 88" fill="none" className="w-24 h-20" aria-hidden="true">
      <rect x="18" y="14" width="76" height="60" rx="22" fill="#E3F6EC" />
      <rect x="32" y="36" width="48" height="28" rx="8" fill="#0B6E4F" />
      <path d="M40 36V28C40 24 44 20 56 20C68 20 72 24 72 28V36" stroke="#102A20" strokeWidth="2.4" />
      <circle cx="74" cy="56" r="11" fill="#D94E28" />
      <circle cx="74" cy="56" r="5" fill="#F7B500" />
    </svg>
  );
}

function DirectionErrorIllustration({variant}: {variant: DesignDirectionId}) {
  if (variant === 'mint-ledger') {
    return (
      <svg viewBox="0 0 112 88" fill="none" className="w-24 h-20" aria-hidden="true">
        <circle cx="56" cy="44" r="34" fill="#FDECEC" />
        <rect x="38" y="22" width="36" height="48" rx="7" fill="#FFFFFF" stroke="#0C291E" strokeWidth="2" />
        <path d="M49 40L63 54M63 40L49 54" stroke="#B42318" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="51" y1="63" x2="61" y2="63" stroke="#0C291E" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 112 88" fill="none" className="w-24 h-20" aria-hidden="true">
      <rect x="18" y="14" width="76" height="60" rx="22" fill="#FDECEB" />
      <path d="M34 52C34 42 42 34 52 34C56 34 60 35 63 38C69 38 76 43 76 51C76 58 70 62 63 62H43C38 62 34 58 34 52Z" fill="#FFFFFF" stroke="#102A20" strokeWidth="2.2" />
      <path d="M42 66L70 28" stroke="#B42318" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

function DirectionColumn({
  theme,
  selectedDirection,
  onSelectDirection,
}: {
  theme: DirectionTheme;
  selectedDirection: DesignDirectionId;
  onSelectDirection: (id: DesignDirectionId) => void;
}) {
  const [otp, setOtp] = useState(['4', '8', '2', '', '', '']);
  const [weightVal, setWeightVal] = useState('0.0');
  const [pickupDay, setPickupDay] = useState('Wed 4 Dec · 9 am–5 pm');
  const [searchText, setSearchText] = useState('');
  const [landmarkText, setLandmarkText] = useState('Blue gate opposite Naivas');
  const [phoneText, setPhoneText] = useState('712 345 678');
  const [toastOpen, setToastOpen] = useState(true);
  const [activeNav, setActiveNav] = useState<'pickups' | 'book' | 'wallet' | 'help'>('wallet');
  const [simLoading, setSimLoading] = useState(false);

  const isChosen = selectedDirection === theme.id;
  const parsedWeight = parseFloat(weightVal);
  const weightHasError = Number.isNaN(parsedWeight) || parsedWeight <= 0;

  return (
    <section className="w-full max-w-[390px] sm:w-[390px] flex flex-col gap-3 shrink-0">
      {/* Direction Header Card outside the 390px phone sheet */}
      <div className="rounded-2xl bg-white border border-[#E2DDD0] p-4 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#0C291E]">{theme.title}</h2>
            <span className="font-mono text-[11px] font-semibold text-[#446155]">390 px</span>
          </div>
          <p className="text-xs font-semibold text-[#0D6E48] mt-0.5">{theme.subtitle}</p>
          <p className="text-xs text-[#446155] mt-1.5 leading-relaxed">{theme.rationale}</p>
        </div>
        <button
          type="button"
          onClick={() => onSelectDirection(theme.id)}
          className={`w-full min-h-[48px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
            isChosen
              ? 'bg-[#0C291E] text-white'
              : 'bg-[#F2EFE6] text-[#0C291E] hover:bg-[#E6E1D4]'
          }`}
        >
          {isChosen ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" aria-hidden="true" />
              <span>Selected direction</span>
            </>
          ) : (
            <span>Choose {theme.id === 'mint-ledger' ? 'Direction A' : 'Direction B'}</span>
          )}
        </button>
      </div>

      {/* 390px Mobile Design System Artboard */}
      <div
        className="w-full rounded-[32px] border-4 border-[#17231E] overflow-hidden shadow-[0_20px_50px_-12px_rgba(12,41,30,0.22)]"
        style={{backgroundColor: theme.canvasBg, color: theme.inkHex}}
      >
        {/* Simulated Top App Bar */}
        <header
          className="h-[54px] px-3 flex items-center justify-between border-b"
          style={{backgroundColor: theme.surfaceBg, borderColor: theme.borderColor}}
        >
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Back preview"
              className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <p className="text-[11px] leading-none" style={{color: theme.mutedInkHex}}>
                Kileleshwa · Wed &amp; Sat
              </p>
              <p className="font-display text-sm font-bold leading-tight mt-0.5">
                EcoMint System
              </p>
            </div>
          </div>
          <button
            type="button"
            className={`min-h-[40px] px-3 ${theme.buttonRadius} text-xs font-bold flex items-center gap-1`}
            style={{backgroundColor: theme.brandBg, color: theme.brandText}}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Book</span>
          </button>
        </header>

        <div className="p-4 space-y-6">
          {/* 1. COLOUR PALETTE */}
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold tracking-tight">
              1. Colour palette (Light theme)
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {theme.swatches.map((sw) => (
                <div
                  key={sw.role}
                  className={`${theme.cardRadius} overflow-hidden border`}
                  style={{borderColor: theme.borderColor, backgroundColor: theme.surfaceBg}}
                >
                  <div
                    className="h-10 px-2 flex items-end pb-1.5 text-[10px] font-bold"
                    style={{backgroundColor: sw.hex, color: sw.textHex}}
                  >
                    {sw.role}
                  </div>
                  <div className="p-2">
                    <p className="text-[11px] font-bold leading-tight truncate">{sw.name}</p>
                    <p
                      className="font-mono text-[10px] mt-0.5 tabular-nums"
                      style={{color: theme.mutedInkHex}}
                    >
                      {sw.hex}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. TYPE SCALE */}
          <div
            className={`${theme.cardRadius} ${theme.cardShadow} p-4 space-y-3`}
            style={{backgroundColor: theme.surfaceBg}}
          >
            <h3 className="font-display text-sm font-bold">2. Type scale</h3>
            <div className="space-y-2.5 divide-y" style={{borderColor: theme.borderColor}}>
              <div className="pb-2">
                <span className="text-[11px] font-mono" style={{color: theme.mutedInkHex}}>
                  Display money · 32px Bold
                </span>
                <p className="font-display text-[32px] font-bold leading-none tabular-nums mt-1">
                  KES 1,250
                </p>
              </div>
              <div className="pt-2 pb-2">
                <span className="text-[11px] font-mono" style={{color: theme.mutedInkHex}}>
                  H1 · 24px Bold
                </span>
                <p className="font-display text-2xl font-bold leading-snug mt-0.5">
                  Turn e-waste into M-Pesa
                </p>
              </div>
              <div className="pt-2 pb-2">
                <span className="text-[11px] font-mono" style={{color: theme.mutedInkHex}}>
                  H2 · 18px SemiBold
                </span>
                <p className="font-display text-lg font-semibold leading-snug mt-0.5">
                  Wed &amp; Sat zone pickups
                </p>
              </div>
              <div className="pt-2 pb-2">
                <span className="text-[11px] font-mono" style={{color: theme.mutedInkHex}}>
                  Body · 15px Regular
                </span>
                <p className="text-[15px] leading-relaxed mt-0.5">
                  Blue gate opposite Naivas · 9 am–5 pm
                </p>
              </div>
              <div className="pt-2 pb-2">
                <span className="text-[11px] font-mono" style={{color: theme.mutedInkHex}}>
                  Caption · 12px Medium
                </span>
                <p className="text-xs font-medium mt-0.5" style={{color: theme.mutedInkHex}}>
                  Doorstep scale: 1.2 kg · 850 g · +254 712 345 678
                </p>
              </div>
              <div className="pt-2">
                <span className="text-[11px] font-mono" style={{color: theme.mutedInkHex}}>
                  Button · 14px Bold
                </span>
                <p className="text-sm font-bold mt-0.5">Confirm Wed 4 Dec pickup</p>
              </div>
            </div>
          </div>

          {/* 3. BUTTONS */}
          <div
            className={`${theme.cardRadius} ${theme.cardShadow} p-4 space-y-2.5`}
            style={{backgroundColor: theme.surfaceBg}}
          >
            <h3 className="font-display text-sm font-bold">3. Buttons (48px+ tap targets)</h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setToastOpen(true)}
                className={`w-full min-h-[48px] px-4 ${theme.buttonRadius} text-sm font-bold active:scale-[0.99] transition-transform`}
                style={{backgroundColor: theme.brandBg, color: theme.brandText}}
              >
                Primary · Book Wed pickup
              </button>

              <button
                type="button"
                className={`w-full min-h-[48px] px-4 ${theme.buttonRadius} text-sm font-semibold border`}
                style={{
                  backgroundColor: theme.surfaceAltBg,
                  color: theme.inkHex,
                  borderColor: theme.borderColor,
                }}
              >
                Secondary · Reschedule to Sat
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  className={`min-h-[48px] px-3 ${theme.buttonRadius} text-sm font-bold`}
                  style={{color: theme.brandLink}}
                >
                  Text · View rates
                </button>
                <button
                  type="button"
                  className={`min-h-[48px] px-3 ${theme.buttonRadius} text-sm font-bold bg-[#FDECEC] text-[#B42318]`}
                >
                  Destructive · Cancel
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled
                  className={`min-h-[48px] px-3 ${theme.buttonRadius} text-xs font-semibold bg-[#E6E2D6] text-[#788A82] cursor-not-allowed`}
                >
                  Disabled
                </button>
                <button
                  type="button"
                  onClick={() => setSimLoading((v) => !v)}
                  className={`min-h-[48px] px-3 ${theme.buttonRadius} text-xs font-bold flex items-center justify-center gap-1.5`}
                  style={{backgroundColor: theme.inkHex, color: '#FFFFFF'}}
                >
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{simLoading ? 'Paying…' : 'Loading…'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4. INPUTS */}
          <div
            className={`${theme.cardRadius} ${theme.cardShadow} p-4 space-y-4`}
            style={{backgroundColor: theme.surfaceBg}}
          >
            <h3 className="font-display text-sm font-bold">4. Inputs (helper &amp; error states)</h3>

            {/* Text input */}
            <div>
              <label className="block text-xs font-semibold mb-1">
                Gate or landmark (Text)
              </label>
              <input
                type="text"
                value={landmarkText}
                onChange={(e) => setLandmarkText(e.target.value)}
                className={`w-full min-h-[48px] px-3.5 ${theme.buttonRadius} border text-sm`}
                style={{backgroundColor: theme.canvasBg, borderColor: theme.borderColor}}
              />
              <p className="text-[11px] mt-1" style={{color: theme.mutedInkHex}}>
                Helps your Mint Rider find your gate fast.
              </p>
            </div>

            {/* Phone with +254 prefix */}
            <div>
              <label className="block text-xs font-semibold mb-1">
                M-Pesa number (+254 prefix)
              </label>
              <div
                className={`flex items-center min-h-[48px] ${theme.buttonRadius} border overflow-hidden`}
                style={{backgroundColor: theme.canvasBg, borderColor: theme.borderColor}}
              >
                <span
                  className="px-3 h-12 flex items-center font-mono text-xs font-bold border-r"
                  style={{backgroundColor: theme.surfaceAltBg, borderColor: theme.borderColor}}
                >
                  +254
                </span>
                <input
                  type="tel"
                  value={phoneText}
                  onChange={(e) => setPhoneText(e.target.value)}
                  className="flex-1 px-3 bg-transparent font-mono text-sm focus:outline-none"
                />
              </div>
              <p className="text-[11px] mt-1" style={{color: theme.mutedInkHex}}>
                Payouts sent as plain M-Pesa transfer after hub check.
              </p>
            </div>

            {/* 6-digit code boxes */}
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                6-digit verification code
              </label>
              <div className="grid grid-cols-6 gap-1.5">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`Code digit ${idx + 1}`}
                    value={digit}
                    onChange={(e) => {
                      const next = [...otp];
                      next[idx] = e.target.value.slice(-1);
                      setOtp(next);
                    }}
                    className={`h-12 text-center font-mono text-base font-bold ${theme.buttonRadius} border`}
                    style={{
                      backgroundColor: digit ? '#FFFFFF' : theme.canvasBg,
                      borderColor: digit ? theme.brandLink : theme.borderColor,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Search */}
            <div>
              <label className="block text-xs font-semibold mb-1">Search</label>
              <div
                className={`flex items-center gap-2 px-3 min-h-[48px] ${theme.buttonRadius} border`}
                style={{backgroundColor: theme.canvasBg, borderColor: theme.borderColor}}
              >
                <Search className="w-4 h-4 shrink-0" style={{color: theme.mutedInkHex}} />
                <input
                  type="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search Ruaka, Kasarani, or QR…"
                  className="flex-1 bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>

            {/* Dropdown */}
            <div>
              <label className="block text-xs font-semibold mb-1">
                Zone pickup day (Dropdown · Wed &amp; Sat)
              </label>
              <div className="relative">
                <select
                  value={pickupDay}
                  onChange={(e) => setPickupDay(e.target.value)}
                  className={`w-full min-h-[48px] pl-3.5 pr-10 ${theme.buttonRadius} border text-sm font-medium appearance-none`}
                  style={{backgroundColor: theme.canvasBg, borderColor: theme.borderColor}}
                >
                  <option>Wed 4 Dec · 9 am–5 pm</option>
                  <option>Sat 7 Dec · 9 am–5 pm</option>
                  <option>Wed 11 Dec · 9 am–5 pm</option>
                </select>
                <ChevronDown
                  className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Weight input with "kg" suffix + Error state */}
            <div>
              <label className="block text-xs font-semibold mb-1">
                Doorstep scale weight (“kg” suffix · error example)
              </label>
              <div
                className={`flex items-center min-h-[48px] ${theme.buttonRadius} border-2 overflow-hidden`}
                style={{
                  backgroundColor: weightHasError ? '#FDECEC' : theme.canvasBg,
                  borderColor: weightHasError ? '#B42318' : theme.borderColor,
                }}
              >
                <input
                  type="text"
                  inputMode="decimal"
                  value={weightVal}
                  onChange={(e) => setWeightVal(e.target.value)}
                  className="flex-1 px-3.5 bg-transparent font-mono text-base font-bold tabular-nums focus:outline-none"
                />
                <span
                  className="px-3.5 h-12 flex items-center font-mono text-xs font-bold border-l"
                  style={{backgroundColor: theme.surfaceAltBg, borderColor: theme.borderColor}}
                >
                  kg
                </span>
              </div>
              {weightHasError ? (
                <p className="text-[11px] font-semibold text-[#B42318] mt-1">
                  Scale reading cannot be 0 kg. Weigh item again before tagging.
                </p>
              ) : (
                <p className="text-[11px] mt-1" style={{color: theme.mutedInkHex}}>
                  Valid reading locked for M-Pesa payout.
                </p>
              )}
            </div>
          </div>

          {/* 5. CARDS & DUAL STATUS SETS */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold">5. Cards &amp; dual status sets</h3>

            {/* Money Card */}
            <div
              className={`${theme.cardRadius} p-4 text-white`}
              style={{backgroundColor: theme.inkHex}}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-[#A7EBC8]">Locked at doorstep</p>
                  <p className="font-display text-[32px] font-bold tabular-nums leading-tight mt-0.5">
                    KES 1,950
                  </p>
                  <p className="text-xs text-[#D5F9EA] mt-1">
                    Paid to M-Pesa · +254 712 345 678
                  </p>
                </div>
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{backgroundColor: theme.accentBg, color: theme.accentText}}
                >
                  <Coins className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>
            </div>

            {/* Dual Status Sets — Visually distinct Item vs Payment sets */}
            <div
              className={`${theme.cardRadius} ${theme.cardShadow} p-4 space-y-4`}
              style={{backgroundColor: theme.surfaceBg}}
            >
              {/* Item Status Set (Route progress blocks with package/bike icons) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold">Item status (Where the items are)</p>
                  <span className="text-[10px] font-mono" style={{color: theme.mutedInkHex}}>
                    Route track
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ITEM_STATUS_LIST.map((st) => {
                    const colors =
                      st.tone === 'mint'
                        ? 'bg-[#E6F7EF] text-[#0D6E48] border-[#BCEAD5]'
                        : st.tone === 'info'
                        ? 'bg-[#E8F4FC] text-[#0E5A8A] border-[#C2E0F5]'
                        : st.tone === 'error'
                        ? 'bg-[#FDECEC] text-[#B42318] border-[#F7C6C3]'
                        : 'bg-[#F2EFE6] text-[#2D4A3E] border-[#DFD9CA]';
                    return (
                      <span
                        key={st.label}
                        className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold border ${
                          theme.id === 'mint-ledger' ? 'rounded-md' : 'rounded-xl'
                        } ${colors}`}
                      >
                        {st.tone === 'info' ? (
                          <Bike className="w-3 h-3" aria-hidden="true" />
                        ) : st.tone === 'error' ? (
                          <XCircle className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Package className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{st.label}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Payment Status Set (Visually distinct ledger chips: dark/gold underline & coin icon) */}
              <div className="pt-3 border-t" style={{borderColor: theme.borderColor}}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold">Payment status (Where the money is)</p>
                  <span className="text-[10px] font-mono" style={{color: theme.mutedInkHex}}>
                    Money ledger
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MONEY_STATUS_LIST.map((st) => {
                    const styleCls =
                      st.tone === 'mint'
                        ? 'bg-[#0C291E] text-[#2EE59D]'
                        : st.tone === 'warning'
                        ? 'bg-[#FFF5D6] text-[#8C5200] border-b-2 border-[#F5B700]'
                        : st.tone === 'error'
                        ? 'bg-[#B42318] text-white'
                        : 'bg-[#FAF8F2] text-[#2D4A3E] border-b-2 border-[#8EA198]';
                    return (
                      <span
                        key={st.label}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full ${styleCls}`}
                      >
                        {st.tone === 'mint' ? (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        ) : st.tone === 'warning' ? (
                          <Coins className="w-3 h-3" aria-hidden="true" />
                        ) : st.tone === 'error' ? (
                          <AlertCircle className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Clock className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{st.label}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* List Row with Avatar */}
            <div
              className={`${theme.cardRadius} ${theme.cardShadow} p-3.5 flex items-center gap-3`}
              style={{backgroundColor: theme.surfaceBg}}
            >
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0"
                style={{backgroundColor: theme.brandBg, color: theme.brandText}}
              >
                WK
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold truncate">Wanjiru Kamau · Kileleshwa</p>
                <p className="text-xs truncate" style={{color: theme.mutedInkHex}}>
                  Wed 4 Dec · Blue gate opposite Naivas
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display text-sm font-bold tabular-nums">KES 1,250</p>
                <p className="text-[11px] font-mono tabular-nums" style={{color: theme.mutedInkHex}}>
                  1.2 kg
                </p>
              </div>
            </div>
          </div>

          {/* 6. CHROME, FEEDBACK & STATES */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold">
              6. Banners, toast &amp; bottom sheet
            </h3>

            {/* Offline Banner */}
            <div
              className={`${theme.cardRadius} bg-[#FFF5D6] border border-[#F0D37A] px-3.5 py-2.5 flex items-center justify-between gap-2`}
            >
              <div className="flex items-start gap-2 min-w-0">
                <WifiOff className="w-4 h-4 text-[#8C5200] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs font-semibold text-[#0C291E] leading-snug">
                  Offline. Weights save on phone and sync when signal returns.
                </p>
              </div>
              <span className="text-[11px] font-bold text-[#8C5200] shrink-0">Sync</span>
            </div>

            {/* Toast / Snackbar */}
            {toastOpen ? (
              <div
                className={`${theme.buttonRadius} px-3.5 py-3 flex items-center justify-between gap-2 text-white`}
                style={{backgroundColor: theme.inkHex}}
              >
                <span className="text-xs font-medium">
                  Booked for Sat 7 Dec · 9 am–5 pm
                </span>
                <button
                  type="button"
                  onClick={() => setToastOpen(false)}
                  className="text-xs font-bold px-2 py-1"
                  style={{color: '#2EE59D'}}
                >
                  Undo
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setToastOpen(true)}
                className="text-xs font-semibold underline"
                style={{color: theme.brandLink}}
              >
                Show snackbar preview
              </button>
            )}

            {/* Bottom Sheet Preview */}
            <div
              className="rounded-t-3xl rounded-b-2xl border p-4 space-y-3"
              style={{backgroundColor: theme.surfaceBg, borderColor: theme.borderColor}}
            >
              <div className="w-10 h-1.5 rounded-full bg-[#D5CFC2] mx-auto" aria-hidden="true" />
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold" style={{color: theme.mutedInkHex}}>
                    Bottom sheet · Zone schedule
                  </p>
                  <p className="font-display text-base font-bold mt-0.5">
                    Confirm Saturday pickup
                  </p>
                </div>
                <span className="font-display text-base font-bold tabular-nums">
                  KES 1,450
                </span>
              </div>
              <p className="text-xs flex items-center gap-1.5" style={{color: theme.mutedInkHex}}>
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sat 7 Dec · 9 am–5 pm · Kileleshwa</span>
              </p>
              <button
                type="button"
                className={`w-full min-h-[48px] ${theme.buttonRadius} text-sm font-bold`}
                style={{backgroundColor: theme.brandBg, color: theme.brandText}}
              >
                Confirm Sat 7 Dec pickup
              </button>
            </div>
          </div>

          {/* 7. EMPTY & ERROR ILLUSTRATIONS */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold">
              7. Empty &amp; error illustration style
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div
                className={`${theme.cardRadius} ${theme.cardShadow} p-3 flex flex-col items-center text-center`}
                style={{backgroundColor: theme.surfaceBg}}
              >
                <DirectionEmptyIllustration variant={theme.id} />
                <p className="text-xs font-bold mt-2">No pickups yet</p>
                <p className="text-[11px] mt-0.5 leading-snug" style={{color: theme.mutedInkHex}}>
                  Collections run Wed &amp; Sat.
                </p>
              </div>
              <div
                className={`${theme.cardRadius} ${theme.cardShadow} p-3 flex flex-col items-center text-center`}
                style={{backgroundColor: theme.surfaceBg}}
              >
                <DirectionErrorIllustration variant={theme.id} />
                <p className="text-xs font-bold mt-2">Patchy signal</p>
                <p className="text-[11px] mt-0.5 leading-snug" style={{color: theme.mutedInkHex}}>
                  Tap to try again.
                </p>
                <button
                  type="button"
                  className="mt-2 min-h-[36px] px-3 rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                  style={{backgroundColor: theme.surfaceAltBg, color: theme.inkHex}}
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation Bar (with My Wallet!) */}
        <nav
          aria-label={`${theme.title} bottom navigation`}
          className="h-16 border-t grid grid-cols-4 px-1"
          style={{backgroundColor: theme.surfaceBg, borderColor: theme.borderColor}}
        >
          {(
            [
              {id: 'pickups', label: 'Pickups', Icon: Home},
              {id: 'book', label: 'Book', Icon: Calendar},
              {id: 'wallet', label: 'My Wallet', Icon: Wallet},
              {id: 'help', label: 'Account', Icon: User},
            ] as const
          ).map(({id, label, Icon}) => {
            const active = activeNav === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveNav(id)}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[48px]"
                style={{color: active ? theme.brandLink : theme.mutedInkHex}}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className={`text-[11px] whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}

export function DesignSystemPreview({
  selectedDirection,
  onSelectDirection,
  onOpenPrototype,
}: {
  selectedDirection: DesignDirectionId;
  onSelectDirection: (id: DesignDirectionId) => void;
  onOpenPrototype: () => void;
}) {
  const [surface, setSurface] = useState<'desktop' | 'mobile'>('desktop');

  return (
    <div className="w-full max-w-[1440px] mx-auto py-6 lg:py-8 space-y-4">
      {/* Intro Header */}
      <div className="px-4 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2DDD0] pb-5">
        <div>
          <p className="text-xs font-semibold text-[#0D7A52]">
            EcoMint · Old tech. Fresh cash. Green Kenya.
          </p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#0C291E] mt-1">
            {surface === 'desktop'
              ? 'Desktop Ops Console Design System (1440 px)'
              : 'Mobile Design System Preview (390 px)'}
          </h1>
          <p className="text-sm text-[#446155] mt-1 max-w-2xl">
            {surface === 'desktop'
              ? 'Dense, friendly Nairobi operations console tokens — sharing Fresh Mint, Forest Ink, Warm Chalk, and dual item/payment chips with the mobile app.'
              : 'Compare two light-theme visual directions side by side at 390 px wide — featuring My Wallet navigation, Wednesday & Saturday zone pickup schedules, and distinct item vs. payment status systems.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAE5D9] border border-[#DFD9CA]">
            <button
              type="button"
              onClick={() => setSurface('desktop')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                surface === 'desktop'
                  ? 'bg-[#0C291E] text-white'
                  : 'text-[#446155] hover:text-[#0C291E]'
              }`}
            >
              Desktop Console (1440 px)
            </button>
            <button
              type="button"
              onClick={() => setSurface('mobile')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                surface === 'mobile'
                  ? 'bg-[#0C291E] text-white'
                  : 'text-[#446155] hover:text-[#0C291E]'
              }`}
            >
              Mobile App (390 px)
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenPrototype}
            className="min-h-[48px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] font-bold text-xs whitespace-nowrap shrink-0 active:scale-[0.98] transition-transform"
          >
            Open interactive 4-role screens
          </button>
        </div>
      </div>

      {surface === 'desktop' ? (
        <DesktopDesignSystemPreview />
      ) : (
        /* Two 390px Artboards Side by Side */
        <div className="px-4 lg:px-8 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 pt-2">
          {DIRECTIONS.map((theme) => (
            <DirectionColumn
              key={theme.id}
              theme={theme}
              selectedDirection={selectedDirection}
              onSelectDirection={onSelectDirection}
            />
          ))}
        </div>
      )}
    </div>
  );
}
