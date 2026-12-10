import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import FaceOutlinedIcon from '@mui/icons-material/FaceOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import ReplayOutlinedIcon from '@mui/icons-material/ReplayOutlined';
import ScaleOutlinedIcon from '@mui/icons-material/ScaleOutlined';
import TwoWheelerOutlinedIcon from '@mui/icons-material/TwoWheelerOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import {
  RiderApplicationStepId,
  ScreenStateMode,
} from '../../types/ecomint';
import {buildEcoMintMuiTheme} from '../../theme/ecoMintMuiTheme';
import {DesignDirectionId} from '../DesignSystemPreview';
import {BodaRiderIllustration} from '../EcoMintIllustrations';
import {OfflineBanner} from '../StateViews';

interface RiderApplicationFlowProps {
  direction?: DesignDirectionId;
  stateMode: ScreenStateMode;
  activeStepOverride?: RiderApplicationStepId;
  onStepChange?: (step: RiderApplicationStepId) => void;
  onExitToAuth?: () => void;
  onCompleteOnboarding: () => void;
}

type DocSlotKey = 'idFront' | 'idBack' | 'licence' | 'selfie';
type DocStatus = 'empty' | 'clear' | 'blurry';

interface DocUploadState {
  status: DocStatus;
  fileName?: string;
  previewUrl?: string;
  errorText?: string;
}

const NAIROBI_ZONES = [
  'Ruaka',
  'Westlands',
  'Kasarani',
  'Embakasi',
  'Rongai',
  'Kileleshwa',
];

const KIN_RELATIONS = ['Spouse', 'Parent', 'Sibling', 'Relative'];

const TRAINING_ITEMS = [
  {
    id: 'weigh',
    title: 'Weigh phones & bulk bags accurately',
    detail: 'Use your EcoMint digital hanging scale at the gate in front of the seller.',
  },
  {
    id: 'qr',
    title: 'Stick a matching QR tag on each item',
    detail: 'Scan or enter the tag code before moving items onto your boda-boda.',
  },
  {
    id: 'price',
    title: 'Get seller approval for condition changes',
    detail: 'If a gadget will not power on, wait for the seller to accept the updated KES offer.',
  },
  {
    id: 'code',
    title: 'Collect the 4-digit pickup code last',
    detail: 'Only enter the seller’s code after they agree to the final handover summary.',
  },
];

function DocumentPreviewGraphic({
  slot,
  blurry,
}: {
  slot: DocSlotKey;
  blurry: boolean;
}) {
  return (
    <Box
      sx={{
        width: 72,
        height: 52,
        borderRadius: '10px',
        overflow: 'hidden',
        border: '1px solid',
        borderColor: blurry ? '#F09992' : '#BEEAD6',
        bgcolor: blurry ? '#FDF0EF' : '#EAF8F1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        filter: blurry ? 'blur(2.2px)' : 'none',
      }}
    >
      {slot === 'selfie' ? (
        <FaceOutlinedIcon sx={{fontSize: 30, color: blurry ? '#B42318' : '#0D7A52'}} />
      ) : (
        <BadgeOutlinedIcon sx={{fontSize: 30, color: blurry ? '#B42318' : '#0D7A52'}} />
      )}
    </Box>
  );
}

