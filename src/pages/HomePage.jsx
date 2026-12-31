import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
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
import KarnatakaHeroVisual from '../components/hero/KarnatakaHeroVisual';
import { OfficialLogoBadge } from '../components/brand/BrandLogo';
import {
  InteractiveCard,
  MagneticButton,
  RevealBlock,
  ScrollParallax,
  ScrollStaggerGrid,
  ScrollStaggerItem,
} from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { sanitizeSafeUrl } from '../utils/adminSecurity';

const EnquirySection = lazy(() => import('../components/common/EnquirySection'));
const TechArchitectureDiagram = lazy(() => import('../components/diagrams/TechArchitectureDiagram'));
const ProductDemoFrame = lazy(() => import('../components/products/ProductDemoFrame'));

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

const ECOSYSTEM_STAGES = [
  {
    key: 'live',
    label: 'Live Production',
    description: 'Verified platforms actively serving customers in production.',
    dotClass: 'bg-[#E61626]',
    laneClass: 'border-[#E61626]/30 bg-gradient-to-b from-[#FFF5F5] to-white',
    badgeClass: 'bg-[#E61626] text-white',
    countClass: 'bg-[#E61626]/12 text-[#E61626]',
  },
  {
    key: 'upcoming',
    label: 'Active Betas',
    description: 'Multi-tenant SaaS suites running in controlled pilot deployments.',
    dotClass: 'bg-[#FF6B00]',
    laneClass: 'border-[#FFD400]/60 bg-gradient-to-b from-[#FFFBEB] to-white',
    badgeClass: 'bg-[#FFD400]/30 text-[#7A4400]',
    countClass: 'bg-[#FFD400]/25 text-[#7A4400]',
  },
  {
    key: 'concept',
    label: 'R&D Blueprints',
    description: 'Modular architectures engineered for upcoming enterprise pilots.',
    dotClass: 'bg-[#0C131F]',
    laneClass: 'border-[#D6C9B0] bg-gradient-to-b from-[#FAF5EC] to-white',
    badgeClass: 'bg-[#0C131F]/10 text-[#0C131F]',
    countClass: 'bg-[#0C131F]/10 text-[#0C131F]',
  },
];

