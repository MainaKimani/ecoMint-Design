import React, {useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarOff,
  Camera,
  CheckCircle2,
  ChevronRight,
  Package,
  PhoneCall,
  QrCode,
  Scale,
  ShieldAlert,
  Star,
  Tag,
  UserCheck,
  Wallet,
} from 'lucide-react';
import {formatKes} from '../../utils/formatters';

export type RiderHubOpsStepId =
  | 'hub-arrival'
  | 'trip-summary'
  | 'earnings'
  | 'time-off'
  | 'incident'
  | 'profile';

interface RiderTripRecord {
  id: string;
  date: string;
  zone: string;
  km: number;
  plannedKm: number;
  collected: number;
  totalStops: number;
  feeKes: number;
  status: 'Awaiting approval' | 'Paid to M-Pesa';
  mpesaRef?: string;
}

const RIDER_TRIPS: RiderTripRecord[] = [
  {
    id: 'TRIP-1204',
    date: 'Wed 4 Dec',
    zone: 'Ruaka',
    km: 23.4,
    plannedKm: 21.8,
    collected: 13,
    totalStops: 14,
    feeKes: 1140,
    status: 'Awaiting approval',
  },
  {
    id: 'TRIP-1203',
    date: 'Tue 3 Dec',
    zone: 'Westlands',
    km: 19.2,
    plannedKm: 18.5,
    collected: 11,
    totalStops: 11,
    feeKes: 1010,
    status: 'Paid to M-Pesa',
    mpesaRef: 'SJL8K4M21P',
  },
  {
    id: 'TRIP-1130',
    date: 'Sat 30 Nov',
    zone: 'Ruaka',
    km: 24.6,
    plannedKm: 23.0,
    collected: 14,
    totalStops: 14,
    feeKes: 1210,
    status: 'Paid to M-Pesa',
    mpesaRef: 'SJC2P9W10T',
  },
  {
    id: 'TRIP-1127',
    date: 'Wed 27 Nov',
    zone: 'Ruaka',
    km: 26.1,
    plannedKm: 25.0,
    collected: 15,
    totalStops: 15,
    feeKes: 1490,
    status: 'Paid to M-Pesa',
    mpesaRef: 'SJ9M4R11Q8',
  },
];

const UPCOMING_WORK_DATES = [
  {id: 'sat-7', label: 'Sat 7 Dec · Ruaka', window: '9 am–5 pm'},
  {id: 'wed-11', label: 'Wed 11 Dec · Ruaka', window: '9 am–5 pm'},
  {id: 'sat-14', label: 'Sat 14 Dec · Ruaka', window: '9 am–5 pm'},
  {id: 'wed-18', label: 'Wed 18 Dec · Ruaka', window: '9 am–5 pm'},
];

const DAY_OFF_REASONS = [
  'Bike service / repair',
  'Family emergency',
  'Unwell',
  'Personal commitment',
  'Other',
] as const;

const INCIDENT_TYPES = [
  {id: 'accident', label: 'Accident'},
  {id: 'theft', label: 'Theft'},
  {id: 'safety', label: 'Safety concern'},
  {id: 'other', label: 'Other'},
] as const;

interface RiderHubOpsFlowProps {
  step: RiderHubOpsStepId;
  onChangeStep: (next: RiderHubOpsStepId) => void;
  onBackHome: () => void;
}

