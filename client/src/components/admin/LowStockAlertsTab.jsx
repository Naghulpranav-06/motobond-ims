import { AlertTriangle, Check, Download, PackagePlus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getCategoryColor, TAPE_CATEGORIES } from '../../constants/catalog.js';
import { downloadCsv } from '../../utils/csvExport.js';
import { useToast } from '../ToastProvider.jsx';

export default function LowStockAlertsTab({
  products,
  onUpdateMinStock,
  onOpenRestockModal,
  onOpenBulkRestockModal,
}) {
  const { showToast } = useToast();
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [draftLimits, setDraftLimits] = useState({});
  const [savingId, setSavingId] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const lowStockProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products
      .filter((product) => {
        if (product.isActive === false) return false;
        const available = Number(product.availableLengthM || 0);
        if (available >= Number(product.minStockMetres || 0)) return false;
        if (category !== 'All' && product.category !== category) return false;
        if (query) {
          const hay = `${product.sku} ${product.name} ${product.brand}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          (b.minStockMetres - (b.availableLengthM || 0)) -
          (a.minStockMetres - (a.availableLengthM || 0))
      );
  }, [products, category, search]);

  const visibleIds = useMemo(
    () => lowStockProducts.map((p) => p._id),
    [lowStockProducts]
  );

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedSet.has(id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedProducts = useMemo(
    () => lowStockProducts.filter((p) => selectedSet.has(p._id)),
    [lowStockProducts, selectedSet]
  );

  const handleSaveMinStock = async (product) => {
    const raw = draftLimits[product._id];
    const nextVal = Number(raw);
    if (!Number.isFinite(nextVal) || nextVal < 0) {
      setError('Minimum stock metres must be 0 or greater.');
      return;
    }

    setError('');
    setFeedback('');
    setSavingId(product._id);
    try {
      await onUpdateMinStock(product._id, { minStockMetres: nextVal });
      setFeedback(`Updated minStockMetres for ${product.sku} to ${nextVal} m.`);
      showToast({
        variant: 'success',
        title: `Updated ${product.sku}`,
        description: `Minimum stock threshold set to ${nextVal} m.`,
      });
      setDraftLimits((prev) => {
        const copy = { ...prev };
        delete copy[product._id];
        return copy;
      });
    } catch (err) {
      setError(err.message || 'Failed to update minimum stock.');
    } finally {
      setSavingId('');
    }
  };

  const handleExportCsv = () => {
    const filename = 'motobond-low-stock-alerts.csv';
    downloadCsv(
      filename,
      [
        'SKU',
        'Product Name',
        'Category',
        'Brand',
        'Available Metres (m)',
        'Available Rolls',
        'Min Stock Metres (m)',
        'Shortfall Metres (m)',
      ],
      lowStockProducts.map((product) => {
        const available = Number(product.availableLengthM || 0);
        const deficit = Math.max(0, product.minStockMetres - available);
        return [
          product.sku,
          product.name,
          product.category,
          product.brand,
          available.toFixed(2),
          product.availableRollCount || 0,
          product.minStockMetres,
          deficit.toFixed(2),
        ];
      })
    );
    showToast({
      variant: 'info',
      title: 'Low-Stock Report Exported',
      description: `Downloaded ${lowStockProducts.length} alert(s) to ${filename}.`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...TAPE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  category === cat
                    ? 'bg-[#0B0F17] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedProducts.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenBulkRestockModal?.(selectedProducts)}
                className="btn-signal rounded-lg px-3.5 py-1.5 text-xs"
              >
                <PackagePlus className="btn-icon h-3.5 w-3.5" />
                Restock Selected ({selectedProducts.length})
              </button>
            )}

            <button
              type="button"
              disabled={lowStockProducts.length === 0}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5 text-[#FF4D1C]" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter low-stock products by SKU, name, or brand..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm focus:border-[#FF4D1C] focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {lowStockProducts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-emerald-600" />
          No active products fall below minStockMetres for the selected filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all low-stock SKUs"
                      className="h-4 w-4 rounded border-slate-300 accent-[#FF4D1C]"
                    />
                  </th>
                  <th className="min-w-[120px] px-4 py-3 whitespace-nowrap">SKU</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3 whitespace-nowrap">Undamaged Available</th>
                  <th className="px-4 py-3 whitespace-nowrap">Shortfall</th>
                  <th className="px-4 py-3 whitespace-nowrap">Min Stock (m)</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {lowStockProducts.map((product) => {
                  const available = Number(product.availableLengthM || 0);
                  const deficit = Math.max(0, product.minStockMetres - available);
                  const categoryColor = getCategoryColor(product.category);
                  const isSelected = selectedSet.has(product._id);
                  const draftVal =
                    draftLimits[product._id] !== undefined
                      ? draftLimits[product._id]
                      : String(product.minStockMetres);
                  const hasPendingEdit =
                    draftLimits[product._id] !== undefined &&
                    Number(draftLimits[product._id]) !== product.minStockMetres;

                  return (
                    <tr
                      key={product._id}
                      className={
                        isSelected
                        ? 'bg-orange-50/40 dark:bg-orange-950/30'
                        : 'hover:bg-slate-200/70 dark:hover:bg-slate-800/90'
                      }
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRow(product._id)}
                          aria-label={`Select ${product.sku} for bulk restock`}
                          className="h-4 w-4 rounded border-slate-300 accent-[#FF4D1C]"
                        />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap text-[#0B0F17]">
                        {product.sku}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {product.name}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${categoryColor.badge}`}
                          >
                            {product.category}
                          </span>
                          <span className="text-xs text-slate-500">
                            {product.brand}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap text-amber-700 tabular-nums">
                        {available.toFixed(2)} m ({product.availableRollCount || 0}{' '}
                        rolls)
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap text-rose-700 tabular-nums">
                        -{deficit.toFixed(2)} m
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={draftVal}
                            onChange={(e) =>
                              setDraftLimits((prev) => ({
                                ...prev,
                                [product._id]: e.target.value,
                              }))
                            }
                            aria-label={`Minimum stock metres for ${product.sku}`}
                            className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums focus:border-[#FF4D1C] focus:outline-none"
                          />
                          {hasPendingEdit && (
                            <button
                              type="button"
                              disabled={savingId === product._id}
                              onClick={() => handleSaveMinStock(product)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Save
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenRestockModal(product)}
                          className="btn-signal rounded-lg px-3 py-1.5 text-xs"
                        >
                          <PackagePlus className="btn-icon h-3.5 w-3.5" />
                          Restock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
