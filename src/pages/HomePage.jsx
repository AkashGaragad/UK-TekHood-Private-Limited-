import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Calculator,
  CalendarClock,
  Check,
  Cloud,
  Code2,
  Compass,
  Globe,
  GraduationCap,
  Headphones,
  HeartPulse,
  Hotel,
  Layers,
  Lock,
  PiggyBank,
  Shield,
  ShoppingBag,
  Sliders,
  Sparkles,
  Store,
} from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import TechArchitectureDiagram from '../components/diagrams/TechArchitectureDiagram';
import ProductDemoFrame from '../components/products/ProductDemoFrame';
import KarnatakaHeroVisual from '../components/hero/KarnatakaHeroVisual';
import { OfficialLogoBadge } from '../components/brand/BrandLogo';
import {
  InteractiveCard,
  MagneticButton,
  RevealBlock,
  ScrollParallax,
  ScrollStaggerGrid,
  ScrollStaggerItem,
  StaggeredLines,
} from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

gsap.registerPlugin(ScrollTrigger);

const DIV_ICON_MAP = {
  'it-services': Code2,
  'saas-products': Layers,
  'digital-platforms': Globe,
  'cloud-ai-systems': Cloud,
};

const ERP_ICONS = {
  'jewellery-clothing': Sparkles,
  'hospital-pharmacy': HeartPulse,
  'school-college': GraduationCap,
  'retail-supermarket': ShoppingBag,
  'hotel-restaurant': Hotel,
  'billing-accounting': Calculator,
};

const WHY_ICONS = {
  affordable: PiggyBank,
  customized: Sliders,
  ux: BadgeCheck,
  secure: Lock,
  'local-support': Headphones,
  flexible: CalendarClock,
};

