import React, { useId } from 'react';

/**
 * Pixel-faithful vector emblem matching the uploaded UK TekHood Private Limited mark:
 * Bold "U" + top-left digital pixel squares + gradient "K" + sweeping curved swoosh.
 */
function UkMark({ variant = 'dark', className = '' }) {
  const uid = useId();
  const kGrad = `${uid}-k`;
  const swooshGrad = `${uid}-swoosh`;
  const sqGrad = `${uid}-sq`;

  const uFill = variant === 'dark' ? '#FFFFFF' : '#0F172A';

  return (
    <svg
      viewBox="0 0 120 76"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={kGrad} x1="64" y1="8" x2="108" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE01B" />
          <stop offset="48%" stopColor="#FF7A00" />
          <stop offset="100%" stopColor="#EE1D23" />
        </linearGradient>
        <linearGradient id={swooshGrad} x1="12" y1="48" x2="106" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD400" />
          <stop offset="32%" stopColor="#FF5500" />
          <stop offset="68%" stopColor="#FF9E00" />
          <stop offset="100%" stopColor="#FFE600" />
        </linearGradient>
        <linearGradient id={sqGrad} x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD400" />
          <stop offset="55%" stopColor="#FF6B00" />
          <stop offset="100%" stopColor="#E61626" />
        </linearGradient>
      </defs>

      {/* Top-left pixel squares */}
      <rect x="20" y="6" width="6.2" height="6.2" rx="1" fill="#FFD400" />
      <rect x="29" y="6" width="5.2" height="5.2" rx="1" fill="#FFAE00" />
      <rect x="13" y="14.5" width="5.6" height="5.6" rx="1" fill="#FF7A00" />
      <rect x="22" y="14.5" width="6.4" height="6.4" rx="1" fill={`url(#${sqGrad})`} />
      <rect x="31" y="14.5" width="4.4" height="4.4" rx="0.8" fill="#FF5E00" />
      <rect x="19" y="23.5" width="6.4" height="6.4" rx="1" fill="#EE1D23" />

      {/* Bold U */}
      <path
        d="M32 23 H46 V43 C46 47.2 48.2 49.4 51.8 49.4 C55.4 49.4 57.6 47.2 57.6 43 V16 L71 8.5 V43 C71 54.5 63.2 60.5 51.5 60.5 C39.8 60.5 32 54.5 32 43 V23 Z"
        fill={uFill}
      />

      {/* Gradient K */}
      <path
        d="M90 10 H107 L85.5 34.5 L107.5 60 H90.5 L71 36.5 L90 10 Z"
        fill={`url(#${kGrad})`}
      />

      {/* Sweeping curved swoosh */}
      <path
        d="M27 32 C10 47, 13 66, 36 66 C58 66, 86 52, 108 32 C86 47, 56 59, 36 59 C20 59, 17 45, 27 32 Z"
        fill={`url(#${swooshGrad})`}
      />
    </svg>
  );
}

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
          <stop offset="0%" stopColor="#FFE01B" />
          <stop offset="48%" stopColor="#FF7A00" />
          <stop offset="100%" stopColor="#EE1D23" />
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
 * Official UK TekHood Private Limited logo lockup matching the provided brand artwork:
 * Emblem mark + "UK TekHo⏻d" gradient wordmark + flanked "PRIVATE LIMITED" subtitle.
 */
export function TekHoodLogo({ variant = 'dark', showSubtitle = true, size = 'md' }) {
  const isDarkSurface = variant === 'dark';
  const markSize = size === 'sm' ? 'h-8 w-auto' : size === 'lg' ? 'h-12 w-auto' : 'h-10 w-auto';
  const titleSize = size === 'sm' ? 'text-base sm:text-lg' : size === 'lg' ? 'text-2xl' : 'text-lg sm:text-xl';
  const powerSize = 'h-[0.94em] w-[0.88em] -mx-[0.03em] translate-y-[0.03em]';

  const gradientText =
    'bg-gradient-to-b from-[#FFE01B] via-[#FF7A00] to-[#EE1D23] bg-clip-text text-transparent';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <UkMark variant={variant} className={markSize} />

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight inline-flex items-baseline ${titleSize}`}
        >
          <span className={isDarkSurface ? 'text-white' : 'text-[#0F172A]'}>UK&nbsp;</span>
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
              className="h-[2px] w-3.5 rounded-full bg-gradient-to-r from-[#FFE01B] via-[#FF7A00] to-[#EE1D23]"
            />
            <span
              className={`text-[8.5px] font-bold tracking-[0.22em] uppercase ${
                isDarkSurface ? 'text-slate-200' : 'text-[#1E293B]'
              }`}
            >
              Private Limited
            </span>
            <span
              aria-hidden="true"
              className="h-[2px] w-3.5 rounded-full bg-gradient-to-r from-[#EE1D23] via-[#FF7A00] to-[#FFE01B]"
            />
          </span>
        )}
      </span>
    </span>
  );
}

/**
 * Framed official artwork card using the exact uploaded logo image.
 */
export function OfficialLogoBadge({ className = '', imageUrl = '' }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl bg-black px-5 py-4 border border-white/15 shadow-lg overflow-hidden ${className}`}
    >
      <img
        src={imageUrl || '/images/uk-tekhood-logo-official.jpg'}
        alt="UK TekHood Private Limited Official Logo"
        width={480}
        height={320}
        decoding="async"
        className="h-24 w-auto object-contain"
      />
    </div>
  );
}
