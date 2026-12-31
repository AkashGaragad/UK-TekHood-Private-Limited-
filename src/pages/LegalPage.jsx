import React, { useState } from 'react';
import PageMeta from '../components/common/PageMeta';
import { useSiteData } from '../context/SiteDataContext';
import { sanitizeMailto } from '../utils/adminSecurity';

export default function LegalPage({ initialTab = 'privacy' }) {
  const [tab, setTab] = useState(initialTab);
  const { websiteContent } = useSiteData();
  const COMPANY = websiteContent.company;

  return (
    <>
      <PageMeta
        title="Privacy Policy & Terms of Service"
        description="Corporate privacy policy, data handling standards, and terms of service for UK TekHood Pvt Ltd."
        path="/legal"
      />

      <section className="bg-[#0B1324] text-white border-b border-white/10 py-14 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-5">
          <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
            Corporate Governance &amp; Legal
          </span>
          <h1 className="font-display text-3xl leading-[1.1] sm:text-4xl font-extrabold text-white">
            Privacy Policy &amp; Terms of Service
          </h1>
          <div role="tablist" aria-label="Legal documents" className="flex flex-wrap gap-2.5">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'privacy'}
              onClick={() => setTab('privacy')}
              className={`min-h-[44px] rounded-full px-5 text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                tab === 'privacy'
                  ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#0B1324]'
                  : 'bg-white/10 border border-white/15 text-slate-200 hover:bg-white/15'
              }`}
            >
              Privacy Policy
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'terms'}
              onClick={() => setTab('terms')}
              className={`min-h-[44px] rounded-full px-5 text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                tab === 'terms'
                  ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#0B1324]'
                  : 'bg-white/10 border border-white/15 text-slate-200 hover:bg-white/15'
              }`}
            >
              Terms of Service
            </button>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8 text-sm leading-relaxed text-[#4C5766]">
          {tab === 'privacy' ? (
            <>
              <div>
                <h2 className="font-display text-xl font-bold text-[#0C131F] mb-2">
                  1. Information We Collect
                </h2>
                <p>
                  {COMPANY.legalName} collects only the information voluntarily submitted through our business enquiry, product onboarding, or career application forms—including your name, business email address, organization name, and project brief.
                </p>
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#0C131F] mb-2">
                  2. Purpose & Confidentiality
                </h2>
                <p>
                  Submitted information is used solely to evaluate technical requirements, respond to commercial or partnership inquiries, and administer recruitment applications. We never sell or broker personal or enterprise contact data to third parties.
                </p>
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#0C131F] mb-2">
                  3. Security & Data Retention
                </h2>
                <p>
                  All digital platforms operated by {COMPANY.legalName}, including UK RentServe, enforce encrypted transport (TLS), role-based access control, and periodic security audits aligned with Indian DPDP Act principles.
                </p>
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#0C131F] mb-2">
                  4. Contact for Data Requests
                </h2>
                <p>
                  To request correction or deletion of submitted contact information, email{' '}
                  <a href={`mailto:${sanitizeMailto(COMPANY.email)}`} className="font-semibold text-[#E61626]">
                    {COMPANY.email}
                  </a>.
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <h2 className="font-display text-xl font-bold text-[#0C131F] mb-2">
                  1. Corporate Scope
                </h2>
                <p>
                  This corporate website presents the business divisions, architectural capabilities, and proprietary product ecosystem of {COMPANY.legalName}. Specific SaaS products and digital platforms (such as UK RentServe) maintain dedicated end-user agreements within their respective portals.
                </p>
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#0C131F] mb-2">
                  2. Intellectual Property
                </h2>
                <p>
                  All trademarks, logos (including UK TekHood Private Limited and UK RentServe), architectural diagrams, and written documentation on this site remain the intellectual property of {COMPANY.legalName}.
                </p>
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#0C131F] mb-2">
                  3. Limitation of Pre-Contractual Materials
                </h2>
                <p>
                  Architectural descriptions, beta product previews, and roadmap concepts are provided for informational purposes and become binding deliverables only upon execution of a formal Statement of Work or Master Services Agreement.
                </p>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
