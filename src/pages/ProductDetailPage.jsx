import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Users } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import ProductDemoFrame from '../components/products/ProductDemoFrame';
import { RevealBlock, ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { sanitizeSafeUrl } from '../utils/adminSecurity';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { activeProducts: PRODUCTS } = useSiteData();
  const product = PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    return (
      <>
        <PageMeta
          title="Product Not Found"
          description="The requested product specification could not be found."
          path={`/products/${encodeURIComponent(slug || '')}`}
          robots="noindex, nofollow"
        />
        <section className="min-h-[60vh] flex items-center justify-center bg-[#FAF5EC] px-4 py-16">
          <div className="max-w-md w-full rounded-2xl border border-[#E7DEC9] bg-white p-8 text-center space-y-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#E61626]">404 · Product Not Found</p>
            <h1 className="font-display text-2xl font-bold text-[#0C131F]">Product not found</h1>
            <p className="text-sm text-[#4C5766]">
              This product listing is unavailable or has been unpublished.
            </p>
            <Link
              to="/products"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0C131F] px-5 text-sm font-semibold text-white hover:bg-[#1E2B3E]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Products Ecosystem</span>
            </Link>
          </div>
        </section>
      </>
    );
  }

  const safeWebsiteUrl = sanitizeSafeUrl(product.links?.website);
  const safeLogoUrl = sanitizeSafeUrl(product.logoPath, { allowDataImage: true });

  return (
    <>
      <PageMeta
        title={product.name}
        description={`${product.name} (${product.status}) — ${product.tagline}`}
        path={`/products/${product.slug}`}
      />

      {/* Product Hero */}
      <section className="bg-[#0B1324] text-white border-b border-white/10 py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <Link
            to="/products"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-amber-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Products Ecosystem</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    product.statusTone === 'live'
                      ? 'bg-emerald-500 text-white'
                      : product.statusTone === 'upcoming'
                      ? 'bg-sky-500 text-white'
                      : 'bg-indigo-500 text-white'
                  }`}
                >
                  Status: {product.status}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {product.division}
                </span>
              </div>

              {safeLogoUrl && (
                <div className="inline-flex rounded-xl bg-white px-3.5 py-2 shadow-sm">
                  <img
                    src={safeLogoUrl}
                    alt={`${product.name} official logo`}
                    width={301}
                    height={137}
                    decoding="async"
                    className="h-10 w-auto object-contain"
                  />
                </div>
              )}

              <h1 className="font-display text-3xl leading-[1.1] sm:text-5xl font-extrabold tracking-tight text-white">
                {product.name}
              </h1>
              <p className="text-base font-medium text-amber-300">{product.subtitle}</p>
              <p className="text-base leading-relaxed text-slate-300">{product.overview}</p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-2">
                {safeWebsiteUrl ? (
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] hover:brightness-105 active:scale-[0.98] transition-all"
                  >
                    <span>{product.links.websiteLabel}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <a
                    href="#product-enquiry"
                    className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] hover:brightness-105 active:scale-[0.98] transition-all"
                  >
                    <span>Request Pilot / Early Access</span>
                  </a>
                )}
              </div>
            </div>

            {/* Interactive Product Demo & Screenshot Frame */}
            <div className="lg:col-span-6">
              <ProductDemoFrame product={product} />
            </div>
          </div>
        </div>
      </section>

      {/* Features & Capabilities */}
      <section className="py-16 lg:py-20 bg-white border-b border-[#E2DDD4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-[#0C131F] mb-10">
            Features & Platform Capabilities
          </h2>
          <ScrollStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {product.features.map((feat) => (
              <ScrollStaggerItem key={feat.title}>
                <div className="h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-6">
                  <h3 className="font-display text-lg font-bold text-[#0C131F]">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4C5766]">{feat.detail}</p>
                </div>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* Target Audience & Business Benefits */}
      <section className="py-16 lg:py-20 bg-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-[#E2DDD4] bg-white p-7 space-y-4">
              <div className="flex items-center gap-2.5">
                <Users className="h-5 w-5 text-[#E61626]" />
                <h2 className="font-display text-2xl font-bold text-[#0C131F]">Target Audience</h2>
              </div>
              <ul className="space-y-3">
                {product.targetAudience.map((aud) => (
                  <li key={aud} className="flex items-start gap-2.5 text-sm text-[#4C5766]">
                    <Check className="h-4 w-4 text-[#E61626] shrink-0 mt-0.5" />
                    <span>{aud}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#E2DDD4] bg-[#0C131F] text-white p-7 space-y-4">
              <h2 className="font-display text-2xl font-bold text-white">Business Benefits</h2>
              <ul className="space-y-3">
                {product.businessBenefits.map((ben) => (
                  <li key={ben} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check className="h-4 w-4 text-[#FFD400] shrink-0 mt-0.5" />
                    <span>{ben}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div id="product-enquiry">
        <EnquirySection
          defaultDivision={product.slug === 'uk-rentserve' ? 'UK RentServe' : 'SaaS Products'}
          heading={`Enquire about ${product.name}`}
          subheading={`Connect with the ${product.name} product and engineering team at UK TekHood Pvt Ltd for partnerships, onboarding, or enterprise licensing.`}
        />
      </div>
    </>
  );
}