function getProductStageKey(prod) {
  if (prod?.statusTone === 'live') return 'live';
  if (prod?.statusTone === 'upcoming') return 'upcoming';
  if (prod?.statusTone === 'concept') return 'concept';
  const normalized = String(prod?.status || '').toLowerCase();
  if (normalized.includes('prod') || normalized.includes('live')) return 'live';
  if (normalized.includes('beta') || normalized.includes('early')) return 'upcoming';
  return 'concept';
}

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
  const [activeIndustryIdx, setActiveIndustryIdx] = useState(0);
  const [activeProcessIdx, setActiveProcessIdx] = useState(0);
  const [ecosystemFilter, setEcosystemFilter] = useState('all');

  const rentServe = PRODUCTS[0] || {
    slug: 'uk-rentserve',
    name: 'UK RentServe',
    overview: '',
    businessBenefits: [],
    demoPresets: [],
  };

  useEffect(() => {
    if (prefersReduced) return;

    let cancelled = false;
    let ctx;

    const initScrollTriggers = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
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
        });
      } catch {
        // Gracefully degrade if dynamic import fails
      }
    };

    const scheduleId =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(initScrollTriggers, { timeout: 650 })
        : window.setTimeout(initScrollTriggers, 180);

    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(scheduleId);
      } else {
        window.clearTimeout(scheduleId);
      }
      ctx?.revert();
    };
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
              'radial-gradient(circle, rgba(255,212,0,0.32) 0%, rgba(255,107,0,0.14) 48%, transparent 74%)',
          }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-10 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy Column — immediate first-paint for optimal LCP */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6 relative z-10">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#FFD400]/65 bg-[#FFD400]/18 px-3.5 py-1.5 text-xs font-semibold text-[#7A4400]">
                <span className="h-2 w-2 rounded-full bg-[#E61626]" />
                <span className="font-kannada">{COMPANY.kannadaHeroBanner}</span>
                <span className="text-[#7A4400]/40" aria-hidden="true">|</span>
                <span className="tracking-wider uppercase text-[#E61626]">{hero.badgeLocation}</span>
              </div>

              <h1 className="font-display text-[2rem] leading-[1.1] sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.03em] text-[#0C131F]">
                <span className="block">{hero.headlineLine1}</span>
                <span className="block">{hero.headlineLine2}</span>
              </h1>

              <div className="space-y-2.5 max-w-xl">
                <p className="font-kannada text-sm sm:text-base font-semibold text-[#E61626]">
                  {COMPANY.kannadaSubBanner}
                </p>
                <p className="text-base sm:text-lg leading-relaxed text-[#4C5766]">
                  {COMPANY.corporateTagline} UK TekHood Pvt Ltd delivers business ERP suites, multi-tenant SaaS products, mobile apps, and live digital platforms led by{' '}
                  <Link
                    to="/products/uk-rentserve"
                    className="font-semibold text-[#E61626] underline decoration-[#E61626]/40 underline-offset-4 hover:text-[#C4101E]"
                  >
                    UK RentServe
                  </Link>
                  .
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-1">
                <Link to="/contact" className="w-full sm:w-auto">
                  <MagneticButton
                    as="span"
                    className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#E61626] px-6 text-sm font-semibold text-white shadow-md shadow-[#E61626]/20 hover:bg-[#C4101E] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <span>{hero.primaryCtaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                </Link>

                <Link
                  to="/products/uk-rentserve"
                  className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#D6C9B0] bg-white px-6 text-sm font-semibold text-[#0C131F] hover:border-[#E61626] hover:text-[#E61626] active:scale-[0.98] transition-all shadow-xs"
                >
                  <span>{hero.secondaryCtaLabel}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#C44D00]" />
                </Link>
              </div>

              {/* Quick Division Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-5 border-t border-[#E7DEC9]">
                {BUSINESS_DIVISIONS.map((div) => (
                  <Link
                    key={div.id}
                    to={div.path}
                    className="group min-h-[48px] block rounded-xl border border-transparent p-2.5 hover:border-[#E7DEC9] hover:bg-white transition-all active:scale-[0.99]"
                  >
                    <p className="text-[11px] font-bold tracking-wider text-[#C44D00]">
                      {div.code}
                    </p>
                    <p className="mt-0.5 font-display text-sm font-bold text-[#0C131F] group-hover:text-[#E61626] transition-colors">
                      {div.name}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Interactive 2D Karnataka Enterprise Visual */}
            <div className="lg:col-span-5">
              <KarnatakaHeroVisual />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR CORE BUSINESS DIVISIONS (SCROLL STAGGER) */}
      <section className="py-14 sm:py-18 lg:py-24 bg-[#FFFDF9] bg-arch-grid-light border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Core Operating Ecosystem
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0C131F]">
              Four integrated divisions built for Karnataka & national enterprises.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4C5766]">
              Combining local technical accountability with scalable cloud, ERP, SaaS, and digital marketplace ownership.
            </p>
          </RevealBlock>

          <ScrollStaggerGrid className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
            {BUSINESS_DIVISIONS.map((div) => {
              const Icon = DIV_ICON_MAP[div.id] || Layers;
              return (
                <ScrollStaggerItem key={div.id}>
                  <InteractiveCard className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 sm:p-7 shadow-sm hover:border-[#E61626]/60 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            div.accent === '#FFD400' ? 'text-[#0C131F]' : 'text-white'
                          }`}
                          style={{ backgroundColor: div.accent }}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <span className="text-xs font-semibold tracking-wider text-[#667385]">
                            {div.code} · {div.deliverableModel}
                          </span>
                          <h3 className="font-display text-xl font-bold text-[#0C131F]">
                            {div.name}
                          </h3>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#4C5766]">
                        {div.summary}
                      </p>

                      <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-[#E7DEC9] pt-4">
                        {div.capabilities.map((cap) => (
                          <li key={cap} className="flex items-start gap-2 text-xs font-medium text-[#0C131F]">
                            <Check className="h-4 w-4 text-[#E61626] shrink-0 mt-0.5" />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-2">
                      <Link
                        to={div.path}
                        className="inline-flex min-h-[36px] items-center gap-2 text-sm font-semibold text-[#E61626] hover:text-[#C4101E]"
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

      {/* 3. ERP & BUSINESS MANAGEMENT SOFTWARE */}
      <section className="py-14 sm:py-18 lg:py-24 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-3xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              ERP & Business Management Software
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0C131F]">
              Complete Operational Suites for Growing Businesses
            </h2>
            <p className="font-kannada text-sm font-semibold text-[#7A4400]">
              ನಿಮ್ಮ ಸಂಪೂರ್ಣ ವ್ಯಾಪಾರ ನಿರ್ವಹಣೆಗೆ ಒಂದೇ ಸ್ಮಾರ್ಟ್ ಪರಿಹಾರ!
            </p>
          </RevealBlock>

          <ScrollStaggerGrid className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ERP_SUITES.map((suite) => {
              const Icon = ERP_ICONS[suite.id] || Store;
              return (
                <ScrollStaggerItem key={suite.id}>
                  <InteractiveCard className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 shadow-sm hover:border-[#E61626] transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E61626]/10 text-[#E61626]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="rounded-md bg-[#FAF5EC] border border-[#E7DEC9] px-2.5 py-1 text-[11px] font-bold text-[#7A4400]">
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
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B00] shrink-0" />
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
      <section className="py-14 sm:py-18 lg:py-24 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-3xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              SaaS, Website & Mobile App Development
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0C131F]">
              Customer-Facing Portals, Booking Systems & Mobile Apps
            </h2>
            <p className="font-kannada text-sm font-semibold text-[#7A4400]">
              ನಿಮ್ಮ ಆಲೋಚನೆಗಳಿಗೆ ಡಿಜಿಟಲ್ ರೂಪ ನೀಡಿ!
            </p>
          </RevealBlock>

          <ScrollStaggerGrid className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SAAS_APP_SOLUTIONS.map((app) => (
              <ScrollStaggerItem key={app.id}>
                <InteractiveCard className="h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6 hover:bg-white hover:border-[#FF6B00] transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-extrabold tracking-widest text-[#E61626]">
                        APP / WEB {app.number}
                      </span>
                      {app.featuredLink && (
                        <span className="rounded-full bg-[#E61626] px-2.5 py-0.5 text-[10px] font-bold text-white">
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
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#E61626] hover:text-[#C4101E]"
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

      {/* 5. FEATURED PRODUCT SPOTLIGHT: UK RENTSERVE */}
      <section className="py-14 sm:py-18 lg:py-24 bg-[#FFFDF9] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <RevealBlock direction="left" className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E61626]/10 px-3.5 py-1.5 text-xs font-semibold text-[#E61626]">
                <span className="h-2 w-2 rounded-full bg-[#E61626]" />
                <span>FLAGSHIP LIVE PLATFORM · NORTH KARNATAKA</span>
              </div>

              <div>
                <img
                  src="/images/uk-rentserve-logo.png"
                  alt="UK RentServe — North Karnataka"
                  width={301}
                  height={137}
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-auto object-contain mb-4 mix-blend-multiply"
                />
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0C131F]">
                  UK RentServe: Built & Operated by UK TekHood
                </h2>
              </div>

              <p className="text-base leading-relaxed text-[#4C5766]">
                {rentServe.overview}
              </p>

              <div className="space-y-2.5">
                {rentServe.businessBenefits.slice(0, 3).map((benefit) => (
                  <div key={benefit} className="flex items-start gap-2.5 text-sm text-[#0C131F]">
                    <Check className="h-4 w-4 text-[#C44D00] shrink-0 mt-1" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-2">
                <Link to="/products/uk-rentserve" className="w-full sm:w-auto">
                  <MagneticButton
                    as="span"
                    className="min-h-[46px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0C131F] px-5 text-sm font-semibold text-white hover:bg-[#1E2B3E] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <span>Inspect Product Page</span>
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                </Link>
                <Link
                  to="/products"
                  className="min-h-[46px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7DEC9] bg-white px-5 text-sm font-semibold text-[#0C131F] hover:border-[#E61626] active:scale-[0.98] transition-all"
                >
                  <span>Full Product Roadmap</span>
                </Link>
              </div>
            </RevealBlock>

            {/* Clip-Path Reveal on Scroll */}
            <RevealBlock direction="clip" className="lg:col-span-7">
              <Suspense
                fallback={
                  <div
                    className="h-[420px] rounded-2xl border border-[#E7DEC9] bg-[#FAF5EC]"
                    aria-hidden="true"
                  />
                }
              >
                <ProductDemoFrame product={rentServe} />
              </Suspense>
            </RevealBlock>
          </div>

          {/* Segmented Product Ecosystem (Live Production / Active Betas / R&D Blueprints) */}
          {(() => {
            const stages = ECOSYSTEM_STAGES.map((stage) => ({
              ...stage,
              items: PRODUCTS.filter((p) => getProductStageKey(p) === stage.key),
            }));
            const visibleStages =
              ecosystemFilter === 'all'
                ? stages
                : stages.filter((s) => s.key === ecosystemFilter);

            return (
              <div className="mt-14 pt-10 border-t border-[#E7DEC9]">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#0C131F]">
                      Expanding Product Ecosystem
                    </h3>
                    <p className="mt-1 text-sm text-[#4C5766]">
                      Live production software is clearly separated from active betas and R&D blueprints.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
                    <div
                      role="tablist"
                      aria-label="Filter product ecosystem by stage"
                      onKeyDown={(e) => {
                        const order = ['all', ...stages.map((s) => s.key)];
                        const cur = order.indexOf(ecosystemFilter);
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          setEcosystemFilter(order[(cur + 1) % order.length]);
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          setEcosystemFilter(order[(cur - 1 + order.length) % order.length]);
                        }
                      }}
                      className="mobile-scroll-tabs gap-1.5 rounded-xl border border-[#E7DEC9] bg-[#FAF5EC] p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={ecosystemFilter === 'all'}
                        onClick={() => setEcosystemFilter('all')}
                        className={`min-h-[40px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                          ecosystemFilter === 'all'
                            ? 'bg-[#0C131F] text-white shadow-xs'
                            : 'text-[#4C5766] hover:text-[#0C131F]'
                        }`}
                      >
                        All Stages ({PRODUCTS.length})
                      </button>
                      {stages.map((stage) => (
                        <button
                          key={stage.key}
                          type="button"
                          role="tab"
                          aria-selected={ecosystemFilter === stage.key}
                          onClick={() => setEcosystemFilter(stage.key)}
                          className={`min-h-[40px] shrink-0 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                            ecosystemFilter === stage.key
                              ? 'bg-[#0C131F] text-white shadow-xs'
                              : 'text-[#4C5766] hover:text-[#0C131F]'
                          }`}
                        >
                          <span className={`h-2 w-2 rounded-full ${stage.dotClass}`} />
                          <span>
                            {stage.label} ({stage.items.length})
                          </span>
                        </button>
                      ))}
                    </div>

                    <Link
                      to="/products"
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-semibold text-[#E61626] hover:text-[#C4101E] shrink-0"
                    >
                      <span>Compare All Products</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div
                  className={
                    ecosystemFilter === 'all'
                      ? 'grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch'
                      : 'space-y-4'
                  }
                >
                  {visibleStages.map((stage, stageIdx) => (
                    <div
                      key={stage.key}
                      className={`rounded-2xl border p-5 flex flex-col ${stage.laneClass}`}
                    >
                      <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E7DEC9]/80">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${stage.dotClass}`} />
                            <h4 className="font-display text-base font-bold text-[#0C131F]">
                              {stage.label}
                            </h4>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#4C5766]">
                            {stage.description}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${stage.countClass}`}
                        >
                          {stage.items.length}
                        </span>
                      </div>

                      {stage.items.length === 0 ? (
                        <div className="mt-4 flex-1 rounded-xl border border-dashed border-[#D6C9B0] bg-white/70 p-5 text-center flex flex-col items-center justify-center">
                          <p className="text-xs font-medium text-[#667385]">
                            No active entries listed under {stage.label} right now.
                          </p>
                          <Link
                            to="/contact"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#E61626] hover:underline"
                          >
                            <span>Discuss custom build</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      ) : (
                        <div
                          className={
                            ecosystemFilter === 'all'
                              ? 'mt-4 space-y-3.5 flex-1 flex flex-col'
                              : 'mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                          }
                        >
                          {stage.items.map((prod, itemIdx) => (
                            <div
                              key={prod.slug}
                              className="group rounded-xl border border-[#E7DEC9] bg-white p-5 hover:border-[#E61626] transition-all flex flex-col justify-between shadow-xs flex-1"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667385]">
                                    0{stageIdx + 1}.{itemIdx + 1} · {prod.division}
                                  </span>
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${stage.badgeClass}`}
                                  >
                                    {prod.status}
                                  </span>
                                </div>

                                <h5 className="mt-3 font-display text-lg font-bold text-[#0C131F] group-hover:text-[#E61626] transition-colors">
                                  {prod.name}
                                </h5>
                                <p className="mt-1.5 text-sm leading-relaxed text-[#4C5766]">
                                  {prod.tagline}
                                </p>
                              </div>

                              <div className="mt-5 pt-3 border-t border-[#FAF5EC] flex flex-wrap items-center justify-between gap-3">
                                <Link
                                  to={`/products/${prod.slug}`}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C131F] hover:text-[#E61626] transition-colors"
                                >
                                  <span>View Specifications</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>

                                {sanitizeSafeUrl(prod.links?.website) && (
                                  <a
                                    href={sanitizeSafeUrl(prod.links?.website)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#E61626] hover:text-[#C4101E]"
                                  >
                                    <span>Live Portal</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* 6. WHY CHOOSE UK TEKHOOD (KARNATAKA TRUST & SUPPORT PILLARS) */}
      <section className="heavy-section-deferred py-14 sm:py-18 lg:py-24 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-3xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Why Choose UK TekHood
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0C131F]">
              Built for Affordability, Reliability & Local Support
            </h2>
            <p className="font-kannada text-sm font-semibold text-[#7A4400]">
              ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಬೆಳವಣಿಗೆಗೆ ನಮ್ಮ ಭರವಸೆ!
            </p>
          </RevealBlock>

          <ScrollStaggerGrid className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_CHOOSE_PILLARS.map((pillar) => {
              const Icon = WHY_ICONS[pillar.id] || Shield;
              return (
                <ScrollStaggerItem key={pillar.id}>
                  <InteractiveCard className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 flex items-start gap-4 shadow-sm hover:border-[#E61626] transition-colors">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E61626]/10 text-[#E61626]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0C131F]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4C5766]">
                        {pillar.detail}
                      </p>
                    </div>
                  </InteractiveCard>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* 7. INDUSTRY-SPECIFIC SOLUTIONS */}
      <section className="heavy-section-deferred py-14 sm:py-18 lg:py-24 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-8 lg:mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Domain Focus
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0C131F]">
              Industry-specific architectures built for Indian operational realities.
            </h2>
          </RevealBlock>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <RevealBlock direction="left" className="lg:col-span-5">
              <div
                role="tablist"
                aria-label="Industry Solutions"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    setActiveIndustryIdx((i) => (i + 1) % INDUSTRIES.length);
                  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setActiveIndustryIdx((i) => (i - 1 + INDUSTRIES.length) % INDUSTRIES.length);
                  }
                }}
                className="mobile-scroll-tabs gap-2.5 lg:block lg:space-y-2.5 pb-1 lg:pb-0"
              >
                {INDUSTRIES.map((ind, idx) => {
                  const selected = idx === activeIndustryIdx;
                  return (
                    <button
                      key={ind.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setActiveIndustryIdx(idx)}
                      className={`shrink-0 min-h-[46px] lg:w-full text-left rounded-xl border px-4 py-3 lg:p-4 transition-all active:scale-[0.99] cursor-pointer ${
                        selected
                          ? 'border-[#E61626] bg-[#FFFDF9] shadow-sm'
                          : 'border-[#E7DEC9] bg-[#FAF5EC]/60 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-sm sm:text-base font-bold text-[#0C131F] whitespace-nowrap lg:whitespace-normal">
                          {ind.sector}
                        </span>
                        <span className="hidden lg:inline text-xs font-semibold text-[#E61626]">
                          {ind.relatedDivision}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </RevealBlock>

            <RevealBlock direction="right" className="lg:col-span-7">
              <div className="animated-conic-border-light p-6 sm:p-8 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E61626]">
                    <Building2 className="h-4 w-4" />
                    {activeIndustry.sector}
                  </span>
                  <span className="rounded-md bg-[#FAF5EC] border border-[#E7DEC9] px-3 py-1 text-xs font-semibold text-[#0C131F]">
                    Anchor: {activeIndustry.featuredProduct}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl sm:text-2xl lg:text-3xl font-bold text-[#0C131F]">
                  {activeIndustry.headline}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#4C5766]">
                  {activeIndustry.description}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#E7DEC9] pt-4">
                  {activeIndustry.capabilities.map((cap) => (
                    <div key={cap} className="flex items-center gap-3 text-sm font-medium text-[#0C131F]">
                      <span className="h-2 w-2 rounded-full bg-[#FF6B00] shrink-0" />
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
      <section className="py-14 sm:py-18 lg:py-24 bg-[#0C131F] text-white border-b border-white/10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <ScrollParallax offset={18} className="lg:col-span-4 space-y-4 sm:space-y-5">
              <OfficialLogoBadge />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFD400]">
                Corporate Mandate
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {COMPANY.closingTagline}
              </h2>
            </ScrollParallax>

            <ScrollStaggerGrid className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
              <ScrollStaggerItem>
                <div className="h-full rounded-2xl border border-white/10 bg-[#131D2D] p-6 sm:p-7 space-y-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E61626] text-white">
                    <Compass className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">{websiteContent.vision.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {websiteContent.vision.body}
                  </p>
                </div>
              </ScrollStaggerItem>

              <ScrollStaggerItem>
                <div className="h-full rounded-2xl border border-white/10 bg-[#131D2D] p-6 sm:p-7 space-y-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFD400] text-[#0C131F]">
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
      <section ref={processSectionRef} className="py-14 sm:py-18 lg:py-24 bg-[#FFFDF9] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
              <RevealBlock direction="up">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
                  Engineering Delivery Lifecycle
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0C131F]">
                  Predictable delivery from workflow discovery to local support.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#4C5766]">
                  Every ERP deployment, mobile app, and enterprise platform progresses through five verified engineering gates.
                </p>
              </RevealBlock>

              <div className="hidden lg:block rounded-xl border border-[#E7DEC9] bg-white p-5 space-y-2 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#E61626]">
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

            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              {DELIVERY_PROCESS.map((stage, idx) => {
                const isActive = idx === activeProcessIdx;
                return (
                  <RevealBlock key={stage.step} direction="up" delay={idx * 0.04}>
                    <button
                      type="button"
                      data-process-step
                      aria-pressed={isActive}
                      onClick={() => setActiveProcessIdx(idx)}
                      className={`w-full text-left rounded-2xl border p-5 sm:p-7 transition-all active:scale-[0.99] cursor-pointer ${
                        isActive
                          ? 'border-[#E61626] bg-white shadow-md'
                          : 'border-[#E7DEC9] bg-white/75 hover:bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-xs font-bold tracking-widest uppercase text-[#E61626]">
                          Stage {stage.step}
                        </span>
                        <span className="rounded-full bg-[#FAF5EC] border border-[#E7DEC9] px-3 py-0.5 text-xs font-medium text-[#4C5766]">
                          {stage.duration}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg sm:text-xl font-bold text-[#0C131F]">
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
                    </button>
                  </RevealBlock>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 10. CASE STUDIES & PROJECT PORTFOLIO */}
      <section className="heavy-section-deferred py-14 sm:py-18 lg:py-24 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
                Engineering Portfolio
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0C131F]">
                Selected Case Studies & Architectural Implementations
              </h2>
            </div>
            <Link
              to="/case-studies"
              className="inline-flex min-h-[38px] items-center gap-2 text-sm font-semibold text-[#E61626] hover:text-[#C4101E] shrink-0"
            >
              <span>Browse All Case Studies</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
            {CASE_STUDIES.map((cs) => (
              <ScrollStaggerItem key={cs.slug}>
                <Link
                  to={`/case-studies?highlight=${cs.slug}`}
                  className="group h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6 sm:p-7 hover:bg-white hover:border-[#E61626] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#C44D00]">
                        {cs.division}
                      </span>
                      <span className="text-xs font-medium text-[#667385]">{cs.region}</span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-[#0C131F] group-hover:text-[#E61626] transition-colors">
                      {cs.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4C5766]">
                      {cs.summary}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E7DEC9] flex flex-wrap items-center justify-between gap-3">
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
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C131F] group-hover:text-[#E61626]">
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
      <section className="heavy-section-deferred py-14 sm:py-18 lg:py-24 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-3xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Technology Ecosystem
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0C131F]">
              Modern, vendor-neutral engineering stack built for longevity.
            </h2>
          </RevealBlock>

          <RevealBlock direction="clip">
            <Suspense
              fallback={
                <div
                  className="h-[360px] rounded-2xl border border-[#E7DEC9] bg-white"
                  aria-hidden="true"
                />
              }
            >
              <TechArchitectureDiagram />
            </Suspense>
          </RevealBlock>
        </div>
      </section>

      {/* 12. COMPANY NEWS & INSIGHTS */}
      <section className="heavy-section-deferred py-14 sm:py-18 lg:py-24 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
                Engineering Journal
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0C131F]">
                Insights & Architectural Briefs
              </h2>
            </div>
            <Link
              to="/insights"
              className="inline-flex min-h-[38px] items-center gap-2 text-sm font-semibold text-[#E61626] hover:text-[#C4101E] shrink-0"
            >
              <span>All Insights & News</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {INSIGHTS.map((post) => (
              <ScrollStaggerItem key={post.slug}>
                <Link
                  to={`/insights/${post.slug}`}
                  className="group h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6 hover:bg-white hover:border-[#E61626] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#667385]">
                      <span className="font-semibold text-[#E61626]">{post.category}</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#0C131F] group-hover:text-[#E61626] leading-snug">
                      {post.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4C5766]">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E7DEC9] flex items-center justify-between text-xs font-semibold text-[#0C131F]">
                    <span>{post.date}</span>
                    <span className="inline-flex items-center gap-1 group-hover:text-[#E61626]">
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
      <section className="heavy-section-deferred bg-[#E61626] text-white border-b-4 border-[#FFD400]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-9 sm:py-10">
          <RevealBlock direction="scale" className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 sm:gap-6">
            <div className="space-y-1.5 sm:space-y-2">
              <p className="font-kannada text-sm font-semibold text-[#FFD400]">
                {websiteContent.calloutBanner.kannadaLine}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight uppercase">
                {websiteContent.calloutBanner.headline}
              </h2>
            </div>
            <a
              href="#enquiry-heading"
              className="min-h-[48px] w-full sm:w-auto shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFD400] px-6 text-sm font-bold text-[#0C131F] hover:bg-[#FFE033] active:scale-[0.98] transition-all shadow-sm"
            >
              <span>{websiteContent.calloutBanner.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </RevealBlock>
        </div>
      </section>

      <Suspense fallback={<div className="min-h-[460px] bg-[#FAF5EC]" aria-hidden="true" />}>
        <EnquirySection />
      </Suspense>
    </>
  );
}
