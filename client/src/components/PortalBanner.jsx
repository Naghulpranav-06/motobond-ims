import { RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import ActiveOperatorPill from './ActiveOperatorPill.jsx';

export const INDUSTRIAL_HERO_IMAGE =
  'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1920&q=80';

function formatElapsed(seconds) {
  if (seconds < 60) return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s ago`;
}

export default function PortalBanner({
  eyebrow,
  title,
  description,
  loading,
  syncLabel,
  onSync,
  lastSyncedAt,
  operatorName,
  onChangeOperator,
}) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!lastSyncedAt) return undefined;

    const updateElapsed = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - lastSyncedAt) / 1000)));
    };
    updateElapsed();

    let intervalId = null;
    const startTimer = () => {
      if (intervalId) return;
      intervalId = window.setInterval(() => {
        if (!document.hidden) {
          updateElapsed();
        }
      }, 1000);
    };
    const stopTimer = () => {
      if (intervalId) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopTimer();
      } else {
        updateElapsed();
        startTimer();
      }
    };

    if (!document.hidden) {
      startTimer();
    }
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopTimer();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [lastSyncedAt]);

  return (
    <section className="print-hide relative overflow-hidden rounded-2xl border border-[#0B0F17] bg-[#0B0F17] px-6 py-7 text-white shadow-sm">
      <img
        src={INDUSTRIAL_HERO_IMAGE}
        alt="Motobond Industries automotive precision converting line"
        loading="eager"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F17] via-[#0B0F17]/90 to-[#0B0F17]/75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-full w-1/2 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 85% 25%, #FF4D1C 0%, transparent 55%)',
        }}
      />

      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF4D1C]/40 bg-[#FF4D1C]/15 px-3 py-0.5 text-[11px] font-bold tracking-widest text-[#FF7A54] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D1C]" />
            {eyebrow}
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {operatorName && onChangeOperator && (
            <ActiveOperatorPill
              operatorName={operatorName}
              onChangeOperator={onChangeOperator}
            />
          )}
          <div className="flex flex-col items-end gap-1">
            <button
              type="button"
              onClick={onSync}
              className="btn-titanium rounded-lg px-4 py-2 text-xs whitespace-nowrap"
            >
              <RefreshCw
                className={`btn-icon h-3.5 w-3.5 text-[#FF4D1C] ${loading ? 'animate-spin' : ''}`}
              />
              {syncLabel}
            </button>
            {lastSyncedAt && (
              <span className="font-mono text-[10px] text-slate-300">
                Last synced {formatElapsed(elapsedSec)}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
