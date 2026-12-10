import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormHelperText,
  IconButton,
  InputAdornment,
  LinearProgress,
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
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import TwoWheelerOutlinedIcon from '@mui/icons-material/TwoWheelerOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {EcoMintLogoMark, HeroCashTechIllustration} from '../EcoMintIllustrations';
import {DesignDirectionId} from '../DesignSystemPreview';
import {buildEcoMintMuiTheme} from '../../theme/ecoMintMuiTheme';

export type AuthScreenId =
  | 'splash'
  | 'signup'
  | 'verify-email'
  | 'add-phone'
  | 'verify-phone'
  | 'signin'
  | 'forgot-password'
  | 'rate-limit';

interface AuthFlowScreensProps {
  screen: AuthScreenId;
  onNavigate: (screen: AuthScreenId) => void;
  onCompleteAuth: () => void;
  onBecomeRider: () => void;
  direction?: DesignDirectionId;
}

function getPasswordStrength(pw: string): {
  value: number;
  color: 'error' | 'warning' | 'success';
  label: string;
  hint: string;
} {
  if (!pw) {
    return {
      value: 0,
      color: 'warning',
      label: 'Use 8+ characters',
      hint: 'Add a number or symbol so nobody can guess it.',
    };
  }
  const hasLength = pw.length >= 8;
  const hasNumber = /\d/.test(pw);
  const hasCaseOrSymbol = /[A-Z]/.test(pw) || /[^A-Za-z0-9]/.test(pw);

  const count = [hasLength, hasNumber, hasCaseOrSymbol].filter(Boolean).length;
  if (count <= 1) {
    return {
      value: 33,
      color: 'error',
      label: 'Weak',
      hint: 'Add at least 8 characters and a number.',
    };
  }
  if (count === 2) {
    return {
      value: 66,
      color: 'warning',
      label: 'Good',
      hint: 'Add a capital letter or symbol to make it stronger.',
    };
  }
  return {
    value: 100,
    color: 'success',
    label: 'Strong',
    hint: 'Strong password. Easy for you, hard to guess.',
  };
}

