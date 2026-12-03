import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  IndianRupee,
  Download,
  Eye,
  EyeOff,
  Flame,
  Layers,
  Package,
  PieChart,
  Printer,
  Ruler,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  COMPANY_NAME,
  formatMovementDelta,
  getCategoryColor,
  getMovementMeta,
  TAPE_CATEGORIES,
} from '../../constants/catalog.js';
import { fetchTransactionSparklines } from '../../services/transactionsApi.js';
import { downloadCsv } from '../../utils/csvExport.js';
import { formatCurrency } from '../../utils/rollIds.js';
import { useToast } from '../ToastProvider.jsx';

const DATE_RANGES = [
  { id: '7D', label: '7D' },
  { id: '30D', label: '30D' },
  { id: 'ALL', label: 'All Time' },
];

function KpiSparkline({ points, strokeColor, unit }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!points || points.length < 2) {
    return (
      <p className="mt-2 text-[11px] font-medium text-slate-400 italic">
        not enough history
      </p>
    );
  }

  const values = points.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(maxVal - minVal, 1);
  const w = 120;
  const h = 28;

  const coords = points.map((pt, idx) => {
    const x = (idx / (points.length - 1)) * (w - 8) + 4;
    const y = h - 4 - ((pt.value - minVal) / span) * (h - 8);
    return { x, y, ...pt };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : null;

  return (
    <div
      className="relative mt-2"
      onClick={(e) => e.stopPropagation()}
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-7 w-full overflow-visible"
        aria-label="Movement sparkline"
      >
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polylinePoints}
        />
        {coords.map((pt, idx) => (
          <circle
            key={pt.date}
            cx={pt.x}
            cy={pt.y}
            r={hoveredIdx === idx ? 3.5 : 2}
            fill={hoveredIdx === idx ? '#0B0F17' : strokeColor}
            className="cursor-pointer"
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            onClick={() => setHoveredIdx(idx === hoveredIdx ? null : idx)}
          />
        ))}
      </svg>
      {activePoint && (
        <div className="mt-0.5 font-mono text-[10px] text-slate-600">
          {activePoint.date}: {activePoint.value} {unit}
        </div>
      )}
    </div>
  );
}

