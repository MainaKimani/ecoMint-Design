import React, {useEffect, useMemo, useState} from 'react';
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
  Stack,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import EventRepeatOutlinedIcon from '@mui/icons-material/EventRepeatOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import QrCode2OutlinedIcon from '@mui/icons-material/QrCode2Outlined';
import ScaleOutlinedIcon from '@mui/icons-material/ScaleOutlined';
import StarOutlinedIcon from '@mui/icons-material/StarOutlined';
import TwoWheelerOutlinedIcon from '@mui/icons-material/TwoWheelerOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import {CollectionDayStepId, PickupRecord, ScreenStateMode} from '../../types/ecomint';
import {buildEcoMintMuiTheme} from '../../theme/ecoMintMuiTheme';
import {formatKes, formatWeight} from '../../utils/formatters';
import {DesignDirectionId} from '../DesignSystemPreview';
import {BodaRiderIllustration, GadgetIcon} from '../EcoMintIllustrations';
import {OfflineBanner} from '../StateViews';

interface CollectionDayFlowProps {
  direction?: DesignDirectionId;
  stateMode: ScreenStateMode;
  pickup: PickupRecord;
  activeStepOverride?: CollectionDayStepId;
  onStepChange?: (step: CollectionDayStepId) => void;
  onBack: () => void;
  onCancelPickup: (id: string) => void;
  onReschedulePickup?: (id: string, nextDate: string) => void;
  onCompleteHandover?: (id: string, finalKes: number) => void;
}

interface VerifiedLineItem {
  id: string;
  name: string;
  condition: string;
  grams: number;
  amountKes: number;
  status: 'weighed' | 'weighing';
  qrTag?: string;
}

const DEFAULT_VERIFIED_ITEMS: VerifiedLineItem[] = [
  {
    id: 'cd-1',
    name: 'Samsung Galaxy A14',
    condition: 'Broken screen',
    grams: 205,
    amountKes: 850,
    status: 'weighed',
    qrTag: 'EM-4821-01',
  },
  {
    id: 'cd-2',
    name: 'HP EliteBook 840 G5',
    condition: 'Powers on',
    grams: 1480,
    amountKes: 1750,
    status: 'weighed',
    qrTag: 'EM-4821-02',
  },
  {
    id: 'cd-3',
    name: '1 Microwave',
    condition: 'Bulk e-waste',
    grams: 11000,
    amountKes: 110,
    status: 'weighed',
    qrTag: 'EM-4821-03',
  },
  {
    id: 'cd-4',
    name: '1 bag of chargers',
    condition: 'Bulk e-waste',
    grams: 1200,
    amountKes: 50,
    status: 'weighed',
    qrTag: 'EM-4821-04',
  },
  {
    id: 'cd-5',
    name: 'Tecno Spark 10',
    condition: 'Powers on',
    grams: 195,
    amountKes: 850,
    status: 'weighing',
    qrTag: 'EM-4821-05',
  },
];

