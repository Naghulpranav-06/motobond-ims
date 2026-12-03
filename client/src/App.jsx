import { Component, Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import DemoTourPill from './components/DemoTourPill.jsx';
import { ToastProvider } from './components/ToastProvider.jsx';
import LandingPage from './pages/LandingPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const EmployeePage = lazy(() => import('./pages/EmployeePage.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

const ROUTE_META = {
  '/': {
    title: 'Motobond Industries | Precision Automotive Adhesive Tapes',
    description:
      'Motobond Industries engineers and precision-slits Acrylic Foam, VHB Structural, Harness Cloth, Thermal Foil, Masking, and NVH Damping tapes for Tier 1 and Tier 2 automotive OEMs.',
    robots: 'index, follow',
  },
  '/employee': {
    title: 'Employee Portal | Motobond Industries',
    description: 'Shop-floor roll cutting and stock receipt portal for Motobond Industries.',
    robots: 'noindex, nofollow',
  },
  '/admin': {
    title: 'Admin Portal | Motobond Industries',
    description: 'Executive inventory valuation, low-stock alerts, and audit portal for Motobond Industries.',
    robots: 'noindex, nofollow',
  },
};

function RouteTitleManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = ROUTE_META[pathname] || {
      title: '404 Not Found | Motobond Industries',
      description: 'Page not found on Motobond Industries.',
      robots: 'noindex, nofollow',
    };
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) robotsEl.setAttribute('content', meta.robots);
  }, [pathname]);
  return null;
}

class ChunkErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-bold text-[#0B0F17] dark:text-white">
            Failed to load portal module
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            A network or chunk loading error occurred.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            className="btn-signal mt-4 rounded-xl px-4 py-2 text-sm"
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PortalSkeletonFallback() {
  return (
    <div className="space-y-4 py-4" aria-busy="true" aria-label="Loading portal">
      <div className="h-24 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900" />
    </div>
  );
}

function PortalLayout({ children }) {
  return (
    <div className="bg-millimeter-grid flex min-h-screen flex-col">
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 lg:px-8">
        <ChunkErrorBoundary>
          <Suspense fallback={<PortalSkeletonFallback />}>{children}</Suspense>
        </ChunkErrorBoundary>
      </main>
      <footer className="border-t border-[#E2E8F0] bg-white py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0B0F17] dark:text-slate-400">
        Motobond Industries — Automotive Precision Converting &amp; Roll
        Inventory System
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <RouteTitleManager />
        <div className="min-h-screen bg-[#F5F4F0] text-[#0B0F17] dark:bg-[#0B0F17] dark:text-[#F5F4F0]">
          <Navbar />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/employee"
              element={
                <PortalLayout>
                  <EmployeePage />
                </PortalLayout>
              }
            />
            <Route
              path="/admin"
              element={
                <PortalLayout>
                  <AdminPage />
                </PortalLayout>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <DemoTourPill />
        </div>
      </BrowserRouter>
    </ToastProvider>
  );
}
