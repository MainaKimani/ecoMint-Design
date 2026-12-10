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
  TextField,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import StarBorderOutlinedIcon from '@mui/icons-material/StarBorderOutlined';
import StarOutlinedIcon from '@mui/icons-material/StarOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import TwoWheelerOutlinedIcon from '@mui/icons-material/TwoWheelerOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import {
  PickupRecord,
  PostCollectionStepId,
  ScreenStateMode,
} from '../../types/ecomint';
import {buildEcoMintMuiTheme} from '../../theme/ecoMintMuiTheme';
import {formatKes, formatWeight} from '../../utils/formatters';
import {DesignDirectionId} from '../DesignSystemPreview';
import {OfflineBanner} from '../StateViews';

interface PostCollectionFlowProps {
  direction?: DesignDirectionId;
  stateMode: ScreenStateMode;
  pickup?: PickupRecord;
  activeStepOverride?: PostCollectionStepId;
  onStepChange?: (step: PostCollectionStepId) => void;
  onBack: () => void;
  onUpdatePayoutPhone?: (pickupId: string, nextPhone: string) => void;
}

interface ReceiptItemLine {
  id: string;
  name: string;
  condition: string;
  grams: number;
  amountKes: number;
}

const DEFAULT_RECEIPT_ITEMS: ReceiptItemLine[] = [
  {
    id: 'pc-1',
    name: 'Samsung Galaxy A14',
    condition: 'Broken screen',
    grams: 210,
    amountKes: 850,
  },
  {
    id: 'pc-2',
    name: 'Tecno Spark 10',
    condition: 'Powers on',
    grams: 190,
    amountKes: 850,
  },
  {
    id: 'pc-3',
    name: 'HP EliteBook 840 G5',
    condition: 'Powers on',
    grams: 1500,
    amountKes: 1750,
  },
  {
    id: 'pc-4',
    name: '1 Microwave',
    condition: 'Bulk e-waste',
    grams: 13200,
    amountKes: 110,
  },
  {
    id: 'pc-5',
    name: '1 bag of chargers',
    condition: 'Bulk e-waste',
    grams: 1200,
    amountKes: 50,
  },
];

const ITEM_TRACK_STEPS = [
  {
    id: 'Collected',
    label: 'Collected',
    detail: 'Weighed & QR-tagged at your gate',
  },
  {
    id: 'In transit',
    label: 'In transit',
    detail: 'With Kevin Otieno on boda-boda',
  },
  {
    id: 'Received at hub',
    label: 'Received at hub',
    detail: 'Scanned in at EcoMint Hub, Ruaka',
  },
  {
    id: 'Checked',
    label: 'Checked',
    detail: 'Hub Agent confirmed weights & items',
  },
] as const;

const MONEY_TRACK_STEPS = [
  {
    id: 'Awaiting hub check',
    label: 'Awaiting hub check',
    detail: 'KES 3,610 locked until hub confirms items',
  },
  {
    id: 'Ready for approval',
    label: 'Ready for approval',
    detail: 'Hub check passed · queued for finance',
  },
  {
    id: 'Approved',
    label: 'Approved',
    detail: 'Payout approved by EcoMint finance',
  },
  {
    id: 'Paid',
    label: 'Paid',
    detail: 'Sent to M-Pesa +254 712 345 678',
  },
] as const;

const RIDER_QUICK_TAGS = [
  'Punctual',
  'Fair weighing',
  'Polite',
  'Careful handling',
  'Fast handover',
];

const SCREEN_TABS: {id: PostCollectionStepId; label: string}[] = [
  {id: 'handover-receipt', label: '1. Receipt'},
  {id: 'tracking', label: '2. Tracking'},
  {id: 'paid', label: '3. Paid'},
  {id: 'on-hold', label: '4. On hold'},
  {id: 'payout-failed', label: '5. Failed'},
];

