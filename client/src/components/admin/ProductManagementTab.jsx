import { Pencil, Plus, Power, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getCategoryColor, TAPE_CATEGORIES } from '../../constants/catalog.js';
import { formatCurrency } from '../../utils/rollIds.js';
import ProductFormModal from './ProductFormModal.jsx';

export default function ProductManagementTab({
  products,
  initialCategory = 'All',
  initialStatusFilter = 'ALL',
  initialSearch = '',
  onCreateProduct,
  onUpdateProduct,
}) {
  const [category, setCategory] = useState(initialCategory);
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [search, setSearch] = useState(initialSearch);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [togglingId, setTogglingId] = useState('');
  const [visibleCount, setVisibleCount] = useState(25);

  useEffect(() => {
    setCategory(initialCategory);
    setStatusFilter(initialStatusFilter);
    setSearch(initialSearch);
    setVisibleCount(25);
  }, [initialCategory, initialStatusFilter, initialSearch]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (statusFilter === 'ACTIVE' && p.isActive === false) return false;
      if (statusFilter === 'INACTIVE' && p.isActive !== false) return false;
      if (query) {
        const hay = `${p.sku} ${p.name} ${p.brand}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [products, category, statusFilter, search]);

  const visible = filtered.slice(0, visibleCount);

  const handleSave = async (payload, id) => {
    if (id) {
      await onUpdateProduct(id, payload);
    } else {
      await onCreateProduct(payload);
    }
  };

  const handleToggleActive = async (product) => {
    setTogglingId(product._id);
    try {
      await onUpdateProduct(product._id, { isActive: product.isActive === false });
    } finally {
      setTogglingId('');
    }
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
                onClick={() => {
                  setCategory(cat);
                  setVisibleCount(25);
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

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
            className="btn-signal rounded-lg px-4 py-2 text-xs"
          >
            <Plus className="btn-icon h-4 w-4" />
            Add New Product
          </button>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <div className="relative sm:col-span-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(25);
              }}
              placeholder="Search products by SKU, name, or brand..."
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-[#FF4D1C] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by product active status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
          >
            <option value="ALL">All Statuses ({products.length})</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Deactivated Only</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase">
              <tr>
                <th className="min-w-[120px] px-4 py-3 whitespace-nowrap">SKU</th>
                <th className="px-4 py-3">Product &amp; Brand</th>
                <th className="min-w-[140px] px-4 py-3 whitespace-nowrap">Category</th>
                <th className="min-w-[145px] px-4 py-3 whitespace-nowrap">Dimensions &amp; Std Roll</th>
                <th className="px-4 py-3 whitespace-nowrap">Pricing (Buy / Sell)</th>
                <th className="px-4 py-3 whitespace-nowrap">Min Stock</th>
                <th className="px-4 py-3 whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visible.map((product) => {
                const isActive = product.isActive !== false;
                const categoryColor = getCategoryColor(product.category);
                return (
                  <tr
                    key={product._id}
                    className={!isActive ? 'bg-slate-50/70 opacity-75' : 'hover:bg-slate-50/70'}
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
                      {product.widthMm}mm &times; {product.thicknessMm}mm
                      <span className="block text-slate-400">
                        {product.standardRollLengthM} m / roll
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums">
                      <span className="font-semibold text-slate-800">
                        {formatCurrency(product.purchasePrice)}
                      </span>{' '}
                      /{' '}
                      <span className="font-semibold text-emerald-700">
                        {formatCurrency(product.sellingPrice)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700 tabular-nums">
                      {product.minStockMetres} m
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={togglingId === product._id}
                          onClick={() => handleToggleActive(product)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                            isActive
                              ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {visibleCount < filtered.length && (
          <div className="border-t border-[#E2E8F0] bg-slate-50 px-4 py-3 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 25)}
              className="text-xs font-semibold text-[#FF4D1C] hover:underline"
            >
              Load 25 more products ({filtered.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>

      {modalOpen && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
