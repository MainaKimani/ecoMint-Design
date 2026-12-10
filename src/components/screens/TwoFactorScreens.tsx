import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  OutlinedInput,
  Paper,
  Stack,
  TextField,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import QrCode2OutlinedIcon from '@mui/icons-material/QrCode2Outlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import {DesignDirectionId} from '../DesignSystemPreview';
import {buildEcoMintMuiTheme} from '../../theme/ecoMintMuiTheme';

export type TwoFactorScreenId =
  | 'setup-qr'
  | 'confirm-code'
  | 'recovery-codes'
  | 'signin-2fa'
  | 'error-lockout';

interface TwoFactorScreensProps {
  screen: TwoFactorScreenId;
  roleLabel: 'Admin' | 'Hub Lead';
  accountName: string;
  onNavigate: (screen: TwoFactorScreenId) => void;
  onComplete2FA: () => void;
  onBackToPassword: () => void;
  direction?: DesignDirectionId;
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

function AuthenticatorQrGraphic() {
  // Deterministic clean geometric QR matrix visual for authenticator setup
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
      className="w-40 h-40"
      role="img"
      aria-label="Authenticator setup QR code"
    >
      <rect width={size} height={size} fill="#FFFFFF" />
      {pattern.map((bit, idx) => {
        if (!bit) return null;
        const x = idx % size;
        const y = Math.floor(idx / size);
        return <rect key={idx} x={x} y={y} width={1} height={1} fill="#0C291E" />;
      })}
    </svg>
  );
}

function TotpSixDigitBoxes({
  code,
  onChange,
  hasError,
  disabled,
}: {
  code: string[];
  onChange: (next: string[]) => void;
  hasError?: boolean;
  disabled?: boolean;
}) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleDigit = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...code];
      next[idx] = '';
      onChange(next);
      return;
    }
    if (cleaned.length > 1) {
      const digits = cleaned.slice(0, 6).split('');
      const next = Array.from({length: 6}, (_, i) => digits[i] || '');
      onChange(next);
      inputRefs.current[Math.min(5, digits.length - 1)]?.focus();
      return;
    }
    const next = [...code];
    next[idx] = cleaned;
    onChange(next);
    if (idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
        gap: 1,
      }}
    >
      {code.map((digit, idx) => (
        <OutlinedInput
          key={idx}
          inputRef={(el) => {
            inputRefs.current[idx] = el;
          }}
          disabled={disabled}
          value={digit}
          error={hasError}
          onChange={(e) => handleDigit(idx, e.target.value)}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => handleKeyDown(idx, e)}
          inputProps={{
            maxLength: 6,
            inputMode: 'numeric',
            autoComplete: idx === 0 ? 'one-time-code' : 'off',
            'aria-label': `Authenticator digit ${idx + 1}`,
            style: {
              textAlign: 'center',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '1.125rem',
              fontWeight: 700,
              padding: '12px 0',
            },
          }}
        />
      ))}
    </Box>
  );
}

