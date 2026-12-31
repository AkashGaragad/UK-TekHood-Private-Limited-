import React, { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { RevealBlock } from '../motion/MotionPrimitives';
import { useSiteData } from '../../context/SiteDataContext';

const DEFAULT_FAQ_ITEMS = [
  {
    id: 'services-offered',
    category: 'Services',
    question: 'What core software services does UK TekHood Private Limited provide?',
    answer:
      'We focus on four core engineering services: Website Development (corporate sites, portals & e-commerce), Mobile Application Development (Android & iOS apps), ERPs Development (custom & industry ERP suites), and SaaS Application Development (multi-tenant cloud platforms). We also build and operate our own products like UK RentServe.',
  },
];

export default function FaqSection({ compact = false }) {
  const baseId = useId();
  const prefersReduced = useReducedMotion();
  const { websiteContent } = useSiteData();
  const faqItems =
    Array.isArray(websiteContent?.faqs) && websiteContent.faqs.length > 0
      ? websiteContent.faqs
      : DEFAULT_FAQ_ITEMS;

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(faqItems.map((i) => i.category).filter(Boolean)))],
    [faqItems]
  );

  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState(faqItems[0]?.id || null);

  const visibleItems =
    category === 'All' || !categories.includes(category)
      ? faqItems
      : faqItems.filter((item) => item.category === category);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby={`${baseId}-heading`}
      className={`${compact ? 'py-12 sm:py-16' : 'py-16 sm:py-20'} bg-[#F8FAFC] border-t border-slate-200/80`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Narrative & Category Filters */}
          <RevealBlock direction="left" className="lg:col-span-4 space-y-4">
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
              FAQ
            </span>
            <h2
              id={`${baseId}-heading`}
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] leading-[1.12]"
            >
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
              Answers about Website Development, Mobile App Development, ERPs Development, SaaS Applications, timelines, and support.
            </p>

            <div
              role="tablist"
              aria-label="Filter frequently asked questions"
              className="flex flex-wrap gap-2 pt-1"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={category === cat}
                  onClick={() => {
                    setCategory(cat);
                    const nextList =
                      cat === 'All'
                        ? faqItems
                        : faqItems.filter((i) => i.category === cat);
                    if (nextList.length && !nextList.some((i) => i.id === openId)) {
                      setOpenId(nextList[0].id);
                    }
                  }}
                  className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold transition-all cursor-pointer ${
                    category === cat
                      ? 'bg-[#0B1324] text-white'
                      : 'bg-white border border-slate-200 text-[#475569] hover:border-amber-400 hover:text-[#0F172A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F172A] hover:text-amber-600 transition-colors"
              >
                <span>Still have a question? Get in Touch</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealBlock>

          {/* Right Accessible Accordion List */}
          <div className="lg:col-span-8 space-y-3">
            {visibleItems.map((item) => {
              const isOpen = openId === item.id;
              const btnId = `${baseId}-btn-${item.id}`;
              const panelId = `${baseId}-panel-${item.id}`;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border bg-white transition-all ${
                    isOpen
                      ? 'border-amber-400 shadow-sm'
                      : 'border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  <h3 className="m-0">
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="w-full min-h-[58px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-amber-500"
                    >
                      <span className="font-display text-sm sm:text-base font-bold text-[#0F172A] leading-snug">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all ${
                          isOpen
                            ? 'bg-amber-500 text-[#0B1324] rotate-180'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={btnId}
                        initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 pt-1 text-sm leading-relaxed text-[#475569] border-t border-slate-100">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
