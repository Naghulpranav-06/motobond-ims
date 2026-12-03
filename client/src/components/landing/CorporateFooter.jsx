import { Link } from 'react-router-dom';
import { COMPANY_NAME, TAPE_CATEGORIES } from '../../constants/catalog.js';
import BrandMark from '../BrandMark.jsx';

export default function CorporateFooter() {
  return (
    <footer className="bg-[#0B0F17] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-white/10">
                <BrandMark className="h-full w-full" />
              </div>
              <span className="text-lg font-bold text-white">
                {COMPANY_NAME}
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {COMPANY_NAME} is a specialized automotive adhesive tape supplier
              and precision slitting partner serving Tier 1 and Tier 2 vehicle
              program suppliers with roll-level traceability.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Tape Categories
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              {TAPE_CATEGORIES.map((category) => (
                <li key={category}>
                  <a href="#spec-finder" className="hover:text-white">
                    {category}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Direct Portals
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/employee" className="hover:text-white">
                  Employee Portal (/employee)
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white">
                  Admin Portal (/admin)
                </Link>
              </li>
              <li>
                <a href="#spec-finder" className="hover:text-white">
                  Automotive Spec Finder
                </a>
              </li>
              <li>
                <a href="#enquiry" className="hover:text-white">
                  Request Technical Quote
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_NAME}. All rights
            reserved.
          </p>
          <p>
            Precision Slitting &bull; Roll-Level Inventory Integrity &bull;
            Zero-Auth Internal Portals
          </p>
        </div>
      </div>
    </footer>
  );
}
