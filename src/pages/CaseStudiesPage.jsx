import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ChevronDown } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import { RevealBlock } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const DIVISIONS = [
  'All',
  'Website & Mobile Apps',
  'Mobile Application Development',
  'ERPs Development',
  'SaaS Application Development',
];

export default function CaseStudiesPage() {
  const [searchParams] = useSearchParams();
  const { publishedCaseStudies: CASE_STUDIES } = useSiteData();
  const [division, setDivision] = useState('All');
  const [expandedSlug, setExpandedSlug] = useState(
    searchParams.get('highlight') || CASE_STUDIES[0]?.slug || null
  );

  useEffect(() => {
    const hl = searchParams.get('highlight');
    if (hl) setExpandedSlug(hl);
  }, [searchParams]);

  const filtered =
    division === 'All'
      ? CASE_STUDIES
      : CASE_STUDIES.filter((cs) => cs.division === division);

  return (
    <>
      <PageMeta
        title="Case Studies"
        description="Architectural case studies across Website Development, Mobile Application Development, ERPs Development, and SaaS Application Development by UK TekHood Private Limited."
        path="/case-studies"
      />

      <section className="bg-[#0B1324] text-white border-b border-white/10 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
              Architectural Case Studies
            </span>
            <h1 className="font-display text-3xl leading-[1.1] sm:text-5xl font-extrabold tracking-tight text-white">
              Engineering challenges solved with durable systems.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-300">
              Explore how UK TekHood approaches tenant isolation, zero-downtime cloud migrations, offline-first field apps, and regional marketplace platforms.
            </p>
          </div>

          <div role="tablist" aria-label="Filter case studies by division" className="mobile-scroll-tabs gap-2 pb-1 sm:pb-0">
            {DIVISIONS.map((div) => (
              <button
                key={div}
                role="tab"
                type="button"
                aria-selected={division === div}
                onClick={() => setDivision(div)}
                className={`min-h-[44px] shrink-0 rounded-full px-4 text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                  division === div
                    ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#0B1324]'
                    : 'bg-white/10 border border-white/15 text-slate-200 hover:bg-white/15'
                }`}
              >
                {div}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
          {filtered.map((cs, idx) => {
            const isOpen = expandedSlug === cs.slug;
            return (
              <RevealBlock key={cs.slug} direction="up" delay={idx * 0.05}>
              <article
                className={`rounded-2xl border transition-all ${
                  isOpen
                    ? 'border-[#E61626] bg-[#FFFDF9] shadow-sm'
                    : 'border-[#E7DEC9] bg-white hover:border-[#0C131F]/30'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedSlug(isOpen ? null : cs.slug)}
                  aria-expanded={isOpen}
                  className="w-full text-left p-5 sm:p-8 flex items-start justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-semibold uppercase tracking-wider text-[#E61626]">
                        {cs.division}
                      </span>
                      <span className="text-[#667385]">· {cs.clientType}</span>
                      <span className="text-[#667385]">· {cs.region}</span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0C131F]">{cs.title}</h2>
                    <p className="text-sm leading-relaxed text-[#4C5766] max-w-3xl">
                      {cs.summary}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-[#0C131F] shrink-0 mt-1 transition-transform ${
                      isOpen ? 'rotate-180 text-[#E61626]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-8 pb-6 sm:pb-8 pt-4 border-t border-[#E7DEC9] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                    <div className="lg:col-span-4 space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C44D00]">
                        Problem Statement
                      </h3>
                      <p className="text-sm leading-relaxed text-[#4C5766]">{cs.challenge}</p>
                    </div>
                    <div className="lg:col-span-4 space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#E61626]">
                        Engineering Solution
                      </h3>
                      <p className="text-sm leading-relaxed text-[#4C5766]">{cs.solution}</p>
                    </div>
                    <div className="lg:col-span-4 space-y-2.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0C131F]">
                        System Architecture
                      </h3>
                      <ul className="space-y-2">
                        {cs.architecture.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-xs text-[#0C131F]">
                            <Check className="h-4 w-4 text-[#E61626] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </article>
              </RevealBlock>
            );
          })}
        </div>
      </section>

      <EnquirySection />
    </>
  );
}
