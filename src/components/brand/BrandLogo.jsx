import React, { useId } from 'react';

function PowerO({ className = '' }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 24 26"
      fill="none"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD400" />
          <stop offset="48%" stopColor="#FF6B00" />
          <stop offset="100%" stopColor="#E61626" />
        </linearGradient>
      </defs>
      <path
        d="M 17.3 10.7 A 7.5 7.5 0 1 1 6.7 10.7"
        stroke={`url(#${gradId})`}
        strokeWidth="3.3"
        strokeLinecap="round"
      />
      <line
        x1="12"
        y1="3.4"
        x2="12"
        y2="13.4"
        stroke={`url(#${gradId})`}
        strokeWidth="3.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Official UK TekHood Private Limited logo lockup:
 * Pairs the official emblem mark (/images/uk-tekhood-mark.png)
 * with the "UK TekHo⏻d" gradient wordmark and flanked "PRIVATE LIMITED" subtitle.
 */
export function TekHoodLogo({ variant = 'light', showSubtitle = true, size = 'md' }) {
  const isDarkSurface = variant === 'dark';
  const markHeight = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';
  const powerSize = 'h-[0.95em] w-[0.88em] -mx-[0.03em] translate-y-[0.03em]';

  const gradientText =
    'bg-gradient-to-b from-[#FFD400] via-[#FF6B00] to-[#E61626] bg-clip-text text-transparent';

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
          width={200}
          height={128}
          decoding="async"
          fetchPriority={size === 'md' ? 'high' : undefined}
          className={`${markHeight} w-auto object-contain ${
            isDarkSurface ? '' : 'mix-blend-multiply'
          }`}
        />
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight inline-flex items-baseline ${titleSize}`}
        >
          <span className={isDarkSurface ? 'text-white' : 'text-[#18181B]'}>UK&nbsp;</span>
          <span className="inline-flex items-baseline">
            <span className={gradientText}>TekHo</span>
            <span className="sr-only">o</span>
            <PowerO className={powerSize} />
            <span className={gradientText}>d</span>
          </span>
        </span>

        {showSubtitle && (
          <span className="mt-1 inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-[2px] w-4 rounded-full bg-gradient-to-r from-[#FFD400] via-[#FF6B00] to-[#E61626]"
            />
            <span
              className={`text-[9px] font-bold tracking-[0.22em] uppercase ${
                isDarkSurface ? 'text-white' : 'text-[#18181B]'
              }`}
            >
              Private Limited
            </span>
            <span
              aria-hidden="true"
              className="h-[2px] w-4 rounded-full bg-gradient-to-r from-[#FFD400] via-[#FF6B00] to-[#E61626]"
            />
          </span>
        )}
      </span>
    </span>
  );
}

export function OfficialLogoBadge({ className = '' }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl bg-[#0C131F] px-5 py-4 border border-white/15 shadow-sm ${className}`}
    >
      <TekHoodLogo variant="dark" showSubtitle size="lg" />
    </div>
  );
}
