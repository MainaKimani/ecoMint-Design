import React, {useState} from 'react';
import {
  ArrowRight,
  Bike,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Coins,
  Mail,
  MapPin,
  Minus,
  Monitor,
  Moon,
  Phone,
  Plus,
  QrCode,
  Recycle,
  Scale,
  ShieldCheck,
  Smartphone,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import {EcoMintLogoMark} from './EcoMintIllustrations';

interface LandingPageProps {
  onOpenMinterApp: () => void;
  onOpenRiderApplication: () => void;
}

const PRICED_ITEMS = [
  {id: 'phone', name: 'Smartphones & feature phones', note: 'Tecno, Samsung, iPhone — working or dead', badge: 'Estimate in calculator'},
  {id: 'laptop', name: 'Laptops & tablets', note: 'HP, Dell, Lenovo — intact or broken screen', badge: 'Estimate in calculator'},
  {id: 'phone-parts', name: 'Cracked or parts-only phones', note: 'Boards & screens still have value', badge: 'Estimate in calculator'},
  {id: 'console', name: 'Gaming consoles & wearables', note: 'PlayStation, Xbox, smartwatches', badge: 'Estimate in calculator'},
];

const BULK_EWASTE = [
  {id: 'cables', name: 'Chargers and cables', note: 'Phone bricks, USB, HDMI & power cords', badge: 'Weighed at door'},
  {id: 'appliances', name: 'Kitchen microwaves', note: 'Any brand, working or non-working', badge: 'Weighed at door'},
  {id: 'appliances-small', name: 'Small appliances', note: 'Printers, routers, blenders & kettles', badge: 'Weighed at door'},
  {id: 'laptop-pcb', name: 'Dead laptops & circuit boards', note: 'Measured on our calibrated scale', badge: 'Weighed at door'},
];

const COLLECTION_ZONES = [
  {
    zone: 'Ruaka',
    day: 'Wednesdays',
    detail: 'Limuru Rd, Quickmart & Two Rivers',
    accentBg: 'bg-[#2EE59D] text-[#081C14]',
  },
  {
    zone: 'Kasarani',
    day: 'Saturdays',
    detail: 'Thika Rd, Seasons & Hunters',
    accentBg: 'bg-[#F5B700] text-[#081C14]',
  },
  {
    zone: 'Westlands',
    day: 'Wednesdays',
    detail: 'Waiyaki Way, Parklands & Kilimani',
    accentBg: 'bg-[#2EE59D] text-[#081C14]',
  },
  {
    zone: 'Kileleshwa',
    day: 'Wednesdays & Saturdays',
    detail: 'Oloitokitok & Gatundu Rd',
    accentBg: 'bg-[#38BDF8] text-[#081C14]',
  },
  {
    zone: 'Embakasi',
    day: 'Saturdays',
    detail: 'Pipeline, Fedha & Donholm',
    accentBg: 'bg-[#F5B700] text-[#081C14]',
  },
  {
    zone: 'Rongai',
    day: 'Saturdays',
    detail: 'Magadi Rd & Maasai Mall',
    accentBg: 'bg-[#FF7A59] text-[#081C14]',
  },
];

const FAQS = [
  {
    q: 'How fast does the M-Pesa hit my phone?',
    a: 'Your Mint Rider weighs and tags every item right at your gate so your exact KES total is locked on the spot. Once EcoMint Hub Ruaka verifies the bag the same afternoon, M-Pesa lands straight on your +254 number.',
  },
  {
    q: 'What if my Tecno or laptop has a cracked screen or is completely dead?',
    a: 'Bring it out! Dead phones, smashed screens, and tangled cables still have real metal and spare-part value. Pick "Broken screen" or "Dead" in Price Check or let our rider weigh it at your door.',
  },
  {
    q: 'How do you keep my photos and WhatsApp chats safe?',
    a: 'Sign out before pickup, and our Hub Agents run a mandatory verified data wipe on every phone and laptop before grading — tracked by your item QR sticker.',
  },
  {
    q: 'Do you charge a boda delivery fee for pickup?',
    a: 'Zero pickup fees across our Nairobi Wednesday and Saturday zones as long as your bag has at least 1 gadget or 2 kg of cables and appliances.',
  },
  {
    q: 'What if I am stuck in traffic and miss my rider?',
    a: 'No stress — tap reschedule in the app to move your pickup to the next Wednesday or Saturday slot in one click.',
  },
];

function RiderScaleGadgetsIllustration({
  compact = false,
  isDark = false,
}: {
  compact?: boolean;
  isDark?: boolean;
}) {
  const strokeInk = isDark ? '#ECFDF5' : '#0C291E';
  const haloMain = isDark ? '#144331' : '#D5F9EA';
  const haloAlt = isDark ? '#2B3A12' : '#FFF1C2';
  const wheelFill = isDark ? '#0B241A' : '#FFFFFF';
  const screenBg = isDark ? '#071711' : '#0C291E';

  return (
    <svg
      viewBox="0 0 460 320"
      fill="none"
      className={compact ? 'w-full max-w-[330px] h-auto mx-auto' : 'w-full max-w-[460px] h-auto'}
      aria-label="Mint Rider with digital scale, EcoMint crate motorbike, phone, laptop, and KES coin"
    >
      {/* Colorful playful geometric backdrop shapes */}
      <circle cx="242" cy="160" r="126" fill={haloMain} />
      <circle cx="366" cy="96" r="52" fill={haloAlt} />
      <circle cx="102" cy="94" r="24" fill="#FF7A59" fillOpacity={isDark ? '0.28' : '0.22'} />
      <rect
        x="48"
        y="108"
        width="18"
        height="18"
        rx="5"
        transform="rotate(-14 48 108)"
        fill="#38BDF8"
      />
      <path
        d="M180 56L185 68L197 73L185 78L180 90L175 78L163 73L175 68L180 56Z"
        fill="#F5B700"
      />

      {/* Ground hairline */}
      <line x1="28" y1="266" x2="432" y2="266" stroke={strokeInk} strokeWidth="2.6" strokeLinecap="round" />

      {/* Motorbike + EcoMint rear crate */}
      <circle cx="96" cy="238" r="26" fill={wheelFill} stroke={strokeInk} strokeWidth="3.2" />
      <circle cx="96" cy="238" r="9" fill="#2EE59D" stroke={strokeInk} strokeWidth="2" />
      <circle cx="218" cy="238" r="26" fill={wheelFill} stroke={strokeInk} strokeWidth="3.2" />
      <circle cx="218" cy="238" r="9" fill="#2EE59D" stroke={strokeInk} strokeWidth="2" />

      {/* Vibrant Mint Crate */}
      <rect x="64" y="146" width="62" height="48" rx="9" fill="#2EE59D" stroke={strokeInk} strokeWidth="2.8" />
      <path d="M84 176C84 166 93 160 104 160C104 170 96 176 84 176Z" fill="#0C291E" />

      {/* Bike Frame */}
      <path
        d="M96 238L130 194H178L204 238M178 194L194 152H214"
        stroke={strokeInk}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M124 190H170" stroke="#F5B700" strokeWidth="7.5" strokeLinecap="round" />
      <circle cx="215" cy="166" r="7.5" fill="#FF7A59" stroke={strokeInk} strokeWidth="2.2" />

      {/* Standing Mint Rider */}
      <circle cx="268" cy="112" r="20" fill={isDark ? '#2EE59D' : '#0C291E'} />
      <path
        d="M273 106H290"
        stroke={isDark ? '#0C291E' : '#2EE59D'}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* High-vis Jacket */}
      <path
        d="M248 138C248 133 253 130 268 130C283 130 288 134 288 140V196H248V138Z"
        fill="#2EE59D"
        stroke={strokeInk}
        strokeWidth="2.8"
      />
      <rect x="255" y="148" width="26" height="6" rx="3" fill="#F5B700" />
      {/* Legs */}
      <path d="M258 196V264M278 196V264" stroke={strokeInk} strokeWidth="6" strokeLinecap="round" />
      {/* Arm holding scale */}
      <path d="M286 148L328 168" stroke={strokeInk} strokeWidth="5.5" strokeLinecap="round" />

      {/* Digital Doorstep Scale */}
      <rect
        x="310"
        y="168"
        width="98"
        height="58"
        rx="10"
        fill={isDark ? '#133A2A' : '#FFFFFF'}
        stroke={strokeInk}
        strokeWidth="2.8"
      />
      <rect x="320" y="178" width="78" height="26" rx="5" fill={screenBg} />
      <text
        x="359"
        y="196"
        textAnchor="middle"
        fill="#2EE59D"
        fontSize="14"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        0.19 kg
      </text>
      <text
        x="359"
        y="218"
        textAnchor="middle"
        fill={isDark ? '#A7EBC8' : '#446155'}
        fontSize="9"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        DOORSTEP SCALE
      </text>

      {/* Scale tray holding phone + laptop + cables */}
      <line x1="359" y1="226" x2="359" y2="238" stroke={strokeInk} strokeWidth="2.4" />
      <rect x="306" y="238" width="106" height="10" rx="5" fill="#FF7A59" stroke={strokeInk} strokeWidth="2" />

      {/* Gadgets */}
      <rect x="320" y="218" width="26" height="20" rx="3.5" fill="#38BDF8" stroke={strokeInk} strokeWidth="2" />
      <rect x="352" y="220" width="16" height="18" rx="3" fill="#2EE59D" stroke={strokeInk} strokeWidth="2" />
      <path d="M376 232C379 224 389 224 392 232" stroke="#F5B700" strokeWidth="3" strokeLinecap="round" />

      {/* Floating KES Coin badge */}
      <circle cx="386" cy="96" r="25" fill="#F5B700" stroke={strokeInk} strokeWidth="2.8" />
      <circle cx="386" cy="96" r="18" stroke="#0C291E" strokeWidth="1.4" strokeDasharray="3 2.5" />
      <text
        x="386"
        y="101"
        textAnchor="middle"
        fill="#0C291E"
        fontSize="13"
        fontWeight="700"
        fontFamily="Outfit, sans-serif"
      >
        KES
      </text>
    </svg>
  );
}

