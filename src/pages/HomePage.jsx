import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  Code2,
  Database,
  Globe,
  Layers,
  MapPin,
  Play,
  Rocket,
  Search,
  Smartphone,
} from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import FaqSection from '../components/common/FaqSection';
import {
  RevealBlock,
  ScrollStaggerGrid,
  ScrollStaggerItem,
} from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const HERO_PILLARS = [
  {
    title: 'Website Development',
    subtitle: 'Fast, modern web platforms',
    path: '/services#website-development',
    icon: Globe,
  },
  {
    title: 'Mobile App Development',
    subtitle: 'Android & iOS experiences',
    path: '/services#mobile-application-development',
    icon: Smartphone,
  },
  {
    title: 'ERPs Development',
    subtitle: 'Custom business & GST suites',
    path: '/it-services',
    icon: Database,
  },
  {
    title: 'SaaS App Development',
    subtitle: 'Multi-tenant cloud software',
    path: '/saas-products',
    icon: Layers,
  },
];

const SOLUTION_CARDS = [
  {
    title: 'Website Development',
    summary: 'Corporate websites, e-commerce stores & custom web portals',
    icon: Globe,
    accent: 'text-amber-600 bg-amber-50',
    path: '/services#website-development',
  },
  {
    title: 'Mobile Application Development',
    summary: 'Native & cross-platform Android and iOS mobile apps',
    icon: Smartphone,
    accent: 'text-sky-600 bg-sky-50',
    path: '/services#mobile-application-development',
  },
  {
    title: 'ERPs Development',
    summary: 'Industry ERP suites, POS billing & multi-branch inventory',
    icon: Database,
    accent: 'text-rose-600 bg-rose-50',
    path: '/it-services',
  },
  {
    title: 'SaaS Application Development',
    summary: 'Multi-tenant cloud software & subscription platforms',
    icon: Layers,
    accent: 'text-indigo-600 bg-indigo-50',
    path: '/saas-products',
  },
];

const APPROACH_STEPS = [
  {
    title: 'Discover',
    detail: 'Understand the problem and requirements',
    icon: Search,
    ring: 'bg-indigo-50 text-indigo-600 border-indigo-200',
  },
  {
    title: 'Plan',
    detail: 'Design the right solution',
    icon: Layers,
    ring: 'bg-sky-50 text-sky-600 border-sky-200',
  },
  {
    title: 'Build',
    detail: 'Develop, test and deploy',
    icon: Code2,
    ring: 'bg-amber-50 text-amber-600 border-amber-200',
  },
  {
    title: 'Grow',
    detail: 'Support, scale and create long-term value',
    icon: Rocket,
    ring: 'bg-orange-50 text-orange-600 border-orange-200',
  },
];

const IMPACT_METRICS = [
  { value: '50+', label: 'Projects Delivered' },
  { value: '100+', label: 'Clients & Partners' },
  { value: '4+', label: 'Business Verticals' },
  { value: '99.9%', label: 'Service Reliability' },
];

const FALLBACK_COVERS = [
  '/images/blog-product-dev.jpg',
  '/images/blog-networking.jpg',
  '/images/blog-startup-team.jpg',
];

