import { Menu, Moon, ShieldCheck, Sun, Wrench, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { COMPANY_NAME } from '../constants/catalog.js';
import BrandMark from './BrandMark.jsx';

const LANDING_LINKS = [
  { label: 'Spec Finder', href: '#spec-finder' },
  { label: 'Categories', href: '#categories' },
  { label: 'Industries', href: '#industries' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Enquire', href: '#enquiry' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('motobond_theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const portalBtnClass = ({ isActive }, variant) => {
    if (variant === 'admin') {
      return `btn-obsidian rounded-lg px-3.5 py-2 text-sm ${
        isActive ? 'ring-2 ring-[#FF4D1C]/60 font-bold' : ''
      }`;
    }
    return `btn-titanium rounded-lg px-3.5 py-2 text-sm ${
      isActive
        ? '!border-[#FF4D1C] !bg-[#FF4D1C]/15 !text-[#0B0F17] dark:!text-white font-bold'
        : ''
    }`;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B0F17]/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-3 focus:outline-none"
          aria-label={`${COMPANY_NAME} Home`}
        >
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-[#0B0F17] shadow-xs dark:bg-slate-800">
            <BrandMark className="h-full w-full" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-[#0B0F17] sm:text-lg dark:text-white">
              {COMPANY_NAME}
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Automotive Precision Converting
            </span>
          </div>
        </Link>

        {isLanding ? (
          <nav
            className="hidden items-center gap-6 lg:flex"
            aria-label="Primary sections"
          >
            {LANDING_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 transition hover:text-[#FF4D1C] dark:text-slate-300 dark:hover:text-[#FF5C33]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        ) : (
          <nav
            className="hidden items-center gap-6 lg:flex"
            aria-label="Portal navigation"
          >
            <Link
              to="/"
              className="text-sm font-medium text-slate-600 transition hover:text-[#FF4D1C] dark:text-slate-300 dark:hover:text-[#FF5C33]"
            >
              &larr; Back to Website
            </Link>
          </nav>
        )}

        <div className="hidden items-center gap-2.5 sm:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0B0F17] transition hover:-translate-y-0.5 hover:bg-[#F5F4F0] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <NavLink
            to="/employee"
            className={(state) => portalBtnClass(state, 'employee')}
          >
            <Wrench className="btn-icon h-4 w-4 text-[#FF4D1C]" />
            Employee Portal
          </NavLink>
          <NavLink
            to="/admin"
            className={(state) => portalBtnClass(state, 'admin')}
          >
            <ShieldCheck className="btn-icon h-4 w-4 text-[#FF4D1C]" />
            Admin Portal
          </NavLink>
        </div>

        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0B0F17] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] p-2 text-[#0B0F17] hover:bg-[#F5F4F0] dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 sm:hidden dark:border-slate-800 dark:bg-[#0B0F17]">
          <div className="flex flex-col gap-3">
            {isLanding ? (
              LANDING_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-[#F5F4F0] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {item.label}
                </a>
              ))
            ) : (
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-[#F5F4F0] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                &larr; Back to Website
              </Link>
            )}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <NavLink
                to="/employee"
                onClick={() => setMobileOpen(false)}
                className={(state) => portalBtnClass(state, 'employee')}
              >
                <Wrench className="h-4 w-4 text-[#FF4D1C]" />
                Employee
              </NavLink>
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className={(state) => portalBtnClass(state, 'admin')}
              >
                <ShieldCheck className="h-4 w-4 text-[#FF4D1C]" />
                Admin
              </NavLink>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
