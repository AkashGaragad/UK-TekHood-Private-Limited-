import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import { RevealBlock } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

export default function ProductsPage() {
  const [filter, setFilter] = useState('All');
  const { activeProducts: PRODUCTS } = useSiteData();

  const filtered =
    filter === 'All'
      ? PRODUCTS
      : PRODUCTS.filter((p) =>
          filter === 'Production' ? p.statusTone === 'live' : p.statusTone !== 'live'
        );

  return (
    <>
      <PageMeta
        title="Products Ecosystem"
        description="Explore UK TekHood Pvt Ltd’s product portfolio—featuring our live production platform UK RentServe alongside upcoming SaaS and commerce systems."
        path="/products"
      />

      <section className="bg-[#FAF8F4] border-b border-[#E2DDD4] py-16 lg:py-24 bg-arch-grid-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
                UK TekHood Product Ecosystem
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0C131F]">
                Proprietary platforms built for real operational markets.
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-[#4C5766]">
                Every product incubated under UK TekHood Pvt Ltd is transparently labeled by lifecycle maturity—clearly distinguishing live production platforms from active betas and R&D blueprints.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', 'Production', 'Upcoming & R&D'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`min-h-[42px] rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer ${
                    filter === tab
                      ? 'bg-[#0C131F] text-white'
                      : 'bg-white border border-[#E2DDD4] text-[#4C5766] hover:text-[#0C131F]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Product Registry Cards */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {filtered.map((product, idx) => (
            <RevealBlock key={product.slug} direction="up" delay={idx * 0.06}>
            <div
              className={`rounded-2xl border p-7 sm:p-10 transition-all ${
                product.statusTone === 'live'
                  ? 'border-[#E61626]/40 bg-[#FFFDF9] shadow-sm'
                  : 'border-[#E7DEC9] bg-white'
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        product.statusTone === 'live'
                          ? 'bg-[#E61626] text-white'
                          : product.statusTone === 'upcoming'
                          ? 'bg-[#FFD400]/20 text-[#8A5000]'
                          : 'bg-[#0C131F]/10 text-[#0C131F]'
                      }`}
                    >
                      {product.statusTone === 'live' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {product.status}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#667385]">
                      {product.division}
                    </span>
                  </div>

                  {product.logoPath ? (
                    <img
                      src={product.logoPath}
                      alt={`${product.name} logo`}
                      width={301}
                      height={137}
                      decoding="async"
                      className="h-11 w-auto object-contain mix-blend-multiply"
                    />
                  ) : null}

                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">
                    {product.name}
                  </h2>
                  <p className="text-sm font-medium text-[#E61626]">{product.subtitle}</p>
                  <p className="text-base leading-relaxed text-[#4C5766]">
                    {product.overview}
                  </p>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-3 lg:items-end">
                  <Link
                    to={`/products/${product.slug}`}
                    className="min-h-[46px] w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#0C131F] px-6 text-sm font-semibold text-white hover:bg-[#1E2B3E]"
                  >
                    <span>View Full Product Page & Demo</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {product.links.website && (
                    <a
                      href={product.links.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2DDD4] bg-white px-5 text-sm font-semibold text-[#0C131F] hover:border-[#E61626]"
                    >
                      <span>{product.links.websiteLabel}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
            </RevealBlock>
          ))}
        </div>
      </section>

      <EnquirySection defaultDivision="UK RentServe" />
    </>
  );
}
