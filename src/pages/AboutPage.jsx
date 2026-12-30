import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Cpu, Globe, MapPin, ShieldCheck } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import { OfficialLogoBadge } from '../components/brand/BrandLogo';
import {
  RevealBlock,
  ScrollStaggerGrid,
  ScrollStaggerItem,
} from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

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
    title: 'Built for Karnataka & Indian Infrastructure',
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
  const BUSINESS_DIVISIONS = websiteContent.businessDivisions;
  const KARNATAKA_HUBS = websiteContent.karnatakaHubs;
  return (
    <>
      <PageMeta
        title="About Us"
        description="Learn about UK TekHood Pvt Ltd — a Karnataka-headquartered technology company operating across IT Services, ERP Suites, SaaS Products, and Digital Platforms."
        path="/about"
      />

      <section className="bg-[#FFFDF9] border-b border-[#E7DEC9] py-14 lg:py-20 bg-arch-grid-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <RevealBlock direction="left" className="lg:col-span-8 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
                Corporate Overview · {COMPANY.legalName}
              </p>
              <h1 className="font-display text-[2rem] leading-[1.1] sm:text-5xl font-extrabold tracking-tight text-[#0C131F]">
                A Karnataka-rooted technology company engineered as a scalable business ecosystem.
              </h1>
              <p className="font-kannada text-sm font-semibold text-[#E61626]">
                {COMPANY.kannadaHeroBanner}
              </p>
              <p className="text-base sm:text-lg leading-relaxed text-[#4C5766] max-w-2xl">
                {COMPANY.legalName} unites custom IT Services & ERP systems with proprietary SaaS and digital platform ownership—serving businesses across Karnataka and India with local technical support.
              </p>
            </RevealBlock>
            <RevealBlock direction="right" className="lg:col-span-4 flex lg:justify-end">
              <div className="rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-4 shadow-sm w-full">
                <OfficialLogoBadge className="w-full justify-center" />
                <div className="border-t border-[#E7DEC9] pt-4 text-xs text-[#4C5766] space-y-1">
                  <p className="font-semibold text-[#0C131F]">{COMPANY.legalName}</p>
                  <p>{COMPANY.tagline}</p>
                  <p>{COMPANY.region}</p>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* Operating Model: 4 Divisions */}
      <section className="py-14 lg:py-20 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C44D00]">
              Organizational Architecture
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">
              How our four divisions reinforce one another
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {BUSINESS_DIVISIONS.map((div) => (
              <ScrollStaggerItem key={div.id}>
                <div className="h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6 flex flex-col justify-between">
                  <div>
                    <span
                      className="inline-block h-2 w-10 rounded-full mb-4"
                      style={{ backgroundColor: div.accent }}
                    />
                    <p className="text-xs font-semibold text-[#667385]">{div.code}</p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#0C131F]">
                      {div.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4C5766]">
                      {div.summary}
                    </p>
                  </div>
                  <Link
                    to={div.path}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E61626] hover:text-[#C4101E]"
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

      {/* Karnataka Regional Footprint */}
      <section className="py-16 lg:py-20 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Karnataka Presence
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#0C131F]">
              Serving businesses across Karnataka&apos;s commercial corridors
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {KARNATAKA_HUBS.map((hub) => (
              <ScrollStaggerItem key={hub.city}>
                <div className="rounded-xl border border-[#E7DEC9] bg-white p-5 flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#E61626] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0C131F]">{hub.city}</h3>
                    <p className="text-xs text-[#4C5766] mt-0.5">{hub.focus}</p>
                  </div>
                </div>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* Engineering Culture & Standards */}
      <section className="py-16 lg:py-24 bg-[#0C131F] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFD400]">
              Engineering Principles
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              Standards we apply to client systems and our own products alike.
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ENGINEERING_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <ScrollStaggerItem key={pillar.title}>
                  <div className="h-full rounded-2xl border border-white/10 bg-[#131D2D] p-7 space-y-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E61626] text-white">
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

      <EnquirySection
        defaultDivision="IT Services"
        heading="Partner with UK TekHood Pvt Ltd"
        subheading="Connect with our Karnataka engineering and product leadership for ERP deployments, SaaS builds, or digital platform collaborations."
      />
    </>
  );
}
