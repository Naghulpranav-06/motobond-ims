import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Filter,
  Layers,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  COMPANY_NAME,
  getCategoryColor,
  TAPE_CATEGORIES,
} from '../../constants/catalog.js';
import { fetchProducts } from '../../services/productsApi.js';
import ProductQuickViewModal from './ProductQuickViewModal.jsx';

const PAGE_SIZE = 12;

function getVariantSubtitle(product, allVariants) {
  const parts = [];
  const diffField = (key, label) => {
    const values = new Set(allVariants.map((v) => v[key]).filter(Boolean));
    if (allVariants.length === 1 || values.size > 1) {
      if (product[key]) parts.push(label ? `${label}: ${product[key]}` : product[key]);
    }
  };

  diffField('adhesiveChemistry', '');
  diffField('linerColour', 'Liner');
  diffField('temperatureRating', 'Temp');
  diffField('oemGrade', 'Grade');

  if (parts.length === 0) {
    const fallback = [
      product.adhesiveChemistry,
      product.linerColour,
      product.temperatureRating,
      product.oemGrade,
    ].filter(Boolean);
    return fallback.length > 0
      ? fallback.slice(0, 2).join(' • ')
      : `Brand: ${product.brand}`;
  }
  return parts.join(' • ');
}

export default function SpecFinderSection({
  selectedCategory,
  onSelectCategory,
  onEnquireProduct,
  bondMatch = null,
  onMatchedCountChange,
  hasBasketSku,
  onToggleBasketSku,
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [widthFilter, setWidthFilter] = useState('');
  const [thicknessFilter, setThicknessFilter] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeVariantByGroup, setActiveVariantByGroup] = useState({});
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProducts({ isActive: true });
      setProducts(data.products || []);
    } catch (err) {
      setError(
        err.message || `Unable to reach ${COMPANY_NAME} live product catalog.`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const widthOptions = useMemo(() => {
    const unique = new Set(products.map((p) => p.widthMm).filter(Boolean));
    return Array.from(unique).sort((a, b) => a - b);
  }, [products]);

  const thicknessOptions = useMemo(() => {
    const unique = new Set(products.map((p) => p.thicknessMm).filter(Boolean));
    return Array.from(unique).sort((a, b) => a - b);
  }, [products]);

  const isHighlightedMatch = useCallback(
    (product) =>
      Boolean(
        bondMatch?.active &&
          product.category === bondMatch.category &&
          Number(product.thicknessMm) >= Number(bondMatch.minThicknessMm || 0)
      ),
    [bondMatch]
  );

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const matched = products.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }
      if (widthFilter && Number(product.widthMm) !== Number(widthFilter)) {
        return false;
      }
      if (
        thicknessFilter &&
        Number(product.thicknessMm) !== Number(thicknessFilter)
      ) {
        return false;
      }
      if (query) {
        const haystack = `${product.sku} ${product.name} ${product.brand} ${product.category} ${product.adhesiveChemistry || ''} ${product.oemGrade || ''}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    if (!bondMatch?.active) return matched;
    return [...matched].sort((a, b) => {
      const aMatch = isHighlightedMatch(a) ? 1 : 0;
      const bMatch = isHighlightedMatch(b) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [
    products,
    selectedCategory,
    widthFilter,
    thicknessFilter,
    searchTerm,
    bondMatch?.active,
    isHighlightedMatch,
  ]);

  const groupedProducts = useMemo(() => {
    const map = new Map();
    for (const product of filteredProducts) {
      const productLine = String(product.name || '')
        .replace(/\s+\d+(?:\.\d+)?mm\s*x\s*\d+(?:\.\d+)?mm$/i, '')
        .trim();
      const baseKey = `${product.brand}|${productLine}|${product.widthMm}|${product.thicknessMm}`;
      if (!map.has(baseKey)) {
        map.set(baseKey, { baseKey, variants: [] });
      }
      map.get(baseKey).variants.push(product);
    }
    return Array.from(map.values());
  }, [filteredProducts]);

  useEffect(() => {
    if (!onMatchedCountChange) return;
    if (!bondMatch?.active || loading || error) {
      onMatchedCountChange(null);
      return;
    }
    const count = products.filter((p) => isHighlightedMatch(p)).length;
    onMatchedCountChange(count);
  }, [
    products,
    loading,
    error,
    bondMatch?.active,
    isHighlightedMatch,
    onMatchedCountChange,
  ]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, widthFilter, thicknessFilter, searchTerm]);

  const visibleGroups = groupedProducts.slice(0, visibleCount);

  const clearFilters = () => {
    onSelectCategory('All');
    setSearchTerm('');
    setWidthFilter('');
    setThicknessFilter('');
  };

  return (
    <section id="spec-finder" className="bg-millimeter-grid py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-[#FF4D1C] uppercase">
              Live Engineering Catalog
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B0F17]">
              Automotive Tape Spec Finder
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Filter {COMPANY_NAME} specifications from the live catalog by
              adhesive category, slit width, thickness, or SKU. Click any card
              for full datasheet specs or check SKUs to build a quote basket.
            </p>
          </div>

          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Catalog
          </button>
        </div>

        {/* Filter Controls */}
        <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...TAPE_CATEGORIES].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                    active
                      ? 'bg-[#0B0F17] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by SKU (e.g. MB-VHB-001), tape name, chemistry, or brand..."
                aria-label="Search by SKU, tape name, or brand"
                className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <select
                value={widthFilter}
                onChange={(e) => setWidthFilter(e.target.value)}
                aria-label="Filter by width in millimetres"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#FF4D1C] focus:outline-none"
              >
                <option value="">All Widths (mm)</option>
                {widthOptions.map((w) => (
                  <option key={w} value={w}>
                    {w} mm
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={thicknessFilter}
                onChange={(e) => setThicknessFilter(e.target.value)}
                aria-label="Filter by thickness in millimetres"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#FF4D1C] focus:outline-none"
              >
                <option value="">All Thicknesses (mm)</option>
                {thicknessOptions.map((t) => (
                  <option key={t} value={t}>
                    {t} mm
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              Showing <strong className="text-slate-900">{visibleGroups.length}</strong> of{' '}
              <strong className="text-slate-900">{groupedProducts.length}</strong>{' '}
              product groups ({filteredProducts.length} matching SKUs)
            </span>

            {(selectedCategory !== 'All' ||
              searchTerm ||
              widthFilter ||
              thicknessFilter) && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-semibold text-[#FF4D1C] hover:underline"
              >
                Reset all filters
              </button>
            )}
          </div>
        </div>

        {/* Loading / Error / Empty / Results States */}
        {loading ? (
          <div
            aria-label="Loading tape specifications"
            className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-xl border border-[#E2E8F0] bg-white p-5"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-24 rounded bg-slate-200" />
                  <div className="h-5 w-20 rounded-full bg-slate-200" />
                </div>
                <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
                <div className="mt-2 h-3.5 w-1/2 rounded bg-slate-100" />
                <div className="mt-4 h-16 rounded-lg bg-[#F5F4F0]" />
                <div className="mt-4 flex justify-between border-t border-slate-100 pt-3">
                  <div className="h-4 w-28 rounded bg-slate-200" />
                  <div className="h-4 w-16 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold">
                  Failed to load live product specifications
                </p>
                <p className="mt-0.5 text-xs text-rose-700">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadProducts}
              className="btn-obsidian rounded-lg px-4 py-2 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : groupedProducts.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-semibold text-[#0B0F17]">
              No matching tapes found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Adjust your category, width, thickness, or SKU search criteria.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="btn-obsidian mt-4 rounded-lg px-4 py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleGroups.map(({ baseKey, variants }) => {
                const chosenSku = activeVariantByGroup[baseKey];
                const product =
                  variants.find((v) => v.sku === chosenSku) || variants[0];
                const hasVariants = variants.length > 1;
                const highlighted = isHighlightedMatch(product);
                const categoryColor = getCategoryColor(product.category);
                const subtitle = getVariantSubtitle(product, variants);
                const checked = hasBasketSku ? hasBasketSku(product.sku) : false;

                return (
                  <article
                    key={baseKey}
                    onClick={() => setQuickViewProduct(product)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setQuickViewProduct(product);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Inspect ${product.sku} ${product.name}`}
                    className={`flex cursor-pointer flex-col justify-between rounded-xl border bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md focus:ring-2 focus:ring-[#FF4D1C] focus:outline-none ${
                      checked
                        ? 'border-[#FF4D1C] ring-1 ring-[#FF4D1C]/50'
                        : highlighted
                          ? 'border-emerald-400 ring-1 ring-emerald-400/50 hover:border-emerald-500'
                          : 'border-[#E2E8F0] hover:border-[#FF4D1C]/40'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <label
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex cursor-pointer items-center gap-1.5"
                            title="Add SKU to Quote Basket"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleBasketSku?.(product)}
                              aria-label={`Select ${product.sku} for quote basket`}
                              className="h-4 w-4 rounded border-slate-300 accent-[#FF4D1C]"
                            />
                            <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold whitespace-nowrap text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                              {product.sku}
                            </span>
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {hasVariants && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-amber-800 ring-1 ring-inset ring-amber-600/20">
                              <Layers className="h-3 w-3" />
                              Variant ({variants.length})
                            </span>
                          )}
                          {highlighted && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-emerald-800">
                              <CheckCircle2 className="h-3 w-3" />
                              Bond Match
                            </span>
                          )}
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${categoryColor.badge}`}
                          >
                            {product.category}
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-3 text-base font-semibold text-[#0B0F17]">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-600">
                        {subtitle}
                      </p>

                      {hasVariants && (
                        <div
                          className="mt-3 flex flex-wrap gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {variants.map((variant) => {
                            const activeVar = variant.sku === product.sku;
                            return (
                              <button
                                key={variant.sku}
                                type="button"
                                onClick={() =>
                                  setActiveVariantByGroup((prev) => ({
                                    ...prev,
                                    [baseKey]: variant.sku,
                                  }))
                                }
                                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold whitespace-nowrap transition ${
                                  activeVar
                                    ? 'bg-[#0B0F17] text-white dark:bg-[#FF4D1C] dark:text-white'
                                    : 'border border-slate-200 bg-[#F5F4F0] text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                                }`}
                              >
                                {variant.sku}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <dl className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-[#F5F4F0] p-3 text-xs">
                        <div>
                          <dt className="text-slate-500">Width</dt>
                          <dd className="mt-0.5 font-mono font-semibold whitespace-nowrap text-[#0B0F17]">
                            {product.widthMm} mm
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Thickness</dt>
                          <dd className="mt-0.5 font-mono font-semibold whitespace-nowrap text-[#0B0F17]">
                            {product.thicknessMm} mm
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Std Roll</dt>
                          <dd className="mt-0.5 font-mono font-semibold whitespace-nowrap text-[#0B0F17]">
                            {product.standardRollLengthM} m
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div className="text-xs">
                        <span className="text-slate-500">Available: </span>
                        <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                          {Number(product.availableLengthM || 0).toFixed(1)} m
                        </span>
                        <span className="text-slate-400">
                          {' '}
                          ({product.availableRollCount || 0} rolls)
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEnquireProduct(product);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap text-[#FF4D1C] hover:text-[#E03E10]"
                      >
                        Quote SKU
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {visibleCount < groupedProducts.length && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
                >
                  Load more specifications (
                  {groupedProducts.length - visibleCount} groups remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onRequestQuote={(prod) => {
            setQuickViewProduct(null);
            onEnquireProduct(prod);
          }}
        />
      )}
    </section>
  );
}
