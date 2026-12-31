import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Code2, Server, Shield, Workflow } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import {
  InteractiveCard,
  RevealBlock,
  ScrollStaggerGrid,
  ScrollStaggerItem,
} from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const ENGAGEMENT_MODELS = [
  {
    id: 'erp-rollout',
    name: 'Industry ERP Deployment & Customization',
    cadence: 'Retail, Healthcare, Education & Hospitality',
    description:
      'Turnkey setup of Jewellery, Hospital, School, Supermarket, Restaurant, or Accounting ERP tailored to your tax, counter, and branch workflows.',
    includes: [
      'Data migration, barcode/POS configuration & GST invoice templates',
      'Bilingual staff onboarding and workflow training',
      'Ongoing Karnataka-based local technical support',
    ],
  },
  {
    id: 'pods',
    name: 'Dedicated Engineering Pods',
    cadence: 'Long-Term Product & Platform Velocity',
    description:
      'Cross-functional squads combining architecture leadership, frontend/backend engineers, and QA automation embedded directly into your roadmap.',
    includes: [
      'Sprint planning, architecture reviews, and predictable release cadences',
      'Full ownership of automated tests, CI/CD, and documentation',
      'Direct GitHub/issue integration with transparent velocity',
    ],
  },
  {
    id: 'modernization',
    name: 'Legacy & Cloud Modernization',
    cadence: 'Incremental Risk-Controlled Migration',
    description:
      'Strangler-fig decomposition of monolithic software into containerized cloud services without interrupting active business operations.',
    includes: [
      'Database bottleneck profiling and API gateway isolation',
      'Infrastructure-as-Code (Terraform) and zero-downtime deployment',
      'OWASP security hardening and OpenTelemetry observability',
    ],
  },
];

const SERVICE_DOMAINS = [
  {
    icon: Code2,
    title: 'Retail, Jewellery & POS ERP',
    points: ['Barcode & Weight-Based Billing', 'Hallmark / HUID Lot Tracking', 'Size-Color Matrix Inventory', 'GST-Ready Customer Invoices'],
  },
  {
    icon: Server,
    title: 'Hospital, Clinic & Pharmacy ERP',
    points: ['OPD/IPD Patient Registration', 'Doctor Slot Scheduling', 'Digital Prescriptions & Labs', 'Batch-Expiry Stock Alerts'],
  },
  {
    icon: Workflow,
    title: 'School & College ERP',
    points: ['Online Admissions & Fee Ledgers', 'Attendance & Exam Marks Cards', 'Timetable & Faculty Console', 'Parent & Student Portals'],
  },
  {
    icon: Shield,
    title: 'Billing, Inventory & Accounting',
    points: ['Multi-Branch Stock Sync', 'Supplier Purchase Orders', 'E-Way Bill & GST Exports', 'Role-Based Access Control'],
  },
];

