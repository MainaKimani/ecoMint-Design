import React, {useEffect, useMemo, useState} from 'react';
import {
  AppBar,
  Box,
  Button,
  Divider,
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
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingBasketOutlinedIcon from '@mui/icons-material/ShoppingBasketOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import {
  BULK_CATEGORIES,
  computeBulkRangeKes,
  computeDeviceOfferKes,
  CONDITION_OPTIONS,
  DEVICE_CATEGORIES,
  DEVICE_MODELS,
  INITIAL_PRICE_CHECK_BASKET,
} from '../../data/priceCheckCatalog';
import {
  BookingStepId,
  BulkCategoryId,
  DeviceCategoryId,
  DeviceConditionId,
  PickupRecord,
  PriceCheckBasketItem,
  PriceCheckStepId,
  ScreenStateMode,
} from '../../types/ecomint';
import {buildEcoMintMuiTheme} from '../../theme/ecoMintMuiTheme';
import {formatKes} from '../../utils/formatters';
import {DesignDirectionId} from '../DesignSystemPreview';
import {
  BulkWeightHelperIllustration,
  ConditionExampleThumb,
  PriceCheckCategoryIcon,
} from '../EcoMintIllustrations';
import {BookingFlow} from './BookingFlow';

export type PriceCheckInternalStep = PriceCheckStepId | 'booking';

interface PriceCheckFlowProps {
  direction?: DesignDirectionId;
  stateMode: ScreenStateMode;
  pickupsCount: number;
  activeStepOverride?: PriceCheckStepId;
  bookingStepOverride?: BookingStepId | null;
  onStepChange?: (step: PriceCheckStepId) => void;
  onBookingStepChange?: (step: BookingStepId | null) => void;
  onClose: () => void;
  onBookPickup: (newPickup: PickupRecord) => void;
  onFinishToHome?: () => void;
}

