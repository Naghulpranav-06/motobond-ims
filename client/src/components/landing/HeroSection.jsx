import { ArrowRight, ShieldCheck, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COMPANY_NAME } from '../../constants/catalog.js';
import { useCountUp } from '../../hooks/useCountUp.js';
import { INDUSTRIAL_HERO_IMAGE } from '../PortalBanner.jsx';
import TapeLayerPreview from './TapeLayerPreview.jsx';

export default function HeroSection() {
  const skuMetric = useCountUp({ target: 205, decimals: 0, suffix: '+' });
  const toleranceMetric = useCountUp({
    target: 0.1,
    decimals: 1,
    prefix: '±',
    suffix: ' mm',
  });
  const traceabilityMetric = useCountUp({
    target: 100,
    decimals: 0,
    suffix: '%',
  });

  const heroMetrics = [
    { label: 'Automotive Tape SKUs', value: skuMetric },
    { label: 'Slitting Tolerance', value: toleranceMetric },
    { label: 'Roll-Level Traceability', value: traceabilityMetric },
    { label: 'Damaged Stock Leakage', value: '0%' },
  ];
  return (
    <section className="relative overflow-hidden bg-[#0B0F17] text-white">
      <img
        src={INDUSTRIAL_HERO_IMAGE}
        alt="Motobond Industries automotive adhesive converting facility"
        loading="eager"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B0F17] via-[#0B0F17]/90 to-[#0B0F17]/75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 22%, #FF4D1C 0%, transparent 40%), radial-gradient(circle at 82% 72%, rgba(245, 244, 240, 0.25) 0%, transparent 42%)',
        }}
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF4D1C]/40 bg-[#FF4D1C]/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#FF8A68]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D1C]" />
            TIER 1 &amp; TIER 2 AUTOMOTIVE CONVERTING INFRASTRUCTURE
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
            Precision adhesive tapes engineered for modern automotive assembly.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {COMPANY_NAME} supplies OEM-qualified Acrylic Foam, VHB Structural,
            Harness Cloth, Thermal Foil, Masking, and NVH Damping rolls—backed
            by custom precision slitting and individual roll ID length
            accountability.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#spec-finder"
              className="btn-signal rounded-lg px-5 py-3 text-sm"
            >
              Launch Tape Spec Finder
              <ArrowRight className="btn-icon h-4 w-4" />
            </a>
            <a
              href="#enquiry"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15 active:scale-[0.98]"
            >
              Request Technical Quote
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {heroMetrics.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5"
              >
                <p className="font-mono text-lg font-bold text-white">
                  {item.value}
                </p>
                <p className="text-[11px] text-slate-300">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/10 pt-5 text-xs text-slate-300">
            <span className="font-semibold tracking-wider text-slate-400 uppercase">
              Direct Portals (Zero Login):
            </span>
            <Link
              to="/employee"
              className="inline-flex items-center gap-1.5 font-semibold text-[#FF8A68] hover:text-white"
            >
              <Wrench className="h-3.5 w-3.5" />
              Open Employee Portal
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Open Admin Portal
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <TapeLayerPreview />
        </div>
      </div>
    </section>
  );
}
