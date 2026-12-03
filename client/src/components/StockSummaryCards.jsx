import { AlertTriangle, CheckCircle2, Ruler } from 'lucide-react';

export default function StockSummaryCards({ summary }) {
  const totalAvailableMetres =
    summary.availableTotalLengthM ?? summary.availableTotalLength ?? 0;

  const cards = [
    {
      label: 'Available Stock Length',
      value: `${Number(totalAvailableMetres).toFixed(2)} m`,
      hint: 'Excludes Damaged rolls',
      icon: Ruler,
      accent: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Available Rolls',
      value: summary.availableRollCount ?? 0,
      hint: 'Ready for precision cutting',
      icon: CheckCircle2,
      accent: 'text-[#FF4D1C] bg-[#FF4D1C]/10',
    },
    {
      label: 'Damaged Rolls (Excluded)',
      value: summary.damagedRollCount ?? 0,
      hint: 'Blocked from stock & cuts',
      icon: AlertTriangle,
      accent: 'text-rose-700 bg-rose-50',
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-3">
      {cards.map(({ label, value, hint, icon: Icon, accent }) => (
        <div
          key={label}
          className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">{label}</span>
            <span className={`rounded-lg p-2 ${accent}`}>
              <Icon className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0B0F17] tabular-nums">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{hint}</p>
        </div>
      ))}
    </section>
  );
}