export function PriceCheckFlow({
  direction = 'mint-ledger',
  stateMode,
  pickupsCount,
  activeStepOverride,
  bookingStepOverride,
  onStepChange,
  onBookingStepChange,
  onClose,
  onBookPickup,
  onFinishToHome,
}: PriceCheckFlowProps) {
  const theme = useMemo(() => buildEcoMintMuiTheme(direction), [direction]);

  const [internalStep, setInternalStep] = useState<PriceCheckInternalStep>(
    bookingStepOverride ? 'booking' : activeStepOverride ?? 'category'
  );

  // Sync when workbench jumps directly to a Price Check step or Booking step
  useEffect(() => {
    if (bookingStepOverride) {
      setInternalStep('booking');
    } else if (activeStepOverride) {
      setInternalStep(activeStepOverride);
    }
  }, [activeStepOverride, bookingStepOverride]);

  const goToStep = (next: PriceCheckInternalStep) => {
    setInternalStep(next);
    if (next === 'booking') {
      onBookingStepChange?.(bookingStepOverride ?? 'safety');
    } else {
      onBookingStepChange?.(null);
      onStepChange?.(next);
    }
  };

  // Selection state initialized to realistic sample defaults so jumping to any step looks authentic
  const [selectedDeviceCat, setSelectedDeviceCat] = useState<DeviceCategoryId>('phone');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedModelId, setSelectedModelId] = useState<string>('samsung-a14');
  const [selectedCondition, setSelectedCondition] =
    useState<DeviceConditionId>('broken-screen');

  const [selectedBulkCat, setSelectedBulkCat] = useState<BulkCategoryId>('microwaves');
  const [bulkWeightInput, setBulkWeightInput] = useState<string>('12');

  const [basket, setBasket] = useState<PriceCheckBasketItem[]>(INITIAL_PRICE_CHECK_BASKET);

  const selectedModel = useMemo(
    () => DEVICE_MODELS.find((m) => m.id === selectedModelId) || DEVICE_MODELS[0],
    [selectedModelId]
  );

  const selectedConditionMeta = useMemo(
    () => CONDITION_OPTIONS.find((c) => c.id === selectedCondition) || CONDITION_OPTIONS[0],
    [selectedCondition]
  );

  const deviceOfferKes = useMemo(
    () => computeDeviceOfferKes(selectedModel, selectedCondition),
    [selectedModel, selectedCondition]
  );

  const selectedBulkMeta = useMemo(
    () => BULK_CATEGORIES.find((b) => b.id === selectedBulkCat) || BULK_CATEGORIES[2],
    [selectedBulkCat]
  );

  const parsedWeightKg = useMemo(() => {
    const val = parseFloat(bulkWeightInput);
    return Number.isFinite(val) && val > 0 ? val : selectedBulkMeta.defaultWeightKg;
  }, [bulkWeightInput, selectedBulkMeta.defaultWeightKg]);

  const bulkRange = useMemo(
    () => computeBulkRangeKes(selectedBulkMeta, parsedWeightKg),
    [selectedBulkMeta, parsedWeightKg]
  );

  // Brands & models for Step 2
  const categoryModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    // When searching, search across all models so "HP EliteBook 840 G5" or "iPhone 11" can be found immediately
    if (q) {
      return DEVICE_MODELS.filter(
        (m) =>
          m.model.toLowerCase().includes(q) ||
          m.brand.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q)
      );
    }
    return DEVICE_MODELS.filter((m) => m.category === selectedDeviceCat);
  }, [searchQuery, selectedDeviceCat]);

  const availableBrands = useMemo(() => {
    const unique = Array.from(new Set(categoryModels.map((m) => m.brand)));
    return ['All', ...unique];
  }, [categoryModels]);

  const filteredModels = useMemo(() => {
    if (selectedBrand === 'All' || searchQuery.trim()) return categoryModels;
    return categoryModels.filter((m) => m.brand === selectedBrand);
  }, [categoryModels, selectedBrand, searchQuery]);

  // Basket totals
  const basketTotals = useMemo(() => {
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

    return {
      deviceKes,
      bulkMinKes,
      bulkMaxKes,
      hasBulk,
      hasDevice,
      minTotal: deviceKes + bulkMinKes,
      maxTotal: deviceKes + bulkMaxKes,
    };
  }, [basket]);

  const handleSelectDeviceCategory = (cat: DeviceCategoryId) => {
    setSelectedDeviceCat(cat);
    setSelectedBrand('All');
    setSearchQuery('');
    const firstModel = DEVICE_MODELS.find((m) => m.category === cat);
    if (firstModel) setSelectedModelId(firstModel.id);
    goToStep('brand-model');
  };

  const handleSelectBulkCategory = (bulkId: BulkCategoryId) => {
    setSelectedBulkCat(bulkId);
    const meta = BULK_CATEGORIES.find((b) => b.id === bulkId);
    if (meta) {
      setBulkWeightInput(String(meta.defaultWeightKg));
    }
    goToStep('bulk-weight');
  };

  const handleAddDeviceToBasket = () => {
    const catMeta = DEVICE_CATEGORIES.find((c) => c.id === selectedModel.category);
    const newItem: PriceCheckBasketItem = {
      id: `dev-${Date.now()}`,
      kind: 'device',
      title: selectedModel.model,
      subtitle: `${catMeta?.label ?? 'Device'} · ${selectedConditionMeta.label}`,
      gadgetCategory: catMeta?.gadgetCategory ?? 'phone',
      fixedKes: deviceOfferKes,
      weightGrams: selectedModel.avgGrams,
    };
    setBasket((prev) => [...prev, newItem]);
    goToStep('basket');
  };

  const handleAddBulkToBasket = () => {
    const newItem: PriceCheckBasketItem = {
      id: `bulk-${Date.now()}`,
      kind: 'bulk',
      title: selectedBulkMeta.sampleTitle,
      subtitle: `Bulk · est. ${parsedWeightKg} kg (scale decides)`,
      gadgetCategory: selectedBulkMeta.gadgetCategory,
      bulkMinKes: bulkRange.minKes,
      bulkMaxKes: bulkRange.maxKes,
      weightGrams: Math.round(parsedWeightKg * 1000),
    };
    setBasket((prev) => [...prev, newItem]);
    goToStep('basket');
  };

  const handleRemoveBasketItem = (id: string) => {
    setBasket((prev) => prev.filter((item) => item.id !== id));
  };

  if (internalStep === 'booking') {
    return (
      <BookingFlow
        direction={direction}
        stateMode={stateMode}
        pickupsCount={pickupsCount}
        basket={basket}
        activeStepOverride={bookingStepOverride ?? undefined}
        onStepChange={(next) => onBookingStepChange?.(next)}
        onBackToBasket={() => goToStep('basket')}
        onBookPickup={onBookPickup}
        onFinishToHome={() => {
          onBookingStepChange?.(null);
          if (onFinishToHome) {
            onFinishToHome();
          } else {
            onClose();
          }
        }}
      />
    );
  }

  const handleBack = () => {
    switch (internalStep) {
      case 'category':
        onClose();
        break;
      case 'brand-model':
        goToStep('category');
        break;
      case 'condition':
        goToStep('brand-model');
        break;
      case 'offer':
        goToStep('condition');
        break;
      case 'bulk-weight':
        goToStep('category');
        break;
      case 'basket':
        goToStep('category');
        break;
    }
  };

  const headerMeta: Record<PriceCheckStepId, {title: string; subtitle: string}> = {
    category: {title: 'Price check', subtitle: 'Pick a category'},
    'brand-model': {title: 'Brand & model', subtitle: 'Choose your exact device'},
    condition: {title: 'Device condition', subtitle: selectedModel.model},
    offer: {title: 'Your instant offer', subtitle: selectedModel.model},
    'bulk-weight': {title: selectedBulkMeta.label, subtitle: 'Estimated bulk weight'},
    basket: {
      title: 'Your basket',
      subtitle: `${basket.length} item${basket.length === 1 ? '' : 's'} ready for pickup`,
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
        }}
      >
        {/* Top App Bar */}
        <AppBar position="sticky">
          <Toolbar sx={{minHeight: 56, px: 1, justifyContent: 'space-between'}}>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1, minWidth: 0}}>
              <IconButton aria-label="Back" onClick={handleBack} edge="start">
                <ArrowBackIcon />
              </IconButton>
              <Box sx={{minWidth: 0}}>
                <Typography variant="subtitle1" sx={{fontWeight: 700, lineHeight: 1.2}} noWrap>
                  {headerMeta[internalStep].title}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{display: 'block'}}>
                  {headerMeta[internalStep].subtitle}
                </Typography>
              </Box>
            </Box>

            {internalStep !== 'basket' ? (
              <Button
                variant="outlined"
                color="secondary"
                size="small"
                startIcon={<ShoppingBasketOutlinedIcon />}
                onClick={() => goToStep('basket')}
                sx={{
                  minHeight: 40,
                  px: 1.5,
                  borderRadius: '10px',
                  bgcolor: 'background.paper',
                  flexShrink: 0,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {basket.length}
              </Button>
            ) : null}
          </Toolbar>
        </AppBar>

        {/* Scrollable Body */}
        <Box className="phone-scroll" sx={{flex: 1, overflowY: 'auto', p: 2}}>
          {/* 1. PICK A CATEGORY */}
          {internalStep === 'category' && (
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 0.5}}>
                  What are you selling?
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 1.5}}>
                  Pick a device for an exact offer, or bulk e-waste weighed at your door.
                </Typography>

                <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.25}}>
                  {DEVICE_CATEGORIES.map((cat) => (
                    <Paper
                      key={cat.id}
                      variant="outlined"
                      onClick={() => handleSelectDeviceCategory(cat.id)}
                      sx={{
                        p: 1.75,
                        borderRadius: '16px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        gap: 1,
                        minHeight: 96,
                        justifyContent: 'center',
                        transition: 'border-color 150ms ease',
                        '&:hover': {borderColor: 'secondary.main'},
                      }}
                    >
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '10px',
                          bgcolor: 'background.default',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <PriceCheckCategoryIcon id={cat.id} className="w-6 h-6" />
                      </Box>
                      <Typography variant="caption" sx={{fontWeight: 700, lineHeight: 1.2}}>
                        {cat.label}
                      </Typography>
                    </Paper>
                  ))}
                </Box>
              </Box>

              {/* Bulk e-waste section */}
              <Box>
                <Typography variant="subtitle2" sx={{fontWeight: 700, mb: 0.5}}>
                  Bulk e-waste
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{display: 'block', mb: 1.5}}>
                  Weighed on your rider’s digital scale on pickup day.
                </Typography>

                <Box sx={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25}}>
                  {BULK_CATEGORIES.map((bulk) => (
                    <Paper
                      key={bulk.id}
                      variant="outlined"
                      onClick={() => handleSelectBulkCategory(bulk.id)}
                      sx={{
                        p: 1.75,
                        borderRadius: '16px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25,
                        minHeight: 68,
                        transition: 'border-color 150ms ease',
                        '&:hover': {borderColor: 'secondary.main'},
                      }}
                    >
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '10px',
                          bgcolor: 'background.default',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <PriceCheckCategoryIcon id={bulk.id} className="w-5 h-5" />
                      </Box>
                      <Box sx={{minWidth: 0}}>
                        <Typography variant="caption" sx={{fontWeight: 700, display: 'block', lineHeight: 1.25}}>
                          {bulk.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{fontSize: '0.68rem'}}>
                          Per kg
                        </Typography>
                      </Box>
                    </Paper>
                  ))}
                </Box>
              </Box>
            </Stack>
          )}

          {/* 2. PICK BRAND THEN MODEL, WITH SEARCH */}
          {internalStep === 'brand-model' && (
            <Stack spacing={2}>
              <TextField
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search e.g. Samsung Galaxy A14, Tecno Spark 10..."
                fullWidth
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{color: 'text.secondary'}} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              {/* Brand Filter Row */}
              {!searchQuery.trim() ? (
                <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1}}>
                  {availableBrands.map((brand) => {
                    const active = selectedBrand === brand;
                    return (
                      <Button
                        key={brand}
                        variant={active ? 'contained' : 'outlined'}
                        color="secondary"
                        size="small"
                        onClick={() => setSelectedBrand(brand)}
                        sx={{
                          minHeight: 40,
                          px: 2,
                          borderRadius: '10px',
                          bgcolor: active ? 'secondary.main' : 'background.paper',
                        }}
                      >
                        {brand}
                      </Button>
                    );
                  })}
                </Box>
              ) : null}

              {/* Models List */}
              <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                {filteredModels.length === 0 ? (
                  <Box sx={{p: 3, textAlign: 'center'}}>
                    <Typography variant="body2" sx={{fontWeight: 700}}>
                      No matching models found
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.5}}>
                      Try "Samsung Galaxy A14", "Tecno Spark 10", "iPhone 11", or "HP EliteBook 840 G5".
                    </Typography>
                  </Box>
                ) : (
                  filteredModels.map((m, idx) => (
                    <Box key={m.id}>
                      {idx > 0 ? <Divider /> : null}
                      <Box
                        onClick={() => {
                          setSelectedModelId(m.id);
                          goToStep('condition');
                        }}
                        sx={{
                          px: 2,
                          py: 1.75,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1.5,
                          cursor: 'pointer',
                          '&:hover': {bgcolor: 'background.default'},
                        }}
                      >
                        <Box sx={{minWidth: 0}}>
                          <Typography variant="body2" sx={{fontWeight: 700}} noWrap>
                            {m.model}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {m.brand} · Up to {formatKes(m.basePowersOnKes)}
                          </Typography>
                        </Box>
                        <ChevronRightIcon sx={{color: 'text.secondary', flexShrink: 0}} />
                      </Box>
                    </Box>
                  ))
                )}
              </Paper>
            </Stack>
          )}

          {/* 3. PICK CONDITION WITH PHOTO EXAMPLES */}
          {internalStep === 'condition' && (
            <Stack spacing={1.5}>
              <Typography variant="caption" color="text.secondary">
                Compare your <strong>{selectedModel.model}</strong> with the photo examples below.
              </Typography>

              {CONDITION_OPTIONS.map((opt) => {
                const active = selectedCondition === opt.id;
                return (
                  <Paper
                    key={opt.id}
                    variant="outlined"
                    onClick={() => setSelectedCondition(opt.id)}
                    sx={{
                      p: 1.75,
                      borderRadius: '16px',
                      cursor: 'pointer',
                      borderColor: active ? 'secondary.main' : 'divider',
                      borderWidth: active ? 1.5 : 1,
                      bgcolor: active ? '#F5FBF8' : 'background.paper',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                    }}
                  >
                    <ConditionExampleThumb condition={opt.id} className="w-[72px] h-[56px] shrink-0" />
                    <Box sx={{flex: 1, minWidth: 0}}>
                      <Typography variant="body2" sx={{fontWeight: 700, lineHeight: 1.25}}>
                        {opt.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.35, lineHeight: 1.4}}>
                        {opt.shortDesc}
                      </Typography>
                    </Box>
                    <Radio checked={active} color="success" sx={{p: 0.5}} />
                  </Paper>
                );
              })}
            </Stack>
          )}

          {/* 4. OFFER */}
          {internalStep === 'offer' && (
            <Stack spacing={2.5} sx={{pt: 1}}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: '20px',
                  bgcolor: 'secondary.main',
                  color: '#FFFFFF',
                  textAlign: 'center',
                }}
              >
                <Typography variant="caption" sx={{color: '#A7EBC8', fontWeight: 600, display: 'block'}}>
                  {selectedModel.model} · {selectedConditionMeta.label}
                </Typography>

                <Typography
                  variant="h4"
                  sx={{
                    fontSize: '2.75rem',
                    lineHeight: 1.05,
                    mt: 1.5,
                    mb: 1,
                    color: '#2EE59D',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {formatKes(deviceOfferKes)}
                </Typography>

                <Typography variant="subtitle2" sx={{fontWeight: 700, color: '#FFFFFF'}}>
                  Final price is confirmed at your door
                </Typography>
                <Typography variant="caption" sx={{color: '#D5F9EA', display: 'block', mt: 1, lineHeight: 1.5}}>
                  Your Mint Rider checks the device at your gate, puts a QR sticker on it, and locks this M-Pesa payout.
                </Typography>
              </Paper>

              <Paper variant="outlined" sx={{p: 2, borderRadius: '16px', display: 'flex', alignItems: 'center', gap: 1.5}}>
                <VerifiedUserOutlinedIcon sx={{color: '#0D7A52'}} />
                <Typography variant="caption" color="text.secondary" sx={{lineHeight: 1.5}}>
                  Once checked at our Nairobi Hub, money is sent straight to your M-Pesa number.
                </Typography>
              </Paper>

              <Box sx={{display: 'flex', justifyContent: 'center'}}>
                <Button
                  variant="text"
                  color="secondary"
                  size="small"
                  onClick={() => goToStep('condition')}
                  sx={{textDecoration: 'underline', textUnderlineOffset: '4px'}}
                >
                  Pick a different condition
                </Button>
              </Box>
            </Stack>
          )}

          {/* 5. BULK ITEM (Weight input + visual helper + range) */}
          {internalStep === 'bulk-weight' && (
            <Stack spacing={2}>
              {/* Visual Helper Card */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: '16px',
                  bgcolor: '#E6F7EF',
                  borderColor: '#BEEAD6',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.75,
                }}
              >
                <BulkWeightHelperIllustration className="w-14 h-12 shrink-0" />
                <Box sx={{minWidth: 0}}>
                  <Typography variant="body2" sx={{fontWeight: 700, lineHeight: 1.3}}>
                    {selectedBulkMeta.weightHelper}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.35}}>
                    Just give your best guess — no kitchen scale needed.
                  </Typography>
                </Box>
              </Paper>

              {/* Weight Input with "kg" suffix */}
              <Box>
                <TextField
                  label="Estimated weight"
                  type="number"
                  value={bulkWeightInput}
                  onChange={(e) => setBulkWeightInput(e.target.value)}
                  fullWidth
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <Typography sx={{fontWeight: 700, color: 'text.primary'}}>kg</Typography>
                        </InputAdornment>
                      ),
                      sx: {
                        fontFamily: '"JetBrains Mono", monospace',
                        fontWeight: 700,
                      },
                    },
                  }}
                />

                <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, mt: 1.25}}>
                  {selectedBulkMeta.quickWeightsKg.map((w) => {
                    const active = Math.abs(parsedWeightKg - w) < 0.05;
                    return (
                      <Button
                        key={w}
                        variant={active ? 'contained' : 'outlined'}
                        color="secondary"
                        size="small"
                        onClick={() => setBulkWeightInput(String(w))}
                        sx={{
                          minHeight: 40,
                          borderRadius: '10px',
                          fontVariantNumeric: 'tabular-nums',
                          bgcolor: active ? 'secondary.main' : 'background.paper',
                        }}
                      >
                        {w} kg
                      </Button>
                    );
                  })}
                </Box>
              </Box>

              {/* Range Estimate Card */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: '20px',
                  bgcolor: 'secondary.main',
                  color: '#FFFFFF',
                }}
              >
                <Typography variant="caption" sx={{color: '#A7EBC8', fontWeight: 600, display: 'block'}}>
                  Estimated payout range · {parsedWeightKg} kg
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    mt: 0.75,
                    color: '#2EE59D',
                    fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.15,
                  }}
                >
                  {formatKes(bulkRange.minKes)}–{bulkRange.maxKes}
                </Typography>
                <Typography variant="caption" sx={{color: '#D5F9EA', display: 'block', mt: 1, lineHeight: 1.5}}>
                  Your Mint Rider’s digital scale at your door decides the final KES payout.
                </Typography>
              </Paper>
            </Stack>
          )}

          {/* 6. BASKET */}
          {internalStep === 'basket' && (
            <Stack spacing={2}>
              {basket.length === 0 ? (
                <Paper variant="outlined" sx={{p: 3, borderRadius: '16px', textAlign: 'center'}}>
                  <Typography variant="body2" sx={{fontWeight: 700}}>
                    Your basket is empty
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.5, mb: 2}}>
                    Add dead phones, laptops, or bulk e-waste to see your combined offer.
                  </Typography>
                  <Button
                    variant="outlined"
                    color="secondary"
                    size="small"
                    onClick={() => setBasket(INITIAL_PRICE_CHECK_BASKET)}
                    sx={{borderRadius: '10px'}}
                  >
                    Load sample basket
                  </Button>
                </Paper>
              ) : (
                <Paper variant="outlined" sx={{borderRadius: '16px', overflow: 'hidden'}}>
                  {basket.map((item, idx) => (
                    <Box key={item.id}>
                      {idx > 0 ? <Divider /> : null}
                      <Box
                        sx={{
                          p: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1.5,
                        }}
                      >
                        <Box sx={{minWidth: 0, flex: 1}}>
                          <Typography variant="body2" sx={{fontWeight: 700}} noWrap>
                            {item.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{display: 'block', mt: 0.25}}>
                            {item.subtitle}
                          </Typography>
                        </Box>

                        <Box sx={{display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0}}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              color: item.kind === 'device' ? '#0D6E48' : 'text.primary',
                              fontVariantNumeric: 'tabular-nums',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.kind === 'device'
                              ? formatKes(item.fixedKes ?? 0)
                              : `${formatKes(item.bulkMinKes ?? 0)}–${item.bulkMaxKes ?? 0}`}
                          </Typography>
                          <IconButton
                            aria-label={`Remove ${item.title}`}
                            onClick={() => handleRemoveBasketItem(item.id)}
                            size="small"
                            sx={{color: 'text.secondary'}}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Paper>
              )}

              {/* Combined Offer Card */}
              {basket.length > 0 ? (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: '20px',
                    bgcolor: 'secondary.main',
                    color: '#FFFFFF',
                  }}
                >
                  <Typography variant="caption" sx={{color: '#A7EBC8', fontWeight: 600, display: 'block'}}>
                    Total offer for {basket.length} item{basket.length === 1 ? '' : 's'}
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      mt: 0.75,
                      lineHeight: 1.25,
                      color: '#2EE59D',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {basketTotals.hasDevice && basketTotals.hasBulk
                      ? `${formatKes(basketTotals.deviceKes)} + ${formatKes(basketTotals.bulkMinKes)}–${basketTotals.bulkMaxKes} for bulk`
                      : basketTotals.hasDevice
                      ? formatKes(basketTotals.deviceKes)
                      : `${formatKes(basketTotals.bulkMinKes)}–${basketTotals.bulkMaxKes} for bulk`}
                  </Typography>
                  <Typography variant="caption" sx={{color: '#D5F9EA', display: 'block', mt: 0.75}}>
                    Final price is confirmed at your door when your Mint Rider weighs and tags your items.
                  </Typography>
                </Paper>
              ) : null}
            </Stack>
          )}

        </Box>

        {/* Sticky Bottom Action Bar */}
        {internalStep === 'condition' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => goToStep('offer')}
            >
              See offer
            </Button>
          </Paper>
        )}

        {internalStep === 'offer' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              startIcon={<AddIcon />}
              onClick={handleAddDeviceToBasket}
            >
              Add to basket
            </Button>
          </Paper>
        )}

        {internalStep === 'bulk-weight' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              startIcon={<AddIcon />}
              onClick={handleAddBulkToBasket}
            >
              Add to basket
            </Button>
          </Paper>
        )}

        {internalStep === 'basket' && (
          <Paper
            square
            elevation={0}
            sx={{p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper'}}
          >
            <Stack spacing={1.25}>
              <Button
                variant="outlined"
                color="secondary"
                fullWidth
                startIcon={<AddIcon />}
                onClick={() => goToStep('category')}
                sx={{bgcolor: 'background.paper'}}
              >
                Add another item
              </Button>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={basket.length === 0}
                onClick={() => goToStep('booking')}
              >
                Continue
              </Button>
            </Stack>
          </Paper>
        )}
      </Box>
    </ThemeProvider>
  );
}