export function LandingPage({
  onOpenMinterApp,
  onOpenRiderApplication,
}: LandingPageProps) {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('dark');
  const [categoryTab, setCategoryTab] = useState<'priced' | 'bulk'>('priced');
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Interactive Estimated Cash Calculator state (estimates around usual range)
  const [calcPhones, setCalcPhones] = useState<number>(1);
  const [calcPhoneCond, setCalcPhoneCond] = useState<'powers-on' | 'broken-dead'>('powers-on');
  const [calcLaptops, setCalcLaptops] = useState<number>(0);
  const [calcLaptopCond, setCalcLaptopCond] = useState<'powers-on' | 'broken-dead'>('powers-on');
  const [calcCablesKg, setCalcCablesKg] = useState<number>(2);
  const [calcAppliancesKg, setCalcAppliancesKg] = useState<number>(5);

  // Download App prompt context (when triggered via "Book pickup" or a zone card)
  const [downloadContextZone, setDownloadContextZone] = useState<string | null>(null);
  const [playStoreRequested, setPlayStoreRequested] = useState<boolean>(false);

  // "Not listed? Get notified" state
  const [notifyEstate, setNotifyEstate] = useState('');
  const [notifyPhone, setNotifyPhone] = useState('');
  const [notifyError, setNotifyError] = useState<string | null>(null);
  const [notifySuccess, setNotifySuccess] = useState<string | null>(null);

  // "Become a Mint Rider" short form state
  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');
  const [riderZone, setRiderZone] = useState('Ruaka');
  const [riderHasBike, setRiderHasBike] = useState(true);
  const [riderError, setRiderError] = useState<string | null>(null);
  const [riderSuccess, setRiderSuccess] = useState(false);

  // "Partner with us" short form state
  const [partnerOrg, setPartnerOrg] = useState('');
  const [partnerContact, setPartnerContact] = useState('');
  const [partnerVolume, setPartnerVolume] = useState('25–100 kg (office or estate)');
  const [partnerError, setPartnerError] = useState<string | null>(null);
  const [partnerSuccess, setPartnerSuccess] = useState(false);

  // App Download / Legal Modal
  const [infoModal, setInfoModal] = useState<'book-app' | 'play' | 'privacy' | 'terms' | null>(null);

  const isMobilePreview = viewportMode === 'mobile';
  const isDark = themeMode === 'dark';

  // Estimated payout ranges around usual Nairobi doorstep figures
  const phoneRange =
    calcPhoneCond === 'powers-on' ? [950, 1850] : [250, 550];
  const laptopRange =
    calcLaptopCond === 'powers-on' ? [1800, 2900] : [650, 1200];

  const estMinKes =
    calcPhones * phoneRange[0] +
    calcLaptops * laptopRange[0] +
    calcCablesKg * 35 +
    calcAppliancesKg * 120;

  const estMaxKes =
    calcPhones * phoneRange[1] +
    calcLaptops * laptopRange[1] +
    calcCablesKg * 55 +
    calcAppliancesKg * 210;

  const scrollToCalculator = (presetId?: string) => {
    if (presetId === 'phone') setCalcPhones((n) => Math.max(1, n));
    if (presetId === 'phone-parts') {
      setCalcPhones((n) => Math.max(1, n));
      setCalcPhoneCond('broken-dead');
    }
    if (presetId === 'laptop' || presetId === 'laptop-pcb') {
      setCalcLaptops((n) => Math.max(1, n));
    }
    if (presetId === 'cables') setCalcCablesKg((k) => Math.max(2, k));
    if (presetId === 'appliances' || presetId === 'appliances-small') {
      setCalcAppliancesKg((k) => Math.max(4, k));
    }
    const el = document.getElementById('calculator');
    el?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const openDownloadPrompt = (zoneLabel?: string, mode: 'book-app' | 'play' = 'book-app') => {
    setDownloadContextZone(zoneLabel ?? null);
    setPlayStoreRequested(false);
    setInfoModal(mode);
  };

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyEstate.trim() || !notifyPhone.trim()) {
      setNotifyError('Enter your estate and +254 phone or email.');
      return;
    }
    setNotifyError(null);
    setNotifySuccess(`Saved! We'll message you as soon as EcoMint adds ${notifyEstate.trim()}.`);
    setNotifyEstate('');
    setNotifyPhone('');
  };

  const handleRiderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!riderName.trim() || riderPhone.trim().length < 7) {
      setRiderError('Enter your full name and valid +254 phone number.');
      return;
    }
    setRiderError(null);
    setRiderSuccess(true);
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerOrg.trim() || !partnerContact.trim()) {
      setPartnerError('Enter your organisation name and email or phone.');
      return;
    }
    setPartnerError(null);
    setPartnerSuccess(true);
  };

  return (
    <div className="w-full pb-12">
      {/* Preview Toolbar Strip: Desktop 1440px vs Mobile 390px + Light / Dark Theme */}
      <div className="bg-[#EFECE3] border-b border-[#DFD9CA] px-4 lg:px-8 py-2.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#446155]">
            <span className="font-bold text-[#0C291E]">ecomint.co.ke</span>
            <span aria-hidden="true">·</span>
            <span>Playful, lightweight SVG graphics for fast Nairobi mobile data</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Light / Dark Mode Switch */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E2DDD0]">
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  !isDark ? 'bg-[#F5B700] text-[#081C14]' : 'text-[#446155] hover:text-[#0C291E]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  isDark ? 'bg-[#0C291E] text-[#2EE59D]' : 'text-[#446155] hover:text-[#0C291E]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dark</span>
              </button>
            </div>

            {/* Desktop 1440px / Mobile 390px Switch */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E2DDD0]">
              <button
                type="button"
                onClick={() => setViewportMode('desktop')}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  viewportMode === 'desktop'
                    ? 'bg-[#0C291E] text-white'
                    : 'text-[#446155] hover:text-[#0C291E]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Desktop (1440 px)</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('mobile')}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  viewportMode === 'mobile'
                    ? 'bg-[#0C291E] text-white'
                    : 'text-[#446155] hover:text-[#0C291E]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mobile (390 px)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rendered Site Frame (Scoped Light / Dark Theme Root) */}
      <div
        className={`${isDark ? 'dark' : ''} ${
          isMobilePreview
            ? 'mx-auto mt-6 w-[390px] max-w-full rounded-[32px] border-4 border-[#17231E] dark:border-[#2EE59D]/40 overflow-hidden shadow-[0_24px_60px_-15px_rgba(8,28,20,0.45)]'
            : 'w-full'
        }`}
      >
        <div className="bg-[#FAF8F2] dark:bg-[#081C14] text-[#0C291E] dark:text-[#ECFDF5] transition-colors duration-200">
          {/* PUBLIC TOP NAVIGATION (3-zone contract) */}
          <header className="bg-white/95 dark:bg-[#0B241A]/95 backdrop-blur-md border-b border-[#E2DDD0] dark:border-[#1B4534] sticky top-0 z-20">
            <div
              className={`${
                isMobilePreview ? 'px-4 h-14' : 'max-w-[1440px] mx-auto px-4 lg:px-10 h-16'
              } flex items-center justify-between gap-6`}
            >
              {/* Zone 1: Brand wordmark */}
              <a
                href="#top"
                className="flex items-center gap-2 whitespace-nowrap shrink-0 text-[#0C291E] dark:text-white"
              >
                <EcoMintLogoMark className="w-7 h-7 shrink-0" />
                <span className="font-display text-lg font-bold tracking-tight">
                  EcoMint
                </span>
              </a>

              {/* Zone 2: Nav links (desktop) */}
              {!isMobilePreview && (
                <nav
                  aria-label="Public site navigation"
                  className="hidden md:flex items-center gap-6 text-sm font-medium text-[#446155] dark:text-[#A7D4BE]"
                >
                  <a
                    href="#how-it-works"
                    className="hover:text-[#0C291E] dark:hover:text-[#2EE59D] transition-colors whitespace-nowrap shrink-0"
                  >
                    How it works
                  </a>
                  <a
                    href="#what-we-buy"
                    className="hover:text-[#0C291E] dark:hover:text-[#2EE59D] transition-colors whitespace-nowrap shrink-0"
                  >
                    What we buy
                  </a>
                  <a
                    href="#locations"
                    className="hover:text-[#0C291E] dark:hover:text-[#2EE59D] transition-colors whitespace-nowrap shrink-0"
                  >
                    Locations
                  </a>
                  <a
                    href="#safety"
                    className="hover:text-[#0C291E] dark:hover:text-[#2EE59D] transition-colors whitespace-nowrap shrink-0"
                  >
                    Why it&apos;s safe
                  </a>
                  <a
                    href="#riders-partners"
                    className="hover:text-[#0C291E] dark:hover:text-[#2EE59D] transition-colors whitespace-nowrap shrink-0"
                  >
                    Become a rider
                  </a>
                </nav>
              )}

              {/* Zone 3: Theme quick toggle + 1 primary CTA */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setThemeMode((t) => (t === 'dark' ? 'light' : 'dark'))}
                  aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="w-9 h-9 rounded-xl border border-[#E2DDD0] dark:border-[#235440] bg-[#FAF8F2] dark:bg-[#113325] text-[#0C291E] dark:text-[#F5B700] flex items-center justify-center shrink-0"
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => openDownloadPrompt()}
                  className="min-h-[40px] px-4 rounded-xl bg-[#2EE59D] text-[#081C14] text-xs font-bold whitespace-nowrap shrink-0 hover:brightness-95 transition-all"
                >
                  Book pickup
                </button>
              </div>
            </div>
          </header>

          {/* ================================================================
              1. PLAYFUL COLORFUL HERO SECTION
             ================================================================ */}
          <section
            id="top"
            className={`${
              isMobilePreview ? 'px-4 py-8' : 'max-w-[1440px] mx-auto px-4 lg:px-10 py-12 lg:py-16'
            }`}
          >
            <div
              className={`grid gap-8 items-center ${
                isMobilePreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
              }`}
            >
              <div className={isMobilePreview ? 'space-y-4' : 'lg:col-span-6 space-y-5'}>
                <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0D7A52] dark:text-[#F5B700] tracking-tight">
                  <Zap className="w-4 h-4 text-[#FF7A59]" aria-hidden="true" />
                  <span>Old tech. Fresh cash. Green Kenya.</span>
                </p>

                <h1
                  className={`font-display font-bold text-[#0C291E] dark:text-white leading-[1.04] tracking-tight ${
                    isMobilePreview
                      ? 'text-[36px]'
                      : 'text-[40px] sm:text-[50px] lg:text-[58px]'
                  }`}
                >
                  Turn e-waste into{' '}
                  <span className="text-[#0D7A52] dark:text-[#2EE59D] underline decoration-[#F5B700] decoration-4 underline-offset-4">
                    M-Pesa.
                  </span>
                </h1>

                <p
                  className={`text-[#446155] dark:text-[#B9DFCB] leading-relaxed max-w-xl ${
                    isMobilePreview ? 'text-sm' : 'text-base sm:text-lg'
                  }`}
                >
                  That drawer of tangled chargers, cracked Tecno phones, and retired laptops? It&apos;s cash waiting at your gate. Our Mint Rider weighs everything in front of you — paid straight to M-Pesa.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {/* Download on Google Play button */}
                  <button
                    type="button"
                    onClick={() => openDownloadPrompt(undefined, 'play')}
                    className="min-h-[54px] px-5 rounded-xl bg-[#0C291E] dark:bg-[#2EE59D] text-white dark:text-[#081C14] flex items-center gap-3 hover:opacity-95 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-sm"
                  >
                    <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true">
                      <path d="M4.5 3.2L14.2 12L4.5 20.8V3.2Z" fill={isDark ? '#081C14' : '#2EE59D'} />
                      <path d="M14.2 12L17.6 8.8L6.2 2.4L14.2 12Z" fill="#F5B700" />
                      <path d="M14.2 12L6.2 21.6L17.6 15.2L14.2 12Z" fill="#FF7A59" />
                      <path d="M17.6 8.8L20.5 10.5C21.5 11.1 21.5 12.9 20.5 13.5L17.6 15.2L14.2 12L17.6 8.8Z" fill="#38BDF8" />
                    </svg>
                    <div className="text-left leading-tight">
                      <span
                        className={`block text-[10px] font-medium ${
                          isDark ? 'text-[#081C14]/80' : 'text-[#A7EBC8]'
                        }`}
                      >
                        Download on
                      </span>
                      <span className="block text-sm font-bold">Google Play</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToCalculator()}
                    className="min-h-[54px] px-5 rounded-xl bg-[#F5B700] text-[#081C14] text-sm font-bold flex items-center gap-2 hover:brightness-95 transition-all whitespace-nowrap shrink-0"
                  >
                    <span>Estimate my stash</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className={isMobilePreview ? '' : 'lg:col-span-6 flex justify-center lg:justify-end'}>
                <div className="w-full rounded-3xl bg-white dark:bg-[#0F2D21] border border-[#E2DDD0] dark:border-[#1E4D3A] p-5 sm:p-6">
                  <RiderScaleGadgetsIllustration compact={isMobilePreview} isDark={isDark} />
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              2. HOW IT WORKS IN 3 COLORFUL STEPS
             ================================================================ */}
          <section
            id="how-it-works"
            className={`bg-white dark:bg-[#0B241A] border-y border-[#E2DDD0] dark:border-[#1B4534] ${
              isMobilePreview ? 'px-4 py-10' : 'py-14'
            }`}
          >
            <div className={isMobilePreview ? 'space-y-6' : 'max-w-[1440px] mx-auto px-4 lg:px-10 space-y-8'}>
              <div className="max-w-2xl">
                <p className="text-xs font-bold text-[#0D7A52] dark:text-[#2EE59D]">
                  Fast, clear, zero haggling
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0C291E] dark:text-white mt-1">
                  From dusty drawer to M-Pesa in 3 steps
                </h2>
              </div>

              <div
                className={`grid gap-4 ${
                  isMobilePreview ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3 gap-6'
                }`}
              >
                {(
                  [
                    {
                      step: '01',
                      title: 'Check your price',
                      body: 'Pick your phone, laptop, or bag of cables in the app to lock an honest KES estimate in 30 seconds.',
                      Icon: Scale,
                      badgeCls: 'bg-[#2EE59D] text-[#081C14]',
                      tag: 'Instant quote',
                    },
                    {
                      step: '02',
                      title: 'Book a collection day',
                      body: 'Choose Wednesday or Saturday in your Nairobi neighbourhood and drop your nearest gate landmark.',
                      Icon: Calendar,
                      badgeCls: 'bg-[#F5B700] text-[#081C14]',
                      tag: 'Free Nairobi pickup',
                    },
                    {
                      step: '03',
                      title: 'Get paid to M-Pesa',
                      body: 'Your Mint Rider weighs and QR-tags everything at your door. Cash lands once Ruaka Hub confirms.',
                      Icon: Coins,
                      badgeCls: 'bg-[#38BDF8] text-[#081C14]',
                      tag: 'Direct +254 transfer',
                    },
                  ] as const
                ).map(({step, title, body, Icon, badgeCls, tag}) => (
                  <div
                    key={step}
                    className="rounded-2xl bg-[#FAF8F2] dark:bg-[#113325] border border-[#E2DDD0] dark:border-[#1E4D3A] p-5 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-3 py-1 rounded-lg font-mono text-xs font-bold ${badgeCls}`}
                      >
                        Step {step}
                      </span>
                      <Icon className="w-5 h-5 text-[#0C291E] dark:text-[#2EE59D]" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0C291E] dark:text-white">
                      {title}
                    </h3>
                    <p className="text-sm text-[#446155] dark:text-[#B9DFCB] leading-relaxed">
                      {body}
                    </p>
                    <p className="text-xs font-bold text-[#0D7A52] dark:text-[#F5B700] pt-1">
                      {tag}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================
              3. WHAT WE BUY + PLAYFUL DRAWER CASH GUESSER
             ================================================================ */}
          <section
            id="what-we-buy"
            className={`${
              isMobilePreview ? 'px-4 py-10' : 'max-w-[1440px] mx-auto px-4 lg:px-10 py-14'
            } space-y-6`}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#FF7A59]">
                  Yes, even the cracked ones
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0C291E] dark:text-white mt-1">
                  What we buy
                </h2>
                <p className="text-sm text-[#446155] dark:text-[#B9DFCB] mt-1">
                  Individual quotes for phones and laptops, plus doorstep weighing for bulk cables and appliances — live payouts shown inside the app.
                </p>
              </div>

              {isMobilePreview && (
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EAE5D9] dark:bg-[#0F2D21] border border-[#DFD9CA] dark:border-[#1E4D3A]">
                  <button
                    type="button"
                    onClick={() => setCategoryTab('priced')}
                    className={`min-h-[38px] rounded-lg text-xs font-bold ${
                      categoryTab === 'priced'
                        ? 'bg-[#2EE59D] text-[#081C14]'
                        : 'text-[#446155] dark:text-[#B9DFCB]'
                    }`}
                  >
                    Priced items
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategoryTab('bulk')}
                    className={`min-h-[38px] rounded-lg text-xs font-bold ${
                      categoryTab === 'bulk'
                        ? 'bg-[#F5B700] text-[#081C14]'
                        : 'text-[#446155] dark:text-[#B9DFCB]'
                    }`}
                  >
                    Bulk e-waste
                  </button>
                </div>
              )}
            </div>

            <div
              className={`grid gap-6 ${
                isMobilePreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
              }`}
            >
              {/* Priced Items */}
              {(!isMobilePreview || categoryTab === 'priced') && (
                <div className="rounded-2xl bg-white dark:bg-[#0F2D21] border border-[#E2DDD0] dark:border-[#1E4D3A] overflow-hidden">
                  <div className="bg-[#2EE59D] text-[#081C14] px-5 py-3.5 flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-bold">Priced devices</h3>
                      <p className="text-xs font-medium opacity-85">
                        Instant model &amp; condition estimate in the app
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold bg-[#081C14] text-[#2EE59D] px-2.5 py-1 rounded-lg">
                      Per unit
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 divide-y divide-[#ECE8DD] dark:divide-[#1B4534]">
                    {PRICED_ITEMS.map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => scrollToCalculator(item.id)}
                        className="w-full py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-left group"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0C291E] dark:text-white group-hover:text-[#0D7A52] dark:group-hover:text-[#2EE59D]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#446155] dark:text-[#A7D4BE]">{item.note}</p>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#0D7A52] dark:text-[#2EE59D] shrink-0">
                          {item.badge} →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bulk E-Waste */}
              {(!isMobilePreview || categoryTab === 'bulk') && (
                <div className="rounded-2xl bg-white dark:bg-[#0F2D21] border border-[#E2DDD0] dark:border-[#1E4D3A] overflow-hidden">
                  <div className="bg-[#F5B700] text-[#081C14] px-5 py-3.5 flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-bold">Bulk e-waste</h3>
                      <p className="text-xs font-medium opacity-85">
                        Weighed live on our doorstep digital scale
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold bg-[#081C14] text-[#F5B700] px-2.5 py-1 rounded-lg">
                      Per kg
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 divide-y divide-[#ECE8DD] dark:divide-[#1B4534]">
                    {BULK_EWASTE.map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => scrollToCalculator(item.id)}
                        className="w-full py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-left group"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0C291E] dark:text-white group-hover:text-[#8C5200] dark:group-hover:text-[#F5B700]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#446155] dark:text-[#A7D4BE]">{item.note}</p>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#8C5200] dark:text-[#F5B700] shrink-0">
                          Estimate →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Estimated Payout Calculator (highlighted as usual range estimates) */}
            <div
              id="calculator"
              className="scroll-mt-20 rounded-3xl bg-white dark:bg-[#0F2D21] border-2 border-[#0C291E] dark:border-[#2EE59D]/50 overflow-hidden"
            >
              <div className="bg-[#0C291E] dark:bg-[#133A2A] text-white px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#F5B700]">
                    Interactive Drawer Estimator
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-bold">
                    Get an estimated cash range before you book
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-lg bg-[#2EE59D] text-[#081C14] text-xs font-bold whitespace-nowrap">
                  Estimates around usual range
                </span>
              </div>

              <div
                className={`p-5 sm:p-6 grid gap-6 items-start ${
                  isMobilePreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                }`}
              >
                {/* Controls */}
                <div
                  className={`${
                    isMobilePreview ? 'grid grid-cols-1 gap-3' : 'lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5'
                  }`}
                >
                  {/* Phones */}
                  <div className="rounded-2xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#E2DDD0] dark:border-[#1E4D3A] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0C291E] dark:text-white">
                        Phones
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Decrease phones"
                          onClick={() => setCalcPhones((n) => Math.max(0, n - 1))}
                          className="w-8 h-8 rounded-lg bg-white dark:bg-[#113325] border border-[#D4CEC2] dark:border-[#265B45] flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-sm font-bold w-5 text-center tabular-nums">
                          {calcPhones}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase phones"
                          onClick={() => setCalcPhones((n) => Math.min(10, n + 1))}
                          className="w-8 h-8 rounded-lg bg-[#2EE59D] text-[#081C14] flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCalcPhoneCond('powers-on')}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                          calcPhoneCond === 'powers-on'
                            ? 'bg-[#0C291E] dark:bg-[#2EE59D] text-white dark:text-[#081C14] border-transparent'
                            : 'bg-white dark:bg-[#113325] text-[#446155] dark:text-[#A7D4BE] border-[#E2DDD0] dark:border-[#265B45]'
                        }`}
                      >
                        Powers on
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalcPhoneCond('broken-dead')}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                          calcPhoneCond === 'broken-dead'
                            ? 'bg-[#0C291E] dark:bg-[#2EE59D] text-white dark:text-[#081C14] border-transparent'
                            : 'bg-white dark:bg-[#113325] text-[#446155] dark:text-[#A7D4BE] border-[#E2DDD0] dark:border-[#265B45]'
                        }`}
                      >
                        Cracked / dead
                      </button>
                    </div>
                  </div>

                  {/* Laptops */}
                  <div className="rounded-2xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#E2DDD0] dark:border-[#1E4D3A] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0C291E] dark:text-white">
                        Laptops
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Decrease laptops"
                          onClick={() => setCalcLaptops((n) => Math.max(0, n - 1))}
                          className="w-8 h-8 rounded-lg bg-white dark:bg-[#113325] border border-[#D4CEC2] dark:border-[#265B45] flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-sm font-bold w-5 text-center tabular-nums">
                          {calcLaptops}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase laptops"
                          onClick={() => setCalcLaptops((n) => Math.min(8, n + 1))}
                          className="w-8 h-8 rounded-lg bg-[#2EE59D] text-[#081C14] flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCalcLaptopCond('powers-on')}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                          calcLaptopCond === 'powers-on'
                            ? 'bg-[#0C291E] dark:bg-[#2EE59D] text-white dark:text-[#081C14] border-transparent'
                            : 'bg-white dark:bg-[#113325] text-[#446155] dark:text-[#A7D4BE] border-[#E2DDD0] dark:border-[#265B45]'
                        }`}
                      >
                        Powers on
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalcLaptopCond('broken-dead')}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                          calcLaptopCond === 'broken-dead'
                            ? 'bg-[#0C291E] dark:bg-[#2EE59D] text-white dark:text-[#081C14] border-transparent'
                            : 'bg-white dark:bg-[#113325] text-[#446155] dark:text-[#A7D4BE] border-[#E2DDD0] dark:border-[#265B45]'
                        }`}
                      >
                        Dead / parts
                      </button>
                    </div>
                  </div>

                  {/* Chargers & Cables (kg) */}
                  <div className="rounded-2xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#E2DDD0] dark:border-[#1E4D3A] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0C291E] dark:text-white">
                        Chargers &amp; cables
                      </span>
                      <span className="font-mono text-xs font-bold text-[#8C5200] dark:text-[#F5B700] tabular-nums">
                        {calcCablesKg} kg
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={15}
                      value={calcCablesKg}
                      onChange={(e) => setCalcCablesKg(Number(e.target.value))}
                      aria-label="Chargers and cables weight in kg"
                      className="w-full accent-[#F5B700]"
                    />
                  </div>

                  {/* Microwaves & Small Appliances (kg) */}
                  <div className="rounded-2xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#E2DDD0] dark:border-[#1E4D3A] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0C291E] dark:text-white">
                        Appliances &amp; microwaves
                      </span>
                      <span className="font-mono text-xs font-bold text-[#8C5200] dark:text-[#F5B700] tabular-nums">
                        {calcAppliancesKg} kg
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={25}
                      value={calcAppliancesKg}
                      onChange={(e) => setCalcAppliancesKg(Number(e.target.value))}
                      aria-label="Appliances weight in kg"
                      className="w-full accent-[#2EE59D]"
                    />
                  </div>
                </div>

                {/* Output Summary */}
                <div
                  className={`${
                    isMobilePreview ? '' : 'lg:col-span-5'
                  } rounded-2xl bg-[#0C291E] dark:bg-[#081C14] text-white border border-[#235440] p-5 space-y-4`}
                >
                  <div>
                    <p className="text-xs font-bold text-[#A7EBC8]">
                      Estimated payout (usual Nairobi range)
                    </p>
                    {estMaxKes > 0 ? (
                      <p className="font-display text-3xl sm:text-4xl font-bold text-[#2EE59D] tabular-nums mt-1">
                        KES {estMinKes.toLocaleString()} – {estMaxKes.toLocaleString()}
                      </p>
                    ) : (
                      <p className="font-display text-lg font-bold text-[#F5B700] mt-1">
                        Add at least 1 item or 1 kg to estimate
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#133A2A] border border-[#2EE59D]/30 p-3 text-xs text-[#D5F9EA] leading-relaxed">
                    <span className="font-bold text-[#F5B700]">Important note: </span>
                    Figures shown are estimates around the usual range — exact device models and live kilo rates are weighed and confirmed in front of you at your gate before you agree.
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openDownloadPrompt()}
                      className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#2EE59D] text-[#081C14] text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <span>Book pickup</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCalcPhones(0);
                        setCalcLaptops(0);
                        setCalcCablesKg(0);
                        setCalcAppliancesKg(0);
                      }}
                      className="min-h-[46px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              4. WHERE AND WHEN WE COLLECT + NOT LISTED? GET NOTIFIED
             ================================================================ */}
          <section
            id="locations"
            className={`bg-white dark:bg-[#0B241A] border-y border-[#E2DDD0] dark:border-[#1B4534] ${
              isMobilePreview ? 'px-4 py-10' : 'py-14'
            }`}
          >
            <div
              className={`${
                isMobilePreview ? 'space-y-6' : 'max-w-[1440px] mx-auto px-4 lg:px-10 space-y-6'
              }`}
            >
              <div>
                <p className="text-xs font-bold text-[#0D7A52] dark:text-[#38BDF8]">
                  Wednesday &amp; Saturday Nairobi routes
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0C291E] dark:text-white mt-1">
                  Where and when we collect
                </h2>
              </div>

              <div
                className={`grid gap-6 items-start ${
                  isMobilePreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                }`}
              >
                {/* Colorful Zone Cards */}
                <div
                  className={`${
                    isMobilePreview
                      ? 'grid grid-cols-1 gap-3'
                      : 'lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'
                  }`}
                >
                  {COLLECTION_ZONES.map((z) => (
                    <button
                      key={z.zone}
                      type="button"
                      onClick={() => openDownloadPrompt(`${z.zone} — ${z.day}`)}
                      className="text-left rounded-2xl bg-[#FAF8F2] dark:bg-[#113325] border border-[#E2DDD0] dark:border-[#1E4D3A] hover:border-[#0C291E] dark:hover:border-[#2EE59D] p-4 space-y-2.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-bold text-[#0C291E] dark:text-white flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#0D7A52] dark:text-[#2EE59D] shrink-0" aria-hidden="true" />
                          {z.zone}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap ${z.accentBg}`}
                        >
                          {z.day}
                        </span>
                      </div>
                      <p className="text-xs text-[#446155] dark:text-[#B9DFCB] leading-snug">
                        {z.zone} — {z.day} · {z.detail}
                      </p>
                    </button>
                  ))}
                </div>

                {/* "Not listed? Get notified" form */}
                <form
                  onSubmit={handleNotifySubmit}
                  className={`${
                    isMobilePreview ? '' : 'lg:col-span-4'
                  } rounded-2xl bg-[#FFF6DF] dark:bg-[#133A2A] border border-[#F0D37A] dark:border-[#2EE59D]/40 p-5 space-y-3`}
                >
                  <h3 className="font-display text-base font-bold text-[#0C291E] dark:text-white">
                    Not listed? Get notified
                  </h3>
                  <p className="text-xs text-[#446155] dark:text-[#B9DFCB]">
                    Drop your estate or town — we&apos;ll ping you the week our riders add your road.
                  </p>

                  <input
                    type="text"
                    value={notifyEstate}
                    onChange={(e) => setNotifyEstate(e.target.value)}
                    placeholder="Estate or area (e.g. Syokimau)"
                    className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#081C14] border border-[#D4CEC2] dark:border-[#265B45] text-xs text-[#0C291E] dark:text-white placeholder:text-[#7A8C83] dark:placeholder:text-[#78A68F] focus:outline-none focus:border-[#0C291E] dark:focus:border-[#2EE59D]"
                  />
                  <input
                    type="text"
                    value={notifyPhone}
                    onChange={(e) => setNotifyPhone(e.target.value)}
                    placeholder="+254 phone or email"
                    className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#081C14] border border-[#D4CEC2] dark:border-[#265B45] text-xs text-[#0C291E] dark:text-white placeholder:text-[#7A8C83] dark:placeholder:text-[#78A68F] focus:outline-none focus:border-[#0C291E] dark:focus:border-[#2EE59D]"
                  />

                  {notifyError && (
                    <p className="text-xs font-semibold text-[#B42318] dark:text-[#FCA5A5]">
                      {notifyError}
                    </p>
                  )}
                  {notifySuccess && (
                    <p className="text-xs font-semibold text-[#0D6E48] dark:text-[#2EE59D] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{notifySuccess}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-xl bg-[#0C291E] dark:bg-[#2EE59D] text-white dark:text-[#081C14] text-xs font-bold hover:opacity-95"
                  >
                    Notify me when we expand
                  </button>
                </form>
              </div>
            </div>
          </section>

          {/* ================================================================
              5. WHY IT'S SAFE
             ================================================================ */}
          <section
            id="safety"
            className={`${
              isMobilePreview ? 'px-4 py-10' : 'max-w-[1440px] mx-auto px-4 lg:px-10 py-14'
            } space-y-6`}
          >
            <div className="max-w-2xl">
              <p className="text-xs font-bold text-[#0D7A52] dark:text-[#2EE59D]">
                Trust built into every pickup
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0C291E] dark:text-white mt-1">
                Why EcoMint is safe for your data and planet
              </h2>
            </div>

            <div
              className={`grid gap-4 ${
                isMobilePreview ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3 gap-6'
              }`}
            >
              <div className="rounded-2xl bg-white dark:bg-[#0F2D21] border border-[#E2DDD0] dark:border-[#1E4D3A] p-5 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#2EE59D] text-[#081C14] flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0C291E] dark:text-white">
                  Every device wiped
                </h3>
                <p className="text-sm text-[#446155] dark:text-[#B9DFCB] leading-relaxed">
                  Phones and laptops cannot clear hub grading until our agent confirms a verified data wipe on record.
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#0F2D21] border border-[#E2DDD0] dark:border-[#1E4D3A] p-5 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#F5B700] text-[#081C14] flex items-center justify-center">
                  <QrCode className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0C291E] dark:text-white">
                  Tracked by QR tag door to hub
                </h3>
                <p className="text-sm text-[#446155] dark:text-[#B9DFCB] leading-relaxed">
                  Every gadget gets an EcoMint QR sticker at your gate so you can watch its journey alongside your M-Pesa payout status.
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#0F2D21] border border-[#E2DDD0] dark:border-[#1E4D3A] p-5 space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#38BDF8] text-[#081C14] flex items-center justify-center">
                  <Recycle className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0C291E] dark:text-white">
                  Licensed recyclers
                </h3>
                <p className="text-sm text-[#446155] dark:text-[#B9DFCB] leading-relaxed">
                  Batteries, screens, and circuit boards are handled exclusively by NEMA-licensed Kenyan recyclers — never burnt or dumped.
                </p>
              </div>
            </div>
          </section>

          {/* ================================================================
              6. CELEBRATORY IMPACT COUNTER
             ================================================================ */}
          <section className="bg-[#0C291E] dark:bg-[#05120D] border-y border-[#1B4534] text-white">
            <div
              className={`${
                isMobilePreview
                  ? 'px-4 py-10 grid grid-cols-1 gap-6'
                  : 'max-w-[1440px] mx-auto px-4 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-3 gap-8'
              }`}
            >
              <div className="rounded-2xl bg-[#133A2A] border border-[#235440] p-5">
                <p className="text-xs font-bold text-[#2EE59D]">kg kept out of landfill</p>
                <p className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums mt-1">
                  18,420 kg
                </p>
                <p className="text-xs text-[#B9DFCB] mt-1">
                  Weighed &amp; sorted at EcoMint Hub, Ruaka
                </p>
              </div>
              <div className="rounded-2xl bg-[#133A2A] border border-[#235440] p-5">
                <p className="text-xs font-bold text-[#38BDF8]">Items recycled</p>
                <p className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums mt-1">
                  14,680 items
                </p>
                <p className="text-xs text-[#B9DFCB] mt-1">
                  Phones, laptops, microwaves &amp; cables
                </p>
              </div>
              <div className="rounded-2xl bg-[#133A2A] border border-[#235440] p-5">
                <p className="text-xs font-bold text-[#F5B700]">KES paid to Kenyans</p>
                <p className="font-display text-3xl sm:text-4xl font-bold text-[#F5B700] tabular-nums mt-1">
                  KES 6,840,000
                </p>
                <p className="text-xs text-[#B9DFCB] mt-1">
                  Paid via M-Pesa across Nairobi estates
                </p>
              </div>
            </div>
          </section>

          {/* ================================================================
              7. BECOME A MINT RIDER + PARTNER WITH US FORMS
             ================================================================ */}
          <section
            id="riders-partners"
            className={`${
              isMobilePreview ? 'px-4 py-10' : 'max-w-[1440px] mx-auto px-4 lg:px-10 py-14'
            }`}
          >
            <div
              className={`grid gap-6 ${
                isMobilePreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
              }`}
            >
              {/* Become a Mint Rider */}
              <div className="rounded-2xl bg-white dark:bg-[#0F2D21] border border-[#E2DDD0] dark:border-[#1E4D3A] overflow-hidden">
                <div className="bg-[#2EE59D] text-[#081C14] px-6 py-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">
                      Earn per trip near home
                    </p>
                    <h2 className="font-display text-xl font-bold">Become a Mint Rider</h2>
                  </div>
                  <Bike className="w-7 h-7 shrink-0" aria-hidden="true" />
                </div>

                <div className="p-6 space-y-4">
                  <p className="text-xs text-[#446155] dark:text-[#B9DFCB]">
                    Work Wednesdays and Saturdays near your hood. EcoMint supplies your digital scale and QR tag rolls.
                  </p>

                  {riderSuccess ? (
                    <div className="rounded-xl bg-[#EAF9F1] dark:bg-[#144331] border border-[#B8EBD0] dark:border-[#2EE59D]/40 p-4 space-y-2.5">
                      <p className="text-sm font-bold text-[#0D6E48] dark:text-[#2EE59D] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Interest received for {riderZone}</span>
                      </p>
                      <p className="text-xs text-[#2D4A3E] dark:text-[#ECFDF5]">
                        Our Ruaka fleet coordinator will call {riderPhone}. Ready to upload your ID and bike details now?
                      </p>
                      <button
                        type="button"
                        onClick={onOpenRiderApplication}
                        className="min-h-[40px] px-4 rounded-xl bg-[#0C291E] dark:bg-[#2EE59D] text-white dark:text-[#081C14] text-xs font-bold"
                      >
                        Start full Rider Application
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleRiderSubmit} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={riderName}
                          onChange={(e) => setRiderName(e.target.value)}
                          placeholder="Full name"
                          className="h-11 px-3.5 rounded-xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#D4CEC2] dark:border-[#265B45] text-xs text-[#0C291E] dark:text-white placeholder:text-[#7A8C83] dark:placeholder:text-[#78A68F] focus:outline-none focus:border-[#0C291E] dark:focus:border-[#2EE59D]"
                        />
                        <input
                          type="tel"
                          value={riderPhone}
                          onChange={(e) => setRiderPhone(e.target.value)}
                          placeholder="M-Pesa phone (+254 7...)"
                          className="h-11 px-3.5 rounded-xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#D4CEC2] dark:border-[#265B45] text-xs text-[#0C291E] dark:text-white placeholder:text-[#7A8C83] dark:placeholder:text-[#78A68F] focus:outline-none focus:border-[#0C291E] dark:focus:border-[#2EE59D]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                        <select
                          aria-label="Preferred riding zone"
                          value={riderZone}
                          onChange={(e) => setRiderZone(e.target.value)}
                          className="h-11 px-3.5 rounded-xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#D4CEC2] dark:border-[#265B45] text-xs font-medium text-[#0C291E] dark:text-white"
                        >
                          <option>Ruaka</option>
                          <option>Kasarani</option>
                          <option>Westlands</option>
                          <option>Kileleshwa</option>
                          <option>Embakasi</option>
                        </select>
                        <label className="flex items-center gap-2 text-xs text-[#0C291E] dark:text-[#ECFDF5] font-medium px-2">
                          <input
                            type="checkbox"
                            checked={riderHasBike}
                            onChange={(e) => setRiderHasBike(e.target.checked)}
                            className="w-4 h-4 accent-[#2EE59D]"
                          />
                          <span>I own a motorbike &amp; licence</span>
                        </label>
                      </div>

                      {riderError && (
                        <p className="text-xs font-semibold text-[#B42318] dark:text-[#FCA5A5]">
                          {riderError}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="submit"
                          className="min-h-[44px] px-5 rounded-xl bg-[#0C291E] dark:bg-[#2EE59D] text-white dark:text-[#081C14] text-xs font-bold"
                        >
                          Apply to ride
                        </button>
                        <button
                          type="button"
                          onClick={onOpenRiderApplication}
                          className="text-xs font-bold text-[#0D7A52] dark:text-[#F5B700] hover:underline"
                        >
                          Open 5-step rider application →
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Partner with us */}
              <div className="rounded-2xl bg-white dark:bg-[#0F2D21] border border-[#E2DDD0] dark:border-[#1E4D3A] overflow-hidden">
                <div className="bg-[#F5B700] text-[#081C14] px-6 py-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">
                      Offices, estates &amp; repair shops
                    </p>
                    <h2 className="font-display text-xl font-bold">Partner with us</h2>
                  </div>
                  <Building2 className="w-7 h-7 shrink-0" aria-hidden="true" />
                </div>

                <div className="p-6 space-y-4">
                  <p className="text-xs text-[#446155] dark:text-[#B9DFCB]">
                    Schedule bulk office IT disposal with data-wipe certificates, or host a locked EcoMint drop box at your estate gate.
                  </p>

                  {partnerSuccess ? (
                    <div className="rounded-xl bg-[#EAF9F1] dark:bg-[#144331] border border-[#B8EBD0] dark:border-[#2EE59D]/40 p-4 space-y-1.5">
                      <p className="text-sm font-bold text-[#0D6E48] dark:text-[#2EE59D] flex items-center gap-1.5">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>Partner request logged for {partnerOrg}</span>
                      </p>
                      <p className="text-xs text-[#2D4A3E] dark:text-[#ECFDF5]">
                        Fatuma&apos;s Nairobi B2B team will contact {partnerContact} within 1 working day.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handlePartnerSubmit} className="space-y-3">
                      <input
                        type="text"
                        value={partnerOrg}
                        onChange={(e) => setPartnerOrg(e.target.value)}
                        placeholder="Organisation, school, or estate name"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#D4CEC2] dark:border-[#265B45] text-xs text-[#0C291E] dark:text-white placeholder:text-[#7A8C83] dark:placeholder:text-[#78A68F] focus:outline-none focus:border-[#0C291E] dark:focus:border-[#F5B700]"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={partnerContact}
                          onChange={(e) => setPartnerContact(e.target.value)}
                          placeholder="Work email or +254 phone"
                          className="h-11 px-3.5 rounded-xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#D4CEC2] dark:border-[#265B45] text-xs text-[#0C291E] dark:text-white placeholder:text-[#7A8C83] dark:placeholder:text-[#78A68F] focus:outline-none focus:border-[#0C291E] dark:focus:border-[#F5B700]"
                        />
                        <select
                          aria-label="Estimated batch volume"
                          value={partnerVolume}
                          onChange={(e) => setPartnerVolume(e.target.value)}
                          className="h-11 px-3.5 rounded-xl bg-[#FAF8F2] dark:bg-[#081C14] border border-[#D4CEC2] dark:border-[#265B45] text-xs font-medium text-[#0C291E] dark:text-white"
                        >
                          <option>25–100 kg (office or estate)</option>
                          <option>100+ kg (corporate IT refresh)</option>
                          <option>Host a community drop-off bin</option>
                        </select>
                      </div>

                      {partnerError && (
                        <p className="text-xs font-semibold text-[#B42318] dark:text-[#FCA5A5]">
                          {partnerError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="min-h-[44px] px-5 rounded-xl bg-[#F5B700] text-[#081C14] text-xs font-bold"
                      >
                        Request partner pickup
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              8. FAQ ACCORDION, CONTACT & FOOTER
             ================================================================ */}
          <section
            className={`bg-white dark:bg-[#0B241A] border-t border-[#E2DDD0] dark:border-[#1B4534] ${
              isMobilePreview ? 'px-4 py-10' : 'py-14'
            }`}
          >
            <div
              className={`${
                isMobilePreview
                  ? 'space-y-8'
                  : 'max-w-[1440px] mx-auto px-4 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start'
              }`}
            >
              {/* FAQ Accordion */}
              <div className={isMobilePreview ? 'space-y-4' : 'lg:col-span-7 space-y-4'}>
                <h2 className="font-display text-2xl font-bold text-[#0C291E] dark:text-white">
                  Questions Nairobi asks us
                </h2>

                <div className="divide-y divide-[#E2DDD0] dark:divide-[#1B4534] border-y border-[#E2DDD0] dark:border-[#1B4534]">
                  {FAQS.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={faq.q}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                          className="w-full py-4 flex items-center justify-between gap-4 text-left"
                        >
                          <span
                            className={`text-sm font-bold ${
                              isOpen
                                ? 'text-[#0D7A52] dark:text-[#2EE59D]'
                                : 'text-[#0C291E] dark:text-white'
                            }`}
                          >
                            {faq.q}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#446155] dark:text-[#2EE59D] shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <p className="pb-4 text-sm text-[#446155] dark:text-[#B9DFCB] leading-relaxed">
                            {faq.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Contact Card */}
              <div
                className={`${
                  isMobilePreview ? '' : 'lg:col-span-5'
                } rounded-2xl bg-[#FAF8F2] dark:bg-[#113325] border border-[#E2DDD0] dark:border-[#1E4D3A] p-6 space-y-4`}
              >
                <h2 className="font-display text-xl font-bold text-[#0C291E] dark:text-white">
                  Holla at our Nairobi crew
                </h2>
                <p className="text-xs text-[#446155] dark:text-[#B9DFCB]">
                  Questions about a payout, a busted microwave, or hub drop-off? Reach us Mon–Sat, 8 am–5 pm EAT.
                </p>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-2.5 text-[#0C291E] dark:text-white">
                    <Mail className="w-4 h-4 text-[#0D7A52] dark:text-[#2EE59D] shrink-0" aria-hidden="true" />
                    <span className="font-semibold">hello@ecomint.co.ke</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[#0C291E] dark:text-white">
                    <Phone className="w-4 h-4 text-[#0D7A52] dark:text-[#F5B700] shrink-0" aria-hidden="true" />
                    <span className="font-mono font-semibold">+254 700 120 400 (WhatsApp &amp; Call)</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[#0C291E] dark:text-white">
                    <MapPin className="w-4 h-4 text-[#0D7A52] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
                    <span>EcoMint Hub, Ruaka · Off Limuru Road, Kiambu</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Quiet Footer */}
          <footer className="bg-[#FAF8F2] dark:bg-[#081C14] border-t border-[#E2DDD0] dark:border-[#1B4534]">
            <div
              className={`${
                isMobilePreview
                  ? 'px-4 py-6 flex flex-col gap-3'
                  : 'max-w-[1440px] mx-auto px-4 lg:px-10 py-6 flex flex-wrap items-center justify-between gap-4'
              } text-xs text-[#446155] dark:text-[#A7D4BE]`}
            >
              <div className="flex items-center gap-2">
                <EcoMintLogoMark className="w-5 h-5" />
                <span className="font-bold text-[#0C291E] dark:text-white">ecomint.co.ke</span>
                <span aria-hidden="true">·</span>
                <span>Old tech. Fresh cash. Green Kenya.</span>
              </div>

              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => setInfoModal('privacy')}
                  className="font-semibold hover:text-[#0C291E] dark:hover:text-[#2EE59D]"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => setInfoModal('terms')}
                  className="font-semibold hover:text-[#0C291E] dark:hover:text-[#2EE59D]"
                >
                  Terms
                </button>
                <span>© 2026 EcoMint Kenya</span>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* App Download Prompt / Legal Info Modal */}
      {infoModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#081C14]/70 flex items-center justify-center p-4"
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-6 space-y-4 shadow-2xl ${
              isDark
                ? 'bg-[#0F2D21] border-[#1E4D3A] text-white'
                : 'bg-white border-[#E2DDD0] text-[#0C291E]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                {(infoModal === 'book-app' || infoModal === 'play') && (
                  <p className="text-xs font-bold text-[#0D7A52] dark:text-[#2EE59D] mb-0.5">
                    {infoModal === 'book-app'
                      ? 'Book in the EcoMint Android app'
                      : 'Free Android app (< 12 MB)'}
                  </p>
                )}
                <h3 className="font-display text-lg font-bold">
                  {infoModal === 'book-app'
                    ? 'Download the EcoMint app to book'
                    : infoModal === 'play'
                      ? 'EcoMint Android App (Google Play)'
                      : infoModal === 'privacy'
                        ? 'EcoMint Privacy Policy'
                        : 'EcoMint Terms of Service'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close modal"
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  isDark ? 'bg-[#133A2A] text-[#A7EBC8]' : 'bg-[#FAF8F2] text-[#446155]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {infoModal === 'book-app' || infoModal === 'play' ? (
              <div className="space-y-3.5 text-xs leading-relaxed">
                <p className={isDark ? 'text-[#B9DFCB]' : 'text-[#446155]'}>
                  {infoModal === 'book-app'
                    ? 'Schedule your free Nairobi doorstep collection, get your 4-digit pickup code, and track QR-tagged items to M-Pesa payout right inside the EcoMint Android app.'
                    : 'Built for mid-range Android phones in Kenya (< 12 MB download, works smoothly on mobile data). Check estimates, book riders, and track QR tags to M-Pesa.'}
                </p>

                {(downloadContextZone || estMaxKes > 0) && (
                  <div
                    className={`rounded-xl border p-3.5 space-y-1.5 ${
                      isDark
                        ? 'bg-[#081C14] border-[#235440] text-[#D5F9EA]'
                        : 'bg-[#FAF8F2] border-[#E2DDD0] text-[#0C291E]'
                    }`}
                  >
                    {downloadContextZone && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="opacity-80">Selected collection route</span>
                        <span className="font-bold text-[#0D7A52] dark:text-[#2EE59D]">
                          {downloadContextZone}
                        </span>
                      </div>
                    )}
                    {estMaxKes > 0 && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="opacity-80">Your usual estimate range</span>
                        <span className="font-mono font-bold text-[#0D7A52] dark:text-[#F5B700] tabular-nums">
                          KES {estMinKes.toLocaleString()} – {estMaxKes.toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setPlayStoreRequested(true)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0C291E] dark:bg-[#2EE59D] text-white dark:text-[#081C14] flex items-center justify-center gap-3 font-bold hover:opacity-95 transition-opacity"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                      <path d="M4.5 3.2L14.2 12L4.5 20.8V3.2Z" fill={isDark ? '#081C14' : '#2EE59D'} />
                      <path d="M14.2 12L17.6 8.8L6.2 2.4L14.2 12Z" fill="#F5B700" />
                      <path d="M14.2 12L6.2 21.6L17.6 15.2L14.2 12Z" fill="#FF7A59" />
                      <path d="M17.6 8.8L20.5 10.5C21.5 11.1 21.5 12.9 20.5 13.5L17.6 15.2L14.2 12L17.6 8.8Z" fill="#38BDF8" />
                    </svg>
                    <span>Download on Google Play (11.4 MB)</span>
                  </button>

                  {playStoreRequested && (
                    <div
                      className={`rounded-xl border p-3 text-xs flex items-start gap-2 ${
                        isDark
                          ? 'bg-[#133A2A] border-[#2EE59D]/40 text-[#D5F9EA]'
                          : 'bg-[#EAF9F1] border-[#B8EBD0] text-[#0D6E48]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Search <strong>EcoMint Kenya</strong> on Google Play on your Android phone, or test the interactive booking flow below right now.
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setInfoModal(null);
                      onOpenMinterApp();
                    }}
                    className={`w-full min-h-[44px] px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      isDark
                        ? 'border-[#265B45] bg-[#133A2A] text-white hover:bg-[#194A36]'
                        : 'border-[#D4CEC2] bg-[#FAF8F2] text-[#0C291E] hover:bg-[#F0ECE1]'
                    }`}
                  >
                    <span>Preview Android App booking flow</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : infoModal === 'privacy' ? (
              <p className="text-xs leading-relaxed opacity-90">
                EcoMint collects only your name, +254 M-Pesa number, and pickup landmark to schedule collections and pay out in compliance with the Kenya Data Protection Act. Every phone and laptop undergoes verified data wiping at EcoMint Hub Ruaka.
              </p>
            ) : (
              <p className="text-xs leading-relaxed opacity-90">
                Doorstep estimates lock once weighed on calibrated scales in your presence. Payouts release to your verified +254 M-Pesa number after hub inspection confirms item weight and condition match your pickup receipt.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
