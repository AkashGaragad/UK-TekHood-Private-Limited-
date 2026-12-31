import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Database,
  Globe,
  Layers,
  Smartphone,
} from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import FaqSection from '../components/common/FaqSection';
import {
  RevealBlock,
  ScrollStaggerGrid,
  ScrollStaggerItem,
} from '../components/motion/MotionPrimitives';
import { ERP_SUITES } from '../data/company';
import { useSiteData } from '../context/SiteDataContext';

const CORE_SERVICES = [
  {
    id: 'website-development',
    code: '01',
    title: 'Website Development',
    subtitle: 'Corporate Sites, Portals & E-Commerce',
    icon: Globe,
    accent: 'bg-amber-50 text-amber-600',
    description:
      'High-speed, mobile-first websites, custom web portals, and e-commerce storefronts engineered for brand credibility, SEO visibility, and conversions.',
    deliverables: [
      'Responsive Corporate & Business Websites',
      'E-Commerce & Payment Gateway Integration',
      'SEO Architecture & Core Web Vitals Optimization',
      'Custom Admin CMS & Lead Capture Workflows',
    ],
    path: '/contact',
    cta: 'Start a Website Project',
  },
  {
    id: 'mobile-application-development',
    code: '02',
    title: 'Mobile Application Development',
    subtitle: 'Android & iOS Native / Cross-Platform Apps',
    icon: Smartphone,
    accent: 'bg-sky-50 text-sky-600',
    description:
      'Intuitive Android and iOS applications built for customer booking, regional marketplaces, healthcare appointments, and field workforce operations.',
    deliverables: [
      'Android & iOS Cross-Platform Mobile Apps',
      'Customer Booking, Ordering & Tracking Flows',
      'Offline-First Sync & Push Notifications',
      'Google Play & Apple App Store Publishing',
    ],
    path: '/digital-platforms',
    cta: 'Explore Mobile Capabilities',
  },
  {
    id: 'erps-development',
    code: '03',
    title: 'ERPs Development',
    subtitle: 'Industry & Custom Business ERP Systems',
    icon: Database,
    accent: 'bg-rose-50 text-rose-600',
    description:
      'Tailored ERP suites for Jewellery, Retail, Hospitals, Schools, Hotels, and multi-branch GST Billing, Inventory & Accounting automation.',
    deliverables: [
      'Jewellery, Retail & Supermarket POS ERP',
      'Hospital, Pharmacy & Clinic Management',
      'School & College Fee & Academic Portals',
      'GST Billing, Stock Sync & P&L Reporting',
    ],
    path: '/it-services',
    cta: 'Explore ERPs Development',
  },
  {
    id: 'saas-application-development',
    code: '04',
    title: 'SaaS Application Development',
    subtitle: 'Multi-Tenant Cloud Software & Subscription Platforms',
    icon: Layers,
    accent: 'bg-indigo-50 text-indigo-600',
    description:
      'Scalable multi-tenant cloud SaaS applications designed with strict tenant isolation, subscription billing engines, RBAC security, and real-time analytics.',
    deliverables: [
      'Multi-Tenant PostgreSQL & RLS Architecture',
      'Subscription Plans, Metering & Invoicing',
      'Role-Based Access Control & SSO Readiness',
      'Real-Time Telemetry & Admin Control Planes',
    ],
    path: '/saas-products',
    cta: 'Explore SaaS Architecture',
  },
];

export default function ServicesPage() {
  const { websiteContent } = useSiteData();
  const heroBg = websiteContent?.siteImages?.servicesHeroBanner || '/images/hero-mountain-sunrise.jpg';

  return (
    <>
      <PageMeta
        title="Our Services"
        description="Website Development, Mobile Application Development, ERPs Development, and SaaS Application Development by UK TekHood Private Limited."
        path="/services"
      />

      {/* Dark Atmospheric Hero */}
      <section className="relative bg-[#0B1324] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroBg}
            alt=""
            width={1600}
            height={900}
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#070D1B] via-[#0B1324]/88 to-[#0B1324]/45"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <RevealBlock direction="up" className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
              Core Engineering Services
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Our Services
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-200 max-w-2xl">
              Focused, end-to-end software development across Website Development, Mobile Application Development, ERPs Development, and SaaS Application Development.
            </p>
          </RevealBlock>
        </div>
      </section>

      {/* 4 Core Service Pillars */}
      <section className="py-14 sm:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {CORE_SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <ScrollStaggerItem key={svc.id}>
                  <div
                    id={svc.id}
                    className="h-full scroll-mt-24 flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-8 shadow-xs hover:border-amber-400 hover:shadow-md transition-all"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${svc.accent}`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="text-xs font-bold tracking-widest text-slate-400">
                          SERVICE {svc.code}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-amber-700">{svc.subtitle}</p>
                        <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A]">
                          {svc.title}
                        </h2>
                      </div>

                      <p className="text-sm leading-relaxed text-[#475569]">{svc.description}</p>

                      <ul className="space-y-2 pt-3 border-t border-slate-100">
                        {svc.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                            <Check className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-6 mt-6 border-t border-slate-100">
                      <Link
                        to={svc.path}
                        className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A] hover:text-amber-600 transition-colors"
                      >
                        <span>{svc.cta}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* Industry ERP Suites Preview */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-2xl mb-10 space-y-2">
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
              ERPs Development Suites
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Industry-Ready ERP Modules We Build &amp; Customize
            </h2>
          </RevealBlock>

          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ERP_SUITES.map((item) => (
              <ScrollStaggerItem key={item.id}>
                <div className="h-full rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-amber-700">{item.tag}</span>
                      <span className="text-slate-400">{item.number}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">{item.summary}</p>
                  </div>
                  <ul className="space-y-1.5 pt-3 border-t border-slate-200">
                    {item.highlights.map((pt) => (
                      <li key={pt} className="flex items-center gap-2 text-xs text-slate-600">
                        <Check className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGrid>
        </div>
      </section>

      <FaqSection compact />

      <EnquirySection defaultDivision="Website Development" />
    </>
  );
}
