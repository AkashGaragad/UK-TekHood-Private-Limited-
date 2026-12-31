import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2, Globe, MapPin, ShieldCheck } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import { RevealBlock, ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const PLATFORM_STATES = [
  {
    step: '01',
    state: 'Structured Onboarding & KYC',
    actor: 'Provider / Property Owner',
    detail:
      'Document verification, locality tagging, service-category mapping, and transparent rate-card setup before public visibility.',
  },
  {
    step: '02',
    state: 'Geo-Indexed Discovery',
    actor: 'End Customer / Tenant',
    detail:
      'Fast regional filtering across neighborhoods, verified badge inspection, and clear upfront scope expectations.',
  },
  {
    step: '03',
    state: 'Deterministic Dispatch & Scheduling',
    actor: 'Platform Orchestrator',
    detail:
      'Conflict-free appointment windows, automated status notifications, and clear escalation paths.',
  },
  {
    step: '04',
    state: 'Verified Completion & Ledger',
    actor: 'Both Parties + Audit Log',
    detail:
      'Digital confirmation, payout reconciliation, and post-service accountability history.',
  },
];

export default function DigitalPlatformsPage() {
  const [activeState, setActiveState] = useState(0);
  const { digitalPlatforms, websiteContent } = useSiteData();
  const activePlatforms = digitalPlatforms.filter((p) => p.active !== false);
  const rentServeLogo = websiteContent?.siteImages?.rentServeLogo || '/images/uk-rentserve-logo.png';

  return (
    <>
      <PageMeta
        title="Website & Mobile Application Development"
        description="Custom websites, Android & iOS mobile applications, and digital marketplaces engineered by UK TekHood Private Limited."
        path="/digital-platforms"
      />

      {/* Dark Hero */}
      <section className="bg-[#0B1324] text-white py-14 lg:py-20 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                Service · Website &amp; Mobile Application Development
              </span>
              <h1 className="font-display text-3xl leading-[1.1] sm:text-5xl font-extrabold tracking-tight text-white">
                Websites, Mobile Apps &amp; Regional Digital Platforms.
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-slate-300">
                We architect and operate multi-sided digital platforms that connect verified service providers, property owners, and regional consumers—exemplified by our live platform{' '}
                <strong className="text-white">UK RentServe</strong>.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                <Link
                  to="/products/uk-rentserve"
                  className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] hover:brightness-105 active:scale-[0.98] transition-all"
                >
                  <span>Inspect UK RentServe</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E7DEC9] bg-white p-6 text-[#0C131F] space-y-4 shadow-md">
                <div className="flex items-center justify-between">
                  <img
                    src={rentServeLogo}
                    alt="UK RentServe logo"
                    width={301}
                    height={137}
                    decoding="async"
                    className="h-10 w-auto object-contain mix-blend-multiply"
                  />
                  <span className="rounded-full bg-[#E61626] px-3 py-1 text-xs font-semibold text-white">
                    Live Platform
                  </span>
                </div>
                <p className="text-sm text-[#4C5766] leading-relaxed">
                  Operating across North Karnataka, UK RentServe demonstrates UK TekHood’s end-to-end platform capability—from KYC verification to regional search and dispatch.
                </p>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0C131F] pt-2 border-t border-[#E7DEC9]">
                  <MapPin className="h-4 w-4 text-[#E61626]" />
                  <span>North Karnataka Urban & Regional Hubs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Platform State Machine */}
      <section className="py-14 lg:py-20 bg-[#FAF5EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8 sm:mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Platform Orchestration Lifecycle
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">
              Interactive booking-to-settlement state machine
            </h2>
          </div>

          <ScrollStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLATFORM_STATES.map((st, idx) => {
              const active = idx === activeState;
              return (
                <ScrollStaggerItem key={st.step}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveState(idx)}
                    className={`w-full h-full text-left rounded-2xl border p-5 sm:p-6 transition-all active:scale-[0.99] cursor-pointer ${
                      active
                        ? 'border-[#E61626] bg-white shadow-md'
                        : 'border-[#E7DEC9] bg-white/75 hover:bg-white'
                    }`}
                  >
                    <span className="font-display text-xs font-bold tracking-widest text-[#C44D00]">
                      STATE {st.step}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#0C131F]">
                      {st.state}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#667385]">{st.actor}</p>
                  </button>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>

          <div className="mt-6 rounded-2xl border border-[#E7DEC9] bg-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E61626]">
                <ShieldCheck className="h-4 w-4" />
                <span>Active State {PLATFORM_STATES[activeState].step}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0C131F]">
                {PLATFORM_STATES[activeState].state}
              </h3>
              <p className="text-sm leading-relaxed text-[#4C5766]">
                {PLATFORM_STATES[activeState].detail}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#FAF5EC] border border-[#E7DEC9] px-4 py-3 text-xs font-semibold text-[#0C131F] shrink-0">
              <CheckCircle2 className="h-4 w-4 text-[#C44D00]" />
              <span>Audited Transition</span>
            </div>
          </div>
        </div>
      </section>

      <EnquirySection defaultDivision="Digital Platforms" />

      {activePlatforms.length > 0 && (
        <section className="py-14 bg-white border-t border-[#E2DDD4]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
                Live & Upcoming Platforms
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0C131F]">
                Digital Platform Registry
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activePlatforms.map((platform) => (
                <Link
                  key={platform.slug}
                  to={`/products/${platform.slug}`}
                  className="rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6 hover:border-[#E61626] transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#667385]">{platform.region || platform.division}</span>
                      <span className="rounded-full bg-[#E61626]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#E61626]">
                        {platform.status}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0C131F]">{platform.name}</h3>
                    <p className="text-sm text-[#4C5766]">{platform.tagline}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E61626]">
                    <span>Inspect Platform</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
