import {
  Barcode,
  CheckCircle2,
  Scissors,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { COMPANY_NAME } from '../../constants/catalog.js';

const CAPABILITIES = [
  {
    title: 'Precision Lathe & Rewind Slitting',
    detail:
      'Custom slit widths from 6 mm to 75 mm+ held within ±0.1 mm tolerance for robotic dispensing heads.',
    icon: Scissors,
  },
  {
    title: 'Individual Roll-Level Traceability',
    detail:
      'Every roll carries a unique rollId (e.g., MB-1001-R01), tracking remainingLengthM after every floor cut.',
    icon: Barcode,
  },
  {
    title: 'Strict Damaged-Roll Quarantine',
    detail:
      'Edge-damaged or contaminated rolls are flagged Damaged and blocked from cutting and available stock totals.',
    icon: ShieldAlert,
  },
  {
    title: 'Custom Backing & Liner Conversion',
    detail:
      'Extended finger-lift liners, kiss-cut tabs, and spliced long-length master spools for continuous lines.',
    icon: SlidersHorizontal,
  },
];

export default function CapabilitiesSection() {
  return (
    <section id="capabilities" className="bg-white py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-5">
          <span className="text-xs font-bold tracking-widest text-[#FF4D1C] uppercase">
            Manufacturing &amp; Conversion
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B0F17]">
            Manufacturing &amp; Precision Slitting Capabilities
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            From jumbo master log receiving to cleanroom slitting and
            line-side dispatch, {COMPANY_NAME} enforces strict physical and
            digital controls across every metre of tape.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Atomic length deduction prevents over-cutting beyond remaining
              roll capacity.
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Complete batch-to-vendor lineage across 12 qualified automotive
              materials suppliers.
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Direct zero-latency floor cutting &amp; inventory monitoring
              portals.
            </li>
          </ul>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {CAPABILITIES.map(({ title, detail, icon: Icon }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#E2E8F0] bg-[#F5F4F0] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B0F17] text-emerald-400">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0B0F17]">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
