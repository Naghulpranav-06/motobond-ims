import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CATEGORY_DETAILS,
  CATEGORY_IMAGES,
  COMPANY_NAME,
  getCategoryColor,
} from '../../constants/catalog.js';
import { fetchProducts } from '../../services/productsApi.js';
import CategoryVisual from '../CategoryVisual.jsx';

export default function ProductCategoriesSection({ onBrowseCategory }) {
  const [allPhotosReady, setAllPhotosReady] = useState(false);
  const [skuCounts, setSkuCounts] = useState(null);

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data.products || [];
        const counts = {};
        for (const item of list) {
          if (item?.category) {
            counts[item.category] = (counts[item.category] || 0) + 1;
          }
        }
        setSkuCounts(counts);
      })
      .catch(() => {
        if (active) setSkuCounts({});
      });

    Promise.all(
      Object.values(CATEGORY_IMAGES).map((img) =>
        fetch(img.src, { method: 'HEAD' })
          .then(
            (res) =>
              res.ok &&
              (res.headers.get('content-type') || '').startsWith('image/')
          )
          .catch(() => false)
      )
    ).then((results) => {
      if (active && results.length === 6 && results.every(Boolean)) {
        setAllPhotosReady(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="categories"
      className="scroll-mt-20 bg-white py-16 sm:py-20 dark:bg-[#0B0F17]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold tracking-widest text-[#FF4D1C] uppercase">
            Product Portfolio
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B0F17] dark:text-white">
            Six Automotive Tape Architectures
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-300">
            Select any {COMPANY_NAME} category below to filter matching SKUs in
            the live Automotive Tape Spec Finder.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_DETAILS.map((category) => {
            const imgMeta = CATEGORY_IMAGES[category.name];
            const catColor = getCategoryColor(category.name);
            const count =
              skuCounts === null ? null : skuCounts[category.name] || 0;

            return (
              <article
                key={category.name}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[var(--surface)] shadow-xs transition-all hover:shadow-md dark:border-slate-800 ${catColor.hoverBorder || ''}`}
              >
                <div
                  className={`relative h-44 w-full overflow-hidden bg-[var(--surface-2)] ${catColor.bannerTint || ''}`}
                >
                  {allPhotosReady && imgMeta ? (
                    <img
                      src={imgMeta.src}
                      alt={imgMeta.alt}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none dark:brightness-90 dark:contrast-105"
                    />
                  ) : (
                    <CategoryVisual
                      category={category.name}
                      className="h-full w-full p-3 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
                    />
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
                    style={{
                      background:
                        'linear-gradient(to top, var(--surface), transparent)',
                    }}
                  />

                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-xs font-semibold text-white backdrop-blur-sm">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${catColor.dot}`}
                      />
                      CAT-{category.code}
                    </span>
                    <span className="rounded-md border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-xs font-semibold text-white backdrop-blur-sm">
                      {count === null ? '-- SKUs' : `${count} SKUs`}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B0F17] dark:text-white">
                      {category.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {category.summary}
                    </p>
                  </div>

                  <div className="mt-5 w-full border-t border-slate-100 pt-4 dark:border-slate-800">
                    <p className="font-mono text-xs font-medium text-slate-600 dark:text-slate-300">
                      {category.specs}
                    </p>
                    <button
                      type="button"
                      onClick={() => onBrowseCategory(category.name)}
                      className={`mt-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold focus:outline-none ${catColor.link || 'text-[#FF4D1C]'}`}
                    >
                      Explore {category.name} SKUs
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
