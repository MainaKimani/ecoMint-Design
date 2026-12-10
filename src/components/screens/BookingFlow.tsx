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
  InputAdornment,
  Paper,
  Radio,
  Stack,
  TextField,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckIcon from '@mui/icons-material/Check';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import MyLocationOutlinedIcon from '@mui/icons-material/MyLocationOutlined';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import PhoneAndroidOutlinedIcon from '@mui/icons-material/PhoneAndroidOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import {
  BookingStepId,
  PickupItem,
  PickupRecord,
  PriceCheckBasketItem,
  ScreenStateMode,
} from '../../types/ecomint';
import {buildEcoMintMuiTheme} from '../../theme/ecoMintMuiTheme';
import {formatKes} from '../../utils/formatters';
import {DesignDirectionId} from '../DesignSystemPreview';
import {
  EmptyStateIllustration,
  GadgetIcon,
  HeroCashTechIllustration,
} from '../EcoMintIllustrations';

interface BookingFlowProps {
  direction?: DesignDirectionId;
  stateMode: ScreenStateMode;
  pickupsCount: number;
  basket: PriceCheckBasketItem[];
  activeStepOverride?: BookingStepId;
  onStepChange?: (step: BookingStepId) => void;
  onBackToBasket: () => void;
  onBookPickup: (newPickup: PickupRecord) => void;
  onFinishToHome: () => void;
}

const SAFETY_ITEMS = [
  {
    id: 'backup',
    title: 'Back up your data',
    desc: 'Save photos, WhatsApp chats, and files before handing over.',
  },
  {
    id: 'signout',
    title: 'Sign out of Google / iCloud',
    desc: 'Turn off Find My or remove Google account locks.',
  },
  {
    id: 'sim',
    title: 'Remove SIM and memory card',
    desc: 'Check side trays and battery bays for SIM or SD cards.',
  },
  {
    id: 'reset',
    title: 'Factory reset if it powers on',
    desc: 'Clear apps and saved logins from working devices.',
  },
] as const;

const RUAKA_WEDNESDAYS = [
  {
    date: 'Wed 4 Dec',
    window: '9 am–5 pm',
    cutoff: 'Book by Tue 3 Dec, 6 pm',
    label: 'Ruaka collection: Wed 4 Dec, 9 am–5 pm',
  },
  {
    date: 'Wed 11 Dec',
    window: '9 am–5 pm',
    cutoff: 'Book by Tue 10 Dec, 6 pm',
    label: 'Wed 11 Dec, 9 am–5 pm',
  },
  {
    date: 'Wed 18 Dec',
    window: '9 am–5 pm',
    cutoff: 'Book by Tue 17 Dec, 6 pm',
    label: 'Wed 18 Dec, 9 am–5 pm',
  },
];

