import React, {useMemo, useState} from 'react';
import {
  Bike,
  CheckCircle2,
  Coins,
  Package,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import {INITIAL_PICKUPS} from './data/mockPickups';
import {
  BookingStepId,
  CollectionDayStepId,
  ItemStatus,
  MinterJourneyState,
  MoneyStatus,
  PickupItem,
  PickupRecord,
  PostCollectionStepId,
  PriceCheckStepId,
  RiderApplicationStepId,
  ScreenStateMode,
  UserRole,
} from './types/ecomint';
import {formatKes} from './utils/formatters';
import {AndroidPhoneFrame} from './components/AndroidPhoneFrame';
import {EcoMintLogoMark} from './components/EcoMintIllustrations';
import {MinterScreens} from './components/screens/MinterScreens';
import {RiderApplicationFlow} from './components/screens/RiderApplicationFlow';
import {RiderScreenId, RiderScreens} from './components/screens/RiderScreens';
import {HubScreenId, HubScreens} from './components/screens/HubScreens';
import {AdminScreenId, AdminScreens} from './components/screens/AdminScreens';
import {
  DesignDirectionId,
  DesignSystemPreview,
} from './components/DesignSystemPreview';
import {
  AuthFlowScreens,
  AuthScreenId,
} from './components/screens/AuthFlowScreens';
import {
  TwoFactorScreenId,
  TwoFactorScreens,
} from './components/screens/TwoFactorScreens';
import {LandingPage} from './components/LandingPage';
import {WebConsoleEntryScreens} from './components/WebConsoleEntryScreens';
import {HubWebConsole} from './components/HubWebConsole';
import {AdminWebConsole} from './components/AdminWebConsole';

type AppViewMode = 'landing' | 'auth' | 'design-system' | 'prototype';
type AuthFlowGroup = 'web-console' | '2fa' | 'onboarding';

const AUTH_STEPS_META: {
  id: AuthScreenId;
  num: string;
  title: string;
  detail: string;
}[] = [
  {id: 'splash', num: '01', title: 'Splash / Welcome', detail: 'Tagline, Get started, Account & Rider link'},
  {id: 'signup', num: '02', title: 'Sign up', detail: 'Name, email, password strength, confirm & terms'},
  {id: 'verify-email', num: '03', title: 'Verify email', detail: '6-digit code boxes & resend countdown'},
  {id: 'add-phone', num: '04', title: 'Add phone', detail: '+254 M-Pesa & shared family number note'},
  {id: 'verify-phone', num: '05', title: 'Verify phone', detail: '6-digit SMS code, resend & wrong number link'},
  {id: 'signin', num: '06', title: 'Sign in', detail: 'Email, password & Forgot password link'},
  {id: 'forgot-password', num: '07', title: 'Forgot password', detail: 'Non-revealing Check your email screen'},
  {id: 'rate-limit', num: '08', title: 'Calm error state', detail: 'Too many attempts. Try again in 15 minutes.'},
];

const TWO_FA_STEPS_META: {
  id: TwoFactorScreenId;
  num: string;
  title: string;
  detail: string;
}[] = [
  {id: 'setup-qr', num: '01', title: 'First time · Setup QR', detail: 'Protect your account explainer, QR & setup key'},
  {id: 'confirm-code', num: '02', title: 'Confirm authenticator', detail: 'Enter 6-digit code from authenticator app'},
  {id: 'recovery-codes', num: '03', title: 'Recovery codes', detail: '10 codes once, Copy, Download & safe checkbox'},
  {id: 'signin-2fa', num: '04', title: 'Later sign-ins', detail: 'Authenticator code & recovery code fallback link'},
  {id: 'error-lockout', num: '05', title: 'Error & 30s wait', detail: 'Wrong code & 30-second countdown protection'},
];

const ROLE_META: Record<
  UserRole,
  {
    navLabel: string;
    person: string;
    context: string;
    summary: string;
  }
> = {
  minter: {
    navLabel: 'Seller',
    person: 'Wanjiru Kamau · +254 712 345 678',
    context: 'Ruaka · Mid-range Android',
    summary:
      'Books gadget pickups, tracks where items are separately from M-Pesa money status, and views locked doorstep payouts.',
  },
  rider: {
    navLabel: 'Mint Rider',
    person: 'Kevin Otieno · Ruaka Zone',
    context: 'Outdoors · Sunlight · One-handed · Gloved · Offline-ready',
    summary:
      'Extra-large gloved controls for sunlight legibility: Ruaka 14-stop trip view with numbered pins, offline sync queue, Google Maps handoff, and doorstep QR weighing.',
  },
  hub: {
    navLabel: 'Hub Agent',
    person: 'Achieng Omondi · EcoMint Hub, Ruaka',
    context: 'Mobile Floor Phone + QR Scanner',
    summary:
      'Receives incoming Ruaka & Kasarani rider loads, scans & re-weighs items against doorstep tags, completes checks for Admin approval, and grades devices with required data wipe.',
  },
  admin: {
    navLabel: 'Admin',
    person: 'Fatuma Hassan · Finance & Ops',
    context: 'Laptop & Mobile quick approvals',
    summary:
      'Reviews hub-cleared pickups, sends M-Pesa payouts, retries failed transfers, and tracks Nairobi collection volume.',
  },
};

const STATE_OPTIONS: {id: ScreenStateMode; label: string}[] = [
  {id: 'live', label: 'Live data'},
  {id: 'loading', label: 'Loading'},
  {id: 'empty', label: 'Empty'},
  {id: 'error', label: 'Network error'},
  {id: 'offline', label: 'Offline'},
];

export default function App() {
  const [viewMode, setViewMode] = useState<AppViewMode>('landing');
  const [authFlowGroup, setAuthFlowGroup] = useState<AuthFlowGroup>('web-console');
  const [authScreen, setAuthScreen] = useState<AuthScreenId>('signup');
  const [twoFactorScreen, setTwoFactorScreen] =
    useState<TwoFactorScreenId>('setup-qr');
  const [twoFactorPersona, setTwoFactorPersona] = useState<'Admin' | 'Hub Lead'>('Admin');
  const [selectedDirection, setSelectedDirection] =
    useState<DesignDirectionId>('mint-ledger');
  const [role, setRole] = useState<UserRole>('hub');
  const [minterJourneyState, setMinterJourneyState] =
    useState<MinterJourneyState>('booked');
  const [priceCheckOpen, setPriceCheckOpen] = useState<boolean>(false);
  const [priceCheckStep, setPriceCheckStep] = useState<PriceCheckStepId>('basket');
  const [bookingStep, setBookingStep] = useState<BookingStepId | null>(null);
  const [collectionDayOpen, setCollectionDayOpen] = useState<boolean>(true);
  const [collectionDayStep, setCollectionDayStep] =
    useState<CollectionDayStepId>('before-day');
  const [postCollectionOpen, setPostCollectionOpen] = useState<boolean>(false);
  const [postCollectionStep, setPostCollectionStep] =
    useState<PostCollectionStepId>('handover-receipt');
  const [postCollectionPickupId, setPostCollectionPickupId] = useState<string | null>(null);
  const [riderAppOpen, setRiderAppOpen] = useState<boolean>(false);
  const [riderAppStep, setRiderAppStep] = useState<RiderApplicationStepId>('intro');
  const [riderScreen, setRiderScreen] = useState<RiderScreenId>('home');
  const [hubScreen, setHubScreen] = useState<HubScreenId>('home');
  const [hubFormFactor, setHubFormFactor] = useState<'desktop' | 'mobile'>('desktop');
  const [adminFormFactor, setAdminFormFactor] = useState<'desktop' | 'mobile'>('desktop');
  const [adminScreen, setAdminScreen] = useState<AdminScreenId>('dashboard');
  const [stateMode, setStateMode] = useState<ScreenStateMode>('live');
  const [pickups, setPickups] = useState<PickupRecord[]>(INITIAL_PICKUPS);

  const handleResetDemo = () => {
    setPickups(INITIAL_PICKUPS);
    setStateMode('live');
    setMinterJourneyState('new');
    setPriceCheckOpen(false);
    setPriceCheckStep('category');
    setBookingStep(null);
    setCollectionDayOpen(false);
    setCollectionDayStep('before-day');
    setPostCollectionOpen(false);
    setPostCollectionStep('handover-receipt');
    setPostCollectionPickupId(null);
    setRiderAppOpen(false);
    setRiderAppStep('intro');
    setRiderScreen('home');
    setHubScreen('home');
    setAdminScreen('dashboard');
    setAuthScreen('splash');
    setTwoFactorScreen('setup-qr');
  };

  const handleBookPickup = (newPickup: PickupRecord) => {
    setPickups((prev) => [newPickup, ...prev]);
  };

  const handleCancelPickup = (id: string) => {
    setPickups((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              itemStatus: 'Cancelled',
              moneyStatus: 'Rejected',
              statusNote: 'Cancelled by you before rider dispatch.',
            }
          : p
      )
    );
  };

  const handleReschedulePickup = (id: string, nextDate: string) => {
    setPickups((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              pickupDate: nextDate,
              itemStatus: 'Scheduled',
              statusNote: `Rescheduled to ${nextDate} (9 am–5 pm).`,
            }
          : p
      )
    );
  };

  const handleCompleteHandover = (id: string, finalKes: number) => {
    setPickups((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              itemStatus: 'Collected',
              moneyStatus: 'Awaiting hub check',
              finalDoorstepKes: finalKes,
              totalDoorstepGrams: 16300,
              qrBatchCode: 'ECM-7Q4K2',
              hubName: 'EcoMint Hub, Ruaka',
              statusNote: 'Verified and tagged at your door. Heading to EcoMint Hub, Ruaka.',
            }
          : p
      )
    );
  };

  const handleUpdatePayoutPhone = (id: string, nextPhone: string) => {
    setPickups((prev) =>
      prev.map((p) => (p.id === id ? {...p, minterPhone: nextPhone} : p))
    );
  };

  const handleUpdateRiderStep = (
    pickupId: string,
    nextItemStatus: ItemStatus,
    options?: {
      items?: PickupItem[];
      finalDoorstepKes?: number;
      totalDoorstepGrams?: number;
      qrBatchCode?: string;
      statusNote?: string;
      offlineQueued?: boolean;
    }
  ) => {
    setPickups((prev) =>
      prev.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              itemStatus: nextItemStatus,
              items: options?.items ?? p.items,
              finalDoorstepKes: options?.finalDoorstepKes ?? p.finalDoorstepKes,
              totalDoorstepGrams: options?.totalDoorstepGrams ?? p.totalDoorstepGrams,
              qrBatchCode: options?.qrBatchCode ?? p.qrBatchCode,
              statusNote: options?.statusNote ?? p.statusNote,
              offlinePendingSync: options?.offlineQueued ?? p.offlinePendingSync,
            }
          : p
      )
    );
  };

  const handleSyncOffline = () => {
    setStateMode('live');
    setPickups((prev) => prev.map((p) => ({...p, offlinePendingSync: false})));
  };

  const handleHubUpdate = (
    pickupId: string,
    updates: {
      itemStatus: ItemStatus;
      moneyStatus: MoneyStatus;
      totalHubGrams?: number;
      statusNote?: string;
      hubCheckedBy?: string;
    }
  ) => {
    setPickups((prev) =>
      prev.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              itemStatus: updates.itemStatus,
              moneyStatus: updates.moneyStatus,
              totalHubGrams: updates.totalHubGrams ?? p.totalHubGrams,
              statusNote: updates.statusNote,
              hubCheckedBy: updates.hubCheckedBy ?? p.hubCheckedBy,
            }
          : p
      )
    );
  };

  const handleAdminPayoutAction = (
    pickupId: string,
    updates: {
      itemStatus: ItemStatus;
      moneyStatus: MoneyStatus;
      mpesaRef?: string;
      statusNote?: string;
      approvedBy?: string;
    }
  ) => {
    setPickups((prev) =>
      prev.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              itemStatus: updates.itemStatus,
              moneyStatus: updates.moneyStatus,
              mpesaRef: updates.mpesaRef ?? p.mpesaRef,
              statusNote: updates.statusNote,
              approvedBy: updates.approvedBy ?? p.approvedBy,
            }
          : p
      )
    );
  };

  const liveStats = useMemo(() => {
    const inTransit = pickups.filter(
      (p) =>
        p.itemStatus === 'Rider on the way' ||
        p.itemStatus === 'In transit' ||
        p.itemStatus === 'Received at hub'
    ).length;
    const readyKes = pickups
      .filter((p) => p.moneyStatus === 'Ready for approval')
      .reduce((s, p) => s + (p.finalDoorstepKes || 0), 0);
    const paidKes = pickups
      .filter((p) => p.moneyStatus === 'Paid')
      .reduce((s, p) => s + (p.finalDoorstepKes || 0), 0);
    return {inTransit, readyKes, paidKes};
  }, [pickups]);

  const currentRoleMeta = ROLE_META[role];

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#0C291E] flex flex-col">
      {/* Top Bar (Strict 3-Zone Contract) */}
      <header className="bg-white border-b border-[#E5E0D5] px-4 lg:px-8 h-16 flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <EcoMintLogoMark className="w-7 h-7 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-[#0C291E] whitespace-nowrap shrink-0">
            EcoMint
          </span>
        </div>

        {/* Zone 2: 5 concise single-line links */}
        <nav
          aria-label="Workspace navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#446155]"
        >
          <button
            type="button"
            onClick={() => setViewMode('landing')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'landing'
                ? 'border-[#0C291E] text-[#0C291E] font-bold'
                : 'border-transparent hover:text-[#0C291E]'
            }`}
          >
            ecomint.co.ke
          </button>
          <button
            type="button"
            onClick={() => setViewMode('auth')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'auth'
                ? 'border-[#0C291E] text-[#0C291E] font-bold'
                : 'border-transparent hover:text-[#0C291E]'
            }`}
          >
            Auth Flow
          </button>
          <button
            type="button"
            onClick={() => setViewMode('design-system')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'design-system'
                ? 'border-[#0C291E] text-[#0C291E] font-bold'
                : 'border-transparent hover:text-[#0C291E]'
            }`}
          >
            Design System
          </button>
          {(['minter', 'rider'] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRole(r);
                setViewMode('prototype');
              }}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'prototype' && role === r
                  ? 'border-[#0C291E] text-[#0C291E] font-bold'
                  : 'border-transparent hover:text-[#0C291E]'
              }`}
            >
              {ROLE_META[r].navLabel}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              if (role !== 'hub' && role !== 'admin') {
                setRole('hub');
              }
              setViewMode('prototype');
            }}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'prototype' && (role === 'hub' || role === 'admin')
                ? 'border-[#0C291E] text-[#0C291E] font-bold'
                : 'border-transparent hover:text-[#0C291E]'
            }`}
          >
            Hub &amp; Admin
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleResetDemo}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0C291E] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#163D2E] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset demo</span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Bar (visible below md breakpoint) */}
      <div className="md:hidden bg-white border-b border-[#E5E0D5] px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => setViewMode('landing')}
          className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
            viewMode === 'landing'
              ? 'bg-[#2EE59D] text-[#0C291E]'
              : 'bg-[#F4F1EA] text-[#446155]'
          }`}
        >
          ecomint.co.ke
        </button>
        <button
          type="button"
          onClick={() => setViewMode('auth')}
          className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
            viewMode === 'auth'
              ? 'bg-[#2EE59D] text-[#0C291E]'
              : 'bg-[#F4F1EA] text-[#446155]'
          }`}
        >
          Auth Flow
        </button>
        <button
          type="button"
          onClick={() => setViewMode('design-system')}
          className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
            viewMode === 'design-system'
              ? 'bg-[#2EE59D] text-[#0C291E]'
              : 'bg-[#F4F1EA] text-[#446155]'
          }`}
        >
          Design System
        </button>
        {(['minter', 'rider', 'hub', 'admin'] as UserRole[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              setRole(r);
              setViewMode('prototype');
            }}
            className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
              viewMode === 'prototype' && role === r
                ? 'bg-[#2EE59D] text-[#0C291E]'
                : 'bg-[#F4F1EA] text-[#446155]'
            }`}
          >
            {ROLE_META[r].navLabel}
          </button>
        ))}
      </div>

      {/* Main Content */}
      {viewMode === 'landing' ? (
        <main className="flex-1">
          <LandingPage
            onOpenMinterApp={() => {
              setRole('minter');
              setPriceCheckOpen(true);
              setPriceCheckStep('category');
              setCollectionDayOpen(false);
              setPostCollectionOpen(false);
              setViewMode('prototype');
            }}
            onOpenRiderApplication={() => {
              setRole('rider');
              setRiderAppOpen(true);
              setRiderAppStep('intro');
              setViewMode('prototype');
            }}
          />
        </main>
      ) : viewMode === 'auth' ? (
        authFlowGroup === 'web-console' ? (
          <main className="flex-1">
            <div className="max-w-[1440px] mx-auto px-4 lg:px-8 pt-6">
              <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-white border border-[#E5E0D5]">
                {(
                  [
                    {id: 'web-console', label: 'Web Console Entry (Desktop)'},
                    {id: '2fa', label: 'Admin & Hub Lead 2FA Mobile (5)'},
                    {id: 'onboarding', label: 'Minter Sign-Up & Auth (8)'},
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setAuthFlowGroup(g.id)}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                      authFlowGroup === g.id
                        ? 'bg-[#0C291E] text-white'
                        : 'text-[#446155] hover:text-[#0C291E]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
            <WebConsoleEntryScreens
              onEnterConsole={(enteredPersona) => {
                if (enteredPersona === 'Admin') {
                  setRole('admin');
                  setAdminFormFactor('desktop');
                } else {
                  setRole('hub');
                  setHubFormFactor('desktop');
                }
                setViewMode('prototype');
              }}
            />
          </main>
        ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 lg:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex flex-col items-center">
              <AndroidPhoneFrame isOffline={false}>
                {authFlowGroup === '2fa' ? (
                  <TwoFactorScreens
                    screen={twoFactorScreen}
                    roleLabel={twoFactorPersona}
                    accountName={
                      twoFactorPersona === 'Admin'
                        ? 'fatuma@ecomint.co.ke'
                        : 'achieng@ecomint.co.ke'
                    }
                    direction={selectedDirection}
                    onNavigate={setTwoFactorScreen}
                    onBackToPassword={() => {
                      setAuthFlowGroup('onboarding');
                      setAuthScreen('signin');
                    }}
                    onComplete2FA={() => {
                      setRole(twoFactorPersona === 'Admin' ? 'admin' : 'hub');
                      setViewMode('prototype');
                    }}
                  />
                ) : (
                  <AuthFlowScreens
                    screen={authScreen}
                    direction={selectedDirection}
                    onNavigate={setAuthScreen}
                    onCompleteAuth={() => {
                      setRole('minter');
                      setViewMode('prototype');
                    }}
                    onBecomeRider={() => {
                      setRole('rider');
                      setRiderAppStep('intro');
                      setRiderAppOpen(true);
                      setViewMode('prototype');
                    }}
                  />
                )}
              </AndroidPhoneFrame>
            </div>

            <aside className="lg:col-span-7 space-y-6">
              <section className="rounded-3xl bg-white border border-[#E5E0D5] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#446155]">
                    <Smartphone className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                    <span>Material UI (MUI) · 390 × 844 Android Flow</span>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EFE6]">
                    {(
                      [
                        {id: 'mint-ledger', label: 'Dir A · Mint'},
                        {id: 'nairobi-botanical', label: 'Dir B · Botanical'},
                      ] as const
                    ).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDirection(d.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          selectedDirection === d.id
                            ? 'bg-white text-[#0C291E] shadow-xs'
                            : 'text-[#446155]'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Flow Group Switcher */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F2EFE6] mb-5">
                  <button
                    type="button"
                    onClick={() => setAuthFlowGroup('web-console')}
                    className="min-h-[44px] px-2.5 rounded-xl text-xs font-bold transition-colors text-[#446155] hover:text-[#0C291E]"
                  >
                    Web Console (5)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthFlowGroup('2fa')}
                    className={`min-h-[44px] px-2.5 rounded-xl text-xs font-bold transition-colors ${
                      authFlowGroup === '2fa'
                        ? 'bg-[#0C291E] text-white'
                        : 'text-[#446155] hover:text-[#0C291E]'
                    }`}
                  >
                    Mobile 2FA (5)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthFlowGroup('onboarding')}
                    className={`min-h-[44px] px-2.5 rounded-xl text-xs font-bold transition-colors ${
                      authFlowGroup === 'onboarding'
                        ? 'bg-[#0C291E] text-white'
                        : 'text-[#446155] hover:text-[#0C291E]'
                    }`}
                  >
                    Minter Auth (8)
                  </button>
                </div>

                {authFlowGroup === '2fa' ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#0C291E]">
                          Admin &amp; Hub Lead Two-Factor (5 Screens)
                        </h1>
                        <p className="text-sm text-[#446155] mt-1 leading-relaxed">
                          Appears after an Admin or Hub Lead enters their password. Calm, banking-grade protection for M-Pesa payouts and hub releases.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(['Admin', 'Hub Lead'] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setTwoFactorPersona(p)}
                            className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border ${
                              twoFactorPersona === p
                                ? 'bg-[#2EE59D] text-[#0C291E] border-[#0C291E]'
                                : 'bg-[#FAF8F2] text-[#446155] border-[#E5E0D5]'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5">
                      {TWO_FA_STEPS_META.map((step) => {
                        const active = twoFactorScreen === step.id;
                        return (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => setTwoFactorScreen(step.id)}
                            className={`min-h-[56px] p-3.5 rounded-2xl text-left border transition-colors ${
                              active
                                ? 'bg-[#0C291E] text-white border-[#0C291E]'
                                : 'bg-[#FAF8F2] text-[#0C291E] border-[#E5E0D5] hover:border-[#0C291E]/40'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold">{step.title}</span>
                              <span
                                className={`font-mono text-[11px] font-semibold ${
                                  active ? 'text-[#2EE59D]' : 'text-[#5A7569]'
                                }`}
                              >
                                {step.num}
                              </span>
                            </div>
                            <p
                              className={`text-[11px] mt-1 leading-snug ${
                                active ? 'text-[#D5F9EA]' : 'text-[#446155]'
                              }`}
                            >
                              {step.detail}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#0C291E]">
                      Onboarding &amp; Auth Flow (8 Screens)
                    </h1>
                    <p className="text-sm text-[#446155] mt-1.5 leading-relaxed">
                      Built with Material UI components on EcoMint’s theme, including Confirm Password on Sign up. Jump directly to any of the 8 screens below.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5">
                      {AUTH_STEPS_META.map((step) => {
                        const active = authScreen === step.id;
                        return (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => setAuthScreen(step.id)}
                            className={`min-h-[56px] p-3.5 rounded-2xl text-left border transition-colors ${
                              active
                                ? 'bg-[#0C291E] text-white border-[#0C291E]'
                                : 'bg-[#FAF8F2] text-[#0C291E] border-[#E5E0D5] hover:border-[#0C291E]/40'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold">{step.title}</span>
                              <span
                                className={`font-mono text-[11px] font-semibold ${
                                  active ? 'text-[#2EE59D]' : 'text-[#5A7569]'
                                }`}
                              >
                                {step.num}
                              </span>
                            </div>
                            <p
                              className={`text-[11px] mt-1 leading-snug ${
                                active ? 'text-[#D5F9EA]' : 'text-[#446155]'
                              }`}
                            >
                              {step.detail}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </section>
            </aside>
          </div>
        </main>
        )
      ) : viewMode === 'design-system' ? (
        <main className="flex-1">
          <DesignSystemPreview
            selectedDirection={selectedDirection}
            onSelectDirection={setSelectedDirection}
            onOpenPrototype={() => setViewMode('prototype')}
          />
        </main>
      ) : (role === 'hub' && hubFormFactor === 'desktop') ||
        (role === 'admin' && adminFormFactor === 'desktop') ? (
        <main className="flex-1">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-6 pt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-white border border-[#E5E0D5]">
              <button
                type="button"
                onClick={() => {
                  setRole('hub');
                  setHubFormFactor('desktop');
                }}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs whitespace-nowrap transition-colors ${
                  role === 'hub' && hubFormFactor === 'desktop'
                    ? 'bg-[#0C291E] text-white font-bold'
                    : 'font-semibold text-[#446155] hover:text-[#0C291E]'
                }`}
              >
                Hub Desk Console (Desktop)
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('admin');
                  setAdminFormFactor('desktop');
                }}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs whitespace-nowrap transition-colors ${
                  role === 'admin' && adminFormFactor === 'desktop'
                    ? 'bg-[#0C291E] text-white font-bold'
                    : 'font-semibold text-[#446155] hover:text-[#0C291E]'
                }`}
              >
                Admin Web Console (Desktop)
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('hub');
                  setHubFormFactor('mobile');
                }}
                className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold text-[#446155] hover:text-[#0C291E] whitespace-nowrap"
              >
                Hub Mobile (390 px)
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('admin');
                  setAdminFormFactor('mobile');
                }}
                className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold text-[#446155] hover:text-[#0C291E] whitespace-nowrap"
              >
                Admin Mobile (390 px)
              </button>
            </div>
            <span className="text-xs font-medium text-[#446155]">
              {role === 'admin'
                ? 'Finance & Ops Console · Nairobi · M-Pesa B2C Disbursements'
                : 'EcoMint Hub, Ruaka · Keyboard-first intake desk'}
            </span>
          </div>
          {role === 'admin' ? <AdminWebConsole /> : <HubWebConsole />}
        </main>
      ) : (
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Stage: 390 x 844 Android Phone Frame */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <AndroidPhoneFrame
              isOffline={stateMode === 'offline'}
              darkStatus={(role === 'rider' && !riderAppOpen) || role === 'hub' || role === 'admin'}
            >
              {role === 'minter' && (
                <MinterScreens
                  pickups={pickups}
                  stateMode={stateMode}
                  journeyState={minterJourneyState}
                  direction={selectedDirection}
                  priceCheckOpen={priceCheckOpen}
                  priceCheckStep={priceCheckStep}
                  bookingStep={bookingStep}
                  collectionDayOpen={collectionDayOpen}
                  collectionDayStep={collectionDayStep}
                  postCollectionOpen={postCollectionOpen}
                  postCollectionStep={postCollectionStep}
                  postCollectionPickupId={postCollectionPickupId}
                  onChangePriceCheckOpen={(open, step) => {
                    setCollectionDayOpen(false);
                    setPostCollectionOpen(false);
                    setPriceCheckOpen(open);
                    if (step) {
                      setPriceCheckStep(step);
                      setBookingStep(null);
                    }
                  }}
                  onChangePriceCheckStep={setPriceCheckStep}
                  onChangeBookingStep={setBookingStep}
                  onChangeCollectionDay={(open, step) => {
                    setPriceCheckOpen(false);
                    setBookingStep(null);
                    setPostCollectionOpen(false);
                    setCollectionDayOpen(open);
                    if (step) {
                      setCollectionDayStep(step);
                    }
                  }}
                  onChangePostCollection={(open, step, pickupId) => {
                    setPriceCheckOpen(false);
                    setBookingStep(null);
                    setCollectionDayOpen(false);
                    setPostCollectionOpen(open);
                    if (step) {
                      setPostCollectionStep(step);
                    }
                    if (pickupId !== undefined) {
                      setPostCollectionPickupId(pickupId);
                    }
                  }}
                  onChangeJourneyState={setMinterJourneyState}
                  onRetry={() => setStateMode('live')}
                  onBookPickup={handleBookPickup}
                  onCancelPickup={handleCancelPickup}
                  onReschedulePickup={handleReschedulePickup}
                  onCompleteHandover={handleCompleteHandover}
                  onUpdatePayoutPhone={handleUpdatePayoutPhone}
                  onSignOut={() => {
                    setAuthFlowGroup('onboarding');
                    setAuthScreen('splash');
                    setViewMode('auth');
                  }}
                />
              )}
              {role === 'rider' &&
                (riderAppOpen ? (
                  <RiderApplicationFlow
                    direction={selectedDirection}
                    stateMode={stateMode}
                    activeStepOverride={riderAppStep}
                    onStepChange={setRiderAppStep}
                    onExitToAuth={() => {
                      setAuthFlowGroup('onboarding');
                      setAuthScreen('splash');
                      setViewMode('auth');
                    }}
                    onCompleteOnboarding={() => setRiderAppOpen(false)}
                  />
                ) : (
                  <RiderScreens
                    pickups={pickups}
                    stateMode={stateMode}
                    activeScreenOverride={riderScreen}
                    onScreenChange={setRiderScreen}
                    onRetry={() => setStateMode('live')}
                    onUpdateRiderStep={handleUpdateRiderStep}
                    onSyncOffline={handleSyncOffline}
                  />
                ))}
              {role === 'hub' && (
                <HubScreens
                  pickups={pickups}
                  stateMode={stateMode}
                  activeScreenOverride={hubScreen}
                  onScreenChange={setHubScreen}
                  onRetry={() => setStateMode('live')}
                  onHubUpdate={handleHubUpdate}
                />
              )}
              {role === 'admin' && (
                <AdminScreens
                  pickups={pickups}
                  stateMode={stateMode}
                  activeScreenOverride={adminScreen}
                  onScreenChange={setAdminScreen}
                  onRetry={() => setStateMode('live')}
                  onAdminPayoutAction={handleAdminPayoutAction}
                />
              )}
            </AndroidPhoneFrame>
          </div>

          {/* Right Context & Screen State Workbench */}
          <aside className="lg:col-span-7 space-y-6">
            {/* Active Persona Summary */}
            <section className="rounded-3xl bg-white border border-[#E5E0D5] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#446155]">
                  <Smartphone className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                  <span>390 × 844 Android Viewport</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentRoleMeta.context}</span>
                </div>
              </div>

              <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#0C291E]">
                {currentRoleMeta.navLabel} Home Screen
              </h1>
              <p className="text-sm font-semibold text-[#0D6E48] mt-1">
                Signed in as {currentRoleMeta.person}
              </p>
              <p className="text-sm text-[#446155] mt-2 leading-relaxed max-w-2xl">
                {currentRoleMeta.summary}
              </p>

              {/* Role Switcher Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5">
                {(['minter', 'rider', 'hub', 'admin'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`min-h-[48px] px-3 py-2.5 rounded-2xl text-left border transition-colors ${
                      role === r
                        ? 'bg-[#0C291E] text-white border-[#0C291E]'
                        : 'bg-[#FAF8F2] text-[#0C291E] border-[#E5E0D5] hover:border-[#0C291E]/40'
                    }`}
                  >
                    <p className="text-xs font-bold">{ROLE_META[r].navLabel}</p>
                    <p
                      className={`text-[11px] truncate mt-0.5 ${
                        role === r ? 'text-[#A7EBC8]' : 'text-[#446155]'
                      }`}
                    >
                      {ROLE_META[r].person.split(' · ')[0]}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {/* Minter 3-State Home Switcher */}
            {role === 'minter' && (
              <section className="rounded-3xl bg-white border border-[#E5E0D5] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0C291E]">
                      Minter Home State (Wanjiru · Ruaka)
                    </h2>
                    <p className="text-xs text-[#446155] mt-0.5">
                      Switch between the 3 seller journey states with bottom nav: Home, Pickups, Earnings, Profile.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EFE6]">
                    {(
                      [
                        {id: 'mint-ledger', label: 'Dir A · Mint'},
                        {id: 'nairobi-botanical', label: 'Dir B · Botanical'},
                      ] as const
                    ).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDirection(d.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          selectedDirection === d.id
                            ? 'bg-white text-[#0C291E] shadow-xs'
                            : 'text-[#446155]'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      {
                        id: 'new',
                        title: '1. New user',
                        detail: "Value CTA, 3-step guide, Ruaka Wednesdays, examples",
                      },
                      {
                        id: 'booked',
                        title: '2. Pickup booked',
                        detail: 'Wed 4 Dec, 4 items, KES 3,450, code 4821 + Sell more',
                      },
                      {
                        id: 'returning',
                        title: '3. Returning user',
                        detail: '14 kg impact, KES 6,200 earned, pickups & referral',
                      },
                    ] as const
                  ).map((item) => {
                    const active =
                      !priceCheckOpen &&
                      !collectionDayOpen &&
                      !postCollectionOpen &&
                      minterJourneyState === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setBookingStep(null);
                          setPriceCheckOpen(false);
                          setCollectionDayOpen(false);
                          setPostCollectionOpen(false);
                          setMinterJourneyState(item.id);
                        }}
                        className={`min-h-[56px] p-3.5 rounded-2xl text-left border transition-colors ${
                          active
                            ? 'bg-[#0C291E] text-white border-[#0C291E]'
                            : 'bg-[#FAF8F2] text-[#0C291E] border-[#E5E0D5] hover:border-[#0C291E]/40'
                        }`}
                      >
                        <p className="text-xs font-bold">{item.title}</p>
                        <p
                          className={`text-[11px] mt-1 leading-snug ${
                            active ? 'text-[#D5F9EA]' : 'text-[#446155]'
                          }`}
                        >
                          {item.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Post-Collection Receipt, Tracking & Payout Flow (5 Screens) */}
                <div className="pt-5 mt-5 border-t border-[#ECE8DD]">
                  <div className="mb-3">
                    <h3 className="font-display text-base font-bold text-[#0C291E]">
                      Handover Receipt, Tracking & Payout (5 Screens)
                    </h3>
                    <p className="text-xs text-[#446155] mt-0.5">
                      ECM-7Q4K2 handover receipt (16.3 kg · KES 3,610), dual item/money tracking, celebratory Paid state with rider rating, calm On hold, and Payout failed.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {id: 'handover-receipt', label: '1. Receipt (ECM-7Q4K2)'},
                        {id: 'tracking', label: '2. Dual tracking'},
                        {id: 'paid', label: '3. Paid (KES 3,610)'},
                        {id: 'on-hold', label: '4. On hold warning'},
                        {id: 'payout-failed', label: '5. Payout failed'},
                      ] as const
                    ).map((pStep) => {
                      const active = postCollectionOpen && postCollectionStep === pStep.id;
                      return (
                        <button
                          key={pStep.id}
                          type="button"
                          onClick={() => {
                            setPriceCheckOpen(false);
                            setBookingStep(null);
                            setCollectionDayOpen(false);
                            setPostCollectionPickupId(null);
                            setPostCollectionStep(pStep.id);
                            setPostCollectionOpen(true);
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#0C291E] text-white border-[#0C291E]'
                              : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                          }`}
                        >
                          {pStep.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Collection Day Flow (6 Screens) */}
                <div className="pt-5 mt-5 border-t border-[#ECE8DD]">
                  <div className="mb-3">
                    <h3 className="font-display text-base font-bold text-[#0C291E]">
                      Collection Day Flow (6 Screens)
                    </h3>
                    <p className="text-xs text-[#446155] mt-0.5">
                      Before the day, rider Otieno on the way, doorstep live weighing, price-change sheet, KES 3,610 summary, and missed pickup.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {id: 'before-day', label: '1. Before the day'},
                        {id: 'rider-way', label: '2. Rider on the way'},
                        {id: 'doorstep-live', label: '3. Doorstep live'},
                        {id: 'price-change', label: '4. Price change sheet'},
                        {id: 'final-summary', label: '5. Summary (KES 3,610)'},
                        {id: 'missed-pickup', label: '6. Missed pickup'},
                      ] as const
                    ).map((cStep) => {
                      const active = collectionDayOpen && collectionDayStep === cStep.id;
                      return (
                        <button
                          key={cStep.id}
                          type="button"
                          onClick={() => {
                            setPostCollectionOpen(false);
                            setPriceCheckOpen(false);
                            setBookingStep(null);
                            setCollectionDayStep(cStep.id);
                            setCollectionDayOpen(true);
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#0C291E] text-white border-[#0C291E]'
                              : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                          }`}
                        >
                          {cStep.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Rider Stage Trigger for Pickup Details Page */}
                  {(() => {
                    const activeWanjiruPickup =
                      pickups.find(
                        (p) =>
                          p.minterName === 'Wanjiru Kamau' &&
                          p.itemStatus !== 'Completed' &&
                          p.itemStatus !== 'Cancelled'
                      ) || pickups[0];
                    if (!activeWanjiruPickup) return null;
                    return (
                      <div className="mt-3 p-3 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5]">
                        <p className="text-[11px] font-bold text-[#0C291E] mb-2">
                          Simulate rider stage on {activeWanjiruPickup.id} (updates Pickup details buttons)
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              {status: 'Scheduled', label: 'Scheduled'},
                              {status: 'Rider on the way', label: 'Rider on the way'},
                              {status: 'Arrived', label: 'Rider arrived'},
                            ] as const
                          ).map((stage) => {
                            const isStageActive = activeWanjiruPickup.itemStatus === stage.status;
                            return (
                              <button
                                key={stage.status}
                                type="button"
                                onClick={() => {
                                  handleUpdateRiderStep(activeWanjiruPickup.id, stage.status);
                                  setPostCollectionOpen(false);
                                  setPriceCheckOpen(false);
                                  setBookingStep(null);
                                  setCollectionDayStep('before-day');
                                  setCollectionDayOpen(true);
                                }}
                                className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                                  isStageActive
                                    ? 'bg-[#2EE59D] text-[#0C291E] border-[#0C291E]'
                                    : 'bg-white text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                                }`}
                              >
                                {stage.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Price Check 6-Step Flow Jumpers */}
                <div className="pt-5 mt-5 border-t border-[#ECE8DD]">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0C291E]">
                        Price Check Flow (6 Steps)
                      </h3>
                      <p className="text-xs text-[#446155] mt-0.5">
                        Walk through category, model search, condition photo examples, KES 850 offer, bulk weight range, and basket.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {id: 'category', label: '1. Pick category'},
                        {id: 'brand-model', label: '2. Brand & model'},
                        {id: 'condition', label: '3. Condition photos'},
                        {id: 'offer', label: '4. Offer (KES 850)'},
                        {id: 'bulk-weight', label: '5. Bulk weight'},
                        {id: 'basket', label: '6. Basket & offer'},
                      ] as const
                    ).map((step) => {
                      const active =
                        !postCollectionOpen &&
                        !collectionDayOpen &&
                        priceCheckOpen &&
                        !bookingStep &&
                        priceCheckStep === step.id;
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => {
                            setPostCollectionOpen(false);
                            setCollectionDayOpen(false);
                            setBookingStep(null);
                            setPriceCheckStep(step.id);
                            setPriceCheckOpen(true);
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#2EE59D] text-[#0C291E] border-[#0C291E]'
                              : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                          }`}
                        >
                          {step.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Booking Flow After Basket (7 + Out of Area) */}
                <div className="pt-5 mt-5 border-t border-[#ECE8DD]">
                  <div className="mb-3">
                    <h3 className="font-display text-base font-bold text-[#0C291E]">
                      Booking Flow After Basket (7 + Out of Area)
                    </h3>
                    <p className="text-xs text-[#446155] mt-0.5">
                      Data safety checklist, item photos, draggable pin map, Wed 4 Dec cutoff, M-Pesa confirm, review, booked code 4821, and Thika waitlist.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        {id: 'safety', label: '1. Data safety'},
                        {id: 'photos', label: '2. Photos'},
                        {id: 'location', label: '3. Location pin'},
                        {id: 'collection-day', label: '4. Wed 4 Dec'},
                        {id: 'payout-number', label: '5. Payout +254'},
                        {id: 'review', label: '6. Review & book'},
                        {id: 'booked', label: '7. Booked (4821)'},
                        {id: 'out-of-area', label: 'Thika out-of-area'},
                      ] as const
                    ).map((bStep) => {
                      const active =
                        !postCollectionOpen &&
                        !collectionDayOpen &&
                        priceCheckOpen &&
                        bookingStep === bStep.id;
                      return (
                        <button
                          key={bStep.id}
                          type="button"
                          onClick={() => {
                            setPostCollectionOpen(false);
                            setCollectionDayOpen(false);
                            setPriceCheckStep('basket');
                            setBookingStep(bStep.id);
                            setPriceCheckOpen(true);
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#0C291E] text-white border-[#0C291E]'
                              : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                          }`}
                        >
                          {bStep.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Rider Active App & Onboarding Workbench (when role === 'rider') */}
            {role === 'rider' && (
              <section className="rounded-3xl bg-white border border-[#E5E0D5] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0C291E]">
                      Active Mint Rider Screens (Sunlight · One-Handed)
                    </h2>
                    <p className="text-xs text-[#446155] mt-0.5">
                      Ruaka 14-stop route with extra-large gloved buttons, 14-pin route map, offline sync queue, and Google Maps / Call handoffs.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      {id: 'home', label: '1. Rider Home (Ruaka)', offline: false},
                      {id: 'trip-list', label: '2. Trip List (5/14)', offline: false},
                      {id: 'trip-map', label: '3. Trip Map (14 pins)', offline: false},
                      {id: 'trip-offline', label: '4. Trip Offline Sync', offline: true},
                      {id: 'next-stop', label: '5. Next Stop (Wanjiru)', offline: false},
                      {id: 'wallet', label: '6. My Wallet', offline: false},
                    ] as const
                  ).map((item) => {
                    const isOfflineCard = item.id === 'trip-offline';
                    const targetScreen: RiderScreenId = isOfflineCard
                      ? 'trip-list'
                      : item.id;
                    const active = isOfflineCard
                      ? !riderAppOpen && riderScreen === 'trip-list' && stateMode === 'offline'
                      : !riderAppOpen && riderScreen === targetScreen && stateMode !== 'offline';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setRiderAppOpen(false);
                          setRiderScreen(targetScreen);
                          setStateMode(item.offline ? 'offline' : 'live');
                        }}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-[#2EE59D] text-[#0C291E] border-[#0C291E]'
                            : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-[#ECE8DD]">
                  <div className="mb-3">
                    <h3 className="font-display text-base font-bold text-[#0C291E]">
                      Rider Doorstep Flow · 4 Items (7 Screens)
                    </h3>
                    <p className="text-xs text-[#446155] mt-0.5">
                      Item verify &amp; condition change, numeric keypad weigh (0.19 kg + bulk rate), QR sticker scanner states, KES 3,610 summary, 4-digit pickup code, mark missed, and 48.6 kg load view.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        {id: 'doorstep-verify', label: '1. Item verify'},
                        {id: 'doorstep-weigh', label: '2. Weigh (0.19 kg)'},
                        {id: 'doorstep-tag', label: '3. Tag QR scanner'},
                        {id: 'doorstep-summary', label: '4. Summary (3,610)'},
                        {id: 'doorstep-code', label: '5. Pickup code'},
                        {id: 'doorstep-missed', label: '6. Mark missed'},
                        {id: 'doorstep-load', label: '7. Load (48.6 kg)'},
                      ] as const
                    ).map((dStep) => {
                      const active = !riderAppOpen && riderScreen === dStep.id;
                      return (
                        <button
                          key={dStep.id}
                          type="button"
                          onClick={() => {
                            setStateMode('live');
                            setRiderAppOpen(false);
                            setRiderScreen(dStep.id);
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#F5B700] text-[#0C291E] border-[#0C291E]'
                              : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                          }`}
                        >
                          {dStep.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#ECE8DD]">
                  <div className="mb-3">
                    <h3 className="font-display text-base font-bold text-[#0C291E]">
                      Hub Arrival, Earnings &amp; Rider Ops (6 Screens)
                    </h3>
                    <p className="text-xs text-[#446155] mt-0.5">
                      Hub QR check-in with flags, KES 1,140 trip fee breakdown, weekly &amp; monthly earnings, Wed 11 Dec day off, urgent incident report, and performance + kit held.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {id: 'hub-arrival', label: '1. Arriving at hub'},
                        {id: 'trip-summary', label: '2. Trip summary (1,140)'},
                        {id: 'wallet', label: '3. Earnings & trips'},
                        {id: 'time-off', label: "4. Can't work (11 Dec)"},
                        {id: 'incident', label: '5. Report incident'},
                        {id: 'profile', label: '6. Profile & kit held'},
                      ] as const
                    ).map((hStep) => {
                      const active = !riderAppOpen && riderScreen === hStep.id;
                      return (
                        <button
                          key={hStep.id}
                          type="button"
                          onClick={() => {
                            setStateMode('live');
                            setRiderAppOpen(false);
                            setRiderScreen(hStep.id);
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#0C291E] text-white border-[#0C291E]'
                              : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                          }`}
                        >
                          {hStep.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#ECE8DD]">
                  <div className="mb-3">
                    <h3 className="font-display text-base font-bold text-[#0C291E]">
                      Rider Onboarding &amp; Application (8 Screens)
                    </h3>
                    <p className="text-xs text-[#446155] mt-0.5">
                      Become a Mint Rider flow: intro, 4-step form with camera uploads &amp; blurry photo errors, review, locked under-review status, and approved Ruaka training checklist.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        {id: 'intro', label: '1. Become a Rider'},
                        {id: 'form-personal', label: '2. Personal & M-Pesa'},
                        {id: 'form-docs', label: '3. ID & Blurry error'},
                        {id: 'form-bike', label: '4. Bike & plate'},
                        {id: 'form-kin', label: '5. Kin & KRA PIN'},
                        {id: 'review', label: '6. Review & submit'},
                        {id: 'under-review', label: '7. Under review'},
                        {id: 'approved', label: '8. Approved (Ruaka)'},
                      ] as const
                    ).map((rStep) => {
                      const active = riderAppOpen && riderAppStep === rStep.id;
                      return (
                        <button
                          key={rStep.id}
                          type="button"
                          onClick={() => {
                            setStateMode('live');
                            setRiderAppStep(rStep.id);
                            setRiderAppOpen(true);
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#0C291E] text-white border-[#0C291E]'
                              : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                          }`}
                        >
                          {rStep.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Hub Agent Mobile Workbench (when role === 'hub') */}
            {role === 'hub' && (
              <section className="rounded-3xl bg-white border border-[#E5E0D5] p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0C291E]">
                      EcoMint Hub, Ruaka · Hub Agent (5 Mobile Screens)
                    </h2>
                    <p className="text-xs text-[#446155] mt-0.5">
                      Incoming Ruaka &amp; Kasarani rider trips, QR check-in, camera scan + bench scale re-weighing with green/flag rows, complete check for Admin approval, and grading with mandatory data wipe confirmation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHubFormFactor('desktop')}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#0C291E] text-white text-xs font-bold whitespace-nowrap shrink-0"
                  >
                    Open Hub Desk Console (Desktop)
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      {id: 'home', label: '1. Hub home'},
                      {id: 'receive-trip', label: '2. Receive a trip'},
                      {id: 'scan-weigh', label: '3. Scan & re-weigh'},
                      {id: 'complete-check', label: '4. Complete check (12/1/1)'},
                      {id: 'grade-item', label: '5. Grade an item'},
                    ] as const
                  ).map((hStep) => {
                    const active = hubScreen === hStep.id;
                    return (
                      <button
                        key={hStep.id}
                        type="button"
                        onClick={() => {
                          setStateMode('live');
                          setHubScreen(hStep.id);
                        }}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-[#2EE59D] text-[#0C291E] border-[#0C291E]'
                            : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                        }`}
                      >
                        {hStep.label}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Admin Ops Manager Mobile Workbench (when role === 'admin') */}
            {role === 'admin' && (
              <section className="rounded-3xl bg-white border border-[#E5E0D5] p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0C291E]">
                      Ops Manager · Admin Mobile (4 Screens)
                    </h2>
                    <p className="text-xs text-[#446155] mt-0.5">
                      Mobile hub-visit view: Nairobi regional trip progress &amp; payout readiness, trip-grouped Approval Queue (clean vs flagged), side-by-side rider vs hub Pickup Decision with required Hold/Reject reason, and M-Pesa float Confirmation Sheet.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setAdminFormFactor('desktop')}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#0C291E] text-white text-xs font-bold whitespace-nowrap"
                    >
                      Open Admin Web Console (Desktop)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRole('hub');
                        setHubFormFactor('desktop');
                      }}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] text-[#0C291E] text-xs font-bold whitespace-nowrap"
                    >
                      Hub Desk Console
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {id: 'dashboard', label: '1. Dashboard'},
                      {id: 'approval-queue', label: '2. Approval queue (Trips)'},
                      {id: 'pickup-decision', label: '3. Pickup decision'},
                      {id: 'confirm-sheet', label: '4. M-Pesa confirm sheet'},
                    ] as const
                  ).map((aStep) => {
                    const active = adminScreen === aStep.id;
                    return (
                      <button
                        key={aStep.id}
                        type="button"
                        onClick={() => {
                          setStateMode('live');
                          setAdminScreen(aStep.id);
                        }}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-[#2EE59D] text-[#0C291E] border-[#0C291E]'
                            : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                        }`}
                      >
                        {aStep.label}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* UI State Tester */}
            <section className="rounded-3xl bg-white border border-[#E5E0D5] p-6">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0C291E]">
                    Network & Edge States
                  </h2>
                  <p className="text-xs text-[#446155] mt-0.5">
                    Preview how each screen behaves on patchy Nairobi mobile data.
                  </p>
                </div>
                {stateMode === 'offline' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C5200]">
                    <WifiOff className="w-4 h-4" aria-hidden="true" />
                    Offline active
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {STATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStateMode(opt.id)}
                    className={`min-h-[48px] px-4 rounded-xl text-xs font-semibold border transition-colors ${
                      stateMode === opt.id
                        ? 'bg-[#2EE59D] text-[#0C291E] border-[#0C291E]'
                        : 'bg-[#FAF8F2] text-[#2D4A3E] border-[#E5E0D5] hover:border-[#0C291E]/35'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Dual-Status & Shared Pipeline Guide */}
            <section className="rounded-3xl bg-white border border-[#E5E0D5] p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0C291E]">
                  Two Separate Statuses, One Shared Pipeline
                </h2>
                <p className="text-sm text-[#446155] mt-1 leading-relaxed">
                  Changes you make in one role update all four screens immediately. The final KES payout is locked by the Rider at the doorstep; the Hub Agent only verifies whether to release it.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#FAF8F2] border border-[#ECE8DD] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#446155]">
                    <Package className="w-4 h-4 text-[#0E5A8A]" aria-hidden="true" />
                    <span>Items moving</span>
                  </div>
                  <p className="font-display text-xl font-bold text-[#0C291E] tabular-nums mt-1">
                    {liveStats.inTransit} batches
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF8F2] border border-[#ECE8DD] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#446155]">
                    <Coins className="w-4 h-4 text-[#8C5200]" aria-hidden="true" />
                    <span>Ready for M-Pesa</span>
                  </div>
                  <p className="font-display text-xl font-bold text-[#0C291E] tabular-nums mt-1">
                    {formatKes(liveStats.readyKes)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF8F2] border border-[#ECE8DD] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#446155]">
                    <CheckCircle2 className="w-4 h-4 text-[#0D6E48]" aria-hidden="true" />
                    <span>Paid out today</span>
                  </div>
                  <p className="font-display text-xl font-bold text-[#0D6E48] tabular-nums mt-1">
                    {formatKes(liveStats.paidKes)}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#ECE8DD] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#446155]">
                <div className="flex items-start gap-2">
                  <Bike className="w-4 h-4 text-[#0D7A52] shrink-0 mt-0.5" aria-hidden="true" />
                  <p>
                    <strong className="text-[#0C291E]">Try the Rider flow:</strong> Open Kevin’s route, tap <em>Mwangi Njoroge (Ruaka)</em>, arrive, weigh items, and lock the KES payout.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0D7A52] shrink-0 mt-0.5" aria-hidden="true" />
                  <p>
                    <strong className="text-[#0C291E]">Then Hub & Admin:</strong> Switch to Hub Agent to pass <em>EM-1041</em>, then open Admin to send M-Pesa payouts or retry <em>EM-1036</em>.
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>
      )}
    </div>
  );
}
