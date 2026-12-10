import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Barcode,
  Boxes,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Keyboard,
  LayoutDashboard,
  Lock,
  PackageCheck,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Truck,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {EcoMintLogoMark} from './EcoMintIllustrations';
import {
  EndOfDayView,
  GradeDestination,
  GradingQueueView,
  HubInventoryRecord,
  ItemCategory,
  ItemLookupView,
  OutboundBatchRecord,
  OutboundBatchView,
} from './HubOperationsViews';

export type HubDeskView =
  | 'dashboard'
  | 'receive-trip'
  | 'grading-queue'
  | 'item-lookup'
  | 'outbound-batch'
  | 'end-of-day';

export type DeskItemStatus =
  | 'pending'
  | 'matched'
  | 'weight-flag'
  | 'mismatch'
  | 'missing';

export interface DeskExpectedItem {
  id: string;
  tag: string;
  item: string;
  minter: string;
  riderKg: number;
  hubKg: number | null;
  status: DeskItemStatus;
  flagDetail?: string;
}

interface IncomingTripRow {
  id: string;
  rider: string;
  region: string;
  expectedItems: number;
  expectedKg: number;
  eta: string;
  status: 'At bay' | 'Receiving' | 'En route' | 'Checked';
}

interface ReceivedLoadSummary {
  tripId: string;
  rider: string;
  region: string;
  receivedAt: string;
  matched: number;
  missing: number;
  flagged: number;
  hubKg: number;
  adminStatus: 'Sent to Admin' | 'Approved & Paid';
}

const INITIAL_INCOMING_TRIPS: IncomingTripRow[] = [
  {
    id: 'TRIP-1204',
    rider: 'Kevin Otieno',
    region: 'Ruaka',
    expectedItems: 14,
    expectedKg: 48.6,
    eta: 'At Bay 1',
    status: 'Receiving',
  },
  {
    id: 'TRIP-1205',
    rider: 'Brian Kipchoge',
    region: 'Kasarani',
    expectedItems: 11,
    expectedKg: 34.2,
    eta: 'ETA 18 mins',
    status: 'En route',
  },
  {
    id: 'TRIP-1206',
    rider: 'Grace Wanjiku',
    region: 'Westlands',
    expectedItems: 9,
    expectedKg: 26.8,
    eta: 'At Bay 2',
    status: 'At bay',
  },
];

const INITIAL_RECEIVED_LOADS: ReceivedLoadSummary[] = [
  {
    tripId: 'TRIP-1203',
    rider: 'Grace Wanjiku',
    region: 'Westlands',
    receivedAt: 'Today 11:20',
    matched: 10,
    missing: 0,
    flagged: 1,
    hubKg: 29.4,
    adminStatus: 'Sent to Admin',
  },
  {
    tripId: 'TRIP-1202',
    rider: 'Brian Kipchoge',
    region: 'Kasarani',
    receivedAt: 'Today 09:45',
    matched: 12,
    missing: 0,
    flagged: 0,
    hubKg: 36.1,
    adminStatus: 'Approved & Paid',
  },
];

const HOURLY_INTAKE_DATA = [
  {hour: '09:00', kg: 14.2, items: 9, region: 'Kasarani'},
  {hour: '10:00', kg: 21.9, items: 14, region: 'Kasarani'},
  {hour: '11:00', kg: 29.4, items: 11, region: 'Westlands'},
  {hour: '12:00', kg: 18.6, items: 8, region: 'Ruaka (Bay 1)'},
  {hour: '13:00', kg: 11.4, items: 6, region: 'Ruaka (Live)'},
  {hour: '14:00', kg: 0, items: 0, region: 'Expected TRIP-1205'},
];

const GRADING_MIX_SEGMENTS = [
  {
    label: 'Phones (data wipe req.)',
    count: 11,
    color: '#0D7A52',
    bin: 'Bench A',
  },
  {
    label: 'Laptops (data wipe req.)',
    count: 5,
    color: '#2EE59D',
    bin: 'Bench B',
  },
  {
    label: 'Small appliances & bulk',
    count: 3,
    color: '#F5B700',
    bin: 'Bay C',
  },
];

// 11 of 14 scanned on load: 8 Matched (green), 1 Weight outside tolerance, 1 Mismatch, 1 Missing, 3 Pending
const INITIAL_TRIP_1204_ITEMS: DeskExpectedItem[] = [
  {id: 'i-1', tag: 'ECM-TG-8H2KQ9', item: 'Samsung Galaxy A14', minter: 'Wanjiru Kamau', riderKg: 0.19, hubKg: 0.19, status: 'matched'},
  {id: 'i-2', tag: 'ECM-TG-3R7VN1', item: 'HP EliteBook 840 G5', minter: 'Akinyi Odhiambo', riderKg: 1.50, hubKg: 1.50, status: 'matched'},
  {id: 'i-3', tag: 'ECM-TG-9K4MP2', item: 'Tecno Spark 10', minter: 'Akinyi Odhiambo', riderKg: 0.21, hubKg: 0.21, status: 'matched'},
  {
    id: 'i-4',
    tag: 'ECM-TG-5B8WL4',
    item: 'Samsung Microwave',
    minter: 'Mwangi Njoroge',
    riderKg: 11.40,
    hubKg: 9.80,
    status: 'weight-flag',
    flagDetail: 'Weight outside tolerance (-14.0%)',
  },
  {id: 'i-5', tag: 'ECM-TG-2A1KP4', item: 'Dell Latitude 5490', minter: 'Mutua Musyoka', riderKg: 1.65, hubKg: 1.65, status: 'matched'},
  {id: 'i-6', tag: 'ECM-TG-7F2WX1', item: 'iPhone 11', minter: 'Nadia Hassan', riderKg: 0.20, hubKg: 0.20, status: 'matched'},
  {id: 'i-7', tag: 'ECM-TG-1N5YT8', item: 'LG Blender & Kettle', minter: 'Wanjiru Kamau', riderKg: 3.80, hubKg: 3.80, status: 'matched'},
  {id: 'i-8', tag: 'ECM-TG-6Q9ZB3', item: 'Chargers & Cables Bag', minter: 'Wanjiru Kamau', riderKg: 2.10, hubKg: 2.10, status: 'matched'},
  {
    id: 'i-9',
    tag: 'ECM-TG-8M3PC5',
    item: 'Lenovo ThinkPad T480',
    minter: 'Peter Omondi',
    riderKg: 1.85,
    hubKg: 1.85,
    status: 'mismatch',
    flagDetail: 'Model mismatch (booked Dell Inspiron)',
  },
  {id: 'i-10', tag: 'ECM-TG-9W1KS8', item: 'Router & Set-Top Box', minter: 'Faith Chebet', riderKg: 1.25, hubKg: 1.25, status: 'matched'},
  {
    id: 'i-11',
    tag: 'ECM-TG-3C5HN6',
    item: 'Sony Amplifier (Old)',
    minter: 'Kibet Ruto',
    riderKg: 5.20,
    hubKg: 0,
    status: 'missing',
    flagDetail: 'Not in rider bag at bay intake',
  },
  {id: 'i-12', tag: 'ECM-TG-2L9RV7', item: 'Hisense 32" TV', minter: 'Mutua Musyoka', riderKg: 6.40, hubKg: null, status: 'pending'},
  {id: 'i-13', tag: 'ECM-TG-4P6TY2', item: 'HP DeskJet Printer', minter: 'Mwangi Njoroge', riderKg: 4.50, hubKg: null, status: 'pending'},
  {id: 'i-14', tag: 'ECM-TG-4D7MR9', item: 'Anker Power Bank 20k', minter: 'Wanjiru Kamau', riderKg: 0.42, hubKg: null, status: 'pending'},
];

const TRIP_1204_META: Record<
  string,
  {
    category: ItemCategory;
    minterPhone: string;
    doorstepQuoteKes: number;
    bookedAt: string;
    doorstepWeighedAt: string;
    bookingConditionNote: string;
    gradingStatus: 'awaiting' | 'graded';
    finalCondition: string;
    destination: GradeDestination;
    dataWiped: boolean;
    wipedBy: string;
    wipedAt: string;
    binLocation: string;
    gradedBy: string | null;
    gradedAt: string | null;
    outboundBatchId: string | null;
  }
