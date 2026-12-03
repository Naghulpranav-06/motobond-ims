import { Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { COMPANY_NAME } from '../../constants/catalog.js';

const TAPE_SPECS = {
  'Acrylic Foam': {
    code: 'MB-AF',
    peelAdhesion: '28 N / 25mm',
    tempRange: '-40°C to +120°C',
    thickness: '0.80 mm',
    backingColor: '#334155',
    coreColor: '#FF4D1C',
    linerColor: '#E11D48',
    layers: [
      'Viscoelastic Acrylic Foam Core',
      'LSE Automotive Acrylic Matrix',
      'Red PE Easy-Peel Liner',
    ],
  },
  'VHB Structural': {
    code: 'MB-VHB',
    peelAdhesion: '45 N / 25mm',
    tempRange: '-40°C to +150°C',
    thickness: '1.10 mm',
    backingColor: '#1E293B',
    coreColor: '#F59E0B',
    linerColor: '#94A3B8',
    layers: [
      'Closed-Cell Structural Acrylic',
      'High-Shear Dynamic Load Polymer',
      '5S Siliconized Film Liner',
    ],
  },
  'Thermal Foil': {
    code: 'MB-TF',
    peelAdhesion: '18 N / 25mm',
    tempRange: '-55°C to +260°C',
    thickness: '0.12 mm',
    backingColor: '#CBD5E1',
    coreColor: '#FF4D1C',
    linerColor: '#64748B',
    layers: [
      'Reflective Aluminum-Glass Cloth',
      'High-Temp Silicone / Acrylic',
      'Release Paper Carrier',
    ],
  },
  'Harness Cloth': {
    code: 'MB-HC',
    peelAdhesion: '12 N / 25mm',
    tempRange: '-40°C to +150°C',
    thickness: '0.25 mm',
    backingColor: '#0F172A',
    coreColor: '#10B981',
    linerColor: '#475569',
    layers: [
      'Abrasion-Resistant PET Fleece',
      'Low-VOC Noise-Damping Adhesive',
      'Self-Wound Low-Unwind Coat',
    ],
  },
};

const TABS = Object.keys(TAPE_SPECS);

export default function TapeLayerPreview() {
  const [selectedType, setSelectedType] = useState(TABS[0]);
  const [unspoolPct, setUnspoolPct] = useState(65);

  const spec = TAPE_SPECS[selectedType];

  // SVG Roll & Unspool geometry
  const rollOuterR = 38 - (unspoolPct / 100) * 8; // shrinks subtly as tape unspools
  const unspoolLengthPx = 32 + (unspoolPct / 100) * 140;

  return (
    <div className="rounded-2xl border border-white/15 bg-[#0B0F17]/85 p-5 shadow-xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-[#FF8A68] uppercase">
            {COMPANY_NAME} Engineering
          </p>
          <p className="mt-0.5 text-base font-bold text-white">
            Interactive Tape Layer &amp; Unspool Preview
          </p>
        </div>
        <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
          {spec.code}
        </span>
      </div>

      {/* Category Switcher */}
      <div className="mt-3.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {TABS.map((tab) => {
          const active = selectedType === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedType(tab)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                active
                  ? 'bg-[#FF4D1C] text-white shadow-xs'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Animated SVG Tape Roll Unspool Graphic */}
      <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3.5">
        <svg
          viewBox="0 0 320 118"
          className="h-28 w-full"
          aria-label={`${selectedType} tape unspool physics preview`}
        >
          {/* Reference Substrate Line */}
          <line
            x1="60"
            y1="96"
            x2="305"
            y2="96"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Unspooled Tape Strip (3 laminated layers) */}
          <g className="transition-all duration-300">
            {/* Adhesive Core Layer */}
            <rect
              x="60"
              y="84"
              width={unspoolLengthPx}
              height="6"
              rx="1"
              fill={spec.coreColor}
              className="transition-all duration-300"
            />
            {/* Backing Layer */}
            <rect
              x="60"
              y="79"
              width={unspoolLengthPx}
              height="5"
              rx="1"
              fill={spec.backingColor}
              className="transition-all duration-300"
            />
            {/* Peel-away Liner Tail */}
            <path
              d={`M ${60 + unspoolLengthPx - 28} 90 Q ${60 + unspoolLengthPx - 10} 90 ${60 + unspoolLengthPx + 14} 102`}
              fill="none"
              stroke={spec.linerColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              className="transition-all duration-300"
            />
          </g>

          {/* Concentric Tape Roll (left side) */}
          <circle
            cx="60"
            cy="52"
            r={rollOuterR}
            fill={spec.backingColor}
            stroke={spec.coreColor}
            strokeWidth="5"
            className="transition-all duration-300"
          />
          <circle
            cx="60"
            cy="52"
            r={Math.max(20, rollOuterR - 8)}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
            strokeDasharray="6 4"
            className="transition-all duration-300"
          />
          {/* 76mm Standard Industrial Core */}
          <circle
            cx="60"
            cy="52"
            r="15"
            fill="#0B0F17"
            stroke="#CBD5E1"
            strokeWidth="3"
          />
          <text
            x="60"
            y="55"
            textAnchor="middle"
            fill="#F5F4F0"
            fontSize="7"
            fontFamily="JetBrains Mono, monospace"
          >
            76mm
          </text>

          {/* Unspool Dimension Indicator */}
          <text
            x={64 + unspoolLengthPx}
            y="84"
            fill="#FF8A68"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            {Math.round((unspoolPct / 100) * 50)}m
          </text>
        </svg>

        {/* Unspool Interactive Scrubber */}
        <div className="mt-2 flex items-center gap-2.5 border-t border-white/10 pt-2.5">
          <button
            type="button"
            onClick={() => setUnspoolPct((p) => (p >= 90 ? 20 : p + 25))}
            className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-1 text-[10px] font-semibold text-white hover:bg-white/20"
          >
            <Play className="h-3 w-3 text-[#FF4D1C]" />
            Unspool
          </button>
          <input
            type="range"
            min="15"
            max="100"
            value={unspoolPct}
            onChange={(e) => setUnspoolPct(Number(e.target.value))}
            aria-label="Unspool tape length preview"
            className="h-1.5 flex-1 cursor-pointer accent-[#FF4D1C]"
          />
          <button
            type="button"
            onClick={() => setUnspoolPct(25)}
            className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Reset unspool preview"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Live Peel-Adhesion & Temperature Specs */}
      <div className="mt-3.5 grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
          <span className="block text-[10px] text-slate-400 uppercase">
            Peel Adhesion
          </span>
          <span className="mt-0.5 block font-mono font-bold text-white">
            {spec.peelAdhesion}
          </span>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
          <span className="block text-[10px] text-slate-400 uppercase">
            Temp Rating
          </span>
          <span className="mt-0.5 block font-mono font-bold text-[#FF8A68]">
            {spec.tempRange}
          </span>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
          <span className="block text-[10px] text-slate-400 uppercase">
            Core / Caliper
          </span>
          <span className="mt-0.5 block font-mono font-bold text-emerald-300">
            {spec.thickness}
          </span>
        </div>
      </div>

      {/* Layer Stack Callouts */}
      <ul className="mt-3 space-y-1 text-[11px] text-slate-300">
        {spec.layers.map((layer, idx) => (
          <li key={layer} className="flex items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor:
                  idx === 0
                    ? spec.backingColor
                    : idx === 1
                      ? spec.coreColor
                      : spec.linerColor,
              }}
            />
            <span>{layer}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
