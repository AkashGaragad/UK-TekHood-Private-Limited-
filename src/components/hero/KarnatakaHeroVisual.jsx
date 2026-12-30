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
        className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#C8102E] via-[#FF5A00] to-[#F5A623]"
      />

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 pt-1 border-b border-[#E7DEC9]">
        <div>
          <p className="font-kannada text-xs font-semibold text-[#C8102E]">
            {activeMode.kannada}
          </p>
          <p className="font-display text-base font-bold text-[#0C131F] mt-0.5">
            {activeMode.heading}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5A623]/50 bg-[#FAF5EC] px-3 py-1 text-[11px] font-semibold text-[#9A5B00]">
          <MapPin className="h-3.5 w-3.5 text-[#C8102E]" />
          Karnataka, India
        </span>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="mt-4 grid grid-cols-3 gap-2" role="tablist" aria-label="UK TekHood Ecosystem Preview">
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
              className={`min-h-[40px] rounded-lg px-2.5 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#C8102E] text-white shadow-sm'
                  : 'bg-[#FAF5EC] text-[#4C5766] hover:bg-[#EFE5D3] hover:text-[#0C131F]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{mode.label}</span>
            </button>
          );
        })}
      </div>

      {/* Animated Feature List */}
      <motion.div
        key={activeMode.id}
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="mt-4 space-y-2.5"
      >
        {activeMode.items.map((item) => (
          <div
            key={item}
            className="flex items-center gap-3 rounded-xl border border-[#E7DEC9] bg-[#FFFDF9] px-3.5 py-2.5"
          >
            <CheckCircle2 className="h-4 w-4 text-[#FF5A00] shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#0C131F]">{item}</span>
          </div>
        ))}
      </motion.div>

      {/* 2D Animated Karnataka Corridor Network SVG */}
      <div className="mt-5 rounded-xl border border-[#E7DEC9] bg-[#FAF5EC] p-4">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#4C5766] mb-2">
          <span className="inline-flex items-center gap-1.5 text-[#0C131F]">
            <Layers className="h-3.5 w-3.5 text-[#FF5A00]" />
            Karnataka Delivery & Support Grid
          </span>
          <span className="text-[#C8102E]">English · ಕನ್ನಡ</span>
        </div>

        <svg
          viewBox="0 0 440 84"
          className="w-full h-auto"
          role="img"
          aria-label="Karnataka regional software network hubs"
        >
          <path
            d="M 28 32 Q 115 8, 220 34 T 412 32"
            fill="none"
            stroke="rgba(200,16,46,0.28)"
            strokeWidth="1.75"
            strokeDasharray="5 4"
          />
          {!prefersReduced && (
            <motion.circle
              r="4"
              fill="#FF5A00"
              animate={{ cx: [28, 125, 220, 315, 412], cy: [32, 18, 34, 48, 32] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
            />
          )}
          {KARNATAKA_HUBS.slice(0, 5).map((hub, idx) => {
            const cx = 28 + idx * 96;
            const cy = idx % 2 === 0 ? 32 : 22;
            return (
              <g key={hub.city}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="5.5"
                  fill={idx === 0 ? '#C8102E' : '#F5A623'}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={64}
                  textAnchor="middle"
                  fill="#0C131F"
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {hub.city.split('–')[0]}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex items-center justify-between text-[11px] text-[#4C5766] pt-2 border-t border-[#E7DEC9]">
          <span className="inline-flex items-center gap-1 font-medium text-[#0C131F]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C8102E]" />
            Local Technical Support
          </span>
          <span className="font-semibold text-[#C8102E]">www.uktekhood.in</span>
        </div>
      </div>
    </div>
  );
}
