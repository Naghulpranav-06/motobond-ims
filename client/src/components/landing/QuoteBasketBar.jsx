import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';

export default function QuoteBasketBar({
  items,
  maxItems,
  onRemoveItem,
  onClearBasket,
  onRequestQuote,
}) {
  const [expanded, setExpanded] = useState(false);

  if (!items || items.length === 0) return null;

  return (
    <div
      className="fixed right-0 bottom-0 left-0 z-50 border-t border-[#0B0F17] bg-[#0B0F17] text-white shadow-2xl"
      role="region"
      aria-label="Quote Basket"
    >
      {expanded && (
        <div className="mx-auto max-w-7xl border-b border-white/10 px-4 py-3 sm:px-6 lg:px-8">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-[#FF8A68] uppercase">
              Selected SKUs for Consolidated Quote ({items.length} / {maxItems})
            </span>
            <button
              type="button"
              onClick={onClearBasket}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          </div>
          <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto py-1">
            {items.map((item) => (
              <div
                key={item.sku}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs"
              >
                <span className="font-mono font-bold text-[#FF8A68]">
                  {item.sku}
                </span>
                <span className="max-w-[180px] truncate text-slate-200">
                  {item.name}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.sku)}
                  aria-label={`Remove ${item.sku} from quote basket`}
                  className="rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-2.5 text-left text-xs sm:text-sm"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF4D1C] font-mono text-xs font-bold text-white">
            {items.length}
          </span>
          <div>
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <ClipboardList className="h-4 w-4 text-[#FF8A68]" />
              Quote Basket ({items.length} / {maxItems} SKUs)
              {expanded ? (
                <ChevronDown className="h-4 w-4 text-slate-300" />
              ) : (
                <ChevronUp className="h-4 w-4 text-slate-300" />
              )}
            </span>
            <span className="block text-[11px] text-slate-400">
              {expanded ? 'Hide review list' : 'Tap to review selected SKUs'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onRequestQuote}
          className="btn-signal rounded-lg px-4 py-2.5 text-xs sm:px-5 sm:text-sm"
        >
          Request Quote
          <ArrowRight className="btn-icon h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
