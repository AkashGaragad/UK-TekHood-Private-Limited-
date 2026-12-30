import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Globe, Layers, MapPin, ShieldCheck, Smartphone, Store } from 'lucide-react';
import { KARNATAKA_HUBS } from '../../data/company';

const HERO_MODES = [
  {
    id: 'erp',
    label: 'ERP & Billing',
    icon: Store,
    kannada: 'ಸಂಪೂರ್ಣ ವ್ಯಾಪಾರ ನಿರ್ವಹಣೆ',
    heading: '6 Industry-Ready Business ERP Suites',
    items: [
      'Jewellery, Clothing & HUID Billing ERP',
      'Hospital, OPD & Pharmacy Expiry ERP',
      'School, College & Retail Supermarket ERP',
    ],
  },
  {
    id: 'saas',
    label: 'SaaS & Apps',
    icon: Smartphone,
    kannada: 'ನಿಮ್ಮ ಆಲೋಚನೆಗಳಿಗೆ ಡಿಜಿಟಲ್ ರೂಪ',
    heading: 'Websites, Mobile Apps & Cloud SaaS',
    items: [
      'Doctor Appointment & Campus Mobile Apps',
      'Commission-Free Hotel & E-Commerce Portals',
      'Multi-Tenant Cloud SaaS Architecture',
    ],
  },
  {
    id: 'rentserve',
    label: 'UK RentServe',
    icon: Globe,
    kannada: 'ಉತ್ತರ ಕರ್ನಾಟಕದ ವಿಶ್ವಾಸಾರ್ಹ ವೇದಿಕೆ',
    heading: 'Flagship Live Digital Platform',
    items: [
      'Verified Residential & Commercial Rentals',
      'On-Demand Local Service Dispatch',
      'Built & Operated for North Karnataka',
    ],
  },
];

export default function KarnatakaHeroVisual() {
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReduced = useReducedMotion();
  const activeMode = HERO_MODES[activeIdx];

  return (
    <div className="relative rounded-2xl border border-[#E7DEC9] bg-white p-5 sm:p-6 shadow-xl overflow-hidden">
      {/* Karnataka Crimson & Gold Accent Ribbon Top */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#E61626] via-[#FF6B00] to-[#FFD400]"
      />

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 pt-1 border-b border-[#E7DEC9]">
        <div>
          <p className="font-kannada text-xs font-semibold text-[#E61626]">
            {activeMode.kannada}
          </p>
          <p className="font-display text-base font-bold text-[#0C131F] mt-0.5">
            {activeMode.heading}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD400]/60 bg-[#FAF5EC] px-3 py-1 text-[11px] font-semibold text-[#7A4400]">
          <MapPin className="h-3.5 w-3.5 text-[#E61626]" />
          Karnataka, India
        </span>
      </div>

      {/* Mode Switcher Tabs */}
      <div
        className="mt-4 grid grid-cols-3 gap-2"
        role="tablist"
        aria-label="UK TekHood Ecosystem Preview"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            setActiveIdx((i) => (i + 1) % HERO_MODES.length);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setActiveIdx((i) => (i - 1 + HERO_MODES.length) % HERO_MODES.length);
          }
        }}
      >
        {HERO_MODES.map((mode, idx) => {
          const Icon = mode.icon;
          const isSelected = idx === activeIdx;
          return (
            <button
              key={mode.id}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => setActiveIdx(idx)}
              className={`min-h-[44px] rounded-lg px-2.5 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
                isSelected
                  ? 'bg-[#E61626] text-white shadow-sm'
                  : 'bg-[#FAF5EC] text-[#4C5766] hover:bg-[#EFE5D3] hover:text-[#0C131F]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{mode.label}</span>
            </button>
          );
        })}
      </div>

      {/* Animated Feature List (clean flat list with hairline dividers — fewer nested boxes) */}
      <motion.ul
        key={activeMode.id}
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="mt-4 rounded-xl border border-[#E7DEC9] bg-[#FFFDF9] divide-y divide-[#E7DEC9]"
      >
        {activeMode.items.map((item) => (
          <li
            key={item}
            className="flex items-center gap-3 px-4 py-3"
          >
            <CheckCircle2 className="h-4 w-4 text-[#C44D00] shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#0C131F]">{item}</span>
          </li>
        ))}
      </motion.ul>

      {/* 2D Animated Karnataka Corridor Network SVG */}
      <div className="mt-5 pt-4 border-t border-[#E7DEC9]">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#4C5766] mb-2">
          <span className="inline-flex items-center gap-1.5 text-[#0C131F]">
            <Layers className="h-3.5 w-3.5 text-[#C44D00]" />
            Karnataka Delivery & Support Grid
          </span>
          <span className="text-[#E61626]">English · ಕನ್ನಡ</span>
        </div>
<svg
  viewBox="0 0 480 100"
  className="w-full h-auto rounded-lg bg-[#FAF5EC] p-1"
  role="img"
  aria-label="Karnataka regional software network hubs"
>
  {/* Network connection path */}
  <path
    d="M 48 40 Q 96 4 144 24 T 240 40 T 336 24 T 432 40"
    fill="none"
    stroke="rgba(230,22,38,0.28)"
    strokeWidth="1.75"
    strokeDasharray="5 4"
  />

  {/* Animated network signal */}
  {!prefersReduced && (
    <circle r="4" fill="#FF6B00">
      <animateMotion
        dur="4.5s"
        repeatCount="indefinite"
        path="M 48 40 Q 96 4 144 24 T 240 40 T 336 24 T 432 40"
        calcMode="paced"
      />
    </circle>
  )}

  {/* Regional network hubs */}
  {KARNATAKA_HUBS.slice(0, 5).map((hub, idx) => {
    const cx = 48 + idx * 96;
    const cy = idx % 2 === 0 ? 40 : 24;

    return (
      <g key={hub.city}>
        {/* Outer glow */}
        <circle
          cx={cx}
          cy={cy}
          r="10"
          fill={idx === 0 ? '#E61626' : '#FFD400'}
          opacity="0.15"
        />

        {/* Hub node */}
        <circle
          cx={cx}
          cy={cy}
          r="5.5"
          fill={idx === 0 ? '#E61626' : '#FFD400'}
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* City label */}
        <text
          x={cx}
          y={78}
          textAnchor="middle"
          fill="#0C131F"
          fontSize="10"
          fontWeight="600"
          fontFamily="Inter, sans-serif"
        >
          {hub.city.split('–')[0].trim()}
        </text>
      </g>
    );
  })}
</svg>

        <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#4C5766]">
          <span className="inline-flex items-center gap-1 font-medium text-[#0C131F]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E61626]" />
            Local Technical Support
          </span>
          <span className="font-semibold text-[#E61626]">www.uktekhood.in</span>
        </div>
      </div>
    </div>
  );
}
