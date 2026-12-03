import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="bg-millimeter-grid flex min-h-[calc(100vh-72px)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B0F17] text-[#FF4D1C] dark:bg-slate-800">
          <Compass className="h-7 w-7" />
        </div>
        <p className="font-mono text-xs font-semibold tracking-widest text-[#FF4D1C] uppercase">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#0B0F17] sm:text-3xl dark:text-white">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          The requested route does not exist in the Motobond Industries portal.
        </p>
        <div className="mt-6 flex justify-center">
          <Link to="/" className="btn-signal rounded-xl px-5 py-2.5 text-sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