export function RiderApplicationFlow({
  direction = 'mint-ledger',
  stateMode,
  activeStepOverride,
  onStepChange,
  onExitToAuth,
  onCompleteOnboarding,
}: RiderApplicationFlowProps) {
  const theme = useMemo(() => buildEcoMintMuiTheme(direction), [direction]);

  const [localStep, setLocalStep] = useState<RiderApplicationStepId>(
    activeStepOverride ?? 'intro'
  );
  const step = activeStepOverride ?? localStep;

  const goTo = (next: RiderApplicationStepId) => {
    setLocalStep(next);
    onStepChange?.(next);
  };

  useEffect(() => {
    if (activeStepOverride) {
      setLocalStep(activeStepOverride);
    }
  }, [activeStepOverride]);

  // Step 1: Personal & M-Pesa
  const [fullName, setFullName] = useState('Kevin Otieno');
  const [phoneDigits, setPhoneDigits] = useState('723 891 044');
  const [preferredZone, setPreferredZone] = useState('Ruaka');
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [mpesaDigits, setMpesaDigits] = useState('723 891 044');

  // Step 2: Camera uploads with clear + blurry photo state
  const [docs, setDocs] = useState<Record<DocSlotKey, DocUploadState>>({
    idFront: {status: 'clear', fileName: 'national_id_front.jpg'},
    idBack: {
      status: 'blurry',
      fileName: 'national_id_back_lowlight.jpg',
      errorText: 'Photo looks blurry or too dark. Hold steady in bright light and retake.',
    },
    licence: {status: 'clear', fileName: 'driving_licence_class_a.jpg'},
    selfie: {status: 'empty'},
  });
  const [docValidationError, setDocValidationError] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<DocSlotKey, HTMLInputElement | null>>({
    idFront: null,
    idBack: null,
    licence: null,
    selfie: null,
  });

  // Step 3: Motorbike & plate
  const [bikeModel, setBikeModel] = useState('Bajaj Boxer BM 150');
  const [bikePlate, setBikePlate] = useState('KMDX 123Y');
  const [bikeColourYear, setBikeColourYear] = useState('Red · 2022');
  const [hasInsurance, setHasInsurance] = useState(true);

  // Step 4: Next of kin & KRA PIN (optional)
  const [kinName, setKinName] = useState('Grace Akinyi');
  const [kinRelation, setKinRelation] = useState('Spouse');
  const [kinPhoneDigits, setKinPhoneDigits] = useState('711 204 883');
  const [kraPin, setKraPin] = useState('');

  // Review & submit
  const [confirmTruth, setConfirmTruth] = useState(true);

  // Pending / Help
  const [helpBanner, setHelpBanner] = useState(false);

  // Approved training checklist
  const [trainingChecked, setTrainingChecked] = useState<Record<string, boolean>>({
    weigh: true,
    qr: true,
    price: false,
    code: false,
  });

  const handleCaptureClear = (slot: DocSlotKey, fileName?: string, previewUrl?: string) => {
    setDocValidationError(null);
    setDocs((prev) => ({
      ...prev,
      [slot]: {
        status: 'clear',
        fileName: fileName || `${slot}_clear.jpg`,
        previewUrl,
      },
    }));
  };

  const handleSimulateBlurry = (slot: DocSlotKey) => {
    setDocValidationError(null);
    setDocs((prev) => ({
      ...prev,
      [slot]: {
        status: 'blurry',
        fileName: `${slot}_blurry.jpg`,
        errorText:
          slot === 'selfie'
            ? 'Face is too dark or blurred. Remove sunglasses/helmet and retake in daylight.'
            : 'Text on document is blurry. Lay flat in good light and retake.',
      },
    }));
  };

  const handleRealFileChange = (
    slot: DocSlotKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    // If file size is suspiciously tiny (< 8 KB) simulate blurry warning, otherwise clear
    if (file.size < 8192) {
      setDocs((prev) => ({
        ...prev,
        [slot]: {
          status: 'blurry',
          fileName: file.name,
          previewUrl,
          errorText: 'Low-resolution or blurry photo detected. Retake closer in good light.',
        },
      }));
    } else {
      handleCaptureClear(slot, file.name, previewUrl);
    }
    e.target.value = '';
  };

  const formStepIndex =
    step === 'form-personal'
      ? 1
      : step === 'form-docs'
      ? 2
      : step === 'form-bike'
      ? 3
      : step === 'form-kin'
      ? 4
      : 0;

  const docSlotsMeta: {
    key: DocSlotKey;
    title: string;
    hint: string;
    frontCamera?: boolean;
  }[] = [
    {
      key: 'idFront',
      title: 'National ID · Front',
      hint: 'Show all 4 corners and your photo clearly.',
    },
    {
      key: 'idBack',
      title: 'National ID · Back',
      hint: 'Serial number and district stamp must be sharp.',
    },
    {
      key: 'licence',
      title: 'Driving licence (Class A / A2)',
      hint: 'Valid Kenyan rider endorsement.',
    },
    {
      key: 'selfie',
      title: 'Quick selfie',
      hint: 'Face camera in daylight. No helmet or sunglasses.',
      frontCamera: true,
    },
  ];

  const allDocsClear = (Object.keys(docs) as DocSlotKey[]).every(
    (k) => docs[k].status === 'clear'
  );
  const completedTrainingCount = TRAINING_ITEMS.filter(
    (t) => trainingChecked[t.id]
  ).length;
  const allTrainingDone = completedTrainingCount === TRAINING_ITEMS.length;

  const displayPhone = `+254 ${phoneDigits}`;
  const displayMpesa = sameAsPhone ? displayPhone : `+254 ${mpesaDigits}`;

  const handleContinueFromDocs = () => {
    const blurryKeys = (Object.keys(docs) as DocSlotKey[]).filter(
      (k) => docs[k].status === 'blurry'
    );
    const emptyKeys = (Object.keys(docs) as DocSlotKey[]).filter(
      (k) => docs[k].status === 'empty'
    );
    if (blurryKeys.length > 0) {
      setDocValidationError('Retake any blurry photo before continuing.');
      return;
    }
    if (emptyKeys.length > 0) {
      setDocValidationError('Take all 4 required photos to continue.');
      return;
    }
    setDocValidationError(null);
    goTo('form-bike');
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
        {/* TOP APP BAR: Note that 'under-review' has NO back/nav buttons (only screen a pending rider can use) */}
        {step === 'under-review' ? (
          <AppBar position="sticky">
            <Toolbar sx={{minHeight: 56, px: 2, justifyContent: 'space-between'}}>
              <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                <LockOutlinedIcon sx={{fontSize: 18, color: '#0D7A52'}} />
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.15}}>
                    Mint Rider application
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{fontFamily: '"JetBrains Mono", monospace'}}
                  >
                    Ref RDR-2048
                  </Typography>
                </Box>
              </Box>
              {onExitToAuth ? (
                <Button
                  size="small"
                  color="secondary"
                  startIcon={<LogoutOutlinedIcon />}
                  onClick={onExitToAuth}
                  sx={{minHeight: 40}}
                >
                  Sign out
                </Button>
              ) : null}
            </Toolbar>
          </AppBar>
        ) : (
          <AppBar position="sticky">
            <Toolbar sx={{minHeight: 56, px: 1, justifyContent: 'space-between'}}>
              <Box sx={{display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0}}>
                <IconButton
                  aria-label="Back"
                  onClick={() => {
                    if (step === 'intro') onExitToAuth?.();
                    else if (step === 'form-personal') goTo('intro');
                    else if (step === 'form-docs') goTo('form-personal');
                    else if (step === 'form-bike') goTo('form-docs');
                    else if (step === 'form-kin') goTo('form-bike');
                    else if (step === 'review') goTo('form-kin');
                    else if (step === 'approved') goTo('under-review');
                  }}
                  sx={{minWidth: 48, minHeight: 48}}
                >
                  <ArrowBackIcon />
                </IconButton>
                <Box sx={{minWidth: 0}}>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}} noWrap>
                    {step === 'intro'
                      ? 'Become a Mint Rider'
                      : step === 'review'
                      ? 'Review & submit'
                      : step === 'approved'
                      ? 'Application approved'
                      : 'Rider application'}
                  </Typography>
                  {formStepIndex > 0 ? (
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                      Step {formStepIndex} of 4 ·{' '}
                      {step === 'form-personal'
                        ? 'Personal & M-Pesa'
                        : step === 'form-docs'
                        ? 'ID, Licence & Selfie'
                        : step === 'form-bike'
                        ? 'Motorbike & Plate'
                        : 'Next of kin & KRA PIN'}
                    </Typography>
                  ) : null}
                </Box>
              </Box>

              {formStepIndex > 0 ? (
                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontWeight: 700,
                    pr: 1.5,
                    color: '#0D6E48',
                  }}
                >
                  {formStepIndex}/4
                </Typography>
              ) : null}
            </Toolbar>
            {formStepIndex > 0 ? (
              <LinearProgress
                variant="determinate"
                value={(formStepIndex / 4) * 100}
                sx={{
                  height: 4,
                  bgcolor: '#E5E0D5',
                  '& .MuiLinearProgress-bar': {bgcolor: '#14B87A'},
                }}
              />
            ) : null}
          </AppBar>
        )}

        {stateMode === 'offline' ? <OfflineBanner /> : null}

        {/* Scrollable Content */}
        <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2, pb: 3}}>
          {/* 1. INTRO: BECOME A MINT RIDER */}
          {step === 'intro' && (
            <Stack spacing={2}>
              {/* Hero Card */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: '20px',
                  bgcolor: 'secondary.main',
                  color: '#FFFFFF',
                }}
              >
                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5}}>
                  <Box>
                    <Typography variant="caption" sx={{color: '#2EE59D', fontWeight: 700, display: 'block'}}>
                      EcoMint Boda-Boda Partners
                    </Typography>
                    <Typography variant="h5" sx={{fontWeight: 800, mt: 0.5, lineHeight: 1.15}}>
                      Turn your motorbike into steady weekly income
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      width: 72,
                      height: 60,
                      borderRadius: '14px',
                      bgcolor: 'rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <BodaRiderIllustration className="w-16 h-14" />
                  </Box>
                </Box>

                <Divider sx={{my: 2, borderColor: 'rgba(255,255,255,0.16)'}} />

                <Stack spacing={1.25}>
                  {[
                    {
                      icon: <PaymentsOutlinedIcon sx={{fontSize: 18, color: '#2EE59D'}} />,
                      title: 'Earn KES 200–400 per trip',
                      desc: 'Fixed payout per stop sent straight to M-Pesa after hub drop-off.',
                    },
                    {
                      icon: <LocationOnOutlinedIcon sx={{fontSize: 18, color: '#2EE59D'}} />,
                      title: 'Work near home',
                      desc: 'Grouped pickups in your Nairobi zone on Wednesdays & Saturdays.',
                    },
                    {
                      icon: <ScaleOutlinedIcon sx={{fontSize: 18, color: '#2EE59D'}} />,
                      title: 'EcoMint supplies the kit',
                      desc: 'Free digital hanging scale, QR sticker rolls, and reflector vest.',
                    },
                  ].map((perk) => (
                    <Box key={perk.title} sx={{display: 'flex', alignItems: 'flex-start', gap: 1.25}}>
                      <Box sx={{mt: 0.25, flexShrink: 0}}>{perk.icon}</Box>
                      <Box>
                        <Typography variant="body2" sx={{fontWeight: 700, color: '#FFFFFF'}}>
                          {perk.title}
                        </Typography>
                        <Typography variant="caption" sx={{color: '#D5F9EA', display: 'block', lineHeight: 1.4}}>
                          {perk.desc}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </Paper>

              {/* Requirements Card */}
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 1.5}}>
                  What you need to apply
                </Typography>
                <Stack spacing={1.25}>
                  {[
                    'Original Kenyan National ID (front & back photos)',
                    'Valid driving licence with Class A / A2 motorbike endorsement',
                    'Roadworthy, insured motorbike (boda-boda)',
                    'Android smartphone with working camera & M-Pesa number',
                  ].map((req) => (
                    <Box key={req} sx={{display: 'flex', alignItems: 'flex-start', gap: 1.25}}>
                      <CheckCircleOutlinedIcon sx={{fontSize: 18, color: '#0D7A52', mt: 0.2, flexShrink: 0}} />
                      <Typography variant="body2" sx={{lineHeight: 1.45}}>
                        {req}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>

              <Typography variant="caption" color="text.secondary" sx={{textAlign: 'center', display: 'block'}}>
                Takes about 5 minutes · Applications reviewed within 3 working days.
              </Typography>
            </Stack>
          )}

          {/* 2A. FORM STEP 1: PERSONAL & M-PESA */}
          {step === 'form-personal' && (
            <Stack spacing={2}>
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 0.5}}>
                  Personal details
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 2}}>
                  Enter your name as it appears on your National ID.
                </Typography>

                <Stack spacing={2}>
                  <TextField
                    label="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    fullWidth
                  />

                  <TextField
                    label="Phone number"
                    value={phoneDigits}
                    onChange={(e) => setPhoneDigits(e.target.value)}
                    helperText="We call or SMS this number for induction and daily stops."
                    slotProps={{
                      input: {
                        startAdornment: (
                          <Typography variant="body2" sx={{fontWeight: 700, mr: 1, color: 'text.secondary'}}>
                            +254
                          </Typography>
                        ),
                      },
                    }}
                    fullWidth
                  />

                  <TextField
                    select
                    label="Home zone in Nairobi"
                    value={preferredZone}
                    onChange={(e) => setPreferredZone(e.target.value)}
                    helperText="Pickups will be assigned near this neighbourhood."
                    fullWidth
                  >
                    {NAIROBI_ZONES.map((zone) => (
                      <MenuItem key={zone} value={zone}>
                        {zone}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>
              </Paper>

              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 0.5}}>
                  M-Pesa number for trip pay
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 1.5}}>
                  Trip payouts go straight here after hub drop-off.
                </Typography>

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={sameAsPhone}
                      onChange={(e) => setSameAsPhone(e.target.checked)}
                    />
                  }
                  label={
                    <Typography variant="body2">
                      Same as phone number ({displayPhone})
                    </Typography>
                  }
                />

                {!sameAsPhone ? (
                  <Box sx={{mt: 1.5}}>
                    <TextField
                      label="M-Pesa number"
                      value={mpesaDigits}
                      onChange={(e) => setMpesaDigits(e.target.value)}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <Typography variant="body2" sx={{fontWeight: 700, mr: 1, color: 'text.secondary'}}>
                              +254
                            </Typography>
                          ),
                        },
                      }}
                      fullWidth
                    />
                  </Box>
                ) : null}
              </Paper>
            </Stack>
          )}

          {/* 2B. FORM STEP 2: DOCUMENTS & SELFIE (CAMERA UPLOAD TILES + BLURRY ERROR STATE) */}
          {step === 'form-docs' && (
            <Stack spacing={1.75}>
              {docValidationError ? (
                <Alert severity="error" sx={{borderRadius: '14px'}}>
                  <Typography variant="caption" sx={{fontWeight: 700}}>
                    {docValidationError}
                  </Typography>
                </Alert>
              ) : null}

              <Typography variant="caption" color="text.secondary">
                Take sharp photos in daylight so every detail is easy to read.
              </Typography>

              {docSlotsMeta.map((slot) => {
                const state = docs[slot.key];
                const isBlurry = state.status === 'blurry';
                const isClear = state.status === 'clear';

                return (
                  <Paper
                    key={slot.key}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: '16px',
                      borderWidth: isBlurry ? 1.5 : 1,
                      borderColor: isBlurry
                        ? 'error.main'
                        : isClear
                        ? '#BEEAD6'
                        : 'divider',
                      bgcolor: isBlurry ? '#FEF3F2' : '#FFFFFF',
                    }}
                  >
                    <input
                      ref={(el) => {
                        fileInputRefs.current[slot.key] = el;
                      }}
                      type="file"
                      accept="image/*"
                      capture={slot.frontCamera ? 'user' : 'environment'}
                      style={{display: 'none'}}
                      onChange={(e) => handleRealFileChange(slot.key, e)}
                    />

                    <Box sx={{display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5}}>
                      <Box sx={{minWidth: 0, flex: 1}}>
                        <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                          {slot.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                          {slot.hint}
                        </Typography>
                      </Box>

                      {isClear ? (
                        <CheckCircleOutlinedIcon sx={{color: '#0D7A52', fontSize: 20, flexShrink: 0}} />
                      ) : isBlurry ? (
                        <ErrorOutlineOutlinedIcon sx={{color: '#B42318', fontSize: 20, flexShrink: 0}} />
                      ) : null}
                    </Box>

                    {/* Empty Camera Tile */}
                    {state.status === 'empty' && (
                      <Box sx={{mt: 1.5}}>
                        <Button
                          variant="outlined"
                          color="secondary"
                          fullWidth
                          startIcon={<AddAPhotoOutlinedIcon />}
                          onClick={() => handleCaptureClear(slot.key)}
                          sx={{
                            minHeight: 56,
                            borderRadius: '12px',
                            borderStyle: 'dashed',
                            bgcolor: '#FAF8F2',
                          }}
                        >
                          Open camera &amp; take photo
                        </Button>
                        <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1}}>
                          <Button
                            size="small"
                            color="secondary"
                            onClick={() => fileInputRefs.current[slot.key]?.click()}
                            sx={{minHeight: 36, fontSize: '0.72rem'}}
                          >
                            Upload from gallery
                          </Button>
                          <Button
                            size="small"
                            color="warning"
                            onClick={() => handleSimulateBlurry(slot.key)}
                            sx={{minHeight: 36, fontSize: '0.72rem'}}
                          >
                            Test blurry error
                          </Button>
                        </Box>
                      </Box>
                    )}

                    {/* Clear Captured Preview + Retake */}
                    {isClear && (
                      <Box sx={{mt: 1.5}}>
                        <Box
                          sx={{
                            p: 1.25,
                            borderRadius: '12px',
                            bgcolor: '#F4FBF7',
                            border: '1px solid #D5EFE1',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 1.5,
                          }}
                        >
                          <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0}}>
                            {state.previewUrl ? (
                              <Box
                                component="img"
                                src={state.previewUrl}
                                alt={slot.title}
                                sx={{
                                  width: 72,
                                  height: 52,
                                  borderRadius: '10px',
                                  objectFit: 'cover',
                                  flexShrink: 0,
                                }}
                              />
                            ) : (
                              <DocumentPreviewGraphic slot={slot.key} blurry={false} />
                            )}
                            <Box sx={{minWidth: 0}}>
                              <Typography variant="body2" sx={{fontWeight: 700, color: '#0D6E48'}}>
                                Clear photo saved
                              </Typography>
                              <Typography variant="caption" color="text.secondary" noWrap sx={{display: 'block'}}>
                                {state.fileName}
                              </Typography>
                            </Box>
                          </Box>

                          <Button
                            size="small"
                            variant="outlined"
                            color="secondary"
                            startIcon={<ReplayOutlinedIcon />}
                            onClick={() => fileInputRefs.current[slot.key]?.click()}
                            sx={{minHeight: 40, borderRadius: '10px', flexShrink: 0}}
                          >
                            Retake
                          </Button>
                        </Box>

                        <Box sx={{mt: 0.75, textAlign: 'right'}}>
                          <Button
                            size="small"
                            color="warning"
                            onClick={() => handleSimulateBlurry(slot.key)}
                            sx={{minHeight: 32, fontSize: '0.7rem'}}
                          >
                            Simulate blurry photo
                          </Button>
                        </Box>
                      </Box>
                    )}

                    {/* Blurry Error State + Retake CTA */}
                    {isBlurry && (
                      <Box sx={{mt: 1.5}}>
                        <Box
                          sx={{
                            p: 1.25,
                            borderRadius: '12px',
                            bgcolor: '#FFFFFF',
                            border: '1px solid #F3B8B2',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            mb: 1.25,
                          }}
                        >
                          {state.previewUrl ? (
                            <Box
                              component="img"
                              src={state.previewUrl}
                              alt={`${slot.title} blurry`}
                              sx={{
                                width: 72,
                                height: 52,
                                borderRadius: '10px',
                                objectFit: 'cover',
                                filter: 'blur(2.5px)',
                                flexShrink: 0,
                              }}
                            />
                          ) : (
                            <DocumentPreviewGraphic slot={slot.key} blurry />
                          )}
                          <Box sx={{minWidth: 0}}>
                            <Typography variant="caption" sx={{fontWeight: 700, color: '#B42318', display: 'block'}}>
                              Blurry photo · Couldn’t verify
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{display: 'block', lineHeight: 1.35, mt: 0.25}}>
                              {state.errorText}
                            </Typography>
                          </Box>
                        </Box>

                        <Button
                          variant="contained"
                          color="error"
                          fullWidth
                          startIcon={<CameraAltOutlinedIcon />}
                          onClick={() => handleCaptureClear(slot.key)}
                          sx={{minHeight: 48, borderRadius: '12px'}}
                        >
                          Retake photo
                        </Button>
                      </Box>
                    )}
                  </Paper>
                );
              })}
            </Stack>
          )}

          {/* 2C. FORM STEP 3: MOTORBIKE DETAILS & PLATE */}
          {step === 'form-bike' && (
            <Stack spacing={2}>
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 0.5}}>
                  <TwoWheelerOutlinedIcon sx={{color: '#0D7A52'}} />
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    Motorbike details
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 2}}>
                  Customers see your bike plate when you are on the way to their gate.
                </Typography>

                <Stack spacing={2}>
                  <TextField
                    label="Make & model"
                    value={bikeModel}
                    onChange={(e) => setBikeModel(e.target.value)}
                    placeholder="e.g. Bajaj Boxer BM 150"
                    fullWidth
                  />
                  <TextField
                    label="Number plate"
                    value={bikePlate}
                    onChange={(e) => setBikePlate(e.target.value.toUpperCase())}
                    helperText="Format: KMDX 123Y"
                    slotProps={{
                      input: {
                        sx: {
                          fontFamily: '"JetBrains Mono", monospace',
                          fontWeight: 700,
                        },
                      },
                    }}
                    fullWidth
                  />
                  <TextField
                    label="Colour & year"
                    value={bikeColourYear}
                    onChange={(e) => setBikeColourYear(e.target.value)}
                    fullWidth
                  />

                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={hasInsurance}
                        onChange={(e) => setHasInsurance(e.target.checked)}
                      />
                    }
                    label={
                      <Typography variant="body2">
                        This motorbike has valid NTSA insurance and a rear carrier box or rack.
                      </Typography>
                    }
                  />
                </Stack>
              </Paper>
            </Stack>
          )}

          {/* 2D. FORM STEP 4: NEXT OF KIN & KRA PIN (OPTIONAL) */}
          {step === 'form-kin' && (
            <Stack spacing={2}>
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 0.5}}>
                  Next of kin (emergency contact)
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 2}}>
                  Someone we can reach if you need help while on a route.
                </Typography>

                <Stack spacing={2}>
                  <TextField
                    label="Next of kin full name"
                    value={kinName}
                    onChange={(e) => setKinName(e.target.value)}
                    fullWidth
                  />
                  <TextField
                    select
                    label="Relationship"
                    value={kinRelation}
                    onChange={(e) => setKinRelation(e.target.value)}
                    fullWidth
                  >
                    {KIN_RELATIONS.map((rel) => (
                      <MenuItem key={rel} value={rel}>
                        {rel}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    label="Next of kin phone"
                    value={kinPhoneDigits}
                    onChange={(e) => setKinPhoneDigits(e.target.value)}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <Typography variant="body2" sx={{fontWeight: 700, mr: 1, color: 'text.secondary'}}>
                            +254
                          </Typography>
                        ),
                      },
                    }}
                    fullWidth
                  />
                </Stack>
              </Paper>

              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5}}>
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    KRA PIN
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Optional
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 1.75}}>
                  You can skip this now and add it later once you start earning regularly.
                </Typography>
                <TextField
                  label="KRA PIN (optional)"
                  value={kraPin}
                  onChange={(e) => setKraPin(e.target.value.toUpperCase())}
                  placeholder="A012345678Z"
                  slotProps={{
                    input: {
                      sx: {fontFamily: '"JetBrains Mono", monospace'},
                    },
                  }}
                  fullWidth
                />
              </Paper>
            </Stack>
          )}

          {/* 3. REVIEW AND SUBMIT */}
          {step === 'review' && (
            <Stack spacing={2}>
              {/* Personal & M-Pesa Summary */}
              <Paper variant="outlined" sx={{p: 2, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1}}>
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    Personal &amp; M-Pesa
                  </Typography>
                  <Button
                    size="small"
                    color="secondary"
                    onClick={() => goTo('form-personal')}
                    sx={{minHeight: 36, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                  >
                    Edit
                  </Button>
                </Box>
                <Typography variant="body2" sx={{fontWeight: 700}}>
                  {fullName}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                  Phone: {displayPhone} · Preferred zone: {preferredZone}
                </Typography>
                <Typography variant="caption" sx={{display: 'block', mt: 0.5, fontWeight: 600, color: '#0D6E48'}}>
                  M-Pesa payout number: {displayMpesa}
                </Typography>
              </Paper>

              {/* Documents Summary */}
              <Paper variant="outlined" sx={{p: 2, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1}}>
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    Photos &amp; ID check
                  </Typography>
                  <Button
                    size="small"
                    color="secondary"
                    onClick={() => goTo('form-docs')}
                    sx={{minHeight: 36, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                  >
                    Edit
                  </Button>
                </Box>
                <Stack spacing={0.75}>
                  {docSlotsMeta.map((slot) => {
                    const st = docs[slot.key];
                    return (
                      <Box key={slot.key} sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                        <Typography variant="caption" color="text.secondary">
                          {slot.title}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            color:
                              st.status === 'clear'
                                ? '#0D6E48'
                                : st.status === 'blurry'
                                ? '#B42318'
                                : '#8C5200',
                          }}
                        >
                          {st.status === 'clear'
                            ? 'Uploaded'
                            : st.status === 'blurry'
                            ? 'Blurry — retake needed'
                            : 'Missing'}
                        </Typography>
                      </Box>
                    );
                  })}
                </Stack>
              </Paper>

              {/* Motorbike Summary */}
              <Paper variant="outlined" sx={{p: 2, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1}}>
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    Motorbike
                  </Typography>
                  <Button
                    size="small"
                    color="secondary"
                    onClick={() => goTo('form-bike')}
                    sx={{minHeight: 36, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                  >
                    Edit
                  </Button>
                </Box>
                <Typography variant="body2" sx={{fontWeight: 700}}>
                  {bikeModel} · {bikePlate}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                  {bikeColourYear} · {hasInsurance ? 'Insured' : 'Insurance pending'}
                </Typography>
              </Paper>

              {/* Next of Kin & KRA */}
              <Paper variant="outlined" sx={{p: 2, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1}}>
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    Next of kin &amp; KRA PIN
                  </Typography>
                  <Button
                    size="small"
                    color="secondary"
                    onClick={() => goTo('form-kin')}
                    sx={{minHeight: 36, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                  >
                    Edit
                  </Button>
                </Box>
                <Typography variant="body2" sx={{fontWeight: 600}}>
                  {kinName} ({kinRelation}) · +254 {kinPhoneDigits}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                  KRA PIN: {kraPin ? kraPin : 'Skipped for now (optional)'}
                </Typography>
              </Paper>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={confirmTruth}
                    onChange={(e) => setConfirmTruth(e.target.checked)}
                  />
                }
                label={
                  <Typography variant="caption" color="text.secondary">
                    I confirm these details and documents are mine and accurate.
                  </Typography>
                }
              />
            </Stack>
          )}

          {/* 4. UNDER REVIEW: ONLY SCREEN A PENDING RIDER CAN USE */}
          {step === 'under-review' && (
            <Stack spacing={2}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2.5,
                  borderRadius: '20px',
                  bgcolor: '#FFF8EB',
                  borderColor: '#F0D37A',
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '14px',
                    bgcolor: '#FFF0C2',
                    color: '#8C5200',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 1.75,
                  }}
                >
                  <HourglassEmptyOutlinedIcon />
                </Box>
                <Typography variant="caption" sx={{fontWeight: 700, color: '#8C5200', display: 'block'}}>
                  Application under review · Ref RDR-2048
                </Typography>
                <Typography variant="h6" sx={{fontWeight: 800, mt: 0.5, lineHeight: 1.25}}>
                  We’ll review your application within 3 working days
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.55}}>
                  Asante, {fullName.split(' ')[0]}. While your documents are being verified, your account stays on this screen—you’ll get an SMS once approved.
                </Typography>
              </Paper>

              {/* What happens next */}
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 1.75}}>
                  What happens next
                </Typography>
                <Stack spacing={1.75}>
                  {[
                    {
                      num: '01',
                      title: 'Document & plate check',
                      text: `We verify your National ID, driving licence, and bike ${bikePlate}.`,
                    },
                    {
                      num: '02',
                      title: '30-minute rider induction',
                      text: `We will SMS ${displayPhone} with an induction slot at EcoMint Hub, ${preferredZone}.`,
                    },
                    {
                      num: '03',
                      title: 'Kit collection',
                      text: 'Collect your digital scale, QR sticker rolls, and Mint Rider reflector vest before your first route.',
                    },
                  ].map((item) => (
                    <Box key={item.num} sx={{display: 'flex', gap: 1.5, alignItems: 'flex-start'}}>
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: '"JetBrains Mono", monospace',
                          fontWeight: 700,
                          color: '#8C5200',
                          bgcolor: '#FFF5D6',
                          px: 1,
                          py: 0.5,
                          borderRadius: '8px',
                          flexShrink: 0,
                        }}
                      >
                        {item.num}
                      </Typography>
                      <Box>
                        <Typography variant="body2" sx={{fontWeight: 700}}>
                          {item.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25, lineHeight: 1.45}}>
                          {item.text}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </Paper>

              {helpBanner ? (
                <Alert severity="info" onClose={() => setHelpBanner(false)} sx={{borderRadius: '14px'}}>
                  <Typography variant="caption" sx={{fontWeight: 600}}>
                    Rider Onboarding Desk: +254 700 412 890 (Mon–Sat, 8 am–5 pm).
                  </Typography>
                </Alert>
              ) : null}

              <Button
                variant="outlined"
                color="secondary"
                fullWidth
                startIcon={<HelpOutlineOutlinedIcon />}
                onClick={() => setHelpBanner(true)}
                sx={{minHeight: 48, borderRadius: '12px', bgcolor: '#FFFFFF'}}
              >
                Questions about your application?
              </Button>
            </Stack>
          )}

          {/* 5. APPROVED: WELCOME, REGION RUAKA, TRAINING CHECKLIST */}
          {step === 'approved' && (
            <Stack spacing={2}>
              {/* Welcome Card */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: '20px',
                  bgcolor: 'secondary.main',
                  color: '#FFFFFF',
                }}
              >
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1, color: '#2EE59D'}}>
                  <VerifiedOutlinedIcon fontSize="small" />
                  <Typography variant="caption" sx={{fontWeight: 700, color: '#A7EBC8'}}>
                    Mint Rider approved
                  </Typography>
                </Box>
                <Typography variant="h5" sx={{fontWeight: 800, mt: 1, lineHeight: 1.2}}>
                  Welcome to EcoMint, {fullName.split(' ')[0]}!
                </Typography>
                <Typography variant="body2" sx={{color: '#D5F9EA', mt: 0.75, lineHeight: 1.5}}>
                  Your documents and motorbike ({bikePlate}) passed verification. You’re ready for your first collection day.
                </Typography>

                <Divider sx={{my: 2, borderColor: 'rgba(255,255,255,0.16)'}} />

                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5}}>
                  <Box>
                    <Typography variant="caption" sx={{color: '#A7EBC8', display: 'block'}}>
                      Assigned region
                    </Typography>
                    <Typography variant="h6" sx={{fontWeight: 800, color: '#2EE59D'}}>
                      Ruaka
                    </Typography>
                  </Box>
                  <Box sx={{textAlign: 'right'}}>
                    <Typography variant="caption" sx={{color: '#A7EBC8', display: 'block'}}>
                      Collection days
                    </Typography>
                    <Typography variant="body2" sx={{fontWeight: 700}}>
                      Wed &amp; Sat · 9 am–5 pm
                    </Typography>
                  </Box>
                </Box>
              </Paper>

              {/* Short Training Checklist */}
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25}}>
                  <Box>
                    <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                      Quick training checklist
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Tick all 4 before starting your first route.
                    </Typography>
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontWeight: 700,
                      color: '#0D6E48',
                    }}
                  >
                    {completedTrainingCount}/{TRAINING_ITEMS.length}
                  </Typography>
                </Box>

                <Stack spacing={1.25}>
                  {TRAINING_ITEMS.map((item) => {
                    const checked = Boolean(trainingChecked[item.id]);
                    return (
                      <Paper
                        key={item.id}
                        variant="outlined"
                        onClick={() =>
                          setTrainingChecked((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        sx={{
                          p: 1.5,
                          borderRadius: '12px',
                          cursor: 'pointer',
                          bgcolor: checked ? '#F4FBF7' : '#FFFFFF',
                          borderColor: checked ? '#BEEAD6' : 'divider',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 1.25,
                        }}
                      >
                        <Checkbox
                          checked={checked}
                          onChange={() => {}}
                          sx={{p: 0, mt: 0.15}}
                        />
                        <Box>
                          <Typography variant="body2" sx={{fontWeight: 700}}>
                            {item.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25, lineHeight: 1.4}}>
                            {item.detail}
                          </Typography>
                        </Box>
                      </Paper>
                    );
                  })}
                </Stack>
              </Paper>
            </Stack>
          )}
        </Box>

        {/* Sticky Bottom CTA (omitted on 'under-review' so it remains a pure locked status screen) */}
        {step !== 'under-review' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: '#FFFFFF'}}
          >
            {step === 'intro' && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={() => goTo('form-personal')}
                sx={{minHeight: 48, borderRadius: '12px'}}
              >
                Start application
              </Button>
            )}

            {step === 'form-personal' && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={!fullName.trim() || phoneDigits.replace(/\D/g, '').length < 9}
                onClick={() => goTo('form-docs')}
                sx={{minHeight: 48, borderRadius: '12px'}}
              >
                Continue to photos &amp; ID
              </Button>
            )}

            {step === 'form-docs' && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={handleContinueFromDocs}
                sx={{minHeight: 48, borderRadius: '12px'}}
              >
                {allDocsClear ? 'Continue to motorbike details' : 'Check photos & continue'}
              </Button>
            )}

            {step === 'form-bike' && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={!bikeModel.trim() || !bikePlate.trim() || !hasInsurance}
                onClick={() => goTo('form-kin')}
                sx={{minHeight: 48, borderRadius: '12px'}}
              >
                Continue to next of kin
              </Button>
            )}

            {step === 'form-kin' && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={!kinName.trim() || kinPhoneDigits.replace(/\D/g, '').length < 9}
                onClick={() => goTo('review')}
                sx={{minHeight: 48, borderRadius: '12px'}}
              >
                Review application
              </Button>
            )}

            {step === 'review' && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={!confirmTruth}
                onClick={() => goTo('under-review')}
                sx={{minHeight: 48, borderRadius: '12px'}}
              >
                Submit application
              </Button>
            )}

            {step === 'approved' && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={!allTrainingDone}
                onClick={onCompleteOnboarding}
                sx={{minHeight: 48, borderRadius: '12px'}}
              >
                {allTrainingDone
                  ? 'Start riding · Open Rider Home'
                  : `Tick ${TRAINING_ITEMS.length - completedTrainingCount} more training item(s)`}
              </Button>
            )}
          </Paper>
        )}
      </Box>
    </ThemeProvider>
  );
}
