import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Database,
  Globe,
  Layers,
  Menu,
  Smartphone,
  X,
} from 'lucide-react';
import { TekHoodLogo } from '../brand/BrandLogo';
import { useSiteData } from '../../context/SiteDataContext';
import { BUSINESS_DIVISIONS as CORE_SERVICES } from '../../data/company';
import { sanitizeSafeUrl } from '../../utils/adminSecurity';

const DIVISION_ICONS = {
  'website-development': Globe,
  'mobile-app-development': Smartphone,
  'erps-development': Database,
  'saas-app-development': Layers,
};

const TOP_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services', mega: 'divisions' },
  { label: 'Products', path: '/products', mega: 'products' },
  { label: 'Careers', path: '/careers' },
  { label: 'Blog', path: '/blog' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const { activeProducts: PRODUCTS } = useSiteData();
  const BUSINESS_DIVISIONS = CORE_SERVICES;
  const [activeMega, setActiveMega] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef(null);
  const mobileBtnRef = useRef(null);
  const megaPanelRef = useRef(null);
  const closeTimeoutRef = useRef(null);

  useEffect(() => {
    setActiveMega(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    if (item.path === '/') return pathname === '/';
    if (item.mega === 'divisions') {
      return ['/services', '/it-services', '/saas-products', '/digital-platforms'].includes(pathname);
    }
    if (item.mega === 'products') {
      return pathname.startsWith('/products');
    }
    if (item.path === '/blog') {
      return pathname.startsWith('/blog') || pathname.startsWith('/insights');
    }
    return pathname === item.path || pathname.startsWith(`${item.path}/`);
  };

  return (
    <header
      ref={navRef}
      onMouseLeave={scheduleCloseMega}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isScrolled || activeMega
          ? 'bg-[#0B1324]/95 backdrop-blur-md border-b border-white/12 shadow-[0_8px_30px_rgba(6,10,20,0.35)] text-white'
          : 'bg-[#0B1324]/75 backdrop-blur-md border-b border-white/8 text-white'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[74px] items-center justify-between gap-2 sm:gap-4">
          {/* Brand Lockup */}
          <Link
            to="/"
            className="min-h-[44px] max-w-[calc(100%-56px)] sm:max-w-none inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#F59E0B] rounded-md active:scale-[0.99] transition-transform"
            aria-label="UK TekHood Private Limited Home"
          >
            <TekHoodLogo variant="dark" size="md" />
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
                      className={`relative min-h-[44px] px-3.5 py-2 text-sm font-medium inline-flex items-center gap-1 rounded-lg transition-all active:scale-[0.98] cursor-pointer ${
                        active || isMegaOpen
                          ? 'text-white'
                          : 'text-slate-300 hover:text-white'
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
                          className="absolute bottom-1.5 left-3.5 right-3.5 h-[2px] rounded-full bg-gradient-to-r from-[#FBBF24] to-[#FF6B00]"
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
                  aria-current={active ? 'page' : undefined}
                  onMouseEnter={() => setActiveMega(null)}
                  className={`relative min-h-[44px] px-3.5 py-2 text-sm font-medium inline-flex items-center rounded-lg transition-colors ${
                    active ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="nav-active-bar"
                      className="absolute bottom-1.5 left-3.5 right-3.5 h-[2px] rounded-full bg-gradient-to-r from-[#FBBF24] to-[#FF6B00]"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Desktop Action Pill */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/contact"
              className="min-h-[42px] inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#0B1324] shadow-sm hover:bg-[#FBBF24] hover:text-[#0B1324] active:scale-[0.98] transition-all"
            >
              <span>Get in Touch</span>
              <ArrowRight className="h-4 w-4" />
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
            className="lg:hidden min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10 transition-all active:scale-95 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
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
            className="hidden lg:block border-t border-white/10 bg-[#0F172A] text-white shadow-2xl"
          >
            <div className="mx-auto max-w-7xl px-6 py-8">
              {activeMega === 'divisions' && (
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-4 border-r border-white/10 pr-6 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FBBF24]">
                        What We Build
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white">
                        Four Focused Engineering Services
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        UK TekHood specializes in Website Development, Mobile Application Development, ERPs Development, and SaaS Application Development.
                      </p>
                    </div>
                    <Link
                      to="/services"
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#FBBF24] hover:text-white transition-colors"
                    >
                      <span>View All Services</span>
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
                          className="group rounded-xl border border-white/10 bg-[#152036] p-4 hover:border-[#F59E0B]/70 hover:bg-[#192640] transition-all"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span
                                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                  div.accent === '#FFD400' ? 'text-[#0B1324]' : 'text-white'
                                }`}
                                style={{ backgroundColor: div.accent }}
                              >
                                <Icon className="h-4 w-4" />
                              </span>
                              <div>
                                <span className="text-[11px] font-semibold tracking-wider text-slate-400">
                                  {div.code}
                                </span>
                                <h4 className="font-display text-base font-bold text-white group-hover:text-[#FBBF24] transition-colors">
                                  {div.name}
                                </h4>
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 group-hover:text-[#FBBF24] transition-all" />
                          </div>
                          <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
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
                  <div className="col-span-4 border-r border-white/10 pr-6 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FBBF24]">
                        Our Products
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white">
                        Solutions We&apos;re Building
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        Practical, user-focused platforms designed to make everyday life and business operations simpler across India.
                      </p>
                    </div>
                    <Link
                      to="/products"
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#FBBF24] hover:text-white transition-colors"
                    >
                      <span>Explore All Products</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="col-span-8 grid grid-cols-3 gap-4">
                    {PRODUCTS.map((prod) => (
                      <Link
                        key={prod.slug}
                        to={`/products/${prod.slug}`}
                        className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#152036] p-4 hover:border-[#F59E0B]/70 hover:bg-[#192640] transition-all"
                      >
                        <div>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              prod.statusTone === 'live'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : prod.statusTone === 'upcoming'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-indigo-500/20 text-indigo-200'
                            }`}
                          >
                            {prod.statusTone === 'live' && (
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            )}
                            {prod.status}
                          </span>
                          {sanitizeSafeUrl(prod.logoPath, { allowDataImage: true }) ? (
                            <div className="mt-3 inline-flex rounded-lg bg-white px-2.5 py-1.5">
                              <img
                                src={sanitizeSafeUrl(prod.logoPath, { allowDataImage: true })}
                                alt={`${prod.name} logo`}
                                width={301}
                                height={137}
                                loading="lazy"
                                decoding="async"
                                className="h-7 w-auto object-contain"
                              />
                            </div>
                          ) : (
                            <h4 className="mt-3 font-display text-base font-bold text-white group-hover:text-[#FBBF24]">
                              {prod.name}
                            </h4>
                          )}
                          <p className="mt-2 text-xs leading-relaxed text-slate-300">
                            {prod.tagline}
                          </p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#FBBF24] group-hover:text-white">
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
              className="fixed inset-0 top-[74px] bg-[#060A14]/65 backdrop-blur-[2px] lg:hidden z-[-1]"
            />
            <motion.div
              id="mobile-nav-drawer"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden border-t border-white/10 bg-[#0B1324] text-white max-h-[calc(100dvh-74px)] overflow-y-auto overscroll-contain shadow-2xl"
            >
              <nav aria-label="Mobile Navigation" className="px-4 py-5 space-y-5">
                <div className="space-y-1">
                  <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Navigation
                  </p>
                  {[
                    { label: 'Home', path: '/' },
                    { label: 'About Us', path: '/about' },
                    { label: 'Services Overview', path: '/services' },
                    { label: 'Products Ecosystem', path: '/products' },
                    { label: 'Careers', path: '/careers' },
                    { label: 'Blog & Insights', path: '/blog' },
                    { label: 'Case Studies', path: '/case-studies' },
                  ].map((link) => (
                    <NavLink
                      key={link.path}
                      to={link.path}
                      className={({ isActive }) =>
                        `flex min-h-[46px] items-center justify-between rounded-xl px-3.5 text-base font-medium transition-colors active:scale-[0.99] ${
                          isActive
                            ? 'bg-amber-500/15 text-[#FBBF24] font-semibold'
                            : 'text-slate-200 hover:bg-white/5'
                        }`
                      }
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-4 w-4 opacity-60" />
                    </NavLink>
                  ))}
                </div>

                <div className="space-y-1 border-t border-white/10 pt-4">
                  <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Our Services
                  </p>
                  {[
                    { label: 'Website Development', path: '/services#website-development' },
                    { label: 'Mobile Application Development', path: '/services#mobile-application-development' },
                    { label: 'ERPs Development', path: '/it-services' },
                    { label: 'SaaS Application Development', path: '/saas-products' },
                  ].map((link) => (
                    <NavLink
                      key={link.path}
                      to={link.path}
                      className={({ isActive }) =>
                        `flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-amber-500/15 text-[#FBBF24] font-semibold'
                            : 'text-slate-300 hover:bg-white/5'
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
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-5 text-base font-semibold text-[#0B1324] hover:brightness-105 active:scale-[0.99] transition-all shadow-sm"
                  >
                    <span>Get in Touch</span>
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
