import React, { useState } from 'react';
import { CheckCircle2, MapPin, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { sanitizeSafeUrl } from '../../utils/adminSecurity';

/**
 * Interactive application frame demonstrating a UK TekHood product's real workflow UI.
 */
export default function ProductDemoFrame({ product }) {
  const presets = product?.demoPresets || [];
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [selectedItemIdx, setSelectedItemIdx] = useState(0);

  if (!presets.length) return null;
  const activePreset = presets[activeTabIdx] || presets[0];
  const activeItem = activePreset.sampleItems[selectedItemIdx] || activePreset.sampleItems[0];

  return (
    <div className="rounded-2xl border border-[#E7DEC9] bg-[#FFFFFF] shadow-lg overflow-hidden">
      {/* Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7DEC9] bg-[#FAF5EC] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E61626]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFD400]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#1E2B3E]/30" />
          </div>
          {sanitizeSafeUrl(product.logoPath, { allowDataImage: true }) ? (
            <img
              src={sanitizeSafeUrl(product.logoPath, { allowDataImage: true })}
              alt={`${product.name} interface preview`}
              width={301}
              height={137}
              loading="lazy"
              decoding="async"
              className="h-6 w-auto object-contain mix-blend-multiply"
            />
          ) : (
            <span className="font-display text-sm font-bold text-[#0C131F]">
              {product.name}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs font-medium text-[#4C5766]">
          <MapPin className="h-3.5 w-3.5 text-[#E61626] shrink-0" />
          <span>{activePreset.location}</span>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      {presets.length > 1 && (
        <div
          role="tablist"
          aria-label={`${product.name} demonstration views`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              setActiveTabIdx((i) => (i + 1) % presets.length);
              setSelectedItemIdx(0);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setActiveTabIdx((i) => (i - 1 + presets.length) % presets.length);
              setSelectedItemIdx(0);
            }
          }}
          className="mobile-scroll-tabs gap-2 border-b border-[#E7DEC9] bg-white px-4 py-3"
        >
          {presets.map((preset, idx) => {
            const isSelected = idx === activeTabIdx;
            return (
              <button
                key={preset.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => {
                  setActiveTabIdx(idx);
                  setSelectedItemIdx(0);
                }}
                className={`min-h-[42px] shrink-0 rounded-lg px-3.5 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                  isSelected
                    ? 'bg-[#0C131F] text-white'
                    : 'bg-[#FAF5EC] text-[#4C5766] hover:text-[#0C131F]'
                }`}
              >
                {preset.tab}
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive Workspace Body */}
      <div className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E61626]">
              Interactive Module Preview
            </p>
            <h4 className="font-display text-base font-bold text-[#0C131F]">
              {activePreset.category}
            </h4>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E7DEC9] bg-[#FAF5EC] px-2.5 py-1 text-xs font-medium text-[#4C5766]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#C44D00]" />
            Tap row to inspect
          </span>
        </div>

        <div className="rounded-xl border border-[#E7DEC9] divide-y divide-[#E7DEC9] overflow-hidden">
          {activePreset.sampleItems.map((item, idx) => {
            const isRowSelected = idx === selectedItemIdx;
            return (
              <button
                key={item.title}
                type="button"
                aria-pressed={isRowSelected}
                onClick={() => setSelectedItemIdx(idx)}
                className={`w-full min-h-[56px] text-left p-3.5 sm:px-4 transition-colors cursor-pointer ${
                  isRowSelected
                    ? 'bg-[#FAF5EC] border-l-4 border-l-[#E61626]'
                    : 'bg-white hover:bg-[#FFFDF9]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#0C131F]">{item.title}</p>
                    <p className="mt-0.5 text-xs text-[#4C5766]">{item.meta}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#FFD400]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#7A4400]">
                    {item.tag}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Record Inspector */}
        {activeItem && (
          <div className="rounded-xl bg-[#0C131F] p-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#FFD400] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-slate-300">
                  Selected Record State: {activeItem.tag}
                </p>
                <p className="text-sm font-medium text-white">{activeItem.title}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD400] shrink-0">
              <CheckCircle2 className="h-4 w-4" />
              Verified Workflow
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