export function CollectionDayFlow({
  direction = 'mint-ledger',
  stateMode,
  pickup,
  activeStepOverride,
  onStepChange,
  onBack,
  onCancelPickup,
  onReschedulePickup,
  onCompleteHandover,
}: CollectionDayFlowProps) {
  const theme = useMemo(() => buildEcoMintMuiTheme(direction), [direction]);

  const [step, setStep] = useState<CollectionDayStepId>(
    activeStepOverride ?? 'before-day'
  );

  useEffect(() => {
    if (activeStepOverride) {
      setStep(activeStepOverride);
      // Reset any interactive price-change override when jumping directly to final-summary
      // so the reference KES 3,610 summary is displayed cleanly
      if (activeStepOverride === 'final-summary') {
        setPriceOverrideMode('default');
      }
    }
  }, [activeStepOverride]);

  const goTo = (next: CollectionDayStepId) => {
    setStep(next);
    onStepChange?.(next);
  };

  // Interactive states
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelledNotice, setCancelledNotice] = useState(false);
  const [callingNotice, setCallingNotice] = useState(false);
  const [priceOverrideMode, setPriceOverrideMode] = useState<
    'default' | 'accepted-300' | 'removed'
  >('default');
  const [handoverDone, setHandoverDone] = useState(false);
  const [pickingAnotherDay, setPickingAnotherDay] = useState(false);
  const [movedDate, setMovedDate] = useState('Wed 11 Dec');

  // Compute summary items & total (default sums to exact KES 3,610)
  const finalSummaryItems = useMemo(() => {
    const base = DEFAULT_VERIFIED_ITEMS.map((item) => ({...item, status: 'weighed' as const}));
    if (priceOverrideMode === 'accepted-300') {
      return base.map((item) =>
        item.id === 'cd-5'
          ? {...item, condition: "Doesn't power on", amountKes: 300}
          : item
      );
    }
    if (priceOverrideMode === 'removed') {
      return base.filter((item) => item.id !== 'cd-5');
    }
    return base;
  }, [priceOverrideMode]);

  const finalSummaryTotalKes = useMemo(
    () => finalSummaryItems.reduce((sum, item) => sum + item.amountKes, 0),
    [finalSummaryItems]
  );

  const liveRunningTotalKes = useMemo(
    () =>
      DEFAULT_VERIFIED_ITEMS.filter((i) => i.status === 'weighed').reduce(
        (sum, i) => sum + i.amountKes,
        0
      ),
    []
  );

  const pickupCode = pickup.pickupCode || '4821';
  const isRiderOnTheWay = pickup.itemStatus === 'Rider on the way';
  const isRiderArrived = pickup.itemStatus === 'Arrived';
  const isDoorstepCollected = pickup.itemStatus === 'Collected';

  const beforeDayStepIndex =
    pickup.itemStatus === 'Booked'
      ? 0
      : pickup.itemStatus === 'Scheduled'
      ? 1
      : isRiderOnTheWay
      ? 2
      : isRiderArrived
      ? 3
      : isDoorstepCollected
      ? 4
      : 1;

  const beforeDayStatusLabel =
    pickup.itemStatus === 'Booked'
      ? 'Booked'
      : pickup.itemStatus === 'Scheduled'
      ? 'Booked → Scheduled'
      : isRiderOnTheWay
      ? 'Rider on the way'
      : isRiderArrived
      ? 'Rider arrived at your gate'
      : isDoorstepCollected
      ? 'Weighed & tagged'
      : 'Booked → Scheduled';

  const beforeDayStatusNote =
    pickup.itemStatus === 'Booked'
      ? 'Pickup booked. Assigning a Mint Rider in your area.'
      : pickup.itemStatus === 'Scheduled'
      ? 'Mint Rider assigned for your selected collection day.'
      : isRiderOnTheWay
      ? `${pickup.riderName} is heading to your gate now.`
      : isRiderArrived
      ? `${pickup.riderName} confirmed arrived at your gate. Open doorstep live to review and confirm items.`
      : isDoorstepCollected
      ? 'Doorstep weights confirmed and tagged for hub check.'
      : 'Mint Rider assigned for your selected collection day.';

  const hasDoorstepTotal = typeof pickup.finalDoorstepKes === 'number';
  const totalEstimatedGrams = useMemo(
    () =>
      pickup.totalDoorstepGrams ??
      pickup.items.reduce((sum, it) => sum + it.estimatedGrams, 0),
    [pickup]
  );
  const payoutDisplay = hasDoorstepTotal
    ? formatKes(pickup.finalDoorstepKes!)
    : pickup.estimatedMaxKes > pickup.estimatedMinKes
    ? `${formatKes(pickup.estimatedMinKes)} – ${formatKes(pickup.estimatedMaxKes)}`
    : formatKes(pickup.estimatedMinKes);

  const headerTitle: Record<CollectionDayStepId, {title: string; subtitle: string}> = {
    'before-day': {
      title: `Pickup ${pickup.id}`,
      subtitle: `${pickup.pickupDate} · ${pickup.timeWindow}`,
    },
    'rider-way': {
      title: 'Rider on the way',
      subtitle: 'Ruaka route · You’re next',
    },
    'doorstep-live': {
      title: 'Weighing at your gate',
      subtitle: 'Otieno is verifying items',
    },
    'price-change': {
      title: 'Weighing at your gate',
      subtitle: '1 item needs your approval',
    },
    'final-summary': {
      title: 'Final summary',
      subtitle: 'Check before handover',
    },
    'missed-pickup': {
      title: 'Missed pickup',
      subtitle: `Moved to ${movedDate}`,
    },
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
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Top App Bar */}
        <AppBar position="sticky">
          <Toolbar sx={{minHeight: 56, px: 1, justifyContent: 'space-between'}}>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1, minWidth: 0}}>
              <IconButton aria-label="Back" onClick={onBack} edge="start">
                <ArrowBackIcon />
              </IconButton>
              <Box sx={{minWidth: 0}}>
                <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}} noWrap>
                  {headerTitle[step].title}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{display: 'block'}}>
                  {headerTitle[step].subtitle}
                </Typography>
              </Box>
            </Box>

            <Typography
              variant="caption"
              sx={{
                fontFamily: '"JetBrains Mono", monospace',
                fontWeight: 700,
                pr: 1,
                color: 'text.secondary',
              }}
            >
              #{pickupCode}
            </Typography>
          </Toolbar>
        </AppBar>

        {stateMode === 'offline' ? <OfflineBanner /> : null}

        {/* Scrollable Content */}
        <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2}}>
          {/* 1. PICKUP DETAIL BEFORE THE DAY */}
          {step === 'before-day' && (
            <Stack spacing={2}>
              {cancelledNotice ? (
                <Alert severity="warning">
                  Pickup {pickup.id} cancelled. You can book a new Wednesday anytime.
                </Alert>
              ) : null}

              {/* Payout + Weight + Pickup Code Hero Card */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: '20px',
                  bgcolor: 'secondary.main',
                  color: '#FFFFFF',
                }}
              >
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2}}>
                  <Box>
                    <Typography variant="caption" sx={{color: '#A7EBC8', fontWeight: 600, display: 'block'}}>
                      {hasDoorstepTotal ? 'Final doorstep payout' : 'Estimated payout'}
                    </Typography>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        fontVariantNumeric: 'tabular-nums',
                        lineHeight: 1.15,
                        mt: 0.5,
                      }}
                    >
                      {payoutDisplay}
                    </Typography>
                  </Box>
                  <Box sx={{textAlign: 'right', flexShrink: 0}}>
                    <Typography variant="caption" sx={{color: '#A7EBC8', fontWeight: 600, display: 'block'}}>
                      Total weight
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 800,
                        fontVariantNumeric: 'tabular-nums',
                        mt: 0.5,
                      }}
                    >
                      {formatWeight(totalEstimatedGrams)}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{mt: 1.75, display: 'flex', alignItems: 'flex-start', gap: 1}}>
                  <VerifiedUserOutlinedIcon sx={{fontSize: 17, color: '#2EE59D', mt: 0.15, flexShrink: 0}} />
                  <Typography variant="caption" sx={{color: '#D5F9EA', lineHeight: 1.45}}>
                    {hasDoorstepTotal
                      ? 'Price locked at doorstep. Hub check confirms items before M-Pesa release.'
                      : 'Exact price is weighed and locked by your Mint Rider at the doorstep.'}
                  </Typography>
                </Box>

                <Divider sx={{my: 1.75, borderColor: 'rgba(255,255,255,0.16)'}} />

                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2}}>
                  <Box>
                    <Typography variant="caption" sx={{color: '#A7EBC8', display: 'block', fontWeight: 600}}>
                      Pickup code for {pickup.pickupDate}
                    </Typography>
                    <Typography variant="caption" sx={{color: '#D5F9EA', display: 'block', mt: 0.25}}>
                      Share only after checking final amounts.
                    </Typography>
                  </Box>
                  <Typography
                    variant="h5"
                    sx={{
                      fontFamily: '"JetBrains Mono", monospace',
                      letterSpacing: '0.12em',
                      color: '#2EE59D',
                      fontVariantNumeric: 'tabular-nums',
                      flexShrink: 0,
                    }}
                  >
                    {pickupCode}
                  </Typography>
                </Box>
              </Paper>

              {/* Status timeline: Where the items are + Where the money is */}
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5}}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                      Where the items are
                    </Typography>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        fontWeight: 700,
                        color: isRiderArrived || isDoorstepCollected ? '#0D6E48' : '#0E5A8A',
                      }}
                    >
                      {beforeDayStatusLabel}
                    </Typography>
                  </Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{fontFamily: '"JetBrains Mono", monospace', fontVariantNumeric: 'tabular-nums'}}
                  >
                    Step {beforeDayStepIndex + 1}/5
                  </Typography>
                </Box>

                {/* Clean 5-step progress track */}
                <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 0.75, mb: 1.25}}>
                  {['Booked', 'Scheduled', 'On the way', 'At gate', 'Hub check'].map((label, idx) => (
                    <Box key={label}>
                      <Box
                        sx={{
                          height: 6,
                          borderRadius: '999px',
                          bgcolor:
                            idx <= beforeDayStepIndex
                              ? isRiderArrived || isDoorstepCollected
                                ? '#14B87A'
                                : '#1C82C2'
                              : '#E5E0D5',
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          mt: 0.5,
                          fontSize: '0.62rem',
                          fontWeight: idx <= beforeDayStepIndex ? 700 : 500,
                          color: idx <= beforeDayStepIndex ? 'text.primary' : 'text.secondary',
                        }}
                        noWrap
                      >
                        {label}
                      </Typography>
                    </Box>
                  ))}
                </Box>

                <Typography variant="caption" color="text.secondary" sx={{display: 'block', lineHeight: 1.45}}>
                  {beforeDayStatusNote}
                </Typography>

                {/* Live Collection Action Buttons based on Rider Status */}
                {isRiderOnTheWay ? (
                  <Box sx={{mt: 1.75}}>
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      startIcon={<TwoWheelerOutlinedIcon />}
                      onClick={() => goTo('rider-way')}
                      sx={{minHeight: 48, borderRadius: '12px'}}
                    >
                      View rider on the way
                    </Button>
                  </Box>
                ) : null}

                {isRiderArrived ? (
                  <Stack spacing={1} sx={{mt: 1.75}}>
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      startIcon={<ScaleOutlinedIcon />}
                      onClick={() => goTo('doorstep-live')}
                      sx={{minHeight: 48, borderRadius: '12px'}}
                    >
                      Doorstep live · Review &amp; confirm items
                    </Button>
                    <Button
                      variant="outlined"
                      color="secondary"
                      fullWidth
                      startIcon={<TwoWheelerOutlinedIcon />}
                      onClick={() => goTo('rider-way')}
                      sx={{minHeight: 44, borderRadius: '12px'}}
                    >
                      View rider on the way
                    </Button>
                  </Stack>
                ) : null}

                <Divider sx={{my: 1.75}} />

                {/* Separate Money Status */}
                <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5}}>
                  <Typography variant="caption" color="text.secondary">
                    Where the money is
                  </Typography>
                  <Typography variant="caption" sx={{fontWeight: 700, color: '#8C5200'}}>
                    Awaiting hub check
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', lineHeight: 1.45}}>
                  Doorstep payout is locked once weighed. Money releases after the hub confirms items.
                </Typography>
              </Paper>

              {/* Collection details (Gate location + Assigned Mint Rider & Call) */}
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 1.5}}>
                  Collection details
                </Typography>

                <Box sx={{display: 'flex', alignItems: 'flex-start', gap: 1.25}}>
                  <LocationOnOutlinedIcon sx={{fontSize: 20, color: '#0D7A52', mt: 0.15, flexShrink: 0}} />
                  <Box>
                    <Typography variant="body2" sx={{fontWeight: 700}}>
                      {pickup.neighbourhood}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                      {pickup.landmark}
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{my: 1.75}} />

                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5}}>
                  <Box sx={{minWidth: 0}}>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                      Mint Rider
                    </Typography>
                    <Typography variant="body2" sx={{fontWeight: 700, mt: 0.25}}>
                      {pickup.riderName}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: 'block',
                        mt: 0.25,
                        fontFamily: '"JetBrains Mono", monospace',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {pickup.riderPhone}
                    </Typography>
                  </Box>

                  <Button
                    variant="contained"
                    startIcon={<PhoneOutlinedIcon />}
                    onClick={() => setCallingNotice((v) => !v)}
                    sx={{
                      minHeight: 48,
                      px: 2.25,
                      borderRadius: '12px',
                      bgcolor: '#E6F7EF',
                      color: '#0D6E48',
                      boxShadow: 'none',
                      flexShrink: 0,
                      '&:hover': {
                        bgcolor: '#D5F2E4',
                        boxShadow: 'none',
                      },
                    }}
                  >
                    Call
                  </Button>
                </Box>

                {callingNotice ? (
                  <Box
                    sx={{
                      mt: 1.5,
                      pt: 1.25,
                      borderTop: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Typography variant="caption" sx={{fontWeight: 600, color: '#0D6E48'}}>
                      Calling {pickup.riderName} ({pickup.riderPhone})…
                    </Typography>
                    <Button size="small" onClick={() => setCallingNotice(false)} sx={{minHeight: 36}}>
                      End
                    </Button>
                  </Box>
                ) : null}
              </Paper>

              {/* Scheduled Items / Gadgets */}
              <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                <Box sx={{px: 2, py: 1.5, bgcolor: 'background.default', borderBottom: '1px solid', borderColor: 'divider'}}>
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    Gadgets ({pickup.items.length})
                  </Typography>
                </Box>
                {pickup.items.map((item, idx) => (
                  <Box key={item.id}>
                    {idx > 0 ? <Divider /> : null}
                    <Box sx={{px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5}}>
                      <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0}}>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            bgcolor: 'background.default',
                            border: '1px solid',
                            borderColor: 'divider',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <GadgetIcon category={item.category} className="w-5 h-5" />
                        </Box>
                        <Box sx={{minWidth: 0}}>
                          <Typography variant="body2" sx={{fontWeight: 600}} noWrap>
                            {item.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{fontVariantNumeric: 'tabular-nums'}}>
                            Est. {formatWeight(item.doorstepGrams ?? item.estimatedGrams)}
                          </Typography>
                        </Box>
                      </Box>
                      <Typography variant="caption" sx={{fontWeight: 700, color: '#0D6E48', flexShrink: 0}}>
                        {item.doorstepKes ? formatKes(item.doorstepKes) : 'Tagged at door'}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Paper>

              {/* Cancel Section (pre-dispatch only) */}
              {!cancelledNotice &&
              (pickup.itemStatus === 'Booked' || pickup.itemStatus === 'Scheduled') ? (
                !confirmingCancel ? (
                  <Button
                    variant="outlined"
                    color="error"
                    fullWidth
                    startIcon={<CancelOutlinedIcon />}
                    onClick={() => setConfirmingCancel(true)}
                    sx={{bgcolor: 'background.paper'}}
                  >
                    Cancel pickup
                  </Button>
                ) : (
                  <Paper variant="outlined" sx={{p: 2, borderRadius: '16px', borderColor: 'error.main', bgcolor: '#FDECEC'}}>
                    <Typography variant="body2" sx={{fontWeight: 700, color: '#B42318'}}>
                      Cancel this {pickup.pickupDate} pickup?
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.5, mb: 1.5}}>
                      Kevin Otieno will be taken off your Ruaka gate stop.
                    </Typography>
                    <Stack direction="row" spacing={1.25}>
                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        onClick={() => {
                          onCancelPickup(pickup.id);
                          setCancelledNotice(true);
                          setConfirmingCancel(false);
                        }}
                        sx={{minHeight: 42, px: 2}}
                      >
                        Yes, cancel
                      </Button>
                      <Button
                        variant="outlined"
                        color="secondary"
                        size="small"
                        onClick={() => setConfirmingCancel(false)}
                        sx={{minHeight: 42, bgcolor: 'background.paper'}}
                      >
                        Keep pickup
                      </Button>
                    </Stack>
                  </Paper>
                )
              ) : null}
            </Stack>
          )}

          {/* 2. RIDER ON THE WAY */}
          {step === 'rider-way' && (
            <Stack spacing={2}>
              {/* You're next + ETA banner */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.25,
                  borderRadius: '20px',
                  bgcolor: 'secondary.main',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography variant="caption" sx={{color: '#2EE59D', fontWeight: 700, display: 'block'}}>
                    You’re next
                  </Typography>
                  <Typography variant="h6" sx={{mt: 0.25, lineHeight: 1.2}}>
                    Arriving in ~12 mins
                  </Typography>
                  <Typography variant="caption" sx={{color: '#D5F9EA', display: 'block', mt: 0.25}}>
                    ETA 9:40 am · {pickup.landmark}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '12px',
                    bgcolor: 'rgba(46,229,157,0.16)',
                    color: '#2EE59D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <TwoWheelerOutlinedIcon />
                </Box>
              </Paper>

              {/* Small Live Map */}
              <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                <Box sx={{height: 168, position: 'relative', bgcolor: '#EDE9DF'}}>
                  <svg viewBox="0 0 360 168" className="w-full h-full block" preserveAspectRatio="none" aria-hidden="true">
                    <rect width="360" height="168" fill="#EDE9DF" />
                    <rect x="20" y="16" width="88" height="44" rx="8" fill="#D8EFE2" />
                    <rect x="240" y="96" width="96" height="52" rx="8" fill="#D8EFE2" />
                    <path d="M0 98 L360 66" stroke="#FFFFFF" strokeWidth="10" />
                    <path d="M160 0 L184 168" stroke="#FFFFFF" strokeWidth="8" />
                    {/* Live route line from Rider to Home */}
                    <path
                      d="M96 90 Q176 82 264 74"
                      stroke="#0D6E48"
                      strokeWidth="3.5"
                      strokeDasharray="6 4"
                      fill="none"
                    />
                    {/* Home Pin */}
                    <circle cx="268" cy="74" r="10" fill="#0C291E" />
                    <circle cx="268" cy="74" r="4" fill="#2EE59D" />
                    <text x="242" y="56" fill="#0C291E" fontSize="10" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                      Your gate
                    </text>
                    {/* Rider Boda Pin */}
                    <circle cx="96" cy="90" r="13" fill="#2EE59D" stroke="#0C291E" strokeWidth="2.2" />
                    <text x="96" y="94" textAnchor="middle" fill="#0C291E" fontSize="9.5" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
                      KO
                    </text>
                    <text x="64" y="118" fill="#0D6E48" fontSize="9.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                      Otieno · 1.4 km away
                    </text>
                  </svg>
                </Box>
              </Paper>

              {/* Rider Card: Otieno, photo, bike plate KMDX 123Y, rating 4.8, call button */}
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5}}>
                  <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0}}>
                    <Avatar
                      sx={{
                        width: 52,
                        height: 52,
                        bgcolor: '#E6F7EF',
                        color: '#0C291E',
                        border: '2px solid #2EE59D',
                        fontWeight: 700,
                      }}
                    >
                      KO
                    </Avatar>
                    <Box sx={{minWidth: 0}}>
                      <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                        Otieno
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: 'block',
                          mt: 0.25,
                          fontFamily: '"JetBrains Mono", monospace',
                          fontWeight: 600,
                        }}
                      >
                        Plate KMDX 123Y
                      </Typography>
                      <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.35}}>
                        <StarOutlinedIcon sx={{fontSize: 15, color: '#D98200'}} />
                        <Typography variant="caption" sx={{fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>
                          4.8
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          · Mint Rider
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<PhoneOutlinedIcon />}
                    onClick={() => setCallingNotice((v) => !v)}
                    sx={{minHeight: 48, px: 2, borderRadius: '12px', flexShrink: 0}}
                  >
                    Call
                  </Button>
                </Box>

                {callingNotice ? (
                  <Box
                    sx={{
                      mt: 1.5,
                      pt: 1.5,
                      borderTop: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Typography variant="caption" sx={{fontWeight: 600, color: '#0D6E48'}}>
                      Calling Otieno (+254 723 891 044)…
                    </Typography>
                    <Button size="small" onClick={() => setCallingNotice(false)} sx={{minHeight: 36}}>
                      End
                    </Button>
                  </Box>
                ) : null}
              </Paper>

              {isRiderArrived ? (
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  startIcon={<ScaleOutlinedIcon />}
                  onClick={() => goTo('doorstep-live')}
                  sx={{minHeight: 48, borderRadius: '12px'}}
                >
                  Rider has arrived · Open doorstep live
                </Button>
              ) : null}
            </Stack>
          )}

          {/* 3 & 4 UNDERLAY. DOORSTEP LIVE VIEW */}
          {(step === 'doorstep-live' || step === 'price-change') && (
            <Stack spacing={1.75}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: '16px',
                  bgcolor: '#E6F7EF',
                  borderColor: '#BEEAD6',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '10px',
                    bgcolor: '#FFFFFF',
                    color: '#0D7A52',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ScaleOutlinedIcon />
                </Box>
                <Box>
                  <Typography variant="body2" sx={{fontWeight: 700}}>
                    Otieno is verifying &amp; weighing
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    4 of 5 items tagged · 1 on the digital scale
                  </Typography>
                </Box>
              </Paper>

              <Stack spacing={1.25}>
                {DEFAULT_VERIFIED_ITEMS.map((item) => {
                  const isWeighing = item.status === 'weighing';
                  return (
                    <Paper
                      key={item.id}
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderRadius: '16px',
                        borderColor: isWeighing ? '#F5B700' : 'divider',
                        bgcolor: isWeighing ? '#FFF8EB' : 'background.paper',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                      }}
                    >
                      <Box sx={{minWidth: 0}}>
                        <Typography variant="body2" sx={{fontWeight: 700}} noWrap>
                          {item.name}
                        </Typography>
                        {isWeighing ? (
                          <Typography variant="caption" sx={{fontWeight: 700, color: '#8C5200', display: 'block', mt: 0.25}}>
                            Weighing…
                          </Typography>
                        ) : (
                          <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25, fontVariantNumeric: 'tabular-nums'}}>
                            {item.condition} · {formatWeight(item.grams)}
                          </Typography>
                        )}
                      </Box>

                      <Box sx={{textAlign: 'right', flexShrink: 0}}>
                        {isWeighing ? (
                          <Typography
                            variant="caption"
                            sx={{fontWeight: 700, color: '#8C5200'}}
                          >
                            On scale
                          </Typography>
                        ) : (
                          <>
                            <Typography variant="body2" sx={{fontWeight: 700, color: '#0D6E48', fontVariantNumeric: 'tabular-nums'}}>
                              {formatKes(item.amountKes)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{fontFamily: '"JetBrains Mono", monospace', fontSize: '0.68rem'}}>
                              {item.qrTag}
                            </Typography>
                          </>
                        )}
                      </Box>
                    </Paper>
                  );
                })}
              </Stack>
            </Stack>
          )}

          {/* 5. FINAL SUMMARY BEFORE HANDOVER */}
          {step === 'final-summary' && (
            <Stack spacing={2}>
              {handoverDone ? (
                <Alert severity="success">
                  Handover confirmed! Otieno is heading to Westlands Hub with your tagged items.
                </Alert>
              ) : null}

              {/* All Items with Exact Weights & Amounts */}
              <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                <Box sx={{px: 2, py: 1.5, bgcolor: 'background.default', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    Verified items ({finalSummaryItems.length})
                  </Typography>
                  {priceOverrideMode !== 'default' ? (
                    <Button
                      size="small"
                      onClick={() => setPriceOverrideMode('default')}
                      sx={{minHeight: 32, fontSize: '0.7rem'}}
                    >
                      Reset to KES 3,610
                    </Button>
                  ) : null}
                </Box>

                {finalSummaryItems.map((item, idx) => (
                  <Box key={item.id}>
                    {idx > 0 ? <Divider /> : null}
                    <Box sx={{px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5}}>
                      <Box sx={{minWidth: 0}}>
                        <Typography variant="body2" sx={{fontWeight: 700}} noWrap>
                          {item.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{fontVariantNumeric: 'tabular-nums'}}>
                          {item.condition} · {formatWeight(item.grams)}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{fontWeight: 700, color: '#0D6E48', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
                        {formatKes(item.amountKes)}
                      </Typography>
                    </Box>
                  </Box>
                ))}

                <Divider />
                <Box sx={{px: 2, py: 1.75, bgcolor: '#F5FBF8', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    Total locked payout
                  </Typography>
                  <Typography variant="h6" sx={{color: '#0D6E48', fontVariantNumeric: 'tabular-nums'}}>
                    {formatKes(finalSummaryTotalKes)}
                  </Typography>
                </Box>
              </Paper>

              {/* Give your code to the rider: 4821 */}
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
                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, color: '#2EE59D'}}>
                  <QrCode2OutlinedIcon fontSize="small" />
                  <Typography variant="caption" sx={{fontWeight: 700, color: '#A7EBC8'}}>
                    Final step at your door
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{mt: 1, fontWeight: 600, color: '#FFFFFF'}}>
                  Give your code to the rider:
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    fontSize: '2.75rem',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontVariantNumeric: 'tabular-nums',
                    letterSpacing: '0.16em',
                    color: '#2EE59D',
                    mt: 0.75,
                  }}
                >
                  {pickupCode}
                </Typography>
              </Paper>
            </Stack>
          )}

          {/* 6. MISSED PICKUP */}
          {step === 'missed-pickup' && (
            <Stack spacing={2.25} sx={{pt: 1}}>
              <Box sx={{display: 'flex', justifyContent: 'center'}}>
                <BodaRiderIllustration className="w-28 h-24" />
              </Box>

              <Paper variant="outlined" sx={{p: 2.5, borderRadius: '20px', textAlign: 'center'}}>
                <Typography variant="h6" sx={{lineHeight: 1.25}}>
                  We missed you today. Your pickup moved to {movedDate}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{mt: 1, lineHeight: 1.6}}>
                  Otieno knocked at your Ruaka gate at 10:15 am. Your items and KES estimate stay saved for {movedDate}, 9 am–5 pm.
                </Typography>
              </Paper>

              {pickingAnotherDay ? (
                <Paper variant="outlined" sx={{p: 2, borderRadius: '16px'}}>
                  <Typography variant="caption" sx={{fontWeight: 700, display: 'block', mb: 1}}>
                    Choose another Ruaka Wednesday or Saturday
                  </Typography>
                  <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1}}>
                    {['Sat 7 Dec', 'Wed 11 Dec', 'Wed 18 Dec'].map((day) => (
                      <Button
                        key={day}
                        variant={movedDate === day ? 'contained' : 'outlined'}
                        color={movedDate === day ? 'primary' : 'secondary'}
                        size="small"
                        onClick={() => {
                          setMovedDate(day);
                          onReschedulePickup?.(pickup.id, day);
                          setPickingAnotherDay(false);
                        }}
                        sx={{px: 1, fontSize: '0.75rem'}}
                      >
                        {day}
                      </Button>
                    ))}
                  </Box>
                </Paper>
              ) : null}

              <Stack spacing={1.25}>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  startIcon={<EventRepeatOutlinedIcon />}
                  onClick={() => setPickingAnotherDay((v) => !v)}
                >
                  Pick another day
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  fullWidth
                  startIcon={<CancelOutlinedIcon />}
                  onClick={() => {
                    onCancelPickup(pickup.id);
                    onBack();
                  }}
                  sx={{bgcolor: 'background.paper'}}
                >
                  Cancel pickup
                </Button>
              </Stack>
            </Stack>
          )}
        </Box>

        {/* Bottom Bar for Doorstep Live Running Total */}
        {step === 'doorstep-live' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25}}>
              <Typography variant="caption" color="text.secondary" sx={{fontWeight: 600}}>
                Running total (4 weighed)
              </Typography>
              <Typography variant="h6" sx={{color: '#0D6E48', fontVariantNumeric: 'tabular-nums'}}>
                {formatKes(liveRunningTotalKes)}
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => goTo('price-change')}
            >
              Review last item check
            </Button>
          </Paper>
        )}

        {/* Bottom CTA for Final Summary */}
        {step === 'final-summary' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              startIcon={<CheckCircleOutlinedIcon />}
              onClick={() => {
                setHandoverDone(true);
                onCompleteHandover?.(pickup.id, finalSummaryTotalKes);
              }}
            >
              {handoverDone ? 'Handover confirmed' : 'Confirm handover & finish'}
            </Button>
          </Paper>
        )}

        {/* 4. PRICE CHANGE BOTTOM SHEET (Scoped strictly inside the 390px phone frame) */}
        {step === 'price-change' && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(12, 41, 30, 0.5)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              zIndex: 20,
            }}
          >
            <Paper
              elevation={6}
              sx={{
                borderTopLeftRadius: '24px',
                borderTopRightRadius: '24px',
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
                p: 2.5,
                bgcolor: 'background.paper',
              }}
            >
              {/* Drag handle */}
              <Box
                sx={{
                  width: 40,
                  height: 4,
                  borderRadius: '999px',
                  bgcolor: '#D5CFC2',
                  mx: 'auto',
                  mb: 2,
                }}
              />

              <Box sx={{display: 'flex', alignItems: 'center', gap: 1, color: '#8C5200', mb: 1}}>
                <WarningAmberOutlinedIcon fontSize="small" />
                <Typography variant="caption" sx={{fontWeight: 700}}>
                  Price update · Tecno Spark 10
                </Typography>
              </Box>

              <Typography variant="h6" sx={{lineHeight: 1.25}}>
                Your rider says this phone doesn’t power on.
              </Typography>

              <Box
                sx={{
                  my: 2,
                  p: 2,
                  borderRadius: '16px',
                  bgcolor: '#FFF8EB',
                  border: '1px solid #F0D37A',
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: 1,
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                    New price
                  </Typography>
                  <Typography variant="h5" sx={{color: '#0C291E', fontVariantNumeric: 'tabular-nums'}}>
                    KES 300
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{textDecoration: 'line-through', fontVariantNumeric: 'tabular-nums'}}
                >
                  was KES 850
                </Typography>
              </Box>

              <Stack spacing={1.25}>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  onClick={() => {
                    setPriceOverrideMode('accepted-300');
                    goTo('final-summary');
                  }}
                >
                  Accept new price
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  fullWidth
                  onClick={() => {
                    setPriceOverrideMode('removed');
                    goTo('final-summary');
                  }}
                  sx={{bgcolor: 'background.paper'}}
                >
                  Remove this item
                </Button>
              </Stack>
            </Paper>
          </Box>
        )}
      </Box>
    </ThemeProvider>
  );
}
