import { useId, useState } from 'react';
import { CATEGORY_VISUALS } from '../constants/catalog.js';

function CategoryIllustrationSvg({ category, className = '', decorative = false }) {
  const uid = useId().replace(/:/g, '');
  const visual = CATEGORY_VISUALS[category] || CATEGORY_VISUALS['Acrylic Foam'];
  const patId = `pat-${visual.slug}-${uid}`;
  const gradId = `grad-${visual.slug}-${uid}`;

  const a11yProps = decorative
    ? { 'aria-hidden': true }
    : { role: 'img', 'aria-label': visual.alt };

  return (
    <svg
      viewBox="0 0 200 120"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      {...a11yProps}
    >
      <defs>
        <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.4" fill={visual.accent} fillOpacity="0.45" />
          <circle cx="8" cy="8" r="1.4" fill={visual.accent} fillOpacity="0.45" />
        </pattern>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={visual.secondary} stopOpacity="0.85" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="100%" stopColor={visual.accent} stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {category === 'Acrylic Foam' && (
        <g stroke={visual.accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 82 Q74 72 178 78 L178 102 L22 102 Z" fill={visual.secondary} fillOpacity="0.24" />
          <rect x="34" y="54" width="132" height="18" rx="4" fill={`url(#${patId})`} />
          <path d="M28 24 L172 24 Q178 24 178 30 L178 44 L22 44 L22 30 Q22 24 28 24 Z" fill={visual.accent} fillOpacity="0.24" />
        </g>
      )}

      {category === 'VHB Structural' && (
        <g stroke={visual.accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="24" y="20" width="108" height="22" rx="4" fill={visual.secondary} fillOpacity="0.3" />
          <rect x="68" y="74" width="108" height="22" rx="4" fill={visual.secondary} fillOpacity="0.3" />
          <rect x="68" y="45" width="64" height="26" rx="2" fill={visual.accent} fillOpacity="0.35" />
          <path d="M142 31 L176 31 M166 23 L176 31 L166 39" />
          <path d="M58 85 L24 85 M34 77 L24 85 L34 93" />
        </g>
      )}

      {category === 'Harness Cloth' && (
        <g stroke={visual.accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 44 L184 44 M16 60 L184 60 M16 76 L184 76" strokeOpacity="0.7" />
          <rect x="46" y="30" width="108" height="60" rx="10" fill={visual.secondary} fillOpacity="0.28" />
          <path d="M62 30 L94 90 M88 30 L120 90 M114 30 L146 90" strokeWidth="2.4" />
          <path d="M94 30 L62 90 M120 30 L88 90 M146 30 L114 90" strokeWidth="2.4" />
        </g>
      )}

      {category === 'Thermal Foil' && (
        <g stroke={visual.accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M122 18 L162 28 L162 92 L122 102 Z" fill={`url(#${gradId})`} />
          <path d="M22 34 Q36 24 50 34 T78 34 L108 34 M98 26 L108 34 L98 42" />
          <path d="M22 60 Q36 50 50 60 T78 60 L108 60 M98 52 L108 60 L98 68" />
          <path d="M22 86 Q36 76 50 86 T78 86 L108 86 M98 78 L108 86 L98 94" />
        </g>
      )}

      {category === 'Masking' && (
        <g stroke={visual.accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Painted area on left side of tape */}
          <path d="M24 94 Q62 72 96 68 L112 96 L24 96 Z" fill={visual.accent} fillOpacity="0.28" stroke="none" />
          {/* Curved fender/panel outline */}
          <path d="M22 96 Q98 52 178 84" />
          {/* Spray cone from top-left */}
          <path d="M24 18 L86 44 L54 74 Z" fill={visual.accent} fillOpacity="0.22" />
          {/* Bold diagonal masking-tape strip */}
          <path d="M84 22 L124 98 L142 90 L102 14 Z" fill={visual.secondary} fillOpacity="0.55" />
        </g>
      )}

      {category === 'NVH Damping' && (
        <g stroke={visual.accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="86" y="24" width="30" height="72" rx="6" fill={visual.secondary} fillOpacity="0.38" />
          <path d="M18 60 L30 32 L44 88 L58 36 L72 82 L84 60" />
          <path d="M118 60 Q140 57 160 60 T184 60" />
        </g>
      )}
    </svg>
  );
}

export default function CategoryVisual({
  category,
  variant = 'card',
  className = '',
  decorative = false,
}) {
  const visual = CATEGORY_VISUALS[category] || CATEGORY_VISUALS['Acrylic Foam'];
  const [imgFailed, setImgFailed] = useState(false);
  const photoSrc = `/images/categories/${visual.slug}.webp`;

  if (variant === 'chip') {
    return (
      <span
        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E2E8F0] bg-white dark:border-slate-700 dark:bg-slate-800 ${className}`}
      >
        {!imgFailed ? (
          <img
            src={photoSrc}
            alt={decorative ? '' : visual.alt}
            aria-hidden={decorative || undefined}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <CategoryIllustrationSvg
            category={category}
            decorative={decorative}
            className="h-4 w-4"
          />
        )}
      </span>
    );
  }

  return (
    <CategoryIllustrationSvg
      category={category}
      decorative={decorative}
      className={className}
    />
  );
}
