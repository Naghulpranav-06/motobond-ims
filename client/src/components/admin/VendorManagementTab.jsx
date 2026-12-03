import { Building2, Eye, Pencil, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import VendorDetailsModal from './VendorDetailsModal.jsx';
import VendorFormModal from './VendorFormModal.jsx';

export default function VendorManagementTab({
  vendors,
  onCreateVendor,
  onUpdateVendor,
}) {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [inspectingVendor, setInspectingVendor] = useState(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return vendors;
    return vendors.filter((v) => {
      const hay = `${v.name} ${v.contactPerson} ${v.email} ${v.gstOrTaxId} ${(
        v.suppliedCategories || []
      ).join(' ')}`.toLowerCase();
      return hay.includes(query);
    });
  }, [vendors, search]);

  const handleSave = async (payload, id) => {
    if (id) {
      await onUpdateVendor(id, payload);
    } else {
      await onCreateVendor(payload);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="relative min-w-[260px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendors by name, contact, GST/Tax ID, or category..."
            className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-[#FF4D1C] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingVendor(null);
            setFormOpen(true);
          }}
          className="btn-signal rounded-lg px-4 py-2 text-xs"
        >
          <Plus className="btn-icon h-4 w-4" />
          Add Vendor
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((vendor) => (
          <article
            key={vendor._id}
            className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-900 font-mono text-xs font-bold text-white dark:border-orange-500/30 dark:bg-orange-500/20 dark:text-orange-300">
                    {vendor.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase() || '')
                      .join('')}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0B0F17]">
                      {vendor.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {vendor.contactPerson} &bull; {vendor.phone}
                    </p>
                  </div>
                </div>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                  {vendor.gstOrTaxId}
                </span>
              </div>

              <p className="mt-3 text-xs text-slate-600">{vendor.email}</p>
              <p className="mt-1 text-xs text-slate-500">{vendor.address}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {(vendor.suppliedCategories || []).map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF4D1C]"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  setEditingVendor(vendor);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setInspectingVendor(vendor)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0B0F17] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Eye className="h-3.5 w-3.5" />
                History &amp; Supplied Rolls
              </button>
            </div>
          </article>
        ))}
      </div>

      {formOpen && (
        <VendorFormModal
          vendor={editingVendor}
          onClose={() => {
            setFormOpen(false);
            setEditingVendor(null);
          }}
          onSave={handleSave}
        />
      )}

      {inspectingVendor && (
        <VendorDetailsModal
          vendor={inspectingVendor}
          onClose={() => setInspectingVendor(null)}
        />
      )}
    </div>
  );
}
