import { Compass, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const TOUR_DISMISSED_KEY = 'motobond_tour_dismissed';

export default function DemoTourPill() {
  const showTour = import.meta.env.VITE_SHOW_TOUR !== 'false';
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(TOUR_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!expanded) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded]);

  if (!showTour || dismissed) return null;

  const handleDismiss = (e) => {
    e.stopPropagation();
    setDismissed(true);
    try {
      sessionStorage.setItem(TOUR_DISMISSED_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  };

  const scrollToBondMatcher = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = document.getElementById('bond-selector');
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  const handleGoBondMatcher = () => {
    setExpanded(false);
    if (pathname === '/') {
      scrollToBondMatcher();
    } else {
      navigate('/');
      setTimeout(scrollToBondMatcher, 120);
    }
  };

  const handleGoRoute = (to) => {
    setExpanded(false);
    navigate(to);
  };

  return (
    <div className="print-hide fixed right-4 bottom-20 z-30 sm:right-5 sm:bottom-5">
      {expanded && (
        <div
          role="region"
          aria-label="Interactive Tour Steps"
          className="mb-2 w-64 rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Interactive Tour
          </p>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={handleGoBondMatcher}
              className="min-h-[44px] w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#0B0F17] transition hover:bg-[#F5F4F0] dark:text-slate-100 dark:hover:bg-slate-800"
            >
              1. Substrate Bond Matcher
            </button>
            <button
              type="button"
              onClick={() => handleGoRoute('/employee')}
              className="min-h-[44px] w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#0B0F17] transition hover:bg-[#F5F4F0] dark:text-slate-100 dark:hover:bg-slate-800"
            >
              2. Floor Roll Cutting
            </button>
            <button
              type="button"
              onClick={() => handleGoRoute('/admin')}
              className="min-h-[44px] w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#0B0F17] transition hover:bg-[#F5F4F0] dark:text-slate-100 dark:hover:bg-slate-800"
            >
              3. Executive Valuation &amp; Alerts
            </button>
          </div>
        </div>
      )}

      <div className="inline-flex items-center overflow-hidden rounded-full border border-[#E2E8F0] bg-[#0B0F17] text-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-700"
        >
          <Compass className="h-4 w-4 text-[#FF4D1C]" />
          Interactive Tour
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss Interactive Tour"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-l border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white dark:hover:bg-slate-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
