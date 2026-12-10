import React, {useMemo, useRef, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRightLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Edit3,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  Truck,
  X,
} from 'lucide-react';

// ============================================================================
// SHARED DOMAIN TYPES FOR ADMIN CONSOLE
// ============================================================================

export interface AdminReviewItem {
  id: string;
  tag: string;
  name: string;
  riderKg: number;
  hubKg: number;
  amountKes: number;
  flag?: string;
}

export interface AdminTimelineStep {
  label: string;
  time: string;
  actor: string;
  note: string;
  tone: 'ok' | 'warn' | 'err';
}

export type ItemCustodyStatus =
  | 'Booked'
  | 'Collected'
  | 'At Hub'
  | 'Flagged'
  | 'Graded'
  | 'Cancelled';

export type MoneyPayoutStatus =
  | 'Awaiting weigh'
  | 'Pending approval'
  | 'On hold'
  | 'Paid'
  | 'Voided';

export interface AdminPickupRecord {
  id: string;
  tripId: string;
  date: string;
  region: string;
  hub: string;
  minterName: string;
  minterPhone: string;
  sharedPhoneCount: number;
  sharedPhoneNames?: string;
  neighbourhood: string;
  timeWindow: string;
  clean: boolean;
  flagSummary?: string;
  flagDetails: string[];
  decisionStatus: 'pending' | 'approved' | 'held' | 'rejected' | 'paid';
  decisionReason?: string;
  mpesaRef?: string;
  itemStatus?: ItemCustodyStatus;
  moneyStatus?: MoneyPayoutStatus;
  mapPos?: {x: number; y: number};
  items: AdminReviewItem[];
  timeline: AdminTimelineStep[];
}

export interface AdminTripRecord {
  id: string;
  date: string;
  region: string;
  hub: string;
  riderName: string;
  riderPhone: string;
  distanceKm: number;
  tripFeeKes: number;
  tripFeePaid: boolean;
  tripFeeMpesaRef?: string;
  completedStops: number;
  totalStops: number;
  kgCollected: number;
  stageLabel: string;
  tripState?: 'live' | 'upcoming' | 'settled';
  riderLocationLabel?: string;
  riderCoords?: {x: number; y: number};
}

export interface Point2D {
  x: number;
  y: number;
}

export type WeekdayCode = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface CalendarOverride {
  dateIso: string; // e.g. '2026-12-12'
  type: 'skip' | 'extra';
  note: string;
}

export interface EcoRegionRecord {
  id: string;
  name: string;
  code: string;
  hub: 'EcoMint Hub, Ruaka' | 'EcoMint Hub, South B';
  active: boolean;
  weekdays: WeekdayCode[];
  windowLabel: string; // e.g. '9:00 am – 5:00 pm'
  cutoffRule: string; // e.g. '15 hours before'
  riderIds: string[];
  primaryRiderId: string;
  activeMinters: number;
  vertices: Point2D[];
  overrides: CalendarOverride[];
}

export interface AdminRiderDirectoryItem {
  id: string;
  name: string;
  phone: string;
  zone: string;
}

export const ADMIN_RIDERS_POOL: AdminRiderDirectoryItem[] = [
  {id: 'r-kevin', name: 'Kevin Otieno', phone: '+254 723 891 044', zone: 'Ruaka Zone'},
  {id: 'r-grace', name: 'Grace Wanjiku', phone: '+254 718 442 310', zone: 'Westlands Zone'},
  {id: 'r-brian', name: 'Brian Kipchoge', phone: '+254 729 104 771', zone: 'Kasarani Zone'},
  {id: 'r-dennis', name: 'Dennis Mwangi', phone: '+254 714 388 920', zone: 'Kilimani Zone'},
  {id: 'r-mercy', name: 'Mercy Muthoni', phone: '+254 716 302 918', zone: 'South B Zone'},
  {id: 'r-samuel', name: 'Samuel Njoroge', phone: '+254 725 811 430', zone: 'Ruaka Backup'},
];

const HUB_COLORS: Record<
  'EcoMint Hub, Ruaka' | 'EcoMint Hub, South B',
  {fill: string; stroke: string; labelColor: string; pinBg: string; coords: Point2D}
> = {
  'EcoMint Hub, Ruaka': {
    fill: 'rgba(46, 229, 157, 0.28)',
    stroke: '#0D7A52',
    labelColor: '#0C291E',
    pinBg: '#0D7A52',
    coords: {x: 195, y: 92},
  },
  'EcoMint Hub, South B': {
    fill: 'rgba(14, 90, 138, 0.22)',
    stroke: '#0E5A8A',
    labelColor: '#0E5A8A',
    pinBg: '#0E5A8A',
    coords: {x: 425, y: 332},
  },
};

export const INITIAL_REGIONS: EcoRegionRecord[] = [
  {
    id: 'reg-ruaka',
    name: 'Ruaka & Runda',
    code: 'RKA',
    hub: 'EcoMint Hub, Ruaka',
    active: true,
    weekdays: ['Wed'],
    windowLabel: '9:00 am – 5:00 pm',
    cutoffRule: '15 hours before',
    riderIds: ['r-kevin', 'r-samuel'],
    primaryRiderId: 'r-kevin',
    activeMinters: 412,
    vertices: [
      {x: 92, y: 48},
      {x: 268, y: 44},
      {x: 282, y: 128},
      {x: 205, y: 146},
      {x: 96, y: 122},
    ],
    overrides: [
      {dateIso: '2026-12-23', type: 'extra', note: 'Pre-Christmas extra collection run'},
    ],
  },
  {
    id: 'reg-kasarani',
    name: 'Kasarani & Roysambu',
    code: 'KAS',
    hub: 'EcoMint Hub, Ruaka',
    active: true,
    weekdays: ['Wed', 'Sat'],
    windowLabel: '9:00 am – 5:00 pm',
    cutoffRule: '15 hours before',
    riderIds: ['r-brian', 'r-samuel'],
    primaryRiderId: 'r-brian',
    activeMinters: 389,
    vertices: [
      {x: 348, y: 54},
      {x: 545, y: 52},
      {x: 570, y: 158},
      {x: 415, y: 174},
      {x: 336, y: 132},
    ],
    overrides: [
      {dateIso: '2026-12-12', type: 'skip', note: 'Public holiday · Jamhuri Day'},
      {dateIso: '2026-12-13', type: 'extra', note: 'Jamhuri weekend catch-up run'},
    ],
  },
  {
    id: 'reg-westlands',
    name: 'Westlands & Lavington',
    code: 'WST',
    hub: 'EcoMint Hub, Ruaka',
    active: true,
    weekdays: ['Tue'],
    windowLabel: '9:00 am – 5:00 pm',
    cutoffRule: '15 hours before',
    riderIds: ['r-grace'],
    primaryRiderId: 'r-grace',
    activeMinters: 294,
    vertices: [
      {x: 100, y: 168},
      {x: 274, y: 164},
      {x: 290, y: 244},
      {x: 170, y: 254},
      {x: 90, y: 214},
    ],
    overrides: [],
  },
  {
    id: 'reg-kilimani',
    name: 'Kilimani & Kileleshwa',
    code: 'KLM',
    hub: 'EcoMint Hub, South B',
    active: true,
    weekdays: ['Mon', 'Fri'],
    windowLabel: '9:00 am – 5:00 pm',
    cutoffRule: '15 hours before',
    riderIds: ['r-dennis', 'r-grace'],
    primaryRiderId: 'r-dennis',
    activeMinters: 318,
    vertices: [
      {x: 185, y: 268},
      {x: 342, y: 264},
      {x: 348, y: 338},
      {x: 215, y: 345},
      {x: 155, y: 308},
    ],
    overrides: [{dateIso: '2026-12-25', type: 'skip', note: 'Public holiday · Christmas Day'}],
  },
  {
    id: 'reg-southb',
    name: 'South B & Langata',
    code: 'STB',
    hub: 'EcoMint Hub, South B',
    active: false,
    weekdays: ['Thu'],
    windowLabel: '9:00 am – 5:00 pm',
    cutoffRule: '15 hours before',
    riderIds: ['r-mercy'],
    primaryRiderId: 'r-mercy',
    activeMinters: 245,
    vertices: [
      {x: 368, y: 274},
      {x: 545, y: 270},
      {x: 558, y: 382},
      {x: 382, y: 392},
      {x: 356, y: 346},
    ],
    overrides: [{dateIso: '2026-12-17', type: 'extra', note: 'Pilot soft-launch day'}],
  },
];

// ============================================================================
// GEOMETRY UTILITIES FOR BOUNDARY OVERLAP DETECTION ("overlaps Kasarani")
// ============================================================================

function orient(a: Point2D, b: Point2D, c: Point2D): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function segmentsIntersect(a1: Point2D, a2: Point2D, b1: Point2D, b2: Point2D): boolean {
  const o1 = orient(a1, a2, b1);
  const o2 = orient(a1, a2, b2);
  const o3 = orient(b1, b2, a1);
  const o4 = orient(b1, b2, a2);
  return o1 * o2 < 0 && o3 * o4 < 0;
}

