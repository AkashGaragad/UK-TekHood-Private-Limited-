import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Cpu, Eye, Globe, MapPin, ShieldCheck, Star, Target } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import { OfficialLogoBadge } from '../components/brand/BrandLogo';
import {
  RevealBlock,
  ScrollStaggerGrid,
  ScrollStaggerItem,
} from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { BUSINESS_DIVISIONS as CORE_SERVICES } from '../data/company';

const VISION_MISSION_VALUES = [
  {
    title: 'Our Vision',
    icon: Eye,
    accent: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
    description:
      'To build practical, dependable technology platforms that simplify everyday life and elevate businesses across India and beyond.',
  },
  {
    title: 'Our Mission',
    icon: Target,
    accent: 'bg-amber-50 text-amber-600 border-amber-200/80',
    description:
      'Deliver resilient Website Development, Mobile Application Development, ERPs Development, and SaaS Application Development engineered with clarity and accountability.',
  },
  {
    title: 'Our Values',
    icon: Star,
    accent: 'bg-orange-50 text-orange-600 border-orange-200/80',
    description:
      'Practical problem-solving, transparent communication, high-ownership engineering, and long-term stewardship for every partner.',
  },
];

const ENGINEERING_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Security & Governance by Default',
    text: 'Every system ships with explicit access boundaries, input validation, encrypted backups, and auditable histories.',
  },
  {
    icon: Cpu,
    title: 'Modular Domain Architecture',
    text: 'Clean API contracts and bounded contexts so enterprise ERPs, SaaS suites, and digital platforms scale independently.',
  },
  {
    icon: Globe,
    title: 'Built for Real-World Networks',
    text: 'Fast, lightweight interfaces tested for real-world mobile networks across Tier-1 and Tier-2 Indian districts.',
  },
  {
    icon: Compass,
    title: 'Long-Term Product Stewardship',
    text: 'We own and operate platforms like UK RentServe ourselves—bringing first-hand operational accountability to every client build.',
  },
];

export default function AboutPage() {
  const { websiteContent } = useSiteData();
  const COMPANY = websiteContent.company;
  const BUSINESS_DIVISIONS = CORE_SERVICES;
  const KARNATAKA_HUBS = websiteContent.karnatakaHubs;
  const siteImages = websiteContent.siteImages || {};

  return (
    <>
      <PageMeta
        title="About Us"
        description="Learn about UK TekHood Private Limited — our story, mission, vision, and integrated technology divisions across Karnataka and India."
        path="/about"
      />

      {/* Atmospheric Dark Hero Banner */}
      <section className="relative bg-[#0B1324] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={siteImages.aboutHeroBanner || '/images/about-office-dusk.jpg'}
            alt=""
            width={1600}
            height={900}
            className="h-full w-full object-cover object-center opacity-70"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#070D1B] via-[#0B1324]/88 to-[#0B1324]/35"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <RevealBlock direction="left" className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                Corporate Overview · {COMPANY.legalName}
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
                About UK TekHood
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-slate-200 max-w-2xl">
                Our story, mission, vision and the team behind the company—specializing in Website Development, Mobile Application Development, ERPs Development, and SaaS Application Development alongside products like UK RentServe.
              </p>
              <p className="font-kannada text-sm font-medium text-amber-300/95">
                {COMPANY.kannadaHeroBanner}
              </p>
            </RevealBlock>

            <RevealBlock direction="right" className="lg:col-span-5 flex lg:justify-end">
              <div className="rounded-2xl border border-white/15 bg-[#0B1324]/80 backdrop-blur-md p-5 space-y-4 shadow-2xl w-full max-w-sm">
                <OfficialLogoBadge className="w-full" imageUrl={siteImages.officialLogoBadge} />
                <div className="border-t border-white/10 pt-3.5 text-xs text-slate-300 space-y-1">
                  <p className="font-semibold text-white">{COMPANY.legalName}</p>
                  <p>{COMPANY.tagline}</p>
                  <p className="text-amber-300/90">{COMPANY.region}</p>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* Our Vision / Our Mission / Our Values */}
      <section className="py-14 sm:py-18 bg-[#F8FAFC] border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VISION_MISSION_VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <ScrollStaggerItem key={item.title}>
                  <div className="h-full rounded-2xl border border-slate-200/90 bg-white p-7 text-center shadow-xs hover:border-amber-400 hover:shadow-md transition-all space-y-3.5">
                    <span
                      className={`mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border ${item.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h2 className="font-display text-xl font-bold text-[#0F172A]">{item.title}</h2>
                    <p className="text-sm leading-relaxed text-[#475569]">{item.description}</p>
                  </div>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* 4 Integrated Divisions */}
      <section className="py-14 lg:py-20 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10 space-y-2">
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
              Core Engineering Services
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Four focused services that power modern businesses
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {BUSINESS_DIVISIONS.map((div) => (
              <ScrollStaggerItem key={div.id}>
                <div className="h-full rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 flex flex-col justify-between hover:border-amber-400 hover:bg-white transition-all">
                  <div>
                    <span
                      className="inline-block h-1.5 w-10 rounded-full mb-4"
                      style={{ backgroundColor: div.accent }}
                    />
                    <p className="text-xs font-semibold text-slate-500">{div.code}</p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#0F172A]">
                      {div.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                      {div.summary}
                    </p>
                  </div>
                  <Link
                    to={div.path}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-[#0F172A] transition-colors"
                  >
                    <span>Explore Division</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* Karnataka Hubs & Team Footprint */}
      <section id="team" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10 space-y-2">
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
              Regional Network
            </span>
            <h2 className="font-display text-3xl font-extrabold text-[#0F172A]">
              Serving businesses across Karnataka&apos;s commercial corridors
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {KARNATAKA_HUBS.map((hub) => (
              <ScrollStaggerItem key={hub.city}>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-start gap-3 shadow-xs">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0F172A]">{hub.city}</h3>
                    <p className="text-xs text-[#475569] mt-0.5">{hub.focus}</p>
                  </div>
                </div>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* Engineering Principles */}
      <section className="py-16 lg:py-24 bg-[#0B1324] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-12 space-y-2">
            <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
              Engineering Principles
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              Standards we apply to client systems and our own products alike.
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ENGINEERING_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <ScrollStaggerItem key={pillar.title}>
                  <div className="h-full rounded-2xl border border-white/10 bg-[#141E36] p-7 space-y-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-xl font-bold text-white">{pillar.title}</h3>
                    <p className="text-sm leading-relaxed text-slate-300">{pillar.text}</p>
                  </div>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      <EnquirySection />
    </>
  );
}
