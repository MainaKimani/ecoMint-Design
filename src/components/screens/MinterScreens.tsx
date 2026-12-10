import React, {useMemo, useState} from 'react';
import {
  AppBar,
  Avatar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import AddIcon from '@mui/icons-material/Add';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CheckIcon from '@mui/icons-material/Check';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import EcoLeafIcon from '@mui/icons-material/SpaOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import {GADGET_RATE_CARDS} from '../../data/mockPickups';
import {
  BookingStepId,
  CollectionDayStepId,
  MinterJourneyState,
  PickupRecord,
  PostCollectionStepId,
  PriceCheckStepId,
  ScreenStateMode,
} from '../../types/ecomint';
import {formatKes} from '../../utils/formatters';
import {buildEcoMintMuiTheme} from '../../theme/ecoMintMuiTheme';
import {DesignDirectionId} from '../DesignSystemPreview';
import {DualStatusCompact} from '../DualStatusPanel';
import {GadgetIcon, HeroCashTechIllustration} from '../EcoMintIllustrations';
import {PickupDetailView} from '../PickupDetailView';
import {EmptyView, ErrorView, LoadingSkeletonView, OfflineBanner} from '../StateViews';
import {CollectionDayFlow} from './CollectionDayFlow';
import {PostCollectionFlow} from './PostCollectionFlow';
import {PriceCheckFlow} from './PriceCheckFlow';

interface MinterScreensProps {
  pickups: PickupRecord[];
  stateMode: ScreenStateMode;
  journeyState: MinterJourneyState;
  direction?: DesignDirectionId;
  priceCheckOpen?: boolean;
  priceCheckStep?: PriceCheckStepId;
  bookingStep?: BookingStepId | null;
  collectionDayOpen?: boolean;
  collectionDayStep?: CollectionDayStepId;
  postCollectionOpen?: boolean;
  postCollectionStep?: PostCollectionStepId;
  postCollectionPickupId?: string | null;
  onChangePriceCheckOpen?: (open: boolean, step?: PriceCheckStepId) => void;
  onChangePriceCheckStep?: (step: PriceCheckStepId) => void;
  onChangeBookingStep?: (step: BookingStepId | null) => void;
  onChangeCollectionDay?: (open: boolean, step?: CollectionDayStepId) => void;
  onChangePostCollection?: (
    open: boolean,
    step?: PostCollectionStepId,
    pickupId?: string | null
  ) => void;
  onChangeJourneyState: (state: MinterJourneyState) => void;
  onRetry: () => void;
  onBookPickup: (newPickup: PickupRecord) => void;
  onCancelPickup: (id: string) => void;
  onReschedulePickup?: (id: string, nextDate: string) => void;
  onCompleteHandover?: (id: string, finalKes: number) => void;
  onUpdatePayoutPhone?: (id: string, nextPhone: string) => void;
  onSignOut?: () => void;
}

type MinterTab = 'home' | 'pickups' | 'earnings' | 'profile';

export function MinterScreens({
  pickups,
  stateMode,
  journeyState,
  direction = 'mint-ledger',
  priceCheckOpen,
  priceCheckStep,
  bookingStep,
  collectionDayOpen,
  collectionDayStep,
  postCollectionOpen,
  postCollectionStep,
  postCollectionPickupId,
  onChangePriceCheckOpen,
  onChangePriceCheckStep,
  onChangeBookingStep,
  onChangeCollectionDay,
  onChangePostCollection,
  onChangeJourneyState,
  onRetry,
  onBookPickup,
  onCancelPickup,
  onReschedulePickup,
  onCompleteHandover,
  onUpdatePayoutPhone,
  onSignOut,
}: MinterScreensProps) {
  const theme = useMemo(() => buildEcoMintMuiTheme(direction), [direction]);

  const [activeTab, setActiveTab] = useState<MinterTab>('home');
  const [selectedPickupId, setSelectedPickupId] = useState<string | null>(null);
  const [localBookingOpen, setLocalBookingOpen] = useState(false);
  const [localCollectionDayOpen, setLocalCollectionDayOpen] = useState(false);
  const [localCollectionDayStep, setLocalCollectionDayStep] =
    useState<CollectionDayStepId>('before-day');
  const [localPostCollectionOpen, setLocalPostCollectionOpen] = useState(false);
  const [localPostCollectionStep, setLocalPostCollectionStep] =
    useState<PostCollectionStepId>('handover-receipt');
  const [localPostCollectionPickupId, setLocalPostCollectionPickupId] = useState<string | null>(
    null
  );
  const [referralCopied, setReferralCopied] = useState(false);
  const [bookingConfirmedId, setBookingConfirmedId] = useState<string | null>(null);
  const [bookedDateLabel, setBookedDateLabel] = useState('Wed 4 Dec');

  const isBooking = priceCheckOpen ?? localBookingOpen;
  const setIsBooking = (open: boolean, step?: PriceCheckStepId) => {
    if (onChangePriceCheckOpen) {
      onChangePriceCheckOpen(open, step);
    } else {
      setLocalBookingOpen(open);
    }
  };

  const isCollectionDay = collectionDayOpen ?? localCollectionDayOpen;
  const activeCollectionStep = collectionDayStep ?? localCollectionDayStep;
  const setCollectionDayState = (open: boolean, step?: CollectionDayStepId) => {
    if (onChangeCollectionDay) {
      onChangeCollectionDay(open, step);
    } else {
      setLocalCollectionDayOpen(open);
      if (step) {
        setLocalCollectionDayStep(step);
      }
    }
  };

  const isPostCollection = postCollectionOpen ?? localPostCollectionOpen;
  const activePostCollectionStep = postCollectionStep ?? localPostCollectionStep;
  const activePostCollectionPickupId =
    postCollectionPickupId !== undefined ? postCollectionPickupId : localPostCollectionPickupId;
  const setPostCollectionState = (
    open: boolean,
    step?: PostCollectionStepId,
    pickupId?: string | null
  ) => {
    if (onChangePostCollection) {
      onChangePostCollection(open, step, pickupId);
    } else {
      setLocalPostCollectionOpen(open);
      if (step) {
        setLocalPostCollectionStep(step);
      }
      if (pickupId !== undefined) {
        setLocalPostCollectionPickupId(pickupId);
      }
    }
  };

  const allWanjiruPickups = useMemo(
    () => pickups.filter((p) => p.minterName === 'Wanjiru Kamau'),
    [pickups]
  );

  // Scope visible pickups to the active journey state so all 3 states feel authentic
  const visiblePickups = useMemo(() => {
    if (journeyState === 'new') {
      return [];
    }
    if (journeyState === 'booked') {
      return allWanjiruPickups.filter(
        (p) => p.itemStatus !== 'Completed' && p.moneyStatus !== 'Paid'
      );
    }
    return allWanjiruPickups;
  }, [allWanjiruPickups, journeyState]);

  const nextPickup = useMemo(
    () =>
      visiblePickups.find(
        (p) => p.itemStatus !== 'Completed' && p.itemStatus !== 'Cancelled'
      ) || visiblePickups[0],
    [visiblePickups]
  );

  const completedPickups = useMemo(
    () => allWanjiruPickups.filter((p) => p.moneyStatus === 'Paid'),
    [allWanjiruPickups]
  );

  const totalEarnedKes = useMemo(() => {
    if (journeyState !== 'returning') return 0;
    return completedPickups.reduce((s, p) => s + (p.finalDoorstepKes ?? 0), 0);
  }, [completedPickups, journeyState]);

  const totalDivertedGrams = useMemo(() => {
    if (journeyState !== 'returning') return 0;
    return completedPickups.reduce(
      (s, p) => s + (p.totalHubGrams ?? p.totalDoorstepGrams ?? 0),
      0
    );
  }, [completedPickups, journeyState]);

  const selectedPickup = allWanjiruPickups.find((p) => p.id === selectedPickupId) || null;

  const openPickupByStatus = (pickup: PickupRecord) => {
    if (
      pickup.itemStatus === 'Booked' ||
      pickup.itemStatus === 'Scheduled' ||
      pickup.itemStatus === 'Rider on the way' ||
      pickup.itemStatus === 'Arrived' ||
      pickup.itemStatus === 'Missed'
    ) {
      const targetStep: CollectionDayStepId =
        pickup.itemStatus === 'Missed' ? 'missed-pickup' : 'before-day';
      setCollectionDayState(true, targetStep);
      return;
    }

    if (
      pickup.itemStatus === 'Collected' ||
      pickup.itemStatus === 'In transit' ||
      pickup.itemStatus === 'Received at hub' ||
      pickup.itemStatus === 'Checked' ||
      pickup.itemStatus === 'Completed'
    ) {
      const targetPostStep: PostCollectionStepId =
        pickup.moneyStatus === 'Paid'
          ? 'paid'
          : pickup.moneyStatus === 'On hold'
          ? 'on-hold'
          : pickup.moneyStatus === 'Payout failed'
          ? 'payout-failed'
          : pickup.itemStatus === 'Collected' && pickup.moneyStatus === 'Awaiting hub check'
          ? 'handover-receipt'
          : 'tracking';
      setPostCollectionState(true, targetPostStep, pickup.id);
      return;
    }

    setSelectedPickupId(pickup.id);
  };

  const handleCopyReferral = async () => {
    try {
      await navigator.clipboard.writeText('WANJIRU-RKA');
    } catch {
      // Ignore iframe clipboard restriction
    }
    setReferralCopied(true);
    window.setTimeout(() => setReferralCopied(false), 2400);
  };

  if (selectedPickup) {
    return (
      <PickupDetailView
        pickup={selectedPickup}
        viewerPerspective="minter"
        onBack={() => setSelectedPickupId(null)}
        onCancelPickup={(id) => {
          onCancelPickup(id);
        }}
      />
    );
  }

  // 5-Screen Post-Collection Receipt, Tracking & Payout Flow
  const postCollectionPickup = activePostCollectionPickupId
    ? allWanjiruPickups.find((p) => p.id === activePostCollectionPickupId) ||
      pickups.find((p) => p.id === activePostCollectionPickupId)
    : undefined;
  if (isPostCollection) {
    return (
      <PostCollectionFlow
        direction={direction}
        stateMode={stateMode}
        pickup={postCollectionPickup}
        activeStepOverride={activePostCollectionStep}
        onStepChange={(step) => setPostCollectionState(true, step, activePostCollectionPickupId)}
        onBack={() => setPostCollectionState(false)}
        onUpdatePayoutPhone={onUpdatePayoutPhone}
      />
    );
  }

  // 6-Screen Collection Day Flow
  const collectionDayPickup = nextPickup || allWanjiruPickups[0] || pickups[0];
  if (isCollectionDay && collectionDayPickup) {
    return (
      <CollectionDayFlow
        direction={direction}
        stateMode={stateMode}
        pickup={collectionDayPickup}
        activeStepOverride={activeCollectionStep}
        onStepChange={(step) => setCollectionDayState(true, step)}
        onBack={() => setCollectionDayState(false)}
        onCancelPickup={(id) => {
          onCancelPickup(id);
          setCollectionDayState(false);
        }}
        onReschedulePickup={(id, nextDate) => {
          onReschedulePickup?.(id, nextDate);
          setCollectionDayState(true, 'before-day');
        }}
        onCompleteHandover={(id, finalKes) => {
          onCompleteHandover?.(id, finalKes);
          onChangeJourneyState('returning');
          setCollectionDayState(false);
          setPostCollectionState(true, 'handover-receipt', id);
        }}
      />
    );
  }

  // 6-Step Price Check + Booking Flow
  if (isBooking) {
    return (
      <PriceCheckFlow
        direction={direction}
        stateMode={stateMode}
        pickupsCount={pickups.length}
        activeStepOverride={priceCheckStep}
        bookingStepOverride={bookingStep}
        onStepChange={onChangePriceCheckStep}
        onBookingStepChange={onChangeBookingStep}
        onClose={() => {
          onChangeBookingStep?.(null);
          setIsBooking(false);
        }}
        onBookPickup={(created) => {
          onBookPickup(created);
          onChangeJourneyState('booked');
          setBookedDateLabel(created.pickupDate);
          setBookingConfirmedId(created.id);
        }}
        onFinishToHome={() => {
          onChangeBookingStep?.(null);
          setIsBooking(false);
          setActiveTab('home');
        }}
      />
    );
  }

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
        {/* Top App Bar (54px) */}
        <AppBar position="sticky">
          <Toolbar sx={{minHeight: 54, px: 2, justifyContent: 'space-between'}}>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{display: 'block', lineHeight: 1.1}}>
                Ruaka · +254 712 345 678
              </Typography>
              <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.25}}>
                {activeTab === 'home' && 'Hi Wanjiru'}
                {activeTab === 'pickups' && 'Your pickups'}
                {activeTab === 'earnings' && 'Earnings'}
                {activeTab === 'profile' && 'Profile'}
              </Typography>
            </Box>

            <Button
              variant="contained"
              color="primary"
              size="small"
              startIcon={<AddIcon />}
              onClick={() => setIsBooking(true)}
              sx={{minHeight: 40, px: 1.75}}
            >
              Sell tech
            </Button>
          </Toolbar>
        </AppBar>

        {stateMode === 'offline' ? <OfflineBanner /> : null}

        {/* Scrollable Content */}
        <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', pb: 2}}>
          {stateMode === 'loading' ? (
            <LoadingSkeletonView />
          ) : stateMode === 'error' ? (
            <ErrorView onRetry={onRetry} />
          ) : activeTab === 'home' ? (
            <Box sx={{p: 2}}>
              {bookingConfirmedId ? (
                <Paper
                  variant="outlined"
                  sx={{
                    px: 2,
                    py: 1.25,
                    mb: 2,
                    borderRadius: '14px',
                    bgcolor: '#E6F7EF',
                    borderColor: 'success.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Typography variant="caption" sx={{fontWeight: 600, color: '#0D6E48'}}>
                    Pickup {bookingConfirmedId} booked for {bookedDateLabel}.
                  </Typography>
                  <Button
                    size="small"
                    onClick={() => setBookingConfirmedId(null)}
                    sx={{minHeight: 36, minWidth: 48}}
                  >
                    OK
                  </Button>
                </Paper>
              ) : null}

              {/* STATE 1: NEW USER */}
              {journeyState === 'new' && (
                <Stack spacing={2}>
                  {/* Big Friendly CTA Card */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: '20px',
                      bgcolor: 'secondary.main',
                      color: '#FFFFFF',
                    }}
                  >
                    <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2}}>
                      <Box sx={{flex: 1, minWidth: 0}}>
                        <Typography variant="caption" sx={{color: '#A7EBC8', fontWeight: 600, display: 'block'}}>
                          Old tech. Fresh cash. Green Kenya.
                        </Typography>
                        <Typography variant="h6" sx={{mt: 0.75, lineHeight: 1.25, fontSize: '1.15rem'}}>
                          Turn e-waste into M-Pesa — What’s my gadget worth?
                        </Typography>
                      </Box>
                      <HeroCashTechIllustration className="w-20 h-20 shrink-0" />
                    </Box>

                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      endIcon={<ChevronRightIcon />}
                      onClick={() => setIsBooking(true)}
                      sx={{mt: 2.25, borderRadius: '12px'}}
                    >
                      Check value &amp; book pickup
                    </Button>
                  </Paper>

                  {/* Zone Collection Day Card */}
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
                        width: 42,
                        height: 42,
                        borderRadius: '10px',
                        bgcolor: '#FFFFFF',
                        color: '#0D7A52',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <LocalShippingOutlinedIcon />
                    </Box>
                    <Box sx={{minWidth: 0}}>
                      <Typography variant="body2" sx={{fontWeight: 700, lineHeight: 1.3}}>
                        We collect in Ruaka every Wednesday
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                        9 am–5 pm · Free boda-boda pickup from your gate
                      </Typography>
                    </Box>
                  </Paper>

                  {/* How it works in 3 steps */}
                  <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                    <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 1.75}}>
                      How it works
                    </Typography>
                    <Stack spacing={1.75}>
                      {[
                        {
                          num: '1',
                          title: 'Pick your dead gadgets',
                          desc: 'See an instant KES estimate and book Wednesday in Ruaka.',
                        },
                        {
                          num: '2',
                          title: 'Mint Rider weighs at your gate',
                          desc: 'Your final payout is locked on the scale with a QR sticker.',
                        },
                        {
                          num: '3',
                          title: 'Hub checks & M-Pesa pays you',
                          desc: 'Once the hub clears the items, cash lands on your phone.',
                        },
                      ].map((step) => (
                        <Box key={step.num} sx={{display: 'flex', alignItems: 'flex-start', gap: 1.5}}>
                          <Box
                            sx={{
                              width: 28,
                              height: 28,
                              borderRadius: '8px',
                              bgcolor: 'primary.main',
                              color: 'primary.contrastText',
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              mt: 0.125,
                            }}
                          >
                            {step.num}
                          </Box>
                          <Box sx={{minWidth: 0}}>
                            <Typography variant="body2" sx={{fontWeight: 700, lineHeight: 1.3}}>
                              {step.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25, lineHeight: 1.45}}>
                              {step.desc}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Stack>
                  </Paper>

                  {/* Examples of what we buy */}
                  <Box sx={{pt: 0.5}}>
                    <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 1.25}}>
                      Examples of what we buy
                    </Typography>
                    <Box sx={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5}}>
                      {GADGET_RATE_CARDS.slice(0, 4).map((item) => (
                        <Paper
                          key={item.category}
                          variant="outlined"
                          onClick={() => setIsBooking(true)}
                          sx={{
                            p: 2,
                            borderRadius: '16px',
                            cursor: 'pointer',
                            transition: 'border-color 150ms ease, transform 120ms ease',
                            '&:hover': {borderColor: 'secondary.main'},
                            '&:active': {transform: 'scale(0.99)'},
                          }}
                        >
                          <Box
                            sx={{
                              width: 36,
                              height: 36,
                              borderRadius: '10px',
                              bgcolor: 'background.default',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <GadgetIcon category={item.category} className="w-5 h-5" />
                          </Box>
                          <Typography variant="body2" sx={{fontWeight: 700, mt: 1.25, lineHeight: 1.25}}>
                            {item.label}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              color: '#0D6E48',
                              fontWeight: 700,
                              fontVariantNumeric: 'tabular-nums',
                              display: 'block',
                              mt: 0.25,
                            }}
                          >
                            ~{formatKes(item.estUnitKes)}
                          </Typography>
                        </Paper>
                      ))}
                    </Box>
                  </Box>
                </Stack>
              )}

              {/* STATE 2: PICKUP BOOKED */}
              {journeyState === 'booked' && nextPickup && (
                <Stack spacing={2}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      borderRadius: '20px',
                      borderColor: 'secondary.main',
                      borderWidth: 1.5,
                    }}
                  >
                    <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5}}>
                      <Box sx={{minWidth: 0}}>
                        <Typography variant="caption" color="text.secondary" sx={{fontWeight: 600, display: 'block'}}>
                          Next pickup · {nextPickup.neighbourhood}
                        </Typography>
                        <Typography variant="h6" sx={{mt: 0.5, lineHeight: 1.2}}>
                          {nextPickup.pickupDate} · {nextPickup.timeWindow}
                        </Typography>
                      </Box>
                      <Typography
                        variant="h6"
                        sx={{
                          color: '#0D6E48',
                          fontVariantNumeric: 'tabular-nums',
                          whiteSpace: 'nowrap',
                          lineHeight: 1.2,
                        }}
                      >
                        {formatKes(nextPickup.finalDoorstepKes ?? nextPickup.estimatedMinKes)}
                      </Typography>
                    </Box>

                    {/* Key details separated cleanly with hairlines (no nested card box) */}
                    <Box
                      sx={{
                        mt: 2,
                        py: 1.75,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 1.5,
                      }}
                    >
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                          Items
                        </Typography>
                        <Typography variant="body2" sx={{fontWeight: 700, fontVariantNumeric: 'tabular-nums', mt: 0.25}}>
                          {nextPickup.items.length} items
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                          Offer
                        </Typography>
                        <Typography variant="body2" sx={{fontWeight: 700, fontVariantNumeric: 'tabular-nums', mt: 0.25}}>
                          {formatKes(nextPickup.estimatedMinKes)}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                          Pickup code
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 700,
                            fontFamily: '"JetBrains Mono", monospace',
                            fontVariantNumeric: 'tabular-nums',
                            mt: 0.25,
                          }}
                        >
                          {nextPickup.pickupCode || '4821'}
                        </Typography>
                      </Box>
                    </Box>

                    <DualStatusCompact
                      itemStatus={nextPickup.itemStatus}
                      moneyStatus={nextPickup.moneyStatus}
                    />

                    <Box sx={{mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1}}>
                      <Typography variant="caption" color="text.secondary">
                        Code <strong style={{fontFamily: '"JetBrains Mono", monospace', color: '#0C291E'}}>{nextPickup.pickupCode || '4821'}</strong> · {nextPickup.riderName}
                      </Typography>
                      <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0}}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="secondary"
                          onClick={() => setCollectionDayState(true, 'rider-way')}
                          sx={{minHeight: 40, borderRadius: '10px', px: 1.5}}
                        >
                          Collection day
                        </Button>
                        <Button
                          size="small"
                          color="secondary"
                          onClick={() => openPickupByStatus(nextPickup)}
                          sx={{minHeight: 40, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                        >
                          Details
                        </Button>
                      </Box>
                    </Box>
                  </Paper>

                  {/* Sell more CTA */}
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      borderRadius: '20px',
                      bgcolor: '#E6F7EF',
                      borderColor: '#BEEAD6',
                    }}
                  >
                    <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.25}}>
                      Found another dead charger or phone?
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.75, mb: 2, lineHeight: 1.45}}>
                      Add another pickup while our Ruaka rider is in your area on Wednesdays.
                    </Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      startIcon={<AddIcon />}
                      onClick={() => setIsBooking(true)}
                      sx={{borderRadius: '12px'}}
                    >
                      Sell more
                    </Button>
                  </Paper>
                </Stack>
              )}

              {/* STATE 3: RETURNING USER */}
              {journeyState === 'returning' && (
                <Stack spacing={2}>
                  {/* Impact & Total Earned Card */}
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
                      <EcoLeafIcon fontSize="small" />
                      <Typography variant="caption" sx={{fontWeight: 700, color: '#A7EBC8'}}>
                        Your EcoMint impact in Ruaka
                      </Typography>
                    </Box>
                    <Typography variant="h6" sx={{mt: 1, lineHeight: 1.25}}>
                      You've kept {Math.round(totalDivertedGrams / 1000)} kg of e-waste out of landfill
                    </Typography>

                    <Divider sx={{my: 2, borderColor: 'rgba(255,255,255,0.16)'}} />

                    <Box sx={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2}}>
                      <Box>
                        <Typography variant="caption" sx={{color: '#A7EBC8', display: 'block'}}>
                          Total earned
                        </Typography>
                        <Typography
                          variant="h4"
                          sx={{fontVariantNumeric: 'tabular-nums', lineHeight: 1.1, mt: 0.25}}
                        >
                          {formatKes(totalEarnedKes)}
                        </Typography>
                      </Box>
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={() => setIsBooking(true)}
                        sx={{minHeight: 44, px: 2, borderRadius: '12px'}}
                      >
                        Sell more
                      </Button>
                    </Box>
                  </Paper>

                  {/* Recent Pickups with Payment Status */}
                  <Box sx={{pt: 0.25}}>
                    <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1}}>
                      <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                        Recent pickups
                      </Typography>
                      <Button
                        size="small"
                        color="secondary"
                        onClick={() => setActiveTab('pickups')}
                        sx={{minHeight: 36}}
                      >
                        See all
                      </Button>
                    </Box>
                    <Stack spacing={1.5}>
                      {visiblePickups.slice(0, 3).map((pickup) => {
                        const isCollectionDayActive =
                          pickup.itemStatus === 'Booked' ||
                          pickup.itemStatus === 'Scheduled' ||
                          pickup.itemStatus === 'Rider on the way' ||
                          pickup.itemStatus === 'Arrived' ||
                          pickup.itemStatus === 'Missed';
                        return (
                          <Paper
                            key={pickup.id}
                            variant="outlined"
                            onClick={() => openPickupByStatus(pickup)}
                            sx={{
                              p: 2,
                              borderRadius: '16px',
                              cursor: 'pointer',
                            }}
                          >
                            <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5}}>
                              <Box sx={{minWidth: 0}}>
                                <Typography variant="caption" color="text.secondary" sx={{fontFamily: '"JetBrains Mono", monospace'}}>
                                  {pickup.id} · {pickup.pickupDate}
                                </Typography>
                                <Typography variant="body2" sx={{fontWeight: 700, mt: 0.25}} noWrap>
                                  {pickup.items.map((i) => i.name).join(', ')}
                                </Typography>
                              </Box>
                              <Typography
                                variant="subtitle2"
                                sx={{fontWeight: 700, fontVariantNumeric: 'tabular-nums', ml: 1.5, whiteSpace: 'nowrap'}}
                              >
                                {formatKes(pickup.finalDoorstepKes ?? pickup.estimatedMinKes)}
                              </Typography>
                            </Box>
                            <DualStatusCompact
                              itemStatus={pickup.itemStatus}
                              moneyStatus={pickup.moneyStatus}
                            />
                            <Typography
                              variant="caption"
                              sx={{
                                display: 'block',
                                mt: 1.25,
                                fontWeight: 600,
                                color: isCollectionDayActive ? '#0D6E48' : 'text.secondary',
                              }}
                            >
                              {isCollectionDayActive
                                ? 'Open collection day tracker →'
                                : 'View handover receipt & M-Pesa status →'}
                            </Typography>
                          </Paper>
                        );
                      })}
                    </Stack>
                  </Box>

                  {/* Referral Code Card */}
                  <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px', bgcolor: '#FFF8EB', borderColor: '#F0D37A'}}>
                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 0.75}}>
                      <ShareOutlinedIcon fontSize="small" sx={{color: '#8C5200'}} />
                      <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                        Invite a Ruaka neighbour
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block', lineHeight: 1.5, mb: 1.75}}>
                      Share your code. You both get KES 200 added to M-Pesa when their first pickup is paid.
                    </Typography>
                    <Box
                      sx={{
                        p: 0.75,
                        pl: 1.75,
                        borderRadius: '12px',
                        bgcolor: '#FFFFFF',
                        border: '1px solid #E5E0D5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{fontFamily: '"JetBrains Mono", monospace', fontWeight: 700}}
                      >
                        WANJIRU-RKA
                      </Typography>
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        startIcon={referralCopied ? <CheckIcon /> : <ContentCopyOutlinedIcon />}
                        onClick={handleCopyReferral}
                        sx={{minHeight: 40, px: 2, borderRadius: '8px'}}
                      >
                        {referralCopied ? 'Copied' : 'Copy'}
                      </Button>
                    </Box>
                  </Paper>
                </Stack>
              )}
            </Box>
          ) : activeTab === 'pickups' ? (
            /* TAB 2: PICKUPS */
            stateMode === 'empty' || visiblePickups.length === 0 ? (
              <EmptyView
                title="No pickups yet"
                message="We collect in Ruaka every Wednesday (9 am–5 pm). Book your first pickup in two quick taps."
                ctaLabel="What's my gadget worth?"
                onAction={() => setIsBooking(true)}
              />
            ) : (
              <Stack spacing={1.5} sx={{p: 2}}>
                {visiblePickups.map((pickup) => (
                  <Paper
                    key={pickup.id}
                    variant="outlined"
                    onClick={() => openPickupByStatus(pickup)}
                    sx={{p: 2, borderRadius: '16px', cursor: 'pointer'}}
                  >
                    <Box sx={{display: 'flex', justifyContent: 'space-between', mb: 1.5}}>
                      <Box sx={{minWidth: 0}}>
                        <Typography variant="caption" color="text.secondary" sx={{fontFamily: '"JetBrains Mono", monospace'}}>
                          {pickup.id} · {pickup.pickupDate}
                        </Typography>
                        <Typography variant="body2" sx={{fontWeight: 700, mt: 0.25}} noWrap>
                          {pickup.items.map((i) => i.name).join(', ')}
                        </Typography>
                      </Box>
                      <Typography variant="subtitle2" sx={{fontWeight: 700, fontVariantNumeric: 'tabular-nums', ml: 1.5, whiteSpace: 'nowrap'}}>
                        {formatKes(pickup.finalDoorstepKes ?? pickup.estimatedMinKes)}
                      </Typography>
                    </Box>
                    <DualStatusCompact
                      itemStatus={pickup.itemStatus}
                      moneyStatus={pickup.moneyStatus}
                    />
                  </Paper>
                ))}
              </Stack>
            )
          ) : activeTab === 'earnings' ? (
            /* TAB 3: EARNINGS */
            <Stack spacing={2} sx={{p: 2}}>
              <Box sx={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5}}>
                <Paper variant="outlined" sx={{p: 2, borderRadius: '16px'}}>
                  <Typography variant="caption" color="text.secondary">
                    Paid to M-Pesa
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{color: '#0D6E48', fontVariantNumeric: 'tabular-nums', mt: 0.5}}
                  >
                    {formatKes(totalEarnedKes)}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{p: 2, borderRadius: '16px'}}>
                  <Typography variant="caption" color="text.secondary">
                    Upcoming offers
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{color: '#8C5200', fontVariantNumeric: 'tabular-nums', mt: 0.5}}
                  >
                    {formatKes(
                      visiblePickups
                        .filter((p) => p.moneyStatus !== 'Paid' && p.itemStatus !== 'Cancelled')
                        .reduce((s, p) => s + (p.finalDoorstepKes ?? p.estimatedMinKes), 0)
                    )}
                  </Typography>
                </Paper>
              </Box>

              {visiblePickups.length === 0 ? (
                <EmptyView
                  title="No M-Pesa payouts yet"
                  message="Once you sell dead tech, every doorstep offer and M-Pesa receipt shows here."
                  ctaLabel="Book a Ruaka pickup"
                  onAction={() => setIsBooking(true)}
                />
              ) : (
                <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                  {visiblePickups.map((pickup, idx) => (
                    <Box key={pickup.id}>
                      {idx > 0 ? <Divider /> : null}
                      <Box
                        onClick={() => openPickupByStatus(pickup)}
                        sx={{
                          p: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                        }}
                      >
                        <Box>
                          <Typography variant="body2" sx={{fontWeight: 700}}>
                            {pickup.id} · {pickup.moneyStatus}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {pickup.mpesaRef
                              ? `M-Pesa Ref ${pickup.mpesaRef}`
                              : `${pickup.pickupDate} · Items: ${pickup.itemStatus}`}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>
                          {formatKes(pickup.finalDoorstepKes ?? pickup.estimatedMinKes)}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Paper>
              )}
            </Stack>
          ) : (
            /* TAB 4: PROFILE */
            <Stack spacing={2} sx={{p: 2}}>
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px', display: 'flex', alignItems: 'center', gap: 1.75}}>
                <Avatar sx={{width: 52, height: 52, bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700}}>
                  WK
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{fontWeight: 700}}>
                    Wanjiru Kamau
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{fontFamily: '"JetBrains Mono", monospace', display: 'block'}}>
                    +254 712 345 678
                  </Typography>
                </Box>
              </Paper>

              <Paper variant="outlined" sx={{p: 2, borderRadius: '16px'}}>
                <Stack spacing={1.5}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Collection address
                    </Typography>
                    <Typography variant="body2" sx={{fontWeight: 600}}>
                      Ruaka · Blue gate opposite Naivas
                    </Typography>
                  </Box>
                  <Divider />
                  <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                    <CalendarMonthOutlinedIcon fontSize="small" sx={{color: '#0D7A52'}} />
                    <Typography variant="caption" color="text.secondary">
                      Zone collection day: <strong style={{color: '#0C291E'}}>Every Wednesday (9 am–5 pm)</strong>
                    </Typography>
                  </Box>
                </Stack>
              </Paper>

              {onSignOut ? (
                <Button
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  startIcon={<LogoutOutlinedIcon />}
                  onClick={onSignOut}
                  sx={{bgcolor: 'background.paper'}}
                >
                  Sign out
                </Button>
              ) : null}
            </Stack>
          )}
        </Box>

        {/* Bottom Navigation Bar: Home, Pickups, Earnings, Profile */}
        <Paper
          square
          elevation={0}
          sx={{borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
        >
          <BottomNavigation
            showLabels
            value={activeTab}
            onChange={(_, val: MinterTab) => setActiveTab(val)}
            sx={{
              height: 64,
              bgcolor: 'transparent',
              '& .MuiBottomNavigationAction-root': {
                minWidth: 64,
                color: 'text.secondary',
              },
              '& .Mui-selected': {
                color: '#0C291E',
                '& .MuiBottomNavigationAction-label': {
                  fontWeight: 700,
                  fontSize: '0.7rem',
                },
              },
            }}
          >
            <BottomNavigationAction label="Home" value="home" icon={<HomeOutlinedIcon />} />
            <BottomNavigationAction label="Pickups" value="pickups" icon={<Inventory2OutlinedIcon />} />
            <BottomNavigationAction label="Earnings" value="earnings" icon={<AccountBalanceWalletOutlinedIcon />} />
            <BottomNavigationAction label="Profile" value="profile" icon={<PersonOutlineIcon />} />
          </BottomNavigation>
        </Paper>
      </Box>
    </ThemeProvider>
  );
}
