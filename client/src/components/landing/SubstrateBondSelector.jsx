import {
  ArrowDown,
  CheckCircle2,
  FlaskConical,
  Layers,
  RotateCcw,
  Thermometer,
  Wrench,
} from 'lucide-react';
import { COMPANY_NAME } from '../../constants/catalog.js';
import {
  SUBSTRATE_OPTIONS,
  THERMAL_ENVIRONMENTS,
} from '../../utils/substrateAdvisor.js';

export default function SubstrateBondSelector({
  primarySubstrate,
  secondarySubstrate,
  thermalEnv,
  recommendation,
  isBondFilterActive,
  matchedSkuCount,
  onChangePrimary,
  onChangeSecondary,
  onChangeThermalEnv,
  onApplyToSpecFinder,
  onResetBondFilter,
}) {
  return (
    <section
      id="bond-selector"
      className="scroll-mt-20 border-b border-[#E2E8F0] bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-[#FF4D1C] uppercase">
              Interactive Engineering Advisor
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0B0F17] sm:text-3xl">
              Automotive Substrate Bond Selector
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Select your mating automotive substrates and thermal operating
              zone to identify the optimal {COMPANY_NAME} adhesive chemistry and
              automatically filter matching live SKUs below.
            </p>
          </div>

          {isBondFilterActive && (
            <button
              type="button"
              onClick={onResetBondFilter}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Bond Filter
            </button>
          )}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Selector Controls */}
          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-[#F5F4F0] p-6 lg:col-span-5">
            <div>
              <label
                htmlFor="primary-substrate"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B0F17] uppercase"
              >
                <Layers className="h-3.5 w-3.5 text-[#FF4D1C]" />
                1. Primary Substrate
              </label>
              <select
                id="primary-substrate"
                value={primarySubstrate}
                onChange={(e) => onChangePrimary(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#FF4D1C] focus:outline-none"
              >
                {SUBSTRATE_OPTIONS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="secondary-substrate"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B0F17] uppercase"
              >
                <Layers className="h-3.5 w-3.5 text-emerald-600" />
                2. Secondary Substrate
              </label>
              <select
                id="secondary-substrate"
                value={secondarySubstrate}
                onChange={(e) => onChangeSecondary(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#FF4D1C] focus:outline-none"
              >
                {SUBSTRATE_OPTIONS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#0B0F17] uppercase">
                <Thermometer className="h-3.5 w-3.5 text-amber-600" />
                3. Thermal Environment
              </span>
              <div className="grid gap-2">
                {THERMAL_ENVIRONMENTS.map((env) => {
                  const selected = thermalEnv === env;
                  return (
                    <button
                      key={env}
                      type="button"
                      onClick={() => onChangeThermalEnv(env)}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                        selected
                          ? 'border-[#0B0F17] bg-[#0B0F17] text-white shadow-xs'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <span>{env}</span>
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Recommendation Output Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-blue-200 bg-[#0B0F17] p-6 text-white shadow-sm lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-emerald-400" />
                  <span className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
                    Recommended {COMPANY_NAME} Chemistry
                  </span>
                </div>
                <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-200">
                  Category: {recommendation.category}
                </span>
              </div>

              <h3 className="mt-4 text-xl font-bold text-white sm:text-2xl">
                {recommendation.chemistry}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {recommendation.reason}
              </p>

              <div className="mt-5 rounded-xl border border-white/15 bg-white/[0.05] p-4">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-amber-300 uppercase">
                  <Wrench className="h-3.5 w-3.5" />
                  Surface Preparation Protocol ({primarySubstrate} &harr;{' '}
                  {secondarySubstrate})
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {recommendation.surfacePrep}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
              <div className="text-xs text-slate-300">
                <span className="block font-semibold text-emerald-300">
                  {matchedSkuCount !== null
                    ? `${matchedSkuCount} live ${recommendation.category} SKU(s) matched`
                    : `Auto-filtering ${recommendation.category} SKUs`}
                </span>
                <span>
                  Target thickness &ge; {recommendation.minThicknessMm} mm
                </span>
              </div>

              <button
                type="button"
                onClick={onApplyToSpecFinder}
                className="btn-signal rounded-lg px-4 py-2.5 text-xs"
              >
                View Highlighted SKUs in Spec Finder
                <ArrowDown className="btn-icon h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