export function RiderHubOpsFlow({
  step,
  onChangeStep,
  onBackHome,
}: RiderHubOpsFlowProps) {
  // 1. Arriving at Hub state
  const [hubCheckedIn, setHubCheckedIn] = useState<boolean>(false);

  // 2. Trip summary status state
  const [selectedTripId, setSelectedTripId] = useState<string>('TRIP-1204');
  const [tripPaidMap, setTripPaidMap] = useState<Record<string, boolean>>({});

  // 4. Time off state
  const [selectedOffDate, setSelectedOffDate] = useState<string>('Wed 11 Dec · Ruaka');
  const [offReason, setOffReason] = useState<string>('Bike service / repair');
  const [offNote, setOffNote] = useState<string>('');
  const [offConfirmed, setOffConfirmed] = useState<boolean>(false);

  // 5. Incident state
  const [incidentType, setIncidentType] = useState<string>('accident');
  const [incidentPhotos, setIncidentPhotos] = useState<string[]>([]);
  const [incidentDesc, setIncidentDesc] = useState<string>('');
  const [incidentSent, setIncidentSent] = useState<boolean>(false);
  const [urgentCallNotice, setUrgentCallNotice] = useState<boolean>(false);

  const activeTrip =
    RIDER_TRIPS.find((t) => t.id === selectedTripId) || RIDER_TRIPS[0];
  const isTripPaid =
    tripPaidMap[activeTrip.id] ?? activeTrip.status === 'Paid to M-Pesa';

  // 1. Arriving at the Hub
  if (step === 'hub-arrival') {
    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Back to Rider home"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              EcoMint Hub, Ruaka
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              {hubCheckedIn ? 'Checked in at hub' : 'Arriving at the hub'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setHubCheckedIn((v) => !v)}
            className="mr-2 px-2.5 py-1.5 rounded-lg bg-[#163D2E] border border-[#2EE59D]/40 text-[11px] font-extrabold text-[#2EE59D] shrink-0"
          >
            {hubCheckedIn ? 'Show QR' : 'Checked in'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {!hubCheckedIn ? (
            <>
              {/* Trip QR Code Card */}
              <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 text-center space-y-3">
                <p className="text-base font-extrabold text-[#0C291E]">
                  Show this QR to the Hub Agent
                </p>

                <div className="mx-auto w-44 h-44 rounded-2xl bg-[#FAF8F2] border-2 border-[#0C291E] flex flex-col items-center justify-center p-3">
                  <QrCode className="w-28 h-28 text-[#0C291E]" aria-hidden="true" />
                  <p className="font-mono text-xs font-extrabold text-[#0C291E] mt-1">
                    ECM-TRIP-RKA-1204
                  </p>
                </div>

                <p className="text-xs font-bold text-[#446155]">
                  Hub Agent: Achieng Omondi · Ruaka Drop Bay 2
                </p>
              </div>

              {/* Load Summary Card */}
              <div className="rounded-2xl bg-[#0C291E] text-white border-2 border-[#0C291E] p-4 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#A7EBC8]">
                  Load summary
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <p className="font-display text-xl font-extrabold text-[#2EE59D] tabular-nums">
                      48.6 kg
                    </p>
                    <p className="text-[11px] font-bold text-[#D5F9EA]">Total weight</p>
                  </div>
                  <div>
                    <p className="font-display text-xl font-extrabold tabular-nums">19</p>
                    <p className="text-[11px] font-bold text-[#D5F9EA]">Items tagged</p>
                  </div>
                  <div>
                    <p className="font-display text-xl font-extrabold tabular-nums">13/14</p>
                    <p className="text-[11px] font-bold text-[#D5F9EA]">Pickups</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl bg-[#E1F7ED] border-2 border-[#0D7A52] p-4 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#0D7A52] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-base font-extrabold text-[#0C291E]">
                    Checked in at EcoMint Hub, Ruaka
                  </p>
                  <p className="text-xs font-bold text-[#0A5739] mt-0.5">
                    17 of 19 tagged items matched scale weight. 2 flags raised below.
                  </p>
                </div>
              </div>

              {/* Flags Found */}
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#446155]">
                  Flags found by hub
                </p>

                <div className="rounded-2xl bg-[#FDECEC] border-2 border-[#B42318] p-4 flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-[#B42318] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-base font-extrabold text-[#9E1C1C]">
                      1 item missing
                    </p>
                    <p className="text-xs font-bold text-[#7A1C1C] mt-0.5">
                      Stop #9 (Beatrice) · Bag ECM-TG-5B8WL4 arrived with 3 items instead of 4. Hub checking crate photos.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FFF3C4] border-2 border-[#0C291E] p-4 flex items-start gap-3">
                  <Scale className="w-6 h-6 text-[#8C5200] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-base font-extrabold text-[#0C291E]">
                      1 weight outside tolerance
                    </p>
                    <p className="text-xs font-bold text-[#5C4510] mt-0.5">
                      Stop #4 (Peter) · Desktop PC Tower weighed 2.95 kg at hub vs 4.10 kg doorstep tag.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
          {!hubCheckedIn ? (
            <button
              type="button"
              onClick={() => setHubCheckedIn(true)}
              className="w-full min-h-[60px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              <span>Hub scanned QR · Check in</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onChangeStep('trip-summary')}
              className="w-full min-h-[60px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <span>View trip summary (KES 1,140)</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // 2. Trip Summary
  if (step === 'trip-summary') {
    const baseFeeKes = 400;
    const distanceFeeKes = 350;
    const pickupFeeKes = 390;

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeStep('earnings')}
            aria-label="Back to earnings"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              {activeTrip.date} · {activeTrip.zone}
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              Trip summary
            </h2>
          </div>
          <span
            className={`mr-2 px-2.5 py-1 rounded-lg border text-xs font-extrabold shrink-0 ${
              isTripPaid
                ? 'bg-[#2EE59D] text-[#0C291E] border-[#2EE59D]'
                : 'bg-[#FFF3C4] text-[#0C291E] border-[#F5B700]'
            }`}
          >
            {isTripPaid ? 'Paid to M-Pesa' : 'Awaiting approval'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {/* Distance & Pickups Collected */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4">
              <p className="text-xs font-bold text-[#446155]">Kilometres</p>
              <p className="font-display text-2xl font-extrabold text-[#0C291E] tabular-nums mt-0.5">
                {activeTrip.km.toFixed(1)} km
              </p>
              <p className="text-xs font-bold text-[#446155] mt-1 tabular-nums">
                Planned {activeTrip.plannedKm.toFixed(1)} km
              </p>
            </div>
            <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4">
              <p className="text-xs font-bold text-[#446155]">Pickups collected</p>
              <p className="font-display text-2xl font-extrabold text-[#0C291E] tabular-nums mt-0.5">
                {activeTrip.collected} of {activeTrip.totalStops}
              </p>
              <p className="text-xs font-bold text-[#446155] mt-1">
                {activeTrip.totalStops - activeTrip.collected} moved to Sat 7 Dec
              </p>
            </div>
          </div>

          {/* Trip Fee & Breakdown */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E] overflow-hidden">
            <div className="bg-[#0C291E] text-white p-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#A7EBC8]">Trip fee</p>
                <p className="font-display text-3xl font-extrabold text-[#2EE59D] tabular-nums mt-0.5">
                  {formatKes(activeTrip.feeKes)}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#163D2E] text-xs font-extrabold text-white">
                {isTripPaid ? 'Paid to M-Pesa' : 'Awaiting approval'}
              </span>
            </div>

            <div className="p-4 divide-y divide-[#ECE8DD] text-sm">
              <div className="pb-2.5 flex items-center justify-between font-bold text-[#0C291E]">
                <span>Base trip fee</span>
                <span className="font-display tabular-nums">{formatKes(baseFeeKes)}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between font-bold text-[#0C291E]">
                <span>Distance ({activeTrip.km.toFixed(1)} km × KES 15)</span>
                <span className="font-display tabular-nums">{formatKes(distanceFeeKes)}</span>
              </div>
              <div className="pt-2.5 flex items-center justify-between font-bold text-[#0C291E]">
                <span>Per pickup ({activeTrip.collected} × KES 30)</span>
                <span className="font-display tabular-nums">{formatKes(pickupFeeKes)}</span>
              </div>
            </div>
          </div>

          {isTripPaid ? (
            <div className="rounded-2xl bg-[#E1F7ED] border-2 border-[#0D7A52] p-4">
              <p className="text-sm font-extrabold text-[#0C291E]">
                Paid to M-Pesa +254 723 891 044
              </p>
              <p className="text-xs font-bold text-[#0A5739] mt-0.5 font-mono">
                Ref {activeTrip.mpesaRef || 'SJL9P3T82K'} · {formatKes(activeTrip.feeKes)}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FFF3C4] border-2 border-[#0C291E] p-4">
              <p className="text-sm font-extrabold text-[#0C291E]">
                Awaiting hub &amp; ops approval
              </p>
              <p className="text-xs font-bold text-[#5C4510] mt-0.5">
                Usually releases to M-Pesa within 2 hours of hub check-in.
              </p>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              setTripPaidMap((prev) => ({
                ...prev,
                [activeTrip.id]: !isTripPaid,
              }))
            }
            className="w-full min-h-[60px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Wallet className="w-5 h-5" aria-hidden="true" />
            <span>
              {isTripPaid ? 'Reset to Awaiting approval' : 'Mark Paid to M-Pesa'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // 3. Earnings (Weekly & Monthly totals + Trip list)
  if (step === 'earnings') {
    const weeklyTotal = RIDER_TRIPS.slice(0, 2).reduce((s, t) => s + t.feeKes, 0);
    const monthlyTotal = 19620;

    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-4 h-[56px] flex items-center justify-between shrink-0">
          <div>
            <p className="text-[11px] font-bold text-[#A7EBC8] leading-none">
              Mint Rider · Kevin Otieno
            </p>
            <h2 className="text-base font-extrabold leading-tight mt-1">My Wallet</h2>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="px-3 py-1.5 rounded-xl bg-[#163D2E] border border-[#2EE59D]/40 text-xs font-extrabold text-[#2EE59D]"
          >
            Home
          </button>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-8">
          {/* Weekly & Monthly Totals */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-[#0C291E] text-white border-2 border-[#0C291E] p-4">
              <p className="text-xs font-bold text-[#A7EBC8]">This week</p>
              <p className="font-display text-2xl font-extrabold text-[#2EE59D] tabular-nums mt-1">
                {formatKes(weeklyTotal + 2700)}
              </p>
              <p className="text-[11px] font-semibold text-[#D5F9EA] mt-1">4 trips</p>
            </div>
            <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4">
              <p className="text-xs font-bold text-[#446155]">This month (Dec)</p>
              <p className="font-display text-2xl font-extrabold text-[#0C291E] tabular-nums mt-1">
                {formatKes(monthlyTotal)}
              </p>
              <p className="text-[11px] font-bold text-[#446155] mt-1">16 trips</p>
            </div>
          </div>

          {/* List of trips with fee and payment status */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#446155]">
              Recent trips
            </p>
            <div className="rounded-2xl bg-white border-2 border-[#0C291E] divide-y divide-[#ECE8DD]">
              {RIDER_TRIPS.map((trip) => {
                const paid = tripPaidMap[trip.id] ?? trip.status === 'Paid to M-Pesa';
                return (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => {
                      setSelectedTripId(trip.id);
                      onChangeStep('trip-summary');
                    }}
                    className="w-full p-3.5 text-left flex items-center justify-between gap-2 active:bg-[#FAF8F2]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#0C291E]">
                        {trip.date} · {trip.zone}
                      </p>
                      <p className="text-xs font-bold text-[#446155] mt-0.5 tabular-nums">
                        {trip.collected}/{trip.totalStops} pickups · {trip.km} km
                      </p>
                      <span
                        className={`inline-block mt-1.5 px-2 py-0.5 rounded-md text-[11px] font-extrabold border ${
                          paid
                            ? 'bg-[#E1F7ED] text-[#0A5739] border-[#0D7A52]'
                            : 'bg-[#FFF3C4] text-[#5C3A00] border-[#D99B00]'
                        }`}
                      >
                        {paid ? 'Paid to M-Pesa' : 'Awaiting approval'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-display text-base font-extrabold text-[#0C291E] tabular-nums">
                        {formatKes(trip.feeKes)}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#0C291E]" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. "I can't work on Wed 11 Dec"
  if (step === 'time-off') {
    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeStep('profile')}
            aria-label="Back to profile"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              Schedule change
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              I can&apos;t work a day
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {offConfirmed ? (
            <div className="rounded-2xl bg-[#E1F7ED] border-2 border-[#0D7A52] p-4 space-y-1.5">
              <p className="text-base font-extrabold text-[#0C291E]">
                {selectedOffDate} released
              </p>
              <p className="text-xs font-bold text-[#0A5739]">
                Reason: {offReason}. Dispatch will assign another Ruaka rider. No rating impact.
              </p>
            </div>
          ) : null}

          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-2.5">
            <p className="text-sm font-extrabold text-[#0C291E]">Pick date</p>
            <div className="space-y-2">
              {UPCOMING_WORK_DATES.map((d) => {
                const selected = selectedOffDate === d.label;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedOffDate(d.label);
                      setOffConfirmed(false);
                    }}
                    className={`w-full min-h-[54px] px-4 rounded-xl border-2 flex items-center justify-between text-left ${
                      selected
                        ? 'bg-[#2EE59D] border-[#0C291E] text-[#0C291E]'
                        : 'bg-[#FAF8F2] border-[#0C291E]/25 text-[#0C291E]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-extrabold">{d.label}</p>
                      <p className="text-xs font-bold opacity-80">{d.window}</p>
                    </div>
                    <CalendarOff className="w-5 h-5 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white border-2 border-[#0C291E]/25 p-4 space-y-2.5">
            <p className="text-sm font-extrabold text-[#0C291E]">Reason</p>
            <div className="grid grid-cols-1 gap-2">
              {DAY_OFF_REASONS.map((r) => {
                const selected = offReason === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setOffReason(r);
                      setOffConfirmed(false);
                    }}
                    className={`w-full min-h-[48px] px-3.5 rounded-xl border-2 text-left text-sm font-extrabold ${
                      selected
                        ? 'bg-[#FFF3C4] border-[#0C291E] text-[#0C291E]'
                        : 'bg-[#FAF8F2] border-[#0C291E]/25 text-[#0C291E]'
                    }`}
                  >
                    {r}
                  </button>
                );
              })}
            </div>

            <textarea
              rows={2}
              value={offNote}
              onChange={(e) => setOffNote(e.target.value)}
              placeholder="Optional note for Ruaka dispatch..."
              className="w-full rounded-xl bg-[#FAF8F2] border-2 border-[#0C291E]/30 p-3 text-sm font-semibold text-[#0C291E]"
            />
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() => setOffConfirmed(true)}
            className="w-full min-h-[62px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base active:scale-[0.98]"
          >
            Confirm day off ({selectedOffDate.split(' · ')[0]})
          </button>
        </div>
      </div>
    );
  }

  // 5. Report an Incident
  if (step === 'incident') {
    return (
      <div className="flex flex-col h-full bg-[#FAF8F2]">
        <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-2 py-2 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeStep('profile')}
            aria-label="Back to profile"
            className="min-w-[52px] min-h-[52px] flex items-center justify-center rounded-xl text-white active:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#A7EBC8] leading-tight">
              Rider safety · 24/7 Nairobi desk
            </p>
            <h2 className="text-lg font-extrabold leading-tight truncate">
              Report an incident
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-28">
          {/* Urgent Call Button */}
          <a
            href="tel:+254700326646"
            onClick={() => setUrgentCallNotice(true)}
            className="w-full min-h-[64px] rounded-2xl bg-[#B42318] border-2 border-[#0C291E] text-white font-extrabold text-lg flex items-center justify-center gap-2.5 active:scale-[0.98]"
          >
            <PhoneCall className="w-6 h-6" aria-hidden="true" />
            <span>Urgent call · Safety Desk</span>
          </a>

          {urgentCallNotice ? (
            <div className="rounded-xl bg-[#FDECEC] border-2 border-[#B42318] px-3.5 py-2.5 text-xs font-extrabold text-[#9E1C1C]">
              Calling EcoMint Emergency Desk (+254 700 326 646)...
            </div>
          ) : null}

          {incidentSent ? (
            <div className="rounded-2xl bg-[#E1F7ED] border-2 border-[#0D7A52] p-4">
              <p className="text-base font-extrabold text-[#0C291E]">
                Incident report sent (#INC-409)
              </p>
              <p className="text-xs font-bold text-[#0A5739] mt-0.5">
                Nairobi Safety Team has your location &amp; photos and will call within 5 minutes.
              </p>
            </div>
          ) : null}

          {/* Incident Type */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-2.5">
            <p className="text-sm font-extrabold text-[#0C291E]">Incident type</p>
            <div className="grid grid-cols-2 gap-2">
              {INCIDENT_TYPES.map((t) => {
                const selected = incidentType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setIncidentType(t.id);
                      setIncidentSent(false);
                    }}
                    className={`min-h-[52px] px-3 rounded-xl border-2 text-sm font-extrabold ${
                      selected
                        ? 'bg-[#FFF3C4] border-[#0C291E] text-[#0C291E]'
                        : 'bg-[#FAF8F2] border-[#0C291E]/25 text-[#0C291E]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photos */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E]/25 p-4 space-y-2.5">
            <p className="text-sm font-extrabold text-[#0C291E]">Photos</p>
            <div className="grid grid-cols-2 gap-2.5">
              {['Scene photo', 'Bike / crate'].map((label, idx) => {
                const captured = incidentPhotos.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() =>
                      setIncidentPhotos((prev) =>
                        prev.includes(label) ? prev : [...prev, label]
                      )
                    }
                    className={`min-h-[72px] rounded-xl border-2 p-2.5 flex flex-col items-center justify-center gap-1 ${
                      captured
                        ? 'bg-[#E1F7ED] border-[#0D7A52] text-[#0C291E]'
                        : 'bg-[#FAF8F2] border-dashed border-[#0C291E] text-[#0C291E]'
                    }`}
                  >
                    <Camera className="w-5 h-5" aria-hidden="true" />
                    <span className="text-xs font-extrabold">
                      {captured ? `Photo ${idx + 1} saved` : label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div className="rounded-2xl bg-white border-2 border-[#0C291E]/25 p-4 space-y-2">
            <label htmlFor="incident-desc" className="text-sm font-extrabold text-[#0C291E] block">
              What happened?
            </label>
            <textarea
              id="incident-desc"
              rows={3}
              value={incidentDesc}
              onChange={(e) => setIncidentDesc(e.target.value)}
              placeholder="Briefly describe location and what happened..."
              className="w-full rounded-xl bg-[#FAF8F2] border-2 border-[#0C291E]/30 p-3 text-sm font-semibold text-[#0C291E]"
            />
          </div>
        </div>

        <div className="sticky bottom-0 z-20 bg-white border-t-2 border-[#0C291E] p-3.5 shrink-0">
          <button
            type="button"
            onClick={() => setIncidentSent(true)}
            className="w-full min-h-[62px] rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            <span>Send incident report</span>
          </button>
        </div>
      </div>
    );
  }

  // 6. Profile and Performance
  return (
    <div className="flex flex-col h-full bg-[#FAF8F2]">
      <div className="sticky top-0 z-20 bg-[#0C291E] text-white px-4 h-[56px] flex items-center justify-between shrink-0">
        <div>
          <p className="text-[11px] font-bold text-[#A7EBC8] leading-none">
            Mint Rider · Ruaka Zone
          </p>
          <h2 className="text-base font-extrabold leading-tight mt-1">
            Profile &amp; performance
          </h2>
        </div>
        <button
          type="button"
          onClick={onBackHome}
          className="px-3 py-1.5 rounded-xl bg-[#163D2E] border border-[#2EE59D]/40 text-xs font-extrabold text-[#2EE59D]"
        >
          Home
        </button>
      </div>

      <div className="flex-1 overflow-y-auto phone-scroll p-3.5 space-y-3.5 pb-8">
        {/* Rider Identity Card */}
        <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0C291E] text-[#2EE59D] flex items-center justify-center font-display text-lg font-extrabold shrink-0">
              KO
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#0C291E]">
                Kevin Otieno
              </h3>
              <p className="text-xs font-bold text-[#446155]">
                Bajaj Boxer · KMDX 123Y · +254 723 891 044
              </p>
            </div>
          </div>
          <UserCheck className="w-5 h-5 text-[#0D7A52] shrink-0" aria-hidden="true" />
        </div>

        {/* Performance Rating & Completion */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#0C291E] text-white border-2 border-[#0C291E] p-4">
            <p className="text-xs font-bold text-[#A7EBC8]">Rating</p>
            <p className="font-display text-3xl font-extrabold text-[#2EE59D] flex items-center gap-1.5 mt-0.5 tabular-nums">
              <span>4.8</span>
              <Star className="w-6 h-6 fill-[#F5B700] text-[#F5B700]" aria-hidden="true" />
            </p>
            <p className="text-[11px] font-semibold text-[#D5F9EA] mt-1">142 pickups</p>
          </div>
          <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4">
            <p className="text-xs font-bold text-[#446155]">Completion rate</p>
            <p className="font-display text-3xl font-extrabold text-[#0C291E] mt-0.5 tabular-nums">
              96%
            </p>
            <p className="text-[11px] font-bold text-[#446155] mt-1">53 of 55 stops</p>
          </div>
        </div>

        {/* Warnings */}
        <div className="rounded-2xl bg-[#FFF3C4] border-2 border-[#0C291E] p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-[#0C291E] flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#8C5200]" aria-hidden="true" />
              Warnings (1 notice)
            </span>
            <span className="text-xs font-extrabold text-[#5C4510]">0 safety strikes</span>
          </div>
          <p className="text-xs font-bold text-[#5C4510]">
            2 Dec · Scale tolerance variance on desktop PC tower (resolved with hub check).
          </p>
        </div>

        {/* Kit Held */}
        <div className="rounded-2xl bg-white border-2 border-[#0C291E] p-4 space-y-2.5">
          <p className="text-sm font-extrabold text-[#0C291E]">Kit held</p>
          <div className="divide-y divide-[#ECE8DD] text-sm">
            <div className="pb-2.5 flex items-center justify-between gap-2">
              <span className="font-bold text-[#446155] flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                Digital scale serial
              </span>
              <span className="font-mono font-extrabold text-[#0C291E]">ECM-SCL-0942</span>
            </div>
            <div className="pt-2.5 flex items-center justify-between gap-2">
              <span className="font-bold text-[#446155] flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#0D7A52]" aria-hidden="true" />
                QR tag rolls held
              </span>
              <span className="font-extrabold text-[#0C291E]">3 rolls (142 tags)</span>
            </div>
          </div>
        </div>

        {/* Quick Rider Actions */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onChangeStep('time-off')}
            className="w-full min-h-[56px] px-4 rounded-2xl bg-white border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-sm flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <CalendarOff className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
              I can&apos;t work on Wed 11 Dec
            </span>
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onChangeStep('incident')}
            className="w-full min-h-[56px] px-4 rounded-2xl bg-[#FDECEC] border-2 border-[#B42318] text-[#9E1C1C] font-extrabold text-sm flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              Report an incident
            </span>
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onChangeStep('hub-arrival')}
            className="w-full min-h-[56px] px-4 rounded-2xl bg-[#2EE59D] border-2 border-[#0C291E] text-[#0C291E] font-extrabold text-sm flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <Package className="w-5 h-5" aria-hidden="true" />
              Arriving at EcoMint Hub, Ruaka
            </span>
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
