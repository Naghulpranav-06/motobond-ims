import { Printer, X } from 'lucide-react';
import { useMemo } from 'react';
import { COMPANY_NAME } from '../../constants/catalog.js';

/**
 * Deterministic 1D industrial barcode SVG bars derived from rollId characters.
 */
function buildBarcodeBars(value) {
  const text = String(value || 'MB-ROLL').toUpperCase();
  const bars = [];
  let cursorX = 8;

  // Start guard pattern
  bars.push({ x: cursorX, w: 2 }, { x: cursorX + 4, w: 1 }, { x: cursorX + 7, w: 2 });
  cursorX += 12;

  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    for (let bit = 0; bit < 4; bit += 1) {
      const isWide = ((code >> bit) & 1) === 1;
      const barWidth = isWide ? 3 : 1.5;
      bars.push({ x: cursorX, w: barWidth });
      const gapWidth = ((code >> (bit + 3)) & 1) === 1 ? 2.5 : 1.5;
      cursorX += barWidth + gapWidth;
    }
  }

  // Stop guard pattern
  bars.push({ x: cursorX, w: 2 }, { x: cursorX + 4, w: 1 }, { x: cursorX + 7, w: 2 });
  cursorX += 16;

  return { bars, totalWidth: cursorX };
}

/**
 * Deterministic 21x21 QR-style matrix SVG with 3 finder squares + seeded data modules.
 */
function buildQrMatrix(seedText) {
  const size = 21;
  const grid = Array.from({ length: size }, () => Array(size).fill(false));

  const paintFinder = (top, left) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[top + r][left + c] = isBorder || isCore;
      }
    }
  };

  paintFinder(0, 0);
  paintFinder(0, size - 7);
  paintFinder(size - 7, 0);

  const inFinderZone = (r, c) =>
    (r < 8 && c < 8) ||
    (r < 8 && c >= size - 8) ||
    (r >= size - 8 && c < 8);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (inFinderZone(r, c)) continue;
      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0;
        continue;
      }
      hash ^= r * 31 + c * 17;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash >>> 0) % 2 === 0;
    }
  }

  return grid;
}

export default function RollTagModal({ roll, product = null, onClose }) {
  const resolvedProduct =
    typeof roll?.productId === 'object' && roll.productId !== null
      ? roll.productId
      : product;

  const sku = resolvedProduct?.sku || 'N/A';
  const productName = resolvedProduct?.name || 'Automotive Adhesive Tape';

  const barcode = useMemo(
    () => buildBarcodeBars(roll?.rollId),
    [roll?.rollId]
  );
  const qrGrid = useMemo(
    () =>
      buildQrMatrix(
        `${roll?.rollId || ''}|${sku}|${roll?.batchNumber || ''}|${roll?.remainingLengthM ?? ''}`
      ),
    [roll?.rollId, sku, roll?.batchNumber, roll?.remainingLengthM]
  );

  if (!roll) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Thermal roll tag for ${roll.rollId}`}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div>
            <h3 className="text-base font-bold text-[#0B0F17]">
              Industrial Thermal Roll Tag
            </h3>
            <p className="text-xs text-slate-500">
              {COMPANY_NAME} &bull; Print-ready roll label
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E2E8F0] p-1.5 text-slate-500 hover:bg-slate-50"
            aria-label="Close thermal label modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Printable Thermal Label Surface */}
        <div
          id="motobond-thermal-label"
          className="rounded-xl border-2 border-[#0B0F17] bg-white p-4 text-[#0B0F17]"
        >
          <div className="flex items-start justify-between border-b-2 border-[#0B0F17] pb-2">
            <div>
              <p className="text-[10px] font-bold tracking-widest uppercase">
                {COMPANY_NAME}
              </p>
              <p className="font-mono text-xl font-black tracking-tight">
                {roll.rollId}
              </p>
            </div>
            <span className="rounded border border-[#0B0F17] px-2 py-0.5 text-[10px] font-bold uppercase">
              {roll.status}
            </span>
          </div>

          <div className="mt-3 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1.5 text-xs">
              <div>
                <span className="block text-[10px] font-bold text-slate-500 uppercase">
                  SKU
                </span>
                <span className="font-mono font-bold">{sku}</span>
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-500 uppercase">
                  Product
                </span>
                <span className="line-clamp-2 font-semibold leading-tight">
                  {productName}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="block text-[10px] font-bold text-slate-500 uppercase">
                    Length (Rem / Orig)
                  </span>
                  <span className="font-mono font-bold tabular-nums">
                    {roll.remainingLengthM} / {roll.originalLengthM} m
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-500 uppercase">
                    Batch No.
                  </span>
                  <span className="font-mono font-bold">
                    {roll.batchNumber}
                  </span>
                </div>
              </div>
            </div>

            {/* Deterministic SVG QR Code */}
            <svg
              viewBox="0 0 21 21"
              className="h-20 w-20 shrink-0 border border-slate-300 bg-white p-1"
              aria-label={`QR matrix for ${roll.rollId}`}
            >
              {qrGrid.map((row, rIdx) =>
                row.map((filled, cIdx) =>
                  filled ? (
                    <rect
                      key={`${rIdx}-${cIdx}`}
                      x={cIdx}
                      y={rIdx}
                      width={1}
                      height={1}
                      fill="#0B0F17"
                    />
                  ) : null
                )
              )}
            </svg>
          </div>

          {/* Deterministic SVG Linear Barcode */}
          <div className="mt-3 border-t border-dashed border-slate-400 pt-2.5 text-center">
            <svg
              viewBox={`0 0 ${barcode.totalWidth} 36`}
              className="mx-auto h-10 w-full max-w-[280px]"
              preserveAspectRatio="none"
              aria-label={`Barcode for ${roll.rollId}`}
            >
              {barcode.bars.map((bar, idx) => (
                <rect
                  key={idx}
                  x={bar.x}
                  y={2}
                  width={bar.w}
                  height={32}
                  fill="#0B0F17"
                />
              ))}
            </svg>
            <p className="mt-1 font-mono text-[11px] font-bold tracking-[0.22em]">
              *{roll.rollId}*
            </p>
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-signal rounded-lg px-4 py-2 text-xs"
          >
            <Printer className="btn-icon h-4 w-4" />
            Print Roll Tag
          </button>
        </div>
      </div>
    </div>
  );
}
