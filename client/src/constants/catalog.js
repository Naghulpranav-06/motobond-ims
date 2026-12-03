export const COMPANY_NAME = 'Motobond Industries';

export const TAPE_CATEGORIES = [
  'Acrylic Foam',
  'VHB Structural',
  'Harness Cloth',
  'Thermal Foil',
  'Masking',
  'NVH Damping',
];

export const CATEGORY_COLORS = {
  'Acrylic Foam': {
    badge:
      'bg-orange-50 text-[#C9360E] ring-1 ring-inset ring-orange-600/20 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-500/30',
    bar: 'bg-[#FF4D1C]',
    dot: 'bg-[#FF4D1C]',
    link: 'text-[#C9360E] hover:text-[#A32B0A] dark:text-orange-300 dark:hover:text-orange-200',
    hoverBorder: 'hover:border-[#FF4D1C]/60 dark:hover:border-orange-400/60',
    bannerTint: 'bg-orange-500/[0.06] dark:bg-orange-400/[0.08]',
  },
  'VHB Structural': {
    badge:
      'bg-[#0B0F17] text-white ring-1 ring-inset ring-[#0B0F17] dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-600',
    bar: 'bg-[#0B0F17] dark:bg-slate-300',
    dot: 'bg-slate-700 dark:bg-slate-300',
    link: 'text-slate-800 hover:text-black dark:text-slate-200 dark:hover:text-white',
    hoverBorder: 'hover:border-slate-500/60 dark:hover:border-slate-400/60',
    bannerTint: 'bg-slate-500/[0.06] dark:bg-slate-400/[0.08]',
  },
  'Harness Cloth': {
    badge:
      'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30',
    bar: 'bg-emerald-600 dark:bg-emerald-500',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    link: 'text-emerald-700 hover:text-emerald-900 dark:text-emerald-300 dark:hover:text-emerald-200',
    hoverBorder: 'hover:border-emerald-500/60 dark:hover:border-emerald-400/60',
    bannerTint: 'bg-emerald-500/[0.06] dark:bg-emerald-400/[0.08]',
  },
  'Thermal Foil': {
    badge:
      'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30',
    bar: 'bg-amber-500 dark:bg-amber-400',
    dot: 'bg-amber-500 dark:bg-amber-400',
    link: 'text-amber-800 hover:text-amber-950 dark:text-amber-300 dark:hover:text-amber-200',
    hoverBorder: 'hover:border-amber-500/60 dark:hover:border-amber-400/60',
    bannerTint: 'bg-amber-500/[0.06] dark:bg-amber-400/[0.08]',
  },
  Masking: {
    badge:
      'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-500/30',
    bar: 'bg-indigo-600 dark:bg-indigo-400',
    dot: 'bg-indigo-600 dark:bg-indigo-400',
    link: 'text-indigo-700 hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200',
    hoverBorder: 'hover:border-indigo-500/60 dark:hover:border-indigo-400/60',
    bannerTint: 'bg-indigo-500/[0.06] dark:bg-indigo-400/[0.08]',
  },
  'NVH Damping': {
    badge:
      'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-500/30',
    bar: 'bg-sky-600 dark:bg-sky-400',
    dot: 'bg-sky-600 dark:bg-sky-400',
    link: 'text-sky-700 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-200',
    hoverBorder: 'hover:border-sky-500/60 dark:hover:border-sky-400/60',
    bannerTint: 'bg-sky-500/[0.06] dark:bg-sky-400/[0.08]',
  },
};

export function getCategoryColor(category) {
  return (
    CATEGORY_COLORS[category] || {
      badge: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-600',
      bar: 'bg-slate-600',
      dot: 'bg-slate-600',
    }
  );
}

export const CATEGORY_VISUALS = {
  'Acrylic Foam': {
    slug: 'acrylic-foam',
    alt: 'Acrylic Foam viscoelastic closed-cell tape roll illustration',
    accent: '#FF4D1C',
    secondary: '#FDBA74',
  },
  'VHB Structural': {
    slug: 'vhb-structural',
    alt: 'VHB Structural high-bond grey grid tape roll illustration',
    accent: '#475569',
    secondary: '#94A3B8',
  },
  'Harness Cloth': {
    slug: 'harness-cloth',
    alt: 'Harness Cloth woven PET fleece tape roll illustration',
    accent: '#059669',
    secondary: '#6EE7B7',
  },
  'Thermal Foil': {
    slug: 'thermal-foil',
    alt: 'Thermal Foil metallic aluminum shielding tape roll illustration',
    accent: '#D97706',
    secondary: '#FDE68A',
  },
  Masking: {
    slug: 'masking',
    alt: 'Masking crepe paper high-temp paint tape roll illustration',
    accent: '#4F46E5',
    secondary: '#A5B4FC',
  },
  'NVH Damping': {
    slug: 'nvh-damping',
    alt: 'NVH Damping thick acoustic butyl-foam tape roll illustration',
    accent: '#0284C7',
    secondary: '#7DD3FC',
  },
};

