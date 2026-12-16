import React, {useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Coins,
  FileText,
  Filter,
  LayoutDashboard,
  MapPin,
  Package,
  PauseCircle,
  Phone,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Sliders,
  Truck,
  Users,
  Wallet,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import {EcoMintLogoMark} from './EcoMintIllustrations';
import {
  AdminPickupLite,
  AdminSecondarySectionId,
  AdminSecondaryViews,
  AdminTripLite,
} from './AdminSecondaryViews';

import {
  AdminPickupsSearchWorkspace,
  AdminPickupRecord,
  AdminRegionsWorkspace,
  AdminTripRecord,
  AdminTripsWorkspace,
} from './AdminRegionsTripsPickups';
import {AdminPricingCatalogueWorkspace} from './AdminPricingCatalogueViews';

export type AdminNavId =
  | 'dashboard'
  | 'approvals'
  | AdminSecondarySectionId;

interface PendingConfirmModalState {
  mode: 'trip-clean' | 'single-pickup';
  tripId: string;
  pickupIds: string[];
  includeTripFee: boolean;
  title: string;
}

const SIDE_NAV_ITEMS: {
  id: AdminNavId;
  label: string;
  Icon: React.ComponentType<{className?: string; 'aria-hidden'?: boolean}>;
}[] = [
  {id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard},
  {id: 'approvals', label: 'Approvals', Icon: CheckCircle2},
  {id: 'trips', label: 'Trips', Icon: Truck},
  {id: 'pickups', label: 'Pickups', Icon: Package},
  {id: 'regions', label: 'Regions', Icon: MapPin},
  {id: 'pricing', label: 'Pricing', Icon: Sliders},
  {id: 'people', label: 'People', Icon: Users},
  {id: 'hubs', label: 'Hubs', Icon: Building2},
  {id: 'finance', label: 'Finance', Icon: Coins},
  {id: 'disputes', label: 'Disputes', Icon: AlertTriangle},
  {id: 'reports', label: 'Reports', Icon: BarChart3},
  {id: 'kit', label: 'Kit', Icon: Wrench},
  {id: 'settings', label: 'Settings', Icon: Settings},
];

// Deterministic 30-day collection history (11 Nov – 10 Dec 2026)
const THIRTY_DAY_KG_SERIES = Array.from({length: 30}, (_, idx) => {
  const dayNum = idx + 11;
  const isDec = dayNum > 30;
  const dateLabel = isDec ? `${dayNum - 30} Dec` : `${dayNum} Nov`;
  const regions = ['Ruaka', 'Westlands', 'Kasarani', 'Kilimani', 'South B'];
  const region = regions[idx % regions.length];
  const baseKg = [82.4, 68.1, 104.5, 59.2, 91.8, 118.4, 42.0][idx % 7];
  const kg =
    idx === 29
      ? 109.6
      : Number((baseKg + ((idx * 7) % 19) - 5).toFixed(1));
  const pickups = Math.max(12, Math.round(kg / 3.2));
  return {dateLabel, region, kg, pickups};
});

const INITIAL_TRIPS: AdminTripRecord[] = [
  {
    id: 'TRIP-1204',
    date: 'Wed 10 Dec',
    region: 'Ruaka',
    hub: 'EcoMint Hub, Ruaka',
    riderName: 'Kevin Otieno',
    riderPhone: '+254 723 891 044',
    distanceKm: 28.4,
    tripFeeKes: 1140,
    tripFeePaid: false,
    completedStops: 13,
    totalStops: 14,
    kgCollected: 48.6,
    stageLabel: 'Hub checked · Ready for approval',
    tripState: 'live',
    riderLocationLabel: 'Limuru Rd · 350 m from Hub intake bay (13/14 stops)',
    riderCoords: {x: 245, y: 125},
  },
  {
    id: 'TRIP-1203',
    date: 'Tue 9 Dec',
    region: 'Westlands',
    hub: 'EcoMint Hub, Ruaka',
    riderName: 'Grace Wanjiku',
    riderPhone: '+254 718 442 310',
    distanceKm: 22.1,
    tripFeeKes: 890,
    tripFeePaid: false,
    completedStops: 9,
    totalStops: 9,
    kgCollected: 26.8,
    stageLabel: '1 flagged pickup · Clean ready',
    tripState: 'settled',
    riderLocationLabel: 'Completed route · Logged at EcoMint Hub, Ruaka',
    riderCoords: {x: 195, y: 95},
  },
  {
    id: 'TRIP-1205',
    date: 'Wed 10 Dec',
    region: 'Kasarani',
    hub: 'EcoMint Hub, Ruaka',
    riderName: 'Brian Kipchoge',
    riderPhone: '+254 729 104 771',
    distanceKm: 25.6,
    tripFeeKes: 1020,
    tripFeePaid: false,
    completedStops: 9,
    totalStops: 11,
    kgCollected: 34.2,
    stageLabel: 'Bay check in progress',
    tripState: 'live',
    riderLocationLabel: 'Thika Superhighway · approaching Roysambu (Stop 10/11)',
    riderCoords: {x: 470, y: 140},
  },
  {
    id: 'TRIP-1206',
    date: 'Fri 11 Dec',
    region: 'Kilimani',
    hub: 'EcoMint Hub, South B',
    riderName: 'Dennis Mwangi',
    riderPhone: '+254 714 388 920',
    distanceKm: 21.0,
    tripFeeKes: 860,
    tripFeePaid: false,
    completedStops: 0,
    totalStops: 8,
    kgCollected: 0,
    stageLabel: 'Upcoming · Cutoff closes Thu 6:00 pm',
    tripState: 'upcoming',
    riderLocationLabel: 'Scheduled departure Fri 9:00 am from South B Hub',
    riderCoords: {x: 425, y: 280},
  },
  {
    id: 'TRIP-1207',
    date: 'Sat 13 Dec',
    region: 'Kasarani',
    hub: 'EcoMint Hub, Ruaka',
    riderName: 'Samuel Njoroge',
    riderPhone: '+254 725 811 430',
    distanceKm: 27.2,
    tripFeeKes: 1080,
    tripFeePaid: false,
    completedStops: 0,
    totalStops: 6,
    kgCollected: 0,
    stageLabel: 'Upcoming · Jamhuri overflow run',
    tripState: 'upcoming',
    riderLocationLabel: 'Scheduled departure Sat 9:00 am from Ruaka Hub',
    riderCoords: {x: 195, y: 92},
  },
  {
    id: 'TRIP-1201',
    date: 'Mon 8 Dec',
    region: 'Kilimani',
    hub: 'EcoMint Hub, South B',
    riderName: 'Dennis Mwangi',
    riderPhone: '+254 714 388 920',
    distanceKm: 19.5,
    tripFeeKes: 820,
    tripFeePaid: true,
    tripFeeMpesaRef: 'MPB-89241K',
    completedStops: 8,
    totalStops: 8,
    kgCollected: 24.4,
    stageLabel: 'Settled & paid',
    tripState: 'settled',
    riderLocationLabel: 'Settled & paid at South B Hub',
    riderCoords: {x: 425, y: 280},
  },
];

const INITIAL_PICKUPS: AdminPickupRecord[] = [
  {
    id: 'EM-1035',
    tripId: 'TRIP-1204',
    date: 'Wed 10 Dec',
    region: 'Ruaka',
    hub: 'EcoMint Hub, Ruaka',
    minterName: 'Mwangi Njoroge',
    minterPhone: '+254 734 551 209',
    sharedPhoneCount: 2,
    sharedPhoneNames: 'Mwangi Njoroge & Grace Njeri (same household)',
    neighbourhood: 'Ruaka · Gate B Quickmart',
    timeWindow: '10:15 am',
    clean: false,
    flagSummary: 'Weight outside tolerance (-1.60 kg) · 1 missing item',
    flagDetails: [
      'Samsung Microwave (ECM-TG-5B8WL4): Rider weighed 11.40 kg, Hub Bay 1 re-weighed 9.80 kg (-14.0% outside ±5% band). Turntable glass plate missing.',
      'Anker Power Bank 20k (ECM-TG-4D7MR9): Logged at doorstep (0.42 kg, KES 420), missing from rider tote at hub intake.',
    ],
    decisionStatus: 'pending',
    items: [
      {
        id: 'ai-1',
        tag: 'ECM-TG-5B8WL4',
        name: 'Samsung Microwave',
        riderKg: 11.4,
        hubKg: 9.8,
        amountKes: 1270,
        flag: '-14.0% variance',
      },
      {
        id: 'ai-2',
        tag: 'ECM-TG-4D7MR9',
        name: 'Anker Power Bank 20k',
        riderKg: 0.42,
        hubKg: 0.0,
        amountKes: 420,
        flag: 'Missing at hub',
      },
      {
        id: 'ai-3',
        tag: 'ECM-TG-8H2KQ9',
        name: 'Samsung Galaxy A14',
        riderKg: 0.19,
        hubKg: 0.19,
        amountKes: 1150,
      },
    ],
    timeline: [
      {label: 'Minter booked pickup', time: '09 Dec · 14:22', actor: 'Mwangi Njoroge', note: '3 items queued for Ruaka Wednesday run', tone: 'ok'},
      {label: 'Doorstep weigh & QR seal', time: '10 Dec · 10:15', actor: 'Kevin Otieno', note: 'Total 12.01 kg locked at KES 2,840', tone: 'ok'},
      {label: 'Hub Bay 1 intake flagged', time: '10 Dec · 12:35', actor: 'Achieng Omondi', note: 'Microwave -1.60 kg & Power Bank missing', tone: 'warn'},
    ],
  },
  {
    id: 'EM-1041',
    tripId: 'TRIP-1204',
    date: 'Wed 10 Dec',
    region: 'Ruaka',
    hub: 'EcoMint Hub, Ruaka',
    minterName: 'Akinyi Odhiambo',
    minterPhone: '+254 722 908 112',
    sharedPhoneCount: 1,
    neighbourhood: 'Ruaka · KCB Stage',
    timeWindow: '11:02 am',
    clean: true,
    flagDetails: [],
    decisionStatus: 'pending',
    items: [
      {id: 'ai-4', tag: 'ECM-TG-3R7VN1', name: 'HP EliteBook 840 G5', riderKg: 1.5, hubKg: 1.5, amountKes: 11800},
      {id: 'ai-5', tag: 'ECM-TG-9K4MP2', name: 'Tecno Spark 10', riderKg: 0.21, hubKg: 0.21, amountKes: 1200},
      {id: 'ai-6', tag: 'ECM-TG-6Q9ZB3', name: 'Chargers & Cables Bag', riderKg: 2.1, hubKg: 2.1, amountKes: 120},
    ],
    timeline: [
      {label: 'Minter booked pickup', time: '09 Dec · 18:10', actor: 'Akinyi Odhiambo', note: 'Laptop + Tecno Spark 10 + cable bag', tone: 'ok'},
      {label: 'Doorstep weigh & QR seal', time: '10 Dec · 11:02', actor: 'Kevin Otieno', note: '3.81 kg verified · KES 13,120 locked', tone: 'ok'},
      {label: 'Hub Bay 1 matched', time: '10 Dec · 12:40', actor: 'Achieng Omondi', note: '0.0% weight variance across all 3 items', tone: 'ok'},
    ],
  },
  {
    id: 'EM-1038',
    tripId: 'TRIP-1204',
    date: 'Wed 10 Dec',
    region: 'Ruaka',
    hub: 'EcoMint Hub, Ruaka',
    minterName: 'Mutua Musyoka',
    minterPhone: '+254 711 204 887',
    sharedPhoneCount: 1,
    neighbourhood: 'Ruaka · Two Rivers Rd',
    timeWindow: '11:45 am',
    clean: true,
    flagDetails: [],
    decisionStatus: 'pending',
    items: [
      {id: 'ai-7', tag: 'ECM-TG-2A1KP4', name: 'Dell Latitude 5490', riderKg: 1.65, hubKg: 1.65, amountKes: 9500},
      {id: 'ai-8', tag: 'ECM-TG-2L9RV7', name: 'Hisense 32" TV', riderKg: 6.4, hubKg: 6.4, amountKes: 1900},
    ],
    timeline: [
      {label: 'Minter booked pickup', time: '09 Dec · 19:02', actor: 'Mutua Musyoka', note: 'Dell laptop + Hisense 32" TV', tone: 'ok'},
      {label: 'Doorstep weigh & QR seal', time: '10 Dec · 11:45', actor: 'Kevin Otieno', note: '8.05 kg verified · KES 11,400 locked', tone: 'ok'},
      {label: 'Hub Bay 1 matched', time: '10 Dec · 12:48', actor: 'Achieng Omondi', note: 'All QR tags verified', tone: 'ok'},
    ],
  },
  {
    id: 'EM-1042',
    tripId: 'TRIP-1204',
    date: 'Wed 10 Dec',
    region: 'Ruaka',
    hub: 'EcoMint Hub, Ruaka',
    minterName: 'Nadia Hassan',
    minterPhone: '+254 711 845 330',
    sharedPhoneCount: 1,
    neighbourhood: 'Ruaka · Rosslyn Lone Tree',
    timeWindow: '12:15 pm',
    clean: true,
    flagDetails: [],
    decisionStatus: 'pending',
    items: [
      {id: 'ai-9', tag: 'ECM-TG-7F2WX1', name: 'iPhone 11', riderKg: 0.2, hubKg: 0.2, amountKes: 12500},
      {id: 'ai-10', tag: 'ECM-TG-1N5YT8', name: 'LG Blender & Kettle', riderKg: 3.8, hubKg: 3.8, amountKes: 380},
    ],
    timeline: [
      {label: 'Minter booked pickup', time: '09 Dec · 15:50', actor: 'Nadia Hassan', note: 'iPhone 11 + small kitchen items', tone: 'ok'},
      {label: 'Doorstep weigh & QR seal', time: '10 Dec · 12:15', actor: 'Kevin Otieno', note: '4.00 kg verified · KES 12,880 locked', tone: 'ok'},
      {label: 'Hub Bay 1 matched', time: '10 Dec · 12:55', actor: 'Achieng Omondi', note: 'Clean check complete', tone: 'ok'},
    ],
  },
  {
    id: 'EM-1036',
    tripId: 'TRIP-1203',
    date: 'Tue 9 Dec',
    region: 'Westlands',
    hub: 'EcoMint Hub, Ruaka',
    minterName: 'Achieng Otieno',
    minterPhone: '+254 720 619 304',
    sharedPhoneCount: 3,
    sharedPhoneNames: 'Achieng Otieno, Brian Otieno & Mama Pima (shared family line)',
    neighbourhood: 'Westlands · Waiyaki Way',
    timeWindow: '2:20 pm',
    clean: false,
    flagSummary: 'M-Pesa B2C bounced (SIM swap limit) · Re-verify recipient',
    flagDetails: [
      'Safaricom M-Pesa B2C returned error 2001 (Recent SIM swap cool-off). Minter confirmed alternate family recipient on same verified line.',
    ],
    decisionStatus: 'pending',
    items: [
      {id: 'ai-11', tag: 'ECM-TG-8M3PC5', name: 'Lenovo ThinkPad T480', riderKg: 1.85, hubKg: 1.85, amountKes: 8200},
      {id: 'ai-12', tag: 'ECM-TG-4P6TY2', name: 'HP DeskJet Printer', riderKg: 4.5, hubKg: 4.45, amountKes: 450},
    ],
    timeline: [
      {label: 'Doorstep weigh & QR seal', time: '09 Dec · 14:20', actor: 'Grace Wanjiku', note: '6.35 kg verified · KES 8,650 locked', tone: 'ok'},
      {label: 'Hub Bay 2 matched', time: '09 Dec · 16:10', actor: 'Achieng Omondi', note: 'Within tolerance (-0.8%)', tone: 'ok'},
      {label: 'M-Pesa payout failed', time: '09 Dec · 17:05', actor: 'Safaricom B2C', note: 'SIM swap cool-off; retry after verification', tone: 'err'},
    ],
  },
  {
    id: 'EM-1033',
    tripId: 'TRIP-1203',
    date: 'Tue 9 Dec',
    region: 'Westlands',
    hub: 'EcoMint Hub, Ruaka',
    minterName: 'Njeri Mwangi',
    minterPhone: '+254 722 481 910',
    sharedPhoneCount: 1,
    neighbourhood: 'Westlands · Sarit Park',
    timeWindow: '11:35 am',
    clean: true,
    flagDetails: [],
    decisionStatus: 'pending',
    items: [
      {id: 'ai-13', tag: 'ECM-TG-6X4LP1', name: 'WD Elements 2TB Drive', riderKg: 0.24, hubKg: 0.24, amountKes: 1600},
      {id: 'ai-14', tag: 'ECM-TG-1M9KT3', name: 'Nokia G21 Smartphone', riderKg: 0.19, hubKg: 0.19, amountKes: 2800},
    ],
    timeline: [
      {label: 'Doorstep weigh & QR seal', time: '09 Dec · 11:35', actor: 'Grace Wanjiku', note: '0.43 kg verified · KES 4,400 locked', tone: 'ok'},
      {label: 'Hub Bay 2 matched', time: '09 Dec · 15:40', actor: 'Achieng Omondi', note: 'Matched 100%', tone: 'ok'},
    ],
  },
  {
    id: 'EM-1047',
    tripId: 'TRIP-1205',
    date: 'Wed 10 Dec',
    region: 'Kasarani',
    hub: 'EcoMint Hub, Ruaka',
    minterName: 'Amina Mohamed',
    minterPhone: '+254 710 994 128',
    sharedPhoneCount: 1,
    neighbourhood: 'Kasarani · TRM Drive',
    timeWindow: '9:30 am',
    clean: true,
    flagDetails: [],
    decisionStatus: 'pending',
    items: [
      {id: 'ai-15', tag: 'ECM-TG-7P3VR5', name: 'MacBook Air 2019 (13")', riderKg: 1.25, hubKg: 1.25, amountKes: 21500},
    ],
    timeline: [
      {label: 'Doorstep weigh & QR seal', time: '10 Dec · 09:30', actor: 'Brian Kipchoge', note: '1.25 kg verified · KES 21,500 locked', tone: 'ok'},
      {label: 'Hub Bay 1 matched', time: '10 Dec · 10:45', actor: 'Achieng Omondi', note: 'Ready for Finance approval', tone: 'ok'},
    ],
  },
  {
    id: 'EM-1048',
    tripId: 'TRIP-1205',
    date: 'Wed 10 Dec',
    region: 'Kasarani',
    hub: 'EcoMint Hub, Ruaka',
    minterName: 'David Kariuki',
    minterPhone: '+254 721 730 409',
    sharedPhoneCount: 2,
    sharedPhoneNames: 'David Kariuki & Anne Wambui (shared household)',
    neighbourhood: 'Kasarani · Sunton',
    timeWindow: '10:05 am',
    clean: false,
    flagSummary: 'Model mismatch (booked HP 250 G7, handed Acer Aspire 3)',
    flagDetails: [
      'Physical device at hub bench is an Acer Aspire 3 (broken hinge), whereas Minter booked HP 250 G7. Hub recommends KES 5,400 adjusted offer or hold.',
    ],
    decisionStatus: 'pending',
    items: [
      {id: 'ai-16', tag: 'ECM-TG-5V2JD8', name: 'Acer Aspire 3 (hinge fault)', riderKg: 1.9, hubKg: 1.9, amountKes: 6800, flag: 'Model mismatch'},
    ],
    timeline: [
      {label: 'Doorstep weigh & QR seal', time: '10 Dec · 10:05', actor: 'Brian Kipchoge', note: '1.90 kg tagged', tone: 'ok'},
      {label: 'Hub bench mismatch flag', time: '10 Dec · 11:20', actor: 'Achieng Omondi', note: 'Model discrepancy logged for Admin', tone: 'warn'},
    ],
  },
  {
    id: 'EM-1029',
    tripId: 'TRIP-1201',
    date: 'Mon 8 Dec',
    region: 'Kilimani',
    hub: 'EcoMint Hub, South B',
    minterName: 'Faith Chebet',
    minterPhone: '+254 718 552 001',
    sharedPhoneCount: 1,
    neighbourhood: 'Kilimani · Argwings Kodhek',
    timeWindow: '3:10 pm',
    clean: true,
    flagDetails: [],
    decisionStatus: 'paid',
    mpesaRef: 'MPB-89241K',
    items: [
      {id: 'ai-17', tag: 'ECM-TG-9W1KS8', name: 'iPhone 12 (128GB)', riderKg: 0.17, hubKg: 0.17, amountKes: 18400},
    ],
    timeline: [
      {label: 'Doorstep weigh', time: '08 Dec · 15:10', actor: 'Dennis Mwangi', note: 'Verified at KES 18,400', tone: 'ok'},
      {label: 'Hub checked & clean', time: '08 Dec · 16:40', actor: 'Peter Njoroge', note: 'Matched 100%', tone: 'ok'},
      {label: 'Paid via M-Pesa B2C', time: '08 Dec · 17:12', actor: 'Fatuma Hassan', note: 'Ref MPB-89241K', tone: 'ok'},
    ],
  },
  {
    id: 'EM-1052',
    tripId: 'TRIP-1206',
    date: 'Fri 11 Dec',
    region: 'Kilimani',
    hub: 'EcoMint Hub, South B',
    minterName: 'Beatrice Wambui',
    minterPhone: '+254 726 338 119',
    sharedPhoneCount: 1,
    neighbourhood: 'Kilimani · Yaya Centre',
    timeWindow: '9:00 am – 11:00 am',
    clean: true,
    flagDetails: [],
    decisionStatus: 'pending',
    itemStatus: 'Booked',
    moneyStatus: 'Awaiting weigh',
    mapPos: {x: 240, y: 205},
    items: [
      {id: 'ai-18', tag: 'EST-BOOK-1052', name: 'HP ProBook 450 G6', riderKg: 1.75, hubKg: 0, amountKes: 10800},
    ],
    timeline: [
      {label: 'Minter booked pickup', time: '10 Dec · 09:40', actor: 'Beatrice Wambui', note: 'Estimated KES 10,800 · Scheduled Fri 11 Dec', tone: 'ok'},
      {label: 'Assigned to TRIP-1206', time: '10 Dec · 09:42', actor: 'Auto Dispatch', note: 'Rider Dennis Mwangi · Hub South B', tone: 'ok'},
    ],
  },
  {
    id: 'EM-1053',
    tripId: 'TRIP-1206',
    date: 'Fri 11 Dec',
    region: 'Kilimani',
    hub: 'EcoMint Hub, South B',
    minterName: 'Victor Omondi',
    minterPhone: '+254 719 405 227',
    sharedPhoneCount: 1,
    neighbourhood: 'Kileleshwa · Gatundu Rd',
    timeWindow: '11:30 am – 1:30 pm',
    clean: true,
    flagDetails: [],
    decisionStatus: 'pending',
    itemStatus: 'Booked',
    moneyStatus: 'Awaiting weigh',
    mapPos: {x: 165, y: 245},
    items: [
      {id: 'ai-19', tag: 'EST-BOOK-1053', name: 'Samsung 27" Monitor + UPS', riderKg: 7.4, hubKg: 0, amountKes: 2950},
    ],
    timeline: [
      {label: 'Minter booked pickup', time: '10 Dec · 10:12', actor: 'Victor Omondi', note: 'Estimated KES 2,950 · Scheduled Fri 11 Dec', tone: 'ok'},
      {label: 'Assigned to TRIP-1206', time: '10 Dec · 10:15', actor: 'Auto Dispatch', note: 'Rider Dennis Mwangi · Hub South B', tone: 'ok'},
    ],
  },
  {
    id: 'EM-1054',
    tripId: 'TRIP-1207',
    date: 'Sat 13 Dec',
    region: 'Kasarani',
    hub: 'EcoMint Hub, Ruaka',
    minterName: 'Grace Muthoni',
    minterPhone: '+254 714 883 012',
    sharedPhoneCount: 1,
    neighbourhood: 'Kasarani · Hunters',
    timeWindow: '9:00 am – 5:00 pm',
    clean: true,
    flagDetails: [],
    decisionStatus: 'pending',
    itemStatus: 'Booked',
    moneyStatus: 'Awaiting weigh',
    mapPos: {x: 495, y: 120},
    items: [
      {id: 'ai-20', tag: 'EST-BOOK-1054', name: 'Dell OptiPlex Desktop + Cables', riderKg: 6.2, hubKg: 0, amountKes: 4200},
    ],
    timeline: [
      {label: 'Minter booked pickup', time: '10 Dec · 10:50', actor: 'Grace Muthoni', note: 'Jamhuri overflow day booking · Sat 13 Dec', tone: 'ok'},
    ],
  },
];

const REASON_PRESETS = [
  'Weight outside tolerance (-14.0%)',
  'Missing item from hub tote',
  'Model / condition mismatch at hub',
  'M-Pesa SIM swap verification needed',
  'Recalculated payout minus missing item',
];

function ScaleComparisonPhoto({
  side,
  pickup,
  expanded,
}: {
  side: 'doorstep' | 'hub';
  pickup: AdminPickupRecord;
  expanded: boolean;
}) {
  const totalRiderKg = pickup.items.reduce((s, i) => s + i.riderKg, 0);
  const totalHubKg = pickup.items.reduce((s, i) => s + i.hubKg, 0);
  const kgDisplay = side === 'doorstep' ? totalRiderKg : totalHubKg;

  return (
    <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF8F2] overflow-hidden">
      <svg
        viewBox="0 0 280 140"
        className={`w-full block ${expanded ? 'h-48' : 'h-32'}`}
        role="img"
        aria-label={
          side === 'doorstep'
            ? `Doorstep photo for ${pickup.id}`
            : `Hub bench photo for ${pickup.id}`
        }
      >
        <rect
          width="280"
          height="140"
          fill={side === 'doorstep' ? '#E9ECE6' : '#E3ECE8'}
        />
        {/* Surface */}
        <rect
          x="0"
          y="96"
          width="280"
          height="44"
          fill={side === 'doorstep' ? '#D6CFC0' : '#CBD5CF'}
        />
        {/* Scale platform */}
        <rect x="44" y="82" width="118" height="22" rx="5" fill="#0C291E" />
        <rect x="52" y="75" width="102" height="7" rx="2" fill="#2EE59D" />
        {/* Item box on scale */}
        <rect
          x="64"
          y="34"
          width="78"
          height="41"
          rx="4"
          fill="#FFFFFF"
          stroke="#0C291E"
          strokeWidth="2"
        />
        <rect x="74" y="44" width="38" height="6" rx="2" fill="#0D7A52" />
        <rect x="74" y="54" width="28" height="5" rx="2" fill="#8C5200" opacity="0.6" />
        {/* Digital readout */}
        <rect x="176" y="46" width="84" height="40" rx="6" fill="#0C291E" />
        <text
          x="218"
          y="71"
          textAnchor="middle"
          fill={
            side === 'hub' && !pickup.clean ? '#F5B700' : '#2EE59D'
          }
          fontSize="14"
          fontFamily="monospace"
          fontWeight="700"
        >
          {kgDisplay.toFixed(2)} kg
        </text>
        {/* Timestamp stamp */}
        <rect x="10" y="114" width="160" height="18" rx="4" fill="#0C291E" opacity="0.82" />
        <text x="16" y="126" fill="#FFFFFF" fontSize="9" fontFamily="monospace">
          {side === 'doorstep' ? 'RIDER SCALE' : 'HUB BAY SCALE'} · {pickup.id}
        </text>
      </svg>
      <div className="px-3.5 py-2.5 bg-white border-t border-[#E2DDD0] flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#0C291E]">
          {side === 'doorstep' ? 'Doorstep photo' : 'Hub bay photo'}
        </span>
        <span className="font-mono text-[#5A7569] tabular-nums">
          {kgDisplay.toFixed(2)} kg
        </span>
      </div>
    </div>
  );
}

