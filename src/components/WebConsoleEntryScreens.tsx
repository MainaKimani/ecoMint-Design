import React, {useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {EcoMintLogoMark} from './EcoMintIllustrations';

export type WebConsoleEntryScreenId =
  | 'signin'
  | 'accept-invite'
  | '2fa-setup'
  | '2fa-signin'
  | 'error-states';

export type ConsoleErrorSubState =
  | 'wrong-password'
  | 'rate-limit'
  | 'session-ended';

interface WebConsoleEntryScreensProps {
  onEnterConsole: (persona: 'Hub Lead' | 'Admin') => void;
}

const SETUP_KEY = 'JBSW Y3DP EHPK 3PXP EM24';

const RECOVERY_CODES = [
  'a1b2c3d4-e5f6a7b8',
  '9c4e12f0-3b7d81a4',
  'f4a829c1-6d0e4b23',
  '7e2b91d4-5a1c3f80',
  '3d8f04a2-9c6b12e7',
  'c51a78e3-4f2d90b6',
  '8b3e60c9-1a7f4d52',
  '2f9c45b1-7e3a80d6',
  'e60d19a7-8c4b23f5',
  '4a7b82d0-6f1e94c3',
];

function AuthenticatorQrMatrix() {
  const pattern = [
    1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1,
    1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1,
    1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1,
    1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0,
    1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0,
    0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1,
    1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0,
    0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0,
    1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0,
    1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1,
    1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0,
    1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1,
  ];
  const size = 21;
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-36 h-36"
      role="img"
      aria-label="Authenticator QR code for EcoMint Operations Console"
    >
      <rect width={size} height={size} fill="#FFFFFF" />
      {pattern.map((bit, idx) => {
        if (!bit) return null;
        return (
          <rect
            key={idx}
            x={idx % size}
            y={Math.floor(idx / size)}
            width={1}
            height={1}
            fill="#0C291E"
          />
        );
      })}
    </svg>
  );
}

function SixDigitInput({
  digits,
  onChange,
  hasError,
  disabled,
  idPrefix,
}: {
  digits: string[];
  onChange: (next: string[]) => void;
  hasError?: boolean;
  disabled?: boolean;
  idPrefix: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[idx] = '';
      onChange(next);
      return;
    }
    if (cleaned.length > 1) {
      const slice = cleaned.slice(0, 6).split('');
      const next = Array.from({length: 6}, (_, i) => slice[i] || '');
      onChange(next);
      refs.current[Math.min(5, slice.length - 1)]?.focus();
      return;
    }
    const next = [...digits];
    next[idx] = cleaned;
    onChange(next);
    if (idx < 5) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  return (
    <div className="grid grid-cols-6 gap-2">
      {digits.map((digit, idx) => (
        <input
          key={`${idPrefix}-${idx}`}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={6}
          disabled={disabled}
          value={digit}
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          aria-label={`Verification digit ${idx + 1}`}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          className={`h-12 w-full rounded-xl border text-center font-mono text-lg font-bold tabular-nums transition-colors focus:outline-none ${
            hasError
              ? 'border-[#B42318] bg-[#FDECEC]/50 text-[#B42318]'
              : 'border-[#D4CEC2] bg-[#FAF8F2] text-[#0C291E] focus:border-[#0C291E] focus:bg-white'
          }`}
        />
      ))}
    </div>
  );
}

const ENTRY_SCREEN_TABS: {
  id: WebConsoleEntryScreenId;
  num: string;
  label: string;
  summary: string;
}[] = [
  {
    id: 'signin',
    num: '01',
    label: 'Sign in',
    summary: 'Email, password, forgot password & calm brand side panel',
  },
  {
    id: 'accept-invite',
    num: '02',
    label: 'Accept invite',
    summary: 'Hub Lead invite at Ruaka, strength rules & expired-invite state',
  },
  {
    id: '2fa-setup',
    num: '03',
    label: 'Two-factor setup',
    summary: 'QR code, setup key, 6-digit confirm & 10 recovery codes',
  },
  {
    id: '2fa-signin',
    num: '04',
    label: 'Two-factor sign-in',
    summary: '6-digit verification & Use a recovery code instead',
  },
  {
    id: 'error-states',
    num: '05',
    label: 'Error states',
    summary: 'Wrong password, 15-minute rate limit & session ended',
  },
];

