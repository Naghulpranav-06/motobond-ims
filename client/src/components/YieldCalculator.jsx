import { Calculator } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import {
  DEFAULT_PART_MM,
  MAX_PART_MM,
  MIN_PART_MM,
  calculateYield,
  clampPartLengthMm,
} from '../utils/yieldCalc.js';
import { formatINR } from '../utils/rollIds.js';

export default function YieldCalculator({
  standardRollLengthM,
  rolls = null,
  availableLengthM = 0,
  sellingPrice = null,
  priceBasis = 'roll',
  showCost = true,
}) {
  const inputId = useId();
  const sliderId = useId();
  const [rawInput, setRawInput] = useState(String(DEFAULT_PART_MM));

  const parsedPartMm = clampPartLengthMm(rawInput);
  const sliderValue = parsedPartMm ?? DEFAULT_PART_MM;

  const result = useMemo(
    () =>
      calculateYield({
        partMm: parsedPartMm,
        standardRollLengthM,
        rolls,
        availableLengthM,
        sellingPrice: showCost ? sellingPrice : null,
        priceBasis,
      }),
    [
      parsedPartMm,
      standardRollLengthM,
      rolls,
      availableLengthM,
      sellingPrice,
      priceBasis,
      showCost,
    ]
  );

  const handleNumberChange = (e) => {
    setRawInput(e.target.value);
  };

  const handleNumberBlur = () => {
    const clamped = clampPartLengthMm(rawInput);
    setRawInput(String(clamped ?? DEFAULT_PART_MM));
  };

  const handleSliderChange = (e) => {
    setRawInput(e.target.value);
  };

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[var(--surface-2)] p-4 dark:border-slate-800">
      <div className="flex items-center gap-2">
        <Calculator className="h-4 w-4 text-[#FF4D1C]" />
        <h4 className="text-xs font-bold tracking-wider text-[#0B0F17] uppercase dark:text-white">
          Parts Yield &amp; Cost Calculator
        </h4>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_140px] sm:items-center">
        <div>
          <label
            htmlFor={sliderId}
            className="block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Part / Emblem Strip Length (mm)
          </label>
          <input
            id={sliderId}
            type="range"
            min={MIN_PART_MM}
            max={MAX_PART_MM}
            step={5}
            value={sliderValue}
            onChange={handleSliderChange}
            aria-valuetext={`${sliderValue} millimetres`}
            className="mt-2 h-11 w-full cursor-pointer accent-[#FF4D1C]"
          />
        </div>
        <div>
          <label htmlFor={inputId} className="sr-only">
            Part length in millimetres
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id={inputId}
              type="number"
              min={MIN_PART_MM}
              max={MAX_PART_MM}
              value={rawInput}
              onChange={handleNumberChange}
              onBlur={handleNumberBlur}
              className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono text-sm font-semibold text-[#0B0F17] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              mm
            </span>
          </div>
        </div>
      </div>

      {!result.valid ? (
        <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
          Enter a valid part length between {MIN_PART_MM} mm and {MAX_PART_MM}{' '}
          mm.
        </p>
      ) : (
        <>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Parts / Standard Roll
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-[#0B0F17] dark:text-white">
                {result.partsPerRoll}
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Total Parts in Stock {result.isApprox ? '(approx.)' : ''}
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-[#0B0F17] dark:text-white">
                {result.totalPartsInStock}
              </p>
            </div>

            {showCost && result.hasPrice ? (
              <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Est. Cost / Part ({result.priceBasis === 'metre' ? 'per m' : 'per roll'})
                </p>
                <p className="mt-0.5 font-mono text-base font-bold text-emerald-700 dark:text-emerald-300">
                  {formatINR(result.costPerPart)}
                </p>
              </div>
            ) : showCost ? (
              <div className="rounded-lg border border-dashed border-[#E2E8F0] bg-white/60 p-2.5 dark:border-slate-700 dark:bg-slate-900/60">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Est. Cost / Part
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Price not set
                </p>
              </div>
            ) : null}
          </div>

          {result.partLongerThanRoll && (
            <p className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-300">
              Part length ({parsedPartMm} mm) exceeds standard roll length (
              {Number(standardRollLengthM || 0) * 1000} mm) — 0 parts per roll.
            </p>
          )}
          {!result.partLongerThanRoll && result.zeroStock && (
            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Zero available stock for this SKU.
            </p>
          )}
        </>
      )}
    </div>
  );
}