> = {
  'i-1': {
    category: 'phone',
    minterPhone: '+254 712 ••• 678',
    doorstepQuoteKes: 4200,
    bookedAt: '09 Dec · 16:40 EAT',
    doorstepWeighedAt: '10 Dec · 09:15 EAT',
    bookingConditionNote: 'Powers on, minor scratches on back cover',
    gradingStatus: 'awaiting',
    finalCondition: 'Grade B · Powers on, minor wear / scratches',
    destination: 'Refurbish',
    dataWiped: false,
    wipedBy: '',
    wipedAt: '',
    binLocation: 'BIN-REF-A1',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  'i-2': {
    category: 'laptop',
    minterPhone: '+254 720 ••• 314',
    doorstepQuoteKes: 11800,
    bookedAt: '09 Dec · 18:10 EAT',
    doorstepWeighedAt: '10 Dec · 09:42 EAT',
    bookingConditionNote: 'Powers on cleanly, battery holds ~2 hrs',
    gradingStatus: 'awaiting',
    finalCondition: 'Grade C · Powers on, weak battery / fault',
    destination: 'Refurbish',
    dataWiped: false,
    wipedBy: '',
    wipedAt: '',
    binLocation: 'BIN-REF-A2',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  'i-3': {
    category: 'phone',
    minterPhone: '+254 720 ••• 314',
    doorstepQuoteKes: 1200,
    bookedAt: '09 Dec · 18:14 EAT',
    doorstepWeighedAt: '10 Dec · 09:44 EAT',
    bookingConditionNote: 'Cracked screen, still charges',
    gradingStatus: 'awaiting',
    finalCondition: "Doesn't power on · Intact housing",
    destination: 'Parts',
    dataWiped: false,
    wipedBy: '',
    wipedAt: '',
    binLocation: 'BIN-PTS-B1',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  'i-4': {
    category: 'appliance',
    minterPhone: '+254 733 ••• 902',
    doorstepQuoteKes: 850,
    bookedAt: '09 Dec · 14:22 EAT',
    doorstepWeighedAt: '10 Dec · 10:08 EAT',
    bookingConditionNote: 'Microwave heating element faulty',
    gradingStatus: 'awaiting',
    finalCondition: 'Non-working · Scrap & metal recovery',
    destination: 'Recycle',
    dataWiped: true,
    wipedBy: 'Not applicable',
    wipedAt: '—',
    binLocation: 'BIN-REC-C2',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  'i-5': {
    category: 'laptop',
    minterPhone: '+254 724 ••• 119',
    doorstepQuoteKes: 9500,
    bookedAt: '09 Dec · 19:02 EAT',
    doorstepWeighedAt: '10 Dec · 10:25 EAT',
    bookingConditionNote: 'Good display & keyboard, charger included',
    gradingStatus: 'graded',
    finalCondition: 'Grade A · Powers on, clean screen & body',
    destination: 'Refurbish',
    dataWiped: true,
    wipedBy: 'Achieng Omondi',
    wipedAt: '10 Dec 2026 · 12:40 EAT',
    binLocation: 'BIN-REF-A1',
    gradedBy: 'Achieng Omondi',
    gradedAt: '10 Dec · 12:42 EAT',
    outboundBatchId: null,
  },
  'i-6': {
    category: 'phone',
    minterPhone: '+254 711 ••• 845',
    doorstepQuoteKes: 12500,
    bookedAt: '09 Dec · 15:50 EAT',
    doorstepWeighedAt: '10 Dec · 10:40 EAT',
    bookingConditionNote: 'FaceID works, 84% battery health',
    gradingStatus: 'graded',
    finalCondition: 'Grade A · Powers on, clean screen & body',
    destination: 'Refurbish',
    dataWiped: true,
    wipedBy: 'Achieng Omondi',
    wipedAt: '10 Dec 2026 · 12:48 EAT',
    binLocation: 'BIN-REF-A1',
    gradedBy: 'Achieng Omondi',
    gradedAt: '10 Dec · 12:50 EAT',
    outboundBatchId: null,
  },
  'i-7': {
    category: 'appliance',
    minterPhone: '+254 712 ••• 678',
    doorstepQuoteKes: 380,
    bookedAt: '09 Dec · 16:45 EAT',
    doorstepWeighedAt: '10 Dec · 09:18 EAT',
    bookingConditionNote: 'Blender motor burnt + kettle lid broken',
    gradingStatus: 'graded',
    finalCondition: 'Non-working · Scrap & metal recovery',
    destination: 'Recycle',
    dataWiped: true,
    wipedBy: 'Not applicable',
    wipedAt: '—',
    binLocation: 'BIN-REC-C1',
    gradedBy: 'Achieng Omondi',
    gradedAt: '10 Dec · 12:55 EAT',
    outboundBatchId: null,
  },
  'i-8': {
    category: 'bulk',
    minterPhone: '+254 712 ••• 678',
    doorstepQuoteKes: 120,
    bookedAt: '09 Dec · 16:48 EAT',
    doorstepWeighedAt: '10 Dec · 09:20 EAT',
    bookingConditionNote: 'Mixed USB cables, laptop bricks, adapters',
    gradingStatus: 'graded',
    finalCondition: 'Non-working · Scrap & metal recovery',
    destination: 'Recycle',
    dataWiped: true,
    wipedBy: 'Not applicable',
    wipedAt: '—',
    binLocation: 'BIN-REC-C1',
    gradedBy: 'Achieng Omondi',
    gradedAt: '10 Dec · 12:58 EAT',
    outboundBatchId: null,
  },
  'i-9': {
    category: 'laptop',
    minterPhone: '+254 726 ••• 407',
    doorstepQuoteKes: 8200,
    bookedAt: '09 Dec · 17:30 EAT',
    doorstepWeighedAt: '10 Dec · 11:05 EAT',
    bookingConditionNote: 'Booked as Dell Inspiron, handed over ThinkPad T480',
    gradingStatus: 'awaiting',
    finalCondition: 'Grade B · Powers on, minor wear / scratches',
    destination: 'Refurbish',
    dataWiped: false,
    wipedBy: '',
    wipedAt: '',
    binLocation: 'BIN-REF-A2',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  'i-10': {
    category: 'appliance',
    minterPhone: '+254 718 ••• 552',
    doorstepQuoteKes: 240,
    bookedAt: '09 Dec · 20:05 EAT',
    doorstepWeighedAt: '10 Dec · 11:18 EAT',
    bookingConditionNote: 'Old Safaricom router & decoder',
    gradingStatus: 'awaiting',
    finalCondition: 'Non-working · Scrap & metal recovery',
    destination: 'Parts',
    dataWiped: true,
    wipedBy: 'Not applicable',
    wipedAt: '—',
    binLocation: 'BIN-PTS-B2',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  'i-11': {
    category: 'appliance',
    minterPhone: '+254 729 ••• 633',
    doorstepQuoteKes: 650,
    bookedAt: '09 Dec · 13:15 EAT',
    doorstepWeighedAt: '10 Dec · 11:30 EAT',
    bookingConditionNote: 'Heavy stereo amplifier, no power light',
    gradingStatus: 'awaiting',
    finalCondition: 'Non-working · Scrap & metal recovery',
    destination: 'Recycle',
    dataWiped: true,
    wipedBy: 'Not applicable',
    wipedAt: '—',
    binLocation: 'BIN-REC-C2',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  'i-12': {
    category: 'appliance',
    minterPhone: '+254 724 ••• 119',
    doorstepQuoteKes: 1900,
    bookedAt: '09 Dec · 19:05 EAT',
    doorstepWeighedAt: '10 Dec · 10:28 EAT',
    bookingConditionNote: 'No remote, display backlight dim',
    gradingStatus: 'awaiting',
    finalCondition: 'Cracked screen / Damaged chassis',
    destination: 'Parts',
    dataWiped: true,
    wipedBy: 'Not applicable',
    wipedAt: '—',
    binLocation: 'BIN-PTS-B1',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  'i-13': {
    category: 'appliance',
    minterPhone: '+254 733 ••• 902',
    doorstepQuoteKes: 450,
    bookedAt: '09 Dec · 14:25 EAT',
    doorstepWeighedAt: '10 Dec · 10:12 EAT',
    bookingConditionNote: 'Paper jam error, cartridges missing',
    gradingStatus: 'awaiting',
    finalCondition: 'Non-working · Scrap & metal recovery',
    destination: 'Parts',
    dataWiped: true,
    wipedBy: 'Not applicable',
    wipedAt: '—',
    binLocation: 'BIN-PTS-B2',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  'i-14': {
    category: 'appliance',
    minterPhone: '+254 712 ••• 678',
    doorstepQuoteKes: 350,
    bookedAt: '09 Dec · 16:50 EAT',
    doorstepWeighedAt: '10 Dec · 09:22 EAT',
    bookingConditionNote: 'USB-C port loose',
    gradingStatus: 'awaiting',
    finalCondition: 'Non-working · Scrap & metal recovery',
    destination: 'Recycle',
    dataWiped: true,
    wipedBy: 'Not applicable',
    wipedAt: '—',
    binLocation: 'BIN-REC-C2',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
};

const INITIAL_PRIOR_HUB_INVENTORY: HubInventoryRecord[] = [
  {
    id: 'h-1',
    tag: 'ECM-TG-6X4LP1',
    item: 'WD Elements 2TB External Drive',
    category: 'drive',
    minter: 'Njeri Mwangi',
    minterPhone: '+254 722 ••• 481',
    zone: 'Westlands',
    tripId: 'TRIP-1203',
    riderName: 'Grace Wanjiku',
    riderKg: 0.24,
    hubKg: 0.24,
    intakeStatus: 'matched',
    doorstepQuoteKes: 1600,
    bookedAt: '09 Dec · 11:40 EAT',
    doorstepWeighedAt: '10 Dec · 09:30 EAT',
    hubReceivedAt: '10 Dec · 11:20 EAT',
    bookingConditionNote: 'USB 3.0 drive, clicks slightly on spin-up',
    gradingStatus: 'awaiting',
    finalCondition: 'Grade C · Powers on, weak battery / fault',
    destination: 'Parts',
    requiresDataWipe: true,
    dataWiped: false,
    wipedBy: '',
    wipedAt: '',
    binLocation: 'BIN-PTS-B1',
    gradedBy: null,
    gradedAt: null,
    outboundBatchId: null,
  },
  {
    id: 'h-2',
    tag: 'ECM-TG-1M9KT3',
    item: 'Nokia G21 Smartphone',
    category: 'phone',
    minter: 'Samuel Kimani',
    minterPhone: '+254 715 ••• 219',
    zone: 'Westlands',
    tripId: 'TRIP-1203',
    riderName: 'Grace Wanjiku',
    riderKg: 0.19,
    hubKg: 0.19,
    intakeStatus: 'matched',
    doorstepQuoteKes: 2800,
    bookedAt: '09 Dec · 12:10 EAT',
    doorstepWeighedAt: '10 Dec · 09:50 EAT',
    hubReceivedAt: '10 Dec · 11:22 EAT',
    bookingConditionNote: 'Powers on, screen intact',
    gradingStatus: 'graded',
    finalCondition: 'Grade B · Powers on, minor wear / scratches',
    destination: 'Refurbish',
    requiresDataWipe: true,
    dataWiped: true,
    wipedBy: 'Achieng Omondi',
    wipedAt: '10 Dec 2026 · 11:50 EAT',
    binLocation: 'BIN-REF-A1',
    gradedBy: 'Achieng Omondi',
    gradedAt: '10 Dec · 11:52 EAT',
    outboundBatchId: 'OUT-REF-04',
  },
  {
    id: 'h-3',
    tag: 'ECM-TG-7P3VR5',
    item: 'MacBook Air 2019 (13")',
    category: 'laptop',
    minter: 'Amina Mohamed',
    minterPhone: '+254 710 ••• 994',
    zone: 'Kasarani',
    tripId: 'TRIP-1202',
    riderName: 'Brian Kipchoge',
    riderKg: 1.25,
    hubKg: 1.25,
    intakeStatus: 'matched',
    doorstepQuoteKes: 21500,
    bookedAt: '09 Dec · 08:30 EAT',
    doorstepWeighedAt: '10 Dec · 08:45 EAT',
    hubReceivedAt: '10 Dec · 09:45 EAT',
    bookingConditionNote: 'Clean aluminum chassis, battery service warning',
    gradingStatus: 'graded',
    finalCondition: 'Grade B · Powers on, minor wear / scratches',
    destination: 'Refurbish',
    requiresDataWipe: true,
    dataWiped: true,
    wipedBy: 'Achieng Omondi',
    wipedAt: '10 Dec 2026 · 10:15 EAT',
    binLocation: 'BIN-REF-A1',
    gradedBy: 'Achieng Omondi',
    gradedAt: '10 Dec · 10:18 EAT',
    outboundBatchId: 'OUT-REF-04',
  },
  {
    id: 'h-4',
    tag: 'ECM-TG-5V2JD8',
    item: 'Copper Harness & Bulk Adapters',
    category: 'bulk',
    minter: 'David Kariuki',
    minterPhone: '+254 721 ••• 730',
    zone: 'Kasarani',
    tripId: 'TRIP-1202',
    riderName: 'Brian Kipchoge',
    riderKg: 14.8,
    hubKg: 14.8,
    intakeStatus: 'matched',
    doorstepQuoteKes: 740,
    bookedAt: '09 Dec · 09:10 EAT',
    doorstepWeighedAt: '10 Dec · 09:05 EAT',
    hubReceivedAt: '10 Dec · 09:48 EAT',
    bookingConditionNote: '14.8 kg sorted cables & power supplies',
    gradingStatus: 'graded',
    finalCondition: 'Non-working · Scrap & metal recovery',
    destination: 'Recycle',
    requiresDataWipe: false,
    dataWiped: true,
    wipedBy: 'Not applicable',
    wipedAt: '—',
    binLocation: 'BIN-REC-C2',
    gradedBy: 'Achieng Omondi',
    gradedAt: '10 Dec · 10:25 EAT',
    outboundBatchId: 'OUT-REC-09',
  },
];

const INITIAL_OUTBOUND_BATCHES_DATA: OutboundBatchRecord[] = [
  {
    id: 'OUT-REF-04',
    title: 'Refurbish Lot → Kijani Refurbish Lab Ltd',
    destinationType: 'Refurbish',
    receivingParty: 'Kijani Refurbish Lab Ltd',
    receivingAddress: 'Enterprise Rd, Industrial Area, Nairobi',
    vehiclePlate: 'KDM 482Q · Closed Box Van',
    sealNumber: 'SEAL-RKA-881',
    itemIds: ['h-2', 'h-3'],
    totalKg: 1.44,
    status: 'Ready',
    createdAt: '10 Dec 2026 · 11:55 EAT',
    dispatchedAt: null,
  },
  {
    id: 'OUT-REC-09',
    title: 'Recycle Crate → WEEE Centre Kenya',
    destinationType: 'Recycle',
    receivingParty: 'WEEE Centre Kenya (NEMA #0412)',
    receivingAddress: 'Utawala Recycling Park, Nairobi',
    vehiclePlate: 'KDK 910M · Flatbed Cage',
    sealNumber: 'SEAL-RKA-872',
    itemIds: ['h-4'],
    totalKg: 14.8,
    status: 'Dispatched',
    createdAt: '10 Dec 2026 · 10:30 EAT',
    dispatchedAt: '10 Dec 2026 · 11:05 EAT',
  },
];

const TOLERANCE_PCT = 5;

function calcDiffPct(riderKg: number, hubKg: number | null): number | null {
  if (hubKg === null || riderKg <= 0) return null;
  return ((hubKg - riderKg) / riderKg) * 100;
}

function playDeskBeep(soundEnabled: boolean, kind: 'match' | 'flag' | 'error') {
  if (!soundEnabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext})
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'match') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.16);
    } else if (kind === 'flag') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.setValueAtTime(410, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.22);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.26);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.26);
    }
  } catch {
    // Ignore browser autoplay restrictions before first gesture
  }
}

function DeskScaleIllustration({
  isMatched,
}: {
  isMatched: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 56"
      className="w-28 h-14 shrink-0"
      aria-hidden="true"
    >
      {/* Bench Scale Base */}
      <rect x="10" y="38" width="60" height="10" rx="4" fill="#0C291E" />
      <rect x="16" y="32" width="48" height="6" rx="2" fill="#2EE59D" />
      {/* Box on Scale */}
      <rect x="24" y="14" width="32" height="18" rx="3" fill="#FAF8F2" stroke="#0C291E" strokeWidth="2" />
      <line x1="30" y1="21" x2="50" y2="21" stroke="#0D7A52" strokeWidth="2" strokeLinecap="round" />
      <line x1="30" y1="26" x2="44" y2="26" stroke="#8C5200" strokeWidth="1.5" strokeLinecap="round" />
      {/* Barcode Tag & Beam */}
      <rect x="78" y="10" width="32" height="22" rx="4" fill={isMatched ? '#EAF9F1' : '#FFF5DF'} stroke={isMatched ? '#0D7A52' : '#8C5200'} strokeWidth="1.5" />
      <rect x="83" y="15" width="2" height="12" fill="#0C291E" />
      <rect x="87" y="15" width="4" height="12" fill="#0C291E" />
      <rect x="93" y="15" width="2" height="12" fill="#0C291E" />
      <rect x="97" y="15" width="3" height="12" fill="#0C291E" />
      <rect x="102" y="15" width="2" height="12" fill="#0C291E" />
      <path d="M58 22 L76 21" stroke="#FF7A59" strokeWidth="2" strokeDasharray="3 2" />
    </svg>
  );
}

function GradingDonutChart() {
  const total = GRADING_MIX_SEGMENTS.reduce((s, seg) => s + seg.count, 0);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <div className="flex items-center gap-6">
      <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 116 116" className="w-32 h-32 -rotate-90" role="img" aria-label="Items awaiting grading breakdown">
          <circle
            cx="58"
            cy="58"
            r={radius}
            fill="none"
            stroke="#ECE8DD"
            strokeWidth="14"
          />
          {GRADING_MIX_SEGMENTS.map((seg) => {
            const pct = seg.count / total;
            const dashLength = pct * circumference;
            const dashOffset = -accumulated * circumference;
            accumulated += pct;
            return (
              <circle
                key={seg.label}
                cx="58"
                cy="58"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="14"
                strokeDasharray={`${Math.max(0, dashLength - 3)} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-2xl font-bold text-[#0C291E] tabular-nums leading-none">
            {total}
          </span>
          <span className="text-[11px] font-medium text-[#5A7569] mt-1">
            awaiting
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-3">
        {GRADING_MIX_SEGMENTS.map((seg) => (
          <div
            key={seg.label}
            className="flex items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-3 h-3 rounded-sm shrink-0"
                style={{backgroundColor: seg.color}}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-semibold text-[#0C291E] truncate">
                  {seg.label}
                </p>
                <p className="text-[11px] text-[#5A7569]">{seg.bin}</p>
              </div>
            </div>
            <span className="font-mono text-sm font-bold text-[#0C291E] tabular-nums shrink-0">
              {seg.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ScanFeedbackBanner {
  kind: 'match' | 'flag' | 'error';
  title: string;
  detail: string;
  timestamp: string;
}

export function HubWebConsole() {
  const [view, setView] = useState<HubDeskView>('dashboard');
  const [activeTripId, setActiveTripId] = useState<string>('TRIP-1204');
  const [trips, setTrips] = useState<IncomingTripRow[]>(INITIAL_INCOMING_TRIPS);
  const [receivedLoads, setReceivedLoads] = useState<ReceivedLoadSummary[]>(
    INITIAL_RECEIVED_LOADS
  );
  const [items, setItems] = useState<DeskExpectedItem[]>(INITIAL_TRIP_1204_ITEMS);
  const [trip1204Meta, setTrip1204Meta] = useState(TRIP_1204_META);
  const [priorInventory, setPriorInventory] = useState<HubInventoryRecord[]>(
    INITIAL_PRIOR_HUB_INVENTORY
  );
  const [outboundBatches, setOutboundBatches] = useState<OutboundBatchRecord[]>(
    INITIAL_OUTBOUND_BATCHES_DATA
  );
  const [lookupTargetTag, setLookupTargetTag] = useState<string>('ECM-TG-8H2KQ9');
  const [gradingTargetTag, setGradingTargetTag] = useState<string | undefined>(
    undefined
  );
  const [dayClosedAt, setDayClosedAt] = useState<string | null>(null);

  const [tableFilter, setTableFilter] = useState<
    'all' | 'pending' | 'matched' | 'flagged'
  >('all');
  const [hoveredHourIdx, setHoveredHourIdx] = useState<number>(2);

  // Desk USB Barcode Scanner & Scale Weight inputs
  const [scanInput, setScanInput] = useState('');
  const [weightInput, setWeightInput] = useState('9.80');
  const [lastScannedId, setLastScannedId] = useState<string>('i-4');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoFocusLock, setAutoFocusLock] = useState(true);
  const [scanPulse, setScanPulse] = useState<'none' | 'match' | 'flag' | 'error'>(
    'none'
  );
  const [feedback, setFeedback] = useState<ScanFeedbackBanner | null>({
    kind: 'flag',
    title: 'Weight outside tolerance · ECM-TG-5B8WL4',
    detail: 'Samsung Microwave: Rider 11.40 kg vs Hub 9.80 kg (-14.0%)',
    timestamp: 'Just now',
  });
  const [unknownTags, setUnknownTags] = useState<string[]>([]);

  // Complete check modal
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [checkNote, setCheckNote] = useState('');
  const [tripSubmittedBanner, setTripSubmittedBanner] = useState<string | null>(
    null
  );

  const scanInputRef = useRef<HTMLInputElement | null>(null);
  const weightInputRef = useRef<HTMLInputElement | null>(null);

  const allInventory: HubInventoryRecord[] = useMemo(() => {
    const trip1204Records: HubInventoryRecord[] = items.map((it) => {
      const m = trip1204Meta[it.id] ?? TRIP_1204_META['i-1'];
      const requiresWipe =
        m.category === 'phone' || m.category === 'laptop' || m.category === 'drive';
      return {
        id: it.id,
        tag: it.tag,
        item: it.item,
        category: m.category,
        minter: it.minter,
        minterPhone: m.minterPhone,
        zone: 'Ruaka',
        tripId: 'TRIP-1204',
        riderName: 'Kevin Otieno',
        riderKg: it.riderKg,
        hubKg: it.hubKg,
        intakeStatus: it.status,
        intakeFlagDetail: it.flagDetail,
        doorstepQuoteKes: m.doorstepQuoteKes,
        bookedAt: m.bookedAt,
        doorstepWeighedAt: m.doorstepWeighedAt,
        hubReceivedAt: it.status === 'pending' ? null : '10 Dec · 12:35 EAT',
        bookingConditionNote: m.bookingConditionNote,
        gradingStatus: m.gradingStatus,
        finalCondition: m.finalCondition,
        destination: m.destination,
        requiresDataWipe: requiresWipe,
        dataWiped: m.dataWiped,
        wipedBy: m.wipedBy,
        wipedAt: m.wipedAt,
        binLocation: m.binLocation,
        gradedBy: m.gradedBy,
        gradedAt: m.gradedAt,
        outboundBatchId: m.outboundBatchId,
      };
    });
    return [...trip1204Records, ...priorInventory];
  }, [items, trip1204Meta, priorInventory]);

  const awaitingGradingCount = useMemo(
    () =>
      allInventory.filter(
        (i) =>
          i.intakeStatus !== 'missing' &&
          i.intakeStatus !== 'pending' &&
          i.gradingStatus === 'awaiting'
      ).length,
    [allInventory]
  );

  const handleSaveItemGrade = (
    itemId: string,
    payload: {
      finalCondition: string;
      destination: GradeDestination;
      dataWiped: boolean;
      wipedBy: string;
      wipedAt: string;
      binLocation: string;
    }
  ) => {
    if (trip1204Meta[itemId]) {
      setTrip1204Meta((prev) => ({
        ...prev,
        [itemId]: {
          ...prev[itemId],
          gradingStatus: 'graded',
          finalCondition: payload.finalCondition,
          destination: payload.destination,
          dataWiped: payload.dataWiped,
          wipedBy: payload.wipedBy,
          wipedAt: payload.wipedAt,
          binLocation: payload.binLocation,
          gradedBy: 'Achieng Omondi',
          gradedAt: '10 Dec · Just now',
        },
      }));
    } else {
      setPriorInventory((prev) =>
        prev.map((it) =>
          it.id === itemId
            ? {
                ...it,
                gradingStatus: 'graded',
                finalCondition: payload.finalCondition,
                destination: payload.destination,
                dataWiped: payload.dataWiped,
                wipedBy: payload.wipedBy,
                wipedAt: payload.wipedAt,
                binLocation: payload.binLocation,
                gradedBy: 'Achieng Omondi',
                gradedAt: '10 Dec · Just now',
              }
            : it
        )
      );
    }
  };

  const handleCreateAndDispatchBatch = (
    newBatch: OutboundBatchRecord,
    _dispatchNow: boolean
  ) => {
    setOutboundBatches((prev) => [newBatch, ...prev]);
    const idSet = new Set(newBatch.itemIds);
    setTrip1204Meta((prev) => {
      const next = {...prev};
      Object.keys(next).forEach((k) => {
        if (idSet.has(k)) {
          next[k] = {...next[k], outboundBatchId: newBatch.id};
        }
      });
      return next;
    });
    setPriorInventory((prev) =>
      prev.map((it) =>
        idSet.has(it.id) ? {...it, outboundBatchId: newBatch.id} : it
      )
    );
  };

  const handleMarkBatchDispatched = (batchId: string) => {
    setOutboundBatches((prev) =>
      prev.map((b) =>
        b.id === batchId
          ? {
              ...b,
              status: 'Dispatched',
              dispatchedAt: '10 Dec 2026 · Just now',
            }
          : b
      )
    );
  };

  const focusScanner = useCallback(() => {
    window.requestAnimationFrame(() => {
      scanInputRef.current?.focus();
    });
  }, []);

  const triggerPulse = (kind: 'match' | 'flag' | 'error') => {
    setScanPulse(kind);
    window.setTimeout(() => setScanPulse('none'), 350);
  };

  useEffect(() => {
    if (view === 'receive-trip' && !completeModalOpen) {
      focusScanner();
    }
  }, [view, completeModalOpen, focusScanner]);

  const counts = useMemo(() => {
    const scanned = items.filter((i) => i.status !== 'pending').length;
    const matched = items.filter((i) => i.status === 'matched').length;
    const missing = items.filter((i) => i.status === 'missing').length;
    const flagged = items.filter(
      (i) => i.status === 'weight-flag' || i.status === 'mismatch'
    ).length;
    const pending = items.filter((i) => i.status === 'pending').length;
    const totalHubKg = items.reduce((s, i) => s + (i.hubKg ?? 0), 0);
    return {
      scanned,
      matched,
      missing,
      flagged,
      pending,
      totalHubKg,
      total: items.length,
    };
  }, [items]);

  const activeTrip = useMemo(
    () => trips.find((t) => t.id === activeTripId) ?? trips[0],
    [trips, activeTripId]
  );

  const lastScannedItem = useMemo(
    () => items.find((i) => i.id === lastScannedId) ?? items[0],
    [items, lastScannedId]
  );

  const filteredItems = useMemo(() => {
    if (tableFilter === 'pending') return items.filter((i) => i.status === 'pending');
    if (tableFilter === 'matched') return items.filter((i) => i.status === 'matched');
    if (tableFilter === 'flagged') {
      return items.filter(
        (i) =>
          i.status === 'weight-flag' ||
          i.status === 'mismatch' ||
          i.status === 'missing'
      );
    }
    return items;
  }, [items, tableFilter]);

  const setItemStatus = useCallback(
    (itemId: string, nextStatus: DeskItemStatus) => {
      const target = items.find((i) => i.id === itemId);
      if (!target) return;

      setItems((prev) =>
        prev.map((it) => {
          if (it.id !== itemId) return it;
          if (nextStatus === 'missing') {
            return {
              ...it,
              hubKg: 0,
              status: 'missing',
              flagDetail: 'Not in rider bag at hub intake',
            };
          }
          if (nextStatus === 'mismatch') {
            return {
              ...it,
              hubKg: it.hubKg ?? it.riderKg,
              status: 'mismatch',
              flagDetail: 'Physical item does not match booked model',
            };
          }
          if (nextStatus === 'matched') {
            return {
              ...it,
              hubKg: it.riderKg,
              status: 'matched',
              flagDetail: undefined,
            };
          }
          return it;
        })
      );
      setLastScannedId(itemId);
      const kind = nextStatus === 'matched' ? 'match' : 'flag';
      playDeskBeep(soundEnabled, kind);
      triggerPulse(kind);
      setFeedback({
        kind,
        title:
          nextStatus === 'missing'
            ? `Marked Missing · ${target.tag}`
            : nextStatus === 'mismatch'
              ? `Flagged Mismatch · ${target.tag}`
              : `Matched · ${target.tag}`,
        detail: `${target.item} (${target.minter})`,
        timestamp: new Date().toLocaleTimeString('en-KE', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      });
      focusScanner();
    },
    [items, soundEnabled, focusScanner]
  );

  // Keyboard-first shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (view !== 'receive-trip') return;

      if (e.key === 'Escape' && completeModalOpen) {
        e.preventDefault();
        setCompleteModalOpen(false);
        return;
      }
      if (completeModalOpen) return;

      if (e.key === 'F2') {
        e.preventDefault();
        focusScanner();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        setCompleteModalOpen(true);
        return;
      }

      const activeEl = document.activeElement;
      const inWeightInput = activeEl === weightInputRef.current;

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (inWeightInput) return;
        e.preventDefault();
        const currentList = filteredItems.length > 0 ? filteredItems : items;
        const currentIdx = currentList.findIndex((i) => i.id === lastScannedId);
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        const nextIdx =
          currentIdx === -1
            ? 0
            : (currentIdx + delta + currentList.length) % currentList.length;
        const nextItem = currentList[nextIdx];
        if (nextItem) {
          setLastScannedId(nextItem.id);
          setWeightInput((nextItem.hubKg ?? nextItem.riderKg).toFixed(2));
        }
        return;
      }

      if (!inWeightInput && scanInput.trim() === '' && lastScannedItem) {
        const lower = e.key.toLowerCase();
        if (lower === 'w') {
          e.preventDefault();
          weightInputRef.current?.focus();
          weightInputRef.current?.select();
        } else if (lower === 'm') {
          e.preventDefault();
          setItemStatus(lastScannedItem.id, 'missing');
        } else if (lower === 'x') {
          e.preventDefault();
          setItemStatus(lastScannedItem.id, 'mismatch');
        } else if (lower === 'g') {
          e.preventDefault();
          setItemStatus(lastScannedItem.id, 'matched');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    view,
    completeModalOpen,
    filteredItems,
    items,
    lastScannedId,
    scanInput,
    lastScannedItem,
    focusScanner,
    setItemStatus,
  ]);

  const processScanCode = (rawCode: string, explicitWeight?: number) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;

    const match = items.find((i) => i.tag.toUpperCase() === code);
    if (!match) {
      playDeskBeep(soundEnabled, 'error');
      triggerPulse('error');
      setUnknownTags((prev) => (prev.includes(code) ? prev : [code, ...prev]));
      setFeedback({
        kind: 'error',
        title: `Unknown tag · ${code}`,
        detail: `Tag ${code} is not on ${activeTripId} manifest. Hold item aside for Admin review.`,
        timestamp: new Date().toLocaleTimeString('en-KE', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      });
      setScanInput('');
      focusScanner();
      return;
    }

    const parsedWeight =
      explicitWeight !== undefined
        ? explicitWeight
        : Number.parseFloat(weightInput);
    const hubKg =
      Number.isFinite(parsedWeight) && parsedWeight > 0
        ? Number(parsedWeight.toFixed(2))
        : match.riderKg;

    const diffPct = calcDiffPct(match.riderKg, hubKg) ?? 0;
    const outsideTolerance = Math.abs(diffPct) > TOLERANCE_PCT;
    const nextStatus: DeskItemStatus = outsideTolerance
      ? 'weight-flag'
      : 'matched';

    setItems((prev) =>
      prev.map((it) =>
        it.id === match.id
          ? {
              ...it,
              hubKg,
              status: nextStatus,
              flagDetail: outsideTolerance
                ? `Weight outside tolerance (${diffPct > 0 ? '+' : ''}${diffPct.toFixed(1)}%)`
                : undefined,
            }
          : it
      )
    );
    setLastScannedId(match.id);
    setWeightInput(hubKg.toFixed(2));
    setScanInput('');

    if (outsideTolerance) {
      playDeskBeep(soundEnabled, 'flag');
      triggerPulse('flag');
      setFeedback({
        kind: 'flag',
        title: `Weight outside tolerance · ${match.tag}`,
        detail: `${match.item}: Rider ${match.riderKg.toFixed(2)} kg vs Hub ${hubKg.toFixed(2)} kg (${diffPct > 0 ? '+' : ''}${diffPct.toFixed(1)}%)`,
        timestamp: new Date().toLocaleTimeString('en-KE', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      });
    } else {
      playDeskBeep(soundEnabled, 'match');
      triggerPulse('match');
      setFeedback({
        kind: 'match',
        title: `Matched · ${match.tag}`,
        detail: `${match.item} (${match.minter}) · ${hubKg.toFixed(2)} kg verified`,
        timestamp: new Date().toLocaleTimeString('en-KE', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      });
    }
    focusScanner();
  };

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processScanCode(scanInput);
  };

  const handleUpdateWeightOnSelected = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lastScannedItem) return;
    const parsed = Number.parseFloat(weightInput);
    if (!Number.isFinite(parsed) || parsed <= 0) return;

    const hubKg = Number(parsed.toFixed(2));
    const diffPct = calcDiffPct(lastScannedItem.riderKg, hubKg) ?? 0;
    const outsideTolerance = Math.abs(diffPct) > TOLERANCE_PCT;
    const nextStatus: DeskItemStatus = outsideTolerance
      ? 'weight-flag'
      : 'matched';

    setItems((prev) =>
      prev.map((it) =>
        it.id === lastScannedItem.id
          ? {
              ...it,
              hubKg,
              status: nextStatus,
              flagDetail: outsideTolerance
                ? `Weight outside tolerance (${diffPct > 0 ? '+' : ''}${diffPct.toFixed(1)}%)`
                : undefined,
            }
          : it
      )
    );
    const kind = outsideTolerance ? 'flag' : 'match';
    playDeskBeep(soundEnabled, kind);
    triggerPulse(kind);
    setFeedback({
      kind,
      title: outsideTolerance
        ? `Weight outside tolerance · ${lastScannedItem.tag}`
        : `Weight matched · ${lastScannedItem.tag}`,
      detail: `${lastScannedItem.item}: Rider ${lastScannedItem.riderKg.toFixed(2)} kg vs Hub ${hubKg.toFixed(2)} kg (${diffPct > 0 ? '+' : ''}${diffPct.toFixed(1)}%)`,
      timestamp: new Date().toLocaleTimeString('en-KE', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    });
    focusScanner();
  };

  const handleConfirmCompleteCheck = () => {
    const resolvedItems = items.map((it) =>
      it.status === 'pending'
        ? {
            ...it,
            hubKg: 0,
            status: 'missing' as const,
            flagDetail: 'Not scanned at trip check completion',
          }
        : it
    );
    const finalMatched = resolvedItems.filter((i) => i.status === 'matched').length;
    const finalMissing = resolvedItems.filter((i) => i.status === 'missing').length;
    const finalFlagged =
      resolvedItems.filter(
        (i) => i.status === 'weight-flag' || i.status === 'mismatch'
      ).length + unknownTags.length;
    const finalKg = resolvedItems.reduce((s, i) => s + (i.hubKg ?? 0), 0);

    setItems(resolvedItems);
    setTrips((prev) =>
      prev.map((t) =>
        t.id === activeTripId ? {...t, status: 'Checked'} : t
      )
    );
    setReceivedLoads((prev) => [
      {
        tripId: activeTripId,
        rider: activeTrip.rider,
        region: activeTrip.region,
        receivedAt: 'Just now',
        matched: finalMatched,
        missing: finalMissing,
        flagged: finalFlagged,
        hubKg: Number(finalKg.toFixed(2)),
        adminStatus: 'Sent to Admin',
      },
      ...prev.filter((r) => r.tripId !== activeTripId),
    ]);
    setCompleteModalOpen(false);
    setTripSubmittedBanner(
      `${activeTripId} check completed (${finalMatched} received, ${finalMissing} missing, ${finalFlagged} flagged) — sent to Admin approval.`
    );
    setView('dashboard');
  };

  const resetDemoTrip = () => {
    setItems(INITIAL_TRIP_1204_ITEMS);
    setTrip1204Meta(TRIP_1204_META);
    setPriorInventory(INITIAL_PRIOR_HUB_INVENTORY);
    setOutboundBatches(INITIAL_OUTBOUND_BATCHES_DATA);
    setDayClosedAt(null);
    setTrips(INITIAL_INCOMING_TRIPS);
    setReceivedLoads(INITIAL_RECEIVED_LOADS);
    setLastScannedId('i-4');
    setWeightInput('9.80');
    setUnknownTags([]);
    setTripSubmittedBanner(null);
    setFeedback({
      kind: 'flag',
      title: 'Weight outside tolerance · ECM-TG-5B8WL4',
      detail: 'Samsung Microwave: Rider 11.40 kg vs Hub 9.80 kg (-14.0%)',
      timestamp: 'Reset',
    });
    focusScanner();
  };

  // Live preview of weight input vs selected item for tolerance gauge
  const liveWeightNumber = Number.parseFloat(weightInput);
  const previewDiffPct =
    lastScannedItem && Number.isFinite(liveWeightNumber) && liveWeightNumber > 0
      ? calcDiffPct(lastScannedItem.riderKg, liveWeightNumber)
      : null;

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-6">
      <div className="rounded-2xl border border-[#E2DDD0] bg-[#FAF8F2] overflow-hidden shadow-[0_12px_36px_-16px_rgba(12,41,30,0.12)] min-h-[780px] flex flex-col lg:flex-row">
        {/* LEFT SIDEBAR: EcoMint Hub, Ruaka Desk Navigation */}
        <aside className="lg:w-[244px] bg-[#0C291E] text-white p-6 flex flex-col justify-between gap-8 shrink-0">
          <div className="space-y-7">
            <div className="flex items-center gap-3">
              <EcoMintLogoMark className="w-9 h-9 shrink-0" />
              <div>
                <p className="font-display text-lg font-bold leading-none">
                  EcoMint Hub
                </p>
                <p className="text-xs text-[#A7EBC8] mt-1">
                  Ruaka · Desk Station 02
                </p>
              </div>
            </div>

            <nav aria-label="Hub console navigation" className="space-y-1.5">
              <button
                type="button"
                onClick={() => setView('dashboard')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                  view === 'dashboard'
                    ? 'bg-[#2EE59D] text-[#0C291E]'
                    : 'text-[#D5F9EA] hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Hub dashboard</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setView('receive-trip')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                  view === 'receive-trip'
                    ? 'bg-[#2EE59D] text-[#0C291E]'
                    : 'text-[#D5F9EA] hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Barcode className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Receive trip</span>
                </span>
                <span
                  className={`font-mono text-xs font-bold tabular-nums px-2 py-0.5 rounded ${
                    view === 'receive-trip'
                      ? 'bg-[#0C291E] text-[#2EE59D]'
                      : 'bg-white/10 text-[#2EE59D]'
                  }`}
                >
                  {counts.scanned}/{counts.total}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setView('grading-queue')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                  view === 'grading-queue'
                    ? 'bg-[#2EE59D] text-[#0C291E]'
                    : 'text-[#D5F9EA] hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Grading queue</span>
                </span>
                <span
                  className={`font-mono text-xs font-bold tabular-nums px-2 py-0.5 rounded ${
                    view === 'grading-queue'
                      ? 'bg-[#0C291E] text-[#2EE59D]'
                      : 'bg-white/10 text-[#F5B700]'
                  }`}
                >
                  {awaitingGradingCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setView('item-lookup')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                  view === 'item-lookup'
                    ? 'bg-[#2EE59D] text-[#0C291E]'
                    : 'text-[#D5F9EA] hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Item lookup</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setView('outbound-batch')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                  view === 'outbound-batch'
                    ? 'bg-[#2EE59D] text-[#0C291E]'
                    : 'text-[#D5F9EA] hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Outbound batch</span>
                </span>
                <span
                  className={`font-mono text-xs font-bold tabular-nums px-2 py-0.5 rounded ${
                    view === 'outbound-batch'
                      ? 'bg-[#0C291E] text-[#2EE59D]'
                      : 'bg-white/10 text-[#A7EBC8]'
                  }`}
                >
                  {outboundBatches.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setView('end-of-day')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                  view === 'end-of-day'
                    ? 'bg-[#2EE59D] text-[#0C291E]'
                    : 'text-[#D5F9EA] hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>End of day</span>
                </span>
                {dayClosedAt && (
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0C291E] text-[#2EE59D]">
                    Closed
                  </span>
                )}
              </button>
            </nav>

            <div className="border-t border-white/15 pt-5 space-y-3 text-xs">
              <div className="flex items-center justify-between text-[#D5F9EA]">
                <span>USB barcode scanner</span>
                <span className="font-mono text-xs font-bold text-[#2EE59D]">
                  Ready
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAutoFocusLock((v) => !v)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-between text-xs font-semibold text-white transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-[#2EE59D]" />
                  <span>Auto-focus lock</span>
                </span>
                <span className="font-mono text-xs">
                  {autoFocusLock ? 'ON' : 'OFF'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-between text-xs font-semibold text-white transition-colors"
              >
                <span className="flex items-center gap-2">
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#2EE59D]" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-[#A7EBC8]" />
                  )}
                  <span>Scan audio</span>
                </span>
                <span className="font-mono text-xs">
                  {soundEnabled ? 'ON' : 'MUTED'}
                </span>
              </button>
            </div>
          </div>

          <div className="border-t border-white/15 pt-5 space-y-2.5 text-xs">
            <p className="font-semibold text-white text-sm">Achieng Omondi</p>
            <p className="text-[#A7EBC8]">Hub Lead · EcoMint Hub, Ruaka</p>
            <button
              type="button"
              onClick={resetDemoTrip}
              className="mt-2 w-full min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#D5F9EA] flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset hub demo</span>
            </button>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Console Bar */}
          <header className="bg-white border-b border-[#E2DDD0] px-6 lg:px-8 min-h-[76px] py-3 flex flex-wrap items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3.5 min-w-0">
              {view !== 'dashboard' && (
                <button
                  type="button"
                  onClick={() => setView('dashboard')}
                  className="min-h-[42px] px-3.5 rounded-xl border border-[#E2DDD0] bg-[#FAF8F2] text-xs font-bold text-[#0C291E] flex items-center gap-1.5 hover:bg-[#F2EFE6] shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Dashboard</span>
                </button>
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#5A7569] truncate">
                  EcoMint Hub, Ruaka /{' '}
                  {view === 'dashboard'
                    ? 'Operations dashboard'
                    : view === 'receive-trip'
                      ? `Receive ${activeTripId} · ${activeTrip.rider}`
                      : view === 'grading-queue'
                        ? 'Grading bench & data wipe'
                        : view === 'item-lookup'
                          ? 'Item custody lookup'
                          : view === 'outbound-batch'
                            ? 'Outbound manifest & dispatch'
                            : 'Hub Lead end-of-day reconciliation'}
                </p>
                <h1 className="font-display text-xl lg:text-2xl font-bold text-[#0C291E] truncate">
                  {view === 'dashboard'
                    ? 'EcoMint Hub, Ruaka — Desk Overview'
                    : view === 'receive-trip'
                      ? `Receive ${activeTripId} · ${counts.scanned} of ${counts.total} scanned`
                      : view === 'grading-queue'
                        ? `Grading Queue · ${awaitingGradingCount} awaiting inspection`
                        : view === 'item-lookup'
                          ? 'Item Lookup · Full History Timeline'
                          : view === 'outbound-batch'
                            ? `Outbound Batch · ${outboundBatches.length} loads`
                            : 'End of Day · Hub Lead Sign-Off'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {view === 'receive-trip' ? (
                <button
                  type="button"
                  onClick={() => setCompleteModalOpen(true)}
                  className="min-h-[48px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold flex items-center gap-2 hover:brightness-95 transition-all whitespace-nowrap"
                >
                  <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Complete check</span>
                </button>
              ) : view === 'dashboard' ? (
                <button
                  type="button"
                  onClick={() => setView('receive-trip')}
                  className="min-h-[46px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold flex items-center gap-2 hover:brightness-95 whitespace-nowrap"
                >
                  <Barcode className="w-4 h-4" aria-hidden="true" />
                  <span>Open desk scan ({counts.scanned}/{counts.total})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setView('end-of-day')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#163D2E] whitespace-nowrap"
                >
                  <Lock className="w-3.5 h-3.5 text-[#2EE59D]" aria-hidden="true" />
                  <span>{dayClosedAt ? 'Day closed' : 'End of day'}</span>
                </button>
              )}
            </div>
          </header>

          {/* Submitted Success Toast Banner on Dashboard */}
          {tripSubmittedBanner && (
            <div className="mx-6 lg:mx-8 mt-6 rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-4 flex items-center justify-between gap-3 text-sm text-[#0D6E48]">
              <div className="flex items-center gap-2.5 font-semibold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{tripSubmittedBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setTripSubmittedBanner(null)}
                aria-label="Dismiss notification"
                className="text-[#0D6E48] hover:opacity-75"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ================================================================
              SCREEN 1: HUB DASHBOARD (BREATHABLE + CHARTS + CLEAR HIERARCHY)
             ================================================================ */}
          {view === 'dashboard' && (
            <div className="p-6 lg:p-8 space-y-8">
              {/* 4 Spacious KPI Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-1.5">
                  <p className="text-xs font-semibold text-[#446155]">
                    Trips heading in today
                  </p>
                  <p className="font-display text-3xl font-bold text-[#0C291E] tabular-nums">
                    {trips.length} trips
                  </p>
                  <p className="text-xs text-[#5A7569] tabular-nums">
                    34 expected items · 109.6 kg
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-1.5">
                  <p className="text-xs font-semibold text-[#446155]">
                    Loads received today
                  </p>
                  <p className="font-display text-3xl font-bold text-[#0C291E] tabular-nums">
                    {receivedLoads.length} loads
                  </p>
                  <p className="text-xs text-[#0D7A52] font-semibold tabular-nums">
                    {receivedLoads
                      .reduce((s, r) => s + r.hubKg, 0)
                      .toFixed(1)}{' '}
                    kg checked in
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setView('grading-queue')}
                  className="rounded-2xl bg-white border border-[#E2DDD0] hover:border-[#0C291E] p-6 space-y-1.5 text-left transition-colors"
                >
                  <p className="text-xs font-semibold text-[#446155]">
                    Items awaiting grading
                  </p>
                  <p className="font-display text-3xl font-bold text-[#0C291E] tabular-nums">
                    {awaitingGradingCount} items
                  </p>
                  <p className="text-xs text-[#0D7A52] font-semibold">
                    Open grading &amp; wipe queue →
                  </p>
                </button>

                <div className="rounded-2xl bg-[#FFF5DF] border border-[#F3D89A] p-6 space-y-1.5">
                  <p className="text-xs font-semibold text-[#8C5200]">
                    Flags needing attention
                  </p>
                  <p className="font-display text-3xl font-bold text-[#8C5200] tabular-nums">
                    {counts.flagged + counts.missing + unknownTags.length} flags
                  </p>
                  <p className="text-xs text-[#8C5200]">
                    Variance, mismatch &amp; missing
                  </p>
                </div>
              </div>

              {/* Charts & Visual Analytics Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Chart 1: Hourly Hub Intake Volume */}
                <section className="lg:col-span-7 rounded-2xl bg-white border border-[#E2DDD0] p-6 flex flex-col justify-between gap-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#0C291E]">
                        Today&apos;s hub intake pace (kg by hour)
                      </h2>
                      <p className="text-xs text-[#5A7569] mt-0.5">
                        Hover or tap a bar to inspect bay arrivals across Kasarani, Westlands, and Ruaka
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-bold text-[#0D7A52] tabular-nums">
                        {HOURLY_INTAKE_DATA[hoveredHourIdx]?.hour} ·{' '}
                        {HOURLY_INTAKE_DATA[hoveredHourIdx]?.kg.toFixed(1)} kg
                      </p>
                      <p className="text-xs text-[#5A7569] tabular-nums">
                        {HOURLY_INTAKE_DATA[hoveredHourIdx]?.region} ·{' '}
                        {HOURLY_INTAKE_DATA[hoveredHourIdx]?.items} items
                      </p>
                    </div>
                  </div>

                  {/* Clean SVG Bar Chart */}
                  <div className="pt-2">
                    <div className="grid grid-cols-6 gap-4 items-end h-44 border-b border-[#E2DDD0] pb-3 px-2">
                      {HOURLY_INTAKE_DATA.map((bar, idx) => {
                        const maxKg = 32;
                        const heightPct =
                          bar.kg > 0 ? Math.max(16, (bar.kg / maxKg) * 100) : 8;
                        const isActive = idx === hoveredHourIdx;
                        const isLive = bar.hour === '13:00';
                        return (
                          <button
                            key={bar.hour}
                            type="button"
                            onMouseEnter={() => setHoveredHourIdx(idx)}
                            onFocus={() => setHoveredHourIdx(idx)}
                            onClick={() => setHoveredHourIdx(idx)}
                            className="h-full flex flex-col items-center justify-end gap-2 group focus:outline-none"
                          >
                            <span
                              className={`font-mono text-xs font-bold tabular-nums transition-colors ${
                                isActive ? 'text-[#0C291E]' : 'text-[#5A7569]'
                              }`}
                            >
                              {bar.kg > 0 ? `${bar.kg.toFixed(1)}` : 'Next'}
                            </span>
                            <div className="w-full max-w-[44px] h-28 flex items-end justify-center">
                              <div
                                className={`w-full rounded-t-xl transition-all duration-150 ${
                                  bar.kg === 0
                                    ? 'bg-[#ECE8DD] border border-dashed border-[#C4BEB0]'
                                    : isLive
                                      ? 'bg-[#F5B700]'
                                      : isActive
                                        ? 'bg-[#0C291E]'
                                        : 'bg-[#2EE59D] group-hover:bg-[#0D7A52]'
                                }`}
                                style={{height: `${heightPct}%`}}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-6 gap-4 pt-2 px-2 text-center">
                      {HOURLY_INTAKE_DATA.map((bar, idx) => (
                        <span
                          key={bar.hour}
                          className={`font-mono text-xs tabular-nums ${
                            idx === hoveredHourIdx
                              ? 'font-bold text-[#0C291E]'
                              : 'text-[#5A7569]'
                          }`}
                        >
                          {bar.hour}
                        </span>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Chart 2: Grading Queue Donut & Outbound Readiness */}
                <section className="lg:col-span-5 rounded-2xl bg-white border border-[#E2DDD0] p-6 flex flex-col justify-between gap-5">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0C291E]">
                      Items awaiting grading
                    </h2>
                    <p className="text-xs text-[#5A7569] mt-0.5">
                      Phones and laptops require verified data wipe before outbound binning
                    </p>
                  </div>

                  <GradingDonutChart />

                  <div className="border-t border-[#ECE8DD] pt-4 flex items-center justify-between text-xs text-[#446155]">
                    <span>Outbound readiness</span>
                    <button
                      type="button"
                      onClick={() => setView('outbound-batch')}
                      className="font-semibold text-[#0D7A52] hover:underline"
                    >
                      {outboundBatches.length} batches staged (
                      {outboundBatches
                        .reduce((s, b) => s + b.totalKg, 0)
                        .toFixed(1)}{' '}
                      kg) →
                    </button>
                  </div>
                </section>
              </div>

              {/* Trips Heading In Today (Full Width Table with Clear Progress Bars) */}
              <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#ECE8DD] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold text-[#0C291E]">
                      Trips heading in today
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-[#5A7569]">
                    Wed 4 Dec · EcoMint Hub, Ruaka
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F2EFE6] text-xs font-semibold text-[#446155] border-b border-[#E2DDD0]">
                        <th className="py-3 px-5">Trip</th>
                        <th className="py-3 px-5">Rider</th>
                        <th className="py-3 px-5">Region</th>
                        <th className="py-3 px-5 text-right">Expected items / weight</th>
                        <th className="py-3 px-5">ETA / Bay</th>
                        <th className="py-3 px-5">Status</th>
                        <th className="py-3 px-5 text-right">Desk action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE8DD] text-sm">
                      {trips.map((trip) => (
                        <tr key={trip.id} className="hover:bg-[#FAF8F2]">
                          <td className="py-4 px-5 font-mono text-xs font-bold text-[#0C291E]">
                            {trip.id}
                          </td>
                          <td className="py-4 px-5 font-bold text-[#0C291E]">
                            {trip.rider}
                          </td>
                          <td className="py-4 px-5 text-[#446155] font-medium">
                            {trip.region}
                          </td>
                          <td className="py-4 px-5 text-right font-mono text-xs text-[#0C291E] tabular-nums">
                            {trip.expectedItems} items · {trip.expectedKg.toFixed(1)} kg
                          </td>
                          <td className="py-4 px-5 text-xs text-[#446155]">
                            {trip.eta}
                          </td>
                          <td className="py-4 px-5">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border whitespace-nowrap ${
                                trip.status === 'Checked'
                                  ? 'bg-[#EAF9F1] text-[#0D6E48] border-[#BCEAD5]'
                                  : trip.status === 'Receiving'
                                    ? 'bg-[#FFF5DF] text-[#8C5200] border-[#F3D89A]'
                                    : trip.status === 'At bay'
                                      ? 'bg-[#E8F4FC] text-[#0E5A8A] border-[#C2E0F5]'
                                      : 'bg-[#F2EFE6] text-[#446155] border-[#DFD9CA]'
                              }`}
                            >
                              {trip.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTripId(trip.id);
                                setView('receive-trip');
                              }}
                              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold whitespace-nowrap ${
                                trip.id === 'TRIP-1204'
                                  ? 'bg-[#2EE59D] text-[#0C291E] hover:brightness-95'
                                  : 'bg-[#0C291E] text-white hover:bg-[#163D2E]'
                              }`}
                            >
                              {trip.status === 'Receiving'
                                ? 'Open desk scan'
                                : trip.status === 'Checked'
                                  ? 'Review check'
                                  : 'Receive trip'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Bottom Breathable Split: Flags Needing Attention + Loads Received + Outbound Batches */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Flags Needing Attention */}
                <section className="lg:col-span-5 rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[#0C291E] flex items-center gap-2">
                      <ShieldAlert
                        className="w-5 h-5 text-[#8C5200]"
                        aria-hidden="true"
                      />
                      <span>Flags needing attention</span>
                    </h2>
                    <span className="font-mono text-sm font-bold text-[#8C5200] tabular-nums">
                      {counts.flagged + counts.missing + unknownTags.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {items
                      .filter(
                        (i) =>
                          i.status === 'weight-flag' ||
                          i.status === 'mismatch' ||
                          i.status === 'missing'
                      )
                      .map((flagItem) => {
                        const diff = calcDiffPct(flagItem.riderKg, flagItem.hubKg);
                        return (
                          <button
                            key={flagItem.id}
                            type="button"
                            onClick={() => {
                              setLastScannedId(flagItem.id);
                              setWeightInput(
                                (flagItem.hubKg ?? flagItem.riderKg).toFixed(2)
                              );
                              setView('receive-trip');
                            }}
                            className="w-full text-left rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] hover:border-[#0C291E] p-4 transition-colors space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-[#0C291E]">
                                {flagItem.tag}
                              </span>
                              <span
                                className={`text-xs font-bold ${
                                  flagItem.status === 'missing'
                                    ? 'text-[#B42318]'
                                    : 'text-[#8C5200]'
                                }`}
                              >
                                {flagItem.status === 'weight-flag'
                                  ? 'Weight outside tolerance'
                                  : flagItem.status === 'mismatch'
                                    ? 'Mismatch'
                                    : 'Missing'}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-[#0C291E]">
                              {flagItem.item} ·{' '}
                              <span className="font-normal text-[#446155]">
                                {flagItem.minter}
                              </span>
                            </p>
                            <p className="text-xs text-[#446155] tabular-nums">
                              {flagItem.status === 'weight-flag' && diff !== null
                                ? `Rider ${flagItem.riderKg.toFixed(2)} kg vs Hub ${(flagItem.hubKg ?? 0).toFixed(2)} kg (${diff.toFixed(1)}%)`
                                : flagItem.flagDetail}
                            </p>
                          </button>
                        );
                      })}
                  </div>
                </section>

                {/* Loads Received & Outbound Batches */}
                <div className="lg:col-span-7 space-y-6">
                  <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#ECE8DD] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <PackageCheck
                          className="w-5 h-5 text-[#0D7A52]"
                          aria-hidden="true"
                        />
                        <h2 className="font-display text-lg font-bold text-[#0C291E]">
                          Loads received today
                        </h2>
                      </div>
                      <span className="text-xs text-[#5A7569]">
                        Synced to Admin payout queue
                      </span>
                    </div>

                    <div className="divide-y divide-[#ECE8DD]">
                      {receivedLoads.map((load) => (
                        <div
                          key={load.tripId}
                          className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                        >
                          <div>
                            <p className="font-bold text-[#0C291E]">
                              <span className="font-mono text-xs mr-2">
                                {load.tripId}
                              </span>
                              {load.rider} · {load.region}
                            </p>
                            <p className="text-xs text-[#446155] mt-1 tabular-nums">
                              {load.receivedAt} · {load.matched} matched ·{' '}
                              {load.missing} missing · {load.flagged} flagged ·{' '}
                              <strong className="text-[#0C291E]">
                                {load.hubKg.toFixed(1)} kg
                              </strong>
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-md text-xs font-semibold border whitespace-nowrap ${
                              load.adminStatus === 'Approved & Paid'
                                ? 'bg-[#EAF9F1] text-[#0D6E48] border-[#BCEAD5]'
                                : 'bg-[#E8F4FC] text-[#0E5A8A] border-[#C2E0F5]'
                            }`}
                          >
                            {load.adminStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-lg font-bold text-[#0C291E] flex items-center gap-2">
                        <Boxes className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
                        <span>Outbound batches</span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => setView('outbound-batch')}
                        className="text-xs font-bold text-[#0D7A52] hover:underline"
                      >
                        Manage manifests →
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      {outboundBatches.slice(0, 4).map((batch) => (
                        <button
                          key={batch.id}
                          type="button"
                          onClick={() => setView('outbound-batch')}
                          className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] hover:border-[#0C291E] p-4 space-y-1.5 text-left transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-[#0C291E]">
                              {batch.id}
                            </span>
                            <span className="font-mono font-bold text-[#0D7A52] tabular-nums">
                              {batch.itemIds.length} items · {batch.totalKg.toFixed(1)} kg
                            </span>
                          </div>
                          <p className="text-sm font-bold text-[#0C291E]">
                            {batch.receivingParty}
                          </p>
                          <p className="text-[#5A7569]">
                            {batch.status} · {batch.sealNumber}
                          </p>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              SCREEN 2: RECEIVE TRIP (FULL-WIDTH SCANNER -> FULL-WIDTH TABLE)
             ================================================================ */}
          {view === 'receive-trip' && (
            <div className="p-6 lg:p-8 space-y-6 flex-1">
              {/* 1. Full-Width Manifest Progress Strip */}
              <div className="rounded-2xl bg-white border border-[#E2DDD0] p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-6 flex items-center gap-4">
                  <DeskScaleIllustration
                    isMatched={lastScannedItem?.status === 'matched'}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#446155]">
                      Trip manifest progress
                    </p>
                    <p className="font-display text-3xl font-bold text-[#0C291E] tabular-nums">
                      {counts.scanned} of {counts.total} scanned
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold tabular-nums mt-1 whitespace-nowrap">
                      <span className="text-[#0D6E48]">
                        {counts.matched} matched
                      </span>
                      <span aria-hidden="true" className="text-[#C4BEB0]">·</span>
                      <span className="text-[#8C5200]">
                        {counts.flagged} flagged
                      </span>
                      <span aria-hidden="true" className="text-[#C4BEB0]">·</span>
                      <span className="text-[#B42318]">
                        {counts.missing} missing
                      </span>
                      <span aria-hidden="true" className="text-[#C4BEB0]">·</span>
                      <span className="text-[#446155]">
                        {counts.pending} pending
                      </span>
                    </div>
                  </div>
                </div>

                {/* Segmented Multi-Color Progress Chart Bar + Hub Weight Comparison */}
                <div className="lg:col-span-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#446155] tabular-nums">
                    <span>Manifest scan breakdown</span>
                    <span className="font-mono text-sm font-bold text-[#0C291E]">
                      Hub weighed: {counts.totalHubKg.toFixed(2)} kg / Rider manifest {activeTrip.expectedKg.toFixed(2)} kg
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-[#ECE8DD] overflow-hidden flex">
                    <div
                      className="h-full bg-[#2EE59D] transition-all duration-200"
                      style={{width: `${(counts.matched / counts.total) * 100}%`}}
                      title={`${counts.matched} matched`}
                    />
                    <div
                      className="h-full bg-[#F5B700] transition-all duration-200"
                      style={{width: `${(counts.flagged / counts.total) * 100}%`}}
                      title={`${counts.flagged} flagged`}
                    />
                    <div
                      className="h-full bg-[#B42318] transition-all duration-200"
                      style={{width: `${(counts.missing / counts.total) * 100}%`}}
                      title={`${counts.missing} missing`}
                    />
                  </div>
                </div>
              </div>

              {/* Live Visual & Audio Scan Feedback Banner (Full Width) */}
              {feedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-2xl border-2 px-5 py-4 flex flex-wrap items-center justify-between gap-4 transition-transform duration-150 ${
                    scanPulse !== 'none' ? 'scale-[1.005]' : 'scale-100'
                  } ${
                    feedback.kind === 'match'
                      ? 'bg-[#EAF9F1] border-[#2EE59D] text-[#0D6E48]'
                      : feedback.kind === 'flag'
                        ? 'bg-[#FFF5DF] border-[#F5B700] text-[#8C5200]'
                        : 'bg-[#FDECEC] border-[#B42318] text-[#B42318]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {feedback.kind === 'match' ? (
                      <CheckCircle2 className="w-6 h-6 shrink-0" />
                    ) : feedback.kind === 'flag' ? (
                      <AlertTriangle className="w-6 h-6 shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-base font-bold">{feedback.title}</p>
                      <p className="text-sm font-medium mt-0.5">
                        {feedback.detail}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold opacity-80 shrink-0">
                    {feedback.timestamp}
                  </span>
                </div>
              )}

              {/* 2. FULL-WIDTH SCAN TAG & DESK SCALE WORKSTATION */}
              <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-6">
                {/* Primary Full-Width Scan Tag Bar */}
                <form onSubmit={handleScanSubmit} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="usb-scan-tag-input"
                      className="text-base font-bold text-[#0C291E] flex items-center gap-2"
                    >
                      <Barcode
                        className="w-5 h-5 text-[#0D7A52]"
                        aria-hidden="true"
                      />
                      <span>Scan tag</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-semibold text-[#0D7A52]">
                        {autoFocusLock
                          ? 'Always focused · USB + Enter'
                          : 'Press F2 to focus'}
                      </span>
                      <span aria-hidden="true" className="text-[#C4BEB0]">·</span>
                      <span className="text-[#5A7569]">
                        Keys: <strong>Enter</strong> scan · <strong>W</strong> weight ·{' '}
                        <strong>↑/↓</strong> select · <strong>G</strong> match ·{' '}
                        <strong>X</strong> mismatch · <strong>M</strong> missing
                      </span>
                    </div>
                  </div>

                  <div className="flex items-stretch gap-3">
                    <input
                      ref={scanInputRef}
                      id="usb-scan-tag-input"
                      type="text"
                      value={scanInput}
                      onChange={(e) => setScanInput(e.target.value)}
                      onBlur={(e) => {
                        if (!autoFocusLock || completeModalOpen) return;
                        const nextTarget = e.relatedTarget as HTMLElement | null;
                        if (
                          nextTarget === weightInputRef.current ||
                          nextTarget?.tagName === 'INPUT'
                        ) {
                          return;
                        }
                        window.setTimeout(() => {
                          if (
                            view === 'receive-trip' &&
                            !completeModalOpen &&
                            document.activeElement !== weightInputRef.current
                          ) {
                            scanInputRef.current?.focus();
                          }
                        }, 30);
                      }}
                      placeholder="Scan barcode or type tag code e.g. ECM-TG-2L9RV7"
                      autoComplete="off"
                      className="flex-1 min-w-0 h-16 px-5 rounded-xl bg-[#FAF8F2] border-2 border-[#0C291E] font-mono text-2xl font-bold text-[#0C291E] tracking-wide placeholder:text-[#9AA8A0] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2EE59D]"
                    />
                    <button
                      type="submit"
                      className="h-16 px-8 rounded-xl bg-[#2EE59D] text-[#0C291E] text-base font-bold hover:brightness-95 whitespace-nowrap shrink-0"
                    >
                      Scan tag
                    </button>
                  </div>

                  {/* Quick USB Scanner Simulator Triggers */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-semibold text-[#5A7569] mr-1">
                      Test USB scan triggers:
                    </span>
                    <button
                      type="button"
                      onClick={() => processScanCode('ECM-TG-2L9RV7', 6.4)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#EAF9F1] border border-[#BCEAD5] text-xs font-bold text-[#0D6E48] hover:brightness-95 whitespace-nowrap"
                    >
                      TV (Match 6.40 kg)
                    </button>
                    <button
                      type="button"
                      onClick={() => processScanCode('ECM-TG-4P6TY2', 3.1)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#FFF5DF] border border-[#F3D89A] text-xs font-bold text-[#8C5200] hover:brightness-95 whitespace-nowrap"
                    >
                      Printer (-31% Flag)
                    </button>
                    <button
                      type="button"
                      onClick={() => processScanCode('ECM-TG-4D7MR9', 0.42)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#EAF9F1] border border-[#BCEAD5] text-xs font-bold text-[#0D6E48] hover:brightness-95 whitespace-nowrap"
                    >
                      Power Bank (0.42 kg)
                    </button>
                    <button
                      type="button"
                      onClick={() => processScanCode('ECM-TG-UNKNOWN')}
                      className="min-h-[34px] px-3 rounded-lg bg-[#FDECEC] border border-[#F7C6C3] text-xs font-bold text-[#B42318] hover:brightness-95 whitespace-nowrap"
                    >
                      Unknown tag
                    </button>
                  </div>
                </form>

                {/* Lower Strip inside Full-Width Workstation: Scale Input (5 cols) + Last Scanned Item (7 cols) */}
                <div className="pt-6 border-t border-[#ECE8DD] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left: Hub Weight Input & Tolerance Gauge */}
                  <form
                    onSubmit={handleUpdateWeightOnSelected}
                    className="lg:col-span-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="desk-weight-input"
                        className="text-sm font-bold text-[#0C291E] flex items-center gap-2"
                      >
                        <Scale
                          className="w-4 h-4 text-[#0D7A52]"
                          aria-hidden="true"
                        />
                        <span>Hub weight (kg)</span>
                      </label>
                      <span className="text-xs text-[#5A7569]">
                        ±{TOLERANCE_PCT}% safe band
                      </span>
                    </div>

                    <div className="flex items-stretch gap-2.5">
                      <input
                        ref={weightInputRef}
                        id="desk-weight-input"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={weightInput}
                        onChange={(e) => setWeightInput(e.target.value)}
                        className="flex-1 min-w-0 h-14 px-4 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] font-mono text-2xl font-bold text-[#0C291E] tabular-nums focus:outline-none focus:border-[#0C291E] focus:bg-white"
                      />
                      <button
                        type="submit"
                        className="h-14 px-5 rounded-xl bg-[#0C291E] text-white text-sm font-bold hover:bg-[#163D2E] whitespace-nowrap shrink-0"
                      >
                        Apply kg
                      </button>
                    </div>

                    {/* Visual Weight Tolerance Gauge (-20% to +20%, safe green band -5% to +5%) */}
                    {lastScannedItem && previewDiffPct !== null && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="text-[#5A7569]">
                            Scale vs Rider ({lastScannedItem.riderKg.toFixed(2)} kg)
                          </span>
                          <span
                            className={`font-mono font-bold ${
                              Math.abs(previewDiffPct) > TOLERANCE_PCT
                                ? 'text-[#8C5200]'
                                : 'text-[#0D6E48]'
                            }`}
                          >
                            {previewDiffPct > 0 ? '+' : ''}
                            {previewDiffPct.toFixed(1)}%
                          </span>
                        </div>
                        <div className="relative h-2.5 rounded-full bg-[#ECE8DD] overflow-hidden">
                          <div
                            className="absolute top-0 bottom-0 bg-[#BCEAD5]"
                            style={{left: '37.5%', width: '25%'}}
                          />
                          <div
                            className={`absolute top-0 bottom-0 w-2 rounded-full transition-all duration-150 ${
                              Math.abs(previewDiffPct) > TOLERANCE_PCT
                                ? 'bg-[#8C5200]'
                                : 'bg-[#0D7A52]'
                            }`}
                            style={{
                              left: `calc(${Math.min(
                                96,
                                Math.max(
                                  4,
                                  50 + (previewDiffPct / 20) * 50
                                )
                              )}% - 4px)`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </form>

                  {/* Right: Last Scanned / Selected Item Summary & Actions */}
                  {lastScannedItem && (
                    <div className="lg:col-span-7 lg:border-l lg:border-[#ECE8DD] lg:pl-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#5A7569]">
                            Last scanned / selected item
                          </p>
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 mt-0.5">
                            <h3 className="font-display text-xl font-bold text-[#0C291E]">
                              {lastScannedItem.item}
                            </h3>
                            <span className="font-mono text-xs font-bold text-[#0D7A52]">
                              {lastScannedItem.tag}
                            </span>
                            <span className="text-xs text-[#446155]">
                              · {lastScannedItem.minter}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`px-3 py-1 rounded-md text-xs font-bold border whitespace-nowrap shrink-0 ${
                            lastScannedItem.status === 'matched'
                              ? 'bg-[#EAF9F1] text-[#0D6E48] border-[#BCEAD5]'
                              : lastScannedItem.status === 'missing'
                                ? 'bg-[#FDECEC] text-[#B42318] border-[#F7C6C3]'
                                : lastScannedItem.status === 'pending'
                                  ? 'bg-[#F2EFE6] text-[#446155] border-[#DFD9CA]'
                                  : 'bg-[#FFF5DF] text-[#8C5200] border-[#F3D89A]'
                          }`}
                        >
                          {lastScannedItem.status === 'weight-flag'
                            ? 'Weight outside tolerance'
                            : lastScannedItem.status === 'mismatch'
                              ? 'Mismatch'
                              : lastScannedItem.status === 'missing'
                                ? 'Missing'
                                : lastScannedItem.status === 'matched'
                                  ? 'Matched'
                                  : 'Pending'}
                        </span>
                      </div>

                      {/* Rider vs Hub Weight Metrics + Comparison Bars */}
                      {(() => {
                        const diff = calcDiffPct(
                          lastScannedItem.riderKg,
                          lastScannedItem.hubKg
                        );
                        const maxWt = Math.max(
                          lastScannedItem.riderKg,
                          lastScannedItem.hubKg ?? 0,
                          0.1
                        );
                        const riderBarW = Math.round(
                          (lastScannedItem.riderKg / maxWt) * 100
                        );
                        const hubBarW =
                          lastScannedItem.hubKg !== null
                            ? Math.round((lastScannedItem.hubKg / maxWt) * 100)
                            : 0;

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3.5">
                            <div className="sm:col-span-7 grid grid-cols-3 gap-2 text-center">
                              <div>
                                <p className="text-[11px] text-[#5A7569]">Rider wt</p>
                                <p className="font-mono text-base font-bold text-[#0C291E] tabular-nums">
                                  {lastScannedItem.riderKg.toFixed(2)} kg
                                </p>
                              </div>
                              <div className="border-x border-[#E2DDD0]">
                                <p className="text-[11px] text-[#5A7569]">Hub wt</p>
                                <p className="font-mono text-base font-bold text-[#0C291E] tabular-nums">
                                  {lastScannedItem.hubKg === null
                                    ? '—'
                                    : `${lastScannedItem.hubKg.toFixed(2)} kg`}
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] text-[#5A7569]">Variance</p>
                                <p
                                  className={`font-mono text-base font-bold tabular-nums ${
                                    diff === null
                                      ? 'text-[#7A8C83]'
                                      : Math.abs(diff) > TOLERANCE_PCT
                                        ? 'text-[#8C5200]'
                                        : 'text-[#0D6E48]'
                                  }`}
                                >
                                  {diff === null
                                    ? '—'
                                    : `${diff > 0 ? '+' : ''}${diff.toFixed(1)}%`}
                                </p>
                              </div>
                            </div>

                            <div className="sm:col-span-5 space-y-1.5 text-[11px]">
                              <div className="flex items-center gap-2">
                                <span className="w-10 text-[#5A7569]">Rider</span>
                                <div className="flex-1 h-2 rounded-full bg-[#E2DDD0] overflow-hidden">
                                  <div
                                    className="h-full bg-[#0C291E] rounded-full"
                                    style={{width: `${riderBarW}%`}}
                                  />
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="w-10 text-[#5A7569]">Hub</span>
                                <div className="flex-1 h-2 rounded-full bg-[#E2DDD0] overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      diff !== null &&
                                      Math.abs(diff) > TOLERANCE_PCT
                                        ? 'bg-[#F5B700]'
                                        : 'bg-[#2EE59D]'
                                    }`}
                                    style={{width: `${hubBarW}%`}}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs font-semibold text-[#8C5200]">
                          {lastScannedItem.flagDetail
                            ? `Flag: ${lastScannedItem.flagDetail}`
                            : 'Select row below or scan next barcode tag.'}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setItemStatus(lastScannedItem.id, 'matched')
                            }
                            className="min-h-[40px] px-3.5 rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] text-xs font-bold text-[#0D6E48] hover:brightness-95 whitespace-nowrap"
                          >
                            Match (G)
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setItemStatus(lastScannedItem.id, 'mismatch')
                            }
                            className="min-h-[40px] px-3.5 rounded-xl bg-[#FFF5DF] border border-[#F3D89A] text-xs font-bold text-[#8C5200] hover:brightness-95 whitespace-nowrap"
                          >
                            Mismatch (X)
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setItemStatus(lastScannedItem.id, 'missing')
                            }
                            className="min-h-[40px] px-3.5 rounded-xl bg-[#FDECEC] border border-[#F7C6C3] text-xs font-bold text-[#B42318] hover:brightness-95 whitespace-nowrap"
                          >
                            Missing (M)
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {unknownTags.length > 0 && (
                <div className="rounded-xl bg-[#FDECEC] border border-[#F7C6C3] px-5 py-3.5 text-xs text-[#B42318] flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">
                    Unknown tags scanned ({unknownTags.length}) — hold aside for Admin review:
                  </p>
                  <p className="font-mono font-bold">{unknownTags.join(', ')}</p>
                </div>
              )}

              {/* 3. FULL-WIDTH EXPECTED ITEMS TABLE */}
              <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#ECE8DD] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h2 className="font-display text-lg font-bold text-[#0C291E]">
                      Expected items ({activeTripId})
                    </h2>
                    <span className="text-xs text-[#5A7569]">
                      Click any row to weigh or flag
                    </span>
                  </div>

                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EFE6]">
                    {(
                      [
                        {id: 'all', label: `All (${counts.total})`},
                        {id: 'pending', label: `Pending (${counts.pending})`},
                        {id: 'matched', label: `Matched (${counts.matched})`},
                        {
                          id: 'flagged',
                          label: `Flags (${counts.flagged + counts.missing})`,
                        },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setTableFilter(tab.id);
                          if (autoFocusLock) focusScanner();
                        }}
                        className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                          tableFilter === tab.id
                            ? 'bg-white text-[#0C291E] shadow-xs'
                            : 'text-[#446155] hover:text-[#0C291E]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                      <tr>
                        <th className="py-3.5 px-5">Tag</th>
                        <th className="py-3.5 px-5">Item</th>
                        <th className="py-3.5 px-5">Minter</th>
                        <th className="py-3.5 px-5 text-right">Rider wt</th>
                        <th className="py-3.5 px-5 text-right">Hub wt</th>
                        <th className="py-3.5 px-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE8DD] text-sm">
                      {filteredItems.map((row) => {
                        const isSelected = row.id === lastScannedId;
                        const diffPct = calcDiffPct(row.riderKg, row.hubKg);

                        const rowTone =
                          row.status === 'matched'
                            ? 'bg-[#EAF9F1] hover:bg-[#DCF5E7]'
                            : row.status === 'weight-flag' ||
                                row.status === 'mismatch'
                              ? 'bg-[#FFF5DF] hover:bg-[#FDEBC3]'
                              : row.status === 'missing'
                                ? 'bg-[#FDECEC] hover:bg-[#FADADA]'
                                : 'bg-white hover:bg-[#FAF8F2]';

                        return (
                          <tr
                            key={row.id}
                            onClick={() => {
                              setLastScannedId(row.id);
                              setWeightInput(
                                (row.hubKg ?? row.riderKg).toFixed(2)
                              );
                              if (autoFocusLock) focusScanner();
                            }}
                            className={`cursor-pointer transition-colors ${rowTone} ${
                              isSelected
                                ? 'outline-2 -outline-offset-2 outline-[#0C291E]'
                                : ''
                            }`}
                          >
                            <td className="py-4 px-5 font-mono text-sm font-bold text-[#0C291E] whitespace-nowrap">
                              {row.tag}
                            </td>
                            <td className="py-4 px-5 font-bold text-[#0C291E]">
                              {row.item}
                            </td>
                            <td className="py-4 px-5 text-sm text-[#446155] whitespace-nowrap">
                              {row.minter}
                            </td>
                            <td className="py-4 px-5 text-right font-mono text-sm text-[#0C291E] tabular-nums whitespace-nowrap">
                              {row.riderKg.toFixed(2)} kg
                            </td>
                            <td className="py-4 px-5 text-right font-mono text-sm tabular-nums whitespace-nowrap">
                              {row.hubKg === null ? (
                                <span className="text-[#7A8C83]">—</span>
                              ) : (
                                <div className="inline-flex items-baseline gap-2">
                                  <span className="font-bold text-[#0C291E]">
                                    {row.hubKg.toFixed(2)} kg
                                  </span>
                                  {row.status === 'weight-flag' &&
                                    diffPct !== null && (
                                      <span className="text-xs font-bold text-[#8C5200]">
                                        ({diffPct > 0 ? '+' : ''}
                                        {diffPct.toFixed(1)}%)
                                      </span>
                                    )}
                                </div>
                              )}
                            </td>
                            <td className="py-4 px-5 whitespace-nowrap">
                              {row.status === 'matched' && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/90 border border-[#BCEAD5] text-xs font-bold text-[#0D6E48]">
                                  <Check className="w-3.5 h-3.5" />
                                  Matched
                                </span>
                              )}
                              {row.status === 'weight-flag' && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/90 border border-[#F3D89A] text-xs font-bold text-[#8C5200]">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  Outside tolerance
                                </span>
                              )}
                              {row.status === 'mismatch' && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/90 border border-[#F3D89A] text-xs font-bold text-[#8C5200]">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  Mismatch
                                </span>
                              )}
                              {row.status === 'missing' && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/90 border border-[#F7C6C3] text-xs font-bold text-[#B42318]">
                                  <XCircle className="w-3.5 h-3.5" />
                                  Missing
                                </span>
                              )}
                              {row.status === 'pending' && (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F2EFE6] border border-[#DFD9CA] text-xs font-semibold text-[#446155]">
                                  Pending
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ================================================================
              SCREEN 3: GRADING QUEUE
             ================================================================ */}
          {view === 'grading-queue' && (
            <GradingQueueView
              items={allInventory}
              initialTag={gradingTargetTag}
              onSaveGrade={handleSaveItemGrade}
              onLookupItem={(tag) => {
                setLookupTargetTag(tag);
                setView('item-lookup');
              }}
            />
          )}

          {/* ================================================================
              SCREEN 4: ITEM LOOKUP (TAG SEARCH + FULL HISTORY TIMELINE)
             ================================================================ */}
          {view === 'item-lookup' && (
            <ItemLookupView
              items={allInventory}
              batches={outboundBatches}
              initialTag={lookupTargetTag}
              onOpenInGrading={(tag) => {
                setGradingTargetTag(tag);
                setView('grading-queue');
              }}
            />
          )}

          {/* ================================================================
              SCREEN 5: OUTBOUND BATCH + MANIFEST PDF PREVIEW
             ================================================================ */}
          {view === 'outbound-batch' && (
            <OutboundBatchView
              items={allInventory}
              batches={outboundBatches}
              onCreateAndDispatchBatch={handleCreateAndDispatchBatch}
              onMarkBatchDispatched={handleMarkBatchDispatched}
            />
          )}

          {/* ================================================================
              SCREEN 6: END OF DAY (HUB LEAD RECONCILIATION)
             ================================================================ */}
          {view === 'end-of-day' && (
            <EndOfDayView
              items={allInventory}
              batches={outboundBatches}
              pendingTripCount={trips.filter((t) => t.status !== 'Checked').length}
              dayClosedAt={dayClosedAt}
              onCloseDay={(_note) => {
                setDayClosedAt('10 Dec 2026 · 17:45 EAT');
              }}
              onReopenDay={() => setDayClosedAt(null)}
              onJumpToView={(nextView) => setView(nextView)}
            />
          )}
        </div>
      </div>

      {/* ================================================================
          SCREEN 3: COMPLETE CHECK CONFIRMATION MODAL
         ================================================================ */}
      {completeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="complete-check-title"
          className="fixed inset-0 z-50 bg-[#0C291E]/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0D7A52]">
                  {activeTripId} · {activeTrip.rider} · {activeTrip.region}
                </p>
                <h2
                  id="complete-check-title"
                  className="font-display text-2xl font-bold text-[#0C291E] mt-0.5"
                >
                  Complete hub intake check?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCompleteModalOpen(false)}
                aria-label="Close complete check modal"
                className="w-9 h-9 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] flex items-center justify-center text-[#446155] hover:text-[#0C291E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3-Box Summary: Received, Missing, Flagged */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] p-4">
                <p className="text-xs font-semibold text-[#0D6E48]">Received</p>
                <p className="font-display text-3xl font-bold text-[#0D6E48] tabular-nums mt-0.5">
                  {counts.matched}
                </p>
                <p className="text-xs text-[#0D6E48] mt-0.5">Matched tags</p>
              </div>
              <div className="rounded-xl bg-[#FDECEC] border border-[#F7C6C3] p-4">
                <p className="text-xs font-semibold text-[#B42318]">Missing</p>
                <p className="font-display text-3xl font-bold text-[#B42318] tabular-nums mt-0.5">
                  {counts.missing + counts.pending}
                </p>
                <p className="text-xs text-[#B42318] mt-0.5">
                  {counts.pending > 0
                    ? `Includes ${counts.pending} unscanned`
                    : 'Not in load'}
                </p>
              </div>
              <div className="rounded-xl bg-[#FFF5DF] border border-[#F3D89A] p-4">
                <p className="text-xs font-semibold text-[#8C5200]">Flagged</p>
                <p className="font-display text-3xl font-bold text-[#8C5200] tabular-nums mt-0.5">
                  {counts.flagged + unknownTags.length}
                </p>
                <p className="text-xs text-[#8C5200] mt-0.5">
                  Flags &amp; unknown
                </p>
              </div>
            </div>

            {/* Flagged & Unscanned Breakdown */}
            <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-2 text-xs max-h-44 overflow-y-auto">
              <p className="font-bold text-[#0C291E]">
                Exceptions included in Admin review:
              </p>
              <ul className="space-y-1.5 text-[#446155]">
                {items
                  .filter((i) => i.status !== 'matched')
                  .map((ex) => {
                    const diff = calcDiffPct(ex.riderKg, ex.hubKg);
                    return (
                      <li
                        key={ex.id}
                        className="flex items-center justify-between gap-2"
                      >
                        <span>
                          <strong className="font-mono text-[#0C291E]">
                            {ex.tag}
                          </strong>{' '}
                          · {ex.item}
                        </span>
                        <span className="font-semibold text-[#8C5200] whitespace-nowrap">
                          {ex.status === 'weight-flag' && diff !== null
                            ? `${diff.toFixed(1)}% variance`
                            : ex.status === 'pending'
                              ? 'Unscanned → Missing'
                              : ex.status}
                        </span>
                      </li>
                    );
                  })}
                {unknownTags.map((utag) => (
                  <li
                    key={utag}
                    className="flex items-center justify-between gap-2 text-[#B42318]"
                  >
                    <span>
                      <strong className="font-mono">{utag}</strong> · Unmanifested item
                    </span>
                    <span className="font-semibold whitespace-nowrap">
                      Unknown tag
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <label
                htmlFor="hub-complete-note"
                className="block text-xs font-semibold text-[#0C291E] mb-1.5"
              >
                Intake note for Ops Admin (optional)
              </label>
              <input
                id="hub-complete-note"
                type="text"
                value={checkNote}
                onChange={(e) => setCheckNote(e.target.value)}
                placeholder="e.g. Microwave glass plate missing on arrival; hold Mwangi payout"
                className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs text-[#0C291E] focus:outline-none focus:border-[#0C291E] focus:bg-white"
              />
            </div>

            {/* Required Admin Approval Note */}
            <div className="rounded-xl bg-[#E8F4FC] border border-[#C2E0F5] p-4 text-xs text-[#0E5A8A] leading-relaxed">
              <strong>Next step:</strong> Pickups from{' '}
              <strong>{activeTripId}</strong> go directly to Ops Admin approval
              before M-Pesa payouts are released to Minters and {activeTrip.rider}.
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setCompleteModalOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-[#D4CEC2] bg-white text-xs font-semibold text-[#0C291E] hover:bg-[#FAF8F2]"
              >
                Back to scanning
              </button>
              <button
                type="button"
                onClick={handleConfirmCompleteCheck}
                className="min-h-[44px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold flex items-center gap-2 hover:brightness-95"
              >
                <span>Confirm &amp; send to Admin approval</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
