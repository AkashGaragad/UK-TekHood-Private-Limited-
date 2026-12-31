import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, ArrowUpRight, CheckCircle2, Layers, Sparkles } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import { RevealBlock, ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { sanitizeSafeUrl } from '../utils/adminSecurity';

export default function ProductsPage() {
  const [filter, setFilter] = useState('All');
  const { activeProducts: PRODUCTS, websiteContent } = useSiteData();
  const heroBg = websiteContent?.siteImages?.productsHeroBanner || '/images/hero-mountain-sunrise.jpg';

  const filtered =
    filter === 'All'
      ? PRODUCTS
      : PRODUCTS.filter((p) =>
          filter === 'Live' ? p.statusTone === 'live' : p.statusTone !== 'live'
        );

  return (
    <>
      <PageMeta
        title="Our Products"
        description="Explore UK TekHood Private Limited’s product portfolio—featuring our live production platform UK RentServe alongside TekFlow Ops and enterprise systems."
        path="/products"
      />

      {/* Dark Atmospheric Hero */}
      <section className="relative bg-[#0B1324] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroBg}
            alt=""
            width={1600}
            height={900}
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#070D1B] via-[#0B1324]/90 to-[#0B1324]/50"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <RevealBlock direction="up" className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                UK TekHood Product Ecosystem
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                Our Products
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-slate-200 max-w-2xl">
                Innovative and practical digital solutions built by our team—clearly labeled from live platforms to active development and R&amp;D blueprints.
              </p>
            </RevealBlock>

            <div role="tablist" aria-label="Filter products by release stage" className="mobile-scroll-tabs gap-2 pb-1 lg:pb-0">
              {['All', 'Live', 'In Development & R&D'].map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  type="button"
                  aria-selected={filter === tab}
                  onClick={() => setFilter(tab)}
                  className={`min-h-[44px] shrink-0 rounded-full px-5 text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                    filter === tab
                      ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#0B1324]'
                      : 'bg-white/10 border border-white/15 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Product Cards Grid */}
      <section className="py-14 lg:py-20 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {filtered.map((product) => {
              const safeLogo = sanitizeSafeUrl(product.logoPath, { allowDataImage: true });
              const safeWeb = sanitizeSafeUrl(product.links?.website);
              return (
                <ScrollStaggerItem key={product.slug}>
                  <div className="h-full rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      <div className="relative h-44 bg-[#0B1324] p-6 flex flex-col justify-between overflow-hidden">
                        <div className="flex items-center justify-between gap-2 relative z-10">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                              product.statusTone === 'live'
                                ? 'bg-emerald-500 text-white'
                                : product.statusTone === 'upcoming'
                                ? 'bg-sky-500 text-white'
                                : 'bg-indigo-500 text-white'
                            }`}
                          >
                            {product.statusTone === 'live' ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Sparkles className="h-3.5 w-3.5" />
                            )}
                            {product.status}
                          </span>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                            {product.division}
                          </span>
                        </div>

                        <div className="relative z-10 flex items-center gap-3">
                          {safeLogo ? (
                            <span className="inline-flex rounded-xl bg-white px-3 py-1.5 shadow-sm">
                              <img
                                src={safeLogo}
                                alt={`${product.name} logo`}
                                width={200}
                                height={90}
                                className="h-8 w-auto object-contain"
                              />
                            </span>
                          ) : (
                            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-amber-300">
                              {product.statusTone === 'upcoming' ? (
                                <Activity className="h-5 w-5" />
                              ) : (
                                <Layers className="h-5 w-5" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-6 space-y-2.5">
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          {product.name}
                        </h2>
                        <p className="text-xs font-semibold text-amber-700">{product.subtitle}</p>
                        <p className="text-sm leading-relaxed text-[#475569]">{product.overview}</p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2 flex flex-col gap-2.5">
                      <Link
                        to={`/products/${product.slug}`}
                        className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0B1324] px-5 text-sm font-semibold text-white hover:bg-amber-500 hover:text-[#0B1324] transition-all"
                      >
                        <span>View Product &amp; Demo</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      {safeWeb && (
                        <a
                          href={safeWeb}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[42px] w-full inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0F172A] hover:border-amber-500 transition-all"
                        >
                          <span>{product.links.websiteLabel}</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      <EnquirySection defaultDivision="UK RentServe" />
    </>
  );
}
