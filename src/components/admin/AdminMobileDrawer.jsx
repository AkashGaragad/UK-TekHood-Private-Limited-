import React, { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Database, ExternalLink, KeyRound, LogOut, X } from 'lucide-react';
import { TekHoodLogo } from '../brand/BrandLogo';
import { ROLE_LABELS } from '../../utils/adminSecurity';

/**
 * Swipeable native <dialog> navigation drawer for mobile/tablet (< lg) viewports.
 * Uses CSS scroll-snap + scroll-driven backdrop fade (with JS scroll fallback)
 * and IntersectionObserver to detect swipe-to-dismiss or programmatic close.
 */
export default function AdminMobileDrawer({
  id = 'admin-mobile-drawer',
  open,
  onClose,
  visibleGroups,
  safeModule,
  newEnquiryCount,
  session,
  dbStatus,
  onSelectModule,
  onOpenPassword,
  onSignOut,
}) {
  const drawerRef = useRef(null);
  const scrollerRef = useRef(null);
  const sheetRef = useRef(null);
  const closeTimerRef = useRef(null);
  const phaseRef = useRef('closed'); // 'closed' | 'opening' | 'open' | 'closing'
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const finalizeClosed = useCallback(() => {
    phaseRef.current = 'closed';
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const drawer = drawerRef.current;
    if (drawer?.open) {
      drawer.close();
    }
    onCloseRef.current?.();
  }, []);

  const slideOut = useCallback(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer?.open || !scroller) {
      finalizeClosed();
      return;
    }
    phaseRef.current = 'closing';
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      finalizeClosed();
    }, 380);
  }, [finalizeClosed]);

  // Open / close synchronization with native <dialog> + scroll-snap stops
  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return;

    let cancelled = false;
    let openSettleTimer = null;

    if (open) {
      phaseRef.current = 'opening';
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (!drawer.open) {
        drawer.showModal();
      }

      const openSnap = async () => {
        if (!CSS.supports('scroll-initial-target', 'nearest') || scroller.scrollLeft === 0) {
          scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }
        if (!cancelled && drawer.open && phaseRef.current === 'opening') {
          scroller.scrollTo({ left: 0, behavior: 'auto' });
          if (!CSS.supports('animation-timeline: scroll()')) {
            drawer.style.setProperty('--drawer-backdrop', '1');
          }
          openSettleTimer = setTimeout(() => {
            if (!cancelled && drawer.open && phaseRef.current === 'opening') {
              phaseRef.current = 'open';
            }
          }, 360);
        }
      };
      openSnap();
    } else if (drawer.open && phaseRef.current !== 'closing') {
      slideOut();
    }

    return () => {
      cancelled = true;
      if (openSettleTimer) clearTimeout(openSettleTimer);
    };
  }, [open, slideOut]);

  // IntersectionObserver detects when sheet has entered or slid fully off-screen
  useEffect(() => {
    const drawer = drawerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !sheet) return;

    const visibleThreshold = 1 / Math.max(window.innerWidth || 360, 320);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || !drawer.open) return;

        if (entry.intersectionRatio >= visibleThreshold) {
          if (phaseRef.current === 'opening' && entry.intersectionRatio > 0.25) {
            phaseRef.current = 'open';
          }
          return;
        }

        if (phaseRef.current === 'open' || phaseRef.current === 'closing') {
          finalizeClosed();
        }
      },
      { root: drawer, threshold: [visibleThreshold, 0.3, 1] }
    );

    observer.observe(sheet);
    return () => observer.disconnect();
  }, [finalizeClosed]);

  // Backdrop opacity fallback when scroll-driven animations are unavailable
  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return;
    if (CSS.supports('animation-timeline: scroll()')) return;

    const onScroll = () => {
      const width = Math.max(sheet.offsetWidth, 1);
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
      drawer.style.setProperty('--drawer-backdrop', String(ratio));
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  // Light dismiss (backdrop tap) & Escape cancel interception so exit slides smoothly
  useEffect(() => {
    const drawer = drawerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !sheet) return;

    const onClick = (event) => {
      if (!sheet.contains(event.target)) {
        slideOut();
      }
    };

    const onCancel = (event) => {
      if (event.cancelable) {
        event.preventDefault();
        slideOut();
      }
    };

    const onNativeClose = () => {
      phaseRef.current = 'closed';
      onCloseRef.current?.();
    };

    drawer.addEventListener('click', onClick);
    drawer.addEventListener('cancel', onCancel);
    drawer.addEventListener('close', onNativeClose);
    return () => {
      drawer.removeEventListener('click', onClick);
      drawer.removeEventListener('cancel', onCancel);
      drawer.removeEventListener('close', onNativeClose);
    };
  }, [slideOut]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  return (
    <dialog
      ref={drawerRef}
      id={id}
      aria-label="Admin navigation drawer"
      className="admin-drawer lg:hidden"
    >
      <div ref={scrollerRef} className="admin-drawer-scroller">
        <nav ref={sheetRef} aria-label="Mobile admin navigation" className="admin-drawer-sheet">
          {/* Drawer Header */}
          <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-3">
            <Link
              to="/"
              onClick={() => slideOut()}
              aria-label="UK TekHood Home"
              className="min-w-0"
            >
              <TekHoodLogo variant="dark" showSubtitle size="sm" />
            </Link>
            <button
              type="button"
              autoFocus
              onClick={slideOut}
              aria-label="Close navigation menu"
              className="min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable Nav Groups */}
          <div className="overflow-y-auto overscroll-y-contain px-3 py-4 space-y-5">
            <div className="px-2 flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  dbStatus === 'connected_seeded'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : dbStatus === 'connected_empty' || dbStatus === 'schema_missing'
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-white/10 text-slate-300'
                }`}
              >
                <Database className="h-3 w-3 shrink-0" />
                <span>
                  {dbStatus === 'connected_seeded'
                    ? 'Supabase Live'
                    : dbStatus === 'connected_empty'
                    ? 'Supabase Empty'
                    : 'Connected'}
                </span>
              </span>

              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white"
              >
                <span>Live Site</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            {visibleGroups.map((grp) => (
              <div key={grp.group} className="space-y-1">
                <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {grp.group}
                </p>
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const active = safeModule === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        onSelectModule(item.key);
                        slideOut();
                      }}
                      className={`w-full min-h-[44px] flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#0B1324] shadow-sm'
                          : 'text-slate-200 hover:bg-white/8 active:bg-white/12'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.key === 'enquiries' && newEnquiryCount > 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold shrink-0 ${
                            active ? 'bg-[#0B1324] text-amber-300' : 'bg-amber-400 text-[#0B1324]'
                          }`}
                        >
                          {newEnquiryCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Operator Profile & Actions */}
          <div className="p-4 border-t border-white/10 space-y-3 bg-[#0A101A]">
            <div className="rounded-xl bg-[#131D2D] p-3">
              <p className="text-xs font-bold text-white truncate">{session.name}</p>
              <p className="text-[11px] text-[#FFD400] font-semibold">
                {ROLE_LABELS[session.role]}
              </p>
              <p className="text-[10px] text-slate-400 truncate mt-0.5">{session.email}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  slideOut();
                  onOpenPassword();
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#FFD400]" />
                <span>Password</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  slideOut();
                  onSignOut();
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </nav>
      </div>
    </dialog>
  );
}
