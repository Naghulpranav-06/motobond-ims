import {
  ArrowRight,
  BatteryCharging,
  Cable,
  Car,
  Flame,
  Paintbrush,
  Volume2,
} from 'lucide-react';
import { COMPANY_NAME, getCategoryColor } from '../../constants/catalog.js';

const INDUSTRIES = [
  {
    title: 'EV Battery & Power Electronics',
    category: 'VHB Structural',
    description:
      'Dielectric VHB structural mounts, busbar insulation, and thermal runaway shielding for high-voltage pack assemblies.',
    icon: BatteryCharging,
  },
  {
    title: 'Body-in-White & Exterior Trim',
    category: 'Acrylic Foam',
    description:
      'Acrylic foam bonding for cladding, rocker moldings, badges, roof rails, and flush aerodynamic appliques.',
    icon: Car,
  },
  {
    title: 'Wire Harness & E/E Architecture',
    category: 'Harness Cloth',
    description:
      'Abrasion-resistant PET fleece and cloth loom tapes engineered for automated and manual harness wrapping.',
    icon: Cable,
  },
  {
    title: 'Paint Shop & E-Coat Surface Masking',
    category: 'Masking',
    description:
      'High-bake masking systems for two-tone clearcoat lines, wheel finishing, and flange protection up to 180°C.',
    icon: Paintbrush,
  },
  {
    title: 'Under-Hood & Exhaust Thermal Shielding',
    category: 'Thermal Foil',
    description:
      'Reflective aluminum and glass-cloth barriers protecting firewalls, turbochargers, and sensor wiring.',
    icon: Flame,
  },
  {
    title: 'Cabin NVH & Acoustic Engineering',
    category: 'NVH Damping',
    description:
      'Felt, foam, and butyl damping solutions eliminating buzz, squeak, and rattle across cockpit modules.',
    icon: Volume2,
  },
];

export default function IndustriesServedSection({ onSelectCategory }) {
  return (
    <section
      id="industries"
      className="bg-millimeter-grid border-y border-[#E2E8F0] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold tracking-widest text-[#FF4D1C] uppercase">
            Industries Served
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B0F17]">
            Built for Tier 1 &amp; Tier 2 Automotive Manufacturing
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            {COMPANY_NAME} supports powertrain, EV propulsion, cockpit interior,
            and exterior trim plants. Select a vertical to filter matching SKUs.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map(({ title, category, description, icon: Icon }) => (
            <button
              key={title}
              type="button"
              onClick={() => onSelectCategory(category)}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#FF4D1C]/50 hover:shadow-md focus:ring-2 focus:ring-[#FF4D1C] focus:outline-none"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF4D1C]/10 text-[#FF4D1C]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${getCategoryColor(category).badge}`}
                  >
                    {category}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[#0B0F17]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {description}
                </p>
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs font-semibold text-[#FF4D1C] group-hover:text-[#E03E10]">
                Explore {category} SKUs
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
