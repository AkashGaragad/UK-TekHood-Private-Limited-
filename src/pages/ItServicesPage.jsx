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
    title: 'Custom Enterprise & ERP Applications',
    points: ['Jewellery & Retail ERP', 'Hospital & School Portals', 'Billing & GST Accounting', 'Custom API Integrations'],
  },
  {
    icon: Server,
    title: 'Cloud Infrastructure & DevOps',
    points: ['AWS & GCP Architecture', 'Docker & Kubernetes', 'Automated Encrypted Backups', 'CI/CD Release Gates'],
  },
  {
    icon: Workflow,
    title: 'API & Legacy Modernization',
    points: ['Strangler-Fig Gateways', 'Schema Normalization', 'Webhook & Queue Orchestration', 'Read-Replica Analytics'],
  },
  {
    icon: Shield,
    title: 'QA Automation & Local Support',
    points: ['End-to-End Automated Suites', 'OWASP Top-10 Hardening', 'Staff Onboarding & Training', 'Regional Karnataka Support'],
  },
];

export default function ItServicesPage() {
  const [selectedModel, setSelectedModel] = useState(0);
  const { activeServices } = useSiteData();
  const currentModel = ENGAGEMENT_MODELS[selectedModel];

  return (
    <>
      <PageMeta
        title="IT Services & ERP Engineering"
        description="Industry ERP suites, custom enterprise software development, cloud migration, and local technical support across Karnataka by UK TekHood Pvt Ltd."
        path="/it-services"
      />

      {/* Split Architectural Hero */}
      <section className="bg-[#FFFDF9] border-b border-[#E7DEC9] py-16 lg:py-24 bg-arch-grid-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <RevealBlock direction="left" className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E61626]/25 bg-[#E61626]/8 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#E61626]">
                DIV-01 · IT Services & ERP Division
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0C131F] leading-[1.08]">
                ERP Suites, Custom Software & Cloud Modernization.
              </h1>
              <p className="font-kannada text-sm font-semibold text-[#E61626]">
                ನಿಮ್ಮ ಸಂಪೂರ್ಣ ವ್ಯಾಪಾರ ನಿರ್ವಹಣೆಗೆ ಒಂದೇ ಸ್ಮಾರ್ಟ್ ಪರಿಹಾರ!
              </p>
              <p className="text-base sm:text-lg leading-relaxed text-[#4C5766] max-w-2xl">
                From ready-to-deploy industry ERP software for Jewellery, Hospitals, Schools, Supermarkets, and Hotels to bespoke enterprise engineering and cloud modernization.
              </p>
              <div className="flex flex-wrap gap-4 pt-1">
                <a
                  href="#engagement-models"
                  className="min-h-[46px] inline-flex items-center gap-2 rounded-lg bg-[#E61626] px-6 text-sm font-semibold text-white hover:bg-[#C4101E]"
                >
                  <span>Explore Engagement Models</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  to="/case-studies"
                  className="min-h-[46px] inline-flex items-center rounded-lg border border-[#E7DEC9] bg-white px-6 text-sm font-semibold text-[#0C131F] hover:border-[#0C131F]"
                >
                  View Architecture Case Studies
                </Link>
              </div>
            </RevealBlock>

            <RevealBlock direction="right" className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E7DEC9] bg-[#0C131F] p-7 text-white space-y-5 shadow-lg">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFD400]">
                  Delivery Commitments
                </p>
                <div className="space-y-4">
                  {[
                    ['Affordable & Flexible Plans', 'Cloud subscription or enterprise licensing built for growing Karnataka businesses.'],
                    ['Production Observability', 'Structured logging, automated backups, and role-based security controls.'],
                    ['Local Karnataka Support', 'Responsive onboarding and technical support teams right in your region.'],
                  ].map(([title, desc]) => (
                    <div key={title} className="border-t border-white/10 pt-3.5 first:border-0 first:pt-0">
                      <h2 className="font-display text-base font-bold text-white">{title}</h2>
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
      <section className="py-16 lg:py-24 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Technical Capabilities
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#0C131F]">
              Full-stack engineering disciplines under one roof
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICE_DOMAINS.map((domain) => {
              const Icon = domain.icon;
              return (
                <ScrollStaggerItem key={domain.title}>
                  <InteractiveCard className="h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-7">
                    <div className="flex items-center gap-3.5">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0C131F] text-[#FFD400]">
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
      <section className="py-16 lg:py-24 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Vertical ERP Modules
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#0C131F]">
              6 Specialized Business Management Systems
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeServices.map((s) => (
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
      <section id="engagement-models" className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF6B00]">
              Collaboration Structures
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#0C131F]">
              Flexible engagement models tailored to your business
            </h2>
          </RevealBlock>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <RevealBlock direction="left" className="lg:col-span-5 space-y-3">
              {ENGAGEMENT_MODELS.map((model, idx) => (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => setSelectedModel(idx)}
                  className={`w-full text-left rounded-xl border p-5 transition-all cursor-pointer ${
                    selectedModel === idx
                      ? 'border-[#E61626] bg-[#FFFDF9] shadow-sm'
                      : 'border-[#E7DEC9] bg-white hover:border-[#0C131F]/30'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#E61626]">{model.cadence}</p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#0C131F]">{model.name}</h3>
                </button>
              ))}
            </RevealBlock>

            <RevealBlock direction="right" className="lg:col-span-7 rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-7 sm:p-9 shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6B00]">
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

      <EnquirySection defaultDivision="IT Services" />
    </>
  );
}