export default function ItServicesPage() {
  const [selectedModel, setSelectedModel] = useState(0);
  const { activeErpSuites } = useSiteData();
  const erpModules = activeErpSuites;
  const currentModel = ENGAGEMENT_MODELS[selectedModel];

  return (
    <>
      <PageMeta
        title="ERPs Development"
        description="Custom ERPs development for Jewellery, Retail, Hospitals, Schools, Hotels, and GST Billing & Accounting by UK TekHood Private Limited."
        path="/it-services"
      />

      {/* Split Dark Hero */}
      <section className="bg-[#0B1324] text-white border-b border-white/10 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <RevealBlock direction="left" className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                Service · ERPs Development
              </span>
              <h1 className="font-display text-3xl leading-[1.1] sm:text-5xl font-extrabold tracking-tight text-white">
                Custom ERPs Development &amp; Industry Suites.
              </h1>
              <p className="font-kannada text-sm font-semibold text-amber-300">
                ನಿಮ್ಮ ಸಂಪೂರ್ಣ ವ್ಯಾಪಾರ ನಿರ್ವಹಣೆಗೆ ಒಂದೇ ಸ್ಮಾರ್ಟ್ ಪರಿಹಾರ!
              </p>
              <p className="text-base sm:text-lg leading-relaxed text-slate-300 max-w-2xl">
                From ready-to-deploy industry ERP software for Jewellery, Hospitals, Schools, Supermarkets, and Hotels to bespoke enterprise engineering and cloud modernization.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4 pt-1">
                <a
                  href="#engagement-models"
                  className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] hover:brightness-105 active:scale-[0.98] transition-all"
                >
                  <span>Explore Engagement Models</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  to="/case-studies"
                  className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.98] transition-all"
                >
                  View Architecture Case Studies
                </Link>
              </div>
            </RevealBlock>

            <RevealBlock direction="right" className="lg:col-span-5">
              <div className="rounded-2xl border border-white/12 bg-[#141E36] p-6 sm:p-7 text-white space-y-5 shadow-lg">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
                  Delivery Commitments
                </p>
                <div className="space-y-4">
                  {[
                    ['Affordable & Flexible Plans', 'Cloud subscription or enterprise licensing built for growing Karnataka businesses.'],
                    ['Production Observability', 'Structured logging, automated backups, and role-based security controls.'],
                    ['Local Karnataka Support', 'Responsive onboarding and technical support teams right in your region.'],
                  ].map(([title, desc]) => (
                    <div key={title} className="border-t border-white/10 pt-3.5 first:border-0 first:pt-0">
                      <p className="font-display text-base font-bold text-white">{title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* Capabilities Matrix */}
      <section className="py-14 lg:py-20 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Technical Capabilities
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">
              Full-stack engineering disciplines under one roof
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
            {SERVICE_DOMAINS.map((domain) => {
              const Icon = domain.icon;
              return (
                <ScrollStaggerItem key={domain.title}>
                  <InteractiveCard className="h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6 sm:p-7">
                    <div className="flex items-center gap-3.5">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0C131F] text-[#FFD400]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-xl font-bold text-[#0C131F]">{domain.title}</h3>
                    </div>
                    <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {domain.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2 text-sm text-[#4C5766]">
                          <Check className="h-4 w-4 text-[#E61626] shrink-0" />
                          <span>{pt}</span>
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

      {/* ERP Suite Overview */}
      <section className="py-14 lg:py-20 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Vertical ERP Modules
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">
              6 Specialized Business Management Systems
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {erpModules.map((s) => (
              <ScrollStaggerItem key={s.id}>
                <div className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-2">
                  <span className="text-xs font-bold text-[#E61626]">{s.number} · {s.tag}</span>
                  <h3 className="font-display text-lg font-bold text-[#0C131F]">{s.title}</h3>
                  <p className="text-sm text-[#4C5766]">{s.summary}</p>
                </div>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* Interactive Engagement Selector */}
      <section id="engagement-models" className="py-14 lg:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-8 sm:mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C44D00]">
              Collaboration Structures
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">
              Flexible engagement models tailored to your business
            </h2>
          </RevealBlock>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <RevealBlock direction="left" className="lg:col-span-5">
              <div
                role="tablist"
                aria-label="Engagement models"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    setSelectedModel((i) => (i + 1) % ENGAGEMENT_MODELS.length);
                  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setSelectedModel((i) => (i - 1 + ENGAGEMENT_MODELS.length) % ENGAGEMENT_MODELS.length);
                  }
                }}
                className="mobile-scroll-tabs gap-2.5 lg:block lg:space-y-3 pb-1 lg:pb-0"
              >
                {ENGAGEMENT_MODELS.map((model, idx) => (
                  <button
                    key={model.id}
                    role="tab"
                    type="button"
                    aria-selected={selectedModel === idx}
                    onClick={() => setSelectedModel(idx)}
                    className={`shrink-0 max-w-[260px] lg:max-w-none lg:w-full text-left rounded-xl border p-4 sm:p-5 transition-all active:scale-[0.99] cursor-pointer ${
                      selectedModel === idx
                        ? 'border-[#E61626] bg-[#FFFDF9] shadow-sm'
                        : 'border-[#E7DEC9] bg-white hover:border-[#0C131F]/30'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#E61626] truncate">{model.cadence}</p>
                    <h3 className="mt-1 font-display text-base sm:text-lg font-bold text-[#0C131F]">{model.name}</h3>
                  </button>
                ))}
              </div>
            </RevealBlock>

            <RevealBlock direction="right" className="lg:col-span-7 rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6 sm:p-9 shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C44D00]">
                {currentModel.cadence}
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#0C131F]">
                {currentModel.name}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[#4C5766]">
                {currentModel.description}
              </p>
              <div className="mt-6 space-y-3 border-t border-[#E7DEC9] pt-5">
                {currentModel.includes.map((inc) => (
                  <div key={inc} className="flex items-start gap-2.5 text-sm font-medium text-[#0C131F]">
                    <Check className="h-4 w-4 text-[#E61626] shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </div>
                ))}
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      <EnquirySection defaultDivision="ERPs Development" />
    </>
  );
}