export default function HomePage() {
  const prefersReduced = useReducedMotion();
  const {
    websiteContent,
    activeErpSuites: ERP_SUITES,
    activeProducts: PRODUCTS,
    publishedCaseStudies: CASE_STUDIES,
    publishedInsights: INSIGHTS,
  } = useSiteData();
  const COMPANY = websiteContent.company;
  const BUSINESS_DIVISIONS = websiteContent.businessDivisions;
  const SAAS_APP_SOLUTIONS = websiteContent.saasAppSolutions;
  const WHY_CHOOSE_PILLARS = websiteContent.whyChoosePillars;
  const INDUSTRIES = websiteContent.industries;
  const DELIVERY_PROCESS = websiteContent.deliveryProcess;
  const hero = websiteContent.hero;

  const processSectionRef = useRef(null);
  const horizTrackWrapRef = useRef(null);
  const horizTrackRef = useRef(null);
  const [activeIndustryIdx, setActiveIndustryIdx] = useState(0);
  const [activeProcessIdx, setActiveProcessIdx] = useState(0);

  const rentServe = PRODUCTS[0] || {
    slug: 'uk-rentserve',
    name: 'UK RentServe',
    overview: '',
    businessBenefits: [],
    demoPresets: [],
  };

  useEffect(() => {
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (processSectionRef.current) {
        const cards = processSectionRef.current.querySelectorAll('[data-process-step]');
        cards.forEach((card, idx) => {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 52%',
            end: 'bottom 48%',
            onEnter: () => setActiveProcessIdx(idx),
            onEnterBack: () => setActiveProcessIdx(idx),
          });
        });
      }

      if (
        horizTrackWrapRef.current &&
        horizTrackRef.current &&
        window.matchMedia('(min-width: 1024px)').matches
      ) {
        const track = horizTrackRef.current;
        const maxShift = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
        if (maxShift > 20) {
          gsap.to(track, {
            x: -maxShift,
            ease: 'none',
            scrollTrigger: {
              trigger: horizTrackWrapRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.6,
            },
          });
        }
      }
    });

    return () => ctx.revert();
  }, [prefersReduced]);

  const activeIndustry = INDUSTRIES[activeIndustryIdx];

  return (
    <>
      <PageMeta
        title="Smart Software. Smarter Business."
        description={`${COMPANY.legalName} (${COMPANY.region}) — Enterprise ERP suites, SaaS products, mobile apps, IT services, and digital platforms including UK RentServe.`}
        path="/"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: COMPANY.legalName,
          slogan: COMPANY.tagline,
          url: `https://${COMPANY.domain}`,
          email: COMPANY.email,
        }}
      />

      {/* 1. BRIGHT KARNATAKA ENTERPRISE HERO (LIGHT SURFACE, ZERO BLACK BACKGROUND) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FAF5EC] to-[#FFFDF9] text-[#0C131F] bg-arch-grid-light border-b border-[#E7DEC9]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[440px] w-[440px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(245,166,35,0.32) 0%, rgba(255,90,0,0.14) 48%, transparent 74%)',
          }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-6 relative z-10">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#F5A623]/55 bg-[#F5A623]/18 px-4 py-1.5 text-xs font-semibold text-[#8A4B00]"
              >
                <span className="h-2 w-2 rounded-full bg-[#C8102E]" />
                <span className="font-kannada">{COMPANY.kannadaHeroBanner}</span>
                <span className="text-[#8A4B00]/40">|</span>
                <span className="tracking-wider uppercase text-[#C8102E]">{hero.badgeLocation}</span>
              </motion.div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold tracking-[-0.03em] leading-[1.06] text-[#0C131F]">
                <StaggeredLines
                  lines={[
                    hero.headlineLine1,
                    hero.headlineLine2,
                  ]}
                />
              </h1>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.18 }}
                className="space-y-2.5 max-w-xl"
              >
                <p className="font-kannada text-sm sm:text-base font-semibold text-[#C8102E]">
                  {COMPANY.kannadaSubBanner}
                </p>
                <p className="text-base sm:text-lg leading-relaxed text-[#4C5766]">
                  {COMPANY.corporateTagline} UK TekHood Pvt Ltd delivers business ERP suites, multi-tenant SaaS products, mobile apps, and live digital platforms led by{' '}
                  <Link
                    to="/products/uk-rentserve"
                    className="font-semibold text-[#C8102E] underline decoration-[#C8102E]/40 underline-offset-4 hover:text-[#FF5A00]"
                  >
                    UK RentServe
                  </Link>
                  .
                </p>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.3 }}
                className="flex flex-wrap items-center gap-4 pt-1"
              >
                <Link to="/contact">
                  <MagneticButton
                    as="span"
                    className="min-h-[48px] inline-flex items-center gap-2.5 rounded-lg bg-[#C8102E] px-6 text-sm font-semibold text-white shadow-md shadow-[#C8102E]/20 hover:bg-[#A60D26] transition-colors cursor-pointer"
                  >
                    <span>{hero.primaryCtaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                </Link>

                <Link
                  to="/products/uk-rentserve"
                  className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-[#D6C9B0] bg-white px-6 text-sm font-semibold text-[#0C131F] hover:border-[#C8102E] hover:text-[#C8102E] transition-colors shadow-xs"
                >
                  <span>{hero.secondaryCtaLabel}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#FF5A00]" />
                </Link>
              </motion.div>

              {/* Quick Division Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#E7DEC9]">
                {BUSINESS_DIVISIONS.map((div) => (
                  <Link
                    key={div.id}
                    to={div.path}
                    className="group block rounded-lg p-2 -mx-2 hover:bg-white transition-colors"
                  >
                    <p className="text-[11px] font-semibold tracking-wider text-[#FF5A00]">
                      {div.code}
                    </p>
                    <p className="mt-0.5 font-display text-sm font-bold text-[#0C131F] group-hover:text-[#C8102E] transition-colors">
                      {div.name}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Interactive 2D Karnataka Enterprise Visual */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <KarnatakaHeroVisual />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. FOUR CORE BUSINESS DIVISIONS (SCROLL STAGGER) */}
      <section className="py-20 lg:py-24 bg-[#FFFDF9] bg-arch-grid-light border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8102E]">
              Core Operating Ecosystem
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0C131F]">
              Four integrated divisions built for Karnataka & national enterprises.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4C5766]">
              Combining local technical accountability with scalable cloud, ERP, SaaS, and digital marketplace ownership.
            </p>
          </RevealBlock>

          <ScrollStaggerGrid className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {BUSINESS_DIVISIONS.map((div) => {
              const Icon = DIV_ICON_MAP[div.id] || Layers;
              return (
                <ScrollStaggerItem key={div.id}>
                  <InteractiveCard className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-7 sm:p-8 shadow-sm hover:border-[#C8102E]/60 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span
                          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
                          style={{ backgroundColor: div.accent }}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <span className="text-xs font-semibold tracking-wider text-[#667385]">
                            {div.code} · {div.deliverableModel}
                          </span>
                          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0C131F]">
                            {div.name}
                          </h3>
                        </div>
                      </div>
                      <Link
                        to={div.path}
                        aria-label={`Explore ${div.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E7DEC9] text-[#0C131F] hover:bg-[#C8102E] hover:text-white hover:border-[#C8102E] transition-colors"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#4C5766]">
                      {div.summary}
                    </p>

                    <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-[#E7DEC9] pt-5">
                      {div.capabilities.map((cap) => (
                        <li key={cap} className="flex items-start gap-2 text-xs font-medium text-[#0C131F]">
                          <Check className="h-4 w-4 text-[#C8102E] shrink-0 mt-0.5" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6">
                      <Link
                        to={div.path}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#C8102E] hover:text-[#A60D26]"
                      >
                        <span>Explore {div.name}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </InteractiveCard>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* 3. ERP & BUSINESS MANAGEMENT SOFTWARE (FROM KARNATAKA BROCHURE, FULL SCROLL ANIMATION) */}
      <section className="py-20 lg:py-24 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-sm">
              ERP & Business Management Software
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0C131F]">
              Complete Operational Suites for Growing Businesses
            </h2>
            <p className="font-kannada inline-block rounded-full bg-[#F5A623]/25 border border-[#F5A623]/50 px-4 py-1 text-sm font-semibold text-[#7A4400]">
              ನಿಮ್ಮ ಸಂಪೂರ್ಣ ವ್ಯಾಪಾರ ನಿರ್ವಹಣೆಗೆ ಒಂದೇ ಸ್ಮಾರ್ಟ್ ಪರಿಹಾರ!
            </p>
          </RevealBlock>

          <ScrollStaggerGrid className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ERP_SUITES.map((suite) => {
              const Icon = ERP_ICONS[suite.id] || Store;
              return (
                <ScrollStaggerItem key={suite.id}>
                  <InteractiveCard className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 shadow-sm hover:border-[#C8102E] transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#C8102E]/10 text-[#C8102E]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="rounded-md bg-[#FAF5EC] border border-[#E7DEC9] px-2.5 py-1 text-[11px] font-bold text-[#9A5B00]">
                          {suite.number} · {suite.tag}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-[#0C131F]">
                        {suite.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4C5766]">
                        {suite.summary}
                      </p>
                    </div>
                    <ul className="mt-5 pt-4 border-t border-[#E7DEC9] space-y-1.5">
                      {suite.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-2 text-xs font-medium text-[#0C131F]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#F5A623]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </InteractiveCard>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* 4. SAAS, WEBSITE & MOBILE APP DEVELOPMENT */}
      <section className="py-20 lg:py-24 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0C131F] px-5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#F5A623]">
              SaaS, Website & Mobile App Development
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0C131F]">
              Customer-Facing Portals, Booking Systems & Mobile Apps
            </h2>
            <p className="font-kannada inline-block rounded-full bg-[#F5A623]/20 border border-[#F5A623]/45 px-4 py-1 text-sm font-semibold text-[#7A4400]">
              ನಿಮ್ಮ ಆಲೋಚನೆಗಳಿಗೆ ಡಿಜಿಟಲ್ ರೂಪ ನೀಡಿ!
            </p>
          </RevealBlock>

          <ScrollStaggerGrid className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SAAS_APP_SOLUTIONS.map((app) => (
              <ScrollStaggerItem key={app.id}>
                <InteractiveCard className="h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6 hover:bg-white hover:border-[#FF5A00] transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-extrabold tracking-widest text-[#C8102E]">
                        APP / WEB {app.number}
                      </span>
                      {app.featuredLink && (
                        <span className="rounded-full bg-[#C8102E] px-2.5 py-0.5 text-[10px] font-bold text-white">
                          LIVE: UK RentServe
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#0C131F]">
                      {app.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4C5766]">
                      {app.summary}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#E7DEC9]">
                    <Link
                      to={app.featuredLink || '/digital-platforms'}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8102E] hover:text-[#A60D26]"
                    >
                      <span>{app.featuredLink ? 'Explore UK RentServe' : 'View Platform Capabilities'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </InteractiveCard>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* 5. FEATURED PRODUCT SPOTLIGHT: UK RENTSERVE + SCROLL HORIZONTAL TRACK */}
      <section className="py-20 lg:py-24 bg-[#FFFDF9] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <RevealBlock direction="left" className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#C8102E]/10 px-3.5 py-1.5 text-xs font-semibold text-[#C8102E]">
                <span className="h-2 w-2 rounded-full bg-[#C8102E]" />
                <span>FLAGSHIP LIVE PLATFORM · NORTH KARNATAKA</span>
              </div>

              <div>
                <img
                  src="/images/uk-rentserve-logo.png"
                  alt="UK RentServe — North Karnataka"
                  className="h-12 w-auto object-contain mb-4 mix-blend-multiply"
                />
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0C131F]">
                  UK RentServe: Built & Operated by UK TekHood
                </h2>
              </div>

              <p className="text-base leading-relaxed text-[#4C5766]">
                {rentServe.overview}
              </p>

              <div className="space-y-2.5">
                {rentServe.businessBenefits.slice(0, 3).map((benefit) => (
                  <div key={benefit} className="flex items-start gap-2.5 text-sm text-[#0C131F]">
                    <Check className="h-4 w-4 text-[#FF5A00] shrink-0 mt-1" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/products/uk-rentserve">
                  <MagneticButton
                    as="span"
                    className="min-h-[46px] inline-flex items-center gap-2 rounded-lg bg-[#0C131F] px-5 text-sm font-semibold text-white hover:bg-[#1E2B3E] cursor-pointer"
                  >
                    <span>Inspect Product Page</span>
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                </Link>
                <Link
                  to="/products"
                  className="min-h-[46px] inline-flex items-center gap-2 rounded-lg border border-[#E7DEC9] bg-white px-5 text-sm font-semibold text-[#0C131F] hover:border-[#C8102E]"
                >
                  <span>Full Product Roadmap</span>
                </Link>
              </div>
            </RevealBlock>

            {/* Clip-Path Reveal on Scroll */}
            <RevealBlock direction="clip" className="lg:col-span-7">
              <ProductDemoFrame product={rentServe} />
            </RevealBlock>
          </div>

          {/* Sticky Horizontal Scroll Product Pipeline */}
          <div ref={horizTrackWrapRef} className="mt-14 pt-10 border-t border-[#E7DEC9] lg:min-h-[125vh]">
            <div className="lg:sticky lg:top-28 overflow-hidden">
              <RevealBlock direction="up" className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0C131F]">
                    Expanding Product Ecosystem
                  </h3>
                  <p className="text-sm text-[#4C5766]">
                    Live production software is clearly separated from active betas and R&D blueprints.
                  </p>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8102E] hover:text-[#A60D26]"
                >
                  <span>Compare All Products</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </RevealBlock>

              <div
                ref={horizTrackRef}
                className="grid grid-cols-1 md:grid-cols-3 lg:flex lg:gap-6 gap-5 will-change-transform"
              >
                {PRODUCTS.map((prod, idx) => (
                  <Link
                    key={prod.slug}
                    to={`/products/${prod.slug}`}
                    className="group lg:w-[440px] lg:shrink-0 rounded-xl border border-[#E7DEC9] bg-white p-6 hover:border-[#C8102E] transition-all flex flex-col justify-between shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#667385]">
                          0{idx + 1} · {prod.division}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            prod.statusTone === 'live'
                              ? 'bg-[#C8102E] text-white'
                              : prod.statusTone === 'upcoming'
                              ? 'bg-[#F5A623]/20 text-[#8A5000]'
                              : 'bg-[#0C131F]/10 text-[#0C131F]'
                          }`}
                        >
                          {prod.status}
                        </span>
                      </div>
                      <h4 className="mt-3 font-display text-lg font-bold text-[#0C131F] group-hover:text-[#C8102E]">
                        {prod.name}
                      </h4>
                      <p className="mt-1.5 text-sm text-[#4C5766]">{prod.tagline}</p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C131F] group-hover:text-[#C8102E]">
                      <span>View Specifications</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE UK TEKHOOD (KARNATAKA TRUST & SUPPORT PILLARS) */}
      <section className="py-20 lg:py-24 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white">
              Why Choose UK TekHood?
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0C131F]">
              Built for Affordability, Reliability & Local Support
            </h2>
            <p className="font-kannada inline-block rounded-full bg-[#F5A623]/25 border border-[#F5A623]/50 px-4 py-1 text-sm font-semibold text-[#7A4400]">
              ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಬೆಳವಣಿಗೆಗೆ ನಮ್ಮ ಭರವಸೆ!
            </p>
          </RevealBlock>

          <ScrollStaggerGrid className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {WHY_CHOOSE_PILLARS.map((pillar) => {
              const Icon = WHY_ICONS[pillar.id] || Shield;
              return (
                <ScrollStaggerItem key={pillar.id}>
                  <InteractiveCard className="h-full rounded-2xl border border-[#F5A623]/45 bg-white p-5 text-center flex flex-col items-center shadow-sm hover:border-[#C8102E] transition-colors">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#C8102E] text-white shadow-sm">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-sm font-bold text-[#0C131F]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#4C5766]">
                      {pillar.detail}
                    </p>
                  </InteractiveCard>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* 7. INDUSTRY-SPECIFIC SOLUTIONS */}
      <section className="py-20 lg:py-24 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8102E]">
              Domain Focus
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0C131F]">
              Industry-specific architectures built for Indian operational realities.
            </h2>
          </RevealBlock>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <RevealBlock direction="left" className="lg:col-span-5 space-y-2.5" >
              <div role="tablist" aria-label="Industry Solutions" className="space-y-2.5">
                {INDUSTRIES.map((ind, idx) => {
                  const selected = idx === activeIndustryIdx;
                  return (
                    <button
                      key={ind.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setActiveIndustryIdx(idx)}
                      className={`w-full text-left rounded-xl border p-4 transition-all cursor-pointer ${
                        selected
                          ? 'border-[#C8102E] bg-[#FFFDF9] shadow-sm'
                          : 'border-[#E7DEC9] bg-[#FAF5EC]/60 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-base font-bold text-[#0C131F]">
                          {ind.sector}
                        </span>
                        <span className="text-xs font-semibold text-[#C8102E]">
                          {ind.relatedDivision}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </RevealBlock>

            <RevealBlock direction="right" className="lg:col-span-7">
              <div className="animated-conic-border-light p-7 sm:p-9 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C8102E]">
                    <Building2 className="h-4 w-4" />
                    {activeIndustry.sector}
                  </span>
                  <span className="rounded-md bg-[#FAF5EC] px-3 py-1 text-xs font-semibold text-[#0C131F]">
                    Anchor: {activeIndustry.featuredProduct}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">
                  {activeIndustry.headline}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[#4C5766]">
                  {activeIndustry.description}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#E7DEC9] pt-5">
                  {activeIndustry.capabilities.map((cap) => (
                    <div key={cap} className="flex items-center gap-3 text-sm font-medium text-[#0C131F]">
                      <span className="h-2 w-2 rounded-full bg-[#F5A623]" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* 8. COMPANY VISION & MISSION (DARK CONTRAST BAND WITH SCROLL PARALLAX) */}
      <section className="py-20 lg:py-24 bg-[#0C131F] text-white border-b border-white/10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <ScrollParallax offset={18} className="lg:col-span-4 space-y-5">
              <OfficialLogoBadge />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5A623]">
                Corporate Mandate
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                {COMPANY.closingTagline}
              </h2>
            </ScrollParallax>

            <ScrollStaggerGrid className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <ScrollStaggerItem>
                <div className="h-full rounded-2xl border border-white/10 bg-[#131D2D] p-7 space-y-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#C8102E] text-white">
                    <Compass className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">{websiteContent.vision.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {websiteContent.vision.body}
                  </p>
                </div>
              </ScrollStaggerItem>

              <ScrollStaggerItem>
                <div className="h-full rounded-2xl border border-white/10 bg-[#131D2D] p-7 space-y-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5A623] text-[#0C131F]">
                    <Shield className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">{websiteContent.mission.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {websiteContent.mission.body}
                  </p>
                </div>
              </ScrollStaggerItem>
            </ScrollStaggerGrid>
          </div>
        </div>
      </section>

      {/* 9. INTERACTIVE DEVELOPMENT & DELIVERY PROCESS (STICKY SCROLL STORYTELLING) */}
      <section ref={processSectionRef} className="py-20 lg:py-24 bg-[#FFFDF9] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              <RevealBlock direction="up">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8102E]">
                  Engineering Delivery Lifecycle
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0C131F]">
                  Predictable delivery from workflow discovery to local support.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#4C5766]">
                  Every ERP deployment, mobile app, and enterprise platform progresses through five verified engineering gates.
                </p>
              </RevealBlock>

              <div className="rounded-xl border border-[#E7DEC9] bg-white p-5 space-y-2 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C8102E]">
                  Active Stage · {DELIVERY_PROCESS[activeProcessIdx]?.step}
                </p>
                <p className="font-display text-lg font-bold text-[#0C131F]">
                  {DELIVERY_PROCESS[activeProcessIdx]?.phase}
                </p>
                <p className="text-xs text-[#4C5766]">
                  Cadence: {DELIVERY_PROCESS[activeProcessIdx]?.duration}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              {DELIVERY_PROCESS.map((stage, idx) => {
                const isActive = idx === activeProcessIdx;
                return (
                  <RevealBlock key={stage.step} direction="up" delay={idx * 0.04}>
                    <div
                      data-process-step
                      onClick={() => setActiveProcessIdx(idx)}
                      className={`rounded-2xl border p-6 sm:p-7 transition-all cursor-pointer ${
                        isActive
                          ? 'border-[#C8102E] bg-white shadow-md'
                          : 'border-[#E7DEC9] bg-white/75 hover:bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-xs font-bold tracking-widest uppercase text-[#C8102E]">
                          Stage {stage.step}
                        </span>
                        <span className="rounded-full bg-[#FAF5EC] px-3 py-0.5 text-xs font-medium text-[#4C5766]">
                          {stage.duration}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold text-[#0C131F]">
                        {stage.phase}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4C5766]">
                        {stage.summary}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2 pt-4 border-t border-[#E7DEC9]">
                        {stage.artifacts.map((art) => (
                          <span
                            key={art}
                            className="rounded-md bg-[#FFFDF9] border border-[#E7DEC9] px-2.5 py-1 text-xs font-medium text-[#0C131F]"
                          >
                            {art}
                          </span>
                        ))}
                      </div>
                    </div>
                  </RevealBlock>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 10. CASE STUDIES & PROJECT PORTFOLIO */}
      <section className="py-20 lg:py-24 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8102E]">
                Engineering Portfolio
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0C131F]">
                Selected Case Studies & Architectural Implementations
              </h2>
            </div>
            <Link
              to="/case-studies"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C8102E] hover:text-[#A60D26]"
            >
              <span>Browse All Case Studies</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CASE_STUDIES.map((cs) => (
              <ScrollStaggerItem key={cs.slug}>
                <Link
                  to={`/case-studies?highlight=${cs.slug}`}
                  className="group h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-7 hover:bg-white hover:border-[#C8102E] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#FF5A00]">
                        {cs.division}
                      </span>
                      <span className="text-xs font-medium text-[#667385]">{cs.region}</span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-[#0C131F] group-hover:text-[#C8102E] transition-colors">
                      {cs.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4C5766]">
                      {cs.summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E7DEC9] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {cs.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-white border border-[#E7DEC9] px-2.5 py-0.5 text-[11px] font-medium text-[#0C131F]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C131F] group-hover:text-[#C8102E]">
                      Read Architecture <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* 11. TECHNOLOGY ECOSYSTEM */}
      <section className="py-20 lg:py-24 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-3xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8102E]">
              Technology Ecosystem
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0C131F]">
              Modern, vendor-neutral engineering stack built for longevity.
            </h2>
          </RevealBlock>

          <RevealBlock direction="clip">
            <TechArchitectureDiagram />
          </RevealBlock>
        </div>
      </section>

      {/* 12. COMPANY NEWS & INSIGHTS */}
      <section className="py-20 lg:py-24 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8102E]">
                Engineering Journal
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0C131F]">
                Insights & Architectural Briefs
              </h2>
            </div>
            <Link
              to="/insights"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C8102E] hover:text-[#A60D26]"
            >
              <span>All Insights & News</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {INSIGHTS.map((post) => (
              <ScrollStaggerItem key={post.slug}>
                <Link
                  to={`/insights/${post.slug}`}
                  className="group h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6 hover:bg-white hover:border-[#C8102E] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#667385]">
                      <span className="font-semibold text-[#C8102E]">{post.category}</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#0C131F] group-hover:text-[#C8102E] leading-snug">
                      {post.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4C5766]">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E7DEC9] flex items-center justify-between text-xs font-semibold text-[#0C131F]">
                    <span>{post.date}</span>
                    <span className="inline-flex items-center gap-1 group-hover:text-[#C8102E]">
                      Read Brief <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* 13. KARNATAKA CALLOUT BANNER + BUSINESS ENQUIRY */}
      <section className="bg-[#A80D22] text-white border-b-4 border-[#F5A623]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <RevealBlock direction="scale" className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <p className="font-kannada text-sm font-semibold text-[#FACC15]">
                {websiteContent.calloutBanner.kannadaLine}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight uppercase">
                {websiteContent.calloutBanner.headline}
              </h2>
            </div>
            <a
              href="#enquiry-heading"
              className="min-h-[48px] shrink-0 whitespace-nowrap inline-flex items-center gap-2 rounded-lg bg-[#F5A623] px-6 text-sm font-bold text-[#0C131F] hover:bg-[#FACC15] transition-colors"
            >
              <span>{websiteContent.calloutBanner.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </RevealBlock>
        </div>
      </section>

      <EnquirySection />
    </>
  );
}