export default function ExecutiveDashboardTab({
  products,
  rolls = [],
  summary,
  transactions,
  dateRange = '30D',
  onChangeDateRange,
  onOpenLowStockTab,
  onOpenRestockModal,
  onNavigateProducts,
  onNavigateInventory,
  onNavigateRolls,
}) {
  const { showToast } = useToast();
  const [maskValue, setMaskValue] = useState(() => {
    try {
      return sessionStorage.getItem('motobond_mask_valuation') === 'true';
    } catch {
      return false;
    }
  });
  const [sparklineBuckets, setSparklineBuckets] = useState([]);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [hoveredSlice, setHoveredSlice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchTransactionSparklines(dateRange)
      .then((data) => {
        if (!cancelled) {
          setSparklineBuckets(data.buckets || []);
        }
      })
      .catch(() => {
        if (!cancelled) setSparklineBuckets([]);
      });
    return () => {
      cancelled = true;
    };
  }, [dateRange, transactions.length]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive !== false),
    [products]
  );

  // Filter movement-based transactions by dateRange (7D / 30D / ALL)
  const rangedTransactions = useMemo(() => {
    if (dateRange === 'ALL') return transactions;
    const days = dateRange === '7D' ? 7 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return transactions.filter(
      (tx) => new Date(tx.createdAt).getTime() >= cutoff
    );
  }, [transactions, dateRange]);

  // Snapshot Total Inventory Value (always reflects live state)
  const totalInventoryValue = useMemo(() => {
    return products.reduce((sum, product) => {
      const lengthM = Number(product.availableLengthM || 0);
      const stdLength = Number(product.standardRollLengthM || 0);
      const purchasePrice = Number(product.purchasePrice || 0);
      if (lengthM <= 0 || stdLength <= 0 || purchasePrice <= 0) {
        return sum;
      }
      return sum + lengthM * (purchasePrice / stdLength);
    }, 0);
  }, [products]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map(
      TAPE_CATEGORIES.map((cat) => [
        cat,
        { category: cat, metres: 0, value: 0, rollCount: 0 },
      ])
    );

    for (const product of products) {
      const entry = map.get(product.category);
      if (!entry) continue;
      const lengthM = Number(product.availableLengthM || 0);
      const stdLength = Number(product.standardRollLengthM || 0);
      const purchasePrice = Number(product.purchasePrice || 0);
      entry.metres += lengthM;
      entry.rollCount += Number(product.availableRollCount || 0);
      if (lengthM > 0 && stdLength > 0 && purchasePrice > 0) {
        entry.value += lengthM * (purchasePrice / stdLength);
      }
    }

    const list = Array.from(map.values()).sort((a, b) => b.value - a.value);
    const maxValue = Math.max(1, ...list.map((c) => c.value));

    return { list, maxValue };
  }, [products]);

  // Snapshot Roll Fleet Health Breakdown (always reflects live state)
  const fleetHealth = useMemo(() => {
    let fullCount = 0;
    let partialCount = 0;
    let damagedCount = 0;
    let depletedCount = 0;
    let fullMetres = 0;
    let partialMetres = 0;
    let damagedMetres = 0;

    for (const roll of rolls) {
      if (roll.status === 'Damaged') {
        damagedCount += 1;
        damagedMetres += Number(roll.remainingLengthM || 0);
      } else if (roll.status === 'Depleted' || roll.remainingLengthM <= 0) {
        depletedCount += 1;
      } else if (roll.remainingLengthM < roll.originalLengthM) {
        partialCount += 1;
        partialMetres += Number(roll.remainingLengthM || 0);
      } else {
        fullCount += 1;
        fullMetres += Number(roll.remainingLengthM || 0);
      }
    }

    const activeFleetTotal = fullCount + partialCount + damagedCount;
    const segments = [
      {
        filterKey: 'Full Master',
        label: 'Full Master Rolls',
        count: fullCount,
        metres: fullMetres,
        color: '#10b981',
        dotClass: 'bg-emerald-500',
        pct: activeFleetTotal ? (fullCount / activeFleetTotal) * 100 : 0,
      },
      {
        filterKey: 'Partially Cut',
        label: 'Partially Cut Rolls',
        count: partialCount,
        metres: partialMetres,
        color: '#FF4D1C',
        dotClass: 'bg-[#FF4D1C]',
        pct: activeFleetTotal ? (partialCount / activeFleetTotal) * 100 : 0,
      },
      {
        filterKey: 'Damaged',
        label: 'Damaged (Excluded)',
        count: damagedCount,
        metres: damagedMetres,
        color: '#E11D48',
        dotClass: 'bg-rose-600',
        pct: activeFleetTotal ? (damagedCount / activeFleetTotal) * 100 : 0,
      },
    ];

    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;
    const arcs = segments.map((seg) => {
      const length = (seg.pct / 100) * circumference;
      const arc = {
        ...seg,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -cumulative,
      };
      cumulative += length;
      return arc;
    });

    return {
      activeFleetTotal,
      depletedCount,
      radius,
      arcs,
    };
  }, [rolls]);

  // Top-5 Most-Cut Products from ranged CUT movements
  const topCutProducts = useMemo(() => {
    const byProduct = new Map();
    for (const tx of rangedTransactions) {
      if (tx.type !== 'CUT') continue;
      const cutMetres = Math.abs(Number(tx.lengthDeltaM || 0));
      if (cutMetres <= 0) continue;

      const prod = tx.productId;
      const key = String(prod?._id || prod || tx.rollId);
      if (!byProduct.has(key)) {
        byProduct.set(key, {
          key,
          sku: prod?.sku || 'SKU',
          name: prod?.name || 'Tape Product',
          category: prod?.category || '',
          totalCutM: 0,
          cutCount: 0,
        });
      }
      const entry = byProduct.get(key);
      entry.totalCutM += cutMetres;
      entry.cutCount += 1;
    }

    const sorted = Array.from(byProduct.values())
      .sort((a, b) => b.totalCutM - a.totalCutM)
      .slice(0, 5);
    const maxCut = Math.max(1, ...sorted.map((s) => s.totalCutM));
    return { list: sorted, maxCut };
  }, [rangedTransactions]);

  const lowStockProducts = useMemo(() => {
    return activeProducts
      .filter(
        (p) => Number(p.availableLengthM || 0) < Number(p.minStockMetres || 0)
      )
      .sort(
        (a, b) =>
          (b.minStockMetres - (b.availableLengthM || 0)) -
          (a.minStockMetres - (a.availableLengthM || 0))
      );
  }, [activeProducts]);

  const recentTransactions = rangedTransactions.slice(0, 10);

  const rollReceiptSeries = useMemo(
    () =>
      sparklineBuckets.map((b) => ({
        date: b.date,
        value: b.receiptRolls,
      })),
    [sparklineBuckets]
  );

  const netLengthSeries = useMemo(
    () =>
      sparklineBuckets.map((b) => ({
        date: b.date,
        value: b.netLengthDeltaM,
      })),
    [sparklineBuckets]
  );

  const handleExportDashboardCsv = () => {
    const filename = `motobond-executive-summary-${dateRange.toLowerCase()}.csv`;
    downloadCsv(
      filename,
      [
        'Section',
        'Label / SKU',
        'Metric 1',
        'Metric 2',
        'Date Range',
      ],
      [
        ...categoryBreakdown.list.map((c) => [
          'Category Valuation (Snapshot)',
          c.category,
          `${c.metres.toFixed(2)} m`,
          maskValue ? 'Masked' : formatCurrency(c.value),
          'Live',
        ]),
        ...topCutProducts.list.map((t) => [
          'Most-Cut Product',
          t.sku,
          `${t.totalCutM.toFixed(2)} m cut`,
          `${t.cutCount} cut events`,
          dateRange,
        ]),
      ]
    );
    showToast({
      variant: 'info',
      title: 'Dashboard CSV Exported',
      description: `Downloaded ${filename}`,
    });
  };

  const kpis = [
    {
      label: 'Total Active Products',
      value: activeProducts.length,
      sub: `${products.length} total catalog SKUs → View Active`,
      icon: Package,
      accent: 'bg-[#FF4D1C]/10 text-[#FF4D1C]',
      sparkline: null, // Active status changes are not recorded in Transaction log
      onClick: () =>
        onNavigateProducts?.({
          category: 'All',
          statusFilter: 'ACTIVE',
          search: '',
        }),
    },
    {
      label: 'Total Available Rolls',
      value: summary.availableRollCount ?? 0,
      sub: `${summary.damagedRollCount ?? 0} Damaged excluded → Inspect`,
      icon: Layers,
      accent: 'bg-emerald-50 text-emerald-700',
      sparkline: {
        points: rollReceiptSeries,
        color: '#10b981',
        unit: 'receipts',
      },
      onClick: () => onNavigateRolls?.('All'),
    },
    {
      label: 'Total Available Inventory (m)',
      value: `${Number(summary.availableTotalLengthM ?? 0).toFixed(2)} m`,
      sub: 'Undamaged length → Inventory View',
      icon: Ruler,
      accent: 'bg-[#F5F4F0] text-[#0B0F17]',
      sparkline: {
        points: netLengthSeries,
        color: '#FF4D1C',
        unit: 'm net',
      },
      onClick: () => onNavigateInventory?.('All'),
    },
    {
      label: 'Total Inventory Value',
      value: maskValue ? '₹ ••••••' : formatCurrency(totalInventoryValue),
      sub: maskValue
        ? 'Masked for demo • Click eye to reveal'
        : 'Purchase cost / m → All Products',
      icon: IndianRupee,
      accent: 'bg-emerald-50 text-emerald-700',
      isValuation: true,
      sparkline: null, // Historical unit prices are not versioned in Transaction log
      onClick: () =>
        onNavigateProducts?.({
          category: 'All',
          statusFilter: 'ALL',
          search: '',
        }),
    },
  ];

  return (
    <div id="motobond-admin-report" className="space-y-6">
      {/* Toolbar: Date Range Toggle (Movement Widgets Only) + Export CSV + Print PDF */}
      <div className="print-hide flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B0F17]">
            <Calendar className="h-4 w-4 text-[#FF4D1C]" />
            Movement Window:
          </span>
          <div className="inline-flex rounded-lg bg-[#F5F4F0] p-1 ring-1 ring-[#E2E8F0]">
            {DATE_RANGES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeDateRange?.(opt.id)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  dateRange === opt.id
                    ? 'bg-[#0B0F17] text-white'
                    : 'text-slate-600 hover:text-[#0B0F17]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-500">
            Applies to Movements, Most-Cut &amp; Sparklines only. Snapshot KPIs
            &amp; Fleet Health show live stock.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportDashboardCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-[#FF4D1C]" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-obsidian rounded-lg px-3.5 py-1.5 text-xs"
          >
            <Printer className="h-3.5 w-3.5 text-[#FF4D1C]" />
            Print PDF Report
          </button>
        </div>
      </div>

      {/* Executive KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(
          ({
            label,
            value,
            sub,
            icon: Icon,
            accent,
            isValuation,
            sparkline,
            onClick,
          }) => (
            <div
              key={label}
              role="button"
              tabIndex={0}
              onClick={onClick}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClick?.();
                }
              }}
              className="cursor-pointer rounded-xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#FF4D1C]/50 hover:shadow-md focus:ring-2 focus:ring-[#FF4D1C] focus:outline-none"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  {label}
                </span>
                <div className="flex items-center gap-1.5">
                  {isValuation && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMaskValue((prev) => {
                          const next = !prev;
                          try {
                            sessionStorage.setItem(
                              'motobond_mask_valuation',
                              String(next)
                            );
                          } catch {}
                          return next;
                        });
                      }}
                      className="print-hide rounded-lg border border-[#E2E8F0] p-1.5 text-slate-500 hover:bg-[#F5F4F0] hover:text-[#0B0F17]"
                      aria-label={
                        maskValue
                          ? 'Show total inventory value'
                          : 'Hide total inventory value'
                      }
                      title={maskValue ? 'Unmask valuation' : 'Mask valuation'}
                    >
                      {maskValue ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                  <span className={`rounded-lg p-2 ${accent}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-[#0B0F17] tabular-nums">
                {value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{sub}</p>

              {sparkline ? (
                <KpiSparkline
                  points={sparkline.points}
                  strokeColor={sparkline.color}
                  unit={sparkline.unit}
                />
              ) : (
                <p className="mt-2 text-[11px] font-medium text-slate-400 italic">
                  not enough history
                </p>
              )}
            </div>
          )
        )}
      </section>

      {/* Executive Visual Analytics Row */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* (a) Clickable Category Valuation Bars */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#FF4D1C]" />
              <div>
                <h3 className="text-sm font-bold text-[#0B0F17]">
                  Inventory Value &amp; Metres by Tape Category
                </h3>
                <p className="text-xs text-slate-500">
                  Snapshot valuation. Click any bar to open Inventory View
                  filtered to that category.
                </p>
              </div>
            </div>
          <div className="mt-2 flex h-8 items-center rounded-lg border border-[#E2E8F0] bg-[#F5F4F0] px-2.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            {hoveredCategory ? (
              <span className="truncate">
                {hoveredCategory.category}:{' '}
                {maskValue ? '₹ ••••' : formatCurrency(hoveredCategory.value)} (
                {hoveredCategory.metres.toFixed(1)} m)
              </span>
            ) : (
              <span className="truncate text-slate-500 dark:text-slate-400">
                Hover a category bar for details; click to filter
              </span>
            )}
          </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {categoryBreakdown.list.map((item) => {
              const widthPct = Math.max(
                3,
                (item.value / categoryBreakdown.maxValue) * 100
              );
              const catColor = getCategoryColor(item.category);
              return (
                <button
                  key={item.category}
                  type="button"
                  aria-label={`Filter Inventory View by ${item.category}`}
                  onMouseEnter={() => setHoveredCategory(item)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  onFocus={() => setHoveredCategory(item)}
                  onBlur={() => setHoveredCategory(null)}
                  onClick={() => onNavigateInventory?.(item.category)}
                  className="block w-full cursor-pointer space-y-1 rounded-lg bg-slate-100/60 p-1.5 text-left transition-colors duration-150 hover:bg-slate-200/70 focus:ring-2 focus:ring-[#FF4D1C] focus:outline-none dark:bg-white/[0.04] dark:hover:bg-white/[0.09]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                      <span className={`h-2 w-2 rounded-full ${catColor.dot}`} />
                      {item.category}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-white">
                        {maskValue ? '₹ ••••' : formatCurrency(item.value)}
                      </strong>{' '}
                      &bull; {item.metres.toFixed(1)} m ({item.rollCount} rolls)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${catColor.bar}`}
                      style={{ width: `${item.value > 0 ? widthPct : 0}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* (b) Clickable Fleet Health Donut + Most-Cut Products Top-5 */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-bold text-[#0B0F17]">
                    Roll Fleet Health Breakdown
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click a slice to inspect rolls ({fleetHealth.depletedCount}{' '}
                    Depleted)
                  </p>
                </div>
              </div>
              {hoveredSlice && (
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F5F4F0] px-2.5 py-1 font-mono text-[11px] text-[#0B0F17]">
                  {hoveredSlice.label}: {hoveredSlice.count} (
                  {hoveredSlice.metres.toFixed(1)} m)
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative h-36 w-36 shrink-0">
                <svg
                  viewBox="0 0 136 136"
                  className="h-full w-full -rotate-90"
                  aria-label="Roll fleet health donut chart"
                >
                  <circle
                    cx="68"
                    cy="68"
                    r={fleetHealth.radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="18"
                  />
                  {fleetHealth.arcs.map((arc) => (
                    <circle
                      key={arc.label}
                      cx="68"
                      cy="68"
                      r={fleetHealth.radius}
                      fill="none"
                      stroke={arc.color}
                      strokeWidth={
                        hoveredSlice?.filterKey === arc.filterKey ? 21 : 18
                      }
                      strokeDasharray={arc.dashArray}
                      strokeDashoffset={arc.dashOffset}
                      role="button"
                      tabIndex={0}
                      aria-label={`View ${arc.label}: ${arc.count} rolls`}
                      className="cursor-pointer transition-all focus:outline-none"
                      onMouseEnter={() => setHoveredSlice(arc)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      onFocus={() => setHoveredSlice(arc)}
                      onBlur={() => setHoveredSlice(null)}
                      onClick={() => onNavigateRolls?.(arc.filterKey)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onNavigateRolls?.(arc.filterKey);
                        }
                      }}
                    />
                  ))}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-xl font-bold text-[#0B0F17] tabular-nums">
                    {fleetHealth.activeFleetTotal}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase">
                    Fleet Rolls
                  </span>
                </div>
              </div>

              <div className="w-full space-y-2">
                {fleetHealth.arcs.map((seg) => (
                  <button
                    key={seg.label}
                    type="button"
                    aria-label={`Inspect ${seg.label} (${seg.count})`}
                    onMouseEnter={() => setHoveredSlice(seg)}
                    onMouseLeave={() => setHoveredSlice(null)}
                    onClick={() => onNavigateRolls?.(seg.filterKey)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg bg-[#F5F4F0] px-3 py-2 text-left text-xs transition hover:bg-slate-200/70 focus:ring-2 focus:ring-[#FF4D1C] focus:outline-none"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${seg.dotClass}`}
                      />
                      <span className="font-medium text-slate-700">
                        {seg.label}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-[#0B0F17] tabular-nums">
                      {seg.count}{' '}
                      <span className="font-normal text-slate-500">
                        ({seg.pct.toFixed(1)}%)
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Most-Cut Products Top-5 Leaderboard */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-[#FF4D1C]" />
                <h3 className="text-sm font-bold text-[#0B0F17]">
                  Most-Cut Products (Top 5)
                </h3>
              </div>
              <span className="text-[11px] font-medium text-slate-500">
                {dateRange} window
              </span>
            </div>

            {topCutProducts.list.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No tape cut movements recorded in this date window.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {topCutProducts.list.map((item, idx) => {
                  const pct = Math.max(
                    6,
                    (item.totalCutM / topCutProducts.maxCut) * 100
                  );
                  const catColor = getCategoryColor(item.category);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        onNavigateProducts?.({
                          category: 'All',
                          statusFilter: 'ALL',
                          search: item.sku,
                        })
                      }
                      className="block w-full cursor-pointer rounded-lg p-1.5 text-left text-slate-900 transition hover:bg-slate-200/70 dark:text-slate-100 dark:hover:bg-slate-800/90"
                    >
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="shrink-0 font-mono text-[11px] font-bold whitespace-nowrap text-slate-400">
                          #{idx + 1}
                        </span>
                        <span className="shrink-0 font-mono font-bold whitespace-nowrap text-slate-900 dark:text-slate-100">
                          {item.sku}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-slate-600 dark:text-slate-300">
                          {item.name}
                        </span>
                        <span className="shrink-0 font-mono font-bold whitespace-nowrap text-[#FF4D1C]">
                          {item.totalCutM.toFixed(1)} m
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${catColor.bar}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Low-Stock Notifications Panel */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <div>
                <h3 className="text-sm font-bold text-[#0B0F17]">
                  Low-Stock Notifications ({lowStockProducts.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Active {COMPANY_NAME} SKUs below minStockMetres
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenLowStockTab}
              className="print-hide inline-flex items-center gap-1 text-xs font-semibold text-[#FF4D1C] hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="flex items-center gap-2 py-10 text-sm text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              All active products meet or exceed their minimum stock thresholds.
            </div>
          ) : (
            <div className="mt-3 space-y-2.5">
              {lowStockProducts.slice(0, 6).map((product) => {
                const avail = Number(product.availableLengthM || 0);
                const deficit = Math.max(0, product.minStockMetres - avail);
                return (
                  <div
                    key={product._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/50 px-3.5 py-2.5 transition hover:border-amber-300"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onNavigateProducts?.({
                          category: 'All',
                          statusFilter: 'ALL',
                          search: product.sku,
                        })
                      }
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold whitespace-nowrap text-[#0B0F17] underline decoration-amber-400/70 underline-offset-2">
                          {product.sku}
                        </span>
                        <span className="truncate text-xs font-semibold text-slate-800">
                          {product.name}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-600 tabular-nums">
                        Available: <strong>{avail.toFixed(1)} m</strong> / Min:{' '}
                        <strong>{product.minStockMetres} m</strong> (Shortfall:{' '}
                        <span className="font-semibold text-rose-700">
                          -{deficit.toFixed(1)} m
                        </span>
                        )
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenRestockModal(product)}
                      className="print-hide btn-signal rounded-lg px-3 py-1.5 text-xs"
                    >
                      Restock
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Stock Movements Feed */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#FF4D1C]" />
              <div>
                <h3 className="text-sm font-bold text-[#0B0F17]">
                  Recent Stock Movements ({dateRange})
                </h3>
                <p className="text-xs text-slate-500">
                  Latest Stock Receipt, Tape Cut, and Damage Adjustment events
                </p>
              </div>
            </div>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No stock transactions recorded in this date range.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {recentTransactions.map((tx) => {
                const meta = getMovementMeta(tx.type);
                const deltaDisplay = formatMovementDelta(tx.lengthDeltaM);
                const isZeroDelta = Math.abs(Number(tx.lengthDeltaM || 0)) < 0.0001;
                return (
                  <div
                    key={tx._id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                        <span className="font-mono font-bold whitespace-nowrap text-[#0B0F17]">
                          {tx.rollId}
                        </span>
                        <span className="font-mono whitespace-nowrap text-slate-500">
                          {tx.productId?.sku}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        <strong className="text-slate-700">
                          {tx.operatorName?.trim() || 'Unknown'}
                        </strong>
                        {' • '}
                        {tx.operatorNote || 'Inventory update'}
                      </p>
                    </div>

                    <div className="shrink-0 text-right tabular-nums">
                      <p
                        className={`font-mono font-bold whitespace-nowrap ${
                          isZeroDelta ? 'text-slate-500' : meta.deltaClass
                        }`}
                      >
                        {deltaDisplay}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
