import { ChevronRight, PackageSearch, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getCategoryColor, TAPE_CATEGORIES } from '../../constants/catalog.js';
import ProductRollsDrawer from './ProductRollsDrawer.jsx';

export default function InventoryViewTab({
  products,
  initialCategory = 'All',
  onCategoryChange,
  onToggleRollStatus,
  onNavigateToCut,
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [visibleCount, setVisibleCount] = useState(30);

  useEffect(() => {
    setCategory(initialCategory || 'All');
    setVisibleCount(30);
  }, [initialCategory]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      if (category !== 'All' && product.category !== category) {
        return false;
      }
      if (query) {
        const hay = `${product.sku} ${product.name} ${product.brand}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [products, category, search]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...TAPE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                onCategoryChange?.(cat);
                setVisibleCount(30);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-[#0B0F17] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(30);
            }}
            placeholder="Search products by name, SKU (e.g. MB-VHB-001), or brand..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#FF4D1C] focus:outline-none"
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          <PackageSearch className="mx-auto mb-2 h-6 w-6 text-slate-400" />
          No tape products match your search criteria.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <tr>
                  <th className="min-w-[120px] px-4 py-3 whitespace-nowrap">SKU</th>
                  <th className="px-4 py-3">Product Name</th>
                  <th className="min-w-[140px] px-4 py-3 whitespace-nowrap">Category</th>
                  <th className="min-w-[145px] px-4 py-3 whitespace-nowrap">Specs</th>
                  <th className="px-4 py-3 whitespace-nowrap">Available Stock (Excl. Damaged)</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Rolls &amp; Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visibleProducts.map((product) => {
                  const categoryColor = getCategoryColor(product.category);
                  return (
                  <tr
                    key={product._id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap text-[#0B0F17]">
                      {product.sku}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {product.brand}
                        {product.adhesiveChemistry ? ` • ${product.adhesiveChemistry}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${categoryColor.badge}`}
                      >
                        {product.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-slate-600 tabular-nums">
                      {product.widthMm} mm &times; {product.thicknessMm} mm
                      <span className="block text-slate-400">
                        Std: {product.standardRollLengthM} m
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <span className="font-bold text-emerald-700">
                        {Number(product.availableLengthM || 0).toFixed(2)} m
                      </span>
                      <span className="ml-1.5 text-xs text-slate-500">
                        ({product.availableRollCount || 0} rolls)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigateToCut(product._id)}
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Cut
                        </button>
                        <button
                          type="button"
                          onClick={() => setInspectedProduct(product)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0B0F17] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          Inspect Rolls
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {visibleCount < filteredProducts.length && (
            <div className="border-t border-[#E2E8F0] bg-slate-50 px-4 py-3 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 30)}
                className="text-xs font-semibold text-[#FF4D1C] hover:underline"
              >
                Show 30 more products ({filteredProducts.length - visibleCount}{' '}
                remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {inspectedProduct && (
        <ProductRollsDrawer
          product={inspectedProduct}
          onClose={() => setInspectedProduct(null)}
          onToggleRollStatus={onToggleRollStatus}
        />
      )}
    </div>
  );
}
