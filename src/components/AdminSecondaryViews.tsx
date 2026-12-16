import React, {useState} from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Download,
  MapPin,
  Settings,
  Sliders,
  Users,
  Wrench,
} from 'lucide-react';
import {AdminRiderRateAgreementsView} from './AdminPricingCatalogueViews';

export type AdminSecondarySectionId =
  | 'trips'
  | 'pickups'
  | 'regions'
  | 'pricing'
  | 'people'
  | 'hubs'
  | 'finance'
  | 'disputes'
  | 'reports'
  | 'kit'
  | 'settings';

export interface AdminTripLite {
  id: string;
  date: string;
  region: string;
  hub: string;
  riderName: string;
  distanceKm: number;
  tripFeeKes: number;
  totalPickups: number;
  cleanCount: number;
  flaggedCount: number;
  kgCollected: number;
  statusLabel: string;
  tripFeePaid: boolean;
}

export interface AdminPickupLite {
  id: string;
  tripId: string;
  date: string;
  region: string;
  minterName: string;
  minterPhone: string;
  sharedPhoneNote?: string;
  amountKes: number;
  clean: boolean;
  decisionStatus: 'pending' | 'approved' | 'held' | 'rejected' | 'paid';
  flagSummary?: string;
}

const REGIONS_SCHEDULE = [
  {region: 'Ruaka & Runda', day: 'Wednesdays', hub: 'EcoMint Hub, Ruaka', riders: 3, activeMinters: 412, status: 'Active'},
  {region: 'Kasarani & Roysambu', day: 'Saturdays', hub: 'EcoMint Hub, Ruaka', riders: 3, activeMinters: 389, status: 'Active'},
  {region: 'Westlands & Lavington', day: 'Tuesdays', hub: 'EcoMint Hub, Ruaka', riders: 2, activeMinters: 294, status: 'Active'},
  {region: 'Kilimani & Kileleshwa', day: 'Fridays', hub: 'EcoMint Hub, South B', riders: 2, activeMinters: 318, status: 'Active'},
  {region: 'South B & Langata', day: 'Thursdays', hub: 'EcoMint Hub, South B', riders: 2, activeMinters: 245, status: 'Waitlist open'},
];

const INITIAL_PRICING_RULES = [
  {id: 'pr-1', category: 'Smartphones (powers on)', example: 'Tecno Spark 10 / Galaxy A14', rangeKes: '1,200 – 14,500', rateNote: 'Model-graded + battery check'},
  {id: 'pr-2', category: 'Laptops (working)', example: 'HP EliteBook 840 / ThinkPad', rangeKes: '6,500 – 28,000', rateNote: 'RAM, SSD & screen verification'},
  {id: 'pr-3', category: 'Non-working phones & laptops', example: 'Dead board / cracked panel', rangeKes: '350 – 2,200', rateNote: 'Parts recovery tier'},
  {id: 'pr-4', category: 'Small kitchen appliances', example: 'Microwaves, kettles, blenders', rangeKes: '55 / kg', rateNote: 'Weighed at doorstep digital scale'},
  {id: 'pr-5', category: 'Chargers, cables & adapters', example: 'Mixed copper harnesses', rangeKes: '40 / kg', rateNote: 'Bulk rate · ±5% tolerance'},
];

const PEOPLE_DIRECTORY = [
  {id: 'u-1', name: 'Fatuma Hassan', role: 'Ops & Finance Admin', zone: 'Nairobi HQ', twoFa: 'Enabled', status: 'Active'},
  {id: 'u-2', name: 'Achieng Omondi', role: 'Hub Lead', zone: 'EcoMint Hub, Ruaka', twoFa: 'Enabled', status: 'Active'},
  {id: 'u-3', name: 'Kevin Otieno', role: 'Mint Rider', zone: 'Ruaka Zone', twoFa: 'App PIN + OTP', status: 'On route'},
  {id: 'u-4', name: 'Grace Wanjiku', role: 'Mint Rider', zone: 'Westlands Zone', twoFa: 'App PIN + OTP', status: 'Active'},
  {id: 'u-5', name: 'Brian Kipchoge', role: 'Mint Rider', zone: 'Kasarani Zone', twoFa: 'App PIN + OTP', status: 'On route'},
  {id: 'u-6', name: 'Wanjiku Njoroge', role: 'Grading Technician', zone: 'EcoMint Hub, Ruaka', twoFa: 'Enabled', status: 'Active'},
];