export const CATEGORY_IMAGES = {
  'Acrylic Foam': {
    src: '/images/categories/acrylic-foam.jpg',
    alt: 'Acrylic Foam viscoelastic closed-cell automotive exterior trim tape',
  },
  'VHB Structural': {
    src: '/images/categories/vhb-structural.jpg',
    alt: 'VHB Structural high-bond grey acrylic tape for chassis and EV battery assembly',
  },
  'Harness Cloth': {
    src: '/images/categories/harness-cloth.jpg',
    alt: 'Harness Cloth woven PET fleece automotive wire-harness wrapping tape',
  },
  'Thermal Foil': {
    src: '/images/categories/thermal-foil.jpg',
    alt: 'Thermal Foil aluminum heat-shielding automotive tape',
  },
  Masking: {
    src: '/images/categories/masking.jpg',
    alt: 'Masking crepe paper high-temperature automotive paint-booth tape',
  },
  'NVH Damping': {
    src: '/images/categories/nvh-damping.jpg',
    alt: 'NVH Damping butyl-foam acoustic and vibration damping automotive tape',
  },
};

export const MOVEMENT_META = {
  RECEIPT: {
    label: 'Stock Receipt',
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    deltaClass: 'text-emerald-700',
  },
  CUT: {
    label: 'Tape Cut',
    badge: 'bg-orange-50 text-[#C9360E] ring-1 ring-inset ring-orange-600/20',
    deltaClass: 'text-[#FF4D1C]',
  },
  DAMAGE_ADJUSTMENT: {
    label: 'Damage Adjustment',
    badge: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20',
    deltaClass: 'text-amber-700',
  },
  RESTORE: {
    label: 'Roll Restored',
    badge: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20',
    deltaClass: 'text-sky-700',
  },
};

export function getMovementMeta(type) {
  return MOVEMENT_META[type] || MOVEMENT_META.DAMAGE_ADJUSTMENT;
}

export function formatMovementDelta(lengthDeltaM) {
  const delta = Number(lengthDeltaM || 0);
  if (Math.abs(delta) < 0.0001) {
    return 'No length change';
  }
  return delta > 0 ? `+${delta.toFixed(2)} m` : `${delta.toFixed(2)} m`;
}

export const CATEGORY_DETAILS = [
  {
    name: 'Acrylic Foam',
    code: 'AF',
    summary:
      'Viscoelastic closed-cell acrylic cores engineered for exterior body side moldings, emblems, and weatherstrip bonding.',
    specs: '0.4–1.2 mm | High peel & thermal shock resistance',
  },
  {
    name: 'VHB Structural',
    code: 'VHB',
    summary:
      'High-strength structural bonding tapes replacing mechanical fasteners in EV battery enclosures, roof bows, and mirror brackets.',
    specs: '0.6–2.0 mm | Structural shear & dynamic load transfer',
  },
  {
    name: 'Harness Cloth',
    code: 'HC',
    summary:
      'PET fleece and woven cloth loom tapes offering abrasion, fluid, and noise protection for cabin and engine-bay wire harnesses.',
    specs: '0.16–0.30 mm | Flame-retardant & high-temp grades',
  },
  {
    name: 'Thermal Foil',
    code: 'TF',
    summary:
      'Reflective aluminum-glass cloth and polyimide foil barriers shielding EV inverters, exhaust tunnels, and firewall zones.',
    specs: '0.08–0.18 mm | Continuous radiant heat reflection',
  },
  {
    name: 'Masking',
    code: 'MK',
    summary:
      'Clean-removal automotive paint booth crepe and fine-line tapes engineered for 140°C–180°C E-coat and clearcoat bake cycles.',
    specs: '0.13–0.18 mm | Zero adhesive transfer on demask',
  },
  {
    name: 'NVH Damping',
    code: 'NVH',
    summary:
      'Acoustic felt, butyl, and polyurethane damping tapes eliminating buzz, squeak, and rattle across instrument panels and doors.',
    specs: '0.5–3.0 mm | Vibration & BSR attenuation',
  },
];
