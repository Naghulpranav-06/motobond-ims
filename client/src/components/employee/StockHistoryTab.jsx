import { Download, History, Loader2, RefreshCw, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  formatMovementDelta,
  getMovementMeta,
} from '../../constants/catalog.js';
import { fetchTransactions } from '../../services/transactionsApi.js';
import { downloadCsv } from '../../utils/csvExport.js';
import { useToast } from '../ToastProvider.jsx';

const TYPE_FILTERS = ['ALL', 'RECEIPT', 'CUT', 'DAMAGE_ADJUSTMENT'];

function normalizeOperator(raw) {
  const trimmed = String(raw ?? '').trim();
  return trimmed || 'Unknown';
}

export default function StockHistoryTab({
  initialTransactions = [],
  dateRange = 'ALL',
}) {
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState(initialTransactions);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [operatorFilter, setOperatorFilter] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (typeFilter === 'ALL') {
      setTransactions(initialTransactions);
    }
  }, [initialTransactions, typeFilter]);

  const loadTransactions = useCallback(async (selectedType) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTransactions({
        type: selectedType,
        limit: 500,
      });
      setTransactions(data.transactions || []);
    } catch (err) {
      setError(err.message || 'Failed to load transaction audit log.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleTypeSelect = (nextType) => {
    setTypeFilter(nextType);
    loadTransactions(nextType);
  };

  const operatorOptions = useMemo(() => {
    const unique = new Set(
      transactions.map((tx) => normalizeOperator(tx.operatorName))
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [transactions]);

  const filtered = useMemo(() => {
    const cutoff =
      dateRange === '7D'
        ? Date.now() - 7 * 24 * 60 * 60 * 1000
        : dateRange === '30D'
          ? Date.now() - 30 * 24 * 60 * 60 * 1000
          : null;

    return transactions.filter((tx) => {
      if (cutoff && new Date(tx.createdAt).getTime() < cutoff) {
        return false;
      }
      const op = normalizeOperator(tx.operatorName);
      if (operatorFilter !== 'ALL' && op !== operatorFilter) {
        return false;
      }
      if (debouncedSearch) {
        const productName = tx.productId?.name || '';
        const productSku = tx.productId?.sku || '';
        const hay = `${tx.rollId} ${op} ${productName} ${productSku} ${tx.operatorNote || ''}`.toLowerCase();
        if (!hay.includes(debouncedSearch)) return false;
      }
      return true;
    });
  }, [transactions, dateRange, operatorFilter, debouncedSearch]);

  const handleExportCsv = () => {
    const filename = `motobond-stock-history-${typeFilter.toLowerCase()}-${dateRange.toLowerCase()}.csv`;
    downloadCsv(
      filename,
      [
        'Timestamp',
        'Movement Type',
        'Operator',
        'Roll ID',
        'Product SKU',
        'Product Name',
        'Length Delta',
        'Previous Length (m)',
        'New Length (m)',
        'Operator Note',
      ],
      filtered.map((tx) => [
        new Date(tx.createdAt).toISOString(),
        getMovementMeta(tx.type).label,
        normalizeOperator(tx.operatorName),
        tx.rollId,
        tx.productId?.sku || '',
        tx.productId?.name || '',
        formatMovementDelta(tx.lengthDeltaM),
        tx.previousLengthM,
        tx.newLengthM,
        tx.operatorNote || '',
      ])
    );
    showToast({
      variant: 'info',
      title: 'Stock History Exported',
      description: `Downloaded ${filtered.length} record(s) to ${filename}.`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {TYPE_FILTERS.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handleTypeSelect(type)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  typeFilter === type
                    ? 'bg-[#0B0F17] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {type === 'ALL' ? 'All' : getMovementMeta(type).label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5 text-[#FF4D1C]" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => loadTransactions(typeFilter)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Log
            </button>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <div className="relative sm:col-span-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by Roll ID, Operator, product SKU, or note..."
              aria-label="Search stock history by Roll ID or Operator"
              className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#FF4D1C] focus:outline-none"
            />
          </div>

          <select
            value={operatorFilter}
            onChange={(e) => setOperatorFilter(e.target.value)}
            aria-label="Filter by operator"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#FF4D1C] focus:outline-none"
          >
            <option value="ALL">All Operators</option>
            {operatorOptions.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white py-12 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-[#FF4D1C]" />
          Loading transaction history...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          <History className="mx-auto mb-2 h-6 w-6 text-slate-400" />
          No matching inventory transactions found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">Timestamp</th>
                  <th className="min-w-[140px] px-4 py-3 whitespace-nowrap">Movement</th>
                  <th className="min-w-[130px] px-4 py-3 whitespace-nowrap">Roll ID</th>
                  <th className="min-w-[160px] px-4 py-3">Product (Name / SKU)</th>
                  <th className="px-4 py-3 whitespace-nowrap">Metres Changed</th>
                  <th className="px-4 py-3 whitespace-nowrap">Operator</th>
                  <th className="px-4 py-3">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((tx) => {
                  const meta = getMovementMeta(tx.type);
                  const deltaDisplay = formatMovementDelta(tx.lengthDeltaM);
                  const isZeroDelta = Math.abs(Number(tx.lengthDeltaM || 0)) < 0.0001;
                  const opName = normalizeOperator(tx.operatorName);

                  return (
                    <tr key={tx._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 text-xs whitespace-nowrap text-slate-500 tabular-nums">
                        {new Date(tx.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap text-[#0B0F17]">
                        {tx.rollId}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-slate-900">
                          {tx.productId?.name || 'Product'}
                        </p>
                        <p className="font-mono text-[11px] whitespace-nowrap text-slate-500">
                          {tx.productId?.sku || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap tabular-nums">
                        <span
                          className={`font-mono font-bold ${
                            isZeroDelta ? 'text-slate-600' : meta.deltaClass
                          }`}
                        >
                          {deltaDisplay}
                        </span>
                        <span className="block font-mono text-[11px] text-slate-400">
                          {tx.previousLengthM} m &rarr; {tx.newLengthM} m
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap text-[#0B0F17]">
                        {opName}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {tx.operatorNote || '—'}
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
