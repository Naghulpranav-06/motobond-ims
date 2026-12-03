import { ArrowRight, Printer, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  CATEGORY_IMAGES,
  COMPANY_NAME,
  getCategoryColor,
} from '../../constants/catalog.js';
import CategoryVisual from '../CategoryVisual.jsx';
import YieldCalculator from '../YieldCalculator.jsx';

export default function ProductQuickViewModal({
  product,
  onClose,
  onRequestQuote,
}) {
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  useEffect(() => {
    setBannerFailed(false);
  }, [product?.category]);

  useEffect(() => {
    if (!product) return undefined;
    previousFocusRef.current = document.activeElement;

    const getFocusable = () => {
      if (!modalRef.current) return [];
      return Array.from(
        modalRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const focusable = getFocusable();
    if (focusable.length > 0) {
      focusable[0].focus();
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Tab') {
        const nodes = getFocusable();
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [product, onClose]);

  if (!product) return null;

  const categoryColor = getCategoryColor(product.category);
  const availableMetres = Number(product.availableLengthM || 0);
  const availableRolls = Number(product.availableRollCount || 0);

  const specRows = [
    { label: 'SKU', value: product.sku, mono: true },
    { label: 'Brand / Manufacturer', value: product.brand },
    { label: 'Category', value: product.category },
    { label: 'Slit Width', value: `${product.widthMm} mm`, mono: true },
    { label: 'Thickness', value: `${product.thicknessMm} mm`, mono: true },
    {
      label: 'Standard Roll Length',
      value: `${product.standardRollLengthM} m`,
      mono: true,
    },
    ...(product.adhesiveChemistry
      ? [{ label: 'Adhesive Chemistry', value: product.adhesiveChemistry }]
      : []),
    ...(product.linerColour
      ? [{ label: 'Release Liner', value: product.linerColour }]
      : []),
    ...(product.temperatureRating
      ? [
          {
            label: 'Temperature Rating',
            value: product.temperatureRating,
            mono: true,
          },
        ]
      : []),
    ...(product.oemGrade
      ? [{ label: 'OEM Qualification Grade', value: product.oemGrade }]
      : []),
  ];

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div
          className={`relative mb-4 h-32 w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[var(--surface-2)] dark:border-slate-800 ${categoryColor.bannerTint || ''}`}
        >
          {!bannerFailed && CATEGORY_IMAGES[product.category] ? (
            <img
              src={CATEGORY_IMAGES[product.category].src}
              alt={CATEGORY_IMAGES[product.category].alt}
              width={800}
              height={450}
              decoding="async"
              onError={() => setBannerFailed(true)}
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          ) : (
            <CategoryVisual
              category={product.category}
              className="h-full w-full p-3"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
          />
        </div>

        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <CategoryVisual category={product.category} variant="chip" className="mt-1 h-7 w-7" />
            <div>
              <span className="text-[11px] font-bold tracking-widest text-[#FF4D1C] uppercase">
                {COMPANY_NAME} Technical Datasheet
              </span>
              <h3
                id="quick-view-title"
                className="mt-1 text-xl font-bold text-[#0B0F17]"
              >
                {product.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close datasheet modal"
            className="rounded-lg border border-[#E2E8F0] p-2 text-slate-500 hover:bg-[#F5F4F0] hover:text-[#0B0F17]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Printable Datasheet Body */}
        <div
          id="motobond-datasheet-print"
          className="mt-5 space-y-5 rounded-xl border border-[#E2E8F0] bg-[#F5F4F0]/60 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
            <div>
              <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                {COMPANY_NAME}
              </p>
              <p className="font-mono text-lg font-bold text-[#0B0F17]">
                {product.sku}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${categoryColor.badge}`}
            >
              {product.category}
            </span>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            {specRows.map((row) => (
              <div
                key={row.label}
                className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5"
              >
                <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                  {row.label}
                </dt>
                <dd
                  className={`mt-0.5 text-sm font-semibold text-[#0B0F17] ${
                    row.mono ? 'font-mono' : ''
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <YieldCalculator
            standardRollLengthM={product.standardRollLengthM}
            availableLengthM={availableMetres}
            sellingPrice={product.sellingPrice}
            showCost={Boolean(product.sellingPrice)}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs">
            <div>
              <span className="font-semibold text-emerald-900">
                Available Undamaged Roll Stock
              </span>
              <p className="text-emerald-700">
                Excludes all Damaged rolls from shop-floor inventory.
              </p>
            </div>
            <div className="text-right font-mono">
              <p className="text-base font-bold text-emerald-800">
                {availableMetres.toFixed(1)} m
              </p>
              <p className="text-[11px] text-emerald-700">
                {availableRolls} roll(s) available
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-titanium rounded-lg px-4 py-2.5 text-xs"
          >
            <Printer className="btn-icon h-4 w-4 text-[#0B0F17]" />
            Print / Save Datasheet
          </button>

          <button
            type="button"
            onClick={() => onRequestQuote(product)}
            className="btn-signal rounded-lg px-5 py-2.5 text-xs sm:text-sm"
          >
            Request Quote for This SKU
            <ArrowRight className="btn-icon h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
