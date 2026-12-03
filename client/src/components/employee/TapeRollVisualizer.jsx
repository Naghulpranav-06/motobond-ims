import { AlertTriangle, Ban, Sparkles } from 'lucide-react';

export default function TapeRollVisualizer({
  roll,
  cutLengthInput,
  isBestFit = false,
}) {
  if (!roll) return null;

  const originalM = Math.max(Number(roll.originalLengthM) || 0, 0.01);
  const currentM = Math.max(Number(roll.remainingLengthM) || 0, 0);
  const isDamaged = roll.status === 'Damaged';
  const parsedCut = Number(cutLengthInput);
  const hasInput = cutLengthInput !== '';
  const isPositiveCut = hasInput && Number.isFinite(parsedCut) && parsedCut > 0;
  const isOverflow = isPositiveCut && parsedCut > currentM;
  const isInvalidNonPositive =
    hasInput && (!Number.isFinite(parsedCut) || parsedCut <= 0);

  const validCutM = !isDamaged && isPositiveCut && !isOverflow ? parsedCut : 0;
  const remainingM = Math.max(0, Number((currentM - validCutM).toFixed(4)));

  const currentPct = Math.min(100, Math.max(0, (currentM / originalM) * 100));
  const remainingPct = Math.min(100, Math.max(0, (remainingM / originalM) * 100));
  const cutPct = Math.max(0, currentPct - remainingPct);

  // Concentric SVG Geometry around inner 76mm industrial core (r=22)
  const coreRadius = 22;
  const maxAdhesiveThickness = 36;
  const remainingThickness = 4 + (remainingPct / 100) * maxAdhesiveThickness;
  const remainingTrackR = coreRadius + remainingThickness / 2;
  const circumference = 2 * Math.PI * remainingTrackR;
  const remainingArcLen = (remainingPct / 100) * circumference;
  const cutArcLen = (cutPct / 100) * circumference;

  const outerBoundaryR = coreRadius + 4 + (currentPct / 100) * maxAdhesiveThickness;

  return (
    <div
      className={`rounded-xl border p-4 transition-all ${
        isDamaged || isOverflow || isInvalidNonPositive
          ? 'border-rose-300 bg-rose-50/70'
          : 'border-[#E2E8F0] bg-[#F5F4F0]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isBestFit && !isDamaged && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
              <Sparkles className="h-3 w-3" />
              Best-Fit Roll
            </span>
          )}
          {isDamaged && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-inset ring-rose-600/20">
              <Ban className="h-3 w-3" />
              Damaged — Cut Locked
            </span>
          )}
          <span className="font-mono text-sm font-semibold text-[#0B0F17]">
            {roll.rollId}
          </span>
        </div>
        <span className="font-mono text-xs font-medium text-slate-600">
          Core: &Oslash; 76 mm &bull; Master: {originalM} m
        </span>
      </div>

      {/* Concentric SVG Gauge + Original -> Cut -> Remaining Telemetry */}
      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-40 w-40 shrink-0">
          <svg
            viewBox="0 0 150 150"
            className="h-full w-full"
            aria-label={`Concentric 76mm core tape roll visualizer for ${roll.rollId}`}
          >
            {/* Master original outer diameter silhouette */}
            <circle
              cx="75"
              cy="75"
              r={coreRadius + maxAdhesiveThickness}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Pre-cut outer adhesive boundary */}
            <circle
              cx="75"
              cy="75"
              r={outerBoundaryR}
              fill="rgba(11, 15, 23, 0.04)"
              className="transition-all duration-300"
            />

            {/* Concentric rotating progress arcs */}
            <g transform="rotate(-90 75 75)">
              <circle
                cx="75"
                cy="75"
                r={remainingTrackR}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth={remainingThickness}
                className="transition-all duration-300"
              />

              {/* Remaining adhesive layer */}
              <circle
                cx="75"
                cy="75"
                r={remainingTrackR}
                fill="none"
                stroke={isDamaged || isOverflow ? '#E11D48' : '#10B981'}
                strokeWidth={remainingThickness}
                strokeDasharray={`${remainingArcLen} ${Math.max(0, circumference - remainingArcLen)}`}
                strokeDashoffset={0}
                className="transition-all duration-300 ease-out"
              />

              {/* Cut deduction layer */}
              {cutArcLen > 0 && !isOverflow && !isDamaged && (
                <circle
                  cx="75"
                  cy="75"
                  r={remainingTrackR}
                  fill="none"
                  stroke="#FF4D1C"
                  strokeWidth={remainingThickness}
                  strokeDasharray={`${cutArcLen} ${Math.max(0, circumference - cutArcLen)}`}
                  strokeDashoffset={-remainingArcLen}
                  className="transition-all duration-300 ease-out"
                />
              )}
            </g>

            {/* Inner 76mm Industrial Core */}
            <circle
              cx="75"
              cy="75"
              r={coreRadius}
              fill="#FFFFFF"
              stroke="#0B0F17"
              strokeWidth="2.5"
            />
            <circle
              cx="75"
              cy="75"
              r={coreRadius - 4}
              fill="#F5F4F0"
              stroke="#CBD5E1"
              strokeWidth="1"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className={`font-mono text-xs font-bold ${
                isDamaged || isOverflow ? 'text-rose-700' : 'text-[#0B0F17]'
              }`}
            >
              76mm
            </span>
            <span className="font-mono text-[10px] font-semibold text-slate-500">
              {remainingPct.toFixed(0)}%
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-3">
          {/* Original -> Cut -> Remaining */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
              <span className="text-[11px] text-slate-500">Original</span>
              <p className="mt-0.5 font-mono text-sm font-semibold text-[#0B0F17]">
                {originalM} m
              </p>
              <span className="font-mono text-[10px] text-slate-400">
                Avail: {currentM} m
              </span>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
              <span className="text-[11px] text-slate-500">&rarr; Cut</span>
              <p
                className={`mt-0.5 font-mono text-sm font-semibold ${
                  isDamaged || isOverflow || isInvalidNonPositive
                    ? 'text-rose-600'
                    : 'text-[#FF4D1C]'
                }`}
              >
                {hasInput && Number.isFinite(parsedCut) ? `${parsedCut} m` : '0 m'}
              </p>
              <span className="font-mono text-[10px] text-slate-400">
                -{cutPct.toFixed(0)}%
              </span>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
              <span className="text-[11px] text-slate-500">&rarr; Remaining</span>
              <p
                className={`mt-0.5 font-mono text-sm font-semibold ${
                  isDamaged || isOverflow
                    ? 'text-rose-600'
                    : remainingM === 0 && isPositiveCut
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                }`}
              >
                {isOverflow ? 'LOCKED' : `${remainingM} m`}
              </p>
              <span className="font-mono text-[10px] text-slate-400">
                {remainingM === 0 && isPositiveCut ? 'Depleted' : 'After cut'}
              </span>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-600">
              <span>Concentric Adhesive Layer &amp; Linear Track</span>
              <span className="font-mono">
                {remainingM} / {originalM} m
              </span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`transition-all duration-300 ${
                  isDamaged || isOverflow ? 'bg-rose-600' : 'bg-emerald-500'
                }`}
                style={{ width: `${remainingPct}%` }}
              />
              {!isDamaged && !isOverflow && cutPct > 0 && (
                <div
                  className="bg-[#FF4D1C] transition-all duration-300"
                  style={{ width: `${cutPct}%` }}
                />
              )}
            </div>
          </div>

          {(isDamaged || isOverflow || isInvalidNonPositive) && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {isDamaged
                ? `Roll ${roll.rollId} is marked Damaged and locked from cutting.`
                : isOverflow
                  ? `Cut length (${parsedCut} m) exceeds remainingLengthM (${currentM} m).`
                  : 'Cut length must be greater than 0 m.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