export function AdminWebConsole() {
  const [activeNav, setActiveNav] = useState<AdminNavId>('dashboard');
  const [trips, setTrips] = useState<AdminTripRecord[]>(INITIAL_TRIPS);
  const [pickups, setPickups] = useState<AdminPickupRecord[]>(INITIAL_PICKUPS);
  const [mpesaFloatKes, setMpesaFloatKes] = useState<number>(186400);
  const [paidTodayBaselineKes] = useState<number>(24200);
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number>(29);

  // Approvals filters
  const [filterDate, setFilterDate] = useState<string>('all');
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const [filterHub, setFilterHub] = useState<string>('all');
  const [filterRider, setFilterRider] = useState<string>('all');
  const [filterFlagState, setFilterFlagState] = useState<
    'all' | 'has-flags' | 'clean-only' | 'paid'
  >('all');
  const [searchText, setSearchText] = useState('');
  const [expandedTripIds, setExpandedTripIds] = useState<string[]>([
    'TRIP-1204',
    'TRIP-1203',
  ]);

  // Pickup review drawer state
  const [drawerPickupId, setDrawerPickupId] = useState<string | null>(null);
  const [drawerAction, setDrawerAction] = useState<
    'approved' | 'held' | 'rejected' | null
  >(null);
  const [drawerReason, setDrawerReason] = useState('');
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [zoomPhotos, setZoomPhotos] = useState(false);

  // Confirm payout modal state
  const [confirmModal, setConfirmModal] =
    useState<PendingConfirmModalState | null>(null);
  const [payoutSuccessBanner, setPayoutSuccessBanner] = useState<string | null>(
    null
  );

  // Computed pickup totals by trip
  const tripSummaries = useMemo(() => {
    return trips.map((t) => {
      const tripPickups = pickups.filter(
        (p) =>
          p.tripId === t.id &&
          p.itemStatus !== 'Booked' &&
          p.itemStatus !== 'Cancelled'
      );
      const getAmt = (p: AdminPickupRecord) =>
        p.items.reduce((s, it) => s + it.amountKes, 0);

      const cleanPickups = tripPickups.filter((p) => p.clean);
      const flaggedPickups = tripPickups.filter((p) => !p.clean);

      const pendingCleanPickups = cleanPickups.filter(
        (p) => p.decisionStatus === 'pending' || p.decisionStatus === 'approved'
      );
      const pendingApprovedFlagged = flaggedPickups.filter(
        (p) => p.decisionStatus === 'approved'
      );

      const cleanMinterKes = cleanPickups.reduce((s, p) => s + getAmt(p), 0);
      const flaggedMinterKes = flaggedPickups.reduce((s, p) => s + getAmt(p), 0);
      const pendingCleanMinterKes = pendingCleanPickups.reduce(
        (s, p) => s + getAmt(p),
        0
      );
      const minterTotalKes = cleanMinterKes + flaggedMinterKes;

      const allCleanPaid =
        cleanPickups.length > 0 &&
        cleanPickups.every((p) => p.decisionStatus === 'paid');

      return {
        ...t,
        pickups: tripPickups,
        cleanCount: cleanPickups.length,
        flaggedCount: flaggedPickups.length,
        totalPickupsInTrip: tripPickups.length,
        minterTotalKes,
        cleanMinterKes,
        flaggedMinterKes,
        pendingCleanPickups,
        pendingCleanMinterKes,
        pendingApprovedFlagged,
        allCleanPaid,
      };
    });
  }, [trips, pickups]);

  // Global Dashboard KPIs
  const dashboardKpis = useMemo(() => {
    const todayPickupsCount = pickups.filter(
      (p) => p.date === 'Wed 10 Dec' && p.itemStatus !== 'Cancelled'
    ).length;
    const todayKg = trips
      .filter((t) => t.date === 'Wed 10 Dec')
      .reduce((s, t) => s + t.kgCollected, 0);

    const readyCleanKes = tripSummaries
      .filter((t) => t.tripState !== 'upcoming')
      .reduce(
        (s, t) =>
          s +
          t.pendingCleanMinterKes +
          (t.tripFeePaid ? 0 : t.tripFeeKes),
        0
      );

    const paidFromSession =
      pickups
        .filter((p) => p.decisionStatus === 'paid')
        .reduce(
          (s, p) => s + p.items.reduce((x, it) => x + it.amountKes, 0),
          0
        ) +
      trips
        .filter((t) => t.tripFeePaid)
        .reduce((s, t) => s + t.tripFeeKes, 0);

    const pendingFlaggedPickups = pickups.filter(
      (p) => !p.clean && (p.decisionStatus === 'pending' || p.decisionStatus === 'held')
    );

    return {
      todayPickupsCount: todayPickupsCount + 28,
      todayKg,
      readyCleanKes,
      paidTodayKes: paidTodayBaselineKes + paidFromSession,
      pendingFlaggedPickups,
    };
  }, [pickups, trips, tripSummaries, paidTodayBaselineKes]);

  // Filtered trips for Approvals view (excludes upcoming uncollected runs)
  const filteredTrips = useMemo(() => {
    return tripSummaries.filter((t) => {
      if (t.tripState === 'upcoming') return false;
      if (filterDate !== 'all' && t.date !== filterDate) return false;
      if (filterRegion !== 'all' && t.region !== filterRegion) return false;
      if (filterHub !== 'all' && t.hub !== filterHub) return false;
      if (filterRider !== 'all' && t.riderName !== filterRider) return false;
      if (filterFlagState === 'has-flags' && t.flaggedCount === 0) return false;
      if (filterFlagState === 'clean-only' && t.flaggedCount > 0) return false;
      if (filterFlagState === 'paid' && !(t.allCleanPaid && t.tripFeePaid)) {
        return false;
      }
      const q = searchText.trim().toLowerCase();
      if (q) {
        const matchTrip =
          t.id.toLowerCase().includes(q) ||
          t.riderName.toLowerCase().includes(q) ||
          t.region.toLowerCase().includes(q);
        const matchPickup = t.pickups.some(
          (p) =>
            p.id.toLowerCase().includes(q) ||
            p.minterName.toLowerCase().includes(q)
        );
        if (!matchTrip && !matchPickup) return false;
      }
      return true;
    });
  }, [
    tripSummaries,
    filterDate,
    filterRegion,
    filterHub,
    filterRider,
    filterFlagState,
    searchText,
  ]);

  const activeDrawerPickup = useMemo(
    () => pickups.find((p) => p.id === drawerPickupId) ?? null,
    [pickups, drawerPickupId]
  );

  const openDrawer = (pickup: AdminPickupRecord) => {
    setDrawerPickupId(pickup.id);
    setDrawerAction(
      pickup.decisionStatus === 'paid' || pickup.decisionStatus === 'pending'
        ? null
        : pickup.decisionStatus
    );
    setDrawerReason(pickup.decisionReason || '');
    setDrawerError(null);
    setZoomPhotos(false);
  };

  const toggleExpandTrip = (tripId: string) => {
    setExpandedTripIds((prev) =>
      prev.includes(tripId)
        ? prev.filter((id) => id !== tripId)
        : [...prev, tripId]
    );
  };

  const handleOpenApproveTripModal = (tripId: string) => {
    const t = tripSummaries.find((tr) => tr.id === tripId);
    if (!t) return;
    const cleanIds = t.pendingCleanPickups.map((p) => p.id);
    const needTripFee = !t.tripFeePaid;
    if (cleanIds.length === 0 && !needTripFee) return;

    setConfirmModal({
      mode: 'trip-clean',
      tripId,
      pickupIds: cleanIds,
      includeTripFee: needTripFee,
      title: `Approve & pay ${t.id} (${t.region})`,
    });
  };

  const handleDrawerDecisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDrawerPickup || !drawerAction) {
      setDrawerError('Select Approve, Hold, or Reject before saving.');
      return;
    }
    if (
      (drawerAction === 'held' || drawerAction === 'rejected') &&
      !drawerReason.trim()
    ) {
      setDrawerError(
        `A reason is required when marking a pickup ${drawerAction === 'held' ? 'Held' : 'Rejected'}.`
      );
      return;
    }

    if (drawerAction === 'approved') {
      setPickups((prev) =>
        prev.map((p) =>
          p.id === activeDrawerPickup.id
            ? {
                ...p,
                decisionStatus: 'approved',
                decisionReason: drawerReason.trim() || 'Approved by Admin',
              }
            : p
        )
      );
      setConfirmModal({
        mode: 'single-pickup',
        tripId: activeDrawerPickup.tripId,
        pickupIds: [activeDrawerPickup.id],
        includeTripFee: false,
        title: `Confirm payout · ${activeDrawerPickup.id} (${activeDrawerPickup.minterName})`,
      });
      setDrawerPickupId(null);
      return;
    }

    setPickups((prev) =>
      prev.map((p) =>
        p.id === activeDrawerPickup.id
          ? {
              ...p,
              decisionStatus: drawerAction,
              decisionReason: drawerReason.trim(),
            }
          : p
      )
    );
    setPayoutSuccessBanner(
      `${activeDrawerPickup.id} (${activeDrawerPickup.minterName}) marked ${
        drawerAction === 'held' ? 'Held' : 'Rejected'
      }: "${drawerReason.trim()}".`
    );
    setDrawerPickupId(null);
  };

  // Compute totals inside Confirm Payout Modal
  const confirmModalBreakdown = useMemo(() => {
    if (!confirmModal) return null;
    const trip = trips.find((t) => t.id === confirmModal.tripId);
    const targetPickups = pickups.filter((p) =>
      confirmModal.pickupIds.includes(p.id)
    );
    const minterKes = targetPickups.reduce(
      (s, p) => s + p.items.reduce((x, it) => x + it.amountKes, 0),
      0
    );
    const tripFeeKes =
      confirmModal.includeTripFee && trip && !trip.tripFeePaid
        ? trip.tripFeeKes
        : 0;
    const totalKes = minterKes + tripFeeKes;

    const uniqueMinterRecipients = new Set(targetPickups.map((p) => p.minterPhone)).size;
    const recipientCount = uniqueMinterRecipients + (tripFeeKes > 0 ? 1 : 0);

    const flaggedExcluded =
      confirmModal.mode === 'trip-clean'
        ? pickups.filter(
            (p) =>
              p.tripId === confirmModal.tripId &&
              !p.clean &&
              p.decisionStatus !== 'paid'
          )
        : [];
    const flaggedExcludedKes = flaggedExcluded.reduce(
      (s, p) => s + p.items.reduce((x, it) => x + it.amountKes, 0),
      0
    );

    const remainingFloat = mpesaFloatKes - totalKes;
    const insufficientFloat = remainingFloat < 0;
    const lowReserveFloat = !insufficientFloat && remainingFloat < 25000;

    return {
      trip,
      targetPickups,
      minterKes,
      tripFeeKes,
      totalKes,
      recipientCount,
      uniqueMinterRecipients,
      flaggedExcluded,
      flaggedExcludedKes,
      remainingFloat,
      insufficientFloat,
      lowReserveFloat,
    };
  }, [confirmModal, trips, pickups, mpesaFloatKes]);

  const handleConfirmSendMpesa = () => {
    if (!confirmModal || !confirmModalBreakdown) return;
    if (confirmModalBreakdown.insufficientFloat) return;

    const ref = `MPB-${Math.floor(10000 + Math.random() * 89999)}K`;
    const idSet = new Set(confirmModal.pickupIds);

    setPickups((prev) =>
      prev.map((p) =>
        idSet.has(p.id)
          ? {
              ...p,
              decisionStatus: 'paid',
              mpesaRef: ref,
              timeline: [
                ...p.timeline,
                {
                  label: 'Paid via M-Pesa B2C',
                  time: '10 Dec · Just now',
                  actor: 'Fatuma Hassan',
                  note: `Batch ref ${ref}`,
                  tone: 'ok',
                },
              ],
            }
          : p
      )
    );

    if (confirmModal.includeTripFee) {
      setTrips((prev) =>
        prev.map((t) =>
          t.id === confirmModal.tripId
            ? {
                ...t,
                tripFeePaid: true,
                tripFeeMpesaRef: ref,
                stageLabel: 'Clean & trip fee paid',
              }
            : t
        )
      );
    }

    setMpesaFloatKes((f) => f - confirmModalBreakdown.totalKes);
    setPayoutSuccessBanner(
      `Sent KES ${confirmModalBreakdown.totalKes.toLocaleString()} across ${confirmModalBreakdown.recipientCount} M-Pesa recipients · Ref ${ref}.`
    );
    setConfirmModal(null);
  };

  // Trips & Pickups operations handlers
  const handleReassignTrip = (
    tripId: string,
    newRiderName: string,
    newRiderPhone: string
  ) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? {
              ...t,
              riderName: newRiderName,
              riderPhone: newRiderPhone,
              stageLabel: `${t.stageLabel.split(' · ')[0]} · Reassigned to ${newRiderName}`,
            }
          : t
      )
    );
  };

  const handleMovePickupToTrip = (pickupId: string, targetTripId: string) => {
    const targetTrip = trips.find((t) => t.id === targetTripId);
    if (!targetTrip) return;
    setPickups((prev) =>
      prev.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              tripId: targetTrip.id,
              date: targetTrip.date,
              region: targetTrip.region,
              hub: targetTrip.hub,
              timeline: [
                ...p.timeline,
                {
                  label: `Moved to ${targetTrip.id} (${targetTrip.riderName})`,
                  time: '10 Dec · Just now',
                  actor: 'Fatuma Hassan',
                  note: `Individual pickup reassigned to ${targetTrip.riderName}`,
                  tone: 'warn',
                },
              ],
            }
          : p
      )
    );
  };

  const handleChangePickupHub = (
    pickupId: string,
    newHub: 'EcoMint Hub, Ruaka' | 'EcoMint Hub, South B',
    note: string
  ) => {
    setPickups((prev) =>
      prev.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              hub: newHub,
              timeline: [
                ...p.timeline,
                {
                  label: `Destination hub changed to ${newHub}`,
                  time: '10 Dec · Just now',
                  actor: 'Fatuma Hassan',
                  note,
                  tone: 'warn',
                },
              ],
            }
          : p
      )
    );
  };

  const handleCancelPickup = (pickupId: string, reason: string) => {
    setPickups((prev) =>
      prev.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              decisionStatus: 'rejected',
              decisionReason: reason,
              itemStatus: 'Cancelled',
              moneyStatus: 'Voided',
              timeline: [
                ...p.timeline,
                {
                  label: 'Pickup cancelled by Admin',
                  time: '10 Dec · Just now',
                  actor: 'Fatuma Hassan',
                  note: reason,
                  tone: 'err',
                },
              ],
            }
          : p
      )
    );
  };

  // Secondary view props
  const secondaryTrips: AdminTripLite[] = useMemo(
    () =>
      tripSummaries.map((t) => ({
        id: t.id,
        date: t.date,
        region: t.region,
        hub: t.hub,
        riderName: t.riderName,
        distanceKm: t.distanceKm,
        tripFeeKes: t.tripFeeKes,
        totalPickups: t.totalPickupsInTrip,
        cleanCount: t.cleanCount,
        flaggedCount: t.flaggedCount,
        kgCollected: t.kgCollected,
        statusLabel: t.stageLabel,
        tripFeePaid: t.tripFeePaid,
      })),
    [tripSummaries]
  );

  const secondaryPickups: AdminPickupLite[] = useMemo(
    () =>
      pickups.map((p) => ({
        id: p.id,
        tripId: p.tripId,
        date: p.date,
        region: p.region,
        minterName: p.minterName,
        minterPhone: p.minterPhone,
        sharedPhoneNote: p.sharedPhoneCount > 1 ? p.sharedPhoneNames : undefined,
        amountKes: p.items.reduce((s, i) => s + i.amountKes, 0),
        clean: p.clean,
        decisionStatus: p.decisionStatus,
        flagSummary: p.flagSummary,
      })),
    [pickups]
  );

  const max30DayKg = 128;

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-6">
      <div className="rounded-2xl border border-[#E2DDD0] bg-[#FAF8F2] overflow-hidden shadow-[0_12px_36px_-16px_rgba(12,41,30,0.12)] min-h-[820px] flex flex-col lg:flex-row">
        {/* LEFT SIDEBAR: 13 Required Admin Console Sections */}
        <aside className="lg:w-[236px] bg-[#0C291E] text-white p-5 flex flex-col justify-between gap-6 shrink-0">
          <div className="space-y-5">
            <div className="flex items-center gap-3 px-1">
              <EcoMintLogoMark className="w-8 h-8 shrink-0" />
              <div>
                <p className="font-display text-base font-bold leading-none">
                  EcoMint Ops
                </p>
                <p className="text-[11px] text-[#A7EBC8] mt-1">
                  Finance &amp; Admin Console
                </p>
              </div>
            </div>

            <nav aria-label="Admin console navigation" className="space-y-1">
              {SIDE_NAV_ITEMS.map(({id, label, Icon}) => {
                const active = activeNav === id;
                const badgeCount =
                  id === 'approvals'
                    ? pickups.filter(
                        (p) =>
                          p.decisionStatus !== 'paid' &&
                          p.decisionStatus !== 'rejected' &&
                          p.itemStatus !== 'Booked' &&
                          p.itemStatus !== 'Cancelled'
                      ).length
                    : id === 'disputes'
                      ? dashboardKpis.pendingFlaggedPickups.length
                      : null;

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveNav(id)}
                    className={`w-full min-h-[38px] px-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'bg-[#2EE59D] text-[#0C291E] font-bold'
                        : 'text-[#D5F9EA] hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                      <span className="truncate">{label}</span>
                    </span>
                    {badgeCount !== null && badgeCount > 0 && (
                      <span
                        className={`font-mono text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded ${
                          active
                            ? 'bg-[#0C291E] text-[#2EE59D]'
                            : id === 'disputes'
                              ? 'bg-[#F5B700]/20 text-[#F5B700]'
                              : 'bg-white/10 text-[#2EE59D]'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-white/15 pt-4 space-y-2 text-xs px-1">
            <p className="font-semibold text-white">Fatuma Hassan</p>
            <p className="text-[#A7EBC8]">Finance &amp; Ops Lead</p>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Console Header */}
          <header className="bg-white border-b border-[#E2DDD0] px-6 lg:px-8 min-h-[76px] py-3 flex flex-wrap items-center justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#5A7569]">
                EcoMint Admin /{' '}
                {SIDE_NAV_ITEMS.find((s) => s.id === activeNav)?.label}
              </p>
              <h1 className="font-display text-xl lg:text-2xl font-bold text-[#0C291E] truncate">
                {activeNav === 'dashboard'
                  ? 'Nairobi Operations & Finance Overview'
                  : activeNav === 'approvals'
                    ? 'Payout Approvals · Grouped by Trip'
                    : SIDE_NAV_ITEMS.find((s) => s.id === activeNav)?.label}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {/* Float Pill + Low-Float Test Toggle */}
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] text-xs tabular-nums">
                <Wallet className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                <span className="text-[#5A7569]">M-Pesa float:</span>
                <span
                  className={`font-mono font-bold ${
                    mpesaFloatKes < 35000 ? 'text-[#B42318]' : 'text-[#0C291E]'
                  }`}
                >
                  KES {mpesaFloatKes.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setMpesaFloatKes((prev) => (prev < 40000 ? 186400 : 18500))
                  }
                  className="ml-1 font-semibold text-[#0D7A52] hover:underline whitespace-nowrap"
                >
                  {mpesaFloatKes < 40000 ? 'Restore float' : 'Test low float'}
                </button>
              </div>

              {activeNav !== 'approvals' ? (
                <button
                  type="button"
                  onClick={() => setActiveNav('approvals')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold flex items-center gap-2 hover:brightness-95 whitespace-nowrap"
                >
                  <span>Go to Approvals</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveNav('finance')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-bold hover:bg-[#163D2E] whitespace-nowrap"
                >
                  Manage float
                </button>
              )}
            </div>
          </header>

          {/* M-Pesa Success Banner */}
          {payoutSuccessBanner && (
            <div
              role="status"
              className="mx-6 lg:mx-8 mt-6 rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-3.5 flex items-center justify-between gap-3 text-sm text-[#0D6E48]"
            >
              <div className="flex items-center gap-2.5 font-semibold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{payoutSuccessBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setPayoutSuccessBanner(null)}
                aria-label="Dismiss payout banner"
                className="text-[#0D6E48]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ================================================================
              1. ADMIN DASHBOARD
             ================================================================ */}
          {activeNav === 'dashboard' && (
            <div className="p-6 lg:p-8 space-y-8">
              {/* 5 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-1">
                  <p className="text-xs font-semibold text-[#446155]">
                    Pickups today
                  </p>
                  <p className="font-display text-2xl font-bold text-[#0C291E] tabular-nums">
                    {dashboardKpis.todayPickupsCount} pickups
                  </p>
                  <p className="text-xs text-[#5A7569] tabular-nums">
                    31 clean · {dashboardKpis.pendingFlaggedPickups.length} flagged
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-1">
                  <p className="text-xs font-semibold text-[#446155]">
                    Kg collected
                  </p>
                  <p className="font-display text-2xl font-bold text-[#0C291E] tabular-nums">
                    {dashboardKpis.todayKg.toFixed(1)} kg
                  </p>
                  <p className="text-xs text-[#0D7A52] font-semibold">
                    Ruaka, Kasarani &amp; Westlands
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveNav('approvals')}
                  className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] hover:border-[#0C291E] p-5 space-y-1 text-left transition-colors"
                >
                  <p className="text-xs font-semibold text-[#0D6E48]">
                    Ready for approval
                  </p>
                  <p className="font-display text-2xl font-bold text-[#0D6E48] tabular-nums">
                    KES {dashboardKpis.readyCleanKes.toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-[#0D6E48]">
                    Open Approvals →
                  </p>
                </button>

                <div className="rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-1">
                  <p className="text-xs font-semibold text-[#446155]">
                    Paid today
                  </p>
                  <p className="font-display text-2xl font-bold text-[#0C291E] tabular-nums">
                    KES {dashboardKpis.paidTodayKes.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#5A7569]">
                    Instant M-Pesa B2C settled
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-5 space-y-1 ${
                    mpesaFloatKes < 35000
                      ? 'bg-[#FDECEC] border-[#F7C6C3]'
                      : 'bg-[#0C291E] border-[#0C291E] text-white'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold ${
                      mpesaFloatKes < 35000 ? 'text-[#B42318]' : 'text-[#A7EBC8]'
                    }`}
                  >
                    M-Pesa float balance
                  </p>
                  <p
                    className={`font-display text-2xl font-bold tabular-nums ${
                      mpesaFloatKes < 35000 ? 'text-[#B42318]' : 'text-white'
                    }`}
                  >
                    KES {mpesaFloatKes.toLocaleString()}
                  </p>
                  <p
                    className={`text-xs ${
                      mpesaFloatKes < 35000 ? 'text-[#B42318] font-bold' : 'text-[#A7EBC8]'
                    }`}
                  >
                    {mpesaFloatKes < 35000
                      ? 'Low float — top up needed'
                      : 'Healthy B2C float'}
                  </p>
                </div>
              </div>

              {/* Today's Trips by Region (Progress Bars) + Issues Needing Attention */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Trips by Region */}
                <section className="lg:col-span-7 rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#0C291E]">
                        Today&apos;s trips by region
                      </h2>
                      <p className="text-xs text-[#5A7569] mt-0.5">
                        Stop completion, weight collected, and hub clearance status
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveNav('approvals')}
                      className="text-xs font-bold text-[#0D7A52] hover:underline"
                    >
                      Approve payouts →
                    </button>
                  </div>

                  <div className="space-y-4">
                    {tripSummaries.slice(0, 3).map((t) => {
                      const pct = Math.round((t.completedStops / t.totalStops) * 100);
                      return (
                        <div
                          key={t.id}
                          className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-[#0C291E]">
                                {t.id}
                              </span>
                              <span className="font-bold text-[#0C291E] text-sm">
                                {t.region}
                              </span>
                              <span className="text-[#5A7569]">· {t.riderName}</span>
                            </div>
                            <span className="font-mono font-bold text-[#0C291E] tabular-nums">
                              {t.completedStops}/{t.totalStops} stops · {t.kgCollected.toFixed(1)} kg
                            </span>
                          </div>

                          <div className="h-2.5 rounded-full bg-[#ECE8DD] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                t.flaggedCount > 0 ? 'bg-[#F5B700]' : 'bg-[#2EE59D]'
                              }`}
                              style={{width: `${pct}%`}}
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-[#446155] font-medium">
                              {t.stageLabel} ({t.cleanCount} clean · {t.flaggedCount} flagged)
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedTripIds([t.id]);
                                setActiveNav('approvals');
                              }}
                              className="font-bold text-[#0D7A52] hover:underline"
                            >
                              Inspect trip →
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Issues Needing Attention */}
                <section className="lg:col-span-5 rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[#0C291E]">
                      Issues needing attention
                    </h2>
                    <span className="font-mono text-sm font-bold text-[#8C5200] tabular-nums">
                      {dashboardKpis.pendingFlaggedPickups.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {dashboardKpis.pendingFlaggedPickups.length === 0 ? (
                      <div className="rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] p-5 text-xs font-semibold text-[#0D6E48]">
                        All flagged pickups resolved cleanly!
                      </div>
                    ) : (
                      dashboardKpis.pendingFlaggedPickups.map((p) => {
                        const amt = p.items.reduce((s, i) => s + i.amountKes, 0);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => openDrawer(p)}
                            className="w-full text-left rounded-xl bg-[#FFF5DF] border border-[#F3D89A] hover:border-[#0C291E] p-4 space-y-1.5 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono font-bold text-[#0C291E]">
                                {p.id} · {p.tripId}
                              </span>
                              <span className="font-mono font-bold text-[#8C5200] tabular-nums">
                                KES {amt.toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-[#0C291E]">
                              {p.minterName} · {p.region}
                            </p>
                            <p className="text-xs text-[#8C5200]">
                              {p.flagSummary}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </section>
              </div>

              {/* 30-Day Kg Collected Chart */}
              <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0C291E]">
                      30-day kg collected across Nairobi
                    </h2>
                    <p className="text-xs text-[#5A7569] mt-0.5">
                      Hover or click any day bar to inspect daily weight collected and region volume
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold text-[#0D7A52] tabular-nums">
                      {THIRTY_DAY_KG_SERIES[hoveredDayIdx]?.dateLabel} ·{' '}
                      {THIRTY_DAY_KG_SERIES[hoveredDayIdx]?.kg.toFixed(1)} kg
                    </p>
                    <p className="text-xs text-[#5A7569] tabular-nums">
                      {THIRTY_DAY_KG_SERIES[hoveredDayIdx]?.region} ·{' '}
                      {THIRTY_DAY_KG_SERIES[hoveredDayIdx]?.pickups} pickups
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="flex items-end gap-1.5 h-44 border-b border-[#E2DDD0] pb-2">
                    {THIRTY_DAY_KG_SERIES.map((day, idx) => {
                      const heightPct = Math.max(12, (day.kg / max30DayKg) * 100);
                      const isActive = idx === hoveredDayIdx;
                      return (
                        <button
                          key={day.dateLabel}
                          type="button"
                          onMouseEnter={() => setHoveredDayIdx(idx)}
                          onFocus={() => setHoveredDayIdx(idx)}
                          onClick={() => setHoveredDayIdx(idx)}
                          title={`${day.dateLabel}: ${day.kg.toFixed(1)} kg (${day.region})`}
                          className="flex-1 min-w-0 h-full flex items-end justify-center group focus:outline-none"
                        >
                          <div
                            className={`w-full rounded-t-md transition-colors ${
                              isActive
                                ? 'bg-[#0C291E]'
                                : idx === 29
                                  ? 'bg-[#F5B700]'
                                  : 'bg-[#2EE59D] group-hover:bg-[#0D7A52]'
                            }`}
                            style={{height: `${heightPct}%`}}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#5A7569] pt-2 font-mono tabular-nums">
                    <span>11 Nov</span>
                    <span>
                      30-day total:{' '}
                      <strong className="text-[#0C291E]">
                        {THIRTY_DAY_KG_SERIES.reduce((s, d) => s + d.kg, 0).toFixed(1)} kg
                      </strong>
                    </span>
                    <span>10 Dec (Today)</span>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ================================================================
              2. PAYOUT APPROVALS (MOST IMPORTANT SCREEN, GROUPED BY TRIP)
             ================================================================ */}
          {activeNav === 'approvals' && (
            <div className="p-6 lg:p-8 space-y-6">
              {/* Finance Totals Summary Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] p-5 space-y-1">
                  <p className="text-xs font-semibold text-[#0D6E48]">
                    Clean payouts + trip fees ready
                  </p>
                  <p className="font-display text-2xl font-bold text-[#0D6E48] tabular-nums">
                    KES {dashboardKpis.readyCleanKes.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#0D6E48]">
                    Hub-verified with zero variance flags
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFF5DF] border border-[#F3D89A] p-5 space-y-1">
                  <p className="text-xs font-semibold text-[#8C5200]">
                    Flagged pickups requiring individual review
                  </p>
                  <p className="font-display text-2xl font-bold text-[#8C5200] tabular-nums">
                    {dashboardKpis.pendingFlaggedPickups.length} pickups
                  </p>
                  <p className="text-xs text-[#8C5200]">
                    Excluded from &ldquo;Approve trip&rdquo; until reviewed
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-1">
                  <p className="text-xs font-semibold text-[#446155]">
                    M-Pesa B2C float available
                  </p>
                  <p className="font-display text-2xl font-bold text-[#0C291E] tabular-nums">
                    KES {mpesaFloatKes.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#5A7569]">
                    Checked live inside Confirm Payout modal
                  </p>
                </div>
              </div>

              {/* Filters Bar */}
              <section className="rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0C291E]">
                    <Filter className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                    <span>Filter trips &amp; payouts</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFilterDate('all');
                      setFilterRegion('all');
                      setFilterHub('all');
                      setFilterRider('all');
                      setFilterFlagState('all');
                      setSearchText('');
                    }}
                    className="text-xs font-bold text-[#0D7A52] hover:underline"
                  >
                    Reset filters
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div>
                    <label htmlFor="f-date" className="block text-[11px] font-semibold text-[#5A7569] mb-1">
                      Date
                    </label>
                    <select
                      id="f-date"
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
                    >
                      <option value="all">All dates</option>
                      <option value="Wed 10 Dec">Wed 10 Dec</option>
                      <option value="Tue 9 Dec">Tue 9 Dec</option>
                      <option value="Mon 8 Dec">Mon 8 Dec</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="f-region" className="block text-[11px] font-semibold text-[#5A7569] mb-1">
                      Region
                    </label>
                    <select
                      id="f-region"
                      value={filterRegion}
                      onChange={(e) => setFilterRegion(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
                    >
                      <option value="all">All regions</option>
                      <option value="Ruaka">Ruaka</option>
                      <option value="Westlands">Westlands</option>
                      <option value="Kasarani">Kasarani</option>
                      <option value="Kilimani">Kilimani</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="f-hub" className="block text-[11px] font-semibold text-[#5A7569] mb-1">
                      Hub
                    </label>
                    <select
                      id="f-hub"
                      value={filterHub}
                      onChange={(e) => setFilterHub(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
                    >
                      <option value="all">All hubs</option>
                      <option value="EcoMint Hub, Ruaka">EcoMint Hub, Ruaka</option>
                      <option value="EcoMint Hub, South B">EcoMint Hub, South B</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="f-rider" className="block text-[11px] font-semibold text-[#5A7569] mb-1">
                      Rider
                    </label>
                    <select
                      id="f-rider"
                      value={filterRider}
                      onChange={(e) => setFilterRider(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
                    >
                      <option value="all">All riders</option>
                      <option value="Kevin Otieno">Kevin Otieno</option>
                      <option value="Grace Wanjiku">Grace Wanjiku</option>
                      <option value="Brian Kipchoge">Brian Kipchoge</option>
                      <option value="Dennis Mwangi">Dennis Mwangi</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="f-flag" className="block text-[11px] font-semibold text-[#5A7569] mb-1">
                      Flagged / Clean
                    </label>
                    <select
                      id="f-flag"
                      value={filterFlagState}
                      onChange={(e) =>
                        setFilterFlagState(
                          e.target.value as 'all' | 'has-flags' | 'clean-only' | 'paid'
                        )
                      }
                      className="w-full h-10 px-2.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
                    >
                      <option value="all">All trips</option>
                      <option value="has-flags">Has flagged pickups</option>
                      <option value="clean-only">Clean only</option>
                      <option value="paid">Settled &amp; paid</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="f-search" className="block text-[11px] font-semibold text-[#5A7569] mb-1">
                      Search trip / Minter
                    </label>
                    <div className="relative">
                      <Search
                        className="w-3.5 h-3.5 text-[#5A7569] absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="f-search"
                        type="text"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        placeholder="TRIP-1204, EM-1035..."
                        className="w-full h-10 pl-8 pr-2.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs text-[#0C291E]"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Trips Grouped List */}
              <div className="space-y-4">
                {filteredTrips.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-[#E2DDD0] p-10 text-center space-y-2">
                    <p className="font-display text-lg font-bold text-[#0C291E]">
                      No trips match these filters
                    </p>
                    <p className="text-xs text-[#5A7569]">
                      Reset filters above to view all pending Nairobi payouts.
                    </p>
                  </div>
                ) : (
                  filteredTrips.map((trip) => {
                    const isExpanded = expandedTripIds.includes(trip.id);
                    const hasCleanToPay =
                      trip.pendingCleanPickups.length > 0 || !trip.tripFeePaid;

                    return (
                      <section
                        key={trip.id}
                        className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden"
                      >
                        {/* Trip Summary Header Row */}
                        <div className="p-5 lg:px-6 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-start gap-3.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => toggleExpandTrip(trip.id)}
                              aria-label={
                                isExpanded
                                  ? `Collapse ${trip.id} pickups`
                                  : `Expand ${trip.id} pickups`
                              }
                              className="w-9 h-9 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] flex items-center justify-center text-[#0C291E] hover:bg-[#F2EFE6] shrink-0 mt-0.5"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </button>

                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono font-bold text-[#0C291E]">
                                  {trip.id}
                                </span>
                                <span aria-hidden="true" className="text-[#9AA8A0]">·</span>
                                <span className="font-semibold text-[#446155]">
                                  {trip.date}
                                </span>
                                <span aria-hidden="true" className="text-[#9AA8A0]">·</span>
                                <span className="text-[#5A7569]">{trip.hub}</span>
                              </div>
                              <h3 className="font-display text-lg font-bold text-[#0C291E] mt-0.5">
                                {trip.region} · {trip.riderName}
                              </h3>
                              <div className="flex flex-wrap items-center gap-2.5 text-xs mt-1 tabular-nums">
                                <span className="font-bold text-[#0D6E48]">
                                  {trip.cleanCount} clean
                                </span>
                                {trip.flaggedCount > 0 && (
                                  <>
                                    <span aria-hidden="true" className="text-[#9AA8A0]">·</span>
                                    <span className="font-bold text-[#8C5200]">
                                      {trip.flaggedCount} flagged (individual review)
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Clear Finance Totals + Approve Trip Button */}
                          <div className="flex flex-wrap items-center gap-6 ml-auto">
                            <div className="text-right tabular-nums">
                              <p className="text-[11px] font-semibold text-[#5A7569]">
                                Minter total
                              </p>
                              <p className="font-mono text-base font-bold text-[#0C291E]">
                                KES {trip.minterTotalKes.toLocaleString()}
                              </p>
                              <p className="font-mono text-[11px] text-[#0D6E48]">
                                Clean KES {trip.cleanMinterKes.toLocaleString()}
                                {trip.flaggedMinterKes > 0
                                  ? ` · Flagged KES ${trip.flaggedMinterKes.toLocaleString()}`
                                  : ''}
                              </p>
                            </div>

                            <div className="text-right tabular-nums">
                              <p className="text-[11px] font-semibold text-[#5A7569]">
                                Trip fee ({trip.distanceKm.toFixed(1)} km)
                              </p>
                              <p className="font-mono text-base font-bold text-[#0C291E]">
                                KES {trip.tripFeeKes.toLocaleString()}
                              </p>
                              <p
                                className={`text-[11px] font-bold ${
                                  trip.tripFeePaid ? 'text-[#0D6E48]' : 'text-[#5A7569]'
                                }`}
                              >
                                {trip.tripFeePaid
                                  ? `Paid · ${trip.tripFeeMpesaRef}`
                                  : 'Included in Approve trip'}
                              </p>
                            </div>

                            {hasCleanToPay ? (
                              <button
                                type="button"
                                onClick={() => handleOpenApproveTripModal(trip.id)}
                                className="min-h-[46px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold hover:brightness-95 whitespace-nowrap shrink-0"
                              >
                                Approve trip (KES{' '}
                                {(
                                  trip.pendingCleanMinterKes +
                                  (trip.tripFeePaid ? 0 : trip.tripFeeKes)
                                ).toLocaleString()}
                                )
                              </button>
                            ) : (
                              <span className="min-h-[40px] px-4 rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] text-xs font-bold text-[#0D6E48] inline-flex items-center gap-1.5 whitespace-nowrap">
                                <CheckCircle2 className="w-4 h-4" />
                                Clean &amp; fee paid
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Expanded Pickups Table */}
                        {isExpanded && (
                          <div className="border-t border-[#ECE8DD] bg-[#FAF8F2]/60 overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-[11px] font-semibold text-[#446155]">
                                  <th className="py-2.5 px-5">Pickup</th>
                                  <th className="py-2.5 px-5">Minter &amp; Phone</th>
                                  <th className="py-2.5 px-5">Items / Verification</th>
                                  <th className="py-2.5 px-5 text-right">Amount</th>
                                  <th className="py-2.5 px-5">Status</th>
                                  <th className="py-2.5 px-5 text-right">Action</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#ECE8DD] text-xs">
                                {trip.pickups.map((p) => {
                                  const amt = p.items.reduce(
                                    (s, it) => s + it.amountKes,
                                    0
                                  );
                                  return (
                                    <tr
                                      key={p.id}
                                      onClick={() => openDrawer(p)}
                                      className={`cursor-pointer transition-colors ${
                                        !p.clean && p.decisionStatus === 'pending'
                                          ? 'bg-[#FFF5DF]/75 hover:bg-[#FFF5DF]'
                                          : 'bg-white hover:bg-[#FAF8F2]'
                                      }`}
                                    >
                                      <td className="py-3.5 px-5 font-mono font-bold text-[#0C291E] whitespace-nowrap">
                                        {p.id}
                                        <span className="block font-sans text-[11px] font-normal text-[#5A7569]">
                                          {p.timeWindow}
                                        </span>
                                      </td>
                                      <td className="py-3.5 px-5">
                                        <p className="font-bold text-[#0C291E]">
                                          {p.minterName}
                                        </p>
                                        <p className="font-mono text-[11px] text-[#446155]">
                                          {p.minterPhone}
                                          {p.sharedPhoneCount > 1 && (
                                            <span className="ml-1.5 font-sans font-bold text-[#0E5A8A]">
                                              · Shared phone ({p.sharedPhoneCount})
                                            </span>
                                          )}
                                        </p>
                                      </td>
                                      <td className="py-3.5 px-5">
                                        <p className="font-semibold text-[#0C291E]">
                                          {p.items.length} item(s) · {p.neighbourhood}
                                        </p>
                                        {p.clean ? (
                                          <p className="text-[#0D6E48] font-medium">
                                            Clean · Hub scale matched
                                          </p>
                                        ) : (
                                          <p className="text-[#8C5200] font-semibold">
                                            {p.flagSummary}
                                          </p>
                                        )}
                                      </td>
                                      <td className="py-3.5 px-5 text-right font-mono text-sm font-bold text-[#0C291E] tabular-nums whitespace-nowrap">
                                        KES {amt.toLocaleString()}
                                      </td>
                                      <td className="py-3.5 px-5 whitespace-nowrap">
                                        {p.decisionStatus === 'paid' && (
                                          <span className="font-bold text-[#0D6E48]">
                                            Paid · {p.mpesaRef}
                                          </span>
                                        )}
                                        {p.decisionStatus === 'pending' && (
                                          <span
                                            className={`font-bold ${
                                              p.clean ? 'text-[#0D6E48]' : 'text-[#8C5200]'
                                            }`}
                                          >
                                            {p.clean ? 'Ready (Clean)' : 'Needs decision'}
                                          </span>
                                        )}
                                        {p.decisionStatus === 'approved' && (
                                          <span className="font-bold text-[#0D6E48]">
                                            Approved (Ready)
                                          </span>
                                        )}
                                        {p.decisionStatus === 'held' && (
                                          <span className="font-bold text-[#8C5200]">
                                            Held · {p.decisionReason}
                                          </span>
                                        )}
                                        {p.decisionStatus === 'rejected' && (
                                          <span className="font-bold text-[#B42318]">
                                            Rejected
                                          </span>
                                        )}
                                      </td>
                                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            openDrawer(p);
                                          }}
                                          className={`min-h-[34px] px-3 rounded-lg text-xs font-bold border ${
                                            !p.clean && p.decisionStatus === 'pending'
                                              ? 'bg-[#0C291E] text-white border-[#0C291E]'
                                              : 'bg-[#FAF8F2] text-[#0C291E] border-[#D4CEC2] hover:bg-[#F2EFE6]'
                                          }`}
                                        >
                                          Review pickup
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </section>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ================================================================
              REGIONS, TRIPS, PICKUPS SEARCH & OTHER SECONDARY NAV SECTIONS
             ================================================================ */}
          {activeNav === 'regions' && <AdminRegionsWorkspace />}

          {activeNav === 'trips' && (
            <AdminTripsWorkspace
              trips={trips}
              pickups={pickups}
              onReassignTrip={handleReassignTrip}
              onMovePickupToTrip={handleMovePickupToTrip}
              onOpenApprovalsForTrip={(tripId) => {
                setExpandedTripIds([tripId]);
                setActiveNav('approvals');
              }}
            />
          )}

          {activeNav === 'pickups' && (
            <AdminPickupsSearchWorkspace
              pickups={pickups}
              onChangePickupHub={handleChangePickupHub}
              onCancelPickup={handleCancelPickup}
              onOpenPayoutReviewDrawer={(pickupId) => {
                const target = pickups.find((p) => p.id === pickupId);
                if (target) openDrawer(target);
              }}
            />
          )}

          {activeNav === 'pricing' && (
            <AdminPricingCatalogueWorkspace initialTab="catalogue" />
          )}

          {activeNav !== 'dashboard' &&
            activeNav !== 'approvals' &&
            activeNav !== 'regions' &&
            activeNav !== 'trips' &&
            activeNav !== 'pickups' &&
            activeNav !== 'pricing' && (
              <AdminSecondaryViews
                section={activeNav}
                trips={secondaryTrips}
                pickups={secondaryPickups}
                mpesaFloatKes={mpesaFloatKes}
                paidTodayKes={dashboardKpis.paidTodayKes}
                onTopUpFloat={(amt) => setMpesaFloatKes((f) => f + amt)}
                onOpenApprovalsForTrip={(tripId) => {
                  setExpandedTripIds([tripId]);
                  setActiveNav('approvals');
                }}
                onOpenPickupDrawer={(_tripId, pickupId) => {
                  const target = pickups.find((p) => p.id === pickupId);
                  if (target) openDrawer(target);
                }}
              />
            )}
        </div>
      </div>

      {/* ====================================================================
          3. PICKUP REVIEW DRAWER (SLIDE-OVER RIGHT PANEL)
         ==================================================================== */}
      {activeDrawerPickup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pickup-drawer-title"
          className="fixed inset-0 z-50 bg-[#0C291E]/55 flex justify-end"
        >
          <div className="w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E2DDD0] flex flex-col">
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-[#ECE8DD] flex items-start justify-between gap-4 sticky top-0 bg-white z-10">
              <div>
                <p className="font-mono text-xs font-bold text-[#0D7A52]">
                  {activeDrawerPickup.id} · {activeDrawerPickup.tripId} ·{' '}
                  {activeDrawerPickup.date}
                </p>
                <h2
                  id="pickup-drawer-title"
                  className="font-display text-2xl font-bold text-[#0C291E] mt-0.5"
                >
                  {activeDrawerPickup.minterName} — KES{' '}
                  {activeDrawerPickup.items
                    .reduce((s, i) => s + i.amountKes, 0)
                    .toLocaleString()}
                </h2>
                <p className="text-xs text-[#446155] mt-0.5">
                  {activeDrawerPickup.neighbourhood} · {activeDrawerPickup.hub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerPickupId(null)}
                aria-label="Close pickup review drawer"
                className="w-10 h-10 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] flex items-center justify-center text-[#0C291E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              {/* Minter & Shared-Phone Indicator */}
              <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#0D7A52] shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold text-[#0C291E]">
                      M-Pesa recipient: <span className="font-mono">{activeDrawerPickup.minterPhone}</span>
                    </p>
                    {activeDrawerPickup.sharedPhoneCount > 1 ? (
                      <p className="text-xs font-semibold text-[#0E5A8A] mt-0.5">
                        Shared-phone indicator: Used by {activeDrawerPickup.sharedPhoneCount} Minters ({activeDrawerPickup.sharedPhoneNames})
                      </p>
                    ) : (
                      <p className="text-xs text-[#5A7569] mt-0.5">
                        Dedicated M-Pesa number (1 registered Minter)
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className={`text-xs font-bold ${
                    activeDrawerPickup.clean ? 'text-[#0D6E48]' : 'text-[#8C5200]'
                  }`}
                >
                  {activeDrawerPickup.clean ? 'Clean hub check' : 'Flagged at hub/payout'}
                </span>
              </div>

              {/* Flags with Details */}
              {activeDrawerPickup.flagDetails.length > 0 && (
                <div className="rounded-xl bg-[#FFF5DF] border border-[#F3D89A] p-4 space-y-2">
                  <p className="text-xs font-bold text-[#8C5200] flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Flag details requiring Finance decision</span>
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#0C291E] list-disc pl-4">
                    {activeDrawerPickup.flagDetails.map((detail, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Items Table (Rider wt vs Hub wt & Difference) */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#0C291E] flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                  <span>Items &amp; weight comparison</span>
                </h3>
                <div className="rounded-xl border border-[#E2DDD0] overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] font-semibold text-[#446155]">
                        <th className="py-2.5 px-3.5">Tag &amp; Item</th>
                        <th className="py-2.5 px-3.5 text-right">Rider wt</th>
                        <th className="py-2.5 px-3.5 text-right">Hub wt</th>
                        <th className="py-2.5 px-3.5 text-right">Difference</th>
                        <th className="py-2.5 px-3.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE8DD]">
                      {activeDrawerPickup.items.map((item) => {
                        const diffKg = item.hubKg - item.riderKg;
                        const diffPct =
                          item.riderKg > 0
                            ? ((item.hubKg - item.riderKg) / item.riderKg) * 100
                            : 0;
                        return (
                          <tr key={item.id}>
                            <td className="py-3 px-3.5">
                              <p className="font-bold text-[#0C291E]">{item.name}</p>
                              <p className="font-mono text-[11px] text-[#5A7569]">
                                {item.tag}
                                {item.flag && (
                                  <span className="ml-1.5 font-sans font-bold text-[#8C5200]">
                                    · {item.flag}
                                  </span>
                                )}
                              </p>
                            </td>
                            <td className="py-3 px-3.5 text-right font-mono tabular-nums">
                              {item.riderKg.toFixed(2)} kg
                            </td>
                            <td className="py-3 px-3.5 text-right font-mono font-bold tabular-nums">
                              {item.hubKg.toFixed(2)} kg
                            </td>
                            <td
                              className={`py-3 px-3.5 text-right font-mono font-bold tabular-nums ${
                                Math.abs(diffPct) > 5
                                  ? 'text-[#8C5200]'
                                  : 'text-[#0D6E48]'
                              }`}
                            >
                              {diffKg === 0
                                ? '0.00 kg (0%)'
                                : `${diffKg > 0 ? '+' : ''}${diffKg.toFixed(2)} kg (${diffPct.toFixed(1)}%)`}
                            </td>
                            <td className="py-3 px-3.5 text-right font-mono font-bold text-[#0C291E] tabular-nums">
                              KES {item.amountKes.toLocaleString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#FAF8F2] border-t border-[#E2DDD0] font-bold">
                        <td className="py-2.5 px-3.5 text-[#0C291E]">Pickup total</td>
                        <td className="py-2.5 px-3.5 text-right font-mono tabular-nums">
                          {activeDrawerPickup.items
                            .reduce((s, i) => s + i.riderKg, 0)
                            .toFixed(2)}{' '}
                          kg
                        </td>
                        <td className="py-2.5 px-3.5 text-right font-mono tabular-nums">
                          {activeDrawerPickup.items
                            .reduce((s, i) => s + i.hubKg, 0)
                            .toFixed(2)}{' '}
                          kg
                        </td>
                        <td className="py-2.5 px-3.5" />
                        <td className="py-2.5 px-3.5 text-right font-mono text-sm text-[#0D7A52] tabular-nums">
                          KES{' '}
                          {activeDrawerPickup.items
                            .reduce((s, i) => s + i.amountKes, 0)
                            .toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Doorstep & Hub Photos Side by Side */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0C291E] flex items-center gap-2">
                    <Camera className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                    <span>Doorstep vs Hub scale photos</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setZoomPhotos((z) => !z)}
                    className="text-xs font-bold text-[#0D7A52] hover:underline"
                  >
                    {zoomPhotos ? 'Compact view' : 'Expand photos'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ScaleComparisonPhoto
                    side="doorstep"
                    pickup={activeDrawerPickup}
                    expanded={zoomPhotos}
                  />
                  <ScaleComparisonPhoto
                    side="hub"
                    pickup={activeDrawerPickup}
                    expanded={zoomPhotos}
                  />
                </div>
              </div>

              {/* Timeline */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-[#0C291E]">
                  Pickup audit timeline
                </h3>
                <ol className="space-y-2.5 border-t border-[#ECE8DD] pt-3">
                  {activeDrawerPickup.timeline.map((step, idx) => (
                    <li key={idx} className="flex items-start justify-between gap-3 text-xs">
                      <div>
                        <p className="font-bold text-[#0C291E]">{step.label}</p>
                        <p className="text-[#446155]">
                          {step.actor} — {step.note}
                        </p>
                      </div>
                      <span className="font-mono text-[#5A7569] shrink-0 tabular-nums">
                        {step.time}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Approve / Hold / Reject Decision Form */}
              <form
                onSubmit={handleDrawerDecisionSubmit}
                className="border-t border-[#ECE8DD] pt-5 space-y-4"
              >
                <p className="text-sm font-bold text-[#0C291E]">
                  Finance decision
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerAction('approved');
                      setDrawerError(null);
                    }}
                    className={`min-h-[46px] px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      drawerAction === 'approved'
                        ? 'bg-[#2EE59D] text-[#0C291E] border-[#0C291E]'
                        : 'bg-[#EAF9F1] text-[#0D6E48] border-[#BCEAD5]'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerAction('held');
                      setDrawerError(null);
                    }}
                    className={`min-h-[46px] px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      drawerAction === 'held'
                        ? 'bg-[#F5B700] text-[#0C291E] border-[#0C291E]'
                        : 'bg-[#FFF5DF] text-[#8C5200] border-[#F3D89A]'
                    }`}
                  >
                    <PauseCircle className="w-4 h-4" />
                    <span>Hold</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerAction('rejected');
                      setDrawerError(null);
                    }}
                    className={`min-h-[46px] px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      drawerAction === 'rejected'
                        ? 'bg-[#B42318] text-white border-[#B42318]'
                        : 'bg-[#FDECEC] text-[#B42318] border-[#F7C6C3]'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                </div>

                {/* Required Reason Input */}
                <div className="space-y-2">
                  <label
                    htmlFor="drawer-reason-input"
                    className="block text-xs font-semibold text-[#0C291E]"
                  >
                    Decision reason{' '}
                    {drawerAction === 'held' || drawerAction === 'rejected'
                      ? '(required)'
                      : '(optional for Approve)'}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {REASON_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setDrawerReason(preset);
                          setDrawerError(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#FAF8F2] border border-[#E2DDD0] text-[11px] font-medium text-[#446155] hover:border-[#0C291E]"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <textarea
                    id="drawer-reason-input"
                    rows={2}
                    value={drawerReason}
                    onChange={(e) => {
                      setDrawerReason(e.target.value);
                      if (e.target.value.trim()) setDrawerError(null);
                    }}
                    placeholder="Enter reason for audit log and Minter notification..."
                    className="w-full p-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
                  />
                  {drawerError && (
                    <p className="text-xs font-bold text-[#B42318]">
                      {drawerError}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setDrawerPickupId(null)}
                    className="min-h-[44px] px-4 rounded-xl border border-[#D4CEC2] bg-white text-xs font-bold text-[#0C291E]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 rounded-xl bg-[#0C291E] text-white text-sm font-bold hover:bg-[#163D2E]"
                  >
                    {drawerAction === 'approved'
                      ? 'Approve & open payout confirm'
                      : 'Save decision'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          4. CONFIRM PAYOUT MODAL (TOTALS, RECIPIENTS & FLOAT CHECK)
         ==================================================================== */}
      {confirmModal && confirmModalBreakdown && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-payout-title"
          className="fixed inset-0 z-50 bg-[#0C291E]/65 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#0D7A52]">
                  M-Pesa B2C Disbursement · {confirmModal.tripId}
                </p>
                <h2
                  id="confirm-payout-title"
                  className="font-display text-2xl font-bold text-[#0C291E] mt-0.5"
                >
                  {confirmModal.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                aria-label="Close confirm payout modal"
                className="w-9 h-9 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] flex items-center justify-center text-[#446155]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Crystal-Clear Totals Breakdown */}
            <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#446155]">
                  Clean Minter payouts ({confirmModalBreakdown.uniqueMinterRecipients} Minters)
                </span>
                <span className="font-mono font-bold text-[#0C291E] tabular-nums">
                  KES {confirmModalBreakdown.minterKes.toLocaleString()}
                </span>
              </div>

              {confirmModalBreakdown.tripFeeKes > 0 && confirmModalBreakdown.trip && (
                <div className="flex items-center justify-between">
                  <span className="text-[#446155]">
                    Rider trip fee ({confirmModalBreakdown.trip.riderName} ·{' '}
                    {confirmModalBreakdown.trip.distanceKm.toFixed(1)} km)
                  </span>
                  <span className="font-mono font-bold text-[#0C291E] tabular-nums">
                    KES {confirmModalBreakdown.tripFeeKes.toLocaleString()}
                  </span>
                </div>
              )}

              {confirmModalBreakdown.flaggedExcluded.length > 0 && (
                <div className="flex items-center justify-between text-xs text-[#8C5200] pt-1">
                  <span>
                    Excluded flagged pickups ({confirmModalBreakdown.flaggedExcluded.length} held for review)
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    KES {confirmModalBreakdown.flaggedExcludedKes.toLocaleString()} excluded
                  </span>
                </div>
              )}

              <div className="border-t border-[#E2DDD0] pt-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#0C291E]">
                    Total M-Pesa payout
                  </p>
                  <p className="text-xs text-[#5A7569] tabular-nums">
                    {confirmModalBreakdown.recipientCount} total recipients
                  </p>
                </div>
                <p className="font-display text-2xl font-bold text-[#0D6E48] tabular-nums">
                  KES {confirmModalBreakdown.totalKes.toLocaleString()}
                </p>
              </div>
            </div>

            {/* M-Pesa Float Balance Check */}
            <div
              className={`rounded-xl border p-4 space-y-2 text-xs ${
                confirmModalBreakdown.insufficientFloat
                  ? 'bg-[#FDECEC] border-[#F7C6C3] text-[#B42318]'
                  : confirmModalBreakdown.lowReserveFloat
                    ? 'bg-[#FFF5DF] border-[#F3D89A] text-[#8C5200]'
                    : 'bg-[#EAF9F1] border-[#BCEAD5] text-[#0D6E48]'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>Current M-Pesa float balance</span>
                <span className="font-mono tabular-nums">
                  KES {mpesaFloatKes.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Balance after this batch</span>
                <span className="font-mono font-bold tabular-nums">
                  KES {confirmModalBreakdown.remainingFloat.toLocaleString()}
                </span>
              </div>

              {confirmModalBreakdown.insufficientFloat && (
                <div className="pt-2 border-t border-[#F7C6C3] space-y-2">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      Float too low: short by KES{' '}
                      {Math.abs(confirmModalBreakdown.remainingFloat).toLocaleString()}. Top up M-Pesa B2C float before confirming.
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setMpesaFloatKes((f) => f + 100000)}
                    className="min-h-[34px] px-3 rounded-lg bg-[#0C291E] text-white text-xs font-bold"
                  >
                    + Simulate KES 100,000 float top-up
                  </button>
                </div>
              )}

              {confirmModalBreakdown.lowReserveFloat && (
                <p className="pt-2 border-t border-[#F3D89A] font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Low float warning: remaining balance drops below the KES 25,000 safety threshold.
                  </span>
                </p>
              )}

              {!confirmModalBreakdown.insufficientFloat &&
                !confirmModalBreakdown.lowReserveFloat && (
                  <p className="pt-1 flex items-center gap-1.5 font-semibold">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Float verified — sufficient balance to disburse immediately.</span>
                  </p>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="min-h-[44px] px-4 rounded-xl border border-[#D4CEC2] bg-white text-xs font-bold text-[#0C291E]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmModalBreakdown.insufficientFloat}
                onClick={handleConfirmSendMpesa}
                className="min-h-[44px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold hover:brightness-95 disabled:opacity-45 flex items-center gap-2"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>
                  Confirm &amp; send KES {confirmModalBreakdown.totalKes.toLocaleString()}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