export function PostCollectionFlow({
  direction = 'mint-ledger',
  stateMode,
  pickup,
  activeStepOverride,
  onStepChange,
  onBack,
  onUpdatePayoutPhone,
}: PostCollectionFlowProps) {
  const theme = useMemo(() => buildEcoMintMuiTheme(direction), [direction]);

  const [localStep, setLocalStep] = useState<PostCollectionStepId>(
    activeStepOverride ?? 'handover-receipt'
  );
  const step = activeStepOverride ?? localStep;

  const setStep = (next: PostCollectionStepId) => {
    setLocalStep(next);
    onStepChange?.(next);
  };

  useEffect(() => {
    if (activeStepOverride) {
      setLocalStep(activeStepOverride);
    }
  }, [activeStepOverride]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [helpSheetOpen, setHelpSheetOpen] = useState(false);
  const [callbackRequested, setCallbackRequested] = useState(false);

  // Tracking interactive preview state
  const [itemTrackIndex, setItemTrackIndex] = useState<number>(2); // Received at hub
  const [moneyTrackIndex, setMoneyTrackIndex] = useState<number>(1); // Ready for approval

  // Paid rating state
  const [ratingStars, setRatingStars] = useState<number>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Punctual',
    'Fair weighing',
  ]);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  // Payout failed retry & phone edit state
  const [editingPhone, setEditingPhone] = useState(false);
  const [phoneDigits, setPhoneDigits] = useState('712 345 678');
  const [activeMpesaPhone, setActiveMpesaPhone] = useState(
    pickup?.minterPhone || '+254 712 345 678'
  );
  const [retryStatusMessage, setRetryStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (pickup?.minterPhone) {
      setActiveMpesaPhone(pickup.minterPhone);
    }
  }, [pickup?.minterPhone]);

  useEffect(() => {
    if (!pickup) return;
    if (pickup.itemStatus === 'Collected') setItemTrackIndex(0);
    else if (pickup.itemStatus === 'In transit') setItemTrackIndex(1);
    else if (pickup.itemStatus === 'Received at hub') setItemTrackIndex(2);
    else if (pickup.itemStatus === 'Checked' || pickup.itemStatus === 'Completed') {
      setItemTrackIndex(3);
    }

    if (pickup.moneyStatus === 'Awaiting hub check') setMoneyTrackIndex(0);
    else if (pickup.moneyStatus === 'Ready for approval') setMoneyTrackIndex(1);
    else if (pickup.moneyStatus === 'Approved') setMoneyTrackIndex(2);
    else if (pickup.moneyStatus === 'Paid') setMoneyTrackIndex(3);
  }, [pickup]);

  const receiptRef =
    pickup?.qrBatchCode && pickup.qrBatchCode.startsWith('ECM-')
      ? pickup.qrBatchCode
      : 'ECM-7Q4K2';
  const collectionDateTime = `${pickup?.pickupDate || 'Wed 4 Dec'} · 9:48 am`;
  const riderDisplayName = pickup?.riderName || 'Kevin Otieno';
  const hubDisplayName = 'EcoMint Hub, Ruaka';

  // Use exact requested 16.3 kg & KES 3,610 items when showcasing the handover flow,
  // or adapt cleanly when inspecting an existing historical completed pickup.
  const isHistoricalCompleted =
    pickup && (pickup.id === 'EM-1039' || pickup.id === 'EM-1031');

  const receiptItems: ReceiptItemLine[] = useMemo(() => {
    if (isHistoricalCompleted && pickup) {
      return pickup.items.map((it) => ({
        id: it.id,
        name: it.name,
        condition:
          it.category === 'microwave' || it.category === 'cable' || it.category === 'charger'
            ? 'Bulk e-waste'
            : 'Verified',
        grams: it.doorstepGrams ?? it.estimatedGrams,
        amountKes: it.doorstepKes ?? pickup.finalDoorstepKes ?? pickup.estimatedMinKes,
      }));
    }
    return DEFAULT_RECEIPT_ITEMS;
  }, [isHistoricalCompleted, pickup]);

  const totalGrams = useMemo(
    () => receiptItems.reduce((sum, it) => sum + it.grams, 0),
    [receiptItems]
  );
  const totalKes = useMemo(
    () => receiptItems.reduce((sum, it) => sum + it.amountKes, 0),
    [receiptItems]
  );

  const mpesaReference = pickup?.mpesaRef || 'SJL8K4M21P';

  const showNotice = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleCopyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Ignore iframe clipboard restriction
    }
    showNotice(`${label} copied: ${value}`);
  };

  const handleShareReceipt = async () => {
    const summary = `EcoMint Handover Receipt ${receiptRef}\n${collectionDateTime}\nTotal weight: ${formatWeight(totalGrams)}\nTOTAL: ${formatKes(totalKes)}\nDestination: ${hubDisplayName}\nPayment status: Awaiting hub check`;
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      // Ignore iframe clipboard restriction
    }
    showNotice(`Receipt ${receiptRef} summary copied to share`);
  };

  const handleDownloadReceipt = () => {
    const lines = [
      `ECOMINT HANDOVER RECEIPT`,
      `Reference: ${receiptRef}`,
      `Date: ${collectionDateTime}`,
      `Seller: ${pickup?.minterName || 'Wanjiru Kamau'} (${activeMpesaPhone})`,
      `Rider: ${riderDisplayName} · Plate KMDX 123Y`,
      `Destination: ${hubDisplayName}`,
      `Payment status: Awaiting hub check`,
      ``,
      `ITEMS COLLECTED`,
      ...receiptItems.map(
        (it) =>
          `- ${it.name} (${it.condition}) | ${formatWeight(it.grams)} | ${formatKes(it.amountKes)}`
      ),
      ``,
      `Total weight: ${formatWeight(totalGrams)}`,
      `TOTAL: ${formatKes(totalKes)}`,
    ].join('\n');

    try {
      const blob = new Blob([lines], {type: 'text/plain;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${receiptRef}-ecomint-receipt.txt`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback gracefully in restricted preview environments
    }
    showNotice(`Downloaded ${receiptRef}-ecomint-receipt.txt`);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveRetryPhone = () => {
    const clean = phoneDigits.replace(/\D/g, '');
    if (clean.length < 9) {
      showNotice('Enter a valid 9-digit Safaricom M-Pesa number');
      return;
    }
    const formatted = `+254 ${clean.slice(0, 3)} ${clean.slice(3, 6)} ${clean.slice(6, 9)}`;
    setActiveMpesaPhone(formatted);
    setEditingPhone(false);
    setRetryStatusMessage(`Payout retry scheduled for ${formatted}`);
    if (pickup?.id) {
      onUpdatePayoutPhone?.(pickup.id, formatted);
    }
  };

  const stepTitle =
    step === 'handover-receipt'
      ? 'Handover receipt'
      : step === 'tracking'
      ? 'Track items & money'
      : step === 'paid'
      ? 'Payout sent'
      : step === 'on-hold'
      ? 'Payout on hold'
      : 'Payout update';

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden',
          bgcolor: 'background.default',
          color: 'text.primary',
        }}
      >
        {/* Top App Bar */}
        <AppBar position="sticky">
          <Toolbar sx={{minHeight: 54, px: 1, gap: 0.5}}>
            <IconButton
              onClick={onBack}
              aria-label="Back to pickups"
              sx={{minWidth: 48, minHeight: 48, color: 'text.primary'}}
            >
              <ArrowBackIcon />
            </IconButton>
            <Box sx={{flex: 1, minWidth: 0}}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{display: 'block', lineHeight: 1.1, fontFamily: '"JetBrains Mono", monospace'}}
              >
                {receiptRef} · {pickup?.pickupDate || 'Wed 4 Dec'}
              </Typography>
              <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.25}} noWrap>
                {stepTitle}
              </Typography>
            </Box>
          </Toolbar>
        </AppBar>

        {stateMode === 'offline' ? <OfflineBanner /> : null}

        {/* In-phone segmented screen switcher */}
        <Box
          sx={{
            px: 1.5,
            py: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: '#F3EFE6',
            display: 'flex',
            gap: 0.75,
            overflowX: 'auto',
            flexShrink: 0,
          }}
        >
          {SCREEN_TABS.map((tab) => {
            const active = step === tab.id;
            return (
              <Button
                key={tab.id}
                size="small"
                variant={active ? 'contained' : 'text'}
                color={active ? 'secondary' : 'inherit'}
                onClick={() => setStep(tab.id)}
                sx={{
                  minHeight: 34,
                  px: 1.25,
                  borderRadius: '8px',
                  fontSize: '0.72rem',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  bgcolor: active ? 'secondary.main' : '#FFFFFF',
                  color: active ? '#FFFFFF' : 'text.primary',
                  border: active ? 'none' : '1px solid #E5E0D5',
                }}
              >
                {tab.label}
              </Button>
            );
          })}
        </Box>

        {/* Inline Toast Banner */}
        {toastMessage ? (
          <Box sx={{px: 2, pt: 1.25}}>
            <Alert
              severity="success"
              onClose={() => setToastMessage(null)}
              sx={{borderRadius: '12px', py: 0.25}}
            >
              <Typography variant="caption" sx={{fontWeight: 600}}>
                {toastMessage}
              </Typography>
            </Alert>
          </Box>
        ) : null}

        {/* Scrollable Content */}
        <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2, pb: 3}}>
          {/* 1. HANDOVER RECEIPT */}
          {step === 'handover-receipt' && (
            <Stack spacing={2}>
              {/* Receipt Summary Header Card */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2.25,
                  borderRadius: '16px',
                  bgcolor: '#FFFFFF',
                  borderColor: '#D8E5DE',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 1.5,
                  }}
                >
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                      Handover receipt
                    </Typography>
                    <Box sx={{display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.25}}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontFamily: '"JetBrains Mono", monospace',
                          fontWeight: 800,
                          letterSpacing: '0.02em',
                        }}
                      >
                        {receiptRef}
                      </Typography>
                      <IconButton
                        size="small"
                        aria-label="Copy receipt reference"
                        onClick={() => handleCopyText(receiptRef, 'Reference')}
                        sx={{width: 32, height: 32, color: 'text.secondary'}}
                      >
                        <ContentCopyOutlinedIcon sx={{fontSize: 16}} />
                      </IconButton>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                      {collectionDateTime}
                    </Typography>
                  </Box>

                  {/* Payment status chip: Awaiting hub check */}
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.75,
                      px: 1.25,
                      py: 0.75,
                      borderRadius: '10px',
                      bgcolor: '#FFF5D6',
                      border: '1px solid #F0D37A',
                      color: '#8C5200',
                      flexShrink: 0,
                    }}
                  >
                    <AccountBalanceWalletOutlinedIcon sx={{fontSize: 15}} />
                    <Typography variant="caption" sx={{fontWeight: 700, lineHeight: 1.1}}>
                      Awaiting hub check
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{my: 1.75}} />

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                      Total weight
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{fontWeight: 800, fontVariantNumeric: 'tabular-nums', mt: 0.25}}
                    >
                      {formatWeight(totalGrams)}
                    </Typography>
                  </Box>
                  <Box sx={{textAlign: 'right'}}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{display: 'block', fontWeight: 700}}
                    >
                      TOTAL
                    </Typography>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 800,
                        color: '#0D6E48',
                        fontVariantNumeric: 'tabular-nums',
                        lineHeight: 1.1,
                        mt: 0.25,
                      }}
                    >
                      {formatKes(totalKes)}
                    </Typography>
                  </Box>
                </Box>
              </Paper>

              {/* Itemized List */}
              <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                <Box sx={{px: 2, py: 1.5, bgcolor: '#F8F5ED', borderBottom: '1px solid', borderColor: 'divider'}}>
                  <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                    Collected items ({receiptItems.length})
                  </Typography>
                </Box>
                {receiptItems.map((item, idx) => (
                  <Box key={item.id}>
                    {idx > 0 ? <Divider /> : null}
                    <Box
                      sx={{
                        px: 2,
                        py: 1.5,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 1.5,
                      }}
                    >
                      <Box sx={{minWidth: 0}}>
                        <Typography variant="body2" sx={{fontWeight: 700}} noWrap>
                          {item.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{display: 'block', mt: 0.25, fontVariantNumeric: 'tabular-nums'}}
                        >
                          {item.condition} · {formatWeight(item.grams)}
                        </Typography>
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 700,
                          fontVariantNumeric: 'tabular-nums',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                      >
                        {formatKes(item.amountKes)}
                      </Typography>
                    </Box>
                  </Box>
                ))}
                <Divider />
                <Box
                  sx={{
                    px: 2,
                    py: 1.5,
                    bgcolor: '#FAF8F2',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="body2" sx={{fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>
                    Total · {formatWeight(totalGrams)}
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    sx={{fontWeight: 800, color: '#0D6E48', fontVariantNumeric: 'tabular-nums'}}
                  >
                    TOTAL {formatKes(totalKes)}
                  </Typography>
                </Box>
              </Paper>

              {/* Rider Card */}
              <Paper variant="outlined" sx={{p: 2, borderRadius: '16px'}}>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 1}}>
                  Collected by Mint Rider
                </Typography>
                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5}}>
                  <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0}}>
                    <Avatar
                      sx={{
                        width: 48,
                        height: 48,
                        bgcolor: '#E6F7EF',
                        color: '#0C291E',
                        border: '2px solid #2EE59D',
                        fontWeight: 700,
                      }}
                    >
                      KO
                    </Avatar>
                    <Box sx={{minWidth: 0}}>
                      <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                        {riderDisplayName}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: 'block',
                          fontFamily: '"JetBrains Mono", monospace',
                          fontWeight: 600,
                          mt: 0.25,
                        }}
                      >
                        Plate KMDX 123Y
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      color: '#0D6E48',
                      flexShrink: 0,
                    }}
                  >
                    <VerifiedOutlinedIcon sx={{fontSize: 18}} />
                    <Typography variant="caption" sx={{fontWeight: 700}}>
                      Verified
                    </Typography>
                  </Box>
                </Box>
              </Paper>

              {/* Destination Hub + Small Map */}
              <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                <Box sx={{p: 2, pb: 1.5, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5}}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                      Destination hub
                    </Typography>
                    <Typography variant="subtitle2" sx={{fontWeight: 700, mt: 0.25}}>
                      {hubDisplayName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                      Along Limuru Rd · ~15 mins from your gate
                    </Typography>
                  </Box>
                  <LocationOnOutlinedIcon sx={{color: '#0D7A52', mt: 0.25}} />
                </Box>

                {/* Small Destination Map */}
                <Box sx={{height: 132, position: 'relative', bgcolor: '#EDE9DF', borderTop: '1px solid', borderColor: 'divider'}}>
                  <svg viewBox="0 0 360 132" className="w-full h-full block" preserveAspectRatio="none" aria-hidden="true">
                    <rect width="360" height="132" fill="#EDE9DF" />
                    <rect x="18" y="14" width="76" height="36" rx="8" fill="#D8EFE2" />
                    <rect x="242" y="72" width="102" height="44" rx="8" fill="#D8EFE2" />
                    <path d="M0 78 L360 52" stroke="#FFFFFF" strokeWidth="9" />
                    <path d="M136 0 L156 132" stroke="#FFFFFF" strokeWidth="7" />
                    <path
                      d="M78 72 Q178 62 278 58"
                      stroke="#0D6E48"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                      fill="none"
                    />
                    <circle cx="78" cy="72" r="7" fill="#0C291E" />
                    <text x="52" y="96" fill="#2D4A3E" fontSize="9.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                      Your gate
                    </text>
                    <circle cx="278" cy="58" r="12" fill="#2EE59D" stroke="#0C291E" strokeWidth="2.2" />
                    <text x="278" y="61" textAnchor="middle" fill="#0C291E" fontSize="8.5" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
                      HUB
                    </text>
                    <text x="218" y="38" fill="#0C291E" fontSize="9.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                      EcoMint Hub, Ruaka
                    </text>
                  </svg>
                </Box>
              </Paper>

              {/* Share & Download */}
              <Box sx={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5}}>
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<ShareOutlinedIcon />}
                  onClick={handleShareReceipt}
                  sx={{minHeight: 48, borderRadius: '12px'}}
                >
                  Share
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<DownloadOutlinedIcon />}
                  onClick={handleDownloadReceipt}
                  sx={{minHeight: 48, borderRadius: '12px'}}
                >
                  Download
                </Button>
              </Box>
            </Stack>
          )}

          {/* 2. TRACKING: TWO SEPARATE PROGRESS TRACKS */}
          {step === 'tracking' && (
            <Stack spacing={2}>
              {/* Header Context Card */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: '16px',
                  bgcolor: '#FFFFFF',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{fontFamily: '"JetBrains Mono", monospace', display: 'block'}}
                  >
                    {receiptRef} · {formatWeight(totalGrams)}
                  </Typography>
                  <Typography variant="subtitle1" sx={{fontWeight: 700, mt: 0.25}}>
                    Locked doorstep payout
                  </Typography>
                </Box>
                <Typography
                  variant="h6"
                  sx={{fontWeight: 800, color: '#0D6E48', fontVariantNumeric: 'tabular-nums'}}
                >
                  {formatKes(totalKes)}
                </Typography>
              </Paper>

              {/* TRACK 1: YOUR ITEMS */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2.25,
                  borderRadius: '16px',
                  borderColor: '#BEEAD6',
                  bgcolor: '#FFFFFF',
                }}
              >
                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2}}>
                  <Box sx={{display: 'flex', alignItems: 'center', gap: 1.25}}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '12px',
                        bgcolor: '#E6F7EF',
                        color: '#0D6E48',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <TwoWheelerOutlinedIcon fontSize="small" />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                        Your items
                      </Typography>
                      <Typography variant="caption" sx={{color: '#0D6E48', fontWeight: 600}}>
                        {ITEM_TRACK_STEPS[itemTrackIndex].label}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{fontFamily: '"JetBrains Mono", monospace', fontWeight: 700}}
                  >
                    {itemTrackIndex + 1}/4
                  </Typography>
                </Box>

                <Stack spacing={0}>
                  {ITEM_TRACK_STEPS.map((st, idx) => {
                    const completed = idx < itemTrackIndex;
                    const current = idx === itemTrackIndex;
                    const isLast = idx === ITEM_TRACK_STEPS.length - 1;

                    return (
                      <Box
                        key={st.id}
                        onClick={() => setItemTrackIndex(idx)}
                        sx={{
                          display: 'flex',
                          gap: 1.5,
                          cursor: 'pointer',
                        }}
                      >
                        {/* Stepper dot & line */}
                        <Box sx={{display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 0.25}}>
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: completed || current ? '#0D7A52' : '#ECE8DD',
                              color: completed || current ? '#FFFFFF' : '#5A7569',
                              border: current ? '3px solid #A7EBC8' : 'none',
                              flexShrink: 0,
                            }}
                          >
                            {completed ? (
                              <CheckCircleOutlinedIcon sx={{fontSize: 15}} />
                            ) : (
                              <Typography variant="caption" sx={{fontSize: '0.68rem', fontWeight: 700}}>
                                {idx + 1}
                              </Typography>
                            )}
                          </Box>
                          {!isLast ? (
                            <Box
                              sx={{
                                width: 2,
                                flex: 1,
                                minHeight: 22,
                                my: 0.5,
                                bgcolor: completed ? '#0D7A52' : '#E5E0D5',
                              }}
                            />
                          ) : null}
                        </Box>

                        <Box sx={{pb: isLast ? 0 : 1.75}}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: current || completed ? 700 : 500,
                              color: current || completed ? 'text.primary' : 'text.secondary',
                            }}
                          >
                            {st.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                            {st.detail}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>
              </Paper>

              {/* TRACK 2: YOUR MONEY (VISUALLY DISTINCT) */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2.25,
                  borderRadius: '16px',
                  borderColor: '#F0D37A',
                  bgcolor: '#FFFDF7',
                }}
              >
                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2}}>
                  <Box sx={{display: 'flex', alignItems: 'center', gap: 1.25}}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '12px',
                        bgcolor: '#FFF5D6',
                        color: '#8C5200',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <AccountBalanceWalletOutlinedIcon fontSize="small" />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}}>
                        Your money
                      </Typography>
                      <Typography variant="caption" sx={{color: '#8C5200', fontWeight: 600}}>
                        {MONEY_TRACK_STEPS[moneyTrackIndex].label}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{fontFamily: '"JetBrains Mono", monospace', fontWeight: 700}}
                  >
                    {moneyTrackIndex + 1}/4
                  </Typography>
                </Box>

                <Stack spacing={0}>
                  {MONEY_TRACK_STEPS.map((st, idx) => {
                    const completed = idx < moneyTrackIndex;
                    const current = idx === moneyTrackIndex;
                    const isLast = idx === MONEY_TRACK_STEPS.length - 1;

                    return (
                      <Box
                        key={st.id}
                        onClick={() => setMoneyTrackIndex(idx)}
                        sx={{
                          display: 'flex',
                          gap: 1.5,
                          cursor: 'pointer',
                        }}
                      >
                        <Box sx={{display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 0.25}}>
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor:
                                st.id === 'Paid' && (completed || current)
                                  ? '#0D7A52'
                                  : completed || current
                                  ? '#C97B00'
                                  : '#EFEAE0',
                              color: completed || current ? '#FFFFFF' : '#5A7569',
                              border: current ? '3px solid #FBE39C' : 'none',
                              flexShrink: 0,
                            }}
                          >
                            {completed ? (
                              <CheckCircleOutlinedIcon sx={{fontSize: 15}} />
                            ) : (
                              <Typography variant="caption" sx={{fontSize: '0.68rem', fontWeight: 700}}>
                                {idx + 1}
                              </Typography>
                            )}
                          </Box>
                          {!isLast ? (
                            <Box
                              sx={{
                                width: 2,
                                flex: 1,
                                minHeight: 22,
                                my: 0.5,
                                bgcolor: completed ? '#C97B00' : '#E5E0D5',
                              }}
                            />
                          ) : null}
                        </Box>

                        <Box sx={{pb: isLast ? 0 : 1.75}}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: current || completed ? 700 : 500,
                              color: current || completed ? 'text.primary' : 'text.secondary',
                            }}
                          >
                            {st.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                            {st.detail}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>
              </Paper>

              <Typography variant="caption" color="text.secondary" sx={{textAlign: 'center', display: 'block'}}>
                Tap any step on either track to preview progress · Hub and M-Pesa run independently for safety.
              </Typography>
            </Stack>
          )}

          {/* 3. PAID: CELEBRATORY STATE */}
          {step === 'paid' && (
            <Stack spacing={2}>
              {/* Celebratory Money Card */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.75,
                  borderRadius: '20px',
                  bgcolor: 'secondary.main',
                  color: '#FFFFFF',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 2,
                  }}
                >
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: '16px',
                      bgcolor: '#2EE59D',
                      color: '#0C291E',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CheckCircleOutlinedIcon sx={{fontSize: 30}} />
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: '"JetBrains Mono", monospace',
                      color: '#A7EBC8',
                      fontWeight: 700,
                    }}
                  >
                    {receiptRef}
                  </Typography>
                </Box>

                <Typography variant="h5" sx={{fontWeight: 800, lineHeight: 1.2}}>
                  {formatKes(totalKes)} sent to M-Pesa {activeMpesaPhone}
                </Typography>

                <Typography variant="body2" sx={{color: '#D5F9EA', mt: 1, lineHeight: 1.5}}>
                  Your e-waste payout is in your M-Pesa wallet. Thank you for keeping Nairobi clean.
                </Typography>

                <Divider sx={{my: 2, borderColor: 'rgba(255,255,255,0.16)'}} />

                {/* M-Pesa Ref */}
                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1}}>
                  <Box>
                    <Typography variant="caption" sx={{color: '#A7EBC8', display: 'block'}}>
                      M-Pesa reference
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontWeight: 700,
                        letterSpacing: '0.03em',
                      }}
                    >
                      {mpesaReference}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<ContentCopyOutlinedIcon />}
                    onClick={() => handleCopyText(mpesaReference, 'M-Pesa ref')}
                    sx={{
                      minHeight: 40,
                      borderRadius: '10px',
                      color: '#FFFFFF',
                      borderColor: 'rgba(255,255,255,0.35)',
                    }}
                  >
                    Copy ref
                  </Button>
                </Box>
              </Paper>

              {/* Environmental Impact */}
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
                    width: 44,
                    height: 44,
                    borderRadius: '12px',
                    bgcolor: '#FFFFFF',
                    color: '#0D7A52',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <SpaOutlinedIcon />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{fontWeight: 800, color: '#0C291E'}}>
                    +{formatWeight(totalGrams)} kept out of landfill
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Safely sorted and recycled through EcoMint Hub, Ruaka.
                  </Typography>
                </Box>
              </Paper>

              {/* Rate Your Rider */}
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.75}}>
                  <Avatar
                    sx={{
                      width: 44,
                      height: 44,
                      bgcolor: '#E6F7EF',
                      color: '#0C291E',
                      fontWeight: 700,
                    }}
                  >
                    KO
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                      Rate your rider · {riderDisplayName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Bike KMDX 123Y · {hubDisplayName}
                    </Typography>
                  </Box>
                </Box>

                {/* Star Buttons */}
                <Box sx={{display: 'flex', justifyContent: 'space-between', gap: 0.5, mb: 2}}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= ratingStars;
                    return (
                      <IconButton
                        key={star}
                        aria-label={`Rate ${star} stars`}
                        onClick={() => {
                          setRatingStars(star);
                          setRatingSubmitted(false);
                        }}
                        sx={{
                          minWidth: 48,
                          minHeight: 48,
                          borderRadius: '12px',
                          bgcolor: filled ? '#FFF5D6' : '#FAF8F2',
                          border: '1px solid',
                          borderColor: filled ? '#F0D37A' : '#E5E0D5',
                          color: filled ? '#D98200' : '#8A9E94',
                        }}
                      >
                        {filled ? <StarOutlinedIcon /> : <StarBorderOutlinedIcon />}
                      </IconButton>
                    );
                  })}
                </Box>

                {/* Quick Tags */}
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 1}}>
                  What went well?
                </Typography>
                <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2}}>
                  {RIDER_QUICK_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <Button
                        key={tag}
                        size="small"
                        variant={active ? 'contained' : 'outlined'}
                        color={active ? 'primary' : 'secondary'}
                        onClick={() => {
                          toggleTag(tag);
                          setRatingSubmitted(false);
                        }}
                        sx={{
                          minHeight: 38,
                          px: 1.5,
                          borderRadius: '10px',
                          fontSize: '0.78rem',
                          borderColor: active ? 'transparent' : '#D9D3C5',
                        }}
                      >
                        {tag}
                      </Button>
                    );
                  })}
                </Box>

                <Button
                  variant="contained"
                  color="secondary"
                  fullWidth
                  onClick={() => {
                    setRatingSubmitted(true);
                    showNotice(`Thank you! Sent ${ratingStars}-star rating for ${riderDisplayName}`);
                  }}
                  sx={{minHeight: 48, borderRadius: '12px'}}
                >
                  {ratingSubmitted ? 'Rating sent — thank you' : 'Submit rider rating'}
                </Button>
              </Paper>
            </Stack>
          )}

          {/* 4. ON HOLD: CALM WARNING */}
          {step === 'on-hold' && (
            <Stack spacing={2}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2.5,
                  borderRadius: '16px',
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
                  <WarningAmberOutlinedIcon />
                </Box>

                <Typography variant="caption" sx={{fontWeight: 700, color: '#8C5200', display: 'block'}}>
                  Payout on hold · {receiptRef}
                </Typography>
                <Typography variant="h6" sx={{fontWeight: 800, mt: 0.5, lineHeight: 1.25}}>
                  We couldn't find one item at the hub. We're checking.
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{mt: 1.25, lineHeight: 1.55}}>
                  Your payout of <strong>{formatKes(totalKes)}</strong> is paused briefly while our Hub Lead verifies the rider's sealed bag at {hubDisplayName}.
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
                      title: 'Hub recount & tag check',
                      text: 'A Hub Lead checks every QR sticker and doorstep photo against your handover receipt.',
                    },
                    {
                      num: '02',
                      title: 'Your confirmed items stay protected',
                      text: 'Every item verified in the bag keeps its locked doorstep price.',
                    },
                    {
                      num: '03',
                      title: 'Update within 24 hours',
                      text: `We will call or SMS ${activeMpesaPhone} as soon as the check finishes and release your M-Pesa payout.`,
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

              <Button
                variant="contained"
                color="secondary"
                fullWidth
                startIcon={<SupportAgentOutlinedIcon />}
                onClick={() => {
                  setCallbackRequested(false);
                  setHelpSheetOpen(true);
                }}
                sx={{minHeight: 48, borderRadius: '12px'}}
              >
                Get help
              </Button>
            </Stack>
          )}

          {/* 5. PAYOUT FAILED */}
          {step === 'payout-failed' && (
            <Stack spacing={2}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2.5,
                  borderRadius: '16px',
                  bgcolor: '#FEF3F2',
                  borderColor: '#F3B8B2',
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '14px',
                    bgcolor: '#FDECEC',
                    color: '#B42318',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 1.75,
                  }}
                >
                  <ErrorOutlineOutlinedIcon />
                </Box>

                <Typography variant="caption" sx={{fontWeight: 700, color: '#B42318', display: 'block'}}>
                  M-Pesa transfer paused · {receiptRef}
                </Typography>
                <Typography variant="h6" sx={{fontWeight: 800, mt: 0.5, lineHeight: 1.25}}>
                  We couldn't send your money. We'll retry
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{mt: 1.25, lineHeight: 1.55}}>
                  Your <strong>{formatKes(totalKes)}</strong> payout is safe with EcoMint. Our transfer to <strong>{activeMpesaPhone}</strong> timed out and is queued for automatic retry.
                </Typography>
              </Paper>

              {retryStatusMessage ? (
                <Alert severity="success" sx={{borderRadius: '14px'}}>
                  <Typography variant="caption" sx={{fontWeight: 700}}>
                    {retryStatusMessage}
                  </Typography>
                </Alert>
              ) : null}

              {/* What to check */}
              <Paper variant="outlined" sx={{p: 2.25, borderRadius: '16px'}}>
                <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 1.5}}>
                  What to check
                </Typography>
                <Stack spacing={1.5}>
                  {[
                    {
                      title: 'Confirm your M-Pesa number',
                      detail: `Make sure ${activeMpesaPhone} is registered on M-Pesa and active.`,
                    },
                    {
                      title: 'Check your M-Pesa wallet limit',
                      detail: 'Transfers fail if your account has reached its daily or wallet balance cap.',
                    },
                    {
                      title: 'Recent SIM replacement',
                      detail: 'M-Pesa locks payouts for 48 hours after a SIM swap.',
                    },
                  ].map((check) => (
                    <Box key={check.title} sx={{display: 'flex', gap: 1.25, alignItems: 'flex-start'}}>
                      <CheckCircleOutlinedIcon sx={{fontSize: 18, color: '#0D7A52', mt: 0.25, flexShrink: 0}} />
                      <Box>
                        <Typography variant="body2" sx={{fontWeight: 700}}>
                          {check.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25, lineHeight: 1.45}}>
                          {check.detail}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>

                <Divider sx={{my: 2}} />

                {/* Check or change M-Pesa number inline */}
                {!editingPhone ? (
                  <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1}}>
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                        Current payout number
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{fontWeight: 700, fontFamily: '"JetBrains Mono", monospace'}}
                      >
                        {activeMpesaPhone}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      color="secondary"
                      onClick={() => setEditingPhone(true)}
                      sx={{minHeight: 40, textDecoration: 'underline', textUnderlineOffset: '4px'}}
                    >
                      Change number
                    </Button>
                  </Box>
                ) : (
                  <Stack spacing={1.25}>
                    <TextField
                      label="New M-Pesa phone number"
                      value={phoneDigits}
                      onChange={(e) => setPhoneDigits(e.target.value)}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <Typography
                              variant="body2"
                              sx={{fontWeight: 700, mr: 1, color: 'text.secondary'}}
                            >
                              +254
                            </Typography>
                          ),
                        },
                      }}
                      fullWidth
                    />
                    <Box sx={{display: 'flex', gap: 1}}>
                      <Button
                        variant="outlined"
                        color="secondary"
                        fullWidth
                        onClick={() => setEditingPhone(false)}
                        sx={{minHeight: 44, borderRadius: '10px'}}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        onClick={handleSaveRetryPhone}
                        sx={{minHeight: 44, borderRadius: '10px'}}
                      >
                        Save & retry
                      </Button>
                    </Box>
                  </Stack>
                )}
              </Paper>

              <Box sx={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5}}>
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<HelpOutlineOutlinedIcon />}
                  onClick={() => {
                    setCallbackRequested(false);
                    setHelpSheetOpen(true);
                  }}
                  sx={{minHeight: 48, borderRadius: '12px'}}
                >
                  Get help
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<RefreshOutlinedIcon />}
                  onClick={() =>
                    setRetryStatusMessage(
                      `Retry queued for ${activeMpesaPhone}. M-Pesa confirmation arrives within 5 mins.`
                    )
                  }
                  sx={{minHeight: 48, borderRadius: '12px'}}
                >
                  Retry now
                </Button>
              </Box>
            </Stack>
          )}
        </Box>

        {/* Bottom CTA Footer for Handover Receipt */}
        {step === 'handover-receipt' && (
          <Box
            sx={{
              p: 2,
              pt: 1.5,
              borderTop: '1px solid',
              borderColor: 'divider',
              bgcolor: '#FFFFFF',
            }}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              startIcon={<LocalShippingOutlinedIcon />}
              onClick={() => setStep('tracking')}
              sx={{minHeight: 48, borderRadius: '12px'}}
            >
              Track items & money
            </Button>
          </Box>
        )}

        {/* Phone-scoped Support / Get Help Bottom Sheet */}
        {helpSheetOpen && (
          <Box
            onClick={() => setHelpSheetOpen(false)}
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 25,
              bgcolor: 'rgba(12, 41, 30, 0.45)',
              display: 'flex',
              alignItems: 'flex-end',
            }}
          >
            <Paper
              onClick={(e) => e.stopPropagation()}
              elevation={4}
              sx={{
                width: '100%',
                p: 2.5,
                borderTopLeftRadius: '22px',
                borderTopRightRadius: '22px',
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
                bgcolor: '#FFFFFF',
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 4,
                  borderRadius: '99px',
                  bgcolor: '#D8D2C5',
                  mx: 'auto',
                  mb: 2,
                }}
              />
              <Typography variant="subtitle1" sx={{fontWeight: 800}}>
                EcoMint Support · {receiptRef}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.5, mb: 2}}>
                Our Ruaka hub team answers Mon–Sat, 8 am–6 pm.
              </Typography>

              {callbackRequested ? (
                <Alert severity="success" sx={{borderRadius: '12px', mb: 2}}>
                  <Typography variant="caption" sx={{fontWeight: 700}}>
                    Callback requested. Hub Lead Achieng will call {activeMpesaPhone} within 30 mins.
                  </Typography>
                </Alert>
              ) : (
                <Stack spacing={1.25} sx={{mb: 2}}>
                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    startIcon={<PhoneOutlinedIcon />}
                    onClick={() => setCallbackRequested(true)}
                    sx={{minHeight: 48, borderRadius: '12px'}}
                  >
                    Request a callback to {activeMpesaPhone}
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    fullWidth
                    startIcon={<ReceiptLongOutlinedIcon />}
                    onClick={() => {
                      setHelpSheetOpen(false);
                      setStep('handover-receipt');
                    }}
                    sx={{minHeight: 48, borderRadius: '12px'}}
                  >
                    View handover receipt ({receiptRef})
                  </Button>
                </Stack>
              )}

              <Button
                variant="text"
                color="secondary"
                fullWidth
                onClick={() => setHelpSheetOpen(false)}
                sx={{minHeight: 44}}
              >
                Close
              </Button>
            </Paper>
          </Box>
        )}
      </Box>
    </ThemeProvider>
  );
}