function RentServePhoneMockup({ logoUrl = '/images/uk-rentserve-logo.png' }) {
  return (
    <div className="relative flex items-center justify-center sm:justify-end h-56 sm:h-64 select-none pointer-events-none pr-1">
      {/* Back Phone */}
      <div className="w-36 sm:w-40 rounded-[1.75rem] border-[4px] border-slate-800 bg-white shadow-2xl -rotate-6 translate-x-5 translate-y-2 overflow-hidden">
        <div className="bg-[#0B1324] px-3 py-2 flex items-center justify-between">
          <span className="text-[9px] font-bold text-white">UK RentServe</span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </div>
        <div className="p-2.5 space-y-2">
          <div className="h-14 rounded-xl bg-gradient-to-br from-amber-100 via-orange-50 to-indigo-100 p-2 flex flex-col justify-between">
            <span className="inline-block w-fit rounded-full bg-white/90 px-1.5 py-0.5 text-[7px] font-bold text-slate-800">
              Verified PG
            </span>
            <p className="text-[8px] font-bold text-slate-900 leading-tight">
              Vidyanagar · Hubballi
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-1.5">
              <p className="text-[8px] font-semibold text-slate-800">Rental Cabs</p>
              <p className="text-[7px] text-slate-500">Fast slot booking</p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-1.5">
              <p className="text-[8px] font-semibold text-slate-800">Daily Services</p>
              <p className="text-[7px] text-slate-500">Verified pros</p>
            </div>
          </div>
        </div>
      </div>

      {/* Front Phone */}
      <div className="relative z-10 w-40 sm:w-44 rounded-[1.85rem] border-[4px] border-slate-900 bg-white shadow-[0_24px_50px_rgba(0,0,0,0.5)] rotate-3 -translate-y-1 overflow-hidden">
        <div className="bg-slate-900 px-3 pt-2 pb-1.5 flex items-center justify-center">
          <span className="h-1 w-10 rounded-full bg-slate-700" />
        </div>
        <div className="p-2.5 space-y-2 bg-gradient-to-b from-slate-50 to-white">
          <div className="flex items-center justify-between gap-1">
            <img
              src={logoUrl}
              alt=""
              width={120}
              height={55}
              className="h-5 w-auto object-contain"
            />
            <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[7px] font-bold text-emerald-700">
              Live
            </span>
          </div>
          <div className="rounded-xl bg-[#0B1324] text-white p-2 space-y-0.5">
            <p className="text-[7px] uppercase tracking-wider text-amber-300 font-semibold">
              One Platform
            </p>
            <p className="text-[9px] font-bold leading-snug">
              Rooms, PGs &amp; Local Services
            </p>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-lg bg-amber-50 border border-amber-200/70 p-1.5">
              <Building2 className="h-3 w-3 text-amber-600 mb-0.5" />
              <p className="text-[7.5px] font-bold text-slate-900 leading-tight">Homes</p>
            </div>
            <div className="rounded-lg bg-indigo-50 border border-indigo-200/70 p-1.5">
              <MapPin className="h-3 w-3 text-indigo-600 mb-0.5" />
              <p className="text-[7.5px] font-bold text-slate-900 leading-tight">Hubballi</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const {
    websiteContent,
    activeProducts: PRODUCTS,
    publishedInsights: INSIGHTS,
  } = useSiteData();
  const COMPANY = websiteContent.company;
  const siteImages = websiteContent.siteImages || {};
  const heroBg = siteImages.heroBanner || '/images/hero-mountain-sunrise.jpg';
  const impactBg = siteImages.impactBanner || heroBg;
  const rentServeLogo = siteImages.rentServeLogo || '/images/uk-rentserve-logo.png';
  const blogCovers = [
    siteImages.blogCover1 || FALLBACK_COVERS[0],
    siteImages.blogCover2 || FALLBACK_COVERS[1],
    siteImages.blogCover3 || FALLBACK_COVERS[2],
  ];
  const [secondaryIdx, setSecondaryIdx] = useState(1);

  const primaryProduct = PRODUCTS.find((p) => p.slug === 'uk-rentserve') || PRODUCTS[0];
  const otherProducts = PRODUCTS.filter((p) => p.slug !== primaryProduct?.slug);
  const secondaryProduct =
    otherProducts.length > 0
      ? otherProducts[(secondaryIdx - 1 + otherProducts.length) % otherProducts.length]
      : PRODUCTS[0];

  const featuredInsights = INSIGHTS.slice(0, 3);

  return (
    <>
      <PageMeta
        title="Home"
        description="UK TekHood Private Limited — Website Development, Mobile Application Development, ERPs Development, and SaaS Application Development, plus digital products like UK RentServe."
        path="/"
      />

      {/* 1. ATMOSPHERIC HERO + 4-PILLAR STRIP */}
      <section className="relative bg-[#0B1324] text-white overflow-hidden">
        {/* Background photography + deep dark left gradient */}
        <div className="absolute inset-0">
          <img
            src={heroBg}
            alt=""
            width={1600}
            height={900}
            fetchPriority="high"
            className="h-full w-full object-cover object-center opacity-80"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#070D1B] via-[#0B1324]/85 to-[#0B1324]/25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B1324] via-transparent to-[#0B1324]/50"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <RevealBlock direction="up" className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-amber-300/95">
                <span className="h-[2px] w-5 rounded-full bg-gradient-to-r from-[#FBBF24] to-[#FF6B00]" />
                <span>Technology · People · Solutions</span>
              </div>

              <h1 className="font-display text-[2.25rem] leading-[1.08] sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-white">
                Building Practical Technology for a{' '}
                <span className="bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#FF7A00] bg-clip-text text-transparent">
                  Connected World
                </span>
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-200 max-w-xl">
                Website Development, Mobile Application Development, ERPs Development and SaaS Application Development engineered to solve real problems for businesses and communities.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3.5 pt-1">
                <Link
                  to="/services"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] shadow-lg shadow-amber-500/20 hover:brightness-105 active:scale-[0.98] transition-all"
                >
                  <span>Explore Solutions</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/about"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full border border-white/25 bg-white/10 backdrop-blur-md px-6 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.98] transition-all"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                    <Play className="h-3 w-3 fill-current" />
                  </span>
                  <span>Our Story</span>
                </Link>
              </div>
            </RevealBlock>

            {/* Handwritten Accent Note on Right (Desktop) */}
            <div className="hidden lg:flex lg:col-span-5 justify-end items-start pt-4 pr-4">
              <div className="text-right select-none">
                <p className="font-handwritten text-3xl leading-[1.05] text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
                  Build
                  <br />
                  Solve
                  <br />
                  Scale
                  <br />
                  <span className="text-amber-300">Together</span>
                </p>
                <svg
                  viewBox="0 0 120 18"
                  fill="none"
                  aria-hidden="true"
                  className="ml-auto mt-1 h-4 w-28 text-amber-400/90"
                >
                  <path
                    d="M4 12 C34 4, 82 4, 114 10"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Frosted 4-Pillar Strip */}
          <div className="mt-12 sm:mt-16 rounded-2xl border border-white/15 bg-[#0B1324]/70 backdrop-blur-xl shadow-2xl overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
              {HERO_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Link
                    key={pillar.title}
                    to={pillar.path}
                    className="group flex items-center gap-3.5 px-5 py-4 hover:bg-white/5 transition-colors"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-400/25 text-amber-300 group-hover:scale-105 transition-transform">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                        {pillar.title}
                      </h2>
                      <p className="text-xs text-slate-300 truncate">{pillar.subtitle}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Curved Bottom Transition to Light Canvas */}
        <div aria-hidden="true" className="absolute bottom-0 inset-x-0 leading-none pointer-events-none">
          <svg viewBox="0 0 1440 56" fill="none" preserveAspectRatio="none" className="w-full h-8 sm:h-12">
            <path d="M0 0 C420 56, 1020 56, 1440 0 V56 H0 Z" fill="#F8FAFC" />
          </svg>
        </div>
      </section>

      {/* 2. WHAT WE DO — END-TO-END TECHNOLOGY SOLUTIONS */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <RevealBlock direction="left" className="lg:col-span-4 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
                What We Do
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] leading-[1.12]">
                Software Services Built to Scale
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
                From custom websites and mobile applications to complete ERPs and multi-tenant SaaS platforms, we build reliable software end to end.
              </p>
              <div className="pt-1">
                <Link
                  to="/services"
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0F172A] shadow-xs hover:border-amber-500 hover:text-amber-700 transition-all"
                >
                  <span>View All Services</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </RevealBlock>

            <ScrollStaggerGrid className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {SOLUTION_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <ScrollStaggerItem key={card.title}>
                    <Link
                      to={card.path}
                      className="group h-full flex flex-col items-center justify-center text-center rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:border-amber-400 hover:shadow-md hover:-translate-y-1 transition-all"
                    >
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl mb-3.5 transition-transform group-hover:scale-105 ${card.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-sm font-bold text-[#0F172A] leading-snug">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        {card.summary}
                      </p>
                    </Link>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStaggerGrid>
          </div>
        </div>
      </section>

      {/* 3. OUR PRODUCTS — SOLUTIONS WE'RE BUILDING (CURVED DARK BAND) */}
      <section className="relative bg-[#0B1324] text-white py-20 sm:py-24 overflow-hidden">
        {/* Top subtle curve */}
        <div aria-hidden="true" className="absolute top-0 inset-x-0 leading-none pointer-events-none">
          <svg viewBox="0 0 1440 44" fill="none" preserveAspectRatio="none" className="w-full h-7 sm:h-10">
            <path d="M0 0 H1440 V12 C1020 44, 420 44, 0 12 Z" fill="#F8FAFC" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <RevealBlock direction="left" className="lg:col-span-4 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                Our Products
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12]">
                Solutions We&apos;re Building
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                Practical, user-focused products designed to make everyday life and business operations easier.
              </p>
              <div className="pt-1">
                <Link
                  to="/products"
                  className="min-h-[46px] inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] shadow-lg shadow-amber-500/15 hover:brightness-105 active:scale-[0.98] transition-all"
                >
                  <span>Explore All Products</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </RevealBlock>

            {/* Right Product Cards */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              {/* Featured Card: UK RentServe */}
              {primaryProduct && (
                <Link
                  to={`/products/${primaryProduct.slug}`}
                  className="group md:col-span-7 rounded-3xl border border-white/12 bg-gradient-to-br from-[#141E36] to-[#0F172A] p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-amber-400/50 transition-all shadow-xl"
                >
                  <div className="space-y-3.5 sm:max-w-[54%]">
                    <div className="inline-flex items-center gap-2.5">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
                        <img
                          src={primaryProduct?.logoPath || rentServeLogo}
                          alt="UK RentServe logo"
                          width={120}
                          height={55}
                          className="h-full w-auto object-contain"
                        />
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Live
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white group-hover:text-amber-300 transition-colors">
                      {primaryProduct.name}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                      PGs, rooms, rental cabs and daily local services unified in one verified regional platform.
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {['Web', 'Mobile', 'SaaS'].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="w-full sm:w-[46%]">
                    <RentServePhoneMockup logoUrl={rentServeLogo} />
                  </div>
                </Link>
              )}

              {/* Secondary Card + Next Switcher */}
              {secondaryProduct && (
                <div className="md:col-span-5 relative rounded-3xl border border-white/12 bg-[#141E36] p-6 sm:p-7 flex flex-col justify-between hover:border-amber-400/50 transition-all shadow-xl">
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/25 text-sky-300">
                        <Activity className="h-5 w-5" />
                      </span>
                      {otherProducts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setSecondaryIdx((prev) => prev + 1)}
                          aria-label="Next product"
                          className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-amber-500 hover:text-[#0B1324] hover:border-amber-400 transition-all cursor-pointer"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <Link to={`/products/${secondaryProduct.slug}`} className="block group space-y-2">
                      <h3 className="font-display text-xl font-bold text-white group-hover:text-amber-300 transition-colors">
                        {secondaryProduct.name}
                      </h3>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                        {secondaryProduct.tagline}
                      </p>
                    </Link>
                  </div>

                  <div className="pt-5 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-amber-200">
                      {secondaryProduct.status}
                    </span>
                    <Link
                      to={`/products/${secondaryProduct.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-white transition-colors"
                    >
                      <span>Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom subtle curve */}
        <div aria-hidden="true" className="absolute bottom-0 inset-x-0 leading-none pointer-events-none">
          <svg viewBox="0 0 1440 44" fill="none" preserveAspectRatio="none" className="w-full h-7 sm:h-10">
            <path d="M0 44 H1440 V12 C1020 44, 420 44, 0 12 Z" fill="#F8FAFC" />
          </svg>
        </div>
      </section>

      {/* 4. OUR APPROACH — FROM IDEA TO IMPACT */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <RevealBlock direction="left" className="lg:col-span-4 space-y-3.5">
              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
                Our Approach
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
                From Idea to Impact
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
                A simple, transparent and results-driven process to turn your needs into real solutions.
              </p>
            </RevealBlock>

            <div className="lg:col-span-8 relative">
              {/* Connecting line on desktop */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-8 left-12 right-12 h-[2px] bg-gradient-to-r from-indigo-200 via-amber-200 to-orange-200"
              />
              <ScrollStaggerGrid className="relative grid grid-cols-2 sm:grid-cols-4 gap-5">
                {APPROACH_STEPS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <ScrollStaggerItem key={step.title}>
                      <div className="flex flex-col items-center text-center space-y-3">
                        <span
                          className={`relative z-10 inline-flex h-16 w-16 items-center justify-center rounded-full border-2 shadow-xs bg-white ${step.ring}`}
                        >
                          <Icon className="h-6 w-6" />
                        </span>
                        <h3 className="font-display text-base font-bold text-[#0F172A]">
                          {step.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#475569] max-w-[170px]">
                          {step.detail}
                        </p>
                      </div>
                    </ScrollStaggerItem>
                  );
                })}
              </ScrollStaggerGrid>
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR IMPACT — DARK MOUNTAIN METRICS BAND */}
      {/* <section className="relative bg-[#0B1324] text-white py-14 sm:py-16 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={impactBg}
            alt=""
            width={1600}
            height={900}
            loading="lazy"
            className="h-full w-full object-cover object-center opacity-25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B1324]/95 via-[#0B1324]/85 to-[#0B1324]/95"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <RevealBlock direction="left" className="lg:col-span-4 space-y-3">
              <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                Our Impact
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Turning Ideas into Real-World Results
              </h2>
            </RevealBlock>

            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:divide-x divide-white/15">
              {IMPACT_METRICS.map((metric) => (
                <div key={metric.label} className="sm:pl-6 first:sm:pl-0 text-center sm:text-left">
                  <p className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-slate-300 font-medium">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section> */}

      {/* 6. LATEST INSIGHTS — IDEAS, LEARNINGS AND REAL STORIES */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <RevealBlock direction="left" className="lg:col-span-4 space-y-4">
              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
                Latest Insights
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] leading-[1.12]">
                Ideas, Learnings and Real Stories
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
                Tech, product updates, troubleshooting guides and behind-the-scenes from our team.
              </p>
              <Link
                to="/blog"
                className="min-h-[42px] inline-flex items-center gap-2 text-sm font-bold text-[#0F172A] hover:text-amber-600 transition-colors"
              >
                <span>Read All Stories</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </RevealBlock>

            <ScrollStaggerGrid className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {featuredInsights.map((post, idx) => (
                <ScrollStaggerItem key={post.slug}>
                  <Link
                    to={`/insights/${post.slug}`}
                    className="group h-full flex flex-col rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:border-amber-400 hover:shadow-md transition-all"
                  >
                    <div className="relative h-36 bg-slate-900 overflow-hidden">
                      <img
                        src={post.coverImage || blogCovers[idx % blogCovers.length]}
                        alt={post.title}
                        width={640}
                        height={360}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-2.5 left-3 rounded-md bg-[#0B1324]/85 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-semibold text-amber-300 border border-white/10">
                        {post.category}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <h3 className="font-display text-sm font-bold text-[#0F172A] leading-snug group-hover:text-amber-700 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-[11px] font-medium text-slate-500">
                        {post.date} · {post.readTime}
                      </p>
                    </div>
                  </Link>
                </ScrollStaggerItem>
              ))}
            </ScrollStaggerGrid>
          </div>
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <FaqSection />

      {/* 8. CTA BANNER — HAVE A PROJECT IN MIND? */}
      <section className="py-12 sm:py-16 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up">
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#1E1B24] via-[#53331D] to-[#D4821A] text-white px-6 py-9 sm:px-10 sm:py-11 shadow-xl">
              <img
                src={impactBg}
                alt=""
                width={1600}
                height={900}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
              />
              <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    Have a Project in Mind?
                  </h2>
                  <p className="text-sm sm:text-base text-amber-50/90">
                    Let&apos;s discuss how {COMPANY.shortName || 'UK TekHood'} can help you build, solve and scale.
                  </p>
                </div>
                <Link
                  to="/contact"
                  className="min-h-[48px] shrink-0 w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-[#0B1324] shadow-md hover:bg-amber-300 active:scale-[0.98] transition-all"
                >
                  <span>Get in Touch</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>
    </>
  );
}
