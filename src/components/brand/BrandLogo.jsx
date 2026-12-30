import React from 'react';

/**
 * Official UK TekHood Private Limited logo lockup:
 * Pairs the extracted official emblem mark (/images/uk-tekhood-mark.png)
 * with crisp, legible "UK TekHood Private Limited" typography.
 */
export function TekHoodLogo({ variant = 'light', showSubtitle = true, size = 'md' }) {
  const isDarkSurface = variant === 'dark';
  const markHeight = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`inline-flex items-center justify-center shrink-0 ${
          isDarkSurface ? 'rounded-lg bg-white px-2 py-1 shadow-xs' : ''
        }`}
      >
        <img
          src="/images/uk-tekhood-mark.png"
          alt="UK TekHood Logo Mark"
          className={`${markHeight} w-auto object-contain ${
            isDarkSurface ? '' : 'mix-blend-multiply'
          }`}
        />
      </span>

      <span className="flex flex-col leading-none">
        <span className={`font-display font-extrabold tracking-tight ${titleSize}`}>
          <span className={isDarkSurface ? 'text-white' : 'text-[#18181B]'}>UK </span>
          <span className="text-[#FF5A00]">TekHood</span>
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 text-[10px] font-semibold tracking-[0.2em] uppercase ${
              isDarkSurface ? 'text-slate-300' : 'text-[#4C5766]'
            }`}
          >
            Private Limited
          </span>
        )}
      </span>
    </span>
  );
}

export function OfficialLogoBadge({ className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-3 rounded-xl bg-white p-3 border border-[#E7DEC9] shadow-sm ${className}`}
    >
      <img
        src="/images/uk-tekhood-logo.jpg"
        alt="UK TekHood Private Limited Official Emblem"
        className="h-16 w-auto object-contain rounded"
        loading="lazy"
      />
    </div>
  );
}