export function BookingFlow({
  direction = 'mint-ledger',
  stateMode,
  pickupsCount,
  basket,
  activeStepOverride,
  onStepChange,
  onBackToBasket,
  onBookPickup,
  onFinishToHome,
}: BookingFlowProps) {
  const theme = useMemo(() => buildEcoMintMuiTheme(direction), [direction]);

  const [step, setStep] = useState<BookingStepId>(activeStepOverride ?? 'safety');

  useEffect(() => {
    if (activeStepOverride) {
      setStep(activeStepOverride);
    }
  }, [activeStepOverride]);

  const goTo = (next: BookingStepId) => {
    setStep(next);
    onStepChange?.(next);
  };

  // 1. Data Safety Checklist
  const [safetyTicks, setSafetyTicks] = useState<Record<string, boolean>>({
    backup: false,
    signout: false,
    sim: false,
    reset: false,
  });
  const [showWipeExplainer, setShowWipeExplainer] = useState(false);

  const allSafetyTicked = SAFETY_ITEMS.every((item) => safetyTicks[item.id]);
  const safetyCount = SAFETY_ITEMS.filter((item) => safetyTicks[item.id]).length;

  // 2. Photos (captured photo IDs per basket item)
  const [capturedPhotos, setCapturedPhotos] = useState<Record<string, boolean>>({});
  const photoCount = basket.filter((b) => capturedPhotos[b.id]).length;

  // 3. Location (Draggable pin map + Use my location + Address + Landmark + Save as Home)
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [pinPos, setPinPos] = useState<{x: number; y: number}>({x: 54, y: 48});
  const [isDraggingPin, setIsDraggingPin] = useState(false);
  const [addressText, setAddressText] = useState('Limuru Rd, Ruaka (opposite Naivas)');
  const [landmarkText, setLandmarkText] = useState('Blue gate opposite Naivas');
  const [saveAsHome, setSaveAsHome] = useState(true);

  // 4. Collection Day
  const [selectedDate, setSelectedDate] = useState('Wed 4 Dec');
  const activeDayMeta = useMemo(
    () => RUAKA_WEDNESDAYS.find((d) => d.date === selectedDate) || RUAKA_WEDNESDAYS[0],
    [selectedDate]
  );

  // 5. Payout number
  const [mpesaNumber, setMpesaNumber] = useState('+254 712 345 678');
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [phoneDigitsDraft, setPhoneDigitsDraft] = useState('712 345 678');
  const [phoneError, setPhoneError] = useState('');

  // 7. Booked state
  const [bookedCode, setBookedCode] = useState('4821');
  const [addedToCalendar, setAddedToCalendar] = useState(false);

  // 8. Out-of-area state
  const [outOfAreaTown, setOutOfAreaTown] = useState('Thika');
  const [notifyEmail, setNotifyEmail] = useState('wanjiru@gmail.com');
  const [notifySubmitted, setNotifySubmitted] = useState(false);

  // Compute totals from basket
  const totals = useMemo(() => {
    let deviceKes = 0;
    let bulkMinKes = 0;
    let bulkMaxKes = 0;
    let hasBulk = false;
    let hasDevice = false;

    basket.forEach((item) => {
      if (item.kind === 'device') {
        hasDevice = true;
        deviceKes += item.fixedKes ?? 0;
      } else {
        hasBulk = true;
        bulkMinKes += item.bulkMinKes ?? 0;
        bulkMaxKes += item.bulkMaxKes ?? 0;
      }
    });

    const summaryText =
      hasDevice && hasBulk
        ? `${formatKes(deviceKes)} + ${formatKes(bulkMinKes)}–${bulkMaxKes} for bulk`
        : hasDevice
        ? formatKes(deviceKes)
        : `${formatKes(bulkMinKes)}–${bulkMaxKes} for bulk`;

    return {
      deviceKes,
      bulkMinKes,
      bulkMaxKes,
      minTotal: deviceKes + bulkMinKes,
      maxTotal: deviceKes + bulkMaxKes,
      summaryText,
    };
  }, [basket]);

  const updatePinFromPointer = (clientX: number, clientY: number) => {
    const el = mapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(10, Math.min(90, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(14, Math.min(86, ((clientY - rect.top) / rect.height) * 100));
    setPinPos({x: Math.round(xPct), y: Math.round(yPct)});
  };

  const handleConfirmLocation = () => {
    const lower = addressText.toLowerCase();
    if (lower.includes('thika')) {
      setOutOfAreaTown('Thika');
      setNotifySubmitted(false);
      goTo('out-of-area');
      return;
    }
    goTo('collection-day');
  };

  const handleBookNow = () => {
    const pickupItems: PickupItem[] = basket.map((item, idx) => ({
      id: `bk-item-${Date.now()}-${idx}`,
      name: item.title,
      category: item.gadgetCategory,
      quantity: 1,
      estimatedGrams: item.weightGrams,
      ratePerKgKes: 1200,
    }));

    const code = '4821';
    const created: PickupRecord = {
      id: `EM-${1048 + pickupsCount}`,
      pickupCode: code,
      minterName: 'Wanjiru Kamau',
      minterPhone: mpesaNumber,
      neighbourhood: 'Ruaka',
      landmark: landmarkText.trim() || 'Blue gate opposite Naivas',
      pickupDate: selectedDate,
      timeWindow: '9 am–5 pm',
      hubName: 'Westlands Hub',
      riderName: 'Kevin Otieno',
      riderPhone: '+254 723 891 044',
      riderTripFeeKes: 250,
      itemStatus: 'Scheduled',
      moneyStatus: 'Awaiting hub check',
      estimatedMinKes: totals.minTotal,
      estimatedMaxKes: totals.maxTotal,
      offlinePendingSync: stateMode === 'offline',
      items: pickupItems,
    };
    setBookedCode(code);
    onBookPickup(created);
    goTo('booked');
  };

  const handleAddToCalendar = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EcoMint//Pickup//EN',
      'BEGIN:VEVENT',
      'SUMMARY:EcoMint Gadget Pickup (Code ' + bookedCode + ')',
      `DESCRIPTION:Show pickup code ${bookedCode} to your rider only after checking final amounts. Payout to ${mpesaNumber}.`,
      `LOCATION:${addressText} (${landmarkText})`,
      'DTSTART:20261204T060000Z',
      'DTEND:20261204T140000Z',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    try {
      const blob = new Blob([icsContent], {type: 'text/calendar;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ecomint-pickup-${bookedCode}.ics`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback UI confirmation even if download blocked
    }
    setAddedToCalendar(true);
  };

  const handleBack = () => {
    switch (step) {
      case 'safety':
        onBackToBasket();
        break;
      case 'photos':
        goTo('safety');
        break;
      case 'location':
        goTo('photos');
        break;
      case 'collection-day':
        goTo('location');
        break;
      case 'payout-number':
        goTo('collection-day');
        break;
      case 'review':
        goTo('payout-number');
        break;
      case 'booked':
        onFinishToHome();
        break;
      case 'out-of-area':
        goTo('location');
        break;
    }
  };

  const headerInfo: Record<BookingStepId, {title: string; subtitle: string}> = {
    safety: {title: 'Data safety check', subtitle: 'Step 1 of 6 · Protect your privacy'},
    photos: {title: 'Quick item photos', subtitle: 'Step 2 of 6 · Optional'},
    location: {title: 'Pickup location', subtitle: 'Step 3 of 6 · Pin your gate'},
    'collection-day': {title: 'Collection day', subtitle: 'Step 4 of 6 · Ruaka'},
    'payout-number': {title: 'M-Pesa number', subtitle: 'Step 5 of 6 · Confirm payout'},
    review: {title: 'Review & book', subtitle: 'Step 6 of 6 · Check everything'},
    booked: {title: 'Pickup booked', subtitle: `${selectedDate} · 9 am–5 pm`},
    'out-of-area': {title: 'Area coverage', subtitle: outOfAreaTown},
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
        {/* Top App Bar */}
        <AppBar position="sticky">
          <Toolbar sx={{minHeight: 56, px: 1, justifyContent: 'space-between'}}>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1, minWidth: 0}}>
              {step !== 'booked' ? (
                <IconButton aria-label="Back" onClick={handleBack} edge="start">
                  <ArrowBackIcon />
                </IconButton>
              ) : null}
              <Box sx={{minWidth: 0, pl: step === 'booked' ? 1 : 0}}>
                <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}} noWrap>
                  {headerInfo[step].title}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{display: 'block'}}>
                  {headerInfo[step].subtitle}
                </Typography>
              </Box>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Scrollable Content */}
        <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2}}>
          {/* 1. DATA SAFETY CHECKLIST */}
          {step === 'safety' && (
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                  Before your rider arrives ({safetyCount}/4)
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                  Tick every item below to protect your accounts and personal files.
                </Typography>
              </Box>

              <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                {SAFETY_ITEMS.map((item, idx) => {
                  const checked = Boolean(safetyTicks[item.id]);
                  return (
                    <Box key={item.id}>
                      {idx > 0 ? <Divider /> : null}
                      <Box
                        onClick={() =>
                          setSafetyTicks((prev) => ({...prev, [item.id]: !prev[item.id]}))
                        }
                        sx={{
                          p: 2,
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 1.25,
                          cursor: 'pointer',
                          bgcolor: checked ? '#F5FBF8' : 'background.paper',
                        }}
                      >
                        <Checkbox
                          checked={checked}
                          onChange={() => {}}
                          color="success"
                          sx={{p: 0.5, mt: -0.25}}
                        />
                        <Box sx={{minWidth: 0}}>
                          <Typography variant="body2" sx={{fontWeight: 700, lineHeight: 1.3}}>
                            {item.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25, lineHeight: 1.45}}>
                            {item.desc}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
              </Paper>

              <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1}}>
                <Button
                  variant="text"
                  color="secondary"
                  size="small"
                  startIcon={<ShieldOutlinedIcon />}
                  onClick={() => setShowWipeExplainer((v) => !v)}
                  sx={{px: 0, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                >
                  We wipe every device anyway
                </Button>

                {!allSafetyTicked ? (
                  <Button
                    variant="text"
                    color="secondary"
                    size="small"
                    onClick={() =>
                      setSafetyTicks({
                        backup: true,
                        signout: true,
                        sim: true,
                        reset: true,
                      })
                    }
                    sx={{color: 'text.secondary'}}
                  >
                    Tick all 4
                  </Button>
                ) : null}
              </Box>

              {showWipeExplainer ? (
                <Paper
                  variant="outlined"
                  sx={{p: 2, borderRadius: '16px', bgcolor: '#E6F7EF', borderColor: '#BEEAD6'}}
                >
                  <Typography variant="body2" sx={{fontWeight: 700, color: '#0D6E48'}}>
                    Certified data erasure at our Hub
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.5, lineHeight: 1.5}}>
                    Even if a phone or laptop will not turn on, our Nairobi Hub wipes or shreds storage chips before any component is reused or recycled.
                  </Typography>
                </Paper>
              ) : null}
            </Stack>
          )}

          {/* 2. PHOTOS (Camera tile per item, skip allowed with nudge) */}
          {step === 'photos' && (
            <Stack spacing={2}>
              <Alert
                severity="info"
                sx={{
                  bgcolor: '#FFF8EB',
                  color: '#0C291E',
                  border: '1px solid #F0D37A',
                  '& .MuiAlert-icon': {color: '#8C5200'},
                }}
              >
                <Typography variant="caption" sx={{fontWeight: 600, display: 'block', lineHeight: 1.45}}>
                  Adding one quick photo per item helps your rider bring the right crate and speeds up doorstep checks. You can skip if you’re busy.
                </Typography>
              </Alert>

              <Stack spacing={1.25}>
                {basket.map((item) => {
                  const hasPhoto = Boolean(capturedPhotos[item.id]);
                  return (
                    <Paper
                      key={item.id}
                      variant="outlined"
                      onClick={() =>
                        setCapturedPhotos((prev) => ({...prev, [item.id]: !prev[item.id]}))
                      }
                      sx={{
                        p: 2,
                        borderRadius: '16px',
                        cursor: 'pointer',
                        borderColor: hasPhoto ? 'success.main' : 'divider',
                        bgcolor: hasPhoto ? '#F5FBF8' : 'background.paper',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                      }}
                    >
                      <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0}}>
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: '12px',
                            bgcolor: hasPhoto ? '#E6F7EF' : 'background.default',
                            border: '1px dashed',
                            borderColor: hasPhoto ? 'success.main' : '#C7C1B5',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {hasPhoto ? (
                            <GadgetIcon category={item.gadgetCategory} className="w-6 h-6" />
                          ) : (
                            <CameraAltOutlinedIcon sx={{color: 'text.secondary'}} />
                          )}
                        </Box>
                        <Box sx={{minWidth: 0}}>
                          <Typography variant="body2" sx={{fontWeight: 700}} noWrap>
                            {item.title}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              color: hasPhoto ? '#0D6E48' : 'text.secondary',
                              fontWeight: hasPhoto ? 600 : 400,
                              display: 'block',
                            }}
                          >
                            {hasPhoto ? 'Photo attached · Tap to retake' : 'Tap to take 1 quick photo'}
                          </Typography>
                        </Box>
                      </Box>

                      {hasPhoto ? (
                        <CheckCircleOutlinedIcon sx={{color: '#0D6E48', flexShrink: 0}} />
                      ) : null}
                    </Paper>
                  );
                })}
              </Stack>
            </Stack>
          )}

          {/* 3. LOCATION (Draggable pin map + Use my location + Landmark + Save as Home) */}
          {step === 'location' && (
            <Stack spacing={2}>
              {/* Interactive Draggable Map Canvas */}
              <Paper
                variant="outlined"
                sx={{borderRadius: '16px', overflow: 'hidden', position: 'relative'}}
              >
                <Box
                  ref={mapRef}
                  onPointerDown={(e) => {
                    setIsDraggingPin(true);
                    updatePinFromPointer(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (isDraggingPin) updatePinFromPointer(e.clientX, e.clientY);
                  }}
                  onPointerUp={() => setIsDraggingPin(false)}
                  onPointerLeave={() => setIsDraggingPin(false)}
                  sx={{
                    height: 176,
                    bgcolor: '#EAE5D9',
                    position: 'relative',
                    cursor: isDraggingPin ? 'grabbing' : 'grab',
                    userSelect: 'none',
                    touchAction: 'none',
                  }}
                >
                  {/* Crisp vector Nairobi Ruaka streets */}
                  <svg
                    viewBox="0 0 360 176"
                    className="w-full h-full block"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <rect width="360" height="176" fill="#EDE9DF" />
                    {/* Green parks */}
                    <rect x="20" y="16" width="84" height="44" rx="8" fill="#D8EFE2" />
                    <rect x="242" y="106" width="96" height="52" rx="8" fill="#D8EFE2" />
                    {/* Main roads */}
                    <path d="M0 92 L360 72" stroke="#FFFFFF" strokeWidth="10" />
                    <path d="M0 92 L360 72" stroke="#D5CFC2" strokeWidth="1" />
                    <path d="M168 0 L192 176" stroke="#FFFFFF" strokeWidth="8" />
                    <path d="M72 0 L84 176" stroke="#F8F6F0" strokeWidth="5" />
                    <path d="M0 144 L360 128" stroke="#F8F6F0" strokeWidth="5" />
                    {/* Landmark labels */}
                    <text x="196" y="64" fill="#446155" fontSize="10" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                      Limuru Rd · Ruaka
                    </text>
                    <text x="202" y="106" fill="#0D6E48" fontSize="9.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                      Naivas Ruaka
                    </text>
                    <text x="26" y="42" fill="#446155" fontSize="9" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                      Rosslyn Green
                    </text>
                  </svg>

                  {/* Draggable EcoMint Pin */}
                  <Box
                    sx={{
                      position: 'absolute',
                      left: `${pinPos.x}%`,
                      top: `${pinPos.y}%`,
                      transform: 'translate(-50%, -88%)',
                      pointerEvents: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        px: 1.25,
                        py: 0.35,
                        borderRadius: '8px',
                        bgcolor: '#0C291E',
                        color: '#FFFFFF',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        mb: 0.25,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Drag pin to gate
                    </Box>
                    <LocationOnOutlinedIcon
                      sx={{
                        fontSize: 34,
                        color: '#0D6E48',
                        filter: 'drop-shadow(0 2px 4px rgba(12,41,30,0.28))',
                      }}
                    />
                  </Box>
                </Box>

                <Box
                  sx={{
                    p: 1.25,
                    bgcolor: 'background.paper',
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Button
                    variant="outlined"
                    color="secondary"
                    size="small"
                    startIcon={<MyLocationOutlinedIcon />}
                    onClick={() => {
                      setPinPos({x: 54, y: 48});
                      setAddressText('Limuru Rd, Ruaka (opposite Naivas)');
                    }}
                    sx={{minHeight: 40, borderRadius: '10px', bgcolor: 'background.paper'}}
                  >
                    Use my location
                  </Button>

                  <Button
                    variant="text"
                    color="secondary"
                    size="small"
                    onClick={() => {
                      setOutOfAreaTown('Thika');
                      setNotifySubmitted(false);
                      goTo('out-of-area');
                    }}
                    sx={{minHeight: 40, fontSize: '0.72rem', textDecoration: 'underline', textUnderlineOffset: '3px'}}
                  >
                    Try Thika (out of area)
                  </Button>
                </Box>
              </Paper>

              <TextField
                label="Street or estate address"
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                helperText="Type 'Thika' to preview the out-of-area screen"
                fullWidth
              />

              <TextField
                label="Landmark notes for your rider"
                value={landmarkText}
                onChange={(e) => setLandmarkText(e.target.value)}
                placeholder="Blue gate opposite Naivas"
                fullWidth
              />

              <Paper variant="outlined" sx={{px: 2, py: 0.75, borderRadius: '16px'}}>
                <FormControlLabel
                  sx={{m: 0, width: '100%'}}
                  control={
                    <Checkbox
                      checked={saveAsHome}
                      onChange={(e) => setSaveAsHome(e.target.checked)}
                      color="success"
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{fontWeight: 600}}>
                      Save as "Home"
                    </Typography>
                  }
                />
              </Paper>
            </Stack>
          )}

          {/* 4. COLLECTION DAY */}
          {step === 'collection-day' && (
            <Stack spacing={2}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: '16px',
                  bgcolor: '#FFF8EB',
                  borderColor: '#F0D37A',
                }}
              >
                <Typography variant="caption" sx={{fontWeight: 700, color: '#8C5200', display: 'block'}}>
                  Booking cutoff
                </Typography>
                <Typography variant="body2" sx={{fontWeight: 700, mt: 0.25}}>
                  {activeDayMeta.cutoff}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                  So we can schedule a Mint Rider for your Ruaka route.
                </Typography>
              </Paper>

              <Stack spacing={1.25}>
                {RUAKA_WEDNESDAYS.map((day, index) => {
                  const active = selectedDate === day.date;
                  return (
                    <Paper
                      key={day.date}
                      variant="outlined"
                      onClick={() => setSelectedDate(day.date)}
                      sx={{
                        p: 2,
                        borderRadius: '16px',
                        cursor: 'pointer',
                        borderColor: active ? 'secondary.main' : 'divider',
                        borderWidth: active ? 1.5 : 1,
                        bgcolor: active ? '#F5FBF8' : 'background.paper',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                      }}
                    >
                      <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0}}>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            bgcolor: active ? 'primary.main' : 'background.default',
                            color: 'text.primary',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <CalendarMonthOutlinedIcon fontSize="small" />
                        </Box>
                        <Box sx={{minWidth: 0}}>
                          <Typography variant="body2" sx={{fontWeight: 700}}>
                            {day.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {index === 0 ? 'Next collection · ' : ''}{day.cutoff}
                          </Typography>
                        </Box>
                      </Box>
                      <Radio checked={active} color="success" sx={{p: 0.5}} />
                    </Paper>
                  );
                })}
              </Stack>
            </Stack>
          )}

          {/* 5. PAYOUT NUMBER */}
          {step === 'payout-number' && (
            <Stack spacing={2}>
              <Paper variant="outlined" sx={{p: 2.5, borderRadius: '20px'}}>
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, mb: 2}}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: '12px',
                      bgcolor: '#E6F7EF',
                      color: '#0D7A52',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <PhoneAndroidOutlinedIcon />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                      M-Pesa payout number
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {mpesaNumber}
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="caption" color="text.secondary" sx={{display: 'block', lineHeight: 1.5, mb: 1.5}}>
                  Once our hub verifies your items, EcoMint sends your payout straight to this M-Pesa number.
                </Typography>

                {!isEditingPhone ? (
                  <Button
                    variant="outlined"
                    color="secondary"
                    size="small"
                    startIcon={<EditOutlinedIcon />}
                    onClick={() => {
                      setIsEditingPhone(true);
                      setPhoneError('');
                    }}
                    sx={{minHeight: 40, borderRadius: '10px'}}
                  >
                    Change
                  </Button>
                ) : (
                  <Stack spacing={1.5} sx={{pt: 1.5, borderTop: '1px solid', borderColor: 'divider'}}>
                    <TextField
                      label="New M-Pesa number"
                      value={phoneDigitsDraft}
                      error={Boolean(phoneError)}
                      helperText={phoneError || 'Enter 9 digits after +254'}
                      onChange={(e) => {
                        setPhoneDigitsDraft(e.target.value);
                        setPhoneError('');
                      }}
                      fullWidth
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Typography sx={{fontFamily: '"JetBrains Mono", monospace', fontWeight: 700}}>
                                +254
                              </Typography>
                            </InputAdornment>
                          ),
                          sx: {fontFamily: '"JetBrains Mono", monospace', fontWeight: 600},
                        },
                      }}
                    />
                    <Box sx={{display: 'flex', gap: 1}}>
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={() => {
                          const clean = phoneDigitsDraft.replace(/\D/g, '');
                          if (clean.length < 9) {
                            setPhoneError('Enter all 9 digits.');
                            return;
                          }
                          const formatted = `+254 ${clean.slice(0, 3)} ${clean.slice(3, 6)} ${clean.slice(6, 9)}`;
                          setMpesaNumber(formatted);
                          setIsEditingPhone(false);
                        }}
                        sx={{minHeight: 42, px: 2.5}}
                      >
                        Save number
                      </Button>
                      <Button
                        variant="text"
                        color="secondary"
                        size="small"
                        onClick={() => setIsEditingPhone(false)}
                        sx={{minHeight: 42}}
                      >
                        Cancel
                      </Button>
                    </Box>
                  </Stack>
                )}
              </Paper>
            </Stack>
          )}

          {/* 6. REVIEW & BOOK */}
          {step === 'review' && (
            <Stack spacing={2}>
              {/* Offer Highlight */}
              <Paper
                elevation={0}
                sx={{p: 2.5, borderRadius: '20px', bgcolor: 'secondary.main', color: '#FFFFFF'}}
              >
                <Typography variant="caption" sx={{color: '#A7EBC8', fontWeight: 600, display: 'block'}}>
                  Total estimated offer ({basket.length} items)
                </Typography>
                <Typography
                  variant="h6"
                  sx={{mt: 0.5, color: '#2EE59D', fontVariantNumeric: 'tabular-nums'}}
                >
                  {totals.summaryText}
                </Typography>
                <Typography variant="caption" sx={{color: '#D5F9EA', display: 'block', mt: 0.75}}>
                  {basket.map((b) => b.title).join(', ')}
                </Typography>
              </Paper>

              {/* Structured Details Ledger */}
              <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                <Box sx={{p: 2}}>
                  <Typography variant="caption" color="text.secondary">
                    Address {saveAsHome ? '· Saved as Home' : ''}
                  </Typography>
                  <Typography variant="body2" sx={{fontWeight: 700, mt: 0.25}}>
                    {addressText}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Landmark: {landmarkText}
                  </Typography>
                </Box>
                <Divider />
                <Box sx={{p: 2}}>
                  <Typography variant="caption" color="text.secondary">
                    Collection day
                  </Typography>
                  <Typography variant="body2" sx={{fontWeight: 700, mt: 0.25}}>
                    Ruaka collection: {selectedDate}, 9 am–5 pm
                  </Typography>
                </Box>
                <Divider />
                <Box sx={{p: 2}}>
                  <Typography variant="caption" color="text.secondary">
                    M-Pesa payout number
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{fontWeight: 700, mt: 0.25, fontFamily: '"JetBrains Mono", monospace'}}
                  >
                    {mpesaNumber}
                  </Typography>
                </Box>
              </Paper>
            </Stack>
          )}

          {/* 7. BOOKED (Celebration + Pickup Code 4821 + Add to calendar) */}
          {step === 'booked' && (
            <Stack spacing={2.25} sx={{pt: 0.5}}>
              <Box sx={{textAlign: 'center', pt: 1}}>
                <Box sx={{display: 'inline-flex', mb: 1}}>
                  <HeroCashTechIllustration className="w-24 h-20" />
                </Box>
                <Typography variant="h5" sx={{lineHeight: 1.2}}>
                  You’re booked for {selectedDate}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{mt: 0.75}}>
                  Kevin Otieno will collect in Ruaka between 9 am–5 pm.
                </Typography>
              </Box>

              {/* Big Pickup Code Card */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: '20px',
                  bgcolor: 'secondary.main',
                  color: '#FFFFFF',
                  textAlign: 'center',
                }}
              >
                <Typography variant="caption" sx={{color: '#A7EBC8', fontWeight: 600, display: 'block'}}>
                  Your pickup code
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    fontSize: '2.75rem',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontVariantNumeric: 'tabular-nums',
                    letterSpacing: '0.16em',
                    color: '#2EE59D',
                    my: 1,
                  }}
                >
                  {bookedCode}
                </Typography>
                <Typography variant="caption" sx={{color: '#FFFFFF', fontWeight: 600, display: 'block', lineHeight: 1.5}}>
                  Give this code to your rider only after you’ve checked the final amounts
                </Typography>
              </Paper>

              <Button
                variant="outlined"
                color="secondary"
                fullWidth
                startIcon={addedToCalendar ? <CheckIcon /> : <EventAvailableOutlinedIcon />}
                onClick={handleAddToCalendar}
                sx={{bgcolor: 'background.paper'}}
              >
                {addedToCalendar ? 'Added to calendar' : 'Add to calendar'}
              </Button>
            </Stack>
          )}

          {/* 8. OUT OF AREA (Thika) */}
          {step === 'out-of-area' && (
            <Stack spacing={2.25} sx={{pt: 1}}>
              <Box sx={{display: 'flex', justifyContent: 'center'}}>
                <EmptyStateIllustration className="w-28 h-24" />
              </Box>

              <Box sx={{textAlign: 'center'}}>
                <Typography variant="h5" sx={{lineHeight: 1.2}}>
                  We don’t collect in {outOfAreaTown} yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                  Right now Mint Riders cover Ruaka, Westlands, Kileleshwa, Kilimani, Kasarani, Embakasi, and Rongai.
                </Typography>
              </Box>

              <Paper variant="outlined" sx={{p: 2.5, borderRadius: '20px'}}>
                {notifySubmitted ? (
                  <Stack spacing={1.5} sx={{textAlign: 'center'}}>
                    <Box sx={{display: 'flex', justifyContent: 'center', color: '#0D6E48'}}>
                      <CheckCircleOutlinedIcon fontSize="large" />
                    </Box>
                    <Typography variant="subtitle1" sx={{fontWeight: 700}}>
                      You’re on the {outOfAreaTown} list
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{lineHeight: 1.5}}>
                      We’ll email <strong>{notifyEmail}</strong> first when EcoMint pickups launch in {outOfAreaTown}.
                    </Typography>
                  </Stack>
                ) : (
                  <Stack spacing={1.75}>
                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                      <NotificationsActiveOutlinedIcon fontSize="small" sx={{color: '#0D7A52'}} />
                      <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                        Notify me when you’re in my area
                      </Typography>
                    </Box>
                    <TextField
                      label="Email address"
                      type="email"
                      value={notifyEmail}
                      onChange={(e) => setNotifyEmail(e.target.value)}
                      placeholder="wanjiru@gmail.com"
                      fullWidth
                    />
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      disabled={!notifyEmail.includes('@')}
                      onClick={() => setNotifySubmitted(true)}
                    >
                      Notify me
                    </Button>
                  </Stack>
                )}
              </Paper>

              <Button
                variant="outlined"
                color="secondary"
                fullWidth
                onClick={() => {
                  setAddressText('Limuru Rd, Ruaka (opposite Naivas)');
                  goTo('location');
                }}
                sx={{bgcolor: 'background.paper'}}
              >
                Use a Nairobi pickup address instead
              </Button>
            </Stack>
          )}
        </Box>

        {/* Sticky Bottom CTA per Step */}
        {step === 'safety' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              disabled={!allSafetyTicked}
              onClick={() => goTo('photos')}
            >
              Continue ({safetyCount}/4 checked)
            </Button>
          </Paper>
        )}

        {step === 'photos' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => goTo('location')}
            >
              {photoCount > 0
                ? `Continue (${photoCount}/${basket.length} photo${photoCount === 1 ? '' : 's'})`
                : 'Skip photos & continue'}
            </Button>
          </Paper>
        )}

        {step === 'location' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              disabled={!addressText.trim()}
              onClick={handleConfirmLocation}
            >
              Continue
            </Button>
          </Paper>
        )}

        {step === 'collection-day' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => goTo('payout-number')}
            >
              Continue with {selectedDate}
            </Button>
          </Paper>
        )}

        {step === 'payout-number' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              disabled={isEditingPhone}
              onClick={() => goTo('review')}
            >
              Confirm {mpesaNumber}
            </Button>
          </Paper>
        )}

        {step === 'review' && (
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
              onClick={handleBookNow}
            >
              Book pickup
            </Button>
          </Paper>
        )}

        {step === 'booked' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={onFinishToHome}
            >
              Done — back to Home
            </Button>
          </Paper>
        )}
      </Box>
    </ThemeProvider>
  );
}