export function TwoFactorScreens({
  screen,
  roleLabel,
  accountName,
  onNavigate,
  onComplete2FA,
  onBackToPassword,
  direction = 'mint-ledger',
}: TwoFactorScreensProps) {
  const theme = useMemo(() => buildEcoMintMuiTheme(direction), [direction]);

  // Setup QR state
  const [showSetupKey, setShowSetupKey] = useState(false);
  const [keyCopied, setKeyCopied] = useState(false);

  // Confirm 6-digit code state (first-time setup)
  const [confirmDigits, setConfirmDigits] = useState<string[]>(['3', '1', '8', '4', '9', '2']);
  const [confirmError, setConfirmError] = useState('');

  // Recovery codes state
  const [savedConfirmed, setSavedConfirmed] = useState(false);
  const [codesCopied, setCodesCopied] = useState(false);
  const [codesDownloaded, setCodesDownloaded] = useState(false);

  // Later sign-in 2FA state
  const [signInDigits, setSignInDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [useRecoveryMode, setUseRecoveryMode] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState('');
  const [wrongCount, setWrongCount] = useState(0);
  const [inlineError, setInlineError] = useState('');

  // 30-second countdown error screen
  const [waitSeconds, setWaitSeconds] = useState(30);

  useEffect(() => {
    if (screen !== 'error-lockout' || waitSeconds <= 0) return;
    const t = window.setInterval(() => setWaitSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [screen, waitSeconds]);

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(SETUP_KEY.replace(/\s+/g, ''));
    } catch {
      // Clipboard may be restricted in iframe; UI still confirms copy
    }
    setKeyCopied(true);
    window.setTimeout(() => setKeyCopied(false), 2500);
  };

  const handleCopyCodes = async () => {
    const content = RECOVERY_CODES.join('\n');
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Fallback gracefully
    }
    setCodesCopied(true);
    window.setTimeout(() => setCodesCopied(false), 2500);
  };

  const handleDownloadCodes = () => {
    const text = [
      'EcoMint Two-Factor Recovery Codes',
      `Account: ${accountName} (${roleLabel})`,
      'Each code can be used once if you lose your authenticator app.',
      '',
      ...RECOVERY_CODES,
    ].join('\n');
    const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ecomint-recovery-codes.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setCodesDownloaded(true);
  };

  const handleVerifySignInCode = () => {
    if (useRecoveryMode) {
      const normalized = recoveryInput.trim().toLowerCase();
      if (RECOVERY_CODES.includes(normalized)) {
        setInlineError('');
        setWrongCount(0);
        onComplete2FA();
        return;
      }
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (nextWrong >= 3) {
        setWaitSeconds(30);
        onNavigate('error-lockout');
        return;
      }
      setInlineError('That recovery code was not recognised. Check the letters and hyphen.');
      return;
    }

    const joined = signInDigits.join('');
    if (joined.length < 6 || joined === '000000') {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (nextWrong >= 3) {
        setWaitSeconds(30);
        onNavigate('error-lockout');
        return;
      }
      setInlineError(
        `Wrong code. Check your authenticator app and try again (${3 - nextWrong} ${
          3 - nextWrong === 1 ? 'try' : 'tries'
        } left).`
      );
      return;
    }

    setInlineError('');
    setWrongCount(0);
    onComplete2FA();
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          bgcolor: 'background.default',
          color: 'text.primary',
        }}
      >
        {/* 1. FIRST TIME SETUP: Protect your account + QR + setup key */}
        {screen === 'setup-qr' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton aria-label="Back" onClick={onBackToPassword} edge="start">
                  <ArrowBackIcon />
                </IconButton>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                    Two-factor setup
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {roleLabel} · {accountName}
                  </Typography>
                </Box>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              <Stack spacing={2.25}>
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5}}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 3,
                      bgcolor: '#E6F7EF',
                      color: '#0D7A52',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <VerifiedUserOutlinedIcon />
                  </Box>
                  <Box>
                    <Typography variant="h6" sx={{lineHeight: 1.2}}>
                      Protect your account
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Required before approving M-Pesa payouts
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.6}}>
                  {roleLabel} accounts approve payouts and hub clearances. Scan this QR code in Google Authenticator, Authy, or 1Password so only you can sign in.
                </Typography>

                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    borderRadius: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  <AuthenticatorQrGraphic />
                  <Typography variant="caption" color="text.secondary" sx={{textAlign: 'center'}}>
                    Account: <strong style={{color: '#0C291E'}}>{accountName}</strong>
                  </Typography>
                </Paper>

                {/* Can't scan? Copy setup key */}
                <Box>
                  <Button
                    variant="text"
                    color="secondary"
                    size="small"
                    startIcon={<QrCode2OutlinedIcon />}
                    onClick={() => setShowSetupKey((v) => !v)}
                    sx={{px: 0, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                  >
                    {showSetupKey ? 'Hide setup key' : "Can't scan? Copy setup key"}
                  </Button>

                  {showSetupKey ? (
                    <Paper
                      variant="outlined"
                      sx={{
                        mt: 1,
                        p: 1.5,
                        borderRadius: 3,
                        bgcolor: 'background.paper',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: '"JetBrains Mono", monospace',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          wordBreak: 'break-all',
                        }}
                      >
                        {SETUP_KEY}
                      </Typography>
                      <Button
                        variant="outlined"
                        color="secondary"
                        size="small"
                        startIcon={keyCopied ? <CheckIcon /> : <ContentCopyOutlinedIcon />}
                        onClick={handleCopyKey}
                        sx={{minHeight: 40, flexShrink: 0}}
                      >
                        {keyCopied ? 'Copied' : 'Copy'}
                      </Button>
                    </Paper>
                  ) : null}
                </Box>
              </Stack>
            </Box>

            <Paper
              square
              elevation={0}
              sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
            >
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={() => {
                  setConfirmError('');
                  onNavigate('confirm-code');
                }}
              >
                Next: enter 6-digit code
              </Button>
            </Paper>
          </Box>
        )}

        {/* 2. CONFIRM FIRST-TIME CODE */}
        {screen === 'confirm-code' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back to QR code"
                  onClick={() => onNavigate('setup-qr')}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                    Confirm authenticator
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Step 2 of 3
                  </Typography>
                </Box>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              <Stack spacing={2.5}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    bgcolor: '#E6F7EF',
                    color: '#0D7A52',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <LockOutlinedIcon />
                </Box>

                <Box>
                  <Typography variant="h5">Confirm your 6-digit code</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                    Enter the 6-digit code shown in your authenticator app for EcoMint.
                  </Typography>
                </Box>

                <TotpSixDigitBoxes
                  code={confirmDigits}
                  onChange={(next) => {
                    setConfirmDigits(next);
                    setConfirmError('');
                  }}
                  hasError={Boolean(confirmError)}
                />

                {confirmError ? (
                  <Alert severity="error" sx={{borderRadius: 3}}>
                    {confirmError}
                  </Alert>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    Tip: codes refresh every 30 seconds. Entering <strong style={{fontFamily: '"JetBrains Mono", monospace'}}>000000</strong> previews a wrong-code check.
                  </Typography>
                )}
              </Stack>
            </Box>

            <Paper
              square
              elevation={0}
              sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
            >
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={() => {
                  const joined = confirmDigits.join('');
                  if (joined.length < 6 || joined === '000000') {
                    setConfirmError('That code did not match. Wait for the next code and try again.');
                    return;
                  }
                  setConfirmError('');
                  onNavigate('recovery-codes');
                }}
              >
                Verify &amp; turn on 2FA
              </Button>
            </Paper>
          </Box>
        )}

        {/* 3. RECOVERY CODES (10 codes shown once) */}
        {screen === 'recovery-codes' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back"
                  onClick={() => onNavigate('confirm-code')}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                    Save recovery codes
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Step 3 of 3 · Shown once
                  </Typography>
                </Box>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="h6">Keep these 10 backup codes safe</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{mt: 0.75, lineHeight: 1.55}}>
                    If you lose or replace your phone, each code lets you sign in once. We only show them now.
                  </Typography>
                </Box>

                {/* 10 Codes Grid */}
                <Paper variant="outlined" sx={{p: 2, borderRadius: 3}}>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: 1,
                    }}
                  >
                    {RECOVERY_CODES.map((code, index) => (
                      <Box
                        key={code}
                        sx={{
                          px: 1,
                          py: 0.75,
                          borderRadius: 1.5,
                          bgcolor: 'background.default',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.75,
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{fontFamily: '"JetBrains Mono", monospace', fontSize: '0.65rem', minWidth: 14}}
                        >
                          {index + 1}.
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            fontFamily: '"JetBrains Mono", monospace',
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            letterSpacing: '-0.02em',
                          }}
                        >
                          {code}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Paper>

                {/* Copy & Download */}
                <Box sx={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25}}>
                  <Button
                    variant="outlined"
                    color="secondary"
                    startIcon={codesCopied ? <CheckIcon /> : <ContentCopyOutlinedIcon />}
                    onClick={handleCopyCodes}
                    sx={{bgcolor: 'background.paper'}}
                  >
                    {codesCopied ? 'Copied' : 'Copy'}
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    startIcon={codesDownloaded ? <CheckIcon /> : <DownloadOutlinedIcon />}
                    onClick={handleDownloadCodes}
                    sx={{bgcolor: 'background.paper'}}
                  >
                    {codesDownloaded ? 'Saved .txt' : 'Download'}
                  </Button>
                </Box>

                {/* Required Checkbox */}
                <Paper variant="outlined" sx={{p: 1.25, borderRadius: 3}}>
                  <FormControlLabel
                    sx={{m: 0, width: '100%'}}
                    control={
                      <Checkbox
                        checked={savedConfirmed}
                        onChange={(e) => setSavedConfirmed(e.target.checked)}
                        color="success"
                        sx={{p: 1, mr: 0.5}}
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{fontWeight: 600, fontSize: '0.82rem'}}>
                        I've saved these somewhere safe
                      </Typography>
                    }
                  />
                </Paper>
              </Stack>
            </Box>

            <Paper
              square
              elevation={0}
              sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
            >
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={!savedConfirmed}
                onClick={onComplete2FA}
              >
                Continue to {roleLabel} desk
              </Button>
            </Paper>
          </Box>
        )}

        {/* 4. LATER SIGN-INS */}
        {screen === 'signin-2fa' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton aria-label="Back to password" onClick={onBackToPassword} edge="start">
                  <ArrowBackIcon />
                </IconButton>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                    Two-factor check
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {roleLabel} · {accountName}
                  </Typography>
                </Box>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              <Stack spacing={2.5}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    bgcolor: '#E6F7EF',
                    color: '#0D7A52',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {useRecoveryMode ? <KeyOutlinedIcon /> : <VerifiedUserOutlinedIcon />}
                </Box>

                <Box>
                  <Typography variant="h5">
                    {useRecoveryMode
                      ? 'Enter a recovery code'
                      : 'Enter the code from your authenticator app'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                    {useRecoveryMode
                      ? 'Use one of your saved 16-character backup codes (each works once).'
                      : 'This protects EcoMint payouts and hub clearances.'}
                  </Typography>
                </Box>

                {useRecoveryMode ? (
                  <TextField
                    label="Recovery code"
                    placeholder="a1b2c3d4-e5f6a7b8"
                    value={recoveryInput}
                    error={Boolean(inlineError)}
                    onChange={(e) => {
                      setRecoveryInput(e.target.value);
                      setInlineError('');
                    }}
                    fullWidth
                    slotProps={{
                      input: {
                        sx: {
                          fontFamily: '"JetBrains Mono", monospace',
                          fontWeight: 600,
                        },
                      },
                    }}
                  />
                ) : (
                  <TotpSixDigitBoxes
                    code={signInDigits}
                    onChange={(next) => {
                      setSignInDigits(next);
                      setInlineError('');
                    }}
                    hasError={Boolean(inlineError)}
                  />
                )}

                {inlineError ? (
                  <Alert severity="warning" sx={{borderRadius: 3}}>
                    {inlineError}
                  </Alert>
                ) : null}

                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <Button
                    variant="text"
                    color="secondary"
                    size="small"
                    onClick={() => {
                      setUseRecoveryMode((v) => !v);
                      setInlineError('');
                    }}
                    sx={{px: 0, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                  >
                    {useRecoveryMode
                      ? 'Use authenticator code instead'
                      : 'Use a recovery code instead'}
                  </Button>
                </Box>
              </Stack>
            </Box>

            <Paper
              square
              elevation={0}
              sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
            >
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={handleVerifySignInCode}
              >
                Verify &amp; sign in
              </Button>
            </Paper>
          </Box>
        )}

        {/* 5. ERROR: Wrong code & Too many wrong codes, wait 30 seconds */}
        {screen === 'error-lockout' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back"
                  onClick={() => onNavigate('signin-2fa')}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                    Two-factor check
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {roleLabel} · {accountName}
                  </Typography>
                </Box>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              <Stack spacing={2.25}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    borderRadius: 4,
                    bgcolor: 'background.paper',
                  }}
                >
                  <Stack spacing={2}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 3,
                        bgcolor: '#FFF5D6',
                        color: '#8C5200',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <AccessTimeOutlinedIcon />
                    </Box>

                    <Box>
                      <Typography variant="h6" sx={{lineHeight: 1.25}}>
                        {waitSeconds > 0
                          ? 'Too many wrong codes, wait 30 seconds'
                          : 'You can try a new code now'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                        We paused code entry for a few seconds after repeated wrong codes. This protects EcoMint payouts and hub clearances.
                      </Typography>
                    </Box>

                    <Paper
                      variant="outlined"
                      sx={{
                        px: 2,
                        py: 1.5,
                        borderRadius: 3,
                        bgcolor: 'background.default',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{fontWeight: 600}}>
                        {waitSeconds > 0 ? 'Try again in' : 'Ready'}
                      </Typography>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 700,
                          fontFamily: '"JetBrains Mono", monospace',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        0:{String(waitSeconds).padStart(2, '0')}
                      </Typography>
                    </Paper>
                  </Stack>
                </Paper>

                {/* Disabled code boxes while waiting */}
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 1}}>
                    Authenticator code (locked during countdown)
                  </Typography>
                  <TotpSixDigitBoxes
                    code={['9', '9', '1', '0', '4', '2']}
                    onChange={() => {}}
                    hasError={waitSeconds > 0}
                    disabled={waitSeconds > 0}
                  />
                </Box>
              </Stack>
            </Box>

            <Paper
              square
              elevation={0}
              sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
            >
              <Stack spacing={1}>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={waitSeconds > 0}
                  onClick={() => {
                    setWrongCount(0);
                    setInlineError('');
                    onNavigate('signin-2fa');
                  }}
                >
                  {waitSeconds > 0 ? `Wait ${waitSeconds}s…` : 'Try code again'}
                </Button>
                <Button
                  variant="text"
                  color="secondary"
                  size="small"
                  onClick={() => {
                    setUseRecoveryMode(true);
                    setWrongCount(0);
                    setInlineError('');
                    onNavigate('signin-2fa');
                  }}
                  sx={{textDecoration: 'underline', textUnderlineOffset: '4px'}}
                >
                  Use a recovery code instead
                </Button>
              </Stack>
            </Paper>
          </Box>
        )}
      </Box>
    </ThemeProvider>
  );
}