function pointInPolygon(pt: Point2D, poly: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function polygonsOverlap(polyA: Point2D[], polyB: Point2D[]): boolean {
  if (polyA.length < 3 || polyB.length < 3) return false;
  for (const p of polyA) {
    if (pointInPolygon(p, polyB)) return true;
  }
  for (const p of polyB) {
    if (pointInPolygon(p, polyA)) return true;
  }
  for (let i = 0; i < polyA.length; i++) {
    const a1 = polyA[i];
    const a2 = polyA[(i + 1) % polyA.length];
    for (let j = 0; j < polyB.length; j++) {
      const b1 = polyB[j];
      const b2 = polyB[(j + 1) % polyB.length];
      if (segmentsIntersect(a1, a2, b1, b2)) return true;
    }
  }
  return false;
}

function polygonCentroid(pts: Point2D[]): Point2D {
  if (pts.length === 0) return {x: 0, y: 0};
  const sum = pts.reduce((acc, p) => ({x: acc.x + p.x, y: acc.y + p.y}), {x: 0, y: 0});
  return {x: sum.x / pts.length, y: sum.y / pts.length};
}

function toSvgPoints(pts: Point2D[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

const WEEKDAY_OPTIONS: WeekdayCode[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const JS_DAY_TO_CODE: Record<number, WeekdayCode> = {
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
};

// ============================================================================
// 1 & 2. REGIONS LIST + NAIROBI POLYGON MAP + REGION EDITOR
// ============================================================================

export function AdminRegionsWorkspace() {
  const [regions, setRegions] = useState<EcoRegionRecord[]>(INITIAL_REGIONS);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('reg-ruaka');
  const [editingRegion, setEditingRegion] = useState<EcoRegionRecord | null>(null);
  const [drawMode, setDrawMode] = useState<boolean>(false);
  const [draggingVertexIdx, setDraggingVertexIdx] = useState<number | null>(null);
  const [selectedCalendarIso, setSelectedCalendarIso] = useState<string>('2026-12-12');
  const [calendarReason, setCalendarReason] = useState<string>('Public holiday · Jamhuri Day');
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const kasaraniRegion = useMemo(
    () => regions.find((r) => r.id === 'reg-kasarani') ?? regions[1],
    [regions]
  );

  // Check if editing boundary overlaps Kasarani
  const overlapRegions = useMemo(() => {
    if (!editingRegion) return [];
    return regions.filter(
      (r) =>
        r.id !== editingRegion.id &&
        polygonsOverlap(editingRegion.vertices, r.vertices)
    );
  }, [editingRegion, regions]);

  const overlapsKasarani = useMemo(
    () =>
      Boolean(
        editingRegion &&
          editingRegion.id !== kasaraniRegion.id &&
          polygonsOverlap(editingRegion.vertices, kasaraniRegion.vertices)
      ),
    [editingRegion, kasaraniRegion]
  );

  const getSvgCoords = (clientX: number, clientY: number): Point2D | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = Math.max(25, Math.min(655, ((clientX - rect.left) / rect.width) * 680));
    const y = Math.max(25, Math.min(415, ((clientY - rect.top) / rect.height) * 440));
    return {x: Math.round(x), y: Math.round(y)};
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingVertexIdx === null || !editingRegion) return;
    const pt = getSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    setEditingRegion((prev) => {
      if (!prev) return prev;
      const nextVerts = prev.vertices.map((v, idx) =>
        idx === draggingVertexIdx ? pt : v
      );
      return {...prev, vertices: nextVerts};
    });
  };

  const handleSvgClickInDrawMode = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!drawMode || !editingRegion) return;
    const pt = getSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    setEditingRegion((prev) =>
      prev ? {...prev, vertices: [...prev.vertices, pt]} : prev
    );
  };

  const handleToggleActive = (id: string) => {
    setRegions((prev) =>
      prev.map((r) => (r.id === id ? {...r, active: !r.active} : r))
    );
  };

  const startEditingRegion = (reg: EcoRegionRecord) => {
    setSelectedRegionId(reg.id);
    setEditingRegion({
      ...reg,
      vertices: reg.vertices.map((v) => ({...v})),
      weekdays: [...reg.weekdays],
      riderIds: [...reg.riderIds],
      overrides: [...reg.overrides],
    });
    setDrawMode(false);
    setSaveToast(null);
  };

  const startNewRegion = () => {
    const newReg: EcoRegionRecord = {
      id: `reg-custom-${Date.now()}`,
      name: 'Ruaka East Extension',
      code: 'RKE',
      hub: 'EcoMint Hub, Ruaka',
      active: true,
      weekdays: ['Thu'],
      windowLabel: '9:00 am – 5:00 pm',
      cutoffRule: '15 hours before',
      riderIds: ['r-samuel'],
      primaryRiderId: 'r-samuel',
      activeMinters: 0,
      vertices: [
        {x: 270, y: 150},
        {x: 332, y: 150},
        {x: 342, y: 220},
        {x: 276, y: 215},
      ],
      overrides: [],
    };
    setEditingRegion(newReg);
    setDrawMode(false);
    setSaveToast(null);
  };

  const simulateOverlapWithKasarani = () => {
    if (!editingRegion) return;
    if (editingRegion.id === kasaraniRegion.id) {
      // Switch to Ruaka so the user can see Kasarani overlap cleanly
      const ruaka = regions.find((r) => r.id === 'reg-ruaka') ?? regions[0];
      setEditingRegion({
        ...ruaka,
        vertices: [
          {x: 92, y: 48},
          {x: 398, y: 68}, // Stretched right across Northern Bypass into Kasarani!
          {x: 378, y: 148},
          {x: 205, y: 146},
          {x: 96, y: 122},
        ],
        weekdays: [...ruaka.weekdays],
        riderIds: [...ruaka.riderIds],
        overrides: [...ruaka.overrides],
      });
      return;
    }

    setEditingRegion((prev) => {
      if (!prev) return prev;
      // Pull the easternmost vertex across into Kasarani polygon center (420, 110)
      let maxIdx = 0;
      prev.vertices.forEach((v, i) => {
        if (v.x > prev.vertices[maxIdx].x) maxIdx = i;
      });
      return {
        ...prev,
        vertices: prev.vertices.map((v, i) =>
          i === maxIdx ? {x: 412, y: 108} : v
        ),
      };
    });
  };

  const autoFixOverlap = () => {
    if (!editingRegion) return;
    const saved = regions.find((r) => r.id === editingRegion.id);
    if (saved && !polygonsOverlap(saved.vertices, kasaraniRegion.vertices)) {
      setEditingRegion((prev) =>
        prev ? {...prev, vertices: saved.vertices.map((v) => ({...v}))} : prev
      );
      return;
    }
    // Clamp vertices west of x=315 if overlapping Kasarani
    setEditingRegion((prev) =>
      prev
        ? {
            ...prev,
            vertices: prev.vertices.map((v) =>
              v.x > 315 && v.y < 195 ? {...v, x: 305} : v
            ),
          }
        : prev
    );
  };

  const handleSaveRegion = () => {
    if (!editingRegion) return;
    if (overlapRegions.length > 0) return;
    setRegions((prev) => {
      const exists = prev.some((r) => r.id === editingRegion.id);
      return exists
        ? prev.map((r) => (r.id === editingRegion.id ? editingRegion : r))
        : [...prev, editingRegion];
    });
    setSelectedRegionId(editingRegion.id);
    setSaveToast(`Saved ${editingRegion.name} (${editingRegion.hub} · ${editingRegion.weekdays.join(', ')})`);
    setEditingRegion(null);
    setDrawMode(false);
  };

  // Calendar grid for December 2026 (Dec 1, 2026 is Tuesday)
  const decDays = useMemo(() => {
    return Array.from({length: 31}, (_, idx) => {
      const day = idx + 1;
      const dateObj = new Date(2026, 11, day);
      const weekday = JS_DAY_TO_CODE[dateObj.getDay()];
      const iso = `2026-12-${String(day).padStart(2, '0')}`;
      return {day, weekday, iso};
    });
  }, []);

  const setDateOverride = (iso: string, type: 'skip' | 'extra' | 'default', noteText?: string) => {
    if (!editingRegion) return;
    setEditingRegion((prev) => {
      if (!prev) return prev;
      const filtered = prev.overrides.filter((o) => o.dateIso !== iso);
      if (type === 'default') return {...prev, overrides: filtered};
      return {
        ...prev,
        overrides: [
          ...filtered,
          {
            dateIso: iso,
            type,
            note:
              noteText ||
              (type === 'skip' ? 'Skipped · Public holiday' : 'Extra collection run'),
          },
        ],
      };
    });
  };

  // If Region Editor is active, show focused 2-column Map Editor + Form
  if (editingRegion) {
    const selectedDayMeta = decDays.find((d) => d.iso === selectedCalendarIso);
    const selectedOverride = editingRegion.overrides.find(
      (o) => o.dateIso === selectedCalendarIso
    );
    const isRegularWeekday = selectedDayMeta
      ? editingRegion.weekdays.includes(selectedDayMeta.weekday)
      : false;

    return (
      <div className="p-6 lg:p-8 space-y-6">
        {/* Top Editor Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingRegion(null);
                setDrawMode(false);
              }}
              className="min-h-[40px] px-3.5 rounded-xl bg-white border border-[#D4CEC2] text-xs font-bold text-[#0C291E] flex items-center gap-1.5 hover:bg-[#F2EFE6]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden={true} />
              <span>Back to Regions</span>
            </button>
            <div>
              <p className="font-mono text-xs font-semibold text-[#0D7A52]">
                Region editor · {editingRegion.code}
              </p>
              <h2 className="font-display text-2xl font-bold text-[#0C291E]">
                {editingRegion.name}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!overlapsKasarani ? (
              <button
                type="button"
                onClick={simulateOverlapWithKasarani}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#FFF5DF] border border-[#F3D89A] text-xs font-bold text-[#8C5200] hover:bg-[#FEEBC4] whitespace-nowrap"
              >
                Test &ldquo;overlaps Kasarani&rdquo; error
              </button>
            ) : (
              <button
                type="button"
                onClick={autoFixOverlap}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] text-xs font-bold text-[#0D6E48] whitespace-nowrap"
              >
                Auto-resolve overlap
              </button>
            )}
            <button
              type="button"
              disabled={overlapRegions.length > 0 || editingRegion.vertices.length < 3}
              onClick={handleSaveRegion}
              className="min-h-[42px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-xs font-bold hover:brightness-95 disabled:opacity-45 whitespace-nowrap"
            >
              Save region boundary &amp; schedule
            </button>
          </div>
        </div>

        {/* Kasarani Overlap Validation Error Banner */}
        {overlapRegions.length > 0 && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FDECEC] border border-[#F7C6C3] px-5 py-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#B42318] shrink-0 mt-0.5" aria-hidden={true} />
              <div>
                <p className="text-sm font-bold text-[#B42318]">
                  Boundary error: overlaps {overlapRegions.map((r) => r.name.split(' & ')[0]).join(', ')}
                </p>
                <p className="text-xs text-[#7A1B14] mt-0.5">
                  Collection polygons must be mutually exclusive so Minter booking quotes route to the right Rider &amp; Hub. Drag the red vertex outside {overlapRegions[0].name} before saving.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={autoFixOverlap}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#B42318] text-white text-xs font-bold whitespace-nowrap"
            >
              Snap back outside Kasarani
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT: Interactive Boundary Map Editor (7 cols) */}
          <section className="xl:col-span-7 rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#0C291E]">
                  Draw or edit boundary on Nairobi map
                </h3>
                <p className="text-xs text-[#5A7569]">
                  {drawMode
                    ? 'Click points clockwise on the map to redraw this region boundary.'
                    : 'Drag any white corner handle to reshape polygon vertices in real time.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!drawMode) {
                      setDrawMode(true);
                      setEditingRegion((prev) =>
                        prev ? {...prev, vertices: []} : prev
                      );
                    } else {
                      setDrawMode(false);
                    }
                  }}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-bold border whitespace-nowrap ${
                    drawMode
                      ? 'bg-[#0C291E] text-white border-[#0C291E]'
                      : 'bg-[#FAF8F2] text-[#0C291E] border-[#D4CEC2] hover:bg-[#F2EFE6]'
                  }`}
                >
                  {drawMode ? 'Finish drawing' : 'Draw new polygon'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const orig = regions.find((r) => r.id === editingRegion.id);
                    if (orig) {
                      setEditingRegion((prev) =>
                        prev ? {...prev, vertices: orig.vertices.map((v) => ({...v}))} : prev
                      );
                      setDrawMode(false);
                    }
                  }}
                  className="min-h-[36px] px-3 rounded-xl bg-white border border-[#D4CEC2] text-xs font-semibold text-[#446155] flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden={true} />
                  <span>Reset vertices</span>
                </button>
              </div>
            </div>

            {/* Interactive SVG Nairobi Map */}
            <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF8F2] overflow-hidden select-none">
              <svg
                ref={svgRef}
                viewBox="0 0 680 440"
                className={`w-full h-auto block ${
                  drawMode ? 'cursor-crosshair' : 'cursor-default'
                }`}
                onPointerMove={handleSvgPointerMove}
                onPointerUp={() => setDraggingVertexIdx(null)}
                onPointerLeave={() => setDraggingVertexIdx(null)}
                onClick={handleSvgClickInDrawMode}
              >
                <defs>
                  <pattern
                    id="overlapHatch"
                    width="10"
                    height="10"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <line x1="0" y1="0" x2="0" y2="10" stroke="#B42318" strokeWidth="2.5" />
                  </pattern>
                </defs>

                {/* City terrain & Nairobi River / Bypass Grid */}
                <rect width="680" height="440" fill="#FAF8F2" />
                <g stroke="#E7E2D6" strokeWidth="1">
                  <line x1="0" y1="110" x2="680" y2="110" />
                  <line x1="0" y1="220" x2="680" y2="220" />
                  <line x1="0" y1="330" x2="680" y2="330" />
                  <line x1="170" y1="0" x2="170" y2="440" />
                  <line x1="340" y1="0" x2="340" y2="440" />
                  <line x1="510" y1="0" x2="510" y2="440" />
                </g>

                {/* Nairobi Arterial Corridors */}
                <g fill="none" stroke="#D7D1C2" strokeWidth="4" strokeLinecap="round">
                  <path d="M 35 160 Q 210 175 335 245 T 640 410" />
                  <path d="M 80 35 Q 200 105 315 225" />
                  <path d="M 325 220 Q 430 140 605 32" />
                  <path d="M 65 280 Q 190 258 320 242" />
                </g>
                <g fontSize="9.5" fill="#7D8F86" fontWeight="600">
                  <text x="115" y="78" transform="rotate(24 115 78)">Limuru Rd</text>
                  <text x="455" y="138" transform="rotate(-35 455 138)">Thika Superhighway</text>
                  <text x="125" y="185">Waiyaki Way (A104)</text>
                  <text x="455" y="346" transform="rotate(25 455 346)">Mombasa Rd</text>
                </g>

                {/* Non-editing sibling regions */}
                {regions
                  .filter((r) => r.id !== editingRegion.id)
                  .map((reg) => {
                    const style = HUB_COLORS[reg.hub];
                    const isOverlapped = overlapRegions.some((o) => o.id === reg.id);
                    const center = polygonCentroid(reg.vertices);
                    return (
                      <g key={reg.id}>
                        <polygon
                          points={toSvgPoints(reg.vertices)}
                          fill={isOverlapped ? 'rgba(180, 35, 24, 0.14)' : style.fill}
                          stroke={isOverlapped ? '#B42318' : style.stroke}
                          strokeWidth={isOverlapped ? 2.5 : 1.5}
                          strokeDasharray={reg.active ? undefined : '5 4'}
                          opacity={reg.active ? 0.85 : 0.45}
                        />
                        <text
                          x={center.x}
                          y={center.y}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="700"
                          fill={isOverlapped ? '#B42318' : style.labelColor}
                        >
                          {reg.name}
                        </text>
                      </g>
                    );
                  })}

                {/* Active Editing Polygon */}
                {editingRegion.vertices.length >= 2 && (
                  <polygon
                    points={toSvgPoints(editingRegion.vertices)}
                    fill={
                      overlapRegions.length > 0
                        ? 'url(#overlapHatch)'
                        : HUB_COLORS[editingRegion.hub].fill
                    }
                    stroke={overlapRegions.length > 0 ? '#B42318' : '#0C291E'}
                    strokeWidth={3}
                  />
                )}

                {/* Draggable Vertex Handles */}
                {editingRegion.vertices.map((v, idx) => {
                  const violatesKasarani =
                    editingRegion.id !== kasaraniRegion.id &&
                    pointInPolygon(v, kasaraniRegion.vertices);
                  return (
                    <g
                      key={idx}
                      onPointerDown={(e) => {
                        if (drawMode) return;
                        e.stopPropagation();
                        (e.currentTarget as SVGGElement).setPointerCapture(e.pointerId);
                        setDraggingVertexIdx(idx);
                      }}
                      className={drawMode ? '' : 'cursor-grab active:cursor-grabbing'}
                    >
                      <circle
                        cx={v.x}
                        cy={v.y}
                        r={12}
                        fill="transparent"
                      />
                      <circle
                        cx={v.x}
                        cy={v.y}
                        r={6.5}
                        fill={violatesKasarani ? '#B42318' : '#FFFFFF'}
                        stroke={violatesKasarani ? '#FFFFFF' : '#0C291E'}
                        strokeWidth={2.5}
                      />
                    </g>
                  );
                })}

                {/* Hubs Markers */}
                {(Object.entries(HUB_COLORS) as [
                  'EcoMint Hub, Ruaka' | 'EcoMint Hub, South B',
                  typeof HUB_COLORS['EcoMint Hub, Ruaka']
                ][]).map(([hubName, meta]) => (
                  <g key={hubName}>
                    <rect
                      x={meta.coords.x - 8}
                      y={meta.coords.y - 8}
                      width="16"
                      height="16"
                      rx="4"
                      fill="#0C291E"
                      stroke="#2EE59D"
                      strokeWidth="2"
                    />
                    <text
                      x={meta.coords.x}
                      y={meta.coords.y + 20}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#0C291E"
                    >
                      {hubName.replace('EcoMint ', '')}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#446155]">
              <span>
                Vertices: <strong className="font-mono text-[#0C291E]">{editingRegion.vertices.length}</strong> · Polygon area cleared for booking:{' '}
                <strong className={overlapRegions.length > 0 ? 'text-[#B42318]' : 'text-[#0D6E48]'}>
                  {overlapRegions.length > 0 ? 'Blocked (overlap)' : 'Valid'}
                </strong>
              </span>
              <span className="font-mono text-[11px] text-[#5A7569]">
                Tip: Drag any corner handle into Kasarani to trigger boundary check
              </span>
            </div>
          </section>

          {/* RIGHT: Hub, Riders (1 Primary), Schedule & Calendar (5 cols) */}
          <div className="xl:col-span-5 space-y-5">
            {/* Name + Destination Hub + Status */}
            <section className="rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#446155] mb-1">
                    Region name
                  </label>
                  <input
                    type="text"
                    value={editingRegion.name}
                    onChange={(e) =>
                      setEditingRegion((prev) =>
                        prev ? {...prev, name: e.target.value} : prev
                      )
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-sm font-bold text-[#0C291E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#446155] mb-1">
                    Destination hub
                  </label>
                  <select
                    value={editingRegion.hub}
                    onChange={(e) =>
                      setEditingRegion((prev) =>
                        prev
                          ? {
                              ...prev,
                              hub: e.target.value as 'EcoMint Hub, Ruaka' | 'EcoMint Hub, South B',
                            }
                          : prev
                      )
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-bold text-[#0C291E]"
                  >
                    <option value="EcoMint Hub, Ruaka">EcoMint Hub, Ruaka (Mint)</option>
                    <option value="EcoMint Hub, South B">EcoMint Hub, South B (Blue)</option>
                  </select>
                </div>
              </div>

              {/* Assign Riders (One Primary) */}
              <div className="border-t border-[#ECE8DD] pt-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#0C291E]">
                    Assign riders (select one primary)
                  </p>
                  <span className="text-[11px] font-mono text-[#5A7569]">
                    {editingRegion.riderIds.length} assigned
                  </span>
                </div>
                <div className="space-y-2">
                  {ADMIN_RIDERS_POOL.map((rider) => {
                    const assigned = editingRegion.riderIds.includes(rider.id);
                    const isPrimary = editingRegion.primaryRiderId === rider.id;
                    return (
                      <div
                        key={rider.id}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                          assigned
                            ? 'bg-[#FAF8F2] border-[#0C291E]/30'
                            : 'bg-white border-[#ECE8DD]'
                        }`}
                      >
                        <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={assigned}
                            onChange={() => {
                              setEditingRegion((prev) => {
                                if (!prev) return prev;
                                if (assigned) {
                                  const nextIds = prev.riderIds.filter((id) => id !== rider.id);
                                  if (nextIds.length === 0) return prev; // Keep at least 1
                                  return {
                                    ...prev,
                                    riderIds: nextIds,
                                    primaryRiderId:
                                      prev.primaryRiderId === rider.id
                                        ? nextIds[0]
                                        : prev.primaryRiderId,
                                  };
                                }
                                return {
                                  ...prev,
                                  riderIds: [...prev.riderIds, rider.id],
                                };
                              });
                            }}
                            className="w-4 h-4 accent-[#0C291E]"
                          />
                          <span className="font-bold text-[#0C291E] truncate">
                            {rider.name}
                          </span>
                          <span className="text-[#5A7569] truncate">{rider.zone}</span>
                        </label>
                        {assigned && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingRegion((prev) =>
                                prev ? {...prev, primaryRiderId: rider.id} : prev
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                              isPrimary
                                ? 'bg-[#2EE59D] text-[#0C291E]'
                                : 'bg-white border border-[#D4CEC2] text-[#446155] hover:border-[#0C291E]'
                            }`}
                          >
                            {isPrimary ? 'Primary rider' : 'Make primary'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Schedule: Weekdays, 9am–5pm Window, Cutoff 15 hours before */}
              <div className="border-t border-[#ECE8DD] pt-4 space-y-3">
                <p className="text-xs font-bold text-[#0C291E]">
                  Collection schedule &amp; booking cutoff
                </p>
                <div className="grid grid-cols-7 gap-1.5">
                  {WEEKDAY_OPTIONS.map((wd) => {
                    const active = editingRegion.weekdays.includes(wd);
                    return (
                      <button
                        key={wd}
                        type="button"
                        onClick={() => {
                          setEditingRegion((prev) => {
                            if (!prev) return prev;
                            const has = prev.weekdays.includes(wd);
                            if (has && prev.weekdays.length === 1) return prev;
                            return {
                              ...prev,
                              weekdays: has
                                ? prev.weekdays.filter((d) => d !== wd)
                                : [...prev.weekdays, wd],
                            };
                          });
                        }}
                        className={`min-h-[38px] rounded-xl text-xs font-bold border transition-colors ${
                          active
                            ? 'bg-[#0C291E] text-white border-[#0C291E]'
                            : 'bg-[#FAF8F2] text-[#446155] border-[#E2DDD0]'
                        }`}
                      >
                        {wd}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3">
                    <span className="text-[#5A7569] block">Collection window</span>
                    <input
                      type="text"
                      value={editingRegion.windowLabel}
                      onChange={(e) =>
                        setEditingRegion((prev) =>
                          prev ? {...prev, windowLabel: e.target.value} : prev
                        )
                      }
                      className="w-full font-bold text-[#0C291E] bg-transparent focus:outline-none mt-0.5"
                    />
                  </div>
                  <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3">
                    <span className="text-[#5A7569] block">Booking cutoff</span>
                    <input
                      type="text"
                      value={editingRegion.cutoffRule}
                      onChange={(e) =>
                        setEditingRegion((prev) =>
                          prev ? {...prev, cutoffRule: e.target.value} : prev
                        )
                      }
                      className="w-full font-bold text-[#0D7A52] bg-transparent focus:outline-none mt-0.5"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Upcoming Collection Calendar (Skip holiday / Add extra day) */}
            <section className="rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0C291E]">
                    Upcoming collection days · Dec 2026
                  </h3>
                  <p className="text-xs text-[#5A7569]">
                    Click any date to skip (public holiday) or add an extra collection day
                  </p>
                </div>
                <Calendar className="w-4 h-4 text-[#0D7A52]" aria-hidden={true} />
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#5A7569]">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {/* Dec 1, 2026 is Tuesday => 1 leading empty cell for Mon */}
                <div />
                {decDays.map(({day, weekday, iso}) => {
                  const ov = editingRegion.overrides.find((o) => o.dateIso === iso);
                  const scheduled = editingRegion.weekdays.includes(weekday);
                  const isSelected = selectedCalendarIso === iso;

                  let cellStyle = 'bg-[#FAF8F2] text-[#446155] border-[#ECE8DD]';
                  if (ov?.type === 'skip') {
                    cellStyle = 'bg-[#FDECEC] text-[#B42318] border-[#F7C6C3] line-through';
                  } else if (ov?.type === 'extra') {
                    cellStyle = 'bg-[#E6F4FE] text-[#0E5A8A] border-[#B6DDFB] font-bold';
                  } else if (scheduled) {
                    cellStyle = 'bg-[#EAF9F1] text-[#0D6E48] border-[#BCEAD5] font-bold';
                  }

                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => {
                        setSelectedCalendarIso(iso);
                        if (ov) setCalendarReason(ov.note);
                        else setCalendarReason(scheduled ? 'Public holiday' : 'Extra overflow day');
                      }}
                      className={`min-h-[38px] rounded-xl border text-xs tabular-nums flex flex-col items-center justify-center transition-colors ${cellStyle} ${
                        isSelected ? 'ring-2 ring-[#0C291E]' : ''
                      }`}
                    >
                      <span>{day}</span>
                      {(scheduled || ov) && (
                        <span className="text-[9px] leading-none">
                          {ov?.type === 'skip'
                            ? 'Skip'
                            : ov?.type === 'extra'
                              ? '+Extra'
                              : 'Run'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selected Date Action Bar */}
              <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3.5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0C291E]">
                    {selectedCalendarIso} ({selectedDayMeta?.weekday}) ·{' '}
                    {selectedOverride?.type === 'skip'
                      ? 'Skipped'
                      : selectedOverride?.type === 'extra'
                        ? 'Extra day added'
                        : isRegularWeekday
                          ? 'Scheduled weekly run'
                          : 'Off-day'}
                  </span>
                </div>
                <input
                  type="text"
                  value={calendarReason}
                  onChange={(e) => setCalendarReason(e.target.value)}
                  placeholder="Holiday or overflow reason..."
                  className="w-full h-9 px-3 rounded-lg bg-white border border-[#D4CEC2] text-xs text-[#0C291E]"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDateOverride(
                        selectedCalendarIso,
                        'skip',
                        calendarReason || 'Skipped · Public holiday'
                      )
                    }
                    className="min-h-[34px] px-3 rounded-lg bg-[#FDECEC] border border-[#F7C6C3] text-[#B42318] font-bold"
                  >
                    Skip (Public holiday)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDateOverride(
                        selectedCalendarIso,
                        'extra',
                        calendarReason || 'Extra collection day'
                      )
                    }
                    className="min-h-[34px] px-3 rounded-lg bg-[#E6F4FE] border border-[#B6DDFB] text-[#0E5A8A] font-bold"
                  >
                    + Add extra day
                  </button>
                  {selectedOverride && (
                    <button
                      type="button"
                      onClick={() => setDateOverride(selectedCalendarIso, 'default')}
                      className="min-h-[34px] px-3 rounded-lg bg-white border border-[#D4CEC2] text-[#446155] font-semibold"
                    >
                      Restore default
                    </button>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  // Default Regions Directory + Nairobi Polygon Map View
  const selectedRegion =
    regions.find((r) => r.id === selectedRegionId) ?? regions[0];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0C291E]">
            Nairobi collection regions &amp; hub boundaries
          </h2>
          <p className="text-xs text-[#5A7569] mt-0.5">
            Polygons coloured by destination hub · Schedules enforce 9 am–5 pm window and 15-hour booking cutoff
          </p>
        </div>
        <button
          type="button"
          onClick={startNewRegion}
          className="min-h-[42px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#163D2E] whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden={true} />
          <span>New region</span>
        </button>
      </div>

      {saveToast && (
        <div
          role="status"
          className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-3 flex items-center justify-between gap-3 text-xs font-bold text-[#0D6E48]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {saveToast}
          </span>
          <button type="button" onClick={() => setSaveToast(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Map + Regions List Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Nairobi Interactive Map */}
        <section className="xl:col-span-6 rounded-2xl bg-white border border-[#E2DDD0] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#0C291E]">
              Nairobi hub coverage map
            </h3>
            <div className="flex items-center gap-4 text-xs text-[#446155]">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#2EE59D] border border-[#0D7A52] inline-block" />
                Ruaka Hub
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#0E5A8A]/40 border border-[#0E5A8A] inline-block" />
                South B Hub
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF8F2] overflow-hidden">
            <svg viewBox="0 0 680 440" className="w-full h-auto block">
              <rect width="680" height="440" fill="#FAF8F2" />
              <g stroke="#E7E2D6" strokeWidth="1">
                <line x1="0" y1="110" x2="680" y2="110" />
                <line x1="0" y1="220" x2="680" y2="220" />
                <line x1="0" y1="330" x2="680" y2="330" />
                <line x1="170" y1="0" x2="170" y2="440" />
                <line x1="340" y1="0" x2="340" y2="440" />
                <line x1="510" y1="0" x2="510" y2="440" />
              </g>
              <g fill="none" stroke="#D7D1C2" strokeWidth="4" strokeLinecap="round">
                <path d="M 35 160 Q 210 175 335 245 T 640 410" />
                <path d="M 80 35 Q 200 105 315 225" />
                <path d="M 325 220 Q 430 140 605 32" />
                <path d="M 65 280 Q 190 258 320 242" />
              </g>

              {regions.map((reg) => {
                const style = HUB_COLORS[reg.hub];
                const isSel = reg.id === selectedRegion.id;
                const center = polygonCentroid(reg.vertices);
                return (
                  <g
                    key={reg.id}
                    onClick={() => setSelectedRegionId(reg.id)}
                    className="cursor-pointer"
                  >
                    <polygon
                      points={toSvgPoints(reg.vertices)}
                      fill={style.fill}
                      stroke={isSel ? '#0C291E' : style.stroke}
                      strokeWidth={isSel ? 3 : 1.75}
                      strokeDasharray={reg.active ? undefined : '5 4'}
                      opacity={reg.active ? 1 : 0.45}
                    />
                    <text
                      x={center.x}
                      y={center.y - 4}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="700"
                      fill={style.labelColor}
                    >
                      {reg.name}
                    </text>
                    <text
                      x={center.x}
                      y={center.y + 11}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="monospace"
                      fill="#446155"
                    >
                      {reg.weekdays.join('/')} · {reg.riderIds.length} riders
                    </text>
                  </g>
                );
              })}

              {(Object.entries(HUB_COLORS) as [
                'EcoMint Hub, Ruaka' | 'EcoMint Hub, South B',
                typeof HUB_COLORS['EcoMint Hub, Ruaka']
              ][]).map(([hubName, meta]) => (
                <g key={hubName}>
                  <rect
                    x={meta.coords.x - 8}
                    y={meta.coords.y - 8}
                    width="16"
                    height="16"
                    rx="4"
                    fill="#0C291E"
                    stroke="#2EE59D"
                    strokeWidth="2"
                  />
                  <text
                    x={meta.coords.x}
                    y={meta.coords.y + 20}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#0C291E"
                  >
                    {hubName.replace('EcoMint ', '')}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#0C291E]">
                Selected: {selectedRegion.name} · {selectedRegion.hub}
              </p>
              <p className="text-xs text-[#5A7569] mt-0.5">
                {selectedRegion.weekdays.join(', ')} ({selectedRegion.windowLabel}) · Cutoff: {selectedRegion.cutoffRule} ·{' '}
                {selectedRegion.overrides.length} calendar overrides
              </p>
            </div>
            <button
              type="button"
              onClick={() => startEditingRegion(selectedRegion)}
              className="min-h-[38px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden={true} />
              <span>Edit region &amp; calendar</span>
            </button>
          </div>
        </section>

        {/* Regions Table (Name, Hub, Riders, Collection Days, Active Toggle) */}
        <section className="xl:col-span-6 rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                  <th className="py-3.5 px-4">Region</th>
                  <th className="py-3.5 px-4">Hub</th>
                  <th className="py-3.5 px-4">Riders</th>
                  <th className="py-3.5 px-4">Collection days</th>
                  <th className="py-3.5 px-4 text-center">Active</th>
                  <th className="py-3.5 px-4 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DD] text-xs">
                {regions.map((r) => {
                  const primary = ADMIN_RIDERS_POOL.find((rd) => rd.id === r.primaryRiderId);
                  const isSel = r.id === selectedRegion.id;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedRegionId(r.id)}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-[#EAF9F1]/45' : 'hover:bg-[#FAF8F2]'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-sm text-[#0C291E]">{r.name}</p>
                        <p className="text-[#5A7569] tabular-nums">{r.activeMinters} Minters</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`font-semibold ${
                            r.hub === 'EcoMint Hub, Ruaka'
                              ? 'text-[#0D7A52]'
                              : 'text-[#0E5A8A]'
                          }`}
                        >
                          {r.hub.replace('EcoMint ', '')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#0C291E]">
                          {primary?.name ?? 'Unassigned'}
                        </p>
                        <p className="text-[#5A7569]">
                          Primary{r.riderIds.length > 1 ? ` + ${r.riderIds.length - 1}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#0C291E]">{r.weekdays.join(', ')}</p>
                        <p className="text-[#5A7569]">{r.windowLabel}</p>
                      </td>
                      <td
                        className="py-3.5 px-4 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          role="switch"
                          aria-checked={r.active}
                          aria-label={`Toggle ${r.name} active`}
                          onClick={() => handleToggleActive(r.id)}
                          className={`inline-flex items-center w-11 h-6 rounded-full p-0.5 transition-colors ${
                            r.active ? 'bg-[#0D7A52]' : 'bg-[#D4CEC2]'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full bg-white transition-transform ${
                              r.active ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </td>
                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => startEditingRegion(r)}
                          className="min-h-[34px] px-3 rounded-lg bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-bold text-[#0C291E] hover:bg-[#F2EFE6]"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

// ============================================================================
// 3. TRIPS DISPATCH & DETAIL (UPCOMING & LIVE, STOPS MAP, REASSIGN, MOVE PICKUP)
// ============================================================================

export function AdminTripsWorkspace({
  trips,
  pickups,
  onReassignTrip,
  onMovePickupToTrip,
  onOpenApprovalsForTrip,
}: {
  trips: AdminTripRecord[];
  pickups: AdminPickupRecord[];
  onReassignTrip: (tripId: string, newRiderName: string, newRiderPhone: string) => void;
  onMovePickupToTrip: (pickupId: string, targetTripId: string) => void;
  onOpenApprovalsForTrip: (tripId: string) => void;
}) {
  const [filterMode, setFilterMode] = useState<'all' | 'live' | 'upcoming' | 'settled'>('all');
  const [selectedTripId, setSelectedTripId] = useState<string>(trips[0]?.id ?? 'TRIP-1204');
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [reassignRiderId, setReassignRiderId] = useState<string>('r-grace');
  const [movingPickupId, setMovingPickupId] = useState<string | null>(null);
  const [moveTargetTripId, setMoveTargetTripId] = useState<string>('');
  const [actionToast, setActionToast] = useState<string | null>(null);

  const visibleTrips = useMemo(() => {
    return trips.filter((t) => {
      const state = t.tripState ?? (t.tripFeePaid ? 'settled' : 'live');
      if (filterMode !== 'all' && state !== filterMode) return false;
      return true;
    });
  }, [trips, filterMode]);

  const activeTrip =
    trips.find((t) => t.id === selectedTripId) ?? visibleTrips[0] ?? trips[0];

  const tripStops = useMemo(
    () =>
      pickups.filter(
        (p) => p.tripId === activeTrip?.id && p.itemStatus !== 'Cancelled'
      ),
    [pickups, activeTrip]
  );

  // Deterministic stop pins across the map if a pickup doesn't specify coordinates
  const stopCoords = useMemo(() => {
    return tripStops.map((p, idx) => {
      if (p.mapPos) return p.mapPos;
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      return {
        x: 150 + col * 165 + ((idx * 29) % 45),
        y: 110 + row * 105 + ((idx * 17) % 35),
      };
    });
  }, [tripStops]);

  const riderPin = activeTrip?.riderCoords ?? {x: 345, y: 205};
  const hubCoord =
    activeTrip?.hub === 'EcoMint Hub, South B'
      ? HUB_COLORS['EcoMint Hub, South B'].coords
      : HUB_COLORS['EcoMint Hub, Ruaka'].coords;

  const pct = activeTrip
    ? Math.round((activeTrip.completedStops / Math.max(1, activeTrip.totalStops)) * 100)
    : 0;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0C291E]">
            Live &amp; upcoming collection trips
          </h2>
          <p className="text-xs text-[#5A7569] mt-0.5">
            Track active rider routes, inspect stop progress, reassign a whole trip, or move individual pickups
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white border border-[#E2DDD0]">
          {(
            [
              {id: 'all', label: 'All trips'},
              {id: 'live', label: 'Live now'},
              {id: 'upcoming', label: 'Upcoming'},
              {id: 'settled', label: 'Settled'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                filterMode === tab.id
                  ? 'bg-[#0C291E] text-white'
                  : 'text-[#446155] hover:text-[#0C291E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {actionToast && (
        <div
          role="status"
          className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-3 flex items-center justify-between gap-3 text-xs font-bold text-[#0D6E48]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {actionToast}
          </span>
          <button type="button" onClick={() => setActionToast(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: Trips Selector List (4 cols) */}
        <section className="xl:col-span-4 space-y-3">
          {visibleTrips.map((t) => {
            const isSel = t.id === activeTrip?.id;
            const state = t.tripState ?? (t.tripFeePaid ? 'settled' : 'live');
            const progressPct = Math.round((t.completedStops / Math.max(1, t.totalStops)) * 100);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTripId(t.id);
                  setSelectedStopId(null);
                  setMovingPickupId(null);
                }}
                className={`w-full text-left rounded-2xl border p-4 space-y-2.5 transition-colors ${
                  isSel
                    ? 'bg-white border-[#0C291E] ring-1 ring-[#0C291E]'
                    : 'bg-white border-[#E2DDD0] hover:border-[#0C291E]/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#0C291E]">{t.id}</span>
                  <span
                    className={`font-bold ${
                      state === 'live'
                        ? 'text-[#0D7A52]'
                        : state === 'upcoming'
                          ? 'text-[#0E5A8A]'
                          : 'text-[#5A7569]'
                    }`}
                  >
                    {state === 'live'
                      ? 'Live route'
                      : state === 'upcoming'
                        ? 'Upcoming'
                        : 'Settled'}
                  </span>
                </div>
                <div>
                  <p className="font-display text-base font-bold text-[#0C291E]">
                    {t.region} · {t.date}
                  </p>
                  <p className="text-xs text-[#446155] mt-0.5">
                    {t.riderName} · {t.hub.replace('EcoMint ', '')}
                  </p>
                </div>
                <div className="h-2 rounded-full bg-[#ECE8DD] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      state === 'upcoming' ? 'bg-[#0E5A8A]' : 'bg-[#2EE59D]'
                    }`}
                    style={{width: `${Math.max(state === 'upcoming' ? 8 : 0, progressPct)}%`}}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#5A7569] font-mono tabular-nums">
                  <span>
                    {t.completedStops}/{t.totalStops} stops
                  </span>
                  <span>
                    {t.kgCollected.toFixed(1)} kg · {t.distanceKm.toFixed(1)} km
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* RIGHT: Detailed Trip View with Stops Map + Reassign + Move Individual Pickups (8 cols) */}
        {activeTrip && (
          <div className="xl:col-span-8 space-y-6">
            {/* Trip Progress & Reassign Header Card */}
            <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold text-[#0D7A52]">
                    {activeTrip.id} · {activeTrip.date} · {activeTrip.hub}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#0C291E] mt-0.5">
                    {activeTrip.region} — {activeTrip.riderName}
                  </h3>
                  <p className="text-xs text-[#446155] mt-1 flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-[#0D7A52]" aria-hidden={true} />
                    <span>
                      {activeTrip.riderLocationLabel ??
                        (activeTrip.tripState === 'upcoming'
                          ? `Scheduled departure 8:45 am from ${activeTrip.hub}`
                          : 'Limuru Rd · 350 m from final stop · Returning to Ruaka Hub')}
                    </span>
                  </p>
                </div>

                {activeTrip.tripState !== 'upcoming' && (
                  <button
                    type="button"
                    onClick={() => onOpenApprovalsForTrip(activeTrip.id)}
                    className="min-h-[40px] px-4 rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] text-xs font-bold text-[#0D6E48] whitespace-nowrap"
                  >
                    Open Payout Approvals →
                  </button>
                )}
              </div>

              {/* Progress Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3">
                  <span className="text-xs text-[#5A7569]">Stops progress</span>
                  <p className="font-mono text-base font-bold text-[#0C291E] tabular-nums mt-0.5">
                    {activeTrip.completedStops} / {activeTrip.totalStops} ({pct}%)
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3">
                  <span className="text-xs text-[#5A7569]">Weight weighed</span>
                  <p className="font-mono text-base font-bold text-[#0C291E] tabular-nums mt-0.5">
                    {activeTrip.kgCollected.toFixed(1)} kg
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3">
                  <span className="text-xs text-[#5A7569]">Route distance</span>
                  <p className="font-mono text-base font-bold text-[#0C291E] tabular-nums mt-0.5">
                    {activeTrip.distanceKm.toFixed(1)} km
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3">
                  <span className="text-xs text-[#5A7569]">Rider trip fee</span>
                  <p className="font-mono text-base font-bold text-[#0D6E48] tabular-nums mt-0.5">
                    KES {activeTrip.tripFeeKes.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Reassign Whole Trip Bar */}
              <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs">
                  <Truck className="w-4 h-4 text-[#0C291E] shrink-0" aria-hidden={true} />
                  <div>
                    <p className="font-bold text-[#0C291E]">Reassign entire trip</p>
                    <p className="text-[#5A7569]">
                      Transfers route manifest, digital scale log &amp; trip fee to another verified rider
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Select replacement rider"
                    value={reassignRiderId}
                    onChange={(e) => setReassignRiderId(e.target.value)}
                    className="h-9 px-3 rounded-lg bg-white border border-[#D4CEC2] text-xs font-bold text-[#0C291E]"
                  >
                    {ADMIN_RIDERS_POOL.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.zone})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const target = ADMIN_RIDERS_POOL.find((r) => r.id === reassignRiderId);
                      if (!target) return;
                      onReassignTrip(activeTrip.id, target.name, target.phone);
                      setActionToast(
                        `${activeTrip.id} reassigned to ${target.name} (${target.phone}).`
                      );
                    }}
                    className="min-h-[36px] px-3.5 rounded-lg bg-[#0C291E] text-white text-xs font-bold whitespace-nowrap"
                  >
                    Reassign trip
                  </button>
                </div>
              </div>

              {/* Interactive Stops & Live Rider Location Map */}
              <div className="rounded-xl border border-[#E2DDD0] bg-[#FAF8F2] overflow-hidden">
                <svg viewBox="0 0 680 340" className="w-full h-auto block">
                  <rect width="680" height="340" fill="#FAF8F2" />
                  <g stroke="#E7E2D6" strokeWidth="1">
                    <line x1="0" y1="85" x2="680" y2="85" />
                    <line x1="0" y1="170" x2="680" y2="170" />
                    <line x1="0" y1="255" x2="680" y2="255" />
                    <line x1="170" y1="0" x2="170" y2="340" />
                    <line x1="340" y1="0" x2="340" y2="340" />
                    <line x1="510" y1="0" x2="510" y2="340" />
                  </g>

                  {/* Corridor roads */}
                  <g fill="none" stroke="#DCD5C7" strokeWidth="4" strokeLinecap="round">
                    <path d="M 40 130 Q 220 155 360 205 T 640 315" />
                    <path d="M 105 28 Q 250 110 385 215" />
                  </g>

                  {/* Route polyline connecting Hub -> Stops */}
                  {stopCoords.length > 0 && (
                    <polyline
                      fill="none"
                      stroke="#0D7A52"
                      strokeWidth="2.5"
                      strokeDasharray="6 5"
                      points={`${hubCoord.x},${Math.min(290, hubCoord.y)} ${stopCoords
                        .map((c) => `${c.x},${c.y}`)
                        .join(' ')}`}
                    />
                  )}

                  {/* Hub Base Marker */}
                  <g>
                    <rect
                      x={hubCoord.x - 10}
                      y={Math.min(290, hubCoord.y) - 10}
                      width="20"
                      height="20"
                      rx="5"
                      fill="#0C291E"
                      stroke="#2EE59D"
                      strokeWidth="2"
                    />
                    <text
                      x={hubCoord.x}
                      y={Math.min(290, hubCoord.y) + 24}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#0C291E"
                    >
                      {activeTrip.hub.replace('EcoMint ', '')}
                    </text>
                  </g>

                  {/* Numbered Stop Pins */}
                  {tripStops.map((stop, idx) => {
                    const pos = stopCoords[idx];
                    const isSel = selectedStopId === stop.id;
                    const fill =
                      stop.itemStatus === 'Booked'
                        ? '#0E5A8A'
                        : !stop.clean
                          ? '#F5B700'
                          : '#0D7A52';
                    return (
                      <g
                        key={stop.id}
                        onClick={() => setSelectedStopId(stop.id)}
                        className="cursor-pointer"
                      >
                        {isSel && (
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r="18"
                            fill="rgba(12, 41, 30, 0.14)"
                          />
                        )}
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r="12"
                          fill={fill}
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                        />
                        <text
                          x={pos.x}
                          y={pos.y + 4}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="700"
                          fill={stop.clean || stop.itemStatus === 'Booked' ? '#FFFFFF' : '#0C291E'}
                        >
                          {idx + 1}
                        </text>
                        <text
                          x={pos.x}
                          y={pos.y + 23}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill="#0C291E"
                        >
                          {stop.minterName.split(' ')[0]} ({stop.id})
                        </text>
                      </g>
                    );
                  })}

                  {/* Rider Live GPS Marker */}
                  <g>
                    <circle
                      cx={riderPin.x}
                      cy={riderPin.y}
                      r="16"
                      fill="rgba(46, 229, 157, 0.25)"
                    />
                    <circle
                      cx={riderPin.x}
                      cy={riderPin.y}
                      r="9"
                      fill="#2EE59D"
                      stroke="#0C291E"
                      strokeWidth="2.5"
                    />
                    <rect
                      x={riderPin.x + 12}
                      y={riderPin.y - 12}
                      width="118"
                      height="22"
                      rx="6"
                      fill="#0C291E"
                    />
                    <text
                      x={riderPin.x + 20}
                      y={riderPin.y + 2}
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#2EE59D"
                    >
                      {activeTrip.riderName} (GPS)
                    </text>
                  </g>
                </svg>
              </div>
            </section>

            {/* Stops Table with "Move individual pickup to another rider" */}
            <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#ECE8DD] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-[#0C291E]">
                    Pickups on {activeTrip.id} ({tripStops.length} assigned)
                  </h4>
                  <p className="text-xs text-[#5A7569]">
                    Move individual uncollected or overflow pickups to another rider&apos;s trip
                  </p>
                </div>
              </div>

              {tripStops.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#5A7569]">
                  No active pickups assigned to {activeTrip.id}. Move pickups here or inspect settled records.
                </div>
              ) : (
                <div className="divide-y divide-[#ECE8DD]">
                  {tripStops.map((stop, idx) => {
                    const isMoving = movingPickupId === stop.id;
                    const amt = stop.items.reduce((s, i) => s + i.amountKes, 0);
                    const otherTrips = trips.filter((t) => t.id !== activeTrip.id);
                    return (
                      <div
                        key={stop.id}
                        className={`p-4 px-6 flex flex-wrap items-center justify-between gap-4 ${
                          selectedStopId === stop.id ? 'bg-[#EAF9F1]/45' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="w-7 h-7 rounded-full bg-[#0C291E] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#0C291E]">
                              {stop.id} · {stop.minterName}
                            </p>
                            <p className="text-xs text-[#5A7569]">
                              {stop.neighbourhood} · {stop.timeWindow} · KES{' '}
                              {amt.toLocaleString()}
                            </p>
                          </div>
                        </div>

                        {isMoving ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Move ${stop.id} to another trip/rider`}
                              value={moveTargetTripId || otherTrips[0]?.id || ''}
                              onChange={(e) => setMoveTargetTripId(e.target.value)}
                              className="h-9 px-3 rounded-lg bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-bold text-[#0C291E]"
                            >
                              {otherTrips.map((ot) => (
                                <option key={ot.id} value={ot.id}>
                                  {ot.riderName} · {ot.id} ({ot.region} · {ot.date})
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                const targetId = moveTargetTripId || otherTrips[0]?.id;
                                if (!targetId) return;
                                const targetTrip = trips.find((t) => t.id === targetId);
                                onMovePickupToTrip(stop.id, targetId);
                                setMovingPickupId(null);
                                setActionToast(
                                  `Moved ${stop.id} (${stop.minterName}) to ${targetTrip?.riderName ?? targetId} on ${targetId}.`
                                );
                              }}
                              className="min-h-[36px] px-3 rounded-lg bg-[#2EE59D] text-[#0C291E] text-xs font-bold"
                            >
                              Confirm move
                            </button>
                            <button
                              type="button"
                              onClick={() => setMovingPickupId(null)}
                              className="min-h-[36px] px-2.5 rounded-lg border border-[#D4CEC2] text-xs font-semibold text-[#446155]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setMovingPickupId(stop.id);
                              setMoveTargetTripId(otherTrips[0]?.id ?? '');
                            }}
                            className="min-h-[36px] px-3 rounded-lg bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-bold text-[#0C291E] hover:bg-[#F2EFE6] flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden={true} />
                            <span>Move to another rider</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 4. PICKUPS SEARCH & FULL TIMELINE DETAIL (CHANGE HUB, CANCEL PICKUP)
// ============================================================================

export function AdminPickupsSearchWorkspace({
  pickups,
  onChangePickupHub,
  onCancelPickup,
  onOpenPayoutReviewDrawer,
}: {
  pickups: AdminPickupRecord[];
  onChangePickupHub: (
    pickupId: string,
    newHub: 'EcoMint Hub, Ruaka' | 'EcoMint Hub, South B',
    note: string
  ) => void;
  onCancelPickup: (pickupId: string, reason: string) => void;
  onOpenPayoutReviewDrawer: (pickupId: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [itemStatusFilter, setItemStatusFilter] = useState('all');
  const [moneyStatusFilter, setMoneyStatusFilter] = useState('all');
  const [detailPickupId, setDetailPickupId] = useState<string | null>(null);

  // Action states inside detail drawer
  const [targetHub, setTargetHub] = useState<'EcoMint Hub, Ruaka' | 'EcoMint Hub, South B'>(
    'EcoMint Hub, South B'
  );
  const [hubChangeNote, setHubChangeNote] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const deriveItemStatus = (p: AdminPickupRecord): ItemCustodyStatus => {
    if (p.itemStatus) return p.itemStatus;
    if (p.decisionStatus === 'rejected') return 'Cancelled';
    if (!p.clean) return 'Flagged';
    if (p.decisionStatus === 'paid') return 'Graded';
    return 'At Hub';
  };

  const deriveMoneyStatus = (p: AdminPickupRecord): MoneyPayoutStatus => {
    if (p.moneyStatus) return p.moneyStatus;
    if (p.decisionStatus === 'paid') return 'Paid';
    if (p.decisionStatus === 'held') return 'On hold';
    if (p.decisionStatus === 'rejected') return 'Voided';
    return 'Pending approval';
  };

  const filteredPickups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pickups.filter((p) => {
      const iStatus = deriveItemStatus(p);
      const mStatus = deriveMoneyStatus(p);
      if (regionFilter !== 'all' && p.region !== regionFilter) return false;
      if (itemStatusFilter !== 'all' && iStatus !== itemStatusFilter) return false;
      if (moneyStatusFilter !== 'all' && mStatus !== moneyStatusFilter) return false;
      if (q) {
        const hit =
          p.id.toLowerCase().includes(q) ||
          p.minterName.toLowerCase().includes(q) ||
          p.minterPhone.toLowerCase().includes(q) ||
          p.tripId.toLowerCase().includes(q) ||
          p.region.toLowerCase().includes(q) ||
          p.items.some((it) => it.tag.toLowerCase().includes(q) || it.name.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [pickups, query, regionFilter, itemStatusFilter, moneyStatusFilter]);

  const activePickup = pickups.find((p) => p.id === detailPickupId) ?? null;

  const openDetail = (p: AdminPickupRecord) => {
    setDetailPickupId(p.id);
    setTargetHub(
      p.hub === 'EcoMint Hub, Ruaka' ? 'EcoMint Hub, South B' : 'EcoMint Hub, Ruaka'
    );
    setHubChangeNote('');
    setShowCancelForm(false);
    setCancelReason('');
    setCancelError(null);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0C291E]">
            Pickups search &amp; custody lookup
          </h2>
          <p className="text-xs text-[#5A7569] mt-0.5">
            Search any booking by reference, Minter, phone, or QR tag · Inspect full timeline, change hub, or cancel pickup
          </p>
        </div>
        <span className="font-mono text-xs font-bold text-[#0D7A52] tabular-nums">
          {filteredPickups.length} of {pickups.length} pickups
        </span>
      </div>

      {toastMsg && (
        <div
          role="status"
          className="rounded-2xl bg-[#EAF9F1] border border-[#BCEAD5] px-5 py-3 flex items-center justify-between gap-3 text-xs font-bold text-[#0D6E48]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {toastMsg}
          </span>
          <button type="button" onClick={() => setToastMsg(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Multi-Facet Filter Bar */}
      <section className="rounded-2xl bg-white border border-[#E2DDD0] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative">
          <Search
            className="w-4 h-4 text-[#5A7569] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden={true}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search EM-1035, Minter, +254..., or ECM-TG-..."
            className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-medium text-[#0C291E]"
          />
        </div>

        <select
          aria-label="Filter by region"
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="md:col-span-2 h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
        >
          <option value="all">All regions</option>
          {Array.from(new Set(pickups.map((p) => p.region))).map((reg) => (
            <option key={reg} value={reg}>
              {reg}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by item status"
          value={itemStatusFilter}
          onChange={(e) => setItemStatusFilter(e.target.value)}
          className="md:col-span-2 h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
        >
          <option value="all">All item statuses</option>
          <option value="Booked">Booked</option>
          <option value="Collected">Collected</option>
          <option value="At Hub">At Hub</option>
          <option value="Flagged">Flagged</option>
          <option value="Graded">Graded</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <select
          aria-label="Filter by money status"
          value={moneyStatusFilter}
          onChange={(e) => setMoneyStatusFilter(e.target.value)}
          className="md:col-span-3 h-10 px-3 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-semibold text-[#0C291E]"
        >
          <option value="all">All money statuses</option>
          <option value="Awaiting weigh">Awaiting weigh</option>
          <option value="Pending approval">Pending approval</option>
          <option value="On hold">On hold</option>
          <option value="Paid">Paid</option>
          <option value="Voided">Voided</option>
        </select>
      </section>

      {/* Pickups Table: Reference, Minter, Region, Collection Day, Both Statuses, Amount */}
      <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                <th className="py-3.5 px-5">Reference</th>
                <th className="py-3.5 px-5">Minter</th>
                <th className="py-3.5 px-5">Region</th>
                <th className="py-3.5 px-5">Collection day</th>
                <th className="py-3.5 px-5">Item status</th>
                <th className="py-3.5 px-5">Money status</th>
                <th className="py-3.5 px-5 text-right">Amount</th>
                <th className="py-3.5 px-5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DD] text-xs">
              {filteredPickups.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#5A7569]">
                    No pickups match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredPickups.map((p) => {
                  const iStatus = deriveItemStatus(p);
                  const mStatus = deriveMoneyStatus(p);
                  const amt = p.items.reduce((s, i) => s + i.amountKes, 0);

                  return (
                    <tr
                      key={p.id}
                      onClick={() => openDetail(p)}
                      className="hover:bg-[#FAF8F2] cursor-pointer transition-colors"
                    >
                      <td className="py-4 px-5 font-mono font-bold text-[#0C291E]">
                        {p.id}
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-bold text-sm text-[#0C291E]">{p.minterName}</p>
                        <p className="font-mono text-[#5A7569]">
                          {p.minterPhone}
                          {p.sharedPhoneCount > 1 ? ' · Shared line' : ''}
                        </p>
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-semibold text-[#0C291E]">{p.region}</p>
                        <p className="text-[#5A7569]">{p.hub.replace('EcoMint ', '')}</p>
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-semibold text-[#0C291E]">{p.date}</p>
                        <p className="text-[#5A7569]">{p.timeWindow}</p>
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`font-bold ${
                            iStatus === 'Cancelled'
                              ? 'text-[#B42318]'
                              : iStatus === 'Flagged'
                                ? 'text-[#8C5200]'
                                : iStatus === 'Booked'
                                  ? 'text-[#0E5A8A]'
                                  : 'text-[#0D6E48]'
                          }`}
                        >
                          {iStatus}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`font-bold ${
                            mStatus === 'Paid'
                              ? 'text-[#0D6E48]'
                              : mStatus === 'On hold'
                                ? 'text-[#8C5200]'
                                : mStatus === 'Voided'
                                  ? 'text-[#B42318]'
                                  : 'text-[#446155]'
                          }`}
                        >
                          {mStatus}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right font-mono text-sm font-bold text-[#0C291E] tabular-nums">
                        KES {amt.toLocaleString()}
                      </td>
                      <td
                        className="py-4 px-5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openDetail(p)}
                          className="min-h-[34px] px-3 rounded-lg bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-bold text-[#0C291E] hover:bg-[#F2EFE6]"
                        >
                          View detail
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pickup Detail Slide-Over Drawer (Timeline + Change Hub + Cancel) */}
      {activePickup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pickup-lookup-drawer-title"
          className="fixed inset-0 z-50 bg-[#0C291E]/55 flex justify-end"
        >
          <div className="w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E2DDD0] flex flex-col">
            <div className="px-6 py-5 border-b border-[#ECE8DD] flex items-start justify-between gap-4 sticky top-0 bg-white z-10">
              <div>
                <p className="font-mono text-xs font-bold text-[#0D7A52]">
                  {activePickup.id} · {activePickup.tripId} · {activePickup.date}
                </p>
                <h3
                  id="pickup-lookup-drawer-title"
                  className="font-display text-2xl font-bold text-[#0C291E] mt-0.5"
                >
                  {activePickup.minterName} — KES{' '}
                  {activePickup.items
                    .reduce((s, i) => s + i.amountKes, 0)
                    .toLocaleString()}
                </h3>
                <p className="text-xs text-[#446155] mt-0.5">
                  {activePickup.neighbourhood} · {activePickup.hub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailPickupId(null)}
                aria-label="Close pickup detail"
                className="w-10 h-10 rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] flex items-center justify-center text-[#0C291E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              {/* Dual Statuses & Minter Phone Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3.5">
                  <p className="text-xs text-[#5A7569]">Item status</p>
                  <p className="text-sm font-bold text-[#0C291E] mt-0.5">
                    {deriveItemStatus(activePickup)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3.5">
                  <p className="text-xs text-[#5A7569]">Money status</p>
                  <p className="text-sm font-bold text-[#0D7A52] mt-0.5">
                    {deriveMoneyStatus(activePickup)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3.5">
                  <p className="text-xs text-[#5A7569]">M-Pesa number</p>
                  <p className="font-mono text-xs font-bold text-[#0C291E] mt-1">
                    {activePickup.minterPhone}
                  </p>
                </div>
              </div>

              {/* Items List */}
              <div className="rounded-xl border border-[#E2DDD0] overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] font-semibold text-[#446155]">
                      <th className="py-2.5 px-4">Item &amp; Tag</th>
                      <th className="py-2.5 px-4 text-right">Weight</th>
                      <th className="py-2.5 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE8DD]">
                    {activePickup.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#0C291E]">{item.name}</p>
                          <p className="font-mono text-[11px] text-[#5A7569]">{item.tag}</p>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {item.hubKg > 0 ? `${item.hubKg.toFixed(2)} kg` : `${item.riderKg.toFixed(2)} kg (est)`}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-[#0C291E] tabular-nums">
                          KES {item.amountKes.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Full Chronological Timeline */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[#0C291E]">
                  Full custody &amp; payout timeline
                </h4>
                <div className="space-y-2.5">
                  {activePickup.timeline.map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-3.5 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${
                            step.tone === 'err'
                              ? 'bg-[#B42318]'
                              : step.tone === 'warn'
                                ? 'bg-[#F5B700]'
                                : 'bg-[#0D7A52]'
                          }`}
                        />
                        <div>
                          <p className="font-bold text-[#0C291E]">{step.label}</p>
                          <p className="text-[#446155] mt-0.5">
                            {step.actor} · {step.note}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-[#5A7569] shrink-0">
                        {step.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions: Change Hub & Cancel Pickup */}
              <div className="border-t border-[#ECE8DD] pt-5 space-y-4">
                <h4 className="text-sm font-bold text-[#0C291E]">Admin pickup actions</h4>

                {/* Change Hub Action */}
                <div className="rounded-xl bg-[#FAF8F2] border border-[#E2DDD0] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#0C291E] flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-[#0D7A52]" aria-hidden={true} />
                      Reassign destination hub
                    </span>
                    <span className="text-[#5A7569]">Current: {activePickup.hub}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      aria-label="Destination hub"
                      value={targetHub}
                      onChange={(e) =>
                        setTargetHub(
                          e.target.value as 'EcoMint Hub, Ruaka' | 'EcoMint Hub, South B'
                        )
                      }
                      className="h-10 px-3 rounded-xl bg-white border border-[#D4CEC2] text-xs font-bold text-[#0C291E]"
                    >
                      <option value="EcoMint Hub, Ruaka">EcoMint Hub, Ruaka</option>
                      <option value="EcoMint Hub, South B">EcoMint Hub, South B</option>
                    </select>
                    <input
                      type="text"
                      value={hubChangeNote}
                      onChange={(e) => setHubChangeNote(e.target.value)}
                      placeholder="Optional routing reason..."
                      className="h-10 px-3 rounded-xl bg-white border border-[#D4CEC2] text-xs text-[#0C291E]"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={activePickup.hub === targetHub || deriveItemStatus(activePickup) === 'Cancelled'}
                      onClick={() => {
                        onChangePickupHub(
                          activePickup.id,
                          targetHub,
                          hubChangeNote.trim() || `Routed to ${targetHub} by Admin`
                        );
                        setToastMsg(`${activePickup.id} destination hub changed to ${targetHub}.`);
                        setHubChangeNote('');
                      }}
                      className="min-h-[38px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-bold disabled:opacity-45"
                    >
                      Change hub
                    </button>

                    {deriveItemStatus(activePickup) !== 'Cancelled' &&
                      deriveItemStatus(activePickup) !== 'Booked' && (
                        <button
                          type="button"
                          onClick={() => {
                            setDetailPickupId(null);
                            onOpenPayoutReviewDrawer(activePickup.id);
                          }}
                          className="min-h-[38px] px-3.5 rounded-xl bg-[#EAF9F1] border border-[#BCEAD5] text-xs font-bold text-[#0D6E48]"
                        >
                          Open payout review drawer →
                        </button>
                      )}
                  </div>
                </div>

                {/* Cancel Pickup Action */}
                {deriveItemStatus(activePickup) !== 'Cancelled' && (
                  <div className="rounded-xl border border-[#F7C6C3] bg-[#FDECEC]/60 p-4 space-y-3">
                    {!showCancelForm ? (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs">
                          <p className="font-bold text-[#B42318]">Cancel pickup booking</p>
                          <p className="text-[#7A1B14]">
                            Removes from active rider route and voids M-Pesa payout reservation
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowCancelForm(true)}
                          className="min-h-[38px] px-4 rounded-xl bg-[#B42318] text-white text-xs font-bold"
                        >
                          Cancel pickup
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs font-bold text-[#B42318]">
                          Cancellation reason (logged to Minter timeline &amp; audit trail)
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            'Minter requested reschedule',
                            'Duplicate booking',
                            'Outside collection cutoff',
                          ].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                setCancelReason(preset);
                                setCancelError(null);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-white border border-[#F7C6C3] text-[11px] font-semibold text-[#7A1B14]"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                        <textarea
                          rows={2}
                          value={cancelReason}
                          onChange={(e) => {
                            setCancelReason(e.target.value);
                            if (e.target.value.trim()) setCancelError(null);
                          }}
                          placeholder="State why this pickup is being cancelled..."
                          className="w-full p-2.5 rounded-xl bg-white border border-[#F7C6C3] text-xs text-[#0C291E]"
                        />
                        {cancelError && (
                          <p className="text-xs font-bold text-[#B42318]">{cancelError}</p>
                        )}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (!cancelReason.trim()) {
                                setCancelError('Please enter a cancellation reason.');
                                return;
                              }
                              onCancelPickup(activePickup.id, cancelReason.trim());
                              setShowCancelForm(false);
                              setToastMsg(`${activePickup.id} cancelled and payout reservation voided.`);
                            }}
                            className="min-h-[38px] px-4 rounded-xl bg-[#B42318] text-white text-xs font-bold"
                          >
                            Confirm cancel pickup
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowCancelForm(false);
                              setCancelError(null);
                            }}
                            className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#D4CEC2] text-xs font-semibold text-[#446155]"
                          >
                            Keep active
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