function MuiSixDigitBoxes({
  code,
  onChange,
  hasError,
  labelPrefix,
}: {
  code: string[];
  onChange: (next: string[]) => void;
  hasError?: boolean;
  labelPrefix: string;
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
          value={digit}
          error={hasError}
          onChange={(e) => handleDigit(idx, e.target.value)}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => handleKeyDown(idx, e)}
          inputProps={{
            maxLength: 6,
            inputMode: 'numeric',
            autoComplete: idx === 0 ? 'one-time-code' : 'off',
            'aria-label': `${labelPrefix} digit ${idx + 1}`,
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

export function AuthFlowScreens({
  screen,
  onNavigate,
  onCompleteAuth,
  onBecomeRider,
  direction = 'mint-ledger',
}: AuthFlowScreensProps) {
  const theme = useMemo(() => buildEcoMintMuiTheme(direction), [direction]);

  // Form states across flow
  const [fullName, setFullName] = useState('Wanjiru Kamau');
  const [email, setEmail] = useState('wanjiru@gmail.com');
  const [password, setPassword] = useState('GreenTech254');
  const [confirmPassword, setConfirmPassword] = useState('GreenTech254');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [signupError, setSignupError] = useState('');

  // Verify email state
  const [emailCode, setEmailCode] = useState<string[]>(['4', '8', '2', '9', '1', '5']);
  const [emailTimer, setEmailTimer] = useState(42);
  const [emailVerifyError, setEmailVerifyError] = useState('');
  const [emailAttempts, setEmailAttempts] = useState(0);

  // Add phone state
  const [phoneDigits, setPhoneDigits] = useState('712 345 678');
  const [phoneError, setPhoneError] = useState('');

  // Verify phone state
  const [smsCode, setSmsCode] = useState<string[]>(['7', '3', '1', '0', '4', '9']);
  const [smsTimer, setSmsTimer] = useState(38);
  const [smsVerifyError, setSmsVerifyError] = useState('');

  // Sign in state
  const [signInEmail, setSignInEmail] = useState('wanjiru@gmail.com');
  const [signInPassword, setSignInPassword] = useState('GreenTech254');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [signInError, setSignInError] = useState('');
  const [signInAttempts, setSignInAttempts] = useState(0);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('wanjiru@gmail.com');
  const [resetSent, setResetSent] = useState(false);

  // Calm rate-limit timer (15 minutes)
  const [lockSeconds, setLockSeconds] = useState(14 * 60 + 58);

  useEffect(() => {
    if (screen !== 'verify-email' || emailTimer <= 0) return;
    const t = window.setInterval(() => setEmailTimer((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [screen, emailTimer]);

  useEffect(() => {
    if (screen !== 'verify-phone' || smsTimer <= 0) return;
    const t = window.setInterval(() => setSmsTimer((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [screen, smsTimer]);

  useEffect(() => {
    if (screen !== 'rate-limit' || lockSeconds <= 0) return;
    const t = window.setInterval(() => setLockSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [screen, lockSeconds]);

  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const formattedPhone = `+254 ${phoneDigits.trim() || '712 345 678'}`;

  const formatMmSs = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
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
        {/* 1. SPLASH / WELCOME */}
        {screen === 'splash' && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%',
              p: 2.5,
            }}
          >
            <Box sx={{pt: 1.5, display: 'flex', alignItems: 'center', gap: 1.25}}>
              <EcoMintLogoMark className="w-9 h-9" />
              <Typography variant="h5" sx={{letterSpacing: '-0.02em'}}>
                EcoMint
              </Typography>
            </Box>

            <Box sx={{my: 'auto', py: 2}}>
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  mb: 3,
                  borderRadius: 4,
                  bgcolor: '#E6F7EF',
                  borderColor: '#C6EEDB',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <HeroCashTechIllustration className="w-40 h-32" />
              </Paper>

              <Typography variant="h4" sx={{fontSize: '1.75rem', lineHeight: 1.15}}>
                Old tech. Fresh cash. Green Kenya.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{mt: 1.25, lineHeight: 1.6}}>
                Turn dead phones, laptops, and appliances into M-Pesa. Free doorstep pickup on Wednesdays and Saturdays.
              </Typography>
            </Box>

            <Stack spacing={1.25}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={() => onNavigate('signup')}
              >
                Get started
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                fullWidth
                sx={{bgcolor: 'background.paper'}}
                onClick={() => onNavigate('signin')}
              >
                I have an account
              </Button>
              <Box sx={{display: 'flex', justifyContent: 'center'}}>
                <Button
                  variant="text"
                  color="secondary"
                  size="small"
                  startIcon={<TwoWheelerOutlinedIcon />}
                  onClick={onBecomeRider}
                  sx={{textDecoration: 'underline', textUnderlineOffset: '4px'}}
                >
                  Become a Rider
                </Button>
              </Box>
            </Stack>
          </Box>
        )}

        {/* 2. SIGN UP */}
        {screen === 'signup' && (
          <Box
            component="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              if (!fullName.trim()) {
                setSignupError('Enter your name so your rider knows who to ask for.');
                return;
              }
              if (!email.includes('@')) {
                setSignupError('Enter a valid email address.');
                return;
              }
              if (password.length < 8) {
                setSignupError('Use at least 8 characters for your password.');
                return;
              }
              if (password !== confirmPassword) {
                setSignupError('Passwords do not match. Check both fields.');
                return;
              }
              if (!acceptedTerms) {
                setSignupError('Accept the Terms and Privacy Notice to continue.');
                return;
              }
              setSignupError('');
              setEmailTimer(45);
              onNavigate('verify-email');
            }}
            sx={{display: 'flex', flexDirection: 'column', height: '100%'}}
          >
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back to welcome"
                  onClick={() => onNavigate('splash')}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                    Create account
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Step 1 of 4 · Your details
                  </Typography>
                </Box>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              <Stack spacing={2.25}>
                {signupError ? (
                  <Alert severity="error" sx={{borderRadius: 3}}>
                    {signupError}
                  </Alert>
                ) : null}

                <TextField
                  label="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Wanjiru Kamau"
                  fullWidth
                />

                <TextField
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="wanjiru@gmail.com"
                  fullWidth
                />

                <Box>
                  <TextField
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    fullWidth
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              onClick={() => setShowPassword((v) => !v)}
                              edge="end"
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                  <Box sx={{mt: 1.25}}>
                    <LinearProgress
                      variant="determinate"
                      value={strength.value}
                      color={strength.color}
                      sx={{height: 6, borderRadius: 3, bgcolor: '#E5E0D5'}}
                    />
                    <FormHelperText sx={{mx: 0, mt: 0.75, color: 'text.secondary'}}>
                      <strong style={{color: '#0C291E'}}>{strength.label}:</strong> {strength.hint}
                    </FormHelperText>
                  </Box>
                </Box>

                <TextField
                  label="Confirm password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={Boolean(confirmPassword) && confirmPassword !== password}
                  helperText={
                    confirmPassword && confirmPassword !== password
                      ? 'Passwords do not match yet.'
                      : confirmPassword && confirmPassword === password
                      ? 'Passwords match.'
                      : 'Re-enter your password to be sure.'
                  }
                  fullWidth
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                            onClick={() => setShowConfirmPassword((v) => !v)}
                            edge="end"
                          >
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Paper variant="outlined" sx={{p: 1.5, borderRadius: 3}}>
                  <FormControlLabel
                    sx={{alignItems: 'flex-start', m: 0}}
                    control={
                      <Checkbox
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        color="success"
                        sx={{p: 1, mr: 0.5}}
                      />
                    }
                    label={
                      <Typography variant="caption" color="text.secondary" sx={{pt: 0.75, display: 'block', lineHeight: 1.5}}>
                        I accept the{' '}
                        <Box component="span" sx={{fontWeight: 700, textDecoration: 'underline', color: 'text.primary'}}>
                          EcoMint Terms
                        </Box>{' '}
                        and{' '}
                        <Box component="span" sx={{fontWeight: 700, textDecoration: 'underline', color: 'text.primary'}}>
                          Privacy Notice
                        </Box>
                        .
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
              <Button type="submit" variant="contained" color="primary" fullWidth>
                Continue
              </Button>
            </Paper>
          </Box>
        )}

        {/* 3. VERIFY EMAIL */}
        {screen === 'verify-email' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back to sign up"
                  onClick={() => onNavigate('signup')}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                    Verify email
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Step 2 of 4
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
                  <MarkEmailReadOutlinedIcon />
                </Box>

                <Box>
                  <Typography variant="h5">Check your inbox</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                    We sent a 6-digit code to{' '}
                    <Box component="strong" sx={{color: 'text.primary'}}>
                      {email || 'wanjiru@gmail.com'}
                    </Box>
                    .
                  </Typography>
                </Box>

                <MuiSixDigitBoxes
                  code={emailCode}
                  onChange={(next) => {
                    setEmailCode(next);
                    setEmailVerifyError('');
                  }}
                  hasError={Boolean(emailVerifyError)}
                  labelPrefix="Email verification code"
                />

                {emailVerifyError ? (
                  <Alert severity="error" sx={{borderRadius: 3}}>
                    {emailVerifyError}
                  </Alert>
                ) : null}

                <Box>
                  {emailTimer > 0 ? (
                    <Typography variant="caption" color="text.secondary" sx={{fontVariantNumeric: 'tabular-nums'}}>
                      Resend code in <strong>{formatMmSs(emailTimer)}</strong>
                    </Typography>
                  ) : (
                    <Button
                      variant="text"
                      color="secondary"
                      size="small"
                      startIcon={<RefreshIcon />}
                      onClick={() => setEmailTimer(45)}
                      sx={{px: 0}}
                    >
                      Resend email code
                    </Button>
                  )}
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
                  if (emailCode.filter(Boolean).length < 6) {
                    const nextAttempts = emailAttempts + 1;
                    setEmailAttempts(nextAttempts);
                    if (nextAttempts >= 3) {
                      onNavigate('rate-limit');
                      return;
                    }
                    setEmailVerifyError('Enter all 6 digits from your email.');
                    return;
                  }
                  setEmailVerifyError('');
                  onNavigate('add-phone');
                }}
              >
                Verify email
              </Button>
            </Paper>
          </Box>
        )}

        {/* 4. ADD PHONE */}
        {screen === 'add-phone' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back to email verification"
                  onClick={() => onNavigate('verify-email')}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                    Add phone number
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Step 3 of 4
                  </Typography>
                </Box>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              <Stack spacing={2.5}>
                <Box>
                  <Typography variant="h5">Where should we send M-Pesa?</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                    Used for M-Pesa payouts and so your rider can call you. Family members can share one number.
                  </Typography>
                </Box>

                <TextField
                  label="Kenya mobile number"
                  type="tel"
                  value={phoneDigits}
                  error={Boolean(phoneError)}
                  onChange={(e) => {
                    setPhoneDigits(e.target.value);
                    setPhoneError('');
                  }}
                  placeholder="712 345 678"
                  helperText={phoneError || 'Example: +254 712 345 678'}
                  fullWidth
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography
                            sx={{
                              fontFamily: '"JetBrains Mono", monospace',
                              fontWeight: 700,
                              color: 'text.primary',
                              pr: 1,
                              borderRight: '1px solid',
                              borderColor: 'divider',
                            }}
                          >
                            +254
                          </Typography>
                        </InputAdornment>
                      ),
                      sx: {
                        fontFamily: '"JetBrains Mono", monospace',
                        fontWeight: 600,
                      },
                    },
                  }}
                />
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
                  if (phoneDigits.replace(/\D/g, '').length < 9) {
                    setPhoneError('Enter a valid 9-digit number after +254.');
                    return;
                  }
                  setPhoneError('');
                  setSmsTimer(40);
                  onNavigate('verify-phone');
                }}
              >
                Send SMS code
              </Button>
            </Paper>
          </Box>
        )}

        {/* 5. VERIFY PHONE */}
        {screen === 'verify-phone' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back to add phone"
                  onClick={() => onNavigate('add-phone')}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                    Verify phone
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Step 4 of 4
                  </Typography>
                </Box>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="h5">Enter SMS code</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                    We sent a 6-digit SMS code to{' '}
                    <Box
                      component="strong"
                      sx={{fontFamily: '"JetBrains Mono", monospace', color: 'text.primary'}}
                    >
                      {formattedPhone}
                    </Box>
                    .
                  </Typography>
                  <Button
                    variant="text"
                    color="secondary"
                    size="small"
                    onClick={() => onNavigate('add-phone')}
                    sx={{px: 0, mt: 0.5, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                  >
                    Wrong number?
                  </Button>
                </Box>

                <MuiSixDigitBoxes
                  code={smsCode}
                  onChange={(next) => {
                    setSmsCode(next);
                    setSmsVerifyError('');
                  }}
                  hasError={Boolean(smsVerifyError)}
                  labelPrefix="SMS code"
                />

                {smsVerifyError ? (
                  <Alert severity="error" sx={{borderRadius: 3}}>
                    {smsVerifyError}
                  </Alert>
                ) : null}

                <Box>
                  {smsTimer > 0 ? (
                    <Typography variant="caption" color="text.secondary" sx={{fontVariantNumeric: 'tabular-nums'}}>
                      Resend SMS in <strong>{formatMmSs(smsTimer)}</strong>
                    </Typography>
                  ) : (
                    <Button
                      variant="text"
                      color="secondary"
                      size="small"
                      startIcon={<RefreshIcon />}
                      onClick={() => setSmsTimer(40)}
                      sx={{px: 0}}
                    >
                      Resend SMS code
                    </Button>
                  )}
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
                startIcon={<CheckIcon />}
                onClick={() => {
                  if (smsCode.filter(Boolean).length < 6) {
                    setSmsVerifyError('Enter all 6 digits from the SMS.');
                    return;
                  }
                  setSmsVerifyError('');
                  onCompleteAuth();
                }}
              >
                Verify &amp; open EcoMint
              </Button>
            </Paper>
          </Box>
        )}

        {/* 6. SIGN IN */}
        {screen === 'signin' && (
          <Box
            component="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              if (!signInEmail.includes('@') || !signInPassword) {
                const next = signInAttempts + 1;
                setSignInAttempts(next);
                if (next >= 3) {
                  onNavigate('rate-limit');
                  return;
                }
                setSignInError('Check your email and password and try again.');
                return;
              }
              setSignInError('');
              onCompleteAuth();
            }}
            sx={{display: 'flex', flexDirection: 'column', height: '100%'}}
          >
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back to welcome"
                  onClick={() => onNavigate('splash')}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="subtitle1" sx={{fontWeight: 700}}>
                  Sign in
                </Typography>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              <Stack spacing={2.25}>
                <Box>
                  <Typography variant="h5">Welcome back</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{mt: 0.5}}>
                    Sign in to track your pickups and My Wallet.
                  </Typography>
                </Box>

                {signInError ? (
                  <Alert severity="error" sx={{borderRadius: 3}}>
                    {signInError}
                  </Alert>
                ) : null}

                <TextField
                  label="Email address"
                  type="email"
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  fullWidth
                />

                <TextField
                  label="Password"
                  type={showSignInPassword ? 'text' : 'password'}
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  fullWidth
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowSignInPassword((v) => !v)}
                            edge="end"
                          >
                            {showSignInPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <Button
                    variant="text"
                    color="secondary"
                    size="small"
                    onClick={() => {
                      setResetSent(false);
                      onNavigate('forgot-password');
                    }}
                    sx={{px: 0, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                  >
                    Forgot password?
                  </Button>
                  <Button
                    variant="text"
                    color="secondary"
                    size="small"
                    onClick={() => onNavigate('rate-limit')}
                    sx={{color: 'text.secondary'}}
                  >
                    Test pause state
                  </Button>
                </Box>
              </Stack>
            </Box>

            <Paper
              square
              elevation={0}
              sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
            >
              <Button type="submit" variant="contained" color="primary" fullWidth>
                Sign in
              </Button>
            </Paper>
          </Box>
        )}

        {/* 7. FORGOT PASSWORD */}
        {screen === 'forgot-password' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back to sign in"
                  onClick={() => {
                    setResetSent(false);
                    onNavigate('signin');
                  }}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="subtitle1" sx={{fontWeight: 700}}>
                  Reset password
                </Typography>
              </Toolbar>
            </AppBar>

            <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2.5}}>
              {!resetSent ? (
                <Stack spacing={2.5}>
                  <Box>
                    <Typography variant="h5">Forgot your password?</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                      Enter your email address and we will send password reset instructions.
                    </Typography>
                  </Box>
                  <TextField
                    label="Email address"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    fullWidth
                  />
                </Stack>
              ) : (
                <Paper variant="outlined" sx={{p: 3, borderRadius: 4}}>
                  <Stack spacing={2}>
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
                      <MarkEmailReadOutlinedIcon />
                    </Box>
                    <Typography variant="h5">Check your email</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{lineHeight: 1.6}}>
                      If an EcoMint account matches{' '}
                      <Box component="strong" sx={{color: 'text.primary'}}>
                        {resetEmail || 'that email'}
                      </Box>
                      , we sent a link to reset your password.
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{lineHeight: 1.5}}>
                      Look in your spam or promotions folder if it does not arrive within two minutes.
                    </Typography>
                  </Stack>
                </Paper>
              )}
            </Box>

            <Paper
              square
              elevation={0}
              sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
            >
              {!resetSent ? (
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  onClick={() => setResetSent(true)}
                >
                  Send reset link
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color="secondary"
                  fullWidth
                  onClick={() => {
                    setResetSent(false);
                    onNavigate('signin');
                  }}
                >
                  Back to sign in
                </Button>
              )}
            </Paper>
          </Box>
        )}

        {/* 8. CALM ERROR STATE (Rate Limit) */}
        {screen === 'rate-limit' && (
          <Box sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
            <AppBar position="sticky">
              <Toolbar sx={{minHeight: 56, px: 1, gap: 1}}>
                <IconButton
                  aria-label="Back to sign in"
                  onClick={() => onNavigate('signin')}
                  edge="start"
                >
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="subtitle1" sx={{fontWeight: 700}}>
                  Short pause
                </Typography>
              </Toolbar>
            </AppBar>

            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                p: 2.5,
              }}
            >
              <Paper variant="outlined" sx={{p: 3, borderRadius: 4}}>
                <Stack spacing={2.25}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 3,
                      bgcolor: '#F2EFE6',
                      color: 'text.secondary',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <AccessTimeOutlinedIcon />
                  </Box>

                  <Box>
                    <Typography variant="h6" sx={{fontSize: '1.2rem', lineHeight: 1.3}}>
                      Too many attempts. Try again in 15 minutes.
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{mt: 1.25, lineHeight: 1.6}}>
                      We paused sign-in and code checks for a short break so nobody else can access your account.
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
                      Ready again in
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 700,
                        fontFamily: '"JetBrains Mono", monospace',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatMmSs(lockSeconds)}
                    </Typography>
                  </Paper>

                  <Box sx={{display: 'flex', alignItems: 'flex-start', gap: 1}}>
                    <ShieldOutlinedIcon sx={{fontSize: 18, color: 'success.main', mt: 0.25}} />
                    <Typography variant="caption" color="text.secondary" sx={{lineHeight: 1.5}}>
                      Your scheduled pickups and M-Pesa wallet balance are safe.
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Box>

            <Paper
              square
              elevation={0}
              sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
            >
              <Button
                variant="contained"
                color="secondary"
                fullWidth
                onClick={() => {
                  setSignInAttempts(0);
                  setEmailAttempts(0);
                  onNavigate('splash');
                }}
              >
                Back to welcome
              </Button>
            </Paper>
          </Box>
        )}
      </Box>
    </ThemeProvider>
  );
}
