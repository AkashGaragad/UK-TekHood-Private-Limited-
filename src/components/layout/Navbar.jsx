import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Cloud,
  Code2,
  Globe,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { TekHoodLogo } from '../brand/BrandLogo';
import { MagneticButton } from '../motion/MotionPrimitives';
import { useSiteData } from '../../context/SiteDataContext';
import { sanitizeSafeUrl } from '../../utils/adminSecurity';

const DIVISION_ICONS = {
  'it-services': Code2,
  'saas-products': Layers,
  'digital-platforms': Globe,
  'cloud-ai-systems': Cloud,
};

const TOP_LINKS = [
  { label: 'About', path: '/about' },
  { label: 'Divisions', path: '/it-services', mega: 'divisions' },
  { label: 'Products', path: '/products', mega: 'products' },
  { label: 'Case Studies', path: '/case-studies' },
  { label: 'Insights', path: '/insights' },
  { label: 'Careers', path: '/careers' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const { activeProducts: PRODUCTS, websiteContent } = useSiteData();
  const BUSINESS_DIVISIONS = websiteContent.businessDivisions;
  const [activeMega, setActiveMega] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef(null);
  const mobileBtnRef = useRef(null);
  const megaPanelRef = useRef(null);
  const closeTimeoutRef = useRef(null);

  const isDarkNav = false;

  useEffect(() => {
    setActiveMega(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveMega(null);
        if (mobileOpen) {
          setMobileOpen(false);
          mobileBtnRef.current?.focus();
        }
      }
    };
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setActiveMega(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileOpen]);

  const openMega = (key) => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setActiveMega(key);
  };

  const scheduleCloseMega = () => {
    closeTimeoutRef.current = setTimeout(() => setActiveMega(null), 150);
  };

  const isItemActive = (item) => {
    if (item.mega === 'divisions') {
      return ['/it-services', '/saas-products', '/digital-platforms'].includes(pathname);
    }
    if (item.mega === 'products') {
      return pathname.startsWith('/products');
    }
    return pathname === item.path || pathname.startsWith(`${item.path}/`);
  };

  return (
    <header
      ref={navRef}
      onMouseLeave={scheduleCloseMega}
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        isDarkNav
          ? 'bg-[#0C131F]/80 backdrop-blur-md border-b border-white/10 text-white'
          : 'bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E2DDD4] text-[#0C131F]'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[74px] items-center justify-between gap-2 sm:gap-4">
          {/* Brand Lockup */}
          <Link
            to="/"
            className="min-h-[44px] max-w-[calc(100%-56px)] sm:max-w-none inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#E61626] rounded-md active:scale-[0.99] transition-transform"
            aria-label="UK TekHood Pvt Ltd Home"
          >
            <TekHoodLogo variant={isDarkNav ? 'dark' : 'light'} size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
            {TOP_LINKS.map((item) => {
              const active = isItemActive(item);
              const isMegaOpen = activeMega === item.mega;

              if (item.mega) {
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => openMega(item.mega)}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveMega(isMegaOpen ? null : item.mega)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setActiveMega(item.mega);
                          requestAnimationFrame(() => {
                            megaPanelRef.current?.querySelector('a, button')?.focus();
                          });
                        }
                      }}
                      aria-expanded={isMegaOpen}
                      aria-haspopup="true"
                      className={`relative min-h-[44px] px-4 py-2 text-sm font-medium inline-flex items-center gap-1.5 rounded-lg transition-all active:scale-[0.98] cursor-pointer ${
                        active || isMegaOpen
                          ? isDarkNav
                            ? 'text-white'
                            : 'text-[#E61626]'
                          : isDarkNav
                          ? 'text-slate-300 hover:text-white'
                          : 'text-[#4C5766] hover:text-[#0C131F]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          isMegaOpen ? 'rotate-180' : ''
                        }`}
                      />
                      {active && (
                        <motion.span
                          layoutId="nav-active-bar"
                          className="absolute bottom-1.5 left-4 right-4 h-[2px] rounded-full bg-[#E61626]"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                    </button>
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onMouseEnter={() => setActiveMega(null)}
                  className={`relative min-h-[44px] px-4 py-2 text-sm font-medium inline-flex items-center rounded-lg transition-colors ${
                    active
                      ? isDarkNav
                        ? 'text-white'
                        : 'text-[#E61626]'
                      : isDarkNav
                      ? 'text-slate-300 hover:text-white'
                      : 'text-[#4C5766] hover:text-[#0C131F]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="nav-active-bar"
                      className="absolute bottom-1.5 left-4 right-4 h-[2px] rounded-full bg-[#E61626]"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Desktop Action */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/contact"
              className="inline-block"
            >
              <MagneticButton
                as="span"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E61626] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#C4101E] transition-colors cursor-pointer"
              >
                <span>Start an Enquiry</span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            ref={mobileBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`lg:hidden min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-lg border transition-all active:scale-95 cursor-pointer ${
              isDarkNav
                ? 'border-white/20 text-white hover:bg-white/10'
                : 'border-[#E7DEC9] bg-white text-[#0C131F] hover:bg-[#FAF5EC]'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Fluid Desktop Mega Menu */}
      <AnimatePresence mode="wait">
        {activeMega && (
          <motion.div
            ref={megaPanelRef}
            key="mega-menu-panel"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => {
              if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
            }}
            className="hidden lg:block border-t border-[#E7DEC9] bg-[#FFFFFF] text-[#0C131F] shadow-xl"
          >
            <div className="mx-auto max-w-7xl px-6 py-8">
              {activeMega === 'divisions' && (
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-4 border-r border-[#E2DDD4] pr-6 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E61626]">
                        Operating Structure
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0C131F]">
                        Four Integrated Technology Divisions
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#4C5766]">
                        UK TekHood Pvt Ltd operates as a unified engineering company across custom software services, scalable SaaS suites, digital marketplaces, and cloud systems.
                      </p>
                    </div>
                    <Link
                      to="/about"
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#E61626] hover:text-[#C4101E]"
                    >
                      <span>Explore Company Ecosystem</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="col-span-8 grid grid-cols-2 gap-4">
                    {BUSINESS_DIVISIONS.map((div) => {
                      const Icon = DIVISION_ICONS[div.id] || Layers;
                      return (
                        <Link
                          key={div.id}
                          to={div.path}
                          className="group rounded-xl border border-[#E2DDD4] bg-[#FAF8F4] p-4 hover:border-[#E61626] hover:bg-white transition-all"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span
                                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                  div.accent === '#FFD400' ? 'text-[#0C131F]' : 'text-white'
                                }`}
                                style={{ backgroundColor: div.accent }}
                              >
                                <Icon className="h-4 w-4" />
                              </span>
                              <div>
                                <span className="text-[11px] font-semibold tracking-wider text-[#667385]">
                                  {div.code}
                                </span>
                                <h4 className="font-display text-base font-bold text-[#0C131F] group-hover:text-[#E61626] transition-colors">
                                  {div.name}
                                </h4>
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-[#8D99A8] group-hover:translate-x-1 group-hover:text-[#E61626] transition-all" />
                          </div>
                          <p className="mt-2.5 text-xs leading-relaxed text-[#4C5766]">
                            {div.shortTitle} — {div.deliverableModel}
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeMega === 'products' && (
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-4 border-r border-[#E2DDD4] pr-6 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6B00]">
                        Product Ecosystem
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0C131F]">
                        Proprietary Platforms & SaaS Pipeline
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#4C5766]">
                        From live production marketplaces like UK RentServe to upcoming multi-tenant operational suites built under the UK TekHood parent architecture.
                      </p>
                    </div>
                    <Link
                      to="/products"
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#E61626] hover:text-[#C4101E]"
                    >
                      <span>View Full Product Registry</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="col-span-8 grid grid-cols-3 gap-4">
                    {PRODUCTS.map((prod) => (
                      <Link
                        key={prod.slug}
                        to={`/products/${prod.slug}`}
                        className="group flex flex-col justify-between rounded-xl border border-[#E2DDD4] bg-[#FAF8F4] p-4 hover:border-[#E61626] hover:bg-white transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                prod.statusTone === 'live'
                                  ? 'bg-[#E61626]/10 text-[#E61626]'
                                  : prod.statusTone === 'upcoming'
                                  ? 'bg-[#FFD400]/15 text-[#9A5B00]'
                                  : 'bg-[#0C131F]/10 text-[#0C131F]'
                              }`}
                            >
                              {prod.statusTone === 'live' && (
                                <span className="h-1.5 w-1.5 rounded-full bg-[#E61626]" />
                              )}
                              {prod.status}
                            </span>
                          </div>
                          {sanitizeSafeUrl(prod.logoPath, { allowDataImage: true }) ? (
                            <img
                              src={sanitizeSafeUrl(prod.logoPath, { allowDataImage: true })}
                              alt={`${prod.name} logo`}
                              width={301}
                              height={137}
                              loading="lazy"
                              decoding="async"
                              className="mt-3 h-8 w-auto object-contain"
                            />
                          ) : (
                            <h4 className="mt-3 font-display text-base font-bold text-[#0C131F] group-hover:text-[#E61626]">
                              {prod.name}
                            </h4>
                          )}
                          <p className="mt-2 text-xs leading-relaxed text-[#4C5766]">
                            {prod.tagline}
                          </p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0C131F] group-hover:text-[#E61626]">
                          Inspect Product <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-[74px] bg-[#0C131F]/40 backdrop-blur-[2px] lg:hidden z-[-1]"
            />
            <motion.div
              id="mobile-nav-drawer"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden border-t border-[#E7DEC9] bg-[#FFFDF9] text-[#0C131F] max-h-[calc(100dvh-74px)] overflow-y-auto overscroll-contain shadow-xl"
            >
              <nav aria-label="Mobile Navigation" className="px-4 py-5 space-y-5">
                <div className="space-y-1">
                  <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#667385]">
                    Company
                  </p>
                  {[
                    { label: 'Home', path: '/' },
                    { label: 'About Us', path: '/about' },
                    { label: 'Case Studies', path: '/case-studies' },
                    { label: 'Insights & Blogs', path: '/insights' },
                    { label: 'Careers', path: '/careers' },
                  ].map((link) => (
                    <NavLink
                      key={link.path}
                      to={link.path}
                      className={({ isActive }) =>
                        `flex min-h-[46px] items-center justify-between rounded-xl px-3.5 text-base font-medium transition-colors active:scale-[0.99] ${
                          isActive
                            ? 'bg-[#E61626]/10 text-[#E61626] font-semibold'
                            : 'text-[#0C131F] hover:bg-[#FAF5EC] active:bg-[#EFE5D3]'
                        }`
                      }
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-4 w-4 opacity-50" />
                    </NavLink>
                  ))}
                </div>

                <div className="space-y-1 border-t border-[#E7DEC9] pt-4">
                  <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#667385]">
                    Business Divisions & Products
                  </p>
                  {[
                    { label: 'IT Services', path: '/it-services' },
                    { label: 'SaaS Products', path: '/saas-products' },
                    { label: 'Digital Platforms', path: '/digital-platforms' },
                    { label: 'Products Ecosystem (UK RentServe)', path: '/products' },
                  ].map((link) => (
                    <NavLink
                      key={link.path}
                      to={link.path}
                      className={({ isActive }) =>
                        `flex min-h-[46px] items-center justify-between rounded-xl px-3.5 text-base font-medium transition-colors active:scale-[0.99] ${
                          isActive
                            ? 'bg-[#E61626]/10 text-[#E61626] font-semibold'
                            : 'text-[#0C131F] hover:bg-[#FAF5EC] active:bg-[#EFE5D3]'
                        }`
                      }
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-4 w-4 opacity-50" />
                    </NavLink>
                  ))}
                </div>

                <div className="pt-2 pb-2">
                  <Link
                    to="/contact"
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#E61626] px-5 text-base font-semibold text-white hover:bg-[#C4101E] active:scale-[0.99] transition-all shadow-sm"
                  >
                    <span>Start a Business Enquiry</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
