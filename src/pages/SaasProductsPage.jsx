import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Database, KeyRound, Layers, LineChart } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import ProductDemoFrame from '../components/products/ProductDemoFrame';
import { RevealBlock, ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const TENANCY_MODES = [
  {
    id: 'rls',
    name: 'PostgreSQL Row-Level Security (Shared Cluster)',
    fit: 'High-Velocity B2B SaaS · Standardized Tier',
    isolation: 'Database-enforced tenant_id session policies on every query',
    benefits: [
      'Zero query-leakage risk even across complex joins',
      'Instant tenant provisioning in milliseconds',
      'Optimal cloud compute density across hundreds of organizations',
    ],
  },
  {
    id: 'schema',
    name: 'Schema-Per-Tenant Partitioning',
    fit: 'Mid-Market & Regulated Workflows',
    isolation: 'Dedicated logical namespace per organization inside shared engine',
    benefits: [
      'Tenant-specific backup/restore granularity',
      'Clean compliance reporting for enterprise procurement audits',
      'Support for controlled custom field extensions',
    ],
  },
  {
    id: 'dedicated',
    name: 'Dedicated VPC & Single-Tenant Control Plane',
    fit: 'Enterprise & Government Compliance Tier',
    isolation: 'Isolated database instance & KMS encryption keys per tenant',
    benefits: [
      'Data residency pinning and custom maintenance windows',
      'Zero noisy-neighbor compute contention',
      'Managed centrally through UK TekHood Control Plane APIs',
    ],
  },
];

export default function SaasProductsPage() {
  const [tenancyIdx, setTenancyIdx] = useState(0);
  const { saasProducts } = useSiteData();
  const activeSaas = saasProducts.filter((p) => p.active !== false);
  const activeTenancy = TENANCY_MODES[tenancyIdx];
  const tekflow = activeSaas.find((p) => p.slug === 'tekflow-ops') || activeSaas[0];

  return (
    <>
      <PageMeta
        title="SaaS Products Engineering"
        description="Multi-tenant B2B SaaS architecture, subscription billing engines, RBAC identity systems, and proprietary SaaS suites from UK TekHood Pvt Ltd."
        path="/saas-products"
      />

      {/* Bright Architectural Hero */}
      <section className="bg-gradient-to-b from-[#FFFDF9] via-[#FAF5EC] to-[#FFFDF9] text-[#0C131F] py-14 lg:py-20 bg-arch-grid-light border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF6B00]/35 bg-[#FF6B00]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#E61626]">
              DIV-02 · SaaS Products Division
            </span>
            <h1 className="font-display text-[2rem] leading-[1.1] sm:text-5xl font-extrabold tracking-tight text-[#0C131F]">
              Multi-Tenant Cloud Software Engineered for Scale.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#4C5766]">
              We build both proprietary SaaS suites and partner SaaS platforms—combining strict tenant isolation, metered subscription billing, role-based access control, and real-time operational telemetry.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4 pt-1">
              <Link
                to="/products/tekflow-ops"
                className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#E61626] px-6 text-sm font-semibold text-white hover:bg-[#C4101E] active:scale-[0.98] transition-all"
              >
                <span>Inspect TekFlow Ops (Beta)</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/insights/multi-tenant-saas-isolation-patterns"
                className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-[#D6C9B0] bg-white px-6 text-sm font-semibold text-[#0C131F] hover:border-[#E61626] active:scale-[0.98] transition-all"
              >
                Read Tenancy Engineering Brief
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core SaaS Building Blocks */}
      <section className="py-14 lg:py-20 bg-[#FAF5EC] border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              SaaS Reference Architecture
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">
              Core primitives included in every UK TekHood SaaS build
            </h2>
          </div>

          <ScrollStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: KeyRound,
                title: 'OIDC & Org RBAC',
                desc: 'Organization invitations, SSO readiness, API keys, and fine-grained permission policies.',
              },
              {
                icon: Database,
                title: 'Tenant Isolation',
                desc: 'Strict row-level security and schema boundaries preventing cross-tenant data leakage.',
              },
              {
                icon: Layers,
                title: 'Billing & Entitlements',
                desc: 'Seat-based and usage-metered subscription plans, GST invoicing, and webhook sync.',
              },
              {
                icon: LineChart,
                title: 'Audit & Telemetry',
                desc: 'Immutable administrative audit logs, export pipelines, and per-tenant health metrics.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <ScrollStaggerItem key={item.title}>
                  <div className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF6B00]/12 text-[#C44D00]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0C131F]">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-[#4C5766]">{item.desc}</p>
                  </div>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* Interactive Tenancy Model Explorer */}
      <section className="py-14 lg:py-20 bg-white border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
                Interactive Architecture Explorer
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">
                Select the right tenant isolation tier
              </h2>
              <div
                role="tablist"
                aria-label="Tenant isolation tiers"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    setTenancyIdx((i) => (i + 1) % TENANCY_MODES.length);
                  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setTenancyIdx((i) => (i - 1 + TENANCY_MODES.length) % TENANCY_MODES.length);
                  }
                }}
                className="space-y-2.5 pt-2"
              >
                {TENANCY_MODES.map((mode, idx) => (
                  <button
                    key={mode.id}
                    role="tab"
                    type="button"
                    aria-selected={tenancyIdx === idx}
                    onClick={() => setTenancyIdx(idx)}
                    className={`w-full text-left rounded-xl border p-4 transition-all active:scale-[0.99] cursor-pointer ${
                      tenancyIdx === idx
                        ? 'border-[#FF6B00] bg-[#FAF5EC]'
                        : 'border-[#E7DEC9] bg-white hover:border-[#0C131F]/30'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#C44D00]">{mode.fit}</p>
                    <p className="mt-1 font-display text-base font-bold text-[#0C131F]">{mode.name}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="animated-conic-border p-7 sm:p-9 text-white">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FFD400]">
                  {activeTenancy.fit}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  {activeTenancy.name}
                </h3>
                <p className="mt-3 text-sm text-slate-300">
                  Isolation Mechanism: <strong className="text-white">{activeTenancy.isolation}</strong>
                </p>
                <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
                  {activeTenancy.benefits.map((b) => (
                    <div key={b} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <Check className="h-4 w-4 text-[#FFD400] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Proprietary Beta Preview */}
      {tekflow && (
        <section className="py-16 lg:py-24 bg-[#FAF8F4]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex rounded-full bg-[#FFD400]/20 px-3 py-1 text-xs font-semibold text-[#8A5000]">
                  {tekflow.status} · Proprietary SaaS
                </span>
                <h2 className="font-display text-3xl font-bold text-[#0C131F]">
                  {tekflow.name}
                </h2>
                <p className="text-base text-[#4C5766] leading-relaxed">{tekflow.overview}</p>
                <Link
                  to={`/products/${tekflow.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#E61626] hover:text-[#C4101E]"
                >
                  <span>Full {tekflow.name} Specifications</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="lg:col-span-7">
                <ProductDemoFrame product={tekflow} />
              </div>
            </div>

            {activeSaas.length > 1 && (
              <div className="border-t border-[#E2DDD4] pt-10">
                <h3 className="font-display text-xl font-bold text-[#0C131F] mb-5">
                  SaaS Product Portfolio
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {activeSaas.map((prod) => (
                    <Link
                      key={prod.slug}
                      to={`/products/${prod.slug}`}
                      className="rounded-2xl border border-[#E7DEC9] bg-white p-6 hover:border-[#E61626] transition-all flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#FF6B00]">{prod.pricingTier || prod.division}</span>
                          <span className="rounded-full bg-[#FAF5EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C131F]">{prod.status}</span>
                        </div>
                        <h4 className="mt-2 font-display text-lg font-bold text-[#0C131F]">{prod.name}</h4>
                        <p className="mt-1 text-sm text-[#4C5766]">{prod.tagline}</p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E61626]">
                        <span>View Product</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <EnquirySection defaultDivision="SaaS Products" />
    </>
  );
}