export function WebConsoleEntryScreens({
  onEnterConsole,
}: WebConsoleEntryScreensProps) {
  const [activeScreen, setActiveScreen] =
    useState<WebConsoleEntryScreenId>('signin');
  const [persona, setPersona] = useState<'Hub Lead' | 'Admin'>('Hub Lead');

  // Screen 1: Sign in & Forgot password
  const [email, setEmail] = useState('achieng@ecomint.co.ke');
  const [password, setPassword] = useState('RuakaHub#2026');
  const [showPassword, setShowPassword] = useState(false);
  const [signInSubMode, setSignInSubMode] = useState<'form' | 'forgot'>('form');
  const [forgotEmail, setForgotEmail] = useState('achieng@ecomint.co.ke');
  const [forgotSent, setForgotSent] = useState(false);
  const [signInValidationError, setSignInValidationError] = useState<string | null>(null);

  // Screen 2: Accept invite & Expired invite
  const [inviteExpired, setInviteExpired] = useState(false);
  const [invitePassword, setInvitePassword] = useState('');
  const [inviteConfirm, setInviteConfirm] = useState('');
  const [showInvitePassword, setShowInvitePassword] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [newInviteRequested, setNewInviteRequested] = useState(false);

  // Screen 3: Two-factor setup (QR + confirm -> 10 recovery codes)
  const [setupStep, setSetupStep] = useState<'qr' | 'recovery'>('qr');
  const [keyCopied, setKeyCopied] = useState(false);
  const [setupDigits, setSetupDigits] = useState<string[]>([
    '3',
    '1',
    '8',
    '4',
    '9',
    '2',
  ]);
  const [setupCodeError, setSetupCodeError] = useState<string | null>(null);
  const [codesCopied, setCodesCopied] = useState(false);
  const [codesDownloaded, setCodesDownloaded] = useState(false);
  const [savedRecoveryConfirmed, setSavedRecoveryConfirmed] = useState(false);

  // Screen 4: Two-factor sign-in
  const [signIn2FaDigits, setSignIn2FaDigits] = useState<string[]>([
    '',
    '',
    '',
    '',
    '',
    '',
  ]);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryCodeInput, setRecoveryCodeInput] = useState('');
  const [twoFaError, setTwoFaError] = useState<string | null>(null);

  // Screen 5: Error states
  const [errorSubState, setErrorSubState] =
    useState<ConsoleErrorSubState>('wrong-password');
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number>(15 * 60 - 2);
  const [errorPasswordField, setErrorPasswordField] = useState('wrongpass123');
  const [showErrorPassword, setShowErrorPassword] = useState(false);

  useEffect(() => {
    if (activeScreen !== 'error-states' || errorSubState !== 'rate-limit') return;
    const timer = window.setInterval(() => {
      setRateLimitSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeScreen, errorSubState]);

  const handlePersonaSwitch = (nextPersona: 'Hub Lead' | 'Admin') => {
    setPersona(nextPersona);
    const nextEmail =
      nextPersona === 'Hub Lead'
        ? 'achieng@ecomint.co.ke'
        : 'fatuma@ecomint.co.ke';
    setEmail(nextEmail);
    setForgotEmail(nextEmail);
  };

  // Password strength rules
  const hasMinLength = invitePassword.length >= 12;
  const hasMixedCase =
    /[a-z]/.test(invitePassword) && /[A-Z]/.test(invitePassword);
  const hasNumber = /\d/.test(invitePassword);
  const hasSymbol = /[^A-Za-z0-9]/.test(invitePassword);
  const passedRulesCount = [
    hasMinLength,
    hasMixedCase,
    hasNumber,
    hasSymbol,
  ].filter(Boolean).length;
  const passwordsMatch =
    invitePassword.length > 0 && invitePassword === inviteConfirm;

  const strengthLabel =
    passedRulesCount === 0
      ? 'Not set'
      : passedRulesCount <= 2
        ? 'Weak'
        : passedRulesCount === 3
          ? 'Fair'
          : 'Strong';

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim().includes('@') || !email.trim().endsWith('ecomint.co.ke')) {
      setSignInValidationError(
        'Use an @ecomint.co.ke Hub Agent or Admin email address.'
      );
      return;
    }
    if (password === 'wrongpass') {
      setErrorSubState('wrong-password');
      setActiveScreen('error-states');
      return;
    }
    if (password.trim().length < 6) {
      setSignInValidationError('Enter your console password.');
      return;
    }
    setSignInValidationError(null);
    setTwoFaError(null);
    setActiveScreen('2fa-signin');
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passedRulesCount < 4) {
      setInviteError('Meet all four password strength rules before continuing.');
      return;
    }
    if (!passwordsMatch) {
      setInviteError('Confirm password does not match.');
      return;
    }
    setInviteError(null);
    setSetupStep('qr');
    setActiveScreen('2fa-setup');
  };

  const handleCopySetupKey = async () => {
    try {
      await navigator.clipboard.writeText(SETUP_KEY.replace(/\s+/g, ''));
    } catch {
      // Clipboard blocked in sandboxed frames; inline feedback still fires
    }
    setKeyCopied(true);
    window.setTimeout(() => setKeyCopied(false), 2400);
  };

  const handleConfirmSetupCode = (e: React.FormEvent) => {
    e.preventDefault();
    const joined = setupDigits.join('');
    if (joined.length < 6) {
      setSetupCodeError('Enter the 6-digit code shown in your authenticator app.');
      return;
    }
    if (joined === '000000') {
      setSetupCodeError('Code did not match. Wait for the next 30-second code and try again.');
      return;
    }
    setSetupCodeError(null);
    setSetupStep('recovery');
  };

  const handleCopyRecoveryCodes = async () => {
    try {
      await navigator.clipboard.writeText(RECOVERY_CODES.join('\n'));
    } catch {
      // Ignore sandbox clipboard restriction
    }
    setCodesCopied(true);
    window.setTimeout(() => setCodesCopied(false), 2400);
  };

  const handleDownloadRecoveryCodes = () => {
    const content = [
      'EcoMint Operations Console — Two-Factor Recovery Codes',
      `Account: ${email}`,
      `Role: ${persona === 'Hub Lead' ? 'Hub Lead · EcoMint Hub, Ruaka' : 'Ops Admin · Nairobi HQ'}`,
      'Each single-use code works once if you lose access to your authenticator.',
      '',
      ...RECOVERY_CODES.map((c, i) => `${String(i + 1).padStart(2, '0')}. ${c}`),
    ].join('\n');
    const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ecomint-console-recovery-codes.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setCodesDownloaded(true);
  };

  const handle2FaSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (recoveryMode) {
      if (recoveryCodeInput.trim().length < 8) {
        setTwoFaError('Enter one of your single-use recovery codes (e.g. a1b2c3d4-e5f6a7b8).');
        return;
      }
      setTwoFaError(null);
      onEnterConsole(persona);
      return;
    }
    const joined = signIn2FaDigits.join('');
    if (joined.length < 6) {
      setTwoFaError('Enter all 6 digits from your authenticator app.');
      return;
    }
    if (joined === '000000') {
      setTwoFaError('Code expired or incorrect. Try the next code or use a recovery code.');
      return;
    }
    setTwoFaError(null);
    onEnterConsole(persona);
  };

  const formatCountdown = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-6 space-y-5">
      {/* Workbench Switcher Strip (1440px review controls) */}
      <section className="rounded-2xl bg-white border border-[#E2DDD0] p-4 lg:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl lg:text-2xl font-bold text-[#0C291E]">
              Web Console Entry Screens · Hub Agents &amp; Admins Only
            </h1>
            <p className="text-xs text-[#446155] mt-0.5">
              Desktop console gateway for{' '}
              <span className="font-semibold text-[#0C291E]">console.ecomint.co.ke</span>
              <span aria-hidden="true"> · </span>
              No public self-signup (invite &amp; two-factor enforced)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#446155]">Account context:</span>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EFE6]">
              {(['Hub Lead', 'Admin'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePersonaSwitch(p)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    persona === p
                      ? 'bg-[#0C291E] text-white'
                      : 'text-[#446155] hover:text-[#0C291E]'
                  }`}
                >
                  {p === 'Hub Lead' ? 'Hub Lead (Ruaka)' : 'Ops Admin (HQ)'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 5 Screen Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {ENTRY_SCREEN_TABS.map((tab) => {
            const active = activeScreen === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveScreen(tab.id);
                  if (tab.id === 'signin') {
                    setSignInSubMode('form');
                    setSignInValidationError(null);
                  }
                }}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-[#0C291E] text-white border-[#0C291E]'
                    : 'bg-[#FAF8F2] text-[#0C291E] border-[#E2DDD0] hover:border-[#0C291E]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold whitespace-nowrap">{tab.label}</span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      active ? 'text-[#2EE59D]' : 'text-[#5A7569]'
                    }`}
                  >
                    {tab.num}
                  </span>
                </div>
                <p
                  className={`text-[11px] mt-1 leading-snug ${
                    active ? 'text-[#D5F9EA]' : 'text-[#446155]'
                  }`}
                >
                  {tab.summary}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Desktop 1440px Browser Console Split Stage */}
      <section className="rounded-2xl border border-[#E2DDD0] bg-white overflow-hidden shadow-[0_12px_36px_-16px_rgba(12,41,30,0.12)]">
        {/* Simulated Desktop Browser Address Bar */}
        <div className="h-10 bg-[#F2EFE6] border-b border-[#E2DDD0] px-4 flex items-center justify-between gap-4 text-xs text-[#446155]">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#0C291E]">
            <Lock className="w-3.5 h-3.5 text-[#0D7A52]" aria-hidden="true" />
            <span>
              https://console.ecomint.co.ke/
              {activeScreen === 'signin'
                ? signInSubMode === 'forgot'
                  ? 'forgot-password'
                  : 'sign-in'
                : activeScreen === 'accept-invite'
                  ? inviteExpired
                    ? 'invite/expired'
                    : 'invite/ruaka-hub-lead'
                  : activeScreen === '2fa-setup'
                    ? setupStep === 'qr'
                      ? 'security/two-factor-setup'
                      : 'security/recovery-codes'
                    : activeScreen === '2fa-signin'
                      ? recoveryMode
                        ? 'sign-in/recovery-code'
                        : 'sign-in/verify-2fa'
                      : `auth/${errorSubState}`}
            </span>
          </div>
          <span className="hidden sm:inline text-[11px] font-medium text-[#5A7569]">
            Staff &amp; Hub Portal · Nairobi Operations
          </span>
        </div>

        {/* Two-Column Calm Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[650px]">
          {/* LEFT: Calm Brand Panel */}
          <aside className="lg:col-span-5 bg-[#0C291E] text-white p-8 lg:p-12 flex flex-col justify-between gap-10">
            <div className="space-y-8">
              <div className="flex items-center gap-3">
                <EcoMintLogoMark className="w-9 h-9 shrink-0" />
                <div>
                  <span className="font-display text-xl font-bold tracking-tight block leading-none">
                    EcoMint
                  </span>
                  <span className="text-xs text-[#A7EBC8] block mt-1">
                    Operations Console
                  </span>
                </div>
              </div>

              <div className="space-y-3 max-w-sm">
                <p className="text-xs font-semibold text-[#2EE59D]">
                  Hub Agents &amp; Admins only
                </p>
                <h2 className="font-display text-2xl lg:text-[28px] font-bold leading-snug text-white">
                  Calm verification from Ruaka hub intake to M-Pesa payout.
                </h2>
                <p className="text-sm text-[#B9DFCB] leading-relaxed">
                  Built for floor Hub Agents checking rider loads and Operations Admins releasing verified Minter and Rider payments.
                </p>
              </div>

              <div className="border-t border-white/15 pt-6 space-y-4 max-w-sm text-xs text-[#D5F9EA]">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="w-4 h-4 text-[#2EE59D] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-white">Invite-only access</p>
                    <p className="text-[#A7EBC8] mt-0.5">
                      Every console account is provisioned by an Ops Admin with mandatory two-factor sign-in.
                    </p>
                  </div>
                </div>
                <div className="border-t border-white/10 pt-4 flex items-start gap-3">
                  <KeyRound
                    className="w-4 h-4 text-[#F5B700] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-white">Dual-checked M-Pesa float</p>
                    <p className="text-[#A7EBC8] mt-0.5">
                      Weights, device wipes, and variance notes stay audit-logged per trip.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/15 pt-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A7EBC8]">
              <span>EcoMint Hub, Ruaka · Limuru Road</span>
              <span>Minters &amp; Riders use the Android app</span>
            </div>
          </aside>

          {/* RIGHT: Entry Form Stage */}
          <div className="lg:col-span-7 bg-[#FAF8F2] p-6 sm:p-10 lg:p-14 flex items-center justify-center">
            <div className="w-full max-w-[460px] bg-white border border-[#E2DDD0] rounded-2xl p-6 sm:p-8 space-y-6">
              {/* ============================================================
                  1. SIGN IN & FORGOT PASSWORD
                 ============================================================ */}
              {activeScreen === 'signin' && (
                <>
                  {signInSubMode === 'form' ? (
                    <form onSubmit={handleSignInSubmit} className="space-y-5">
                      <div>
                        <p className="text-xs font-semibold text-[#0D7A52]">
                          Staff sign-in
                        </p>
                        <h3 className="font-display text-2xl font-bold text-[#0C291E] mt-1">
                          Sign in to EcoMint Console
                        </h3>
                        <p className="text-xs text-[#446155] mt-1">
                          Enter your work email and password to continue to 2-step verification.
                        </p>
                      </div>

                      <div className="space-y-3.5">
                        <div>
                          <label
                            htmlFor="console-email"
                            className="block text-xs font-semibold text-[#0C291E] mb-1.5"
                          >
                            Work email
                          </label>
                          <div className="relative">
                            <Mail
                              className="w-4 h-4 text-[#5A7569] absolute left-3.5 top-1/2 -translate-y-1/2"
                              aria-hidden="true"
                            />
                            <input
                              id="console-email"
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="name@ecomint.co.ke"
                              className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-sm text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label
                              htmlFor="console-password"
                              className="block text-xs font-semibold text-[#0C291E]"
                            >
                              Password
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setForgotSent(false);
                                setSignInSubMode('forgot');
                              }}
                              className="text-xs font-semibold text-[#0D7A52] hover:underline"
                            >
                              Forgot password?
                            </button>
                          </div>
                          <div className="relative">
                            <Lock
                              className="w-4 h-4 text-[#5A7569] absolute left-3.5 top-1/2 -translate-y-1/2"
                              aria-hidden="true"
                            />
                            <input
                              id="console-password"
                              type={showPassword ? 'text' : 'password'}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Enter your password"
                              className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-sm text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((v) => !v)}
                              aria-label={
                                showPassword ? 'Hide password' : 'Show password'
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A7569] hover:text-[#0C291E]"
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {signInValidationError && (
                        <div className="rounded-xl bg-[#FDECEC] border border-[#F7C6C3] p-3 text-xs text-[#B42318] flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{signInValidationError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full min-h-[46px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold flex items-center justify-center gap-2 hover:brightness-95 transition-all"
                      >
                        <span>Continue to verification</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <div className="border-t border-[#ECE8DD] pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#446155]">
                        <span>Received a staff invite email?</span>
                        <button
                          type="button"
                          onClick={() => {
                            setInviteExpired(false);
                            setActiveScreen('accept-invite');
                          }}
                          className="font-semibold text-[#0D7A52] hover:underline"
                        >
                          Accept hub invite →
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-5">
                      <button
                        type="button"
                        onClick={() => setSignInSubMode('form')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#446155] hover:text-[#0C291E]"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Back to sign in</span>
                      </button>

                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#0C291E]">
                          Reset console password
                        </h3>
                        <p className="text-xs text-[#446155] mt-1 leading-relaxed">
                          Enter your EcoMint work email. If an active Hub Agent or Admin account matches, we will send a password reset link valid for 20 minutes.
                        </p>
                      </div>

                      {forgotSent ? (
                        <div className="rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] p-4 space-y-2">
                          <p className="text-xs font-bold text-[#0D6E48] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>Check your work inbox</span>
                          </p>
                          <p className="text-xs text-[#2D4A3E] leading-relaxed">
                            If <span className="font-semibold">{forgotEmail}</span> is registered as a Hub Agent or Admin, reset instructions have been sent.
                          </p>
                        </div>
                      ) : (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            setForgotSent(true);
                          }}
                          className="space-y-4"
                        >
                          <div>
                            <label
                              htmlFor="forgot-email"
                              className="block text-xs font-semibold text-[#0C291E] mb-1.5"
                            >
                              Work email
                            </label>
                            <input
                              id="forgot-email"
                              type="email"
                              required
                              value={forgotEmail}
                              onChange={(e) => setForgotEmail(e.target.value)}
                              className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-sm text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
                            />
                          </div>
                          <button
                            type="submit"
                            className="w-full min-h-[46px] px-4 rounded-xl bg-[#0C291E] text-white text-sm font-bold hover:bg-[#163D2E] transition-colors"
                          >
                            Send reset link
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* ============================================================
                  2. ACCEPT INVITE (+ EXPIRED INVITE STATE)
                 ============================================================ */}
              {activeScreen === 'accept-invite' && (
                <div className="space-y-5">
                  {/* State switcher for testing Valid vs Expired invite */}
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ECE8DD]">
                    <span className="text-xs font-medium text-[#446155]">
                      Invite status:
                    </span>
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2EFE6]">
                      <button
                        type="button"
                        onClick={() => {
                          setInviteExpired(false);
                          setNewInviteRequested(false);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                          !inviteExpired
                            ? 'bg-white text-[#0C291E] shadow-xs'
                            : 'text-[#446155]'
                        }`}
                      >
                        Valid invite
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInviteExpired(true);
                          setNewInviteRequested(false);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                          inviteExpired
                            ? 'bg-white text-[#B42318] shadow-xs'
                            : 'text-[#446155]'
                        }`}
                      >
                        Expired invite
                      </button>
                    </div>
                  </div>

                  {inviteExpired ? (
                    <div className="space-y-5 py-2">
                      <div className="w-11 h-11 rounded-xl bg-[#FFF5DF] border border-[#F3D89A] flex items-center justify-center text-[#8C5200]">
                        <Clock className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#0C291E]">
                          This invite link has expired
                        </h3>
                        <p className="text-xs text-[#446155] mt-1.5 leading-relaxed">
                          For hub security, staff invite links expire after 48 hours. Your invite for{' '}
                          <span className="font-semibold text-[#0C291E]">
                            achieng@ecomint.co.ke
                          </span>{' '}
                          at EcoMint Hub, Ruaka is no longer active.
                        </p>
                      </div>

                      {newInviteRequested ? (
                        <div className="rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] p-3.5 text-xs text-[#0D6E48] flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            Request sent to Fatuma Hassan (Ops Admin). You&apos;ll receive a fresh invite link at achieng@ecomint.co.ke.
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setNewInviteRequested(true)}
                          className="w-full min-h-[46px] px-4 rounded-xl bg-[#0C291E] text-white text-sm font-bold hover:bg-[#163D2E] transition-colors"
                        >
                          Request new invite from Admin
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveScreen('signin')}
                        className="w-full min-h-[42px] px-4 rounded-xl border border-[#E2DDD0] bg-[#FAF8F2] text-xs font-semibold text-[#0C291E] hover:bg-[#F2EFE6] transition-colors"
                      >
                        Back to sign in
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleInviteSubmit} className="space-y-4">
                      <div>
                        <p className="text-xs font-semibold text-[#0D7A52]">
                          Staff invitation · Invited by Fatuma Hassan
                        </p>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0C291E] mt-1 leading-snug">
                          You&apos;ve been invited to EcoMint as Hub Lead at EcoMint Hub, Ruaka
                        </h3>
                        <p className="text-xs text-[#446155] mt-1.5">
                          Account email:{' '}
                          <span className="font-mono font-semibold text-[#0C291E]">
                            achieng@ecomint.co.ke
                          </span>
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="invite-password"
                          className="block text-xs font-semibold text-[#0C291E] mb-1.5"
                        >
                          Set password
                        </label>
                        <div className="relative">
                          <Lock
                            className="w-4 h-4 text-[#5A7569] absolute left-3.5 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                          <input
                            id="invite-password"
                            type={showInvitePassword ? 'text' : 'password'}
                            value={invitePassword}
                            onChange={(e) => setInvitePassword(e.target.value)}
                            placeholder="Create a strong console password"
                            className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-sm text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowInvitePassword((v) => !v)}
                            aria-label={
                              showInvitePassword ? 'Hide password' : 'Show password'
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A7569] hover:text-[#0C291E]"
                          >
                            {showInvitePassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {/* Password Strength Meter + Rules */}
                        <div className="mt-2.5 space-y-2">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#446155]">Password strength</span>
                            <span
                              className={`font-semibold ${
                                passedRulesCount === 4
                                  ? 'text-[#0D7A52]'
                                  : passedRulesCount === 3
                                    ? 'text-[#8C5200]'
                                    : 'text-[#446155]'
                              }`}
                            >
                              {strengthLabel}
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-1.5 h-1.5">
                            {[1, 2, 3, 4].map((seg) => (
                              <div
                                key={seg}
                                className={`rounded-full transition-colors ${
                                  passedRulesCount >= seg
                                    ? passedRulesCount === 4
                                      ? 'bg-[#0D7A52]'
                                      : passedRulesCount === 3
                                        ? 'bg-[#F5B700]'
                                        : 'bg-[#B42318]'
                                    : 'bg-[#E5E0D5]'
                                }`}
                              />
                            ))}
                          </div>
                          <ul className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                            {[
                              {ok: hasMinLength, label: '12+ characters'},
                              {ok: hasMixedCase, label: 'Upper & lowercase'},
                              {ok: hasNumber, label: 'At least 1 number'},
                              {ok: hasSymbol, label: '1 symbol (!@#$%)'},
                            ].map((rule) => (
                              <li
                                key={rule.label}
                                className={`flex items-center gap-1.5 ${
                                  rule.ok ? 'text-[#0D6E48] font-medium' : 'text-[#5A7569]'
                                }`}
                              >
                                <Check
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    rule.ok ? 'text-[#0D7A52]' : 'text-[#C4BEB0]'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span>{rule.label}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="invite-confirm"
                          className="block text-xs font-semibold text-[#0C291E] mb-1.5"
                        >
                          Confirm password
                        </label>
                        <input
                          id="invite-confirm"
                          type={showInvitePassword ? 'text' : 'password'}
                          value={inviteConfirm}
                          onChange={(e) => setInviteConfirm(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-sm text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
                        />
                      </div>

                      {inviteError && (
                        <div className="rounded-xl bg-[#FDECEC] border border-[#F7C6C3] p-3 text-xs text-[#B42318] flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{inviteError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full min-h-[46px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold flex items-center justify-center gap-2 hover:brightness-95 transition-all"
                      >
                        <span>Create account</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* ============================================================
                  3. TWO-FACTOR SETUP (QR, SETUP KEY, 6-DIGIT CONFIRM, 10 RECOVERY CODES)
                 ============================================================ */}
              {activeScreen === '2fa-setup' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ECE8DD]">
                    <span className="text-xs font-semibold text-[#0D7A52]">
                      {setupStep === 'qr'
                        ? 'Step 1 of 2 · Pair authenticator'
                        : 'Step 2 of 2 · Save recovery codes'}
                    </span>
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2EFE6]">
                      <button
                        type="button"
                        onClick={() => setSetupStep('qr')}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                          setupStep === 'qr'
                            ? 'bg-white text-[#0C291E] shadow-xs'
                            : 'text-[#446155]'
                        }`}
                      >
                        1. QR &amp; verify
                      </button>
                      <button
                        type="button"
                        onClick={() => setSetupStep('recovery')}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                          setupStep === 'recovery'
                            ? 'bg-white text-[#0C291E] shadow-xs'
                            : 'text-[#446155]'
                        }`}
                      >
                        2. Recovery (10)
                      </button>
                    </div>
                  </div>

                  {setupStep === 'qr' ? (
                    <form onSubmit={handleConfirmSetupCode} className="space-y-4">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#0C291E]">
                          Set up two-factor authentication
                        </h3>
                        <p className="text-xs text-[#446155] mt-1 leading-relaxed">
                          Scan this QR code with Google Authenticator or 1Password on your phone, then enter the 6-digit code below.
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 flex flex-col sm:flex-row items-center gap-4">
                        <div className="p-2.5 rounded-xl bg-white border border-[#E2DDD0] shrink-0">
                          <AuthenticatorQrMatrix />
                        </div>
                        <div className="space-y-2 text-xs w-full">
                          <p className="font-semibold text-[#0C291E]">
                            Can&apos;t scan the QR code?
                          </p>
                          <p className="text-[#446155] leading-snug">
                            Enter this setup key manually in your authenticator app:
                          </p>
                          <div className="rounded-lg bg-white border border-[#D4CEC2] px-3 py-2 font-mono text-xs font-semibold text-[#0C291E] tracking-wide select-all">
                            {SETUP_KEY}
                          </div>
                          <button
                            type="button"
                            onClick={handleCopySetupKey}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D7A52] hover:underline"
                          >
                            {keyCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Setup key copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Copy setup key</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-[#0C291E]">
                          Confirm 6-digit code
                        </label>
                        <SixDigitInput
                          idPrefix="setup-2fa"
                          digits={setupDigits}
                          onChange={(next) => {
                            setSetupDigits(next);
                            setSetupCodeError(null);
                          }}
                          hasError={Boolean(setupCodeError)}
                        />
                        {setupCodeError && (
                          <p className="text-xs font-medium text-[#B42318]">
                            {setupCodeError}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full min-h-[46px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold flex items-center justify-center gap-2 hover:brightness-95 transition-all"
                      >
                        <span>Verify &amp; view recovery codes</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#0C291E]">
                          Save your 10 recovery codes
                        </h3>
                        <p className="text-xs text-[#446155] mt-1 leading-relaxed">
                          Each code works once if you lose your phone. Keep them offline or in a password manager — we only show them now.
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4">
                        <div className="grid grid-cols-2 gap-2">
                          {RECOVERY_CODES.map((code, index) => (
                            <div
                              key={code}
                              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E5E0D5] font-mono text-xs text-[#0C291E] tabular-nums flex items-center gap-2"
                            >
                              <span className="text-[10px] text-[#5A7569] w-4">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span className="font-semibold">{code}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={handleCopyRecoveryCodes}
                          className="min-h-[42px] px-3 rounded-xl border border-[#D4CEC2] bg-white text-xs font-semibold text-[#0C291E] flex items-center justify-center gap-1.5 hover:bg-[#FAF8F2] transition-colors"
                        >
                          {codesCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#0D7A52]" />
                              <span>Copied 10 codes</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy codes</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadRecoveryCodes}
                          className="min-h-[42px] px-3 rounded-xl border border-[#D4CEC2] bg-white text-xs font-semibold text-[#0C291E] flex items-center justify-center gap-1.5 hover:bg-[#FAF8F2] transition-colors"
                        >
                          {codesDownloaded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#0D7A52]" />
                              <span>Downloaded .txt</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" />
                              <span>Download .txt</span>
                            </>
                          )}
                        </button>
                      </div>

                      <label className="flex items-center gap-2.5 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3 text-xs font-semibold text-[#0C291E] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={savedRecoveryConfirmed}
                          onChange={(e) =>
                            setSavedRecoveryConfirmed(e.target.checked)
                          }
                          className="w-4 h-4 accent-[#0D7A52]"
                        />
                        <span>I&apos;ve saved these</span>
                      </label>

                      <button
                        type="button"
                        disabled={!savedRecoveryConfirmed}
                        onClick={() => onEnterConsole(persona)}
                        className={`w-full min-h-[46px] px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                          savedRecoveryConfirmed
                            ? 'bg-[#2EE59D] text-[#0C291E] hover:brightness-95'
                            : 'bg-[#E5E0D5] text-[#7A8C83] cursor-not-allowed'
                        }`}
                      >
                        <span>Continue to Operations Console</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================
                  4. TWO-FACTOR SIGN-IN (+ RECOVERY CODE FALLBACK)
                 ============================================================ */}
              {activeScreen === '2fa-signin' && (
                <form onSubmit={handle2FaSignInSubmit} className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold text-[#0D7A52]">
                      {email} · {persona === 'Hub Lead' ? 'EcoMint Hub, Ruaka' : 'Ops Admin'}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#0C291E] mt-1">
                      {recoveryMode
                        ? 'Enter a recovery code'
                        : 'Two-factor verification'}
                    </h3>
                    <p className="text-xs text-[#446155] mt-1 leading-relaxed">
                      {recoveryMode
                        ? 'Enter one of the 10 single-use recovery codes you saved when setting up your account.'
                        : 'Open your authenticator app and enter the current 6-digit code for EcoMint Console.'}
                    </p>
                  </div>

                  {recoveryMode ? (
                    <div>
                      <label
                        htmlFor="recovery-code-field"
                        className="block text-xs font-semibold text-[#0C291E] mb-1.5"
                      >
                        Single-use recovery code
                      </label>
                      <input
                        id="recovery-code-field"
                        type="text"
                        value={recoveryCodeInput}
                        onChange={(e) => {
                          setRecoveryCodeInput(e.target.value);
                          setTwoFaError(null);
                        }}
                        placeholder="a1b2c3d4-e5f6a7b8"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] font-mono text-sm text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-[#0C291E] mb-2">
                        6-digit authenticator code
                      </label>
                      <SixDigitInput
                        idPrefix="signin-2fa"
                        digits={signIn2FaDigits}
                        onChange={(next) => {
                          setSignIn2FaDigits(next);
                          setTwoFaError(null);
                        }}
                        hasError={Boolean(twoFaError)}
                      />
                    </div>
                  )}

                  {twoFaError && (
                    <div className="rounded-xl bg-[#FDECEC] border border-[#F7C6C3] p-3 text-xs text-[#B42318] flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{twoFaError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[46px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold flex items-center justify-center gap-2 hover:brightness-95 transition-all"
                  >
                    <span>Verify &amp; open console</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <div className="border-t border-[#ECE8DD] pt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setRecoveryMode((m) => !m);
                        setTwoFaError(null);
                      }}
                      className="font-semibold text-[#0D7A52] hover:underline"
                    >
                      {recoveryMode
                        ? 'Use 6-digit authenticator code instead'
                        : 'Use a recovery code instead'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveScreen('signin')}
                      className="font-medium text-[#446155] hover:text-[#0C291E]"
                    >
                      Back to sign in
                    </button>
                  </div>
                </form>
              )}

              {/* ============================================================
                  5. ERROR STATES (WRONG PASSWORD, 15-MIN LOCK, SESSION ENDED)
                 ============================================================ */}
              {activeScreen === 'error-states' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F2EFE6]">
                    {(
                      [
                        {id: 'wrong-password', label: 'Wrong password'},
                        {id: 'rate-limit', label: 'Too many attempts'},
                        {id: 'session-ended', label: 'Session ended'},
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setErrorSubState(s.id);
                          if (s.id === 'rate-limit') {
                            setRateLimitSeconds(15 * 60 - 2);
                          }
                        }}
                        className={`flex-1 min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                          errorSubState === s.id
                            ? 'bg-white text-[#0C291E] shadow-xs'
                            : 'text-[#446155] hover:text-[#0C291E]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  {errorSubState === 'wrong-password' && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setErrorSubState('rate-limit');
                        setRateLimitSeconds(15 * 60 - 2);
                      }}
                      className="space-y-4"
                    >
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#0C291E]">
                          Sign in to EcoMint Console
                        </h3>
                        <p className="text-xs text-[#446155] mt-1">
                          Signing in as{' '}
                          <span className="font-semibold text-[#0C291E]">{email}</span>
                        </p>
                      </div>

                      <div
                        role="alert"
                        className="rounded-xl bg-[#FDECEC] border border-[#F7C6C3] p-3.5 text-xs text-[#B42318] flex items-start gap-2.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Wrong email or password</p>
                          <p className="mt-0.5">
                            Check your caps lock and try again. 2 attempts remaining before a 15-minute cooldown.
                          </p>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="err-pass-field"
                            className="text-xs font-semibold text-[#0C291E]"
                          >
                            Password
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setSignInSubMode('forgot');
                              setActiveScreen('signin');
                            }}
                            className="text-xs font-semibold text-[#0D7A52] hover:underline"
                          >
                            Forgot password?
                          </button>
                        </div>
                        <div className="relative">
                          <Lock
                            className="w-4 h-4 text-[#B42318] absolute left-3.5 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                          <input
                            id="err-pass-field"
                            type={showErrorPassword ? 'text' : 'password'}
                            value={errorPasswordField}
                            onChange={(e) => setErrorPasswordField(e.target.value)}
                            className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#FDECEC]/40 border border-[#B42318] text-sm text-[#0C291E] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowErrorPassword((v) => !v)}
                            aria-label={
                              showErrorPassword ? 'Hide password' : 'Show password'
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A7569]"
                          >
                            {showErrorPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full min-h-[46px] px-4 rounded-xl bg-[#0C291E] text-white text-sm font-bold hover:bg-[#163D2E] transition-colors"
                      >
                        Try sign in again
                      </button>
                    </form>
                  )}

                  {errorSubState === 'rate-limit' && (
                    <div className="space-y-4 py-1" role="alert">
                      <div className="w-11 h-11 rounded-xl bg-[#FDECEC] border border-[#F7C6C3] flex items-center justify-center text-[#B42318]">
                        <Lock className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#0C291E]">
                          Too many attempts, try again in 15 minutes
                        </h3>
                        <p className="text-xs text-[#446155] mt-1.5 leading-relaxed">
                          Sign-in for{' '}
                          <span className="font-semibold text-[#0C291E]">{email}</span>{' '}
                          is paused after 5 unsuccessful password or 2FA checks to protect Hub Ruaka payouts.
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 text-xs text-[#446155]">
                          <Clock className="w-4 h-4 text-[#8C5200]" aria-hidden="true" />
                          <span>Cooldown remaining</span>
                        </div>
                        <span className="font-mono text-base font-bold text-[#0C291E] tabular-nums">
                          {formatCountdown(rateLimitSeconds)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSignInSubMode('forgot');
                            setActiveScreen('signin');
                          }}
                          className="min-h-[44px] px-3 rounded-xl bg-[#0C291E] text-white text-xs font-bold hover:bg-[#163D2E] transition-colors"
                        >
                          Reset password
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveScreen('signin')}
                          className="min-h-[44px] px-3 rounded-xl border border-[#D4CEC2] bg-white text-xs font-semibold text-[#0C291E] hover:bg-[#FAF8F2] transition-colors"
                        >
                          Switch account
                        </button>
                      </div>
                    </div>
                  )}

                  {errorSubState === 'session-ended' && (
                    <div className="space-y-4 py-1" role="alert">
                      <div className="w-11 h-11 rounded-xl bg-[#FFF5DF] border border-[#F3D89A] flex items-center justify-center text-[#8C5200]">
                        <RefreshCw className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#0C291E]">
                          Your session ended
                        </h3>
                        <p className="text-xs text-[#446155] mt-1.5 leading-relaxed">
                          For security, EcoMint Operations Console signs you out after 30 minutes of inactivity or when your role permissions are updated.
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3.5 text-xs text-[#446155] space-y-1">
                        <div className="flex items-center justify-between">
                          <span>Last signed-in user</span>
                          <span className="font-mono font-semibold text-[#0C291E]">
                            {email}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Hub scope</span>
                          <span className="font-semibold text-[#0C291E]">
                            EcoMint Hub, Ruaka
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSignInSubMode('form');
                          setActiveScreen('signin');
                        }}
                        className="w-full min-h-[46px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold flex items-center justify-center gap-2 hover:brightness-95 transition-all"
                      >
                        <span>Sign in again</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