const KIT_INVENTORY = [
  {id: 'k-1', rider: 'Kevin Otieno', scaleSerial: 'SCL-RKA-014 (Calibrated 01 Dec)', bags: '4 EcoMint totes', qrRolls: '3 rolls (140 tags)', status: 'Complete'},
  {id: 'k-2', rider: 'Grace Wanjiku', scaleSerial: 'SCL-WST-008 (Calibrated 01 Dec)', bags: '3 EcoMint totes', qrRolls: '2 rolls (95 tags)', status: 'Complete'},
  {id: 'k-3', rider: 'Brian Kipchoge', scaleSerial: 'SCL-KAS-019 (Calibrated 29 Nov)', bags: '4 EcoMint totes', qrRolls: '1 roll (22 tags)', status: 'Low QR tags'},
];

export function AdminSecondaryViews({
  section,
  trips,
  pickups,
  mpesaFloatKes,
  paidTodayKes,
  onTopUpFloat,
  onOpenApprovalsForTrip,
  onOpenPickupDrawer,
}: {
  section: AdminSecondarySectionId;
  trips: AdminTripLite[];
  pickups: AdminPickupLite[];
  mpesaFloatKes: number;
  paidTodayKes: number;
  onTopUpFloat: (amount: number) => void;
  onOpenApprovalsForTrip: (tripId: string) => void;
  onOpenPickupDrawer: (tripId: string, pickupId: string) => void;
}) {
  const [tolerancePct, setTolerancePct] = useState('5');
  const [sharedPhoneLimit, setSharedPhoneLimit] = useState('3');
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [pricingRows, setPricingRows] = useState(INITIAL_PRICING_RULES);
  const [peopleTab, setPeopleTab] = useState<'directory' | 'rider-rates'>('rider-rates');

  if (section === 'trips') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0C291E]">
              All scheduled &amp; active trips
            </h2>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Route distance, rider assignment, and clean vs flagged pickup readiness
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#0D7A52] tabular-nums">
            {trips.length} trips tracked
          </span>
        </div>

        <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                  <th className="py-3.5 px-5">Trip</th>
                  <th className="py-3.5 px-5">Date &amp; Region</th>
                  <th className="py-3.5 px-5">Rider &amp; Hub</th>
                  <th className="py-3.5 px-5 text-right">Distance</th>
                  <th className="py-3.5 px-5 text-right">Kg collected</th>
                  <th className="py-3.5 px-5 text-right">Trip fee</th>
                  <th className="py-3.5 px-5">Pickups</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DD] text-sm">
                {trips.map((t) => (
                  <tr key={t.id} className="hover:bg-[#FAF8F2]">
                    <td className="py-4 px-5 font-mono text-xs font-bold text-[#0C291E]">
                      {t.id}
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-bold text-[#0C291E]">{t.region}</p>
                      <p className="text-xs text-[#5A7569]">{t.date}</p>
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-semibold text-[#0C291E]">{t.riderName}</p>
                      <p className="text-xs text-[#5A7569]">{t.hub}</p>
                    </td>
                    <td className="py-4 px-5 text-right font-mono text-xs tabular-nums">
                      {t.distanceKm.toFixed(1)} km
                    </td>
                    <td className="py-4 px-5 text-right font-mono text-xs font-bold tabular-nums">
                      {t.kgCollected.toFixed(1)} kg
                    </td>
                    <td className="py-4 px-5 text-right font-mono text-xs font-bold tabular-nums">
                      KES {t.tripFeeKes.toLocaleString()}
                    </td>
                    <td className="py-4 px-5 text-xs tabular-nums">
                      <span className="font-bold text-[#0D6E48]">{t.cleanCount} clean</span>
                      {t.flaggedCount > 0 && (
                        <span className="ml-2 font-bold text-[#8C5200]">
                          · {t.flaggedCount} flagged
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenApprovalsForTrip(t.id)}
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#0C291E] text-white text-xs font-bold hover:bg-[#163D2E] whitespace-nowrap"
                      >
                        Review approvals
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  if (section === 'pickups') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0C291E]">
              All pickups ledger
            </h2>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Click any pickup to open side-by-side rider vs hub scale photos and approve, hold, or reject
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#5A7569] tabular-nums">
            {pickups.length} pickups shown
          </span>
        </div>

        <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                  <th className="py-3.5 px-5">Pickup</th>
                  <th className="py-3.5 px-5">Trip &amp; Region</th>
                  <th className="py-3.5 px-5">Minter &amp; Phone</th>
                  <th className="py-3.5 px-5 text-right">Amount</th>
                  <th className="py-3.5 px-5">Verification</th>
                  <th className="py-3.5 px-5 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DD] text-sm">
                {pickups.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F2]">
                    <td className="py-4 px-5 font-mono text-xs font-bold text-[#0C291E]">
                      {p.id}
                    </td>
                    <td className="py-4 px-5 text-xs">
                      <p className="font-mono font-bold text-[#0C291E]">{p.tripId}</p>
                      <p className="text-[#5A7569]">{p.region} · {p.date}</p>
                    </td>
                    <td className="py-4 px-5 text-xs">
                      <p className="font-bold text-[#0C291E]">{p.minterName}</p>
                      <p className="font-mono text-[#5A7569]">
                        {p.minterPhone}
                        {p.sharedPhoneNote ? ' · Shared family M-Pesa' : ''}
                      </p>
                    </td>
                    <td className="py-4 px-5 text-right font-mono text-sm font-bold text-[#0C291E] tabular-nums">
                      KES {p.amountKes.toLocaleString()}
                    </td>
                    <td className="py-4 px-5 text-xs">
                      {p.clean ? (
                        <span className="font-bold text-[#0D6E48]">
                          Clean · {p.decisionStatus}
                        </span>
                      ) : (
                        <span className="font-bold text-[#8C5200]">
                          Flagged · {p.decisionStatus}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenPickupDrawer(p.tripId, p.id)}
                        className="min-h-[36px] px-3 rounded-xl border border-[#D4CEC2] bg-[#FAF8F2] text-xs font-bold text-[#0C291E] hover:bg-[#F2EFE6]"
                      >
                        Open drawer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  if (section === 'regions') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0C291E]">
            Nairobi collection regions &amp; days
          </h2>
          <p className="text-xs text-[#5A7569] mt-0.5">
            Active collection days synced to the ecomint.co.ke zone directory and Minter app
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {REGIONS_SCHEDULE.map((r) => (
            <section
              key={r.region}
              className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#0D7A52]">{r.day}</p>
                  <h3 className="font-display text-lg font-bold text-[#0C291E] mt-0.5">
                    {r.region}
                  </h3>
                </div>
                <MapPin className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
              </div>
              <div className="border-t border-[#ECE8DD] pt-3 space-y-1.5 text-xs text-[#446155]">
                <p>Hub: <strong className="text-[#0C291E]">{r.hub}</strong></p>
                <p className="tabular-nums">
                  Riders assigned: <strong className="text-[#0C291E]">{r.riders}</strong> ·{' '}
                  <strong className="text-[#0C291E]">{r.activeMinters}</strong> Minters
                </p>
                <p className="font-semibold text-[#0D6E48]">{r.status}</p>
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'pricing') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0C291E]">
              Buyback pricing &amp; bulk kg rates
            </h2>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Internal buyback ranges used by the Minter app calculator and doorstep Rider app (never shown publicly on marketing pages)
            </p>
          </div>
          <Sliders className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
        </div>

        <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                <th className="py-3.5 px-5">Category</th>
                <th className="py-3.5 px-5">Example item</th>
                <th className="py-3.5 px-5">Rate / Quote range (KES)</th>
                <th className="py-3.5 px-5">Grading rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DD] text-sm">
              {pricingRows.map((row) => (
                <tr key={row.id}>
                  <td className="py-4 px-5 font-bold text-[#0C291E]">{row.category}</td>
                  <td className="py-4 px-5 text-xs text-[#446155]">{row.example}</td>
                  <td className="py-4 px-5">
                    <input
                      type="text"
                      value={row.rangeKes}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPricingRows((prev) =>
                          prev.map((r) => (r.id === row.id ? {...r, rangeKes: val} : r))
                        );
                      }}
                      className="h-9 px-3 rounded-lg bg-[#FAF8F2] border border-[#D4CEC2] font-mono text-xs font-bold text-[#0C291E] w-44"
                    />
                  </td>
                  <td className="py-4 px-5 text-xs text-[#5A7569]">{row.rateNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    );
  }

  if (section === 'people') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0C291E]">
              People, role access &amp; rider rate agreements
            </h2>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Admins, Hub Leads, Grading Technicians, and per-rider fee contracts
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white border border-[#E2DDD0]">
            <button
              type="button"
              onClick={() => setPeopleTab('rider-rates')}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                peopleTab === 'rider-rates'
                  ? 'bg-[#0C291E] text-white'
                  : 'text-[#446155] hover:text-[#0C291E]'
              }`}
            >
              Rider rate agreements
            </button>
            <button
              type="button"
              onClick={() => setPeopleTab('directory')}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                peopleTab === 'directory'
                  ? 'bg-[#0C291E] text-white'
                  : 'text-[#446155] hover:text-[#0C291E]'
              }`}
            >
              Team &amp; role directory
            </button>
          </div>
        </div>

        {peopleTab === 'rider-rates' ? (
          <AdminRiderRateAgreementsView />
        ) : (
          <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                  <th className="py-3.5 px-5">Name</th>
                  <th className="py-3.5 px-5">Role</th>
                  <th className="py-3.5 px-5">Assigned Hub / Zone</th>
                  <th className="py-3.5 px-5">2FA security</th>
                  <th className="py-3.5 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DD] text-sm">
                {PEOPLE_DIRECTORY.map((person) => (
                  <tr key={person.id}>
                    <td className="py-4 px-5 font-bold text-[#0C291E]">{person.name}</td>
                    <td className="py-4 px-5 text-xs font-semibold text-[#446155]">{person.role}</td>
                    <td className="py-4 px-5 text-xs text-[#446155]">{person.zone}</td>
                    <td className="py-4 px-5 font-mono text-xs text-[#0D6E48]">{person.twoFa}</td>
                    <td className="py-4 px-5 text-xs font-bold text-[#0C291E]">{person.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    );
  }

  if (section === 'hubs') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0C291E]">
              EcoMint collection &amp; grading hubs
            </h2>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Active bench capacity, scale calibration, and day-close status
            </p>
          </div>
          <Building2 className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-3">
            <p className="text-xs font-bold text-[#0D7A52]">Primary Hub · Ruaka</p>
            <h3 className="font-display text-xl font-bold text-[#0C291E]">
              EcoMint Hub, Ruaka
            </h3>
            <p className="text-xs text-[#446155]">
              Limuru Rd · Hub Lead: Achieng Omondi · 2 USB desk intake bays · 3 grading benches
            </p>
            <div className="border-t border-[#ECE8DD] pt-3 flex items-center justify-between text-xs tabular-nums">
              <span className="text-[#5A7569]">Bench scale calibrated: 01 Dec</span>
              <span className="font-bold text-[#0D6E48]">Open · Receiving TRIP-1204</span>
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-3">
            <p className="text-xs font-bold text-[#0E5A8A]">Secondary Hub · South B</p>
            <h3 className="font-display text-xl font-bold text-[#0C291E]">
              EcoMint Hub, South B
            </h3>
            <p className="text-xs text-[#446155]">
              Mombasa Rd Link · Hub Lead: Peter Njoroge · 1 desk bay · 2 grading benches
            </p>
            <div className="border-t border-[#ECE8DD] pt-3 flex items-center justify-between text-xs tabular-nums">
              <span className="text-[#5A7569]">Bench scale calibrated: 02 Dec</span>
              <span className="font-bold text-[#0D6E48]">Open · Kilimani &amp; South B</span>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (section === 'finance') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0C291E]">
            M-Pesa B2C float &amp; ledger
          </h2>
          <p className="text-xs text-[#5A7569] mt-0.5">
            Real-time Safaricom B2C disbursement float and daily settlement balance
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl bg-[#0C291E] text-white p-6 space-y-2">
            <p className="text-xs text-[#A7EBC8]">M-Pesa B2C float balance</p>
            <p className="font-display text-3xl font-bold tabular-nums">
              KES {mpesaFloatKes.toLocaleString()}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => onTopUpFloat(100000)}
                className="min-h-[36px] px-3 rounded-lg bg-[#2EE59D] text-[#0C291E] text-xs font-bold"
              >
                + Top up KES 100,000
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-1.5">
            <p className="text-xs font-semibold text-[#446155]">Disbursed today</p>
            <p className="font-display text-3xl font-bold text-[#0D6E48] tabular-nums">
              KES {paidTodayKes.toLocaleString()}
            </p>
            <p className="text-xs text-[#5A7569]">Instant B2C M-Pesa payouts</p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E2DDD0] p-6 space-y-1.5">
            <p className="text-xs font-semibold text-[#446155]">Minimum safe reserve</p>
            <p className="font-display text-3xl font-bold text-[#0C291E] tabular-nums">
              KES 25,000
            </p>
            <p className="text-xs text-[#5A7569]">Triggers low-float warning below threshold</p>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'disputes') {
    const flagged = pickups.filter((p) => !p.clean || p.decisionStatus === 'held');
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0C291E]">
              Disputes &amp; held payouts ({flagged.length})
            </h2>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Weight variances, missing items, or M-Pesa payout failures requiring Finance resolution
            </p>
          </div>
          <AlertTriangle className="w-5 h-5 text-[#8C5200]" aria-hidden="true" />
        </div>

        <div className="space-y-3">
          {flagged.map((f) => (
            <div
              key={f.id}
              className="rounded-2xl bg-white border border-[#E2DDD0] p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-mono text-xs font-bold text-[#8C5200]">
                  {f.id} · {f.tripId} · {f.region}
                </p>
                <p className="text-base font-bold text-[#0C291E] mt-0.5">
                  {f.minterName} — KES {f.amountKes.toLocaleString()}
                </p>
                <p className="text-xs text-[#446155] mt-0.5">
                  {f.flagSummary || 'Held by Admin for weight or condition verification'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenPickupDrawer(f.tripId, f.id)}
                className="min-h-[42px] px-4 rounded-xl bg-[#0C291E] text-white text-xs font-bold"
              >
                Review in drawer
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'reports') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0C291E]">
            Operations, NEMA &amp; finance exports
          </h2>
          <p className="text-xs text-[#5A7569] mt-0.5">
            Download CSV ledgers for M-Pesa reconciliation, hub mass balance, and NEMA compliance
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {title: 'Daily M-Pesa B2C Reconciliation', detail: 'All Minter & Rider payouts with M-Pesa refs', file: 'ecomint-mpesa-recon.csv'},
            {title: 'NEMA E-Waste Chain of Custody', detail: 'Doorstep QR tags, wipe logs & outbound smelter loads', file: 'ecomint-nema-custody.csv'},
            {title: '30-Day Regional Collection Volume', detail: 'Kg collected & pickup yield across Nairobi zones', file: 'ecomint-30d-kg.csv'},
          ].map((rep) => (
            <section
              key={rep.file}
              className="rounded-2xl bg-white border border-[#E2DDD0] p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <h3 className="font-display text-base font-bold text-[#0C291E]">
                  {rep.title}
                </h3>
                <p className="text-xs text-[#5A7569] mt-1">{rep.detail}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob([`report,date\n${rep.title},2026-12-10\n`], {type: 'text/csv'});
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = rep.file;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="min-h-[40px] px-4 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] text-xs font-bold text-[#0C291E] flex items-center justify-center gap-2 hover:bg-[#F2EFE6]"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download CSV</span>
              </button>
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'kit') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0C291E]">
              Rider kit, digital scales &amp; QR sticker stock
            </h2>
            <p className="text-xs text-[#5A7569] mt-0.5">
              Track calibrated doorstep scales, branded EcoMint totes, and QR tag rolls issued to riders
            </p>
          </div>
          <Wrench className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
        </div>

        <section className="rounded-2xl bg-white border border-[#E2DDD0] overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F2EFE6] border-b border-[#E2DDD0] text-xs font-semibold text-[#446155]">
                <th className="py-3.5 px-5">Rider</th>
                <th className="py-3.5 px-5">Digital scale serial</th>
                <th className="py-3.5 px-5">Totes held</th>
                <th className="py-3.5 px-5">QR sticker rolls</th>
                <th className="py-3.5 px-5">Kit status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DD] text-sm">
              {KIT_INVENTORY.map((k) => (
                <tr key={k.id}>
                  <td className="py-4 px-5 font-bold text-[#0C291E]">{k.rider}</td>
                  <td className="py-4 px-5 font-mono text-xs text-[#446155]">{k.scaleSerial}</td>
                  <td className="py-4 px-5 text-xs text-[#0C291E]">{k.bags}</td>
                  <td className="py-4 px-5 text-xs text-[#0C291E]">{k.qrRolls}</td>
                  <td className="py-4 px-5 text-xs font-bold text-[#0D6E48]">{k.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0C291E]">
            Console &amp; payout guardrails
          </h2>
          <p className="text-xs text-[#5A7569] mt-0.5">
            Configure weight tolerance, shared M-Pesa household allowance, and 2FA enforcement
          </p>
        </div>
        <Settings className="w-5 h-5 text-[#0D7A52]" aria-hidden="true" />
      </div>

      <section className="rounded-2xl bg-white border border-[#E2DDD0] p-6 max-w-2xl space-y-5">
        <div>
          <label
            htmlFor="admin-tolerance-input"
            className="block text-xs font-bold text-[#0C291E] mb-1.5"
          >
            Rider vs Hub scale tolerance threshold (%)
          </label>
          <input
            id="admin-tolerance-input"
            type="number"
            value={tolerancePct}
            onChange={(e) => {
              setTolerancePct(e.target.value);
              setSettingsSaved(false);
            }}
            className="w-40 h-11 px-3.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] font-mono text-sm font-bold text-[#0C291E]"
          />
        </div>

        <div>
          <label
            htmlFor="admin-shared-phone-input"
            className="block text-xs font-bold text-[#0C291E] mb-1.5"
          >
            Max Minter profiles per shared family M-Pesa number
          </label>
          <input
            id="admin-shared-phone-input"
            type="number"
            value={sharedPhoneLimit}
            onChange={(e) => {
              setSharedPhoneLimit(e.target.value);
              setSettingsSaved(false);
            }}
            className="w-40 h-11 px-3.5 rounded-xl bg-[#FAF8F2] border border-[#D4CEC2] font-mono text-sm font-bold text-[#0C291E]"
          />
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSettingsSaved(true)}
            className="min-h-[44px] px-5 rounded-xl bg-[#2EE59D] text-[#0C291E] text-sm font-bold"
          >
            Save rules
          </button>
          {settingsSaved && (
            <span className="text-xs font-bold text-[#0D6E48] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Rules updated
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
